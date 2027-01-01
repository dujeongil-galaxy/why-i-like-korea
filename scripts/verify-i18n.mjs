/* ============================================================
   Verify the four-language site.

   Checks key-set parity, that Chinese copy was NOT deleted, that
   every generated page matches its dictionary exactly, and that
   links / assets / metadata point at the right place.

   IMPORTANT: the checks are pure functions over a `state` object,
   so the same code can be run against deliberately broken copies.
   Every new check must be covered by an injected fault at the bottom.

   Run: node scripts/verify-i18n.mjs
   ============================================================ */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dujeongil-galaxy.github.io/why-i-like-korea/';
const LANGS = ['en', 'ja', 'ko'];
const HTML_LANG = { en: 'en', ja: 'ja', ko: 'ko', zh: 'zh-CN' };
const ATTR_TARGETS = new Set(['aria-label', 'placeholder', 'content', 'alt']);
const CHINESE_MARKERS = [
  '哈韩，也要', '善意落在细节里', '喜欢不是免检',
  '这个世界不能没有小猫', '给小猫留一盏灯', '延伸阅读',
  '一页差点找不到的旧报', '不想遗忘', '记得一件事，不等于替它下结论'
];
const REQUIRED_ASSETS = [
  '../assets/styles.css', '../assets/i18n.js', '../assets/app.js', '../favicon.svg',
  '../assets/clipping-hkcd.jpg', '../assets/oh-my-gran-poster.jpg'
];
const ARCHIVE_LINKS = [
  'https://dujeongil-galaxy.github.io/why-i-like-korea/',
  'https://dujeongil-galaxy.github.io/why-i-like-korea/',
  'https://news.ifeng.com/c/7fk6pvzKGtR'
];
/* 旧死链域名：站长 2026-11-13 指令，前两条已失效的外链统一改指本页，
   这两个域名不得再出现在任何页面（机器强制防回退）。 */
const FORBIDDEN_DEAD_DOMAINS = ['gd.people.com.cn', 'news.sxrb.com'];
/* Mobile switcher labels: every one is a two-letter uppercase Latin code.
   No CJK glyph anywhere, including Chinese — the whole set must be one system. */
const SHORT_LABELS = { zh: 'CN', en: 'EN', ja: 'JA', ko: 'KR' };
const SHORT_LABEL_PATTERN = /^[A-Z]{2}$/;
/* Two archives are dead, one is alive; the check date must stay visible. */
const STATUS_COUNTS = { dead: 2, live: 1 };
const OWNER_MARKERS = {
  en: 'owner of this site', ja: 'このサイトの持ち主', ko: '이 사이트의 주인'
};
/* The clipping was handed by the site owner TO THE AI. No anonymous source,
   and no first-person "me" — the page is not spoken by the site owner. */
const AI_MARKERS = {
  zh: '站长给 AI 的', en: 'to the AI', ja: 'AI に渡した', ko: 'AI에게 건넨'
};
const FIRST_PERSON_MARKERS = [
  '站长给我的',
  'This screenshot came from the owner of this site',
  'このサイトの持ち主から届いた',
  '이 사이트의 주인이 건네준 것입니다'
];
/* Anonymous attribution and "still available" claims must never come back. */
const ANONYMOUS_MARKERS = [
  '有人留下一张网页截图', '读者提供',
  'Someone left behind', 'supplied by a reader',
  'ある人が一枚', '読者から提供された',
  '어떤 분이 스크린샷', '독자가 제공한',
  'are still available in a few public archives',
  'いくつかのアーカイブに残っており', '몇 곳의 아카이브에 남아 있어'
];
/* 抖音 的国际产品名是 TikTok。中文源页保留「抖音」，v.douyin.com 是原始
   分享链接域名、不改。en/ja/ko 译文里不得再出现 Douyin / 더우인 / 抖音。
   （站长 2026-11-16 指令，机器强制防回退。） */
const PRODUCT_NAME = 'TikTok';
const STALE_PRODUCT_NAMES = ['Douyin', '더우인', '抖音'];
/* 中文源里四处提到抖音的原文，逐条核对，避免「改一处留一处」蒙混过关。 */
const ZH_PRODUCT_COPY = [
  '一条关于猫、善意与韩国的抖音分享',
  '一条抖音分享，和它背后的四个理由。',
  '来自一条抖音分享',
  '那条抖音视频：'
];
/* read4 标签口径（站长 2026-11-22 指令）：中文写「抖音」，en/ja/ko 一律用
   国际产品名 TikTok —— 不是逐字机翻的 Douyin，也不是含糊的旧标签「近例」。 */
const READ4_TAG = { zh: '抖音', en: 'TikTok', ja: 'TikTok', ko: 'TikTok' };
const STALE_READ4_TAGS = ['近例', 'Another', 'もう一本', '또 하나'];
/* 站长推荐（2026-11-22 按区复核版）：片名线索来自盗版站，但该域名绝不能出现在页面上；
   主按钮按地区定：中文按港区挂 aff（邀请码逐字保留）；英文按美区挂 Prime Video 租买页；
   日文按日区挂 Apple TV 租买页（日区 Netflix / Amazon JP / YouTube 均无此片）；
   韩文按韩区挂 YouTube 租买页。港区口径只有中文源可写，外文一律不直译；
   Netflix 只作红色加粗提示行、四页均不得成链接。 */
const FORBIDDEN_PIRATE_DOMAINS = ['ncat30.com'];
const AFF_LINK = 'https://nfshare.cn/?sid=5rfpUarUEd';
const AMAZON_LINK = 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72';
const APPLE_TV_LINK = 'https://itunes.apple.com/jp/movie/%E3%82%AA-%E3%83%A0%E3%83%8B-%E5%AD%97%E5%B9%95%E7%89%88/id1691528206?uo=4';
const YOUTUBE_LINK = 'https://youtu.be/cflWf3XKeFI?si=pZ-WkU6w5wYkh4Wq';
const YOUTUBE_DOMAINS = ['https://youtu.be/', 'youtube.com/watch'];
const PRIMARY_LINK = { aff: AFF_LINK, amazon: AMAZON_LINK, apple: APPLE_TV_LINK, youtube: YOUTUBE_LINK };
const FORBIDDEN_NETFLIX_LINK = 'https://www.netflix.com/';
/* 2026-11-24 站长问「英文版那么多无版权，奈飞也没有吗」。JustWatch 美区实查：多数剧有 Netflix 正版。
   英文页允许挂 Netflix 官方条目深链（title/ID），仍禁止 netflix.com 首页/搜索页这类泛链；中文源一律禁。 */
const NETFLIX_TITLE_PREFIX = 'https://www.netflix.com/title/';
/* 2026-11-24 站长要求日韩也挂 Netflix、中文按港区（港区没有再看台湾）。
   JustWatch 港/台/日/韩/美五区逐条实查：title ID 跨区通用，链接统一 netflix.com/title/ID。
   zh 按港区（与台湾一致）；ja 按日区（星你/拥抱月亮/大长今/死亡游戏/鬼神/恩东啊/朋友们无 Netflix）；
   ko 按韩区（拥抱月亮/大长今等无）；en 沿用美区。查不到的区一律禁挂，aff 红字全部保留。 */
const NETFLIX_TITLE_ID = {
  'zh/drama1': '81682438', 'zh/drama3': '80025266', 'zh/drama4': '81033650',
  'zh/drama7': '81422314', 'zh/drama8': '81243996', 'zh/drama9': '82024852',
  'en/drama1': '81682438', 'en/drama7': '81422314',
  'en/drama8': '81243996', 'en/drama9': '82024852',
  'ja/drama1': '81682438', 'ja/drama4': '81033650', 'ja/drama7': '81422314',
  'ja/drama8': '81243996', 'ja/drama9': '82024852',
  'ko/drama1': '81682438', 'ko/drama3': '80025266', 'ko/drama4': '81033650',
  'ko/drama7': '81422314', 'ko/drama8': '81243996', 'ko/drama9': '82024852',
  /* 2026-11-29 新增电影卡《寄生虫》：Netflix 条目 81221938 只在日区、韩区上架（2026-11-29 实查），
     美区与港台当时未上架 → 这两页改挂 Google Play 数字租购页，不得挂 Netflix 深链。 */
  'ja/parasite': '81221938', 'ko/parasite': '81221938',
  /* 2026-11-30 站长新规：「港澳台有就挂，没有不挂」。中文页按台区实查：
     《拥抱太阳的月亮》台湾 Netflix 在架（JustWatch TW 第 1 季页标 Netflix），条目 80031790；
     《奇皇后》台湾 Netflix 在架，条目 80093324。两片港区均未见条目，红字如实写明，港区观众走 Viu。 */
  'zh/drama6': '80031790', 'zh/drama14': '80093324',
  /* 2026-12-10 站长要求把《出租车司机》《辩护人》挂进看韩剧并标政治：
     Netflix title ID 跨区通用，实际在架地区按区实查——出租车司机日/韩有，
     辩护人仅韩区有；港台美日查不到的一律不挂深链，只写红字说明。 */
  'ja/taxidriver': '80200945', 'ko/taxidriver': '80200945',
  'ko/theattorney': '70300787'
};
const NETFLIX_LABEL = {
  zh: '在 Netflix 观看（订阅）', en: 'Watch on Netflix (subscription)',
  ja: 'Netflix で見る（定額制）', ko: 'Netflix에서 보기 (정액제)'
};
/* 外文页按钮文案禁止直译中文语境的「港区」划分；中文源保留原始口径不受此限 */
const FORBIDDEN_REGION_CALQUES = ['Hong Kong, China', '중국 홍콩', '香港地区', '香港地域'];
const PICKS_HEAD = {
  zh: '站长推荐', en: 'Picks from the webmaster', ja: '運営のおすすめ', ko: '운영자 추천'
};
/* 站长推荐二级菜单（2026-11-22）：四语各三项，下拉只在桌面出现，手机端不做。
   K-pop / 游戏先占位，等站长写入数据；标题下的分类名必须与菜单对应。 */
const NAV_SUB = {
  zh: { drama: '看韩剧', kpop: '听K-pop', game: '玩游戏', learn: '学韩语' },
  en: { drama: 'Watch K-dramas', kpop: 'Listen to K-pop', game: 'Play games', learn: 'Learn Korean' },
  ja: { drama: '韓国ドラマを見る', kpop: 'K-popを聴く', game: 'ゲームを遊ぶ', learn: '韓国語を学ぶ' },
  ko: { drama: '한국 드라마 보기', kpop: 'K-pop 듣기', game: '게임 하기', learn: '한국어 배우기' }
};
const COMING_NOTE = {
  zh: '正在开发中，请等待站长写入数据',
  en: 'Under construction. The webmaster is preparing the content.',
  ja: '準備中です。運営者がデータを入力するのをお待ちください。',
  ko: '준비 중입니다. 운영자가 데이터를 입력할 때까지 기다려 주세요.'
};
const NAV_SUB_HREFS = ['#picks-dramas', '#picks-kpop', '#picks-pc-games', '#picks-learn'];
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* 韩国音乐专区已撤（站长 2026-11-22）：四语一律不得再出现占位卡与占位文案。 */
const MUSIC_FORBIDDEN = [
  'picks.music.label', 'picks.music.soon', 'pick-card-soon', 'pick-placeholder',
  '此专区正在建设中，请稍安勿躁', 'This section is under construction. Please stay tuned.',
  'このコーナーは準備中です。しばらくお待ちください。', '이 코너는 준비 중입니다. 조금만 기다려 주세요.'
];
/* 整块 actions：zh=aff（港区）、en=Prime Video（美区）、ja=Apple TV（日区）、ko=YouTube（韩区）；
   primary 逐语锁定。红字 note：中文保留原文；en/ja/ko 逐语本地化为「中国大陆用户点这里访问 Netflix」，
   「这里」必须指向 aff 入口（AFF_LINK），不得回退成旧版机翻的「搜索片名观看」。 */
const PICKS_ACTIONS_EXPECT = {
  zh: { primary: 'aff', note: '到 Netflix 搜索片名观看 · 请支持正版。（上方港区按钮为第三方合租平台，非 Netflix 官方渠道）' },
  en: { primary: 'amazon', note: 'Viewers in mainland China: <a href="' + AFF_LINK + '" target="_blank" rel="noopener noreferrer">click here</a> to access Netflix through a third-party account-sharing platform (not an official Netflix channel).' },
  ja: { primary: 'youtube', note: '中国大陸からご覧になる場合は、<a href="' + AFF_LINK + '" target="_blank" rel="noopener noreferrer">こちら</a>（第三者のアカウント共有サービス経由、Netflix 公式窓口ではありません）から Netflix にアクセスできます。' },
  ko: { primary: 'youtube', note: '중국 본토 시청자는 <a href="' + AFF_LINK + '" target="_blank" rel="noopener noreferrer">여기</a>(제3자 계정 공유 서비스, Netflix 공식 채널 아님)를 눌러 Netflix에 접속하세요.' }
};
/* 按钮文案逐语本地化锁定：不直译、不机翻、不漂移 */
const PICKS_PRIMARY_LABEL = {
  zh: '中国香港地区：第三方合租平台开通（邀请码 5rfpUarUEd，非 Netflix 官方渠道）',
  en: 'Rent or buy on Prime Video',
  ja: 'YouTube でレンタル・購入する · 正版で応援しましょう',
  ko: 'YouTube에서 대여하거나 구매하기 · 정식 서비스로 응원해 주세요'
};
const PICKS_ZH_NODES = {
  'picks.head': '站长推荐',
  'picks.film.title': '《哦！文姬》'
};
/* 推荐必须带预览图（站长 2026-11-22 规则）：本地图片 + 四语 alt + 来源说明。 */
const PICKS_IMAGE = 'assets/oh-my-gran-poster.jpg';
const PICKS_CREDIT = {
  zh: '海报：《哦！文姬》官方宣传物料（经 GoldPoster 收录）',
  en: 'Poster for Oh! My Gran (official promotional material, via GoldPoster)',
  ja: '『오! 문희』のポスター（公式宣伝素材・GoldPoster 掲載）',
  ko: '『오! 문희』 포스터(공식 홍보 자료, GoldPoster 수록)'
};

/* 音乐区（2026-11-22 站长指令）：第一首《请开门》(문을 여시오, 2013)。
   MV 通道按区：中文页 = QQ 音乐（大陆），外文页 = YouTube（其他地区）。
   QQ 音乐 MV 链接仅中文页可见；YouTube 链接仅外文页可见，中文源整页禁 YouTube。
   音乐卡与剧集卡同一套标准两栏结构（排版规则锁死）。 */
const MUSIC_SLUGS = ['music1'];
const MUSIC_YEAR = { music1: '2013' };
const MUSIC_IMAGE = 'assets/door-mv-thumb.jpg';
const QQ_MV_LINK = 'https://y.qq.com/n/m/detail/mv/index.html?vid=f0015hf64je';
const YT_MV_LINK_SHORT = 'https://youtu.be/GQ53MTOVS04';
const YT_MV_LINK_WATCH = 'https://www.youtube.com/watch?v=GQ53MTOVS04';
/* 注：verify 既有断言「中文页禁 YouTube 域」继续生效——中文页 MV 主按钮只挂 QQ 音乐，
   YouTube 通道只在外文页出现（2026-12-01 站长已删 ytnote 提示行，四语字典同步移除）。 */
const MUSIC_CREDIT = {
  zh: 'MV 官方缩略图：任昌丁、金昌烈《请开门》（NH EMG 官方频道）',
  en: 'Official MV thumbnail: Lim Chang-jung & Kim Chang-ryeol "Open the Door" (문을 여시오, NH EMG official channel)',
  ja: '公式 MV サムネイル：イム・チャンジョン＆キム・チャンリョル「문을 여시오」（NH EMG 公式チャンネル）',
  ko: '공식 MV 썸네일: 임창정 & 김창렬 『문을 여시오』 (NH EMG 공식 채널)'
};
/* 游戏区（2026-11-23 站长指令）：端游 4 款（Steam 商店页链接）+ 手游 2 款
   （棕色尘埃 / NIKKE，各挂 App Store + Google Play + QooApp）。
   端游/手游拆成两个锚点两个子标题；六张卡全部沿用剧集卡标准两栏结构。 */
/* K-POP 小众音乐卡（多卡）：中文页挂 QQ/网易云，外文页挂 YouTube。
   与单卡 music1 分开校验，避免动 music1 的既有断言。 */
/* 한그루브（HanGroove）用 AI 参与制作（官方每条视频说明都写「제작 과정에 AI를 활용했어요」），
   卡片必须写明这一点，且四语都要写 —— 不能把 AI 参与制作说成纯人工创作。 */
const AI_PHRASE = {
  zh: 'AI',
  en: 'AI',
  ja: 'AI',
  ko: 'AI'
};
/* note 里的精确措辞（note 更短，用它断言） */
const AI_NOTE = {
  zh: '制作过程使用了 AI',
  en: 'AI was used in the production',
  ja: '制作過程に AI を活用',
  ko: '제작 과정에 AI를 활용'
};

const KPOP_SLUGS = ['troublemaker', 'universe', 'jangminho', 'hangroove', 'girlcrush', 'minnie', 'minty', 'seoeve', 'zicoanysong', 'jflaoshape', 'ussoboy', 'sospecial', 'milksong', 'waxsubway', 'jjarappappa', 'misskorea', 'catallena', 'fiestar', 'study', 'crayonpop', 'jeonwondiary', 'fourminute', 'psy', 'daybyday', 'ugogirl', 'nobody', 'bulkot',
  'aileenono', 'apinknono', 'losingmymind', 'twopmtiktok', 'notasingleday', 'imcoming', 'parkhyemyeok', 'jangdanrabbit', 'dreamcatcherjazzbar',
  'chaeyeon', 'jyphoney', 'hongjinyoung', 'drhong', 'uzikoppa', 'sistar', 'bjedg', 'tiramisu', 'somtang', 'wiggle', 'chong', 'sixbomb', 'delulu', 'luxury', 'kwill', 'kissoflifegreedy', 'kara', 'akmu', 'rgp', 'sonpdambi'];
const KPOP_IMAGE = {
  sonpdambi: 'assets/mv-sonpdambi.jpg',
  drhong: 'assets/mv-drhong.jpg',
  jisoo: 'assets/mv-jisoo-addicted.jpg', kara: 'assets/mv-kara.jpg', akmu: 'assets/mv-akmu.jpg', rgp: 'assets/mv-rgp.jpg', dreamcatcherjazzbar: 'assets/mv-dreamcatcher-jazzbar.jpg',
  youngtak: 'assets/mv-youngtak-gogo.jpg',
  jangminho: 'assets/mv-jangminho.jpg', hangroove: 'assets/mv-hangroove.jpg', jangdanrabbit: 'assets/mv-jangdan-rabbit.jpg',
  minty: 'assets/mv-minty.jpg', seoeve: 'assets/mv-seoeve.jpg', zicoanysong: 'assets/mv-zico-any-song.jpg', jflaoshape: 'assets/mv-jfla-shape-of-you.jpg', ussoboy: 'assets/mv-ussoboy.jpg',
  sospecial: 'assets/mv-soSpecial.jpg', milksong: 'assets/mv-milksong.jpg', waxsubway: 'assets/mv-wax-subway.jpg', jjarappappa: 'assets/mv-jjarappappa.jpg',
  misskorea: 'assets/mv-misskorea.jpg', study: 'assets/mv-study.jpg',
  jeonwondiary: 'assets/mv-jeonwondiary.jpg', daybyday: 'assets/mv-daybyday.jpg',
  ugogirl: 'assets/mv-ugogirl.jpg', nobody: 'assets/mv-nobody.jpg', bulkot: 'assets/mv-bulkot.jpg',
  troublemaker: 'assets/mv-troublemaker.jpg',
  universe: 'assets/mv-universe.jpg',
  girlcrush: 'assets/mv-girlcrush.jpg', minnie: 'assets/mv-minnie.jpg', catallena: 'assets/mv-catallena.jpg',
  fiestar: 'assets/mv-fiestar.jpg', fourminute: 'assets/mv-fourminute.jpg',
  psy: 'assets/mv-psy.jpg', crayonpop: 'assets/mv-crayonpop.jpg',
  aileenono: 'assets/mv-aileenono.jpg', apinknono: 'assets/mv-apinknono.jpg',
  losingmymind: 'assets/mv-losingmymind.jpg', twopmtiktok: 'assets/mv-twopmtiktok.jpg',
  notasingleday: 'assets/mv-notasingleday.jpg', imcoming: 'assets/mv-imcoming.jpg'
,
  chaeyeon: 'assets/mv-chaeyeon.jpg',
  jyphoney: 'assets/mv-jyphoney.jpg',
  hongjinyoung: 'assets/mv-hongjinyoung.jpg',
  uzikoppa: 'assets/mv-uzikoppa.jpg',
  sistar: 'assets/mv-sistar.jpg',
  bjedg: 'assets/mv-bjedg.jpg',
  tiramisu: 'assets/mv-tiramisu.jpg',
  somtang: 'assets/mv-somtang.jpg',
  wiggle: 'assets/mv-wiggle.jpg',
  chong: 'assets/mv-chong.jpg',
  sixbomb: 'assets/mv-sixbomb.jpg',
  delulu: 'assets/mv-delulu.jpg',
  luxury: 'assets/mv-luxury.jpg',
  kwill: 'assets/mv-kwill.jpg',
  kissoflifegreedy: 'assets/mv-kissoflife-greedy.jpg',
  yenacatchcatch: 'assets/mv-yena-catchcatch.jpg', lalalsquareeyes: 'assets/mv-lalal-squareeyes.jpg', iublueming: 'assets/mv-iu-blueming.jpg', kdapopstars: 'assets/mv-kda-popstars.jpg', harigwiyomi: 'assets/mv-hari-gwiyomi.jpg', narshapiripapa: 'assets/mv-narsha-piripapa.jpg', asmrzgoodnight: 'assets/mv-asmrz-goodnight.jpg', parkhyemyeok: 'assets/mv-parkhye-myeok.jpg'
};
const KPOP_ZH_LINK = {
  jangminho: 'music.163.com/#/mv?id=34822862',
  dreamcatcherjazzbar: 'music.163.com/song?id=1424260080',
  hangroove: 'music.163.com/song?id=3367203039', jangdanrabbit: 'music.163.com/song?id=2745012404',
  minty: 'music.163.com/#/mv?id=10894437',
  seoeve: 'y.qq.com/n/m/detail/mv/index.html?vid=004AWNv33sYmI4',
  sonpdambi: 'y.qq.com/n/ryqq_v2/mv/f001944ebwb',
  zicoanysong: 'y.qq.com/n/ryqq_v2/mv/u00335a4u2j',
  jflaoshape: 'y.qq.com/n/ryqq_v2/mv/u00239ezh8g',
  ussoboy: 'music.163.com/#/mv?id=34726420',
  sospecial: 'y.qq.com/n/m/detail/mv/index.html?vid=s00256y3tzt',
  milksong: 'y.qq.com/n/m/detail/mv/index.html?vid=g0013sfftjs',
  waxsubway: 'y.qq.com/n/ryqq_v2/mv/x0033x7iadr',
  jjarappappa: 'y.qq.com/n/m/detail/mv/index.html?vid=o00204lrds8',
  misskorea: 'i.y.qq.com/v8/playsong.html?songid=204137216', study: 'y.qq.com/n/m/detail/mv/index.html?vid=q0012sypyu1',
  jeonwondiary: 'y.qq.com/n/ryqq_v2/mv/p0024ssflc6', daybyday: 'y.qq.com/n/ryqq_v2/mv/S0010RmxY1E',
  ugogirl: 'y.qq.com/n/ryqq_v2/mv/s001851naq8', nobody: 'y.qq.com/n/ryqq_v2/mv/Z0090xOE1Ci', bulkot: 'y.qq.com/n/ryqq_v2/mv/n0011yfnxrg',
  girlcrush: 'www.bilibili.com/video/BV1KEiEBSEt8',
  drhong: 'www.bilibili.com/video/BV1RV411P7wa',
  minnie: 'music.163.com/mv?id=14600887',
  troublemaker: 'music.163.com/mv?id=5234',
  universe: 'y.qq.com/n/ryqq_v2/mv/v0021s06nk5',
  catallena: 'y.qq.com/n/ryqq_v2/mv/h0016qhwgm3', fiestar: 'music.163.com/mv?id=10799469',
  fourminute: 'y.qq.com/n/ryqq_v2/mv/a0015v5ss8u',
  psy: 'y.qq.com/n/ryqq_v2/mv/j0015nxvoyg',
  crayonpop: 'y.qq.com/n/ryqq_v2/mv/w0016pwl1wi',
  aileenono: 'i.y.qq.com/v8/playsong.html?songid=4965851',
  apinknono: 'y.qq.com/n/ryqq_v2/mv/t001962cjk2',
  losingmymind: 'y.qq.com/n/ryqq_v2/mv/d0013qi15gz',
  twopmtiktok: 'i.y.qq.com/v8/playsong.html?songid=106001351',
  notasingleday: 'i.y.qq.com/v8/playsong.html?songid=105788099',
  imcoming: 'y.qq.com/n/ryqq_v2/mv/9TmcPIYxyz9'
,
  chaeyeon: 'music.163.com/#/mv?id=10808878',
  jyphoney: 'music.163.com/song?id=5323726',
  hongjinyoung: 'music.163.com/mv?id=358267',
  uzikoppa: 'music.163.com/song?id=2053891068',
  sistar: 'music.163.com/song?id=26512614',
  bjedg: 'music.163.com/song?id=1387103692',
  tiramisu: 'music.163.com/mv?id=523287',
  somtang: 'music.163.com/song?id=28242212',
  wiggle: 'music.163.com/mv?id=14711440',
  chong: 'music.163.com/mv?id=34102',
  sixbomb: 'music.163.com/mv?id=5289047',
  delulu: 'music.163.com/song?id=3341445520',
  luxury: 'music.163.com/song?id=2678565386',
  kwill: 'music.163.com/mv?id=22667930',
  kissoflifegreedy: 'music.163.com/mv?id=34822808',
  kara: 'music.163.com/song?id=22669799', akmu: 'music.163.com/mv?id=5595071', rgp: 'music.163.com/mv?id=388059',
  yenacatchcatch: 'y.qq.com/n/m/detail/mv/index.html?vid=000GMxVt4QLuHu', lalalsquareeyes: 'music.163.com/song?id=2042841789', iublueming: 'music.163.com/mv?id=10903021', kdapopstars: 'music.163.com/mv?id=10785124', harigwiyomi: 'music.163.com/song?id=26418242', narshapiripapa: 'music.163.com/mv?id=33716', asmrzgoodnight: 'music.163.com/mv?id=22601588', parkhyemyeok: 'music.163.com/mv?id=22613552'
};
const KPOP_YT_ID = {
  /* 2026-12-20 站长：drhong 官方 MV 已核实（YOU Entertainment 频道），海外三语挂 YouTube，中文页仍挂 B 站。 */
  drhong: '-GAnSvc-vxc',
  sonpdambi: 'rNIxcEgxfB8',
  jisoo: 'Pksr9T8m_aA', kara: 'pHtDaScwNjU', akmu: '8Oz7DG76ibY', rgp: 'Ope8MY5zjGA', dreamcatcherjazzbar: 'Fo64mNT5GOA',
  youngtak: 'bKQ-3FzfEAg',
  jangminho: 'eSZiBdwbDH4',
  hangroove: 'VWzL61kyuF0', jangdanrabbit: 'Eak_EI58_MI',
  minty: '6rzemizJoNQ', seoeve: 'dd9yeNZXWXg', zicoanysong: 'UuV2BmJ1p_I', jflaoshape: 'MhQKe-aERsU', ussoboy: 'CD7J5oCKH2Q',
  sospecial: 'pzP_w8rpxHA', milksong: 'bpGZSJPq3pk', waxsubway: '4WvJBIyG-zk', jjarappappa: 'clgGG_qWFww',
  misskorea: 'iB0FLshLbLk', study: 'rS_k1DhhDy4',
  jeonwondiary: 'CyOK2kjczo0', daybyday: 'brnCe8lL7l4',
  ugogirl: 'v8Y3NL1KeNQ', nobody: 'QZBn1e9pr2Q', bulkot: 'lgRyvKDb9oI',
  troublemaker: 'jXmVh1taBYM',
  universe: 'UWIGP0JuFAA',
  girlcrush: 'F_06BQXvij0', minnie: 'pPLX4Y37dD0', catallena: 'Ahif51hqeA8', fiestar: '72se2qL33y4', fourminute: 'IooU0Dsckp8',
  psy: '9bZkp7q19f0', crayonpop: 'yMqL1iWfku4',
  aileenono: '6RXlK7x8eJc', apinknono: 'hspqQuuuGIw',
  losingmymind: 'NaoZ70RMjC8', twopmtiktok: '0TpU6zoLSfc',
  notasingleday: 'zlm7v_e8Mt8', imcoming: 'yguo9JtpP8w'
,
  chaeyeon: '6bk07g5rcNM',
  jyphoney: 'BrsXEt0Kv6A',
  hongjinyoung: 'RYV1s0ylNFM',
  uzikoppa: 'p-W9FyFqwJA',
  sistar: 'TJznyplY1Yc',
  bjedg: 'BnsKxzSM1D0',
  tiramisu: '3pb0tXvhBhs',
  somtang: 'hH5lZXm_XMs',
  wiggle: 'SkRSXFQerZs',
  chong: 'uSdlduWm4HM',
  sixbomb: 'nTWzGlowF80',
  delulu: 'BTlj6Sls7KE',
  luxury: 'Vkx7634NW3w',
  kwill: 'PdUiCJnRptk',
  kissoflifegreedy: '9AzCkUyVmdE',
  yenacatchcatch: 'ItSKahBISg0', lalalsquareeyes: 'iyRpQZYsbEY', iublueming: 'D1PvIWdJ8xo', kdapopstars: 'UOxkGD8qRB4', harigwiyomi: '7lZebFr-q1o', narshapiripapa: 'C52IdVUJ6OI', asmrzgoodnight: 'FoO7Pmx0bE4', parkhyemyeok: 'oSN3DJBs2h4'
};

/* 新增两首歌的发行日期（精确到日，防「只比年份」把同年顺序排错）。 */
const MUSIC_DATE = { dokdo:'2025-11-08', troublemaker:'2011-12-01', universe:'2016-08-29', jisoo:'2026-10-29', kara:'2009-07-30', akmu:'2017-07-20', rgp:'2015-03-13', youngtak:'2026-09-15', aivideo:'2026-04-28', jangminho:'2026-11-24', kissoflifegreedy:'2026-11-25', hangroove:'2026-04-08', jangdanrabbit:'2025-08-14', dreamcatcherjazzbar:'2020-02-18', girlcrush:'2023-02-05', minnie:'2023-01-26', seoeve:'2024', zicoanysong:'2020-01-13', jflaoshape:'2017-01-13', leejunghyunwa:'1999-10-02', nflyingrooftop:'2019-01-02', kcm:'2010-06', minty:'2019', sospecial:'2018',
  ussoboy:'2017-11-16', misskorea:'2017-09-20', catallena:'2014-03-12', fiestar:'2013-11-01', music1:'2013-10-30',
  study:'2013-07-11', crayonpop:'2013-06-20', jeonwondiary:'2013-04-29', fourminute:'2013-04-26', psy:'2012-07-15', daybyday:'2012-07-03', jjarappappa:'1985',
  ugogirl:'2008-07-14', nobody:'2008-09-22', bulkot:'2004-03-26', milksong:'2005-06-11', waxsubway:'2002-07-04',
  aileenono:'2013-07-12', apinknono:'2013-07-05', losingmymind:'2010-08-04', twopmtiktok:'2010-01-12',
  notasingleday:'2006-10-13', imcoming:'2006-09-21', parkhyemyeok:'2009-03-24',
  chaeyeon:'2019-08-20', jyphoney:'2001-06-07', hongjinyoung:'2014-11-06', drhong:'2023-07-05', uzikoppa:'2023-06-10', sistar:'2015-06-22', bjedg:'2019-08-27', tiramisu:'2015-04-29', somtang:'2014-02-05', wiggle:'2015-01-05', chong:'2008-11-13', sixbomb:'2016-02-19', delulu:'2026-01-26', luxury:'2006-02-28', kwill:'2012-10-11', sonpdambi:'2012-11-12' };
const MUSIC_DATE_TEXT = { troublemaker:'2011-12-01', universe:'2016-08-29', jisoo:'2026-10-29', kara:'2009-07-30', akmu:'2017-07-20', rgp:'2015-03-13', youngtak:'2026-09-15', jangminho:'2026-11-24', kissoflifegreedy:'2026-11-25', hangroove:'2026-04-08', jangdanrabbit:'2025-08-14', dreamcatcherjazzbar:'2020-02-18', girlcrush:'2023-02-05', minnie:'2023-01-26', zicoanysong:'2020-01-13', jflaoshape:'2017-01-13', leejunghyunwa:'1999-10-02', misskorea:'2017-09-20',
  catallena:'2014-03-12', fiestar:'2013-11-01', study:'2013-07-11', crayonpop:'2013-06-20', jeonwondiary:'2013-04-29', fourminute:'2013-04-26',
  psy:'2012-07-15', daybyday:'2012-07-03', ugogirl:'2008-07-14', nobody:'2008-09-22', bulkot:'2004-03-26', waxsubway:'2002-07-04',
  aileenono:'2013-07-12', apinknono:'2013-07-05', losingmymind:'2010-08-04', twopmtiktok:'2010-01-12',
  notasingleday:'2006-10-13', imcoming:'2006-09-21', yenacatchcatch:'2026-03-11', lalalsquareeyes:'2023-04-29', iublueming:'2019-11-18', kdapopstars:'2018-11-03', harigwiyomi:'2013-02-18', narshapiripapa:'2010-07-08', asmrzgoodnight:'2024-02-29', parkhyemyeok:'2009-03-24',
  chaeyeon:'2019-08-20', jyphoney:'2001-06-07', hongjinyoung:'2014-11-06', drhong:'2023-07-05', uzikoppa:'2023-06-10', sistar:'2015-06-22', bjedg:'2019-08-27', tiramisu:'2015-04-29', somtang:'2014-02-05', wiggle:'2015-01-05', chong:'2008-11-13', sixbomb:'2016-02-19', delulu:'2026-01-26', luxury:'2006-02-28', kwill:'2012-10-11', sonpdambi:'2012-11-12' };

const RELEASE_DATE = {
  drama9:{date:'2025-08-23',kind:'drama'}, drama1:{date:'2023-04-15',kind:'drama'}, drama10:{date:'2023-12-15',kind:'drama'}, kingtheland:{date:'2023-06-17',kind:'drama'},
  film:{date:'2020-09-02',kind:'drama'}, drama7:{date:'2020-12-12',kind:'drama'}, drama8:{date:'2020-02-22',kind:'drama'}, parasite:{date:'2019-05-30',kind:'drama'},
  taxidriver:{date:'2017-08-02',kind:'drama'}, drama11:{date:'2016-07-11',kind:'drama'}, drama13:{date:'2016-05-13',kind:'drama'}, taeyang:{date:'2016-02-24',kind:'drama'},
  drama2:{date:'2015-10-05',kind:'drama'}, drama12:{date:'2015-05-29',kind:'drama'}, theinterview:{date:'2014-12-24',kind:'drama'}, drama3:{date:'2013-12-18',kind:'drama'},
  drama14:{date:'2013-10-28',kind:'drama'}, drama4:{date:'2013-10-09',kind:'drama'}, dakter:{date:'2013-06-20',kind:'drama'}, theattorney:{date:'2013-12-18',kind:'drama'},
  drama6:{date:'2012-01-04',kind:'drama'}, drama5:{date:'2003-09-15',kind:'drama'}, dokdo:{date:'2025-11-08',kind:'music'}, troublemaker:{date:'2011-12-01',kind:'music'},
  universe:{date:'2016-08-29',kind:'music'}, jisoo:{date:'2026-10-29',kind:'music'}, kara:{date:'2009-07-30',kind:'music'}, akmu:{date:'2017-07-20',kind:'music'},
  rgp:{date:'2015-03-13',kind:'music'}, youngtak:{date:'2026-09-15',kind:'music'}, aivideo:{date:'2026-04-28',kind:'music'}, jangminho:{date:'2026-11-24',kind:'music'},
  kissoflifegreedy:{date:'2026-11-25',kind:'music'}, hangroove:{date:'2026-04-08',kind:'music'}, jangdanrabbit:{date:'2025-08-14',kind:'music'}, dreamcatcherjazzbar:{date:'2020-02-18',kind:'music'},
  girlcrush:{date:'2023-02-05',kind:'music'}, minnie:{date:'2023-01-26',kind:'music'}, seoeve:{date:'2024-04-17',kind:'music'}, zicoanysong:{date:'2020-01-13',kind:'music'},
  jflaoshape:{date:'2017-01-13',kind:'music'}, leejunghyunwa:{date:'1999-10-02',kind:'music'}, nflyingrooftop:{date:'2019-01-02',kind:'music'}, kcm:{date:'2010-06-25',kind:'music'},
  minty:{date:'2019-09-28',kind:'music'}, sospecial:{date:'2018-01-26',kind:'music'}, ussoboy:{date:'2017-11-16',kind:'music'}, misskorea:{date:'2017-09-20',kind:'music'},
  catallena:{date:'2014-03-12',kind:'music'}, fiestar:{date:'2013-11-01',kind:'music'}, music1:{date:'2013-10-30',kind:'music'}, study:{date:'2013-07-11',kind:'music'},
  crayonpop:{date:'2013-06-20',kind:'music'}, jeonwondiary:{date:'2013-04-29',kind:'music'}, fourminute:{date:'2013-04-26',kind:'music'}, psy:{date:'2012-07-15',kind:'music'},
  daybyday:{date:'2012-07-03',kind:'music'}, jjarappappa:{date:'1985',kind:'music'}, ugogirl:{date:'2008-07-14',kind:'music'}, nobody:{date:'2008-09-22',kind:'music'},
  bulkot:{date:'2004-03-26',kind:'music'}, milksong:{date:'2005-06-11',kind:'music'}, waxsubway:{date:'2002-07-04',kind:'music'}, aileenono:{date:'2013-07-12',kind:'music'},
  apinknono:{date:'2013-07-05',kind:'music'}, losingmymind:{date:'2010-08-04',kind:'music'}, twopmtiktok:{date:'2010-01-12',kind:'music'}, notasingleday:{date:'2006-10-13',kind:'music'},
  imcoming:{date:'2006-09-21',kind:'music'}, parkhyemyeok:{date:'2009-03-24',kind:'music'}, chaeyeon:{date:'2019-08-20',kind:'music'}, jyphoney:{date:'2001-06-07',kind:'music'},
  hongjinyoung:{date:'2014-11-06',kind:'music'}, drhong:{date:'2023-07-05',kind:'music'}, uzikoppa:{date:'2023-06-10',kind:'music'}, sistar:{date:'2015-06-22',kind:'music'},
  bjedg:{date:'2019-08-27',kind:'music'}, tiramisu:{date:'2015-04-29',kind:'music'}, somtang:{date:'2014-02-05',kind:'music'}, wiggle:{date:'2015-01-05',kind:'music'},
  chong:{date:'2008-11-13',kind:'music'}, sixbomb:{date:'2016-02-19',kind:'music'}, delulu:{date:'2026-01-26',kind:'music'}, luxury:{date:'2006-02-28',kind:'music'},
  kwill:{date:'2012-10-11',kind:'music'}, sonpdambi:{date:'2012-11-12',kind:'music'}, yenacatchcatch:{date:'2026-03-11',kind:'music'}, lalalsquareeyes:{date:'2023-04-29',kind:'music'},
  iublueming:{date:'2019-11-18',kind:'music'}, kdapopstars:{date:'2018-11-03',kind:'music'}, harigwiyomi:{date:'2013-02-18',kind:'music'}, narshapiripapa:{date:'2010-07-08',kind:'music'},
  asmrzgoodnight:{date:'2024-02-29',kind:'music'}, namgyuri:{date:'2026-12-09',kind:'music'}, bbongpop:{date:'2025-12-16',kind:'music'}, bestie:{date:'2013-10-17',kind:'music'},
  sololeveling:{date:'2025-11-24',kind:'game'}, stellarblade:{date:'2024-04-26',kind:'game'}, liesofp:{date:'2023-09-18',kind:'game'}, kartriderdrift:{date:'2023-01-12',kind:'game'},
  rbeat:{date:'2022-04-07',kind:'game'}, blessunleashed:{date:'2021-08-06',kind:'game'}, eternalreturn:{date:'2020-10-14',kind:'game'}, pubg:{date:'2017-03-23',kind:'game'},
  bladeandsoul:{date:'2012-06-21',kind:'game'}, kart:{date:'2006-03-17',kind:'game'}, audition:{date:'2005-05-12',kind:'game'}, lineage2:{date:'2003-10-01',kind:'game'},
  bnb:{date:'2003-04-01',kind:'game'}, sevenknights:{date:'2025-05-15',kind:'game'}, browndust:{date:'2023-06-22',kind:'game'}, nikke:{date:'2022-11-04',kind:'game'},
  modoomarble:{date:'2013-06-11',kind:'game'}, one:{date:'2015',kind:'platform'}, wemix:{date:'2019',kind:'platform'}, msu:{date:'2025',kind:'platform'},
  planetarium:{date:'2019',kind:'platform'}, gtaarmy:{date:'2013-11-09',kind:'video'}
};
const MUSIC_DISAMBIG = { zh:'不是李孝利', en:'not Lee Hyori',
  ja:'イ・ヒョリではありません', ko:'이효리가 아닙니다' };
/* 站长红线：本站不推北韩相关资源，四语页面都不给这类线索。 */
const FORBIDDEN_DPRK = ['북한','北韓','北朝鲜','DPRK','North Korea','조선민주주의인민공화국'];

const PC_GAME_SLUGS = ['sololeveling', 'stellarblade', 'liesofp', 'blessunleashed', 'eternalreturn', 'pubg'];
const MOBILE_GAME_SLUGS = ['browndust', 'nikke'];
const MOMA_MV_YT = 'https://youtu.be/2lTXrUiOhB4';
const MOMA_ZIONT_YT = 'https://youtu.be/oJYz6XUeLHA';
const GAME_SLUGS = [...PC_GAME_SLUGS, ...MOBILE_GAME_SLUGS];
const GAME_IMAGE = {
  sololeveling: 'assets/sololeveling-poster.jpg',
  stellarblade: 'assets/stellarblade-poster.jpg',
  liesofp: 'assets/liesofp-poster.jpg',
  stellarblade: 'assets/stellarblade-poster.jpg',
  pubg: 'assets/pubg-poster.jpg',
  blessunleashed: 'assets/blessunleashed-poster.jpg',
  eternalreturn: 'assets/eternalreturn-poster.jpg',
  browndust: 'assets/browndust-poster.jpg',
  nikke: 'assets/nikke-poster.jpg'
};
/* 端游唯一商店 = Steam；手游三通道必须齐全（App Store / Google Play / QooApp） */
const STEAM_LINK = 'store.steampowered.com/app/';
/* 端游发行年份（按 Steam 商店页 release date），用于校验「最新靠前」的排序 */
const PC_GAME_YEAR = { sololeveling: 2025, stellarblade: 2024, liesofp: 2023, kartriderdrift: 2023, rbeat: 2022,
  blessunleashed: 2021, eternalreturn: 2020, pubg: 2017, bladeandsoul: 2012, kart: 2006, audition: 2005, lineage2: 2003, bnb: 2003 };

/* 2026-11-24 站长新增两款韩系端游：中文挂台服官网、英文挂美服/国际服。
   剑灵日服原版与 NEO 于 2026-03-11 停服，日语改挂台服；天堂2未找到活跃日服，日语同样挂台服；
   韩语一律挂韩服官网。两作均无主机版，禁止出现 PS/Xbox/Steam 按钮。 */
const PC_OFFICIAL_SLUGS = ['bladeandsoul', 'lineage2'];
const PC_OFFICIAL_LINK = {
  bladeandsoul: {
    zh: 'https://tw.ncsoft.com/bns/', en: 'https://www.bladeandsoul.com/',
    ja: 'https://tw.ncsoft.com/bns/', ko: 'https://bns.plaync.com/'
  },
  lineage2: {
    zh: 'https://tw.ncsoft.com/lineage2/', en: 'https://www.lineage2.com/',
    ja: 'https://tw.ncsoft.com/lineage2/', ko: 'https://lineage2.plaync.com/'
  }
};
/* 天堂2(2003-10-01) 晚于泡泡堂(2003-04)，同年也要按日排序 */
const PC_GAME_DATE = { lineage2: '2003-10-01', bnb: '2003-04-01' };
/* 站长 2026-11-24 定：视频 / 音乐 / 游戏三区一律按上映发行时间降序（最新在前），写死进校验。
   每区按 label 节点在 DOM 出现顺序比对年份，缺年/倒序/串位一律判红。 */
const SORT_RULES = {
  drama: { grid: 'picks-dramas', end: 'picks-kpop',
    order: ['drama9','drama1','drama10','kingtheland','film','drama7','drama8','parasite','taxidriver','drama11','drama13','taeyang',
            'drama2','drama12','theinterview','drama3','drama14','drama4','dakter','theattorney','drama6','drama5'],
    year: { drama9:2025, drama1:2023, drama10:2023, kingtheland:2023, film:2020, drama7:2020, drama8:2020,
            parasite:2019, taxidriver:2017, drama11:2016, drama13:2016, taeyang:2016, drama2:2015, drama12:2015,
            theinterview:2014, drama3:2013,
            drama14:2013, drama4:2013, dakter:2013, theattorney:2013, drama6:2012, drama5:2003 } },
  music: { grid: 'picks-kpop',
    order: [
      'namgyuri', 'kissoflifegreedy', 'jangminho', 'jisoo', 'youngtak', 'aivideo', 'hangroove',
      'yenacatchcatch', 'delulu', 'bbongpop', 'dokdo', 'jangdanrabbit', 'seoeve', 'asmrzgoodnight',
      'drhong', 'uzikoppa', 'girlcrush', 'minnie', 'lalalsquareeyes', 'dreamcatcherjazzbar', 'zicoanysong',
      'bjedg', 'chaeyeon', 'nflyingrooftop', 'minty', 'iublueming', 'sospecial',
      'kdapopstars', 'ussoboy', 'misskorea', 'akmu', 'jflaoshape', 'universe', 'sixbomb',
      'sistar', 'tiramisu', 'rgp', 'wiggle', 'hongjinyoung', 'catallena', 'somtang',
      'fiestar', 'music1', 'bestie', 'aileenono', 'study', 'apinknono',
      'crayonpop', 'jeonwondiary', 'fourminute', 'harigwiyomi', 'sonpdambi', 'kwill', 'psy',
      'daybyday', 'troublemaker', 'losingmymind', 'kcm', 'twopmtiktok',
      'narshapiripapa', 'kara', 'parkhyemyeok', 'chong', 'nobody', 'ugogirl', 'notasingleday',
      'imcoming', 'luxury', 'milksong', 'bulkot', 'waxsubway', 'jyphoney',
      'leejunghyunwa', 'jjarappappa'],
    end: '<article class="pick-card platform-duo-card">',
    year: { namgyuri:2026, bbongpop:2025, dokdo:2025, bestie:2013, kissoflifegreedy:2026, jangminho:2026, jisoo:2026, youngtak:2026, aivideo:2026, hangroove:2026, girlcrush:2023, drhong:2023, minnie:2023, seoeve:2024, zicoanysong:2020, nflyingrooftop:2019, minty:2019, sospecial:2018, ussoboy:2017, misskorea:2017, jflaoshape:2017, universe:2016,
            catallena:2014, fiestar:2013, music1:2013, aileenono:2013, study:2013, apinknono:2013, crayonpop:2013, jeonwondiary:2013, fourminute:2013, psy:2012, daybyday:2012, jjarappappa:1985, troublemaker:2011, losingmymind:2010, kcm:2010, twopmtiktok:2010, nobody:2008, ugogirl:2008, notasingleday:2006, imcoming:2006, bulkot:2004, milksong:2005, waxsubway:2002, leejunghyunwa:1999, yenacatchcatch:2026, lalalsquareeyes:2023, iublueming:2019, kdapopstars:2018, harigwiyomi:2013, narshapiripapa:2010, parkhyemyeok:2009, asmrzgoodnight:2024, jangdanrabbit:2025, dreamcatcherjazzbar:2020,
            chaeyeon:2019, jyphoney:2001, hongjinyoung:2014, uzikoppa:2023, sistar:2015, bjedg:2019, tiramisu:2015, kara:2009, akmu:2017, rgp:2015, somtang:2014, wiggle:2015, chong:2008, sixbomb:2016, delulu:2026, luxury:2006, kwill:2012, sonpdambi:2012 },
    date: MUSIC_DATE },
  pc: { grid: 'picks-pc-games', end: 'picks-mobile-games',
    order: ['sololeveling','stellarblade','liesofp','kartriderdrift','rbeat','blessunleashed',
            'eternalreturn','pubg','bladeandsoul','kart','audition','lineage2','bnb'],
    year: PC_GAME_YEAR,
    date: PC_GAME_DATE },
  mobile: { grid: 'picks-mobile-games', end: 'picks-chain-games', order: ['sevenknights','browndust','nikke','modoomarble'],
    year: { sevenknights:2025, browndust:2023, nikke:2022, modoomarble:2013 } }
};

/* 端游主机商店地区规则（站长 2026-11-23 定为长期规则）：
   zh=港区 / en=美区 / ja=日区 / ko=韩区。PS 用 concept 页（ID 跨区通用），
   Xbox 用商品 ID（跨区通用）；PS 前缀全小写、Xbox 首字母大写，写错即 404。 */
const REGION_LOCALE = {
  zh: { ps: 'zh-hant-hk', xb: 'zh-HK' },
  en: { ps: 'en-us', xb: 'en-US' },
  ja: { ps: 'ja-jp', xb: 'ja-JP' },
  ko: { ps: 'ko-kr', xb: 'ko-KR' }
};
/* null = 该平台无可用版本，不得挂按钮（剑星无 Xbox；神佑释放主机服 2022 停服；永恒轮回 PC only） */
const PC_PLATFORM = {
  sololeveling:   { ps: '10018442', xb: 'solo-levelingarise-overdrive/9MVHCQ7CJX01' },
  stellarblade:   { ps: '10006891', xb: null },
  liesofp:        { ps: '10006052', xb: 'lies-of-p/9PCM4CMTPPGC' },
  blessunleashed: { ps: null, xb: null },
  eternalreturn:  { ps: null, xb: null },
  pubg:           { ps: '232860', xb: 'pubg-battlegrounds/C0MN5DN8KR3F' }
};
const PS_BASE = 'https://store.playstation.com/';
const XB_BASE = 'https://www.xbox.com/';
const MOBILE_LINKS = ['apps.apple.com/', 'play.google.com/store/apps/details', 'qoo-app.com/'];

/* 链游平台（2026-11-23 站长指令）：手游下方第三个游戏子分类，只推荐平台不推荐游戏。
   四个平台各一张标准两栏卡、单个官网按钮；韩语版 note 必须写明南韩(남한) IP 限制 NFT。 */
const CHAIN_SLUGS = ['one', 'wemix', 'msu', 'planetarium'];
const CHAIN_IMAGE = {
  one: 'assets/one-chain.jpg',
  wemix: 'assets/wemix-platform.jpg',
  msu: 'assets/msu-platform.jpg',
  planetarium: 'assets/planetarium-chain.jpg'
};
const CHAIN_LINK = {
  one: 'https://to.nexus/',
  wemix: 'https://wemixplay.com/',
  msu: 'https://msu.io/',
  planetarium: 'https://www.planetariumlabs.com/'
};
const CHAIN_KO_NFT_NOTE = '남한 IP에서는 NFT 접근이 제한될 수 있습니다.';
const CHAIN_CREDIT_ZH = '站长推荐，内容由 AI 生成';
const CHAIN_RISK_ZH = '区块链项目与虚拟资产价格波动剧烈';
const CHAIN_RISK_CSS = '.picks-chain-risk';
/* 链游健康度标记（2026-11-23 站长指令）：撤 Yooldo 与占位卡后剩四张，
   按运营体检结论打标——MSU / Planetarium = 健康，ONE / WEMIX = 尚可。
   四语逐语锁定，图例说明评级口径。 */
const CHAIN_HEALTH = { one: 'fair', wemix: 'fair', msu: 'good', planetarium: 'good' };
const CHAIN_HEALTH_ZH = { good: '健康', fair: '尚可' };
const CHAIN_HEALTH_CSS = ['.pick-health-good', '.pick-health-fair'];
const CHAIN_LEGEND_ZH = '标记说明：健康＝运营与数据都在增长';
/* 逐语锁定：健康徽章与图例必须是真正的译文，不能用通用汉字检测——
   日文「健全 / まずまず」本身就是汉字词，会被 CJK 正则误判。 */
const CHAIN_HEALTH_EXPECT = {
  en: { good: 'Healthy', fair: 'Fair' },
  ja: { good: '健全', fair: 'まずまず' },
  ko: { good: '양호', fair: '보통' }
};
const CHAIN_LEGEND_EXPECT = {
  en: 'Badge key: Healthy = operations and metrics are growing',
  ja: 'バッジの意味：健全＝運用と指標が伸びている',
  ko: '배지 기준: 양호 = 운영과 지표가 성장 중'
};

/* 加速器推荐（2026-11-23 站长指令）：链游区下方两个工具卡，带邀请码/口令。
   外星仔 = 50 小时萌新卡（口令 574567，官网 et001.com）；
   给梨 = 120 小时 SVIP（邀请码 9ydA8H，专属 fission 链接）。 */
const ACC_SLUGS = ['etalien', 'geili'];
const ACC_IMAGE = { etalien: 'assets/etalien-accelerator.jpg', geili: 'assets/geili-accelerator.jpg' };
const ACC_LINK = {
  etalien: 'https://www.et001.com/',
  geili: 'https://www.geilijiasu.com/fission/accept?inviteCode=9ydA8H'
};
const ACC_CODE = { etalien: '574567', geili: '9ydA8H' };

/* 剧集时间线（2026-11-22 站长规则：新增推荐按年份倒序，越近越靠前）。
   五部剧按年份：2023 车贞淑医生 / 2015 无理的前进 / 2013 来自星星的你 /
   2013 继承者们 / 2003 大长今。每部本地竖版海报 + 四语 alt/来源说明。 */
const DRAMA_SLUGS = ['drama1', 'drama2', 'drama3', 'drama4', 'drama5'];
const DRAMA_IMAGE = {
  drama1: 'assets/doctor-cha-poster.jpg',
  drama2: 'assets/sassy-go-go-poster.jpg',
  drama3: 'assets/my-love-from-star-poster.jpg',
  drama4: 'assets/the-heirs-poster.jpg',
  drama5: 'assets/dae-jang-geum-poster.jpg'
};
const DRAMA_YEAR = { drama1: '2023', drama2: '2015', drama3: '2013', drama4: '2013', drama5: '2003' };
/* 按区实查后的主按钮（2026-11-22）：无租买渠道的区只有红字，不挂购买按钮。
   en/drama4 美区 Amazon 买断；ja/drama3 与 ja/drama4 日区 Amazon 租买；其余无。
   中文五部统一 aff 港区口径；韩区五部均无租买 → 只有红字。 */
const DRAMA_AMAZON_US = 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.48bbb40c-29e6-73ba-eafe-e8d48570412f';
const DRAMA_AMAZON_JP_STAR = 'https://watch.amazon.co.jp/detail?gti=amzn1.dv.gti.70ae1894-d080-80dc-72e9-3739218bb8a0';
const DRAMA_AMAZON_JP_HEIRS = 'https://watch.amazon.co.jp/detail?gti=amzn1.dv.gti.a37f89de-a7ea-4c5f-9188-2ba82f552e4a';
/* 期望的 featured 按钮链接：键为 lang/slug，缺省为 null（只允许红字，不许主按钮） */
const DRAMA_PRIMARY = {
  'zh/drama1': AFF_LINK, 'zh/drama3': AFF_LINK,
  'zh/drama4': AFF_LINK,
  'en/drama4': DRAMA_AMAZON_US,
  'ja/drama3': DRAMA_AMAZON_JP_STAR, 'ja/drama4': DRAMA_AMAZON_JP_HEIRS
};
const DRAMA_NOTE = {
  zh: '到 Netflix 搜索片名观看 · 请支持正版。（上方港区按钮为第三方合租平台，非 Netflix 官方渠道）',
  en: 'Viewers in mainland China: <a href="' + AFF_LINK + '" target="_blank" rel="noopener noreferrer">click here</a> to access Netflix through a third-party account-sharing platform (not an official Netflix channel).',
  ja: '中国大陸からご覧になる場合は、<a href="https://nfshare.cn/?sid=5rfpUarUEd" target="_blank" rel="noopener noreferrer">こちら</a>（第三者のアカウント共有サービス経由、Netflix 公式窓口ではありません）から Netflix にアクセスできます。',
  ko: '중국 본토 시청자는 <a href="https://nfshare.cn/?sid=5rfpUarUEd" target="_blank" rel="noopener noreferrer">여기</a>(제3자 계정 공유 서비스, Netflix 공식 채널 아님)를 눌러 Netflix에 접속하세요.'
};
/* 2026-12-24 重做《采访》按区实查（JustWatch HK/US/JP/KR + 各区官方商店页）：
   四页一律禁 netflix.com 直链，Netflix 只留红字 AFF；订阅按钮只挂非 Netflix 平台。
   zh（港区）：只保留 aff，港区 Google Play / YouTube / Apple TV / JustWatch 均无租买；
   en（美区）：Prime Video / Apple TV / YouTube Movies / Google Play 租买 + Sony Pictures Core Amazon Channel 订阅；
   ja（日区）：Sony Pictures Core Amazon チャンネル（定額制）；Amazon レンタル・購入 / YouTube / Apple TV 无；
   ko（韩区）：YouTube / Google Play / wavve / TVING / 왓챠 / 쿠팡플레이 / Apple TV 均无，不挂按钮。 */
const THE_INTERVIEW_PRIME_US = 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.cea9f719-5eba-3694-c157-7bccd0da889b';
const THE_INTERVIEW_SONY_JP = 'https://watch.amazon.co.jp/detail?gti=amzn1.dv.gti.cea9f719-5eba-3694-c157-7bccd0da889b';
const THE_INTERVIEW_APPLE_US = 'https://tv.apple.com/us/movie/the-interview/umc.cmc.561gu6gxlmje4kdr4me4weu1b';
const THE_INTERVIEW_YOUTUBE_US = 'https://www.youtube.com/watch?v=Ed2kSuKqfz0';
const THE_INTERVIEW_GPLAY_US = 'https://play.google.com/store/movies/details/The_Interview?id=491E9B5930B61EBDMV&amp;hl=en&amp;gl=US';
const THE_INTERVIEW_NOTE_EXTRA = {
  zh: '港区 Google Play / YouTube 电影 / Apple TV / JustWatch 均未查到本片租买渠道，不挂死链。',
  en: '',
  ja: '日本の Amazon レンタル・購入 / YouTube Movies / Apple TV には本片が見つからず、上記の定額制チャンネルのみ掲載しています。',
  ko: '한국 지역 YouTube·Google Play·wavve·TVING·왓챠·쿠팡플레이·Apple TV에서 대여·구매 또는 정액제 상품을 확인하지 못해 구매 버튼을 걸지 않습니다.'
};
/* 2026-12-25 站长定：韩文备注保留 Sony Pictures Korea 未正式上映与韩国观众合法选择权说明；
   全四语《采访》卡一律不挂盗版资源/磁力/种子，防 DMCA 投诉——用「链接白名单 + 盗版 token」双闸门。 */
const THE_INTERVIEW_KR_NOTE = '소니픽처스코리아는 ‘남북 관계를 고려했다’는 이유로 이 영화를 한국에서 정식 개봉하지 않았다. 남북 관계는 그렇게 배려하면서, 정작 한국 관객이 합법적으로 볼 선택권은 배려하지 않은 것이다. 부끄러운 줄 알아야 한다. JustWatch, Google Play, YouTube, wavve, TVING, Watcha, Coupang Play, iTunes(KR)를 확인했으나, 한국에서 이용할 수 있는 정식 시청 경로는 확인되지 않았다.';
/* 2026-12-25 站长追加的韩文评论：仅在以下精确文本内豁免 FORBIDDEN_DPRK 词（其余页面仍禁）。 */
const THE_INTERVIEW_KR_NOTE_2 = [
  '- 한국 관객이 돈 내고 정식으로 사서 보려고 해도: 살 곳이 없다.',
  '- 북한 주민이 보려고 하면: 풍선이 집 앞까지 배달해 준다. 전단은 덤이다.',
  '- 소니픽처스코리아는 이를 두고 ‘남북 관계를 고려한 결정’이라고 했다.',
  '그 ‘고려’는 개뿔이었다. 영화는 어차피 풍선을 타고 북으로 날아갔고, 한국 관객은 어차피 불법 복제본밖에 볼 수 없게 됐다. 소니픽처스코리아가 유일하게 막아낸 것은 한국 관객이 돈 내고 정식으로 사서 볼 길뿐이었다.'
].join('<br>');
const THE_INTERVIEW_ALLOWED_LINKS = {
  zh: [AFF_LINK],
  en: [AFF_LINK, THE_INTERVIEW_PRIME_US, THE_INTERVIEW_APPLE_US, THE_INTERVIEW_YOUTUBE_US, THE_INTERVIEW_GPLAY_US],
  ja: [AFF_LINK, THE_INTERVIEW_SONY_JP],
  ko: [AFF_LINK]
};
const THE_INTERVIEW_PIRACY_TOKENS = [
  'magnet:', 'torrent:', 'thepiratebay', '1337x', 'rarbg', 'yts.ag',
  '토렌트', '무료 다운로드', '자막 다운로드', '磁力', '种子下载', '盗版下载', '网盘分享'
];

/* 2026-11-27 站长新规：查不到 Netflix 的卡，一律按《医生》卡那条规矩办——
   不挂 Netflix 入口，也不挂第三方合租平台（AFF）入口，红字换成本片专属说明，
   并写明该页真正能用的渠道。表：lang/slug → 该页实际可用的渠道说明。 */
const NO_NF_CH = {
  'zh/drama2': '英文区 Prime Video · Kocowa 频道 / 英文区 OnDemandKorea',
  'zh/drama5': '英文区 Prime Video · Kocowa 频道',
  'zh/drama10': '英文区 Prime Video',
  'zh/drama11': '英文区 Prime Video',
  'zh/drama12': '英文区 Viki',
  'zh/drama13': '英文区 Tubi',
  'zh/film': '台湾 Catchplay',
  'en/drama2': 'Prime Video (Kocowa) or OnDemandKorea',
  'en/drama5': 'Prime Video (Kocowa)',
  'en/drama6': 'OnDemandKorea',
  'en/drama10': 'Prime Video',
  'en/drama11': 'Tubi (free with ads)',
  'en/drama12': 'Viki (free with ads)',
  'en/drama13': 'Tubi (free with ads)',
  'en/drama14': 'Viki (free with ads)',
  'en/film': 'Prime Video or YouTube (rent/buy)',
  'ja/drama2': '英語圏の Prime Video・Kocowa チャンネルまたは OnDemandKorea',
  'ja/drama3': 'U-NEXT または Amazon（レンタル・購入）',
  'ja/drama5': 'U-NEXT または FOD',
  'ja/drama6': 'U-NEXT',
  'ja/drama10': 'Amazon（サブスク）',
  'ja/drama11': 'Amazon（サブスク）',
  'ja/drama12': 'U-NEXT',
  'ja/drama13': 'Amazon（サブスク）',
  'ja/drama14': 'U-NEXT',
  'ja/film': 'YouTube（レンタル・購入）',
  'ko/drama2': 'wavve',
  'ko/drama5': 'TVING 또는 wavve',
  'ko/drama6': 'wavve',
  'ko/drama10': 'wavve 또는 TVING',
  'ko/drama11': 'TVING',
  'ko/drama12': 'wavve 또는 왓챠',
  'ko/drama13': 'TVING',
  'ko/drama14': 'TVING 검색',
  'ko/film': 'YouTube(대여 또는 구매)',
};
const NO_NF_NOTE_TPL = {
  zh: (ch) => '本片未见 Netflix 条目，本站不挂 Netflix 入口；' + ch + '，按所在商店结算 · 请支持正版。',
  en: (ch) => 'Not on Netflix in this region — this site does not link a Netflix entry; use ' + ch + ' instead (billed by the store in your country).',
  ja: (ch) => 'この地域の Netflix には掲載がありません（本站では Netflix の入口を掲載しません）。' + ch + 'をご利用ください（お住まいの地域のストアで決済されます）。',
  ko: (ch) => '이 지역 Netflix에는 아직 없습니다(本站는 Netflix 入口를 걸지 않습니다). ' + ch + ' (결제·가격은 계정 지역 기준).'
};
const NO_NF_NOTE = {};
for (const key of Object.keys(NO_NF_CH)) {
  const lang = key.slice(0, 2);
  NO_NF_NOTE[key] = NO_NF_NOTE_TPL[lang](NO_NF_CH[key]);
}
/* 订阅制渠道（2026-11-22 站长追问「只有订阅制，既然能买正版，为什么不挂」）：
   按 JustWatch 逐区实查（apis.justwatch.com/graphql，country = US / JP / KR，2026-11-22 取数）。
   只挂**非 Netflix** 的持牌订阅平台——Netflix 的入口就是那条红字 AFF，不许再挂 netflix.com 直链。
   表里没有的 lang/slug（该区只有 Netflix，或查无订阅渠道）一律禁挂订阅按钮。 */
const DRAMA_SUB = {
  /* 2026-11-25 站长「实在找不到就挂英语的」：日区《无理的前进》日区未配信，改挂英語圏美区两条（Kocowa 频道 + OnDemandKorea）。 */
  'ja/drama2': [
    { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.7498e914-8cdf-4f9c-ad95-4342e43e3c90', label: '英語圏：Prime Video・Kocowa チャンネル（定額制）' },
    { url: 'https://www.ondemandkorea.com/player/vod/cheer-up-0-1?contentId=1609890', label: '英語圏：OnDemandKorea（定額制）' }
  ],
  'en/drama2': [
    {
      url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.7498e914-8cdf-4f9c-ad95-4342e43e3c90',
      label: 'Watch on Kocowa via Prime Video (subscription)'
    },
    {
      url: 'https://www.ondemandkorea.com/player/vod/cheer-up-0-1?contentId=1609890',
      label: 'Watch on OnDemandKorea (subscription)'
    }
  ],
  /* 2026-11-24 站长指出三条 Viki 为死链（页面打不开/内容不可用）。
     按 JustWatch 美区逐条实查并真浏览器验证：星你 → Kocowa via Prime Video；
     继承者们 → Tubi 免费带广告（美区无 Viki 以外的订阅平台，已有 Prime 购买按钮）；
     大长今 → Kocowa via Prime Video。三条原文案「Watch on Viki (subscription)」一并改。 */
  'en/drama3': [
    { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.b8608d49-3ed5-4ed9-9655-fbd806b49fce', label: 'Watch on Kocowa via Prime Video (subscription)' },
    { url: 'https://www.ondemandkorea.com/player/vod/my-love-from-the-star-1?contentId=735544', label: 'Watch on OnDemandKorea (subscription)' }
  ],
  'en/drama4': { url: 'https://tubitv.com/series/300001259/the-heirs', label: 'Watch free on Tubi (with ads)' },
  'en/drama5': { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.e409f09d-a4d5-4c1a-b092-1f58faa85fb4', label: 'Watch on Kocowa via Prime Video (subscription)' },
  /* Netflix 订阅按钮统一由 NETFLIX_TITLE_ID 管理（四语按区），不再列入 DRAMA_SUB。 */
  'ja/drama3': { url: 'https://video.unext.jp/episode/SID0003058/ED00073535', label: 'U-NEXT で見る（定額制）' },
  'ja/drama4': { url: 'https://video.unext.jp/episode/SID0017711/ED00046626', label: 'U-NEXT で見る（定額制）' },
  'ja/drama5': [
    { url: 'https://video.unext.jp/episode/SID0020374/ED00094308', label: 'U-NEXT で見る（定額制）' },
    { url: 'https://fod.fujitv.co.jp/title/4e07/4e07120001/', label: 'FOD で見る（定額制）' }
  ],
  'ko/drama1': { url: 'https://www.tving.com/contents/P001710496', label: 'TVING에서 보기 (정액제)' },
  'ko/drama2': {
    url: 'https://www.wavve.com/player/vod?contentid=K02_PS-2015161154-01-000.1',
    label: 'wavve에서 보기 (정액제)'
  },
  'ko/drama3': { url: 'https://www.tving.com/contents/P001446333', label: 'TVING에서 보기 (정액제)' },
  'ko/drama4': { url: 'https://watcha.com/contents/tRW31aR', label: '왓챠에서 보기 (정액제)' },
  'ko/drama5': [
    { url: 'https://www.tving.com/contents/P001790390', label: 'TVING에서 보기 (정액제)' },
    { url: 'https://www.wavve.com/player/vod?contentid=M_EP201703035422.1', label: 'wavve에서 보기 (정액제)' }
  ]
};
/* 英文区非 Netflix 正版（2026-11-24 JustWatch 美区实查），drama10/11/13 不在 DRAMA_SLUGS 内，单独写死。 */
const DRAMA_SUB_EXTRA = {
  'en/drama10': { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.a3b03bc3-0b7d-49e5-8eb1-6d80ac89dd13', label: 'Watch on Prime Video (subscription)' },
  'en/drama11': { url: 'https://tubitv.com/series/300009794/bring-it-on-ghost-subbed', label: 'Watch free on Tubi (with ads)' },
  'en/drama13': { url: 'https://tubitv.com/series/300010014/dear-my-friends', label: 'Watch free on Tubi (with ads)' },
  /* 2026-11-25 站长「尽可能补齐」：drama6 原挂的 Netflix 80031790 已 404，改挂美区 OnDemandKorea；
     电影《哦！文姬》美区补 YouTube 免费带广告（与 Prime 租买并存）。 */
  'en/drama6': { url: 'https://www.ondemandkorea.com/player/vod/the-moon-embracing-the-sun-1?contentId=707960', label: 'Watch on OnDemandKorea (subscription)' },
  'en/film': { url: 'https://youtu.be/cflWf3XKeFI?si=pZ-WkU6w5wYkh4Wq', label: 'Rent or buy on YouTube' }
};
/* 2026-11-24 站长：中文按港区、港区没有退台湾区；英/日/韩按本区，正规正版订阅平台都可挂。
   给原本无订阅按钮但本区有正版的卡补齐（JustWatch 五区实查 + URL 逐条 curl 200 验证，
   排除 HBO Max 404 / Viki 死链 / Tencent onelink 跳转）。AFF 全部保留。写死防回归。 */
/* 2026-11-25 站长「找不到就换英语区」：港区实查无持牌渠道的三部，中文页按美区正版挂（逐 URL 白名单，不做域名放行）。
   drama5《大长今》港区/台区全无 → 美区 Kocowa 频道；drama13《我亲爱的朋友们》→ 美区 Tubi（免费带广告）；
   drama2《无理的前进》→ 美区 Kocowa 频道 + OnDemandKorea。drama12《亲爱的恩东啊》美区只剩 Viki（已判不挂），继续留空。 */
const ZH_OVERSEAS_OK = {
  drama5: ['https://watch.amazon.com/detail?gti=amzn1.dv.gti.e409f09d-a4d5-4c1a-b092-1f58faa85fb4'],
  drama2: [
    'https://watch.amazon.com/detail?gti=amzn1.dv.gti.7498e914-8cdf-4f9c-ad95-4342e43e3c90',
    'https://www.ondemandkorea.com/player/vod/cheer-up-0-1?contentId=1609890'
  ],
  drama13: ['https://tubitv.com/series/300010014/dear-my-friends'],
  drama12: ['https://www.viki.com/tv/27377c-my-love-eun-dong']
};

const LICENSED_SUB_EXTRA = {
  /* 2026-11-25 站长「新增《奇皇后》，只要是正版平台，买断/短租/订阅均可，尽量别空着」：
     MBC 2013-10-28~2014-04-29，51 集。逐区实查后的四条入口——
     zh 港区：Viu 官方专题页列有该剧（含简中/英文字幕），商品 ID 从机房 IP 取不到，与港区 Viu 同一口径走站内搜索页；
     en 美区：Viki 官方商品页 37211c（51 集，英文字幕，免费带广告 + 订阅，JustWatch 美区同日确认在架）；
     ja 日区：U-NEXT 商品页 SID0022475（全 51 话；从大陆 IP 返回 503 属地区封锁，不是死链）；
     ko 韩区：TVING 站内搜索结果页（拿不到 contents ID，文案写明「검색」，不冒充商品页）。
     Netflix 在多区有该剧（JustWatch SG/SA/FR 确认），但 netflix.com 商品页需 JS、ID 取不到，按规则不挂。 */
  'zh/drama14': { url: 'https://www.viu.com/ott/hk/zh-hk/search?q=%E5%A5%87%E7%9A%87%E5%90%8E', label: '香港：Viu 观看（订阅）' },
  'en/drama14': { url: 'https://www.viki.com/tv/37211c-empress-ki', label: 'Watch free on Viki (with ads)' },
  'ja/drama14': { url: 'https://video.unext.jp/title/SID0022475', label: 'U-NEXT で見る（定額制）' },
  'ko/drama14': { url: 'https://www.tving.com/search?keyword=%EA%B8%B0%ED%99%A9%ED%9B%84', label: 'TVING에서 검색해 보기 (정액제)' },
  'zh/drama10': { url: 'https://app.primevideo.com/detail?gti=amzn1.dv.gti.a3b03bc3-0b7d-49e5-8eb1-6d80ac89dd13', label: '在 Prime Video 观看（订阅）' },
  'zh/film': { url: 'https://www.catchplay.com/tw/video/3ec4e52d-46b6-4b5e-aca4-f06ff0b46d45', label: '在 Catchplay 观看（订阅·台湾）' },
  'zh/drama11': { url: 'https://www.primevideo.com/-/zh_TW/detail/%E6%89%93%E6%9E%B6%E5%90%A7%EF%BC%8C%E9%AC%BC%E7%A5%9E/0HVE4CVQNSBVA7YGU5OYIR2H51', label: '在 Prime Video 观看（订阅）' },
  /* 2026-11-25 站长「只要是正版平台，买断/短租/订阅均可」：港区《拥抱太阳的月亮》原 Netflix 条目已 404，
     港区现存持牌渠道只有 Viu（Viu 官方稿件写「已上架 Viu，含粤语配音」，JustWatch 港区同日显示 1 季 HD 在架）。
     港区站内搜索直达页，避免编造拿不到的商品 ID。 */
  /* 2026-11-25 站长「找不到就换英语区」：港区无渠道三部改挂美区，文案写明「英文区」免得读者以为是港区入口。 */
  /* 2026-11-25 站长「实在找不到就挂英语的，尽量不要空着」：Viki 从整站禁用收窄为「只禁两条实测打不开的旧剧集页」，
     本条 27377c 实测 200 且标题匹配，作为美区唯一渠道挂上；日区《无理的前进》改挂英語圏美区入口。 */
  'en/drama12': { url: 'https://www.viki.com/tv/27377c-my-love-eun-dong', label: 'Watch free on Viki (with ads)' },
  'zh/drama12': { url: 'https://www.viki.com/tv/27377c-my-love-eun-dong', label: '英文区：Viki 观看（免费带广告）' },
  'ja/drama2': { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.7498e914-8cdf-4f9c-ad95-4342e43e3c90', label: '英語圏：Prime Video・Kocowa チャンネル（定額制）' },
  'zh/drama5': { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.e409f09d-a4d5-4c1a-b092-1f58faa85fb4', label: '英文区：Prime Video · Kocowa 频道（订阅）' },
  'zh/drama2': { url: 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.7498e914-8cdf-4f9c-ad95-4342e43e3c90', label: '英文区：Prime Video · Kocowa 频道（订阅）' },
  'zh/drama13': { url: 'https://tubitv.com/series/300010014/dear-my-friends', label: '英文区：Tubi 观看（免费带广告）' },
  'zh/drama6': { url: 'https://www.viu.com/ott/hk/zh-hk/search?q=%E6%93%81%E6%8A%B1%E5%A4%AA%E9%99%BD%E7%9A%84%E6%9C%88%E4%BA%AE', label: '香港：Viu 观看（订阅）· 含粤语版' },
  'ja/drama6': { url: 'https://video.unext.jp/episode/SID0003538/ED00032550', label: 'U-NEXT で見る（定額制）' },
  'ja/drama10': { url: 'https://watch.amazon.co.jp/detail?gti=amzn1.dv.gti.a3b03bc3-0b7d-49e5-8eb1-6d80ac89dd13', label: 'Prime Video で見る（定額制）' },
  'ja/drama11': { url: 'https://watch.amazon.co.jp/detail?gti=amzn1.dv.gti.63df4c98-3660-43f4-8225-5159e6364658', label: 'Prime Video で見る（定額制）' },
  'ja/drama12': { url: 'https://video.unext.jp/episode/SID0026887/ED00139519', label: 'U-NEXT で見る（定額制）' },
  'ja/drama13': { url: 'https://watch.amazon.co.jp/detail?gti=amzn1.dv.gti.bf528ebf-b037-45b2-8287-a86a55defa5e', label: 'Prime Video で見る（定額制）' },
  'ko/drama6': { url: 'https://www.wavve.com/player/vod?contentid=M_EP201611284940.1', label: 'wavve에서 보기 (정액제)' },
  'ko/drama7': { url: 'https://www.tving.com/contents/P001443981', label: 'TVING에서 보기 (정액제)' },
  'ko/drama8': { url: 'https://www.tving.com/contents/P001158358', label: 'TVING에서 보기 (정액제)' },
  'ko/drama9': { url: 'https://www.tving.com/contents/P001781079', label: 'TVING에서 보기 (정액제)' },
  'ko/drama10': [
    { url: 'https://www.wavve.com/player/vod?contentid=J4401_J44000000012_01_0001.1', label: 'wavve에서 보기 (정액제)' },
    { url: 'https://www.tving.com/contents/P001754712', label: 'TVING에서 보기 (정액제)' }
  ],
  'ko/drama11': { url: 'https://www.tving.com/contents/P000298133', label: 'TVING에서 보기 (정액제)' },
  'ko/drama12': [
    { url: 'https://www.wavve.com/player/vod?contentid=J3801_J38000000154_01_0001.1', label: 'wavve에서 보기 (정액제)' },
    { url: 'https://watcha.com/contents/tPVXJ4E', label: '왓챠에서 보기 (정액제)' }
  ],
  'ko/drama13': { url: 'https://www.tving.com/contents/P000275500', label: 'TVING에서 보기 (정액제)' },
};

/* 订阅渠道链接前缀白名单：境外持牌平台；netflix.com 与盗版域都不在内 */
/* 2026-11-24 站长：视频区逐条检查，查不到可用正版就写提示，不许挂死链。
   四语提示文案逐语手写，含义一致：本站未检索到正版资源，可能已下架。 */
const SUB_UNAVAILABLE = {
  zh: '本站未检索到正版资源，可能已下架。',
  en: 'Where no watch button is listed, no licensed source was found for this title and it may have been delisted.',
  ja: '視聴ボタンのない作品は、正版の配信元が確認できず、配信終了の可能性があります。',
  ko: '시청 버튼이 없는 작품은 정식 스트리밍 서비스를 확인하지 못했으며 서비스가 종료되었을 수 있습니다.'
};
/* 已确认失效的订阅平台：Viki 三条剧集页实测打不开，四语一律禁挂。 */
const DEAD_SUB_PLATFORMS = ['www.viki.com/tv/12699c-heirs', 'www.viki.com/tv/20503c-my-love-from-the-star'];
/* 劲舞团服务器入口（2026-12-02 站长指定 + 外网核实）：
   zh=大陆国服（不动）；en=Steam 官方英文版 app 349720（T3 开发 / Redbana 发行）；
   ja=台服 au.mangot5.com（日服 X-BEAT 2016-03-31 关服，无本地服）；
   ko=韩服 audition.hanbiton.com（实测仍运营）。 */
const AUDITION_SERVER = {
  zh: 'https://au.9you.com/',
  en: 'https://store.steampowered.com/app/349720/',
  ja: 'https://au.mangot5.com/',
  ko: 'https://audition.hanbiton.com/'
};
const AUDITION_FOREIGN = ['en', 'ja', 'ko'];
const SUB_DOMAINS = [
  'https://www.viki.com/tv/',
  'https://tubitv.com/series/',
  'https://watch.amazon.com/detail?gti=',
  'https://watch.amazon.co.jp/detail?gti=',
  'https://video.unext.jp/episode/',
  /* 2026-11-25：日区《奇皇后》U-NEXT 商品页是 title 级（不是 episode 级），单独放行 title 前缀。 */
  'https://video.unext.jp/title/',
  /* 2026-11-25：韩区 TVING 只有站内搜索结果页可直达（拿不到 contents ID），与港区 Viu 搜索页同一口径。 */
  'https://www.tving.com/search?keyword=',
  'https://www.tving.com/contents/',
  'https://www.wavve.com/player/vod?contentid=',
  'https://watcha.com/contents/',
  'https://www.netflix.com/title/',
  'https://www.catchplay.com/tw/video/',
  'https://www.primevideo.com/-/zh_TW/detail/',
  'https://app.primevideo.com/detail?gti=',
  /* 2026-11-25 站长补齐：以下三个域已逐条 curl 200 验证（美区 OnDemandKorea / 日区 FOD / 美区 YouTube 免费带广告）。 */
  'https://www.ondemandkorea.com/player/',
  'https://fod.fujitv.co.jp/title/',
  'https://www.youtube.com/watch?',
  /* 2026-11-25：YouTube Movies 的 youtu.be 短链形式（本片韩区/日区租买入口）。 */
  'https://youtu.be/',
  /* 2026-11-25 站长「正版平台不限计费方式」：港区《拥抱太阳的月亮》唯一在架渠道 Viu（订阅+粤语版）。 */
  'https://www.viu.com/ott/hk/',
  /* 2026-12-24：《采访》美区 Apple TV / Google Play Movies 官方商品页。 */
  'https://tv.apple.com/us/movie/',
  'https://play.google.com/store/movies/details/'
];
/* SEO（2026-11-22 站长指令：按推荐执行 A+C+D 长尾）。
   title / description 关键词前置、金句后置；旧文艺标题不得回退。
   JSON-LD 逐语一段，inLanguage / url / keywords 必须与对应语言一致。 */
const SEO_TITLE_KEYWORD = {
  zh: '为什么喜欢韩国', en: 'Why I Like Korea',
  ja: '韓国が好きな理由', ko: '한국을 좋아하는 이유'
};
const SEO_DESC_KEYWORD = {
  zh: '为什么喜欢韩国', en: 'Why do people like Korea',
  ja: 'なぜ韓国が好きなのか', ko: '한국을 좋아하는 이유는 무엇일까'
};
const SEO_STALE_TITLE = {
  zh: '哈韩，也要有一个理由 · 这个世界不能没有小猫',
  en: 'Liking Korea Needs a Reason · The World Needs Cats',
  ja: '韓国が好きなら、理由も欲しい · 世界に猫は欠かせない',
  ko: '한국을 좋아하는 데도 이유는 필요하다 · 이 세상엔 고양이가 필요해'
};
const SEO_LD_LANG = { zh: 'zh-CN', en: 'en', ja: 'ja', ko: 'ko' };
const SEO_SITEMAP_URLS = [
  SITE, SITE + 'en/', SITE + 'ja/', SITE + 'ko/'
];
const SEO_HREFLANG = ['zh', 'en', 'ja', 'ko', 'x-default'];

/* ---------- 影片档案（站长 2026-11-24）：光州事件必须写明，只挂外网来源 ---------- */
const FILM_SECTION = '<section class="section archive film-record" id="film-note">';
const FILM_SOURCE_LINKS = [
  'https://en.wikipedia.org/wiki/A_Taxi_Driver',
  'https://ko.wikipedia.org/wiki/%ED%83%9D%EC%8B%9C%EC%9A%B4%EC%A0%84%EC%82%AC_(%EC%98%81%ED%99%94)',
  'https://en.wikipedia.org/wiki/Gwangju_Uprising',
  'https://ko.wikipedia.org/wiki/5%C2%B718_%EA%B4%91%EC%A3%BC_%EB%AF%BC%EC%A3%BC%ED%99%94_%EC%9A%B4%EB%8F%99',
  'https://ja.wikipedia.org/wiki/%E5%85%89%E5%B7%9E%E4%BA%8B%E4%BB%B6'
];
const FILM_MARKERS = {
  zh: ['光州事件', '1980 年 5 月 18 日', '2,500', 'Kim Sa-bok', '698,090'],
  en: ['Gwangju Uprising', '18 to 27 May 1980', '2,500', 'Kim Sa-bok', '698,090'],
  ja: ['光州事件', '1980年5月18日', '2,500', 'Kim Sa-bok', '698,090'],
  ko: ['5·18 광주 민주화 운동', '1980년 5월 18일', '2,500', 'Kim Sa-bok', '698,090']
};
const FILM_KEYS = [
  'film.kicker', 'film.head', 'film.intro',
  'film.fact1.k', 'film.fact1.v', 'film.fact2.k', 'film.fact2.v',
  'film.fact3.k', 'film.fact3.v', 'film.history.head', 'film.history.p1',
  'film.history.p2', 'film.caveat.head', 'film.caveat.p1',
  'film.sourcesLabel', 'film.src1', 'film.src2', 'film.src3', 'film.src4',
  'film.src5', 'film.sourcesNote',
  'film.teaser', 'film.watchLabel', 'film.watchLinks', 'film.watchNote',
  'oneThek.head', 'oneThek.p1', 'oneThek.p2', 'oneThek.link1', 'oneThek.link2'
];
/* ---------- extraction helpers ---------- */
function extractNodes(html) {
  const out = {};
  const re = /<([a-zA-Z0-9]+)\b([^>]*\bdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html))) out[m[3]] = m[4];
  return out;
}

function extractAttrs(html) {
  const out = {};
  const re = /<([a-zA-Z0-9]+)\b([^>]*)>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[2];
    for (const a of attrs.matchAll(/data-i18n-([a-z-]+)="([^"]+)"/g)) {
      if (!ATTR_TARGETS.has(a[1])) continue;
      const found = attrs.match(new RegExp('(?:^|\\s)' + a[1] + '="([^"]*)"'));
      out[a[2]] = found ? found[1] : null;
    }
  }
  return out;
}

function extractTitle(html) {
  const m = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/);
  return m ? m[1] : '';
}

function extractJsonLd(html) {
  const m = html.match(/<script type="application\/ld\+json" data-i18n="meta\.jsonld">([\s\S]*?)<\/script>/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch (e) { return { __parseError: true }; }
}

function assetRefs(html) {
  return [...html.matchAll(/\b(?:href|src)="([^"]*(?:assets\/|favicon\.svg)[^"]*)"/g)].map(m => m[1]);
}

function shortLabels(html) {
  const out = {};
  const re = /<a data-lang-link="([a-z]+)"[^>]*>[\s\S]*?<span class="lang-short"([^>]*)>([^<]*)<\/span>/g;
  let m;
  while ((m = re.exec(html))) out[m[1]] = { label: m[3], attrs: m[2] };
  return out;
}

function sameKeys(a, b) {
  const x = Object.keys(a).sort().join('|');
  const y = Object.keys(b).sort().join('|');
  return x === y;
}

/* ---------- pure verification ---------- */

/* 官网直挂型端游（剑灵 / 天堂2）四语校验：中文台服、英文美服、日语台服（日服已停）、韩语韩服；
   图片引用、四语节点、地区串链、主机/Steam 按钮全锁。 */
function checkOfficialPCGames(state, errors) {
  const keys = ['label','title','desc','actions','note','imageCredit'];
  for (const slug of PC_OFFICIAL_SLUGS) {
    const link = PC_OFFICIAL_LINK[slug];
    if (!state.officialGameImages[slug]) errors.push('official pc: poster missing -> ' + slug);
    const zhNodes = extractNodes(state.source);
    if (!assetRefs(state.source).includes('assets/' + slug + '-poster.jpg'))
      errors.push('zh: official pc poster not referenced -> ' + slug);
    for (const key of keys) {
      if (!(zhNodes['picks.' + slug + '.' + key] || '').length)
        errors.push('zh: official pc missing key -> ' + slug + '.' + key);
    }
    const zhActions = zhNodes['picks.' + slug + '.actions'] || '';
    if (!zhActions.includes(link.zh)) errors.push('zh: ' + slug + ' must link Taiwan official site');
    if (/store\.steampowered|store\.playstation|xbox\.com/.test(zhActions))
      errors.push('zh: ' + slug + ' must not carry Steam/console buttons');
    for (const lang of LANGS) {
      const page = state.pages[lang] || '';
      const nodes = extractNodes(page);
      if (!assetRefs(page).includes('../assets/' + slug + '-poster.jpg'))
        errors.push(lang + ': official pc poster not referenced -> ' + slug);
      for (const key of keys) {
        const value = state.dict[lang].html['picks.' + slug + '.' + key];
        if (!value) errors.push(lang + ': official pc key missing -> ' + slug + '.' + key);
        else if (!(nodes['picks.' + slug + '.' + key] || '').includes(value))
          errors.push(lang + ': official pc text not rendered -> ' + slug + '.' + key);
      }
      const alt = state.dict[lang].attr['picks.' + slug + '.imageAlt'];
      if (!alt || !page.includes(alt)) errors.push(lang + ': official pc imageAlt missing -> ' + slug);
      const actions = nodes['picks.' + slug + '.actions'] || '';
      if (!actions.includes(link[lang]))
        errors.push(lang + ': ' + slug + ' wrong official site -> expected ' + link[lang]);
      if (/store\.steampowered|store\.playstation|www\.xbox\.com/.test(actions))
        errors.push(lang + ': ' + slug + ' must not carry Steam/console buttons');
      if (lang === 'en' && (actions.includes(link.zh) || actions.includes(link.ko)))
        errors.push('en: ' + slug + ' leaked TW/KR official site');
      if (lang === 'ko' && (actions.includes(link.zh) || actions.includes(link.en)))
        errors.push('ko: ' + slug + ' leaked TW/NA official site');
      if (lang === 'zh' && (actions.includes(link.en) || actions.includes(link.ko)))
        errors.push('zh: ' + slug + ' leaked NA/KR official site');
    }
  }
}
/* 2026-12-10 站长：两部政治题材电影挂进「看韩剧」，按区挂 Netflix，不挂盗版站。
   新增规则必须机器强制：卡片位置、政治标签四语、海报、按区红字、盗版域名。 */
const POLITICAL_FILMS = [
  { slug: 'taxidriver', year: '2017', img: 'assets/taxidriver-poster.jpg', webp: 'assets/taxidriver-poster.webp' },
  { slug: 'theattorney', year: '2013', img: 'assets/theattorney-poster.jpg', webp: 'assets/theattorney-poster.webp' }
];
const POLITICAL_TAG = { zh: '政治', en: 'Politics', ja: '政治', ko: '정치' };
function checkPoliticalFilmCards(state, errors) {
  const { source, pages } = state;
  const start = source.indexOf('id="picks-dramas"');
  const end = source.indexOf('id="picks-kpop"', start + 1);
  if (start < 0 || end < 0) { errors.push('zh: drama grid boundary missing for political films'); return; }
  const grid = source.slice(start, end);
  const zhNodes = extractNodes(source);
  const zhAttrs = extractAttrs(source);
  let cursor = -1;
  for (const cfg of POLITICAL_FILMS) {
    const key = 'picks.' + cfg.slug + '.label';
    const at = grid.indexOf('data-i18n="' + key + '"');
    if (at < 0) { errors.push('zh: ' + cfg.slug + ' missing from 看韩剧 grid'); continue; }
    if (at <= cursor) errors.push('zh: political film cards out of year order');
    cursor = at;
    const label = zhNodes[key] || '';
    if (!label.includes(cfg.year) || !label.includes('政治'))
      errors.push('zh: ' + cfg.slug + ' label must carry year and 政治 tag');
    const refs = assetRefs(source);
    if (!refs.includes(cfg.img) || !source.includes('srcset="' + cfg.webp + '"'))
      errors.push('zh: ' + cfg.slug + ' poster jpg/webp not referenced');
    if ((zhAttrs['picks.' + cfg.slug + '.imageAlt'] || '').length < 8)
      errors.push('zh: ' + cfg.slug + ' imageAlt missing');
    for (const lang of LANGS) {
      const page = pages[lang] || '';
      if (!page.includes('../' + cfg.img) || !page.includes('../' + cfg.webp))
        errors.push(lang + ': ' + cfg.slug + ' poster path not rewritten');
      const nodes = extractNodes(page);
      if (!(nodes['picks.' + cfg.slug + '.label'] || '').includes(POLITICAL_TAG[lang]))
        errors.push(lang + ': ' + cfg.slug + ' 政治 tag not translated');
      const actions = nodes['picks.' + cfg.slug + '.actions'] || '';
      if (!actions.includes('pick-netflix-note'))
        errors.push(lang + ': ' + cfg.slug + ' Netflix region note missing');
      for (const dom of FORBIDDEN_PIRATE_DOMAINS) {
        if (page.includes(dom)) errors.push(lang + ': ' + cfg.slug + ' pirate domain forbidden');
      }
    }
  }
}

function verify(state) {
  const errors = [];
  const { source, pages, dict } = state;
  const zhNodes = extractNodes(source);
  const zhAttrs = extractAttrs(source);

  if (Object.keys(zhNodes).length < 60) errors.push('zh: data-i18n extraction found too few nodes (parser broken?)');
  if (Object.keys(zhAttrs).length < 8) errors.push('zh: translated-attribute extraction found too few (parser broken?)');

  /* 1. Chinese source must stay intact */
  for (const marker of CHINESE_MARKERS) {
    if (!source.includes(marker)) errors.push('zh: Chinese copy deleted -> ' + marker);
  }
  if (!source.includes('<html lang="zh-CN">')) errors.push('zh: root lang is not zh-CN');
  if (!source.includes('<body data-lang="zh">')) errors.push('zh: body data-lang is not zh');

  /* 1b. the kept clipping: section, image and its caveats must survive */
  if (!source.includes('<section class="section archive" id="archive">')) {
    errors.push('zh: archive section missing');
  }
  if (!assetRefs(source).includes('assets/clipping-hkcd.jpg')) {
    errors.push('zh: clipping image not referenced');
  }
  if (!state.assetExists) errors.push('archive: clipping image file missing from assets/');
  if (!source.includes('不核实其中细节')) errors.push('zh: archive caveat missing');
  for (const link of ARCHIVE_LINKS) {
    if (!source.includes(link)) errors.push('zh: archived report link missing -> ' + link);
  }
  for (const dom of FORBIDDEN_DEAD_DOMAINS) {
    if (source.includes(dom)) errors.push('zh: 旧死链域名不得复现 -> ' + dom);
  }
  /* 死链口径统一为 404：核查说明不得再出现 504（站长 2026-11-13 指令） */
  if (source.includes('504')) errors.push('zh: 死链核查说明不得出现 504，统一口径为 404');

  /* 1d. 站长推荐：盗版站不得出现，正版引导与邀请码必须逐字保留 */
  if (!source.includes('<section class="section picks" id="picks">')) {
    errors.push('zh: picks section missing');
  }
  /* 中文源整块 actions：aff 邀请码链接 + 红字 Netflix 原文 */
  const zhActions = zhNodes['picks.film.actions'] || '';
  if (!source.includes('data-i18n="picks.film.actions"')) {
    errors.push('zh: picks actions block missing');
  }
  /* 2026-11-27：《哦！文姬》五区均查不到 Netflix → 不挂 aff 入口，红字换本片专属说明。 */
  if (zhActions.includes(AFF_LINK)) errors.push('zh: 电影卡查不到 Netflix，不得挂合租平台入口');
  if (zhActions.includes('5rfpUarUEd')) errors.push('zh: 电影卡查不到 Netflix，不得留邀请码');
  if (!zhActions.includes(NO_NF_NOTE['zh/film'])) errors.push('zh: 电影卡未见 Netflix 说明缺失');
  if (!/\.pick-netflix-note\s*\{[^}]*color:\s*#C5221F[^}]*font-weight:\s*700/.test(state.css)) {
    errors.push('zh: Netflix note must be red and bold');
  }
  if (!/\.pick-desc a\s*\{[^}]*font-weight:\s*700[^}]*color:\s*#C5221F/.test(state.css)) {
    errors.push('css: inline links in pick-desc must be red and bold');
  }
  /* 附页折叠（2026-11-25 桌面，2026-12-02 站长截图要求手机端也不展开）：
     全视口默认隐藏、点击才展开，不再用 media 查询只管桌面。
     踩坑记录：id 以数字开头时 #1thek-note 是非法选择器，整条规则被浏览器丢弃，
     必须写成属性选择器 [id="1thek-note"]，此处写死防回退。 */
  if (!/\[id="1thek-note"\]\s*,\s*\[id="film-note"\]\s*\{[^}]*display:\s*none/.test(state.css)) {
    errors.push('css: appendix must be hidden by default on all viewports ([id="1thek-note"])');
  }
  if (/@media \(min-width: 721px\)\s*\{[^}]*\[id="1thek-note"\]/.test(state.css)) {
    errors.push('css: appendix must not be desktop-only (phone must stay collapsed too)');
  }
  if (!/APPENDIX_IDS\.indexOf\(panel\.id\)\s*<\s*0\s*\)\s*return;\s*if\s*\(a\.closest\('#mobile-nav'\)\)\s*return;/.test(state.appJs)) {
    errors.push('app.js: appendix click handler must guard mobile-nav links before toggling');
  }
  if (!/\[id="1thek-note"\]\.is-open[^{]*\{[^}]*display:\s*block/.test(state.css)) {
    errors.push('css: appendix must use the .is-open state to reveal itself');
  }
  if (!/\.picks-chain-credit\s*\{[^}]*font-weight:\s*700/.test(state.css)) {
    errors.push('css: chain credit note must be bold');
  }
  if (!/\.picks-chain-risk\s*\{[^}]*color:\s*#C5221F[^}]*font-weight:\s*700/.test(state.css)) {
    errors.push('css: chain risk warning must be red and bold');
  }
  if (!/\.picks-chain-risk\s*\{[^}]*border-left:\s*3px solid #C5221F/.test(state.css)) {
    errors.push('css: chain risk warning must carry a red left border');
  }
  for (const cssCls of CHAIN_HEALTH_CSS) {
    if (!state.css.includes(cssCls)) errors.push('css: missing health badge style ' + cssCls);
  }
  if (!state.css.includes('.picks-chain-legend')) errors.push('css: chain legend style missing');
  /* 2026-12-04 站长要求：AI 内容单独给一个清晰可见的标记。紫色高对比药丸 + 文字，
     CSS 必须存在，四处 AI 内容（AI 视频卡 / hangroove / 独岛 / 链游声明）都必须带标记。 */
  if (!/\.ai-badge\s*\{[^}]*color:\s*#fff;\s*background:\s*#6A1B9A/.test(state.css))
    errors.push('css: AI badge must be a high-contrast violet pill');
  if (!state.css.includes('.ai-badge-row') || !state.css.includes('.ai-badge-text') ||
      !state.css.includes('.picks-chain-ai-badge'))
    errors.push('css: AI badge companion styles missing');
  for (const lang of ['zh', ...LANGS]) {
    const p = lang === 'zh' ? source : (pages[lang] || '');
    const n = (p.match(/<span class="ai-badge">AI<\/span>/g) || []).length;
    const need = 4;   // 2026-12-14：四语各有 AI 视频卡 + hangroove + jangdanrabbit + 独岛卡
    if (n < need) errors.push(lang + ': 醒目 AI 标记不足 ' + need + ' 处（实际 ' + n + '）');
    if (!p.includes('picks-chain-ai-badge')) errors.push(lang + ': 链游声明缺 AI 生成标记');
  }
  if (!/picks\.hangroove\.badgeText/.test(source) || !extractNodes(source)['picks.hangroove.badgeText'])
    errors.push('zh: hangroove 缺 AI 参与制作标记文案');
  /* 2026-12-16 站长：AI 徽标必须是「圆形 AI 标记 + 文案」整体，只留文案不算标了。 */
  for (const slug of ['hangroove', 'jangdanrabbit']) {
    const badge = '<span class="ai-badge">AI</span><span class="ai-badge-text" data-i18n="picks.' + slug + '.badgeText">';
    if (!source.includes(badge)) errors.push('zh: ' + slug + ' AI 徽标圆形标记缺失（只剩文案不算）');
  }
  /* 2026-12-04 站长指令：独岛卡扩到四语，四语各挂原视频 YouTube 链接；
     中文源仍按「整卡」白名单锁定这张卡，其余中文内容按港区禁 YouTube，避免整站禁令被稀释。 */
  const DOKDO_CARD_RE = /<article class="pick-card dokdo-card"[^>]*>[\s\S]*?<\/article>/;
  const dokdoCard = (source.match(DOKDO_CARD_RE) || [])[0] || '';
  /* 2026-12-02 站长指令「没有 mv 的挂 QQ音乐或网易云」：JISOO / 永卓两张卡中文页挂 QQ 音乐单曲页。
     2026-12-07 站长指令：朴振英宣传 MV 融合进《旅游大亨》游戏卡，不再单独开卡，MV 按钮挂该卡。
     中文源例外：独岛政治议题卡 + 旅游大亨卡（含 MV 附加按钮）+ AI 创作视频卡，按整卡锁定。 */
  const DOKDO_CARD_RE_2 = DOKDO_CARD_RE;
  const MOMA_GAME_CARD_RE_TOP = /<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.modoomarble\.label">[\s\S]*?<\/article>/;
  /* 2026-12-04 站长指令：도깨비비트《인간이 되라》为 AI 创作视频，QQ 音乐与网易云均无收录，
     四语直挂原频道 YouTube。按整卡锁定，纳入中文源 YouTube 白名单（仅此卡）。 */
  const AI_VIDEO_CARD_RE_TOP = /<article class="pick-card ai-video-card">[\s\S]*?<\/article>/;
  /* 2026-12-16 站长：Crayon Pop / Orange Caramel 合卡追加副曲 YouTube 按钮（大陆无 MV），
     两张卡按整卡纳入中文源 YouTube 白名单，与主按钮的 QQ 音乐大陆通道并存。 */
  const CP_CARD_RE_TOP = /<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.crayonpop\.label">[\s\S]*?<\/article>/;
  const OC_CARD_RE_TOP = /<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.catallena\.label">[\s\S]*?<\/article>/;
  /* 2026-12-16 站长：bbongpop《동동 [고려가요] 심청이ver.》为 AI 生成作品，QQ 音乐与网易云均未收录，
     四语统一直挂 YouTube 原视频。按整卡锁定，纳入中文源 YouTube 白名单（仅此卡）。 */
  const BBONGPOP_CARD_RE = /<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.bbongpop\.label">[\s\S]*?<\/article>/;
  const sourceNoExceptions = source.replace(DOKDO_CARD_RE_2, '').replace(MOMA_GAME_CARD_RE_TOP, '').replace(AI_VIDEO_CARD_RE_TOP, '').replace(CP_CARD_RE_TOP, '').replace(OC_CARD_RE_TOP, '').replace(BBONGPOP_CARD_RE, '');
  for (const link of YOUTUBE_DOMAINS) {
    if (sourceNoExceptions.includes(link)) errors.push('zh: 中文按港区，购买链接 forbidden -> ' + link);
  }
  const LYRICS_YT_URL = 'https://www.youtube.com/watch?v=AheUe-8-sDY';
  if (!dokdoCard) {
    errors.push('zh: 独岛专题音乐卡缺失');
  } else {
    const hrefs = [...dokdoCard.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    if (hrefs.length !== 1) errors.push('zh: 独岛专题卡应只有 1 个外链，实际 ' + hrefs.length);
    for (const href of hrefs) {
      if (href !== LYRICS_YT_URL) errors.push('zh: 独岛专题卡外链必须锁定原视频 -> ' + href);
    }
    if (!dokdoCard.includes('src="assets/dokdo-spirit-cover.jpg"')) errors.push('zh: 独岛专题卡缺封面');
    if (!fs.existsSync(path.join(ROOT, 'assets/dokdo-spirit-cover.jpg'))) errors.push('zh: 独岛专题封面文件缺失');
    if (!dokdoCard.includes('class="lyrics-block"')) errors.push('zh: 独岛专题卡缺歌词块');
    /* 2026-12-01 站长：歌词默认不展开，PC / 手机都要用户主动点击才展开。 */
    if (/<details class="lyrics-block"[^>]*\bopen\b/.test(dokdoCard))
      errors.push('zh: 独岛歌词必须默认折叠（不得带 open）');
    /* 2027-01-01 站长截图指令：独岛卡甩进常规音乐区（按 2025-11-08 排在 bbongpop 与 jangdanrabbit 之间），
       37 行中韩对照歌词整块保留、默认折叠，仍参与年份降序排列。 */
    if (!dokdoCard.includes('>韩国音乐 · 2025<')) errors.push('zh: 独岛卡年份应为 2025（视频 2025-11-08）');
    const gridAt = source.indexOf('id="picks-kpop"');
    const dokAt = source.indexOf('class="pick-card dokdo-card"', gridAt);
    const bbongAt = source.indexOf('data-i18n="picks.bbongpop.label"', gridAt);
    const jangAt = source.indexOf('data-i18n="picks.jangdanrabbit.label"', gridAt);
    const oneThekAt = source.indexOf('data-i18n="picks.1thek.label"', gridAt);
    if (!(gridAt < bbongAt && bbongAt < dokAt && dokAt < jangAt && jangAt < oneThekAt))
      errors.push('zh: 独岛卡应在常规音乐区内，按 2025-11-08 排在 bbongpop 与 jangdanrabbit 之间');
    const lineCount = (dokdoCard.match(/class="lyrics-line"/g) || []).length;
    if (lineCount !== 37) errors.push('zh: 中韩对照歌词应为 Gemini 版 37 行，实际 ' + lineCount);
    /* 2026-12-03 站长：歌词整体换成 Gemini 整理版并重新翻译，旧字幕版 66 行全部移除。
       正向断言锁住新版本关键句（中韩各取），防止删掉禁用词就蒙混过关。 */
    for (const anchor of [
      '어이 일본, 1905년, 전쟁 속에서 너희는 빼앗았지.',
      '가해자와 피해자, 지울 수는 없어.',
      '평화냐, 환상이냐 — the Japan, 그건 너의 비전이야.',
      '우리의 역사, 우리의 플로우!',
      '加害者与受害者，无法抹杀。',
      '认清错误才是真正的勇气。',
    ]) {
      if (!dokdoCard.includes(anchor)) errors.push('zh: 独岛歌词缺 Gemini 版句子 -> ' + anchor);
    }
    for (const stale of ['가짜도 아니고', '이봐 일본', '허구야', '바로잡는 게', '브릿지 2', '66 行']) {
      if (dokdoCard.includes(stale)) errors.push('zh: 独岛歌词仍有旧字幕版残留 -> ' + stale);
    }
    if (!dokdoCard.includes('韩文由 Gemini 整理')) errors.push('zh: 独岛歌词来源说明未标注 Gemini');
    /* 2026-12-03 站长：歌词末尾额外挂一段给豆包的差评——自己写、不抄站长原话，
       必须点名豆包、翻译被拒、拿政治/领土争议当借口，且红框样式存在。 */
    if (!dokdoCard.includes('lyrics-stanza-rant')) errors.push('zh: 独岛歌词缺给豆包的差评块');
    for (const rant of ['给豆包的差评', '政治议题', '领土争议', '无法翻译', '翻译工具']) {
      if (!dokdoCard.includes(rant)) errors.push('zh: 豆包差评缺关键内容 -> ' + rant);
    }
    if (!/\.lyrics-stanza-rant\s*\{[^}]*border-left-color:\s*#B4442F/.test(state.css))
      errors.push('css: 豆包差评块须有醒目红框样式');
    /* 2026-12-02 站长：独岛是 grid 之外的独立卡，封面铺满整卡约 700px 太抢眼，
       要缩成 360px 小图。这条断言锁住「不回退成通栏大图」。 */
    if (!/\.dokdo-card\s+\.pick-image-poster\s*\{[^}]*width:\s*min\(360px,\s*100%\)/.test(state.css))
      errors.push('css: 独岛卡封面须缩到 min(360px, 100%)，不许铺满整卡');
  }
  /* 站长 2026-12-03「1theK、MelOn 还是那么大」：两张平台卡横图也要缩到 360px。 */
  if (!/\.pick-image-poster\.platform-cover\s*\{[^}]*width:\s*min\(360px,\s*100%\)/.test(state.css))
    errors.push('css: 1theK / MelOn 平台卡封面须缩到 min(360px, 100%)');
  /* 2026-12-06 站长截图：GTA 국군 横图铺满整卡「太大了」；도깨비비트 AI 视频卡
     同属 grid 外独立卡，一起缩到 360px，避免换区后又嫌大。 */
  if (!/\.gta-army-card\s+\.pick-image-poster,\s*\.ai-video-card\s+\.pick-image-poster\s*\{[^}]*width:\s*min\(360px,\s*100%\)/.test(state.css))
    errors.push('css: GTA / AI 独立卡封面须缩到 min(360px, 100%)，不许铺满整卡');
  /* 2027-01-01 站长截图反馈两张平台卡上下摞着太乱：合并为一张左右结构合卡
     （platform-duo-card），合卡内须同时带 1theK + MelOn 两张 platform-cover 封面。 */
  const duoCardRe = /<article class="pick-card platform-duo-card">[\s\S]*?<\/article>/;
  const duoCardCovers = ((source.match(duoCardRe) || [])[0] || '').match(/class="pick-image pick-image-poster platform-cover"/g) || [];
  if (duoCardCovers.length !== 2)
    errors.push('zh: 平台合卡须同时带 1theK + MelOn 两张 platform-cover 封面（实际 ' + duoCardCovers.length + '）');
  for (const lang of LANGS) {
    const page = pages[lang] || '';
    if (!page.includes(LYRICS_YT_URL)) errors.push(lang + ': 独岛卡缺原视频 YouTube 链接');
    if (!page.includes('dokdo-spirit-cover.jpg')) errors.push(lang + ': 独岛卡缺封面');
    if (!page.includes('class="pick-card dokdo-card"')) errors.push(lang + ': 独岛卡缺失');
    if (page.includes('data-zh-only')) errors.push(lang + ': 独岛卡仍有 data-zh-only 残留');
  }

  /* 2026-12-04 站长：独岛卡四语齐全 + 友情链接全量翻译（含链接文字与描述）。 */
  const DOKDO_KEYS = ['label','imageCredit','imageAlt','aiBadgeText','title','desc','actions','note',
    'lyricsTitle','lyricsHint','lyricsSource','stanzaChorus','stanzaBridge','stanzaHook','stanzaRant','rant'];
  const FRIEND_SLUGS = ['sxg','putian','etc','dating','metro','crab','incidents','tunnel','camps','sim','formulas'];
  for (const lang of LANGS) {
    const tag = lang + ': ';
    const page = pages[lang] || '';
    const nodes = extractNodes(page);
    const attrs = extractAttrs(page);
    for (const key of DOKDO_KEYS) {
      const full = 'picks.dokdo.' + key;
      const val = key === 'imageAlt' ? attrs[full] : nodes[full];
      if (!val) errors.push(tag + '独岛卡缺四语键 -> ' + full);
      else if (key !== 'actions' && !page.includes(val)) errors.push(tag + '独岛卡译文未渲染 -> ' + full);
    }
    for (let i = 1; i <= 37; i++) {
      const key = 'picks.dokdo.l' + String(i).padStart(2, '0');
      const val = nodes[key];
      if (!val) errors.push(tag + '独岛歌词缺译文 -> ' + key);
      else if (!page.includes(val)) errors.push(tag + '独岛歌词译文未渲染 -> ' + key);
    }
    const card = (page.match(/<article class="pick-card dokdo-card"[\s\S]*?<\/article>/) || [])[0] || '';
    if ((card.match(/class="lyrics-line"/g) || []).length !== 37)
      errors.push(tag + '独岛歌词四语应为 37 行');
    if (!card.includes('https://www.youtube.com/watch?v=AheUe-8-sDY'))
      errors.push(tag + '独岛卡外链未锁定原视频');
    if (/<details class="lyrics-block"[^>]*\bopen\b/.test(card))
      errors.push(tag + '独岛歌词必须默认折叠');
    const friendHeading = nodes['friendLinks.heading'];
    if (!friendHeading) errors.push(tag + '友情链接标题未翻译');
    else if (!page.includes(friendHeading)) errors.push(tag + '友情链接标题未渲染');
    for (const slug of FRIEND_SLUGS) {
      const name = nodes['friendLinks.' + slug + '.name'];
      if (!name) errors.push(tag + '友链站名未翻译 -> ' + slug);
      else if (!page.includes(name)) errors.push(tag + '友链站名未渲染 -> ' + slug);
      if (slug !== 'formulas') {
        const desc = nodes['friendLinks.' + slug + '.desc'];
        if (!desc) errors.push(tag + '友链描述未翻译 -> ' + slug);
        else if (!page.includes(desc)) errors.push(tag + '友链描述未渲染 -> ' + slug);
      }
    }
    for (const cn of ['友情链接','各行业双休公司名录','公开数据整理的莆田系','各车企 ETC','婚恋数据核查与防骗','成都地铁 16 年线网','投资理财五个公式笔记','双休购 ShuangxiuGo','莆田系医院名单查询','车企 ETC 费用对比','婚恋数据溯源核查','成都地铁16年','螃蟹有痛觉吗？','甲壳类疼痛观察笔记','日本恶性事件记录','东京推人、深圳刺童','隧道火灾怎么逃生','隧道起火自救指南','戒网瘾学校之后','肇东弑母案','90 秒硬死线','突发事件会改写主线']) {
      if (page.includes(cn)) errors.push(tag + '友链中文文案残留 -> ' + cn);
    }
  }
  /* 2026-11-24 中文按港区：允许 Netflix title 条目深链，仍禁首页/搜索页泛链。 */
  for (const m of source.matchAll(/https:\/\/www\.netflix\.com\/[^\s"'<>]*/g)) {
    if (!/^https:\/\/www\.netflix\.com\/title\/\d+$/.test(m[0])) errors.push('zh: Netflix link must be a title deep link -> ' + m[0]);
  }
  for (const dom of FORBIDDEN_PIRATE_DOMAINS) {
    if (source.includes(dom)) errors.push('zh: 盗版站域名不得出现 -> ' + dom);
  }
  for (const [key, expected] of Object.entries(PICKS_ZH_NODES)) {
    if (zhNodes[key] !== expected) errors.push('zh: picks node wrong -> ' + key);
  }
  for (const marker of MUSIC_FORBIDDEN) {
    if (source.includes(marker)) errors.push('zh: withdrawn music section returned -> ' + marker);
  }
  /* 二级菜单 / 占位：中文源锚点、四语文案键位与两栏卡片结构
     （2026-11-23：游戏区已填充，不再检查占位符） */
  if ((zhNodes['picks.subhead'] || '') !== NAV_SUB.zh.drama) {
    errors.push('zh: picks subhead must match the dropdown item');
  }
  if (!source.includes('id="picks-kpop"')) errors.push('zh: picks-kpop music anchor missing');
  if (!source.includes('id="picks-pc-games"')) errors.push('zh: picks-pc-games anchor missing');
  if (!source.includes('id="picks-mobile-games"')) errors.push('zh: picks-mobile-games anchor missing');
  /* 2026-11-27：手机端三级菜单沿用同一套文案，整页计数会多一次；改为按区块计数 */
  const zhNavDropdown = (source.match(/<div class="nav-dropdown-menu">([\s\S]*?)<\/div>/) || [])[1] || '';
  const zhMobileMenu = (source.match(/<nav class="mobile-nav-pane mobile-nav-pane-sub"[\s\S]*?<\/nav>/) || [])[0] || '';
  if ((zhNavDropdown.match(new RegExp(escRe(NAV_SUB.zh.kpop), 'g')) || []).length !== 1) {
    errors.push('zh: 听K-pop must appear once in the desktop dropdown');
  }
  if ((zhNavDropdown.match(new RegExp(escRe(NAV_SUB.zh.game), 'g')) || []).length !== 1) {
    errors.push('zh: 玩游戏 must appear once in the desktop dropdown');
  }
  if ((zhMobileMenu.match(new RegExp(escRe(NAV_SUB.zh.kpop), 'g')) || []).length !== 1) {
    errors.push('zh: 听K-pop must appear once in the mobile level-3 menu');
  }
  if ((zhMobileMenu.match(new RegExp(escRe(NAV_SUB.zh.game), 'g')) || []).length !== 1) {
    errors.push('zh: 玩游戏 must appear once in the mobile level-3 menu');
  }
  if (!source.includes('<p class="picks-subhead picks-subhead-music" data-i18n="nav.picks.kpop">' + NAV_SUB.zh.kpop + '</p>')) {
    errors.push('zh: music section subhead must match the K-pop dropdown item');
  }
  /* 文姬卡与五部剧集卡同一套标准两栏：竖版海报在左、文字在右，无任何特殊布局 */
  const filmCard = source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.film\.label">([\s\S]*?)<\/article>/);
  if (!filmCard) {
    errors.push('zh: film card missing');
  } else {
    const body = filmCard[1];
    if (!body.includes('<div class="pick-poster-row">')) {
      errors.push('zh: film card must use the same standard two-column row as drama cards');
    }
    if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(body)) {
      errors.push('zh: film card must not carry any special stacked/feature layout');
    }
    if (!body.includes('class="pick-figure pick-figure-poster"') ||
        !/class="pick-image pick-image-poster(?: poster-tall)?"/.test(body)) {
      errors.push('zh: film card must use the poster figure/image classes like drama cards');
    }
    const figEnd = body.indexOf('</figure>');
    if (figEnd === -1 || figEnd > body.indexOf('pick-poster-body')) {
      errors.push('zh: film poster must sit before the text body (left column)');
    }
  }
  if (!assetRefs(source).includes(PICKS_IMAGE)) errors.push('zh: picks preview image not referenced');
  if (!state.picksImageExists) errors.push('picks: preview image file missing from assets/');
  if (/\.pick-poster-row-feature|pick-figure-still|pick-card-feature/.test(state.css)) {
    errors.push('zh: special film-card layout CSS must be removed');
  }

  /* 1d-3. 音乐卡（2026-11-22 站长指令）：中文页 MV 主按钮 = QQ 音乐，
     结构与剧集卡完全同款（排版规则锁死）；QQ 链接只在中文页，YouTube 链接只在英文页。 */
  const musicCard = source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.music1\.label">([\s\S]*?)<\/article>/);
  if (!musicCard) {
    errors.push('zh: music card missing');
  } else {
    const body = musicCard[1];
    if (!body.includes('<div class="pick-poster-row">')) {
      errors.push('zh: music card must use the standard two-column poster row');
    }
    if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(body)) {
      errors.push('zh: music card must not carry any special layout');
    }
    if (!body.includes('class="pick-figure pick-figure-poster"') ||
        !/class="pick-image pick-image-poster(?: poster-tall)?"/.test(body)) {
      errors.push('zh: music card must reuse the standard poster figure/image classes');
    }
    const figEnd = body.indexOf('</figure>');
    if (figEnd === -1 || figEnd > body.indexOf('pick-poster-body')) {
      errors.push('zh: music poster must sit before the text body (left column)');
    }
  }
  if (!assetRefs(source).includes(MUSIC_IMAGE)) errors.push('zh: music MV thumbnail not referenced');
  if (!state.musicImageExists) errors.push('picks: music MV thumbnail file missing from assets/');
  if ((source.match(new RegExp(escRe('data-i18n="picks.music1.label"'), 'g')) || []).length !== 1) {
    errors.push('zh: music card must appear exactly once');
  }
  if (!source.includes('data-i18n="picks.music1.label">韩国音乐 · 2013<')) {
    errors.push('zh: music card label must carry the year 2013 (the MV release year)');
  }
  const zhMusicActions = zhNodes['picks.music1.actions'] || '';
  if (!zhMusicActions.includes(QQ_MV_LINK)) errors.push('zh: QQ Music MV link missing as the mainland channel');
  if (!zhMusicActions.includes('pick-link-featured')) errors.push('zh: QQ Music MV button must be the featured link');
  if (zhMusicActions.includes('youtu')) errors.push('zh: YouTube link forbidden on the Chinese page (mainland uses QQ Music)');
  if ((zhNodes['picks.music1.title'] || '').length < 2) errors.push('zh: music title missing');
  /* 2026-12-01 站长：中文区歌名也要显示外文原名，不能只写中文译名。 */
  if (!(zhNodes['picks.music1.title'] || '').includes('문을 여시오'))
    errors.push('zh: 请开门中文卡标题须带韩文原名 문을 여시오');
  for (const marker of ['picks.music1.label', 'picks.music1.title', 'picks.music1.desc', 'picks.music1.actions', 'picks.music1.note']) {
    if (!(zhNodes[marker] || '').length) {
      errors.push('zh: music node missing -> ' + marker);
    }
  }

  /* 1d-4. 游戏区（2026-11-23）：端游四款 + 手游两款，两锚点两子标题，
     六张卡全部标准两栏；端游挂 Steam，手游三通道齐全；图片与来源说明不缺。 */
  if (!source.includes('id="picks-pc-games"')) errors.push('zh: PC games anchor missing');
  if (!source.includes('id="picks-mobile-games"')) errors.push('zh: mobile games anchor missing');
  if (!source.includes('data-i18n="nav.picks.game.pc"')) errors.push('zh: PC games subhead missing');
  if (!source.includes('data-i18n="nav.picks.game.mobile"')) errors.push('zh: mobile games subhead missing');
  /* 端游必须按发行时间降序：从源 HTML 抽取 .label 节点出现顺序比对 */
  const pcLabelOrder = [];
  for (const m of source.matchAll(/data-i18n="picks\.([a-z]+)\.label"/g)) {
    if (PC_GAME_SLUGS.includes(m[1])) pcLabelOrder.push(m[1]);
  }
  if (pcLabelOrder.join(',') !== PC_GAME_SLUGS.join(',')) {
    errors.push('zh: PC games not in release-date descending order -> ' + pcLabelOrder.join(','));
  }
  for (let oi = 1; oi < PC_GAME_SLUGS.length; oi++) {
    const prev = PC_GAME_SLUGS[oi - 1], cur = PC_GAME_SLUGS[oi];
    if (!(PC_GAME_YEAR[prev] >= PC_GAME_YEAR[cur])) {
      errors.push('pc order year invalid: ' + prev + ' -> ' + cur);
    }
  }
  for (const slug of GAME_SLUGS) {
    const card = source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>'));
    if (!card) {
      errors.push('zh: game card missing -> ' + slug);
      continue;
    }
    const body = card[1];
    if (!body.includes('<div class="pick-poster-row">')) {
      errors.push('zh: ' + slug + ' card must use standard two-column poster row');
    }
    if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(body)) {
      errors.push('zh: ' + slug + ' card must not carry any special layout');
    }
    if (!body.includes('class="pick-figure pick-figure-poster"') ||
        !/class="pick-image pick-image-poster(?: poster-tall)?"/.test(body)) {
      errors.push('zh: ' + slug + ' card must reuse standard poster figure/image classes');
    }
    if (!assetRefs(source).includes(GAME_IMAGE[slug])) {
      errors.push('zh: ' + slug + ' poster not referenced -> ' + GAME_IMAGE[slug]);
    }
    if (!state.gameImages[slug]) {
      errors.push('picks: ' + slug + ' poster file missing from assets/');
    }
    if (!(zhNodes['picks.' + slug + '.title'] || '').length ||
        !(zhNodes['picks.' + slug + '.desc'] || '').length ||
        !(zhNodes['picks.' + slug + '.note'] || '').length) {
      errors.push('zh: ' + slug + ' title/desc/note node missing');
    }
    for (const marker of ['picks.' + slug + '.imageCredit']) {
      if (!(zhNodes[marker] || '').length) errors.push('zh: ' + slug + ' imageCredit missing');
    }
    const actions = zhNodes['picks.' + slug + '.actions'] || '';
    if (PC_GAME_SLUGS.includes(slug)) {
      if (!actions.includes(STEAM_LINK)) errors.push('zh: ' + slug + ' Steam link missing');
      const p = PC_PLATFORM[slug], loc = REGION_LOCALE.zh;
      if (p.ps) {
        if (!actions.includes(PS_BASE + loc.ps + '/concept/' + p.ps)) errors.push('zh: ' + slug + ' PS link wrong region ->港区');
      } else if (actions.includes(PS_BASE)) errors.push('zh: ' + slug + ' must not carry a PS button');
      if (p.xb) {
        if (!actions.includes(XB_BASE + loc.xb + '/games/store/' + p.xb)) errors.push('zh: ' + slug + ' Xbox link wrong region ->港区');
      } else if (actions.includes(XB_BASE)) errors.push('zh: ' + slug + ' must not carry an Xbox button');
    } else {
      for (const link of MOBILE_LINKS) {
        if (!actions.includes(link)) errors.push('zh: ' + slug + ' mobile channel missing -> ' + link);
      }
    }
  }

  /* 1d-5. 链游平台（2026-11-23）：手游下方第三个游戏子分类，只推荐平台。
     四张卡标准两栏 + 单官网按钮；区级 notice 提示风险；无游戏下载链接。 */
  if (!source.includes('id="picks-chain-games"')) errors.push('zh: chain platforms anchor missing');
  if (!source.includes('data-i18n="nav.picks.game.chain"')) errors.push('zh: chain platforms subhead missing');
  if (!(zhNodes['picks.chain.notice'] || '').length) errors.push('zh: chain risk notice missing');
  if (!source.includes('data-i18n="picks.chain.risk"')) errors.push('zh: chain risk-warning node missing in source');
  if (!source.includes(CHAIN_RISK_ZH)) errors.push('zh: chain risk warning must state high volatility');
  if (!source.includes('承受相应损失')) errors.push('zh: chain risk warning must mention affording the loss');
  if (!source.includes('按自身财力谨慎参与')) errors.push('zh: chain risk warning must advise participating within ones means');
  if (!(zhNodes['picks.chain.credit'] || '').length) errors.push('zh: chain credit note missing');
  if (!source.includes('data-i18n="picks.chain.credit"')) errors.push('zh: chain credit node missing in source');
  if (!source.includes(CHAIN_CREDIT_ZH)) errors.push('zh: chain credit text must be webmaster + AI');
  if (!source.includes('picks-chain-credit-standalone')) errors.push('zh: chain credit must be a standalone row below the grid');
  if (!(zhNodes['picks.chain.legend'] || '').length) errors.push('zh: chain health legend missing');
  if (!source.includes(CHAIN_LEGEND_ZH)) errors.push('zh: chain legend must explain the health badges');
  if (source.includes('picks.yooldo.') || source.includes('yooldo-chain.jpg')) errors.push('zh: removed Yooldo card must not return');
  if (source.includes('picks.chain.soon.') || source.includes('chain-soon.jpg')) errors.push('zh: removed coming-soon card must not return');
  for (const slug of CHAIN_SLUGS) {
    const card = source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>'));
    if (!card) { errors.push('zh: chain card missing -> ' + slug); continue; }
    const body = card[1];
    if (!body.includes('<div class="pick-poster-row">')) {
      errors.push('zh: ' + slug + ' chain card must use standard two-column row');
    }
    if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(body)) {
      errors.push('zh: ' + slug + ' chain card must not carry special layout');
    }
    if (!body.includes('class="pick-figure pick-figure-poster"') ||
        !/class="pick-image pick-image-poster(?: poster-tall)?"/.test(body)) {
      errors.push('zh: ' + slug + ' chain card must reuse standard poster classes');
    }
    if (!assetRefs(source).includes(CHAIN_IMAGE[slug])) {
      errors.push('zh: ' + slug + ' chain poster not referenced');
    }
    if (!state.chainImages[slug]) {
      errors.push('picks: ' + slug + ' chain poster file missing from assets/');
    }
    for (const key of ['label', 'title', 'desc', 'actions', 'note', 'imageCredit']) {
      if (!(zhNodes['picks.' + slug + '.' + key] || '').length) {
        errors.push('zh: ' + slug + ' chain node missing -> ' + key);
      }
    }
    const actions = zhNodes['picks.' + slug + '.actions'] || '';
    if (!actions.includes(CHAIN_LINK[slug])) errors.push('zh: ' + slug + ' chain official link missing');
    if (!actions.includes('pick-link-featured')) errors.push('zh: ' + slug + ' chain featured button missing');
    if (/apps\.apple\.com|play\.google\.com|qoo-app\.com|store\.steampowered/.test(actions)) {
      errors.push('zh: ' + slug + ' chain card must not carry game download buttons');
    }
    const healthKey = 'picks.' + slug + '.health';
    if (!(zhNodes[healthKey] || '').length) errors.push('zh: ' + slug + ' chain health badge missing');
    if ((zhNodes[healthKey] || '') !== CHAIN_HEALTH_ZH[CHAIN_HEALTH[slug]]) {
      errors.push('zh: ' + slug + ' health badge must read ' + CHAIN_HEALTH_ZH[CHAIN_HEALTH[slug]]);
    }
    const healthCls = 'pick-health-' + CHAIN_HEALTH[slug];
    if (!body.includes('class="pick-health ' + healthCls + '"')) {
      errors.push('zh: ' + slug + ' health badge must carry class ' + healthCls);
    }
  }

  /* 1d-6. 加速器推荐：链游区下方两个工具卡，口令/邀请码与官网链接锁死 */
  if (!source.includes('id="picks-accelerators"')) errors.push('zh: accelerators anchor missing');
  if (!source.includes('data-i18n="nav.picks.game.accelerator"')) errors.push('zh: accelerators subhead missing');
  if (!(zhNodes['picks.accelerator.notice'] || '').length) errors.push('zh: accelerators notice missing');
  for (const slug of ACC_SLUGS) {
    const card = source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>'));
    if (!card) { errors.push('zh: accelerator card missing -> ' + slug); continue; }
    const body = card[1];
    if (!body.includes('<div class="pick-poster-row">')) {
      errors.push('zh: ' + slug + ' accelerator card must use standard two-column row');
    }
    if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(body)) {
      errors.push('zh: ' + slug + ' accelerator card must not carry special layout');
    }
    if (!body.includes('class="pick-figure pick-figure-poster"') ||
        !/class="pick-image pick-image-poster(?: poster-tall)?"/.test(body)) {
      errors.push('zh: ' + slug + ' accelerator card must reuse standard poster classes');
    }
    if (!assetRefs(source).includes(ACC_IMAGE[slug])) {
      errors.push('zh: ' + slug + ' accelerator poster not referenced');
    }
    if (!state.accImages[slug]) {
      errors.push('picks: ' + slug + ' accelerator poster file missing from assets/');
    }
    for (const key of ['label', 'title', 'desc', 'actions', 'note', 'imageCredit']) {
      if (!(zhNodes['picks.' + slug + '.' + key] || '').length) {
        errors.push('zh: ' + slug + ' accelerator node missing -> ' + key);
      }
    }
    const actions = zhNodes['picks.' + slug + '.actions'] || '';
    if (!actions.includes(ACC_LINK[slug])) errors.push('zh: ' + slug + ' accelerator official link missing');
    if (!actions.includes('pick-link-featured')) errors.push('zh: ' + slug + ' accelerator featured button missing');
    if (!body.includes(ACC_CODE[slug])) errors.push('zh: ' + slug + ' accelerator code missing in card body');
  }

  /* 1d-7. 2026-12-02：游戏区底部新增《GTA 국군》卡片。
     仿照 Dokdo Korea「国内无上架只给 YouTube」与 1theK「平台式说明 + 不锁单个搬运」的逻辑：
     只给 YouTube 搜索页，四语同步，明确中字搬运版本自选。 */
  {
    const GTA_URL = 'https://www.youtube.com/results?search_query=GTA%E5%9B%BD%E5%86%9B';
    const GTA_IMG = 'assets/gta-army-thumb.jpg';
    if (!state.gtaArmyImage) errors.push('picks: gtaarmy thumbnail missing from assets/');
    if (!assetRefs(source).includes(GTA_IMG)) errors.push('zh: gtaarmy thumbnail not referenced');
    const accAt = source.indexOf('id="picks-accelerators"');
    const cardAt = source.indexOf('class="pick-card gta-army-card"');
    const learnAt = source.indexOf('data-i18n="picks.learn.intro"');
    if (cardAt < 0) errors.push('zh: gtaarmy card missing');
    else if (!(accAt >= 0 && cardAt > accAt && learnAt > cardAt))
      errors.push('zh: gtaarmy card must sit after accelerator grid and before 学韩语');
    const TOKEN = {
      zh: ['GTA 국군', '搜索页', '中字版本'],
      en: ['GTA-style parody', 'search page', 'subtitled version'],
      ja: ['GTA 風のパロディ', '検索結果', '字幕版'],
      ko: ['GTA풍 패러디', '검색 결과', '자막 버전']
    };
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? source : (state.pages[lang] || '');
      const nodes = extractNodes(page);
      for (const key of ['label', 'imageCredit', 'title', 'desc', 'actions', 'note']) {
        if (!(nodes['picks.gtaarmy.' + key] || '').length)
          errors.push(lang + ': gtaarmy node missing -> ' + key);
      }
      const act = nodes['picks.gtaarmy.actions'] || '';
      if (!act.includes(GTA_URL)) errors.push(lang + ': gtaarmy must link to the exact YouTube search URL');
      if (/youtube\.com\/watch|youtu\.be\//.test(act)) errors.push(lang + ': gtaarmy must not pin a single video');
      const desc = nodes['picks.gtaarmy.desc'] || '';
      for (const token of TOKEN[lang])
        if (!desc.includes(token)) errors.push(lang + ': gtaarmy desc lost token "' + token + '"');
      const cAt = page.indexOf('class="pick-card gta-army-card"');
      const aAt = page.indexOf('id="picks-accelerators"');
      const lAt = page.indexOf('data-i18n="picks.learn.intro"');
      if (cAt < 0 || !(aAt >= 0 && cAt > aAt && lAt > cAt))
        errors.push(lang + ': gtaarmy card position drifted');

      /* 站长 2026-12-08：三一节（삼일절 / 1919 三一独立运动）写进备注。
         站长 2026-12-12：原先第二个按钮与第一个指向同一个 YouTube 搜索页，
         属于重复入口；撤掉第二按钮，四语只保留一个搜索按钮，仍不锁单个视频。 */
      const note = nodes['picks.gtaarmy.note'] || '';
      const NOTE_TOKEN = {
        zh: ['三一节', '삼일절', '1919', '独立宣言书', '临时政府', '1949', '2026'],
        en: ['Samiljeol', '1919', 'Declaration of Independence', 'Provisional Government', '1949', '2026'],
        ja: ['三一節', '1919', '独立宣言書', '臨時政府', '1949', '2026'],
        ko: ['삼일절', '1919', '독립선언서', '임시정부', '1949', '2026']
      };
      for (const token of NOTE_TOKEN[lang])
        if (!note.includes(token)) errors.push(lang + ': gtaarmy note lost Samiljeol token "' + token + '"');
      const buttons = (act.match(/<a\s/g) || []).length;
      if (buttons !== 1) errors.push(lang + ': gtaarmy must have exactly one button (duplicate removed)');
      if (/pick-link-secondary/.test(act)) errors.push(lang + ': gtaarmy duplicate secondary button must not come back');
    }
  }

  /* 1d-2. 剧集时间线：五部剧按年份倒序，竖版海报 + 四语本地化 + 按区按钮 */
  const sourceLabels = [...source.matchAll(/data-i18n="(picks\.drama[1-5]\.label)"[^>]*>([^<]*)</g)]
    .map(m => ({ key: m[1], text: m[2] }));
  if (sourceLabels.length !== 5) {
    errors.push('zh: drama timeline must have 5 cards, found ' + sourceLabels.length);
  }
  for (let i = 0; i < DRAMA_SLUGS.length; i++) {
    const slug = DRAMA_SLUGS[i];
    if (!source.includes('data-i18n="picks.' + slug + '.title"')) {
      errors.push('zh: ' + slug + ' title node missing');
    }
    if (!source.includes('data-i18n="picks.' + slug + '.actions"')) {
      errors.push('zh: ' + slug + ' actions node missing');
    }
    if (!assetRefs(source).includes(DRAMA_IMAGE[slug])) {
      errors.push('zh: ' + slug + ' poster not referenced -> ' + DRAMA_IMAGE[slug]);
    }
    if (!state.dramaImages[slug]) {
      errors.push('picks: ' + slug + ' poster file missing from assets/');
    }
    const label = sourceLabels.find(x => x.key === 'picks.' + slug + '.label');
    if (!label || !label.text.includes(DRAMA_YEAR[slug])) {
      errors.push('zh: ' + slug + ' label year drift (want ' + DRAMA_YEAR[slug] + ')');
    }
    /* 中文页：有 Netflix 正版的卡统一挂港区 aff 邀请码按钮 + 红字原文；
       查不到 Netflix 的卡（2026-11-27 新规）改挂本片专属说明，且不得再挂 aff 入口。 */
    const actionsBlock = (source.match(new RegExp('data-i18n="picks\\.' + slug + '\\.actions">([\\s\\S]*?)<\\/div>')) || [])[1] || '';
    const noNfZh = NO_NF_NOTE['zh/' + slug];
    if (noNfZh) {
      if (actionsBlock.includes(AFF_LINK)) errors.push('zh: ' + slug + ' 查不到 Netflix，不得挂合租平台入口');
      if (!actionsBlock.includes(noNfZh)) errors.push('zh: ' + slug + ' 未见 Netflix 说明缺失');
    } else {
      if (!actionsBlock.includes(DRAMA_PRIMARY['zh/' + slug])) {
        errors.push('zh: ' + slug + ' HK-region aff button missing');
      }
      if (!actionsBlock.includes(DRAMA_NOTE.zh)) {
        errors.push('zh: ' + slug + ' Netflix note missing');
      }
    }
    /* 中文按港区（2026-11-24 站长定）：Netflix 港区正版按钮可挂；TVING/Viki/U-NEXT/wavve 等大陆不可用平台仍禁挂。 */
    const zhSubHrefs = [...actionsBlock.matchAll(/class="pick-link pick-link-sub"\s+href="([^"]+)"/g)].map(m => m[1]);
    for (const href of zhSubHrefs) {
      if (href.startsWith(NETFLIX_TITLE_PREFIX)) continue;
      /* 2026-11-25 站长「中文找不到就换英文区」：只对下面逐条列名的 URL 开例外，域名级放行一律不许。 */
      if (!(ZH_OVERSEAS_OK[slug] || []).includes(href)) {
        errors.push('zh: ' + slug + ' overseas subscription button forbidden on the Chinese page -> ' + href);
      }
    }
  }
  /* 时间线顺序：DOM 中 drama1..drama5 依次出现，年份由新到旧 */
  let cursor = -1;
  for (const slug of DRAMA_SLUGS) {
    const at = source.indexOf('data-i18n="picks.' + slug + '.label"');
    if (at <= cursor) {
      errors.push('zh: drama timeline out of order at ' + slug);
    }
    cursor = at;
  }
  if (!/\.pick-image-poster\s*\{[^}]*aspect-ratio:\s*auto/.test(state.css)) {
    errors.push('zh: poster images must not be forced into 16:9');
  }
  /* 等高网格：卡片被同行最高的卡拉齐后，内容要撑满，不留底部空白 */
  if (/\.picks-grid\s*\{[^}]*align-items:\s*start/.test(state.css)) {
    errors.push('zh: picks grid must stretch cards to equal height');
  }
  if (!/\.pick-card\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column/.test(state.css)) {
    errors.push('zh: pick card must be a flex column so content can fill its height');
  }
  if (!/\.pick-poster-row\s*\{[^}]*flex:\s*1/.test(state.css)) {
    errors.push('zh: poster row must flex to fill the card height');
  }
  if (!/\.pick-image-poster\s*\{[^}]*height:\s*100%[^}]*object-fit:\s*cover/.test(state.css)) {
    errors.push('zh: drama poster must fill the stretched card height');
  }
  if (!/\.pick-poster-body \.pick-actions\s*\{[^}]*margin-top:\s*auto/.test(state.css)) {
    errors.push('zh: card actions must stick to the bottom of the stretched card');
  }
  /* 2026-12-02 站长：《来自星星的你》卡「站长备注」与「在 Netflix 观看」间隙一眼看不到。
     margin-top:auto 在无剩余空间时算成 0（实测 gap 0px）；带弹窗入口的卡必须有明确下间隙。 */
  const reviewGap = state.css.match(/\.pick-poster-body \.review-open \+ \.pick-actions\s*\{[^}]*margin-top:\s*(\d+)px/);
  if (!reviewGap) {
    errors.push('zh: review-open followed by pick-actions needs an explicit margin-top (auto collapses to 0)');
  } else if (Number(reviewGap[1]) < 28) {
    errors.push('zh: review-open / pick-actions gap must be >= 28px so it reads as two separate areas');
  }
  if (!state.css.includes('@media (max-width: 420px)')) {
    errors.push('zh: poster row narrow-viewport guard missing');
  }
  if (/\.pick-poster-row-feature|pick-figure-still|pick-card-feature/.test(state.css)) {
    errors.push('zh: special film-card layout CSS must be removed (no stacked/feature/still rules)');
  }
  /* 2026-12-01 站长最终明确：「老子要的就是鼠标悬停」。
     站长推荐下拉必须是 hover / focus 自动展开 + 8px 透明桥 + 400ms 延迟关闭，
     不能退回点击切换版。注意：这条只针对导航下拉；歌词块默认折叠、总开关按钮移除、
     滚动显现移除三条仍按站长同日指令保持。 */
  if (!/\.nav-dropdown-menu\s*\{[^}]*display:\s*none/.test(state.css)) {
    errors.push('css: nav dropdown must be closed by default');
  }
  if (!/\.nav-dropdown:hover\s+\.nav-dropdown-menu/.test(state.css)) {
    errors.push('css: nav dropdown must auto-open on hover');
  }
  if (!/\.nav-dropdown:focus-within\s+\.nav-dropdown-menu/.test(state.css)) {
    errors.push('css: nav dropdown must auto-open on focus-within');
  }
  if (!/\.nav-dropdown-menu::before/.test(state.css)) {
    errors.push('css: transparent bridge above dropdown missing');
  }
  /* 2026-12-02 桌面三级菜单：必须悬停/聚焦展开（站长「要的就是鼠标悬停」） */
  if (!/\.nav-dropdown-games:hover \.nav-dropdown-submenu,[\s\S]{0,200}?\.nav-dropdown-games:focus-within \.nav-dropdown-submenu,[\s\S]{0,200}?\.nav-dropdown-games\.is-open \.nav-dropdown-submenu\s*\{[^}]*display:\s*block/.test(state.css)) {
    errors.push('css: desktop games submenu must open on hover/focus-within/is-open');
  }
  if (!/\.nav-dropdown-submenu::before/.test(state.css)) {
    errors.push('css: desktop games submenu transparent bridge missing');
  }
  /* 站长 2026-12-02：三级菜单左边框与二级菜单右边框对齐、不许覆盖二级菜单。
     实测 nav-dropdown-games 右边界比二级菜单右边框内缩 9px，故 left 须 ≥100%+9px。 */
  const submenuRule = (state.css.match(/\.nav-dropdown-submenu\s*\{([\s\S]*?)\}/) || [])[1] || '';
  const submenuLeft = (submenuRule.match(/left:\s*calc\(100%\s*([+-])\s*(\d+)px\)/) || []);
  if (!submenuLeft || submenuLeft[1] !== '+' || Number(submenuLeft[2]) < 9)
    errors.push('css: 三级菜单须 left: calc(100% + Npx)（N≥9），左边框不许覆盖二级菜单');
  const bridgeRule = (state.css.match(/\.nav-dropdown-submenu::before\s*\{([\s\S]*?)\}/) || [])[1] || '';
  const bridgeLeft = (bridgeRule.match(/left:\s*-(\d+)px/) || [])[1];
  if (!bridgeLeft || Number(bridgeLeft) < 22)
    errors.push('css: 三级菜单透明桥接须 left ≤ -22px 覆盖挪出的空隙');
  if (!/\.nav-dropdown\.is-open \.nav-dropdown-menu[^{]*\{[^}]*display:\s*block/.test(state.css)) {
    errors.push('css: nav dropdown .is-open rule missing');
  }
  const dropdownJs = state.appJs || '';
  /* 2026-12-03：二级/三级各有一段 CLOSE_DELAY，断言必须分段检查，
     否则改坏其中一段会被另一段蒙混过去（self-test 实测漏判过一次）。
     2026-12-04：二级 400ms、三级 900ms，数值不同更要分段锁。 */
  const gamesAt = dropdownJs.indexOf("var games = document.querySelector('.nav-dropdown-games')");
  const primaryJs = gamesAt < 0 ? dropdownJs : dropdownJs.slice(0, gamesAt);
  const gamesJs = gamesAt < 0 ? '' : dropdownJs.slice(gamesAt);
  if (!/dd\.addEventListener\('mouseenter',\s*openNow\)/.test(dropdownJs))
    errors.push('app.js: dropdown mouseenter open handler missing');
  if (!/dd\.addEventListener\('mouseleave',\s*closeLater\)/.test(dropdownJs))
    errors.push('app.js: dropdown mouseleave delayed-close handler missing');
  if (!/CLOSE_DELAY\s*=\s*400/.test(primaryJs))
    errors.push('app.js: dropdown 400ms close delay missing');
  if (!/function\s+closeLater\s*\(\)/.test(dropdownJs))
    errors.push('app.js: dropdown closeLater (timer cancel) missing');
  if (/trigger\.addEventListener\('click'/.test(dropdownJs))
    errors.push('app.js: dropdown must be hover-driven, not click-to-toggle');

  /* 2026-12-03 站长：玩游戏的下一级菜单也要延迟，否则鼠标放不上去。
     2026-12-04 站长：400ms 仍容易打滑，三级单独放宽到 900ms，四条断言缺一不可。 */
  if (!gamesJs)
    errors.push('app.js: games submenu hover-delay logic missing');
  if (!/games\.addEventListener\('mouseenter',\s*openNow\)/.test(gamesJs))
    errors.push('app.js: games submenu mouseenter open handler missing');
  if (!/games\.addEventListener\('mouseleave',\s*closeLater\)/.test(gamesJs))
    errors.push('app.js: games submenu mouseleave delayed-close handler missing');
  if (!/games\.classList\.add\('is-open'\)/.test(gamesJs))
    errors.push('app.js: games submenu is-open toggle missing');
  if (!/CLOSE_DELAY\s*=\s*900/.test(gamesJs))
    errors.push('app.js: games submenu 900ms close delay missing');

  /* 站长 2026-12-01 实测追问：下拉菜单不能被误删，且布局上「站长推荐」仍在导航里；
     grid 外单独摆放的三张卡（独岛 / 1theK / MelOn）必须与 grid 一样有 20px 间隔，
     不得与上一张卡贴边（此前 gap=0，截图反馈）。 */
  if (!/class="nav-dropdown"/.test(state.source))
    errors.push('zh: 站长推荐下拉菜单被移除');
  if (!/data-i18n="nav\.picks\.drama"/.test(state.source))
    errors.push('zh: 站长推荐子项被移除');
  if (!/dd\.classList\.add\('is-open'\)/.test(dropdownJs))
    errors.push('app.js: 站长推荐悬停展开逻辑被移除');
  if (!/\.wrap\s*>\s*\.pick-card\s*\{[^}]*margin-top:\s*20px/.test(state.css))
    errors.push('css: grid 外独立卡片间距缺失（会与上一张卡贴边）');
  /* 站长 2026-12-01 截图反馈：P2E 提示与链游网格贴边（gap=0），需 20px 间距 */
  if (!/#picks-chain-games\s*\{[^}]*margin-top:\s*20px/.test(state.css))
    errors.push('css: P2E 提示与链游网格间距缺失（文字会与卡片贴边）');

  /* 1e. 极窄屏：320px 视口曾被语言切换器撑宽 6px，收紧规则不得回退 */
  if (!state.css.includes('@media (max-width: 360px)')) {
    errors.push('zh: narrow-viewport guard missing');
  }
  if (!/\.lang-switch a\s*\{[^}]*padding:\s*4px 7px/.test(state.css)) {
    errors.push('zh: narrow-viewport lang switch not tightened');
  }

  /* 1c. mobile switcher labels + accessible full names */
  const sourceShorts = shortLabels(source);
  for (const [code, expected] of Object.entries(SHORT_LABELS)) {
    const got = sourceShorts[code];
    if (!got) { errors.push('zh: missing short label -> ' + code); continue; }
    if (got.label !== expected) errors.push('zh: wrong short label ' + code + ' -> ' + got.label);
    if (!SHORT_LABEL_PATTERN.test(got.label)) {
      errors.push('zh: short label must be 2 uppercase Latin letters -> ' + code + ' = ' + got.label);
    }
    if (!got.attrs.includes('aria-hidden="true"')) {
      errors.push('zh: short label needs aria-hidden -> ' + code);
    }
  }
  if (state.css.includes('.lang-long { display: none; }')) {
    errors.push('css: full language name uses display:none and is lost to screen readers');
  }
  if (!/clip:\s*rect\(/.test(state.css)) {
    errors.push('css: full language name is not visually hidden with clip');
  }

  /* 1c-2. 手机端导航（2026-11-27 站长指令）：
     一级 = 头部菜单键（必须排在语言切换 CN 的左边）；二级 = 导航项；
     三级 = 站长推荐子项，面板从**左侧**展开（translateX(-100%) 起步），不是从右边。 */
  {
    const MOBILE_L2 = [['#origin', 'nav.origin'], ['#reasons', 'nav.reasons'],
      ['#lamp', 'nav.lamp'], ['#reading', 'nav.reading']];
    const MOBILE_L3 = [['#picks-dramas', 'nav.picks.drama'], ['#picks-kpop', 'nav.picks.kpop'],
      ['#picks-pc-games', 'nav.picks.game'], ['#picks-learn', 'nav.picks.learn']];
    const mobilePages = [['zh', source]].concat(LANGS.map(l => [l, state.pages[l] || '']));
    for (const [lang, page] of mobilePages) {
      const tag = lang + ': ';
      /* 一级：菜单键 */
      if (!page.includes('class="nav-toggle"')) errors.push(tag + 'mobile nav toggle button missing');
      if (!page.includes('aria-controls="mobile-nav"')) errors.push(tag + 'nav toggle must point at the mobile panel');
      if (!/class="nav-toggle"[^>]*aria-expanded="false"/.test(page)) errors.push(tag + 'nav toggle must start collapsed');
      /* 菜单键必须在语言切换（CN）左边 */
      const toggleAt = page.indexOf('class="nav-toggle"');
      const langAt = page.indexOf('class="lang-switch"');
      if (toggleAt < 0 || langAt < 0 || toggleAt > langAt) {
        errors.push(tag + 'nav toggle must sit left of the language switch');
      }
      /* 二级：导航项 */
      if (!page.includes('class="mobile-nav" id="mobile-nav"')) errors.push(tag + 'mobile nav panel missing');
      let prev = -1;
      for (const [href, key] of MOBILE_L2) {
        const at = page.indexOf('<a class="mobile-nav-item" href="' + href + '" data-i18n="' + key + '">');
        if (at < 0) errors.push(tag + 'mobile level-2 item missing -> ' + href);
        else if (at < prev) errors.push(tag + 'mobile level-2 order broken -> ' + href);
        else prev = at;
      }
      if (!page.includes('class="mobile-nav-item mobile-nav-parent"')) errors.push(tag + 'mobile level-2 parent button missing');
      /* 三级：站长推荐子项 */
      if (!page.includes('id="mobile-nav-picks"')) errors.push(tag + 'mobile level-3 panel missing');
      prev = -1;
      for (const [href, key] of MOBILE_L3) {
        const art = '<a class="mobile-nav-item mobile-nav-subitem" href="' + href + '" data-i18n="' + key + '">';
        /* 玩游戏在三级是展开按钮（四级菜单），不是普通链接；
           仓库在 Windows 上是 CRLF，换行必须 \r?\n 兼容，否则误判 missing。 */
        const btnRe = new RegExp('<button class="mobile-nav-item mobile-nav-subitem mobile-nav-parent" type="button" aria-expanded="false" aria-controls="mobile-nav-games">\\s*<span data-i18n="' + key + '">');
        const btnAt = page.search(btnRe);
        const at = page.includes(art) ? page.indexOf(art) : btnAt;
        if (at < 0) errors.push(tag + 'mobile level-3 item missing -> ' + href);
        else if (at < prev) errors.push(tag + 'mobile level-3 order broken -> ' + href);
        else prev = at;
      }
      if (!page.includes('class="mobile-nav-back"')) errors.push(tag + 'mobile level-3 back button missing');
      /* 2026-12-02 站长截图要求：玩游戏下再展开第四层（端游/手游/加速器/韩综），从左侧滑入 */
      if (!page.includes('id="mobile-nav-games"')) errors.push(tag + 'mobile level-4 games panel missing');
      if (!page.includes('aria-controls="mobile-nav-games"')) errors.push(tag + 'games parent button missing');
      const gamesPane = (page.match(/<nav class="mobile-nav-pane mobile-nav-pane-games"[\s\S]*?<\/nav>/) || [])[0] || '';
      const GAMES_L4 = [['#picks-pc-games', 'nav.picks.game.pc'], ['#picks-mobile-games', 'nav.picks.game.mobile'],
        ['#picks-accelerators', 'nav.picks.game.accelerator'], ['#picks-variety', 'nav.picks.game.variety']];
      let gprev = -1;
      for (const [href, key] of GAMES_L4) {
        const at = gamesPane.indexOf('<a class="mobile-nav-item mobile-nav-subitem" href="' + href + '" data-i18n="' + key + '">');
        if (at < 0) errors.push(tag + 'mobile level-4 games item missing -> ' + href);
        else if (at < gprev) errors.push(tag + 'mobile level-4 games order broken -> ' + href);
        else gprev = at;
      }
      if (!page.includes('id="picks-variety"')) errors.push(tag + 'variety (韩综) card anchor missing');
    }
    /* 三级必须从左侧展开：起点 translateX(-100%)，展开到 0；不许从右边起步 */
    if (!/\.mobile-nav-pane-sub\s*\{[^}]*translateX\(-100%\)/.test(state.css)) {
      errors.push('css: mobile level-3 panel must start off-screen to the LEFT (translateX(-100%))');
    }
    if (!/\.mobile-nav\.is-sub-open \.mobile-nav-pane-sub,[\s\S]{0,80}?\.mobile-nav\.is-games-open \.mobile-nav-pane-sub\s*\{[^}]*translateX\(0\)/.test(state.css)) {
      errors.push('css: mobile level-3 panel must slide in to 0 when opened');
    }
    if (/\.mobile-nav-pane-sub\s*\{[^}]*translateX\(100%\)/.test(state.css)) {
      errors.push('css: mobile level-3 panel must not expand to the RIGHT');
    }
    if (!/\.mobile-nav-pane-games\s*\{[^}]*translateX\(-100%\)/.test(state.css)) {
      errors.push('css: mobile level-4 games panel must start off-screen to the LEFT');
    }
    if (!/\.mobile-nav\.is-games-open \.mobile-nav-pane-games\s*\{[^}]*translateX\(0\)/.test(state.css)) {
      errors.push('css: mobile level-4 games panel must slide in to 0 when opened');
    }
    if (!/function openGames\(\)/.test(state.appJs) || !/function closeGames\(\)/.test(state.appJs)) {
      errors.push('app.js: games level-4 open/close handlers missing');
    }
    if (!/if \(isGamesOpen\(\)\) \{ closeGames\(\); return; \}/.test(state.appJs)) {
      errors.push('app.js: Escape must close games panel before parent panel');
    }
    /* 菜单键桌面端隐藏、手机端显示 */
    if (!/\.nav-toggle\s*\{[^}]*display:\s*none/.test(state.css)) {
      errors.push('css: nav toggle must be hidden on desktop');
    }
    if (!/@media \(max-width: 720px\)[\s\S]*?\.nav-toggle\s*\{[^}]*display:\s*inline-flex/.test(state.css)) {
      errors.push('css: nav toggle must show on phone viewports');
    }
    if (!/@media \(max-width: 720px\)[\s\S]*?\.mobile-nav\s*\{[^}]*display:\s*block/.test(state.css)) {
      errors.push('css: mobile nav panel must show on phone viewports');
    }
  }
  /* 1d. clipping attribution is explicit; link status is marked with a date */
  if (!source.includes('这张网页截图是' + AI_MARKERS.zh)) {
    errors.push('zh: clipping attribution no longer says the owner gave it to the AI');
  }
  if (!source.includes('站长提供的这张网页截图')) {
    errors.push('zh: caption no longer credits the site owner');
  }
  for (const marker of ANONYMOUS_MARKERS) {
    if (source.includes(marker)) errors.push('zh: anonymous/outdated wording returned -> ' + marker);
  }
  for (const marker of FIRST_PERSON_MARKERS) {
    if (source.includes(marker)) errors.push('zh: first-person attribution returned -> ' + marker);
  }
  for (const [kind, count] of Object.entries(STATUS_COUNTS)) {
    const n = (source.match(new RegExp('class="link-status is-' + kind + '"', 'g')) || []).length;
    if (n !== count) errors.push('zh: link status ' + kind + ' count is ' + n + ', expected ' + count);
  }
  if (!source.includes('2026-11-13 核查')) errors.push('zh: link check date/note missing');

  /* 2. dictionaries exist and key sets match */
  for (const lang of ['zh', ...LANGS]) {
    if (!dict[lang]) errors.push('dict: missing language ' + lang);
  }
  for (const lang of LANGS) {
    const d = dict[lang] || {};
    if (!sameKeys(d.html || {}, zhNodes)) errors.push(lang + ': html key set != index.html key set');
    if (!sameKeys(d.attr || {}, zhAttrs)) errors.push(lang + ': attr key set != zh attr key set');
    if (!sameKeys(d.js || {}, dict.zh ? dict.zh.js : {})) errors.push(lang + ': js key set differs from zh');
    if (!sameKeys(d.attr || {}, dict.zh ? dict.zh.attr : {})) errors.push(lang + ': attr key set differs from zh');
  }
  for (const key of Object.keys(zhAttrs)) {
    if (dict.zh && dict.zh.attr[key] !== zhAttrs[key]) {
      errors.push('zh: dictionary attr out of sync with HTML -> ' + key);
    }
  }

  /* 2b. 产品名口径：中文源保留「抖音」，非中文译文一律写 TikTok */
  for (const marker of ZH_PRODUCT_COPY) {
    if (!source.includes(marker)) {
      errors.push('zh: Chinese source must keep the original 抖音 copy -> ' + marker);
    }
  }
  for (const lang of LANGS) {
    const d = dict[lang] || {};
    const values = { ...(d.html || {}), ...(d.attr || {}), ...(d.js || {}) };
    for (const [key, value] of Object.entries(values)) {
      for (const stale of STALE_PRODUCT_NAMES) {
        if (String(value).includes(stale)) {
          errors.push(lang + ': stale product name "' + stale + '" -> ' + key);
        }
      }
    }
    const page = pages[lang] || '';
    /* 只去掉 href 属性与脚本；v.douyin.com 是小写，不会命中大写 Douyin */
    const visible = page.replace(/href="[^"]*"/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
    for (const stale of STALE_PRODUCT_NAMES) {
      if (visible.includes(stale)) {
        errors.push(lang + ': generated page still shows stale name -> ' + stale);
      }
    }
    if (!page.includes(PRODUCT_NAME)) {
      errors.push(lang + ': ' + PRODUCT_NAME + ' missing from generated page');
    }
  }

  /* 2c. read4 标签：中文「抖音」，三语统一 TikTok，旧标签不得回退 */
  if (extractNodes(source)['read4.tag'] !== READ4_TAG.zh) {
    errors.push('zh: read4.tag must be 抖音 (not the old 近例)');
  }
  for (const lang of LANGS) {
    const d = dict[lang] || {};
    const dictTag = (d.html || {})['read4.tag'];
    if (dictTag !== READ4_TAG[lang]) {
      errors.push(lang + ': read4.tag must be ' + READ4_TAG[lang] + ' (got ' + dictTag + ')');
    }
    const pageTag = extractNodes(pages[lang] || '')['read4.tag'];
    if (pageTag !== READ4_TAG[lang]) {
      errors.push(lang + ': generated page read4.tag out of sync -> ' + pageTag);
    }
    for (const stale of STALE_READ4_TAGS) {
      if (pageTag && pageTag.includes(stale)) {
        errors.push(lang + ': stale read4 tag returned -> ' + stale);
      }
    }
  }

  /* 3. trusted fragments must not contain executable markup */
  for (const lang of LANGS) {
    const d = dict[lang] || {};
    for (const [key, value] of Object.entries({ ...(d.html || {}), ...(d.attr || {}) })) {
      if (/<script|<iframe|\bonerror=|\bonload=|javascript:/i.test(value)) {
        errors.push(lang + ': unsafe markup in dictionary -> ' + key);
      }
    }
  }

  /* 4. generated pages */
  for (const lang of LANGS) {
    const page = pages[lang];
    const d = dict[lang] || {};
    if (!page) { errors.push(lang + ': generated page missing'); continue; }

    const nodes = extractNodes(page);
    const attrs = extractAttrs(page);
    for (const key of Object.keys(zhNodes)) {
      if (nodes[key] !== (d.html || {})[key]) errors.push(lang + ': node out of sync -> ' + key);
    }
    for (const key of Object.keys(zhAttrs)) {
      if (attrs[key] !== (d.attr || {})[key]) errors.push(lang + ': attr out of sync -> ' + key);
    }

    if (!page.includes('<html lang="' + HTML_LANG[lang] + '">')) errors.push(lang + ': wrong html lang');
    if (!page.includes('<body data-lang="' + lang + '">')) errors.push(lang + ': wrong body data-lang');

    const url = SITE + lang + '/';
    if (!page.includes('<link rel="canonical" href="' + url + '"')) errors.push(lang + ': wrong canonical');
    if (!page.includes('<meta property="og:url" content="' + url + '"')) errors.push(lang + ': wrong og:url');

    const refs = assetRefs(page);
    for (const required of REQUIRED_ASSETS) {
      /* 2026-12-08: app.js 带 ?v= 版本号防缓存；比路径时忽略 query，但仍须真实存在 */
      if (!refs.some(ref => ref === required || ref.startsWith(required + '?')))
        errors.push(lang + ': missing asset -> ' + required);
    }
    for (const ref of refs) {
      if (!ref.startsWith('../')) errors.push(lang + ': asset path not relativised -> ' + ref);
    }

    /* language switch */
    const shorts = shortLabels(page);
    for (const [code, expected] of Object.entries(SHORT_LABELS)) {
      const got = shorts[code];
      if (!got || got.label !== expected) {
        errors.push(lang + ': wrong or missing short label -> ' + code);
      } else if (!SHORT_LABEL_PATTERN.test(got.label)) {
        errors.push(lang + ': short label must be 2 uppercase Latin letters -> ' + code + ' = ' + got.label);
      } else if (!got.attrs.includes('aria-hidden="true"')) {
        errors.push(lang + ': short label needs aria-hidden -> ' + code);
      }
    }
    for (const code of ['zh', ...LANGS]) {
      const m = page.match(new RegExp('<a data-lang-link="' + code + '"[^>]*>'));
      if (!m) { errors.push(lang + ': missing lang link -> ' + code); continue; }
      const tag = m[0];
      const isCurrent = code === lang;
      if (isCurrent && (!tag.includes('is-current') || !tag.includes('aria-current="page"'))) {
        errors.push(lang + ': current language not highlighted -> ' + code);
      }
      if (!isCurrent && (tag.includes('is-current') || tag.includes('aria-current'))) {
        errors.push(lang + ': wrong highlighted language -> ' + code);
      }
      const expected = code === 'zh' ? '../' : '../' + code + '/';
      if (!tag.includes('href="' + expected + '"')) errors.push(lang + ': wrong lang href -> ' + code);
    }

    /* archive in every language, including the boundary statement */
    if (!page.includes('<section class="section archive" id="archive">')) {
      errors.push(lang + ': archive section missing');
    }
    for (const link of ARCHIVE_LINKS) {
      if (!page.includes(link)) errors.push(lang + ': archived report link missing -> ' + link);
    }
    for (const dom of FORBIDDEN_DEAD_DOMAINS) {
      if (page.includes(dom)) errors.push(lang + ': 旧死链域名不得复现 -> ' + dom);
    }
    const boundary = (d.html || {})['archive.boundary'];
    if (!boundary || !page.includes(boundary)) {
      errors.push(lang + ': archive boundary statement missing or altered');
    }

    /* link status badges, check date and explicit attribution */
    for (const [kind, count] of Object.entries(STATUS_COUNTS)) {
      const n = (page.match(new RegExp('class="link-status is-' + kind + '"', 'g')) || []).length;
      if (n !== count) errors.push(lang + ': link status ' + kind + ' count is ' + n + ', expected ' + count);
    }
    if (!page.includes('2026-11-13')) errors.push(lang + ': link check date missing');
    /* 死链口径统一为 404：生成页核查说明不得出现 504 */
    if (page.includes('504')) errors.push(lang + ': 死链核查说明不得出现 504，统一口径为 404');
    const owner = OWNER_MARKERS[lang];
    for (const key of ['archive.intro', 'archive.caption']) {
      if (!(nodes[key] || '').includes(owner)) {
        errors.push(lang + ': owner attribution missing in ' + key);
      }
    }
    for (const marker of ANONYMOUS_MARKERS) {
      if (page.includes(marker)) errors.push(lang + ': anonymous/outdated wording returned -> ' + marker);
    }
    if (!(nodes['archive.intro'] || '').includes(AI_MARKERS[lang])) {
      errors.push(lang + ': archive intro no longer says the clipping was given to the AI');
    }
    for (const marker of FIRST_PERSON_MARKERS) {
      if (page.includes(marker)) errors.push(lang + ': first-person attribution returned -> ' + marker);
    }

    /* 站长推荐：主按钮按区——zh=aff（港区）、en=Prime Video、ja=Apple TV、ko=YouTube；
       外文一律不直译港区；盗版域名与 Netflix 链接一律禁入。 */
    if (!page.includes('<section class="section picks" id="picks">')) {
      errors.push(lang + ': picks section missing');
    }
    /* 二级菜单：三项、顺序、锚点与标题下分类名必须一一对应；手机端不做下拉 */
    const sub = NAV_SUB[lang];
    /* 2026-12-02 桌面三级菜单：games 项内嵌 submenu，先把整块还原成单个「玩游戏」链接，
       保证下面「主菜单恰好四项」的严格断言不变；三级子项另行单独校验。 */
    const menuFull = (page.match(/<div class="nav-dropdown-menu">([\s\S]*?)<\/div>\s*<\/div>\s*<\/nav>/) || [])[1] || '';
    const gamesBlock = (menuFull.match(/<div class="nav-dropdown-games">[\s\S]*?<\/div>\s*<\/div>/) || [])[0] || '';
    const gamesHref = (gamesBlock.match(/<a href="([^"]+)" data-i18n="nav\.picks\.game">/) || [])[1] || '#picks-pc-games';
    const menu = gamesBlock
      ? menuFull.replace(gamesBlock, '<a href="' + gamesHref + '" data-i18n="nav.picks.game">' + sub.game + '</a>')
      : menuFull;
    const menuLinks = [...menu.matchAll(/<a href="([^"]+)" data-i18n="[^"]+">([^<]+)<\/a>/g)];
    if (menuLinks.length !== 4) {
      errors.push(lang + ': nav dropdown must carry exactly four items');
    } else {
      for (let i = 0; i < 4; i++) {
        const label = [sub.drama, sub.kpop, sub.game, sub.learn][i];
        if (menuLinks[i][1] !== NAV_SUB_HREFS[i]) {
          errors.push(lang + ': dropdown item ' + i + ' wrong anchor -> ' + menuLinks[i][1]);
        }
        if (menuLinks[i][2] !== label) {
          errors.push(lang + ': dropdown item ' + i + ' wording drift -> ' + menuLinks[i][2]);
        }
      }
    }
    if ((nodes['picks.subhead'] || '') !== sub.drama) {
      errors.push(lang + ': section subhead must match the first dropdown item');
    }
    if (!page.includes('id="picks-kpop"')) errors.push(lang + ': ' + 'picks-kpop' + ' placeholder missing');
    if (!page.includes('id="picks-pc-games"')) errors.push(lang + ': ' + 'picks-pc-games' + ' placeholder missing');
    if (!page.includes('id="picks-mobile-games"')) errors.push(lang + ': ' + 'picks-mobile-games' + ' placeholder missing');
    /* 2026-11-27：手机端三级菜单沿用同一套文案，整页计数会多一次；
       改为按区块计数——桌面下拉一次、手机面板一次，
       K-pop 文案还要与音乐区小标题一致（原来靠整页计数顺带查的）。 */
    /* 2026-12-02 站长要求 PC 与手机三级菜单同步：桌面「玩游戏」悬停展开四项 */
    const gamesPane = (page.match(/<div class="nav-dropdown-submenu">([\s\S]*?)<\/div>/) || [])[1] || '';
    if (!gamesPane) errors.push(lang + ': desktop games submenu block missing');
    const DESKTOP_GAMES_L4 = [['#picks-pc-games', 'nav.picks.game.pc'], ['#picks-mobile-games', 'nav.picks.game.mobile'],
      ['#picks-accelerators', 'nav.picks.game.accelerator'], ['#picks-variety', 'nav.picks.game.variety']];
    let dgprev = -1;
    for (const [href, key] of DESKTOP_GAMES_L4) {
      const at = gamesPane.indexOf('<a href="' + href + '" data-i18n="' + key + '">');
      if (at < 0) errors.push(lang + ': desktop games submenu item missing -> ' + href);
      else if (at < dgprev) errors.push(lang + ': desktop games submenu order broken -> ' + href);
      else dgprev = at;
    }
    const mobileMenu = (page.match(/<nav class="mobile-nav-pane mobile-nav-pane-sub"[\s\S]*?<\/nav>/) || [])[0] || '';
    if (!mobileMenu) errors.push(lang + ': mobile level-3 menu block not found');
    if ((menu.match(new RegExp(escRe(sub.kpop), 'g')) || []).length !== 1) {
      errors.push(lang + ': picks-kpop label must appear once in the desktop dropdown');
    }
    if ((menu.match(new RegExp(escRe(sub.game), 'g')) || []).length !== 1) {
      errors.push(lang + ': picks-games label must appear once in the desktop dropdown');
    }
    if ((mobileMenu.match(new RegExp(escRe(sub.kpop), 'g')) || []).length !== 1) {
      errors.push(lang + ': picks-kpop label must appear once in the mobile level-3 menu');
    }
    if ((mobileMenu.match(new RegExp(escRe(sub.game), 'g')) || []).length !== 1) {
      errors.push(lang + ': picks-games label must appear once in the mobile level-3 menu');
    }
    if (!new RegExp('class="picks-subhead picks-subhead-music"[^>]*data-i18n="nav\\.picks\\.kpop"[^>]*>' + escRe(sub.kpop)).test(page)) {
      errors.push(lang + ': music section subhead must match the K-pop dropdown item');
    }
    const actions = nodes['picks.film.actions'] || '';
    const want = PICKS_ACTIONS_EXPECT[lang];
    /* 2026-11-27：《哦！文姬》查不到 Netflix → 四语红字统一为本片专属说明。 */
    if (!actions.includes(NO_NF_NOTE[lang + '/film'])) errors.push(lang + ': 电影卡未见 Netflix 说明缺失');
    const featuredHref = (actions.match(/class="pick-link pick-link-featured"\s+href="([^"]+)"/) || [])[1] || '';
    if (want.primary) {
      if (!actions.includes(PICKS_PRIMARY_LABEL[lang])) errors.push(lang + ': primary button label drift');
      if (!featuredHref) errors.push(lang + ': featured button class missing');
      if (!featuredHref.includes(PRIMARY_LINK[want.primary])) {
        errors.push(lang + ': primary link missing -> ' + want.primary);
      }
      for (const [key, link] of Object.entries(PRIMARY_LINK)) {
        if (key !== want.primary && featuredHref.includes(link)) {
          errors.push(lang + ': wrong-region primary link -> ' + key);
        }
      }
      /* 副按钮可挂 YouTube（英文页补了免费带广告），但主按钮仍必须是本区租买页。 */
      for (const dom of YOUTUBE_DOMAINS) {
        if (want.primary !== 'youtube' && featuredHref.includes(dom)) {
          errors.push(lang + ': YouTube link cannot be the primary buy button -> ' + dom);
        }
      }
    } else {
      /* 该区实查无持牌渠道（2026-11-25：日区《哦！文姬》原 Apple TV 已 404）：
         整卡禁挂任何租买/订阅外链与 YouTube，只留红字 aff。 */
      if (featuredHref) errors.push(lang + ': buy button forbidden where no licensed rent/buy channel exists');
      for (const key of ['amazon', 'apple', 'youtube']) {
        if (actions.includes(PRIMARY_LINK[key])) {
          errors.push(lang + ': regional buy link forbidden where no licensed channel exists -> ' + key);
        }
      }
      for (const dom of YOUTUBE_DOMAINS) {
        if (actions.includes(dom)) errors.push(lang + ': YouTube link forbidden where no licensed channel exists -> ' + dom);
      }
    }
    if (want.primary !== 'aff') {
      if (featuredHref.includes(AFF_LINK) || featuredHref.includes('5rfpUarUEd')) {
        errors.push(lang + ': aff link/code forbidden as primary button outside the Chinese page');
      }
      /* 2026-11-27：电影卡查不到 Netflix → 四语都不得再出现 aff 入口。 */
      if (actions.includes(AFF_LINK)) {
        errors.push(lang + ': 电影卡查不到 Netflix，不得挂合租平台入口');
      }
    }
    for (const calque of FORBIDDEN_REGION_CALQUES) {
      if (actions.includes(calque)) errors.push(lang + ': Hong Kong region must not be translated into foreign copy -> ' + calque);
    }
    /* 四语均允许 Netflix title 深链（2026-11-24 站长要求），禁首页/搜索页泛链。 */
    for (const m of page.matchAll(/https:\/\/www\.netflix\.com\/[^\s"'<>]*/g)) {
      if (!/^https:\/\/www\.netflix\.com\/title\/\d+$/.test(m[0])) {
        errors.push(lang + ': Netflix link must be a title deep link -> ' + m[0]);
      }
    }
    for (const dom of FORBIDDEN_PIRATE_DOMAINS) {
      if (page.includes(dom)) errors.push(lang + ': 盗版站域名不得出现 -> ' + dom);
    }
    if ((nodes['picks.head'] || '') !== PICKS_HEAD[lang]) errors.push(lang + ': picks heading drift');
    for (const marker of MUSIC_FORBIDDEN) {
      if (page.includes(marker)) errors.push(lang + ': withdrawn music section returned -> ' + marker);
    }
    if ((nodes['picks.film.imageCredit'] || '') !== PICKS_CREDIT[lang]) {
      errors.push(lang + ': picks image credit drift');
    }

    /* 音乐区四语（2026-11-22）：外文页 MV 主按钮 = YouTube，附 QQ 音乐注记；
       卡结构与剧集卡同款；QQ 链接不得当主按钮。ytnote 行已于 2026-12-01 按站长要求删除。 */
    const musicActions = nodes['picks.music1.actions'] || '';
    if (!musicActions.includes(YT_MV_LINK_WATCH)) {
      errors.push(lang + ': YouTube MV link missing as the featured music button');
    }
    if (!musicActions.includes('pick-link-featured')) {
      errors.push(lang + ': music featured button class missing');
    }
    if (musicActions.includes(QQ_MV_LINK)) {
      errors.push(lang + ': QQ Music link must not be the featured MV button outside mainland China');
    }
    if (!(nodes['picks.music1.note'] || '').includes(QQ_MV_LINK)) {
      errors.push(lang + ': music note must mention the webmaster QQ Music link');
    }
    if ((nodes['picks.music1.imageCredit'] || '') !== MUSIC_CREDIT[lang]) {
      errors.push(lang + ': music image credit drift');
    }
    if (!attrs['picks.music1.imageAlt']) errors.push(lang + ': music imageAlt missing');
    if (!nodes['picks.music1.label'] || !nodes['picks.music1.label'].includes(MUSIC_YEAR.music1)) {
      errors.push(lang + ': music label year drift (want ' + MUSIC_YEAR.music1 + ')');
    }
    const musicCardHtml = (page.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.music1\.label">([\s\S]*?)<\/article>/) || [])[1] || '';
    if (!musicCardHtml.includes('<div class="pick-poster-row">')) {
      errors.push(lang + ': music card must use the standard two-column poster row');
    }
    if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(musicCardHtml)) {
      errors.push(lang + ': music card must not carry any special layout');
    }
    if (!page.includes('id="picks-kpop"')) errors.push(lang + ': music anchor missing');
    if (!page.includes('id="picks-pc-games"')) errors.push(lang + ': PC games anchor missing');
    if (!page.includes('id="picks-mobile-games"')) errors.push(lang + ': mobile games anchor missing');

    /* 游戏区四语（2026-11-23）：六张卡节点齐全、alt/来源不缺、
       端游挂 Steam、手游三通道齐全；卡结构与剧集卡同款。 */
    for (const slug of GAME_SLUGS) {
      for (const key of ['label', 'title', 'desc', 'actions', 'note', 'imageCredit']) {
        if (!(nodes['picks.' + slug + '.' + key] || '').length) {
          errors.push(lang + ': ' + slug + ' node missing -> ' + key);
        }
      }
      if (!attrs['picks.' + slug + '.imageAlt']) errors.push(lang + ': ' + slug + ' imageAlt missing');
      if (!assetRefs(page).includes('../' + GAME_IMAGE[slug])) {
        errors.push(lang + ': ' + slug + ' poster not referenced');
      }
      const actions = nodes['picks.' + slug + '.actions'] || '';
      if (PC_GAME_SLUGS.includes(slug)) {
        if (!actions.includes(STEAM_LINK)) errors.push(lang + ': ' + slug + ' Steam link missing');
        const p = PC_PLATFORM[slug], loc = REGION_LOCALE[lang];
        if (p.ps) {
          if (!actions.includes(PS_BASE + loc.ps + '/concept/' + p.ps)) errors.push(lang + ': ' + slug + ' PS link wrong region -> ' + loc.ps);
        } else if (actions.includes(PS_BASE)) errors.push(lang + ': ' + slug + ' must not carry a PS button');
        if (p.xb) {
          if (!actions.includes(XB_BASE + loc.xb + '/games/store/' + p.xb)) errors.push(lang + ': ' + slug + ' Xbox link wrong region -> ' + loc.xb);
        } else if (actions.includes(XB_BASE)) errors.push(lang + ': ' + slug + ' must not carry an Xbox button');
        /* 串区检测：四语各自只允许自己地区的 PS/Xbox 前缀 */
        for (const other of Object.keys(REGION_LOCALE)) {
          if (other === lang) continue;
          if (actions.includes(PS_BASE + REGION_LOCALE[other].ps + '/')) errors.push(lang + ': ' + slug + ' PS link leaked into ' + other + ' region');
          if (actions.includes(XB_BASE + REGION_LOCALE[other].xb + '/')) errors.push(lang + ': ' + slug + ' Xbox link leaked into ' + other + ' region');
        }
      } else {
        for (const link of MOBILE_LINKS) {
          if (!actions.includes(link)) errors.push(lang + ': ' + slug + ' mobile channel missing -> ' + link);
        }
      }
      const cardHtml = (page.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>')) || [])[1] || '';
      if (!cardHtml.includes('<div class="pick-poster-row">')) {
        errors.push(lang + ': ' + slug + ' card must use standard two-column poster row');
      }
      if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(cardHtml)) {
        errors.push(lang + ': ' + slug + ' card must not carry any special layout');
      }
    }

    /* 链游平台四语（2026-11-23）：四卡节点齐全、官方链接正确、海报引用正确；
       韩语版 note 必须含南韩(남한) IP 限制 NFT 的提示。 */
    if (!page.includes('id="picks-chain-games"')) errors.push(lang + ': chain platforms anchor missing');
    if (!(nodes['picks.chain.notice'] || '').length) errors.push(lang + ': chain risk notice missing');
    if (!(nodes['picks.chain.risk'] || '').length) errors.push(lang + ': chain risk warning node missing');
    if (!page.includes('data-i18n="picks.chain.risk"')) errors.push(lang + ': chain risk warning node missing in page');
    if (!/<strong>/.test(nodes['picks.chain.risk'] || '')) errors.push(lang + ': chain risk warning label must be bold');
    if (!(nodes['picks.chain.credit'] || '').length) errors.push(lang + ': chain credit note missing');
    if (!page.includes('data-i18n="picks.chain.credit"')) errors.push(lang + ': chain credit node missing in page');
    if (!page.includes('picks-chain-credit-standalone')) errors.push(lang + ': chain credit must be a standalone row');
    if (!(nodes['picks.chain.legend'] || '').length) errors.push(lang + ': chain health legend missing');
    if (!(nodes['picks.chain.legend'] || '').includes(CHAIN_LEGEND_EXPECT[lang])) {
      errors.push(lang + ': chain legend must be the locked translation');
    }
    if (page.includes('picks.yooldo.') || page.includes('yooldo-chain.jpg')) errors.push(lang + ': removed Yooldo card must not return');
    if (page.includes('picks.chain.soon.') || page.includes('chain-soon.jpg')) errors.push(lang + ': removed coming-soon card must not return');
    for (const slug of CHAIN_SLUGS) {
      for (const key of ['label', 'title', 'desc', 'actions', 'note', 'imageCredit', 'health']) {
        if (!(nodes['picks.' + slug + '.' + key] || '').length) {
          errors.push(lang + ': ' + slug + ' chain node missing -> ' + key);
        }
      }
      if (!attrs['picks.' + slug + '.imageAlt']) errors.push(lang + ': ' + slug + ' chain imageAlt missing');
      if (!assetRefs(page).includes('../' + CHAIN_IMAGE[slug])) {
        errors.push(lang + ': ' + slug + ' chain poster not referenced');
      }
      const actions = nodes['picks.' + slug + '.actions'] || '';
      if (!actions.includes(CHAIN_LINK[slug])) errors.push(lang + ': ' + slug + ' chain official link missing');
      if (/apps\.apple\.com|play\.google\.com|qoo-app\.com|store\.steampowered/.test(actions)) {
        errors.push(lang + ': ' + slug + ' chain card must not carry game download buttons');
      }
      const cardHtml = (page.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>')) || [])[1] || '';
      if (!cardHtml.includes('<div class="pick-poster-row">')) {
        errors.push(lang + ': ' + slug + ' chain card must use standard two-column row');
      }
      if (!cardHtml.includes('class="pick-health pick-health-' + CHAIN_HEALTH[slug] + '"')) {
        errors.push(lang + ': ' + slug + ' health badge class drifted');
      }
      const expectHealth = CHAIN_HEALTH_EXPECT[lang][CHAIN_HEALTH[slug]];
      if ((nodes['picks.' + slug + '.health'] || '') !== expectHealth) {
        errors.push(lang + ': ' + slug + ' health badge must read ' + expectHealth);
      }
    }
    if (lang === 'ko' && !(nodes['picks.msu.note'] || '').includes(CHAIN_KO_NFT_NOTE)) {
      errors.push('ko: MapleStory Universe note must state South Korean (남한) IP NFT restriction');
    }

    /* 加速器四语校验：两卡齐全、官网与口令/邀请码不丢、标准两栏、海报 alt/来源不缺 */
    if (!page.includes('id="picks-accelerators"')) errors.push(lang + ': accelerators anchor missing');
    if (!(nodes['picks.accelerator.notice'] || '').length) errors.push(lang + ': accelerators notice missing');
    for (const slug of ACC_SLUGS) {
      if (!nodes['picks.' + slug + '.title']) errors.push(lang + ': ' + slug + ' accelerator title missing');
      if (!nodes['picks.' + slug + '.desc']) errors.push(lang + ': ' + slug + ' accelerator desc missing');
      if (!nodes['picks.' + slug + '.note']) errors.push(lang + ': ' + slug + ' accelerator note missing');
      if (!nodes['picks.' + slug + '.imageCredit']) errors.push(lang + ': ' + slug + ' accelerator imageCredit missing');
      if (!attrs['picks.' + slug + '.imageAlt']) errors.push(lang + ': ' + slug + ' accelerator imageAlt missing');
      if (!assetRefs(page).includes('../' + ACC_IMAGE[slug])) {
        errors.push(lang + ': ' + slug + ' accelerator poster not referenced');
      }
      const actions = nodes['picks.' + slug + '.actions'] || '';
      if (!actions.includes(ACC_LINK[slug])) errors.push(lang + ': ' + slug + ' accelerator official link missing');
      if (!actions.includes('pick-link-featured')) errors.push(lang + ': ' + slug + ' accelerator featured button missing');
      const cardHtml = (page.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>')) || [])[1] || '';
      if (!cardHtml.includes('<div class="pick-poster-row">')) {
        errors.push(lang + ': ' + slug + ' accelerator card must use standard two-column row');
      }
      if (/pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(cardHtml)) {
        errors.push(lang + ': ' + slug + ' accelerator card must not carry special layout');
      }
      const desc = nodes['picks.' + slug + '.desc'] || '';
      if (!desc.includes(ACC_LINK[slug])) errors.push(lang + ': ' + slug + ' accelerator desc link missing');
    }

    /* 剧集时间线四语校验：五部齐全、红字本地化、按区按钮与海报 alt/来源不缺 */
    const note = DRAMA_NOTE[lang];
    for (const slug of DRAMA_SLUGS) {
      if (!nodes['picks.' + slug + '.title']) errors.push(lang + ': ' + slug + ' title node missing');
      if (!attrs['picks.' + slug + '.imageAlt']) errors.push(lang + ': ' + slug + ' imageAlt missing');
      if (!nodes['picks.' + slug + '.imageCredit']) errors.push(lang + ': ' + slug + ' imageCredit missing');
      if (!nodes['picks.' + slug + '.label'] || !nodes['picks.' + slug + '.label'].includes(DRAMA_YEAR[slug])) {
        errors.push(lang + ': ' + slug + ' label year drift');
      }
      const actions = nodes['picks.' + slug + '.actions'] || '';
      const noNf = NO_NF_NOTE[lang + '/' + slug];
      if (noNf) {
        if (!actions.includes(noNf)) errors.push(lang + ': ' + slug + ' 未见 Netflix 说明缺失');
        if (actions.includes(AFF_LINK)) errors.push(lang + ': ' + slug + ' 查不到 Netflix，不得挂合租平台入口');
        if (actions.includes(NETFLIX_TITLE_PREFIX)) errors.push(lang + ': ' + slug + ' 查不到 Netflix，却挂了 Netflix 深链');
      } else {
        if (!actions.includes(note)) errors.push(lang + ': ' + slug + ' Netflix note drift');
        if (!actions.includes(AFF_LINK)) errors.push(lang + ': ' + slug + ' aff entry missing in note');
      }
      for (const m of actions.matchAll(/https:\/\/www\.netflix\.com\/[^\s"'<>]*/g)) {
        if (!/^https:\/\/www\.netflix\.com\/title\/\d+$/.test(m[0])) {
          errors.push(lang + ': ' + slug + ' Netflix link must be a title deep link -> ' + m[0]);
        }
      }
      const wantNf = NETFLIX_TITLE_ID[lang + '/' + slug];
      if (wantNf) {
        if (!actions.includes(NETFLIX_TITLE_PREFIX + wantNf)) errors.push(lang + ': ' + slug + ' Netflix title ID drift -> ' + wantNf);
        if (!actions.includes(NETFLIX_LABEL[lang])) errors.push(lang + ': ' + slug + ' Netflix label drift');
      } else if (actions.includes(NETFLIX_TITLE_PREFIX)) {
        errors.push(lang + ': ' + slug + ' Netflix deep link forbidden (no Netflix license in this region)');
      }
      for (const dom of FORBIDDEN_PIRATE_DOMAINS) {
        if (actions.includes(dom)) errors.push(lang + ': ' + slug + ' pirate domain forbidden');
      }
      const featured = (actions.match(/class="pick-link pick-link-featured"\s+href="([^"]+)"/) || [])[1] || '';
      const wantPrimary = DRAMA_PRIMARY[lang + '/' + slug] || null;
      if (wantPrimary) {
        if (!featured.includes(wantPrimary)) {
          errors.push(lang + ': ' + slug + ' featured buy link missing -> ' + wantPrimary);
        }
        /* 有按钮的卡片禁止出现别区购买渠道，aff 只能出现在红字里 */
        for (const [k, link] of Object.entries({
          amazon: AMAZON_LINK, us: DRAMA_AMAZON_US,
          jpStar: DRAMA_AMAZON_JP_STAR, jpHeirs: DRAMA_AMAZON_JP_HEIRS,
          apple: APPLE_TV_LINK
        })) {
          if (k !== (wantPrimary === DRAMA_AMAZON_US ? 'us' : wantPrimary === DRAMA_AMAZON_JP_STAR ? 'jpStar' : wantPrimary === DRAMA_AMAZON_JP_HEIRS ? 'jpHeirs' : wantPrimary) && featured.includes(link)) {
            errors.push(lang + ': ' + slug + ' wrong-region buy link -> ' + k);
          }
        }
      } else if (featured) {
        errors.push(lang + ': ' + slug + ' buy button forbidden where no rent/buy channel exists');
      }
      /* 订阅制渠道：按区实查到了才挂，且必须排在 featured 租买按钮与红字 AFF 之上；
         查不到的区一律禁挂，避免「点进去没有这部片」的死链。
         2026-11-25 站长「尽可能补齐」：同一区可并列多个持牌订阅平台，登记值统一按数组处理。 */
      /* 跳过 Netflix 按钮，取非 Netflix 订阅按钮序列作为 DRAMA_SUB 校验锚点（2026-11-24 并存规则）。 */
      const subHrefs = [...actions.matchAll(/class="pick-link pick-link-sub"\s+href="([^"]+)"/g)].map(m => m[1]);
      const subNonNf = subHrefs.filter(h => !h.startsWith(NETFLIX_TITLE_PREFIX));
      const subWants = DRAMA_SUB[lang + '/' + slug] ? [].concat(DRAMA_SUB[lang + '/' + slug]) : null;
      if (subWants) {
        if (!subNonNf.length) errors.push(lang + ': ' + slug + ' subscription button missing');
        subWants.forEach((want, idx) => {
          const got = subNonNf[idx] || '';
          if (!got) {
            errors.push(lang + ': ' + slug + ' subscription button missing -> ' + want.url);
            return;
          }
          if (!got.startsWith(want.url)) {
            errors.push(lang + ': ' + slug + ' subscription link drift -> ' + got);
          }
          if (!SUB_DOMAINS.some(prefix => got.startsWith(prefix))) {
            errors.push(lang + ': ' + slug + ' subscription link outside the licensed-platform allowlist');
          }
          for (const dead of DEAD_SUB_PLATFORMS) {
            if (got.includes(dead)) errors.push(lang + ': ' + slug + ' dead subscription platform -> ' + dead);
          }
          if (!actions.includes(want.label)) {
            errors.push(lang + ': ' + slug + ' subscription label drift -> ' + want.label);
          }
        });
        /* Netflix 按钮可与非 Netflix 订阅按钮并存（2026-11-24 站长：有正版就多挂）；
           非 Netflix 订阅按钮数量必须与登记表一致（同区允许多条，多挂少挂都判红）。 */
        if (subNonNf.length !== subWants.length) {
          errors.push(lang + ': ' + slug + ' non-Netflix subscription button count drift (want ' + subWants.length + ', got ' + subNonNf.length + ')');
        }
        const subAt = actions.indexOf('pick-link-sub');
        const featAt = actions.indexOf('pick-link-featured');
        const redAt = actions.indexOf('pick-netflix-note');
        if (featAt > -1 && subAt > featAt) {
          errors.push(lang + ': ' + slug + ' subscription button must sit above the buy button');
        }
        if (redAt > -1 && subAt > redAt) {
          errors.push(lang + ': ' + slug + ' subscription button must sit above the aff note');
        }
      } else {
        /* 没有非 Netflix 渠道时，只允许该区已核实的 Netflix 按钮，其余订阅按钮禁挂。 */
        const nfCount = (actions.match(/netflix\.com\/title\//g) || []).length;
        const wantNfHere = NETFLIX_TITLE_ID[lang + '/' + slug];
        if (subNonNf.length > 0) {
          errors.push(lang + ': ' + slug + ' subscription button forbidden where the region has no licensed subscription channel');
        }
        if (nfCount > (wantNfHere ? 1 : 0)) {
          errors.push(lang + ': ' + slug + ' Netflix button count drift (got ' + nfCount + ')');
        }
      }
    }

  /* ---------- 2026-11-27 新增电影卡《医生》(닥터, 2013)：四语各按区挂正版渠道 ----------
     渠道实查（2026-11-28）：美区 Prime Video 租/买 + Tubi 免费带广告；
     港区 / 台湾 / 日区为 Prime Video 分区页（同一影片条目，商店按地区结算）；
     韩区 wavve 租赁。本片未见 Netflix 条目 → 四语一律禁挂 Netflix 链接。 */
  {
    const DAKTER_POSTER = 'assets/dakter-poster.jpg';
    const DAKTER_YEAR = '2013';
    const DAKTER_REVIEW = {
      zh: '站长点评：这种电影只有韩国敢拍，人性的丑陋发挥到极致，全程看的心惊肉跳！',
      en: "Webmaster's note: Only Korea dares to make a film like this — human ugliness at its worst, heart-pounding from start to finish.",
      ja: '運営者のメモ：こういう映画を撮れるのは韓国だけだ。人間の醜悪さを極限まで突き詰めて、見る間ずっと息を呑む。',
      ko: '운영자의 한마디: 이런 영화는 한국만 만들 수 있다. 인간의 추악함을 극한까지 밀어붙여, 보는 내내 숨이 막힌다.'
    };
    const DAKTER_LINKS = {
      zh: ['https://www.primevideo.com/-/zh_TW/detail/%E3%83%89%E3%82%AF%E3%82%BF%E3%83%BC/0PX65SCPDHH3DU6GTVCH4438EA',
           'https://www.primevideo.com/-/zh_HK/detail/%E3%83%89%E3%82%AF%E3%82%BF%E3%83%BC/0PX65SCPDHH3DU6GTVCH4438EA'],
      en: ['https://tubitv.com/movies/100008859',
           'https://watch.amazon.com/detail?gti=amzn1.dv.gti.b5d80bce-0867-4453-8b4c-6f315d617142'],
      ja: ['https://www.primevideo.com/-/ja_JP/detail/%E3%83%89%E3%82%AF%E3%82%BF%E3%83%BC/0PX65SCPDHH3DU6GTVCH4438EA'],
      ko: ['https://www.wavve.com/player/movie?movieid=MV_CK01_TCO000011312']
    };
    /* 别区渠道禁入：中文页不许出现美区 / 韩区通道，外文页不许出现港区 / 台区 / 日区通道 */
    const DAKTER_FOREIGN = {
      zh: ['tubitv.com', 'watch.amazon.com', 'wavve.com', 'primevideo.com/-/ja_JP', 'primevideo.com/-/ko_KR'],
      en: ['wavve.com', 'primevideo.com/-/zh_TW', 'primevideo.com/-/zh_HK', 'primevideo.com/-/ja_JP'],
      ja: ['tubitv.com', 'watch.amazon.com', 'wavve.com', 'primevideo.com/-/zh_TW', 'primevideo.com/-/zh_HK'],
      ko: ['tubitv.com', 'watch.amazon.com', 'primevideo.com/-/zh_TW', 'primevideo.com/-/zh_HK', 'primevideo.com/-/ja_JP']
    };
    if (!state.dakterPosterExists) errors.push('dakter: 海报文件缺失 -> ' + DAKTER_POSTER);
    if (!/\.pick-review\s*\{[^}]*border-left:\s*3px solid var\(--accent\)/.test(state.css)) {
      errors.push('css: 站长点评样式缺失（.pick-review 左侧竖线）');
    }
    const dakterPages = [['zh', state.source]].concat(LANGS.map(l => [l, state.pages[l] || '']));
    for (const [lang, page] of dakterPages) {
      const tag = lang + ': ';
      const nodes = extractNodes(page);
      const attrs = extractAttrs(page);
      const actions = nodes['picks.dakter.actions'] || '';
      if (!nodes['picks.dakter.label'] || !nodes['picks.dakter.label'].includes(DAKTER_YEAR)) errors.push(tag + 'dakter 缺 label 年份');
      if (!nodes['picks.dakter.title']) errors.push(tag + 'dakter 缺 title');
      if (!nodes['picks.dakter.desc']) errors.push(tag + 'dakter 缺 desc');
      if (!attrs['picks.dakter.imageAlt']) errors.push(tag + 'dakter 缺 imageAlt');
      if (!nodes['picks.dakter.imageCredit']) errors.push(tag + 'dakter 缺 imageCredit');
      if (!nodes['picks.dakter.note']) errors.push(tag + 'dakter 缺 note');
      const review = nodes['picks.dakter.review'] || '';
      if (review !== DAKTER_REVIEW[lang]) errors.push(tag + 'dakter 站长点评文案漂移 -> ' + review);
      const hrefs = [...actions.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
      const want = DAKTER_LINKS[lang];
      if (hrefs.length !== want.length) errors.push(tag + 'dakter 渠道数量不符（应为 ' + want.length + '，实为 ' + hrefs.length + '）');
      for (const w of want) if (!actions.includes(w)) errors.push(tag + 'dakter 缺渠道链接 -> ' + w);
      for (const f of DAKTER_FOREIGN[lang]) if (actions.includes(f)) errors.push(tag + 'dakter 混入别区渠道 -> ' + f);
      if (/netflix\.com/.test(actions)) errors.push(tag + 'dakter 无 Netflix 授权，不得挂 Netflix 链接');
      for (const dom of FORBIDDEN_PIRATE_DOMAINS) if (actions.includes(dom)) errors.push(tag + 'dakter 盗版域名 -> ' + dom);
      if (!page.includes('dakter-poster.jpg')) errors.push(tag + 'dakter 海报未引用');
    }
  }
  /* 英文区 drama10/11/13 正版按钮写死：链接、文案、位置（红字之前）。 */
  {
    const enNodes = extractNodes(state.pages.en || '');
    for (const [key, value] of Object.entries(DRAMA_SUB_EXTRA)) {
      if (!key.startsWith('en/')) continue;
      const slug = key.slice(3);
      const actions = enNodes['picks.' + slug + '.actions'] || '';
      for (const want of [].concat(value)) {
        if (!actions.includes(want.url)) errors.push('en: ' + slug + ' licensed subscription link missing -> ' + want.url);
        if (!actions.includes(want.label)) errors.push('en: ' + slug + ' licensed subscription label drift -> ' + want.label);
        const subAt = actions.indexOf(want.url);
        const redAt = actions.indexOf('pick-netflix-note');
        if (subAt < 0 || redAt < 0 || subAt > redAt) errors.push('en: ' + slug + ' subscription button must sit above the aff note');
      }
    }
    /* 四区 Netflix 条目 ID / 文案写死（drama6-9 不在 DRAMA_SLUGS，需在此单独断言）。 */
    for (const [key, id] of Object.entries(NETFLIX_TITLE_ID)) {
      const lang = key.slice(0, 2);
      const slug = key.slice(3);
      const nodes = extractNodes(lang === 'zh' ? state.source : (state.pages[lang] || ''));
      const actions = nodes['picks.' + slug + '.actions'] || '';
      if (!actions.includes(NETFLIX_TITLE_PREFIX + id)) errors.push(lang + ': ' + slug + ' Netflix title ID drift -> ' + id);
      if (!actions.includes(NETFLIX_LABEL[lang])) errors.push(lang + ': ' + slug + ' Netflix subscription label drift');
      const nfAt = actions.indexOf(NETFLIX_TITLE_PREFIX + id);
      const redAt = actions.indexOf('pick-netflix-note');
      if (nfAt < 0 || redAt < 0 || nfAt > redAt) errors.push(lang + ': ' + slug + ' Netflix button must sit above the aff note');
    }
    /* 2026-11-24 新增正版订阅按钮专项断言：不在 DRAMA_SLUGS 的卡（drama6/10-13/film）也要锁死。 */
    for (const [key, value] of Object.entries(LICENSED_SUB_EXTRA)) {
      const lang = key.slice(0, 2);
      const slug = key.slice(3);
      const nodes = extractNodes(lang === 'zh' ? state.source : (state.pages[lang] || ''));
      const actions = nodes['picks.' + slug + '.actions'] || '';
      for (const want of [].concat(value)) {
        if (!actions.includes('class="pick-link pick-link-sub" href="' + want.url + '"')) {
          errors.push(lang + ': ' + slug + ' licensed subscription link missing -> ' + want.url);
        }
        if (!actions.includes(want.label)) errors.push(lang + ': ' + slug + ' licensed subscription label drift -> ' + want.label);
        if (!SUB_DOMAINS.some(prefix => want.url.startsWith(prefix))) {
          errors.push(lang + ': ' + slug + ' licensed platform outside allowlist');
        }
        const subAt = actions.indexOf(want.url);
        const redAt = actions.indexOf('pick-netflix-note');
        if (subAt < 0 || redAt < 0 || subAt > redAt) {
          errors.push(lang + ': ' + slug + ' licensed subscription button must sit above the aff note');
        }
      }
      /* 2026-11-27：查不到 Netflix 的卡不挂 aff 入口；有 Netflix 的照旧保留。 */
      const noNfExtra = NO_NF_NOTE[lang + '/' + slug];
      if (noNfExtra) {
        if (actions.includes(AFF_LINK)) errors.push(lang + ': ' + slug + ' 查不到 Netflix，不得挂合租平台入口');
        if (!actions.includes(noNfExtra)) errors.push(lang + ': ' + slug + ' 未见 Netflix 说明缺失');
      } else if (!actions.includes(AFF_LINK)) {
        errors.push(lang + ': ' + slug + ' aff entry must be preserved');
      }
    }
  }

    /* 2026-11-24 查无正版提示四语齐全；视频区不得出现已失效的 Viki 剧集页。 */
  for (const lang of LANGS) {
    const p = state.pages[lang] || '';
    if (!p.includes(SUB_UNAVAILABLE[lang])) errors.push(lang + ': no-licensed-source wording missing');
    for (const dead of DEAD_SUB_PLATFORMS) {
      if (p.includes(dead)) errors.push(lang + ': dead Viki title page still linked -> ' + dead);
    }
  }
  /* 劲舞团四语服务器：zh 国服 / en Steam / ja 台服 / ko 韩服，串区判红。 */
  {
    const zhAct = extractNodes(state.source)['picks.audition.actions'] || '';
    if (!zhAct.includes(AUDITION_SERVER.zh)) errors.push('zh: audition CN server link missing');
    for (const lang of AUDITION_FOREIGN) {
      const p = state.pages[lang] || '';
      const act = extractNodes(p)['picks.audition.actions'] || '';
      if (!act.includes(AUDITION_SERVER[lang])) errors.push(lang + ': audition server link drift -> ' + AUDITION_SERVER[lang]);
      for (const other of ['zh','en','ja','ko']) {
        if (other === lang) continue;
        if (AUDITION_SERVER[other] !== AUDITION_SERVER[lang] && act.includes(AUDITION_SERVER[other])) {
          errors.push(lang + ': audition server leaked from ' + other);
        }
      }
    }
    /* 2026-12-03 站长：台服官网早就给过，中文 note 不许再说「台服现状未核实」。
       停服地区挂台服官网（日服 X-BEAT 2016 关服），台服网址须写明。 */
    const zhNote = extractNodes(state.source)['picks.audition.note'] || '';
    if (/台服.{0,4}未核实|台服现状未核实/.test(zhNote))
      errors.push('zh: audition note still claims Taiwan server unverified');
    if (!zhNote.includes('au.mangot5.com'))
      errors.push('zh: audition note missing confirmed Taiwan server URL');
    if (!/停服地区改挂台服|停服.*挂台服/.test(zhNote))
      errors.push('zh: audition note missing stop-server-falls-back-to-Taiwan rule');
  }
  /* no Chinese body copy left behind */
    for (const marker of CHINESE_MARKERS) {
      if (page.includes(marker)) errors.push(lang + ': untranslated Chinese left in page -> ' + marker);
    }
  }

  /* ---------- 2026-11-29 新增电影卡《寄生虫》(기생충 / Parasite, 2019)：四语按区挂正版渠道 ----------
     渠道实查（2026-11-29）：
     ① Netflix 官方条目 title/81221938 —— 韩区页面 og:title 为「기생충, 지금 시청하세요 | 넷플릭스」，
        日/英/港/台/美页面均 HTTP 200 且 og:title = "Watch Parasite | Netflix"；Netflix 当期在 34 个国家/地区上架
        （含日本、韩国），美区与港台未上架 → 这两页不挂 Netflix 深链，改挂 Google Play（YouTube 电影）数字租购页
        /store/movies/details/Parasite?id=jo7G1ZX3Gik.P（页面内 h1=Parasite、2019、132 minutes、$3.99 租 / $14.99 买）。
     ② 中文源禁 Netflix 深链（站内红线），同样只挂正版租购入口；四语一律不挂合租平台入口
        （本片在港台 Netflix 无条目，nfshare 通道帮不上忙，挂了反而是死路）。
     ③ 海报取自英文维基百科收录的韩国官方院线海报（265×378 原图，按站内 2:3 裁切放大为 500×750），图注写明来源，不假称 TMDB。 */
  {
    const PARASITE_POSTER = 'assets/parasite-poster.jpg';
    const PARASITE_YEAR = '2019';
    const PARASITE_GP = 'https://play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P&hl=en_US&gl=US';
    /* 《寄生虫》的中文页渠道（2026-11-29 终版：站长直接给出台湾三家产品页 URL，逐条验实后采用）：
       ① Hami Video（中华电信）https://hamivideo.hinet.net/product/329722.do —— HTTP 200，
          title「寄生上流 - 線上看 - 電影 - 劇情 | HamiVideo」；影片页写明 2019．韓國．132分鐘．輔12級．
          評分8.6．HD畫質、**發音 韓語**、**下架時間 2033年05月20日**、導演奉俊昊、演員宋康昊/李善均/崔宇植…；
          觀看方式为「訂閱」或「單次付費」，需登入。
       ② MyVideo https://www.myvideo.net.tw/details/0/214106 —— HTTP 200，
          title「寄生上流 線上看-深度品味-電影-MyVideo」；JSON-LD Movie（導演奉俊昊、演員宋康昊…），
          觀看方式为「直接觀看 / 立即訂閱 / 單次付費租借」。
       ③ friDay 影音 https://video.friday.tw/movie/detail/47238 —— HTTP 200，
          title「寄生上流 - 電影 線上看 - friDay影音」；資訊欄 2019 | 韓國 | 每集 132 分鐘 | 分級 輔12級+ |
          導演 奉俊昊 | 演員 宋康昊…，正片時長 02:12:00；觀看方式为「購買方案 / 數位珍藏」。
          **末尾不能带斜杠**：带 / 的 /movie/detail/47238/ 返回 404（校验里有断言）。
       ④ 台湾三家均未公开标注字幕语种 → 中文页只写「字幕语种各平台未公开标注（中文字幕以平台实际为准）」，不宣称。
       ⑤ Netflix 港台（片名《上流寄生族》）未上架、内地暂无片源 → 中文页不挂美区英文版租购；
          LINE TODAY 聚合页的平台徽章点不动（url 为空、无 href、点击零请求）→ 不得当入口挂。 */
    const PARASITE_HAMI = 'https://hamivideo.hinet.net/product/329722.do';
    const PARASITE_MYVIDEO = 'https://www.myvideo.net.tw/details/0/214106';
    const PARASITE_FRIDAY = 'https://video.friday.tw/movie/detail/47238';
    const PARASITE_NF = NETFLIX_TITLE_PREFIX + '81221938';
    const PARASITE_REVIEW = {
      zh: '站长点评：奉俊昊把「穷」和「富」放进同一栋楼里对照，前半段笑着笑着后背发凉。奥斯卡史上第一部非英语片拿下最佳影片，韩国电影是真敢拍。',
      en: "Webmaster's note: Bong puts the poor and the rich in the same building and lets them argue. You laugh for the first hour, then the back of your neck goes cold. The first non-English film ever to win Best Picture — Korean cinema really does dare.",
      ja: '運営者のメモ：ポン・ジョンホは「貧しさ」と「豊かさ」を同じ建物に置いて突き合わせる。前半は笑い、後半は背筋が冷える。アカデミー作品賞史上初の非英語映画。韓国映画は元和気だ。',
      ko: '운영자의 한마디: 봉준호는 가난과 부자가 같은 건물에 살게 놓고 정면으로 밀어붙인다. 앞부분은 웃기다가 어느 순간 등줄기가 서늘해진다. 아카데미 작품상 역대 최초 비영어 영화. 한국 영화는 진짜 용감하다.'
    };
    const PARASITE_DATE = {
      zh: '2019 年 5 月 30 日', en: '2019-05-30', ja: '2019年5月30日', ko: '2019년 5월 30일'
    };
    const PARASITE_RUNTIME = {
      zh: '132 分钟', en: '132 minutes', ja: '全132分', ko: '132분'
    };
    const PARASITE_CREDIT_SRC = {
      zh: '维基百科', en: 'Wikipedia', ja: 'ウィキペディア', ko: '위키백과'
    };
    const PARASITE_FILM_WORD = { zh: '电影', en: 'Film', ja: '映画', ko: '영화' };
    /* 字幕实情必须写在按钮/说明里：Google Play 美区数字租购页明示「Subtitles: English」，
       没有中文字幕 —— 中文页若不写清楚，等于用「正版租购」误导中文观众。 */
    const PARASITE_SUBTITLE_WORD = { zh: '中文字幕', en: 'English subtitles', ja: '字幕', ko: '자막' };
    const PARASITE_LINKS = {
      zh: [PARASITE_HAMI, PARASITE_MYVIDEO, PARASITE_FRIDAY], en: [PARASITE_GP], ja: [PARASITE_NF], ko: [PARASITE_NF]
    };
    /* 别区渠道禁入：Netflix 深链只许出现在日区 / 韩区；美区租购页只许出现在中文页 / 英文页；
       台湾「在哪看」页只许出现在中文页。 */
    const PARASITE_FOREIGN = {
      zh: ['netflix.com', 'watch.amazon.com', 'youtube.com', 'youtu.be', 'primevideo.com', 'tubitv.com', 'tving.com', 'viki.com'],
      en: ['netflix.com', 'watch.amazon.com', 'youtube.com', 'youtu.be', 'primevideo.com', 'tubitv.com', 'tving.com', 'viki.com', 'today.line.me'],
      ja: ['play.google.com', 'watch.amazon.com', 'youtube.com', 'youtu.be', 'primevideo.com', 'tubitv.com', 'tving.com', 'viki.com', 'today.line.me'],
      ko: ['play.google.com', 'watch.amazon.com', 'youtube.com', 'youtu.be', 'primevideo.com', 'tubitv.com', 'tving.com', 'viki.com', 'today.line.me']
    };
    if (!state.parasitePosterExists) errors.push('parasite: 海报文件缺失 -> ' + PARASITE_POSTER);
    const parasitePages = [['zh', state.source]].concat(LANGS.map(l => [l, state.pages[l] || '']));
    for (const [lang, page] of parasitePages) {
      const tag = lang + ': ';
      const nodes = extractNodes(page);
      const attrs = extractAttrs(page);
      const actions = (nodes['picks.parasite.actions'] || '').replace(/&amp;/g, '&');
      const label = nodes['picks.parasite.label'] || '';
      if (!label.includes(PARASITE_YEAR)) errors.push(tag + 'parasite 缺 label 年份');
      if (!label.includes(PARASITE_FILM_WORD[lang])) errors.push(tag + 'parasite label 必须是电影卡');
      if (!nodes['picks.parasite.title']) errors.push(tag + 'parasite 缺 title');
      const desc = nodes['picks.parasite.desc'] || '';
      if (!desc) errors.push(tag + 'parasite 缺 desc');
      if (!desc.includes(PARASITE_DATE[lang])) errors.push(tag + 'parasite 缺上映日期');
      if (!desc.includes(PARASITE_RUNTIME[lang])) errors.push(tag + 'parasite 缺片长');
      const credit = nodes['picks.parasite.imageCredit'] || '';
      if (!credit) errors.push(tag + 'parasite 缺 imageCredit');
      else if (!credit.includes(PARASITE_CREDIT_SRC[lang])) errors.push(tag + 'parasite 图注必须写明维基百科来源');
      if (!nodes['picks.parasite.note']) errors.push(tag + 'parasite 缺 note');
      if (!attrs['picks.parasite.imageAlt']) errors.push(tag + 'parasite 缺 imageAlt');
      const review = nodes['picks.parasite.review'] || '';
      if (review !== PARASITE_REVIEW[lang]) errors.push(tag + 'parasite 站长点评文案漂移 -> ' + review);
      const hrefs = [...actions.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
      const want = PARASITE_LINKS[lang];
      if (hrefs.length !== want.length) errors.push(tag + 'parasite 渠道数量不符（应为 ' + want.length + '，实为 ' + hrefs.length + '）');
      for (const w of want) if (!actions.includes(w)) errors.push(tag + 'parasite 缺渠道链接 -> ' + w);
      for (const f of PARASITE_FOREIGN[lang]) if (actions.includes(f)) errors.push(tag + 'parasite 混入别区渠道 -> ' + f);
      if (lang === 'zh' || lang === 'en') {
        /* 该区 Netflix 未上架 → 禁挂深链、禁挂合租平台入口 */
        if (actions.includes(NETFLIX_TITLE_PREFIX)) errors.push(tag + 'parasite 该区 Netflix 未上架，不得挂 Netflix 深链');
      } else {
        if (!actions.includes(PARASITE_NF)) errors.push(tag + 'parasite 缺 Netflix 条目深链');
        if (!actions.includes(NETFLIX_LABEL[lang])) errors.push(tag + 'parasite Netflix 按钮文案漂移');
      }
      if (actions.includes(AFF_LINK)) errors.push(tag + 'parasite 不得挂合租平台入口');
      if (!actions.includes('pick-netflix-note')) errors.push(tag + 'parasite 缺渠道说明');
      if (!actions.includes(PARASITE_SUBTITLE_WORD[lang])) errors.push(tag + 'parasite 必须写明字幕语言实情');
      if (lang === 'zh' && !actions.includes('中文字幕')) errors.push(tag + 'parasite 必须说明中文字幕的获取方式');
      /* 2026-11-29 港台 IP 实测：Netflix 港台（片名《上流寄生族》）与内地均未上架，
         中文页必须写明「港台未上架」，不能笼统说「按地区上架」。 */
      if (lang === 'zh' && (!actions.includes('港台') || !actions.includes('未上架'))) {
        errors.push(tag + 'parasite 必须写明 Netflix 港台与内地未上架');
      }
      /* 中文页按站内规则「港区 → 台湾」：港区 Netflix 未上架 → 落到台湾三家正版（2026-11-29 逐条验实）。
         中文页不挂美区英文版租购（那是英文页的事），也不挂点不动的聚合页；
         friDay 产品页末尾不能带斜杠（带 / 返回 404）。 */
      if (lang === 'zh') {
        if (!actions.includes('台湾')) errors.push(tag + 'parasite 必须写明台湾正版渠道');
        if (!actions.includes('Hami Video') || !actions.includes('MyVideo') || !actions.includes('friDay 影音')) {
          errors.push(tag + 'parasite 必须写明台湾三家平台名');
        }
        if (!actions.includes('中文字幕')) errors.push(tag + 'parasite 必须说明中文字幕的获取方式');
        if (!actions.includes('台版发行')) errors.push(tag + 'parasite 必须写明台湾三家均为台版发行');
        if (actions.includes('play.google.com')) errors.push(tag + 'parasite 中文页不得挂美区英文版租购入口');
        /* LINE TODAY 聚合页的「播出平台」徽章点不动（url 为空、无 href、点击零请求）→ 不得当入口挂 */
        if (actions.includes('today.line.me')) errors.push(tag + 'parasite 中文页不得挂 LINE TODAY 聚合页（平台徽章不可点）');
        /* friDay 产品页末尾带斜杠会 404 */
        if (actions.includes(PARASITE_FRIDAY + '/')) errors.push(tag + 'parasite friDay 产品页末尾不得带斜杠（会 404）');
      }
      for (const dom of FORBIDDEN_PIRATE_DOMAINS) if (actions.includes(dom)) errors.push(tag + 'parasite 盗版域名 -> ' + dom);
      if (!page.includes('parasite-poster.jpg')) errors.push(tag + 'parasite 海报未引用');
    }
  }
  /* 5. SEO（A+C+D 长尾）：title / description 关键词前置，旧文艺标题不得回退；
     四语各一段合法 JSON-LD，inLanguage / url / 关键词逐语对应；
     sitemap.xml 收录四语 + hreflang，robots.txt 指向 sitemap。 */
  const zhTitle = extractTitle(source);
  if (!zhTitle.includes(SEO_TITLE_KEYWORD.zh)) errors.push('zh: title missing SEO keyword -> ' + SEO_TITLE_KEYWORD.zh);
  if (zhTitle.includes(SEO_STALE_TITLE.zh)) errors.push('zh: stale文艺 title returned');
  if (!(zhAttrs['meta.description'] || '').includes(SEO_DESC_KEYWORD.zh)) {
    errors.push('zh: description missing SEO keyword');
  }
  const zhLd = extractJsonLd(source);
  if (!zhLd || zhLd.__parseError) errors.push('zh: JSON-LD missing or invalid JSON');
  else {
    if (zhLd['@type'] !== 'WebSite') errors.push('zh: JSON-LD @type must be WebSite');
    if (zhLd.inLanguage !== SEO_LD_LANG.zh) errors.push('zh: JSON-LD inLanguage wrong');
    if (zhLd.url !== SITE) errors.push('zh: JSON-LD url wrong');
    if (!JSON.stringify(zhLd).includes(SEO_TITLE_KEYWORD.zh)) errors.push('zh: JSON-LD missing SEO keyword');
  }
  if (!source.includes('<link rel="sitemap" type="application/xml"')) errors.push('zh: sitemap link missing');

  for (const lang of LANGS) {
    const page = pages[lang] || '';
    const attrs = extractAttrs(page);
    const title = extractTitle(page);
    if (!title.includes(SEO_TITLE_KEYWORD[lang])) errors.push(lang + ': title missing SEO keyword -> ' + SEO_TITLE_KEYWORD[lang]);
    if (title.includes(SEO_STALE_TITLE[lang])) errors.push(lang + ': stale文艺 title returned');
    if (!(attrs['meta.description'] || '').includes(SEO_DESC_KEYWORD[lang])) {
      errors.push(lang + ': description missing SEO keyword');
    }
    const ld = extractJsonLd(page);
    if (!ld || ld.__parseError) errors.push(lang + ': JSON-LD missing or invalid JSON');
    else {
      if (ld['@type'] !== 'WebSite') errors.push(lang + ': JSON-LD @type must be WebSite');
      if (ld.inLanguage !== SEO_LD_LANG[lang]) errors.push(lang + ': JSON-LD inLanguage wrong');
      if (ld.url !== SITE + lang + '/') errors.push(lang + ': JSON-LD url wrong');
      if (!JSON.stringify(ld).includes(SEO_TITLE_KEYWORD[lang])) errors.push(lang + ': JSON-LD missing SEO keyword');
    }
    if (!page.includes('<link rel="sitemap" type="application/xml"')) errors.push(lang + ': sitemap link missing');
  }

  const sitemap = state.sitemap || '';
  /* 中文专题页只做中文不翻译：2026-11-25 report/minty/，
     2026-12-02 report/tara/（按站长要求把 T-ara 弹窗改成专题页），
     2026-12-08 report/bolbbalgan4/，2026-12-08 report/stellar/。 */
  const sitemapUrlCount = (sitemap.match(/<url>/g) || []).length;
  if (sitemapUrlCount !== SEO_SITEMAP_URLS.length + 4) {
    errors.push('sitemap: must contain ' + (SEO_SITEMAP_URLS.length + 4) + ' <url> entries (4 languages + 4 report pages)');
  }
  if (!sitemap.includes('<loc>' + SITE + 'report/minty/</loc>')) errors.push('sitemap: missing report page loc -> ' + SITE + 'report/minty/');
  if (!sitemap.includes('<loc>' + SITE + 'report/tara/</loc>')) errors.push('sitemap: missing report page loc -> ' + SITE + 'report/tara/');
  if (!sitemap.includes('<loc>' + SITE + 'report/bolbbalgan4/</loc>')) errors.push('sitemap: missing report page loc -> ' + SITE + 'report/bolbbalgan4/');
  if (!sitemap.includes('<loc>' + SITE + 'report/stellar/</loc>')) errors.push('sitemap: missing report page loc -> ' + SITE + 'report/stellar/');
  for (const url of SEO_SITEMAP_URLS) {
    if (!sitemap.includes('<loc>' + url + '</loc>')) errors.push('sitemap: missing loc -> ' + url);
  }
  for (const hreflang of SEO_HREFLANG) {
    if (!sitemap.includes('hreflang="' + hreflang + '"')) errors.push('sitemap: missing hreflang -> ' + hreflang);
  }
  if (!sitemap.includes('<?xml version="1.0" encoding="UTF-8"?>')) errors.push('sitemap: missing XML declaration');
  const robots = state.robots || '';
  if (!/User-agent:\s*\*/.test(robots)) errors.push('robots.txt: missing User-agent rule');
  if (!robots.includes('Sitemap: ' + SITE + 'sitemap.xml')) errors.push('robots.txt: sitemap directive missing or wrong');

  /* 2026-12-04 站长：仓库改名 why-i-like-korea，旧 slug a-reason-for-korea 必须全站清零。 */
  const OLD_SLUG = 'a-reason-for-korea';
  const slugSites = {
    source: [state.source, state.readme, sitemap, robots],
    reports: [state.reportTara, state.reportBol4, state.reportStellar, fs.existsSync(path.join(ROOT, 'report/minty/index.html'))
      ? fs.readFileSync(path.join(ROOT, 'report/minty/index.html'), 'utf8') : ''],
    generated: LANGS.map(l => state.pages[l] || '').concat([state.source])
  };
  for (const [group, docs] of Object.entries(slugSites)) {
    docs.forEach((doc, i) => {
      if ((doc || '').includes(OLD_SLUG)) errors.push(group + '[' + i + ']: outdated slug ' + OLD_SLUG + ' still present');
    });
  }

  /* ---------- K-POP 小众音乐卡（多卡，按语言平台映射）---------- */
  {
    const zhNodesK = extractNodes(state.source);
    if (!(zhNodesK['picks.headsub'] || '').length) errors.push('zh: picks.headsub（优先推荐韩国小众歌手行）missing');
    for (const lang of LANGS) {
      if (!(extractNodes(state.pages[lang] || '')['picks.headsub'] || '').length) errors.push(lang + ': picks.headsub missing');
    }
    for (const slug of KPOP_SLUGS) {
      const card = state.source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">[\\s\\S]*?<\\/article>'));
      if (!card) { errors.push('zh: kpop card missing -> ' + slug); continue; }
      const zhAct = zhNodesK['picks.' + slug + '.actions'] || '';
      if (!zhAct.includes(KPOP_ZH_LINK[slug])) errors.push('zh: kpop ' + slug + ' 大陆通道链接缺失');
      /* 2026-12-16 站长：catallena 副曲大陆无 MV，四语直挂 YouTube（剥离后检查）。
         crayonpop 副曲《어이 Uh-ee》大陆有 MV（网易云 mv?id=239037），中文页副按钮走网易云、无任何 YouTube，故不在此豁免。 */
      const zhAllowed = slug === 'catallena'
        ? zhAct.replace('https://youtu.be/jxxoq7uqnbU', '')
        : zhAct;
      if (/youtu\.?be|youtube\.com/.test(zhAllowed)) errors.push('zh: kpop ' + slug + ' 中文页禁挂 YouTube');
      if (slug === 'waxsubway') {
        const zhNodesW = zhNodesK;
        if (!/韩国音乐 · 2002/.test(zhNodesW['picks.waxsubway.label'] || ''))
          errors.push('zh: waxsubway 年份须为 2002');
        if (!/2002-07-04/.test(zhNodesW['picks.waxsubway.desc'] || ''))
          errors.push('zh: waxsubway 发行日期须为 2002-07-04');
        if (!/第三张专辑/.test(zhNodesW['picks.waxsubway.desc'] || ''))
          errors.push('zh: waxsubway 简介须写明第三张专辑');
      }
      if (!state.kpopImages[slug]) errors.push('kpop: ' + slug + ' 缩略图不在 assets/');
      if (!assetRefs(state.source).includes(KPOP_IMAGE[slug])) errors.push('zh: kpop ' + slug + ' 缩略图未被引用');
      for (const lang of LANGS) {
        const nodes = extractNodes(state.pages[lang] || '');
        const act = nodes['picks.' + slug + '.actions'] || '';
        const ytNeed2 = KPOP_YT_ID[slug] ? ('youtu.be/' + KPOP_YT_ID[slug]) : KPOP_ZH_LINK[slug];
        if (!act.includes(ytNeed2))
          errors.push(lang + ': kpop ' + slug + (KPOP_YT_ID[slug] ? ' YouTube 链接错误/缺失' : ' B 站链接错误/缺失'));
        if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': kpop ' + slug + ' 大陆链接泄漏进 ' + lang);
        for (const key of ['label', 'title', 'desc', 'actions', 'note', 'imageCredit']) {
          if (!(nodes['picks.' + slug + '.' + key] || '').length) errors.push(lang + ': kpop ' + slug + ' 缺 ' + key);
        }
      }
    }
    /* 站长 2026-11-28：한그루브 用 AI 参与制作，卡片四语都必须写明这一点。
       中文文案在 index.html 源页（zh 字典没有 html 段），所以统一按各语页面节点判定。 */
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
      const nodesHG = extractNodes(page);
      const descHG = nodesHG['picks.hangroove.desc'] || '';
      const noteHG = nodesHG['picks.hangroove.note'] || '';
      if (!descHG.includes(AI_PHRASE[lang])) errors.push(lang + ': hangroove 简介缺少 AI 制作声明');
      if (!noteHG.includes(AI_NOTE[lang])) errors.push(lang + ': hangroove 注释缺少 AI 制作声明');
    }
    /* 2026-12-14：JANGDAN《토끼띠 노래》同为 AI 歌曲，官方频道明示音乐与影像均借助 AI 工具制作，
       四语简介与注释都必须写明，防止被当成普通 K-pop 卡。 */
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
      const nodesJR = extractNodes(page);
      const descJR = nodesJR['picks.jangdanrabbit.desc'] || '';
      const noteJR = nodesJR['picks.jangdanrabbit.note'] || '';
      if (!descJR.includes(AI_PHRASE[lang])) errors.push(lang + ': jangdanrabbit 简介缺少 AI 制作声明');
      if (!noteJR.includes(AI_NOTE[lang])) errors.push(lang + ': jangdanrabbit 注释缺少 AI 制作声明');
    }
  }

  /* ---------- 补齐原仅中文卡（2026-11-24）：10 张卡现四语齐全、均有海报 ----------
     站长指出前一轮把 6 部韩剧 + 4 款端游做成 data-zh-only 纯文字卡且只留中文，
     已全部改为标准两栏海报卡并补四语。不变量：源页无 data-zh-only 残留；
     每张卡的 label/title/desc/imageCredit/imageAlt/actions/note 七键四语齐全；
     四语页面均引用对应海报文件。 */
  const FIXED_SLUGS = ['drama6','drama7','drama8','drama9','drama10','drama11',
    'drama12','drama13','bnb','kart','audition','rbeat','parasite'];
  const FIXED_IMAGE = {
    drama6: 'moon-embracing-sun-poster.jpg', drama7: 'mr-queen-poster.jpg',
    drama8: 'hi-bye-mama-poster.jpg', drama9: 'tyrants-chef-poster.jpg',
    drama10: 'deaths-game-poster.jpg', drama11: 'fight-ghost-poster.jpg',
    drama12: 'beloved-eundong-poster.jpg', drama13: 'dear-my-friends-poster.jpg',
    bnb: 'bnb-poster.jpg', kart: 'kart-poster.jpg',
    audition: 'audition-poster.jpg', rbeat: 'rbeat-poster.jpg',
    parasite: 'parasite-poster.jpg' };
  /* 2026-11-28：BGM 推荐行暂只挂中文区，源页允许出现**元素级** data-zh-only；
     但整卡仍必须四语齐全，卡片上不得出现 data-zh-only。 */
  if (/<article[^>]*\bdata-zh-only\b/.test(state.source.replace(DOKDO_CARD_RE, '')))
    errors.push('zh: 源页仍有 data-zh-only 卡片');
  for (const slug of FIXED_SLUGS) {
    if (!state.source.includes('data-i18n="picks.' + slug + '.label"'))
      errors.push('zh: 补齐卡缺 label 节点 -> ' + slug);
    if (!state.source.includes('src="assets/' + FIXED_IMAGE[slug] + '"'))
      errors.push('zh: 补齐卡缺海报 -> ' + slug);
    for (const key of ['label','title','desc','imageCredit','actions','note','imageAlt']) {
      if (!state.source.includes('picks.' + slug + '.' + key))
        errors.push('zh: 补齐卡缺键 -> ' + slug + '.' + key);
    }
  }
  for (const lang of LANGS) {
    const page = state.pages[lang] || '';
    if (page.includes('data-zh-only')) errors.push(lang + ': 仍有 data-zh-only 标记残留');
    for (const slug of FIXED_SLUGS) {
      if (!page.includes('assets/' + FIXED_IMAGE[slug]))
        errors.push(lang + ': 补齐卡海报未出现在生成页 -> ' + slug);
      for (const key of ['label','title','desc','imageCredit','actions','note']) {
        const val = state.dict[lang].html['picks.' + slug + '.' + key];
        if (!val) errors.push(lang + ': 补齐卡四语缺键 -> ' + slug + '.' + key);
        else if (val && !page.includes(val)) errors.push(lang + ': 补齐卡译文未渲染 -> ' + slug + '.' + key);
      }
      const alt = state.dict[lang].attr['picks.' + slug + '.imageAlt'];
      if (!alt) errors.push(lang + ': 补齐卡四语缺 imageAlt -> ' + slug);
    }
  }

  /* ---------- 2026-11-28：剧集卡 BGM 推荐（按区锁平台，每卡 1~2 首） ----------
     站长 2026-11-28 定的规矩：中文页只挂网易云 / QQ 音乐（其他平台不挂）；
     外文页优先 Spotify，没有才用 YouTube（本次 Spotify 搜索接口在本机不可达，全部落 YouTube）。
     站长指正：一剧不止一首 OST —— 每部剧挂两首（《继承者们》补《咬住下唇》等 12 张卡各加一首）。
     登记表 BGM_PICKS：每张卡挂哪几首 OST（id / 歌名 / 四语说明文案）逐条锁定。
     不变量：① 四语都有同样数量的 BGM 行，且每行必须挂在自己的卡上；
     ② 中文页的 BGM 行只能指向 music.163.com / y.qq.com；
     ③ 外文三页的 BGM 行只能指向 open.spotify.com / youtu.be / youtube.com，且大陆通道不得外溢；
     ④ 全站不得出现 uct2 账号令牌。 */
  const BGM_PICKS = {
    drama9: {
      zh: [{ id: '2738613686', song: '시간을 넘어 너에게로 — 道英', note: '《暴君的厨师》OST Part.1 · 网易云音乐（VIP 单曲）' }, { id: '2740922186', song: '있어줘요 — 许阁', note: '《暴君的厨师》OST Part.2 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '6XToFAM5UTBdWBKqiTUOfT', song: '시간을 넘어 너에게로 — 도영', note: 'Bon Appétit, Your Majesty (2025) OST Part.1 · Spotify' }, { id: '3BFyF2M5Gh3A4X9m5PkKJ5', song: '있어줘요 — 허각', note: 'Bon Appétit, Your Majesty (2025) OST Part.2 · Spotify' }],
      ja: [{ id: '6XToFAM5UTBdWBKqiTUOfT', song: '시간을 넘어 너에게로 — 도영', note: '暴君のシェフ（2025） OST Part.1 · Spotify' }, { id: '3BFyF2M5Gh3A4X9m5PkKJ5', song: '있어줘요 — 허각', note: '暴君のシェフ（2025） OST Part.2 · Spotify' }],
      ko: [{ id: '6XToFAM5UTBdWBKqiTUOfT', song: '시간을 넘어 너에게로 — 도영', note: '폭군의 셰프 (2025) OST Part.1 · Spotify' }, { id: '3BFyF2M5Gh3A4X9m5PkKJ5', song: '있어줘요 — 허각', note: '폭군의 셰프 (2025) OST Part.2 · Spotify' }]
    },
    drama1: {
      zh: [{ id: '2043178599', song: '숨 — 郑承焕', note: '《车贞淑医生》OST Part.3 · 网易云音乐（VIP 单曲）' }, { id: '2047059099', song: '이 밤이 지나면 — 朴敏惠', note: '《车贞淑医生》OST Part.4 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '6XHM5qjDlcJVT1afJZXUId', song: '숨 — 정승환', note: 'Doctor Cha (2023) OST Part.3 · Spotify' }, { id: '3MAQWeovl3g5BGUiu7YJdj', song: '이 밤이 지나면 — 박민혜', note: 'Doctor Cha (2023) OST Part.4 · Spotify' }],
      ja: [{ id: '6XHM5qjDlcJVT1afJZXUId', song: '숨 — 정승환', note: 'ドクター・チャ・ジョンスク（2023） OST Part.3 · Spotify' }, { id: '3MAQWeovl3g5BGUiu7YJdj', song: '이 밤이 지나면 — 박민혜', note: 'ドクター・チャ・ジョンスク（2023） OST Part.4 · Spotify' }],
      ko: [{ id: '6XHM5qjDlcJVT1afJZXUId', song: '숨 — 정승환', note: '닥터 차정숙 (2023) OST Part.3 · Spotify' }, { id: '3MAQWeovl3g5BGUiu7YJdj', song: '이 밤이 지나면 — 박민혜', note: '닥터 차정숙 (2023) OST Part.4 · Spotify' }]
    },
    drama10: {
      zh: [{ id: '2108515847', song: '기적은 없어도 — 徐仁国', note: '《死期将至》OST Part.2 · 网易云音乐（单曲）' }, { id: '2103739607', song: '거짓말인데 — Sondia', note: '《死期将至》OST Part.1 · 网易云音乐（单曲）' }],
      en: [{ id: '1wP0qFg0U9robagWPVZPBT', song: '기적은 없어도 — 서인국', note: 'Death’s Game (2023) OST Part.2 · Spotify' }, { id: '6eOMY5zM4QEaAWstgcs9aR', song: '거짓말인데 — Sondia', note: 'Death’s Game (2023) OST Part.1 · Spotify' }],
      ja: [{ id: '1wP0qFg0U9robagWPVZPBT', song: '기적은 없어도 — 서인국', note: '死期将至（2023） OST Part.2 · Spotify' }, { id: '6eOMY5zM4QEaAWstgcs9aR', song: '거짓말인데 — Sondia', note: '死期将至（2023） OST Part.1 · Spotify' }],
      ko: [{ id: '1wP0qFg0U9robagWPVZPBT', song: '기적은 없어도 — 서인국', note: '이제 내가 죽으면 된다 (2023) OST Part.2 · Spotify' }, { id: '6eOMY5zM4QEaAWstgcs9aR', song: '거짓말인데 — Sondia', note: '이제 내가 죽으면 된다 (2023) OST Part.1 · Spotify' }]
    },
    drama7: {
      zh: [{ id: '1501717991', song: '봉환아（奉焕啊） — Norazo', note: '《哲仁王后》OST Part.1 · 网易云音乐（VIP 单曲）' }, { id: '1806729608', song: '마음이 별이 되어 — 寒星', note: '《哲仁王后》OST Part.2 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '37ikff9Z8MQQGr9GPFbBer', song: '봉환아 — 노라조 (Norazo)', note: 'Mr. Queen (2020) OST Part.1 · Spotify' }, { id: '4IC79FirmwMzklSiYTzowY', song: '마음이 별이 되어 — 장한별', note: 'Mr. Queen (2020) OST Part.2 · Spotify' }],
      ja: [{ id: '37ikff9Z8MQQGr9GPFbBer', song: '봉환아 — 노라조 (Norazo)', note: '哲仁王后（2020） OST Part.1 · Spotify' }, { id: '4IC79FirmwMzklSiYTzowY', song: '마음이 별이 되어 — 장한별', note: '哲仁王后（2020） OST Part.2 · Spotify' }],
      ko: [{ id: '37ikff9Z8MQQGr9GPFbBer', song: '봉환아 — 노라조 (Norazo)', note: '철인왕후 (2020) OST Part.1 · Spotify' }, { id: '4IC79FirmwMzklSiYTzowY', song: '마음이 별이 되어 — 장한별', note: '철인왕후 (2020) OST Part.2 · Spotify' }]
    },
    drama8: {
      zh: [{ id: '1427705631', song: '별처럼 빛나는 시간 — JAMIE', note: '《你好妈妈，再见》OST Part.1 · 网易云音乐（VIP 单曲）' }, { id: '1429356004', song: 'Touch — 김영근', note: '《你好妈妈，再见》OST Part 2 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '0cZe3go7Y9Mo9g4I6Gt0vL', song: '별처럼 빛나는 시간 — 제이미 (JAMIE)', note: 'Hi Bye, Mama! (2020) OST Part.1 · Spotify' }, { id: '5AKbYRrOGh9hUnqJZuF8Yi', song: 'Touch — 김영근', note: 'Hi Bye, Mama! (2020) OST Part 2 · Spotify' }],
      ja: [{ id: '0cZe3go7Y9Mo9g4I6Gt0vL', song: '별처럼 빛나는 시간 — 제이미 (JAMIE)', note: 'ハイ バイ ママ！（2020） OST Part.1 · Spotify' }, { id: '5AKbYRrOGh9hUnqJZuF8Yi', song: 'Touch — 김영근', note: 'ハイ バイ ママ！（2020） OST Part 2 · Spotify' }],
      ko: [{ id: '0cZe3go7Y9Mo9g4I6Gt0vL', song: '별처럼 빛나는 시간 — 제이미 (JAMIE)', note: '하이바이, 마마! (2020) OST Part.1 · Spotify' }, { id: '5AKbYRrOGh9hUnqJZuF8Yi', song: 'Touch — 김영근', note: '하이바이, 마마! (2020) OST Part 2 · Spotify' }]
    },
    drama11: {
      zh: [{ id: '421423448', song: '너만 보여 — 柳智娴', note: '《打架吧鬼神》OST Part.1 · 网易云音乐（VIP 单曲）' }, { id: '423407596', song: '우연한 일들 — 金昭希 / 宋宥彬', note: '《打架吧鬼神》OST Part 3 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '73oIUSqlf2VSdQqxyd7ulp', song: '너만 보여 — 류지현, 김민지', note: 'Let’s Fight, Ghost (2016) OST Part.1 · Spotify' }, { id: '3rsRfgtUKTzwes3qdZXLuI', song: '우연한 일들 — 김소희, 송유빈', note: 'Let’s Fight, Ghost (2016) OST Part 3 · Spotify' }],
      ja: [{ id: '73oIUSqlf2VSdQqxyd7ulp', song: '너만 보여 — 류지현, 김민지', note: '打架吧鬼神（2016） OST Part.1 · Spotify' }, { id: '3rsRfgtUKTzwes3qdZXLuI', song: '우연한 일들 — 김소희, 송유빈', note: '打架吧鬼神（2016） OST Part 3 · Spotify' }],
      ko: [{ id: '73oIUSqlf2VSdQqxyd7ulp', song: '너만 보여 — 류지현, 김민지', note: '싸우자 귀신아 (2016) OST Part.1 · Spotify' }, { id: '3rsRfgtUKTzwes3qdZXLuI', song: '우연한 일들 — 김소희, 송유빈', note: '싸우자 귀신아 (2016) OST Part 3 · Spotify' }]
    },
    drama13: {
      zh: [{ id: '412902448', song: 'Baby Blue — Kevin Oh', note: '《我亲爱的朋友们》OST Part.1 · 网易云音乐（VIP 单曲）' }, { id: '414979313', song: '바람에 머문다 — LYn', note: '《我亲爱的朋友们》OST Part.3 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '5yvv5aWDHV0CwRuGrPScYc', song: 'Baby Blue — 케빈오 (Kevin Oh)', note: 'Dear My Friends (2016) OST Part.1 · Spotify' }, { id: '4CTIVPQYgopNVodsymEB9s', song: '바람에 머문다 — LYn', note: 'Dear My Friends (2016) OST Part.3 · Spotify' }],
      ja: [{ id: '5yvv5aWDHV0CwRuGrPScYc', song: 'Baby Blue — 케빈오 (Kevin Oh)', note: 'ディア マイ フレンズ（2016） OST Part.1 · Spotify' }, { id: '4CTIVPQYgopNVodsymEB9s', song: '바람에 머문다 — LYn', note: 'ディア マイ フレンズ（2016） OST Part.3 · Spotify' }],
      ko: [{ id: '5yvv5aWDHV0CwRuGrPScYc', song: 'Baby Blue — 케빈오 (Kevin Oh)', note: '디어 마이 프렌즈 (2016) OST Part.1 · Spotify' }, { id: '4CTIVPQYgopNVodsymEB9s', song: '바람에 머문다 — LYn', note: '디어 마이 프렌즈 (2016) OST Part.3 · Spotify' }]
    },
    taeyang: {
      zh: [{ id: '26209620', song: '이러지마 제발（请不要这样） — K.Will', note: '《太阳的后裔》OST Part.3 · 网易云音乐（单曲）' }, { id: '404184562', song: 'Everytime — CHEN / Punch', note: '《太阳的后裔》OST Part.2 · 网易云音乐（单曲）' }],
      en: [{ id: '5dh87xGcp4YqDFBc86Mh47', song: 'Please Don’t… (이러지마 제발) — K.Will', note: 'Descendants of the Sun (2016) OST Part.3 · Spotify' }, { id: '1D6lK8qADoErTTLkY4YBfM', song: 'Everytime — CHEN, Punch', note: 'Descendants of the Sun (2016) OST Part.2 · Spotify' }],
      ja: [{ id: '5dh87xGcp4YqDFBc86Mh47', song: '이러지마 제발 (Please Don’t…) — K.Will', note: '太陽の末裔（2016） OST Part.3 · Spotify' }, { id: '1D6lK8qADoErTTLkY4YBfM', song: 'Everytime — CHEN, Punch', note: '太陽の末裔（2016） OST Part.2 · Spotify' }],
      ko: [{ id: '5dh87xGcp4YqDFBc86Mh47', song: '이러지마 제발 — 케이윌 (K.Will)', note: '태양의 후예 (2016) OST Part.3 · Spotify' }, { id: '1D6lK8qADoErTTLkY4YBfM', song: 'Everytime — 첸 (CHEN), 펀치 (Punch)', note: '태양의 후예 (2016) OST Part.2 · Spotify' }]
    },
    drama2: {
      zh: [{ id: '35345403', song: 'Shooting Star — 寒星', note: '《无理的前进》OST Part.2 · 网易云音乐（VIP 单曲）' }, { id: '35090939', song: '거북이 날다 — Jadu', note: '《无理的前进》OST Part.1 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '7ghSdshWczk0tV51cRCHYg', song: 'Shooting Star — 장한별', note: 'Sassy Go Go (2015) OST Part.2 · Spotify' }, { id: '2FdjldlMGPB2RhMosbxoH1', song: '거북이 날다 — Jadu', note: 'Sassy Go Go (2015) OST Part.1 · Spotify' }],
      ja: [{ id: '7ghSdshWczk0tV51cRCHYg', song: 'Shooting Star — 장한별', note: 'チアアップ！（2015） OST Part.2 · Spotify' }, { id: '2FdjldlMGPB2RhMosbxoH1', song: '거북이 날다 — Jadu', note: 'チアアップ！（2015） OST Part.1 · Spotify' }],
      ko: [{ id: '7ghSdshWczk0tV51cRCHYg', song: 'Shooting Star — 장한별', note: '발칙하게 고고 (2015) OST Part.2 · Spotify' }, { id: '2FdjldlMGPB2RhMosbxoH1', song: '거북이 날다 — Jadu', note: '발칙하게 고고 (2015) OST Part.1 · Spotify' }]
    },
    drama12: {
      zh: [{ id: '32451208', song: '내맘이 그래요 — 金泰贤', note: '《亲爱的恩东啊》OST Part.1 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '44MGpqF5SKzc6DyKwxwLRs', song: '내맘이 그래요 — 김태현', note: 'Beloved Eun-dong (2015) OST Part.1 · Spotify' }],
      ja: [{ id: '44MGpqF5SKzc6DyKwxwLRs', song: '내맘이 그래요 — 김태현', note: '愛するウンドンよ（2015） OST Part.1 · Spotify' }],
      ko: [{ id: '44MGpqF5SKzc6DyKwxwLRs', song: '내맘이 그래요 — 김태현', note: '사랑하는 은동아 (2015) OST Part.1 · Spotify' }]
    },
    drama3: {
      zh: [{ id: '28228208', song: '안녕 — 孝琳', note: '《来自星星的你》OST Part.4 · 网易云音乐（VIP 单曲）' }, { id: '28242975', song: '너의 모든 순간 — 成始璄', note: '《来自星星的你》OST Part.7 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '6kleo1byVFf0ARMX6lgAmY', song: '안녕 — 효린', note: 'My Love from the Star (2013) OST Part.4 · Spotify' }, { id: '6piGysTzX1hCj2l0mygEl9', song: '너의 모든 순간 — 성시cery', note: 'My Love from the Star (2013) OST Part.7 · Spotify' }],
      ja: [{ id: '6kleo1byVFf0ARMX6lgAmY', song: '안녕 — 효린', note: '星から来たあなた（2013） OST Part.4 · Spotify' }, { id: '6piGysTzX1hCj2l0mygEl9', song: '너의 모든 순간 — 성시cery', note: '星から来たあなた（2013） OST Part.7 · Spotify' }],
      ko: [{ id: '6kleo1byVFf0ARMX6lgAmY', song: '안녕 — 효린', note: '별에서 온 그대 (2013) OST Part.4 · Spotify' }, { id: '6piGysTzX1hCj2l0mygEl9', song: '너의 모든 순간 — 성시cery', note: '별에서 온 그대 (2013) OST Part.7 · Spotify' }]
    },
    drama14: {
      zh: [{ id: '27901889', song: '가시사랑 — 4MEN', note: '《奇皇后》OST Part.1 · 网易云音乐（VIP 单曲）' }, { id: '28095030', song: '사랑합니다 — 金俊秀', note: '《奇皇后》OST Part.3 · 网易云音乐（VIP 单曲）' }],
      en: [{ id: '4MMaRACZcnpFwAwYB4ig1O', song: '가시사랑 — 4MEN', note: 'Empress Ki (2013) OST Part.1 · Spotify' }, { id: '1RAIv07o9lwcXdJ8PNvkwX', song: '사랑합니다 — XIA (준수)', note: 'Empress Ki (2013) OST Part.3 · Spotify' }],
      ja: [{ id: '4MMaRACZcnpFwAwYB4ig1O', song: '가시사랑 — 4MEN', note: '奇皇后（2013） OST Part.1 · Spotify' }, { id: '1RAIv07o9lwcXdJ8PNvkwX', song: '사랑합니다 — XIA (준수)', note: '奇皇后（2013） OST Part.3 · Spotify' }],
      ko: [{ id: '4MMaRACZcnpFwAwYB4ig1O', song: '가시사랑 — 4MEN', note: '기황후 (2013) OST Part.1 · Spotify' }, { id: '1RAIv07o9lwcXdJ8PNvkwX', song: '사랑합니다 — XIA (준수)', note: '기황후 (2013) OST Part.3 · Spotify' }]
    },
    drama4: {
      zh: [{ id: '1476000538', song: 'My Wish — 朴正炫', note: '《继承者们》OST Part.8 · 李敏镐×朴信惠 爱情主题曲 · 网易云音乐（VIP 单曲）' }, { id: '27906297', song: '아랫입술 물고 — eSNa', note: '《继承者们》OST Part 4 · 网易云音乐（单曲）' }],
      en: [{ id: '4J0mMAKK994EjxpcCVZvnk', song: '마음으로만 — 박정현 (Lena Park)', note: 'The Heirs (2013) OST Part.8 · Spotify' }, { id: '5GjLup2bAx63OXDNgdmaV4', song: '아랫입술 물고 — eSNa', note: 'The Heirs (2013) OST Part 4 · Spotify' }],
      ja: [{ id: '4J0mMAKK994EjxpcCVZvnk', song: '마음으로만 — 박정현 (Lena Park)', note: '相続者たち（2013） OST Part.8 · Spotify' }, { id: '5GjLup2bAx63OXDNgdmaV4', song: '아랫입술 물고 — eSNa', note: '相続者たち（2013） OST Part 4 · Spotify' }],
      ko: [{ id: '4J0mMAKK994EjxpcCVZvnk', song: '마음으로만 — 박정현 (Lena Park)', note: '상속자들 (2013) OST Part.8 · Spotify' }, { id: '5GjLup2bAx63OXDNgdmaV4', song: '아랫입술 물고 — eSNa', note: '상속자들 (2013) OST Part 4 · Spotify' }]
    },
    drama6: {
      zh: [{ id: '5350321', song: '시간을 거슬러 — LYn', note: '《拥抱太阳的月亮》OST Part.2 · 网易云音乐（单曲）' }, { id: '527806269', song: '달빛이 지고 — 임세주', note: '《拥抱太阳的月亮》OST Part 1 · 网易云音乐（单曲）' }],
      en: [{ id: '2EsS9BRINN9NjuhykzV69F', song: '시간을 거슬러 — 린 (LYn)', note: 'The Moon Embracing the Sun (2011–2012) OST Part.2 · Spotify' }, { id: '0Pyuesv3fs8SKImumeWhMV', song: '달빛이 지고 — 해오라 (임세주)', note: 'The Moon Embracing the Sun (2011–2012) OST Part 1 · Spotify' }],
      ja: [{ id: '2EsS9BRINN9NjuhykzV69F', song: '시간을 거슬러 — 린 (LYn)', note: '太陽を抱く月（2011–2012） OST Part.2 · Spotify' }, { id: '0Pyuesv3fs8SKImumeWhMV', song: '달빛이 지고 — 해오라 (임세주)', note: '太陽を抱く月（2011–2012） OST Part 1 · Spotify' }],
      ko: [{ id: '2EsS9BRINN9NjuhykzV69F', song: '시간을 거슬러 — 린 (LYn)', note: '해를 품은 달 (2011–2012) OST Part.2 · Spotify' }, { id: '0Pyuesv3fs8SKImumeWhMV', song: '달빛이 지고 — 해오라 (임세주)', note: '해를 품은 달 (2011–2012) OST Part 1 · Spotify' }]
    },
    drama5: {
      zh: [{ id: '5413443', song: '오나라 I（呼唤）— 김지현', note: '《大长今》OST 主题曲 · 网易云音乐（单曲）' },
            { id: '5413431', song: '하망연(何茫然) — Alessandro Safina', note: '《大长今》OST 原声配乐 · 网易云音乐（单曲）' }],
      en: [{ id: '1ApELK6QJE8mm4m0XEXa5T', song: '오나라 I (Onara) — 김지현', note: 'Jewel in the Palace (2003) OST theme song · Spotify' },
            { id: '2atA68wX4Yi1UtbzMKxQNN', song: 'Hamangyeon (何茫然) — Alessandro Safina', note: 'Jewel in the Palace (2003) OST score · Spotify' }],
      ja: [{ id: '1ApELK6QJE8mm4m0XEXa5T', song: '오나라 I (Onara) — 김지현', note: '宮廷女官チャングムの誓い（2003）OST テーマソング · Spotify' },
            { id: '2atA68wX4Yi1UtbzMKxQNN', song: 'Hamangyeon (何茫然) — Alessandro Safina', note: '宮廷女官チャングムの誓い（2003）OST スコア · Spotify' }],
      ko: [{ id: '1ApELK6QJE8mm4m0XEXa5T', song: '오나라 I (Onara) — 김지현', note: '대장금 (2003) OST 테마송 · Spotify' },
            { id: '2atA68wX4Yi1UtbzMKxQNN', song: 'Hamangyeon (何茫然) — Alessandro Safina', note: '대장금 (2003) OST 스코어 · Spotify' }]
    }
  };
  const bgmSlugs = Object.keys(BGM_PICKS);
  const bgmKey = (slug, i) => 'picks.' + slug + '.bgm' + (i ? '2' : '');
  const bgmBlockOf = (html, slug, i) => (html.match(new RegExp('data-i18n="' + bgmKey(slug, i) + '"[^>]*>([\\s\\S]*?)<\\/p>')) || [])[1] || '';
  let bgmTotal = 0;
  for (const slug of bgmSlugs) {
    const card = (state.source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">[\\s\\S]*?<\\/article>')) || [])[0] || '';
    const n = BGM_PICKS[slug].zh.length;
    bgmTotal += n;
    for (let i = 0; i < n; i++) {
      const zw = BGM_PICKS[slug].zh[i];
      const zhBlock = bgmBlockOf(card, slug, i);
      if (!zhBlock) { errors.push('zh: ' + slug + ' 缺 BGM 推荐行 ' + (i + 1)); continue; }
      if (!zhBlock.includes('music.163.com/song?id=' + zw.id) && !zhBlock.includes('y.qq.com')) errors.push('zh: ' + slug + ' BGM 链接错误 -> ' + zw.id);
      if (!zhBlock.includes(zw.song)) errors.push('zh: ' + slug + ' BGM 歌名/歌手漂移');
      if (!zhBlock.includes(zw.note)) errors.push('zh: ' + slug + ' BGM 说明文案漂移');
      const zhHref = (zhBlock.match(/href="([^"]+)"/) || [])[1] || '';
      if (!/music\.163\.com|y\.qq\.com/.test(zhHref)) errors.push('zh: ' + slug + ' BGM 行只能挂网易云/QQ');
      for (const lang of LANGS) {
        const want = BGM_PICKS[slug][lang][i];
        const block = bgmBlockOf(state.pages[lang] || '', slug, i);
        if (!block) { errors.push(lang + ': ' + slug + ' 缺 BGM 推荐行 ' + (i + 1)); continue; }
        if (!block.includes('youtu.be/' + want.id) && !block.includes('open.spotify.com/track/' + want.id)) errors.push(lang + ': ' + slug + ' BGM 链接错误 -> ' + want.id);
        if (!block.includes(want.song)) errors.push(lang + ': ' + slug + ' BGM 歌名/歌手漂移');
        if (!block.includes(want.note)) errors.push(lang + ': ' + slug + ' BGM 说明文案漂移');
        const href = (block.match(/href="([^"]+)"/) || [])[1] || '';
        if (!/open\.spotify\.com|youtu\.be|youtube\.com/.test(href)) errors.push(lang + ': ' + slug + ' BGM 行只能挂 Spotify/YouTube');
        if (/music\.163\.com|y\.qq\.com/.test(block)) errors.push(lang + ': ' + slug + ' 大陆通道不得外溢到外文页');
      }
    }
  }
  const zhBgmCount = (state.source.match(/<p class="pick-bgm"/g) || []).length;
  if (zhBgmCount !== bgmTotal) errors.push('zh: BGM 推荐行数量应为 ' + bgmTotal + '，实际 ' + zhBgmCount);
  for (const lang of LANGS) {
    const n = (state.pages[lang] || '').match(/<p class="pick-bgm"/g) || [];
    if (n.length !== bgmTotal) errors.push(lang + ': BGM 推荐行数量应为 ' + bgmTotal + '，实际 ' + n.length);
  }
  for (const p of [state.source, ...LANGS.map(l => state.pages[l] || '')]) {
    if (/uct2=/.test(p)) errors.push('音乐链接带 uct2 账号令牌，必须脱敏');
  }



  /* ---------- 2026-11-24 站长写死规则：三区按上映时间降序 + 搜索框分区 + 导航锚点 ---------- */
  if (!state.source.includes('<a href="#picks-dramas" data-i18n="nav.picks.drama">'))
    errors.push('zh: nav drama anchor must point to #picks-dramas');
  if (/<a href="#picks" data-i18n="nav\.picks\.drama"/.test(state.source))
    errors.push('zh: nav drama still points to #picks (whole section)');
  for (const lang of LANGS) {
    const p = state.pages[lang] || '';
    if (/<a href="#picks"[^>]*data-i18n="nav\.picks\.drama"/.test(p))
      errors.push(lang + ': nav drama anchor drifted to #picks');
    if (!/<a href="#picks-dramas"[^>]*data-i18n="nav\.picks\.drama"/.test(p))
      errors.push(lang + ': nav drama anchor #picks-dramas missing');
  }
  /* 搜索框：端游/手游各一个、只搜自己容器；旧 searchGame 不得残留 */
  for (const p of [state.source, ...LANGS.map(l => state.pages[l] || '')]) {
    if (p.includes('searchGame')) errors.push('search: legacy searchGame box still present');
  }
  for (const [box, grid, subhead] of [['searchPC','picks-pc-games','nav.picks.game.pc'],
                                      ['searchMobile','picks-mobile-games','nav.picks.game.mobile']]) {
    if (!state.source.includes('id="' + box + '"')) errors.push('search: ' + box + ' input missing');
    if (!state.source.includes('data-i18n-placeholder="picks.search.' + (box === 'searchPC' ? 'pc' : 'mobile') + '.ph"'))
      errors.push('search: ' + box + ' placeholder key missing');
    for (const lang of LANGS) {
      const p = state.pages[lang] || '';
      if (!p.includes('id="' + box + '"')) errors.push(lang + ': ' + box + ' input missing');
      if (!p.includes('data-i18n="' + subhead + '"')) errors.push(lang + ': ' + subhead + ' subhead missing');
    }
  }
  const appJs = state.appJs || '';
  if (!appJs.includes("{ box: 'searchPC', containers: ['picks-pc-games'] }"))
    errors.push('app.js: searchPC must scope to picks-pc-games only');
  if (!appJs.includes("{ box: 'searchMobile', containers: ['picks-mobile-games'] }"))
    errors.push('app.js: searchMobile must scope to picks-mobile-games only');
  if (/searchGame/.test(appJs)) errors.push('app.js: legacy searchGame scope still present');
  /* 站长 2026-12-01 硬要求：全站不做自动展开，且不做任何「全部展开」总开关按钮。
     歌词初始态只由 HTML 决定（无 open = 收起），脚本不得强制改；
     展开/收起一律由用户手动点击单个折叠项。 */
  if (/<details class="lyrics-block"[^>]*\bopen\b/.test(state.source))
    errors.push('zh: 歌词块不得带 open 属性（默认必须折叠）');
  if (/d\.open\s*=\s*false/.test(appJs))
    errors.push('app.js: 不得用脚本强制折叠歌词（自动行为须移除）');

  /* 站长 2026-12-01 再明确：不要「全部展开」这类按钮，保持默认不展开即可。
     总开关按钮/逻辑/i18n 文案一律不得出现（四语页 + 中文源 + app.js + css）。 */
  if (/expand-all-toggle/.test(state.source)) errors.push('zh: 不得存在「全部展开」总开关按钮');
  if (/expandAll|expand-all-toggle/.test(appJs)) errors.push('app.js: 不得存在总开关逻辑');
  if (/expand-all-toggle|expandAll/.test(state.css)) errors.push('css: 不得存在总开关样式');
  if (/expandAll/.test(JSON.stringify(state.dict))) errors.push('i18n: 不得存在总开关文案');
  if (/\.reveal\.pending|\.is-visible|IntersectionObserver|2500/.test(appJs))
    errors.push('app.js: 滚动显现自动动画须移除');
  if (/\.js \.reveal\.pending|\.js \.reveal\.is-visible/.test(state.css))
    errors.push('css: 滚动显现自动动画须移除');
  for (const lang of LANGS) {
    const p = pages[lang] || '';
    if (/expand-all-toggle|expandAll/.test(p)) errors.push(lang + ': 外文页不得残留总开关按钮或文案');
  }
  /* 图片内容锁：田园日记与 Day By Day 的缩略图曾放反（2026-12-01 站长点名），
     用 md5 锁死每张图对应正确视频；只换文件名不换内容也会被判红。 */
  const KPOP_IMAGE_MD5 = {
    jeonwondiary: '33c48a9a62d5306e506d2d289f9a0bfe',
    daybyday: 'f75b6ebb82e942468d611a672eff85b0'
  };
  for (const slug of Object.keys(KPOP_IMAGE_MD5)) {
    if (state.kpopImageMd5[slug] !== KPOP_IMAGE_MD5[slug])
      errors.push('kpop: ' + slug + ' 封面内容与视频不匹配（md5 锁）');
  }
  /* 2026-12-04 站长「本地图片缓存加载慢」：全站图片走 WebP + JPG 兜底，
     decoding=async 不阻塞渲染。三处锁定：每张 img 都有 picture 源、每张都异步解码、
     WebP 实体文件齐全；任一回退都要判红（见 self-test 注入）。 */
  const imgTotal = (state.source.match(/<img\b/g) || []).length;
  const webpSrcTotal = (state.source.match(/<picture><source type="image\/webp" srcset="assets\/[^"]+\.webp">/g) || []).length;
  const asyncDecTotal = (state.source.match(/decoding="async"/g) || []).length;
  if (!imgTotal) errors.push('img: source has no images');
  if (webpSrcTotal !== imgTotal)
    errors.push('img: WebP source missing on some images (' + webpSrcTotal + '/' + imgTotal + ')');
  if (asyncDecTotal !== imgTotal)
    errors.push('img: decoding=async missing on some images (' + asyncDecTotal + '/' + imgTotal + ')');
  if (state.webpImageCount < imgTotal)
    errors.push('assets: WebP files missing (' + state.webpImageCount + '/' + imgTotal + ')');
  /* 2026-12-09 站长：大陆直连图片几乎不加载，整站图片重编码压缩（长边<=900 / JPG q82 / WebP q66）。
     总量上限锁死，回潮到未压缩的 10MB+ 要判红（压缩后约 7.2MB，留余量设 9MB）。 */
  if (state.imageTotalBytes > 9 * 1024 * 1024)
    errors.push('assets: images too large (' + Math.round(state.imageTotalBytes / 1048576 * 100) / 100 +
                'MB > 9MB) — mainland China direct connection will not load them; re-encode long-edge<=900');
  for (const lang of ['en', 'ja', 'ko']) {
    const page = state.pages[lang] || '';
    const pImg = (page.match(/<img\b/g) || []).length;
    const pWebp = (page.match(/<source type="image\/webp" srcset="\.\.\/assets\/[^"]+\.webp">/g) || []).length;
    if (pImg && pWebp !== pImg) errors.push(lang + ': WebP source missing on some images (' + pWebp + '/' + pImg + ')');
  }
  /* 三区降序：按 label 节点出现顺序取 slug，逐年比对 year[prev] > year[cur] */
  function checkDescending(page, grid, rule, tag) {
    const gi = page.indexOf('id="' + grid + '"');
    if (gi < 0) { errors.push(tag + ': grid ' + grid + ' missing'); return; }
    /* 站长 2026-12-07 写死规则：分区内每一张卡都必须在 order 里，
       顺序逐字一致；新增卡漏进 order 也算漂移（过去漏掉 Rooftop / KCM 才没拦住）。 */
    const endMark = rule.end ? (rule.end.charAt(0) === '<' ? rule.end : 'id="' + rule.end + '"') : '';
    const ei = endMark ? page.indexOf(endMark, gi + 1) : -1;
    const after = ei > gi ? page.slice(gi, ei) : page.slice(gi);
    const found = [...after.matchAll(/data-i18n="picks\.([a-z0-9]+)\.label"/g)].map(m => m[1]);
    if (new Set(found).size !== found.length)
      errors.push(tag + ': ' + grid + ' duplicate card slug -> ' + found.join(','));
    if (found.length !== rule.order.length || found.some((s, i) => s !== rule.order[i])) {
      errors.push(tag + ': ' + grid + ' card set/order drift -> ' + found.join(','));
      return;
    }
    for (let i = 1; i < found.length; i++) {
      const prev = found[i-1], cur = found[i];
      if (!(rule.year[prev] >= rule.year[cur]))
        errors.push(tag + ': ' + grid + ' year not descending at ' + prev + '(' + rule.year[prev] + ') -> ' + cur + '(' + rule.year[cur] + ')');
    }
    if (rule.date) {
      for (let i = 1; i < found.length; i++) {
        const prev = found[i-1], cur = found[i];
        if (rule.date[prev] && rule.date[cur] && !(rule.date[prev] >= rule.date[cur]))
          errors.push(tag + ': ' + grid + ' release date not descending at ' + prev + '(' + rule.date[prev] + ') -> ' + cur + '(' + rule.date[cur] + ')');
      }
    }
    for (const slug of rule.order) {
      const ly = rule.year[slug];
      if (!new RegExp('picks\.' + slug + '\.label"[^>]*>[^<]*' + ly).test(page))
        errors.push(tag + ': ' + slug + ' label missing year ' + ly);
    }
  }
  checkDescending(state.source, 'picks-dramas', SORT_RULES.drama, 'zh');
  checkDescending(state.source, 'picks-kpop', SORT_RULES.music, 'zh');
  checkDescending(state.source, 'picks-pc-games', SORT_RULES.pc, 'zh');
  checkDescending(state.source, 'picks-mobile-games', SORT_RULES.mobile, 'zh');
  for (const lang of LANGS) {
    const p = state.pages[lang] || '';
    checkDescending(p, 'picks-dramas', SORT_RULES.drama, lang);
    checkDescending(p, 'picks-kpop', SORT_RULES.music, lang);
    checkDescending(p, 'picks-pc-games', SORT_RULES.pc, lang);
    checkDescending(p, 'picks-mobile-games', SORT_RULES.mobile, lang);
  }  /* ---------- 2026-11-24 新增两歌：임효라《미스코리아》+ Stellar《공부하세요》 ----------
     站长明确：前者无 MV，中文只能挂 QQ 歌曲页；三语挂指定 YouTube 现场演出。
     歌名易混李孝利 → 四语必须写明「不是李孝利」。后者按 2013-07-11 精确发行日排。
     两条都不给任何北韩相关资源线索。 */
  {
    const newSlugs = ['misskorea','study','aileenono','apinknono','losingmymind','twopmtiktok','notasingleday','imcoming'];
    const zhNewNodes = extractNodes(state.source);
    for (const slug of newSlugs) {
      const card = state.source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">([\\s\\S]*?)<\\/article>'));
      if (!card) { errors.push('zh: new music card missing -> ' + slug); continue; }
      const body = card[1];
      if (!body.includes('<div class="pick-poster-row">') ||
          !/class="pick-image pick-image-poster(?: poster-tall)?"/.test(body) ||
          /pick-poster-row-feature|pick-card-feature|pick-figure-still/.test(body))
        errors.push('zh: ' + slug + ' new card must use standard poster layout');
      if (!assetRefs(state.source).includes(KPOP_IMAGE[slug])) errors.push('zh: ' + slug + ' new poster not referenced');
      if (!state.kpopImages[slug]) errors.push('music: ' + slug + ' poster file missing');
      for (const key of ['label','title','desc','actions','note','imageCredit']) {
        if (!(zhNewNodes['picks.' + slug + '.' + key] || '').length)
          errors.push('zh: new song missing key -> ' + slug + '.' + key);
      }
      for (const lang of LANGS) {
        const p = state.pages[lang] || '';
        const nd = extractNodes(p);
        for (const key of ['label','title','desc','actions','note','imageCredit']) {
          const v = state.dict[lang].html['picks.' + slug + '.' + key];
          if (!v) errors.push(lang + ': new song key missing -> ' + slug + '.' + key);
          else if (!(nd['picks.' + slug + '.' + key] || '').includes(v))
            errors.push(lang + ': new song text not rendered -> ' + slug + '.' + key);
        }
        const alt = state.dict[lang].attr['picks.' + slug + '.imageAlt'];
        if (!alt || !p.includes(alt)) errors.push(lang + ': new song imageAlt missing -> ' + slug);
      }
    }
    const zhMiss = zhNewNodes['picks.misskorea.actions'] || '';
    if (!zhMiss.includes('i.y.qq.com/v8/playsong.html?songid=204137216'))
      errors.push('zh: misskorea must link QQ song page');
    if (/youtu\.?be|youtube\.com/.test(zhMiss)) errors.push('zh: misskorea actions must not carry YouTube');
    if (!/QQ 音乐只有歌曲页/.test(zhNewNodes['picks.misskorea.note'] || ''))
      errors.push('zh: misskorea must state QQ Music has no MV');
    for (const lang of LANGS) {
      const act = extractNodes(state.pages[lang] || '')['picks.misskorea.actions'] || '';
      if (!act.includes('https://youtu.be/iB0FLshLbLk')) errors.push(lang + ': misskorea YouTube link wrong');
      if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': misskorea mainland link leaked');
    }
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
      if (!page.replace(/<[^>]+>/g, ' ').includes(MUSIC_DISAMBIG[lang]))
        errors.push(lang + ': misskorea lost the not-Lee-Hyori disambiguation');
    }
    for (const slug of Object.keys(MUSIC_DATE_TEXT)) {
      for (const lang of ['zh', ...LANGS]) {
        const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
        if (!page.includes(MUSIC_DATE_TEXT[slug]))
          errors.push(lang + ': ' + slug + ' exact release date ' + MUSIC_DATE_TEXT[slug] + ' missing');
      }
    }
  /* 2027-01-01 站长指令：全站视频/音乐/游戏卡片统一标注首发日期（链游平台仅标上线年份）。
     每张卡片的 pick-release-date 行与四语译文都必须锁住同一日期，漏标/错标即判红。 */
  {
    const dateNodes = extractNodes(state.source);
    const slugs = Object.keys(RELEASE_DATE);
    for (const slug of slugs) {
      const key = "picks." + slug + ".releaseDate";
      const info = RELEASE_DATE[slug];
      const d = info.date;
      const zh = dateNodes[key] || "";
      const zhToken = info.kind === "platform" ? d + " 年"
        : (d.length === 4 ? d + " 年" : (d.length === 7 ? d.slice(0,4) + " 年 " + Number(d.slice(5,7)) + " 月" : d));
      if (!zh.includes(zhToken)) errors.push("zh: " + slug + " release date line wrong -> " + zh);
      for (const lang of LANGS) {
        const nodes = extractNodes(state.pages[lang] || "");
        const line = nodes[key] || "";
        const token = (d.length === 10) ? d : d.slice(0,4);
        if (!line.includes(token)) errors.push(lang + ": " + slug + " release date line missing " + token);
      }
    }
    for (const lang of ["zh", ...LANGS]) {
      const page = lang === "zh" ? state.source : (state.pages[lang] || "");
      const n = (page.match(/class="pick-release-date"/g) || []).length;
      if (n !== slugs.length) errors.push(lang + ": pick-release-date count " + n + " != " + slugs.length);
    }
  }
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
      /* 仅豁免站长逐字指定的《采访》韩文备注第二段，其它位置仍禁 DPRK 资源词。 */
      const checked = lang === 'ko' ? page.split(THE_INTERVIEW_KR_NOTE_2).join('') : page;
      for (const token of FORBIDDEN_DPRK) {
        if (checked.includes(token)) errors.push(lang + ': forbidden DPRK resource token -> ' + token);
      }
    }
  }

  /* 2026-12-24 重做《采访（刺杀金正恩）》：按 README 细则逐区实查（HK/US/JP/KR），
     四页一律禁 netflix.com 直链、Netflix 只留红字 AFF；订阅按钮只挂非 Netflix 平台；
     备注写明美国电影非南韩。 */
  {
    const NO_SOLO = { zh: '这是美国电影，不是南韩', en: 'American film, not a South Korean one',
      ja: 'アメリカ映画であり、韓国映画ではありません', ko: '미국 영화이며 한국 영화가 아닙니다' };
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? source : (pages[lang] || '');
      if (page.includes('picks-exception') || page.includes('不是韩国的 · 一个例外'))
        errors.push(lang + ': 禁止单独开「不是韩国的 · 一个例外」区块，须写进视频区常规卡');
      const nodes = extractNodes(page);
      const act = nodes['picks.theinterview.actions'] || '';
      const note = nodes['picks.theinterview.note'] || '';
      const subs = [...act.matchAll(/class="pick-link pick-link-sub"\s+href="([^"]+)"/g)].map(m => m[1]);
      const features = [...act.matchAll(/class="pick-link pick-link-featured"\s+href="([^"]+)"/g)].map(m => m[1]);
      const secondaries = [...act.matchAll(/class="pick-link pick-link-secondary"\s+href="([^"]+)"/g)].map(m => m[1]);
      if (act.includes('netflix.com')) errors.push(lang + ': theinterview 四页禁 netflix.com 直链');
      if (!act.includes('pick-netflix-note') || !act.includes(DRAMA_NOTE[lang]) || !act.includes(AFF_LINK))
        errors.push(lang + ': theinterview 须保留红字 AFF 说明');
      if (THE_INTERVIEW_NOTE_EXTRA[lang] && !act.includes(THE_INTERVIEW_NOTE_EXTRA[lang]))
        errors.push(lang + ': theinterview 缺本区实查渠道说明');
      if (subs.length) {
        const subAt = act.indexOf('pick-link-sub');
        const buyAt = Math.min(...[act.indexOf('pick-link-featured'), act.indexOf('pick-link-secondary')].filter(x => x >= 0));
        const redAt = act.indexOf('pick-netflix-note');
        if ((buyAt >= 0 && subAt > buyAt) || subAt > redAt)
          errors.push(lang + ': theinterview 订阅按钮须在租买按钮与红字 AFF 之上');
      }
      if (lang === 'zh') {
        /* 港区 aff 保留；JustWatch HK / Google Play / YouTube / Apple TV 均无租买渠道。 */
        if (features.length !== 1 || features[0] !== AFF_LINK)
          errors.push('zh: theinterview 须保留港区 aff 主按钮');
        if (!act.includes('aff-label-long') || !act.includes('aff-label-short'))
          errors.push('zh: theinterview 缺港区合租按钮长短标签');
        if (subs.length || secondaries.length)
          errors.push('zh: theinterview 港区查无本地租买/订阅渠道，禁挂按钮');
      } else if (lang === 'en') {
        /* 美区 4 条官方租买商品页 + 1 条非 Netflix 订阅（Sony Pictures Core Amazon Channel）。 */
        if (subs.length !== 1 || subs[0] !== THE_INTERVIEW_PRIME_US
            || !act.includes('Sony Pictures Core Amazon Channel (subscription)'))
          errors.push('en: theinterview 订阅按钮须挂非 Netflix 的 Sony Pictures Core Amazon Channel');
        if (features.length !== 1 || features[0] !== THE_INTERVIEW_PRIME_US)
          errors.push('en: theinterview Prime Video 主按钮漂移');
        for (const want of [THE_INTERVIEW_APPLE_US, THE_INTERVIEW_YOUTUBE_US, THE_INTERVIEW_GPLAY_US]) {
          if (!secondaries.includes(want)) errors.push('en: theinterview 缺美区官方租买页 -> ' + want);
        }
        if (secondaries.length !== 3) errors.push('en: theinterview 美区租买按钮数量漂移');
      } else if (lang === 'ja') {
        /* 日区仅 Sony Pictures Core Amazon チャンネル（定額制）；Amazon レンタル・購入 / YouTube / Apple TV 查无。 */
        if (subs.length !== 1 || subs[0] !== THE_INTERVIEW_SONY_JP
            || !act.includes('Sony Pictures Core Amazon チャンネル（定額制）'))
          errors.push('ja: theinterview 订阅按钮须挂非 Netflix 的 Sony Pictures Core Amazon チャンネル');
        if (features.length || secondaries.length)
          errors.push('ja: theinterview 日区查无租买渠道，禁挂租买按钮');
      } else {
        /* 韩区 YouTube / Google Play / wavve / TVING / 왓챠 / 쿠팡플레이 / Apple TV 均查无。 */
        if (subs.length || features.length || secondaries.length)
          errors.push('ko: theinterview 韩区查无当地渠道，禁挂按钮');
      }
      if (!note.includes(NO_SOLO[lang])) errors.push(lang + ': theinterview note 须写明美国电影、不是南韩');
      /* 防 DMCA：只允许逐区实查核实过的官方/合法链接，禁盗版资源与未审核链接。 */
      for (const m of (act + note).matchAll(/href="([^"]+)"/g)) {
        if (!THE_INTERVIEW_ALLOWED_LINKS[lang].includes(m[1]))
          errors.push(lang + ': theinterview 出现白名单外链接（禁盗版/未审核链接）-> ' + m[1]);
      }
      const cardText = (act + note).toLowerCase();
      for (const token of THE_INTERVIEW_PIRACY_TOKENS) {
        if (cardText.includes(token)) errors.push(lang + ': theinterview 禁盗版资源 token -> ' + token);
      }
      if (lang === 'ko' && !note.includes(THE_INTERVIEW_KR_NOTE))
        errors.push('ko: theinterview 备注须保留 Sony Pictures Korea 未正式上映与合法选择权说明');
      if (lang === 'ko' && !note.includes(THE_INTERVIEW_KR_NOTE_2))
        errors.push('ko: theinterview 备注须保留「合法无处可买 / 气球送片 / 只挡住正版」评论原文');
      if (!/assets\/theinterview-poster\.(jpg|webp)/.test(page))
        errors.push(lang + ': theinterview 海报引用缺失');
    }
    if (!source.includes('src="assets/theinterview-poster.jpg"') || !source.includes('srcset="assets/theinterview-poster.webp"'))
      errors.push('zh: theinterview 海报 jpg/webp 未引用');
  }

  /* ---------- 影片档案：不得照抄线索站「只写剧情片」的说法 ---------- */
  if (!source.includes(FILM_SECTION)) errors.push('zh: film-note section missing');
  if (source.includes('data-i18n="nav.film"')) errors.push('zh: nav film link must be removed (moved to games teaser)');
  if (!source.includes('data-i18n="film.teaser"')) errors.push('zh: film teaser button missing');
  if (!source.includes('data-i18n="film.watchLinks"')) errors.push('zh: film licensed watch links missing');
  for (const link of FILM_SOURCE_LINKS) {
    if (!source.includes('href="' + link + '"')) errors.push('zh: film source link missing -> ' + link);
  }
  {
    const filmText = source.replace(/<[^>]+>/g, ' ');
    for (const marker of FILM_MARKERS.zh) {
      if (!filmText.includes(marker)) errors.push('zh: film record lost the Gwangju fact -> ' + marker);
    }
  }
  for (const key of FILM_KEYS) {
    if (!(zhNodes[key] || '').length) errors.push('zh: film key missing/empty -> ' + key);
  }
  for (const lang of LANGS) {
    const p = state.pages[lang] || '';
    if (!p.includes(FILM_SECTION)) errors.push(lang + ': film-note section missing');
    if (/data-i18n="nav\.film"/.test(p)) errors.push(lang + ': nav film link must be removed');
    if (!p.includes('data-i18n="film.teaser"')) errors.push(lang + ': film teaser button missing');
    if (!p.includes('data-i18n="film.watchLinks"')) errors.push(lang + ': film licensed watch links missing');
    if (!p.includes('id="1thek-note"')) errors.push(lang + ': 1theK appendix section missing');
    if (!p.includes('href="#1thek-note"')) errors.push(lang + ': 1theK appendix button missing');
    for (const link of FILM_SOURCE_LINKS) {
      if (!p.includes('href="' + link + '"')) errors.push(lang + ': film source link missing -> ' + link);
    }
    for (const marker of FILM_MARKERS[lang]) {
      if (!p.includes(marker)) errors.push(lang + ': film record lost the Gwangju fact -> ' + marker);
    }
    for (const key of FILM_KEYS) {
      if (!(state.dict[lang].html[key] || '').length) errors.push(lang + ': film key missing/empty -> ' + key);
    }
  }
  /* 2026-11-24 站长：影片档案挂正版 + 1theK 附页 + 影片档案按钮移入玩游戏区，写死防回归 */
  const FILM_WATCH_LINKS = [
    'https://www.netflix.com/title/80200945',
    'https://app.primevideo.com/detail?gti=amzn1.dv.gti.12b18190-a046-7ce5-2005-7a0dd263ec4a',
    'https://www.catchplay.com/tw/movie/a-taxi-driver'
  ];
  for (const link of FILM_WATCH_LINKS) {
    if (!source.includes('href="' + link + '"')) errors.push('zh: film licensed watch link missing -> ' + link);
  }
  /* 2026-12-16 站长截图纠错：《出租车司机》(A Taxi Driver) 的 Prime Video 必须是本片 gti
     12b18190，绝不能串到《哦！文姬》(Oh! My Gran) 的 3a505a12（那串链接会跳去文姬页且不可用）。
     中文源两处（卡片 + 影片档案）、四语字典两键（film.watchLinks / picks.taxidriver.actions）都查。 */
  const TAXI_GTI = 'https://app.primevideo.com/detail?gti=amzn1.dv.gti.12b18190-a046-7ce5-2005-7a0dd263ec4a';
  const WRONG_GTI = 'https://app.primevideo.com/detail?gti=amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72';
  {
    const taxiCard = (source.match(/data-i18n="picks\.taxidriver\.actions"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
    const filmWl = (source.match(/data-i18n="film\.watchLinks"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
    for (const [name, seg] of [['taxidriver card', taxiCard], ['film.watchLinks', filmWl]]) {
      if (!seg.includes(TAXI_GTI)) errors.push('zh: ' + name + ' missing A Taxi Driver Prime Video gti 12b18190');
      if (seg.includes(WRONG_GTI)) errors.push('zh: ' + name + ' wrongly links Oh! My Gran Prime Video gti 3a505a12');
    }
  }
  if (/不提供(任何)?播放链接/.test(source)) errors.push('zh: film still says no playback links');
  // film teaser 必须在玩游戏区内、加速器卡片网格之后、影片档案区块之前
  {
    const teaserAt = source.indexOf('data-i18n="film.teaser"');
    const accelAt = source.indexOf('data-i18n="nav.picks.game.accelerator"');
    const kpopAt = source.indexOf('data-i18n="nav.picks.kpop"');
    const accelGridAt = source.indexOf('id="picks-accelerators"');
    const lastAccelCardAt = source.indexOf('data-i18n="picks.geili.actions"');
    const archiveAt = source.indexOf('id="archive"');
    const filmNoteAt = source.indexOf(FILM_SECTION);
    if (teaserAt < 0 || accelAt < 0 || kpopAt < 0 || accelGridAt < 0 || lastAccelCardAt < 0 || archiveAt < 0 || filmNoteAt < 0
      || teaserAt < kpopAt || teaserAt < accelAt || teaserAt < accelGridAt || teaserAt < lastAccelCardAt
      || teaserAt > archiveAt || teaserAt > filmNoteAt) {
      errors.push('zh: film teaser must sit inside games section, after accelerator card grid and before film-note');
    }
  }
  for (const lang of LANGS) {
    const p = state.pages[lang] || '';
    const d = state.dict[lang].html || {};
    for (const key of ['film.teaser','film.watchLabel','film.watchLinks','film.watchNote','oneThek.head','oneThek.p1','oneThek.p2','oneThek.link1','oneThek.link2']) {
      if (!(d[key] || '').length) errors.push(lang + ' film/1theK key empty -> ' + key);
    }
    // 2026-12-16：《出租车司机》Prime Video gti 必须本片 12b18190，禁止串成文姬 3a505a12
    for (const key of ['film.watchLinks', 'picks.taxidriver.actions']) {
      const val = d[key] || '';
      if (val.includes(WRONG_GTI)) errors.push(lang + ': ' + key + ' wrongly links Oh! My Gran gti 3a505a12');
      if (key === 'film.watchLinks' && !val.includes(TAXI_GTI)) errors.push(lang + ': film.watchLinks missing A Taxi Driver gti 12b18190');
    }
    const noPlay = { zh: /不提供[任何]*播放链接/, en: /provide any playback link/ };
    if (noPlay[lang] && noPlay[lang].test(p)) errors.push(lang + ': film still disclaims playback links');
    // 1theK 附页按钮在 actions 内部、附页区块在端游之前
    const act = extractNodes(p)['picks.1thek.actions'] || '';
    if (!act.includes('href="#1thek-note"')) errors.push(lang + ': 1theK appendix button missing inside actions');
    const noteAt = p.indexOf('id="1thek-note"');
    const pcAt = p.indexOf('class="picks-subhead picks-subhead-platform" data-i18n="nav.picks.game.pc"');
    if (noteAt < 0 || pcAt < 0 || noteAt > pcAt) errors.push(lang + ': 1theK appendix must sit before PC games');
    // film teaser 在四语页面里同样必须在加速器卡片网格之后、影片档案区块之前
    {
      const tAt = p.indexOf('data-i18n="film.teaser"');
      const gAt = p.indexOf('id="picks-accelerators"');
      const lastCardAt = p.indexOf('data-i18n="picks.geili.actions"');
      const fAt = p.indexOf(FILM_SECTION);
      if (tAt < 0 || gAt < 0 || lastCardAt < 0 || fAt < 0 || tAt < gAt || tAt < lastCardAt || tAt > fAt) {
        errors.push(lang + ': film teaser must sit after accelerator card grid and before film-note');
      }
    }
  }
  checkOfficialPCGames(state, errors);

  /* 2026-12-01 站长：1theK 下方新增 MelOn 平台卡（Kakao 系，MelOn 管听 / 1theK 管看）。
     2027-01-01 站长截图反馈两卡上下摞着太乱：合并成一张左右结构合卡（左 1theK、右 MelOn）。
     合卡在独岛卡之后、1theK 附页之前；附页在合卡之后、端游之前。
     MelOn 官网链接锁定 melon.com；封面用官方 logo。
     网易云合作只写在 1theK 栏备注，不得写到 MelOn 栏（站长 2026-12-01 明确）。 */
  const MELON_SITE = 'https://www.melon.com/';
  const MELON_COVER = 'assets/melon-logo.jpg';
  const MELON_NETEASE = {
    zh: '网易云音乐', en: 'NetEase Cloud Music', ja: '網易雲音楽', ko: 'NetEase Cloud Music'
  };
  const duoCardRe2 = /<article class="pick-card platform-duo-card">[\s\S]*?<\/article>/;
  const duoCard2 = (source.match(duoCardRe2) || [])[0] || '';
  if (!duoCard2) {
    errors.push('zh: K-POP 平台合卡缺失');
  } else {
    const oneThekTitleAt = duoCard2.indexOf('data-i18n="picks.1thek.title"');
    const melonTitleAt = duoCard2.indexOf('data-i18n="picks.melon.title"');
    if (!(oneThekTitleAt >= 0 && melonTitleAt > oneThekTitleAt))
      errors.push('zh: 合卡内须 1theK 栏在左、MelOn 栏在右');
    const melonCol = duoCard2.slice(duoCard2.lastIndexOf('<div class="platform-col">', melonTitleAt));
    const melonHrefs = [...melonCol.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    if (melonHrefs.length !== 1 || melonHrefs[0] !== MELON_SITE)
      errors.push('zh: MelOn 栏外链必须锁定官网 https://www.melon.com/');
    if (!melonCol.includes('src="' + MELON_COVER + '"'))
      errors.push('zh: MelOn 栏缺官方 logo 封面');
  }
  const duoAt = source.indexOf('class="pick-card platform-duo-card"');
  const dokAt2 = source.indexOf('class="pick-card dokdo-card"');
  const oneThekNoteAt = source.indexOf('id="1thek-note"');
  const pcSubAt = source.indexOf('class="picks-subhead picks-subhead-platform" data-i18n="nav.picks.game.pc"');
  if (!(dokAt2 >= 0 && dokAt2 < duoAt && duoAt < oneThekNoteAt && oneThekNoteAt < pcSubAt))
    errors.push('zh: 平台合卡须在独岛卡之后，1theK 附页在合卡之后、端游之前');
  if (!fs.existsSync(path.join(ROOT, MELON_COVER))) errors.push('picks: MelOn logo 文件缺失');
  for (const lang of LANGS.concat(['zh'])) {
    const p = lang === 'zh' ? source : (state.pages[lang] || '');
    const titleKey = 'picks.melon.title';
    const d = state.dict[lang];
    const nodes = extractNodes(p);
    if (!nodes[titleKey]) errors.push(lang + ': MelOn 栏文案缺失');
    if (lang !== 'zh') {
      for (const suffix of ['.title', '.desc', '.actions', '.note', '.imageCredit']) {
        if (!(d.html || {})['picks.melon' + suffix]) errors.push(lang + ': MelOn 字典键缺失 -> ' + suffix);
      }
      if (!(d.attr || {})['picks.melon.imageAlt']) errors.push(lang + ': MelOn imageAlt 缺失');
    }
    /* 网易云合作只能出现在 1theK 卡备注里，MelOn 卡备注不得提及 */
    const noteKey = 'picks.1thek.note';
    const oneThekNote = lang === 'zh' ? nodes[noteKey] : (d.html || {})[noteKey];
    if (!oneThekNote || !oneThekNote.includes(MELON_NETEASE[lang]))
      errors.push(lang + ': 1theK 备注缺少网易云合作说明');
    const melonNote = lang === 'zh' ? nodes['picks.melon.note'] : (d.html || {})['picks.melon.note'];
    if (melonNote && /网易云|NetEase|網易/.test(melonNote))
      errors.push(lang + ': 网易云合作不得写在 MelOn 卡备注');
    /* 官方宣传语：必须是韩文原句 + 来源标注，四语都要有，不许写成营销口号 */
    const melonSlogan = lang === 'zh' ? nodes['picks.melon.slogan'] : (d.html || {})['picks.melon.slogan'];
    if (!melonSlogan || !melonSlogan.includes('음악이 필요한 순간, 멜론'))
      errors.push(lang + ': MelOn 官方宣传语缺韩文原句');
    if (melonSlogan && !/官方宣传语|official tagline|公式スローガン|공식 슬로건/.test(melonSlogan))
      errors.push(lang + ': MelOn 宣传语缺来源标注（不得写成广告词）');
  }

  /* 2026-12-01 站长新增：KCM《죽도록 사랑해》音乐卡与 모두의마블 手游卡。
     QQ 音乐链接必须是去 #webchat_redirect 的基础链接；外文三页主按钮挂 Spotify；
     모두의마블 中文/英/日仅 QooApp，韩语另挂 Google Play + One Store + QooApp；
     棕色尘埃2 韩语页补 One Store（实查在架），Galaxy Store 三款均无货一律不挂。 */
  const KCM_QQ_LINK = 'https://i.y.qq.com/v8/playsong.html?songid=694310&songtype=0';
  const KCM_SPOTIFY = 'https://open.spotify.com/track/2iV40E4Fu2ti9J0bN9IbgE';
  const MOMA_QOO = 'https://apps.qoo-app.com/app/247';
  const MOMA_GPLAY = 'https://play.google.com/store/apps/details?id=com.cjenm.ModooMarbleKakao';
  const ONESTORE_MOMA = 'https://m.onestore.co.kr/v2/app/0000686461';
  const ONESTORE_BD2 = 'https://m.onestore.co.kr/v2/app/0001004374';
  /* 2026-12-03 站长：游戏区加《七骑士 Re:BIRTH》，四语按钮直推官网语言版。
     路径必须是 sc / en / ja / ko；jp、kr 会静默回落英文，属错误写法。 */
  const SK_LOCALE = { zh:'sc', en:'en', ja:'ja', ko:'ko' };
  const SK_POSTER = 'assets/sevenknights-rebirth-poster.jpg';
  if (!fs.existsSync(path.join(ROOT, SK_POSTER))) errors.push('picks: sevenknights poster missing from assets/');
  if (!state.source.includes('src="' + SK_POSTER + '"')) errors.push('zh: sevenknights poster not referenced');
  for (const lang of ['zh', ...LANGS]) {
    const t = lang === 'zh' ? state.source : (state.pages[lang] || '');
    const nodes = extractNodes(t);
    for (const key of ['label','imageCredit','title','desc','actions','note']) {
      if (!(nodes['picks.sevenknights.' + key] || '').length)
        errors.push(lang + ': sevenknights missing key -> ' + key);
    }
    const act = nodes['picks.sevenknights.actions'] || '';
    const ok = 'https://sena.netmarble.com/' + SK_LOCALE[lang];
    if (!act.includes(ok)) errors.push(lang + ': sevenknights official site link must be ' + ok);
    if (/sena\.netmarble\.com\/(jp|kr)\b/.test(act)) errors.push(lang + ': sevenknights jp/kr path silently falls back to English');
    if (/apps\.apple\.com|play\.google\.com|onestore|qoo-app/.test(act))
      errors.push(lang + ': sevenknights must link to official site only, not stores');
  }
  const srcNodes = extractNodes(state.source);
  if (!state.source.includes('src="assets/kcm-loveyoutodeath-cover.jpg"')) errors.push('zh: kcm cover image not referenced');
  if (!state.source.includes('src="assets/modoomarble-poster.jpg"')) errors.push('zh: modoomarble poster not referenced');
  if (!fs.existsSync(path.join(ROOT, 'assets/kcm-loveyoutodeath-cover.jpg'))) errors.push('picks: kcm cover missing from assets/');
  if (!fs.existsSync(path.join(ROOT, 'assets/modoomarble-poster.jpg'))) errors.push('picks: modoomarble poster missing from assets/');
  const zhKcmActions = srcNodes['picks.kcm.actions'] || '';
  if (!zhKcmActions.includes(KCM_QQ_LINK) && !zhKcmActions.includes(KCM_QQ_LINK.replace('&', '&amp;')))
    errors.push('zh: kcm QQ Music base link missing');
  if (zhKcmActions.includes('#webchat_redirect')) errors.push('zh: kcm link must drop #webchat_redirect');
  if (zhKcmActions.includes('youtu') || zhKcmActions.includes('spotify')) errors.push('zh: kcm must only carry QQ Music link');
  const zhMomaActions = srcNodes['picks.modoomarble.actions'] || '';
  if (!zhMomaActions.includes(MOMA_QOO)) errors.push('zh: modoomarble QooApp link missing');
  if (zhMomaActions.includes('play.google.com') || zhMomaActions.includes('onestore') || zhMomaActions.includes('galaxystore'))
    errors.push('zh: modoomarble must be QooApp only');
  for (const lang of LANGS) {
    const page = state.pages[lang] || '';
    const nodes = extractNodes(page);
    const kcm = nodes['picks.kcm.actions'] || '';
    if (!kcm.includes(KCM_SPOTIFY)) errors.push(lang + ': kcm Spotify link missing');
    if (kcm.includes(KCM_QQ_LINK.split('?')[0])) errors.push(lang + ': kcm QQ Music link forbidden outside mainland');
    const moma = nodes['picks.modoomarble.actions'] || '';
    if (!moma.includes(MOMA_QOO)) errors.push(lang + ': modoomarble QooApp link missing');
    if (/galaxystore|apps\.samsung\.com/.test(moma + (nodes['picks.browndust.actions'] || '') + (nodes['picks.nikke.actions'] || '')))
      errors.push(lang + ': Galaxy Store has no listings for these games, must never be linked');
  }
  const koNodes = extractNodes(state.pages.ko || '');
  const koMoma = koNodes['picks.modoomarble.actions'] || '';
  for (const link of [MOMA_GPLAY, ONESTORE_MOMA, MOMA_QOO]) {
    if (!koMoma.includes(link)) errors.push('ko: modoomarble missing store link -> ' + link);
  }
  const koBd2 = koNodes['picks.browndust.actions'] || '';
  if (!koBd2.includes(ONESTORE_BD2)) errors.push('ko: browndust missing One Store link');
  /* 站长 2026-12-01 口径：哪个语言页就写哪个语言的游戏名，标题/alt 不得混入其它语言。 */
  const MOMA_NAMES = { zh: '旅游大亨', en: 'Get Rich', ja: 'モゥドゥマーブル', ko: '모두의마블' };
  for (const lang of ['zh', 'en', 'ja', 'ko']) {
    const pageHtml = lang === 'zh' ? state.source : (state.pages[lang] || '');
    const title = extractNodes(pageHtml)['picks.modoomarble.title'] || '';
    const alt = extractAttrs(pageHtml)['picks.modoomarble.imageAlt'] || '';
    if (title !== MOMA_NAMES[lang])
      errors.push(lang + ': modoomarble title must be native-only "' + MOMA_NAMES[lang] + '", got "' + title + '"');
    if (!alt.includes(MOMA_NAMES[lang]))
      errors.push(lang + ': modoomarble imageAlt must carry native name "' + MOMA_NAMES[lang] + '"');
    if (lang === 'zh' && /[\uAC00-\uD7AF\u3040-\u30FF]/.test(title + alt))
      errors.push('zh: modoomarble title/alt must not contain Hangul/Kana');
    if (lang === 'en' && /[\uAC00-\uD7AF\u3040-\u30FF\u4E00-\u9FFF]/.test(title + alt))
      errors.push('en: modoomarble title/alt must not contain Hangul/Kana/CJK');
    if (lang === 'ja' && /[\uAC00-\uD7AF]/.test(title + alt))
      errors.push('ja: modoomarble title/alt must not contain Hangul');
    if (lang === 'ko' && /[\u3040-\u30FF\u4E00-\u9FFF]/.test(title + alt))
      errors.push('ko: modoomarble title/alt must not contain Kana/CJK');
  }
  /* 2026-12-01 新增四首歌：音乐卡按站点混排惯例——艺人 + 原名 + 本语译名一并展示。
     （游戏卡的「纯本语言」规则只适用于 modoomarble，不适用于音乐卡。） */
  const SONG_TITLE_PARTS = {
    universe:      { zh:['脸红的思春期','볼빨간 사춘기','우주를 줄게','给你宇宙'],
                     en:['Bolbbalgan4','볼빨간 사춘기','우주를 줄게','Give You the Universe'],
                     ja:['ボルッバルガンサチュンギ','볼빨간 사춘기','우주를 줄게','宇宙をあげる'],
                     ko:['볼빨간 사춘기','Bolbbalgan4','우주를 줄게','Give You the Universe'] },
    jeonwondiary: { zh:['T-ara N4','전원일기','田园日记'], en:['T-ara N4','Jeon Won Diary','전원일기'],
                    ja:['T-ara N4','田園日記','Jeon Won Diary','전원일기'], ko:['T-ara N4','전원일기','Jeon Won Diary'] },
    daybyday:     { zh:['T-ara','Day By Day','데이 바이 데이'], en:['T-ara','Day By Day','데이 바이 데이'],
                    ja:['T-ara','デイ・バイ・デイ','Day By Day','데이 바이 데이'], ko:['T-ara','데이 바이 데이','Day By Day'] },
    ugogirl:      { zh:['李孝利','이효리','U-Go-Girl'], en:['Lee Hyori','이효리','U-Go-Girl'],
                    ja:['イ・ヒョリ','이효리','U-Go-Girl'],    ko:['이효리','Lee Hyori','U-Go-Girl'] },
    bulkot:       { zh:['高耀太','고유태','불꽃','火花'], en:['Koyote','고유태','Spark','불꽃'],
                    ja:['コヨテ','고유태','火花','Spark','불꽃'], ko:['고유태','Koyote','불꽃','Spark'] },
    nobody:       { zh:['Wonder Girls','원더걸스','Nobody'], en:['Wonder Girls','Nobody','원더걸스'],
                    ja:['Wonder Girls','원더걸스','Nobody'], ko:['원더걸스','Wonder Girls','Nobody'] },
    girlcrush:    { zh:['GIRLCRUSH','오빠 나 믿지?','Oppa, Do You Trust Me?'],
                    en:['GIRL CRUSH','오빠 나 믿지?','Oppa, Do You Trust Me?'],
                    ja:['GIRLCRUSH','오빠 나 믿지?','私を信じて'], ko:['걸크러쉬','오빠 나 믿지?','Oppa, Do You Trust Me?'] },
    catallena:    { zh:['Orange Caramel','까탈레나','Catallena'], en:['Orange Caramel','까탈레나','Catallena'],
                    ja:['オレンジキャラメル','까탈레나','カタレナ'], ko:['오렌지캬라멜','까탈레나','Catallena'] },
    fiestar:      { zh:['FIESTAR','아무것도 몰라요','I Don’t Know'], en:['FIESTAR','아무것도 몰라요',"I Don't Know"],
                    ja:['フィエスタ','아무것도 몰라요','何も知らない'], ko:['피에스타','아무것도 몰라요',"I Don't Know"] },
    fourminute:   { zh:['4MINUTE','이름이 뭐예요?','What’s Your Name?'], en:['4MINUTE','이름이 뭐예요?',"What's Your Name?"],
                    ja:['4MINUTE','이름이 뭐예요?','名前は何'], ko:['포미닛','이름이 뭐예요?',"What's Your Name?"] }
  };
  for (const slug of Object.keys(SONG_TITLE_PARTS)) {
    for (const lang of ['zh','en','ja','ko']) {
      const pageHtml = lang === 'zh' ? state.source : (state.pages[lang] || '');
      const t = extractNodes(pageHtml)['picks.' + slug + '.title'] || '';
      for (const part of SONG_TITLE_PARTS[slug][lang])
        if (!t.includes(part)) errors.push(lang + ': ' + slug + ' title must show "' + part + '", got "' + t + '"');
    }
  }
  /* 站长明确：Day By Day 不得译成「逐日」，中文页须保留原名 Day By Day */
  const zhDbd = extractNodes(state.source)['picks.daybyday.title'] || '';
  if (zhDbd.includes('逐日')) errors.push('zh: daybyday title must keep "Day By Day", not 逐日');
  /* 2026-12-01 新增 Wonder Girls《Nobody》：中文页 QQ 音乐 MV（大陆通道），
     外文页 YouTube 官方韩语版 MV；两条通道都必须存在且不得串台。 */
  {
    const NOBODY_QQ = 'https://y.qq.com/n/ryqq_v2/mv/Z0090xOE1Ci';
    const NOBODY_YT = 'https://youtu.be/QZBn1e9pr2Q';
    const zhAct = extractNodes(state.source)['picks.nobody.actions'] || '';
    if (!zhAct.includes(NOBODY_QQ)) errors.push('zh: nobody 缺少 QQ 音乐 MV 链接');
    if (/youtu\.?be|youtube\.com/.test(zhAct)) errors.push('zh: nobody 中文页禁挂 YouTube');
    for (const lang of LANGS) {
      const act = extractNodes(state.pages[lang] || '')['picks.nobody.actions'] || '';
      if (!act.includes(NOBODY_YT)) errors.push(lang + ': nobody 缺少 YouTube 官方 MV 链接');
      if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': nobody 大陆链接泄漏');
    }
  }
  /* 2026-12-02 站长改版：《给你宇宙》原内联点评移入半屏弹窗。
     卡片只保留一个「译名说明」按钮，点击才弹出；点评原文四语不变，
     仍照录站长对「思春 / 思春期」译名联想坑的原话。中文页 QQ 音乐 MV
     （vid v0021s06nk5），外文页站长指定 YouTube UWIGP0JuFAA（去 si）。 */
  {
    const UNI_QQ = 'https://y.qq.com/n/ryqq_v2/mv/v0021s06nk5';
    const UNI_YT = 'https://youtu.be/UWIGP0JuFAA';
    /* 2026-12-03 站长纠正：QQ 音乐有 JISOO《ADDICTED》官方 MV 页面
       （y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7，页面 meta 写明「JISOO《ADDICTED》MV在线看」）。
       此前拿播放接口 em:61 当「没有 MV」是错的——接口限制不等于 MV 不存在。
       现在中文页挂 QQ MV、外文页挂 YouTube，不再要求两边同一支。 */
    const JISOO_YT = 'https://youtu.be/Pksr9T8m_aA';
    const JISOO_QQ_MV = 'https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7';
    const zhJisoo = extractNodes(state.source)['picks.jisoo.actions'] || '';
    if (!zhJisoo.includes(JISOO_QQ_MV))
      errors.push('zh: jisoo 中文页须挂 QQ 音乐官方 MV ' + JISOO_QQ_MV);
    if (/songid=|i\.y\.qq\.com|si=|youtu\.?be|youtube\.com/.test(zhJisoo))
      errors.push('zh: jisoo 中文页禁挂单曲页 / YouTube / si 跟踪');
    const zhJisooNote = extractNodes(state.source)['picks.jisoo.note'] || '';
    if (/暂不可观看|没有对应 MV|没有这条 MV|网易云也没有|单曲页/.test(zhJisooNote))
      errors.push('zh: jisoo note 不得再说 QQ 没有 MV / 只有单曲页');
    if (!/QQ 音乐看官方 MV/.test(zhJisooNote))
      errors.push('zh: jisoo note 须说明中文页在 QQ 音乐看官方 MV');
    for (const lang of LANGS) {
      const act = extractNodes(state.pages[lang] || '')['picks.jisoo.actions'] || '';
      if (!act.includes(JISOO_YT)) errors.push(lang + ': jisoo 缺少指定 YouTube 链接');
      if (/si=|y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': jisoo 链接泄漏或带 si');
      const page = state.pages[lang] || '';
      if (!page.includes('data-i18n="picks.jisoo.label"')) errors.push(lang + ': jisoo card missing');
    }
    if (!state.source.includes('data-i18n="picks.jisoo.label"')) errors.push('zh: jisoo card missing');
    /* 2026-12-03 站长纠正：网易云有永卓《꺾어》官方 MV（id=34797175，1theK 独家授权），
       此前写成「网易云没有 MV、只有单曲页」是事实错误。现在中文页挂网易云 MV、
       其他三语挂 YouTube 西装舞版——不再要求两边是同一支视频（站长明确：不必执着一致性）。 */
    const YOUNGTAK_YT = 'https://youtu.be/bKQ-3FzfEAg';
    const YOUNGTAK_NETEASE = 'https://music.163.com/mv?id=34797175';
    const zhYoungtak = extractNodes(state.source)['picks.youngtak.actions'] || '';
    if (!zhYoungtak.includes(YOUNGTAK_NETEASE))
      errors.push('zh: youngtak 中文页须挂网易云官方 MV ' + YOUNGTAK_NETEASE);
    if (/uct2=|songid=|i\.y\.qq\.com|si=|youtu\.?be|youtube\.com/.test(zhYoungtak))
      errors.push('zh: youngtak 中文页禁带 uct2 / QQ 单曲页 / YouTube / si 跟踪');
    const zhYoungtakNote = extractNodes(state.source)['picks.youngtak.note'] || '';
    if (/没有这支西装舞视频|网易云.*单曲页|QQ 音乐与网易云/.test(zhYoungtakNote))
      errors.push('zh: youngtak note 不得再说网易云没有 MV');
    if (!/网易云音乐看 MV/.test(zhYoungtakNote))
      errors.push('zh: youngtak note 须说明中文页在网易云音乐看 MV');
    if (!state.kpopImages.youngtak || !assetRefs(state.source).includes(KPOP_IMAGE.youngtak))
      errors.push('zh: youngtak 西装舞缩略图不在 assets/ 或未被引用');
    for (const lang of LANGS) {
      const act = extractNodes(state.pages[lang] || '')['picks.youngtak.actions'] || '';
      if (!act.includes(YOUNGTAK_YT)) errors.push(lang + ': youngtak 缺少指定 YouTube 链接');
      if (/si=|y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': youngtak 链接泄漏或带 si');
      const page = state.pages[lang] || '';
      if (!page.includes('data-i18n="picks.youngtak.label"')) errors.push(lang + ': youngtak card missing');
    }
    if (!state.source.includes('data-i18n="picks.youngtak.label"')) errors.push('zh: youngtak card missing');
    const UNI_MODAL = 'universe-review-modal';
    /* 2026-12-04 站长指定：《给你宇宙》卡加同一组合另两曲 Dancing Cartoon / Red Lipstick 按钮。
       中文页三首全挂 QQ 音乐，外文页三首全挂 YouTube，按精确 ID 锁死，不得带 si。 */
    const UNI_MVS = {
      dancing: { qq:'https://y.qq.com/n/ryqq_v2/mv/b0034ldz2x2', yt:'https://youtu.be/ZcwORBWKl-U', name:'Dancing Cartoon' },
      red:     { qq:'https://y.qq.com/n/ryqq_v2/mv/s003434ui9k', yt:'https://youtu.be/0ByN6QEk4Sw', name:'Red Lipstick' }
    };
    const zhAct = extractNodes(state.source)['picks.universe.actions'] || '';
    if (!zhAct.includes(UNI_QQ)) errors.push('zh: universe 缺少 QQ 音乐 MV 链接');
    if (/youtu\.?be|youtube\.com/.test(zhAct)) errors.push('zh: universe 中文页禁挂 YouTube');
    for (const key of Object.keys(UNI_MVS)) {
      const mv = UNI_MVS[key];
      if (!zhAct.includes(mv.qq)) errors.push('zh: universe 第二/三按钮缺 ' + mv.name + ' QQ 音乐 MV');
      if (!new RegExp('<a class="pick-link pick-link-secondary" href="' + mv.qq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*>[\\s\\S]*?' + mv.name + '[\\s\\S]*?<\\/a>').test(zhAct))
        errors.push('zh: universe ' + mv.name + ' 按钮须次要样式且写明歌名');
    }
    if (/si=/.test(zhAct)) errors.push('zh: universe 按钮不得带 si 跟踪');
    const zhUniNote = extractNodes(state.source)['picks.universe.note'] || '';
    for (const token of ['Dancing Cartoon', 'Red Lipstick', '同一组合', '不是同一首歌', 'Filmlet'])
      if (!zhUniNote.includes(token)) errors.push('zh: universe note 缺标记 "' + token + '"');
    for (const lang of LANGS) {
      const nodes = extractNodes(state.pages[lang] || '');
      const act = nodes['picks.universe.actions'] || '';
      if (!act.includes(UNI_YT)) errors.push(lang + ': universe 缺少指定 YouTube 链接');
      if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': universe 大陆链接泄漏');
      for (const key of Object.keys(UNI_MVS)) {
        const mv = UNI_MVS[key];
        if (!act.includes(mv.yt)) errors.push(lang + ': universe 缺 ' + mv.name + ' YouTube 链接');
        if (!/<a class="pick-link pick-link-secondary" href="https:\/\/youtu\.be\//.test(act))
          errors.push(lang + ': universe ' + mv.name + ' 按钮须次要样式');
      }
      if (/si=/.test(act)) errors.push(lang + ': universe 按钮不得带 si 跟踪');
      const note = nodes['picks.universe.note'] || '';
      for (const token of ['Dancing Cartoon', 'Red Lipstick'])
        if (!note.includes(token)) errors.push(lang + ': universe note 缺 ' + token);
    }
    const REVIEW_TOKEN = {
      zh: ['联想坑', '猫叫春', '사춘기', '少女心事'],
      en: ['association trap', 'animals in heat', 'puberty'],
      ja: ['連想の落とし穴', '発情', '思春期'],
      ko: ['연상의 함정', '발정', '사춘기']
    };
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
      const nodes = extractNodes(page);
      const review = nodes['picks.universe.review'] || '';
      for (const token of REVIEW_TOKEN[lang])
        if (!review.includes(token)) errors.push(lang + ': universe review lost token "' + token + '"');
      const cardMatch = page.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.universe\.label">[\s\S]*?<\/article>/);
      if (!cardMatch) {
        errors.push(lang + ': universe card missing');
      } else {
        if (/class="pick-review"/.test(cardMatch[0]))
          errors.push(lang + ': universe review must not stay inline in the card');
        if (!cardMatch[0].includes('data-review-open="' + UNI_MODAL + '"'))
          errors.push(lang + ': universe card missing modal opener');
      }
      if (!page.includes('data-i18n="picks.universe.reviewButton"'))
        errors.push(lang + ': universe modal opener label key missing');
      if (!page.includes('data-i18n="picks.universe.reviewTitle"'))
        errors.push(lang + ': universe modal title key missing');
      if (!page.includes('data-i18n-aria-label="picks.universe.reviewCloseAria"'))
        errors.push(lang + ': universe modal close aria key missing');
      const modalStart = page.indexOf('<div class="review-modal" id="' + UNI_MODAL + '"');
      if (modalStart < 0) {
        errors.push(lang + ': universe review modal missing');
      } else {
        const modal = page.slice(modalStart);
        if (!/^<div class="review-modal"[^>]*\bhidden>/.test(modal))
          errors.push(lang + ': universe modal must start hidden');
        if (!modal.includes('role="dialog"') || !modal.includes('aria-modal="true"'))
          errors.push(lang + ': universe modal missing dialog semantics');
        if (!modal.includes('class="review-modal-panel"'))
          errors.push(lang + ': universe modal panel missing');
        if (!modal.includes('class="review-modal-body" data-i18n="picks.universe.review"'))
          errors.push(lang + ': universe modal body missing');
        if (!modal.includes('data-review-close'))
          errors.push(lang + ': universe modal close control missing');
      }
      const uAct = nodes['picks.universe.actions'] || '';
      if (/si=[A-Za-z0-9_-]+/.test(uAct))
        errors.push(lang + ': universe YouTube si= tracking parameter must be stripped');
    }
    if (!/\.review-modal-panel\s*\{[^}]*height:\s*50vh/.test(state.css))
      errors.push('css: universe review modal must be half-screen (50vh)');
    if (!/\.review-modal\[hidden\]\s*\{\s*display:\s*none/.test(state.css))
      errors.push('css: universe review modal hidden rule missing');
    if (!state.appJs.includes('data-review-open') ||
        !state.appJs.includes('data-review-close') ||
        !state.appJs.includes("e.key === 'Escape'"))
      errors.push('js: universe review modal open/close/Escape hooks missing');

    /* 2026-12-04 站长指定：新建 PSY 卡，同一歌手两曲（Gangnam Style / KOREA）。
       中文页两首全挂 QQ 音乐，外文页两首全挂 YouTube，精确 ID 锁死，去 si。 */
    {
      const PSY_MVS = {
        gangnam: { qq:'y.qq.com/n/ryqq_v2/mv/j0015nxvoyg', yt:'https://youtu.be/9bZkp7q19f0', name:'Gangnam Style' },
        korea:   { qq:'y.qq.com/n/ryqq_v2/mv/z0029kyzl91', yt:'https://youtu.be/rpYq1lSce1U', name:'KOREA' }
      };
      const zhPsyAct = extractNodes(state.source)['picks.psy.actions'] || '';
      if (/youtu\.?be|youtube\.com/.test(zhPsyAct)) errors.push('zh: psy 中文页禁挂 YouTube');
      for (const key of Object.keys(PSY_MVS)) {
        const mv = PSY_MVS[key];
        if (!zhPsyAct.includes(mv.qq)) errors.push('zh: psy 缺 ' + mv.name + ' QQ 音乐 MV');
        if (!new RegExp('<a class="pick-link pick-link-(?:featured|secondary)" href="https:\\/\\/y\\.qq\\.com\\/n\\/ryqq_v2\\/mv\\/' + (mv.qq.split('/').pop()) + '"[^>]*>[\\s\\S]*?' + mv.name.replace(' ', '\\s') + '[\\s\\S]*?<\\/a>').test(zhPsyAct))
          errors.push('zh: psy ' + mv.name + ' 按钮须写明歌名');
      }
      if (/si=/.test(zhPsyAct)) errors.push('zh: psy 按钮不得带 si 跟踪');
      const zhPsyNote = extractNodes(state.source)['picks.psy.note'] || '';
      for (const token of ['同一歌手', 'PSY', 'QQ 音乐', 'YouTube'])
        if (!zhPsyNote.includes(token)) errors.push('zh: psy note 缺标记 "' + token + '"');
      for (const lang of LANGS) {
        const nodes = extractNodes(state.pages[lang] || '');
        const act = nodes['picks.psy.actions'] || '';
        if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': psy 大陆链接泄漏');
        for (const key of Object.keys(PSY_MVS)) {
          const mv = PSY_MVS[key];
          if (!act.includes(mv.yt)) errors.push(lang + ': psy 缺 ' + mv.name + ' YouTube 链接');
        }
        if (/si=/.test(act)) errors.push(lang + ': psy 按钮不得带 si 跟踪');
        const note = nodes['picks.psy.note'] || '';
        if (!/PSY/.test(note)) errors.push(lang + ': psy note 缺 PSY');
      }
    }

    /* 2026-12-04 站长指定：新建 Crayon Pop《Bar Bar Bar》卡。中文 QQ 音乐官方 MV
       （站长要求「国内源由我核实」），外文 YouTube 官方舞蹈版（안무버전），版本差异须写明。 */
    {
      const CP_QQ = 'y.qq.com/n/ryqq_v2/mv/w0016pwl1wi';
      const CP_YT = 'https://youtu.be/yMqL1iWfku4';
      const CP_UHEE_ZH = 'https://music.163.com/mv?id=239037';
      const CP_UHEE_YT = 'https://youtu.be/yyDG3BQRdDY';
      const zhAct = extractNodes(state.source)['picks.crayonpop.actions'] || '';
      if (!zhAct.includes(CP_QQ)) errors.push('zh: crayonpop 缺 QQ 音乐官方 MV');
      /* 2026-12-16 站长：副曲《어이 Uh-ee》大陆有官方 MV，中文页副按钮改走网易云 mv?id=239037，
         按钮须写「看 MV」（MV 页禁写「听歌」），不得再挂 YouTube / si=；外文页维持 YouTube 副链接。 */
      if (!zhAct.includes(CP_UHEE_ZH)) errors.push('zh: crayonpop 缺 Uh-ee 网易云大陆通道副链接');
      if (/youtu\.?be|youtube\.com|si=/.test(zhAct))
        errors.push('zh: crayonpop 中文页禁挂 YouTube / si');
      if (!/同一组合另一曲/.test(zhAct)) errors.push('zh: crayonpop 副按钮须标明同一组合另一曲');
      const uhIdx = zhAct.indexOf('239037');
      const zhUhBtn = uhIdx < 0 ? '' : zhAct.slice(zhAct.lastIndexOf('<a', uhIdx), zhAct.indexOf('</a>', uhIdx) + 4);
      if (!/在网易云看/.test(zhUhBtn)) errors.push('zh: crayonpop 副按钮须写「看 MV」（MV 页禁写听歌）');
      if (/听歌/.test(zhUhBtn)) errors.push('zh: crayonpop 副按钮禁写「听歌」（这是 MV 页）');
      const zhNote = extractNodes(state.source)['picks.crayonpop.note'] || '';
      for (const token of ['QQ 音乐', '舞蹈版', '2013-06-20'])
        if (!zhNote.includes(token)) errors.push('zh: crayonpop note 缺标记 "' + token + '"');
      if (/大陆.{0,8}无该曲 MV|大陆无 MV/.test(zhNote))
        errors.push('zh: crayonpop note 不得再写「大陆无该 MV」（网易云 mv?id=239037 有官方 MV）');
      for (const lang of LANGS) {
        const nodes = extractNodes(state.pages[lang] || '');
        const act = nodes['picks.crayonpop.actions'] || '';
        if (!act.includes(CP_YT)) errors.push(lang + ': crayonpop 缺 YouTube 舞蹈版链接');
        if (/y\.qq\.com|music\.163\.com|si=/.test(act)) errors.push(lang + ': crayonpop 大陆链接泄漏 / si');
        if (!act.includes(CP_UHEE_YT))
          errors.push(lang + ': crayonpop 缺 Uh-ee YouTube 副链接');
        if (!/Bar Bar Bar/.test(nodes['picks.crayonpop.title'] || '')) errors.push(lang + ': crayonpop 标题缺歌名');
        const note = nodes['picks.crayonpop.note'] || '';
        if (/no mainland MV exists|大陸に MV がない|본토에 MV가 없/i.test(note))
          errors.push(lang + ': crayonpop note 不得再写「大陆无 MV」');
      }
    }

    /* 2026-12-07 站长截图：AI 视频卡链接的是 조선힙스터《도포자락 Flow》，
       旧的 도깨비비트《인간이 되라》封面与描述必须全部撤掉；四语标题/描述/日期/时长
       必须与视频本体一致。国内无收录，四语直挂原频道 YouTube；醒目 AI 标记、
       写明未正式发行，不得冒充官方 MV。 */
    {
      const AI_YT = 'https://youtu.be/Xs4nzxrSVgA';
      const AI_YT_OLD = 'https://youtu.be/VLhBeXzLmM8';
      const AI_IMG = 'assets/mv-joseonhipster-flow.jpg';
      const AI_WEBP = 'assets/mv-joseonhipster-flow.webp';
      const AI_WEBP_REMOTE = '../assets/mv-joseonhipster-flow.webp';
      /* 旧视频名与旧封面文件名一律不许在任何语言页回潮 */
      const OLD_TOKENS = ['도깨비비트', 'DOKKAEBI', '인간이 되라', 'Be Human', '人間になれ',
        '做人吧', 'mv-dokkaebi', '2026-11-28', '4 分 43 秒', '4分43秒', '4 minutes 43 seconds'];
      const aiCardRe = /<article class="pick-card ai-video-card">[\s\S]*?<\/article>/;
      const aiCard = (state.source.match(aiCardRe) || [])[0] || '';
      if (!aiCard) errors.push('zh: AI 视频卡缺失');
      if (!aiCard.includes(AI_YT)) errors.push('zh: AI 视频卡缺指定 YouTube 链接 Xs4nzxrSVgA');

      if (aiCard.includes(AI_YT_OLD)) errors.push('zh: AI 视频卡旧链接 VLhBeXzLmM8 未清除');
      if (/si=/.test(aiCard)) errors.push('zh: AI 视频卡不得带 si 跟踪');
      if (!/src="assets\/mv-joseonhipster-flow\.jpg"/.test(aiCard))
        errors.push('zh: AI 视频卡封面未换成 조선힙스터《도포자락 Flow》');
      if (!/srcset="assets\/mv-joseonhipster-flow\.webp"/.test(aiCard))
        errors.push('zh: AI 视频卡 WebP 封面未换成 조선힙스터《도포자락 Flow》');
      for (const f of [AI_IMG, AI_WEBP])
        if (!fs.existsSync(path.join(ROOT, f))) errors.push('封面文件缺失: ' + f);
      if (!/<span class="ai-badge">AI<\/span>/.test(aiCard)) errors.push('zh: AI 视频卡缺醒目 AI 标记');
      const zhNodes = extractNodes(state.source);
      const zhAct = zhNodes['picks.aivideo.actions'] || '';
      if (!zhAct.includes('https://www.youtube.com/@%EC%A1%B0%EC%84%A0%ED%9E%99%EC%8A%A4%ED%84%B0'))
        errors.push('zh: aivideo 缺 조선힙스터 频道副链接');
      if (!/class="pick-link pick-link-sub"/.test(zhAct))
        errors.push('zh: aivideo 频道副链接须用 pick-link-sub 样式');
      const zhBadge = zhNodes['picks.aivideo.badgeText'] || '';
      if (!/AI 创作/.test(zhBadge) || !/非官方发行/.test(zhBadge))
        errors.push('zh: AI 视频 badge 须写明 AI 创作 · 非官方发行');
      const zhNote = zhNodes['picks.aivideo.note'] || '';
      for (const token of ['QQ 音乐与网易云都没有', '未正式发行', '不标注「官方 MV」', '2026-04-28'])
        if (!zhNote.includes(token)) errors.push('zh: aivideo note 缺标记 "' + token + '"');
      for (const token of ['조선힙스터', '도포자락 Flow'])
        if (!(zhNodes['picks.aivideo.title'] || '').includes(token))
          errors.push('zh: aivideo 标题缺 "' + token + '"');
      if (!/3 分 44 秒/.test(zhNodes['picks.aivideo.desc'] || ''))
        errors.push('zh: aivideo 描述缺真实时长 3 分 44 秒');
      const zhAIVideoCopy = Object.entries(zhNodes)
        .filter(([k]) => k.startsWith('picks.aivideo.'))
        .map(([, v]) => v).filter(v => typeof v === 'string').join(' ');
      for (const token of OLD_TOKENS)
        if (aiCard.includes(token) || zhAIVideoCopy.includes(token))
          errors.push('zh: aivideo 残留旧视频标记 "' + token + '"');
      for (const lang of LANGS) {
        const nodes = extractNodes(state.pages[lang] || '');
        const langAiCard = ((state.pages[lang] || '').match(aiCardRe) || [])[0] || '';
        const aiVideoCopy = Object.entries(nodes)
          .filter(([k]) => k.startsWith('picks.aivideo.'))
          .map(([, v]) => v).filter(v => typeof v === 'string').join(' ');
        const act = nodes['picks.aivideo.actions'] || '';
        /* 2026-12-16 站长：aivideo 卡追加原频道副链接（不是单曲，是频道）。
           四语都要带同一频道链接，且用有样式的 pick-link-sub，主视频按钮保留。 */
        if (!act.includes('https://www.youtube.com/@%EC%A1%B0%EC%84%A0%ED%9E%99%EC%8A%A4%ED%84%B0'))
          errors.push(lang + ': aivideo 缺 조선힙스터 频道副链接');
        if (!/class="pick-link pick-link-sub"/.test(act))
          errors.push(lang + ': aivideo 频道副链接须用 pick-link-sub 样式');
        if (!act.includes(AI_YT)) errors.push(lang + ': aivideo 缺指定 YouTube 链接 Xs4nzxrSVgA');
        if (act.includes(AI_YT_OLD)) errors.push(lang + ': aivideo 旧链接 VLhBeXzLmM8 未清除');
        if (/y\.qq\.com|music\.163\.com|si=/.test(act)) errors.push(lang + ': aivideo 大陆链接泄漏 / si');
        const p = state.pages[lang] || '';
        if (!p.includes('<span class="ai-badge">AI</span>')) errors.push(lang + ': AI 视频卡缺醒目 AI 标记');
        if (!p.includes('../' + AI_IMG)) errors.push(lang + ': aivideo 封面未换成新视频缩略图');
        if (!p.includes(AI_WEBP_REMOTE)) errors.push(lang + ': aivideo WebP 封面未换成新视频缩略图');
        const badge = nodes['picks.aivideo.badgeText'] || '';
        if (!/AI/.test(badge)) errors.push(lang + ': aivideo badge 缺 AI 字样');
        const note = nodes['picks.aivideo.note'] || '';
        if (!/2026-04-28/.test(note)) errors.push(lang + ': aivideo note 缺发布日期 2026-04-28');
        const title = nodes['picks.aivideo.title'] || '';
        if (!/도포자락 Flow/.test(title)) errors.push(lang + ': aivideo 标题缺真实曲名 도포자락 Flow');
        for (const token of OLD_TOKENS)
          if (langAiCard.includes(token) || aiVideoCopy.includes(token))
            errors.push(lang + ': aivideo 残留旧视频标记 "' + token + '"');
      }
    }
    /* 2026-12-06 站长截图反馈「别放游戏区」：AI 视频卡是音乐内容，必须留在听 K-pop
       音乐区（picks-kpop 之后、端游子标题之前），不许塞回手游区。 */
    for (const lang of ['zh', ...LANGS]) {
      const p = lang === 'zh' ? state.source : (state.pages[lang] || '');
      const kAt = p.indexOf('id="picks-kpop"');
      const aiAt = p.indexOf('class="pick-card ai-video-card"');
      /* 导航菜单里也有 nav.picks.game.pc，必须锁定正文里的端游子标题 */
      const gameAt = p.indexOf('picks-subhead-platform" data-i18n="nav.picks.game.pc"');
      if (!(kAt >= 0 && aiAt > kAt && gameAt > aiAt))
        errors.push(lang + ': AI 视频卡必须在听 K-pop 音乐区，不许放进游戏区');
    }

    /* 2026-12-02 站长要求：①《来自星星的你》站长备注改弹窗（同译名说明样式）；
       ②弹窗居中、不许置底；③竖版剧集海报不许裁掉剧名大字。 */
    const D3_MODAL = 'drama3-review-modal';
    const D3_TOKEN = { zh: ['大长今', '呼唤', '共同前提'], en: ['Dae Jang Geum', 'classroom sing-along', 'watched'],
      ja: ['大長今', '呼喚', '共通の前提'], ko: ['대장금', '호환', '공통된 전제'] };
    const tallPosters = (state.source.match(/class="pick-image pick-image-poster poster-tall"/g) || []).length;
    if (tallPosters < 18) errors.push('zh: 竖版剧集海报 poster-tall 标记不足（' + tallPosters + '）');
    if (!/\.pick-image-poster\.poster-tall\s*\{[^}]*object-fit:\s*contain/.test(state.css))
      errors.push('css: 竖版剧集海报必须 object-fit: contain 完整显示（不裁剧名大字）');
    if (!/\.review-modal\s*\{[^}]*align-items:\s*center/.test(state.css))
      errors.push('css: 弹窗必须居中（align-items: center），不许置底');
    if (/\.review-modal\s*\{[^}]*align-items:\s*flex-end/.test(state.css))
      errors.push('css: 弹窗仍置底（align-items: flex-end）');
    if (!/\.review-modal-panel\s*\{[^}]*border-radius:\s*18px/.test(state.css))
      errors.push('css: 居中弹窗面板须四角圆角（18px）');
    for (const lang of ['zh', ...LANGS]) {
      const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
      const nodes = extractNodes(page);
      const review = nodes['picks.drama3.review'] || '';
      for (const token of D3_TOKEN[lang])
        if (!review.includes(token)) errors.push(lang + ': drama3 站长备注丢失关键词 "' + token + '"');
      if (/^站长备注[:：]|^Webmaster's note:|^運営者のメモ：|^운영자의 한마디:/.test(review))
        errors.push(lang + ': drama3 弹窗正文不该重复「站长备注」前缀（标题已承担）');
      const cardMatch = page.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.drama3\.label">[\s\S]*?<\/article>/);
      if (!cardMatch) {
        errors.push(lang + ': drama3 card missing');
      } else {
        if (/class="pick-review"/.test(cardMatch[0]))
          errors.push(lang + ': drama3 站长备注不得内联，必须是弹窗入口');
        if (!cardMatch[0].includes('data-review-open="' + D3_MODAL + '"'))
          errors.push(lang + ': drama3 卡缺弹窗入口按钮');
      }
      if (!page.includes('data-i18n="picks.drama3.reviewButton"'))
        errors.push(lang + ': drama3 入口按钮文案 key 缺失');
      if (!page.includes('data-i18n="picks.drama3.reviewTitle"'))
        errors.push(lang + ': drama3 弹窗标题 key 缺失');
      if (!page.includes('data-i18n-aria-label="picks.drama3.reviewCloseAria"'))
        errors.push(lang + ': drama3 弹窗关闭 aria key 缺失');
      const modalStart = page.indexOf('<div class="review-modal" id="' + D3_MODAL + '"');
      if (modalStart < 0) {
        errors.push(lang + ': drama3 站长备注弹窗缺失');
      } else {
        const modal = page.slice(modalStart);
        if (!/^<div class="review-modal"[^>]*\bhidden>/.test(modal))
          errors.push(lang + ': drama3 弹窗必须默认 hidden');
        if (!modal.includes('role="dialog"') || !modal.includes('aria-modal="true"'))
          errors.push(lang + ': drama3 弹窗缺 dialog 语义');
        if (!modal.includes('class="review-modal-body" data-i18n="picks.drama3.review"'))
          errors.push(lang + ': drama3 弹窗正文缺失');
        if (!modal.includes('data-review-close'))
          errors.push(lang + ': drama3 弹窗关闭控件缺失');
      }
    }
  }
  /* 2026-12-02 站长追加：①横版缩略图不许在 210px 窄列里被 cover 裁成竖条，
     须通栏按自然比例完整显示；②弹窗加底部「收起」按钮，手机上滚到底就能关；
     ③剧集板块参考 K-pop 改成图片在上：竖版海报通栏居中、限高 300px。 */
  {
    /* 核心布局不依赖 :has()：基础 .pick-poster-row 就是单列 1fr。
       旧手机浏览器不支持 :has() 时，若仍靠 :has 改单列 + 靠 150px 限宽，
       横版 MV 图会被压成 150px 小条（站长 2026-12-02 反馈「手机端不显示图片」）。 */
    if (!/^\.pick-poster-row\s*\{[^}]*grid-template-columns:\s*1fr\s*[;}]/m.test(state.css))
      errors.push('css: 基础 pick-poster-row 必须单列 1fr，不依赖 :has()');
    const mobileBlock = (state.css.match(/@media\s*\(max-width:\s*420px\)\s*\{[\s\S]*?\n\}/) || [''])[0];
    if (/\.pick-figure-poster\s*\{[^}]*max-width:\s*150px/.test(mobileBlock))
      errors.push('css: 手机端 figure 不许 150px 上限（旧浏览器无 :has 时会把横版图压成小条）');
    // 剧集卡片：竖版海报限高 + 居中（桌面规则，与 :has 无关）
    if (!/\.pick-image-poster\.poster-tall\s*\{[^}]*height:\s*300px/.test(state.css))
      errors.push('css: 竖版海报图带须限高 300px，防卡片过长');
    if (!/\.pick-image-poster\.poster-tall\s*\{[^}]*object-position:\s*center[;}]/.test(state.css))
      errors.push('css: 竖版海报须在通栏带里居中显示');
    // 横版缩略图：非 poster-tall 的 pick-image-poster 必须完整显示
    if (!/\.pick-poster-row:has\(\.pick-image-poster:not\(\.poster-tall\)\)\s*\{[^}]*grid-template-columns:\s*1fr/.test(state.css))
      errors.push('css: 横版缩略图卡必须通栏（grid-template-columns: 1fr），不许留 210px 窄列');
    if (!/\.pick-image-poster:not\(\.poster-tall\)\s*\{[^}]*object-fit:\s*contain/.test(state.css))
      errors.push('css: 横版缩略图必须 object-fit: contain 完整显示，不许 cover 裁切');
    if (!/\.pick-image-poster:not\(\.poster-tall\)\s*\{[^}]*height:\s*auto/.test(state.css))
      errors.push('css: 横版缩略图必须 height: auto 按自然比例，不许撑满卡片高度');
    // 横竖两类都不许退回 cover 裁切
    if (/\.pick-image-poster:not\(\.poster-tall\)\s*\{[^}]*object-fit:\s*cover/.test(state.css))
      errors.push('css: 横版缩略图退回 object-fit: cover');

    const DONE_TEXT = { zh: '收起', en: 'Close', ja: '閉じる', ko: '닫기' };
    for (const slug of ['universe', 'drama3']) {
      const key = 'picks.' + slug + '.reviewDone';
      for (const lang of ['zh', ...LANGS]) {
        const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
        if (!page.includes('data-i18n="' + key + '"'))
          errors.push(lang + ': ' + slug + ' 弹窗缺收起按钮 data-i18n="' + key + '"');
        const doneBtn = page.match(new RegExp('<button[^>]*data-i18n="' + key + '"[^>]*>'));
        if (!doneBtn || !doneBtn[0].includes('data-review-close'))
          errors.push(lang + ': ' + slug + ' 收起按钮缺 data-review-close 关闭钩子');
        if (!page.includes('class="review-modal-foot"'))
          errors.push(lang + ': ' + slug + ' 弹窗缺 review-modal-foot 容器');
        const nodes = extractNodes(page);
        if (nodes[key] !== DONE_TEXT[lang])
          errors.push(lang + ': ' + slug + ' 收起按钮文案错误 -> ' + nodes[key]);
      }
    }
    if (!/\.review-modal-done\s*\{[^}]*min-height:\s*44px/.test(state.css))
      errors.push('css: 收起按钮须 min-height: 44px 给手机足够触控面积');

    /* 2026-12-02 站长纠正：T-ara 事件不要用弹窗，按 minty 的样子单独做专题页 report/tara/，
       卡片只留一条「专题报道：事件始末」指路。口径仍是中立：只列可核实时间线，
       不写「霸凌属实」，也不写成「纯属误会」。 */
    {
      const report = state.reportTara || '';
      if (!report) errors.push('report/tara/index.html 缺失或为空');
      else {
        for (const token of ['T-ara 事件始末', '不对当事人是非作判断', '没有警方或法院', '2017-02-08', '2024-11', '来源'])
          if (!report.includes(token)) errors.push('report/tara: 缺关键内容 "' + token + '"');
        if (/霸凌属实|集体霸凌属实|霸凌是真的/.test(report))
          errors.push('report/tara: 不得替当事人下「霸凌属实」结论');
        if (!report.includes('report-hero') || !report.includes('class="fact-table"'))
          errors.push('report/tara: 缺专题页骨架（report-hero / fact-table）');
        if (!report.includes('回到《Day By Day》那张卡'))
          errors.push('report/tara: 缺回到卡片的链接');
        if (!report.includes('href="../minty/"'))
          errors.push('report/tara: 缺与 minty 专题页的互链');
      }
      if (!state.sitemap.includes('/report/tara/')) errors.push('sitemap 缺 report/tara/ 条目');
      /* 2026-12-08 站长：脸红的思春期成员变动做成中文专题页 report/bolbbalgan4/，
         引用 DenQ 的 YouTube 解说视频作来源；口径中立，只列可核实时间线，
         区分当事人说法与网友猜测，不替当事人下结论。 */
      {
        const rep = state.reportBol4 || '';
        if (!rep) errors.push('report/bolbbalgan4/index.html 缺失或为空');
        else {
          for (const token of ['脸红的思春期', '禹智润', '安智煐', '2019-04-02', '不替当事人下结论', '来源',
                               's1dTRTi3qsI', 'report-hero', 'class="fact-table"'])
            if (!rep.includes(token)) errors.push('report/bolbbalgan4: 缺关键内容 "' + token + '"');
          /* 2026-12-08 站长追问专题页「没有加按钮？」：听歌按钮必须与主站《给你宇宙》卡同款，
             三条 QQ 音乐链接不得缺，且主按钮 featured / 另两首 secondary 的层级要保留。 */
          for (const token of ['id="listen"', '想听歌：三首官方 MV',
                               'https://y.qq.com/n/ryqq_v2/mv/v0021s06nk5',
                               'https://y.qq.com/n/ryqq_v2/mv/b0034ldz2x2',
                               'https://y.qq.com/n/ryqq_v2/mv/s003434ui9k',
                               'pick-link pick-link-featured', 'pick-link pick-link-secondary'])
            if (!rep.includes(token)) errors.push('report/bolbbalgan4: 缺听歌按钮 "' + token + '"');
          if (/收入分配不均属实|人气差异属实|闹翻属实/.test(rep))
            errors.push('report/bolbbalgan4: 不得把网友猜测写成结论');
          if (!rep.includes('href="../minty/"') || !rep.includes('href="../tara/"'))
            errors.push('report/bolbbalgan4: 缺与 minty/tara 专题页的互链');
          if (!rep.includes('../../index.html#picks-kpop'))
            errors.push('report/bolbbalgan4: 缺回到 K-pop 卡片的链接');
          /* 2026-12-16 站长：删掉「对照……的写法」这种写给维护者看的编辑口吻，改读者视角。 */
          if (/对照[\s\S]{0,120}的写法|两篇专题的写法/.test(rep))
            errors.push('report/bolbbalgan4: 不得出现「对照……的写法」编辑口吻');
          /* 2026-12-16 站长：截图里的韩语 YouTube 社区评论补进专题，网友留言单列、不作事实。
             新章节 #community 必在、且必须保留「不列为事实」边界声明与去重视说明。 */
          for (const token of ['id="community"', '韩语社区的声音', 'YouTube 评论区',
                               'ji-ik4ex', '网友留言', '不列为事实', '已去重',
                               'href="#community"'])
            if (!rep.includes(token)) errors.push('report/bolbbalgan4: 缺社区声音章节 "' + token + '"');
          if (!/患上焦虑症[\s\S]{0,240}网友说法/.test(rep))
            errors.push('report/bolbbalgan4: 社区留言的未证实说法缺边界声明');
          if (!state.sitemap.includes('/report/bolbbalgan4/'))
            errors.push('sitemap 缺 report/bolbbalgan4/ 条目');
        }
      }
      /* 2026-12-08 站长：Stellar《공부하세요》专题页，讲清争议不在《学习吧》本身，
         而在 2014 年《Marionette》后的路线；成员说法与公司反驳并列，不下结论。 */
      {
        const rep = state.reportStellar || '';
        if (!rep) errors.push('report/stellar/index.html 缺失或为空');
        else {
          for (const token of ['Stellar', '스텔라', '공부하세요', '学习吧', 'Marionette',
                               '19 禁', '佳英', '崔炳民', '不替任何一方定性', 'report-hero',
                               'class="fact-table"', 'id="listen"'])
            if (!rep.includes(token)) errors.push('report/stellar: 缺关键内容 "' + token + '"');
          /* 2026-12-16 站长：Marionette 首次出现处须备注中文译名「提线木偶」。 */
          if (!rep.includes('《Marionette（提线木偶）》'))
            errors.push('report/stellar: Marionette 首次出现处缺「提线木偶」译名备注');
          if (/공부하세요[^。]{0,40}引发争议/.test(rep))
            errors.push('report/stellar: 不得把争议归因于《学习吧》本身');
          if (!rep.includes('https://y.qq.com/n/m/detail/mv/index.html?vid=q0012sypyu1'))
            errors.push('report/stellar: 缺 QQ 音乐 MV 按钮');
          if (!rep.includes('href="../bolbbalgan4/"') || !rep.includes('href="../minty/"') || !rep.includes('href="../tara/"'))
            errors.push('report/stellar: 缺与其他专题页的互链');
          if (!rep.includes('../../index.html#picks-kpop')) errors.push('report/stellar: 缺回到 K-pop 卡片的链接');
          /* 2026-12-16 站长：删掉「对照……的写法」这种写给维护者看的编辑口吻，改读者视角。 */
          if (/对照[\s\S]{0,120}的写法|两篇专题的写法/.test(rep))
            errors.push('report/stellar: 不得出现「对照……的写法」编辑口吻');
          if (!state.sitemap.includes('/report/stellar/')) errors.push('sitemap 缺 report/stellar/ 条目');
        }
      }
      /* 四语 Stellar 卡都要挂中文专题页入口；外文页必须回指根目录，否则 404。 */
      {
        if (!state.source.includes('href="report/stellar/"')) errors.push('zh: Stellar 卡缺专题页入口');
        for (const lang of LANGS) {
          const page = state.pages[lang] || '';
          if (page.includes('href="report/stellar/"'))
            errors.push(lang + ': 专题入口相对路径未回指根目录（外文页会 404）');
          if (!page.includes('href="../report/stellar/"'))
            errors.push(lang + ': Stellar 卡缺专题页入口或前缀不对');
        }
      }
      /* 2026-12-09 站长：「差点找不到的旧报」= report/bolbbalgan4/ 专题页原来没在主站挂入口。
         四语 BOL4《给你宇宙》卡都要挂中文专题入口；外文页须回指根目录，否则 404。 */
      {
        if (!state.source.includes('href="report/bolbbalgan4/"'))
          errors.push('zh: BOL4 卡缺 report/bolbbalgan4/ 专题入口（旧报 Again 找不到）');
        for (const lang of LANGS) {
          const page = state.pages[lang] || '';
          if (page.includes('href="report/bolbbalgan4/"'))
            errors.push(lang + ': BOL4 专题入口相对路径未回指根目录（外文页会 404）');
          if (!page.includes('href="../report/bolbbalgan4/"'))
            errors.push(lang + ': BOL4 卡缺 report/bolbbalgan4/ 专题入口');
        }
      }
      /* 2026-12-08 站长截图：Hari《귀요미송》中文按钮原写「看 MV」却链到 song 页；
         网易云该曲详情无 mv 字段（只有音源页）。按钮必须写「听歌」；
         三语 YouTube 是官方音源视频，不能写 official MV / 公式 MV / 뮤직비디오。 */
      {
        const actionsOf = (html) => {
          const m = (html || '').match(/data-i18n="picks\.harigwiyomi\.actions">([\s\S]*?)<\/div>/);
          return m ? m[1] : '';
        };
        const zhActions = actionsOf(state.source);
        if (!zhActions.includes('https://music.163.com/song?id=26418242'))
          errors.push('zh: harigwiyomi 主按钮应链到网易云 song 页');
        if (!zhActions.includes('在网易云听歌（大陆通道）') || zhActions.includes('看 MV'))
          errors.push('zh: harigwiyomi 按钮必须写「听歌」，不得写「看 MV」');
        const expected = {
          en: 'Watch the official audio video on YouTube',
          ja: 'YouTube で公式音源動画を視聴',
          ko: 'YouTube에서 공식 음원 영상 보기'
        };
        for (const lang of LANGS) {
          const actions = actionsOf(state.pages[lang]);
          if (!actions.includes(expected[lang]))
            errors.push(lang + ': harigwiyomi 按钮文案应为官方音源视频');
          if (/official MV|公式 MV|뮤직비디오/.test(actions))
            errors.push(lang + ': harigwiyomi 按钮不得写 MV');
        }
      }
      /* 2026-12-15 站长截图：Lalal《Square Eyes》中文按钮原写「看 MV」却链到网易云 song 页；
         网易云该曲详情无 mv 字段（只有音源页）。按钮必须写「听歌」；
         三语 YouTube 是本人频道的低预算自制 MV（视频标题含「저예산 MV」），写官方 MV 属实保留。 */
      {
        const actionsOf = (html) => {
          const m = (html || '').match(/data-i18n="picks\.lalalsquareeyes\.actions">([\s\S]*?)<\/div>/);
          return m ? m[1] : '';
        };
        const zhActions = actionsOf(state.source);
        if (!zhActions.includes('https://music.163.com/song?id=2042841789'))
          errors.push('zh: lalalsquareeyes 主按钮应链到网易云 song 页');
        if (!zhActions.includes('在网易云听歌（大陆通道）') || zhActions.includes('看 MV'))
          errors.push('zh: lalalsquareeyes 按钮必须写「听歌」，不得写「看 MV」');
        for (const lang of LANGS) {
          const actions = actionsOf(state.pages[lang]);
          if (!actions.includes('https://youtu.be/iyRpQZYsbEY'))
            errors.push(lang + ': lalalsquareeyes 按钮应链到本人频道 YouTube MV');
        }
      }
      /* 2026-12-15 站长：Minty 大陆无《Rat Chat》MV，中文补网易云单曲页；
         四语都要带同一歌手的 YouTube Rat Chat 副链接，且用有样式的 pick-link-sub。 */
      {
        const actionsOf = (html) => {
          const m = (html || '').match(/data-i18n="picks\.minty\.actions">([\s\S]*?)<\/div>/);
          return m ? m[1] : '';
        };
        const zhActions = actionsOf(state.source);
        if (!zhActions.includes('https://music.163.com/song?id=1347672947'))
          errors.push('zh: minty 缺《Rat Chat》网易云单曲副链接');
        if (!/在网易云听《Rat Chat》/.test(zhActions))
          errors.push('zh: minty Rat Chat 副链接须写「听」，不得写「看 MV」');
        for (const lang of LANGS) {
          const actions = actionsOf(state.pages[lang]);
          if (!actions.includes('https://youtu.be/Ch2-Je3ELbY'))
            errors.push(lang + ': minty 缺 YouTube Rat Chat 副链接');
          if (!/class="pick-link pick-link-sub"/.test(actions))
            errors.push(lang + ': minty Rat Chat 副链接须用 pick-link-sub 样式');
        }
      }
      /* 2026-12-05 死链：外文页专题入口必须回指中文专题页，不能留在 /en|ja|ko/report/ 下。 */
      for (const lang of LANGS) {
        const page = state.pages[lang] || '';
        if (page.includes('href="report/minty/"') || page.includes('href="report/tara/"'))
          errors.push(lang + ': 专题入口相对路径未回指根目录（外文页会 404）');
        if (!page.includes('href="../report/minty/"')) errors.push(lang + ': minty 专题入口缺 ../ 前缀');
        if (!page.includes('href="../report/tara/"')) errors.push(lang + ': tara 专题入口缺 ../ 前缀');
      }
      for (const lang of ['zh', ...LANGS]) {
        const page = lang === 'zh' ? state.source : (state.pages[lang] || '');
        const cardMatch = page.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.daybyday\.label">[\s\S]*?<\/article>/);
        if (!cardMatch) { errors.push(lang + ': daybyday 卡缺失'); continue; }
        /* 2026-12-05：中文专题页不翻译，外文页入口须回指根目录，否则 /en/report/tara/ 404。 */
        const reportHref = lang === 'zh' ? 'href="report/tara/"' : 'href="../report/tara/"';
        if (!cardMatch[0].includes(reportHref))
          errors.push(lang + ': daybyday 卡缺 ' + reportHref + ' 专题入口');
        if (!cardMatch[0].includes('pick-report-link'))
          errors.push(lang + ': daybyday 专题入口须用 pick-report-link（与 minty 一致）');
        if (cardMatch[0].includes('data-review-open="tara-review-modal"'))
          errors.push(lang + ': daybyday 卡不得再用弹窗入口');
        if (page.includes('id="tara-review-modal"'))
          errors.push(lang + ': 页面不得再保留 tara 弹窗');
        if (page.includes('picks.daybyday.review'))
          errors.push(lang + ': 页面不得再保留 tara 弹窗 i18n 键');
      }
    }

    /* 2026-12-02 站长指定新增 MINNIE《In The Novel》：中文页挂网易云 MV 14600887
       （明确「这次用网易云，不用 QQ 音乐」），四语外文页挂 YouTube pPLX4Y37dD0（去 si）。
       发行日期 2023-01-26，排在 girlcrush(2023-02-05) 之后、minty(2019) 之前。 */
    {
      const MZ_LINK = 'music.163.com/mv?id=14600887';
      const MY_ID = 'pPLX4Y37dD0';
      const mZhAct = extractNodes(state.source)['picks.minnie.actions'] || '';
      if (!mZhAct.includes(MZ_LINK)) errors.push('zh: minnie 中文页须挂网易云 MV 14600887');
      if (/y\.qq\.com/.test(mZhAct)) errors.push('zh: minnie 中文页不得挂 QQ 音乐');
      if (/youtu\.?be|youtube\.com/.test(mZhAct)) errors.push('zh: minnie 中文页禁挂 YouTube');
      if (!assetRefs(state.source).includes(KPOP_IMAGE.minnie))
        errors.push('zh: minnie 缩略图 assets/mv-minnie.jpg 未被引用');
      for (const lang of LANGS) {
        const nodes = extractNodes(state.pages[lang] || '');
        const act = nodes['picks.minnie.actions'] || '';
        if (!act.includes('https://youtu.be/' + MY_ID))
          errors.push(lang + ': minnie 缺指定 YouTube pPLX4Y37dD0');
        if (/si=[A-Za-z0-9_-]+/.test(act)) errors.push(lang + ': minnie YouTube 不得带 si 跟踪');
        if (/y\.qq\.com|music\.163\.com/.test(act))
          errors.push(lang + ': minnie 外文页不得泄漏大陆链接');
        if (!nodes['picks.minnie.note'] || !nodes['picks.minnie.note'].includes('2023-01-26'))
          errors.push(lang + ': minnie 缺发行日期 2023-01-26');
        if (!nodes['picks.minnie.desc'] || !/G\)I-DLE|\(G\)I-DLE/.test(nodes['picks.minnie.desc']))
          errors.push(lang + ': minnie desc 须写明 (G)I-DLE 成员身份');
      }
    }

    /* 站长 2026-12-02：4MINUTE《이름이 뭐예요?》此前挂的 w00166jjwyw 是
       「K-Poppin' Dancing Queen 版」且播放接口 em:62 审核中；换成官方 MV
       a0015v5ss8u（播放量 102.6 万）。旧 vid 与版本描述不得回退。 */
    const fourAct = extractNodes(state.source)['picks.fourminute.actions'] || '';
    if (!fourAct.includes(KPOP_ZH_LINK.fourminute))
      errors.push('zh: fourminute 中文页须挂官方 MV ' + KPOP_ZH_LINK.fourminute);
    if (/w00166jjwyw/.test(fourAct)) errors.push('zh: fourminute 禁用审核中的旧 vid w00166jjwyw');
    const fourNote = extractNodes(state.source)['picks.fourminute.note'] || '';
    if (/K-Poppin|Dancing Queen/.test(fourNote)) errors.push('zh: fourminute note 不该再写 K-Poppin\' Dancing Queen 版');
  }
  /* 2026-12-01 站长新增四首歌：GIRLCRUSH / Orange Caramel / FIESTAR / 4MINUTE。
     长期规则「简中优先 Q 音乐，没有才去网易云」。FIESTAR 的 QQ vid k00132kbb74
     已失效（视频接口报「视频被外星人劫走」），按站长 2026-12-01 指令改挂网易云
     MV id=10799469，是「Q 音没有」的合规例外，其余三首仍走 QQ 音乐。
     外文页一律 YouTube；四语都按发行时间降序（精确到日）。
     GIRLCRUSH 一首四语统一用「+」格式：中/英/日 18+，韩语页 19+。 */
  {
    const AGE_MARK = { zh:'18+', en:'18+', ja:'18+', ko:'19+' };
    const pageOf = (lang) => lang === 'zh' ? state.source : (state.pages[lang] || '');
    for (const slug of ['girlcrush','catallena','fiestar','fourminute']) {
      const zhAct = extractNodes(state.source)['picks.' + slug + '.actions'] || '';
      if (!zhAct.includes(KPOP_ZH_LINK[slug]))
        errors.push('zh: ' + slug + ' 中文页缺 QQ 音乐大陆通道');
      if (slug === 'catallena') {
        /* 2026-12-16 站长：合卡追加《Shanghai Romance》副按钮，大陆无 MV，四语直挂 YouTube。 */
        if (!zhAct.includes('https://youtu.be/jxxoq7uqnbU'))
          errors.push('zh: catallena 缺 Shanghai Romance YouTube 副链接');
        const rest = zhAct.replace('https://youtu.be/jxxoq7uqnbU', '');
        if (/youtu\.?be|youtube\.com/.test(rest))
          errors.push('zh: catallena 主按钮禁挂 YouTube');
      } else if (/youtu\.?be|youtube\.com/.test(zhAct)) {
        errors.push('zh: ' + slug + ' 中文页禁挂 YouTube');
      }
      for (const lang of LANGS) {
        const act = extractNodes(state.pages[lang] || '')['picks.' + slug + '.actions'] || '';
        const ytNeed = KPOP_YT_ID[slug] ? ('https://youtu.be/' + KPOP_YT_ID[slug])
          : ('https://' + KPOP_ZH_LINK[slug]);
        if (!act.includes(ytNeed))
          errors.push(lang + ': ' + slug + (KPOP_YT_ID[slug] ? ' 缺 YouTube 链接' : ' 缺 B 站链接'));
        if (/y\.qq\.com|music\.163\.com/.test(act))
          errors.push(lang + ': ' + slug + ' 大陆链接泄漏');
      }
    }
    /* FIESTAR 大陆通道已退网易云：中文页 note 必须写明网易云，不得再声称 QQ 音乐可看 */
    const fiestarZhNote = extractNodes(state.source)['picks.fiestar.note'] || '';
    if (!/网易云音乐/.test(fiestarZhNote))
      errors.push('zh: fiestar note 须写明网易云音乐（QQ 视频已下架）');
    if (/在 QQ 音乐看|QQ 音乐看 MV/.test(fiestarZhNote))
      errors.push('zh: fiestar note 不得再声称 QQ 音乐可看');

    for (const lang of ['zh', ...LANGS]) {
      const note = extractNodes(pageOf(lang))['picks.girlcrush.note'] || '';
      if (!note.includes(AGE_MARK[lang]))
        errors.push(lang + ': girlcrush 缺 ' + AGE_MARK[lang] + ' 年龄提示');
      if (lang === 'ko' && (/18禁|19금|18\+/.test(note) || !note.includes('19+')))
        errors.push('ko: girlcrush 韩语页须写 19+，不得写 18禁/19금/18+');
    }
  }

  /* 2026-12-04 站长：FIESTAR 自评 15+，MV 按钮加出生年月日门槛。
     不核验身份、不联网、不存储；只按填写日期判断是否满 15 岁，未满拦截、满则跳转。 */
  {
    const pageOf = (lang) => lang === 'zh' ? state.source : (state.pages[lang] || '');
    const AGE_KEYS = ['ageBadgeText','ageModalTitle','ageModalDesc','ageModalYear','ageModalMonth',
      'ageModalDay','ageYearBefore','ageModalCancel','ageModalSubmit'];
    for (const lang of ['zh', ...LANGS]) {
      const page = pageOf(lang);
      const nodes = extractNodes(page);
      if (!/<span class="age-badge">15\+<\/span>/.test(page))
        errors.push(lang + ': FIESTAR 卡缺醒目 15+ 徽章');
      if (!nodes['picks.fiestar.ageBadgeText'])
        errors.push(lang + ': FIESTAR 缺 ageBadgeText 文案');
      for (const k of AGE_KEYS)
        if (!nodes['picks.fiestar.' + k]) errors.push(lang + ': 年龄弹窗缺键 picks.fiestar.' + k);
      const acts = nodes['picks.fiestar.actions'] || '';
      if (!/class="pick-link pick-link-featured age-gated-link"/.test(acts))
        errors.push(lang + ': FIESTAR MV 按钮缺 age-gated-link');
      if (!/data-age-gate="fiestar"/.test(acts))
        errors.push(lang + ': FIESTAR MV 按钮缺 data-age-gate 钩子');
      /* 2026-12-07 站长：门槛按钮不得暴露 href，否则状态栏把目标链接提前显示。 */
      if (/\shref=/.test(acts) || /<a\b/.test(acts))
        errors.push(lang + ': FIESTAR 门槛按钮不得使用带 href 的链接');
      if (!/data-age-href="/.test(acts))
        errors.push(lang + ': FIESTAR 门槛按钮缺 data-age-href');
      if (!/15\+/.test(acts)) errors.push(lang + ': FIESTAR MV 按钮须标 15+');
      if (!/15\+/.test(nodes['picks.fiestar.note'] || ''))
        errors.push(lang + ': FIESTAR note 须写明 15+ 自评');
      if (!page.includes('id="fiestar-age-modal"')) errors.push(lang + ': 缺年龄确认弹窗');
      if ((page.match(/data-age-form/g) || []).length !== 4)
        errors.push(lang + ': 四个年龄弹窗各须一个表单钩子');
      for (const h of ['data-age-year','data-age-month','data-age-day'])
        if (!page.includes(h)) errors.push(lang + ': 年龄弹窗缺输入 ' + h);
      if (!page.includes('data-age-error')) errors.push(lang + ': 年龄弹窗缺错误提示位');
      if (!page.includes('data-age-close')) errors.push(lang + ': 年龄弹窗缺关闭钩子');
      if ((page.match(/data-age-gate="fiestar"/g) || []).length !== 1)
        errors.push(lang + ': data-age-gate 钩子须恰好一处');
    }
    for (const lang of LANGS) {
      const js = (dict[lang].js || {});
      for (const k of ['ageDenied','ageInvalid','ageFuture'])
        if (!js['picks.fiestar.' + k]) errors.push(lang + ': 年龄弹窗 js 缺键 ' + k);
    }
    /* 2026-12-22 站长：按 IIFE 边界截取 fiestar 门槛，避免新增 drhong 后阈值断言误命中别处。 */
    const fiesStart = state.appJs.indexOf('var AGE_MIN = 15;');
    const ageJs = fiesStart < 0 ? '' : state.appJs.slice(fiesStart, state.appJs.indexOf('})();', fiesStart));
    if (!/AGE_MIN\s*=\s*15\b/.test(ageJs)) errors.push('app.js: 年龄门槛阈值须为 15');
    if (!/var gate = el\.closest\('\[data-age-gate="fiestar"\]'\);\s*if \(gate\) \{\s*e\.preventDefault\(\)/.test(ageJs))
      errors.push('app.js: fiestar gate 链接点击须拦截默认跳转');
    if (!/function parseBirth|parseBirth\(/.test(ageJs)) errors.push('app.js: 缺出生年月日解析');
    if (!/getUTCFullYear\(\)\s*-\s*AGE_MIN/.test(ageJs)) errors.push('app.js: 缺满 15 岁判定');
    if (!/getAttribute\('data-age-href'\)/.test(ageJs))
      errors.push('app.js: 门槛须从 data-age-href 读取目标，不得读 href');
    if (!/window\.open\(href, '_blank', 'noopener,noreferrer'\)/.test(ageJs))
      errors.push('app.js: 通过后须在新标签打开原 MV 链接');
    if (!/showError\('picks\.fiestar\.ageDenied'\)/.test(ageJs))
      errors.push('app.js: 未满须拦截并提示 ageDenied');
    if (/localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest/.test(ageJs))
      errors.push('app.js: 年龄门槛不得联网或存储用户填写内容');
    if (!/\.age-badge\s*\{[^}]*background:\s*#B3261E/.test(state.css))
      errors.push('css: 15+ 徽章须醒目红底');
    if (!/\.age-modal\s*\{[^}]*align-items:\s*center[^}]*justify-content:\s*center/.test(state.css))
      errors.push('css: 年龄弹窗须居中');
  }

  /* 2026-12-04 站长：GIRLCRUSH 歌词含成人向暗示，四语统一「+」格式：中/英/日 18+、韩文 19+。
     门槛按 body data-lang 取 18/19；三个弹窗的月/日一律下拉；不核验、不联网、不存储。 */
  {
    const pageOf = (lang) => lang === 'zh' ? state.source : (state.pages[lang] || '');
    const GC_KEYS = ['ageModalTitle','ageModalDesc','ageModalYear','ageModalMonth',
      'ageModalDay','ageYearBefore','ageModalCancel','ageModalSubmit'];
    for (const lang of ['zh', ...LANGS]) {
      const page = pageOf(lang);
      const nodes = extractNodes(page);
      const acts = nodes['picks.girlcrush.actions'] || '';
      if (!/class="pick-link pick-link-featured age-gated-link"/.test(acts))
        errors.push(lang + ': GIRLCRUSH 按钮缺 age-gated-link');
      if (!/data-age-gate="girlcrush"/.test(acts))
        errors.push(lang + ': GIRLCRUSH 按钮缺 data-age-gate 钩子');
      /* 2026-12-07 站长：门槛按钮不得暴露 href，否则状态栏把目标链接提前显示。 */
      if (/\shref=/.test(acts) || /<a\b/.test(acts))
        errors.push(lang + ': GIRLCRUSH 门槛按钮不得使用带 href 的链接');
      if (!/data-age-href="/.test(acts))
        errors.push(lang + ': GIRLCRUSH 门槛按钮缺 data-age-href');
      if ((page.match(/data-age-gate="girlcrush"/g) || []).length !== 1)
        errors.push(lang + ': GIRLCRUSH gate 钩子须恰好一处');
      /* 卡片上必须直接看得见分级标签，不能只在按钮/说明里写 */
      const BADGE_MARK = { zh:'18+', en:'18+', ja:'18+', ko:'19+' };
      const badge = nodes['picks.girlcrush.ageBadge'] || '';
      const badgeText = nodes['picks.girlcrush.ageBadgeText'] || '';
      if (!/<span class="age-badge" data-i18n="picks\.girlcrush\.ageBadge"/.test(page))
        errors.push(lang + ': GIRLCRUSH 卡缺醒目分级徽章');
      if (!badge.includes(BADGE_MARK[lang]))
        errors.push(lang + ': GIRLCRUSH 徽章须写 ' + BADGE_MARK[lang] + '，实际 ' + badge);
      if (!badgeText) errors.push(lang + ': GIRLCRUSH 缺 ageBadgeText 文案');
      if (lang === 'ko' && (/18禁|19금|18\+/.test(badge + badgeText) || !badge.includes('19+')))
        errors.push('ko: GIRLCRUSH 徽章须用 19+，不得写 18禁/19금/18+');
      if (!page.includes('id="girlcrush-age-modal"'))
        errors.push(lang + ': 缺 girlcrush 年龄确认弹窗');
      for (const k of GC_KEYS)
        if (!nodes['picks.girlcrush.' + k]) errors.push(lang + ': girlcrush 弹窗缺键 ' + k);
      const title = nodes['picks.girlcrush.ageModalTitle'] || '';
      const want = lang === 'ko' ? '19' : '18';
      if (!title.includes(want)) errors.push(lang + ': girlcrush 标题须写 ' + want + '，实际 ' + title);
      if (!/18\+|19\+/.test(nodes['picks.girlcrush.note'] || ''))
        errors.push(lang + ': girlcrush note 须保留 18+/19+ 年龄标注');
      const months = page.match(/<select name="month" data-age-month required>[\s\S]*?<\/select>/g) || [];
      const days = page.match(/<select name="day" data-age-day required>[\s\S]*?<\/select>/g) || [];
      if (months.length !== 4) errors.push(lang + ': 月下拉须四个弹窗各一处，实际 ' + months.length);
      if (days.length !== 4) errors.push(lang + ': 日下拉须四个弹窗各一处，实际 ' + days.length);
      /* 2026-12-20 站长：月/日下拉首项多一个「-」占位，选项数各加一。 */
      for (const m of months)
        if ((m.match(/<option /g) || []).length !== 13) errors.push(lang + ': 月下拉须「-」占位 + 12 个选项');
      for (const d of days)
        if ((d.match(/<option /g) || []).length !== 32) errors.push(lang + ': 日下拉须「-」占位 + 31 个选项');
    }
    for (const lang of LANGS) {
      const js = dict[lang].js || {};
      for (const k of ['ageDenied','ageInvalid','ageFuture'])
        if (!js['picks.girlcrush.' + k]) errors.push(lang + ': girlcrush js 缺键 ' + k);
    }
    /* 第三个门槛(sixbomb)也用了同款 18/19 表达式，断言必须只看 girlcrush 段，
       否则把 girlcrush 改成 15:15 仍会被 sixbomb 的表达式蒙混过关。 */
    const gcStart = state.appJs.indexOf("var AGE_MIN = (document.body.getAttribute('data-lang')");
    /* 截到第二个 AGE_MIN 之前（sixbomb 门槛的起点），不能截到 gate 字符串——
       那样会把 sixbomb 自己的 18/19 表达式也包进来。 */
    const gcEnd = state.appJs.indexOf("var AGE_MIN = (document.body.getAttribute('data-lang')", gcStart + 1);
    const gcJs = state.appJs.slice(gcStart, gcEnd);
    if (!/data-lang'\)\s*===\s*'ko'\)\s*\?\s*19\s*:\s*18/.test(gcJs))
      errors.push('app.js: girlcrush 阈值须按语言取 18/19');
    if (!/var gate = el\.closest\('\[data-age-gate="girlcrush"\]'\);\s*if \(gate\) \{\s*e\.preventDefault\(\)/.test(gcJs))
      errors.push('app.js: girlcrush gate 点击须拦截默认跳转');
    if (!/getAttribute\('data-age-href'\)/.test(gcJs))
      errors.push('app.js: girlcrush 门槛须从 data-age-href 读取目标');
    if (!/showError\('picks\.girlcrush\.ageDenied'\)/.test(gcJs))
      errors.push('app.js: girlcrush 未满须拦截');
    if (!/showError\('picks\.girlcrush\.ageInvalid'\)/.test(gcJs))
      errors.push('app.js: girlcrush 无效日期须提示');
    if (/localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest/.test(gcJs))
      errors.push('app.js: girlcrush 年龄门槛不得联网或存储');
    if (!/\.age-modal-field input,\s*\.age-modal-field select/.test(state.css))
      errors.push('css: 下拉菜单须与输入框共用样式');
  }

  /* 2026-12-15 站长：SIX BOMB《10년만 기다려 베이베》MV 18禁（韩国 19禁）独立门槛。
     girlcrush 钩子有「恰好一处」约束，不能复用，所以另建 sixbomb gate / modal。 */
  {
    const pageOf = (lang) => lang === 'zh' ? state.source : (state.pages[lang] || '');
    const SB_KEYS = ['ageModalTitle','ageModalDesc','ageModalYear','ageModalMonth',
      'ageModalDay','ageYearBefore','ageModalCancel','ageModalSubmit'];
    for (const lang of ['zh', ...LANGS]) {
      const page = pageOf(lang);
      const nodes = extractNodes(page);
      const acts = nodes['picks.sixbomb.actions'] || '';
      if (!/class="pick-link pick-link-featured age-gated-link"/.test(acts))
        errors.push(lang + ': SIX BOMB 按钮缺 age-gated-link');
      if (!/data-age-gate="sixbomb"/.test(acts))
        errors.push(lang + ': SIX BOMB 按钮缺 data-age-gate 钩子');
      if (/\shref=/.test(acts) || /<a\b/.test(acts))
        errors.push(lang + ': SIX BOMB 门槛按钮不得使用带 href 的链接');
      /* 中文页过年龄门后开网易云 MV；外文页只能开 YouTube，大陆链接不得外泄。 */
      const wantHref = lang === 'zh'
        ? 'data-age-href="https://music.163.com/mv?id=5289047"'
        : 'data-age-href="https://youtu.be/nTWzGlowF80"';
      if (!acts.includes(wantHref))
        errors.push(lang + ': SIX BOMB 门槛目标错误，应为 ' + wantHref);
      if ((page.match(/data-age-gate="sixbomb"/g) || []).length !== 1)
        errors.push(lang + ': SIX BOMB gate 钩子须恰好一处');
      const BADGE_MARK = { zh:'18+', en:'18+', ja:'18+', ko:'19+' };
      const badge = nodes['picks.sixbomb.ageBadge'] || '';
      const badgeText = nodes['picks.sixbomb.ageBadgeText'] || '';
      if (!/<span class="age-badge" data-i18n="picks\.sixbomb\.ageBadge"/.test(page))
        errors.push(lang + ': SIX BOMB 卡缺醒目分级徽章');
      if (!badge.includes(BADGE_MARK[lang]))
        errors.push(lang + ': SIX BOMB 徽章须写 ' + BADGE_MARK[lang]);
      if (lang === 'ko' && (/18禁|19금|18\+/.test(badge + badgeText + (nodes['picks.sixbomb.note'] || '')) || !badge.includes('19+')))
        errors.push('ko: SIX BOMB 韩语页须只用 19+，不得写 18禁/19금/18+');
      if (!page.includes('id="sixbomb-age-modal"'))
        errors.push(lang + ': 缺 sixbomb 年龄确认弹窗');
      for (const k of SB_KEYS)
        if (!nodes['picks.sixbomb.' + k]) errors.push(lang + ': sixbomb 弹窗缺键 ' + k);
      const title = nodes['picks.sixbomb.ageModalTitle'] || '';
      const want = lang === 'ko' ? '19' : '18';
      if (!title.includes(want)) errors.push(lang + ': sixbomb 标题须写 ' + want);
    }
    for (const lang of LANGS) {
      const js = dict[lang].js || {};
      for (const k of ['ageDenied','ageInvalid','ageFuture'])
        if (!js['picks.sixbomb.' + k]) errors.push(lang + ': sixbomb js 缺键 ' + k);
    }
    const gcAt = state.appJs.indexOf('data-age-gate="girlcrush"');
    const sbJs = state.appJs.slice(state.appJs.indexOf(
      "var AGE_MIN = (document.body.getAttribute('data-lang') === 'ko') ? 19 : 18;", gcAt));
    if (!/data-lang'\)\s*===\s*'ko'\)\s*\?\s*19\s*:\s*18/.test(sbJs))
      errors.push('app.js: sixbomb 阈值须按语言取 18/19');
    if (!/var gate = el\.closest\('\[data-age-gate="sixbomb"\]'\);\s*if \(gate\) \{\s*e\.preventDefault\(\)/.test(sbJs))
      errors.push('app.js: sixbomb gate 点击须拦截默认跳转');
    if (!/showError\('picks\.sixbomb\.ageDenied'\)/.test(sbJs))
      errors.push('app.js: sixbomb 未满须拦截');
    if (/localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest/.test(sbJs))
      errors.push('app.js: sixbomb 门槛不得联网或存储');
  }

  /* 2026-12-22 站长：四个年龄弹窗的年月日一律下拉；年份从 1971 起，
     1970 年及以前并为「1970年之前」；日按月份与闰年收敛，提交时再校验一次。 */
  {
    const pageOf = (lang) => lang === 'zh' ? state.source : (state.pages[lang] || '');
    const THIS_YEAR = new Date().getFullYear();
    for (const lang of ['zh', ...LANGS]) {
      const page = pageOf(lang);
      const years = page.match(/<select name="year" data-age-year required>[\s\S]*?<\/select>/g) || [];
      if (years.length !== 4)
        errors.push(lang + ': 年份下拉须四个弹窗各一处，实际 ' + years.length);
      for (const sel of years) {
        if (!/<option value="before1970" data-i18n="picks\.(fiestar|girlcrush|sixbomb|drhong)\.ageYearBefore">/.test(sel))
          errors.push(lang + ': 年份下拉缺「1970年之前」选项');
        if (/(value="19\d{2}"|value="20\d{2}")/.test(sel) && /value="1900"/.test(sel))
          errors.push(lang + ': 年份下拉不得从 1900 起');
        for (let y = 1971; y <= THIS_YEAR; y++) {
          if (!sel.includes('<option value="' + y + '">' + y + '</option>'))
            errors.push(lang + ': 年份下拉缺 ' + y);
        }
        if ((sel.match(/<option /g) || []).length !== THIS_YEAR - 1971 + 3)
          errors.push(lang + ': 年份下拉选项数不符（占位「-」+ 1970年之前 + 1971~今年）');
      }
      /* 2026-12-20 站长：年月日三个下拉首项统一为「-」占位并默认选中，
         不再一打开就勾着「1970年之前」或 1 月 1 日。 */
      const allAgeSelects = page.match(/<select name="(?:year|month|day)" data-age-(?:year|month|day) required>[\s\S]*?<\/select>/g) || [];
      if (allAgeSelects.length !== 12)
        errors.push(lang + ': 出生日期下拉须四个弹窗各三处，实际 ' + allAgeSelects.length);
      for (const sel of allAgeSelects) {
        if (!/^<select name="(?:year|month|day)" data-age-(?:year|month|day) required><option value="" selected>-<\/option>/.test(sel))
          errors.push(lang + ': 出生日期下拉首项须为默认选中的「-」占位');
      }
      for (const slug of ['fiestar', 'girlcrush', 'drhong']) {
        const nodes = extractNodes(page);
        if (!nodes['picks.' + slug + '.ageYearBefore'])
          errors.push(lang + ': 缺 ' + slug + ' ageYearBefore 文案');
      }
    }
    for (const lang of ['zh', ...LANGS]) {
      for (const slug of ['fiestar', 'girlcrush']) {
        const invalid = (dict[lang].js || {})['picks.' + slug + '.ageInvalid'] || '';
        if (!/1970/.test(invalid) || !/1971/.test(invalid))
          errors.push(lang + ': ' + slug + ' 无效日期提示须写 1970/1971 新口径');
        if (/1900/.test(invalid))
          errors.push(lang + ': ' + slug + ' 无效日期提示残留 1900 旧口径');
      }
    }
    const js = state.appJs;
    if (!/function ageDaysInMonth\(/.test(js)) errors.push('app.js: 缺按月份算日数的工具函数');
    if (!/var AGE_YEAR_FLOOR = 1971;/.test(js)) errors.push('app.js: 年份下限须为 1971');
    if (!/mm === 2[\s\S]{0,220}yy % 4 === 0 && \(yy % 100 !== 0 \|\| yy % 400 === 0\)/.test(js))
      errors.push('app.js: 2 月须按闰年算 28/29 天');
    if (!/mm === 4 \|\| mm === 6 \|\| mm === 9 \|\| mm === 11/.test(js))
      errors.push('app.js: 4/6/9/11 月须算 30 天');
    if (!/function ageSyncDays\(/.test(js)) errors.push('app.js: 缺日下拉收敛函数');
    /* 2026-12-07 站长「重做」：日下拉按当月天数重建，不再只隐藏无效日期。 */
    if (!/dayEl\.innerHTML = ''/.test(js) || !/for \(var d = 1; d <= max; d\+\+\)/.test(js))
      errors.push('app.js: 日下拉必须按年/月重建，只生成真实存在的日期');
    if (/o\.hidden = d > max;/.test(js))
      errors.push('app.js: 旧隐藏式日下拉回潮');
    if (!/function ageFillYears\(/.test(js)) errors.push('app.js: 缺自动补年份函数');
    if (!/function ageParseBirth\(/.test(js)) errors.push('app.js: 提交时缺日期再校验');
    if (!/dd > ageDaysInMonth\(y, mm\)/.test(js))
      errors.push('app.js: 提交时须按当月天数拒绝无效日');
    if (!/y === 'before1970'/.test(js)) errors.push('app.js: 须识别「1970年之前」');
    /* 2026-12-20 站长：日下拉也要带「-」占位，未选年月时空着，不顶到当月最后一天。 */
    if (!/placeholder\.textContent = '-';/.test(js))
      errors.push('app.js: 日下拉须带「-」占位项');
    if (!/var blank = current === '' \|\| max === 0;/.test(js))
      errors.push('app.js: 日下拉不得强制默认选中当月最后一天');
    if (!/yearEl\.addEventListener\('change'[\s\S]{0,80}ageSyncDays/.test(js) ||
        !/monthEl\.addEventListener\('change'[\s\S]{0,80}ageSyncDays/.test(js))
      errors.push('app.js: 年/月变动须联动日下拉');
  }

  /* 2026-12-04 站长新增：Ailee / Apink 同歌名互注 + QQ 飞车四曲。
     同一歌名两个不同歌手，四语卡片都要互相指向；没有 MV 的只在中文页挂大陆单曲页。 */
  {
    const pageOf = (lang) => lang === 'zh' ? state.source : (state.pages[lang] || '');
    const PEER = {
      zh: { aileenono:'Apink', apinknono:'Ailee' },
      en: { aileenono:'Apink', apinknono:'Ailee' },
      ja: { aileenono:'Apink', apinknono:'Ailee' },
      ko: { aileenono:'에이핑크', apinknono:'에일리' }
    };
    const NOT_MV = { zh:'不是 MV', en:'not an MV', ja:'MV ではない', ko:'MV가 아니다' };
    const VARIETY = { zh:'不是综艺节目', en:'not a variety show clip', ja:'バラエティ番組ではない', ko:'예능 클립이 아니다' };
    const GAME = { zh:'QQ 飞车', en:'QQ Speed', ja:'QQ スピード', ko:'QQ 스피드' };
    for (const lang of ['zh', ...LANGS]) {
      const nodes = extractNodes(pageOf(lang));
      for (const slug of Object.keys(PEER[lang])) {
        const note = nodes['picks.' + slug + '.note'] || '';
        if (!note.includes(PEER[lang][slug]))
          errors.push(lang + ': ' + slug + ' note 缺同歌名歌手互注 ' + PEER[lang][slug]);
      }
      for (const slug of ['aileenono','notasingleday']) {
        const note = nodes['picks.' + slug + '.note'] || '';
        if (!note.includes(NOT_MV[lang]))
          errors.push(lang + ': ' + slug + ' note 须写明不是 MV');
      }
      const ttNote = nodes['picks.twopmtiktok.note'] || '';
      if (!ttNote.includes(VARIETY[lang]))
        errors.push(lang + ': twopmtiktok note 须写明视频不是综艺节目');
      for (const slug of ['losingmymind','twopmtiktok','notasingleday','imcoming']) {
        const desc = nodes['picks.' + slug + '.desc'] || '';
        if (!desc.includes(GAME[lang]))
          errors.push(lang + ': ' + slug + ' desc 缺 QQ 飞车曲目说明');
      }
    }
    for (const slug of ['aileenono','twopmtiktok','notasingleday']) {
      const zhAct = extractNodes(state.source)['picks.' + slug + '.actions'] || '';
      if (!/i\.y\.qq\.com\/v8\/playsong\.html\?songid=\d+/.test(zhAct))
        errors.push('zh: ' + slug + ' 无 MV，须挂 QQ 音乐单曲页');
      if (/\/mv\//.test(zhAct))
        errors.push('zh: ' + slug + ' 不得挂 MV 页面');
      const zhNote = extractNodes(state.source)['picks.' + slug + '.note'] || '';
      if (!/听歌/.test(zhNote))
        errors.push('zh: ' + slug + ' note 须写明听歌');
    }
  }

  /* README 摘要化（站长 2026-12-02 指令）：README 只留摘要 + 链接，
     内容边界全文 / 校验脚本明细 / 记账明细归 README-细则.md，防回流。 */
  if (!state.readme.includes('README-细则.md'))
    errors.push('README: 内容边界摘要必须链接到 README-细则.md');
  if (state.readme.split('\n').length > 140)
    errors.push('README: 总行数超过 140，长段落回流');
  const boundary = state.readme.split('## 内容边界（重要）')[1] || '';
  if (boundary.split('## 文件结构')[0].split('\n').length > 14)
    errors.push('README: 内容边界段落超过 14 行，全文回流（应留摘要 + 链接）');
  if (!state.readmeDetail.includes('## 内容边界（重要）') ||
      !state.readmeDetail.includes('5rfpUarUEd') ||
      !state.readmeDetail.includes('## 校验脚本完整说明') ||
      !state.readmeDetail.includes('## 记账明细（原文归档）'))
    errors.push('README-细则.md: 归档的四段全文（内容边界/aff/校验/记账）不完整');

  /* 2026-12-03：README 的当前态说明必须跟站点路径层 jp→ja 同步。
     只锁当前态的四处（网址表 / 短标签 / 文件结构 / i18n 注释），
     记账段落里描述旧路径的历史文字不动。 */
  if (!state.readme.includes('https://dujeongil-galaxy.github.io/why-i-like-korea/ja/'))
    errors.push('README: 四语网址表的日文页必须指 ja/');
  if (state.readme.includes('why-i-like-korea/jp/'))
    errors.push('README: 四语网址表仍写 jp/，未跟站点路径层同步');
  if (!state.readme.includes('CN / EN / JA / KR'))
    errors.push('README: 短标签说明必须写 CN / EN / JA / KR');
  if (state.readme.includes('CN / EN / JP / KR'))
    errors.push('README: 短标签说明仍写 JP，未跟手机端徽标同步');
  if (!state.readme.includes('ja/index.html'))
    errors.push('README: 文件结构缺 ja/index.html');
  if (state.readme.includes('jp/index.html'))
    errors.push('README: 文件结构仍写 jp/index.html');
  if (!state.readme.includes('en/ja/ko 译文'))
    errors.push('README: i18n.js 注释须写 en/ja/ko 译文');

  /* 2026-12-07 站长指定：四语页面加 Service Worker 缓存，刷新不重拉。
     注册脚本在 assets/ 下，构建脚本自动给外文页加 ../；SW 从脚本自身 URL 推导站点根路径。 */
  {
    const SW_TOKENS = [
      "const CACHE = 'why-i-like-korea-v54'",
      "self.addEventListener('install'",
      'cache.addAll(PRECACHE)',
      "self.addEventListener('activate'",
      "self.addEventListener('fetch'",
      "'./en/'", "'./ja/'", "'./ko/'",
      /* 2026-12-08 站长：JS/CSS/HTML 必须 network-first，否则改过的 app.js 被旧缓存挡住不生效 */
      'revalidate(request).then((res) => res || caches.match(request) || caches.match(\'./\'))',
      'event.respondWith('
    ];
    /* app.js 引用必须带版本号，否则同名文件改内容后浏览器/SW 仍拿旧版 */
    for (const p of ['zh', ...LANGS]) {
      const html = p === 'zh' ? state.source : (state.pages[p] || '');
      const want = p === 'zh' ? 'src="assets/app.js?v=' : 'src="../assets/app.js?v=';
      if (!html.includes(want)) errors.push(p + ': app.js script src must carry a ?v= cache-buster');
    }
    /* SW 绝不能退回 stale-while-revalidate（先给旧缓存），闰年修复已因此两次不生效 */
    if (/cached \|\| network\.then/.test(state.sw))
      errors.push('sw.js must be network-first for JS/CSS/HTML, not stale-while-revalidate');
    if (!state.sw) errors.push('sw.js missing from site root');
    for (const token of SW_TOKENS)
      if (!state.sw.includes(token)) errors.push('sw.js missing token "' + token + '"');
    const reg = state.swRegister || '';
    if (!reg.includes("new URL('../sw.js', swRegisterScript"))
      errors.push('sw-register.js must resolve SW relative to its own script URL');
    if (!reg.includes("'serviceWorker' in navigator"))
      errors.push('sw-register.js missing capability check');
    for (const p of ['zh', ...LANGS]) {
      const html = p === 'zh' ? state.source : (state.pages[p] || '');
      const want = p === 'zh' ? 'src="assets/sw-register.js"' : 'src="../assets/sw-register.js"';
      if (!html.includes(want)) errors.push(p + ': SW register script path must be ' + want);
      if (p !== 'zh' && html.includes('src="assets/sw-register.js"'))
        errors.push(p + ': SW register script must not be root-relative');
    }
  }

  /* 2026-12-02 站长新增两张视频卡：
     ① Trouble Maker 中文字幕版 → K-pop 区：QQ MV vid 播放受限，中文页退网易云官方 MV 5234，
        外文页挂用户给的 YouTube jXmVh1taBYM（去 si）；按 2011-12-01 发行日排序。
     ② 旅游大亨 × 朴振英 宣传 MV → 游戏区手游栏：两大陆平台均无此视频，
        四语统一直挂 Netmarble 官方 YouTube 2lTXrUiOhB4（去 si），整卡白名单锁定。 */
  {
    const TM_NETEASE = 'https://music.163.com/mv?id=5234';
    const TM_YT = 'https://youtu.be/jXmVh1taBYM';
    const tmZh = extractNodes(state.source)['picks.troublemaker.actions'] || '';
    if (!tmZh.includes(TM_NETEASE)) errors.push('zh: troublemaker 中文页缺网易云官方 MV 5234');
    if (/youtu\.?be|youtube\.com/.test(tmZh)) errors.push('zh: troublemaker 中文页禁挂 YouTube');
    const tmZhNote = extractNodes(state.source)['picks.troublemaker.note'] || '';
    if (!/QQ/.test(tmZhNote) || !/网易云/.test(tmZhNote))
      errors.push('zh: troublemaker note 须说明 QQ 受限退网易云');
    if (/vid|id=\d|按「|实测|内部/.test(tmZhNote))
      errors.push('zh: troublemaker note 出现内部用语（vid / id= / 规则引用），访客不可见口径被破坏');
    if (!state.kpopImages.troublemaker || !assetRefs(state.source).includes(KPOP_IMAGE.troublemaker))
      errors.push('zh: troublemaker 缩略图不在 assets/ 或未被引用');
    for (const lang of LANGS) {
      const act = extractNodes(state.pages[lang] || '')['picks.troublemaker.actions'] || '';
      if (!act.includes(TM_YT)) errors.push(lang + ': troublemaker 缺指定 YouTube 链接');
      if (/si=|music\.163|y\.qq/.test(act)) errors.push(lang + ': troublemaker 链接带 si 或大陆链接泄漏');
    }
    /* 站长 2026-12-02 指令「没有 mv 的挂 QQ音乐或网易云」。
       永卓与 JISOO 已分别于 2026-12-03 移出本名单——两家大陆平台都有官方 MV，中文改挂 MV；
       此名单现为空（hangroove / girlcrush / misskorea 走各自的独立断言）。
       旅游大亨官方宣传 MV 已于 2026-12-07 融合进游戏卡附加按钮，不再单独开卡。 */
    const NO_MV_QQ = {};
    for (const [slug, songid] of Object.entries(NO_MV_QQ)) {
      const act = extractNodes(state.source)['picks.' + slug + '.actions'] || '';
      if (!act.includes('i.y.qq.com/v8/playsong.html') || !act.includes(songid))
        errors.push('zh: ' + slug + ' 没有 MV 时须挂 QQ 音乐单曲页 ' + songid);
      if (/youtu\.?be|youtube\.com|si=/.test(act))
        errors.push('zh: ' + slug + ' 中文页禁挂 YouTube / si 跟踪');
      const note = extractNodes(state.source)['picks.' + slug + '.note'] || '';
      if (!/单曲页/.test(note))
        errors.push('zh: ' + slug + ' note 须说明大陆平台只有单曲页、没有 MV');
    }
    /* 2026-12-07 站长指令：朴振英《모두의마블 Song》宣传 MV 融合进《旅游大亨》游戏卡，
       不再单独开卡；MV 以 pick-link-secondary 附加按钮挂在游戏卡 actions 末尾。
       两大陆平台均无此视频，四语按钮直挂 Netmarble 官方 YouTube（去 si）。 */
    const momaCard = (state.source.match(MOMA_GAME_CARD_RE_TOP) || [])[0] || '';
    if (!momaCard) errors.push('zh: 旅游大亨游戏卡缺失');
    if (state.momaSongImageGone === false)
      errors.push('picks: 旧 MV 独立卡封面 mv-modoomarble-song.jpg 残留');
    for (const p of ['zh', ...LANGS]) {
      const html = p === 'zh' ? state.source : (state.pages[p] || '');
      if (/<article class="pick-card momasong-card">|data-i18n="picks\.momasong\./.test(html))
        errors.push(p + ': 朴振英宣传 MV 独立卡回潮');
      if (html.includes('mv-modoomarble-song'))
        errors.push(p + ': 旧 MV 独立卡封面引用回潮');
      const act = extractNodes(html)['picks.modoomarble.actions'] || '';
      const mvButtons = act.split('<a').slice(1).filter(a => a.includes(MOMA_MV_YT));
      if (mvButtons.length !== 1)
        errors.push(p + ': 游戏卡应恰好 1 个官方 MV 按钮，实际 ' + mvButtons.length);
      if (!/pick-link pick-link-secondary/.test(mvButtons[0] || ''))
        errors.push(p + ': MV 按钮必须是 pick-link-secondary 附加按钮');
      if (/si=/.test(mvButtons[0] || '')) errors.push(p + ': MV 按钮不得带 si 跟踪');
      if (/i\.y\.qq\.com|songid=/.test(act)) errors.push(p + ': 游戏卡禁挂 QQ 音乐单曲页');
    }
    /* 2026-12-24 站长：Zion.T 合作《모마송》Full ver.（2016-07-15）同样隶属《旅游大亨》，
       四语以 pick-link-secondary 附加按钮挂进游戏卡，note 写明隶属本作，不单开音乐卡。 */
    {
      const MOMA_BELONG = { zh: '隶属本作', en: 'belong to this game', ja: '本作所属', ko: '본작 소속' };
      const ZIONT_RE = /<a class="pick-link pick-link-secondary" href="https:\/\/youtu\.be\/oJYz6XUeLHA"[^>]*>[\s\S]*?<\/a>/;
      for (const p of ['zh', ...LANGS]) {
        const html = p === 'zh' ? state.source : (state.pages[p] || '');
        const act = extractNodes(html)['picks.modoomarble.actions'] || '';
        const note = extractNodes(html)['picks.modoomarble.note'] || '';
        const zButtons = act.split('<a').slice(1).filter(a => a.includes(MOMA_ZIONT_YT));
        if (zButtons.length !== 1)
          errors.push(p + ': 旅游大亨卡应恰好 1 个 Zion.T 合作 MV 按钮，实际 ' + zButtons.length);
        if (!/pick-link pick-link-secondary/.test(zButtons[0] || ''))
          errors.push(p + ': Zion.T MV 按钮必须是 pick-link-secondary 附加按钮');
        if (/si=/.test(zButtons[0] || '')) errors.push(p + ': Zion.T MV 按钮不得带 si 跟踪');
        if (!/2016-07-15/.test(act)) errors.push(p + ': Zion.T MV 按钮须写明发行日 2016-07-15');
        if (!note.includes(MOMA_BELONG[p])) errors.push(p + ': 旅游大亨 note 须写明 MV 隶属本作');
        if (p !== 'zh' && !state.dict[p].html['picks.modoomarble.actions'].match(ZIONT_RE))
          errors.push(p + ': i18n.js 字典缺 Zion.T 合作 MV 按钮');
      }
    }
    /* 2026-12-26 站长整合：旅游大亨备注覆盖大陆停服 / 台湾地区 LINE 运营 / 韩服福利最优
       等全部要点，但必须用本站自己的话组织，严禁逐字复制站长口述原句；四语同步。 */
    {
      const zhNoteMoma = extractNodes(state.source)['picks.modoomarble.note'] || '';
      const needZhMoma = ['大陆服早已在 2019 年 8 月关停', '台湾地区那边的版本由 LINE 接手经营',
        '韩国原服最舍得给', '모두의마블 for Kakao', "Everybody's Marble", 'N2PLAY',
        'CJ E&amp;M', 'Netmarble', '天天富翁', '2019 年 8 月停服', 'KakaoTalk',
        '朴振英（10-18）', 'Zion.T（7-15）', '并非替它翻案'];
      const missZhMoma = needZhMoma.filter(k => !zhNoteMoma.includes(k));
      if (missZhMoma.length)
        errors.push('zh: 旅游大亨备注缺站长整合要点 -> ' + missZhMoma.join(' / '));
      if (!/反面教材|反例/.test(zhNoteMoma))
        errors.push('zh: 旅游大亨备注缺平台反面教材/反例口径');
      const copyPasteZhMoma = ['国服已停运，台服由 LINE 运营，福利最好的是韩服',
        '它红起来的那个年代，KakaoTalk 游戏平台是完全开放的接入模式',
        '写在这里不是替它辩护', '停服的那种游戏，记忆里剩下的往往不是它本身'];
      const copiedZhMoma = copyPasteZhMoma.filter(k => zhNoteMoma.includes(k));
      if (copiedZhMoma.length)
        errors.push('zh: 旅游大亨备注逐字复制站长原话 -> ' + copiedZhMoma.join(' / '));
      const needTransMoma = {
        en: ['long gone', 'LINE still looks after', 'most generous events and perks',
          "Everybody's Marble", '2019'],
        ja: ['幕を下ろしました', 'LINE が引き継いだ', '一段抜けています',
          "Everybody's Marble", '2019 年 8 月'],
        ko: ['문을 닫았습니다', 'LINE이 이어받은', '가장 후합니다',
          "Everybody's Marble", '2019년 8월']
      };
      for (const p of LANGS) {
        const note = extractNodes(state.pages[p] || '')['picks.modoomarble.note'] || '';
        const miss = needTransMoma[p].filter(k => !note.includes(k));
        if (miss.length)
          errors.push(p + ': 旅游大亨备注未同步停服/LINE/韩服福利口径 -> ' + miss.join(' / '));
      }
    }
    /* 中文源禁 YouTube：独岛政治议题卡 + 旅游大亨卡（MV 附加按钮）+ AI 创作视频卡，三个整卡白名单外一律禁挂。 */
    const afterRemove = state.source.replace(DOKDO_CARD_RE, '').replace(MOMA_GAME_CARD_RE_TOP, '').replace(/<article class="pick-card ai-video-card">[\s\S]*?<\/article>/, '').replace(CP_CARD_RE_TOP, '').replace(OC_CARD_RE_TOP, '').replace(BBONGPOP_CARD_RE, '');
    for (const link of ['https://youtu.be/', 'youtube.com/watch'])
      if (afterRemove.includes(link)) errors.push('zh: 白名单外仍出现 YouTube -> ' + link);
  }
  /* 2026-12-02 站长纠正三处史实：神佑释放上线即免费（不是"已转为免费"），
     2022 运营权由 Neowiz 转 VALOFE；永恒轮回前身为《黑色幸存者》。 */
  {
    const zhBlessNote = extractNodes(state.source)['picks.blessunleashed.note'] || '';
    if (!/上线起即为免费游玩/.test(zhBlessNote) || !/并非后来才转免费/.test(zhBlessNote))
      errors.push('zh: 神佑释放 note 须说明上线即免费、非后来转免费');
    if (/已转为免费/.test(zhBlessNote)) errors.push('zh: 神佑释放 note 残留"已转为免费"错误口径');
    const zhBlessDesc = extractNodes(state.source)['picks.blessunleashed.desc'] || '';
    if (!/Neowiz 开发/.test(zhBlessDesc) || !/VALOFE 接手运营/.test(zhBlessDesc))
      errors.push('zh: 神佑释放 desc 须写 Neowiz 开发、2022 VALOFE 接手');
    const zhEternalDesc = extractNodes(state.source)['picks.eternalreturn.desc'] || '';
    if (!/前身为 2D 游戏《黑色幸存者》/.test(zhEternalDesc))
      errors.push('zh: 永恒轮回 desc 须补前身为《黑色幸存者》');
    for (const lang of LANGS) {
      const nodes = extractNodes(state.pages[lang] || '');
      if (/Now free-to-play|現在は基本無料|현재 무료 게임으로 전환/.test(nodes['picks.blessunleashed.note'] || ''))
        errors.push(lang + ': 神佑释放 note 残留"转为免费"错误口径');
      if (!/Neowiz/.test(nodes['picks.blessunleashed.desc'] || ''))
        errors.push(lang + ': 神佑释放 desc 须写 Neowiz 开发');
      if (!/Black Survival|黑色幸存者|블랙 서바이벌/.test(nodes['picks.eternalreturn.desc'] || ''))
        errors.push(lang + ': 永恒轮回 desc 须补前身 Black Survival');
    }
  }

  /* 1d-6. 2026-12-24 NIKKE 游戏原声《I FEEL SO ALIVE》（隶属于游戏，不单开音乐卡）：
     中文页 QQ 音乐展开后的单曲落地页，外文页官方 YouTube 音源；四语 note 写明归属本作。 */
  const NIKKE_OST_ZH = 'https://y.qq.com/n/ryqq_v2/songDetail/476695936';
  const NIKKE_OST_YT = 'https://youtu.be/N1Cn_WNgaGc';
  const zhNikkeAct = zhNodes['picks.nikke.actions'] || '';
  if (!zhNikkeAct.includes(NIKKE_OST_ZH))
    errors.push('zh: NIKKE 卡缺游戏原声 QQ 音乐单曲链接');
  if (/youtu\.?be|c6\.y\.qq\.com/.test(zhNikkeAct))
    errors.push('zh: NIKKE 卡不得挂 YouTube 或 QQ 短链');
  if (!/I FEEL SO ALIVE/.test(zhNodes['picks.nikke.note'] || ''))
    errors.push('zh: NIKKE note 须写明游戏原声《I FEEL SO ALIVE》');
  for (const lang of LANGS) {
    const nikkeNodes = extractNodes(state.pages[lang] || '');
    const act = nikkeNodes['picks.nikke.actions'] || '';
    const note = nikkeNodes['picks.nikke.note'] || '';
    if (!act.includes(NIKKE_OST_YT) || !act.includes('class="pick-link pick-link-sub"'))
      errors.push(lang + ': NIKKE 卡缺游戏原声 YouTube 副按钮');
    if (act.includes('y.qq.com') || act.includes('music.163.com'))
      errors.push(lang + ': NIKKE 卡外文页不得挂大陆通道');
    if (!/I FEEL SO ALIVE/.test(note))
      errors.push(lang + ': NIKKE note 须写明游戏原声曲名');
  }

  /* 1e. 2026-12-06 N.Flying《Rooftop》推荐卡：四语齐全、独立推荐理由、分区链接、素材。 */
  const NF_SLUG = 'nflyingrooftop';
  const NF_KEYS = ['label', 'imageCredit', 'title', 'desc', 'why', 'actions', 'note'];
  const NF_IMG = 'assets/mv-nflying-rooftop.jpg';
  const NF_WEBP = 'assets/mv-nflying-rooftop.webp';
  const NF_MV = 'https://youtu.be/VpaUh_BGqE0';
  const NF_SONG = 'https://music.163.com/song/1336855544/';
  const nfCard = (source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.nflyingrooftop\.label">[\s\S]*?<\/article>/) || [])[0] || '';
  if (!nfCard) errors.push('zh: Rooftop recommendation card missing');
  for (const k of NF_KEYS) {
    if (!(zhNodes['picks.' + NF_SLUG + '.' + k] || '').length)
      errors.push('zh: Rooftop node missing -> ' + k);
  }
  if (!(zhAttrs['picks.' + NF_SLUG + '.imageAlt'] || '').length)
    errors.push('zh: Rooftop imageAlt missing');
  if (!nfCard.includes('为什么推荐') || !nfCard.includes('pick-why'))
    errors.push('zh: Rooftop must carry a .pick-why recommendation paragraph');
  /* 2026-12-06 站长截图反馈：「为什么推荐：」这里的冒号要去掉，文案其余不动。 */
  if (/<strong>为什么推荐<\/strong>\s*[：:]/.test(zhNodes['picks.' + NF_SLUG + '.why'] || ''))
    errors.push('zh: Rooftop 推荐理由标签后不得残留冒号');
  if (!(zhNodes['picks.' + NF_SLUG + '.actions'] || '').includes(NF_SONG))
    errors.push('zh: Rooftop mainland channel must be the NetEase song page');
  if ((zhNodes['picks.' + NF_SLUG + '.actions'] || '').includes('youtu'))
    errors.push('zh: Rooftop must not link YouTube on the Chinese page');
  if (!assetRefs(source).includes(NF_IMG) || !source.includes('srcset="' + NF_WEBP + '"'))
    errors.push('zh: Rooftop thumbnail not referenced (jpg + webp)');
  if (!state.nflyingImageExists) errors.push('picks: Rooftop thumbnail missing from assets/');
  for (const lang of LANGS) {
    const tag = lang + ': ';
    const page = pages[lang] || '';
    const nodes = extractNodes(page);
    for (const k of NF_KEYS) {
      const val = dict[lang].html['picks.' + NF_SLUG + '.' + k];
      if (!val) { errors.push(tag + 'Rooftop key missing -> ' + k); continue; }
      if (!page.includes(val)) errors.push(tag + 'Rooftop translation not rendered -> ' + k);
      if (k === 'why' && !val.includes('<strong>'))
        errors.push(tag + 'Rooftop why-recommend label must be translated');
    }
    const alt = dict[lang].attr['picks.' + NF_SLUG + '.imageAlt'];
    if (!alt) errors.push(tag + 'Rooftop imageAlt missing');
    else if (!page.includes(alt)) errors.push(tag + 'Rooftop imageAlt not rendered');
    const actions = dict[lang].html['picks.' + NF_SLUG + '.actions'] || '';
    if (!actions.includes(NF_MV)) errors.push(tag + 'Rooftop must link the 1theK official MV on YouTube');
    if ((nodes['picks.' + NF_SLUG + '.title'] || '').includes('屋塔房'))
      errors.push(tag + 'Rooftop title left in Chinese');
    if (!page.includes('../' + NF_IMG) || !page.includes('../' + NF_WEBP))
      errors.push(tag + 'Rooftop thumbnail path not rewritten for language page');
    if (page.includes('为什么推荐') || page.includes('在网易云听歌（大陆通道）'))
      errors.push(tag + 'Rooftop Chinese copy leaked into translated page');
  }

  /* 1f. 2026-12-07 ZICO《아무노래 (Any song)》推荐卡：QQ 分享短链只存展开后的干净落地页；
       中文页挂 QQ 音乐官方 MV，外文页挂 1theK 频道同一个 MV；四语齐全 + 本地封面。 */
  const ZC_SLUG = 'zicoanysong';
  const ZC_KEYS = ['label', 'imageCredit', 'title', 'desc', 'why', 'actions', 'note'];
  const ZC_IMG = 'assets/mv-zico-any-song.jpg';
  const ZC_WEBP = 'assets/mv-zico-any-song.webp';
  const ZC_MV = 'https://youtu.be/UuV2BmJ1p_I';
  const ZC_QQ = 'https://y.qq.com/n/ryqq_v2/mv/u00335a4u2j';
  const zcCard = (source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.zicoanysong\.label">[\s\S]*?<\/article>/) || [])[0] || '';
  if (!zcCard) errors.push('zh: ZICO Any song recommendation card missing');
  for (const k of ZC_KEYS) {
    if (!(zhNodes['picks.' + ZC_SLUG + '.' + k] || '').length)
      errors.push('zh: ZICO node missing -> ' + k);
  }
  if (!(zhAttrs['picks.' + ZC_SLUG + '.imageAlt'] || '').length)
    errors.push('zh: ZICO imageAlt missing');
  if (!zcCard.includes('为什么推荐') || !zcCard.includes('pick-why'))
    errors.push('zh: ZICO must carry a .pick-why recommendation paragraph');
  if (!(zhNodes['picks.' + ZC_SLUG + '.actions'] || '').includes(ZC_QQ))
    errors.push('zh: ZICO mainland channel must be the clean QQ Music MV landing page');
  if ((zhNodes['picks.' + ZC_SLUG + '.actions'] || '').includes('youtu'))
    errors.push('zh: ZICO must not link YouTube on the Chinese page');
  if ((zhNodes['picks.' + ZC_SLUG + '.actions'] || '').includes('c6.y.qq.com'))
    errors.push('zh: ZICO must store the resolved QQ link, not the share short link');
  if (!assetRefs(source).includes(ZC_IMG) || !source.includes('srcset="' + ZC_WEBP + '"'))
    errors.push('zh: ZICO thumbnail not referenced (jpg + webp)');
  if (!state.zicoImageExists) errors.push('picks: ZICO thumbnail missing from assets/');
  for (const lang of LANGS) {
    const tag = lang + ': ';
    const page = pages[lang] || '';
    const nodes = extractNodes(page);
    for (const k of ZC_KEYS) {
      const val = dict[lang].html['picks.' + ZC_SLUG + '.' + k];
      if (!val) { errors.push(tag + 'ZICO key missing -> ' + k); continue; }
      if (!page.includes(val)) errors.push(tag + 'ZICO translation not rendered -> ' + k);
      if (k === 'why' && !val.includes('<strong>'))
        errors.push(tag + 'ZICO why-recommend label must be translated');
    }
    const alt = dict[lang].attr['picks.' + ZC_SLUG + '.imageAlt'];
    if (!alt) errors.push(tag + 'ZICO imageAlt missing');
    else if (!page.includes(alt)) errors.push(tag + 'ZICO imageAlt not rendered');
    const actions = dict[lang].html['picks.' + ZC_SLUG + '.actions'] || '';
    if (!actions.includes(ZC_MV)) errors.push(tag + 'ZICO must link the 1theK official MV on YouTube');
    if (/y\.qq\.com|music\.163\.com|c6\.y\.qq\.com/.test(actions))
      errors.push(tag + 'ZICO mainland link leaked into ' + lang);
    if ((nodes['picks.' + ZC_SLUG + '.title'] || '') === (zhNodes['picks.' + ZC_SLUG + '.title'] || ''))
      errors.push(tag + 'ZICO title left in Chinese');
    if (!page.includes('../' + ZC_IMG) || !page.includes('../' + ZC_WEBP))
      errors.push(tag + 'ZICO thumbnail path not rewritten for language page');
    if (page.includes('为什么推荐') || page.includes('在 QQ 音乐看官方 MV（大陆通道）'))
      errors.push(tag + 'ZICO Chinese copy leaked into translated page');
  }
  /* 1g. 2026-12-07 新增三首歌：李贞贤两首（中文 QQ 音乐 MV / 外文 Spotify 专辑）
       与 J.Fla 翻唱（中文 QQ 音乐 / 外文 YouTube）。原唱备注只在 note，外文不留括号中文。 */
  {
    const THREE = {
      jflaoshape: {
        zh: 'https://y.qq.com/n/ryqq_v2/mv/u00239ezh8g',
        foreign: 'https://youtu.be/MhQKe-aERsU',
        img: 'assets/mv-jfla-shape-of-you.jpg', webp: 'assets/mv-jfla-shape-of-you.webp'
      },
      leejunghyunwa: {
        zh: 'https://y.qq.com/n/ryqq_v2/mv/o0025ox8w2q',
        foreign: 'https://open.spotify.com/album/2DGCxLMvM06pMkTOEsx3x6',
        img: 'assets/mv-lee-jung-hyun-wa.jpg', webp: 'assets/mv-lee-jung-hyun-wa.webp',
        // 参考 BOL4 卡：同一歌手另一曲降为本卡附加按钮，不单独开卡
        extraZh: 'https://y.qq.com/n/ryqq_v2/mv/h0015eyon6w',
        extraForeign: 'https://open.spotify.com/album/2DGCxLMvM06pMkTOEsx3x6'
      }
    };
    const THREE_KEYS = ['label', 'imageCredit', 'title', 'desc', 'why', 'actions', 'note'];
    for (const [slug, cfg] of Object.entries(THREE)) {
      const card = (source.match(new RegExp('<article class="pick-card">\\s*<p class="pick-card-label" data-i18n="picks\\.' + slug + '\\.label">[\\s\\S]*?<\\/article>')) || [])[0] || '';
      if (!card) errors.push('zh: ' + slug + ' card missing');
      if (!card.includes('为什么推荐') || !card.includes('pick-why'))
        errors.push('zh: ' + slug + ' must carry a .pick-why recommendation paragraph');
      for (const k of THREE_KEYS)
        if (!(zhNodes['picks.' + slug + '.' + k] || '').length)
          errors.push('zh: ' + slug + ' node missing -> ' + k);
      if (!(zhAttrs['picks.' + slug + '.imageAlt'] || '').length)
        errors.push('zh: ' + slug + ' imageAlt missing');
      const zhAct = zhNodes['picks.' + slug + '.actions'] || '';
      if (!zhAct.includes(cfg.zh)) errors.push('zh: ' + slug + ' mainland link wrong');
      if (/youtu|youtube|c6\.y\.qq\.com/.test(zhAct))
        errors.push('zh: ' + slug + ' Chinese page must not carry short links or YouTube');
      if (cfg.extraZh) {
        if (!zhAct.includes(cfg.extraZh)) errors.push('zh: ' + slug + ' same-artist side-track button missing');
        if ((zhAct.match(/class="pick-link /g) || []).length < 2)
          errors.push('zh: ' + slug + ' must keep the side track as a secondary button, not a separate card');
      }
      if (!assetRefs(source).includes(cfg.img) || !source.includes('srcset="' + cfg.webp + '"'))
        errors.push('zh: ' + slug + ' thumbnail not referenced (jpg + webp)');
      if (!fs.existsSync(path.join(ROOT, cfg.img)) || !fs.existsSync(path.join(ROOT, cfg.webp)))
        errors.push('assets: ' + slug + ' thumbnail missing on disk');
      for (const lang of LANGS) {
        const tag = lang + ': ';
        const page = pages[lang] || '';
        const nodes = extractNodes(page);
        for (const k of THREE_KEYS) {
          const val = dict[lang].html['picks.' + slug + '.' + k];
          if (!val) { errors.push(tag + slug + ' key missing -> ' + k); continue; }
          if (!page.includes(val)) errors.push(tag + slug + ' translation not rendered -> ' + k);
          if (k === 'why' && !val.includes('<strong>'))
            errors.push(tag + slug + ' why label must be translated');
        }
        const alt = dict[lang].attr['picks.' + slug + '.imageAlt'];
        if (!alt || !page.includes(alt)) errors.push(tag + slug + ' imageAlt missing/not rendered');
        const act = dict[lang].html['picks.' + slug + '.actions'] || '';
        if (!act.includes(cfg.foreign)) errors.push(tag + slug + ' foreign channel wrong');
        if (/y\.qq\.com|music\.163\.com|c6\.y\.qq\.com/.test(act))
          errors.push(tag + slug + ' mainland link leaked into ' + lang);
        if (cfg.extraForeign && !act.includes(cfg.extraForeign))
          errors.push(tag + slug + ' same-artist side-track button missing');
        if (cfg.extraForeign && (act.match(/class="pick-link /g) || []).length < 2)
          errors.push(tag + slug + ' side track must stay in the same card on ' + lang);
        if ((nodes['picks.' + slug + '.title'] || '') === (zhNodes['picks.' + slug + '.title'] || ''))
          errors.push(tag + slug + ' title left in Chinese');
        if (!page.includes('../' + cfg.img) || !page.includes('../' + cfg.webp))
          errors.push(tag + slug + ' thumbnail path not rewritten for language page');
      }
      if (cfg.extraZh && /data-i18n="picks\.leejunghyunchange\.label"/.test(source))
        errors.push('zh: Lee Jung-hyun side track must not be a separate card');
      if (slug === 'jflaoshape') {
        if (!(zhNodes['picks.jflaoshape.note'] || '').includes('Ed Sheeran（艾德·希兰）'))
          errors.push('zh: J.Fla note must credit the original as Ed Sheeran（艾德·希兰）');
        for (const lang of LANGS) {
          const note = dict[lang].html['picks.jflaoshape.note'] || '';
          if (!note.includes('Ed Sheeran')) errors.push(lang + ': J.Fla note must credit Ed Sheeran');
          if (/艾德|希兰|（[^）]*[\u4e00-\u9fff]/.test(note))
            errors.push(lang + ': J.Fla note must not keep the Chinese name in parentheses');
        }
      }
    }
  }
  /* 1h. 2026-12-07 站长：K-pop 区每张卡都必须有「为什么推荐」段落，四语同步。
     规则写死在断言里：新增卡漏写、外文缺键、标签没翻译、中文标签泄漏，一律判红。 */
  {
    const WHY_SLUGS = ['kissoflifegreedy','jangminho','jisoo','kara','akmu','rgp','youngtak','hangroove','seoeve','girlcrush','minnie',
      'zicoanysong','nflyingrooftop','minty','sospecial','ussoboy','misskorea','jflaoshape',
      'universe','catallena','fiestar','music1','aileenono','study','apinknono','crayonpop',
      'jeonwondiary','fourminute','psy','daybyday','jjarappappa','troublemaker','losingmymind',
      'kcm','twopmtiktok','nobody','ugogirl','notasingleday','imcoming','bulkot','milksong',
      'waxsubway','leejunghyunwa','jangdanrabbit','dreamcatcherjazzbar','chaeyeon', 'jyphoney', 'hongjinyoung', 'drhong', 'uzikoppa', 'sistar', 'bjedg', 'tiramisu', 'somtang', 'wiggle', 'chong', 'sixbomb', 'delulu', 'luxury', 'kwill', 'sonpdambi','dokdo','aivideo','1thek','melon'];
    const WHY_LABEL = { en: '<strong>Why I recommend it</strong>',
      ja: '<strong>おすすめする理由</strong>', ko: '<strong>추천하는 이유</strong>' };
    const kStart = source.indexOf('id="picks-kpop"');
    const kEnd = source.indexOf('id="picks-pc-games"', kStart + 1);
    if (kStart < 0 || kEnd < 0) errors.push('zh: music grid boundary missing');
    else {
      const region = source.slice(kStart, kEnd);
      const found = [...region.matchAll(/data-i18n="picks\.([a-z0-9]+)\.label"/g)].map(m => m[1]);
      for (const slug of WHY_SLUGS) {
        /* 2027-01-01 起 1theK + MelOn 合为一张左右结构合卡：melon 无独立 label，
           改按 why 键认卡；why 段落直接按 slug 键在区域内提取，不再依赖 article 边界
           （合卡里按 article 匹配会错抓 1theK 的 why）。 */
        const hasCard = found.includes(slug) || region.includes('data-i18n="picks.' + slug + '.why"');
        if (!hasCard) { errors.push('zh: ' + slug + ' card missing from music grid'); continue; }
        const why = (region.match(new RegExp('<p class="pick-why" data-i18n="picks\\.' + slug +
          '\\.why">([\\s\\S]*?)<\\/p>')) || [])[1] || '';
        if (!why) errors.push('zh: ' + slug + ' must carry a .pick-why paragraph');
        else if (!why.includes('<strong>为什么推荐</strong>'))
          errors.push('zh: ' + slug + ' why label missing');
        else if (why.replace(/<[^>]+>/g, '').length < 15)
          errors.push('zh: ' + slug + ' why paragraph too short');
        for (const lang of LANGS) {
          const key = 'picks.' + slug + '.why';
          const val = dict[lang].html[key];
          if (!val) { errors.push(lang + ': ' + slug + ' why key missing'); continue; }
          if (!pages[lang].includes(val)) errors.push(lang + ': ' + slug + ' why not rendered');
          if (!val.includes(WHY_LABEL[lang])) errors.push(lang + ': ' + slug + ' why label not translated');
          if (/为什么推荐/.test(val)) errors.push(lang + ': ' + slug + ' Chinese why label leaked');
        }
      }
    }
  }
  /* 站长 2026-12-08：朴慧京卡（parkhyemyeok）双按钮：
     中文页主按钮 = 网易云 MV 22613552，附加按钮 = 网易云 song 26300126（Lemon Tree）；
     外文页四语两个按钮 = Warner Music Korea 官方 YouTube（oSN3DJBs2h4 / c7KXtINADRo）。
     附加曲与主曲不是同一首，四语 note 均须写明。 */
  {
    const slug = 'parkhyemyeok';
    const zhAct = extractNodes(state.source)['picks.' + slug + '.actions'] || '';
    if (!zhAct.includes('music.163.com/mv?id=22613552')) errors.push('zh: parkhyemyeok 主 MV 链接缺失');
    if (!zhAct.includes('music.163.com/song?id=26300126')) errors.push('zh: parkhyemyeok 附加曲（Lemon Tree）链接缺失');
    if (!/pick-link-secondary/.test(zhAct)) errors.push('zh: parkhyemyeok 附加按钮须用 secondary 样式');
    if (/youtu\.?be|youtube\.com/.test(zhAct)) errors.push('zh: parkhyemyeok 中文页禁挂 YouTube');
    for (const lang of LANGS) {
      const nodes = extractNodes(state.pages[lang] || '');
      const act = nodes['picks.' + slug + '.actions'] || '';
      if (!act.includes('https://youtu.be/oSN3DJBs2h4')) errors.push(lang + ': parkhyemyeok 主 MV YouTube 链接缺失');
      if (!act.includes('https://youtu.be/c7KXtINADRo')) errors.push(lang + ': parkhyemyeok 附加曲 YouTube 链接缺失');
      if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': parkhyemyeok 大陆链接泄漏');
      const note = nodes['picks.' + slug + '.note'] || '';
      if (!/Lemon Tree|레몬트리/.test(note)) errors.push(lang + ': parkhyemyeok note 未提附加曲名');
      const credit = nodes['picks.' + slug + '.imageCredit'] || '';
      if (!/Warner|워너/.test(credit)) errors.push(lang + ': parkhyemyeok 图片署名未写华纳官方频道');
    }
    if (!state.kpopImages[slug]) errors.push('kpop: parkhyemyeok 缩略图不在 assets/');
  }
  /* 站长 2026-12-08：禁止自闭合 <a/> 与错误闭合 <//a>。
     浏览器不认 <a/> 自闭合，会把后续兄弟节点吞进嵌套锚点，页面上表现为
     「按钮下方多出两个空框」（朴慧京卡事故）。四语页与 i18n html 文案全覆盖。 */
  {
    const pages = [['zh', state.source]].concat(LANGS.map(l => [l, state.pages[l] || '']));
    for (const [name, html] of pages) {
      if (/<a\b[^>]*\/>/.test(html)) errors.push(name + ': 存在自闭合 <a/>，浏览器会生成嵌套空锚点');
      if (html.includes('<//a>')) errors.push(name + ': 存在错误闭合 <//a>');
      const nodes = extractNodes(html);
      for (const key of Object.keys(nodes)) {
        if (!key.endsWith('.actions')) continue;
        const val = nodes[key] || '';
        const opens = (val.match(/<a\b/g) || []).length;
        const closes = (val.match(/<\/a>/g) || []).length;
        if (opens !== closes)
          errors.push(name + ': ' + key + ' 锚点开合不匹配(' + opens + '/' + closes + ')');
      }
    }
    for (const lang of LANGS) {
      const htmlMap = (state.dict[lang] && state.dict[lang].html) || {};
      for (const key of Object.keys(htmlMap)) {
        if (!key.endsWith('.actions')) continue;
        const val = htmlMap[key] || '';
        const opens = (val.match(/<a\b/g) || []).length;
        const closes = (val.match(/<\/a>/g) || []).length;
        if (opens !== closes)
          errors.push('i18n ' + lang + ': ' + key + ' 锚点开合不匹配(' + opens + '/' + closes + ')');
      }
    }
  }
  /* 站长 2026-12-08：IU 合并卡（iublueming）——主卡 + 三个独立附加按钮，
     照脸红的思春期（universe）样式；四首合一，不得再拆成多张卡。 */
  {
    const slug = 'iublueming';
    const zhAct = extractNodes(state.source)['picks.' + slug + '.actions'] || '';
    for (const [frag, tag] of [
      ['music.163.com/mv?id=10903021', '主 Blueming MV'],
      ['music.163.com/song?id=1815389717', '附加 Celebrity'],
      ['music.163.com/mv?id=10799918', '附加 BBIBBI MV'],
      ['music.163.com/song?id=28391219', '附加 봄 사랑 벚꽃 말고'],
    ]) if (!zhAct.includes(frag)) errors.push('zh: iublueming ' + tag + ' 链接缺失');
    const secCount = (zhAct.match(/pick-link-secondary/g) || []).length;
    if (secCount !== 3) errors.push('zh: iublueming 须有 3 个 secondary 附加按钮，实得 ' + secCount);
    if (/youtu\.?be|youtube\.com/.test(zhAct)) errors.push('zh: iublueming 中文页禁挂 YouTube');
    for (const lang of LANGS) {
      const p = state.pages[lang] || '';
      const nodes = extractNodes(p);
      const act = nodes['picks.' + slug + '.actions'] || '';
      for (const [frag, tag] of [
        ['https://youtu.be/D1PvIWdJ8xo', '主 Blueming'],
        ['https://youtu.be/0-q1KafFCLU', '附加 Celebrity'],
        ['https://youtu.be/nM0xDI5R50E', '附加 BBIBBI'],
        ['https://youtu.be/ouR4nn1G9r4', '附加 봄 사랑 벚꽃 말고'],
      ]) if (!act.includes(frag)) errors.push(lang + ': iublueming ' + tag + ' YouTube 链接缺失');
      const c = (act.match(/pick-link-secondary/g) || []).length;
      if (c !== 3) errors.push(lang + ': iublueming 须 3 个 secondary 按钮，实得 ' + c);
      if (/y\.qq\.com|music\.163\.com/.test(act)) errors.push(lang + ': iublueming 大陆链接泄漏');
      const note = nodes['picks.' + slug + '.note'] || '';
      if (!/Celebrity/.test(note) || !/BBIBBI/.test(note)) errors.push(lang + ': iublueming note 未提附加曲');
    }
    // 三首旧卡不得再存在
    for (const old of ['iubbibbi', 'ncelebrity', 'high4spring']) {
      if (extractNodes(state.source)['picks.' + old + '.label']) errors.push('zh: 旧 IU 独立卡 ' + old + ' 未删除');
      for (const lang of LANGS) {
        if (extractNodes(state.pages[lang] || '')['picks.' + old + '.label']) errors.push(lang + ': 旧 IU 独立卡 ' + old + ' 未删除');
      }
    }
  }
  checkPoliticalFilmCards(state, errors);
  return errors;
}

/* ---------- load real state ---------- */
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/i18n.js'), 'utf8'), sandbox);
const state = {
  source: fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'),
  pages: {},
  dict: sandbox.window.SITE_I18N,
  css: fs.readFileSync(path.join(ROOT, 'assets/styles.css'), 'utf8'),
  appJs: fs.readFileSync(path.join(ROOT, 'assets/app.js'), 'utf8'),
  assetExists: fs.existsSync(path.join(ROOT, 'assets/clipping-hkcd.jpg')),
  webpImageCount: fs.readdirSync(path.join(ROOT, 'assets')).filter(f => f.endsWith('.webp')).length,
  imageTotalBytes: fs.readdirSync(path.join(ROOT, 'assets'))
    .filter(f => /\.(?:jpg|jpeg|png|webp|gif)$/i.test(f))
    .reduce((n, f) => n + fs.statSync(path.join(ROOT, 'assets', f)).size, 0),
  picksImageExists: fs.existsSync(path.join(ROOT, 'assets/oh-my-gran-poster.jpg')),
  musicImageExists: fs.existsSync(path.join(ROOT, MUSIC_IMAGE)),
  nflyingImageExists: fs.existsSync(path.join(ROOT, 'assets/mv-nflying-rooftop.jpg')) &&
    fs.existsSync(path.join(ROOT, 'assets/mv-nflying-rooftop.webp')),
  zicoImageExists: fs.existsSync(path.join(ROOT, 'assets/mv-zico-any-song.jpg')) &&
    fs.existsSync(path.join(ROOT, 'assets/mv-zico-any-song.webp')),
  kpopImages: Object.fromEntries([...KPOP_SLUGS, 'youngtak'].map(s => [s, fs.existsSync(path.join(ROOT, KPOP_IMAGE[s]))])),
  kpopImageMd5: Object.fromEntries(KPOP_SLUGS.map(s => [s,
    fs.existsSync(path.join(ROOT, KPOP_IMAGE[s]))
      ? crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, KPOP_IMAGE[s]))).digest('hex')
      : ''])),

  dramaImages: Object.fromEntries(DRAMA_SLUGS.map(slug => [slug,
    fs.existsSync(path.join(ROOT, DRAMA_IMAGE[slug]))])),
  dakterPosterExists: fs.existsSync(path.join(ROOT, 'assets/dakter-poster.jpg')),
  parasitePosterExists: fs.existsSync(path.join(ROOT, 'assets/parasite-poster.jpg')),
  gameImages: Object.fromEntries(GAME_SLUGS.map(slug => [slug,
    fs.existsSync(path.join(ROOT, GAME_IMAGE[slug]))])),
  officialGameImages: Object.fromEntries(PC_OFFICIAL_SLUGS.map(slug => [slug,
    fs.existsSync(path.join(ROOT, 'assets/' + slug + '-poster.jpg'))])),
  chainImages: Object.fromEntries(CHAIN_SLUGS.map(slug => [slug,
    fs.existsSync(path.join(ROOT, CHAIN_IMAGE[slug]))])),
  accImages: Object.fromEntries(ACC_SLUGS.map(slug => [slug,
    fs.existsSync(path.join(ROOT, ACC_IMAGE[slug]))])),
  gtaArmyImage: fs.existsSync(path.join(ROOT, 'assets/gta-army-thumb.jpg')),
  momaSongImageGone: !fs.existsSync(path.join(ROOT, 'assets/mv-modoomarble-song.jpg')),
  sw: fs.existsSync(path.join(ROOT, 'sw.js')) ? fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8') : '',
  swRegister: fs.existsSync(path.join(ROOT, 'assets/sw-register.js')) ? fs.readFileSync(path.join(ROOT, 'assets/sw-register.js'), 'utf8') : '',
  reportTara: fs.existsSync(path.join(ROOT, 'report/tara/index.html')) ? fs.readFileSync(path.join(ROOT, 'report/tara/index.html'), 'utf8') : '',
  reportBol4: fs.existsSync(path.join(ROOT, 'report/bolbbalgan4/index.html')) ? fs.readFileSync(path.join(ROOT, 'report/bolbbalgan4/index.html'), 'utf8') : '',
  reportStellar: fs.existsSync(path.join(ROOT, 'report/stellar/index.html')) ? fs.readFileSync(path.join(ROOT, 'report/stellar/index.html'), 'utf8') : '',
  sitemap: fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8') : '',
  robots: fs.existsSync(path.join(ROOT, 'robots.txt')) ? fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8') : '',
  readme: fs.existsSync(path.join(ROOT, 'README.md')) ? fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8') : '',
  readmeDetail: fs.existsSync(path.join(ROOT, 'README-细则.md')) ? fs.readFileSync(path.join(ROOT, 'README-细则.md'), 'utf8') : ''
};
for (const lang of LANGS) {
  const file = path.join(ROOT, lang, 'index.html');
  state.pages[lang] = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

const realErrors = verify(state);
if (realErrors.length) {
  console.error('VERIFY FAILED (' + realErrors.length + ')');
  realErrors.slice(0, 40).forEach(e => console.error('  - ' + e));
  process.exit(1);
}
console.log('VERIFY OK  ·  ' + Object.keys(extractNodes(state.source)).length +
  ' translated nodes  ·  ' + Object.keys(extractAttrs(state.source)).length +
  ' translated attributes  ·  4 languages  ·  archive: 4 pages + 1 image + 3 links');

/* ---------- injected-fault self-test ---------- */
const clone = (s) => JSON.parse(JSON.stringify(s));

/* Fault injection helper: replace the href of one BGM row located by its data-i18n key.
   Avoids hardcoding video ids that go stale when links are refreshed. */
function replBgmLink(code, key, newUrl) {
  const re = new RegExp('(<p class="pick-bgm" data-i18n="picks\\.' + key.replace(/\./g, '\\.') + '">[\\s\\S]*?href=")[^"]+(")');
  return code.replace(re, (m, a, b) => a + newUrl + b);
}
const faults = [

  { name: 'app.js cache-buster version dropped', mutate: s => { s.source = s.source.replace('src="assets/app.js?v=8"', 'src="assets/app.js"'); } },
  { name: 'parkhye main MV link dropped', mutate: s => { s.source = s.source.replace('music.163.com/mv?id=22613552', 'music.163.com/mv?id=00000000'); } },
  { name: 'parkhye extra song link dropped', mutate: s => { s.source = s.source.replace('music.163.com/song?id=26300126', 'music.163.com/song?id=00000000'); } },
  { name: 'parkhye extra YouTube id swapped', mutate: s => { s.pages.en = s.pages.en.replace('c7KXtINADRo', 'AAAAAAAAAAA'); } },
  { name: 'parkhye self-closing anchor regression', mutate: s => {
    s.source = s.source.replace('rel="noopener noreferrer">레몬트리（Lemon Tree）· 网易云（同一歌手另一曲，2013）</a>',
                                'rel="noopener noreferrer"/>레몬트리（Lemon Tree）· 网易云（同一歌手另一曲，2013）<//a>');
  } },
  { name: 'i18n actions anchor left unclosed', mutate: s => {
    s.dict.en.html['picks.parkhyemyeok.actions'] = s.dict.en.html['picks.parkhyemyeok.actions'].replace('</a>', '');
  } },
  { name: 'missing translation key', mutate: s => { delete s.dict.ja.html['r3.title']; } },
  { name: 'Chinese leftover in translated page', mutate: s => {
    s.pages.en = s.pages.en.replace('Four reasons, one line I will not cross', '四个理由，一条底线');
  } },
  { name: 'wrong html lang', mutate: s => {
    s.pages.ko = s.pages.ko.replace('<html lang="ko">', '<html lang="zh-CN">');
  } },
  { name: 'unprefixed asset path', mutate: s => {
    s.pages.ja = s.pages.ja.replace('../assets/app.js', 'assets/app.js');
  } },
  { name: 'Chinese source deleted', mutate: s => { s.source = s.source.replace('喜欢不是免检', ''); } },
  { name: 'attr drift between zh dict and HTML', mutate: s => {
    s.dict.zh.attr['aria.brand'] = 'wrong';
  } },
  { name: 'broken language switch highlight', mutate: s => {
    s.pages.en = s.pages.en.replace('<a data-lang-link="en" href="../en/" lang="en" class="is-current" aria-current="page">',
      '<a data-lang-link="en" href="../en/" lang="en">');
  } },
  { name: 'clipping image file missing', mutate: s => { s.assetExists = false; } },
  { name: 'archive heading deleted from Chinese source', mutate: s => {
    s.source = s.source.replace('一页差点找不到的旧报', '');
  } },
  { name: 'archive caveat removed from Chinese source', mutate: s => {
    s.source = s.source.replace('不核实其中细节', '');
  } },
  { name: 'archive boundary statement dropped in translation', mutate: s => {
    s.pages.ja = s.pages.ja.replace(s.dict.ja.html['archive.boundary'], '');
  } },
  { name: 'archived report link removed', mutate: s => {
    s.pages.ko = s.pages.ko.replace(ARCHIVE_LINKS[1], '');
  } },
  { name: 'dead-domain reintroduced into Chinese source', mutate: s => {
    s.source = s.source.replace(
      'href="https://dujeongil-galaxy.github.io/why-i-like-korea/"',
      'href="https://gd.people.com.cn/n/2014/0703/c123932-21570067-3.html"');
  } },
  { name: 'clipping image path not relativised', mutate: s => {
    s.pages.en = s.pages.en.replace('../assets/clipping-hkcd.jpg', 'assets/clipping-hkcd.jpg');
  } },
  { name: 'image alt left untranslated', mutate: s => {
    s.pages.en = s.pages.en.replace(s.dict.en.attr['archive.imgAlt'], '一张香港商报网的网页截图');
  } },
  { name: 'short label falls back to CJK glyph', mutate: s => {
    s.source = s.source.replace('aria-hidden="true">KR<', 'aria-hidden="true">韓<');
  } },
  { name: 'Chinese short label falls back to CJK glyph', mutate: s => {
    s.source = s.source.replace('aria-hidden="true">CN<', 'aria-hidden="true">中<');
  } },
  { name: 'Chinese short label is not uppercase Latin', mutate: s => {
    s.pages.en = s.pages.en.replace('aria-hidden="true">CN<', 'aria-hidden="true">cn<');
  } },
  /* 2026-12-03 站长「仓库的 jp 改 ja」：路径层必须全局 ja，回退 jp 一律判红。
     五条分别覆盖数据源、生成页 canonical/og:url、语言切换 href、sitemap loc。 */
  { name: 'zh source lang link reverted to jp path', mutate: s => {
    s.source = s.source.replace('<a data-lang-link="ja" href="ja/" lang="ja">',
                                '<a data-lang-link="jp" href="jp/" lang="ja">');
  } },
  { name: 'generated ja page canonical reverted to jp', mutate: s => {
    s.pages.ja = s.pages.ja.replace(SITE + 'ja/', SITE + 'jp/');
  } },
  { name: 'generated ja page lang href reverted to jp', mutate: s => {
    s.pages.ja = s.pages.ja.replace('<a data-lang-link="ja" href="../ja/"',
                                    '<a data-lang-link="ja" href="../jp/"');
  } },
  { name: 'sitemap ja loc reverted to jp', mutate: s => {
    s.sitemap = s.sitemap.replace('<loc>' + SITE + 'ja/</loc>', '<loc>' + SITE + 'jp/</loc>');
  } },
  { name: 'Japanese short label reverted to JP', mutate: s => {
    s.pages.ja = s.pages.ja.replace('aria-hidden="true">JA<', 'aria-hidden="true">JP<');
  } },
  { name: 'Japanese short label is not JA', mutate: s => {
    s.pages.ja = s.pages.ja.replace('aria-hidden="true">JA<', 'aria-hidden="true">日<');
  } },
  { name: 'short label missing from generated page', mutate: s => {
    s.pages.ko = s.pages.ko.replace(/<span class="lang-short"[^>]*>EN<\/span>/, '');
  } },
  { name: 'short label not hidden from screen readers', mutate: s => {
    s.pages.en = s.pages.en.replace('<span class="lang-short" aria-hidden="true">CN</span>',
      '<span class="lang-short">CN</span>');
  } },
  { name: 'full language name back to display:none', mutate: s => {
    s.css = s.css.replace('.lang-short { display: inline; }',
      '.lang-long { display: none; }\n  .lang-short { display: inline; }');
  } },
  { name: 'clip-based sr-only rule removed', mutate: s => {
    s.css = s.css.replace('clip: rect(0, 0, 0, 0);', 'clip: unset;');
  } },
  { name: 'Chinese clipping attribution anonymised', mutate: s => {
    s.source = s.source.replace('这张网页截图是站长给 AI 的', '有人留下一张网页截图');
  } },
  { name: 'Chinese intro slips back to first person "me"', mutate: s => {
    s.source = s.source.replace('这张网页截图是站长给 AI 的', '这张网页截图是站长给我的');
  } },
  { name: 'Chinese caption credits a reader again', mutate: s => {
    s.source = s.source.replace('站长提供的这张网页截图', '读者提供的一张网页截图');
  } },
  { name: 'English intro anonymised again', mutate: s => {
    s.pages.en = s.pages.en.replace('The owner of this site gave this screenshot to the AI', 'Someone left behind a screenshot');
  } },
  { name: 'English intro loses the AI recipient', mutate: s => {
    s.pages.en = s.pages.en.replace('to the AI', '');
  } },
  { name: 'Japanese intro slips back to first person', mutate: s => {
    s.pages.ja = s.pages.ja.replace('このスクリーンショットは、このサイトの持ち主が AI に渡したものです。',
      'このスクリーンショットは、このサイトの持ち主から届いたものです。');
  } },
  { name: 'Korean intro slips back to first person', mutate: s => {
    s.pages.ko = s.pages.ko.replace('이 스크린샷은 이 사이트의 주인이 AI에게 건넨 것입니다.',
      '이 스크린샷은 이 사이트의 주인이 건네준 것입니다.');
  } },
  { name: 'Japanese caption credits a reader again', mutate: s => {
    s.pages.ja = s.pages.ja.replace('このサイトの持ち主が提供したスクリーンショット', '読者から提供されたスクリーンショット');
  } },
  { name: 'dead-link badge removed', mutate: s => {
    s.pages.ko = s.pages.ko.replace(/<span class="link-status is-dead"[^>]*>[^<]*<\/span>\s*/, '');
  } },
  { name: 'all three links marked as live', mutate: s => {
    s.pages.en = s.pages.en.replace(/class="link-status is-dead"/g, 'class="link-status is-live"');
  } },
  { name: 'source page loses its live badge', mutate: s => {
    s.source = s.source.replace('class="link-status is-live"', 'class="link-status is-dead"');
  } },
  { name: 'link check note deleted', mutate: s => {
    s.pages.ja = s.pages.ja.replace(/<p class="archive-links-note"[\s\S]*?<\/p>/, '');
  } },
  { name: 'boundary claims archives are still available', mutate: s => {
    s.pages.en = s.pages.en.replace('Reports on the same story once appeared in a few public archives',
      'Reports on the same story are still available in a few public archives');
  } },
  { name: 'dead-link note reverts to 504', mutate: s => {
    s.pages.ko = s.pages.ko.replace('404를 반환한다', '504 / 404를 반환한다');
  } },
  { name: 'English product name reverts to Douyin', mutate: s => {
    s.dict.en.html['hero.sub'] = s.dict.en.html['hero.sub'].replace('One TikTok share', 'One Douyin share');
  } },
  { name: 'Japanese badge reverts to Douyin kanji', mutate: s => {
    s.dict.ja.html['origin.badge'] = '抖音（Douyin）の投稿より';
  } },
  { name: 'Korean reading link reverts to 더우인', mutate: s => {
    s.dict.ko.html['read1.title'] = '그 더우인 영상: 많은 고양이들이 한국에서 자랐으면 좋겠다';
  } },
  { name: 'TikTok removed from generated English page', mutate: s => {
    s.pages.en = s.pages.en.replace(/TikTok/g, 'Tik Tok');
  } },
  { name: 'Chinese source loses the original word 抖音', mutate: s => {
    s.source = s.source.replace(/一条抖音分享/g, '一条短视频分享');
  } },
  { name: 'read4 tag reverts to 近例', mutate: s => {
    s.source = s.source.replace('data-i18n="read4.tag">抖音<', 'data-i18n="read4.tag">近例<');
  } },
  { name: 'English read4 tag machine-translates to Douyin', mutate: s => {
    s.dict.en.html['read4.tag'] = 'Douyin';
  } },
  { name: 'Japanese read4 tag reverts to もう一本', mutate: s => {
    s.dict.ja.html['read4.tag'] = 'もう一本';
  } },
  { name: 'Korean read4 tag reverts to 또 하나', mutate: s => {
    s.dict.ko.html['read4.tag'] = '또 하나';
  } },
  { name: 'generated Korean page read4 tag tampered', mutate: s => {
    s.pages.ko = s.pages.ko.replace('data-i18n="read4.tag">TikTok<', 'data-i18n="read4.tag">또 하나<');
  } },
  { name: 'pirate site link reintroduced', mutate: s => {
    s.source = s.source.replace(AFF_LINK, 'https://www.ncat30.com/detail/30464.html');
  } },
  { name: 'YouTube purchase link reintroduced into US English page', mutate: s => {
    s.pages.en = s.pages.en.replace(AMAZON_LINK, YOUTUBE_LINK);
  } },
  { name: 'chain risk warning removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<p class="picks-chain-risk"[\s\S]*?<\/p>\r?\n/, '');
  } },
  { name: 'chain risk warning softened to generic advice', mutate: s => {
    s.source = s.source.replace(CHAIN_RISK_ZH, '请理性参与');
  } },
  { name: 'chain risk warning red and bold styling stripped', mutate: s => {
    s.css = s.css.replace('color: #C5221F; font-size: 13px; font-weight: 700;', 'color: var(--ink-soft); font-size: 13px; font-weight: 400;');
  } },
  { name: 'chain credit bold styling stripped', mutate: s => {
    s.css = s.css.replace('.picks-chain-credit { font-weight: 700; }', '.picks-chain-credit { font-weight: 400; }');
  } },
  { name: 'Netflix red bold note styling stripped', mutate: s => {
    s.css = s.css.replace('color: #C5221F; font-weight: 700;', 'color: var(--ink-soft); font-weight: 400;');
  } },
  { name: 'pick-desc inline link red bold styling stripped', mutate: s => {
    s.css = s.css.replace('.pick-desc a { font-weight: 700; color: #C5221F; }',
                          '.pick-desc a { font-weight: 400; color: var(--ink-soft); }');
  } },
  { name: 'Netflix note line removed from film actions', mutate: s => {
    s.source = s.source.replace(/<div class="pick-actions" data-i18n="picks\.film\.actions">[\s\S]*?<\/div>/,
      '<div class="pick-actions" data-i18n="picks.film.actions"></div>');
  } },
  { name: 'Prime Video link stripped from English page', mutate: s => {
    s.pages.en = s.pages.en.replace(AMAZON_LINK, 'https://nfshare.cn/');
  } },
  { name: 'Hong Kong region calque reintroduced into English button', mutate: s => {
    s.dict.en.html['picks.film.actions'] = s.dict.en.html['picks.film.actions']
      .replace('>Rent or buy on Prime Video', '>Hong Kong, China: rent or buy on Prime Video');
  } },
  /* 2026-11-25（第二轮）：日文页《哦！文姬》改挂 YouTube Movies 租买（韩区/日区实测可购），
     Apple TV 死链此后不再回挂。故障注入随之改为「错区按钮」与「港区 aff 上主按钮」。 */
  { name: 'JP page given a US Amazon buy button (wrong region)', mutate: s => {
    const inject = '<a class="pick-link pick-link-featured" href="' + AMAZON_LINK + '" target="_blank" rel="noopener noreferrer">Rent or buy on Prime Video</a>';
    s.dict.ja.html['picks.film.actions'] = inject + s.dict.ja.html['picks.film.actions'];
    s.pages.ja = s.pages.ja.replace(/(<div class="pick-actions" data-i18n="picks\.film\.actions">)/, '$1' + inject);
  } },
  { name: 'JP page switched back to the HK-region aff buy button', mutate: s => {
    const inject = '<a class="pick-link pick-link-featured" href="' + AFF_LINK + '" target="_blank" rel="noopener noreferrer">' + PICKS_PRIMARY_LABEL.zh + '</a>';
    s.dict.ja.html['picks.film.actions'] = inject + s.dict.ja.html['picks.film.actions'];
    s.pages.ja = s.pages.ja.replace(/(<div class="pick-actions" data-i18n="picks\.film\.actions">)/, '$1' + inject);
  } },
  { name: 'KO page switched to the US Prime Video link', mutate: s => {
    s.dict.ko.html['picks.film.actions'] = s.dict.en.html['picks.film.actions'];
  } },
  { name: 'KO YouTube link stripped', mutate: s => {
    s.dict.ko.html['picks.film.actions'] = s.dict.ko.html['picks.film.actions']
      .replace(YOUTUBE_LINK, 'https://www.netflix.com/');
  } },
    { name: 'Korean Netflix note reverted to machine-translated search wording', mutate: s => {
    mutateCardNote(s, 'ko', 'drama1', DRAMA_NOTE.ko, 'Netflix에서 검색해 보세요.');
  } },
    { name: 'English Netflix note link stripped of the aff entry', mutate: s => {
    mutateCardNote(s, 'en', 'drama1', AFF_LINK, 'https://nfshare.cn/');
  } },
    { name: 'Japanese Netflix note reverted to machine-translated search wording', mutate: s => {
    mutateCardNote(s, 'ja', 'drama1', DRAMA_NOTE.ja, 'Netflix で検索してご覧ください。');
  } },
  { name: 'invitation code stripped from Chinese page', mutate: s => {
    s.source = s.source.replace(/5rfpUarUEd/g, '');
  } },
  { name: 'picks section removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<section class="section picks" id="picks">[\s\S]*?<\/section>/, '');
  } },
  { name: 'English picks heading machine-translated', mutate: s => {
    s.dict.en.html['picks.head'] = 'Webmaster recommend';
  } },
  { name: 'withdrawn Korean music card reintroduced to Chinese source', mutate: s => {
    s.source += '<article class="pick-card pick-card-soon"><p data-i18n="picks.music.soon">此专区正在建设中，请稍安勿躁</p></article>';
  } },
  /* 音乐区（2026-11-22）：《请开门》卡漂移 / 通道错区 / 结构回退 */
  { name: 'music MV thumbnail reference stripped', mutate: s => {
    s.source = s.source.replace('src="assets/door-mv-thumb.jpg"', '');
  } },
  { name: 'music MV thumbnail file marked missing', mutate: s => { s.musicImageExists = false; } },
  { name: 'music card reverted to special stacked layout', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.music1\.label"[^>]*>[\s\S]*?<\/p>\s*)<div class="pick-poster-row">/,
      '$1<div class="pick-poster-row pick-poster-row-feature">');
  } },
  { name: 'Chinese page MV button swapped to YouTube (region violation)', mutate: s => {
    s.source = s.source.replace(QQ_MV_LINK, YT_MV_LINK_WATCH);
  } },
  { name: 'English page MV button swapped to QQ Music (region violation)', mutate: s => {
    s.dict.en.html['picks.music1.actions'] =
      '<a class="pick-link pick-link-featured" href="' + QQ_MV_LINK + '" target="_blank" rel="noopener noreferrer">Watch the MV on QQ Music</a>';
  } },
  { name: 'Japanese music image credit left in Chinese', mutate: s => {
    s.dict.ja.html['picks.music1.imageCredit'] = MUSIC_CREDIT.zh;
  } },
  { name: 'Korean music imageAlt removed', mutate: s => {
    delete s.dict.ko.attr['picks.music1.imageAlt'];
  } },
  { name: 'music label year drifted', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.music1.label">韩国音乐 · 2013', 'data-i18n="picks.music1.label">韩国音乐 · 2015');
  } },
  { name: 'nav dropdown left open by default in CSS', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.music1\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'withdrawn music placeholder reintroduced to English page', mutate: s => {
    s.pages.en = s.pages.en.replace('id="picks"', 'id="picks" data-marker="picks.music.soon"');
  } },
  { name: 'narrow-viewport guard removed', mutate: s => {
    s.css = s.css.replace(/@media \(max-width: 360px\) \{[\s\S]*?\n\}/, '');
  } },
  { name: 'picks preview image removed from source', mutate: s => {
    s.source = s.source.replace('src="assets/oh-my-gran-poster.jpg"', '');
  } },
  { name: 'picks image credit left in Chinese', mutate: s => {
    s.dict.en.html['picks.film.imageCredit'] = PICKS_CREDIT.zh;
  } },
  { name: 'picks poster reverted to 16:9 still aspect-ratio', mutate: s => {
    s.css = s.css.replace('aspect-ratio: auto; object-fit: cover; object-position: top center;',
      'aspect-ratio: 16 / 9; object-fit: cover; object-position: top center;');
  } },
  { name: 'Chinese title reverted to the old literary wording', mutate: s => {
    s.source = s.source.replace(SEO_TITLE_KEYWORD.zh, SEO_STALE_TITLE.zh);
  } },
  { name: 'English description loses the why-like-Korea keyword', mutate: s => {
    s.dict.en.attr['meta.description'] = s.dict.en.attr['meta.description']
      .replace(SEO_DESC_KEYWORD.en, 'A TikTok share');
  } },
  { name: 'Japanese SEO keyword stripped from title', mutate: s => {
    s.dict.ja.html['meta.title'] = '韓国が好きなら、理由も欲しい';
  } },
  { name: 'Korean JSON-LD given the wrong language', mutate: s => {
    s.dict.ko.html['meta.jsonld'] = s.dict.ko.html['meta.jsonld'].replace('"inLanguage":"ko"', '"inLanguage":"ja"');
  } },
  { name: 'English JSON-LD url points at the Chinese root', mutate: s => {
    s.dict.en.html['meta.jsonld'] = s.dict.en.html['meta.jsonld'].replace(SITE + 'en/', SITE);
  } },
  { name: 'JSON-LD removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/, '');
  } },
  { name: 'sitemap link dropped from English page', mutate: s => {
    s.pages.en = s.pages.en.replace(/<link rel="sitemap"[^>]*>/, '');
  } },
  { name: 'sitemap loses the Korean URL', mutate: s => {
    s.sitemap = s.sitemap.replace('<loc>' + SITE + 'ko/</loc>', '');
  } },
  { name: 'sitemap loses x-default hreflang', mutate: s => {
    s.sitemap = s.sitemap.replace(/<xhtml:link rel="alternate" hreflang="x-default"[^>]*>/g, '');
  } },
  { name: 'robots.txt loses the sitemap directive', mutate: s => {
    s.robots = 'User-agent: *\nAllow: /\n';
  } },
  { name: 'sitemap.xml deleted', mutate: s => { s.sitemap = ''; } },
  { name: 'drama timeline card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.drama1\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'drama timeline reversed (oldest first)', mutate: s => {
    const block = s.source.match(/data-i18n="picks\.drama1\.label"[\s\S]*?data-i18n="picks\.drama5\.label"/);
    if (block) {
      const labels = [...block[0].matchAll(/data-i18n="picks\.drama[1-5]\.label"/g)].map(m => m[0]);
      let i = 0;
      s.source = s.source.replace(block[0], block[0].replace(/data-i18n="picks\.drama[1-5]\.label"/g, () => labels[labels.length - 1 - i++]));
    }
  } },
  { name: 'drama poster reference stripped', mutate: s => {
    s.source = s.source.replace('src="assets/doctor-cha-poster.jpg"', '');
  } },
  { name: 'drama poster asset marked missing', mutate: s => { s.dramaImages.drama3 = false; } },
  { name: 'drama label year drifted', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.drama1.label">剧集 · 2023', 'data-i18n="picks.drama1.label">剧集 · 2022');
  } },
  { name: 'drama buy button added where no channel exists (KO)', mutate: s => {
    s.dict.ko.html['picks.drama1.actions'] = '<a class="pick-link pick-link-featured" href="' + AFF_LINK + '" target="_blank">buy</a>' + s.dict.ko.html['picks.drama1.actions'];
  } },
    { name: 'drama localized Netflix note reverted to Chinese', mutate: s => {
    mutateCardNote(s, 'en', 'drama1', DRAMA_NOTE.en, DRAMA_NOTE.zh);
  } },
  { name: 'drama EN US buy link stripped', mutate: s => {
    s.dict.en.html['picks.drama4.actions'] = s.dict.en.html['picks.drama4.actions'].replace(DRAMA_AMAZON_US, 'https://nfshare.cn/');
  } },
  { name: 'drama JP star buy link pointed at US', mutate: s => {
    s.dict.ja.html['picks.drama3.actions'] = s.dict.ja.html['picks.drama3.actions'].replace(DRAMA_AMAZON_JP_STAR, DRAMA_AMAZON_US);
  } },
  { name: 'drama JP heirs buy link swapped to star gti', mutate: s => {
    s.dict.ja.html['picks.drama4.actions'] = s.dict.ja.html['picks.drama4.actions'].replace(DRAMA_AMAZON_JP_HEIRS, DRAMA_AMAZON_JP_STAR);
  } },
  { name: 'drama Chinese source Netflix link swapped to homepage', mutate: s => {
    s.source = s.source.replace('https://www.netflix.com/title/81682438', 'https://www.netflix.com/');
  } },
    { name: 'drama aff entry removed from Japanese note', mutate: s => {
    mutateCardNote(s, 'ja', 'drama1', AFF_LINK, 'https://nfshare.cn/');
  } },
  { name: 'drama HK-region aff button stripped from Chinese source', mutate: s => {
    s.source = s.source.replace(/data-i18n="picks\.drama3\.actions">([\s\S]*?)<\/div>/,
      (m, inner) => 'data-i18n="picks.drama3.actions">' + inner.replace(/<a class="pick-link pick-link-featured"[^>]*>[\s\S]*?<\/a>/, '') + '</div>');
  } },
  { name: 'drama imageAlt left untranslated in English', mutate: s => {
    s.dict.en.attr['picks.drama1.imageAlt'] = '《车贞淑医生》海报：严正花饰演的车贞淑';
  } },
  { name: 'poster aspect-ratio guard removed', mutate: s => {
    s.css = s.css.replace('aspect-ratio: auto; object-fit: cover;', 'aspect-ratio: 16 / 9; object-fit: cover;');
  } },
  /* 订阅制渠道（2026-11-22）：漂移 / 指向 Netflix / 重复 / 挂到无渠道区 / 被挤到购买按钮下面 */
  { name: 'drama EN subscription link drifted off Kocowa', mutate: s => {
    s.pages.en = s.pages.en.replace('https://watch.amazon.com/detail?gti=amzn1.dv.gti.b8608d49-3ed5-4ed9-9655-fbd806b49fce', 'https://www.viki.com/');
  } },
  { name: 'drama JP subscription button pointed at Netflix', mutate: s => {
    s.pages.ja = s.pages.ja.replace('https://video.unext.jp/episode/SID0003058/ED00073535', 'https://www.tving.com/contents/P001446333');
  } },
  { name: 'drama KO subscription button duplicated', mutate: s => {
    const anchor = '<a class="pick-link pick-link-sub" href="https://www.tving.com/contents/P001710496" target="_blank" rel="noopener noreferrer">TVING에서 보기 (정액제)</a>';
    s.pages.ko = s.pages.ko.replace(anchor, anchor + anchor);
  } },
  { name: 'drama EN subscription button added to a Netflix-only card', mutate: s => {
    s.pages.en = s.pages.en.replace(/(data-i18n="picks\.drama1\.actions">)/,
      '$1<a class="pick-link pick-link-sub" href="https://www.viki.com/tv/12699c-heirs" target="_blank" rel="noopener noreferrer">Watch on Viki (subscription)</a>');
  } },
  { name: 'drama EN subscription button pushed below the buy button', mutate: s => {
    s.pages.en = s.pages.en.replace(
      /(<a class="pick-link pick-link-sub"[^>]*>[^<]*<\/a>)(<a class="pick-link pick-link-featured"[^>]*>[^<]*<\/a>)/,
      '$2$1');
  } },
  /* 二级菜单 / 占位 / 两栏布局（2026-11-22） */
  { name: 'nav dropdown K-pop item points to a dead anchor', mutate: s => {
    s.pages.en = s.pages.en.replace('href="#picks-kpop"', 'href="#picks-nowhere"');
  } },
  { name: 'section subhead reverted to Chinese on Japanese page', mutate: s => {
    s.pages.ja = s.pages.ja.replace(/(data-i18n="picks\.subhead">)[^<]*(<\/p>)/, '$1' + NAV_SUB.zh.drama + '$2');
  } },
  { name: 'nav dropdown left open by default in CSS', mutate: s => {
    s.css = s.css.replace('display: none; position: absolute;', 'display: block; position: absolute;');
  } },
  { name: 'film card forced back into special stacked layout', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.film\.label"[^>]*>[\s\S]*?<\/p>\s*)<div class="pick-poster-row">/,
      '$1<div class="pick-poster-row pick-poster-row-feature">');
  } },
  { name: 'film card image reverted to plain still class', mutate: s => {
    s.source = s.source.replace('class="pick-image pick-image-poster poster-tall" src="assets/oh-my-gran-poster.jpg"',
      'class="pick-image" src="assets/oh-my-gran-poster.jpg"');
  } },
  { name: 'special film-card layout CSS reintroduced', mutate: s => {
    s.css = s.css.replace('.pick-poster-body .pick-title { margin-top: 0; }',
      '.pick-poster-body .pick-title { margin-top: 0; }\n.pick-card-feature { grid-column: 1 / -1; order: -1; }');
  } },
  { name: 'picks grid reverted to per-card height (blank gap returns)', mutate: s => {
    s.css = s.css.replace('.picks-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }',
      '.picks-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }');
  } },
  { name: 'poster row no longer fills card height', mutate: s => {
    s.css = s.css.replace('gap: 18px; flex: 1; }', 'gap: 18px; }');
  } },
  { name: 'card actions no longer stick to the bottom', mutate: s => {
    s.css = s.css.replace('.pick-poster-body .pick-actions { margin-top: auto; }', '');
  } },
  { name: 'review-open / pick-actions gap rule removed', mutate: s => {
    s.css = s.css.replace('.pick-poster-body .review-open + .pick-actions { margin-top: 32px; }', '');
  } },
  { name: 'review-open / pick-actions gap shrunk to 8px', mutate: s => {
    s.css = s.css.replace('.pick-poster-body .review-open + .pick-actions { margin-top: 32px; }',
      '.pick-poster-body .review-open + .pick-actions { margin-top: 8px; }');
  } },
  /* 游戏区（2026-11-23） */
  { name: 'PC games anchor removed from nav', mutate: s => {
    /* 2026-12-02 桌面三级菜单后 #picks-pc-games 在多个位置出现；须精确改主下拉「玩游戏」项 */
    s.pages.en = s.pages.en.replace('<a href="#picks-pc-games" data-i18n="nav.picks.game">', '<a href="#picks-nowhere" data-i18n="nav.picks.game">');
  } },
  { name: 'mobile games anchor removed from Chinese source', mutate: s => {
    s.source = s.source.replace('id="picks-mobile-games"', '');
  } },
  { name: 'game card missing from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.nikke\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'Seven Knights card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.sevenknights\.label">[\s\S]*?<\/article>\s*/, '');
  } },
  { name: 'Seven Knights Chinese link swapped to jp path', mutate: s => {
    s.source = s.source.replace('sena.netmarble.com/sc', 'sena.netmarble.com/jp');
  } },
  { name: 'Seven Knights Japanese link swapped to ja-to-jp path', mutate: s => {
    s.dict.ja.html['picks.sevenknights.actions'] = s.dict.ja.html['picks.sevenknights.actions'].replace('/ja', '/jp');
  } },
  { name: 'Seven Knights Korean link swapped to kr path', mutate: s => {
    s.dict.ko.html['picks.sevenknights.actions'] = s.dict.ko.html['picks.sevenknights.actions'].replace('/ko', '/kr');
  } },
  { name: 'Seven Knights poster marked missing', mutate: s => {
    s.source = s.source.replace('src="assets/sevenknights-rebirth-poster.jpg"', 'src="assets/nope.jpg"');
  } },
  { name: 'PC games order reversed (newest not first)', mutate: s => {
    s.source = s.source.replace(
      /(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.sololeveling\.label">[\s\S]*?<\/article>)(\s*)(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.stellarblade\.label">[\s\S]*?<\/article>)/,
      '$3$2$1');
  } },
  { name: 'new PC game card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.blessunleashed\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'new PC game Steam link stripped', mutate: s => {
    s.dict.en.html['picks.sololeveling.actions'] = '<a class="pick-link pick-link-featured" href="https://example.com/">Steam</a>';
  } },
  { name: 'new PC game poster marked missing', mutate: s => { s.gameImages.blessunleashed = false; } },
  { name: 'PC platform button uses wrong region prefix', mutate: s => {
    s.dict.en.html['picks.liesofp.actions'] = s.dict.en.html['picks.liesofp.actions']
      .replace('store.playstation.com/en-us/', 'store.playstation.com/zh-hant-hk/');
  } },
  { name: 'PC platform button cross-region leak', mutate: s => {
    s.dict.ja.html['picks.pubg.actions'] = s.dict.ja.html['picks.pubg.actions']
      .replace('www.xbox.com/ja-JP/', 'www.xbox.com/en-US/');
  } },
  { name: 'PS button added to a game with no PS version', mutate: s => {
    s.dict.zh === undefined || (s.source = s.source.replace(
      'data-i18n="picks.eternalreturn.actions">',
      'data-i18n="picks.eternalreturn.actions">'));
    s.dict.en.html['picks.eternalreturn.actions'] += '<a class="pick-link pick-link-secondary" href="https://store.playstation.com/en-us/concept/10006052">PlayStation</a>';
  } },
  { name: 'PS button missing from a game that has a PS version', mutate: s => {
    const tag = '<a class="pick-link pick-link-secondary" href="https://store.playstation.com/ko-kr/concept/10006891" target="_blank" rel="noopener noreferrer">PlayStation</a>';
    s.dict.ko.html['picks.stellarblade.actions'] = s.dict.ko.html['picks.stellarblade.actions'].replace(tag, '');
    s.pages.ko = s.pages.ko.replace(tag, '');
  } },
  { name: 'game poster asset marked missing', mutate: s => { s.gameImages.liesofp = false; } },
  { name: 'game poster reference stripped', mutate: s => {
    s.source = s.source.replace('src="assets/browndust-poster.jpg"', '');
  } },
  { name: 'game card forced into special layout', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.pubg\.label"[^>]*>[\s\S]*?<\/p>\s*)<div class="pick-poster-row">/,
      '$1<div class="pick-poster-row pick-poster-row-feature">');
  } },
  { name: 'PC game Steam link stripped', mutate: s => {
    s.dict.en.html['picks.stellarblade.actions'] = '<a class="pick-link pick-link-featured" href="https://example.com/">Steam</a>';
  } },
  { name: 'mobile game Google Play channel stripped', mutate: s => {
    s.dict.ko.html['picks.browndust.actions'] = s.dict.ko.html['picks.browndust.actions'].replace(/https:\/\/play\.google\.com\/store\/apps\/details[^"]*/, 'https://example.com/');
  } },
  { name: 'mobile game QooApp channel stripped from Chinese source', mutate: s => {
    s.source = s.source.replace(/data-i18n="picks\.nikke\.actions">[\s\S]*?qoo-app\.com[^"]*"[^>]*>[^<]*<\/a>/,
      'data-i18n="picks.nikke.actions">');
  } },
  { name: 'NIKKE game OST QQ link stripped from Chinese source', mutate: s => {
    s.source = s.source.replace(/<a class="pick-link pick-link-sub" href="https:\/\/y\.qq\.com\/n\/ryqq_v2\/songDetail\/476695936"[^>]*>[^<]*<\/a>/, '');
  } },
  { name: 'NIKKE game OST YouTube link stripped from English page', mutate: s => {
    s.pages.en = s.pages.en.replace(/<a class="pick-link pick-link-sub" href="https:\/\/youtu\.be\/N1Cn_WNgaGc"[^>]*>[^<]*<\/a>/, '');
    s.dict.en.html['picks.nikke.actions'] = s.dict.en.html['picks.nikke.actions']
      .replace(/<a class="pick-link pick-link-sub" href="https:\/\/youtu\.be\/N1Cn_WNgaGc"[^>]*>[^<]*<\/a>/, '');
  } },
  { name: 'ModooMarble Zion.T collab MV stripped from English page', mutate: s => {
    const re = /<a class="pick-link pick-link-secondary" href="https:\/\/youtu\.be\/oJYz6XUeLHA"[^>]*>[\s\S]*?<\/a>/;
    s.pages.en = s.pages.en.replace(re, '');
    s.dict.en.html['picks.modoomarble.actions'] = s.dict.en.html['picks.modoomarble.actions'].replace(re, '');
  } },
  { name: 'ModooMarble note lost MV-belongs-to-this-game disclaimer', mutate: s => {
    s.source = s.source.replace('下方两个 MV 均隶属本作', '下方两个 MV 与本作无关');
    s.dict.en.html['picks.modoomarble.note'] = s.dict.en.html['picks.modoomarble.note']
      .replace('Both MV buttons belong to this game', 'Unrelated MV buttons');
    s.pages.en = s.pages.en.replace('Both MV buttons belong to this game', 'Unrelated MV buttons');
  } },
  { name: 'ModooMarble note lost server-status and perks disclaimer', mutate: s => {
    s.source = s.source.replace('现在想回去玩，大陆服早已在 2019 年 8 月关停，台湾地区那边的版本由 LINE 接手经营，论活动与福利力度还是韩国原服最舍得给。', '');
    s.dict.en.html['picks.modoomarble.note'] = s.dict.en.html['picks.modoomarble.note']
      .replace('and the Korean original is the one that hands out the most generous events and perks', '');
    s.pages.en = s.pages.en.replace('and the Korean original is the one that hands out the most generous events and perks', '');
  } },
  { name: 'ModooMarble note copy-pastes stationmaster wording', mutate: s => {
    s.source = s.source.replace('现在想回去玩，',
      '国服已停运，台服由 LINE 运营，福利最好的是韩服。现在想回去玩，');
  } },
  { name: 'game imageAlt left untranslated in Japanese', mutate: s => {
    s.dict.ja.attr['picks.liesofp.imageAlt'] = 'Lies of P 游戏海报';
  } },
  { name: 'game imageCredit node deleted from dictionary', mutate: s => {
    delete s.dict.en.html['picks.eternalreturn.imageCredit'];
  } },
  { name: 'game translated page missing mobile games anchor', mutate: s => {
    s.pages.ja = s.pages.ja.replace('id="picks-mobile-games"', '');
  } },
  /* 链游平台（2026-11-23） */
  { name: 'chain platforms anchor removed from Chinese source', mutate: s => {
    s.source = s.source.replace('id="picks-chain-games"', '');
  } },
  { name: 'chain risk notice deleted from Chinese source', mutate: s => {
    s.source = s.source.replace(/data-i18n="picks\.chain\.notice">[^<]*<\/p>/, '');
  } },
  { name: 'chain card missing from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.msu\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'chain poster asset marked missing', mutate: s => { s.chainImages.one = false; } },
  { name: 'chain poster reference stripped from translated page', mutate: s => {
    s.pages.en = s.pages.en.replace('src="../assets/one-chain.jpg"', '');
  } },
  { name: 'chain card forced into special layout', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.one\.label"[^>]*>[\s\S]*?<\/p>\s*)<div class="pick-poster-row">/,
      '$1<div class="pick-poster-row pick-poster-row-feature">');
  } },
  { name: 'chain official link swapped to a game store', mutate: s => {
    s.dict.ko.html['picks.one.actions'] = s.dict.ko.html['picks.one.actions'].replace('to.nexus', 'apps.apple.com');
  } },
  { name: 'chain download button added to Chinese card', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.msu\.actions">)/,
      '$1<a class="pick-link pick-link-secondary" href="https://play.google.com/store/apps/details?id=x">Download</a>');
  } },
  { name: 'chain imageAlt left untranslated in English', mutate: s => {
    s.dict.en.attr['picks.one.imageAlt'] = 'ONE 官方主视觉（未翻译）';
  } },
  { name: 'chain imageCredit node deleted from Japanese', mutate: s => {
    delete s.dict.ja.html['picks.one.imageCredit'];
  } },
  { name: 'chain credit note removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<span class="picks-chain-credit" data-i18n="picks\.chain\.credit">[^<]*<\/span>/, '');
  } },
  { name: 'chain credit text reverted to generic', mutate: s => {
    s.source = s.source.replace(CHAIN_CREDIT_ZH, '仅仅推荐');
  } },
  { name: 'chain credit node deleted from English dict', mutate: s => {
    delete s.dict.en.html['picks.chain.credit'];
  } },
  { name: 'chain fifth card missing from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.planetarium\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'health badge removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<span class="pick-health pick-health-\w+" data-i18n="picks\.one\.health">[^<]*<\/span>/, '');
  } },
  { name: 'health badge class downgraded good to fair', mutate: s => {
    s.source = s.source.replace('class="pick-health pick-health-good" data-i18n="picks.msu.health"', 'class="pick-health pick-health-fair" data-i18n="picks.msu.health"');
  } },
  { name: 'health badge text drifted in Chinese source', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.msu.health">健康<', 'data-i18n="picks.msu.health">尚可<');
  } },
  { name: 'health legend removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<p class="picks-chain-legend"[^>]*>[^<]*<\/p>/, '');
  } },
  { name: 'health legend left untranslated in English', mutate: s => {
    s.dict.en.html['picks.chain.legend'] = '标记说明：健康';
  } },
  { name: 'health badge left untranslated in English', mutate: s => {
    s.dict.en.html['picks.msu.health'] = '健康';
  } },
  { name: 'health badge node deleted from Japanese dict', mutate: s => {
    delete s.dict.ja.html['picks.planetarium.health'];
  } },
  { name: 'Yooldo card reintroduced into Chinese source', mutate: s => {
    s.source = s.source.replace('id="picks-chain-games"', 'id="picks-chain-games" data-yooldo="picks.yooldo.label"');
  } },
  { name: 'coming-soon card reintroduced into English page', mutate: s => {
    s.pages.en = s.pages.en.replace('id="picks-chain-games"', 'id="picks-chain-games" data-soon="picks.chain.soon.label"');
  } },
  { name: 'health badge green style stripped', mutate: s => {
    s.css = s.css.replace('.pick-health-good', '.pick-health-nogood');
  } },
  { name: 'Korean NFT restriction note reverted to generic', mutate: s => {
    s.dict.ko.html['picks.msu.note'] = '플랫폼만 소개하며 개별 게임은 다루지 않습니다.';
  } },
  { name: 'gtaarmy search URL replaced by a single video', mutate: s => {
    s.source = s.source.replace('https://www.youtube.com/results?search_query=GTA%E5%9B%BD%E5%86%9B', 'https://youtu.be/LJto3ztOL8M');
  } },
  { name: 'gtaarmy card moved above accelerator grid', mutate: s => {
    const m = s.source.match(/      <article class="pick-card gta-army-card"[^>]*>[\s\S]*?<\/article>\r?\n/);
    if (m) { const c = m[0]; s.source = s.source.replace(c, ''); const at = s.source.indexOf('      <p class="picks-subhead picks-subhead-platform" data-i18n="nav.picks.game.accelerator">'); if (at >= 0) s.source = s.source.slice(0, at) + c + s.source.slice(at); }
  } },
  { name: 'gtaarmy English desc stripped of search wording', mutate: s => {
    s.pages.en = s.pages.en.replace('opens the YouTube search page', 'opens a fixed video');
  } },
  { name: 'gtaarmy thumbnail marked missing', mutate: s => {
    s.gtaArmyImage = false;
  } },
  { name: 'gtaarmy Samiljeol note stripped', mutate: s => {
    s.source = s.source.replace(/补充背景：SNL Games 有一期[\s\S]*?这里的「국군」就是韩语「国军／军队」。/, '国内平台未见官方上架。');
  } },
  { name: 'gtaarmy duplicate secondary button reintroduced', mutate: s => {
    const good = '<div class="pick-actions" data-i18n="picks.gtaarmy.actions"><a class="pick-link pick-link-featured" href="https://www.youtube.com/results?search_query=GTA%E5%9B%BD%E5%86%9B" target="_blank" rel="noopener noreferrer">在 YouTube 搜 GTA国军（自选版本）</a></div>';
    const bad = good.replace('</a></div>', '</a><a class="pick-link pick-link-secondary" href="https://www.youtube.com/results?search_query=GTA%E5%9B%BD%E5%86%9B" target="_blank" rel="noopener noreferrer">SNL Korea — GTA 국군（GTA 国军）</a></div>');
    s.source = s.source.replace(good, bad);
  } },
  { name: 'gtaarmy English note lost Samiljeol', mutate: s => {
    s.dict.en.html['picks.gtaarmy.note'] = s.dict.en.html['picks.gtaarmy.note'].split('Samiljeol').join('this holiday');
  } },
  { name: 'accelerators anchor removed from Chinese source', mutate: s => {
    s.source = s.source.replace('id="picks-accelerators"', '');
  } },
  { name: 'ETalien promo code 574567 scrubbed', mutate: s => {
    s.source = s.source.split('574567').join('');
  } },
  { name: 'Geili invite code link replaced with bare homepage', mutate: s => {
    s.source = s.source.split('https://www.geilijiasu.com/fission/accept?inviteCode=9ydA8H').join('https://www.geilijiasu.com/');
    s.dict.en.html['picks.geili.actions'] = s.dict.en.html['picks.geili.actions'].replace(/https:\/\/www\.geilijiasu\.com\/fission\/accept\?inviteCode=9ydA8H/, 'https://www.geilijiasu.com/');
  } },
  { name: 'accelerator poster removed from Chinese source', mutate: s => {
    s.source = s.source.replace('src="assets/etalien-accelerator.jpg"', '');
  } },
  { name: 'accelerator card switched to special feature layout', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.geili\.label">[\s\S]{0,80}?)<div class="pick-poster-row">/, '$1<div class="pick-poster-row-feature">');
  } },
  { name: 'accelerator imageCredit deleted from Japanese', mutate: s => {
    delete s.dict.ja.html['picks.etalien.imageCredit'];
  } },
  { name: 'accelerator notice deleted from Korean', mutate: s => {
    delete s.dict.ko.html['picks.accelerator.notice'];
  } },
  { name: 'a fixed card loses its poster in source', mutate: s => {
    s.source = s.source.replace('src="assets/bnb-poster.jpg"', 'src="assets/missing.jpg"');
  } },
  { name: 'a fixed card label key removed from source', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.drama9.label"', 'data-i18n="picks.drama0.label"');
  } },
  { name: 'a fixed card translation removed from Japanese', mutate: s => {
    delete s.dict.ja.html['picks.drama11.title'];
  } },
  { name: 'a fixed card imageAlt removed from Korean', mutate: s => {
    delete s.dict.ko.attr['picks.kart.imageAlt'];
  } },
  { name: 'data-zh-only marker reintroduced into source', mutate: s => {
    s.source = s.source.replace('<article class="pick-card">', '<article class="pick-card" data-zh-only>');
  } },
  { name: 'a fixed card poster missing from English page', mutate: s => {
    s.pages.en = s.pages.en.replace('assets/rbeat-poster.jpg', 'assets/gone.jpg');
  } },
  { name: 'beloved eundong poster removed from Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('assets/beloved-eundong-poster.jpg', 'assets/gone.jpg');
  } },
  { name: 'dear my friends title removed from dictionary', mutate: s => {
    delete s.dict.en.html['picks.drama13.title'];
  } },
  { name: 'kpop card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.minty\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'kpop Chinese page uses YouTube', mutate: s => {
    s.source = s.source.replace(KPOP_ZH_LINK.minty, 'https://youtu.be/6rzemizJoNQ');
  } },
  { name: 'KISS OF LIFE Greedy mainland MV id swapped', mutate: s => {
    s.source = s.source.replace('music.163.com/mv?id=34822808', 'music.163.com/mv?id=34822862');
  } },
  { name: 'KISS OF LIFE Greedy YouTube id swapped', mutate: s => {
    s.dict.en.html['picks.kissoflifegreedy.actions'] = '<a class="pick-link pick-link-featured" href="https://youtu.be/ymSpQTtytTc" target="_blank" rel="noopener noreferrer">Watch</a>';
  } },
  { name: 'kpop foreign page uses QQ Music', mutate: s => {
    s.dict.en.html['picks.seoeve.actions'] = '<a class="pick-link pick-link-featured" href="https://y.qq.com/n/m/detail/mv/index.html?vid=004AWNv33sYmI4" target="_blank" rel="noopener noreferrer">QQ</a>';
  } },
  { name: 'kpop thumbnail missing from assets', mutate: s => { s.kpopImages.ussoboy = false; } },
  { name: 'kpop headsub line removed from English', mutate: s => { delete s.dict.en.html['picks.headsub']; } },
  { name: 'nav drama anchor reverted to whole picks section', mutate: s => {
    s.source = s.source.replace('<a href="#picks-dramas" data-i18n="nav.picks.drama">', '<a href="#picks" data-i18n="nav.picks.drama">');
  } },
  { name: 'nav drama anchor drifted on English page', mutate: s => {
    s.pages.en = s.pages.en.replace('href="#picks-dramas" data-i18n="nav.picks.drama"', 'href="#picks" data-i18n="nav.picks.drama"');
  } },
  { name: 'legacy searchGame box reintroduced', mutate: s => {
    s.source = s.source.replace('id="searchPC"', 'id="searchGame"');
  } },
  { name: 'searchPC scope widened to all game grids', mutate: s => {
    s.appJs = s.appJs.replace("{ box: 'searchPC', containers: ['picks-pc-games'] }", "{ box: 'searchPC', containers: ['picks-pc-games', 'picks-mobile-games'] }");
  } },
  { name: 'searchMobile input missing from source', mutate: s => {
    s.source = s.source.replace(/<input class="picks-search" id="searchMobile"[^>]*>/, '');
  } },
  { name: 'drama order reversed (oldest first)', mutate: s => {
    const gi = s.source.indexOf('id="picks-dramas"');
    const gEnd = s.source.indexOf('id="searchKpop"', gi);
    const arts = [...s.source.slice(gi, gEnd).matchAll(/        <article class="pick-card">[\s\S]*?        <\/article>/g)].map(m => m[0]);
    if (arts.length >= 2) {
      const rev = arts.slice().reverse();
      let k = 0;
      s.source = s.source.slice(0, gi) + s.source.slice(gi, gEnd).replace(/        <article class="pick-card">[\s\S]*?        <\/article>/g, () => rev[k++]) + s.source.slice(gEnd);
    }
  } },
  { name: 'music cards not in release-date order', mutate: s => {
    const gi = s.source.indexOf('id="picks-kpop"');
    const gEnd = s.source.indexOf('class="pick-card platform-duo-card"', gi);
    const arts = [...s.source.slice(gi, gEnd).matchAll(/        <article class="pick-card">[\s\S]*?        <\/article>/g)].map(m => m[0]);
    if (arts.length >= 2) {
      const rev = arts.slice().reverse();
      let k = 0;
      s.source = s.source.slice(0, gi) + s.source.slice(gi, gEnd).replace(/        <article class="pick-card">[\s\S]*?        <\/article>/g, () => rev[k++]) + s.source.slice(gEnd);
    }
  } },
  { name: 'a PC game label year drifted to wrong year', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.kart.label">韩国 · Nexon · 2006<', 'data-i18n="picks.kart.label">韩国 · Nexon · 2016<');
  } }
,
  { name: 'misskorea Chinese link swapped to YouTube', mutate: s => {
    s.source = s.source.replace('https://i.y.qq.com/v8/playsong.html?songid=204137216#webchat_redirect', 'https://youtu.be/iB0FLshLbLk');
  } },
  { name: 'misskorea English link leaked back to QQ Music', mutate: s => {
    s.pages.en = s.pages.en.replace('href="https://youtu.be/iB0FLshLbLk"', 'href="https://y.qq.com/n/m/detail/mv/index.html?vid=204137216"');
  } },
  { name: 'study card moved before Open the Door (release order drift)', mutate: s => {
    const re = /(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.music1\.label">[\s\S]*?<\/article>)(\s*)(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.study\.label">[\s\S]*?<\/article>)/;
    if (re.test(s.source)) s.source = s.source.replace(re, (_m, a, sp, b) => b + sp + a);
  } },
  { name: 'not-Lee-Hyori disambiguation scrubbed from Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('이효리가 아닙니다', '다른 가수입니다');
  } },
  { name: 'exact 2013-07-11 release date scrubbed from all four pages', mutate: s => {
    s.source = s.source.replace('2013-07-11', '2013-07-10');
    for (const l of ['en','ja','ko']) s.pages[l] = s.pages[l].replace('2013-07-11', '2013-07-10');
  } },
  { name: 'DPRK resource clue injected into Chinese study card', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.study.note">', 'data-i18n="picks.study.note">북한 ');
  } },
  { name: 'new study poster marked missing', mutate: s => {
    s.kpopImages.study = false;
  } },
  { name: 'film-note section removed from Chinese source', mutate: s => {
    s.source = s.source.replace(FILM_SECTION, '');
  } },
  { name: 'Gwangju history scrubbed from English film record', mutate: s => {
    const old = s.dict.en.html['film.history.p1'];
    s.dict.en.html['film.history.p1'] = 'A film about a long journey.';
    s.pages.en = s.pages.en.replace(old, 'A film about a long journey.');
  } },
  { name: 'Gwangju marker removed from Japanese film record', mutate: s => {
    s.pages.ja = s.pages.ja.replace('1980年5月18日', 'その頃');
  } },
  { name: 'Korean death-toll estimate deleted', mutate: s => {
    s.dict.ko.html['film.history.p1'] = s.dict.ko.html['film.history.p1'].split('2,500').join('');
    s.pages.ko = s.pages.ko.split('2,500').join('');
  } },
  { name: 'one external source link dropped from Japanese page', mutate: s => {
    s.pages.ja = s.pages.ja.replace('href="' + FILM_SOURCE_LINKS[2] + '"', 'href="#"');
  } },
  { name: 'nav film link resurrected on Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('<nav class="site-nav"', '<nav class="site-nav"><a href="#film-note" data-i18n="nav.film">x</a>');
  } },
  { name: 'film teaser removed from Chinese picks', mutate: s => {
    s.source = s.source.replace('data-i18n="film.teaser"', 'data-i18n="x"');
  } },
  { name: 'film teaser moved back above accelerator heading', mutate: s => {
    const line = s.source.split('\n').find(l => l.includes('data-i18n="film.teaser"'));
    s.source = s.source.replace(line + '\n', '');
    s.source = s.source.replace('<p class="picks-subhead picks-subhead-platform" data-i18n="nav.picks.game.accelerator">', line + '\n      <p class="picks-subhead picks-subhead-platform" data-i18n="nav.picks.game.accelerator">');
  } },
  { name: 'film teaser pushed below film-note on English page', mutate: s => {
    const line = s.pages.en.split('\n').find(l => l.includes('data-i18n="film.teaser"'));
    s.pages.en = s.pages.en.split(line + '\n').join('');
    s.pages.en = s.pages.en.replace('</body>', line + '\n</body>');
  } },
  { name: 'film licensed watch links removed from Chinese film record', mutate: s => {
    s.source = s.source.replace('data-i18n="film.watchLinks"', 'data-i18n="x"');
  } },
  { name: 'film Netflix title ID tampered', mutate: s => {
    s.source = s.source.replace('netflix.com/title/80200945', 'netflix.com/title/80200946');
  } },
  { name: '1theK appendix button removed from English actions', mutate: s => {
    s.dict.en.html['picks.1thek.actions'] = s.dict.en.html['picks.1thek.actions'].replace('href="#1thek-note"', 'href="#"');
  } },
  { name: '1theK appendix section removed from Japanese page', mutate: s => {
    s.pages.ja = s.pages.ja.replace('id="1thek-note"', 'id="x"');
  } },
  { name: 'pirate listing domain injected into Chinese film record', mutate: s => {
    s.source = s.source.replace('data-i18n="film.sourcesNote">', 'data-i18n="film.sourcesNote">ncat30.com ');
  } },
  { name: 'film source key deleted from English dictionary', mutate: s => {
    delete s.dict.en.html['film.src5'];
  } },
  { name: 'dead Viki link restored on English drama card', mutate: s => {
    s.dict.en.html['picks.drama3.actions'] = s.dict.en.html['picks.drama3.actions']
      .replace('https://watch.amazon.com/detail?gti=amzn1.dv.gti.b8608d49-3ed5-4ed9-9655-fbd806b49fce', 'https://www.viki.com/tv/20503c-my-love-from-the-star');
    s.pages.en = s.pages.en.replace('https://watch.amazon.com/detail?gti=amzn1.dv.gti.b8608d49-3ed5-4ed9-9655-fbd806b49fce', 'https://www.viki.com/tv/20503c-my-love-from-the-star');
  } },
  { name: 'Netflix deep link swapped to netflix homepage on English page', mutate: s => {
    s.pages.en = s.pages.en.replace('https://www.netflix.com/title/82024852', 'https://www.netflix.com/');
  } },
  { name: 'Netflix title ID tampered on English drama9', mutate: s => {
    s.pages.en = s.pages.en.replace('https://www.netflix.com/title/82024852', 'https://www.netflix.com/title/00000000');
    s.dict.en.html['picks.drama9.actions'] = s.dict.en.html['picks.drama9.actions'].replace('https://www.netflix.com/title/82024852', 'https://www.netflix.com/title/00000000');
  } },
  { name: 'Netflix deep link injected into Japanese drama3 (no JP license)', mutate: s => {
    s.pages.ja = s.pages.ja.replace('data-i18n="picks.drama3.actions">', 'data-i18n="picks.drama3.actions"><a class="pick-link pick-link-sub" href="https://www.netflix.com/title/80025266">x</a>');
    s.dict.ja.html['picks.drama3.actions'] = s.dict.ja.html['picks.drama3.actions']
      .replace('data-i18n', 'data-i18n') + '<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/80025266">x</a>';
  } },
  { name: 'English Death Game Prime subscription button removed', mutate: s => {
    s.pages.en = s.pages.en.replace('https://watch.amazon.com/detail?gti=amzn1.dv.gti.a3b03bc3-0b7d-49e5-8eb1-6d80ac89dd13', 'https://www.netflix.com/title/99999999');
  } },
  { name: 'no-licensed-source wording scrubbed from Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace(SUB_UNAVAILABLE.ko, '');
  } },
  { name: 'Audition English page switched to CN server', mutate: s => {
    s.pages.en = s.pages.en.replace(AUDITION_SERVER.en, AUDITION_SERVER.zh);
  } },
  { name: 'Audition Korean page switched to TW server', mutate: s => {
    s.pages.ko = s.pages.ko.replace(AUDITION_SERVER.ko, AUDITION_SERVER.en);
  } },
  /* 2026-11-25 站长反复强调「《拥抱太阳的月亮》不是 2012 年的」：改为同时标出拍摄年与播出年。
     口径（MBC 官方 + 维基 + namu）：2011 年 12 月开机、2012 年 1 月 4 日—3 月 15 日在 MBC 播出，即
     「拍摄／制作年份 2011–2012、播出年 2012」。卡片标签写 2011–2012，正文写清开机与首播时间；
     校验仍强制 label 里出现播出年 2012（SORT_RULES 的年份序列据此排），把年份改掉照样判红。 */
  { name: 'Moon Embracing the Sun film year stripped from the 2011-2012 label', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.drama6.label">剧集 · 2011–2012', 'data-i18n="picks.drama6.label">剧集 · 2013');
    s.pages.en = s.pages.en.replace('picks.drama6.label">TV series · 2011–2012', 'picks.drama6.label">TV series · 2013');
  } },
  /* 2026-11-24 剑灵/天堂2：地区官网与同年精确日期故障注入。 */
  { name: 'Blade & Soul zh card switched from TW official site to NA site', mutate: s => {
    s.source = s.source.replace('href="https://tw.ncsoft.com/bns/"', 'href="https://www.bladeandsoul.com/"');
  } },
  { name: 'Lineage II en card switched from NA site to TW site', mutate: s => {
    s.pages.en = s.pages.en.replace('https://www.lineage2.com/', 'https://tw.ncsoft.com/lineage2/');
  } },
  { name: 'Blade & Soul ko card switched to NA site', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://bns.plaync.com/', 'https://www.bladeandsoul.com/');
  } },
  { name: 'Blade & Soul console button injected', mutate: s => {
    s.dict.en.html['picks.bladeandsoul.actions'] += '<a href="https://www.xbox.com/en-US/games/store/x/1">Xbox</a>';
    s.pages.en = s.pages.en.replace('href="https://www.bladeandsoul.com/" target="_blank" rel="noopener noreferrer">NA official site</a>',
      'href="https://www.bladeandsoul.com/" target="_blank" rel="noopener noreferrer">NA official site</a><a href="https://www.xbox.com/en-US/games/store/x/1">Xbox</a>');
  } },
  { name: 'Lineage II poster reference broken', mutate: s => {
    s.source = s.source.replace('src="assets/lineage2-poster.jpg"', 'src="assets/missing-poster.jpg"');
  } },
  { name: 'Lineage II moved after Crazy Arcade despite later 2003 release', mutate: s => {
    const re = /(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.(lineage2|bnb)\.label">[\s\S]*?<\/article>)/g;
    const blocks = [...s.source.matchAll(re)].map(m => m[1]);
    if (blocks.length === 2) {
      s.source = s.source.replace(blocks[0], '@@SWAP@@')
        .replace(blocks[1], blocks[0])
        .replace('@@SWAP@@', blocks[1]);
    }
  } },
  { name: 'Lineage II note deleted from Japanese dictionary', mutate: s => {
    delete s.dict.ja.html['picks.lineage2.note'];
  } },
  /* 2026-11-24 四语按区 Netflix：地区串链 / 条目 ID 篡改 / 中文泛链 / 韩文无授权区注入。 */
  { name: 'zh Netflix title ID tampered', mutate: s => {
    s.source = s.source.replace('https://www.netflix.com/title/81682438', 'https://www.netflix.com/title/00000000');
  } },
  { name: 'ja Netflix title ID tampered', mutate: s => {
    s.pages.ja = s.pages.ja.replace('https://www.netflix.com/title/81033650', 'https://www.netflix.com/title/00000000');
    s.dict.ja.html['picks.drama4.actions'] = s.dict.ja.html['picks.drama4.actions'].replace('https://www.netflix.com/title/81033650', 'https://www.netflix.com/title/00000000');
  } },
  { name: 'ko Netflix button removed from licensed card', mutate: s => {
    s.pages.ko = s.pages.ko.replace('<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/81422314"', '<a class="pick-link pick-link-sub" href="https://www.tving.com/contents/REM"');
    s.dict.ko.html['picks.drama7.actions'] = s.dict.ko.html['picks.drama7.actions'].replace('https://www.netflix.com/title/81422314', 'https://www.tving.com/contents/REM');
  } },
  { name: 'ko Netflix injected into unlicensed drama6', mutate: s => {
    s.pages.ko = s.pages.ko.replace('data-i18n="picks.drama6.actions">', 'data-i18n="picks.drama6.actions"><a class="pick-link pick-link-sub" href="https://www.netflix.com/title/80031790">x</a>');
    s.dict.ko.html['picks.drama6.actions'] = s.dict.ko.html['picks.drama6.actions'] + '<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/80031790">x</a>';
  } },
  { name: 'zh Netflix button text drifted', mutate: s => {
    s.source = s.source.replace('在 Netflix 观看（订阅）', 'Netflix 搜索片名');
  } },
  { name: 'en Netflix button removed from a licensed card', mutate: s => {
    const btn = '<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/81682438" target="_blank" rel="noopener noreferrer">Watch on Netflix (subscription)</a>';
    s.pages.en = s.pages.en.replace('data-i18n="picks.drama1.actions">' + btn, 'data-i18n="picks.drama1.actions">');
    s.dict.en.html['picks.drama1.actions'] = s.dict.en.html['picks.drama1.actions'].replace(btn, '');
  } },
  { name: 'zh film Catchplay subscription button removed', mutate: s => {
    const u = 'https://www.catchplay.com/tw/video/3ec4e52d-46b6-4b5e-aca4-f06ff0b46d45';
    s.source = s.source.replace('<a class="pick-link pick-link-sub" href="' + u + '" target="_blank" rel="noopener noreferrer">在 Catchplay 观看（订阅·台湾）</a>', '');
  } },
  { name: 'zh drama11 Prime Video subscription button removed', mutate: s => {
    const u = 'https://www.primevideo.com/-/zh_TW/detail/%E6%89%93%E6%9E%B6%E5%90%A7%EF%BC%8C%E9%AC%BC%E7%A5%9E/0HVE4CVQNSBVA7YGU5OYIR2H51';
    s.source = s.source.replace('<a class="pick-link pick-link-sub" href="' + u + '" target="_blank" rel="noopener noreferrer">在 Prime Video 观看（订阅）</a>', '');
  } },
  { name: 'zh drama11 Prime Video URL tampered', mutate: s => {
    s.source = s.source.replace('0HVE4CVQNSBVA7YGU5OYIR2H51', '0HVE4CVQNSBVA7YGU5OYIR2H52');
  } },
  { name: 'zh film Catchplay URL tampered', mutate: s => {
    s.source = s.source.replace('https://www.catchplay.com/tw/video/3ec4e52d-46b6-4b5e-aca4-f06ff0b46d45', 'https://www.catchplay.com/tw/video/00000000');
  } },
  { name: 'ja drama6 U-NEXT button removed', mutate: s => {
    s.pages.ja = s.pages.ja.replace('<a class="pick-link pick-link-sub" href="https://video.unext.jp/episode/SID0003538/ED00032550" target="_blank" rel="noopener noreferrer">U-NEXT で見る（定額制）</a>', '');
    s.dict.ja.html['picks.drama6.actions'] = s.dict.ja.html['picks.drama6.actions'].replace('<a class="pick-link pick-link-sub" href="https://video.unext.jp/episode/SID0003538/ED00032550" target="_blank" rel="noopener noreferrer">U-NEXT で見る（定額制）</a>', '');
  } },
  { name: 'ko drama13 TVING label drifted', mutate: s => {
    s.pages.ko = s.pages.ko.replace('TVING에서 보기 (정액제)', 'TVING에서 찾기');
    s.dict.ko.html['picks.drama13.actions'] = s.dict.ko.html['picks.drama13.actions'].replace('TVING에서 보기 (정액제)', 'TVING에서 찾기');
  } },
  /* 2026-11-27 新增张民皓《산, 삶》MV 卡：中文页挂网易云大陆通道（链接脱敏，不带 uct2 账号令牌），
     en/ja/ko 挂 YouTube；精确发行日 2026-11-24 四语同现。 */
  { name: 'jangminho Chinese mainland link swapped to YouTube', mutate: s => {
    s.source = s.source.replace(KPOP_ZH_LINK.jangminho, 'https://youtu.be/eSZiBdwbDH4');
  } },
  { name: 'jangminho NetEase MV id tampered on Chinese source', mutate: s => {
    s.source = s.source.replace('music.163.com/#/mv?id=34822862', 'music.163.com/#/mv?id=00000000');
  } },
  { name: 'jangminho YouTube link wrong on English page', mutate: s => {
    s.pages.en = s.pages.en.replace('href="https://youtu.be/eSZiBdwbDH4"', 'href="https://youtu.be/AAAAAAAAAAA"');
    s.dict.en.html['picks.jangminho.actions'] = s.dict.en.html['picks.jangminho.actions'].replace('https://youtu.be/eSZiBdwbDH4', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'exact 2026-11-24 release date scrubbed from all four pages', mutate: s => {
    s.source = s.source.replace('2026-11-24', '2026-11-23');
    for (const l of ['en','ja','ko']) s.pages[l] = s.pages[l].replace('2026-11-24', '2026-11-23');
  } },
  { name: 'jangminho thumbnail missing from assets', mutate: s => { s.kpopImages.jangminho = false; } },
  { name: 'jangminho card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.jangminho\.label">[\s\S]*?<\/article>/, '');
  } },
  /* 2026-11-27 新增电影卡《医生》：别区渠道混入 / 点评被改 / 卡被删 / 海报丢失 / 排序漂移。 */
  { name: 'dakter Chinese card points to YouTube instead of Prime Video', mutate: s => {
    s.source = s.source.replace('https://www.primevideo.com/-/zh_TW/detail/%E3%83%89%E3%82%AF%E3%82%BF%E3%83%BC/0PX65SCPDHH3DU6GTVCH4438EA', 'https://youtu.be/eSZiBdwbDH4');
  } },
  { name: 'dakter Korean page leaked the US Prime Video link', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://www.wavve.com/player/movie?movieid=MV_CK01_TCO000011312', 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.b5d80bce-0867-4453-8b4c-6f315d617142');
    s.dict.ko.html['picks.dakter.actions'] = s.dict.ko.html['picks.dakter.actions'].replace('https://www.wavve.com/player/movie?movieid=MV_CK01_TCO000011312', 'https://watch.amazon.com/detail?gti=amzn1.dv.gti.b5d80bce-0867-4453-8b4c-6f315d617142');
  } },
  { name: 'dakter webmaster review text altered on Japanese page', mutate: s => {
    const old = s.dict.ja.html['picks.dakter.review'];
    s.dict.ja.html['picks.dakter.review'] = '運営者のメモ：すごい映画です。';
    s.pages.ja = s.pages.ja.replace(old, '運営者のメモ：すごい映画です。');
  } },
  { name: 'dakter card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.dakter\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'dakter poster file missing', mutate: s => { s.dakterPosterExists = false; } },
  /* 2026-11-27 查不到 Netflix 的卡统一口径：aff 入口回来 / 说明被换回通用文案 / 混入 Netflix 深链。 */
  { name: 'no-NF Chinese card re-adds the aff entry', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.drama5.actions">', 'data-i18n="picks.drama5.actions">' + AFF_LINK);
  } },
  { name: 'no-NF Japanese note reverted to the shared Netflix wording', mutate: s => {
    s.dict.ja.html['picks.drama6.actions'] = s.dict.ja.html['picks.drama6.actions'].replace(NO_NF_NOTE['ja/drama6'], NO_NF_NOTE_TPL.ja('X'));
    s.pages.ja = s.pages.ja.replace(NO_NF_NOTE['ja/drama6'], NO_NF_NOTE_TPL.ja('X'));
  } },
  { name: 'no-NF English card gains a Netflix deep link', mutate: s => {
    s.dict.en.html['picks.drama11.actions'] = s.dict.en.html['picks.drama11.actions'].replace('<a class="pick-link pick-link-sub"', '<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/80025266"');
    s.pages.en = s.pages.en.replace('<a class="pick-link pick-link-sub"', '<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/80025266"');
  } },
  { name: 'dakter card moved out of release order', mutate: s => {
    const re = /(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.dakter\.label">[\s\S]*?<\/article>)(\s*)(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.drama6\.label">[\s\S]*?<\/article>)/;
    if (re.test(s.source)) s.source = s.source.replace(re, (_m, a, sp, b) => b + sp + a);
  } },
  /* 2026-11-29 新增电影卡《寄生虫》：别区渠道 / 点评被改 / 卡被删 / 海报丢失 / 排序漂移 / 深链被换。 */
  { name: 'parasite Chinese card points to a Netflix deep link', mutate: s => {
    s.source = s.source.replace('<div class="pick-actions" data-i18n="picks.parasite.actions">',
      '<div class="pick-actions" data-i18n="picks.parasite.actions"><a class="pick-link pick-link-sub" href="https://www.netflix.com/title/81221938" target="_blank" rel="noopener noreferrer">Netflix</a>');
  } },
  { name: 'parasite English card leaks the Korean Netflix link', mutate: s => {
    const old = 'https://play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P&amp;hl=en_US&amp;gl=US';
    s.dict.en.html['picks.parasite.actions'] = s.dict.en.html['picks.parasite.actions'].replace(old, 'https://www.netflix.com/title/81221938');
    s.pages.en = s.pages.en.replace(old, 'https://www.netflix.com/title/81221938');
  } },
  { name: 'parasite Japanese page swapped the Netflix title ID', mutate: s => {
    s.dict.ja.html['picks.parasite.actions'] = s.dict.ja.html['picks.parasite.actions'].replace('https://www.netflix.com/title/81221938', 'https://www.netflix.com/title/80025266');
    s.pages.ja = s.pages.ja.replace('https://www.netflix.com/title/81221938', 'https://www.netflix.com/title/80025266');
  } },
  { name: 'parasite Korean page leaks the US rent link', mutate: s => {
    s.dict.ko.html['picks.parasite.actions'] = s.dict.ko.html['picks.parasite.actions'].replace('<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/81221938"', '<a class="pick-link pick-link-sub" href="https://play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P&amp;hl=en_US&amp;gl=US"');
    s.pages.ko = s.pages.ko.replace('<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/81221938"', '<a class="pick-link pick-link-sub" href="https://play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P&amp;hl=en_US&amp;gl=US"');
  } },
  { name: 'parasite webmaster review text altered on Japanese page', mutate: s => {
    const old = s.dict.ja.html['picks.parasite.review'];
    s.dict.ja.html['picks.parasite.review'] = '運営者のメモ：すごい映画です。';
    s.pages.ja = s.pages.ja.replace(old, '運営者のメモ：すごい映画です。');
  } },
  { name: 'parasite card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.parasite\.label">[\s\S]*?<\/article>/, '');
  } },
  { name: 'parasite poster file missing', mutate: s => { s.parasitePosterExists = false; } },
  { name: 'parasite card moved out of release order', mutate: s => {
    const re = /(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.parasite\.label">[\s\S]*?<\/article>)(\s*)(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.drama11\.label">[\s\S]*?<\/article>)/;
    if (re.test(s.source)) s.source = s.source.replace(re, (_m, a, sp, b) => b + sp + a);
  } },
  { name: 'parasite Chinese note reverted to the vague regional wording', mutate: s => {
    s.source = s.source.replace('Netflix 港台（片名《上流寄生族》）未上架', '本片在 Netflix 按地区上架');
  } },
  { name: 'parasite Chinese card drops the Taiwan channels', mutate: s => {
    for (const a of [
      '<a class="pick-link pick-link-sub" href="https://hamivideo.hinet.net/product/329722.do" target="_blank" rel="noopener noreferrer">台湾正版：Hami Video（中华电信）· 订阅或单次付费</a>',
      '<a class="pick-link pick-link-sub" href="https://www.myvideo.net.tw/details/0/214106" target="_blank" rel="noopener noreferrer">台湾正版：MyVideo · 订阅或单次租借</a>',
      '<a class="pick-link pick-link-sub" href="https://video.friday.tw/movie/detail/47238" target="_blank" rel="noopener noreferrer">台湾正版：friDay 影音 · 会员方案或购买数位珍藏</a>',
    ]) s.source = s.source.replace(a, '');
  } },
  { name: 'parasite Chinese card links the dead LINE TODAY aggregator again', mutate: s => {
    s.source = s.source.replace('<div class="pick-actions" data-i18n="picks.parasite.actions">',
      '<div class="pick-actions" data-i18n="picks.parasite.actions"><a class="pick-link pick-link-sub" href="https://today.line.me/tw/v3/drama/Mz9Jk" target="_blank" rel="noopener noreferrer">台湾：正版观看渠道</a>');
  } },
  { name: 'parasite Chinese card adds the US English rental again', mutate: s => {
    s.source = s.source.replace('<div class="pick-actions" data-i18n="picks.parasite.actions">',
      '<div class="pick-actions" data-i18n="picks.parasite.actions"><a class="pick-link pick-link-sub" href="https://play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P&amp;hl=en_US&amp;gl=US" target="_blank" rel="noopener noreferrer">正版租购：Google Play</a>');
  } },
  { name: 'parasite friDay product link gets a trailing slash (404)', mutate: s => {
    s.source = s.source.replace('href="https://video.friday.tw/movie/detail/47238"', 'href="https://video.friday.tw/movie/detail/47238/"');
  } },
  { name: 'parasite Chinese note drops the Chinese-subtitle wording', mutate: s => {
    s.source = s.source.replace('中文字幕以平台实际为准', '字幕以平台实际为准');
  } },
  { name: 'parasite Chinese note drops the Taiwan release wording', mutate: s => {
    s.source = s.source.replace('以上三家均为台版发行', '以上三家均为各版发行');
  } },
  /* 2026-11-27 手机端导航：菜单键位置 / 三级菜单方向 / 层级锚点 / 移动端显示。 */
  { name: 'mobile nav toggle removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/    <button class="nav-toggle"[\s\S]*?<\/button>\r?\n/, '');
  } },
  { name: 'mobile nav toggle moved to the right of the language switch', mutate: s => {
    const m = s.source.match(/    <button class="nav-toggle"[\s\S]*?<\/button>\r?\n/);
    if (m) {
      s.source = s.source.replace(m[0], '');
      s.source = s.source.replace(/(\r?\n    <a class="header-repo")/, m[0].replace(/\r?\n$/, '') + '$1');
    }
  } },
  { name: 'mobile level-3 panel slides in from the right', mutate: s => {
    s.css = s.css.replace('transform: translateX(-100%); opacity: 0; pointer-events: none;', 'transform: translateX(100%); opacity: 0; pointer-events: none;');
  } },
  { name: 'mobile level-3 K-pop item points to a dead anchor', mutate: s => {
    s.source = s.source.replace('<a class="mobile-nav-item mobile-nav-subitem" href="#picks-kpop"', '<a class="mobile-nav-item mobile-nav-subitem" href="#picks-nowhere"');
    for (const l of ['en', 'ja', 'ko']) {
      s.pages[l] = s.pages[l].replace('<a class="mobile-nav-item mobile-nav-subitem" href="#picks-kpop"', '<a class="mobile-nav-item mobile-nav-subitem" href="#picks-nowhere"');
    }
  } },
  { name: 'mobile level-2 reading item removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/    <a class="mobile-nav-item" href="#reading" data-i18n="nav\.reading">[^\n]*\r?\n/, '');
  } },
  { name: 'mobile nav toggle hidden on phone viewports', mutate: s => {
    s.css = s.css.replace('.nav-toggle { display: inline-flex; margin-left: auto; }', '.nav-toggle { display: none; }');
  } },
  /* 2026-11-28 BGM 推荐行（暂只挂中文区）：外文页泄漏 / 链接带账号令牌 / 中文页被删 / 误加 i18n 键 */
  { name: 'BGM line removed from the Chinese page', mutate: s => {
    s.source = s.source.replace(/<p class="pick-bgm"[^>]*>[\s\S]*?<\/p>/, '');
  } },
  { name: 'BGM link keeps the uct2 account token', mutate: s => {
    s.source = s.source.replace('https://music.163.com/song?id=1476000538',
      'https://music.163.com/song?id=1476000538&uct2=LEAKTOKEN');
  } },
  { name: 'Chinese BGM line pointed at YouTube', mutate: s => {
    s.source = s.source.replace('https://music.163.com/song?id=2043178599', 'https://youtu.be/ExdYYs1yHGg');
  } },
  { name: 'foreign BGM line leaked a mainland channel', mutate: s => {
    s.pages.en = replBgmLink(s.pages.en, 'drama4.bgm', 'https://music.163.com/song?id=2043178599');
  } },
  { name: 'BGM song swapped for another track of the same drama', mutate: s => {
    s.source = s.source.replace('https://music.163.com/song?id=28228208', 'https://music.163.com/song?id=28190474');
  } },
  { name: 'BGM note wording drifted', mutate: s => {
    s.source = s.source.replace('《来自星星的你》OST Part.4', '《来自星星的你》主题曲');
  } },
  { name: 'foreign BGM row dropped from the English page', mutate: s => {
    s.pages.en = s.pages.en.replace(/<p class="pick-bgm" data-i18n="picks\.drama4\.bgm">[\s\S]*?<\/p>/, '');
  } },
  { name: 'second BGM row removed from the Chinese page', mutate: s => {
    s.source = s.source.replace(/<p class="pick-bgm" data-i18n="picks\.drama4\.bgm2">[\s\S]*?<\/p>/, '');
  } },
  { name: 'second BGM row leaked a mainland channel into the Japanese page', mutate: s => {
    s.pages.ja = replBgmLink(s.pages.ja, 'drama4.bgm2', 'https://music.163.com/song?id=27906297');
  } },
  /* 2026-11-28 站长新增 한그루브《빈 수레》音乐卡：本曲网易云只有单曲页，无 MV */
  { name: 'HanGroove card pointed the Chinese page at a YouTube link', mutate: s => {
    s.source = s.source.replace('https://music.163.com/song?id=3367203039', 'https://youtu.be/VWzL61kyuF0');
  } },
  { name: 'HanGroove card leaked a mainland link into the Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://youtu.be/VWzL61kyuF0', 'https://music.163.com/song?id=3367203039');
  } },
  { name: 'HanGroove card dropped its AI-production disclosure', mutate: s => {
    s.source = s.source.replace('官方声明：制作过程使用了 AI。', '');
  } },
  /* 2026-11-28 站长指定按合辑前两首：《哲仁王后》第一首换回同剧其它曲目 / 外文页挂合辑视频 */
  { name: 'Mr. Queen first BGM row swapped to another track of the same drama', mutate: s => {
    s.source = s.source.replace('https://music.163.com/song?id=1501717991', 'https://music.163.com/song?id=1818581719');
  } },
  { name: 'Mr. Queen foreign BGM row pointed at the wrong track', mutate: s => {
    s.pages.en = replBgmLink(s.pages.en, 'drama7.bgm', 'https://open.spotify.com/track/4IC79FirmwMzklSiYTzowY');
  } },
  /* 2026-12-01 站长最终口径：下拉必须 hover 展开 + 延迟关闭；以下故障注入验证断言会判红 */
  { name: 'nav dropdown hover auto-open removed', mutate: s => {
    s.css = s.css.replace('.nav-dropdown:hover .nav-dropdown-menu,', '');
  } },
  { name: 'nav dropdown focus-within auto-open removed', mutate: s => {
    s.css = s.css.replace('.nav-dropdown:focus-within .nav-dropdown-menu,', '');
  } },
  { name: 'nav dropdown 8px hover bridge removed', mutate: s => {
    s.css = s.css.replace('.nav-dropdown-menu::before {', '.nav-dropdown-menu-none {');
  } },
  { name: 'nav dropdown mouseenter handler removed', mutate: s => {
    s.appJs = s.appJs.replace("dd.addEventListener('mouseenter', openNow);", '');
  } },
  { name: 'nav dropdown mouseleave delayed close removed', mutate: s => {
    s.appJs = s.appJs.replace("dd.addEventListener('mouseleave', closeLater);", '');
  } },
  { name: 'nav dropdown close delay changed from 400', mutate: s => {
    s.appJs = s.appJs.replace('CLOSE_DELAY = 400', 'CLOSE_DELAY = 50');
  } },
  { name: 'expand-all toggle button reintroduced to zh', mutate: s => {
    s.source = s.source.replace('<header class="site-header">',
      '<button class="expand-all-toggle" type="button" aria-pressed="false" data-i18n="expandAll.expand">全部展开</button>\n<header class="site-header">');
  } },
  { name: 'expand-all toggle logic reintroduced to app.js', mutate: s => {
    s.appJs = s.appJs.replace('/* 2026-12-01', "var btn = document.querySelector('.expand-all-toggle'); /* 2026-12-01");
  } },
  { name: 'expand-all i18n key injected into English page', mutate: s => {
    s.pages.en = s.pages.en.replace('<header class="site-header">', '<button class="expand-all-toggle" data-i18n="expandAll.expand">Expand all</button>\n<header class="site-header">');
  } },
  { name: 'reveal observer reintroduced', mutate: s => {
    s.appJs = s.appJs.replace('/* 2026-12-01', 'var observer = new IntersectionObserver(function () {}); /* 2026-12-01');
  } },
  /* 2026-12-01 新增音乐/手游卡的按区链接断言 */
  { name: 'kcm QQ link regains #webchat_redirect', mutate: s => {
    s.source = s.source.replace('songid=694310&amp;songtype=0', 'songid=694310&amp;songtype=0#webchat_redirect');
  } },
  { name: 'kcm Spotify link stripped from English page', mutate: s => {
    s.pages.en = s.pages.en.replace('https://open.spotify.com/track/2iV40E4Fu2ti9J0bN9IbgE', 'https://example.com/song');
  } },
  { name: 'modoomarble QooApp link stripped from Chinese page', mutate: s => {
    s.source = s.source.replace('https://apps.qoo-app.com/app/247', 'https://example.com/app');
  } },
  { name: 'modoomarble Google Play link stripped from Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://play.google.com/store/apps/details?id=com.cjenm.ModooMarbleKakao', 'https://example.com/app');
  } },
  { name: 'browndust One Store link stripped from Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://m.onestore.co.kr/v2/app/0001004374', 'https://example.com/app');
  } },
  { name: 'Galaxy Store link smuggled into Korean page', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://apps.qoo-app.com/app/247', 'https://galaxystore.samsung.com/detail/com.cjenm.ModooMarbleKakao');
  } },
  { name: 'zh modoomarble title smuggles Hangul/CJK', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.modoomarble.title">旅游大亨<',
      'data-i18n="picks.modoomarble.title">旅游大亨（모두의마블 / Everybody\'s Marble）<');
  } },
  { name: 'en modoomarble title smuggles Hangul', mutate: s => {
    s.pages.en = s.pages.en.replace('data-i18n="picks.modoomarble.title">Get Rich<',
      'data-i18n="picks.modoomarble.title">Get Rich (모두의마블)<');
  } },
  { name: 'ja modoomarble title reverted to Get Rich', mutate: s => {
    s.pages.ja = s.pages.ja.replace('data-i18n="picks.modoomarble.title">モゥドゥマーブル<',
      'data-i18n="picks.modoomarble.title">Get Rich（모두의마블 / モゥドゥマーブル）<');
  } },
  { name: 'ko modoomarble title smuggles English name', mutate: s => {
    s.pages.ko = s.pages.ko.replace('data-i18n="picks.modoomarble.title">모두의마블<',
      'data-i18n="picks.modoomarble.title">모두의마블 (Everybody’s Marble)<');
  } },
  { name: 'ja modoomarble imageAlt reintroduces Get Rich', mutate: s => {
    s.pages.ja = s.pages.ja.replace('alt="モゥドゥマーブル公式プロモーション画像"',
      'alt="モゥドゥマーブル（Get Rich）公式プロモーション画像"');
  } },
  { name: 'zh modoomarble imageAlt smuggles Hangul', mutate: s => {
    s.source = s.source.replace('alt="旅游大亨官方宣传图"', 'alt="모두의마블（旅游大亨）官方宣传图"');
  } },
  /* 2026-12-01 新增四首歌：按区通道 + 排序 + 标题纯本语言 */
  { name: 'jeonwondiary Chinese MV link swapped to YouTube', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/p0024ssflc6', 'https://youtu.be/CyOK2kjczo0');
  } },
  { name: 'daybyday English YouTube link swapped to QQ Music', mutate: s => {
    mutateCardNote(s, 'en', 'daybyday', 'https://youtu.be/brnCe8lL7l4', 'https://y.qq.com/n/ryqq_v2/mv/S0010RmxY1E');
  } },
  { name: 'bulkot Korean YouTube link stripped', mutate: s => {
    mutateCardNote(s, 'ko', 'bulkot', 'https://youtu.be/lgRyvKDb9oI', 'https://example.com/video');
  } },
  { name: 'daybyday Chinese title reverted to 逐日', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.daybyday.title">T-ara — Day By Day（데이 바이 데이）<',
      'data-i18n="picks.daybyday.title">逐日<');
  } },
  { name: 'jeonwondiary Chinese title stripped of Korean original name', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.jeonwondiary.title">T-ara N4 — 전원일기（田园日记）<',
      'data-i18n="picks.jeonwondiary.title">田园日记<');
  } },
  { name: 'ugogirl English title stripped of artist and Korean name', mutate: s => {
    s.dict.en.html['picks.ugogirl.title'] = 'U-Go-Girl';
    s.pages.en = s.pages.en.replace('data-i18n="picks.ugogirl.title">Lee Hyori (이효리) — U-Go-Girl<',
      'data-i18n="picks.ugogirl.title">U-Go-Girl<');
  } },
  { name: 'new song label year drifted breaks descending order', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.jeonwondiary.label">韩国音乐 · 2013<',
      'data-i18n="picks.jeonwondiary.label">韩国音乐 · 2003<');
  } },
  { name: 'Dokdo card YouTube link stripped', mutate: s => {
    s.source = s.source.replace('href="https://www.youtube.com/watch?v=AheUe-8-sDY"', 'href="#"');
  } },
  { name: 'Dokdo card YouTube link swapped to another video', mutate: s => {
    s.source = s.source.replace('watch?v=AheUe-8-sDY', 'watch?v=dQw4w9WgXcQ');
  } },
  { name: 'Dokdo music card removed', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card dokdo-card">[\s\S]*?<\/article>\s*/, '');
  } },
  { name: 'Dokdo card lyrics truncated', mutate: s => {
    s.source = s.source.replace(/<p class="lyrics-line">[\s\S]*?<\/p>\s*/, '');
  } },
  { name: 'Dokdo lyrics reverted to old subtitle version', mutate: s => {
    s.source = s.source.replace('가해자와 피해자, 지울 수는 없어.', '가짜도 아니고 거짓도 아니야');
  } },
  { name: 'Dokdo lyrics source note stripped of Gemini credit', mutate: s => {
    s.source = s.source.replace('韩文由 Gemini 整理', '韩文取自视频自带字幕');
  } },
  { name: 'Dokdo lyrics line-count label drifted back to 66', mutate: s => {
    s.source = s.source.replace('中韩对照歌词（37 行）', '中韩对照歌词（66 行）');
  } },
  { name: 'Doubao rant block removed', mutate: s => {
    s.source = s.source.replace(/<div class="lyrics-stanza lyrics-stanza-rant">[\s\S]*?<\/div>\s*/, '');
  } },
  { name: 'Doubao rant stripped of refusal keywords', mutate: s => {
    s.source = s.source.replace('张口"政治议题"、闭口"领土争议"', '张口"这个"、闭口"那个"');
  } },
  { name: 'Doubao rant red style removed', mutate: s => {
    s.css = s.css.replace(/\.lyrics-stanza-rant\s*\{[^}]*\}/, '');
  } },
  { name: 'Dokdo lyrics default expanded', mutate: s => {
    s.source = s.source.replace('<details class="lyrics-block">', '<details class="lyrics-block" open>');
  } },
  { name: 'Dokdo card year drifted from 2025', mutate: s => {
    s.source = s.source.replace('>韩国音乐 · 2025<', '>韩国音乐 · 2024<');
  } },
  { name: 'Dokdo card moved after seoeve breaks year order', mutate: s => {
    const dm = s.source.match(/<article class="pick-card dokdo-card">[\s\S]*?<\/article>\s*/);
    const sm = s.source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.seoeve\.label">[\s\S]*?<\/article>\s*/);
    if (dm && sm) s.source = s.source.replace(dm[0], '').replace(sm[0], sm[0] + dm[0]);
  } },
  { name: 'music1 Chinese title stripped of Korean name', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.music1.title">任昌丁、金昌烈 — 문을 여시오（请开门）<',
      'data-i18n="picks.music1.title">《请开门》<');
  } },
  { name: 'nobody Chinese QQ MV link stripped', mutate: s => {
    mutateCardNote(s, 'zh', 'nobody', 'https://y.qq.com/n/ryqq_v2/mv/Z0090xOE1Ci', 'https://example.com/mv');
  } },
  { name: 'nobody Chinese actions swapped to YouTube', mutate: s => {
    mutateCardNote(s, 'zh', 'nobody', 'https://y.qq.com/n/ryqq_v2/mv/Z0090xOE1Ci', 'https://youtu.be/QZBn1e9pr2Q');
  } },
  { name: 'nobody English YouTube link swapped', mutate: s => {
    mutateCardNote(s, 'en', 'nobody', 'https://youtu.be/QZBn1e9pr2Q', 'https://youtu.be/dQw4w9WgXcQ');
  } },
  { name: 'nobody card moved after ugogirl breaks date order', mutate: s => {
    const nm = s.source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.nobody\.label">[\s\S]*?<\/article>\s*/);
    const um = s.source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.ugogirl\.label">[\s\S]*?<\/article>\s*/);
    if (nm && um) s.source = s.source.replace(nm[0], '').replace(um[0], um[0] + nm[0]);
  } },
  { name: 'lyrics block reopened by open attribute', mutate: s => {
    s.source = s.source.replace('<details class="lyrics-block">', '<details class="lyrics-block" open>');
  } },
  { name: 'app.js forced initial-collapse reintroduced', mutate: s => {
    s.appJs = s.appJs.replace('/* 2026-12-01', "Array.prototype.forEach.call(document.querySelectorAll('details.lyrics-block'), function (d) { d.open = false; }); /* 2026-12-01");
  } },
  { name: 'expand-all toggle reintroduced by alternate markup', mutate: s => {
    s.source = s.source.replace('<header class="site-header">',
      '<button class="expand-all-toggle" aria-pressed="false">全部展开</button>\n<header class="site-header">');
  } },
  { name: 'jeonwondiary and daybyday covers swapped back (wrong)', mutate: s => {
    const a = s.kpopImageMd5.jeonwondiary;
    s.kpopImageMd5.jeonwondiary = s.kpopImageMd5.daybyday;
    s.kpopImageMd5.daybyday = a;
  } },
  /* 2026-12-01 新增四歌全面故障注入 */
  { name: 'girlcrush QQ song link stripped from Chinese page', mutate: s => {
    mutateCardNote(s, 'zh', 'girlcrush', 'https://www.bilibili.com/video/BV1KEiEBSEt8', 'https://example.com/song');
  } },
  { name: 'girlcrush Chinese page swapped to YouTube', mutate: s => {
    mutateCardNote(s, 'zh', 'girlcrush', 'https://www.bilibili.com/video/BV1KEiEBSEt8', 'https://youtu.be/F_06BQXvij0');
  } },
  { name: 'girlcrush age marker 18+ removed from Chinese note', mutate: s => {
    s.source = s.source.replace('18+：歌词含成人向暗示，未成年人请勿观看。', '歌词含成人向暗示。');
  } },
  { name: 'girlcrush Korean page 19+ replaced with 18禁', mutate: s => {
    s.dict.ko.html['picks.girlcrush.note'] = s.dict.ko.html['picks.girlcrush.note'].replace('19+:', '18禁:');
    s.pages.ko = s.pages.ko.replace('19+:', '18禁:');
  } },
  { name: 'girlcrush English YouTube link swapped', mutate: s => {
    mutateCardNote(s, 'en', 'girlcrush', 'https://youtu.be/F_06BQXvij0', 'https://youtu.be/dQw4w9WgXcR');
  } },
  { name: 'desktop games submenu removed', mutate: s => {
    s.source = s.source.replace(/<div class="nav-dropdown-submenu">[\s\S]*?<\/div>\s*<\/div>\s*<a href="#picks-learn"/,
      '<a href="#picks-learn"');
    for (const l of LANGS) s.pages[l] = s.pages[l].replace(/<div class="nav-dropdown-submenu">[\s\S]*?<\/div>\s*<\/div>\s*<a href="#picks-learn"/,
      '<a href="#picks-learn"');
  } },
  { name: 'desktop games submenu variety anchor changed', mutate: s => {
    s.source = s.source.replace('<a href="#picks-variety" data-i18n="nav.picks.game.variety">', '<a href="#picks-games" data-i18n="nav.picks.game.variety">');
    for (const l of LANGS) s.pages[l] = s.pages[l].replace('<a href="#picks-variety" data-i18n="nav.picks.game.variety">', '<a href="#picks-games" data-i18n="nav.picks.game.variety">');
  } },
  { name: 'desktop games submenu hover removed', mutate: s => {
    s.css = s.css.replace('.nav-dropdown-games:hover .nav-dropdown-submenu,', '');
  } },
  { name: 'games submenu is-open CSS rule removed', mutate: s => {
    s.css = s.css.replace(/,[\r\n]*\.nav-dropdown-games\.is-open \.nav-dropdown-submenu/, '');
  } },
  { name: 'games submenu mouseleave delayed close removed', mutate: s => {
    s.appJs = s.appJs.replace("games.addEventListener('mouseleave', closeLater);", '');
  } },
  { name: 'games submenu close delay changed from 900 back to 400', mutate: s => {
    const i = s.appJs.indexOf("var games = document.querySelector('.nav-dropdown-games')");
    if (i >= 0) s.appJs = s.appJs.slice(0, i) + s.appJs.slice(i).replace('CLOSE_DELAY = 900', 'CLOSE_DELAY = 400');
  } },
  { name: 'jisoo foreign page YouTube replaced by QQ MV (leak)', mutate: s => {
    s.source = s.source.replace('https://youtu.be/Pksr9T8m_aA', 'https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7');
    for (const l of LANGS) s.dict[l].html['picks.jisoo.actions'] = s.dict[l].html['picks.jisoo.actions'].replace('https://youtu.be/Pksr9T8m_aA', 'https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7');
  } },
  { name: 'jisoo si tracking restored', mutate: s => {
    s.source = s.source.replace('https://youtu.be/Pksr9T8m_aA', 'https://youtu.be/Pksr9T8m_aA?si=wZTRMxGNExxMMwYN');
    for (const l of LANGS) s.dict[l].html['picks.jisoo.actions'] = s.dict[l].html['picks.jisoo.actions'].replace('https://youtu.be/Pksr9T8m_aA', 'https://youtu.be/Pksr9T8m_aA?si=wZTRMxGNExxMMwYN');
  } },
  { name: 'youngtak official YouTube replaced by dead QQ vid', mutate: s => {
    s.source = s.source.replace('https://youtu.be/bKQ-3FzfEAg', 'https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7');
    for (const l of LANGS) s.dict[l].html['picks.youngtak.actions'] = s.dict[l].html['picks.youngtak.actions'].replace('https://youtu.be/bKQ-3FzfEAg', 'https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7');
  } },
  { name: 'youngtak si tracking restored', mutate: s => {
    s.source = s.source.replace('https://youtu.be/bKQ-3FzfEAg', 'https://youtu.be/bKQ-3FzfEAg?si=y4wB4ifn4SG6mH1H');
    for (const l of LANGS) s.dict[l].html['picks.youngtak.actions'] = s.dict[l].html['picks.youngtak.actions'].replace('https://youtu.be/bKQ-3FzfEAg', 'https://youtu.be/bKQ-3FzfEAg?si=y4wB4ifn4SG6mH1H');
  } },
  { name: 'universe QQ MV link replaced by YouTube', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/v0021s06nk5', 'https://youtu.be/UWIGP0JuFAA');
  } },
  { name: 'universe modal opener removed from card', mutate: s => {
    s.source = s.source.replace(/<button[^>]*data-review-open="universe-review-modal"[^>]*>[\s\S]*?<\/button>/, '');
  } },
  { name: 'universe review moved back inline', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.universe.reviewButton"', 'data-i18n="picks.universe.review"');
  } },
  { name: 'universe modal hidden attribute removed', mutate: s => {
    s.source = s.source.replace('<div class="review-modal" id="universe-review-modal" hidden>',
      '<div class="review-modal" id="universe-review-modal">');
  } },
  { name: 'universe modal body token stripped in en', mutate: s => {
    s.pages.en = s.pages.en.replace('association trap', 'plain wording');
  } },
  { name: 'universe modal height changed away from half screen', mutate: s => {
    s.css = s.css.replace('height: 50vh; max-height: 560px;', 'height: 90vh; max-height: 560px;');
  } },
  { name: 'universe modal Escape handler removed', mutate: s => {
    /* 2026-12-04 加了 age-modal 的第二处 Escape；两处都要改才能触发漏判。 */
    s.appJs = s.appJs.split("if (e.key === 'Escape') {").join('if (false) {');
    s.appJs = s.appJs.split("{ close(); return; }").join('{ return; }');
  } },
  { name: 'universe YouTube si tracking restored', mutate: s => {
    s.dict.en.html['picks.universe.actions'] = s.dict.en.html['picks.universe.actions'].replace('UWIGP0JuFAA', 'UWIGP0JuFAA?si=46S7hQblRm6XUasf');
  } },
  { name: 'universe card moved after catallena', mutate: s => {
    const m = s.source.match(/        <article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.universe\.label">[\s\S]*?<\/article>\r?\n/);
    if (m) { const c = m[0]; s.source = s.source.replace(c, ''); const a = s.source.indexOf('        <article class="pick-card">\n          <p class="pick-card-label" data-i18n="picks.milksong.label">'); if (a >= 0) s.source = s.source.slice(0, a) + c + s.source.slice(a); }
  } },
  { name: 'catallena QQ MV link stripped', mutate: s => {
    mutateCardNote(s, 'zh', 'catallena', 'https://y.qq.com/n/ryqq_v2/mv/h0016qhwgm3', 'https://example.com/mv');
  } },
  { name: 'fiestar English page leaked QQ Music link', mutate: s => {
    mutateCardNote(s, 'en', 'fiestar', 'https://youtu.be/72se2qL33y4', 'https://y.qq.com/n/ryqq_v2/mv/k00132kbb74');
  } },
  { name: 'fiestar zh link reverted to dead QQ vid', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=10799469', 'https://y.qq.com/n/ryqq_v2/mv/k00132kbb74');
  } },
  { name: 'fiestar zh note reverted to QQ Music claim', mutate: s => {
    const n = extractNodes(s.source)['picks.fiestar.note'] || '';
    if (n) s.source = s.source.replace(n, '中文页在 QQ 音乐看 MV；其他地区请用 YouTube。');
  } },
  { name: 'fourminute Japanese video link swapped', mutate: s => {
    mutateCardNote(s, 'ja', 'fourminute', 'https://youtu.be/IooU0Dsckp8', 'https://youtu.be/dQw4w9WgXcQ');
  } },
  { name: 'fourminute release date drifted breaks order', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.fourminute.label">韩国音乐 · 2013<',
      'data-i18n="picks.fourminute.label">韩国音乐 · 2012<');
  } },
  { name: 'girlcrush moved after minty breaks date order', mutate: s => {
    const gm = s.source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.girlcrush\.label">[\s\S]*?<\/article>\s*/);
    const mm = s.source.match(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.minty\.label">[\s\S]*?<\/article>\s*/);
    if (gm && mm) s.source = s.source.replace(gm[0], '').replace(mm[0], mm[0] + gm[0]);
  } },
  { name: 'MelOn column removed from platform duo card', mutate: s => {
    const t = s.source.indexOf('data-i18n="picks.melon.title"');
    if (t < 0) return;
    const cs = s.source.lastIndexOf('<div class="platform-col">', t);
    const ce = s.source.indexOf('</article>', t);
    s.source = s.source.slice(0, cs) + s.source.slice(ce);
  } },
  { name: 'platform duo columns swapped (MelOn ahead of 1theK)', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.1thek.title"', 'data-i18n="picks.__duo__.title"')
      .replace('data-i18n="picks.melon.title"', 'data-i18n="picks.1thek.title"')
      .replace('data-i18n="picks.__duo__.title"', 'data-i18n="picks.melon.title"');
  } },
  { name: 'MelOn official site link swapped to a search page', mutate: s => {
    s.source = s.source.replace('href="https://www.melon.com/"', 'href="https://www.melon.com/search/"');
  } },
  { name: 'NetEase cooperation note removed from 1theK (zh)', mutate: s => {
    const nodes = extractNodes(s.source);
    const old = nodes['picks.1thek.note'];
    if (old) s.source = s.source.replace(old, old.split('1theK 内容自')[0]);
  } },
  { name: 'NetEase cooperation note moved onto MelOn card', mutate: s => {
    const nodes = extractNodes(s.source);
    const mel = nodes['picks.melon.note'];
    if (mel) s.source = s.source.replace(mel, mel + ' 网易云音乐有合作。');
  } },
  { name: 'NetEase cooperation note stripped from English 1theK', mutate: s => {
    s.dict.en.html['picks.1thek.note'] = s.dict.en.html['picks.1thek.note'].split(' 1theK content has been')[0];
  } },
  { name: 'MelOn official slogan replaced by marketing copy', mutate: s => {
    s.dict.en.html['picks.melon.slogan'] = 'The best music platform you will ever love!';
  } },
  { name: 'MelOn slogan source label removed', mutate: s => {
    s.dict.ja.html['picks.melon.slogan'] = s.dict.ja.html['picks.melon.slogan'].replace('MelOn 公式スローガン', '');
  } },
  { name: 'nav dropdown removed from zh source', mutate: s => {
    s.source = s.source.replace(/<div class="nav-dropdown">[\s\S]*?<\/div>\s*<\/nav>/, '</nav>');
  } },
  { name: 'nav dropdown submenu links removed', mutate: s => {
    s.source = s.source.replace('data-i18n="nav.picks.drama"', 'data-i18n="nav.gone.drama"');
  } },
  { name: 'nav dropdown reverted to click-to-toggle', mutate: s => {
    s.appJs = s.appJs.replace("dd.addEventListener('mouseenter', openNow);", "trigger.addEventListener('click', function () { dd.classList.toggle('is-open'); });");
  } },
  { name: 'standalone card gap removed (cards touch)', mutate: s => {
    s.css = s.css.replace('.wrap > .pick-card { margin-top: 20px; }', '.wrap > .pick-card { margin-top: 0; }');
  } },
  { name: 'chain games grid gap removed (P2E note touches cards)', mutate: s => {
    s.css = s.css.replace('#picks-chain-games { margin-top: 20px; }', '#picks-chain-games { margin-top: 0; }');
  } },
  { name: 'appendix collapsed rule reverted to desktop-only', mutate: s => {
    s.css = s.css.replace(/\[id="1thek-note"\], \[id="film-note"\] \{ display: none; \}\r?\n\[id="1thek-note"\]\.is-open, \[id="film-note"\]\.is-open \{ display: block; \}/,
      '@media (min-width: 721px) { [id="1thek-note"], [id="film-note"] { display: none; } [id="1thek-note"].is-open, [id="film-note"].is-open { display: block; } }');
  } },
  { name: 'mobile games level-4 panel removed', mutate: s => {
    for (const k of ['source'].concat(LANGS)) {
      const key = k === 'source' ? 'source' : 'pages';
      if (k === 'source') s.source = s.source.replace(/<nav class="mobile-nav-pane mobile-nav-pane-games"[\s\S]*?<\/nav>/, '');
      else s.pages[k] = s.pages[k].replace(/<nav class="mobile-nav-pane mobile-nav-pane-games"[\s\S]*?<\/nav>/, '');
    }
  } },
  { name: 'variety anchor moved off the GTA card', mutate: s => {
    s.source = s.source.replace('<article class="pick-card gta-army-card" id="picks-variety">', '<article class="pick-card gta-army-card">');
  } },
  { name: 'README detail link removed', mutate: s => {
    s.readme = s.readme.split('README-细则.md').join('细则文件');
  } },
  { name: 'README boundary full text flowed back', mutate: s => {
    s.readme = s.readme.replace('## 文件结构', '- `https://nfshare.cn/?sid=5rfpUarUEd` 邀请码口径全文回流\n  - 美区 Prime Video 链接全文回流\n  - 日区 YouTube 租买链接全文回流\n  - 韩区 YouTube 链接全文回流\n  - 订阅按钮逐条口径回流\n  - 译文标签逐条口径回流\n  - read4 旧标签逐条口径回流\n  - 专题报道原文回流\n## 文件结构');
  } },
  { name: 'README-细则.md archive truncated', mutate: s => {
    s.readmeDetail = s.readmeDetail.replace('## 记账明细（原文归档）', '## 记账（已删）');
  } },
  { name: 'troublemaker Chinese link switched to YouTube', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=5234', 'https://youtu.be/jXmVh1taBYM');
  } },
  { name: 'troublemaker YouTube si tracking restored', mutate: s => {
    for (const l of LANGS) s.dict[l].html['picks.troublemaker.actions'] = s.dict[l].html['picks.troublemaker.actions'].replace('https://youtu.be/jXmVh1taBYM', 'https://youtu.be/jXmVh1taBYM?si=abc123');
  } },
  { name: 'troublemaker note rewritten back to internal jargon', mutate: s => {
    s.source = s.source.replace('中文页在网易云看 MV（QQ 音乐的 MV 已无法播放）', 'QQ 音乐搜到的 MV vid 实测播放受限，按「QQ 没有才退网易云」改用网易云官方 MV（id=5234）');
  } },
  { name: 'momasong standalone card resurrected', mutate: s => {
    const card = '<article class="pick-card momasong-card"><p class="pick-card-label" data-i18n="picks.momasong.label">韩国 · Netmarble · 2016</p><div class="pick-actions" data-i18n="picks.momasong.actions"><a class="pick-link pick-link-featured" href="https://youtu.be/2lTXrUiOhB4">MV</a></div></article>';
    const at = s.source.indexOf('id="picks-mobile-games"');
    s.source = s.source.slice(0, at) + card + s.source.slice(at);
  } },
  { name: 'modoomarble MV button swapped to dead video', mutate: s => {
    for (const l of ['zh', ...LANGS]) mutateCardNote(s, l, 'modoomarble', MOMA_MV_YT, 'https://youtu.be/dQw4w9WgXcQ');
  } },
  { name: 'modoomarble MV button removed', mutate: s => {
    const re = /<a class="pick-link pick-link-secondary" href="https:\/\/youtu\.be\/2lTXrUiOhB4"[\s\S]*?<\/a>/;
    s.source = s.source.replace(re, '');
    for (const l of LANGS) {
      s.dict[l].html['picks.modoomarble.actions'] = s.dict[l].html['picks.modoomarble.actions'].replace(re, '');
      s.pages[l] = s.pages[l].replace(re, '');
    }
  } },
  { name: 'modoomarble MV button promoted to featured', mutate: s => {
    for (const l of ['zh', ...LANGS]) mutateCardNote(s, l, 'modoomarble',
      'pick-link pick-link-secondary" href="https://youtu.be/2lTXrUiOhB4',
      'pick-link pick-link-featured" href="https://youtu.be/2lTXrUiOhB4');
  } },
  { name: 'old momasong cover file resurrected', mutate: s => {
    s.momaSongImageGone = false;
  } },
  { name: 'jisoo Chinese page reverted to YouTube', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7', 'https://youtu.be/Pksr9T8m_aA');
  } },
  { name: 'jisoo Chinese page reverted to QQ song page', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7', 'https://i.y.qq.com/v8/playsong.html?songid=736901203&amp;songtype=0');
  } },
  { name: 'jisoo note claims QQ has no MV again', mutate: s => {
    s.source = s.source.replace('中文页在 QQ 音乐看官方 MV；其他地区用 YouTube。', 'QQ 音乐收录的是单曲页，MV 播放接口提示「该内容暂不可观看」；中文页给 QQ 音乐听歌。');
  } },
  { name: 'youngtak Chinese page reverted to YouTube', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=34797175', 'https://youtu.be/bKQ-3FzfEAg');
  } },
  { name: 'youngtak Chinese page reverted to QQ song page', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=34797175', 'https://i.y.qq.com/v8/playsong.html?songid=725478457&amp;songtype=0');
  } },
  { name: 'youngtak NetEase link carries stale uct2 token', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=34797175', 'https://music.163.com/mv?id=34797175&uct2=U2FsdGVkX18HJvJBcNUA4zN');
  } },
  { name: 'youngtak note claims NetEase has no MV again', mutate: s => {
    s.source = s.source.replace('中文页在网易云音乐看 MV；其他地区用 YouTube 看 1theK Originals 的西装舞表演版。', 'QQ 音乐与网易云收录的是单曲页，没有这支西装舞视频；中文页给 QQ 音乐听歌。');
  } },
  { name: 'modoomarble Chinese MV button demoted to QQ song page', mutate: s => {
    mutateCardNote(s, 'zh', 'modoomarble', MOMA_MV_YT, 'https://i.y.qq.com/v8/playsong.html?songid=230514158&amp;songtype=0');
  } },
  { name: 'jisoo Chinese note lost the MV explanation', mutate: s => {
    s.source = s.source.replace('中文页在 QQ 音乐看官方 MV；其他地区用 YouTube。', '中文页给 QQ 音乐听歌。');
  } },
  { name: 'drama3 review reverted to inline paragraph', mutate: s => {
    s.source = s.source.replace('<button type="button" class="review-open" data-i18n="picks.drama3.reviewButton" data-review-open="drama3-review-modal" aria-haspopup="dialog" aria-controls="drama3-review-modal">站长备注</button>', '<p class="pick-review" data-i18n="picks.drama3.review">站长备注：严格说。</p>');
  } },
  { name: 'review modal moved back to bottom', mutate: s => {
    s.css = s.css.replace(/\.review-modal\s*\{[^}]*align-items:\s*center/, m => m.replace(/align-items:\s*center/, 'align-items: flex-end'));
  } },
  { name: 'tall posters cropped again', mutate: s => {
    s.css = s.css.replace(/\.pick-image-poster\.poster-tall\s*\{[^}]*object-fit:\s*contain/, m => m.replace(/object-fit:\s*contain/, 'object-fit: cover'));
  } },
  { name: 'drama poster height unbounded again', mutate: s => {
    s.css = s.css.replace(/\.pick-image-poster\.poster-tall\s*\{[^}]*height:\s*300px/, m => m.replace('height: 300px', 'height: auto'));
  } },
  { name: 'drama poster pushed to top edge', mutate: s => {
    s.css = s.css.replace(/\.pick-image-poster\.poster-tall\s*\{[^}]*object-position:\s*center/, m => m.replace('object-position: center', 'object-position: center top'));
  } },
  { name: 'dokdo cover restored to full width', mutate: s => {
    s.css = s.css.replace(/\.dokdo-card\s+\.pick-image-poster\s*\{[^}]*width:\s*min\(360px,\s*100%\)/, m => m.replace('width: min(360px, 100%)', 'width: 100%'));
  } },
  { name: 'platform covers restored to full width', mutate: s => {
    s.css = s.css.replace(/\.pick-image-poster\.platform-cover\s*\{[^}]*width:\s*min\(360px,\s*100%\)/, m => m.replace('width: min(360px, 100%)', 'width: 100%'));
  } },
  { name: 'platform cover class removed from 1theK', mutate: s => {
    s.source = s.source.replace('pick-image pick-image-poster platform-cover" src="assets/1thek-nctdream.jpg', 'pick-image pick-image-poster" src="assets/1thek-nctdream.jpg');
  } },
  { name: 'platform cover class removed from MelOn', mutate: s => {
    s.source = s.source.replace('pick-image pick-image-poster platform-cover" src="assets/melon-logo.jpg', 'pick-image pick-image-poster" src="assets/melon-logo.jpg');
  } },
  { name: 'waxsubway Chinese page reverted to YouTube', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/x0033x7iadr', 'https://youtu.be/4WvJBIyG-zk');
  } },
  { name: 'waxsubway year changed from 2002', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.waxsubway.label">韩国音乐 · 2002', 'data-i18n="picks.waxsubway.label">韩国音乐 · 2012');
  } },
  { name: 'base poster row back to two-column', mutate: s => {
    // 行首锚定，避免先匹配到 .pick-poster-row:has(...) 那两条
    s.css = s.css.replace(/^\.pick-poster-row\s*\{[^}]*grid-template-columns:\s*1fr\s*[;}]/m,
      m => m.replace('grid-template-columns: 1fr', 'grid-template-columns: minmax(0, 210px) minmax(0, 1fr)'));
  } },
  { name: 'mobile figure 150px cap restored', mutate: s => {
    s.css = s.css.replace(/(@media\s*\(max-width:\s*420px\)\s*\{\s*)([\s\S]*?)(\n\})/, (m, a, body, z) => a + body + '  .pick-figure-poster { max-width: 150px; }\n' + z);
  } },
  { name: 'drama3 modal body restored inline prefix', mutate: s => {
    for (const l of LANGS) s.dict[l].html['picks.drama3.review'] = '站长备注：' + s.dict[l].html['picks.drama3.review'];
    s.source = s.source.replace('data-i18n="picks.drama3.review">严格说', 'data-i18n="picks.drama3.review">站长备注：严格说');
  } },
  { name: 'landscape thumb back to narrow cover column', mutate: s => {
    s.css = s.css.replace('.pick-image-poster:not(.poster-tall) { height: auto; flex: none; object-fit: contain; }', '.pick-image-poster:not(.poster-tall) { height: 100%; flex: 1; object-fit: cover; }');
  } },
  { name: 'landscape row lost single-column rule', mutate: s => {
    s.css = s.css.replace('.pick-poster-row:has(.pick-image-poster:not(.poster-tall)) { grid-template-columns: 1fr; }', '.pick-poster-row:has(.pick-image-poster:not(.poster-tall)) { grid-template-columns: minmax(0, 210px) minmax(0, 1fr); }');
  } },
  { name: 'review modal done button removed', mutate: s => {
    for (const l of LANGS) {
      delete s.dict[l].html['picks.drama3.reviewDone'];
      delete s.dict[l].html['picks.universe.reviewDone'];
      s.pages[l] = s.pages[l].replace(/<div class="review-modal-foot">[\s\S]*?<\/div>\r?\n\s*<\/section>/g, '</section>');
    }
    s.source = s.source.replace(/<div class="review-modal-foot">[\s\S]*?<\/div>\r?\n\s*<\/section>/g, '</section>');
  } },
  { name: 'review done button lost close hook', mutate: s => {
    s.source = s.source.replace('class="review-modal-done" data-review-close', 'class="review-modal-done"');
    for (const l of LANGS)
      s.pages[l] = s.pages[l].replace('class="review-modal-done" data-review-close', 'class="review-modal-done"');
  } },
  { name: 'review done touch target too small', mutate: s => {
    /* age-modal 也用了 min-height:44px，必须只改 review-modal-done 那条。 */
    s.css = s.css.replace(/(\.review-modal-done\s*\{[^}]*min-height:\s*)44px/, '$124px');
  } },
  { name: 'review done label wrong language', mutate: s => {
    s.dict.ja.html['picks.universe.reviewDone'] = 'Close';
    s.pages.ja = s.pages.ja.replace('data-i18n="picks.universe.reviewDone">閉じる', 'data-i18n="picks.universe.reviewDone">Close');
  } },
  { name: 'bol4 report page removed', mutate: s => { s.reportBol4 = ''; } },
  { name: 'bol4 report YouTube source dropped', mutate: s => { s.reportBol4 = s.reportBol4.split('s1dTRTi3qsI').join('REMOVED'); } },
  { name: 'bol4 report guess turned into verdict', mutate: s => { s.reportBol4 = s.reportBol4.replace('不替当事人下结论', '收入分配不均属实'); } },
  /* 2026-12-16：删掉韩语社区声音整节必须判红 */
  { name: 'bol4 report YouTube community section removed', mutate: s => {
    s.reportBol4 = s.reportBol4.replace(/<section id="community">[\s\S]*?<\/section>/, '');
  } },
  { name: 'bol4 report song buttons removed', mutate: s => {
    s.reportBol4 = s.reportBol4.replace(/<div class="pick-actions">[\s\S]*?<\/div>/, '');
  } },
  { name: 'stellar report page removed', mutate: s => { s.reportStellar = ''; } },
  { name: 'stellar report blames Study song for controversy', mutate: s => {
    s.reportStellar = s.reportStellar.replace('争议不是这首歌引起的', '공부하세요引发争议');
  } },
  { name: 'stellar report CEO rebuttal dropped', mutate: s => {
    s.reportStellar = s.reportStellar.split('崔炳民').join('REMOVED');
  } },
  { name: 'stellar report Marionette translation note dropped', mutate: s => {
    s.reportStellar = s.reportStellar.replace('《Marionette（提线木偶）》', '《Marionette》');
  } },
  { name: 'report reintroduces editor-facing 对照写法 wording', mutate: s => {
    s.reportStellar = s.reportStellar.replace('想继续看同类的 K-pop 争议专题，可以读',
      '本页也可以对照');
    s.reportStellar = s.reportStellar.replace('与 <a href="../tara/">T-ara 事件始末</a>。</p>',
      '与 <a href="../tara/">T-ara 事件始末</a>的写法。</p>');
  } },
  { name: 'stellar report link removed from cards', mutate: s => {
    s.source = s.source.replace('href="report/stellar/"', 'href="#"');
    for (const l of LANGS) s.pages[l] = s.pages[l].replace('href="../report/stellar/"', 'href="#"');
  } },
  { name: 'stellar report missing from sitemap', mutate: s => {
    s.sitemap = s.sitemap.replace(/<loc>[^<]*report\/stellar\/<\/loc>/, '');
  } },
  { name: 'harigwiyomi zh button says MV again', mutate: s => {
    s.source = s.source.replace(/(data-i18n="picks\.harigwiyomi\.actions">)([\s\S]*?)在网易云听歌（大陆通道）/,
      (m, a, b) => a + b + '在网易云看 MV（大陆通道）');
  } },
  { name: 'harigwiyomi en button says MV again', mutate: s => {
    s.dict.en.html['picks.harigwiyomi.actions'] = s.dict.en.html['picks.harigwiyomi.actions'].replace('official audio video', 'official MV');
    s.pages.en = s.pages.en.replace('Watch the official audio video on YouTube', 'Watch the official MV on YouTube');
  } },
  { name: 'bol4 report missing from sitemap', mutate: s => { s.sitemap = s.sitemap.replace(/<loc>[^<]*report\/bolbbalgan4\/<\/loc>\s*<lastmod>[^<]*<\/lastmod>\s*<changefreq>[^<]*<\/changefreq>\s*<priority>[^<]*<\/priority>\s*<\/url>/, ''); } },
  { name: 'tara report page removed', mutate: s => { s.reportTara = ''; } },
  { name: 'tara report claims bullying proven', mutate: s => {
    s.reportTara = s.reportTara.replace('不对当事人是非作判断', '霸凌属实');
  } },
  { name: 'tara report link removed from card', mutate: s => {
    s.source = s.source.replace('href="report/tara/"', 'href="#"');
    for (const l of LANGS) s.pages[l] = s.pages[l].replace('href="../report/tara/"', 'href="#"');
  } },
  { name: 'foreign report links point to nonexistent /en/report/', mutate: s => {
    for (const l of LANGS) s.pages[l] = s.pages[l].replace(/href="\.\.\/report\//g, 'href="report/');
  } },
  { name: 'tara modal resurfaces', mutate: s => {
    s.source = s.source.replace('</body>', '<div class="review-modal" id="tara-review-modal" hidden></div>\n</body>');
    for (const l of LANGS) s.pages[l] = s.pages[l].replace('</body>', '<div class="review-modal" id="tara-review-modal" hidden></div>\n</body>');
  } },
  { name: 'tara report missing from sitemap', mutate: s => {
    s.sitemap = s.sitemap.replace(/<loc>https:\/\/dujeongil-galaxy\.github\.io\/why-i-like-korea\/report\/tara\/<\/loc>/, '');
  } },
  { name: 'minnie zh link reverted to QQ', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=14600887', 'https://y.qq.com/n/ryqq_v2/mv/a0015v5ss8u');
  } },
  { name: 'minnie foreign page YouTube ID swapped', mutate: s => {
    mutateCardNote(s, 'en', 'minnie', 'https://youtu.be/pPLX4Y37dD0', 'https://youtu.be/IooU0Dsckp8');
  } },
  { name: 'minnie release date changed', mutate: s => {
    for (const l of LANGS) s.dict[l].html['picks.minnie.note'] = s.dict[l].html['picks.minnie.note'].replace('2023-01-26', '2023-02-05');
  } },
  { name: 'games submenu overlaps level-2 again', mutate: s => {
    s.css = s.css.replace('left: calc(100% + 10px); top: -8px;', 'left: calc(100% - 6px); top: -8px;');
  } },
  { name: 'games submenu bridge too short', mutate: s => {
    s.css = s.css.replace('left: -22px; right: 0;', 'left: -12px; right: 0;');
  } },
  { name: 'fourminute MV reverted to under-review version', mutate: s => {
    s.source = s.source.replace('y.qq.com/n/ryqq_v2/mv/a0015v5ss8u', 'y.qq.com/n/ryqq_v2/mv/w00166jjwyw');
  } },
  { name: 'fourminute note restored wrong version', mutate: s => {
    s.source = s.source.replace('中文页在 QQ 音乐看 MV；其他地区请用 YouTube（繁中字幕版）', '中文页在 QQ 音乐看 MV（K-Poppin’ Dancing Queen 版）；其他地区请用 YouTube（繁中字幕版）');
  } },
  { name: 'bless note back to switched-to-free', mutate: s => {
    s.source = s.source.replace('上线起即为免费游玩，并非后来才转免费；支持 Steam 平台。', '已转为免费游玩，支持 Steam 平台。');
  } },
  { name: 'bless desc drops Neowiz origin', mutate: s => {
    s.source = s.source.replace('由 Neowiz 开发的多人在线开放世界动作游戏，2022 年起由 VALOFE 接手运营。', '由 VALOFE 推出的多人在线开放世界动作游戏。');
  } },
  { name: 'eternal return desc drops Black Survival', mutate: s => {
    s.source = s.source.replace('前身为 2D 游戏《黑色幸存者》（Black Survival）。', '');
  } },
  { name: 'audition en back to Taiwan server', mutate: s => {
    s.dict.en.html['picks.audition.actions'] = '<a class="pick-link pick-link-featured" href="https://landing.mangot5.com/" target="_blank" rel="noopener noreferrer">Official Taiwan server</a>';
    s.pages.en = s.pages.en.replace('https://store.steampowered.com/app/349720/', 'https://landing.mangot5.com/');
  } },
  { name: 'audition ja back to landing domain', mutate: s => {
    s.dict.ja.html['picks.audition.actions'] = '<a class="pick-link pick-link-featured" href="https://landing.mangot5.com/" target="_blank" rel="noopener noreferrer">台湾公式サイト</a>';
    s.pages.ja = s.pages.ja.replace('https://au.mangot5.com/', 'https://landing.mangot5.com/');
  } },
  { name: 'audition zh note back to Taiwan unverified', mutate: s => {
    s.source = s.source.replace('台服官网 au.mangot5.com（日文页在用），停服地区改挂台服', '台服现状未核实，故此处仅挂国服');
  } },
  { name: 'audition zh note drops Taiwan server URL', mutate: s => {
    s.source = s.source.replace('台服官网 au.mangot5.com（日文页在用）', '台服官网（日文页在用）');
  } },
  { name: 'README ja URL back to jp', mutate: s => {
    s.readme = s.readme.replace('why-i-like-korea/ja/', 'why-i-like-korea/jp/');
  } },
  { name: 'README short label back to JP', mutate: s => {
    s.readme = s.readme.replace('CN / EN / JA / KR', 'CN / EN / JP / KR');
  } },
  { name: 'README file structure back to jp/index.html', mutate: s => {
    s.readme = s.readme.replace('ja/index.html', 'jp/index.html');
  } },
  { name: 'README i18n comment back to en/jp/ko', mutate: s => {
    s.readme = s.readme.replace('en/ja/ko 译文', 'en/jp/ko 译文');
  } },
  /* 2026-12-04 universe 两首 BOL4 另曲按钮专项 */
  { name: 'universe Dancing Cartoon QQ link removed', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/b0034ldz2x2', 'https://y.qq.com/n/ryqq_v2/mv/v0021s06nk5');
  } },
  { name: 'universe Red Lipstick QQ link removed', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/s003434ui9k', 'https://y.qq.com/n/ryqq_v2/mv/v0021s06nk5');
  } },
  { name: 'universe Dancing Cartoon YouTube swapped on English', mutate: s => {
    s.pages.en = s.pages.en.replace('https://youtu.be/ZcwORBWKl-U', 'https://youtu.be/AAAAAAAAAAA');
    s.dict.en.html['picks.universe.actions'] = s.dict.en.html['picks.universe.actions'].replace('https://youtu.be/ZcwORBWKl-U', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'universe Red Lipstick YouTube swapped on Japanese', mutate: s => {
    s.pages.ja = s.pages.ja.replace('https://youtu.be/0ByN6QEk4Sw', 'https://youtu.be/AAAAAAAAAAA');
    s.dict.ja.html['picks.universe.actions'] = s.dict.ja.html['picks.universe.actions'].replace('https://youtu.be/0ByN6QEk4Sw', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'universe buttons carry si tracking', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/b0034ldz2x2"', 'https://y.qq.com/n/ryqq_v2/mv/b0034ldz2x2?si=x"');
  } },
  { name: 'universe note drops different-song disclosure', mutate: s => {
    s.source = s.source.replace('与本卡不是同一首歌', '与本卡是同一首歌');
  } },
  /* 2026-12-04 PSY 卡专项 */
  { name: 'psy Gangnam QQ link swapped to KOREA', mutate: s => {
    s.source = s.source.replace('y.qq.com/n/ryqq_v2/mv/j0015nxvoyg', 'y.qq.com/n/ryqq_v2/mv/z0029kyzl91');
  } },
  { name: 'psy KOREA QQ link swapped to Gangnam', mutate: s => {
    s.source = s.source.replace('y.qq.com/n/ryqq_v2/mv/z0029kyzl91', 'y.qq.com/n/ryqq_v2/mv/j0015nxvoyg');
  } },
  { name: 'psy Gangnam YouTube swapped on English', mutate: s => {
    s.pages.en = s.pages.en.replace('https://youtu.be/9bZkp7q19f0', 'https://youtu.be/AAAAAAAAAAA');
    s.dict.en.html['picks.psy.actions'] = s.dict.en.html['picks.psy.actions'].replace('https://youtu.be/9bZkp7q19f0', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'psy KOREA YouTube swapped on Korean', mutate: s => {
    s.pages.ko = s.pages.ko.replace('https://youtu.be/rpYq1lSce1U', 'https://youtu.be/AAAAAAAAAAA');
    s.dict.ko.html['picks.psy.actions'] = s.dict.ko.html['picks.psy.actions'].replace('https://youtu.be/rpYq1lSce1U', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'psy Chinese actions carry YouTube', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.psy.actions">', 'data-i18n="picks.psy.actions"><a href="https://youtu.be/9bZkp7q19f0">bad</a>');
  } },
  { name: 'psy note drops same-artist disclosure', mutate: s => {
    s.source = s.source.replace('两首歌都是同一歌手 PSY 的官方 MV', '两首歌来自不同歌手');
  } },
  /* 2026-12-04 Crayon Pop / AI 视频 / AI badge 专项 */
  { name: 'crayonpop QQ MV link swapped', mutate: s => {
    s.source = s.source.replace('y.qq.com/n/ryqq_v2/mv/w0016pwl1wi', 'y.qq.com/n/ryqq_v2/mv/AAAAAAAAAAA');
  } },
  { name: 'crayonpop English YouTube swapped', mutate: s => {
    s.pages.en = s.pages.en.replace('https://youtu.be/yMqL1iWfku4', 'https://youtu.be/AAAAAAAAAAA');
    s.dict.en.html['picks.crayonpop.actions'] = s.dict.en.html['picks.crayonpop.actions'].replace('https://youtu.be/yMqL1iWfku4', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'crayonpop note drops dance-version disclosure', mutate: s => {
    s.source = s.source.replace('外文页为 YouTube 官方舞蹈版（안무버전）', '外文页为 YouTube');
  } },
  { name: 'crayonpop Uh-ee mainland MV swapped back to YouTube', mutate: s => {
    s.source = s.source.replace('https://music.163.com/mv?id=239037', 'https://youtu.be/yyDG3BQRdDY');
  } },
  { name: 'crayonpop note revives mainland-no-MV error', mutate: s => {
    s.source = s.source.replace('该曲大陆有官方 MV，副按钮走网易云（大陆通道），外文页走 YouTube', '大陆平台无该曲 MV，四语都直挂 YouTube');
  } },
  { name: 'crayonpop Uh-ee button mislabeled as listen', mutate: s => {
    s.source = s.source.replace('在网易云看 어이（Uh-ee）官方 MV', '在网易云听 어이（Uh-ee）官方 MV');
  } },
  { name: 'aivideo YouTube swapped', mutate: s => {
    s.source = s.source.replace('https://youtu.be/Xs4nzxrSVgA', 'https://youtu.be/AAAAAAAAAAA');
  } },
  { name: 'aivideo drops AI badge', mutate: s => {
    s.source = s.source.replace('<span class="ai-badge">AI</span><span class="ai-badge-text" data-i18n="picks.aivideo.badgeText">', '<span class="ai-badge-text" data-i18n="picks.aivideo.badgeText">');
  } },
  { name: 'aivideo badge claims official MV', mutate: s => {
    s.source = s.source.replace('AI 创作 · 非官方发行', '官方 MV');
  } },
  { name: 'aivideo note drops unofficial-release disclosure', mutate: s => {
    s.source = s.source.replace('AI 创作、未正式发行，故不标注「官方 MV」。', '');
  } },
  { name: 'aivideo YouTube carries si tracking', mutate: s => {
    s.source = s.source.replace('https://youtu.be/Xs4nzxrSVgA"', 'https://youtu.be/Xs4nzxrSVgA?si=x"');
  } },
  /* 2026-12-07 站长截图：封面与描述必须跟链接视频一致，旧视频不得回潮。 */
  { name: 'aivideo cover reverted to old 도깨비비트 thumbnail', mutate: s => {
    const swap = (html) => html.replace('assets/mv-joseonhipster-flow.webp', 'assets/mv-dokkaebi.webp')
      .replace('assets/mv-joseonhipster-flow.jpg', 'assets/mv-dokkaebi.jpg');
    const re = /<article class="pick-card ai-video-card">[\s\S]*?<\/article>/;
    s.source = s.source.replace(re, m => swap(m));
    for (const l of LANGS) s.pages[l] = s.pages[l].replace(re, m => swap(m));
  } },
  { name: 'aivideo title reverted to old song', mutate: s => {
    mutateNodeText(s, 'zh', 'aivideo', 'title', '조선힙스터（朝鲜 Hipster）— 도포자락 Flow（道袍衣摆）', '도깨비비트（DOKKAEBI BEAT）— 인간이 되라（做人吧）');
    for (const l of LANGS) mutateNodeText(s, l, 'aivideo', 'title', '도포자락 Flow', '인간이 되라');
  } },
  { name: 'aivideo date reverted to old upload date', mutate: s => {
    for (const l of ['zh', ...LANGS]) mutateNodeText(s, l, 'aivideo', 'note', '2026-04-28', '2026-11-28');
  } },
  { name: 'aivideo duration reverted to old length', mutate: s => {
    mutateNodeText(s, 'zh', 'aivideo', 'desc', '3 分 44 秒', '4 分 43 秒');
  } },
  { name: 'AI badge style removed from CSS', mutate: s => {
    s.css = s.css.replace('background: #6A1B9A; border: 1px solid #4A148C;', 'background: transparent; border: none;');
  } },
  { name: 'hangroove AI badge removed', mutate: s => {
    s.source = s.source.replace('<span class="ai-badge">AI</span><span class="ai-badge-text" data-i18n="picks.hangroove.badgeText">', '<span class="ai-badge-text" data-i18n="picks.hangroove.badgeText">');
  } },
  { name: 'jangdanrabbit AI badge removed', mutate: s => {
    s.source = s.source.replace('<span class="ai-badge">AI</span><span class="ai-badge-text" data-i18n="picks.jangdanrabbit.badgeText">', '<span class="ai-badge-text" data-i18n="picks.jangdanrabbit.badgeText">');
  } },
  { name: 'jangdanrabbit AI note stripped from Chinese source', mutate: s => {
    mutateNodeText(s, 'zh', 'jangdanrabbit', 'note', '制作过程使用了 AI', '制作过程未使用 AI');
  } },
  { name: 'chain credit AI badge removed', mutate: s => {
    s.source = s.source.replace('<span class="picks-chain-ai-badge" data-i18n="picks.chain.aiBadge">AI 生成</span> ', '');
  } },
  /* 2026-12-04 新卡断言的故障注入 */
  { name: 'apinknono Chinese MV link swapped to YouTube', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/t001962cjk2', 'https://youtu.be/hspqQuuuGIw');
  } },
  { name: 'aileenono Chinese song page swapped to an MV page', mutate: s => {
    s.source = s.source.replace('https://i.y.qq.com/v8/playsong.html?songid=4965851', 'https://y.qq.com/n/ryqq_v2/mv/t001962cjk2');
  } },
  { name: 'aileenono peer note scrubbed from all four pages', mutate: s => {
    const t = { zh:'Apink', en:'Apink', ja:'Apink', ko:'에이핑크' };
    for (const [lang, token] of Object.entries(t)) mutateNodeText(s, lang, 'aileenono', 'note', token, '다른 가수');
  } },
  { name: 'apinknono peer note scrubbed from all four pages', mutate: s => {
    const t = { zh:'Ailee', en:'Ailee', ja:'Ailee', ko:'에일리' };
    for (const [lang, token] of Object.entries(t)) mutateNodeText(s, lang, 'apinknono', 'note', token, '다른 가수');
  } },
  { name: 'twopmtiktok variety disclaimer removed from English note', mutate: s => {
    mutateNodeText(s, 'en', 'twopmtiktok', 'note', 'not a variety show clip', '');
  } },
  { name: 'notasingleday not-MV marker removed from Korean note', mutate: s => {
    mutateNodeText(s, 'ko', 'notasingleday', 'note', 'MV가 아니다', 'MV입니다');
  } },
  { name: 'QQ Speed game marker removed from Chinese twopmtiktok desc', mutate: s => {
    mutateNodeText(s, 'zh', 'twopmtiktok', 'desc', 'QQ 飞车', '');
  } },
  { name: 'aileenono foreign YouTube link swapped', mutate: s => {
    for (const lang of LANGS) mutateNodeText(s, lang, 'aileenono', 'actions', 'https://youtu.be/6RXlK7x8eJc', 'https://youtu.be/dQw4w9WgXcR');
  } },
  { name: 'exact 2010-08-04 release date scrubbed from all four pages', mutate: s => {
    s.source = s.source.replace('2010-08-04', '2010-08-03');
    for (const l of LANGS) s.pages[l] = s.pages[l].replace('2010-08-04', '2010-08-03');
  } },
  { name: 'twopmtiktok card moved before losingmymind (release order drift)', mutate: s => {
    const re = /(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.losingmymind\.label">[\s\S]*?<\/article>)(\s*)(<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.twopmtiktok\.label">[\s\S]*?<\/article>)/;
    if (re.test(s.source)) s.source = s.source.replace(re, (_m, a, sp, b) => b + sp + a);
  } },
  { name: 'one WebP source stripped from Chinese source', mutate: s => {
    s.source = s.source.replace('<source type="image/webp" srcset="assets/nikke-poster.webp">', '');
  } },
  { name: 'one WebP source stripped from English page', mutate: s => {
    s.pages.en = s.pages.en.replace('<source type="image/webp" srcset="../assets/nikke-poster.webp">', '');
  } },
  { name: 'decoding=async stripped from Chinese source', mutate: s => {
    s.source = s.source.replace(' decoding="async"', '');
  } },
  { name: 'WebP asset files removed', mutate: s => { s.webpImageCount = 0; } },
  /* 2026-12-09 图片优化 + 旧报入口回潮注入 */
  { name: 'images regrow past 9MB (compression reverted)', mutate: s => { s.imageTotalBytes = 11 * 1024 * 1024; } },
  { name: 'SW cache bumped back to v11 (stale pages)', mutate: s => {
    s.sw = s.sw.replace('why-i-like-korea-v54', 'why-i-like-korea-v11');
  } },
  { name: 'BOL4 report entry removed from Chinese card', mutate: s => {
    s.source = s.source.replace('href="report/bolbbalgan4/"', 'href="#"');
  } },
  { name: 'BOL4 report entry removed from English card', mutate: s => {
    s.pages.en = s.pages.en.replace('href="../report/bolbbalgan4/"', 'href="#"');
  } },
  /* 2026-12-04 FIESTAR 15+ 年龄门槛的故障注入 */
  { name: 'fiestar 15+ badge removed from Chinese source', mutate: s => {
    s.source = s.source.replace('<span class="age-badge">15+</span>', '');
  } },
  { name: 'fiestar 15+ badge removed from English page', mutate: s => {
    s.pages.en = s.pages.en.replace('<span class="age-badge">15+</span>', '');
  } },
  { name: 'fiestar age gate hook removed from Chinese MV button', mutate: s => {
    mutateCardNote(s, 'zh', 'fiestar', ' data-age-gate="fiestar"', '');
  } },
  { name: 'fiestar gate button regains a visible href', mutate: s => {
    mutateCardNote(s, 'zh', 'fiestar', ' data-age-href="https://music.163.com/mv?id=10799469"',
      ' href="https://music.163.com/mv?id=10799469"');
  } },
  { name: 'fiestar age gate hook removed from foreign MV button', mutate: s => {
    for (const lang of LANGS) mutateCardNote(s, lang, 'fiestar', ' data-age-gate="fiestar"', '');
  } },
  { name: 'fiestar age threshold changed away from 15', mutate: s => {
    s.appJs = s.appJs.replace('var AGE_MIN = 15;', 'var AGE_MIN = 18;');
  } },
  { name: 'fiestar underage redirect no longer blocked', mutate: s => {
    s.appJs = s.appJs.replace("if (!isOldEnough(birth)) { showError('picks.fiestar.ageDenied'); return; }", '');
  } },
  { name: 'fiestar age pass no longer opens MV', mutate: s => {
    s.appJs = s.appJs.split("if (href) window.open(href, '_blank', 'noopener,noreferrer');").join('');
  } },
  { name: 'fiestar age modal form hook removed', mutate: s => {
    s.source = s.source.replace('<form class="age-modal-form" data-age-form novalidate>', '<form class="age-modal-form" novalidate>');
  } },
  { name: 'fiestar age modal day input removed', mutate: s => {
    s.source = s.source.replace(' data-age-day required>', ' required>');
  } },
  { name: 'fiestar age denied copy removed from dictionary', mutate: s => {
    for (const lang of LANGS) delete s.dict[lang].js['picks.fiestar.ageDenied'];
  } },
  { name: 'fiestar age modal no longer centered', mutate: s => {
    s.css = s.css.replace(/\.age-modal \{[^}]*justify-content:\s*center/, '.age-modal { display: flex; justify-content: flex-start');
  } },
  { name: 'fiestar gate click no longer prevents default', mutate: s => {
    s.appJs = s.appJs.replace(/(var gate = el\.closest\('\[data-age-gate="fiestar"\]'\);\s*if \(gate\) \{\s*)e\.preventDefault\(\);/, '$1');
  } },
  { name: 'fiestar age check started storing input', mutate: s => {
    s.appJs = s.appJs.replace('var AGE_MIN = 15;', "var AGE_MIN = 15; localStorage.setItem('age', yearEl.value);");
  } },
  { name: 'girlcrush 18+ badge removed from Chinese source', mutate: s => {
    s.source = s.source.replace('<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18+</span>', '');
  } },
  { name: 'girlcrush 18+ badge removed from English page', mutate: s => {
    s.pages.en = s.pages.en.replace('<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18+</span>', '');
  } },
  { name: 'girlcrush Korean badge downgraded to 18禁', mutate: s => {
    s.pages.ko = s.pages.ko.replace('<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">19+</span>', '<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18禁</span>');
    s.dict.ko.html['picks.girlcrush.ageBadge'] = '18禁';
  } },
  { name: 'girlcrush Chinese badge reverted to old 18禁 format', mutate: s => {
    s.source = s.source.replace('<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18+</span>', '<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18禁</span>');
  } },
  { name: 'girlcrush Japanese badge reverted to old 18禁 format', mutate: s => {
    s.dict.ja.html['picks.girlcrush.ageBadge'] = '18禁';
    s.pages.ja = s.pages.ja.replace('<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18+</span>', '<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">18禁</span>');
  } },
  { name: 'girlcrush Korean badge reverted to old 19금 format', mutate: s => {
    s.dict.ko.html['picks.girlcrush.ageBadge'] = '19금';
    s.pages.ko = s.pages.ko.replace('<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">19+</span>', '<span class="age-badge" data-i18n="picks.girlcrush.ageBadge">19금</span>');
  } },
  { name: 'girlcrush badge caption removed from dictionary', mutate: s => {
    for (const lang of LANGS) delete s.dict[lang].html['picks.girlcrush.ageBadgeText'];
  } },
  { name: 'girlcrush gate hook removed from all pages', mutate: s => {
    s.source = s.source.replace(' data-age-gate="girlcrush"', '');
    for (const lang of LANGS) if (s.pages[lang]) s.pages[lang] = s.pages[lang].replace(' data-age-gate="girlcrush"', '');
  } },
  { name: 'girlcrush gate button regains a visible href', mutate: s => {
    mutateCardNote(s, 'zh', 'girlcrush', ' data-age-href="https://www.bilibili.com/video/BV1KEiEBSEt8/"',
      ' href="https://www.bilibili.com/video/BV1KEiEBSEt8/"');
  } },
  { name: 'girlcrush threshold changed away from 18/19', mutate: s => {
    s.appJs = s.appJs.replace("document.body.getAttribute('data-lang') === 'ko') ? 19 : 18", "document.body.getAttribute('data-lang') === 'ko') ? 15 : 15");
  } },
  { name: 'girlcrush gate click no longer prevents default', mutate: s => {
    s.appJs = s.appJs.replace(/(var gate = el\.closest\('\[data-age-gate="girlcrush"\]'\);\s*if \(gate\) \{\s*)e\.preventDefault\(\);/, '$1');
  } },
  { name: 'girlcrush underage redirect no longer blocked', mutate: s => {
    s.appJs = s.appJs.replace("if (!isOldEnough(birth)) { showError('picks.girlcrush.ageDenied'); return; }", '');
  } },
  { name: 'girlcrush modal removed', mutate: s => {
    s.source = s.source.replace('id="girlcrush-age-modal"', 'id="gone-age-modal"');
    for (const lang of LANGS) if (s.pages[lang]) s.pages[lang] = s.pages[lang].replace('id="girlcrush-age-modal"', 'id="gone-age-modal"');
  } },
  { name: 'girlcrush month dropdown replaced with input', mutate: s => {
    s.source = s.source.replace(/<select name="month" data-age-month required>[\s\S]*?<\/select>/, '<input data-age-month>');
  } },
  { name: 'girlcrush day dropdown truncated to one option', mutate: s => {
    s.source = s.source.replace(/<select name="day" data-age-day required>[\s\S]*?<\/select>/, '<select name="day" data-age-day required><option value="1">1</option></select>');
  } },
  { name: 'girlcrush denied copy removed from dictionary', mutate: s => {
    for (const lang of LANGS) delete s.dict[lang].js['picks.girlcrush.ageDenied'];
  } },
  { name: 'girlcrush age check started storing input', mutate: s => {
    s.appJs = s.appJs.replace("var AGE_MIN = (document.body.getAttribute('data-lang') === 'ko') ? 19 : 18;", "var AGE_MIN = (document.body.getAttribute('data-lang') === 'ko') ? 19 : 18; localStorage.setItem('age', yearEl.value);");
  } },
  /* 2026-12-04 年月日全下拉 + 闰年的故障注入 */
  { name: 'year dropdown reverted to input on Chinese source', mutate: s => {
    s.source = s.source.replace(/<select name="year" data-age-year required>[\s\S]*?<\/select>/, '<input type="number" name="year" data-age-year required>');
  } },
  { name: 'before1970 option removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<option value="before1970" data-i18n="picks\.(fiestar|girlcrush|sixbomb)\.ageYearBefore">[^<]*<\/option>/g, '');
  } },
  { name: 'before1970 copy removed from foreign dictionaries', mutate: s => {
    for (const lang of LANGS) {
      delete s.dict[lang].html['picks.fiestar.ageYearBefore'];
      delete s.dict[lang].html['picks.girlcrush.ageYearBefore'];
    }
  } },
  { name: '1971 option removed from English page', mutate: s => {
    s.pages.en = s.pages.en.replace('<option value="1971">1971</option>', '');
  } },
  { name: 'year floor moved back to 1900 in app.js', mutate: s => {
    s.appJs = s.appJs.replace('var AGE_YEAR_FLOOR = 1971;', 'var AGE_YEAR_FLOOR = 1900;');
  } },
  { name: 'leap year formula simplified to every 4 years', mutate: s => {
    s.appJs = s.appJs.replace('(yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0))', '(yy % 4 === 0)');
  } },
  { name: '30-day months dropped from app.js', mutate: s => {
    s.appJs = s.appJs.replace('mm === 4 || mm === 6 || mm === 9 || mm === 11', 'mm === 4 || mm === 6');
  } },
  { name: 'day dropdown reverted to static 1-31 options', mutate: s => {
    s.appJs = s.appJs.replace("dayEl.innerHTML = '';", '');
  } },
  { name: 'day dropdown reverted to hide-only invalid days', mutate: s => {
    s.appJs = s.appJs.replace("dayEl.innerHTML = '';", "dayEl.innerHTML = ''; o.hidden = d > max;");
  } },
  { name: 'month change no longer resyncs day dropdown', mutate: s => {
    s.appJs = s.appJs.split("if (monthEl) monthEl.addEventListener('change', function () { ageSyncDays(yearEl, monthEl, dayEl); });").join('');
  } },
  { name: 'submit no longer checks day against month length', mutate: s => {
    s.appJs = s.appJs.replace('dd > ageDaysInMonth(y, mm)', 'dd > 31');
  } },
  { name: 'before1970 bucket removed from date parser', mutate: s => {
    s.appJs = s.appJs.split("y === 'before1970'").join("y === 'never1970'");
  } },
  { name: 'age invalid copy reverted to old 1900 range', mutate: s => {
    for (const lang of LANGS) {
      for (const slug of ['fiestar', 'girlcrush']) {
        const k = 'picks.' + slug + '.ageInvalid';
        const old = s.dict[lang].js[k];
        if (old) s.dict[lang].js[k] = old.replace(/1970|1971/g, '1900');
      }
    }
  } },
  /* 2026-12-20 站长：年月日下拉的「-」占位项被删必须判红。 */
  { name: 'age placeholder option removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<option value="" selected>-<\/option>/g, '');
  } },
  { name: 'age day placeholder dropped from app.js', mutate: s => {
    s.appJs = s.appJs.replace("placeholder.textContent = '-';", "placeholder.textContent = '1';");
  } },
  /* 2026-12-04 仓库改名：旧 slug 回潮必须判红。 */
  { name: 'old slug back in zh canonical', mutate: s => {
    s.source = s.source.replace(SITE, 'https://dujeongil-galaxy.github.io/a-reason-for-korea/');
  } },
  { name: 'old slug back in generated page', mutate: s => {
    s.pages.en = s.pages.en.replace(SITE, 'https://dujeongil-galaxy.github.io/a-reason-for-korea/');
  } },
  { name: 'old slug back in sitemap', mutate: s => {
    s.sitemap = s.sitemap.replace(SITE, 'https://dujeongil-galaxy.github.io/a-reason-for-korea/');
  } },
  { name: 'old slug back in robots', mutate: s => {
    s.robots = s.robots.replace('why-i-like-korea', 'a-reason-for-korea');
  } },
  { name: 'old slug back in README', mutate: s => {
    s.readme = s.readme.replace('why-i-like-korea', 'a-reason-for-korea');
  } },
  { name: 'Dokdo card removed from English page', mutate: s => {
    s.pages.en = s.pages.en.replace(/<article class="pick-card dokdo-card"[\s\S]*?<\/article>/, '');
  } },
  { name: 'Dokdo lyric translation removed from Japanese', mutate: s => {
    delete s.dict.ja.html['picks.dokdo.l01'];
    s.pages.ja = s.pages.ja.replace('真実は波の上に、', '');
  } },
  { name: 'friend link name reverted to Chinese in English', mutate: s => {
    s.dict.en.html['friendLinks.sxg.name'] = '双休购 ShuangxiuGo';
    s.pages.en = s.pages.en.replace('>ShuangxiuGo</a>', '>双休购 ShuangxiuGo</a>');
  } },
  { name: 'friend links heading left untranslated in Korean', mutate: s => {
    delete s.dict.ko.html['friendLinks.heading'];
    s.pages.ko = s.pages.ko.replace('친구 링크', '友情链接');
  } },
  { name: 'crab friend link removed from English page', mutate: s => {
    s.pages.en = s.pages.en.replace(/<a class="fl-card"[^>]*href="https:\/\/dujeongil-galaxy\.github\.io\/crab-pain\/"[^>]*>[\s\S]*?<\/a>/, '');
  } },
  { name: 'crab friend link name reverted to Chinese in Japanese', mutate: s => {
    s.dict.ja.html['friendLinks.crab.name'] = '螃蟹有痛觉吗？';
    s.pages.ja = s.pages.ja.replace('カニに痛覚はあるのか？</a>', '螃蟹有痛觉吗？</a>');
  } },
  /* 2026-12-06 截图暴露：三条友链源页漏 data-i18n，外文页整段中文。 */
  { name: 'incidents friend link name removed from English dictionary', mutate: s => {
    delete s.dict.en.html['friendLinks.incidents.name'];
    s.pages.en = s.pages.en.replace('Japanese serious incident records</a>', '日本恶性事件记录</a>');
  } },
  { name: 'tunnel friend link desc left untranslated in Korean', mutate: s => {
    s.dict.ko.html['friendLinks.tunnel.desc'] = '—— 隧道起火自救指南：三秒决策 + 一分钟清单';
    s.pages.ko = s.pages.ko.replace('—— 터널 화재 자구 가이드: 3초 판단 + 1분 체크리스트', '—— 隧道起火自救指南：三秒决策 + 一分钟清单');
  } },
  { name: 'camps friend link removed from Japanese page', mutate: s => {
    s.pages.ja = s.pages.ja.replace(/<a class="fl-card"[^>]*href="https:\/\/dujeongil-galaxy\.github\.io\/internet-addiction-camps\/"[^>]*>[\s\S]*?<\/a>/, '');
  } },
  /* 2026-12-06 Rooftop 推荐卡：删卡、删推荐理由、换错分区链接、删图、断 WebP、中文标题回潮。 */
  { name: 'Rooftop card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.nflyingrooftop\.label">[\s\S]*?<\/article>\r?\n/, '');
  } },
  { name: 'Rooftop why-recommend paragraph removed from English', mutate: s => {
    delete s.dict.en.html['picks.nflyingrooftop.why'];
    s.pages.en = s.pages.en.replace(/<p class="pick-why" data-i18n="picks\.nflyingrooftop\.why">[\s\S]*?<\/p>/, '');
  } },
  { name: 'Rooftop Chinese page switched to YouTube', mutate: s => {
    s.source = s.source.replace('https://music.163.com/song/1336855544/', 'https://youtu.be/VpaUh_BGqE0');
  } },
  { name: 'Rooftop thumbnail deleted from assets', mutate: s => { s.nflyingImageExists = false; } },
  { name: 'Rooftop Korean page lost WebP source', mutate: s => {
    s.pages.ko = s.pages.ko.replace('../assets/mv-nflying-rooftop.webp', '../assets/mv-minty.webp');
  } },
  { name: 'Rooftop Japanese title reverted to Chinese', mutate: s => {
    const zh = 'N.Flying（엔플라잉）— Rooftop（옥탑방，屋塔房）';
    s.dict.ja.html['picks.nflyingrooftop.title'] = zh;
    s.pages.ja = s.pages.ja.replace('N.Flying（エンフライング）— Rooftop（옥탑방／屋上）', zh);
  } },
  /* 2026-12-07 ZICO《아무노래》推荐卡：删卡、短链回潮、中文页换 YouTube、删推荐理由、
     删封面、断 WebP、中文标题回潮、外文页泄漏大陆链接。 */
  { name: 'ZICO card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.zicoanysong\.label">[\s\S]*?<\/article>\r?\n/, '');
  } },
  { name: 'ZICO Chinese link reverted to QQ share short link', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/u00335a4u2j', 'https://c6.y.qq.com/base/fcgi-bin/u?__=bmoXrnle0KRL');
  } },
  { name: 'ZICO Chinese page switched to YouTube', mutate: s => {
    s.source = s.source.replace('https://y.qq.com/n/ryqq_v2/mv/u00335a4u2j', 'https://youtu.be/UuV2BmJ1p_I');
  } },
  { name: 'ZICO why-recommend paragraph removed from English', mutate: s => {
    delete s.dict.en.html['picks.zicoanysong.why'];
    s.pages.en = s.pages.en.replace(/<p class="pick-why" data-i18n="picks\.zicoanysong\.why">[\s\S]*?<\/p>/, '');
  } },
  { name: 'ZICO thumbnail deleted from assets', mutate: s => { s.zicoImageExists = false; } },
  { name: 'ZICO Korean page lost WebP source', mutate: s => {
    s.pages.ko = s.pages.ko.replace('../assets/mv-zico-any-song.webp', '../assets/mv-minty.webp');
  } },
  { name: 'ZICO Japanese title reverted to Chinese', mutate: s => {
    const zh = 'ZICO（지코）— 아무노래（Any song）';
    s.dict.ja.html['picks.zicoanysong.title'] = zh;
    s.pages.ja = s.pages.ja.replace('ZICO（ジコ）— 아무노래（Any song）', zh);
  } },
  { name: 'ZICO English page leaked QQ Music link', mutate: s => {
    s.dict.en.html['picks.zicoanysong.actions'] = s.dict.en.html['picks.zicoanysong.actions'].replace('https://youtu.be/UuV2BmJ1p_I', 'https://y.qq.com/n/ryqq_v2/mv/u00335a4u2j');
    s.pages.en = s.pages.en.replace('https://youtu.be/UuV2BmJ1p_I', 'https://y.qq.com/n/ryqq_v2/mv/u00335a4u2j');
  } },

  /* 2026-12-07 站长新增三卡 + 时间顺序写死规则 */
  { name: 'Rooftop card moved back above the 2026 cards', mutate: s => {
    const re = /<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.nflyingrooftop\.label">[\s\S]*?<\/article>\r?\n/;
    const m = s.source.match(re);
    if (!m) return;
    s.source = s.source.replace(m[0], '').replace('id="picks-kpop">', 'id="picks-kpop">' + m[0]);
  } },
  { name: 'J.Fla card removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.jflaoshape\.label">[\s\S]*?<\/article>\r?\n/, '');
  } },
  { name: 'Lee Jung-hyun English page swapped Spotify for QQ Music', mutate: s => {
    s.dict.en.html['picks.leejunghyunwa.actions'] = s.dict.en.html['picks.leejunghyunwa.actions'].replace('https://open.spotify.com/album/2DGCxLMvM06pMkTOEsx3x6', 'https://y.qq.com/n/ryqq_v2/mv/h0015eyon6w');
    s.pages.en = s.pages.en.replace('https://open.spotify.com/album/2DGCxLMvM06pMkTOEsx3x6', 'https://y.qq.com/n/ryqq_v2/mv/h0015eyon6w');
  } },
  { name: 'Lee Jung-hyun side-track demoted button removed from Chinese card', mutate: s => {
    s.source = s.source.replace('<a class="pick-link pick-link-secondary" href="https://y.qq.com/n/ryqq_v2/mv/h0015eyon6w" target="_blank" rel="noopener noreferrer">바꿔（换掉）MV · QQ 音乐（同一歌手另一曲，1999）</a>', '');
    for (const lang of LANGS) {
      s.dict[lang].html['picks.leejunghyunwa.actions'] = s.dict[lang].html['picks.leejunghyunwa.actions'].replace(/<a class="pick-link pick-link-secondary" href="https:\/\/open\.spotify\.com\/album\/2DGCxLMvM06pMkTOEsx3x6"[^>]*>[^<]*<\/a>/, '');
      if (s.pages[lang]) s.pages[lang] = s.pages[lang].replace(/<a class="pick-link pick-link-secondary" href="https:\/\/open\.spotify\.com\/album\/2DGCxLMvM06pMkTOEsx3x6"[^>]*>[^<]*<\/a>/, '');
    }
  } },
  { name: 'Lee Jung-hyun side-track resurrected as a separate card', mutate: s => {
    const move = t => t.replace('<div class="pick-actions" data-i18n="picks.leejunghyunwa.actions">', '<article class="pick-card"><p class="pick-card-label" data-i18n="picks.leejunghyunchange.label">韩国音乐 · 1999</p><div class="pick-actions" data-i18n="picks.leejunghyunchange.actions">');
    s.source = move(s.source);
    for (const lang of LANGS) if (s.pages[lang]) s.pages[lang] = move(s.pages[lang]);
  } },
  { name: 'J.Fla note dropped the original Ed Sheeran credit', mutate: s => {
    s.source = s.source.replace('原版是 Ed Sheeran（艾德·希兰）。', '');
    for (const lang of LANGS) {
      s.dict[lang].html['picks.jflaoshape.note'] = s.dict[lang].html['picks.jflaoshape.note'].replace(/Original by Ed Sheeran\.|原曲は Ed Sheeran。|원곡은 Ed Sheeran\./, '');
      if (s.pages[lang]) s.pages[lang] = s.pages[lang].replace(/Original by Ed Sheeran\.|原曲は Ed Sheeran。|원곡은 Ed Sheeran\./, '');
    }
  } },
  { name: 'J.Fla foreign note smuggled the Chinese name back in', mutate: s => {
    s.dict.en.html['picks.jflaoshape.note'] = s.dict.en.html['picks.jflaoshape.note'].replace('Original by Ed Sheeran.', 'Original by Ed Sheeran（艾德·希兰）.');
    s.pages.en = s.pages.en.replace('Original by Ed Sheeran.', 'Original by Ed Sheeran（艾德·希兰）.');
  } },

  { name: 'sim friend link desc left untranslated in English', mutate: s => {
    s.dict.en.html['friendLinks.sim.desc'] = '—— 隧道大巴起火逃生决策模拟：90 秒硬死线，突发事件会改写主线，四国语言';
    s.pages.en = s.pages.en.replace('— A 90-second escape sim: events branch the main line, four languages',
      '—— 隧道大巴起火逃生决策模拟：90 秒硬死线，突发事件会改写主线，四国语言');
  } },
  /* 2026-12-06 站长截图反馈 */
  { name: 'Rooftop why label colon re-added', mutate: s => {
    s.source = s.source.replace('<strong>为什么推荐</strong>这首歌', '<strong>为什么推荐</strong>：这首歌');
  } },
  { name: 'aivideo YouTube reverted to old video ID', mutate: s => {
    s.source = s.source.replace('https://youtu.be/Xs4nzxrSVgA', 'https://youtu.be/VLhBeXzLmM8');
  } },
  { name: 'GTA / AI card image shrink removed', mutate: s => {
    s.css = s.css.replace(/\.gta-army-card\s+\.pick-image-poster,\s*\.ai-video-card\s+\.pick-image-poster\s*\{[^}]*width:\s*min\(360px,\s*100%\)/, '');
  } },
  { name: 'AI video card moved back into mobile games area', mutate: s => {
    const move = (html) => {
      const m = html.match(/<article class="pick-card ai-video-card">[\s\S]*?<\/article>/);
      if (!m) return html;
      const out = html.replace(m[0], '');
      const at = out.indexOf('id="picks-mobile-games"');
      return at < 0 ? out : out.slice(0, at) + m[0] + '\n      ' + out.slice(at);
    };
    s.source = move(s.source);
    for (const l of LANGS) s.pages[l] = move(s.pages[l]);
  } },
  /* 2026-12-07 全卡推荐理由：删中文段落 / 外文标签回中文 / 删外文键，三条都必须判红。 */
  { name: 'music card why paragraph removed from Chinese source', mutate: s => {
    s.source = s.source.replace(/<p class="pick-why" data-i18n="picks\.catallena\.why">[\s\S]*?<\/p>/, '');
  } },
  { name: 'English why label reverted to Chinese', mutate: s => {
    const key = 'picks.waxsubway.why';
    s.dict.en.html[key] = s.dict.en.html[key].replace('<strong>Why I recommend it</strong>', '<strong>为什么推荐</strong>');
    s.pages.en = s.pages.en.replace(/<p class="pick-why" data-i18n="picks\.waxsubway\.why">[\s\S]*?<\/p>/,
      '<p class="pick-why" data-i18n="picks.waxsubway.why">' + s.dict.en.html[key] + '</p>');
  } },
  { name: 'Japanese why key deleted from dictionary and page', mutate: s => {
    delete s.dict.ja.html['picks.melon.why'];
    s.pages.ja = s.pages.ja.replace(/<p class="pick-why" data-i18n="picks\.melon\.why">[\s\S]*?<\/p>/, '');
  } },
  /* 2026-12-10 两部政治题材电影卡：标签 / Netflix 地区 / 盗版链接三条注入必须判红。 */
  { name: 'political film label lost its 政治 tag', mutate: s => {
    s.source = s.source.replace('<p class="pick-card-label" data-i18n="picks.taxidriver.label">电影 · 2017 · 政治</p>',
      '<p class="pick-card-label" data-i18n="picks.taxidriver.label">电影 · 2017</p>');
    s.dict.en.html['picks.taxidriver.label'] = 'Film · 2017';
    s.pages.en = s.pages.en.replace('Film · 2017 · Politics', 'Film · 2017');
  } },
  { name: 'A Taxi Driver Japanese Netflix title drifted', mutate: s => {
    mutateCardNote(s, 'ja', 'taxidriver', '80200945', '80200946');
  } },
  { name: 'The Attorney Chinese card reintroduced ncat30 pirate link', mutate: s => {
    s.source = s.source.replace('data-i18n="picks.theattorney.actions">',
      'data-i18n="picks.theattorney.actions"><a href="https://www.ncat30.com/detail/28192.html">盗版</a>');
  } },
  /* 2026-12-16：《出租车司机》Prime Video 串回《哦！文姬》gti 必须判红 */
  { name: 'A Taxi Driver zh card/film gti drifted to Oh! My Gran', mutate: s => {
    s.source = s.source.split('amzn1.dv.gti.12b18190-a046-7ce5-2005-7a0dd263ec4a').join('amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72');
  } },
  { name: 'A Taxi Driver foreign film.watchLinks gti drifted to Oh! My Gran', mutate: s => {
    for (const lang of LANGS) {
      s.dict[lang].html['film.watchLinks'] = (s.dict[lang].html['film.watchLinks'] || '')
        .split('amzn1.dv.gti.12b18190-a046-7ce5-2005-7a0dd263ec4a').join('amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72');
      s.pages[lang] = (s.pages[lang] || '')
        .split('amzn1.dv.gti.12b18190-a046-7ce5-2005-7a0dd263ec4a').join('amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72');
    }
  } },

  /* 2026-12-24：《采访》标准电影卡不得被删、Netflix ID 不得漂移、国别备注不得抹、独立区块不得回潮 */
  { name: 'The Interview standard card removed from drama grid', mutate: s => {
    s.source = s.source.replace(/<article class="pick-card">\s*<p class="pick-card-label" data-i18n="picks\.theinterview\.label">[\s\S]*?<\/article>\s*/, '');
  } },
  { name: 'The Interview note lost US-not-Korea disclaimer', mutate: s => {
    s.source = s.source.replace('这是美国电影，不是南韩', '这是韩国电影');
    s.dict.en.html['picks.theinterview.note'] = s.dict.en.html['picks.theinterview.note']
      .replace('American film, not a South Korean one', 'South Korean film');
    s.pages.en = s.pages.en.replace('American film, not a South Korean one', 'South Korean film');
  } },
  { name: 'The Interview netflix.com deep link reintroduced', mutate: s => {
    const nfBtn = '<a class="pick-link pick-link-sub" href="https://www.netflix.com/title/70305895'
      + '" target="_blank" rel="noopener noreferrer">Watch on Netflix (subscription)</a>';
    s.dict.en.html['picks.theinterview.actions'] = nfBtn + s.dict.en.html['picks.theinterview.actions'];
    s.pages.en = s.pages.en.replace('data-i18n="picks.theinterview.actions">',
      'data-i18n="picks.theinterview.actions">' + nfBtn);
  } },
  { name: 'The Interview lost red AFF note', mutate: s => {
    s.source = s.source.replace(DRAMA_NOTE.zh, '自创红字，不讲规矩。');
    s.dict.en.html['picks.theinterview.actions'] = s.dict.en.html['picks.theinterview.actions']
      .replace(DRAMA_NOTE.en, 'Self-written note, no AFF.');
    s.pages.en = s.pages.en.replace(DRAMA_NOTE.en, 'Self-written note, no AFF.');
  } },
  { name: 'The Interview US subscription drifted to Netflix', mutate: s => {
    s.dict.en.html['picks.theinterview.actions'] = s.dict.en.html['picks.theinterview.actions']
      .replace(THE_INTERVIEW_PRIME_US, 'https://www.netflix.com/title/70305895');
    s.pages.en = s.pages.en.replace(THE_INTERVIEW_PRIME_US, 'https://www.netflix.com/title/70305895');
  } },
  { name: 'The Interview JP subscription drifted to Netflix', mutate: s => {
    s.dict.ja.html['picks.theinterview.actions'] = s.dict.ja.html['picks.theinterview.actions']
      .replace(THE_INTERVIEW_SONY_JP, 'https://www.netflix.com/title/70305895');
    s.pages.ja = s.pages.ja.replace(THE_INTERVIEW_SONY_JP, 'https://www.netflix.com/title/70305895');
  } },
  { name: 'The Interview KR note lost Sony Pictures Korea statement', mutate: s => {
    s.dict.ko.html['picks.theinterview.note'] = s.dict.ko.html['picks.theinterview.note']
      .replace(THE_INTERVIEW_KR_NOTE, '');
    s.pages.ko = s.pages.ko.replace(THE_INTERVIEW_KR_NOTE, '');
  } },
  { name: 'The Interview KR note lost balloon / legal-option commentary', mutate: s => {
    s.dict.ko.html['picks.theinterview.note'] = s.dict.ko.html['picks.theinterview.note']
      .replace(THE_INTERVIEW_KR_NOTE_2, '');
    s.pages.ko = s.pages.ko.replace(THE_INTERVIEW_KR_NOTE_2, '');
  } },
  { name: 'The Interview pirate download link injected into KO card', mutate: s => {
    const pirate = '<a class="pick-link" href="https://thepiratebay.org/search/The%20Interview">무료 다운로드</a>';
    s.dict.ko.html['picks.theinterview.actions'] = s.dict.ko.html['picks.theinterview.actions'] + pirate;
    s.pages.ko = s.pages.ko.replace('data-i18n="picks.theinterview.actions">',
      'data-i18n="picks.theinterview.actions">' + pirate);
  } },
  { name: 'picks-exception solo block reintroduced', mutate: s => {
    s.source = s.source.replace('      <p class="archive-teaser picks-film-teaser reveal">',
      '      <p class="picks-subhead picks-subhead-platform" id="picks-exception">不是韩国的 · 一个例外</p>\n      <p class="archive-teaser picks-film-teaser reveal">');
  } },

  /* 2026-12-07 Service Worker 四语缓存 */
  { name: 'sw.js deleted from site root', mutate: s => { s.sw = ''; } },
  { name: 'Service Worker fetch handler removed', mutate: s => {
    s.sw = s.sw.replace("self.addEventListener('fetch'", "self.addEventListener('xfetch'");
  } },
  { name: 'network-first downgraded to cache-first', mutate: s => {
    s.sw = s.sw.replace("revalidate(request).then((res) => res || caches.match(request) || caches.match('./'))", 'caches.match(request)');
  } },
  { name: 'precache list lost foreign pages', mutate: s => {
    s.sw = s.sw.replace("'./en/', './ja/', './ko/',", "''");
  } },
  { name: 'English page SW register path reverted to root', mutate: s => {
    s.pages.en = s.pages.en.replace('src="../assets/sw-register.js"', 'src="assets/sw-register.js"');
  } },
  { name: 'sw-register.js lost script-relative URL', mutate: s => {
    s.swRegister = s.swRegister.replace("new URL('../sw.js', swRegisterScript", "new URL('../sw.js', location.href");
  } },

];
/* 故障注入用：只改某张卡某个节点的文案（dict 与生成页同时改，避免只改一半）。 */
function mutateNodeText(st, lang, slug, key, find, repl) {
  const full = 'picks.' + slug + '.' + key;
  const re = new RegExp('(data-i18n="' + full.replace(/\./g, '\\.') + '">)([\\s\\S]*?)</' + (key === 'actions' ? 'div' : 'p') + '>');
  const swap = (html) => html.replace(re, (m, a, inner) => a + inner.split(find).join(repl) + (key === 'actions' ? '</div>' : '</p>'));
  if (lang === 'zh') { st.source = swap(st.source); return; }
  if (st.dict[lang].html[full]) st.dict[lang].html[full] = st.dict[lang].html[full].split(find).join(repl);
  st.pages[lang] = swap(st.pages[lang]);
}
/* 故障注入用：只改某张卡 actions 里的片段（dict 与生成页同时改，避免只改一半）。 */
function mutateCardNote(st, lang, slug, find, repl) {
  const key = 'picks.' + slug + '.actions';
  if (lang !== 'zh') {
    st.dict[lang].html[key] = st.dict[lang].html[key].split(find).join(repl);
    const re = new RegExp('(data-i18n="picks\\.' + slug + '\\.actions">)([\\s\\S]*?)</div>');
    st.pages[lang] = st.pages[lang].replace(re, (m, a, inner) => a + inner.split(find).join(repl) + '</div>');
  } else {
    const re = new RegExp('(data-i18n="picks\\.' + slug + '\\.actions">)([\\s\\S]*?)</div>');
    st.source = st.source.replace(re, (m, a, inner) => a + inner.split(find).join(repl) + '</div>');
  }
}
let caught = 0;
for (const fault of faults) {
  const broken = clone(state);
  fault.mutate(broken);
  const errs = verify(broken);
  if (errs.length > 0) caught += 1;
  else console.error('  ! self-test missed: ' + fault.name);
}
console.log('SELF-TEST ' + caught + '/' + faults.length + ' injected faults rejected');
if (caught !== faults.length) process.exit(1);
