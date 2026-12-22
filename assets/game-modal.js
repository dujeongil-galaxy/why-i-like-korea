/* ==========================================================================
   文章弹窗：《某些中国女网友的迷惑行为：专门找来骂一句，你到底想干什么？》
   --------------------------------------------------------------------------
   站长 2026-12-13 指令：仿照 dating-data-factcheck 首页的 notice-modal.js，
   在本站中文首页加一个弹窗，贴出站长指定的文章全文。
   站长 2026-12-20 指令：原文章文字全删，整篇替换为本篇，并附 QQ 音乐链接
   （https://c6.y.qq.com/base/fcgi-bin/u?__=0vViZ63fUFHR）。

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
    title: '某些中国女网友的迷惑行为：专门找来骂一句，你到底想干什么？',
    byline: '',
    sections: [
      {
        heading: '引',
        paragraphs: [
          '有时候，我真的无法理解某些中国女网友的行为逻辑。',
          '最近，我在 QQ 音乐上看到一首韩国歌曲的评论区，其中有一条评论让我印象相当深刻：',
          '「我找了半天终于找到原曲了，为的就是过来骂一句，低俗。」',
          '看到这句话，我的第一反应不是愤怒，而是觉得荒唐。',
          '一个人究竟有多无聊，才能把时间花在这种事情上？',
          '你找了半天，终于找到了这首歌曲。结果不是为了欣赏音乐，不是为了了解 MV 的创作背景，也不是为了讨论歌曲本身，而是专门跑到评论区，留下这么一句话。',
          '我想问问，你是不是脑子有问题？'
        ]
      },
      {
        heading: '一、你不喜欢，为什么还要专门找过来？',
        paragraphs: [
          '每个人都有自己的审美标准。',
          '有人喜欢韩国流行音乐，有人喜欢日本音乐，也有人更喜欢欧美音乐。这本来就是再正常不过的事情。',
          '你不喜欢韩国歌曲，完全没有问题。',
          '你觉得某部 MV 的服装设计不好看，可以批评；你觉得舞蹈编排不合适，可以批评；你甚至可以认为某些画面过于暴露、表达方式不符合自己的审美。',
          '但请问，专门花时间寻找原曲，然后跑到评论区宣布自己是来骂人的，这又算什么？',
          '你究竟是想表达自己的审美观点，还是想让其他喜欢这首歌的人知道，你有多么讨厌它？',
          '如果只是单纯不喜欢，关闭页面不就完了吗？',
          '没有人逼着你听，也没有人要求你欣赏。',
          '可你偏偏要主动寻找，主动进入，还要特意留下自己的厌恶。',
          '这不是有病是什么？'
        ]
      },
      {
        heading: '二、自己的审美，什么时候成了别人的行为准则？',
        paragraphs: [
          '我特别反感某些人身上表现出来的审美优越感。',
          '仿佛自己不喜欢的东西，就一定是低俗的；自己无法接受的文化，就一定不值得别人欣赏。',
          '我想请问，你凭什么？',
          '你可以认为一首歌曲不好听，但你不能因为自己的评价，就要求其他人也必须讨厌它。',
          '你可以不喜欢韩国艺人的表演风格，但别人喜欢，并不意味着别人就没有审美能力。',
          '更何况，音乐本身就存在非常明显的个人偏好。',
          '有人喜欢抒情歌曲，有人喜欢电子音乐，有人喜欢舞曲，也有人喜欢具有强烈视觉表现力的 MV。',
          '这些差异有什么值得大惊小怪的？',
          '难道整个互联网都必须按照你们的审美标准来安排吗？'
        ]
      },
      {
        heading: '三、最让人反感的，是把攻击别人当成一种乐趣',
        paragraphs: [
          '我并不反对批评。',
          '事实上，我认为任何作品都应该允许别人批评，包括韩国歌曲、韩国 MV，以及韩国艺人。',
          '但正常批评和主动跑去辱骂，根本就是两回事。',
          '前者是在讨论作品，后者只是想找个地方发泄自己的情绪。',
          '尤其是当一个人亲口承认，自己寻找原曲就是为了骂一句的时候，我实在很难把这种行为理解成什么有价值的文化讨论。',
          '你甚至不需要证明自己的观点，也不需要提供任何具体理由。',
          '只要留下两个字：「低俗」。',
          '然后呢？你获得了什么？',
          '难道因为你骂了一句，这首歌曲就会消失？其他听众就会突然觉得自己的审美出了问题？',
          '说得难听一点，除了暴露自己的攻击性和缺乏尊重之外，我实在看不出有什么意义。'
        ]
      },
      {
        heading: '后记',
        paragraphs: [
          '我喜欢韩国文化，并不代表我要求所有人都喜欢韩国文化。',
          '我也不认为韩国的音乐作品就不应该受到批评。',
          '但是，我希望某些中国女网友能够明白：不喜欢一件东西，是你的自由；主动寻找别人喜欢的东西，然后专门跑过去辱骂，则是另外一回事。',
          '不要把自己的厌恶包装成什么高尚的审美判断，更不要以为自己说一句「低俗」，就真的拥有了评判所有人的资格。',
          '你可以不听，可以不看，可以不喜欢。',
          '但请不要把自己的个人偏好，当成攻击别人的通行证。',
          '最后，我只想问一句：既然这么讨厌这首 MV，你们究竟为什么还要费尽心思找到它？'
        ]
      }
    ],
    link: {
      href: 'https://c6.y.qq.com/base/fcgi-bin/u?__=0vViZ63fUFHR',
      label: '相关歌曲 · 在 QQ 音乐打开'
    },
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
      '.gm.is-open{display:flex;padding-top:74px;}' +
      '@media (max-width:640px){.gm.is-open{padding-top:62px;}}' +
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
      '.gm__link{display:inline-block;margin:4px 0 8px;padding:8px 16px;' +
      'border:1px solid var(--accent);border-radius:999px;background:var(--accent-soft);' +
      'color:var(--accent);font-size:13px;font-weight:700;text-decoration:none;' +
      'transition:background .15s ease,color .15s ease;}' +
      '.gm__link:hover,.gm__link:focus-visible{background:var(--accent);color:#fff;}' +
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
    x.onclick = function () { close(); };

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
    if (CONFIG.byline) body.appendChild(para(CONFIG.byline));

    CONFIG.sections.forEach(function (section) {
      var h = document.createElement('p');
      h.className = 'gm__h';
      h.textContent = section.heading;
      body.appendChild(h);
      section.paragraphs.forEach(function (t) { body.appendChild(para(t)); });
    });

    if (CONFIG.link && CONFIG.link.href) {
      var a = document.createElement('a');
      a.className = 'gm__link';
      a.href = CONFIG.link.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = CONFIG.link.label;
      body.appendChild(a);
    }

    var foot = document.createElement('div');
    foot.className = 'gm__foot';
    var ack = document.createElement('button');
    ack.className = 'gm__ack';
    ack.type = 'button';
    ack.textContent = CONFIG.ackLabel;
    ack.onclick = function () { close(); };
    foot.appendChild(ack);

    panel.appendChild(x);
    panel.appendChild(body);
    panel.appendChild(foot);
    box.appendChild(mask);
    box.appendChild(panel);

    /* 弹窗打开时 header 被提到遮罩之上（见 open()/close() 的 is-above-modal），
       导航可正常 hover 展开下拉、点击直接命中真实链接。这里只做一件事：
       点击落在 header 内时静默关闭弹窗，不拦默认行为、不抢焦点，
       让原生跳转照常执行，用户一次点击即可直达目标区块。 */
    document.addEventListener('click', function (e) {
      if (!box || !box.classList.contains('is-open')) return;
      var header = document.querySelector('.site-header');
      if (!header || !header.contains(e.target)) return;
      close(true);
    }, true);
    mask.onclick = function () { close(); };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box && box.classList.contains('is-open')) close();
    });

    document.body.appendChild(box);
    ack.focus();
  }

  function close(silent) {
    if (!box) return;
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    var header = document.querySelector('.site-header');
    if (header) header.classList.remove('is-above-modal');
    // silent：点击 header 关闭时不回焦，避免 focus 把页面拉回顶部、冲掉锚点跳转
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function open() {
    if (!box) build();
    lastFocus = document.activeElement;
    box.removeAttribute('aria-hidden');
    box.classList.add('is-open');
    // 把 header 提到遮罩之上，弹窗开启时导航即可正常 hover 与点击
    var header = document.querySelector('.site-header');
    if (header) header.classList.add('is-above-modal');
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
