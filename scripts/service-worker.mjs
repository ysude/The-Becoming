export function workerSource(cache, urls) {
  return `/* Generated; caches only the public app shell, never Auth or API responses. */
const CACHE = ${JSON.stringify(cache)};
const URLS = ${JSON.stringify(urls)};
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(URLS))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('becoming-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const cached = await caches.match('/index.html');
      // Cloudflare redirects /index.html to /. A redirected cached response cannot
      // satisfy a navigation with redirect mode manual; return a fresh response.
      return cached ? new Response(cached.body, { status: 200, headers: cached.headers }) : Response.error();
    }));
  } else if (URLS.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then(cached => cached || fetch(event.request)));
  }
});
`;
}
