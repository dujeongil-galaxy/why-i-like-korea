/* ============================================================
   哈韩，也要有一个理由 — interactions (4 languages)

   Page copy for every language is baked into that language's static
   HTML by scripts/build-i18n.mjs. This file only handles:
     - scroll reveal
     - the lamp counter
     - the "write your own reason" card
   Runtime strings come from window.SITE_I18N[body[data-lang]].js.

   No network calls. No tracking. User input goes through textContent.
   ============================================================ */
(function () {
  'use strict';

  var lang = document.body.getAttribute('data-lang') || 'zh';
  var all = window.SITE_I18N || {};
  var strings = (all[lang] && all[lang].js) || (all.zh && all.zh.js) || {};
  function t(key, fallback) {
    return Object.prototype.hasOwnProperty.call(strings, key) ? strings[key] : fallback;
  }

  /* 2026-12-01 站长指令：全站不做任何自动展开 / 自动显现。
     - 歌词 <details> 的初始态由 HTML 决定（无 open = 收起），脚本不再干预；
     - 滚动显现（reveal）整段移除，内容静态直显；
     - 折叠内容统一由页头「全部展开」开关手动控制。 */

  /* ---- a small lamp, stored only in this browser ---- */
  var STORE_KEY = 'a-reason-lamp-count';
  var lampArt = document.getElementById('lampArt');
  var lampButton = document.getElementById('lampButton');
  var lampButtonText = document.getElementById('lampButtonText');
  var lampCountEl = document.getElementById('lampCount');
  var lampOffText = lampButtonText ? lampButtonText.textContent : ''; /* already localised in HTML */
  var count = 0;

  try {
    var saved = window.localStorage.getItem(STORE_KEY);
    if (saved !== null) {
      var parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= 0) { count = parsed; }
    }
  } catch (e) {
    /* storage may be blocked; the button still works for this visit */
  }

  function renderLamp() {
    if (lampCountEl) { lampCountEl.textContent = String(count); }
    if (count > 0 && lampArt) { lampArt.classList.add('is-lit'); }
    if (count > 0 && lampButton) { lampButton.classList.add('is-on'); }
    if (lampButtonText) {
      lampButtonText.textContent = count > 0 ? t('lamp.on', '再留一盏灯') : lampOffText;
    }
  }

  renderLamp();

  if (lampButton) {
    lampButton.addEventListener('click', function () {
      count += 1;
      try { window.localStorage.setItem(STORE_KEY, String(count)); } catch (e) { /* ignore */ }
      renderLamp();
      if (lampArt) {
        lampArt.classList.remove('is-lit');
        /* restart the gentle blink animation */
        void lampArt.offsetWidth;
        lampArt.classList.add('is-lit');
      }
    });
  }

  /* ---- write your own reason ---- */
  var input = document.getElementById('myReason');
  var makeCard = document.getElementById('makeCard');
  var cardArea = document.getElementById('cardArea');
  var cardText = document.getElementById('cardText');
  var copyCard = document.getElementById('copyCard');
  var copyStatus = document.getElementById('copyStatus');
  var fallbackText = t('card.fallback', '我喜欢这里，因为它让善意有落脚的地方。');

  function buildCard() {
    if (!input || !cardText || !cardArea) { return; }
    var value = input.value.trim() || fallbackText;
    cardText.textContent = value;               /* textContent keeps user input inert */
    cardArea.hidden = false;
    if (copyStatus) { copyStatus.textContent = ''; }
  }

  if (makeCard) { makeCard.addEventListener('click', buildCard); }
  if (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); buildCard(); }
    });
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  if (copyCard) {
    copyCard.addEventListener('click', function () {
      var text = (cardText && cardText.textContent) || '';
      var full = text + t('copy.suffix', '\n—— 哈韩，也要有一个理由 · 这个世界不能没有小猫');
      copyToClipboard(full).then(function () {
        if (copyStatus) { copyStatus.textContent = t('copy.ok', '已复制，可以贴给朋友了。'); }
      }).catch(function () {
        if (copyStatus) { copyStatus.textContent = t('copy.fail', '复制没成功，可以直接选中卡片文字。'); }
      });
    });
  }

  /* ---- 手机端导航（2026-11-27 站长指令） ----
     一级 = 头部菜单键（语言切换 CN 左边）；二级 = 导航项；
     三级 = 站长推荐子项，面板从**左侧**展开（CSS translateX(-100%) → 0），不是从右边。
     纯本地逻辑，无网络请求。 */
  (function () {
    var toggle = document.querySelector('.nav-toggle');
    var panel = document.getElementById('mobile-nav');
    if (!toggle || !panel) { return; }
    var parentBtn = panel.querySelector('.mobile-nav-pane-main .mobile-nav-parent');
    var subPane = document.getElementById('mobile-nav-picks');
    var backBtn = subPane ? subPane.querySelector('.mobile-nav-back') : null;
    var gamesBtn = subPane ? subPane.querySelector('.mobile-nav-parent') : null;
    var gamesPane = document.getElementById('mobile-nav-games');
    var gamesBackBtn = gamesPane ? gamesPane.querySelector('.mobile-nav-back') : null;
    var SUB_MS = 300;

    function isSubOpen() { return panel.classList.contains('is-sub-open'); }
    function isGamesOpen() { return panel.classList.contains('is-games-open'); }

    function closeGames() {
      if (!gamesPane) { return; }
      panel.classList.remove('is-games-open');
      if (gamesBtn) { gamesBtn.setAttribute('aria-expanded', 'false'); }
      window.setTimeout(function () {
        if (!isGamesOpen()) { gamesPane.hidden = true; }
      }, SUB_MS);
    }

    function openGames() {
      if (!gamesPane) { return; }
      gamesPane.hidden = false;
      void gamesPane.offsetWidth;
      panel.classList.add('is-games-open');
      if (gamesBtn) { gamesBtn.setAttribute('aria-expanded', 'true'); }
    }

    function closeSub() {
      if (!subPane) { return; }
      closeGames();
      panel.classList.remove('is-sub-open');
      if (parentBtn) { parentBtn.setAttribute('aria-expanded', 'false'); }
      window.setTimeout(function () {
        if (!isSubOpen()) { subPane.hidden = true; }
      }, SUB_MS);
    }

    function openSub() {
      if (!subPane) { return; }
      subPane.hidden = false;
      void subPane.offsetWidth; /* 强制回流，让滑入从屏外开始 */
      panel.classList.add('is-sub-open');
      if (parentBtn) { parentBtn.setAttribute('aria-expanded', 'true'); }
    }

    function setPanel(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
      if (!open) { closeSub(); }
    }

    toggle.addEventListener('click', function () {
      setPanel(panel.hidden);
    });

    if (parentBtn) {
      parentBtn.addEventListener('click', function () {
        if (isSubOpen()) { closeSub(); } else { openSub(); }
      });
    }

    if (gamesBtn) {
      gamesBtn.addEventListener('click', function () {
        if (isGamesOpen()) { closeGames(); } else { openGames(); }
      });
    }

    if (backBtn) { backBtn.addEventListener('click', closeSub); }
    if (gamesBackBtn) { gamesBackBtn.addEventListener('click', closeGames); }

    panel.addEventListener('click', function (e) {
      var target = e.target;
      var link = target && target.closest ? target.closest('a[href^="#"]') : null;
      if (link) { setPanel(false); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      if (isGamesOpen()) { closeGames(); return; }
      if (isSubOpen()) { closeSub(); return; }
      if (!panel.hidden) { setPanel(false); toggle.focus(); }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 720 && !panel.hidden) { setPanel(false); }
    });
  })();

  /* ---- 分区搜索（看韩剧 / 听K-POP / 游戏）；中文支持拼音与首字母模糊 ---- */
  (function () {
    var PY = window.SXG_PINYIN || {};
    var isZh = (lang === 'zh');
    function pyOf(s) {
      var full = '', ini = '';
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i), p = PY[ch];
        if (p) { full += p; ini += p.charAt(0); }
        else { var lc = ch.toLowerCase(); if ((lc >= 'a' && lc <= 'z') || (lc >= '0' && lc <= '9')) { full += lc; ini += lc; } }
      }
      return { full: full, ini: ini };
    }
    var SCOPES = [
      { box: 'searchDrama', containers: ['picks-dramas'] },
      { box: 'searchKpop', containers: ['picks-kpop'] },
      { box: 'searchPC', containers: ['picks-pc-games'] },
      { box: 'searchMobile', containers: ['picks-mobile-games'] }
    ];
    SCOPES.forEach(function (sc) {
      var inp = document.getElementById(sc.box);
      if (!inp) return;
      var cards = [];
      sc.containers.forEach(function (id) {
        var c = document.getElementById(id);
        if (c) cards = cards.concat(Array.prototype.slice.call(c.querySelectorAll('.pick-card')));
      });
      var meta = cards.map(function (card) {
        var text = card.textContent || '';
        var raw = text.toLowerCase().replace(/\s+/g, '');
        var p = isZh ? pyOf(text) : null;
        return { card: card, raw: raw, full: p ? p.full : '', ini: p ? p.ini : '' };
      });
      inp.addEventListener('input', function () {
        var q = inp.value.trim().toLowerCase();
        var qn = q.replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
        meta.forEach(function (o) {
          var hit = !qn || o.raw.indexOf(qn) >= 0 || (isZh && (o.full.indexOf(qn) >= 0 || o.ini.indexOf(qn) >= 0));
          o.card.style.display = hit ? '' : 'none';
        });
      });
    });
  })();

  /* ---- 站长推荐下拉菜单：鼠标悬停展开（2026-12-01 站长明确「要的就是鼠标悬停」）----
     鼠标从导航文字移向四个子项会经过 8px 空隙，纯 :hover 一离开就收起、子项点不上。
     做法：mouseenter 立刻加 is-open；mouseleave 后等 CLOSE_DELAY 毫秒再移除；
     期间回到菜单（含透明桥）就取消定时器。键盘 focus 同样给延迟。 */
  (function () {
    var dd = document.querySelector('.nav-dropdown');
    if (!dd) return;
    var CLOSE_DELAY = 400;
    var timer = null;
    function cancelClose() {
      if (timer !== null) { window.clearTimeout(timer); timer = null; }
    }
    function openNow() {
      cancelClose();
      dd.classList.add('is-open');
    }
    function closeNow() {
      cancelClose();
      dd.classList.remove('is-open');
    }
    function closeLater() {
      cancelClose();
      timer = window.setTimeout(function () {
        dd.classList.remove('is-open');
        timer = null;
      }, CLOSE_DELAY);
    }
    dd.addEventListener('mouseenter', openNow);
    dd.addEventListener('mouseleave', closeLater);
    dd.addEventListener('focusin', openNow);
    dd.addEventListener('focusout', function (e) {
      if (!dd.contains(e.relatedTarget)) closeLater();
    });
    var links = dd.querySelectorAll('.nav-dropdown-menu a');
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', closeNow);
    });
  })();

  /* ---- 三级菜单「玩游戏 → 端游/手游/加速器/韩综」同样给延迟关闭 ----
     2026-12-03 站长：鼠标根本放不上去。原三级只靠 CSS :hover，一离开就收起；
     这里复用二级菜单的做法：mouseenter 立刻开，mouseleave 后延迟再关，
     期间回到菜单（含透明桥）就取消定时器。键盘 focus 同样给延迟。
     2026-12-04 站长：400ms 仍容易打滑，三级单独放宽到 900ms（二级保持 400ms）。 */
  (function () {
    var games = document.querySelector('.nav-dropdown-games');
    if (!games) return;
    var CLOSE_DELAY = 900;
    var timer = null;
    function cancelClose() {
      if (timer !== null) { window.clearTimeout(timer); timer = null; }
    }
    function openNow() {
      cancelClose();
      games.classList.add('is-open');
    }
    function closeNow() {
      cancelClose();
      games.classList.remove('is-open');
    }
    function closeLater() {
      cancelClose();
      timer = window.setTimeout(function () {
        games.classList.remove('is-open');
        timer = null;
      }, CLOSE_DELAY);
    }
    games.addEventListener('mouseenter', openNow);
    games.addEventListener('mouseleave', closeLater);
    games.addEventListener('focusin', openNow);
    games.addEventListener('focusout', function (e) {
      if (!games.contains(e.relatedTarget)) closeLater();
    });
    var links = games.querySelectorAll('.nav-dropdown-submenu a');
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', closeNow);
    });
  })();

  /* 附页（appendix）默认收起（站长 2026-11-25 指令，2026-12-02 扩展到手机端）：
     点击「附页：…」按钮才展开，再点一次收起；全视口一致，不再按屏幕宽度放行直接跳转。 */
  (function () {
    var APPENDIX_IDS = ['1thek-note', 'film-note'];
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#' || href.length < 2) return;
      var panel = document.getElementById(href.slice(1));
      if (!panel || APPENDIX_IDS.indexOf(panel.id) < 0) return;
      if (a.closest('#mobile-nav')) return; /* 手机菜单里的链接仍按导航逻辑关闭菜单 */
      e.preventDefault();
      var open = panel.classList.toggle('is-open');
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  })();

  /* 2026-12-02：《给你宇宙》译名说明半屏弹窗。
     只在点击入口按钮时打开；Esc、关闭按钮、遮罩均可关闭；关闭后焦点回到原按钮。 */
  (function () {
    var modal = null;
    var lastTrigger = null;

    function closeReviewModal() {
      if (!modal) return;
      modal.hidden = true;
      modal = null;
      document.body.classList.remove('review-modal-open');
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    }

    function openReviewModal(id, trigger) {
      var next = document.getElementById(id);
      if (!next || !next.classList.contains('review-modal')) return;
      modal = next;
      lastTrigger = trigger;
      modal.hidden = false;
      document.body.classList.add('review-modal-open');
      var close = modal.querySelector('.review-modal-close');
      if (close) close.focus();
    }

    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var opener = el.closest('[data-review-open]');
      if (opener) {
        openReviewModal(opener.getAttribute('data-review-open'), opener);
        return;
      }
      if (el.closest('[data-review-close]')) closeReviewModal();
    });

    document.addEventListener('keydown', function (e) {
      if (!modal) return;
      if (e.key === 'Escape') {
        closeReviewModal();
        return;
      }
      if (e.key !== 'Tab') return;
      var items = modal.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  })();

  /* 2026-12-04 站长：年龄弹窗年月日一律下拉。年份 1970年之前 + 1971~今年；
     2026-12-07 站长「每一年的2月都有28天吗？重做！」：日选项按年/月实时重建，
     不保留任何无效日期（2 月 28/29，4/6/9/11 月 30，其余 31）；
     提交时再校验一次，避免绕过 UI 传无效日期。不联网、不存储。 */
  var AGE_YEAR_FLOOR = 1971;
  function ageDaysInMonth(y, m) {
    var mm = Number(m);
    if (!mm || mm < 1 || mm > 12) return 0;
    if (mm === 2) {
      if (y === 'before1970') return 29; /* 1970 年之前含闰年，允许 2 月 29 日 */
      var yy = Number(y);
      return (yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0)) ? 29 : 28;
    }
    if (mm === 4 || mm === 6 || mm === 9 || mm === 11) return 30;
    return 31;
  }
  function ageFillYears(yearEl) {
    if (!yearEl || !yearEl.options || !yearEl.options.length) return;
    var last = Number(yearEl.options[yearEl.options.length - 1].value);
    var thisYear = new Date().getFullYear();
    for (var y = last + 1; y <= thisYear; y++) {
      var o = document.createElement('option');
      o.value = String(y);
      o.textContent = String(y);
      yearEl.appendChild(o);
    }
  }
  function ageSyncDays(yearEl, monthEl, dayEl) {
    if (!yearEl || !monthEl || !dayEl) return;
    var max = ageDaysInMonth(yearEl.value, monthEl.value);
    var current = String(dayEl.value).trim();
    var selected = Number(current);
    /* 2026-12-20 站长：年月日一律先显示「-」占位，不默认勾选任何日期。
       年、月未选时 ageDaysInMonth 返回 0，日下拉只剩占位项。 */
    var blank = current === '' || max === 0;
    if (!blank && !(selected >= 1 && selected <= max)) selected = max;
    /* 重建 options：旧实现只隐藏/禁用 29~31，部分浏览器照样显示甚至可选，
       2025 年 2 月仍能挑到 29 日。现在只生成当月真实存在的日期。 */
    dayEl.innerHTML = '';
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '-';
    dayEl.appendChild(placeholder);
    for (var d = 1; d <= max; d++) {
      var o = document.createElement('option');
      o.value = String(d);
      o.textContent = String(d);
      dayEl.appendChild(o);
    }
    dayEl.value = blank ? '' : String(selected);
  }
  function ageParseBirth(y, m, d) {
    if (!/^\d{1,2}$/.test(String(m)) || !/^\d{1,2}$/.test(String(d))) return null;
    var mm = Number(m), dd = Number(d);
    if (mm < 1 || mm > 12 || dd < 1 || dd > ageDaysInMonth(y, mm)) return null;
    var before = y === 'before1970';
    if (!before && (!/^\d{4}$/.test(String(y)) || Number(y) < AGE_YEAR_FLOOR || Number(y) > new Date().getFullYear())) return null;
    var yy = before ? 1968 : Number(y); /* 1968 是闰年，代表 1970 年之前的闰年 */
    var birth = new Date(Date.UTC(yy, mm - 1, dd));
    if (birth.getUTCFullYear() !== yy || birth.getUTCMonth() !== mm - 1 || birth.getUTCDate() !== dd) return null;
    return birth;
  }

  /* 2026-12-04 站长：FIESTAR MV 打 15+，点按钮弹出生年月日确认。
     只按用户填写的日期判断是否满 15 岁——不核验身份、不联网、不存储。
     未满则拦截不跳转；满 15 岁则在新标签打开链接原本的 href。 */
  (function () {
    var AGE_MIN = 15;
    var modal = document.getElementById('fiestar-age-modal');
    if (!modal) return;
    var form = modal.querySelector('[data-age-form]');
    var yearEl = modal.querySelector('[data-age-year]');
    var monthEl = modal.querySelector('[data-age-month]');
    var dayEl = modal.querySelector('[data-age-day]');
    var errEl = modal.querySelector('[data-age-error]');
    var pendingHref = null;
    var lastTrigger = null;

    ageFillYears(yearEl);
    ageSyncDays(yearEl, monthEl, dayEl);
    if (yearEl) yearEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });
    if (monthEl) monthEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });

    function showError(key) { errEl.textContent = t(key); errEl.hidden = false; }
    function clearError() { errEl.textContent = ''; errEl.hidden = true; }
    function close() {
      modal.hidden = true;
      pendingHref = null;
      document.body.classList.remove('age-modal-open');
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    }
    function open(href, trigger) {
      pendingHref = href;
      lastTrigger = trigger;
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      modal.hidden = false;
      document.body.classList.add('age-modal-open');
      if (yearEl && yearEl.focus) yearEl.focus();
    }
    /* 用 UTC 构造日期，避免本地时区把 00:00 推到前一天。 */
    function parseBirth(y, m, d) { return ageParseBirth(y, m, d); }
    function isOldEnough(birth) {
      var today = new Date();
      var cutoff = new Date(Date.UTC(today.getUTCFullYear() - AGE_MIN, today.getUTCMonth(), today.getUTCDate()));
      return birth <= cutoff;
    }
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var gate = el.closest('[data-age-gate="fiestar"]');
      if (gate) {
        e.preventDefault();
        /* 2026-12-07 站长：目标地址只放 data-age-href，按钮不设 href，
           浏览器状态栏不会提前暴露链接，绕过年龄确认就没有意义。 */
        open(gate.getAttribute('data-age-href'), gate);
        return;
      }
      if (el.closest('[data-age-close]')) close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();
      var birth = parseBirth(String(yearEl.value).trim(), String(monthEl.value).trim(), String(dayEl.value).trim());
      if (!birth) { showError('picks.fiestar.ageInvalid'); return; }
      if (birth > new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()))) {
        showError('picks.fiestar.ageFuture');
        return;
      }
      if (!isOldEnough(birth)) { showError('picks.fiestar.ageDenied'); return; }
      var href = pendingHref;
      close();
      if (href) window.open(href, '_blank', 'noopener,noreferrer');
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var items = modal.querySelectorAll('button, input, select, [href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  })();

  /* 2026-12-22 站长：Dr.Hong 卡打 15+，点按钮弹出生年月日确认。
     只按用户填写的日期判断是否满 15 岁——不核验身份、不联网、不存储。
     未满则拦截不跳转；满 15 岁则在新标签打开链接原本的 href。 */
  (function () {
    var AGE_MIN = 15;
    var modal = document.getElementById('drhong-age-modal');
    if (!modal) return;
    var form = modal.querySelector('[data-age-form]');
    var yearEl = modal.querySelector('[data-age-year]');
    var monthEl = modal.querySelector('[data-age-month]');
    var dayEl = modal.querySelector('[data-age-day]');
    var errEl = modal.querySelector('[data-age-error]');
    var pendingHref = null;
    var lastTrigger = null;

    ageFillYears(yearEl);
    ageSyncDays(yearEl, monthEl, dayEl);
    if (yearEl) yearEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });
    if (monthEl) monthEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });

    function showError(key) { errEl.textContent = t(key); errEl.hidden = false; }
    function clearError() { errEl.textContent = ''; errEl.hidden = true; }
    function close() {
      modal.hidden = true;
      pendingHref = null;
      document.body.classList.remove('age-modal-open');
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    }
    function open(href, trigger) {
      pendingHref = href;
      lastTrigger = trigger;
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      modal.hidden = false;
      document.body.classList.add('age-modal-open');
      if (yearEl && yearEl.focus) yearEl.focus();
    }
    /* 用 UTC 构造日期，避免本地时区把 00:00 推到前一天。 */
    function parseBirth(y, m, d) { return ageParseBirth(y, m, d); }
    function isOldEnough(birth) {
      var today = new Date();
      var cutoff = new Date(Date.UTC(today.getUTCFullYear() - AGE_MIN, today.getUTCMonth(), today.getUTCDate()));
      return birth <= cutoff;
    }
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var gate = el.closest('[data-age-gate="drhong"]');
      if (gate) {
        e.preventDefault();
        /* 2026-12-07 站长：目标地址只放 data-age-href，按钮不设 href，
           浏览器状态栏不会提前暴露链接，绕过年龄确认就没有意义。 */
        open(gate.getAttribute('data-age-href'), gate);
        return;
      }
      if (el.closest('[data-age-close]')) close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();
      var birth = parseBirth(String(yearEl.value).trim(), String(monthEl.value).trim(), String(dayEl.value).trim());
      if (!birth) { showError('picks.drhong.ageInvalid'); return; }
      if (birth > new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()))) {
        showError('picks.drhong.ageFuture');
        return;
      }
      if (!isOldEnough(birth)) { showError('picks.drhong.ageDenied'); return; }
      var href = pendingHref;
      close();
      if (href) window.open(href, '_blank', 'noopener,noreferrer');
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var items = modal.querySelectorAll('button, input, select, [href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  })();

  /* 2026-12-04 站长：GIRLCRUSH《오빠 나 믿지?》歌词含成人向暗示。
     中文/英文/日文页标 18+、韩文页按韩国标准标 19+，门槛按页面语言取 18/19。
     只按用户填写的出生日期判定，不核验身份、不联网、不存储。 */
  (function () {
    var AGE_MIN = (document.body.getAttribute('data-lang') === 'ko') ? 19 : 18;
    var modal = document.getElementById('girlcrush-age-modal');
    if (!modal) return;
    var form = modal.querySelector('[data-age-form]');
    var yearEl = modal.querySelector('[data-age-year]');
    var monthEl = modal.querySelector('[data-age-month]');
    var dayEl = modal.querySelector('[data-age-day]');
    var errEl = modal.querySelector('[data-age-error]');
    var pendingHref = null;
    var lastTrigger = null;

    ageFillYears(yearEl);
    ageSyncDays(yearEl, monthEl, dayEl);
    if (yearEl) yearEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });
    if (monthEl) monthEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });

    function showError(key) { errEl.textContent = t(key); errEl.hidden = false; }
    function clearError() { errEl.textContent = ''; errEl.hidden = true; }
    function close() {
      modal.hidden = true;
      pendingHref = null;
      document.body.classList.remove('age-modal-open');
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    }
    function open(href, trigger) {
      pendingHref = href;
      lastTrigger = trigger;
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      modal.hidden = false;
      document.body.classList.add('age-modal-open');
      if (yearEl && yearEl.focus) yearEl.focus();
    }
    function parseBirth(y, m, d) { return ageParseBirth(y, m, d); }
    function isOldEnough(birth) {
      var today = new Date();
      var cutoff = new Date(Date.UTC(today.getUTCFullYear() - AGE_MIN, today.getUTCMonth(), today.getUTCDate()));
      return birth <= cutoff;
    }
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var gate = el.closest('[data-age-gate="girlcrush"]');
      if (gate) {
        e.preventDefault();
        /* 2026-12-07 站长：目标地址只放 data-age-href，按钮不设 href，
           浏览器状态栏不会提前暴露链接，绕过年龄确认就没有意义。 */
        open(gate.getAttribute('data-age-href'), gate);
        return;
      }
      if (el.closest('[data-age-close]')) close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();
      var birth = parseBirth(String(yearEl.value).trim(), String(monthEl.value).trim(), String(dayEl.value).trim());
      if (!birth) { showError('picks.girlcrush.ageInvalid'); return; }
      if (birth > new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()))) {
        showError('picks.girlcrush.ageFuture');
        return;
      }
      if (!isOldEnough(birth)) { showError('picks.girlcrush.ageDenied'); return; }
      var href = pendingHref;
      close();
      if (href) window.open(href, '_blank', 'noopener,noreferrer');
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var items = modal.querySelectorAll('button, input, select, [href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  })();

  /* 2026-12-15 站长：SIX BOMB《10년만 기다려 베이베》MV 因造型争议按成人向处理。
     中文/英文/日文页标 18+、韩文页按韩国标准标 19+，门槛按页面语言取 18/19。
     只按用户填写的出生日期判定，不核验身份、不联网、不存储。 */
  (function () {
    var AGE_MIN = (document.body.getAttribute('data-lang') === 'ko') ? 19 : 18;
    var modal = document.getElementById('sixbomb-age-modal');
    if (!modal) return;
    var form = modal.querySelector('[data-age-form]');
    var yearEl = modal.querySelector('[data-age-year]');
    var monthEl = modal.querySelector('[data-age-month]');
    var dayEl = modal.querySelector('[data-age-day]');
    var errEl = modal.querySelector('[data-age-error]');
    var pendingHref = null;
    var lastTrigger = null;

    ageFillYears(yearEl);
    ageSyncDays(yearEl, monthEl, dayEl);
    if (yearEl) yearEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });
    if (monthEl) monthEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });

    function showError(key) { errEl.textContent = t(key); errEl.hidden = false; }
    function clearError() { errEl.textContent = ''; errEl.hidden = true; }
    function close() {
      modal.hidden = true;
      pendingHref = null;
      document.body.classList.remove('age-modal-open');
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
      lastTrigger = null;
    }
    function open(href, trigger) {
      pendingHref = href;
      lastTrigger = trigger;
      clearError();
      form.reset();
      ageSyncDays(yearEl, monthEl, dayEl);
      modal.hidden = false;
      document.body.classList.add('age-modal-open');
      if (yearEl && yearEl.focus) yearEl.focus();
    }
    function parseBirth(y, m, d) { return ageParseBirth(y, m, d); }
    function isOldEnough(birth) {
      var today = new Date();
      var cutoff = new Date(Date.UTC(today.getUTCFullYear() - AGE_MIN, today.getUTCMonth(), today.getUTCDate()));
      return birth <= cutoff;
    }
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var gate = el.closest('[data-age-gate="sixbomb"]');
      if (gate) {
        e.preventDefault();
        /* 2026-12-07 站长：目标地址只放 data-age-href，按钮不设 href，
           浏览器状态栏不会提前暴露链接，绕过年龄确认就没有意义。 */
        open(gate.getAttribute('data-age-href'), gate);
        return;
      }
      if (el.closest('[data-age-close]')) close();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();
      var birth = parseBirth(String(yearEl.value).trim(), String(monthEl.value).trim(), String(dayEl.value).trim());
      if (!birth) { showError('picks.sixbomb.ageInvalid'); return; }
      if (birth > new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()))) {
        showError('picks.sixbomb.ageFuture');
        return;
      }
      if (!isOldEnough(birth)) { showError('picks.sixbomb.ageDenied'); return; }
      var href = pendingHref;
      close();
      if (href) window.open(href, '_blank', 'noopener,noreferrer');
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var items = modal.querySelectorAll('button, input, select, [href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  })();

  /* ---------- 锚点跳转：懒加载会持续撑高文档，滚动到位后继续校正 ---------- */
  /* 问题：首屏 122 张图片均为 loading="lazy"，点击导航后文档高度仍在增长，
     按点击瞬间的几何位置滚动必然停在目标上方。这里接管页内锚点跳转，
     在一次滚动后持续跟踪目标位置（最长 8 秒或用户主动滚动为止）。 */
  (function () {
    var GAP = 14;
    var SETTLE_MS = 8000;
    var el = null, timer = null, deadline = 0, userMoved = false;

    function headerHeight() {
      var h = document.querySelector('.site-header');
      return h ? h.getBoundingClientRect().height : 0;
    }
    function wantTop(target) {
      return Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - headerHeight() - GAP);
    }
    function tick() {
      timer = null;
      if (!el || userMoved) return;
      var want = wantTop(el);
      if (Math.abs(window.pageYOffset - want) > 4) {
        window.scrollTo({ top: want, behavior: 'smooth' });
      }
      if (Date.now() < deadline) timer = setTimeout(tick, 300);
    }
    function goTo(target, keepHash) {
      el = target;
      userMoved = false;
      deadline = Date.now() + SETTLE_MS;
      window.scrollTo({ top: wantTop(target), behavior: 'smooth' });
      if (timer) clearTimeout(timer);
      timer = setTimeout(tick, 320);
      if (!keepHash && history.replaceState) history.replaceState(null, '', '#' + target.id);
    }

    function markMoved() { userMoved = true; }
    document.addEventListener('pointerdown', markMoved, { passive: true });
    document.addEventListener('wheel', markMoved, { passive: true });
    document.addEventListener('touchstart', markMoved, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'PageDown' || e.key === 'PageUp' ||
          e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'End' || e.key === 'Home') {
        markMoved();
      }
    });

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      goTo(target);
    });

    window.addEventListener('hashchange', function () {
      var id = location.hash.slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (target) goTo(target, true);
    });

    /* 带 hash 直接打开时，浏览器在图片加载前就完成了原生跳转，
       页面随后被懒加载撑高，落点会停在目标上方数屏。加载完成后重走一次校正。 */
    function settleInitialHash() {
      var id = location.hash.slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (target) goTo(target, true);
    }
    if (document.readyState === 'complete') settleInitialHash();
    else window.addEventListener('load', settleInitialHash);
  })();
})();
