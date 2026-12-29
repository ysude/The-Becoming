import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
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
  `/* Generated; caches only the public app shell, never Auth or API responses. */
const CACHE = ${JSON.stringify(cache)};
const URLS = ${JSON.stringify(urls)};
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(URLS))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('becoming-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/index.html')));
  } else if (URLS.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then(cached => cached || fetch(event.request)));
  }
});
`,
);
console.log(`Offline shell: ${urls.length} assets (${cache})`);
