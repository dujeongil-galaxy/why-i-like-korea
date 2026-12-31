> 语言：**中文** · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)
> **README 同步规则（2026-12-05 新增，长期有效）**：中文 README 一旦更新，其他语言 README（English / 日本語 / 한국어）必须同步翻译并更新；不允许只改中文源文、让译文停在旧版本。
> **CI 推送规则（2026-12-07 新增，长期有效）**：每次推送前必须先在本地跑一遍全量校验、确认所有 CI 检查项全绿，全绿才准推送；禁止推完再补验、等 CI 红了再修——「推完才出问题」会不断触发邮件告警。README 改动也要四语同步后再推。

# 哈韩的一个理由 - Nice Korea

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> **推送硬规则（机器强制，2026-12-07 定）**：本机 `.git/hooks/pre-push` 已装好，推送时自动跑全量校验；任一校验项判红，push 直接被拒——这不是靠自觉，是钩子拦截。禁止用 `--no-verify` 绕过，禁止推完再补验。

> 不是因为舞台有多亮，是因为街角那只猫，有人给它留了一碗水。

一个关于「喜欢一个地方，能不能说出一个像样的理由」的网站。缘起是一条抖音分享：

> 「希望很多猫咪都生长在韩国吧」 #这个世界不能没有小猫 #韩国 #善意 #正能量

## 四种语言，四个独立网址

| 语言 | 网址 |
| --- | --- |
| 中文（源文案） | https://dujeongil-galaxy.github.io/why-i-like-korea/ |
| English | https://dujeongil-galaxy.github.io/why-i-like-korea/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/why-i-like-korea/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/why-i-like-korea/ko/ |

每页右上角可切换语言，当前语言高亮；窄屏自动改为短标签（`CN / EN / JA / KR`）——四个一律是两字母大写拉丁地区缩写，不用「中」「日」「韓」这类单字汉字，也不混简繁。短标签带 `aria-hidden`，语言全名以视觉隐藏方式保留给读屏软件。四个页面各有自己的 `hreflang`、`canonical` 与 `og:url`，都是**完整翻译后的静态 HTML**——关掉 JavaScript 也能正常阅读，方便单独分享与收录。

## SEO

- **title / description 关键词前置、金句后置**，四语各自本地化。核心长尾：中文「为什么喜欢韩国」、英文 `Why I Like Korea`、日文「韓国が好きな理由」、韩文「한국을 좋아하는 이유」。
- **每语一段 JSON-LD**（`WebSite`）：`inLanguage` / `url` / `keywords` 各自本地化，不混语言。
- **`sitemap.xml`** 收录四语 + `hreflang`（含 `x-default`），`robots.txt` 指向它；四页 head 均有 `<link rel="sitemap">`。
- 2026-12-04 仓库改名 `why-i-like-korea`，域名后缀与四语 canonical / og:url / hreflang 同步；旧 slug 回潮由校验注入拦截。
- 是否进入 AI 摘要由搜索引擎决定，站内只负责把结构化数据、关键词和入口做扎实。

**中文原文没有删除、也没有复制成第二份**：`index.html` 是唯一中文源文案，中文页仍是默认首页。

## 这一页在说什么

四个理由，一条底线：

1. 善意落在细节里 —— 一个碗、一只没被清走的纸箱、一次弯腰。
2. 看它怎么对待最弱小的那一个 —— 猫是一把很轻的尺，却称得出很重的东西。
3. **喜欢不是免检** —— 喜欢不等于替一切辩护，也不等于把一个真实的国家想象成精修图。保留判断，才叫「有理由」。
4. 把喜欢带回自己身边 —— 一碗干净的水、不弃养、领养代替购买。

页面还有两个小互动：「给小猫留一盏灯」和「写下你自己的理由」卡片生成器。它们在四种语言里都是本地化文案。

## 附页：一页差点找不到的旧报

放在「延伸阅读」之后、页脚之前，像夹在书末的一张剪报，**不属于上面四条理由**。「延伸阅读」末尾有一行站内链接引过去。

这张剪报由**站长本人发给 AI**，图片 `assets/clipping-hkcd.jpg` 原样保留（未修改，标注来源与版权），页面只写清这一屏能确认的范围：截图止于标题、未包含正文、图上没有明确发布日期。另附三条同题公开报道存档链接，仅作线索；页面逐条标注了 2026-11-13 的可访问状态（人民网、山西新闻网已失效，仅凤凰网仍可正常阅读），失效链接不删除、保留作线索。四种语言的文字都不复述标题、不评价事件、不替它下结论，并明确声明「不核实其中细节、不为其表述背书、也不代表任何立场」。附页引言四语统一写清归属链是「站长 → AI」（`站长给 AI 的` / `gave this screenshot to the AI` / `AI に渡した` / `AI에게 건넨`），不用第一人称「我」——网页不是站长本人在说话。

