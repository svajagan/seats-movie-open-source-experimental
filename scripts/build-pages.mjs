import { cp, mkdir, rm } from "node:fs/promises";
import { resolve, join, sep } from "node:path";

const root = process.cwd();
const output = resolve(process.argv[2] || "dist");
const publicFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "sitemap.xml",
  "robots.txt",
  "indexnow.txt",
  "_headers",
  "contribute/index.html",
  "contribute/tasks.js",
  "contribute/ideas.js",
  "contribute/community.js",
];
const publicDirectories = ["assets"];

if (output === root || (output.startsWith(root + sep) && output !== resolve(root, "dist"))) {
  throw new Error("Build output must be ./dist or a directory outside the repository.");
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const file of publicFiles) {
  await cp(join(root, file), join(output, file));
}
for (const directory of publicDirectories) {
  await cp(join(root, directory), join(output, directory), { recursive: true });
}

console.log(`Staged static website files in ${output}`);
