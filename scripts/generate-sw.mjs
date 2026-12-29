import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { workerSource } from "./service-worker.mjs";
const root = new URL("../dist/", import.meta.url);
const files = (await readdir(root, { recursive: true })).filter(
  (p) => /\.(?:js|css|html|svg|webmanifest)$/.test(p) && p !== "sw.js",
);
const hash = createHash("sha256");
for (const file of files.sort()) {
  hash.update(file);
  hash.update(await readFile(new URL(file.replaceAll("\\", "/"), root)));
}
const cache = `becoming-shell-${hash.digest("hex").slice(0, 16)}`;
const urls = files.map((f) => `/${f.replaceAll("\\", "/")}`);
await writeFile(
  new URL("sw.js", root),
  workerSource(cache, urls),
);
console.log(`Offline shell: ${urls.length} assets (${cache})`);