## 内容边界（重要）

- 本站是个人观点页：不引未经核实的数据，不写「某国人都如何」的全称判断，也不代表任何机构；「延伸阅读」只列公开链接、仅作线索，不核查不背书。
- 四语导航「站长推荐」挂「看韩剧 / 听K-pop / 玩游戏」三项；推荐按年份倒序，每条必须有本地预览图与来源说明，正版渠道按区实查后再挂（中文港区 aff、美区 Prime、日 / 韩 YouTube，订阅制只挂查得到的非 Netflix 平台），不挂盗版链接。
- **排序写死规则（2026-12-07 站长定，长期有效）**：剧集 / 音乐 / 端游 / 手游四区一律按发行（上映）时间降序，精确到日；新卡必须先按日期插到正确位置，再把 slug 同步进 `scripts/verify-i18n.mjs` 的 `SORT_RULES[区].order / year / date`。分区内每张卡都必须在 order 里，漏加、错位、缺年、年份倒挂一律判红；四语页面同步重排，不允许只改中文源页。
- **推荐理由写死规则（2026-12-07 站长定，长期有效）**：K-pop 区每张卡（含平台卡与 AI 视频卡）都必须有独立的「为什么推荐」段落；中文源页写 `.pick-why`，英/日/韩各自翻译并保留本地标签。新增卡必须同步进 `scripts/verify-i18n.mjs` 的 `WHY_SLUGS` 白名单，漏写、缺键、标签没翻译、中文标签泄漏一律判红。
- 音乐区按区挂链接：中文优先 QQ 音乐、失效则退网易云；没有可挂的 MV 就挂大陆单曲页（听歌），不直挂 YouTube；外文默认挂 YouTube，站长明确指定 Spotify 的曲目（李贞贤《와》《바꿔》）走 Spotify 专辑；游戏区含端游 / 手游 / 链游 / 加速器 / 韩综，链游附风险提示。**换 YouTube 链接必须同步换封面、标题、描述、日期、时长（2026-12-07 站长定，长期有效）**：以视频本体的 oEmbed / 上传页为准，封面必须与新链接同一支视频；旧歌名、旧封面文件名、旧日期回潮一律判红，AI 视频卡同样适用。
- **同一歌手不拆卡（2026-12-07 站长定，长期有效）**：参考 BOL4《给你宇宙》卡，一个歌手只开一张卡，主推曲挂 featured 按钮，同歌手其他曲降为 `pick-link-secondary` 附加按钮并在备注写明「与本卡不是同一首歌」；校验锁定附加按钮存在与回潮。同一游戏/作品的宣传 MV 也不单独开卡（2026-12-07 站长定）：朴振英《旅游大亨之歌》MV 融合进《旅游大亨》游戏卡，作为 `pick-link-secondary` 附加按钮挂在商店按钮之后；旧独立卡与旧封面一律判红。同日补录李贞贤《와（Wa）》主卡（《바꿔》为同卡附加按钮，中文 QQ 音乐 MV / 外文 Spotify 专辑）与 J.Fla《Shape Of You》翻唱卡（中文 QQ 音乐 / 外文 YouTube）；翻唱卡只在备注写原唱 Ed Sheeran，中文写全名、外文只留 Ed Sheeran。年龄门槛按钮改成无 `href` 的 `<button>`，目标地址放 `data-age-href`，避免状态栏暴露链接；日期下拉按年份与月份重建：2 月按年份算天数，平年 28 天、闰年 29 天（不是每年都只有 28 号），只有 30/31 永不出现；4/6/9/11 月 30 天，其余 31 天，提交时再校验一次。站点根 `sw.js` 预缓存四语页面与 CSS/JS/图片；HTML/CSS/JS 走 stale-while-revalidate，刷新直接命中缓存、后台静默更新，图片走 cache-first 不重复下载，断网也能刷新。注册脚本 `assets/sw-register.js` 从自身 URL 推导 SW 路径，构建脚本给外文页自动加 `../`，禁止在页面写死路径。同名文件内容变更必须 bump `sw.js` 的 `CACHE` 版本号并同步 `verify-i18n.mjs` 断言，否则访客拿到旧缓存。
- 2026-12-06 新增 N.Flying《Rooftop（옥탑방，屋塔房）》卡：中文页引网易云单曲页，外文页引 1theK 官方 MV；2026-12-07 新增 ZICO《아무노래（Any song）》卡：中文页挂展开后的 QQ 音乐官方 MV 落地页，外文页挂 1theK 官方 YouTube。两张卡都必须带独立的「为什么推荐」段落和本地缩略图，四语同步生成。
- 第 03 条四语一致写明「喜欢不是免检」；附页剪报是记忆存档、不是论据；专题报道是独立中文单页。抖音国际名统一写 TikTok，不回退 Douyin。

