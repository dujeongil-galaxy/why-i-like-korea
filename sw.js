/* Service Worker for why-i-like-korea (2026-12-07).
   HTML/CSS/JS: stale-while-revalidate -> refresh serves cache instantly, updates in background.
   Images: cache-first -> no repeated downloads on scroll or refresh.
   Bump CACHE to v2+ when a file keeps its name but its content changes and must be force-refreshed. */
const CACHE = 'why-i-like-korea-v3';
const PRECACHE = [
  './', './en/', './ja/', './ko/',
  './assets/styles.css', './assets/app.js', './assets/i18n.js', './assets/pinyin.js',
  './favicon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function revalidate(request) {
  return fetch(request).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return res;
  }).catch(() => null);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate' || /\.(?:css|js)(?:\?|$)/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = revalidate(request);
        return cached || network.then((res) => res || caches.match('./'));
      })
    );
    return;
  }

  if (/\.(?:jpg|jpeg|png|webp|gif|svg|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || revalidate(request).then((res) => res || Response.error()))
    );
  }
});
