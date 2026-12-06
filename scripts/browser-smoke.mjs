// Run with a local Chrome installation. The fixture serves only the website on loopback.
import { execFile } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import assert from "node:assert/strict";

const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/contribute/", ["contribute/index.html", "text/html"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/contribute/community.js", ["contribute/community.js", "text/javascript"]],
  ["/contribute/ideas.js", ["contribute/ideas.js", "text/javascript"]],
  ["/contribute/tasks.js", ["contribute/tasks.js", "text/javascript"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/assets/horizon.svg", ["assets/horizon.svg", "image/svg+xml"]],
  ["/assets/seat.svg", ["assets/seat.svg", "image/svg+xml"]]
]);

// Test against rendered frames so layout checks use real CSS viewport widths.
function inspect() {
  const check = (ok, name) => { if (!ok) throw new Error(name); };
  for (const frame of document.querySelectorAll("iframe")) {
    const doc = frame.contentDocument;
    const root = doc.documentElement;
    check(root.scrollWidth <= root.clientWidth, "Overflow at " + frame.width + " on " + frame.src);
    if (doc.querySelector("#seatMap")) {
      const seats = doc.querySelectorAll(".seat");
      check(seats.length === 48, "Seat count");
      check(seats[0].offsetTop === seats[7].offsetTop && seats[8].offsetTop > seats[7].offsetTop, "Row layout");
      seats[1].focus();
      seats[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      check(doc.activeElement === seats[4], "Skip booked seats");
      doc.querySelector("#pair").click();
      check(doc.querySelectorAll(".seat.selected").length === 2, "Pair selection");
      doc.querySelector("#continueBtn").click();
      check(doc.querySelector("#apiStatus").textContent.includes("Simulation complete"), "Confirmation");
    } else {
      check(!doc.querySelector("#ideaEditor").hidden, "Idea editor available");
      doc.querySelector("#copyIdea").click();
      check(doc.activeElement.id === "ideaText", "Empty idea focuses editor");
      doc.querySelector("#filters button:nth-child(2)").click();
      check(doc.querySelectorAll("article:not([hidden])").length === 2, "Documentation filter");
      doc.querySelector("article:not([hidden]) .brief").click();
      check(doc.querySelector("dialog").open && doc.querySelector("#prompt").value.includes("/issues/"), "Brief");
    }
  }
}

const frames = [320, 390, 820, 1280].flatMap(width =>
  ["/", "/contribute/"].map(path => `<iframe width="${width}" height="920" src="${path}"></iframe>`)
);
const fixture = `<!doctype html><body>${frames.join("")}<output></output>
<script>
window.onload = () => {
  const output = document.querySelector("output");
  try { (${inspect.toString()})(); output.textContent = "passed"; }
  catch (error) { output.textContent = error.message; }
};
</script>`;

const server = createServer((request, response) => {
  if (request.url === "/test") return response.writeHead(200, { "Content-Type": "text/html" }).end(fixture);
  const file = files.get(request.url);
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { "Content-Type": file[1] + "; charset=utf-8" }).end(readFileSync(file[0]));
});
const profile = mkdtempSync(join(tmpdir(), "seats-chrome-"));
try {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const { stdout } = await promisify(execFile)(process.env.CHROME_BIN || "google-chrome", [
    "--headless", "--disable-background-networking", "--no-first-run", "--dump-dom",
    "--user-data-dir=" + profile, "http://127.0.0.1:" + server.address().port + "/test"
  ], { timeout: 30000 });
  assert.equal(stdout.match(/<output>(.*?)<\/output>/)?.[1], "passed");
  console.log("Chrome layout and interaction checks passed at 320, 390, 820 and 1280px.");
} finally {
  server.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
}