细则全文（含按区购买按钮逐条口径、四语言按区查询流程、校验脚本完整说明、记账明细原文）见 **[README-细则.md](./README-细则.md)**。

## 文件结构

```
index.html                    唯一中文源文案（含 data-i18n 钩子、语言切换器、hreflang）
en/index.html                 英文静态页（脚本生成，勿手改）
ja/index.html                 日文静态页（脚本生成，勿手改）
ko/index.html                 韩文静态页（脚本生成，勿手改）
report/minty/index.html       中文专题报道：Minty／《You Do》／年龄风波（独立单页，暂不翻译）
report/bolbbalgan4/index.html    中文专题报道：脸红的思春期／2019 年成员变动（独立单页，暂不翻译，引用 YouTube 来源）
.githooks/pre-commit          提交身份检查：拦截旧号邮箱 dujeongil@users.noreply.github.com
HASH-MAP.md                   2026-11-26 历史重写的旧→新提交对照
README-细则.md               内容边界与推荐规则全文归档（README 只留摘要）
assets/styles.css             样式、响应式、语言字体栈、暗色模式、动效降级
assets/i18n.js                en/ja/ko 译文 + 四语属性 / 运行时文案
assets/app.js                 滚动淡入 / 点灯计数 / 理由卡片 / 复制
assets/clipping-hkcd.jpg      附页剪报（站长发给 AI，原样未修改）
favicon.svg                   猫爪图标
sitemap.xml                   四语地址 + hreflang（x-default 指中文）
robots.txt                    允许抓取并指向 sitemap.xml
scripts/build-i18n.mjs        由 index.html + 字典生成三张语言页
scripts/verify-i18n.mjs       四语一致性 / 推荐区按区链接 / 音乐区按区通道 / 导航菜单 / SEO / JSON-LD / sitemap / 极窄屏防溢出等断言与故障注入自检（完整清单见 README-细则.md）
.nojekyll                     让 GitHub Pages 跳过 Jekyll
CHANGELOG.md / PITFALLS.md    改动记账与踩坑记录
```

## 改文案之后怎么做

中文只改 `index.html`，其他语言只改 `assets/i18n.js`，**不要直接编辑 `en/`、`ja/`、`ko/` 里的 HTML**（它们会被覆盖）：

```bash
node scripts/build-i18n.mjs     # 重新生成三张语言页
node scripts/verify-i18n.mjs    # 校验；内含故意造错的自检，必须 594/594 判红
```

校验会检查四语 key 是否齐全（98 个节点 / 12 个属性）、中文是否被删、生成页是否与字典逐字一致、资源路径 / 语言切换链接 / canonical 是否正确，附页章节、边界声明、剪报图片归属措辞、三条存档链接及其状态标记在四语里是否都在，以及 SEO 关键词、四语 JSON-LD 的语言/地址、sitemap 四语入口与 robots 指向。

**线上验收排障（2026-12-07 站长确认，长期有效）**：本机 `curl` 访问 GitHub Pages / raw / API 返回 `http=000`、退出码 35，报 `CRYPT_E_NO_REVOCATION_CHECK`，是 schannel 证书吊销检查失败叠加 DNS 把 GitHub 域名解析到回环地址，**不代表线上没发布**。遇到 000 先用 PowerShell `Invoke-WebRequest -UseBasicParsing` 或 Edge 无头浏览器复测，确认 HTTP 200 且线上页面与本地生成文件逐字节一致后再下结论；不得凭 curl 的 000 判定线上失败。

## 提交身份（每个 clone 设一次）

2026-11-25 有 15 条提交用了旧式 noreply 地址 `dujeongil@users.noreply.github.com`，GitHub 会把它映射到十年没用的 `dujeongil` 账户，贡献页因此多出一个名字。仓库现在带一个 pre-commit 钩子，邮箱不对直接拦下：

```bash
git config --local user.email "dujeongil-galaxy@users.noreply.github.com"
git config --local core.hooksPath .githooks
```

更稳的写法是 GitHub 设置里带数字 ID 的 noreply。旧号那 15 条已于 2026-11-26 重写历史归到新号，哈希对照见 [HASH-MAP.md](HASH-MAP.md)。

## 本地预览

所有资源都是相对路径，中文页直接双击 `index.html` 就能看；语言页也可以直接打开对应文件。若想完整模拟线上子路径：

```bash
python -m http.server 8000
# http://localhost:8000/  ·  /en/  ·  /ja/  ·  /ko/
```

## 技术与部署

- 纯静态 HTML / CSS / JS，**无第三方库、无网络请求、无埋点**（构建脚本只在开发时跑）。
- 「留一盏灯」的计数只写在访问者自己的 `localStorage`，不上传，且页面已明确说明这一点。
- 用户输入用 `textContent` 渲染，不进 `innerHTML`；字典里的 HTML 片段是人工维护的可信内容，校验脚本会拦截可执行标记。
- 支持响应式、键盘焦点、跳转正文、`prefers-reduced-motion` 与系统暗色模式。
- GitHub Pages 从 **main 分支 / 根目录** 发布；四个入口一次推送全部更新。

