/* ==========================================================================
   文章弹窗：《别让游戏变成女性玩家的社交游乐场》
   --------------------------------------------------------------------------
   站长 2026-12-13 指令：仿照 dating-data-factcheck 首页的 notice-modal.js，
   在本站中文首页加一个弹窗，贴出这篇文章全文，并注明由 ChatGPT 撰写。
   初版按原文照贴；同日站长发来优化版并认定「优化之后这个版本更好」，
   弹窗全文随之替换为优化版（引 / 正文 / 后记），后记最后两句按站长要求保留。
   仅去掉原文里的 markdown 加粗标记与方括号批注，未改动句子本身。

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
    byline: '本文由 ChatGPT 撰写，站长优化后定稿。',
    sections: [
      {
        heading: '引',
        paragraphs: [
          '随着越来越多的女性玩家进入网络游戏，游戏社区也出现了不少新的社交现象。原本我认为，这并没有什么问题。无论男性还是女性，只要愿意遵守游戏规则，都有资格享受游戏。',
          '但是，在经历了多次类似事件之后，我开始怀疑：某些女性玩家究竟是来玩游戏的，还是来寻找可以供自己取乐的队友的？',
          '我实在不希望一款正常的团队游戏，最终变成某些人依靠性别身份、社交关系和公共频道来欺负其他玩家的地方。'
        ]
      },
      {
        heading: '正文',
        paragraphs: [
          '当我进入游戏以后，最让我感到恶心的事情，并不是遇到技术不好的队友，而是遇到那些自己明明也在团队之中，却偏偏喜欢在公共频道里拉拢敌方玩家，一起针对自己队友的人。',
          '举个例子，假设1和2属于A队，3和4属于B队。2的技术比较差，于是1便在公共频道向3喊话：',
          '「姐妹，我们联合起来杀了这个2吧！」',
          '请问，这究竟是什么行为？',
          '2是你的敌人吗？不是。2是你的对手吗？也不是。2明明是和你处于同一阵营的队友，却因为玩得不好，就要被你主动出卖，甚至还要拉上敌方玩家一起围攻。',
          '更可笑的是，你们甚至不觉得这有什么问题。仿佛只要喊上一声「姐妹」，原本互相敌对的两个人就可以瞬间结成同盟，而那个被出卖的队友，反倒成了一个可以随意拿来取乐的对象。',
          '我实在想不明白，究竟是谁给了你们这样的优越感？',
          '如果一个队友技术不好，你可以嫌弃，可以批评，可以不愿意继续和他组队。但你有什么资格把他当成公共频道里的笑料？你有什么资格主动联合敌方，把本来正常的团队对抗变成针对某一个人的围攻？',
          '更让我无法接受的是，这种行为竟然还可以披着社交的外衣。',
          '「姐妹」两个字，在某些人的嘴里似乎成了一种万能通行证。只要双方都是女性，就可以迅速建立所谓的友谊；至于原本应该遵守的团队规则，至于那个被自己出卖的队友，似乎根本不值得考虑。',
          '我想请问这些玩家，你们究竟有没有最基本的团队意识？',
          '如果你们只是想找姐妹聊天，为什么不去社交软件？如果你们只是想找人陪自己玩，为什么不自己组队？为什么非要进入一款强调团队合作的游戏，然后把其他玩家当成可以随意羞辱和牺牲的对象？',
          '难道整个服务器都必须围着你们的社交关系转吗？',
          '往小事上说，这种行为破坏的是一场游戏的体验；往大事上说，它破坏的是多人游戏最基本的信任关系。',
          '今天，你可以因为一个队友玩得不好，就联合敌方杀掉他。明天，你是不是又可以因为一个队友不愿意陪你聊天、不愿意听你的指挥，便联合其他人排挤他？如果这种行为得不到约束，那么所谓的团队游戏还有什么意义？',
          '我不想在认真进行游戏的时候，还要提防自己的队友是不是正在公共频道里和敌方商量如何对付我。我也不想看到一个原本正常的游戏环境，逐渐变成某些小团体互相拉拢、排挤异己的社交场所。',
          '所以，我想向游戏运营商提出一个要求：请认真处理这类玩家，尤其是那些反复利用公共频道煽动围攻、恶意出卖队友、破坏正常对局秩序的人。对于屡教不改者，请直接封禁账号。',
          '如果一个玩家连最基本的团队规则都不愿意遵守，那么她又有什么理由要求其他玩家继续容忍她？',
          '我们没有义务为某些人的社交游戏买单，更没有义务成为她们寻找乐趣的牺牲品。',
          '我想请问游戏运营商，如果这些正常玩家最终因为这种糟糕的游戏体验而离开，那么你们又该怪谁？'
        ]
      },
      {
        heading: '后记',
        paragraphs: [
          '我并不关心一个玩家究竟是男性还是女性。我只知道，既然进入了一款团队游戏，就应该遵守团队游戏的基本规则。',
          '如果连自己的队友都可以随意出卖，如果连公开羞辱别人都可以被当作娱乐，那么请问，这款游戏究竟还剩下什么？',
          '我们需要的是队友，不是随时准备在背后捅刀子的所谓「姐妹」。',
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
