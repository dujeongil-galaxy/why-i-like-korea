/* ==========================================================================
   文章弹窗：《别让游戏变成女性玩家的社交游乐场》
   --------------------------------------------------------------------------
   站长 2026-12-13 指令：仿照 dating-data-factcheck 首页的 notice-modal.js，
   在本站中文首页加一个弹窗，贴出这篇文章全文，并注明由 ChatGPT 撰写。
   文章按站长给的原文照贴，不改写、不删段、不缓和语气，仅做分段排版。

   与参考弹窗一致：零依赖（样式与 DOM 全部由本文件注入），不改页面原有
   CSS / 结构；进中文首页即弹，无锁定、无冷却、无 localStorage 记忆；
   × /「我已阅读，继续浏览」按钮 / 点遮罩 / Esc 均可关。
   按页面语言决定展示范围：lang 不以 zh 开头时整段静默跳过。
   本弹窗 z-index 1300，高于站内原有 review-modal / age-modal 的 1000。
   ========================================================================== */
(function () {
  'use strict';

  var lang = (document.documentElement.lang || '').toLowerCase();
  if (lang.indexOf('zh') !== 0) return;

  var CONFIG = {
    tag: '站长文章',
    title: '别让游戏变成女性玩家的社交游乐场',
    byline: '本文由 ChatGPT 撰写，站长原文照贴。',
    sections: [
      {
        heading: '引',
        paragraphs: [
          '随着网络游戏的发展，越来越多的女性玩家开始加入各种多人在线游戏。女性玩家的加入，本来是一件值得欢迎的事情，游戏也因此拥有了更加多元化的玩家群体。',
          '然而，与此同时，一些游戏中的团队合作环境也开始出现令人不快的现象。尤其是在部分女性玩家的游戏行为中，公开羞辱队友、拉拢对方阵营围攻自己队友，甚至把这种行为当作社交乐趣的情况，实在让人难以理解。',
          '这篇文章，便是想谈谈我在游戏中遇到的这类现象。'
        ]
      },
      {
        heading: '正文',
        paragraphs: [
          '当我进入游戏以后，最让我感到奇怪的，并不是某些玩家技术有多差，而是有些玩家究竟把团队合作当成了什么。',
          '在正常的团队游戏中，玩家被分配到同一个队伍，就意味着双方至少在当前对局中拥有共同的目标。无论技术水平如何，队友之间都应该保持最基本的尊重。一个人玩得不好，可以提醒，可以批评，也可以提出战术建议。但是，我实在无法理解，为什么有些玩家会选择直接在公共频道羞辱自己的队友。',
          '举个例子，假设游戏中有四名玩家，1和2属于A队，3和4属于B队。2的游戏水平比较差，于是1便在公共频道向3喊话：「姐妹，我们联合起来杀了这个2吧！」',
          '请问，这究竟是一种什么样的团队合作？',
          '2明明是1的队友，却因为技术不够好，被自己的队友主动出卖。更令人不舒服的是，1甚至不满足于自己针对2，还要主动拉拢敌方玩家，把原本的对抗关系变成对一个人的联合围攻。',
          '我想请问这些玩家，难道一个人玩得不好，就连作为队友的基本尊严都不需要保留了吗？',
          '如果说这只是偶尔发生的一次意外，那么也许还可以理解。但是，如果类似的事情反复发生，那么就很难再把它简单归结为某个玩家一时兴起。一个玩家可以技术不好，可以不熟悉游戏，可以在对局中犯错，但这些都不应该成为被队友公开羞辱的理由。',
          '更让我感到奇怪的是，有些玩家似乎特别喜欢使用「姐妹」这样的称呼来建立临时的社交关系。原本只是两个互不相识的玩家，却因为同样是女性，便迅速以姐妹相称，甚至可以在公共频道里互相拉拢。',
          '我并不反对女性玩家之间建立友谊，也不反对玩家在游戏中结交朋友。但是，友谊难道就意味着可以随意出卖其他队友吗？如果今天被针对的是自己的姐妹，明天被针对的就是一个不认识的队友，那么这种所谓的社交究竟建立在什么基础上？',
          '是游戏规则，还是单纯看谁更合自己的心意？',
          '所以，我希望游戏运营商能够认真对待这种现象。往小事上说，公开羞辱队友会直接破坏一场对局的体验；往大事上说，如果这种行为长期得不到约束，那么正常玩家还有什么理由相信自己的队友？',
          '退一步讲，就算这些玩家认为自己只是在开玩笑，那么请问，被公开拉出来围攻的玩家是否也觉得好笑？如果被针对的人明确表示反感，这种行为还能被称为玩笑吗？',
          '我实在不希望多人团队游戏最终变成一个依靠社交关系决定谁可以被围攻的地方。游戏本来应该依靠规则、技术和团队配合来决定胜负，而不是让某些玩家利用自己的社交关系，在公共频道里组织针对队友的行动。',
          '如果一个玩家可以因为技术不好而被自己的队友公开出卖，那么下一次又会是什么理由？不够会说话？不够合群？没有跟着某个小团体行动？',
          '我们已经受够了这种破坏团队合作的行为。没理由让正常玩家在认真进行一场游戏的时候，还要担心自己的队友突然在公共频道里联合敌方针对自己。',
          '我想请问游戏运营商：如果以上的现象继续发展下去，正常玩家因此离开游戏，该由谁来负责？'
        ]
      },
      {
        heading: '后记',
        paragraphs: [
          '女性玩家的加入，本来不应该成为游戏环境恶化的理由。但是，任何玩家都不应该因为自己的性别、社交关系或者群体身份，就获得破坏团队合作的特权。',
          '我希望游戏运营商能够明白，玩家需要的是公平的游戏环境，而不是一个可以随意羞辱队友、拉帮结派的社交场所。',
          '本文仅针对中国大陆地区的游戏服务器及其社区环境，不代表对海外服务器或所有女性玩家的评价。',
          '有些文章不一定是为了改变什么，也可以只是为了把自己经历过、厌恶过的东西留下来。'
        ]
      }
    ],
    ackLabel: '我已阅读，继续浏览'
  };

  var STYLE_ID = 'game-modal-style';
  var MODAL_ID = 'game-modal';
  var box = null;
  var lastFocus = null;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var css =
      '.gm{position:fixed;inset:0;z-index:1300;display:none;align-items:center;' +
      'justify-content:center;font-family:var(--sans);}' +
      '.gm.is-open{display:flex;}' +
      '.gm__mask{position:absolute;inset:0;background:rgba(44,39,34,.60);' +
      'animation:gm-fade .2s ease;}' +
      '@keyframes gm-fade{from{opacity:0}to{opacity:1}}' +
      '.gm__panel{position:relative;width:min(94vw,760px);max-height:88vh;' +
      'display:flex;flex-direction:column;padding:28px 28px 22px;' +
      'border-radius:18px;background:var(--surface);color:var(--ink);' +
      'border:1px solid var(--line);box-shadow:var(--shadow);' +
      'animation:gm-pop .26s cubic-bezier(.2,.9,.3,1.1);}' +
      '@keyframes gm-pop{from{opacity:0;transform:translateY(14px) scale(.98)}' +
      'to{opacity:1;transform:none}}' +
      '.gm__x{position:absolute;top:12px;right:12px;width:34px;height:34px;' +
      'padding:0;border:1px solid var(--line-strong);border-radius:999px;' +
      'background:var(--surface-2);color:var(--ink-soft);font-size:20px;' +
      'line-height:1;cursor:pointer;transition:background .15s ease,color .15s ease;}' +
      '.gm__x:hover,.gm__x:focus-visible{border-color:var(--accent);color:var(--accent);}' +
      '.gm__body{flex:1 1 auto;overflow-y:auto;min-height:0;padding-right:8px;}' +
      '.gm__tag{display:inline-block;margin-bottom:10px;padding:3px 10px;' +
      'border-radius:999px;background:var(--accent-soft);color:var(--accent);' +
      'border:1px solid var(--line);font-size:12px;letter-spacing:.08em;}' +
      '.gm__title{margin:0 0 8px;font-family:var(--serif);font-size:24px;' +
      'line-height:1.4;font-weight:700;color:var(--ink);}' +
      '.gm__byline{margin:0 0 18px;font-size:12.5px;line-height:1.7;' +
      'color:var(--ink-faint);}' +
      '.gm__h{margin:18px 0 8px;padding-left:10px;border-left:3px solid var(--accent);' +
      'font-family:var(--serif);font-size:16px;font-weight:700;color:var(--ink);}' +
      '.gm__p{margin:0 0 12px;font-size:14.5px;line-height:1.9;color:var(--ink-soft);' +
      'overflow-wrap:anywhere;}' +
      '.gm__foot{display:flex;justify-content:flex-end;flex:0 0 auto;' +
      'border-top:1px solid var(--line);padding-top:14px;margin-top:6px;}' +
      '.gm__ack{padding:10px 22px;border:1px solid var(--accent);border-radius:999px;' +
      'background:var(--accent);color:#fff;font-size:14px;font-weight:700;' +
      'cursor:pointer;font-family:var(--sans);min-height:44px;}' +
      '.gm__ack:hover,.gm__ack:focus-visible{background:var(--surface-2);color:var(--accent);}' +
      '@media (max-width:480px){' +
      '.gm__panel{padding:24px 18px 18px;}.gm__title{font-size:20px;}' +
      '.gm__p{font-size:13.5px;}.gm__h{font-size:15px;}}' +
      '@media (prefers-reduced-motion:reduce){' +
      '.gm__mask,.gm__panel{animation:none;}}';
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function para(text) {
    var p = document.createElement('p');
    p.className = 'gm__p';
    p.textContent = text;
    return p;
  }

  function build() {
    injectStyle();
    box = document.createElement('div');
    box.className = 'gm';
    box.id = MODAL_ID;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'gm-title');

    var mask = document.createElement('div');
    mask.className = 'gm__mask';
    var panel = document.createElement('div');
    panel.className = 'gm__panel';

    var x = document.createElement('button');
    x.className = 'gm__x';
    x.type = 'button';
    x.setAttribute('aria-label', '关闭文章');
    x.textContent = '\u00d7';
    x.onclick = close;

    var body = document.createElement('div');
    body.className = 'gm__body';

    var tag = document.createElement('div');
    tag.className = 'gm__tag';
    tag.textContent = CONFIG.tag;

    var h1 = document.createElement('h2');
    h1.className = 'gm__title';
    h1.id = 'gm-title';
    h1.textContent = CONFIG.title;

    body.appendChild(tag);
    body.appendChild(h1);
    body.appendChild(para(CONFIG.byline));

    CONFIG.sections.forEach(function (section) {
      var h = document.createElement('p');
      h.className = 'gm__h';
      h.textContent = section.heading;
      body.appendChild(h);
      section.paragraphs.forEach(function (t) { body.appendChild(para(t)); });
    });

    var foot = document.createElement('div');
    foot.className = 'gm__foot';
    var ack = document.createElement('button');
    ack.className = 'gm__ack';
    ack.type = 'button';
    ack.textContent = CONFIG.ackLabel;
    ack.onclick = close;
    foot.appendChild(ack);

    panel.appendChild(x);
    panel.appendChild(body);
    panel.appendChild(foot);
    box.appendChild(mask);
    box.appendChild(panel);

    mask.onclick = close;
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box && box.classList.contains('is-open')) close();
    });

    document.body.appendChild(box);
    ack.focus();
  }

  function close() {
    if (!box) return;
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function open() {
    if (!box) build();
    lastFocus = document.activeElement;
    box.removeAttribute('aria-hidden');
    box.classList.add('is-open');
  }

  function init() {
    // 进中文首页即弹：延迟给首屏渲染留时间。无锁定 / 无冷却 / 无记忆。
    setTimeout(function () { open(); }, 600);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