## 记账

改动与真实提交号见 [CHANGELOG.md](CHANGELOG.md)，踩过的坑见 [PITFALLS.md](PITFALLS.md)。

最近一笔（`65a919f`）：《采访》韩版备注续加「有钱无处买 / 气球送片 / 只挡住正版」评论，仅对该段精确豁免 DPRK 禁词；仍不挂盗版，缓存 v47、校验全绿。详见 [CHANGELOG.md](./CHANGELOG.md)。
文案纪律（2026-12-26 站长定）：站长给要点要求整合时，页面文案须自行组织，禁止逐字复制粘贴原话；只有明确交付定稿/一字不动时才照抄，改写不得增减事实与立场，多语同步并加校验红线。

## 友链

同一账号下的其他项目（有 GitHub Pages 的挂网页，没网页的挂仓库页），按建站时间从旧到新排列。

### 教程 · 工具 · 理财

- [投资理财五个公式笔记](https://github.com/dujeongil-galaxy/investment-formulas/blob/main/formulas.md)
- [Git 与 GitHub 中文教程](https://github.com/dujeongil-galaxy/git-github-tutorial)
- [Visa / Mastercard 多币种余额账本](https://dujeongil-galaxy.github.io/visa-mastercard-balance-ledger/)
- [Android 每日打卡提醒](https://github.com/dujeongil-galaxy/android-daily-checkin-reminder)
- [计算机网络入门教程](https://dujeongil-galaxy.github.io/computer-network-beginner-guide/)
- [Windows 安装原理](https://dujeongil-galaxy.github.io/windows-install-principle/)
- [hosts 文件科普](https://dujeongil-galaxy.github.io/hosts-file-explained/)

### 安全 · 维权 · 应急

- [隧道火灾怎么逃生](https://dujeongil-galaxy.github.io/tunnel-fire-escape/)
- [隧道 · 九十秒](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)
- [12321 投诉骚扰电话指南](https://dujeongil-galaxy.github.io/12321-complaint-guide/)
- [南京 2·23 高层火灾复盘](https://dujeongil-galaxy.github.io/nanjing-223-highrise-fire/)
- [车主年检维权指南](https://dujeongil-galaxy.github.io/baoli-nianjian-weiquan/)
- [手机被盗应急指南](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/)
- [职业学校学生权益保护指南](https://dujeongil-galaxy.github.io/vocational-student-rights/)

### 社会事件 · 公共议题

- [莆田系医院名单查询](https://dujeongil-galaxy.github.io/putian-hospital-list/)
- [螃蟹有痛觉吗？](https://dujeongil-galaxy.github.io/crab-pain/)
- [两起恶性事件记录](https://dujeongil-galaxy.github.io/jp-attacks/)
- [戒网瘾学校之后](https://dujeongil-galaxy.github.io/internet-addiction-camps/)
- [师生冲突对比](https://dujeongil-galaxy.github.io/teacher-student-conflict-cases/)
- [家庭教育 · Switch 退货话题讨论](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/)
- [家庭教育 · 女儿勇敢自信话题](https://dujeongil-galaxy.github.io/daughter-brave-over-docile/)
- [吉首校园正当防卫案](https://dujeongil-galaxy.github.io/jishou-defense-case/)
- [医生该救谁](https://dujeongil-galaxy.github.io/doctor-and-the-accused/)
- [家庭教育 · 懂事孩子吃亏话题](https://dujeongil-galaxy.github.io/docile-kid-loses-out/)
- [深圳“网约车拒绝逆行”争议： 交警核查后的后续](https://dujeongil-galaxy.github.io/shenzhen-wrong-way-case/)
- [宗教治国与女性地位](https://dujeongil-galaxy.github.io/theocracy-and-women/)
- [HPV疫苗：家长签字拒绝后学校仍施压](https://dujeongil-galaxy.github.io/hpv-vaccine-school-pressure/)
- [致 你](https://dujeongil-galaxy.github.io/workbuddy-to-you-2026/)
- [05后女生的隐私与消费观](https://dujeongil-galaxy.github.io/privacy-and-consumption/)

### 数据 · 观察 · 随笔

- [车载 ETC 与 NOA 收费对比](https://dujeongil-galaxy.github.io/etc-fee-comparison/)
- [双休购 ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/)
- [婚恋数据溯源核查](https://dujeongil-galaxy.github.io/dating-data-factcheck/)
- [成都地铁 16 年](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/)

### 站点入口

- [站点首页](https://dujeongil-galaxy.github.io/) —— 同一账号下所有项目的入口
