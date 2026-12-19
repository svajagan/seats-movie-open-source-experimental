// IndexNow verification is a public proof of control, scoped to this Pages directory.
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const base = new URL("https://svajagan.github.io/seats-movie-open-source-experimental/");
const pages = ["", "contribute/", "guides/cinema-seat-map/", "guides/rust-axum-booking-api/"];
const proof = "indexnow.txt";

export function payload() {
  const key = readFileSync(proof, "utf8").trim();
  if (!/^[a-f0-9]{32}$/.test(key)) throw new Error("Invalid IndexNow verification file");
  return {
    host: base.host,
    key,
    keyLocation: new URL(proof, base).href,
    urlList: pages.map(path => new URL(path, base).href)
  };
}

export async function submit(request = fetch, attempts = 12) {
  const body = payload();
  // Check the exact deployment before notifying search engines. Only retry reads.
  for (const path of [proof, ...pages]) {
    const expected = readFileSync(path === proof ? path : path + "index.html", "utf8");
    const url = new URL(path, base);
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        const response = await request(url.href, {
          redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12000)
        });
        if (response.status !== 200 || await response.text() !== expected) {
          throw new Error("Deployment mismatch at " + url.pathname + " (HTTP " + response.status + ")");
        }
        console.log("Verified", url.href);
        break;
      } catch (error) {
        if (attempt === attempts) throw error;
        await delay(5000);
      }
    }
  }
  const response = await request("https://api.indexnow.org/indexnow", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(30000),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body)
  });
  console.log("IndexNow HTTP", response.status, "for", body.urlList.join(", "));
  if (response.status === 202) console.log("Received, ownership validation pending.");
  else if (response.status !== 200) throw new Error("IndexNow submission failed with HTTP " + response.status);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] !== "--submit") throw new Error("Use --submit to notify IndexNow after deployment.");
  await submit();
}
