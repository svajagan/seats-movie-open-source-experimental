const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, statSync } = require("node:fs");
const { join } = require("node:path");

const root = "https://svajagan.github.io/seats-movie-open-source-experimental/";
const sitemap = readFileSync("sitemap.xml", "utf8");
const titles = new Set();
for (const dir of ["", "contribute/"]) {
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
