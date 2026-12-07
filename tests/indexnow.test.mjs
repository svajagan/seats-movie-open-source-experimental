import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { payload, submit } from "../scripts/indexnow.mjs";

const site = "https://svajagan.github.io/seats-movie-open-source-experimental/";
const pages = ["", "contribute/", "guides/cinema-seat-map/", "guides/rust-axum-booking-api/"];
const files = new Map([
  ...pages.map(path => [site + path, path + "index.html"]),
  [site + "indexnow.txt", "indexnow.txt"]
]);

test("verification stays within the project and matches the sitemap", () => {
  const body = payload();
  assert.equal(body.host, new URL(site).host);
  assert.equal(body.keyLocation, site + "indexnow.txt");
  const sitemap = readFileSync("sitemap.xml", "utf8");
  assert.deepEqual(body.urlList, [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
});

test("a stale deployment blocks submission", async () => {
  const calls = [];
  await assert.rejects(submit(async url => {
    calls.push(url);
    return new Response(url === site ? "out of date" : readFileSync(files.get(url)));
  }, 1), /Deployment mismatch/);
  assert.deepEqual(calls, [site + "indexnow.txt", site]);
});

for (const status of [200, 202, 403, 422, 429]) {
  test("post once after verification and handle HTTP " + status, async () => {
    const calls = [];
    const result = submit(async (url, options) => {
      calls.push(url);
      if (options.method !== "POST") return new Response(readFileSync(files.get(url)));
      assert.equal(url, "https://api.indexnow.org/indexnow");
      assert.deepEqual(JSON.parse(options.body), payload());
      return new Response("", { status });
    }, 1);
    if (status === 200 || status === 202) await result;
    else await assert.rejects(result, new RegExp("HTTP " + status));
    assert.equal(calls.length, pages.length + 2);
  });
}
