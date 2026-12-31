/* 背景音乐（BGM）播放器 —— 设计参照双休购首页 BGM：
   · 唯一 Audio 实例，进页即尝试播放；被浏览器拦自动播放时退化为「首个用户手势补播」；
   · 手机端左下角常驻悬浮按钮，点一下开 / 关；桌面端不显示图标（PC 不管）；
   · 期望状态存 localStorage['dating-bgm'] = 'on' | 'off'，只有点按钮才写，页面切换不写；
   · pagehide 只暂停不改状态（离开页面 ≠ 用户主动关掉），pageshow / 标签页重新可见时恢复；
   · 当前页在 /en/ /ja/ /ko/ 下时资源前缀为 ../，根目录中文页为 ./。 */
(function () {
  try {
    var KEY = 'korea-bgm';
    var getWant = function () { try { return localStorage.getItem(KEY) === 'off' ? 'off' : 'on'; } catch (e) { return 'on'; } };
    var setWant = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
    var want = getWant();
    var sub = /\/(en|ja|ko)\/(index\.html)?$/.test(location.pathname);
    var url = (sub ? '../' : './') + 'assets/yunhua-gexing-bgm.mp3';
    if (!window.__koreaBgm || !window.__datingBgm.src) {
      var a0 = new Audio(url);
      a0.loop = true; a0.volume = 0.6; a0.preload = 'auto';
      window.__datingBgm = a0;
    }
    var a = window.__datingBgm;
    var isMobile = /Mobi|Android|iPhone|iPad|iPod|IEMobile|Windows Phone/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var MAP = {
      zh: ['BGM 播放中，点击关闭', 'BGM 已关闭，点击开启', 'BGM 已开启，点击重试播放'],
      en: ['BGM playing - tap to close', 'BGM off - tap to play', 'BGM on - tap to retry'],
      ja: ['BGM 再生中・タップで停止', 'BGM 停止中・タップで再生', 'BGM オン・タップで再試行'],
      ko: ['BGM 재생 중 · 탭하여 끄기', 'BGM 꺼짐 · 탭하여 켜기', 'BGM 켜짐 · 탭하여 다시 재생']
    };
    var L = MAP[(document.documentElement.lang || 'zh').slice(0, 2)] || MAP.zh;
    var btn = null;
    var paint = function () {
      if (!btn) return;
      btn.textContent = (want === 'on' && !a.paused) ? '\uD83C\uDFB5' : '\uD83D\uDD07';
      btn.setAttribute('aria-label', want !== 'on' ? L[1] : (a.paused ? L[2] : L[0]));
    };
    var resume = function () {
      if (want !== 'on' || !a.paused) { paint(); return; }
      var p = a.play();
      if (p && p.then) p.then(function () { paint(); }).catch(function () {});
      paint();
    };
    var gesture = function (e) {
      var t = e && e.target;
      if (t && t.closest && t.closest('#bgm-btn')) return;
      if (want !== 'on' || !a.paused) return;
      resume();
    };
    var evs = ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'click', 'wheel'];
    for (var i = 0; i < evs.length; i++) {
      document.addEventListener(evs[i], gesture, { capture: true, passive: true });
      window.addEventListener(evs[i], gesture, { capture: true, passive: true });
    }
    var toggle = function () {
      // 期望开、却因浏览器策略没在响：这一下点击是「重试播放」，不能翻转成关闭
      if (want === 'on' && a.paused) { resume(); return; }
      want = (want === 'on') ? 'off' : 'on';
      setWant(want);
      if (want === 'on') { resume(); }
      else { try { a.pause(); } catch (e) {} }
      paint();
    };
    var mount = function () {
      if (!isMobile) return; // 桌面端不显示图标
      if (document.getElementById('bgm-btn')) { btn = document.getElementById('bgm-btn'); paint(); return; }
      btn = document.createElement('button');
      btn.id = 'bgm-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'BGM');
      btn.textContent = '\uD83D\uDD07';
      var st = btn.style;
      st.position = 'fixed'; st.left = '10px'; st.bottom = 'calc(18px + env(safe-area-inset-bottom, 0px))';
      st.width = '48px'; st.height = '48px'; st.borderRadius = '50%'; st.border = '1px solid #99d6cc';
      st.background = '#ffffff'; st.fontSize = '20px'; st.lineHeight = '1';
      st.zIndex = '2147483000'; st.padding = '0'; st.touchAction = 'manipulation';
      st.boxShadow = '0 2px 8px rgba(0, 0, 0, .12)';
      btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); }, true);
      document.body.appendChild(btn);
      paint();
    };
    window.addEventListener('pagehide', function () { try { a.pause(); } catch (e) {} paint(); });
    window.addEventListener('pageshow', function () { resume(); paint(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'hidden') { resume(); paint(); }
    }, { capture: true });
    if (document.body) { mount(); } else { document.addEventListener('DOMContentLoaded', mount); window.addEventListener('load', mount); }
    a.addEventListener('play', paint); a.addEventListener('pause', paint);
    resume(); paint();
  } catch (e) { /* BGM 不能带崩页面 */ }
})();
