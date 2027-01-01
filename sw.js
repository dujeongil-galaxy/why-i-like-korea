/* Service Worker for why-i-like-korea (2026-12-08).
   HTML/CSS/JS: NETWORK-FIRST -> code fixes (e.g. leap-year age dropdown) reach visitors on the very next reload.
     Previously stale-while-revalidate served the OLD app.js on first refresh, so shipped fixes appeared "not applied".
     Falls back to cache only when offline.
   Images: cache-first -> no repeated downloads on scroll or refresh.
   Bump CACHE when deployed assets change.
   2026-12-09: v7 鈥?all images re-encoded (long edge <=900, JPEG q82 / WebP q66);
   filenames unchanged, so the cache version MUST bump or returning visitors keep the old large files.
   2026-12-12: v8 鈥?GTA 甑蛋 card had two buttons pointing to the same YouTube search
   URL; removing the duplicate changes HTML/i18n, so bump to clear stale pages.
   2026-12-13: v9 鈥?涓枃棣栭〉鏂板 game-modal.js 鏂囩珷寮圭獥锛孒TML 鍐呭鍙樻洿锛宐ump 娓呮棫椤点€?
   2026-12-13: v10 鈥?寮圭獥鏂囩珷鎹㈡垚绔欓暱浼樺寲鐗堬紙鍏ㄦ枃鍐呭鍙樻洿锛夛紝鍐?bump 娓呮棫椤点€?
   2026-12-14: v11 鈥?闊充箰鍖烘柊澧?JANGDAN AI 姝屾洸鍗★紙鍥涜椤甸潰涓庡瓧鍏稿彉鏇达級锛宐ump 娓呮棫椤点€?
   2026-12-15: v12 鈥?闊充箰鍖烘柊澧?DREAMCATCHER銆奐azz Bar銆嬫瓕鏇插崱锛堝洓璇〉闈笌瀛楀吀鍙樻洿锛夛紝bump 娓呮棫椤点€?
   2026-12-15: v13 鈥?闊充箰鍖烘柊澧?14 寮犳瓕鏇插崱 + Minty Rat Chat 鍓摼鎺?+ Six Bomb 鐙珛骞撮緞闂ㄦ锛宐ump 娓呮棫椤点€?
   2026-12-16: v14 鈥?AI 瑙嗛鍗¤拷鍔?臁办劆頌欖姢韯?棰戦亾鍓摼鎺ワ紝bump 娓呮棫椤点€?
   2026-12-16: v15 鈥?Crayon Pop / Orange Caramel 鍚堝崱杩藉姞鍓洸 YouTube 閾炬帴锛宐ump 娓呮棫椤点€?
   2026-12-18: v26 鈥?闊充箰鍖烘柊澧炲瓩涓硅彶銆婋垐氍检澊 欤茧ゴ毳点€嬪崱锛堜腑鏂?QQ MV + 缃戞槗浜戙€婋斐れ柎銆嬪壇鎸夐挳锛?
   澶栨枃 YouTube 鍙屾寜閽級锛屽苟閲嶇紪鐮佷袱寮犺秴瀹藉皝闈互瀹堜綇 9MB 鍥剧墖棰勭畻锛宐ump 娓呮棫椤典笌鏃у浘銆?
   2026-12-20: v32 — girlcrush card now links the Bilibili dance MV on the Chinese page;
   new Dr.Hong card added (four languages + cover image).
   2026-12-20: v34 — 文章弹窗全文换成《某些中国女网友的迷惑行为》（内容变更），bump 清旧页。
   2026-12-22: v36 — 首屏弹窗开启时 header 提到遮罩之上，导航一次点击即可直达目标区块，bump 清旧页。
   2027-01-01: v48 — 首页新增背景音乐《云华歌行》（assets/bgm.js + yunhua-gexing-bgm.mp3，手机端悬浮按钮可关），HTML 变更 bump 清旧页。
   2027-01-01: v49 — AI 视频卡（조선힙스터《도포자락 Flow》）挪进常规音乐区（永卓与한그루브之间），四语页面与字典同步变更，bump 清旧页。
   2027-01-01: v50 — 1theK 与 MelOn 两张平台卡合并成一张左右结构合卡（左看右听），HTML/CSS 变更 bump 清旧页。
   2027-01-01: v51 — 独岛卡（含 37 行中韩对照歌词）挪进常规音乐区，按 2025-11-08 排在 bbongpop 与 jangdanrabbit 之间，四语页面同步变位，bump 清旧页。
   2027-01-01: v52 — 全站 118 张卡片补上首发日期行（视频/音乐/游戏精确到日，链游平台到年份），四语同步，bump 清旧页。
   2027-01-01: v53 — 全站日期复核：修正 BESTie 日期误填（2026-11-20→2013-10-17），SEO EVE/Minty/So Special/KCM/GTA 국군 补到精确日，四语同步，bump 清旧页。
   2027-01-01: v54 — 复核《짜라빠빠》（原曲 1985）与《牛奶歌》（우유쏭，2005-06-11），四语文案/日期/音乐区排序同步，bump 清旧页。
   2027-01-01: v55 — 《짜라빠빠》与《牛奶歌》消歧义（原版 vs 站内翻唱版），四语备注原版发行日期，bump 清旧页。
   2026-12-24: v39 — NIKKE 手游卡补挂游戏原声《I FEEL SO ALIVE》（中文 QQ 音乐 / 外文 YouTube），并恢复被友链同步剥离的四语 data-i18n，bump 清旧页。
   */
const CACHE = 'why-i-like-korea-v55';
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
    /* 2026-12-08 绔欓暱锛氭敼 network-first銆傚厛鍙栫綉缁滄渶鏂扮増锛屽け璐ユ墠鍥炵紦瀛樸€?
       鍚﹀垯鏀硅繃鐨?app.js锛堥棸骞存棩鏈熺瓑锛変細琚棫缂撳瓨鎸′綇锛岀敤鎴锋€庝箞鍒锋柊閮界湅涓嶅埌銆?*/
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
