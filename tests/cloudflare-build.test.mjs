import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("Cloudflare Pages build publishes only the explicit static-site allowlist", () => {
  const temporaryRoot = mkdtempSync(join(tmpdir(), "seats-movie-pages-"));
  const output = join(temporaryRoot, "dist");
  try {
    execFileSync(process.execPath, ["scripts/build-pages.mjs", output], {
      stdio: "pipe",
    });

    for (const file of [
      "index.html",
      "styles.css",
      "app.js",
      "sitemap.xml",
      "robots.txt",
      "indexnow.txt",
      "_headers",
      "assets/seat.svg",
      "contribute/index.html",
      "contribute/tasks.js",
      "contribute/ideas.js",
      "contribute/community.js",
    ]) {
      assert.ok(existsSync(join(output, file)), file);
      assert.ok(statSync(join(output, file)).isFile(), file);
    }

    for (const forbidden of [
      "Cargo.toml",
      "AGENTS.md",
      "SECURITY.md",
      "README.md",
      "crates",
      "docs",
      ".github",
      "wrangler.toml",
      "contribute/AGENTS.md",
    ]) {
      assert.equal(existsSync(join(output, forbidden)), false, forbidden);
    }

    const headers = readFileSync(join(output, "_headers"), "utf8");
    const contributorHtml = readFileSync(join(output, "contribute/index.html"), "utf8");
    for (const origin of [
      "https://seats-movie-ideas.insightfulbottle32.chatgpt.site",
      "https://api.github.com",
    ]) {
      assert.ok(headers.includes(origin), "Cloudflare CSP must allow " + origin);
      assert.ok(contributorHtml.includes(origin), "contributor meta CSP must allow " + origin);
    }
    assert.doesNotMatch(headers, /connect-src[^\n]*\*/);

    const html = readFileSync(join(output, "index.html"), "utf8");
    assert.match(html, /Independent demo — not the official seats\.movie website\./);
    assert.match(html, /href="https:\/\/seats\.movie\//);
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }
});

test("Cloudflare build refuses to use an arbitrary repository directory as output", () => {
  const result = spawnSync(
    process.execPath,
    ["scripts/build-pages.mjs", "docs"],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Build output must be/);
  assert.ok(existsSync("docs/deployment/cloudflare-migration.md"));
});
