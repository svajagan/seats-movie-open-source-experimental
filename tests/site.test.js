const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, statSync } = require("node:fs");
const { join } = require("node:path");

const root = "https://svajagan.github.io/seats-movie-open-source-experimental/";
const sitemap = readFileSync("sitemap.xml", "utf8");
const titles = new Set();
for (const dir of ["", "contribute/", "guides/cinema-seat-map/", "guides/rust-axum-booking-api/"]) {
  const path = dir + "index.html";
  const html = readFileSync(path, "utf8");
  test(path + " has a unique title, canonical URL, structured data and share image", () => {
    const url = root + dir;
    const title = html.match(/<title>(.+?)<\/title>/)[1];
    assert.ok(!titles.has(title));
    titles.add(title);
    assert.equal(html.match(/<h1>/g).length, 1);
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'));
    assert.ok(html.includes('property="og:url" content="' + url + '"'));
    assert.ok(sitemap.includes("<loc>" + url + "</loc>"));
    assert.match(html, /name="description" content="[^"]+"/);
    const data = JSON.parse(html.match(/application\/ld\+json">([^<]+)<\/script>/)[1]);
    assert.equal(data.url, url);
    const image = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(image.startsWith(root));
    const png = readFileSync(image.slice(root.length));
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
  });
  test(path + " preserves attribution, safe links, CSP and local assets", () => {
    assert.match(html, /Independent demo — not the official seats\.movie website\./);
    assert.match(html, /Sunith/);
    assert.match(html, /href="https:\/\/seats\.movie\/"[^>]*>Visit seats\.movie/);
    assert.match(html, /Content-Security-Policy/);
    assert.doesNotMatch(html, /http-equiv="refresh"|unsafe-inline/iu);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (ref.startsWith("https://") || ref.startsWith("mailto:")) continue;
      const [relative, fragment] = ref.split("#");
      const file = join(dir, relative, !relative || relative.endsWith("/") ? "index.html" : "");
      assert.ok(statSync(file).isFile(), file);
      if (fragment) assert.ok(readFileSync(file, "utf8").includes('id="' + fragment + '"'), ref);
    }
  });
}
test("task cards link to documented issues and have agent briefs", () => {
  const board = readFileSync("contribute/index.html", "utf8");
  const guide = readFileSync("agent-tasks.md", "utf8");
  const ids = [...board.matchAll(/issues\/(\d+)"/g)].map(match => match[1]);
  assert.ok(ids.length > 0);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(board.match(/class="link brief"/g).length, ids.length);
  for (const id of ids) assert.ok(guide.includes("/issues/" + id + ")"));
});

test("homepage provides answer-ready facts without obsolete FAQ rich-result markup", () => {
  const homepage = readFileSync("index.html", "utf8");
  const structuredData = [...homepage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
  const sourceCode = structuredData.find((item) => item["@type"] === "SoftwareSourceCode");

  assert.ok(sourceCode);
  assert.ok(sourceCode.keywords.includes("open-source movie seat booking"));
  assert.ok(sourceCode.keywords.includes("Rust booking engine"));
  assert.doesNotMatch(homepage, /"@type": "FAQPage"/);
  assert.ok(homepage.includes("What is this movie seat booking demo?"));
  assert.match(homepage, /independent open-source software demo/);
  assert.match(homepage, /not a production reservation system/);
  assert.ok(homepage.includes("guides/cinema-seat-map/"));
  assert.ok(homepage.includes("guides/rust-axum-booking-api/"));
});

test("technical guide pages answer distinct search intents with grounded facts", () => {
  const seatMap = readFileSync("guides/cinema-seat-map/index.html", "utf8");
  const api = readFileSync("guides/rust-axum-booking-api/index.html", "utf8");

  assert.match(seatMap, /48 seats in six rows/);
  assert.match(seatMap, /centre aisle separates seat 4 from seat 5/);
  assert.match(seatMap, /Find two seats together/);
  assert.match(seatMap, /keyboard navigation/);
  assert.match(seatMap, /does not contact a cinema/);

  assert.match(api, /framework-independent Rust types and rules/);
  assert.ok(api.includes("HTTP <code>409 Conflict</code>"));
  assert.match(api, /validates the entire selection first/);
  assert.ok(api.includes("127.0.0.1:3000"));
  assert.match(api, /not a production booking service/);
});

test("Pages deployment stages every guide URL listed in the sitemap", () => {
  const workflow = readFileSync(".github/workflows/pages.yml", "utf8");
  for (const path of ["guides/cinema-seat-map/", "guides/rust-axum-booking-api/"]) {
    assert.ok(sitemap.includes(root + path), path + " must be in the sitemap");
    assert.ok(workflow.includes("cp " + path + "index.html _site/" + path), path + " must be published");
  }
});
