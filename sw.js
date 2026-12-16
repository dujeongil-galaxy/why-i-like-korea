/* Service Worker for why-i-like-korea (2026-12-08).
   HTML/CSS/JS: NETWORK-FIRST -> code fixes (e.g. leap-year age dropdown) reach visitors on the very next reload.
     Previously stale-while-revalidate served the OLD app.js on first refresh, so shipped fixes appeared "not applied".
     Falls back to cache only when offline.
   Images: cache-first -> no repeated downloads on scroll or refresh.
   Bump CACHE when deployed assets change.
   2026-12-09: v7 — all images re-encoded (long edge <=900, JPEG q82 / WebP q66);
   filenames unchanged, so the cache version MUST bump or returning visitors keep the old large files.
   2026-12-12: v8 — GTA 국군 card had two buttons pointing to the same YouTube search
   URL; removing the duplicate changes HTML/i18n, so bump to clear stale pages.
   2026-12-13: v9 — 中文首页新增 game-modal.js 文章弹窗，HTML 内容变更，bump 清旧页。
   2026-12-13: v10 — 弹窗文章换成站长优化版（全文内容变更），再 bump 清旧页。
   2026-12-14: v11 — 音乐区新增 JANGDAN AI 歌曲卡（四语页面与字典变更），bump 清旧页。
   2026-12-15: v12 — 音乐区新增 DREAMCATCHER《Jazz Bar》歌曲卡（四语页面与字典变更），bump 清旧页。
   2026-12-15: v13 — 音乐区新增 14 张歌曲卡 + Minty Rat Chat 副链接 + Six Bomb 独立年龄门槛，bump 清旧页。
   2026-12-16: v14 — AI 视频卡追加 조선힙스터 频道副链接，bump 清旧页。
   2026-12-16: v15 — Crayon Pop / Orange Caramel 合卡追加副曲 YouTube 链接，bump 清旧页。 */
const CACHE = 'why-i-like-korea-v15';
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
    /* 2026-12-08 站长：改 network-first。先取网络最新版，失败才回缓存。
       否则改过的 app.js（闰年日期等）会被旧缓存挡住，用户怎么刷新都看不到。 */
    event.respondWith(
      revalidate(request).then((res) => res || caches.match(request) || caches.match('./'))
    );
    return;
  }

  if (/\.(?:jpg|jpeg|png|webp|gif|svg|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || revalidate(request).then((res) => res || Response.error()))
    );
  }
});
