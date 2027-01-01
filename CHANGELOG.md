## 2027-01-01 · f4afa8f · 《짜라빠빠》与《牛奶歌》消歧义，备注原版发行日期

- 站长要求「消歧义，同时备注原版发行日期」：两张卡的标题/正文/备注/日期行四语同步改写，明确「原版」与「站内链接版本」的关系，并标出原版发行日期。
- 《짜라빠빠》：标题由「艺人存疑」改为「정광태 原版（1985）」；正文写明原唱 정광태、原版 1985 年收录于《정광태 2집》、2012-12-11 鬼畜舞蹈视频再度翻红，且站内 QQ 音乐 MV 为 YJ Family 童声翻唱版、非原版；备注与日期行均标「原版发行日期：1985 年 / 原版发布于 1985 年」。顺手修掉韩文正文混入的繁体「演唱」。
- 《牛奶歌》：标题补「· 原版」；正文写明韩文正名 우유쏭（非误写 우유송）、原版 2005-06-11 最早收录于特别专辑《상상의 마법 7공주 율동나라》；备注与日期行标「原版发行日期：2005-06-11」，并点明区别于后来收录的《Princess Diary》。
- 四语字典 30 处替换（title/desc/why/note/releaseDate），`build-i18n.mjs` 重建 en/ja/ko（1281 nodes / 152 attrs）；`sw.js` v54 → v55（verify 两处 token 同步）；四个校验脚本全绿后提交。

## 2027-01-01 · 625e9f9 · 复核《짜라빠빠》与《牛奶歌》发行日（含歌名与排序修正）

- 站长要求「《짜라빠빠》和《牛奶歌》的发行日再核一遍」，确认两首此前保留年份的卡片均需修正。
- 《짜라빠빠》：原曲为 정광태《정광태 2집》1985 年（百度/抖音百科、NamuWiki 转引；Soundcharts 精确到 1985-06-05 仅单源，按原始首发日口径取年份）；站内「2012」实为 2012-12-11 鬼畜舞蹈视频在 YouTube 公开日，QQ 音乐 MV 为 YJ Family 童声翻唱版。按站长拍板改标签 `2012→1985`、日期行「发布于 1985 年」，正文保留「2012 年再度翻红」；卡片按发行日降序移到音乐区最末（`leejunghyunwa` 1999 之后）。
- 《牛奶歌》：韩文正名 **우유쏭**（站内原写 우유송），7공주 演唱，最早收录于 2005-06-11 特别专辑《상상의 마법 7공주 율동나라》（酷我音乐曲库与中文维基一致；后收录于 2005 年《Princess Diary》，该专辑各源日期 11-11 / 11-25 / 12-06 / 12-08 分歧）。标签 `2004→2005`，日期行「发布于 2005-06-11」，四语 title/desc/imageAlt 歌名同步改正，卡片移到 `luxury`（2006-02-28）与 `bulkot`（2004-03-26）之间。
- `MUSIC_DATE`、`SORT_RULES.music.order/year`、`RELEASE_DATE` 与四语字典同步；`sw.js` v53 → v54；四个校验脚本全绿后推送。

## 2027-01-01 · a3fd8f4 · 全站日期复核：修正 BESTie 误填 + 5 张补到精确日

- 站长截图圈出 SEO EVE 卡「发布于 2024 年」要求「继续，全站检查」。逐卡核对 118 张日期行 vs 正文显式日期 vs 年份标签 vs `RELEASE_DATE` 表，发现并修正 1 处真错误：**BESTie《연애의 조건》** 日期行错填为 Suit Dance 4K 版上传日 `2026-11-20`，实为 `2013-10-17`（与卡片正文及排序位置一致）。
- 另补 5 张到精确日：SEO EVE《마라탕후루》`2024-04-17`（注意正文的 `2024-08-13` 是另一首《쿵쿵따》）、Minty《Arcadia》`2019-09-28`、나하은《So Special》`2018-01-26`、KCM《죽도록 사랑해》`2010-06-25`、SNL Korea《GTA 국군》`2013-11-09`。最终 112 张精确到日、6 张仅年份（4 个链游平台按站长要求仅到年份；짜라빠빠 与牛奶歌版本/专辑归属存疑，保留 2012 / 2004 年）。
- 正文里其余 6 处「发行/上线日」与日期行不同均为关联作品（副按钮另一首歌、游戏全球服、游戏 OST），非本卡首发日，已逐条核实无需改动。
- 四语字典 18 键与 `RELEASE_DATE` 同步，`sw.js` v52 → v53；四个校验脚本全绿后推送。

## 2027-01-01 · b08793e · 全站 118 张卡补首发日期行（四语同步）

- 站长先要求核实独岛视频上线时间：YouTube 官方页韩/英两版 `publishDate` / `dateText` 均为 **2025-11-08**（`AheUe-8-sDY`，无首播/直播标记），与站内 `MUSIC_DATE.dokdo` 一致，随后同意「做全站，无论视频、音乐还是游戏」，并补充「链游平台给到上线于哪一年即可」。
- 口径：原始首发日，查不到精确到日的退到年月/年份。覆盖 **118 张卡**：看韩剧/电影 22、听 K-pop 内容卡 74、端游 13、手游 4、链游平台 4（仅「上线于 YYYY 年」）、加速器区 SNL Korea 视频 1（仅年份）；1theK/MelOn 平台合卡与加速器工具卡不加日期。
- 联网核证：YouTube 官方页、Steam 商店 API、官方公告与维基/百科。典型如 Dokdo Korea 2025-11-08、剑星 2024-04-26（PS5 首发，非 Steam 2025-06-11）、永恒轮回 2020-10-14（抢先体验）、PUBG 2017-03-23、NIKKE 2022-11-04、棕色尘埃2 2023-06-22、모두의마블 2013-06-11、寄生虫 2019-05-30，均按原始首发日标注。
- 实现：每张卡末尾新增 `<p class="pick-release-date" data-i18n="picks.<slug>.releaseDate">`（中文「发布于 YYYY-MM-DD」/「上线于 YYYY 年」，en/ja/ko 按剧集·电影·音乐·游戏·平台分措辞，354 个三语字典键）；`assets/styles.css` 加 `.pick-release-date` 小字等宽样式；`verify-i18n.mjs` 新增 `RELEASE_DATE` 118 项表与四语日期行/数量断言；`sw.js` v51 → v52（verify 三处 token 同步）。
- 校验全绿后提交：`verify-i18n.mjs` VERIFY OK（1281 nodes / 152 attrs，含全部故障注入）、`verify-friendlinks.mjs` OK、`verify-friend-cards.mjs` OK · 8 pages、`verify-readme-i18n.mjs` VERIFY OK（5/5 故障注入）。

## 2027-01-01 · 8915ac6 · 独岛卡挪进常规音乐区（37 行歌词原样保留）

- 站长截图指令「甩普通音乐区吧，歌词不要删，特别注意」：把 `dokdo-card`（Dokdo Korea — 독도는 한국의 혼문）从 `#picks-kpop` grid 外独立卡整体搬进常规音乐网格，按发行日 2025-11-08 排在 bbongpop（2025-12-16）与 jangdanrabbit（2025-08-14）之间；四语页面同步变位。
- **歌词零改动**：整卡按字节原样搬移，`<details class="lyrics-block">` 8006 字节 / 37 行中韩对照歌词、Gemini 来源说明、默认折叠、末尾豆包差评块逐行 diff 为 0；AI 徽标、YouTube 原视频链接、360px 缩图 CSS 均不动。
- 校验同步（`verify-i18n.mjs`）：`SORT_RULES.music.order` 在 `bbongpop` 与 `jangdanrabbit` 之间插入 `dokdo`，`year.dokdo: 2025`、`MUSIC_DATE.dokdo: '2025-11-08'`；分区 `end` 标记从独岛卡改为平台合卡（`platform-duo-card`，因独岛卡已进网格，不能再当排序截断线）；独岛卡位置断言改为「在常规音乐区内、bbongpop 与 jangdanrabbit 之间」；「music cards not in release-date order」故障注入的截断标记同步改 `platform-duo-card`。
- `sw.js` `CACHE` v50 → v51（HTML 变更 bump 清旧页），verify 的 SW token 与故障注入字符串同步。
- 校验：`verify-i18n.mjs` VERIFY OK（1163 nodes / 152 attrs，含 37 行歌词、Gemini 文案、折叠默认、豆包差评与全部故障注入）、`verify-friendlinks.mjs` OK、`verify-friend-cards.mjs` OK · 8 pages、`verify-readme-i18n.mjs` VERIFY OK（5/5 故障注入）全绿后才提交。

## 2027-01-01 · 4481d79 · 1theK 与 MelOn 合并为左右结构平台合卡

- 站长截图反馈两张 K-POP 平台卡上下摞着「太乱了」：合并成一张 `platform-duo-card` 合卡（`picks.1thek.label` 做卡标签），卡内 `.platform-duo` 两栏——左 1theK「看」入口、右 MelOn「听」入口，各栏封面（platform-cover，360px 上限不变）+ 标题 + 描述 + 为什么推荐 + 按钮 + 备注。1theK 附页 `#1thek-note` 移到合卡之后（点「附页」按钮就地展开），仍锁在端游之前。
- CSS：`assets/styles.css` 新增 `.platform-duo`（宽屏 `1fr 1fr` 网格、gap 32px），`@media (max-width: 720px)` 收回单列。
- 字典：`picks.melon.label` 三语键随独立卡取消而删除（其余 melon 键原样复用，字典零新增）；`build-i18n.mjs` 重建 en/ja/ko（1163 nodes / 152 attrs）。
- 校验同步（`verify-i18n.mjs`）：① platform-cover 断言改为「合卡内须同时有两张 platform-cover 封面」；② MelOn 区块重写——合卡须在独岛卡之后、附页之前，附页在合卡之后、端游之前，合卡内 1theK 栏在左 MelOn 栏在右，MelOn 栏外链锁定 melon.com；③ K-pop 区「为什么推荐」普查改为按 slug 的 why 键直接提取（合卡内按 article 边界匹配会错抓 1theK 的 why）；④ 故障注入两条换新——MelOn 栏整栏删除判红、左右两栏对调（title 键互换）判红。`picks.melon.label` 从三语字典删除后 key-set 校验通过。
- `sw.js` `CACHE` v49 → v50（HTML/CSS 变更 bump 清旧页），verify 的 SW token 与故障注入字符串同步。
- 校验：`verify-i18n.mjs` VERIFY OK（1163 nodes / 152 attrs，含全部故障注入）、`verify-friendlinks.mjs` OK、`verify-friend-cards.mjs` OK · 8 pages、`verify-readme-i18n.mjs` VERIFY OK（5/5 故障注入）全绿后才提交。

## 2027-01-01 · 86750b1 · AI 视频卡挪进常规音乐区

- 站长指令「扔进常规音乐区」：`ai-video-card`（조선힙스터《도포자락 Flow》）原先是 grid 外独立卡（独岛卡之后、1theK 平台卡之前），现挪进 `#picks-kpop` 常规音乐网格，按发行日降序排在永卓（2026-09-15）与 한그루브（2026-04-08）之间（本曲 2026-04-28）。卡体 `ai-video-card` class 保留，360px 缩图 CSS 与 AI 徽标不受影响。
- 排序校验同步：`verify-i18n.mjs` 的 `SORT_RULES.music.order` 在 `youngtak` 与 `hangroove` 之间插入 `aivideo`，`year.aivideo: 2026`、`MUSIC_DATE.aivideo: '2026-04-28'`（`MUSIC_DATE_TEXT` 不动，避免逐字断言扩大面）。
- `sw.js` `CACHE` `why-i-like-korea-v48` → `v49`（HTML 变更 bump 清旧页），`verify-i18n.mjs` 的 SW token 与「SW cache bumped back to v11」故障注入字符串同步改 v49。
- 四语页面：`build-i18n.mjs` 重建 en/ja/ko（1164 translated nodes / 152 attrs），四语网格同步变位。
- 校验：`verify-i18n.mjs` VERIFY OK、`verify-friendlinks.mjs` OK、`verify-friend-cards.mjs` OK · 8 pages、`verify-readme-i18n.mjs` VERIFY OK（5/5 故障注入）全绿后才提交；推前复核一次。

## 2027-01-01 · 812a544 · 友链真源同步欠账修复：四语字典补键、友链块重渲、README 同构精简

- 背景：根仓友链自动同步（bb637c6 等）把社会类扩到 14 站、数据类 4 站后，本站校验欠账爆发：`verify-i18n.mjs` 13 项红（`fl_cat_note_4/14` 缺、`fl_cat_note_6/10` 残留、formulas 卡中文描述漏进译文页、README 超 140 行）+ `verify-readme-i18n.mjs` 6 项红（en/ja/ko README 缺友链段）。
- 字典：`assets/i18n.js` en/ja/ko 删 `fl_cat_note_6/10`、补 `fl_cat_note_4/14`，新增 `friendLinks.formulas.desc` 三语译文（1164 nodes / 152 attrs）。
- 友链块：按根仓 `gen-friendlinks.mjs` 渲染器（sync 同款逻辑）重渲四语友链块，formulas 卡 desc 补 data-i18n；根仓真源 `friendlinks.json` 同步登记 `i18nProfiles.why-i-like-korea.sites.investment-formulas.desc` 与 `readmeMaxLines: 140`（防同步再撑爆 README）。
- README：四语同构精简（文件结构摘要化、提交身份并入本地预览与部署节，SEO/附页压缩），en/ja/ko 末尾补四分类友链段；四份 README 16 节 / 37 链接 / 2 围栏 / 6 表行一致，中文 README 恰 140 行。
- 校验：`verify-i18n.mjs` VERIFY OK、`verify-readme-i18n.mjs` VERIFY OK（含 5/5 故障注入）、`verify-friend-cards.mjs` OK。

## 2027-01-01 · 8974c07 · 首页新增背景音乐《云华歌行》；年龄下拉补 2027

- 按站长要求给首页加 BGM：新增 `assets/yunhua-gexing-bgm.mp3`（洛天依 / 言和 / 网易阴阳师手游《云华歌行》）与 `assets/bgm.js` 单实例播放器（设计参照双休购首页 BGM：手机端左下角常驻悬浮按钮点一下开 / 关，桌面端不显示图标；期望状态存 `localStorage['korea-bgm']`，只有点按钮才写；pagehide 只暂停不改状态，pageshow / 标签页重新可见时恢复；被拦截时首个用户手势补播），`index.html` 挂 `<script src="assets/bgm.js?v=1" defer>`，`build-i18n.mjs` 重建 en/ja/ko 自动带 `../` 前缀；`bgm.js` 按 `location.pathname` 判定 `/en|ja|ko/` 取 `../assets/yunhua-gexing-bgm.mp3`，aria-label 按 `<html lang>` 四语切换。
- 跨年续期：四个年龄弹窗的年份下拉止于 2026，`verify-i18n.mjs` 按当前年份（2027）断言导致 `zh/en/ja/ko` 全红；在 `index.html` 四处 `<option value="2026">` 后补 `2027` 并重建三语页。
- `sw.js` `CACHE` 由 `why-i-like-korea-v47` 升到 `why-i-like-korea-v48`（HTML 变更须 bump 清旧页），`verify-i18n.mjs` 的 SW token 与故障注入字符串同步改 v48。
- 校验：`build-i18n.mjs` 重建、`verify-i18n.mjs` VERIFY OK（1163 nodes / 152 attrs）、`verify-friend-cards.mjs`、`verify-readme-i18n.mjs` 全绿。

## 2026-12-25 · 65a919f · 《采访》韩版备注追加「气球送片 / 韩国观众合法选片权」评论

- 站长要求在上一轮韩文备注下面直接追加以下原文（逐字照录）：
  > - 한국 관객이 돈 내고 정식으로 사서 보려고 해도: 살 곳이 없다.
  > - 북한 주민이 보려고 하면: 풍선이 집 앞까지 배달해 준다. 전단은 덤이다.
  > - 소니픽처스코리아는 이를 두고 ‘남북 관계를 고려한 결정’이라고 했다.
  > 그 ‘고려’는 개뿔이었다. 영화는 어차피 풍선을 타고 북으로 날아갔고, 한국 관객은 어차피 불법 복제본밖에 볼 수 없게 됐다. 소니픽처스코리아가 유일하게 막아낸 것은 한국 관객이 돈 내고 정식으로 사서 볼 길뿐이었다.
- 落地：`assets/i18n.js` `ko` 的 `picks.theinterview.note` 以 `<br>` 追加于上一段备注之后，`build-i18n.mjs` 重生成 `ko/index.html`；`verify-i18n.mjs` 新增 `THE_INTERVIEW_KR_NOTE_2` 逐字锁与 1 条故障注入（删该段须判红），并在 `FORBIDDEN_DPRK` 全局断言中**仅对本段精确文本**豁免「북한」，其余页面/其余位置禁令不动；`sw.js` CACHE v46→v47（两处 token 同步）。仍不挂任何盗版链接。
- 校验：`VERIFY OK · 1164 nodes / 152 attrs`、`SELF-TEST 664/664`、`FRIENDLINKS OK`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`。踩坑见 [PITFALLS.md](PITFALLS.md) 第 175 条。

## 2026-12-25 · 3735223 · 《采访》韩版补 Sony Pictures Korea 未正式上映备注，四语加防 DMCA 盗版闸门

- 站长确认「南韩不上架这部电影」属实后定：「不挂盗版，防止 DCMA 投诉」，并指定韩文备注原文：`소니픽처스코리아는 ‘남북 관계를 고려했다’는 이유로 이 영화를 한국에서 정식 개봉하지 않았다. 남북 관계는 그렇게 배려하면서, 정작 한국 관객이 합법적으로 볼 선택권은 배려하지 않은 것이다. 부끄러운 줄 알아야 한다. JustWatch, Google Play, YouTube, wavve, TVING, Watcha, Coupang Play, iTunes(KR)를 확인했으나, 한국에서 이용할 수 있는 정식 시청 경로는 확인되지 않았다.`
- 落地：`assets/i18n.js` `ko` 的 `picks.theinterview.note` 追加上述原文（保留原「不提供、不链接盗版」声明），`node scripts/build-i18n.mjs` 重生成 `ko/index.html`；`verify-i18n.mjs` 新增 `THE_INTERVIEW_KR_NOTE`、`THE_INTERVIEW_ALLOWED_LINKS`（逐区按钮链接 + 红字 AFF）、`THE_INTERVIEW_PIRACY_TOKENS` 双闸门，锁死《采访》卡不挂盗版/未审核链接，并新增 2 条故障注入（删韩文备注、注入盗版下载链接）；`sw.js` CACHE v45→v46（两处 token 同步）；`README-细则.md` 红线与韩区流程补记「只挂合法渠道、防 DMCA」与发行方放弃上映的备注口径。
- 校验：`VERIFY OK · 1164 nodes / 152 attrs`、`SELF-TEST 663/663`、`FRIENDLINKS OK`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`。踩坑见 [PITFALLS.md](PITFALLS.md) 第 174 条。

## 2026-12-24 · 56f766e · 《采访》按 README 细则逐区重做：四页禁 netflix.com，按区挂当地官方渠道

- 站长否决上一版「只查了 Netflix，违反 README 细则」，要求按中文（港区）/ 英文（美区）/ 日文（日区）/ 韩文（韩区）逐区实查租买与订阅，订阅按钮只挂非 Netflix 平台，Netflix 只留红字 AFF，四页禁 `netflix.com` 直链；查不到必须写明查过哪些渠道。
- 实查（JustWatch `tm157121` 四区 offers + 各区官方商店页逐条复核）：
  - **zh 港区**：aff `https://nfshare.cn/?sid=5rfpUarUEd` 保留；JustWatch HK 0 offers、Google Play / YouTube 电影 `gl=HK` 返回 `Unavailable in your country`（`491E9B5930B61EBDMV` 与 `Ed2kSuKqfz0` 两 ID 均查）、iTunes `lookup?id=948499637&country=HK` 0 条、港区 Apple TV 无上架 → 查无本地租买，不挂按钮，红字写明查过渠道。
  - **en 美区**：Prime Video / Amazon Video `watch.amazon.com/detail?gti=amzn1.dv.gti.cea9f719-5eba-3694-c157-7bccd0da889b`（200，`Watch The Interview | Prime Video`）、Apple TV `tv.apple.com/us/movie/the-interview/umc.cmc.561gu6gxlmje4kdr4me4weu1b`（iTunes lookup US = 948499637，Moviefone HD $3.99 / $12.99）、YouTube Movies `youtube.com/watch?v=Ed2kSuKqfz0`（oEmbed 作者 `YouTube Movies`，与 Google Play 同 ID）、Google Play `The_Interview?id=491E9B5930B61EBDMV&hl=en&gl=US`（200，Rent HD / Buy HD）；非 Netflix 订阅 Sony Pictures Core Amazon Channel 挂 `.pick-link-sub` 并标 `subscription`。
  - **ja 日区**：JustWatch JP 仅 Sony Pictures Core Amazon Channel（FLATRATE）`watch.amazon.co.jp/detail?gti=amzn1.dv.gti.cea9f719-5eba-3694-c157-7bccd0da889b`（200）→ 挂 `.pick-link-sub` 定額制；Amazon レンタル・購入 / YouTube Movies / Apple TV 日区（`lookup&country=JP` = 0、`gl=JP` Unavailable）均无，不挂租买按钮。
  - **ko 韩区**：JustWatch KR 0 offers；YouTube 搜索、Google Play `gl=KR`、wavve / TVING / Watcha / Coupang Play 站内搜索、Apple TV `lookup&country=KR` = 0 均查无 → 不挂任何按钮，红字逐条写清查过渠道。
- 落地：四语 `picks.theinterview.actions` 全部去掉 `netflix.com` 直链、统一保留 `DRAMA_NOTE[lang]` 红字 AFF 并追加本区实查说明；`verify-i18n.mjs` 改为按区链接锁 + 订阅按钮位置/非 Netflix 断言 + 4 条新故障注入（删红字 AFF、重挂 Netflix 深链、美/日订阅漂移）；`SUB_DOMAINS` 补 Apple TV / Google Play 商品页前缀；`sw.js` CACHE v44→v45。README-细则新增「四语言按区查询流程」，四语 README 同步摘要。
- 校验：`VERIFY OK · 1164 nodes / 152 attrs`、`SELF-TEST 661/661`、`FRIENDLINKS OK`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`、CI 25/25 SUCCESS。踩坑见 [PITFALLS.md](PITFALLS.md) 第 173 条。

## 2026-12-24 · b38bb75 · 《采访》Netflix 按区实查：仅港区中文页保留，美 / 日 / 韩三语撤深链与合租入口

- 站长指出「难道每个语言，奈飞都能搜得到？……其他语言片名都不一样，你肯定搜不到咯」，要求按 README 规矩办。重读 [README.md](./README.md) 第 58 行与 [README-细则.md](./README-细则.md)「购买引导以后都要按区实查一次」「不给所有语言套同一口径」「查不到就不挂」，以及 PITFALLS §68 / §77 / §80：Netflix 深链按语区判定，不挂搜不到的大陆/外区入口。
- 按 Netflix title ID 直查各区条目页（非按片名搜索），并用站内已知在架条目双向校准：`/jp/title/81682438`、`/jp/title/82024852` 均 200 且日文本地化标题，而 `/jp/title/70305895` 404；第三方地区目录（2026-12-07）显示 `70305895` 仅在中国香港、印度、哥伦比亚、墨西哥、巴西、阿根廷 6 区上架，美 / 日 / 韩区无本片。各区片名也确实不同（港区《刺殺金正恩》、台区《名嘴出任務》、韩区《인터뷰》、英文 The Interview）。
- 落地：中文页（港区口径）保留 Netflix 深链 `70305895` + 港区合租按钮 + `DRAMA_NOTE.zh` 统一红字；en / ja / ko 三语撤掉 Netflix 深链与 `AFF_LINK` 合租按钮，红字改为各语本片专属无 Netflix 说明（沿用 `NO_NF_NOTE_TPL` 口径，并写明当地真实可用渠道）。`verify-i18n.mjs` 新增 `THE_INTERVIEW_NO_NF` 逐语锁与按区断言，换掉 1 条旧注入、新增 1 条「外三语泄漏 Netflix 深链 / 合租入口」故障注入；`sw.js` CACHE v43→v44，两处 token 同步。
- 校验：`VERIFY OK · 1164 nodes / 152 attrs`、`SELF-TEST 660/660`。踩坑见 [PITFALLS.md](PITFALLS.md) 第 172 条。

## 2026-12-24 · 8e56c7c · 《采访》Netflix 卡补齐港区合租按钮与统一红字，对齐站内模板

- 站长看到《采访》卡下方自创红字「Netflix title 70305895，是否上架取决于所在地区与账号；按所在商店结算 · 请支持正版。」后质问「其他卡片怎么写的？完全不讲规矩？」——该卡漏了中文页港区合租按钮，红字也没用站内统一 `DRAMA_NOTE`。
- 按站内其它 Netflix 卡（`drama9` / `drama1` / `kingtheland` / `drama7` / `drama8` 等）同模板补齐：中文源 `picks.theinterview.actions` 加 `pick-link-featured` 港区合租按钮（`https://nfshare.cn/?sid=5rfpUarUEd`，含 `aff-label-long` / `aff-label-short` 长短标签），红字统一为 `DRAMA_NOTE.zh`；en/ja/ko 字典同步 `DRAMA_NOTE[lang]` 的合租说明。Netflix 深链 `70305895` 与备注「这是美国电影，不是南韩」不变。
- `verify-i18n.mjs` 四语按区断言改用 `DRAMA_NOTE[lang]` + `AFF_LINK` + 中文长短标签锁，新增 1 条故障注入（去掉合租按钮、换自创红字须判红）；`sw.js` CACHE v42→v43，两处 token 同步。顺带把上轮漏提交、导致图片总量回到 9.01MB 的 `assets/taxidriver-poster.webp` 压缩一并入账（8.98MB）。
- 校验：`VERIFY OK · 1164 nodes / 152 attrs`、`SELF-TEST 659/659`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`。踩坑见 [PITFALLS.md](PITFALLS.md) 第 171 条。

## 2026-12-24 · 6478f86 · 《采访》改按标准电影卡写进「看韩剧」区并挂 Netflix，取消单独例外区块

- 站长明确否决「不是韩国的 · 一个例外」单独区块：「正常写进视频区行不行，非要单独？……写长期记忆，没有命令不准单独」，并要求「去 Netflix 找东西」。已写入用户长期记忆：新增条目一律写进既有分区与标准卡片，无命令不得单独开区块。
- 删掉中文源 `#picks-exception` 整块（小标题、栏目说明、learn-list）；在「看韩剧」`picks-dramas` 视频区按 2014 年档（`drama12` 2015 之后、`drama3` 2013 之前）新增标准电影卡 `theinterview`：海报 `assets/theinterview-poster.jpg|webp`（英文维基百科收录的官方海报），四语 8 键字典同步，Netflix 深链 `https://www.netflix.com/title/70305895`（港区等地区 HTTP 200 核实）配 `pick-link-sub` 按钮与 `pick-netflix-note`，`pick-note` 保留「备注：这是美国电影，不是南韩」。
- 校验：`SORT_RULES.drama.order/year` 加 `theinterview:2014`；新增四语按区断言（禁 `#picks-exception` 回潮、Netflix title ID、按钮样式、地区说明、国别备注、海报引用）+ 4 条故障注入（替换旧 2 条）；`sw.js` CACHE v41→v42，两处 token 同步。图片总量触及 9MB 闸门（9.06MB），重编码新海报与 6 张既有 webp 回落 8.99MB。
- 校验：`VERIFY OK · 1164 nodes / 152 attrs`、`SELF-TEST 658/658`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`。踩坑见 [PITFALLS.md](PITFALLS.md) 第 170 条。

## 2026-12-24 · 69dec28 · 旅游大亨卡补挂 Zion.T 合作《모마송》官方 MV

- 站长给 YouTube `https://youtu.be/oJYz6XUeLHA?si=9YasLBMRR2MhSRok` 并说明「隶属于 旅游大亨」。oEmbed / noembed 与 YouTube 页元数据核实：标题 `[모두의마블x자이언티] 콜라보레이션 모마송 전격 공개! Full ver.`，频道 넷마블（Netmarble 官方），发布 `2016. 7. 15.`；NamuWiki 交叉核对：《모마송》为《모두의마블》游戏主题曲，2016-07-15 由 Zion.T 演唱官方合作版，2016-10-18 由朴振英 remake（即站内已有 `2lTXrUiOhB4`）。
- 按「同一游戏/作品不单独开卡」既有规则（朴振英版 2026-12-07 并入游戏卡、NIKKE OST 2026-12-24 并入游戏卡），在 `picks.modoomarble.actions` 末尾以 `pick-link-secondary` 追加第三个按钮，链接去掉 `si=` 跟踪参数只留 `https://youtu.be/oJYz6XUeLHA`；四语 `picks.modoomarble.note` 写明两个 MV 均隶属本作、为同一主题曲的不同官方演唱版本，不单开音乐卡。
- `verify-i18n.mjs` 新增四语按区断言（恰好 1 个 Zion.T 按钮、须为 `pick-link-secondary`、禁 `si=`、写明 `2016-07-15`、note 须含「隶属本作 / belong to this game / 本作所属 / 본작 소속」、字典须同步）+ 2 条故障注入；`sw.js` CACHE v40→v41，两处版本 token 同步。
- 校验：`VERIFY OK · 1158 nodes / 151 attrs`、`SELF-TEST 656/656`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`。踩坑见 [PITFALLS.md](PITFALLS.md) 第 169 条。

## 2026-12-24 · 263362f · 恢复《采访（刺杀金正恩）》推荐条目，备注美国电影非南韩

- 站长改主意「找一下电影《采访（刺杀金正恩）》，我还是想推，备注就是，这是美国电影，不是南韩」，推翻 2026-11-26「该题材本站不再涉及」的旧决定。
- 从重写前备份 `D:/backup/a-reason-before-rewrite-20261126.bundle` 的 `3725168` 找到原始 `#picks-exception` 区块（中文源独有、无 `data-i18n`、en/ja/ko 三页本来就没有），按原位恢复在 `#picks-learn` 之后、`film.teaser` 之前。
- 口径按新要求调整：栏目说明由「挂在这里不是推荐，是勘误」改为「站长想推、却被反复错认成韩国作品的电影，国别先写清楚」；条目标题用《采访（刺杀金正恩）》（The Interview）· 美国 · 2014；`learn-item-note` 精确写「备注：这是美国电影，不是南韩。」；简介保留索尼影业出品、英语对白等事实并注明虚构作品不代表本站评价；未挂观看链接。
- `verify-i18n.mjs` 新增按区断言（区块存在、标题与国别备注不得改、无 `data-i18n`、不得泄漏到三语页）+ 2 条故障注入；`sw.js` CACHE v39→v40，校验脚本两处版本 token 同步。
- 校验：`VERIFY OK · 1158 nodes / 151 attrs`、`SELF-TEST 654/654`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`。踩坑与决策回溯见 [PITFALLS.md](PITFALLS.md) 第 168 条。

## 2026-12-24 · 7968e08 · NIKKE 游戏原声《I FEEL SO ALIVE》+ 友链四语 i18n 回归修复

- 站长发来 QQ 音乐短链 `https://c6.y.qq.com/base/fcgi-bin/u?__=TNrY8HUdUbNy`，明确「隶属于游戏」并指定本站。展开短链得 `songid=476695936`，QQ 音乐元数据核实为 LEVEL NINE / Cosmograph《I FEEL SO ALIVE》，专辑 `I FEEL SO ALIVE (승리의 여신 : 니케 OST)`，发行 2024-03-14；noembed 核实 YouTube `N1Cn_WNgaGc` 为 LEVEL NINE - Topic 官方音源。
- 按「同一游戏/作品不单独开卡」既有规则（参考《旅游大亨之歌》并入游戏卡、《永恒轮回》挂《Eternal world》原声），把这首歌挂进手游区现有 NIKKE 卡 `picks.nikke.actions` 第四个按钮（`pick-link-sub`），不改排序、不新增封面：中文页挂展开后的 QQ 音乐单曲页 `https://y.qq.com/n/ryqq_v2/songDetail/476695936`（HTTP 200，不用短链），en/ja/ko 挂 `https://youtu.be/N1Cn_WNgaGc`，四语 note 写明「隶属本作 / belongs to this game / 本作の楽曲 / 본작의 곡」与发行日。
- 修复基线回归：`ca9eb1e` 友链真源同步再次剥离四语 `data-i18n` 属性，导致 `verify-i18n.mjs` 报 124 条友链 i18n 错误；按 `df223d2` 恢复四页友链区块（href 清单逐页一致，35/35）。另 `c2f4427` 新增许可声明把中文 README 顶到 141 个 `split('\n')` 元素，触发「总行数超过 140」断言，删掉一处多余空行回落 140。
- `verify-i18n.mjs` 新增 NIKKE OST 按区链接锁（中文页禁 YouTube/QQ 短链，外文页禁大陆通道、须有 `pick-link-sub`），新增 2 条故障注入；`sw.js` CACHE v38→v39，校验脚本版本 token 与自测 mutation 源串两处同步。
- 校验：`VERIFY OK · 1158 translated nodes / 151 translated attributes`、`FRIEND-CARDS OK · 8 pages`、`verify-readme-i18n 5/5`；四语 README「最近一笔」同步。踩坑与推送前检查见 [PITFALLS.md](PITFALLS.md) 第 167 条。

## 2026-12-20 · f762bd0 · drhong 海外三语改挂官方 MV

- 站长只丢来一条 YouTube 链接 `https://youtu.be/-GAnSvc-vxc`。核到 oEmbed 元数据：`JOJUBONG - Do you know Dr. Hong? (Official Video)`，频道 YOU Entertainment —— 正是上一轮 drhong 卡缺的官方 MV（当时核不到 ID，四语统一走 B 站兜底）。
- 按站长选定（与 girlcrush 同规范）：en / ja / ko 按钮改挂 `https://youtu.be/-GAnSvc-vxc`，文案分别 `Watch the official MV on YouTube (18+)` / `YouTube で公式 MV を見る（18+）` / `YouTube에서 공식 MV 보기(19+)`；中文页按钮与文案原样保持 B 站 `BV1RV411P7wa`，大陆通道不变。
- 三语 note 改写：按钮开官方 MV（YOU Entertainment 频道），保留 `2023-07-05` 发行日与 18+/19+ 提示；原「B 站投稿时间≠发行时间」说明只在中文页 note 保留（中文页确实还挂 B 站投稿）。封面 `mv-drhong.jpg|webp` 与 credit 未动。
- `verify-i18n.mjs`：`KPOP_YT_ID` 新增 `drhong: '-GAnSvc-vxc'`，删除「未核实到官方 MV」注释；有 YT ID 后三语自动改判「必须含 youtu.be/-GAnSvc-vxc」，中文页仍由 `KPOP_ZH_LINK` 判 B 站、且禁 YouTube 域。
- `sw.js` CACHE v32→v33；校验脚本 sw 版本 token 与自测 mutation 源串两处同步。`VERIFY OK · 1147 nodes / 150 attrs`、`SELF-TEST 650/650`。本轮未推送。

## 2026-12-20 · 29310a6 · girlcrush 改挂 B 站 MV + 新增 Dr.Hong《홍박사님을 아세요?》四语卡

- 站长给两条 B 站链接。girlcrush《오빠 나 믿지》中文页 `data-age-href` 从 QQ 音乐换成 `https://www.bilibili.com/video/BV1KEiEBSEt8/`，按钮文案改「在哔哩哔哩看 MV（大陆通道 · 18+）」；18+（韩文页 19+）、年龄弹窗、gate 拦截全部不动，四语 note 改成「大陆看 B 站 MV / 其他地区 YouTube 歌词版」。
- 新增 `drhong` 卡：조주봉(JOJUBONG)《홍박사님을 아세요?》(Do you know Dr. Hong?)，喜剧演员 Jo Ju-bong 的数字单曲。站长提醒 B 站只是投稿时间，故发行日核到 `2023-07-05`（메타코미디 发行 / YG PLUS 流通 / 1 分 41 秒 / Dance·Pop，NamuWiki、Apple Music、Shazam、Last.fm 一致），B 站 `BV1RV411P7wa`（上传者巴伐利亚腐乳，2023-09 投稿）只作观看入口，note 明写两者不同。本站按 18+ 标注（韩文页 19+）：歌词与「小猪跳舞」动作带性暗示。
- 排序按发行日降序插在 `uzikoppa`(2023-06-10) 之前；四语 DOM、`assets/i18n.js` 8 键、封面 `assets/mv-drhong.jpg|webp`（B 站封面 2304×1440 压到 900 宽）同步。
- `verify-i18n.mjs`：`KPOP_SLUGS`/`KPOP_IMAGE`/`KPOP_ZH_LINK` 加 `drhong`；无官方 YouTube ID 的卡片改为 B 站链接兜底，两处独立循环一起改；`SORT_RULES.music.order/year`、`MUSIC_DATE`、`MUSIC_DATE_TEXT` 加 `drhong:2023-07-05`；girlcrush 的 QQ `413013917` 全部清除，mutation 源串换成 B 站 URL。
- 图片预算：新封面入场把总量顶到 9.04MB，按校验提示重编码 `theattorney-poster.webp`（114→62KB），回落 8.99MB。
- `sw.js` CACHE v31→v32；校验脚本里 sw 版本 token 与自测 mutation 源串两处同步。`VERIFY OK · 1147 nodes / 150 attrs`、`SELF-TEST 650/650`。本轮未推送。

## 2026-12-16 · 194160f · 修正 Crayon Pop 副曲《어이》大陆通道与错误备注

- 站长截图怒斥「大陆平台没有？」并给 `https://music.163.com/mv?id=239037`。实查网易云 API：该 MV = Crayon Pop《어이 (Uh-ee)》官方 MV（2014-04-01），大陆确实有。原备注写「大陆平台无该曲 MV，四语都直挂 YouTube」是事实错误，副按钮还挂了 YouTube（大陆打不开）。
- 修正：中文页 crayonpop 副按钮由 YouTube 改为网易云 `mv?id=239037`（去 uct2 分享参数），文案写「在网易云看 …官方 MV（大陆通道 · 同一组合另一曲，2014）」——MV 页不写「听歌」；note 改为「该曲大陆有官方 MV，副按钮走网易云、外文页走 YouTube」。
- 英/日/韩 note 同步纠正「No mainland MV exists / 大陸に MV がない / 중국 본토에 MV가 없」；三语页副按钮仍走 YouTube（外语页禁大陆链接的规则不变）。
- `verify-i18n.mjs`：中文页副按钮断言改网易云 239037 + 必须写「看」不写「听歌」、中文页整卡禁 YouTube；note 禁止「大陆无 MV」复活；通用 kpop 豁免去掉 crayonpop（仅留 catallena）。加 3 条故障注入（副链换回 YouTube / 备注复活错误 / 副按钮误写听歌），子集自测 3/3。缓存 v17→v18。

## 2026-12-16 · c6efc5d · 两篇专题删「对照……的写法」编辑口吻

- 站长截图质问「你这是写给谁看的？」——指 Stellar 专题「后来」节那句「本页也可以对照……两篇专题的写法」。这是写给维护者看的编辑备注，读者不关心「对照写法」。
- 按站长选定：只改 Stellar 与脸红专题两处、保留「回到听 K-pop 那张卡」读者导航、链接保留（互链是校验红线且本身是读者延伸阅读），把「对照……的写法」改成读者视角「想继续看同类的 K-pop 争议专题，可以读……」。站长二次确认「这样就行」。
- `verify-i18n.mjs`：两篇 report 断言加「不得出现『对照……的写法』」正则 + 1 条故障注入（编辑口吻复活必判红），子集自测 1/1。专题页改动不动 SW 缓存。

## 2026-12-16 · b171c22 · Stellar 专题 Marionette 备注中文译名

- 站长：Marionette 麻烦备注（提线木偶），中文翻译就是这个。确认译名正确（marionette = 提线木偶）。
- 按站长选定范围：只改 Stellar 专题页 `report/stellar/`，全文首次出现处（首屏导语）写《Marionette（提线木偶）》，其余多处出现保持原名避免满屏重复；主站《学习吧》卡片与英/日/韩三页不动。
- `verify-i18n.mjs`：stellar report 断言加「《Marionette（提线木偶）》」token + 1 条故障注入（删备注必判红），子集自测 1/1 判红。只改专题页与校验脚本，按惯例不动 SW 缓存（专题页不参与 build-i18n）。

## 2026-12-16 · 93774f8 · 新增 KISS OF LIFE《Greedy》MV 卡片（四语）

- 站长给网易云 MV 链接 `music.163.com/mv?id=34822808`（`uct2` 分享参数去掉）。实查网易云 API：曲名 `[MV] Greedy`、歌手 KISS OF LIFE、发行 2026-11-25、时长 3:16 —— **是 MV 不是 song**，中文按钮写「在网易云看 MV（大陆通道）」，避免重蹈「歌误标 MV」的覆辙。
- 海外三语走官方 YouTube `9AzCkUyVmdE`（oEmbed 核实：标题 `KISS OF LIFE (키스오브라이프) 'Greedy' Official Music Video`、频道 `KISS OF LIFE`）；另一个 `ymSpQTtytTc` 是 1theK 频道，不采用。
- 新卡 `kissoflifegreedy` 排在音乐区最前（2026-11-25 晚于张民皓 2026-11-24）；`index.html` + `assets/i18n.js` 四语 8 键齐全；新增封面 jpg/webp（网易云 3840×2160 原图压到 1280×720）。
- 图片预算 9MB 原只剩 17KB 余量：按校验脚本自身建议，把两张未上 MD5 锁的大图 `mv-somtang.jpg`（164→66KB）、`mv-dreamcatcher-jazzbar.jpg`（160→54KB）重编码到长边 900，总量降到 8.75MB、留 259KB 余量。
- `verify-i18n.mjs`：加入 KPOP_SLUGS/IMAGE/ZH_LINK/YT_ID、MUSIC_DATE(+TEXT)、SORT_RULES 排序与年份、WHY_SLUGS；加 2 条故障注入（串错 MV id / 换错 YouTube id），子集自测 2/2 判红。缓存 v16→v17。
- 校验：`VERIFY OK`、全量 self-test、friend-cards、readme-i18n 全绿；四语 README「最近一笔」同步。

## 2026-12-16 · dfe4fe9 · 脸红专题补「韩语社区的声音」一节

- 站长给两张韩语 YouTube 评论区截图，要求优化脸红专题（report/bolbbalgan4/），之前内容不删、最多去重。截图里多条评论谈到 Bolbbalgan4 与智润离开、网络恶评，正好补上专题原来缺的社区视角。
- 新增 `id="community"`「06 韩语社区的声音：YouTube 评论区」，选 5 条留言（含最高赞、@ji-ik4ex、@BOL4fan 等）：能确认的韩语原文照录，其余用截图里的 Google 机翻中文；网友名、赞数、相对时间都标出。各有性质标签（网友观点/鼓励/情绪表达，非事实）。重复的两条「안녕, 희망이…」简短慰问去重。
- 关键边界：评论里的「患上焦虑症」「为走红抛弃好友」明确标为**网友说法、未证实**，按第 05 节「猜测」同口径处理，加 `voice-caution` 声明「不列为事实、不替任何一方背书」；人名（机翻的 Jennis/정서）注明所指不作确认。目录加第 06 项，原 06/07/08 顺延 07/08/09（正文一字未删）；byline 与结构化数据 dateModified 更新。
- `verify-i18n.mjs`：bol4 断言加社区章节 8 个 token（含目录锚点、去重视说明）+ 未证实说法边界正则；加 1 条故障注入（删整节必判红），bol4 注入 5→6 全判红。只改专题页与校验脚本，按惯例不动 SW 缓存。
- 校验：`VERIFY OK`、bol4 注入 6/6、friend-cards、readme-i18n 全绿。四语 README「最近一笔」同步。

## 2026-12-16 · a6f9347 · 修正《出租车司机》错挂《哦！文姬》Prime Video 链接

- 站长发截图质问「看看你在做什么」：点《出租车司机》卡片的「美国：Prime Video 观看」跳到的是《哦！文姬》(Oh! My Gran) 页面，且显示「本视频当前不可用」。认账——这是复制粘贴串链：`app.primevideo.com/detail?gti=amzn1.dv.gti.3a505a12...` 本是《哦！文姬》的 gti（合法用法在 `watch.amazon.com` 主按钮），被错贴到出租车司机卡片与影片档案 `film.watchLinks`，四语字典同步污染。
- 实查 JustWatch US + Amazon 商品页确认本片正确 gti 为 `amzn1.dv.gti.12b18190-a046-7ce5-2005-7a0dd263ec4a`（实测跳转 `Watch A Taxi Driver | Prime Video`），旧的 `3a505a12` 实测跳 `Watch Oh! My Gran | Prime Video`。中文源两处、四语字典两键（`picks.taxidriver.actions` / `film.watchLinks`）全部替换；生成页由 `build-i18n.mjs` 重建。
- `verify-i18n.mjs`：新增四语「出租车司机 gti 必须为 12b18190、禁止串成文姬 3a505a12」断言（中文卡片 + 影片档案 + 四语字典），并加 2 条故障注入（中文源 gti 漂移、四语文案 gti 漂移）已验证判红；缓存 v15→v16，SW_TOKENS 同步。
- 校验：`VERIFY OK`、故障注入全数判红；friend-cards、readme-i18n 全绿。四语 README「最近一笔」同步。

## 2026-12-16 · 2534477 · Crayon Pop 与 Orange Caramel 合卡追加副曲

- 站长给两条 YouTube 链接，要求对齐「同一歌手多曲一张卡」的截图格式（标题 A / B、主按钮 + 副按钮、note 说明主副按钮）：
  - Crayon Pop 卡（빠빠빠 Bar Bar Bar）追加《어이 Uh-ee》官方 MV（2014，`yyDG3BQRdDY`）。
  - Orange Caramel 卡（까탈레나 Catallena）追加《상하이 로맨스 Shanghai Romance》官方 MV（2011，`jxxoq7uqnbU`）。
- 两首副曲在 QQ 音乐 / 网易云都搜不到 MV，按站长确认「四语都挂 YouTube」——副按钮四语直挂 YouTube；主按钮维持原样（中文 QQ 音乐大陆通道、外文 YouTube 原视频）。链接去掉 `si=` 跟踪参数，四语各恰好一处。
- 标题改为 A / B，note 写明主按钮是本卡原曲、副按钮是同一组合另一曲且大陆无 MV；封面仍用各自主曲原图，新下载两张副曲缩略图未采用（避免与标题/封面不符）。
- 校验：crayonpop / catallena 中文页 YouTube 禁令改为「仅放行各自副链接」+ 整卡白名单；`KPOP` 通用循环同步放宽；新增副链接存在性断言。缓存 v14→v15。
- 图片总量逼近 9MB 上限：重压 `theattorney-poster.jpg`（217KB→约 80KB）腾出空间，未改总量阈值。
- 校验：`VERIFY OK`、SELF-TEST 638/638；friend-cards、readme-i18n 全绿。四语 README「最近一笔」同步。

## 2026-12-16 · fce1a26 · AI 视频卡追加 조선힙스터 频道副链接

- 站长指定：在独岛卡旁的 AI 视频卡（조선힙스터《도포자락 Flow》）按钮区，追加原频道 YouTube 链接 `@조선힙스터`，四语按钮各加一条 `pick-link-sub` 副链接（中/英/日/韩文案各自本地化），原单曲视频主按钮保留不动。
-  Channel URL 用站长给的 URL-encoded 形式，实测 HTTP 200。四语页面各恰好一处该链接。
- `sw.js` 缓存 v13→v14；校验脚本同步 SW token 与故障注入版本串，并新增四语断言：aivideo 必须带频道副链接、用 `pick-link-sub` 样式、主视频按钮仍在（防回退）。
- 校验：`VERIFY OK`、SELF-TEST 638/638；friend-cards、readme-i18n 全绿。四语 README「最近一笔」同步。

## 2026-12-15 · c0d9c26 · 音乐区批量新增 14 张歌曲卡（含合并、年龄门槛与 Minty 补链）

- 站长一次性给出 19 条网易云 song/mv 链接，按「同一个人合卡、`（分隔符）` 及四逗号 `，，，，` 分组」整理为 14 张卡：蔡妍（MV《最美的期待》+《空空如也》韩文版 song）、J.Y. Park（Honey song）、洪真英（《산다는 건》+《부기맨》两条 MV）、Uzi (KOR)、SISTAR（《바빠》song +《SHAKE IT》MV）、BJ엣지、We Are the Night、풍뎅이、HELLOVENUS、白智英、Six Bomb、KiiiKiii、한나、K.Will。每条按网易云实际字段决定中文按钮：MV 页写「看 MV」，song 页写「听歌」，不复制 MV 模板（Lalal 误标已在本站立过规矩）。
- 外文三语均由助手自行检索可访问 YouTube 音源／MV（个别只有音源，按钮写 Watch/Listen 按视频本体如实标注）；封面取对应视频缩略图，16:9 补边后出 1280×720 JPG + WebP 共 28 个资产。按发行日降序插入音乐区，63 张卡的 `SORT_RULES.music.order / year / date`、`KPOP_SLUGS / IMAGE / ZH_LINK / YT_ID / MUSIC_DATE / MUSIC_DATE_TEXT / WHY_SLUGS` 全部同步。
- Six Bomb《10년만 기다려 베이베》MV `5289047` 按站长要求标 18 禁、韩国 19 禁：独立 `sixbomb` gate + `sixbomb-age-modal`，中文过门后开网易云，三语过门后开 YouTube；`app.js` 按 `data-lang=ko` 取 19 / 其余 18，不联网、不存储。因 `girlcrush` 钩子有「恰好一处」约束，未复用其 gate。新增四语年龄弹窗键、js 提示键与徽章文案，三个弹窗的年/月/日下拉数量断言 2→3。
- Minty 补 `song?id=1347672947`《Rat Chat》（大陆无 MV）；中文按钮写「听」，四语 YouTube 补同一歌手副链接 `Ch2-Je3ELbY`，并统一用有样式的 `pick-link-sub`。
- `sw.js` 缓存 v12→v13、中文页 `app.js?v=6`→`v=7`；校验同步新卡数据表、SW_TOKENS、Minty/Rat Chat 与 Six Bomb 独立门槛断言；修正 `gcJs` 断言作用域，避免 sixbomb 的同款 18/19 表达式掩盖 girlcrush 阈值回归。
- 校验结果：`VERIFY OK · 1047 nodes · 140 attrs · 4 languages`、`SELF-TEST 638/638 injected faults rejected`；friend-cards（8 pages）、readme-i18n（4 READMEs / 13 sections / 5 urls）全绿。四语 README「最近一笔」同步更新。

## 2026-12-15 · 36d7823 · 友链区套用根仓库分类模板

- 站长统一模板：把本站友链区从旧平铺网格换成根仓库的四分类卡片模板——教程·工具·理财 / 安全·维权·应急 / 社会事件·公共议题 / 数据·观察·随笔，左侧 sticky 分类导航（手机端横排），组内按加入时间从旧到新。
- 本站不推本站：剔除指向本站自身的友链卡片，分类计数与导航计数相应减 1；"查看源码"按钮仍指向本站仓库。
- 分类文案补四语字典（保留原有友链卡片的 data-i18n 标记），重建 en/ja/ko 页。
- 全量校验通过（friendlinks / friend-cards / i18n / readme-i18n）。

## 2026-12-15 · f1ab624 · 修正 Lalal《Square Eyes》中文按钮 MV 误标

- 站长截图指出：Lalal《Square Eyes》中文按钮写「在网易云看 MV（大陆通道）」，但链接 `music.163.com/song?id=2042841789` 是**歌曲页**——该曲网易云详情 `mv` 字段为 `None`，根本没有 MV；卡片自身 note 又写「中文页在网易云听歌」，自相矛盾。属复制 MV 卡模板残留（同类：Hari《귀요미송》曾犯同样错误，见 verify-i18n 3902 行）。
- 全站排查：中文主按钮挂 `/song?id=` 的 5 张卡（hangroove / jangdanrabbit / harigwiyomi / dreamcatcherjazzbar / lalalsquareeyes）中，前 4 张均正确写「听歌」，仅 lalalsquareeyes 误标，故只改这一处：`index.html` 中文按钮「看 MV」→「在网易云听歌（大陆通道）」。
- 三语（en/ja/ko）YouTube 链接 `iyRpQZYsbEY` 视频标题为「신곡 ”Square Eyes“ 랄랄 눈 네모나게 떠 저예산 MV」，确为本人频道低预算自制 MV，写「官方 MV」属实，**保留不动**；desc / why / imageCredit 一并属实，不动。
- `verify-i18n.mjs` 仿 harigwiyomi 先例加防回归断言块：中文按钮必须链到 song 页且写「听歌」、不得含「看 MV」；四语按钮须链到 `youtu.be/iyRpQZYsbEY`。
- 校验结果：`node scripts/build-i18n.mjs` 重建四语页（932 节点不变，三语本就正确）；`VERIFY OK · 932 nodes · 125 attrs · 4 languages`、自检故障注入全过；friend-cards（8 pages）、readme-i18n（4 READMEs / 13 sections / 5 urls）全绿。
## 2026-12-15 · b19e5cd · 音乐区新增 DREAMCATCHER《Jazz Bar》歌曲卡

- 站长发来网易云单曲 `1424260080` 并注明「其他语言走 YouTube，推」：DREAMCATCHER（드림캐쳐）首张正规专辑《Dystopia: The Tree of Language》第六首《Jazz Bar》，2020-02-18 发行、约 3 分 35 秒；LEEZ / Ollounder 作曲编曲，JiU / Siyeon / Yoohyeon / Dami 参与作词。中文主按钮挂网易云单曲页，外文三语挂官方 Topic 频道音源 `Fo64mNT5GOA`（oembed 实测有效），封面取该视频官方缩略图（1280×720 JPG + WebP）。这不是 AI 歌曲，按普通 K-pop 卡处理，不挂 AI 标记。
- 按发行日倒序插在 zicoanysong（2020-01-13）之前；四语 `data-i18n` 节点齐全（label / imageAlt / imageCredit / title / desc / why / actions / note）。校验同步：`KPOP_SLUGS` / `KPOP_IMAGE` / `KPOP_ZH_LINK` / `KPOP_YT_ID` / `MUSIC_DATE` / `MUSIC_DATE_TEXT` / `SORT_RULES.music.order+year` / `WHY_SLUGS` 全补；`sw.js` 缓存 v11→v12，SW_TOKENS 断言与故障注入同步。
- 附带修复既有回归：此前 `chore(friendlinks)` 一批提交（ca4aa23 等，只跑了 friendlinks 校验、漏跑 i18n 校验）把中文源页友链区的 `data-i18n` 属性剥掉，导致 `verify-i18n.mjs` 在 HEAD 基线即报 123 个「友链未翻译」错误、pre-push 钩子必然拒推。本次按 7347420 时的正确结构给 16 张有字典 key 的友链卡 + heading + src-btn 补回属性；「剔除自引用」后字典残留的 `friendLinks.why.name/desc` 六个 key 同步删除，使四语字典 key 集合与源页节点集合一致。新增友链（计算机网络 / Visa / Android / 手机被盗等）字典无 key，按设计保持静态中文，不动。
- 校验结果：`node scripts/build-i18n.mjs` 重建四语页；`VERIFY OK · 932 nodes · 125 attrs · 4 languages`、`SELF-TEST 638/638 injected faults rejected`；friend-cards（8 pages）、readme-i18n（4 READMEs / 13 sections）全绿。推送前远端最近一次 Pages 部署 #260 SUCCESS、无自定义 CI workflow。
## 2026-12-14 · 7347420 · 音乐区新增 JANGDAN AI 歌曲卡

- 站长发来网易云单曲 `2745012404` 与 YouTube `Eak_EI58_MI`，点明「这是 AI 歌曲」：JANGDAN（장단）《토끼띠 노래（Rabbit is Coming / Song of the Rabbit）》，十二生肖系列。官方频道写明音乐与影像都由创作者借助 AI 工具亲自制作；视频 2025-08-14 首发、4 分 00 秒，网易云所属专辑《12간지 노래 모음집》2025-09-16 上架。两个日期都写进四语简介与注释，排序键取首发日 2025-08-14。
- 按发行日倒序插在 yenacatchcatch（2026-03-11）与 seoeve（2024）之间；四语 `data-i18n` 节点齐全（label / imageAlt / imageCredit / badgeText / title / desc / why / actions / note），中文主按钮挂网易云单曲页、外文挂 YouTube，封面取同一支视频的官方缩略图（900px JPG + WebP）。醒目 AI 药丸按站内规则四语都挂。
- 校验同步：`KPOP_SLUGS` / `KPOP_IMAGE` / `KPOP_ZH_LINK` / `KPOP_YT_ID` / `MUSIC_DATE` / `MUSIC_DATE_TEXT` / `SORT_RULES.music.order+year` / `WHY_SLUGS` 全补；AI 徽章最低数 3→4，新增「AI 声明缺失」「徽章被删」两项故障注入（636→638 项）。`sw.js` 缓存 v10→v11，SW_TOKENS 断言与故障注入同步。
- 校验结果：`node scripts/build-i18n.mjs` 重建四语页；`VERIFY OK · 927 nodes · 124 attrs · 4 languages`、`SELF-TEST 638/638 injected faults rejected`；friendlinks / friend-cards / readme-i18n 全绿。四语 README「最近一笔」同步更新。

## 2026-12-13 · 1575546 · 弹窗文章换成站长优化版

- 站长随后发来优化版，明确「优化之后这个版本更好」，并要求后记最后两句「留下来」：`assets/game-modal.js` 全文替换为优化版（引 3 段 / 正文 20 段 / 后记 5 段，共 28 段）。只去掉原文的 markdown `**` 加粗标记与 `【…】` 批注，句子本身一字未改；后记最后两句按指示保留。
- byline 由「站长原文照贴」改为「站长优化后定稿」，与「优化版」的事实相符。
- `sw.js` 缓存 v9→v10，`verify-i18n.mjs` 的 SW_TOKENS 断言与「缓存回退旧版」故障注入同步改为 v10→v9；`VERIFY OK · 919 nodes · 123 attrs · 4 languages`，friend-cards 与 readme-i18n 同样全绿。
- 无头 Edge 本地实测：弹窗显示的是优化版开头「随着越来越多的女性玩家进入网络游戏……」，标题 / 署名 / 分段齐全。

## 2026-12-13 · 461d9e0 · 中文首页新增文章弹窗

- 站长指令：仿照 dating-data-factcheck 首页 `notice-modal.js`，在本站中文首页加一个弹窗，贴出《别让游戏变成女性玩家的社交游乐场》全文（引 / 正文 / 后记共 23 段，按原文照贴、不改写），并注明「本文由 ChatGPT 撰写，站长原文照贴」。
- 新增 `assets/game-modal.js`：零依赖，样式与 DOM 全部自注入，不改页面原有 CSS / 结构；`lang` 不以 zh 开头即静默跳过，所以只挂中文页。进首页即弹，无锁定 / 冷却 / localStorage 记忆；× / 按钮 / 遮罩 / Esc 均可关；z-index 1300 高于站内原有 modal 的 1000。
- 中文源页只加一行 `<script defer src="assets/game-modal.js" data-zh-only></script>`。`build-i18n.mjs` 重建会把 `data-zh-only` 元素从 en/ja/ko 剥掉，因此三张生成页保持不动（重建后已 `git checkout` 还原，连带避开 12-10 友链译文被回退的老坑）。
- `sw.js` 缓存 v8→v9，`verify-i18n.mjs` 的 SW_TOKENS 断言与「缓存回退到旧版」故障注入同步改 v9→v8；`VERIFY OK 919 nodes / 123 attrs · 4 languages`。
- 无头 Edge 实测中文首页：弹窗居中、正文可滚动、关闭与确认按钮可见，字段齐全。

## 2026-12-12 · c40a1d0 · GTA 국군卡片撤掉重复按钮

- 站长截图反馈「两个按钮重复了」：SNL Korea — GTA 국군卡片同时挂「在 YouTube 搜 GTA国军（自选版本）」与「SNL Korea — GTA 국군（GTA 国军）」，两者指向同一个 YouTube 搜索 URL，文案还与卡片标题重复。中文源页、en/ja/ko 字典与四语生成页全部撤掉第二个 `pick-link-secondary`，只保留一个搜索入口；三一节背景备注原样保留。
- 校验改造：`verify-i18n.mjs` 原断言「必须恰好一个 SNL Korea secondary 按钮」改为「必须恰好一个按钮且 secondary 不得回潮」，故障注入同步换成「重复按钮回潮」；`VERIFY OK 919 nodes / 123 attrs`、`SELF-TEST 636/636 injected faults rejected`。HTML/i18n 改内容，`sw.js` 缓存 v7→v8，校验断言与故障注入同步。
- 副作用规避：`build-i18n.mjs` 重建时会把 12-10 新增的两条友链（Visa/Mastercard、Android 打卡）外文文案回退成中文——远端加友链时未同步字典的遗留问题；本次对生成页只精确删除重复按钮，未把该回退带进提交。
- 本机 `verify-friendlinks.mjs` 判红是假红：脚本用本地目录名推导仓库地址，目录叫 `a-reason-for-korea` 而 GitHub 已改名 `why-i-like-korea`；与本次改动无关，CI 与 pre-push 均不跑该脚本。

## 2026-12-10 · 新增 Android 每日打卡提醒友链

- 全站友链区新增 https://github.com/dujeongil-galaxy/android-daily-checkin-reminder，与账号下其他仓库相互挂链；多语页面按语种显示卡片文案。
- 该仓库为纯 Android 源码、无 GitHub Pages，按约定挂 GitHub 仓库页。

## 2026-12-10 · 新增 Visa / Mastercard 多币种余额账本友链

- 全站友链区新增 https://github.com/dujeongil-galaxy/visa-mastercard-balance-ledger，与账号下其他仓库相互挂链；多语页面按语种显示卡片文案。
- WorkBuddy 托管项目按站长约定只挂 GitHub 仓库页，不挂托管域名。

# CHANGELOG

## 2026-12-10 · 683ec50 · 全站源码按钮 + 暴力年检链接修正

- 每个网页挂指向本仓库 GitHub 的源码按钮（a[data-src-btn="1"]），四语文案；新增 verify-friendlinks.mjs 断言 + 故障注入（删按钮必判红）。
- 友链清单里暴力年检从 Pages 改 GitHub 仓库链接。

## 2026-12-10 · 88e973d · 全站统一友链卡片

- 所有网页页脚统一为卡片式友链（17 个账号内项目互推，按页面语言显示四语文案，跳过本站自身）。
- 删除此前批量插入的纯文字链区块；全站禁止 qpet，新增 scripts/verify-friendlinks.mjs 机器断言（含故障注入）。

## 2026-12-10 · 9cbb577 · 看韩剧新增《出租车司机》《辩护人》政治题材卡

- 站长给两条 ncat30 详情页（240070《出租车司机》、28192《辩护人》），要求「挂看韩剧那个板块，打上政治标签即可。奈飞应该是有这个电影的。同步推一下」。《出租车司机》此前只在底部「影片档案」附页，看韩剧网格里确实找不到；本次两片都按年份插进 `#picks-dramas`（2017 卡在《寄生虫》之后，2013 卡在《医生》之后），四语卡片标签分别写 `电影 · 2017 · 政治` / `Film · 2017 · Politics` / `映画 · 2017 · 政治` / `영화 · 2017 · 정치`。
- ncat30 只当线索、不当事实源：该站有 cdndefend SHA-1 Cookie 挑战，解出 Cookie 后抓到原文把《出租车司机》写成普通「韩国剧情片」、首映日错写 2017-09-21（韩国实为 08-02），对光州事件只字不提。外网交叉核对 TMDB 条目 437068 / 242452 与 findmyvideos 后写四语文案；海报从 TMDB CDN 落地为本地 `assets/taxidriver-poster.jpg/webp`、`assets/theattorney-poster.jpg/webp`，来源写明经 TMDB 收录，页面与字典一律不出现 ncat30 域名。
- 正版渠道按区实查：《出租车司机》Netflix title **80200945** 只在日/韩在架，中文源不挂 Netflix 深链，挂台湾 Catchplay + 美国 Prime Video 并写红字说明；日/韩页挂 Netflix 按钮。《辩护人》Netflix title **70300787** 仅韩区在架（2026-12-10 核查），只有韩文页挂 Netflix 按钮，其余三语只写红字地区说明。title ID 跨区通用，是否可看由地区与账号决定，文案逐语写明。
- 校验改造：`SORT_RULES.drama` 的 order/year 补两个 slug，`NETFLIX_TITLE_ID` 按区补 `ja/taxidriver`、`ko/taxidriver`、`ko/theattorney`，按钮文案走 `NETFLIX_LABEL` 逐语锁定；新增 `checkPoliticalFilmCards` 锁卡片位置、四语政治标签、本地 jpg/webp、红字地区说明与盗版域名，补 3 组故障注入（删政治标签 / Netflix ID 漂移 / ncat30 链接回潮）。
- 变基到 `origin/main`（16b49f9）时处理了 README / CHANGELOG / PITFALLS / verify 脚本冲突，保留远端 12-08、12-09 全部改动；远端「四语 2 月平年 28 / 闰年 29」表述与 `LEAP_RULE` 原样保留，不再重复改。清掉旧批量操作留下的中文 README「友链」段（四语链接数 20 vs 5、行数 159 > 140 导致 CI 判红），HTML 里的 `nav.fln-net` 改标 `data-zh-only`，外文页不再带中文友链 nav。
- 验收：`VERIFY OK 906 nodes / 122 attrs`、`SELF-TEST 636/636 injected faults rejected`、README `fault injection: 5/5`、友链校验 OK；PITFALLS §161 记下 CRLF 故障注入静默失效的坑。

## 2026-12-09 · 22d1ba2 · 整站图片压缩 + 旧报入口 + 收尾积压改动

- 站长反馈「整站图片都需要优化，特别是玩游戏区域，以及一页差点找不到的旧报，大陆 IP 直连几乎不加载；先优化一次，再不行就要全站强推 VPN」。诊断：图片全是本地资源、无外链、SW 对图片已是 cache-first，真正问题是体积（原 10.4MB，单张最高 241KB、多张海报 1100px+、MV 1280px，游戏区 12 张海报集中加载）。
- **图片压缩**：先整目录备份到 `D:/WorkBuddy-Cache/backup/why-i-like-korea-assets-20261209/`（不动 C 盘），再用 ffmpeg 批量重编码——JPG q:v 6（约 q82）、WebP q66、长边≤900（只缩不放），文件名不变。149 张变小、52 张无增益跳过、0 失败；异常偏大的 `mv-hari-gwiyomi.webp` 从压后 JPG 以 q58 重生（65KB→18KB）。整站图片 **10.4MB → 6.54MB（降 37%）**；全部可解码、所有 WebP < 对应 JPG。
- **旧报入口**：「差点找不到的旧报」=`report/bolbbalgan4/`（脸红思春期专题，4 个专题里唯一没在主站挂入口的）。在中文源 BOL4《给你宇宙》卡下补 `pick-report-link`，build-i18n 重建四语（三语自动回指 `../report/bolbbalgan4/`）。
- **缓存**：图片改内容但文件名不变，cache-first 会让回访用户继续拿旧大图——`sw.js` CACHE v6→v7。
- 一并收尾此前积压的本地改动：Stellar 专题 `report/stellar/`（中文，争议在 2014《Marionette》后的 19 禁转向而非《学习吧》本身）、Hari 按钮「看 MV」→「听歌」（网易云该曲无 mv 字段）、朴慧京附加按钮自闭合 `<a/>`+`<//a>` 坏标签（浏览器解析成幽灵锚点，截图两个空框）、GTA 국군 卡三一节背景备注 + 第二个按钮。
- 校验：`verify-i18n.mjs` 新增图片总体积上限（9MB）、SW v7、BOL4 四语专题入口断言 + 4 条故障注入；常规 `VERIFY OK 894 nodes / 120 attrs`、完整 `SELF-TEST 633/633`、friend-cards / README 四语 PASS。真实浏览器 DOM 确认旧报入口可点、4 个专题入口、94 个 picture 齐全。

## 2026-12-08 · 7d4f88e · 脸红的思春期专题页补「听歌」按钮（主站三条 MV 链）

- 站长追问「思春期的独立专题页，也没推送？没有加按钮？」：核查该页早在 b5c55de 已推送、当前也在 `origin/main`，但确实只有顶部 YouTube 专题视频与来源链接，没有像 IU / 朴慧京卡那样的可点歌曲按钮。
- 在 `report/bolbbalgan4/index.html` 新增 `id="listen"` 段「想听歌：三首官方 MV」，沿用主站《给你宇宙》卡的三条 QQ 音乐链（主按钮《给你宇宙》2016，两个 secondary 为 2020《Filmlet》里的 Dancing Cartoon / Red Lipstick），并写明不是新推荐；目录加第 07 项，来源顺延为 08。中文版仍引用 YouTube 来源（顶部「专题视频」+ 来源 [4]）不变。
- `scripts/verify-i18n.mjs` 在 bol4 专题页断言里锁死 `id="listen"`、三条 QQ 链接与 featured/secondary 层级，新增 1 条故障注入（删掉按钮块）。全量校验：`VERIFY OK 894 nodes / 120 attrs`、`SELF-TEST 617/617`、friend-cards / README 四语一致 PASS。本次未改 SW 缓存资源（只动专题页与校验脚本），无需 bump `CACHE`。

## 2026-12-08 · fc6b0d8 · 根治"闰年日期修复被旧缓存挡住不生效"

- 用户第三次反馈年龄弹窗 2 月日期"还是没改"（截图 2001 年 2 月 28 日）。真实浏览器 CDP 实测：线上两个弹窗（FIESTAR / GIRLCRUSH）闰年算法其实一直正确——2024/2000 年 2 月 29 天、2001/2025 年 28 天、4 月 30、1 月 31，校验里 `yy % 400 === 0` 断言与故障注入也早已锁死。根因是**缓存**：HTML 里 `<script src="assets/app.js">` 无版本号，SW 又是 stale-while-revalidate（先给缓存、后台才更新），用户反复刷新拿到的还是旧脚本，修复根本没进浏览器。
- 修复：四语页 app.js 引用加 `?v=6` 缓存破坏参数（全新 URL 必走网络）；`sw.js` 的 HTML/CSS/JS 从 stale-while-revalidate 改为 **network-first**（先取网络最新版、失败才回缓存），CACHE v5→v6。此后任何代码改动下次刷新即生效，不再被旧缓存挡住。
- 校验：`verify-i18n.mjs` 新增两条断言（四语 app.js 必须带 `?v=` 版本号、SW 不得退回 stale-while-revalidate），并修 `REQUIRED_ASSETS` 比对忽略 query；更新 1 条过时 fault、新增 1 条缓存版本号 fault。主校验 `VERIFY OK 894 nodes / 120 attrs`，SELF-TEST 616/616 全判红。friend-cards、README 四语一致性全绿。

## 2026-12-08 · e0666ce · IU 四首合并为一张主卡（Blueming）+ 三个独立附加按钮

- 用户看脸红的思春期（universe）卡的「主按钮 + 两个独立 secondary 按钮」样式后，指出 IU 那四首之前只做成了四张各自单按钮的卡，要求照同款「加按钮」。经确认：四首合成一张主卡 + 三个附加按钮，且朴慧京卡一起统一按钮文案。
- 保留 `iublueming`（Blueming，2019-11-18，用户给的首个 IU 链接、代表作）作主卡，删除 `ncelebrity`/`iubbibbi`/`high4spring` 三张独立卡；主按钮挂本卡 MV，下方三个 secondary 按钮依次挂 Celebrity（2021-01-27）、BBIBBI（2018-10-10）、High4 与 IU 合作曲《봄 사랑 벚꽃 말고》（2014-04-08），按发行时间倒序。中文页四按钮全网易云（主 MV + 两 song + 一 MV），其他三语四按钮全 YouTube（1theK 官方）。四语 why/note 均写明「下方是同一歌手另外三首、非本卡同一首歌」。
- 朴慧京卡英文附加按钮文案统一为 `Lemon Tree (레몬트리) - same singer, another song (2013)`（去掉 "Also by the same singer:" 前缀，与 IU/universe 格式一致）。
- 校验：`scripts/verify-i18n.mjs` 从 KPOP_IMAGE / KPOP_ZH_LINK / KPOP_YT_ID / MUSIC_DATE / MUSIC_DATE_TEXT / SORT_RULES.music.order+year 删除三首旧卡条目，新增 `iublueming` 专项断言锁死四链接（中文四网易云禁 YouTube、外文四 YouTube 禁大陆链接、3 个 secondary 按钮、note 提附加曲名）+ 三首旧卡不得残留断言。SW 缓存 v4→v5。
- 校验全绿：`VERIFY OK 894 nodes / 120 attrs`、friend-cards OK、README 四语一致性 PASS；故障注入实测（改坏 Celebrity 附加链接 → `VERIFY FAILED: zh: iublueming 附加 Celebrity 链接缺失`，恢复 → 全绿）。

## 2026-12-08 · d427ae7 · 新增朴慧京《나 매력없니..》卡（双按钮：网易云 MV + 附加 Lemon Tree）

- 用户给了网易云 MV 22613552（朴慧京《나 매력없니..》，2009-03-24，feat. 상추）与附加推荐 song 26300126（同一歌手《레몬트리 / Lemon Tree》，2013-05-14，专辑《Happiness Rewind》），要求「YouTube 你去找」。
- YouTube 服务端搜索 + oembed 验证：主推 `oSN3DJBs2h4`（박혜경 - 나 매력 없니.. (feat. 상추) [Official Video]，频道 워너뮤직코리아 / Warner Music Korea）；附加 `c7KXtINADRo`（박혜경 - Lemon Tree (Official Video)，同频道）。两首均为官方频道视频。
- 新增 K-pop 卡 `parkhyemyeok`，按发行时间降序插在 narshapiripapa（2010）与 nobody（2008）之间（2009）；四语同步：中文页双按钮均网易云（主 MV + 附加曲），其他三语双按钮均 YouTube（主 + 附加），note 四语写明「附加曲与主曲不是同一首歌」。缩略图 `assets/mv-parkhye-myeok.jpg/.webp`（YouTube 官方 MV 缩略图，署名华纳官方频道）。
- 校验：`scripts/verify-i18n.mjs` 加 `parkhyemyeok` 到 KPOP_SLUGS / KPOP_IMAGE / KPOP_ZH_LINK / KPOP_YT_ID / MUSIC_DATE / MUSIC_DATE_TEXT / SORT_RULES.music.order+year，新增专用断言锁死双按钮四链接（中文禁 YouTube、外文禁大陆链接、secondary 样式、note 提附加曲名、图片署名华纳）+ 3 条故障注入。SW 缓存 v3→v4（页面与图片变更需强制刷新）。
- 校验全绿：`VERIFY OK 915 nodes / 123 attrs`、friend-cards OK、README 四语一致性 PASS；故障注入实测（改坏附加曲链接 → `VERIFY FAILED: zh: parkhyemyeok 附加曲链接缺失`，恢复 → 全绿）。

## 2026-12-08 · 2bc2d24 · 修正四语 README 的 2 月闰年表述（平年 28 / 闰年 29）

- 站长重申长期规则「2 月份要计算年份，不是每一年的 2 月都有 28 号」。全面排查确认：年龄弹窗代码逻辑、线上 `app.js`、四语 i18n 提示文案、校验脚本断言本就正确（Edge CDP 实测 2024-02=29 天、2025-02=28 天、2000 闰 / 1900 平，日下拉按年/月重建）；唯一错的是四语 README 写死「2 月不再出现 29/30/31」，把闰年的 29 号也排除了，与规则冲突。
- 修正 README.md / README.en.md / README.ja.md / README.ko.md 的表述：改为「2 月按年份算天数，平年 28 天、闰年 29 天（不是每年都只有 28 号），只有 30/31 永不出现；4/6/9/11 月 30 天，其余 31 天，提交时再校验一次」。
- `scripts/verify-readme-i18n.mjs` 加 `LEAP_RULE` 四语断言：必须写明平年 28 / 闰年 29，禁止旧「2 月不再出现 29」表述回潮；故障注入 3→5（抹掉正确表述、塞回旧错误表述各一条）。独立实测：改坏后判红 2 条、恢复后全绿，确认断言非摆设。
- 校验：`VERIFY OK 908 nodes / 122 attrs`、`fault injection 5/5 detected`、friend-cards 全绿；本次未改被 SW 缓存的资源（只动 README 与校验脚本），无需 bump `CACHE`。

## 2026-12-08 · b5c55de · 脸红的思春期中文专题页（YouTube 来源）+ 看韩剧 BGM 全面换 Spotify + K-pop 新卡

- 站长给 DenQ来了的 YouTube 解说视频 `s1dTRTi3qsI`（《曾经的好友，如今的误会..脸红的思春期 为什么只剩一个人了？》，2024-10-04），要求开专题页、暂时只做中文版，但中文版仍引用 YouTube 来源。新建 `report/bolbbalgan4/index.html`：复用 tara/minty 的专题页样式骨架，中立口径写 2019 年成员变动（只列可核实时间线、区分当事人说法与网友猜测、不替当事人下结论）；封面用该视频缩略图 `assets/report-bolbbalgan4-thumb.jpg`，header「专题视频」按钮与时间线来源均指向这个 YouTube 视频，并明确标注它是二手解说、事实以官方声明为准。页面与 minty/tara 互链、回指 K-pop 卡片。
- sitemap 加 `report/bolbbalgan4/` 条目；`verify-i18n.mjs` 的专题页 URL 计数 2→3、加 sitemap loc 断言、`state.reportBol4` 加载与内容断言（关键人物/日期/中立口径/YouTube id/互链齐全，猜测不得写成结论），新增 4 条故障注入（删页 / 删 YouTube 来源 / 猜测写成结论 / sitemap 删条目）。四语 README 文件结构同步加行。
- 同批完成站长此前要求的「看韩剧板块外文页 YouTube 全换 Spotify」（27 首 OST，中文页仍走网易云/QQ）：改 `assets/i18n.js` 三语 BGM 值后跑 `build-i18n.mjs` 生成四语页；`BGM_PICKS` 登记同步换 Spotify id。太阳的后裔卡换歌：删 Talk Love，改挂 K.Will《이러지마 제발》（Part.3，网易云 song 26209620 / Spotify `5dh87xGcp4YqDFBc86Mh47`）与 CHEN《Everytime》（Part.2，网易云 404184562 / Spotify `1D6lK8qADoErTTLkY4YBfM`）。
- 新建《鬼怪》剧卡（海报 `goblin-poster.jpg/.webp`）挂 CHANYEOL《Stay With Me》BGM；听 K-pop 区新增 10 张卡（YENA 캐치캐치、Narsha 삐리빠빠、Hari 귀요미송、K/DA POP/STARS、IU Blueming/BBIBBI/Celebrity、High4 봄 사랑 벚꽃 말고、랄랄 Square Eyes、ASMRZ 잘자요 아가씨），中文挂网易云/QQ、外文挂 YouTube 官方 MV，各卡配本地 jpg+webp 缩略图与四语文案；`SORT_RULES.music.order` 从 HTML 实际顺序同步，四语一致。
- 同名文件内容变更按 README 规则 bump SW 缓存 `why-i-like-korea-v2` → `v3`，校验断言同步。修 3 条因 BGM 换 Spotify 而失效的故障注入：改为按 `data-i18n` key 定位 BGM 行替换链接（`replBgmLink`），不再硬编码会过期的 YouTube id。
- 校验：`VERIFY OK 908 nodes / 122 attrs`；故障注入自检全判红（含 4 条新注入）；README 四语一致性 PASS。

## 2026-12-07 · 19a4010 · 《太阳的后裔》补挂 K.Will《말해! 뭐해?》（Talk Love）BGM

- 站长给网易云单曲 `417859045`（K.Will《말해! 뭐해? / 说!干什么?》，《太阳的后裔》OST Part.6），指出「看韩剧」该卡下面没推这首歌。核对该剧卡片只有观看入口、无 BGM 行，确认遗漏。
- 按剧集卡 BGM 既有规格补齐四语：中文页挂网易云单曲页（去掉 `uct2` 账号令牌，只留 `song?id=417859045`）；en/ja/ko 三页按「外文优先 YouTube/Spotify」口径挂 MUSIC&NEW 官方 MV `SdHQkkRc-hc`（2016-03-18 发行、官方频道上传，非粉丝剪辑），歌名用 Talk Love / 말해! 뭐해?，说明写明 OST Part.6 与平台。
- 四语字典同步新增 `picks.taeyang.bgm` 键；`verify-i18n.mjs` 的 `BGM_PICKS` 登记 taeyang 这首的 id / 歌名 / 四语说明文案，并沿用既有 BGM 断言锁死中文页只挂网易云、外文页只挂 YouTube、四语行数一致、不得带 `uct2`。
- 同名文件内容变更按 README 规则 bump SW 缓存 `why-i-like-korea-v1` → `v2`，校验断言同步；校验 `VERIFY OK 837 nodes / 112 attrs`、`SELF-TEST 608/608`。

## 2026-12-07 · 5fa7731 · 四语页面接入 Service Worker 缓存

- 站长要求「四语页面加个缓存，以后刷新不用重拉」，确认走访客浏览器缓存层。新增站点根 `sw.js`：预缓存四语页面 + CSS/JS/favicon；HTML/CSS/JS 用 stale-while-revalidate（命中缓存立即返回、后台静默更新），图片用 cache-first（不重复下载）；activate 清理旧版本缓存，`clients.claim()` 让首次访问即受控。
- 注册逻辑放在 `assets/sw-register.js`，用 `document.currentScript.src` 推导 `../sw.js`。这样构建脚本把外文页的 `src="assets/..."` 改成 `../assets/...` 后，四语页解析出的 SW 仍是站点根同一个文件，不必在 build 脚本里加特例。中文页注册 `assets/sw-register.js`，外文页 `../assets/sw-register.js`。
- 校验锁定 sw.js 存在、缓存版本 `why-i-like-korea-v1`、install/activate/fetch 三监听、四语预缓存列表、stale-while-revalidate 的后台更新语句、注册脚本相对 URL 与四语注册路径；故障注入新增 6 条（删 sw.js / 删 fetch 监听 / 降级成 cache-first / 删外文预缓存 / 外文页路径回退 / 注册脚本丢脚本相对 URL），自检 602→608 全判红。四语 README 写死「同名文件内容变更必须 bump `CACHE` 版本并同步校验断言」。
- 验收：`VERIFY OK 836 nodes / 112 attrs`、`SELF-TEST 608/608`，README/友链全绿；Edge CDP + 本地 HTTP 实测 SW 注册成功、controller 生效、9 条预缓存路径齐全，断网刷新仍返回完整页面（85 张卡、标题正常）。

## 2026-12-07 · 14485ee · 朴振英宣传 MV 融合进旅游大亨游戏卡

- 站长两张截图指出：朴振英《모두의마블 Song（旅游大亨之歌）》宣传 MV 单独占一张卡，要求「融合，MV 融合到游戏卡片下面，加按钮就行了」。删掉独立 momasong 卡，MV 改为《旅游大亨》游戏卡 actions 末尾的 `pick-link-secondary` 按钮，四语直挂 Netmarble 官方 YouTube 2lTXrUiOhB4（去 si）；中文源对该卡按整卡白名单放开 YouTube，其余内容仍按港区禁挂。
- 四语 i18n 删除 `picks.momasong.*` 全部 22 行键，`picks.modoomarble.actions` 按语言补上 MV 附加按钮；孤儿封面 `assets/mv-modoomarble-song.jpg/webp` 删除。手游区排序由 5 张变 4 张（2025 / 2023 / 2022 / 2013 降序不变）。
- 校验改造：排序规则去 momasong、中文源 YouTube 白名单换成旅游大亨卡、新增四语「恰好 1 个 secondary MV 按钮 / 独立卡与旧封面不得回潮 / 禁 QQ 单曲页 / 禁 si」断言；故障注入 600→602（独立卡回潮、死链、按钮删除、按钮升为 featured、旧封面残留、中文换 QQ 单曲页），全判红。四语 README 写死「同一游戏/作品的宣传 MV 不单独开卡」。
- 验收：`VERIFY OK 836 nodes / 112 attrs`、`SELF-TEST 602/602`，README 与友链校验全绿；Edge CDP 四语实测手游区 4 张卡、旅游大亨卡 1 张、MV 按钮 1 个且为 secondary、momasong 引用 0、旧封面引用 0。

## 2026-12-07 · bc3569e · AI 视频卡封面与四语描述对齐实际链接视频

- 站长截图指出 AI 视频卡缩略图不对、描述若有误一并改。实查链接 `Xs4nzxrSVgA`：oEmbed / yt-dlp 显示该视频是 조선힙스터 频道《도포자락 Flow》，2026-04-28 上传、3 分 44 秒，标签含 `ai music video`；卡片仍是 2026-12-04 建卡时的 도깨비비트《인간이 되라》封面与 2026-11-28 / 4 分 43 秒文案。2026-12-06 只换链接时站长说「其他的不管」，本次明确要求一并修正，故整卡同步。
- 封面换成该视频 `maxresdefault`（1280×720），落地为 `assets/mv-joseonhipster-flow.jpg` + `.webp`，旧 `mv-dokkaebi.*` 不再被引用；中文源页与四语字典的 imageAlt / imageCredit / 标题 / 描述 / why / note 全部改写为新曲名、真实上传日与时长，保留 AI 标记、非官方发行披露与四语直挂 YouTube 的口径。
- 校验把新封面文件名、真实标题/日期/时长写成断言，列出旧歌名、旧封面文件名、旧日期与旧时长黑名单，按 AI 卡 DOM 边界与 `picks.aivideo.*` 节点范围检查（避免把别的卡的 2026-11-28 误判），新增 4 组故障注入（封面回退 / 标题回退 / 日期回退 / 时长回退）；自检 596→600 全判红。四语 README 把「换 YouTube 链接必须同步换封面/标题/描述/日期/时长」写死为长期规则并同步。
- 验收：`VERIFY OK 842 nodes / 113 attrs`、`SELF-TEST 600/600`，README 与友链校验全绿；Edge CDP 四语实测图片 1280×720 加载成功、标题/日期/链接正确、旧文案 0 残留。

## 2026-12-07 · 4807aab · 李贞贤两曲合并为一张卡（BOL4 格式）

- 站长要求「李贞贤那个，参考 BLO4，不要两张卡片放同一个歌手，首推哪个你决定」。BLO4 即脸红的思春期（Bolbbalgan4），站点已有《给你宇宙》卡：主推曲 featured 按钮 + 同一组合另两曲 secondary 按钮。按此格式把李贞贤《와（Wa）》与《바꿔（换掉）》合并为一张卡。
- 首推《와》：首专第一主打、连续三周榜首、扇子舞标志曲、郑秀文翻唱《独一无二》，代表性最强。《바꿔》降为 `pick-link-secondary` 附加按钮，备注写明「与本卡不是同一首歌」。中文页两按钮分别挂 QQ 音乐 MV（`o0025ox8w2q` / `h0015eyon6w`），外文页两按钮都挂 Spotify 专辑 `2DGCxLMvM06pMkTOEsx3x6`（两首同收于此）。
- 删除 `leejunghyunchange` 整张卡与四语 25 个键，`leejunghyunwa` 的 why / actions / note 四语重写；封面只留《와》现场版。校验侧从 `MUSIC_DATE` / `MUSIC_DATE_TEXT` / `SORT_RULES.music.order+year` / `THREE` / `WHY_SLUGS` 移除 change，给 wa 加 `extraZh` / `extraForeign` 断言（附加按钮必须在同一张卡、不得回潮成独立卡），新增 2 组故障注入（删附加按钮 / 另起独立卡）。自检 594→596 全判红，`VERIFY OK 842 nodes / 113 attrs`。
- 踩坑：批量替换只命中 `leejunghyunwa` 键的第一次出现（en 块），导致三语内容全堆进 en 且被覆盖成韩文；改为按出现顺序逐块替换三个锚点后修复。四语 README 写死「同一歌手不拆卡」规则并同步，README 校验全绿。

## 2026-12-07 · a7664df · README 补线上验收排障规则（四语）

- 站长确认：写进用户级长期记忆的规则，也要同步进项目 README。补写「线上验收排障」条目到四语 README：本机 curl 访问 GitHub Pages / raw / API 返回 `http=000`（退出码 35、`CRYPT_E_NO_REVOCATION_CHECK`）是 schannel 吊销检查失败叠加 DNS 解析到回环地址，不代表线上没发布；应改用 PowerShell `Invoke-WebRequest -UseBasicParsing` 或 Edge 无头浏览器复测，HTTP 200 且线上页面与本地文件逐字节一致才算验收通过。
- 该规则来自实测：换通道后四语页面均 HTTP 200 且与本地生成文件 SHA256 一致，Edge CDP 打开线上 URL 截图验收通过——此前多轮「线上验收受阻」的结论作废。
- `verify-readme-i18n.mjs` 全绿（4 READMEs / 13 sections / 5 urls / 6 table rows，故障注入 3/3）。

## 2026-12-07 · 9356c79 · 补齐 K-pop 区全部推荐理由

- 站长指出音乐区很多卡没写「为什么推荐」。逐张核对 39 张卡的标题、简介与备注后补写四语文案：中文写进 `.pick-why`，en/ja/ko 写进 `assets/i18n.js`；覆盖歌曲卡、平台卡（1theK / Melon）与 AI 视频卡。涉政治题材的一张只做中性描述，不替站点表态。
- 批量插入时踩坑：三种译文因正则反复命中同一条 note 而全堆进 en 字典，回滚后改为按字符串字面量结尾定位三个锚点，并修正 zip 解包错误（详见 PITFALLS 第 156 条）。
- 校验新增 `WHY_SLUGS` 白名单（44 张卡）全量断言：每张卡必须有中文 `.pick-why`、三语 why 键与本地标签，中文标签泄漏判红；新增三条故障注入（删中文段落 / 外文标签回中文 / 删外文键）。自检 591→594 全判红，三语节点数 810→849。四语 README 写死「每张卡必须有推荐理由且新卡进 `WHY_SLUGS`」规则。
- 验收：`VERIFY OK 849 nodes / 114 attrs`、`SELF-TEST 594/594`，`verify-readme-i18n.mjs`、`verify-friend-cards.mjs` 全绿；Edge CDP 截图抽查中/英/日/韩四语卡片渲染。

## 2026-12-07 · 4421f53 · 修正时间顺序 + 补三首歌 + 年龄门槛与日期重做

- 站长截图指出音乐首卡 N.Flying《Rooftop》标 2019 却排在张民皓 2026 之前。根因：`checkDescending()` 只认 `SORT_RULES` 白名单，Rooftop / KCM 漏在名单外被跳过。改为四区按下一分区边界截断 DOM，区内所有卡必须与 `order` 逐字一致（含重复检测），并把 Rooftop 移到 2020 与 2019 之间、KCM 移到 2010-08 与 2010-01 之间；手游区 `modoomarble`（2013）与 `momasong`（2016）顺序也一并交换。四语 README 写死「按发行日降序到日 + 新卡必须进 `order/year/date`」规则。
- 补录三首歌：①李贞贤《바꿔（换掉）》QQ 短链 `8d2rPY7i5cDo` → `https://y.qq.com/n/ryqq_v2/mv/h0015eyon6w`，外文走 Spotify 专辑 `2DGCxLMvM06pMkTOEsx3x6`；②李贞贤《와（Wa）》短链 `aIVlH0j` → `https://y.qq.com/n/ryqq_v2/mv/o0025ox8w2q`，外文同专辑；③J.Fla《Shape Of You》翻唱，中文短链 `ey4vD6G4eufS` → `https://y.qq.com/n/ryqq_v2/mv/u00239ezh8g`，外文 YouTube `MhQKe-aERsU`（去 `si=`）。原唱 Ed Sheeran 只写进备注：中文 `Ed Sheeran（艾德·希兰）`，外文只留 `Ed Sheeran`。三卡按发行日插位（1999-10-09 / 1999-10-02 / 2017-01-13），配本地 jpg + webp 封面与来源标注。
- 年龄门槛：GIRLCRUSH / FIESTAR 按钮由 `<a href>` 改为无 `href` 的 `<button data-age-href>`，`app.js` 改读 `data-age-href`，CSS 补按钮复位样式；浏览器状态栏不再暴露目标链接。日期下拉改为按年/月重建 `<option>`，2025-02 只有 28 天、2024-02 有 29 天、2025-04 有 30 天，提交时仍做二次校验。
- 校验：`verify-i18n.mjs` 新增三卡链接/封面/备注/四语渲染断言、门槛按钮无 href 断言、日下拉重建断言和 8 组故障注入（Rooftop 挪回首卡 / J.Fla 删卡 / Spotify 换回 QQ / 漏原唱备注 / 外文塞回中文名 / 门槛 href 回潮两处 / 日下拉回退两处）；自检 583→591 全判红。重建后 `VERIFY OK 810 nodes / 114 attrs`，`verify-readme-i18n.mjs`、`verify-friend-cards.mjs` 全绿。Edge CDP 截图验收 zh/en/ja/ko 十二张新卡截图与年龄弹窗，DOM 实测门槛按钮 `href=null`、日选项数正确。PITFALLS 新增第 153–155 条，四语 README 同步。

## 2026-12-07 · 254362e · 新增 ZICO《아무노래（Any song）》推荐卡

- 站长给 QQ 音乐分享短链 `https://c6.y.qq.com/base/fcgi-bin/u?__=bmoXrnle0KRL` 与对应 YouTube `https://youtu.be/UuV2BmJ1p_I?si=KFrg9mUYdT7nwdKt`。按站点已有规则展开短链到 `https://y.qq.com/n/ryqq_v2/mv/u00335a4u2j`（剥掉 ADTAG / redirecttag / mnst），YouTube 去掉 `si=`，只存 `https://youtu.be/UuV2BmJ1p_I`。
- 实查：QQ 落地页标题为 ZICO《아무노래》官方 MV、发行 2020-01-13；YouTube oEmbed 与 yt-dlp 显示 1theK (원더케이) 上传、同一天、时长 4 分 07 秒，确认两条是同一支 MV。
- 新增 K-pop 推荐卡（四语）：中文页挂 QQ 音乐官方 MV，en / ja / ko 挂 1theK 官方 YouTube；按发行日插在 minnie（2023-01-26）之后、minty（2019）之前，没有按添加时间随手塞末尾。封面用 YouTube maxresdefault 本地化为 jpg + webp，标注 1theK 来源与四语 alt。每语带独立「为什么推荐」段落，只写可核实的制作与发行信息。
- 校验：`verify-i18n.mjs` 白名单加入 `zicoanysong`，锁定分区链接、短链回潮、封面、四语键与译文渲染；新增 8 组故障注入（删卡 / 短链回潮 / 中文页换 YouTube / 删推荐理由 / 删封面 / 断 WebP / 标题回中文 / 外文页泄漏大陆链接）。自检 575→583 全判红，重建后 `VERIFY OK 789 nodes / 111 attrs`。README 四语同步，PITFALLS 新增第 152 条。

## 2026-12-06 · 友链卡片网格（d8418cb）

- 友链从单列列表改为三列自适应卡片网格（圆角、边框、悬停反馈），链接与文案不变。
- 新增 `scripts/verify-friend-cards.mjs`：校验卡片结构与安全外链属性，并注入故障确认判红。

## 2026-12-06 · 99a39ae · 去掉推荐理由冒号 + 换 AI 视频链接

- 站长截图反馈两处：①「为什么推荐：这首歌不是靠舞台声量」这里的冒号去掉，其余文案不动；②AI 视频卡 YouTube 链接从 `VLhBeXzLmM8` 换成 `Xs4nzxrSVgA`。
- 只改中文源页这一处 `<strong>为什么推荐</strong>：` → `<strong>为什么推荐</strong>`；四语字典只改 `picks.aivideo.actions` 的 href，专辑介绍、发布日期、AI 标记、封面等全部保持原样。链接按本站既有规则不带 `?si=` 跟踪。
- 新视频实为 조선힙스터 频道 2026-04-28 上传的「달빛 아래 도포자락…도포자락 Flow」，与卡片原描述的 도깨비비트《인간이 되라》不是同一条；站长明确「其他的不管」，故未改标题/描述/日期，只按要求换链接。
- 校验：`verify-i18n.mjs` 锁定新链接、禁旧 ID 回潮、禁 `si=`、中文推荐理由标签后禁冒号；补两组故障注入（冒号回潮 / 旧链接回潮），`VERIFY OK 782 nodes / 110 attrs`、`SELF-TEST 575/575` 全判红。
- 合并远端友链提交时，远端基于旧快照把《给你宇宙》译名弹窗整块删掉、友链译文回退；本地按当前态恢复源页与生成页，只保留远端新增的「隧道 · 九十秒」`friendLinks.sim` 四语键与链接钩子，白名单 + 中文残留词表同步补 `sim`，另加 1 组注入（英文页 sim 描述回中文）确认判红。

## 2026-12-06 · ba48911 · 封面缩图与 AI 视频卡归位

- 站长截图反馈两张 grid 外独立卡的横图「太大了」：`GTA 국군` 与 `도깨비비트《인간이 되라》` 缩到 `min(360px, 100%)`，与独岛卡、1theK / MelOn 平台卡一致；CDP 实测图宽从通栏 1160px 降到 360px。
- 「别放游戏区」：AI 视频卡从「玩游戏 → 手游」里挪到「听 K-pop」音乐区，落在独岛卡与 1theK 卡之间；四语重建，链接、AI 标记、译文及原有白名单断言全部保留。
- 校验新增两条断言（CSS 缩图规则 + AI 卡必须位于 `picks-kpop` 之后、端游子标题之前）与两组故障注入，`VERIFY OK 780 nodes / 110 attrs`、`SELF-TEST 572/572` 全判红；实际做故障注入确认两条真接上，不是空转。
- 肉眼验收：Edge CDP 截 zh / en 两语 GTA 与 AI 卡，图宽 360px、卡片 1160px，AI 卡紧邻 1theK 卡，无中文残留。

## 2026-12-06 · 664dfa3 · 友链四语钩子补齐 + 语言码统一

- 站长截图指出英文页三条友链（日本恶性事件记录 / 隧道火灾怎么逃生 / 戒网瘾学校之后）仍是中文。根因：中文源页这三项漏了 `data-i18n` 钩子，`assets/i18n.js` 也没有对应键；生成器只翻译带钩子的节点，于是外文页整段保留中文。
- 补齐 `friendLinks.incidents / tunnel / camps` 的 name + desc 共 6 个键 × 3 语种，重建 en/ja/ko；英文页友链现为 `Japanese serious incident records` / `How to Escape a Tunnel Fire` / `After the Internet-addiction Camps`。
- 校验：`verify-i18n.mjs` 的 `FRIEND_SLUGS` 白名单从 7 项扩到 10 项，新增 10 条中文残留断言与 3 组故障注入，自检 567→570 全判红；另实际删掉源页一个钩子，确认校验判红（3 条错误）后恢复。
- 语言码：当前态文档（PITFALLS / README-细则 / HASH-MAP / 工作记忆）里的 `en/jp/ko` 统一为 `en/ja/ko`。保留 `jp-attacks` 仓库名、`itunes.apple.com/jp`、`amazon.co.jp`、`ja_JP` 等非语言码用法；历史 CHANGELOG 记录不改。

## 2026-12-06 · 5c7e368 · K-pop 区新增 N.Flying《Rooftop》推荐卡

- 站长发来 1theK 官方 MV（youtu.be/VpaUh_BGqE0）并确认「上哈韩站」。按《飞越13号房》卡片的规格做成真卡：本地封面、歌曲介绍、独立「为什么推荐」段落、分区 CTA，不是裸链接。
- 事实核对：2019-01-02 发行《FLY HIGH PROJECT #2》单曲，队长李承协作词作曲；发行一个月后从榜单千名外逆袭到 Melon / Bugs 第一，3 月 5 日拿下首个音乐节目一位。中文页引网易云单曲页（大陆未找到官方 MV 页），外文页引 1theK 官方 MV。
- 四语：`assets/i18n.js` 各补 7 个 html 键 + 1 个 attr 键；新增 `.pick-why` 样式，与「站长点评」区分；重建 en / ja / ko。
- 顺手修既有缺口：中文源页友链缺 `data-i18n` 钩子，而已发布的外文页有——重新构建就会退回中文。补齐 7 个站名 / 描述钩子，重建后四语友链保持译文。
- 校验：`verify-i18n.mjs` 新增卡片节点、推荐理由、分区链接、封面 jpg/webp 与译文渲染断言，故障注入 561→567 全判红；README 四语同步，自检数更新为 567/567。
- 验收：Edge 长图逐语看卡，中 / 英 / 日 / 韩封面、标题、介绍、推荐理由框与 CTA 均正常，无中文残留。

## 2026-12-05 · 死链修复：外文页专题入口回指中文专题页

- 全账号链接审计发现：四语首页里 `report/minty/`、`report/tara/` 两条专题入口在 en/ja/ko 页仍沿用中文源的相对路径，实际落到 `/en/report/…`，均为 404。中文专题页按站长口径只做中文，不扩四语。
- `scripts/build-i18n.mjs` 生成外文页时把 `href="report/` 改写为 `href="../report/`，四语页重建；中文源不动。
- `scripts/verify-i18n.mjs` 的 tara 入口断言按语言区分 zh/en/ja/ko，新增「外文页不得留裸 `report/` 入口」断言 + 1 组故障注入。`VERIFY OK 767 nodes / 109 attrs`、`SELF-TEST 561/561`。

## 2026-12-04 · 友链新增 crab-pain（二次改名 one-crab-note → crab-pain）

- 中文源友链列表新增「螃蟹有痛觉吗？」→ https://dujeongil-galaxy.github.io/crab-pain/ ，位置在投资理财之前；assets/i18n.js 的 en/ja/ko 各补 friendLinks.crab.name/desc，重建四语页。
- verify-i18n.mjs 的 FRIEND_SLUGS 加 crab、中文残留名单加新站名/描述，新增 2 组故障注入（英文页删螃蟹友链、日文站名退回中文）。`VERIFY OK 767 nodes / 109 attrs`、`SELF-TEST 560/560`。

# CHANGELOG

本站按「改动必记账」维护：改完代码 → 跑校验 → 用**真实提交号**记一笔 → 踩到的新坑写进 [PITFALLS.md](PITFALLS.md)。

## 2026-12-04 · 51981a2 · 独岛卡转四语 + 友情链接全量翻译

- 站长要求把独岛卡推到其他语言，并把友情链接「全部翻译，包括超链接和文字」。原先独岛卡是 `data-zh-only` 整卡中文专属，构建时从 en/ja/ko 直接剥离；友链标题、站名、描述则在四语页都留中文。
- 独岛卡去掉 `data-zh-only`，整卡的 label / 封面说明 / AI 标记 / 标题 / desc / 按钮 / note / 歌词摘要 / 来源说明 /  stanza 标签 / 37 行译文 / 末尾差评全部拆成 `data-i18n` 节点；`assets/i18n.js` 三语各补 52 个 html 键 + 1 个 attr 键（图片 alt）。韩文原文行保留，第二行译文按页面语言切换。
- 友情链接：标题 + 6 个站名 + 5 条描述全部拆成 `friendLinks.*` 键，三语逐条翻译；链接 href 不变。源码里的中文注释也改成英文，避免校验把注释当残留中文。
- 校验：`doKdo` 相关断言从「外文页不得外溢」改成「四语必须齐全」，新增独岛 16 键 / 37 行译文 / 友链标题与站名描述的四语渲染断言、中文文案残留断言；故障注入 554→558（删英文独岛卡、删日文歌词译文、英文站名退回中文、韩文友链标题退回中文），全部判红。`VERIFY OK 765 nodes / 109 attrs`，`SELF-TEST 558/558`。
- 浏览器验收：CDP 实看 en/ja/ko 的 `#friend-links` 与英文独岛卡，标题、描述、歌词按钮、折叠摘要均为目标语言，无中文残留。

## 2026-12-04 · 8462c49 · 仓库改名 why-i-like-korea，全站域名后缀同步

- 站长要求优化仓库名，并明确这次改动会同步改域名后缀。选 `why-i-like-korea`：正是四语 SEO 已定的核心长尾「为什么喜欢韩国」/ `Why I Like Korea`，比旧名 `a-reason-for-korea` 更短、可直接收录。
- GitHub API PATCH 改名，本地 remote 同步；全站 121 处旧 slug 替换（四语页、两个专题页、i18n 正文、构建/校验脚本、sitemap、robots、README、CHANGELOG/PITFALLS、项目记忆）。
- 校验新增「旧 slug 全站清零」断言（源码/生成页/专题页/sitemap/robots/README 分组）与 5 组回潮注入，`SELF-TEST 549→554` 全判红；`VERIFY OK 701 nodes / 108 attrs`。
- 浏览器四语核对 canonical / og:url / hreflang 全部指向新域名、无旧 slug、0 控制台错误；新 Pages 200，旧路径 404。
- README 精简：SEO 段去掉历史经过、提交身份段压成摘要，行数从 124 降到 118；「最近一笔」回填真实哈希。同批推送之前 4 个未推提交（9870893 / e76ee87 / bd2d5bb / 7b86099）。

## 2026-12-04 · bd2d5bb · GIRLCRUSH 分级标记统一为 18+/19+

- 站长发截图：「一个是 15+，一个是 18禁，你统一不行吗，这里改 18+ 韩语同步 19+」。FIESTAR 徽章是 `15+`，GIRLCRUSH 却是 `18禁`/`19금`，格式不一致。
- 按四语统一「+」格式：中文/英文/日文 `18+`，韩文 `19+`。不只改徽章——卡片说明、正文 desc、按钮文字、note、弹窗标题、弹窗正文、`ageDenied` 提示、源码注释全部同步；英文原本就写 18+，无需改。
- 校验的 `AGE_MARK`/`BADGE_MARK` 改为四语新值，韩文页断言不得再出现 `18禁`/`19금`/`18+`；新增 3 组注入（中文徽章回退 18禁、日文徽章回退 18禁、韩文徽章回退 19금），`SELF-TEST 546→549` 全判红。`VERIFY OK 701 nodes / 108 attrs`。
- 四语截图肉眼确认：徽章红底一致，中文 `18+`、韩文 `19+`，按钮与说明同步，无溢出。详见 [PITFALLS.md](PITFALLS.md) §145。

## 2026-12-04 · 9870893 · 两个年龄弹窗年月日全下拉 + 闰年日数

- 站长发截图：年份还是 `YYYY` 文本框，而且能选 `2月31日`；要求「全部做成下拉菜单，年龄从 1971 年开始，1970 年的统称为 1970 年之前；注意每个月 30/31 号，2 月算闰年」。
- 两个弹窗（FIESTAR 15+、GIRLCRUSH 18/19）的年份一律 `<select>`：首项 `1970年之前`（value `before1970`），其后 1971~今年逐年列出；JS `ageFillYears()` 在页面加载时自动补齐静态页之后的新年份，避免明年过期。
- 日下拉保留 31 个静态选项，但 `ageSyncDays()` 按年/月隐藏并禁用无效日：2 月 28 天、闰年 29 天，4/6/9/11 月 30 天，其余 31 天；年、月 `change` 都联动，选中日超出时自动收敛到当月最后一天。`before1970` 档按闰年处理（允许 2 月 29 日），提交时用 1968 这个闰年构造日期。
- 提交时 `ageParseBirth()` 再按当月天数校验一次，绕过 UI 塞 `2月31日` 也会被 `ageInvalid` 拦下，不会跳转；仍不核验身份、不联网、不存储。
- 四语新增 `ageYearBefore` 键，四语无效日期提示改为 1970/1971 新口径，不再出现 1900。
- 校验 `VERIFY OK 701 nodes / 108 attrs`，`SELF-TEST 534→546` 新增 12 组注入全判红；Edge 无头四语两卡实测 8 组：2024/2000 年 2 月 29 天、2025 年 28 天、4/11 月 30 天、31 日自动收敛、无效日期被拦且不多开标签；中文桌面与韩文手机截图肉眼确认。详见 [PITFALLS.md](PITFALLS.md) §144。

## 2026-12-04 · 81d6585 · GIRLCRUSH 卡片补可见 18/19 分级标签

- 站长发截图質问「标签呢，18、19禁标签呢？」——此前只在卡片的按钮与说明文字里写了 18禁/19금，卡片顶部没有像 FIESTAR 15+ 那样的红底徽章，肉眼扫卡片看不到分级。
- 按 FIESTAR 的 `.age-badge-row` 样式给 GIRLCRUSH 卡补红底徽章 + 说明：中文 `18禁`、英文 `18+`、日文 `18禁`、韩文 `19금`（韩国标准），四语说明分别写明「歌词含成人向暗示 / 本页按该级标注」。新增 2 个 html 键 × 3 语，英文页由构建脚本生成，中文源页文案即真相源。
- 校验新增 4 组故障注入（删中文徽章、删英文徽章、韩文徽章降级成 18禁、删徽章说明文案），`VERIFY OK 699 nodes / 108 attrs`、`SELF-TEST 530→534` 全判红。
- 四语 1440 宽截图肉眼确认：徽章在卡片顶部红底醒目，韩文页确为 `19금`，无错位；中文/韩文截图见 `D:/WorkBuddy-Cache/shots/arg-badge/`。

## 2026-12-04 · 2435201 · GIRLCRUSH 18/19 年龄门槛，两个弹窗月日改下拉

- 站长追问 GIRLCRUSH《오빠 나 믿지?》「没有做 18、韩国 19 年龄验证吗？」——核实：原卡只在文案里标 18禁/韩文 19금，按钮直接跳转，没有弹窗。按要求补上，并明确「韩国 19」按页面语言区分。
- 阈值：中文/英文/日文页 18 岁，韩文页 19 岁（韩国标准），app.js 用 `body[data-lang] === 'ko' ? 19 : 18`。四语按钮挂 `data-age-gate="girlcrush"`，中文 QQ 音乐单曲页、外文 YouTube 歌词版都走同一套门槛。
- 新增 `#girlcrush-age-modal`，文案 7 个 html 键 + 1 个 aria + 3 个 js 键 × 4 语；说明里写清各语标级差异。仍不核验身份、不联网、不存储，只按填写日期判定，未满拦截、满则 `window.open(..., 'noopener,noreferrer')`。
- 两个弹窗的月、日从数字输入改为 `<select>`（月 12 项、日 31 项），年仍是数字输入；CSS 让 select 与 input 共用样式，Tab 循环把 select 纳入。
- 修掉两个弹窗并存后的串台隐患：fiestar 的 gate 选择器从 `[data-age-gate]` 收紧成 `[data-age-gate="fiestar"]`，girlcrush 同理，各自只响应自己的按钮。
- 校验：`VERIFY OK 697 nodes / 108 attrs`，`SELF-TEST 521→530`（新增 9 组注入：删 gate、改阈值、取消拦截、删弹窗、月日历退输入/截选项、删错误文案、写 localStorage，全判红）。老注入 `data-age-form`、`window.open` 因出现两处而改数量断言 / 全量替换。
- 浏览器实测 84 项断言全过：四语各验证两卡成年/未成年/无效日期/满岁当天与差一天边界/居中/焦点/滚动锁/下拉项数/localStorage 为空；中文、韩文桌面与中文手机截图肉眼确认，韩文页标题显示「연령 확인 · 19금」。

## 2026-12-04 · a6eddc9 · FIESTAR MV 自评 15+，出生年月日门槛弹窗

- 站长追问网易云 `mv?id=10799469` 评论区，「确实容易引人不适，大量性暗示镜头」，推翻我此前「普通复古舞曲、不加标记」的轻率结论。实测：评论 threadId 是页面里的 `R_MV_5_10799469`（不是 `R_MV_<id>`），21 条评论热评两条（各 12 赞）直指性暗示；下载 MV 每 8 秒抽帧确认低胸、撩衣露腰、短裙扭舞反复出现。
- 站长问韩国/中国台湾分级口径（韩国最高青少年不可观看=19 禁、下一档 15；中国台湾限制级 18、下一档辅十五），最后定「给个 15+」。实现：FIESTAR 卡标题上方加红色 `15+` 徽章 + 说明「含性暗示镜头 · 建议 15 岁以上观看」；MV 按钮加 `data-age-gate="fiestar"`，点击拦截默认跳转、弹居中确认窗。
- 弹窗询问出生年月日（年/月/日三个数字输入），**不核验身份、不联网、不存储**，只按填写日期判断是否满 15 岁：未满 → 显示拦截文案、不跳转；有效且满 15 → 关闭弹窗并在新标签打开原 MV href（`noopener,noreferrer`）；无效日期 / 未来日期分别提示。支持 Esc、遮罩、×、取消关闭，焦点管理与 Tab 循环。
- 四语同步：中文源写 index.html，en/ja/ko 由 build-i18n.mjs 生成，新增 8 个 html 键 + 1 个 aria 键 + 3 个 js 错误提示键，note 与按钮文案四语都写明 15+ 与不核验不存储。
- 校验：`VERIFY OK 690 nodes / 107 attrs`，`SELF-TEST 521/521`（新增 13 组注入：删徽章（中/英）、删 gate 钩子（中/外文）、改阈值、取消拦截、取消跳转、删表单钩子、删日期输入、删错误文案、弹窗不居中、不拦截默认跳转、写入 localStorage，全部判红）。
- 浏览器实测 83 项断言全过：四语各验证徽章/初始隐藏/唯一 gate/居中/焦点/滚动锁/未成年拦截/无效日期/成年跳转与 `noopener`/满 15 当天放行与差一天拦截；手机 390 宽弹窗不溢出、三输入可见。桌面与手机截图肉眼验收。

## 2026-12-04 · 0b66330 · 全站图片 WebP 化 + 压缩，本地加载体积降到 40%

- 站长反馈「本站图片缓存（在本地浏览器上）加载有点慢」。排查：85 张图片全为未优化 JPEG，共 7.75MB；1280×720 缩略图单张 130–265K，而卡片实际最宽约 600px（手机 350px），像素严重过剩。
- 优化两步：① 全部 JPEG 重压缩（`quality=80` + progressive + 4:2:0），最长边限 1100px，JPEG 兜底 7.75MB → 5.11MB；② 每张图生成同名 `.webp`（`quality=78`），HTML 用 `<picture><source type="image/webp">` + 原 JPG 兜底，**浏览器实际下载 3.12MB，较原始降 60%**。全部 82 张卡片图 + 1 张档案页截图覆盖，四语页构建后各自 82 个 WebP 源。
- 顺带给所有 `<img>` 加 `decoding="async"`，避免图片解码阻塞主线程（档案页那张无 `loading="lazy"` 的图也补上）。
- **坑**：`build-i18n.mjs` 原本只改写 `href/src="assets/..."`，不认 `srcset`——外文页生成的 `<source srcset="assets/...">` 会去 `en/assets/` 找图直接 404。已补 `srcset="assets/` → `srcset="../assets/` 改写；外文页断言同步锁定。
- 压缩改了图片二进制，触发两张曾放反过的封面 MD5 锁（`mv-jeonwondiary.jpg` / `mv-daybyday.jpg`），按新内容更新哈希，防止误换图保护失效。
- 校验：`VERIFY OK 682 nodes / 106 attrs`，`SELF-TEST 508/508`（新增 4 组注入：中文源/外文页删 WebP 源、删 async 解码、删 WebP 实体文件，全部判红）。中文与英文页 1440 宽整屏截图肉眼验收，图片全部正常显示、无破图或裁切异常。

## 2026-12-04 · 74a2175 · Ailee / Apink 同名曲互注 + QQ 飞车四曲；三级菜单延迟放宽到 900ms

- 站长给两支同歌名视频（`hspqQuuuGIw` = Apink《NoNoNo》1theK 官方 MV；`6RXlK7x8eJc` = Ailee《No No No》MBCkpop 的 2013-07-24《Show Champion》舞台），要求「ailee 给 apink 备注，apink 的卡片给 ailee 备注」，并确认国内可能没有 MV。实查：Apink 有 QQ 官方 MV `t001962cjk2`，Ailee 无 MV，中文页挂 QQ 单曲页 `songid=4965851`；四语 note 都写明同名但不同歌手/不同旋律、Ailee 视频是舞台不是 MV。发行日期 Apink 2013-07-05、Ailee 2013-07-12，按日期降序分插 study 前后。
- 站长给四支「QQ 飞车」YouTube，要求中文 QQ 音乐→网易云→音乐页面，并提醒核对「瞎几把上传」的视频。逐条核对：2PM《Tik Tok》`0TpU6zoLSfc` 是 NeoYayoiza 转载的 Cass Beer 广告 MV 剪辑（非官方、但确是广告 MV，不是综艺），QQ/网易云都无 MV，中文挂 QQ 单曲页 `songid=106001351`；李昇基《정신이 나갔었나봐》`NaoZ70RMjC8` 是 1theK 官方 MV，QQ `d0013qi15gz`（2010-08-04）；Rain《하루도》用户给的 `h1lYgqtxcWU` 是粉丝字幕音频，改用唱片公司官方音频频道 `zlm7v_e8Mt8`，中文挂 QQ 单曲页 `songid=105788099`（2006-10-13）；Rain《I'm Coming》`yguo9JtpP8w` 是 RAIN 官方频道 MV，QQ `9TmcPIYxyz9`（2006-09-21）。四语都按发行日降序：2010-08-04 → 2010-01-12 → 2006-10-13 → 2006-09-21。
- 新增六张标准两栏卡与六张封面（`mv-apinknono.jpg` / `mv-aileenono.jpg` / `mv-losingmymind.jpg` / `mv-twopmtiktok.jpg` / `mv-notasingleday.jpg` / `mv-imcoming.jpg`），四语键、imageAlt 与 slug 驱动表全接齐。外文页 actions 一律 YouTube（去 `si=`），中文页无 YouTube。
- 站长反馈「玩游戏那个延迟还是不够，容易打滑」：三级菜单单独从 400ms 放宽到 **900ms**（二级保持 400ms），app.js 注释与 verify 分段断言同步改，故障注入改为「三级退回 400」判红。
- ~~站长问网易云 `mv?id=10799469` 要不要评级：核实为 FIESTAR《아무것도 몰라요（I Don't Know）》2013-10-31 官方 MV，普通复古舞曲内容，没有需要年龄提示的镜头，不加 18禁 一类标记；现有 FIESTAR 卡保持不动。~~ **此结论当日被站长推翻**：只看标题/封面就下判断，没翻评论也没看全片。评论区 21 条，热评「性暗示好强……现在找回来了真的好黄」（12 赞）、「这MV看不下去」（12 赞）；下载 MV 每 8 秒抽帧确认吊带低胸特写、撩衣露腰、短裙扭舞反复出现。建议加「含性暗示镜头」提示徽章（四语），不写「18禁」硬分级。已征询站长是否执行，**尚未改动卡片，等明确指令**。
- 校验：`VERIFY OK 682 translated nodes / 106 translated attributes`，`SELF-TEST 504/504`（新增 10 组注入：中文 MV 链接换 YouTube、Ailee 单曲页换 MV 页、四语互注删除、综艺声明删除、非 MV 标记删除、QQ 飞车标记删除、外文 YouTube 换错、日期抹除、排序串位、三级延迟回退）。桌面 1440 与手机 390 的音乐网格独立预览截图逐卡肉眼验收，六张新卡图文完整、无溢出或重叠。

## 2026-12-04 · e53c4d1 · 新建 Crayon Pop 卡 + AI 视频卡，全站 AI 内容加醒目徽章

- 站长给 `yMqL1iWfku4`（Crayon Pop《빠빠빠 Bar Bar Bar》官方舞蹈版），声明「以后国内源由我核实」。oembed 确认歌手歌名；QQ 音乐搜到官方 MV `w0016pwl1wi`（原版，2013-06-26 页面标注），新建 `crayonpop` 卡：中文 QQ 音乐官方 MV、en/ja/ko YouTube 舞蹈版（안무버전），note 写明「两版画面不同」，发行日期按韩国 2013-06-20。按日期降序插 study 与 jeonwondiary 之间，接入 7 张 slug 表。
- 站长给 `VLhBeXzLmM8`（도깨비비트《인간이 되라》），指明「这个也是 AI，推上去」。实测频道 2026-11-28 上传、4:43；QQ 音乐/网易云搜不到该视频（同名曲是 2007 乌龟组合，无关），确认国内无收录。新建 `aivideo` 卡，照 momasong 做 grid 外独立卡 + 中文源 YouTube 整卡白名单，四语直挂原频道；文案写明「AI 创作 · 非官方发行」、不冒充官方 MV。
- 站长要求「其他的该给 AI 标记的，单独给一个 AI 标记，要求清晰可见」。新增 `.ai-badge` 紫色高对比药丸 + `.ai-badge-text` 文字，四处覆盖：AI 视频卡（AI 创作·非官方发行）、hangroove（AI 参与制作）、独岛卡（AI 整理歌词）、链游声明（AI 生成）；四语同步。verify 补 AI badge CSS/HTML 断言与专项链接锁，`SELF-TEST 483→494`（11 组新注入全判红）。封面 `assets/mv-crayonpop.jpg` / `assets/mv-dokkaebi.jpg`（均 1280×720 官方缩略图）。

## 2026-12-04 · 9e289be · 新建 PSY 卡（Gangnam Style / KOREA），同一歌手双曲

- 站长给两支官方频道视频（`9bZkp7q19f0` Gangnam Style、`rpYq1lSce1U` KOREA），要求自己去 QQ 音乐找 MV、同步、推送，强调「同一歌手」。oembed 实测两支均 PSY（싸이）官方频道，确认同歌手。
- QQ 音乐 MV 实测：`j0015nxvoyg`（Gangnam Style，PSY/泫雅，2012-07-17）、`z0029kyzl91`（KOREA，PSY，2012-07-18）；站内原无 PSY 卡，新建一张，两首放同一卡。中文页两首全挂 QQ 音乐大陆通道，en/ja/ko 两首全挂 YouTube（`9bZkp7q19f0` / `rpYq1lSce1U`），去掉 `si=` 跟踪。
- 封面 `assets/mv-psy.jpg`（1280×720，Gangnam Style 官方 MV 缩略图）。四语 label/title/desc/actions/note/imageAlt/imageCredit 齐全，note 写明同一歌手、平台分工、发行日期 2012-07-15。按发行日期降序插在 fourminute 与 daybyday 之间（2012-07-15 在 2012-07-03 前）。
- 校验补 PSY 专项断言（两首 QQ ID、两个 YouTube ID、中文禁 YouTube、外文禁大陆链接、无 si、note 关键词、四语同步）与 6 组故障注入（互换两个 QQ 链接／换外文 YouTube ID／中文挂 YouTube／note 删同歌手说明），确认判红。新 slug 接入 KPOP_SLUGS/IMAGE/ZH_LINK/YT_ID/MUSIC_DATE/MUSIC_DATE_TEXT/SORT_RULES。
- 验收：`VERIFY OK 631 nodes / 98 attrs`（较上轮 625/97 增 6 节点 1 属性）、`SELF-TEST 483/483`（较上轮 477 增 6）。CDP 三视口实测两按钮渲染正确、桌面 1425 / 手机 390 无溢出。

## 2026-12-04 · 4fe8016 · 《给你宇宙》卡加 BOL4 另两曲按钮，中文 QQ 音乐外文 YouTube

- 站长连续给出两组链接：Dancing Cartoon（QQ `b0034ldz2x2` / YouTube `ZcwORBWKl-U`）与 Red Lipstick（QQ `s003434ui9k` / YouTube `0ByN6QEk4Sw`），要求在《给你宇宙》卡加按钮。
- **先纠正上一轮错误**：此前误把 BOL4《Dancing Cartoon》按钮挂到 Orange Caramel《Catallena》卡（歌手张冠李戴），且错误声称"大陆未收录 MV、直挂 YouTube"。本轮把该错误改动整体回滚到干净 HEAD，Catallena 恢复原状；实测两个 QQ 短链均指向真实 MV 页面，Dancing Cartoon / Red Lipstick 都是脸红的思春期（BOL4）2020-11-04 单曲《Filmlet》曲目。
- 《给你宇宙》卡现三个按钮：本卡《给你宇宙》MV + Dancing Cartoon + Red Lipstick。中文页三首全挂 QQ 音乐（大陆通道），en/ja/ko 三首全挂 YouTube；全部去掉 `si=` 跟踪参数。四语 note 写明另两首是同一组合另两曲、与本卡不是同一首歌、出自《Filmlet》。
- 校验补 universe 专项断言（三个 QQ ID、两个 YouTube ID、次要样式、不带 si、note 五个关键词、四语同步）与 6 组故障注入（删两个 QQ 链接／换外文 YouTube ID／带 si／note 删"不是同一首歌"），确认判红。中文页无 YouTube，未开任何白名单例外。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 477/477`（较上轮 471 增 6）。CDP 三视口实测三按钮渲染正确、桌面 1425 / 手机 390 无溢出。

## 2026-12-03 · eaf20e9 · README 当前态路径/短标签同步 ja，补校验断言

- 站长贴 GitHub 仓库 README 页截图质问「你怎么改的？」——`4cc627b` 改路径层时只动了站点、构建脚本、sitemap，漏掉 `README.md` 的当前态说明：四语网址表「日本語」那行仍是 `why-i-like-korea/jp/`、短标签说明写 `CN / EN / JP / KR`、文件结构写 `jp/index.html`、i18n 注释写 `en/jp/ko`。账单上写「全站标识改 ja」但文档没跟上，属漏改。
- README.md 四处当前态描述全部改 `ja` / `JA`；记账段落里描述旧路径的历史文字保留不动（那是史实，不是当前态）。
- 校验补 8 条 README 断言（网址表 ja/、禁 jp/、短标签 JA、禁 JP、文件结构 ja/index.html、i18n 注释 en/ja/ko 等），加 4 组故障注入（README 网址/短标签/文件结构/i18n 注释回退 jp），确认判红。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 471/471`（较上轮 467 增 4）。无站点代码改动，不需重建语言页。

## 2026-12-03 · 4cc627b · 仓库路径层 jp 目录与全站标识改 ja

- 站长贴图质问「我没说过仓库的 jp 改 ja 吗」——原话「我们站也改一下，手机端 jp 改 ja，GitHub 仓库同步」里的「仓库同步」指的是把仓库里的 `jp/` 目录也改成 `ja/`，我上一轮只改了手机端短徽标，把路径层留着，是理解错了。这次全站路径层一次改到位。
- `git mv jp ja`；`index.html` 的 hreflang URL 与 `data-lang-link="ja" href="ja/"`；`build-i18n.mjs` 的 `LANGS`/`HTML_LANG`/`LANG_ATTR`；`assets/i18n.js` 的 `ja:` 字典键与 meta.jsonld URL；`sitemap.xml` 四条 hreflang + 一条 loc；`assets/styles.css` 注释；`verify-i18n.mjs` 全部站内 `jp` 标识（字典键 70 处、state 访问 98 处、复合键 31 处、字符串 10 处）。
- **没动**：外部域名 `video.unext.jp` / `watch.amazon.co.jp` / `fod.fujitv.co.jp` / `itunes.apple.com/jp` / `store.playstation.com/ja-jp`、`.jpg` 图片、七骑士官网错误路径 `sena.netmarble.com/jp` 的负向断言——这些是外部 URL 或故障注入，不是本站路径层。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 467/467`（新增 4 组路径回退故障注入：中文源语言链接回退 jp／生成页 canonical 回退 jp／语言切换 href 回退 jp／sitemap loc 回退 jp，全部判红）；CDP 四语 × 桌面/手机 8/8 PASS：canonical、og:url、hreflang `ja`、四个语言切换 href 全部指向 `ja/`（中文页 `./`），无横向溢出。

## 2026-12-03 · 150b1b4 · 劲舞团中文备注去掉「台服未核实」

- 站长指出中文 note 的「台服现状未核实」是错的：台服官网 `au.mangot5.com` 早就给过、日文页正在用，并重申「哪里停服，哪里就挂台服官网」的规则。中文备注改写为：**中文走久游国服 au.9you.com；台服官网 au.mangot5.com（日文页在用），停服地区改挂台服：日服 X-BEAT 2016 年关服走台服；韩服 HanbitOn 仍在更新，韩文页走韩服官网。**
- 顺带纠掉同一句里的事实错误：原 note 写「韩服已于 2019 年停运」，实测 `audition.hanbiton.com` 2026-12-03 仍在发定期维护公告、首页无停服字样，韩服未停——按「没停就不挂台服」的四服分配，韩文页继续走韩服官网。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 463/463`（新增 2 组故障注入：中文 note 回退「台服未核实」／删掉台服官网 URL，全判红）；CDP 四语 × 桌面/手机 8/8 PASS（链接精确、中文 note 含台服官网与规则、无「未核实」/「2019」、无横向溢出）。

## 2026-12-03 · 8e4d19d · 玩游戏三级菜单补 400ms 延迟关闭

- 站长反馈「玩游戏的下一级菜单也做个延迟，不然鼠标根本就放不上去」。原三级菜单（玩游戏 → 端游/手游/加速器/韩综）只有 CSS `:hover` 展开，鼠标一离开 `.nav-dropdown-games` 就瞬间收起；二级菜单早有 400ms 延迟，三级漏了。按二级同款做法补齐：`mouseenter` 立刻加 `is-open`，`mouseleave` 后等 400ms 再关，期间回到菜单/透明桥取消定时器；键盘 `focusin`/`focusout` 同样处理。CSS 加 `.nav-dropdown-games.is-open .nav-dropdown-submenu { display: block; }`，原有 19px 空隙的透明桥保留。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 461/461`（新增 3 组故障注入：删 is-open 规则／删三级 mouseleave 延迟／三级延迟改 50ms，全判红）；CDP 用真实 `Input.dispatchMouseEvent` 四语 × 桌面 PASS：悬停展开、穿过 19px 空隙不收起、移到子项保持、移出后 400ms 内仍在、560ms 后收起。
- 顺带修好一个旧断言漏洞：二级 `CLOSE_DELAY = 400` 原来扫整个 app.js，两级都有同款常量后，改坏二级会被三级蒙混（self-test 实测 `nav dropdown close delay changed from 400` 漏判）。现按 `var games = ...` 切点把 app.js 分成 primaryJs / gamesJs 两段各自断言。

## 2026-12-03 · eb70af5 · 手机端日文短标签 JP 改 JA

- 站长给了官网 `sena.netmarble.com/ja`、`/ko` 两条正确路径，要求「我们站也改一下，手机端 jp 改 ja，GitHub 仓库同步」。确认站内唯一可见的 `JP` 是手机端语言切换器的短徽标（桌面显示全名「日本語」），按指令把短标签改成 `JA`；韩文 `KR` 未点名，保持原样。
- **三层口径仍分开**：视觉短徽标 `JA` ／ 路径与内部标识 `jp`（文件夹、`data-lang-link`、href 全部不动）／ W3C 语言代码 `ja`（`<html lang>`、`hreflang`、`<a lang>` 不动）。四语页面由 `build-i18n.mjs` 重建，短标签统一为 `CN / EN / JA / KR`。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 458/458`（`SHORT_LABELS.jp` 改 JA，新增「JA 回退成 JP」故障注入，连同旧的「JA 换成汉字」共两条一起判红）；CDP 四语 × 桌面/手机 8/8 PASS（短标签、全名、当前高亮、`aria-hidden`、`href`/`lang`、无横向溢出），手机端头部截图肉眼确认 `CN / EN / JA / KR` 完整无截断。

## 2026-12-03 · 1475e35 · 手游区新增七骑士 Re:BIRTH 卡（四语直推官网）

- 站长给官网 `sena.netmarble.com/sc`，要求「游戏区，直接推官网」，并说明改 `en` 是英文版、`jp`/`kr` 不行。实测各路径：`sc` 中文 / `en` 英文 / `ja` 日文 / `ko` 韩文均 200 且页面 `lang` 与 meta 正确；`jp`、`kr` 会 **静默 200 回落到 `/en`**（不是报错），所以必须用 `ja` / `ko`。
- 官网标题确认：七骑士 Re:BIRTH（Seven Knights Re:BIRTH / セブンナイツ Re:BIRTH / 세븐나이츠 리버스），Netmarble 回合制收集 RPG；韩服 2025-05-15、全球服 2025-09-18 上线，手机与 PC 跨平台（Netmarble Newsroom + 官方论坛核对）。封面取官网 og:image（1200×630），存 `assets/sevenknights-rebirth-poster.jpg`。
- 手游区首位新增卡（2025 最靠前），四语各 6 个 html 键 + imageAlt 共 7 键；每张卡只有一个按钮，直链各自语言官网：zh `/sc`、en `/en`、jp `/ja`、ko `/ko`，不挂应用商店。`SORT_RULES.mobile` 首位加入 `sevenknights:2025`。
- 验收：`VERIFY OK 625 nodes / 97 attrs`、`SELF-TEST 457/457`（5 组故障注入：删卡／中文改 jp／日文改 jp／韩文改 kr／封面标缺失，全判红）；CDP 四语 × 桌面/手机 8/8 PASS（标题、按钮文案、`href` 精确路径、封面加载、无横向溢出），两张截图肉眼确认海报不裁切、布局无溢出。

## 2026-12-03 · 3e921c8 · 独岛歌词末尾加「给豆包的差评」

- 站长要求「歌词最后额外写一段给豆包的差评」，明确「别复制我的话，你自己写」——用我自己的措辞写了一段：把歌词丢给豆包翻，它一句正经翻译都不给，张口「政治议题」、闭口「领土争议」，来来回回就那句「我无法翻译」；骂它一个翻译工具不是外交部发言人，连段歌词都接不住，一星都嫌多。
- 放在歌词块最后一个 stanza `[附 · 给豆包的差评]`，用 `lyrics-stanza-rant` 单独样式（红左边框 `#B4442F` + 淡红底），视觉上与歌曲正文分开；37 行歌词本体不动，折叠规则不变。
- 验收：`VERIFY OK 619 nodes / 96 attrs`、`SELF-TEST 452/452`（新增差评块存在、5 个关键词、CSS 红框 3 类断言 + 3 组故障注入：删差评块／删拒译关键词／删红框样式，全判红）；CDP 桌面 1440 + 手机 390 真渲染 2/2 PASS，另单独截差评块两张截图肉眼确认全文完整、无溢出、红框醒目。

## 2026-12-03 · 211fb7f · 独岛歌词换成 Gemini 版 37 行并重新翻译

- 站长贴出 Gemini 整理的韩文歌词，要求「重新去翻译，把原版的全部移除」。独岛卡整段歌词块替换：旧 66 行（视频自动字幕版，含重复副歌、桥段 2、旧译法）全部删除，换成站长给的 **37 行** Gemini 版，中文逐行重新翻译，不沿用旧译文。
- 来源说明同步：折叠标题「66 行」→「37 行」；卡 note「歌词据视频自带韩语字幕整理」→「歌词由 Gemini 提供，本站重新翻译」；歌词块首行「韩文取自视频自带字幕（ID：AheUe-8-sDY）」→「韩文由 Gemini 整理，中文为本站重新对照翻译」。视频链接、封面、默认折叠、卡片位置均保持不变。
- 分节沿用原样式但按新歌词重排为 7 节：`[1]`/`[2]`/`[3]`（各 4 行）、副歌（6 行）、`[4]`（8 行）、桥段（8 行）、`[hook]`（3 行）；hook 只有一次，旧版重复的副歌/桥段 2 全部去掉。
- 验收：`VERIFY OK 619 nodes / 96 attrs`、`SELF-TEST 449/449`（行数断言 66→37，新增中韩各 4 句正向断言 + 旧句残留黑名单 + Gemini 署名断言；3 组新故障注入——旧歌词复活／署名被删／行数标签回退——全部判红）；CDP 桌面 1440 + 手机 390 真渲染 2/2 PASS：默认折叠、37 行、7 节、首末句中韩对应、无横向溢出（docW 1425≤1440 / 390≤390），两张截图肉眼确认译文完整无裁切。

## 2026-12-03 · ce7080b · 缩 1theK/MelOn 平台卡封面 + 新增 Wax《지하철을 타고》单卡

- 站长贴图指出「1theK、MelOn 还是那么大」——上次只缩了 Dokdo 卡，这两张平台卡横图仍铺满约 700px。给两张卡的 img 加 `platform-cover` class，CSS 锁 `min(360px, 100%)`；不动 article 结构，避开 verify 里对 `<article class="pick-card">` 的精确正则。
- 新增 Wax（왁스）《지하철을 타고（乘地铁）》单卡：第三张专辑主打曲，发行日 2002-07-04（网易云专辑 1025798400000 + YouTube「3집 Official MV」交叉核对）。中文挂用户给的 QQ 短链展开后的官方 MV `y.qq.com/n/ryqq_v2/mv/x0033x7iadr`（meta 证实 Wax《지하철을 타고》MV在线看，`getinfo` em:0 可播）；三语挂 YouTube 官方 MV `4WvJBIyG-zk`。排在 milksong（2004）之后、Dokdo 独立卡之前。
- 四语 i18n 各 7 键（label/title/desc/actions/note/imageCredit/imageAlt）同步；KPOP_SLUGS / 图片 / 中文链接 / YouTube ID / 日期 / 排序表全部更新。
- 验收：`VERIFY OK 619 nodes / 96 attrs`、`SELF-TEST 446/446`（新增 6 组故障注入：平台缩图规则删、1theK/MelOn class 去掉、Wax 退回 YouTube、年份改错，均判红）；CDP 桌面/手机实测两张封面 360px / 308px、无横向溢出，Wax 中文 QQ 链接 + 三语 YouTube 全 PASS，两张截图肉眼确认。

## 2026-12-03 · 4c60161 · JISOO《ADDICTED》中文改挂 QQ 音乐官方 MV

- 站长甩出 `y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7` 质问「这就是你妈说的没有 MV」。核实：页面 meta 写明「JISOO《ADDICTED》MV在线看」「ADDICTED,JISOO,...官方mv」，是 QQ 音乐官方 MV 页面。此前我拿 `vv.video.qq.com/getinfo` 返回 `em:61 该内容暂不可观看` 当成「没有 MV」——播放接口限制不等于 MV 页面不存在，与永卓那次是同一个错。
- 中文按钮改「在 QQ 音乐看官方 MV（大陆通道）」→ `https://y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7`；en/jp/ko 继续挂 `youtu.be/Pksr9T8m_aA`。四语 note 同步更正，不再写「单曲页／暂不可观看／网易云也没有」。
- `NO_MV_QQ` 名单清空（永卓、JISOO 均已移出）；故障注入里误导性的 "dead QQ vid" 改名，新增「退回 YouTube／退回单曲页／note 重提无 MV／note 丢失肯定说法」4 组；note 增加正向断言（必须写「QQ 音乐看官方 MV」），永卓 note 同样补正向断言。
- 验收：`VERIFY OK 613 nodes / 95 attrs`、`SELF-TEST 441/441`（第一次跑有一组注入没判红——只查禁词时删掉肯定说法仍能过，补正向断言后全判红）；CDP 四语 4/4 PASS，中文卡截图确认。

## 2026-12-03 · 385fa92 · 永卓《꺾어》中文改挂网易云官方 MV（纠正事实错误）

- 站长提出异议并给出 `music.163.com/mv?id=34797175&uct2=...`。核实：这是真实 MV——`[MV] 꺾어`、永卓、177 秒、2026-09-14 发布、有 240/480/720/1080 mp4 源；1theK 与网易云有独家授权。此前卡片写「QQ 音乐与网易云收录的是单曲页，没有这支西装舞视频」是事实错误。
- 站长明确「中文版网易云，其他语言 YouTube」「为什么非要执着于两边视频一致性」——不再要求两边是同一支视频。中文页按钮改「在网易云音乐看 MV（大陆通道）」→ `music.163.com/mv?id=34797175`（按站点惯例去掉会失效的 uct2）；en/jp/ko 继续挂 `youtu.be/bKQ-3FzfEAg` 西装舞版。
- 四语 note 同步改为「中文页在网易云看 MV；其他地区用 YouTube 看 1theK Originals 西装舞表演版」。永卓从 `NO_MV_QQ` 名单移出（该名单只剩 JISOO）。
- 验收：`VERIFY OK 613 nodes / 95 attrs`、`SELF-TEST 439/439`（新增「退回 YouTube／退回 QQ 单曲页／带 uct2／note 重提网易云无 MV」4 组故障注入，判红）；CDP 四语真渲染 4/4 PASS，中文卡截图肉眼确认。

## 2026-12-02 · dee93eb · 《来自星星的你》卡备注与观看区间距修复

- 站长贴图：「这个间隙还是不够明显，不能明显让人一眼看到间隙吗，站长备注和在奈飞观看时间的上下间隙」。实测 `.review-open` 与 `.pick-actions` 的 gap 是 **0px**——`.pick-poster-body .pick-actions { margin-top: auto }` 在 flex 容器没有剩余空间时算成 0，把通用 22px 覆盖掉了。
- 新增 `.pick-poster-body .review-open + .pick-actions { margin-top: 32px }`，只命中「弹窗入口按钮紧跟操作区」的结构（目前只有《来自星星的你》卡）；其他卡片保持 auto 贴底逻辑不变。另一端《给你宇宙》的按钮后面是 `pick-note`，本来就有 16px，未动。
- 验收：`VERIFY OK 613 nodes / 95 attrs`、`SELF-TEST 436/436`（新增「间距规则被删」「间距缩到 8px」两组故障注入，均判红）；CDP 桌面 1440 + 手机 390 真渲染实测 gap 均为 32px、无横向溢出，两张截图肉眼确认间隙一眼可见。

## 2026-12-02 · 16aeb0c · T-ara 事件始末改专题页（参考 minty），弹窗撤除

- 站长贴图纠正：「专题页啊，你在做什么？看看 minty 是怎么设计的，好吗？」——上一版把 T-ara 事件做成半屏弹窗是做错了形态；minty 的做法是卡片留一条 `pick-report-link`，正文另开 `report/` 专题页。已照此改：T-ara《Day By Day》卡去掉「事件始末」按钮，改挂「专题报道：事件始末」，指向新建 `report/tara/`。
- 新建中文专题页 `report/tara/index.html`：复用 minty 专题页样式，八节（为什么单开一页／时间线／可作为事实的部分／各执一词的部分／已澄清的传闻／2017 年为什么转向／后来／来源）。口径与上一版相同——只列可核实时间线，明确无警方或法院的霸凌认定，不对当事人是非作判断；不复述打耳光、高跟鞋打人等已澄清传闻。
- 四语 i18n 清理 16 个弹窗键（reviewButton/reviewTitle/review/reviewDone/reviewCloseAria），页底 T-ara 弹窗整块移除；`sitemap.xml` 增 `report/tara/`，与 `report/minty/` 互链。
- 关于「没刷新」：站长 1theK 截图里的描述还是旧版「中文、英文、日文、韩文」，线上实际已是「中文、日文、英文、韩文」，且 MelOn 卡与网易云合作备注都已部署——是本地缓存未刷新，不是漏推。
- 验收：`VERIFY OK 613 nodes / 95 attrs`、`SELF-TEST 434/434`（弹窗 4 组注入换成专题页 5 组注入，全部判红）；CDP 四语×桌面/手机 80 项全 PASS（专题入口、弹窗已移除、MelOn 卡、网易云备注、无横向溢出、专题页八节/时间线 14 行/互链/无「霸凌属实」），桌面与手机截图肉眼确认。

## 2026-12-02 · 0e956b1 · T-ara 事件始末弹窗 + MINNIE 新卡

- **T-ara 事件弹窗**：站长先在对话里确认「霸凌确实存在」，但明确选择**弹窗口径保持中立**——草稿原文照发，只陈列可核实时间线，不写「霸凌属实」也不写「纯属误会」。按钮文字用我给出的推荐「事件始末」（备选「T-ara 事件始末」未用）。挂在《Day By Day》卡（desc 本就写「刘花英退团前最后参与的作品」），复用现有 review-modal 机制（默认 hidden、Esc/遮罩/×/收起可关、焦点回归）。四语按钮/标题/正文/收起/aria 齐全。
- **MINNIE《In The Novel》**：(G)I-DLE 成员 MINNIE 为韩剧《모든 게 착각이었다》唱的 OST Part 2，2023-01-26 发行。按站长指定「这次用网易云，不用 QQ 音乐」——中文页挂网易云 MV `14600887`（Live Clip 版），外文页挂 YouTube `pPLX4Y37dD0`（制作 MV，去 si）。排在 girlcrush 2023-02-05 之后、minty 2019 之前。缩略图 1280×720 存 `assets/mv-minnie.jpg`。
- **发行日期考据**：NamuWiki 与网易云专辑时间戳指向 2023-01-26；fandom 的 01-27 是 Spotify 上架日、网易云 MV 页 01-30 是 MV 上线日，均不作为歌曲发行日。
- 验收：`VERIFY OK 617 nodes / 96 attrs`、`SELF-TEST 433/433`（新增 7 组故障注入）；CDP 四语×桌面 1440/手机 390 全 PASS（MINNIE 链接/日期/图片加载、弹窗打开与收起/焦点/半屏居中），中文两张截图肉眼确认。

## 2026-12-02 · a04546c · 四张游戏卡史实与链接更正

- **站长反馈**：「神佑释放一直都是免费的啊，什么叫已转为免费游玩？只不过之前是 Neowiz，现在给了 valofe；永恒轮回，前身为黑色幸存者；劲舞团有台服 au.mangot5.com，中文版不动，英文版 Steam 上就有，你看一下日韩，没有的话就推台服了；모두의마블 不准改，换回 YouTube。」
- **神佑释放**：note 由「已转为免费游玩」改为「上线起即为免费游玩，并非后来才转免费」；desc 改为 Neowiz 开发、2022 年起 VALOFE 接手运营。外网核实：2021-08-06 上线即 free-to-play，2022-01-26 运营权由 Neowiz 转 VALOFE。
- **永恒轮回**：desc 补「前身为 2D 游戏《黑色幸存者》(Black Survival)」。外网核实：Nimble Neuron 本作是 2015 年《黑色幸存者》的 3D 平行世界作。
- **劲舞团四服**：中文版国服 au.9you.com 不动；英文版改挂 Steam 官方英文版 app 349720（T3 开发 / Redbana 发行）；日文版推台服 au.mangot5.com（日服 X-BEAT 2016-03-31 停运，无本地服）；韩文版保留 audition.hanbiton.com（实测 200 仍运营）。串区断言同步收紧：en/jp 不再共用台服，去掉旧豁免。
- **momasong**：撤销上一轮「没 MV 挂 QQ 音乐」的误改——这张卡本身有官方 YouTube 宣传 MV（2lTXrUiOhB4），中文页换回 YouTube，四语 note 恢复原口径；中文源 YouTube 白名单恢复该卡（独岛 + momasong 两处整卡例外）。
- 验收：`VERIFY OK 607 nodes / 94 attrs`、`SELF-TEST 426/426`（新增 5 组故障注入），CDP 四语桌面各 5 项共 20 项全 PASS。

## 2026-12-02 · 1fe79fb · 修复手机端 K-pop 图片被压小

- **站长反馈**：「手机端 kpop 不显示图片。」
- **根因**：`@media (max-width:420px)` 里 `.pick-figure-poster { max-width:150px }` 是早期两列时代遗留，一直靠 `.pick-figure-poster:has(...:not(.poster-tall)) { max-width:none }` 覆盖。不支持 `:has()` 的旧手机浏览器里覆盖失效，横版 MV 图被压到 150×85（正常 308×174），看起来像没显示。CDP 模拟删除所有 `:has` 规则复现（K-pop 150×85、正常 308×174）。
- **改法**：核心布局去 `:has()` 依赖——①基础 `.pick-poster-row` 直接 `grid-template-columns:1fr`（所有卡片现均为图片在上的单列）；②删掉手机 media 里的 `max-width:150px` 及两条 `:has` 兜底。`:has` 桌面规则保留作渐进增强（竖版海报居中）。
- **验收**：`VERIFY OK 607 nodes / 94 attrs`，`SELF-TEST 421/421`（删 2 条过时注入、加 2 条新注入）；CDP 常规四语桌面+手机 + 模拟无 `:has` 浏览器（K-pop 恢复 308×174、竖版海报 308×300）+ 剧卡/独岛卡复验，全 PASS。

## 2026-12-02 · 97a96f7 · 独岛独立卡封面缩到 360px

- **站长截图指出**：「太大了，不要做成这种，很影响观感。」截图是 `dokdo-card`——grid 之外单独摆放的中文专属附加卡（带 66 行中韩对照歌词），横版封面此前按通栏规则铺满整卡约 700px 宽。
- **改法**：`.dokdo-card .pick-image-poster { width: min(360px, 100%); }`，桌面封面 360×203 左对齐，正文成主角；手机端卡片本身 354px 宽、封面 308px（受 100% 上限约束）自然合适。海报内容零裁切，图片仍在文字上方。
- **验收**：`VERIFY OK 607 nodes / 94 attrs`，`SELF-TEST 421/421`（新增 1 组故障注入）；CDP 桌面 1440 + 手机 390 全 PASS（封面 360/308px、contain 零裁切、截图肉眼确认观感）。

## 2026-12-02 · 42887ec · 韩剧板块参考 K-pop 改成图片在上

- **站长要求**：「看韩剧板块，参考 kpop 的设计吧，图片在上面，这样更美观。」
- **改前**：19 张剧集卡走两列，竖版海报塞在 210px 窄列里，2:3 海报按 contain 显示后下方留一大片空白（实测卡片 570×674，海报仅 210×541 且上半有图、下半空）。
- **改后**：剧集卡改单列、图片在上方通栏浅底带里 `object-fit: contain` 居中完整显示（限高 300px），文字移到下方，与 K-pop 横版卡同一观感。限高 300px 是关键——竖版海报若按 2:3 自然比例铺满 500px 宽会高达 750px，卡片涨到 1307px 反而难看；300px 带 + 完整海报居中观感最好。手机端 390px 同步通栏，不被旧 `max-width:150px` 限制挤回窄条。
- **验收**：`VERIFY OK 607 nodes / 94 attrs`，`SELF-TEST 420/420`（新增 4 组故障注入）；CDP 四语（zh/en/jp/ko）× 桌面 1440 + 手机 390 共 8 组，每组 19 张海报全加载、零裁切、图片在文字上方，PC 卡片最高 968px（受控）；肉眼截图确认通栏带观感。

## 2026-12-02 · 020883a · 三级菜单不覆盖二级 + 修正 4MINUTE MV 链接

- **站长截图指出两处**：①PC「玩游戏」三级菜单紧贴并覆盖二级菜单（红圈），要「两个边框对齐即可，往右边挪一点」；②4MINUTE 卡 MV 链接 `w00166jjwyw` 不对，「你不检查吗？」。
- **①三级菜单**：实测二级菜单右边 x=1012、三级菜单左边 x=997——覆盖 15px。CSS `.nav-dropdown-submenu` 从 `left: calc(100% - 6px)` 改 `calc(100% + 10px)`（`nav-dropdown-games` 右边界比二级菜单右边框内缩 9px，+10px 恰好齐平略留缝），透明桥接 `::before` 从 `left:-12px` 扩到 `-22px` 接住空隙。改后实测三级左边 x=1013 ≥ 二级右边 x=1012，不覆盖；真鼠标悬停「站长推荐 → 玩游戏」两级都展开、横移到三级菜单仍保持展开，截图肉眼确认。
- **②4MINUTE 链接**：实查 `w00166jjwyw` 是 4MINUTE《你叫什么名字》**K-Poppin' Dancing Queen 版**，播放接口 `em:62 该视频审核中，暂无法观看`；歌单里官方版 `a0015v5ss8u`（NAME IS 4MINUTE，102.6 万播放）才是正确的。中文页链接换 `a0015v5ss8u`，四语 note 删「K-Poppin' Dancing Queen 版」描述。网易云无此曲 MV，按规则中文页仍挂 QQ MV。
- **机器强制**：verify 新增菜单断言（三级 `left: calc(100% + Npx)` 且 N≥9、桥接 left≤-22px）+ fourminute 断言（须官方 MV、禁旧 vid、note 禁版本描述）；新增 4 组故障注入（菜单覆盖回去 / 桥接缩短 / 链接换回旧 vid / note 恢复版本描述），自检 412 → 416/416。
- **验收**：`VERIFY OK 607 nodes / 94 attrs`、`SELF-TEST 416/416`；CDP 真鼠标悬停菜单全 PASS（不覆盖 + 桥接有效）+ 截图确认。
- **T-ara 事件（站长要求先别推）**：另做研究，草稿写在 `D:/WorkBuddy-Cache/tmp/tara-incident-draft.md`，**未改仓库、未推送**；等站长看完决定是否加进 T-ara 卡（daybyday / jeonwondiary）。

## 2026-12-02 · cf533cf · 横版缩略图通栏完整显示 + 弹窗加收起按钮

- **站长指令**：「横版缩略图也看看有没有被裁，一并优化；弹窗加个收起按钮，手机上能关掉。」
- **①横版缩略图裁切实测**：CDP 真渲染量了 70 张 `.pick-image`——19 张 `poster-tall` 竖版海报此前改 contain 已是 0% 裁切；**51 张横版图（MV 封面 16:9 / 游戏头图 2.14:1 / 4:3 / 方形单曲封面）在 210px 窄列里被 `object-fit: cover` 裁掉 60–79%，只剩中间一条**（游戏头图的中文大字被切掉一半）。
- **①优化方案（通栏完整显示）**：CSS 新增 `:has()` 规则——含非 `poster-tall` 图的 `.pick-poster-row` 改 `grid-template-columns: 1fr`、`.pick-figure-poster` 解除 `max-width: 150px`、`.pick-image-poster:not(.poster-tall)` 改 `height: auto; flex: none; object-fit: contain`，按图片自然比例通栏铺满。竖版海报两列布局完全不动。对比过「留在竖槽里 contain」会上下大量留白，弃用。
- **②收起按钮**：两个弹窗（universe / drama3）在 `.review-modal-body` 后加 `.review-modal-foot > button.review-modal-done`，文案「收起 / Close / 閉じる / 닫기」，复用现有 `data-review-close` 事件委托（Esc / 遮罩 / 右上角 × / 焦点回归全部保留）。按钮 `min-height: 44px`、宽 320px（手机）/ 260px（桌面），手机滚到底就能点，不必够右上角 ×。
- **机器强制**：verify 新增横版图三条 CSS 断言（通栏 / contain / height auto）+ 收起按钮四语结构 / 文案 / 触控面积断言；新增 6 组故障注入（横版退回 cover / 窄列规则删除 / 收起按钮删除 / 关闭钩子丢失 / 触控高度改小 / 日语文案改错），自检 406 → 412/412。
- **验收**：`VERIFY OK 607 nodes / 94 attrs`、`SELF-TEST 412/412`；CDP 桌面 1440 + 手机 390 真渲染全 PASS（各 51 张横版图 + 19 张竖版海报零裁切；弹窗精确居中、四语文案正确、桌面/手机点收起按钮均可关闭）。

## 2026-12-02 · e45a47d · 站长备注改居中弹窗 + 竖版剧集海报完整显示

- **站长截图质问三件事**：①《来自星星的你》卡里「站长备注：严格说，《大长今》不算真正看过的第一部韩剧……」长段内联占地方，要像《给你宇宙》「译名说明」那样做成弹窗；②弹窗要居中，不是置底；③《亲爱的恩东啊》《来自星星的你》竖版海报的剧名大字被裁成半截，看着难受，一并优化。
- **①站长备注改弹窗**：drama3 卡的 `.pick-review` 内联长段改成 `<button class="review-open" data-review-open="drama3-review-modal">站长备注</button>` 入口；页底新增 `#drama3-review-modal`（复用现有 review-modal 机制，默认 hidden、Esc / 关闭按钮 / 遮罩可关、焦点回归）。四语 i18n 新增 `picks.drama3.reviewButton / reviewTitle / reviewCloseAria`（zh 的 aria 在 attr 段、en/jp/ko 的 aria 也在 attr 段），正文去掉「站长备注：/Webmaster's note:/運営者のメモ：/운영자의 한마디:」前缀（标题已承担）。文案一字未改写。
- **②弹窗居中**：`.review-modal` 从 `align-items: flex-end` 改 `center`；面板四角圆角 18px、保留完整 1px 边框（原贴底时 `border-bottom: 0` + 下方两角直角）；手机端 `width: calc(100% - 32px)` + 16px 圆角，留左右边距。高度仍 50vh / max 560px。CDP 实测桌面上下各留 202px、手机上下各 211px、左右各 16px，精确居中。
- **③竖版海报完整显示**：19 张竖版剧集海报（宽<高，2:3 / 3:4）img 加 `poster-tall` 类，CSS `object-fit: contain; object-position: center top; background: var(--surface-2)`——剧名大字完整可见，顶部对齐，下方浅底衬边；51 张横版图（MV 缩略图 / 游戏图）不动，仍 `cover`。
- **机器强制**：verify 新增 drama3 弹窗四语断言（入口按钮 / 默认 hidden / dialog 语义 / 正文关键词 / 无前缀重复 / review 不内联）+ 弹窗居中断言（禁 flex-end、须 center、面板 18px 圆角）+ 竖版海报断言（≥18 张 poster-tall、须 contain）；6 处海报 class 精确断言放宽为正则（允许附加 poster-tall，不影响其他卡）；新增 4 组故障注入（备注改回内联 / 弹窗置底 / 竖版海报改回 cover / 正文恢复前缀），自检 402 → 406/406。
- **验收**：`VERIFY OK 605 nodes / 94 attrs`、`SELF-TEST 406/406`；CDP 四语桌面 + 手机真渲染全 PASS（19 张竖版海报 contain 且已加载、弹窗点击打开 + 精确居中 + Esc 关闭），肉眼截图确认两张剧卡大字完整。

## 2026-12-02 · d6f971b · Trouble Maker 卡 note 改成访客口径

- **站长质问**：「你觉得能面向访客说这种话？」——此前 Trouble Maker 卡的中文 note 写成了给我自己看的内部记录：「QQ 音乐搜到的 MV vid 实测播放受限，按『QQ 没有才退网易云』改用网易云官方 MV（id=5234）」。`vid`、`id=5234`、内部规则引用、「实测」这类字眼全是对访客无意义的内部用语，不能出现在页面上。
- **改动**：四语 note 统一改成站点既有口径（样板 `fiestar` / `minty`）：中文「中文页在网易云看 MV（QQ 音乐的 MV 已无法播放）；其他地区请用 YouTube 中文字幕版。发行日期 2011-12-01。」，en / jp / ko 同语义本地化。链接本身（网易云 MV 5234、外文 YouTube）不变。
- **机器强制**：verify 新增断言——troublemaker note 不得出现 `vid` / `id=数字` / 「按「」等内部用语；新增 1 组故障注入（把 note 改回内部措辞必须判红），自检 401 → 402/402。
- **验收**：`VERIFY OK 603 nodes / 93 attrs`、`SELF-TEST 402/402`；CDP 四语真渲染 PASS，四语 note 均可见且无内部用语。

## 2026-12-02 · a9f3510 · 没有 MV 的三张音乐卡中文页改挂 QQ 音乐单曲页

- **站长指令**：「没有 mv 的挂 QQ音乐或网易云，你不会看其他音乐卡片是怎么设计的吗？」——此前我把 `jisoo` / `youngtak` / `momasong` 三张卡中文页直挂官方 YouTube，理由是「大陆平台没有这条 MV / 视频」；这是错的。现有 `hangroove` / `girlcrush` / `misskorea` / `kcm` 的样板是「没有 MV 就挂 QQ 音乐或网易云的**歌曲页（听歌）**」，YouTube 只留给外文页。
- **改动**：中文页三张卡主按钮统一改成 QQ 音乐听歌页（实测单曲 id）：JISOO《ADDICTED》`songid=736901203`、永卓《꺾어 (GOGO)》`songid=725478457`、旅游大亨宣传 MV 卡 `songid=230514158`；按钮文案「在 QQ 音乐听歌（大陆通道）」。en/jp/ko 三页保持原 YouTube 链接不变。
- **核验**：QQ 音乐 `client_search_cp` + `vv.video.qq.com/getinfo` 实查——JISOO / 永卓的 MV vid（`00273ARC1PZLC7` / `0037wYtB36PhSy`）均返回 `em:61 该内容暂不可观看`，网易云也没有对应 MV，按「QQ 优先、没有 MV 就挂单曲页」落地。2016 朴振英合作宣传曲两平台都无音源，中文页挂 QQ 音乐收录的 2013 版《모두의 마블송》游戏主题曲，note 如实写明是哪首、哪一年，未冒充同一首歌。
- **四语 note**：三张卡 × 三语的说明同步改成「中文页挂 QQ 音乐单曲页、官方 MV / 视频只在 YouTube」，删掉原「四语都直挂」的错误描述。
- **机器强制**：verify 新增 `NO_MV_QQ` 断言（三张中文页必须含指定 songid 的 QQ 音乐听歌页、禁 YouTube / si、note 须含「单曲页」）；撤掉 JISOO / YOUNGTAK / MOMASONG 三张整卡特批白名单，中文源禁 YouTube 现在只剩独岛政治议题卡一个例外；新增 5 组故障注入（中文页换回 YouTube ×3、songid 换错、note 删说明），自检 396 → 401/401。
- **验收**：`VERIFY OK 603 nodes / 93 attrs`、`SELF-TEST 401/401`；CDP 四语桌面真渲染 PASS（三张卡 + 样板 hangroove 均可见、缩略图 1280px 已加载、中文页全是 QQ 音乐听歌、外文页全是指定 YouTube、无横向溢出）。

## 2026-12-02 · d933e54 · README 摘要化 + 两张视频卡

- **README 清理**（站长截图质问「不清理 README 吗？」）：「内容边界（重要）」原文 25 行 + 校验脚本 1 行 + 记账 3 行全部搬进新建 `README-细则.md`；README 只留 4 条摘要 + 链接，行数 142 → 124、体积 21 KB → 9.8 KB。verify 新增 4 条断言（必须有细则链接 / 总行数 ≤140 / 边界段 ≤14 行 / 归档四段齐全）+ 3 组故障注入。
- **游戏区**：新增「旅游大亨 × 朴振英」宣传 MV 卡（`momasong`），Netmarble 官方 2016-10-18 视频 `2lTXrUiOhB4`（去 si）；QQ / 网易云均无此游戏宣传片，四语直挂官方 YouTube，按整卡白名单锁定（不稀释全站中文源禁 YouTube 红线）。本地缩略图 `assets/mv-modoomarble-song.jpg`（1280×720）。
- **K-pop 区**：新增 Trouble Maker《Trouble Maker》中文字幕版卡（`troublemaker`，2011-12-01 发行，按日排序插在 2012 与 2008 之间）。QQ 音乐三 vid 实测 `em:93` 播放受限，中文页退网易云官方 MV `id=5234`，外文页挂用户给的 YouTube `jXmVh1taBYM`（去 si）。本地缩略图 `assets/mv-troublemaker.jpg`（1280×720）。
- **顺手修**：远端合并后原有两条 `\n` 硬编码在 CRLF 工作副本上失效——手机四级按钮断言误报 `level-3 item missing`、附页折叠故障注入 self-test `missed`；改为正则 `\s*` / `\r?\n` 兼容。
- **验收**：`VERIFY OK 603 nodes / 93 attrs`、`SELF-TEST 396/396`（新增 5 组故障注入）；CDP 四语桌面真渲染 PASS（两卡可见、图片 1280px 已加载、链接正确、无横向溢出）。

## 2026-12-02 · 02aeab1 · 桌面三级菜单与手机同步

- 桌面「站长推荐」下拉的「玩游戏」改为可悬停父项，右侧弹出三级菜单：端游 / 手游 / 加速器 / 韩综，与手机端第四层一致；`:hover` / `:focus-within` 展开、8px 透明桥接住空隙。
- 主下拉「恰好四项」断言保留：先把嵌套的 games 块还原成单个「玩游戏」链接再校验；桌面三级四项另起断言，锚点 / i18n 键 / 顺序全锁。
- 修两处旧故障注入因新增锚点失配：`PC games anchor removed from nav` 改为精确改主下拉项；menu 重建用提取的 href 而非硬编码，否则注入被覆盖、self-test 报 missed。
- `VERIFY OK 591 nodes / 91 attrs`，`SELF-TEST 389/389`；CDP 四语桌面真实鼠标悬停 `RESULT=PASS` + 中文截图确认，手机端四级复验 PASS。

## 2026-12-02 · d8c4f9e · 永卓《꺾어(GOGO)》西装舞卡

- 音乐区新增永卓（영탁）— 꺾어（GOGO）卡：1theK Originals 的 Suit Dance 表演版，2026-09-15、4K、2 分 52 秒，排在 JISOO（2026-10-29）之后、한그루브（2026-04-08）之前，四语同步。
- 链接：QQ 音乐只有同名单曲页（`mv=None`），网易云按韩文名 / 艺人名查均无 MV，按「Q 音没有才用别的」四语直挂用户给的官方 YouTube `bKQ-3FzfEAg`（`si=` 已去掉），备注写明原因。
- 封面 `assets/mv-youngtak-gogo.jpg`（YouTube 官方缩略图，1280×720）。verify 加图片/日期/排序/四语链接断言 + 2 条故障注入；中文页 YouTube 白名单按整卡锁定。
- `VERIFY OK 591 nodes / 91 attrs`，`SELF-TEST 386/386`；CDP 四语 `RESULT=PASS` + 中文截图肉眼确认。

## 2026-12-02 · 3706d47 · GTA 국군卡 / 手机端附页折叠 / 玩游戏四级菜单 / JISOO《ADDICTED》卡

- 游戏区底部（加速器之后、学韩语之前）新增「SNL Korea — GTA 국군」卡，不锁单个搬运，只给 YouTube 搜索页 `?search_query=GTA国军`，四语同步；卡片锚点 `#picks-variety` 供「韩综」菜单跳转。
- 站长截图反馈链游 P2E 提示与网格贴边（实测 gap=0），新增 `#picks-chain-games { margin-top: 20px; }` + 校验断言 + 故障注入。
- 手机端附页（1theK / 影片档案）从「桌面折叠、手机常显」改为**全视口默认隐藏、点击才展开**；CSS 去掉 `@media (min-width: 721px)` 限定，JS 去掉 `desktop.matches` 放行，并避开手机菜单里的同锚点链接。
- 手机导航「玩游戏」从普通链接改为父按钮，新增第四层面板（端游 / 手游 / 加速器 / 韩综），从左侧滑入、返回回上层、Esc 逐层关闭；桌面下拉保持四项不变。
- 新增 JISOO（지수）《ADDICTED》音乐卡（2026-10-29）：QQ 音乐有单曲但 MV 播放接口报「该内容暂不可观看」，网易云无对应 MV，按站长「Q 音没有才走别的」规则四语直挂官方 YouTube `https://youtu.be/Pksr9T8m_aA`（去 si）；排在张民皓之后、한그루브之前。
- 校验：`VERIFY OK 585 nodes / 90 attrs`，`SELF-TEST 384/384`；CDP 四语手机视口 `RESULT=PASS`（附页默认折叠 / 点击展开 / 再点收起、四级菜单滑入与返回、JISOO 卡链接与封面、韩综锚点），中文页两张截图肉眼确认。

## 2026-12-02 · afb9503 · 《给你宇宙》译名点评改为半屏弹窗

- 站长在「给 Catallena 写点评」与「《给你宇宙》别点评、改按钮弹出半屏窗」之间选了后者；Catallena 不加点评，字数少也不擅自补话。
- 卡片内 `pick-review` 整段移除，只留 `data-review-open="universe-review-modal"` 的「译名说明」按钮；原文一字不改移到页面底部独立弹窗（`role="dialog"` / `aria-modal="true"` / 初始 `hidden` / 宽 760px、高 50vh 的底部半屏）。
- 交互：仅点击打开；关闭按钮、遮罩、Esc 都能关；打开时锁 body 滚动并把焦点移到关闭按钮，关闭后焦点回到入口按钮。四语标签同步（译名说明 / About the translation / 訳名について / 번역명에 대해）。
- 校验：原「universe review 必须是 pick-review」断言反转为「卡片内禁止 pick-review、弹窗内必须有原文」，新增 opener / modal / hidden / 50vh / Esc 断言 + 6 条故障注入；`VERIFY OK 572 nodes / 87 attrs`，`SELF-TEST 374/374`。CDP 四语 `RESULT=PASS`（含默认隐藏、点击弹出、关闭按钮、Esc、焦点回归、半屏比例）；中文页截图肉眼确认。

## 2026-12-01 · 8de99fd · 新增《给你宇宙》音乐卡（四语备注照录站长原话）

- 站长选定：思春期只推一首《给你宇宙》（우주를 줄게），《红色口红》（Red Lipstick / 빨간 립스틱）不单独做卡，留给读者自己去平台找。发行 2016-08-29，排在 misskorea(2017) 与 catallena(2014) 之间。
- 链接按长期规则：简中优先 QQ 音乐——从 QQ 歌单页取到韩语原版 MV vid `v0021s06nk5`，`vv.video.qq.com/getinfo` 实测可播；外文页用站长给的 YouTube `UWIGP0JuFAA`（已去 `si=` 跟踪参数）。
- 备注参考《来自星星的你》的 `pick-review` 样式，四语照录站长关于「思春 / 思春期」译名联想坑的原话；中文页一字不改，en/jp/ko 忠实翻译。
- 封面 `assets/mv-universe.jpg`：网易云官方 MV 封面 1920×1079 缩到 1280×720（`p1.music.126.net/...18716986439721636.jpg`）。
- 校验新增 `universe` slug / QQ+YT 链接 / 四语备注关键词 / 排序 / 标题混排断言 + 4 条故障注入；`VERIFY OK 570 nodes / 86 attrs`，`SELF-TEST 369/369`。CDP 四语 `RESULT=PASS`（链接/标题/备注/封面/排序/无 si=）。

## 2026-12-01 · fe9a240 · MelOn 卡加官方宣传语（四语）

- 站长要求「加个官方宣传语，别太像广告」。用 MelOn 官方原句「음악이 필요한 순간, 멜론」（英文官方版 Music in every moment, MelOn），小字引用 + 来源标注（`picks.melon.slogan`），四语写出，不做营销腔。
- 中文「官方宣传语，意为需要音乐的时刻，MelOn」/ 英文 official tagline / 日文 公式スローガン / 韩文 공식 슬로건。
- 校验新增 2 断言（必须含韩文原句 + 来源标注）+ 2 故障注入（换营销口号、删来源标注）；`VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 358/358`。CDP 四语 `RESULT=PASS`。

## 2026-12-01 · 836c862 · 1theK 下方新增 MelOn 平台卡（四语），1theK 备注注明网易云独家合作

- 站位：1theK 附页之后、端游之前，1theK 音乐卡正下方，四语同步。
- 内容：MelOn（멜론）是 Kakao Entertainment 旗下韩国最大音源平台（2004 上线，月活约 585 万），官网 https://www.melon.com/ ，封面用官方 logo 自制 1280×720（`assets/melon-logo.jpg`）。
- 备注按站长口径分配：MelOn 卡备注只写「与 1theK 同属 Kakao，MelOn 管听 / 1theK 管看」；**网易云独家合作（2025-06-24 起）只写在 1theK 卡备注**，四语都写。
- 校验：新增 6 条断言（位置/外链锁定/封面/四语字典/网易云备注归属）+ 6 条故障注入；`VERIFY OK 562 nodes / 85 attrs`，`SELF-TEST 356/356`。CDP 四语 `RESULT=PASS`。

## 2026-12-01 · 3e6f286 · grid 外独立卡片补间距（截图反馈贴边）

- 站长截图指出独岛 / 1theK / MelOn 三张卡紧贴、看不出边界。实测确认：grid 内卡片 gap=20px，但这三张在 `.wrap` 下、grid 之外，`.pick-card` 自身 margin=0，彼此 gap=0。
- 修复：`assets/styles.css` 加 `.wrap > .pick-card { margin-top: 20px; }`，与 grid 的 gap 对齐；实测 gap 0 → 20px。
- 顺带核实「站长推荐下拉是否被移除」：**没有**。HTML/CSS/JS 都在，实测真实鼠标点击后 `is-open=true`、菜单 `display=block`，四个子项齐全；只是按 2026-12-01 早前指令从 hover 自动弹出改为点击展开。
- 校验新增 4 断言（下拉存在/子项/点击逻辑/独立卡间距）+ 4 故障注入；`VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 362/362`。CDP 真实鼠标点击 + 间距复验通过。

## 2026-12-01 · 72a1f6e · 站长推荐下拉恢复鼠标悬停（纠正误读）

- 站长明确「老子要的就是鼠标悬停」——此前把「以后自动展开都别再自动了」错误地套到了导航下拉上，改成点击展开。纠正：导航下拉恢复 hover / focus 自动展开 + 8px 透明桥 + 400ms 延迟关闭（回到 `1133632` 的原实现）。
- 范围严格限定：只动导航下拉。**歌词块默认折叠（手动点击）、不做「全部展开」按钮、滚动显现移除**三条仍按站长同日指令保持，未回退。
- 校验断言反转：CSS 必须有 `:hover` / `:focus-within` / `::before` 透明桥；app.js 必须有 `mouseenter/openNow`、`mouseleave/closeLater`、`CLOSE_DELAY = 400`，且不得有 `trigger.addEventListener('click')`。故障注入同步换成 7 条反向验证。
- `VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 363/363`。CDP 真实鼠标悬停实测：移上去 `open:true`、移到子项 `open:true`（8px 空隙不收起）、移开后 `open:false`。

## 2026-12-01 · 118495f · FIESTAR 中文页 MV 改挂网易云（QQ vid 失效）

- 站长指出 QQ MV `k00132kbb74` 不对。实测：页面标题是「什么都不知道 (Let's Dance)」，视频接口 `vv.video.qq.com/getinfo` 返回 `code 62.6`「这个视频被外星人劫走，暂时看不了了」——vid 已失效。
- 按长期规则「简中优先 QQ 音乐，没有才去网易云」的例外条款改挂网易云 MV `id=10799469`（FIESTAR《아무것도 몰라요 (I Don't Know)》，发布 2013-10-31，页面与封面核对无误）。中文页按钮文案改「在网易云音乐看 MV」，四语 note 同步写明大陆走网易云、QQ 视频已下架；外文页仍 YouTube `72se2qL33y4`，未动。
- 校验：`KPOP_ZH_LINK.fiestar` 改网易云，新增 note 断言（必须写网易云、不得再声称 QQ 可看）+ 2 条故障注入（链接回退到失效 vid、note 回退到 QQ 说法）；`VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 365/365`。CDP 四语 `RESULT=PASS`。

> **2026-11-26 历史重写**：本文件里 2026-11-25 16:52 之后的哈希是重写前的旧值，对照见 [HASH-MAP.md](HASH-MAP.md)。

## 2026-12-01 · 删除「全部展开」总开关 + 新增四首歌四语卡（537b3dc）

- **删总开关**：站长看了截图说「我不需要这个按钮，别乱改，保持默认不展开就行」。删掉页头 `.expand-all-toggle` 按钮（HTML）、`assets/app.js` 里整个 IIFE、`assets/styles.css` 样式 + 极窄屏规则、i18n 四语 3 键（`aria.expandAll` / `expandAll.expand` / `expandAll.collapse`），共 15 行文案删除。校验断言反转成「四语页 + 中文源 + app.js + css + dict 都不得出现 expandAll / expand-all-toggle」，故障注入同步改写为重新注入按钮/逻辑/i18n 的 4 条反例。
- **新增四首歌**（按发行日降序插卡）：GIRLCRUSH《오빠 나 믿지?》（2023-02-05，F_06BQXvij0）、Orange Caramel《까탈레나 / Catallena》（2014-03-12，Ahif51hqeA8）、FIESTAR《아무것도 몰라요 / I Don't Know》（2013-11-01，72se2qL33y4）、4MINUTE《이름이 뭐예요? / What's Your Name?》（2013-04-26，IooU0Dsckp8）。顺序：seoeve → girlcrush → minty → catallena → fiestar → music1 → study → jeonwondiary → fourminute → daybyday。
- **长期规则「简中优先 Q 音，没有才去网易云」**（站长：「问就是 Q 音版权更多」）：四张新卡中文页一律 QQ 音乐通道——girlcrush 用听歌页 `i.y.qq.com/v8/playsong.html?songid=413013917`（该曲 QQ 只有音源无 MV；站长在选项里确认用听歌页）、catallena 用 `h0016qhwgm3`、fiestar 用 `k00132kbb74`、fourminute 用 `w00166jjwyw`；外文页一律 YouTube（无 si 参数）。存量网易云卡本次未动。
- **年龄提示**：GIRLCRUSH 一首四语 note 都带年龄标注——zh/en/jp 写「18禁 / 18+」，韩语写「19금（19禁）」；校验锁定四语标注且韩语页不得写 18禁。
- **验收**：`VERIFY OK · 556 nodes / 84 attrs`，`SELF-TEST 350/350`（新增 10 条故障注入：QQ 链接剥离/串 YouTube、年龄标注删除/韩语写错、YouTube 链接串台、发行日漂移、排序错位）。CDP 四语实测标题/按区链接/年龄标注全对、无总开关按钮、中文页歌词默认折叠、排序一致，`RESULT=PASS`。

## 2026-12-01 · 独岛卡移回初始位置 + 删除 ytnote 提示行（2365670）

- **位置回初版**：带歌词的独岛卡从音乐 grid 内第 3 位（曾按 2025 排序）移回最初位置——音乐 grid 结束后、1theK 卡之前。它不参与年份降序，校验断言从「hangroove 之后 / seoeve 之前」改为「milksong 之后、1theK 之前」。
- **默认折叠保持**：`<details class="lyrics-block">` 无 `open`，PC / 手机都要用户主动点击（或页头「全部展开」总开关）才展开，66 行中韩对照歌词不变。
- **删 ytnote 提示**：删除「中国大陆以外的观众，请在 YouTube 搜索歌名「请开门（문을 여시오）」观看 MV。」这一行，四语字典的 `picks.music1.ytnote` 键同步移除（共 3 语），`MUSIC_YTNOTE` 常量、逐语文案断言与对应故障注入一并清掉。
- **验收**：`VERIFY OK · 533 nodes / 81 attrs`，`SELF-TEST 340/340`；CDP 桌面/手机实测卡片在 grid 外、1theK 之前、`detailOpenBefore=false`、点击后 `true`、yt-note 不存在、英文页无卡片无视频 ID。

## 2026-12-01 · 移除全部自动展开 + 全站总开关（f4a5e67）

- 按站长指令「以后自动展开都别再自动了，加个开关」，三处自动行为一次性移除：
  - **歌词块**：删掉 app.js 里初始化强制 `d.open = false` 的兜底，初始态只由 HTML（无 `open`）决定，脚本不再干预。
  - **站长推荐下拉**：CSS 去掉 `:hover` / `:focus-within` 自动弹出与 8px 透明桥；app.js 去掉 mouseenter/mouseleave + CLOSE_DELAY 延迟关闭，改为点击触发文字切换 `is-open`，点页面别处或 Esc 收起。
  - **滚动显现**：删掉 reveal 的 IntersectionObserver + pending/is-visible + 2.5s 兜底，内容静态直显；相关 CSS 一并清理。
- 新增页头「全部展开」总开关（`aria-pressed="false"` 起步）：点击一键展开/收起歌词 `<details>` 与两个附页面板，按钮文案/图标/aria 随状态切换；手动点单个内容时开关状态跟随。四语字典各加 `aria.expandAll` / `expandAll.expand` / `expandAll.collapse`。
- 校验：`VERIFY OK · 534 nodes / 81 attrs`，`SELF-TEST 341/341`（新增/反向改写共 13 条故障注入：hover 自动展开复活、透明桥复活、点击处理器被删、开关删除、初始态翻转、reveal 复活等）。
- CDP 实测：中文页初始 `pressed=false` / 歌词 `open=false` / 下拉关闭 / reveal pending=0；hover 不弹出、点击可切换；开关一键展开再一键收起；en/jp/ko 四语文案齐备；手机端无横向溢出。

## 2026-12-01 · 修正封面错配 + 歌词强制初始折叠（54f2d1b）

- 站长全站检查点名：田园日记卡放了 Day By Day 的图、Day By Day 卡放了田园日记的图。交叉比对 15 张官方 MV 缩略图确认只有这一对互换，已交换 `assets/mv-jeonwondiary.jpg` / `assets/mv-daybyday.jpg` 内容（比对 md5 与对应视频缩略图完全一致）。
- 歌词区在浏览器里仍会自动展开：HTML 虽已无 `open`，但 bfcache / 表单状态恢复会重新展开。在 `assets/app.js` 初始化处加兜底 `details.lyrics-block → open=false`，用户手动点击展开不受影响；刷新后重新折叠。
- 校验新增：歌词块不得带 `open`、app.js 必须有折叠兜底、两张封面 md5 锁死；故障注入 334 → 337（新增 3 条）。
- 验收：`VERIFY OK · 533 nodes / 80 attrs`，`SELF-TEST 337/337`；CDP 实测初始折叠、点击展开、刷新后重新折叠均正确。

## 2026-12-01 · 新增 Wonder Girls《Nobody》音乐卡（5bd3efd）

- 音乐区新增 Wonder Girls《Nobody》标准两栏卡：中文页挂 QQ 音乐 MV（`https://y.qq.com/n/ryqq_v2/mv/Z0090xOE1Ci`，从 QQ 歌单页拿到 vid），en/jp/ko 挂官方频道韩语版 MV（`https://youtu.be/QZBn1e9pr2Q`）。两条通道锁定，中文源禁 YouTube、外文页禁大陆链接。
- 发行日期核实为 **2008-09-22**（维基百科 + 结合 MV 上线时间），按降序排在 U-Go-Girl（2008-07-14）之前；四语标题按音乐卡混排惯例保留艺人名与原名（Wonder Girls / 원더걸스 / Nobody）。
- 封面 `assets/mv-nobody.jpg`（640×480，官方 YouTube 缩略图；maxresdefault 为 404 占位图，改用 sddefault）。
- 校验新增：`nobody` 进 KPOP_SLUGS/图片/QQ/YouTube/日期/排序规则与标题混排断言，双通道专项断言；故障注入 330 → 334（新增 4 条）。
- 验收：`VERIFY OK · 533 nodes / 80 attrs`，`SELF-TEST 334/334`；CDP 四语渲染确认卡片位置、封面、按钮链接正确，手机端无溢出。

## 2026-12-01 · 独岛卡按 2025 排序、歌词默认折叠、请开门补韩文（c793a78）

- 站长质问「为什么是末尾？你在 YouTube 查询不到发布时间吗？」——用 `yt-dlp --dump-single-json` 查到 `upload_date: 20251108`。此前直接放末尾是没查就偷懒。卡片已移到 jangminho / hangroove（2026）之后、seoeve（2024）之前，label 由「专题」改为「韩国音乐 · 2025」。
- 站长要求歌词默认不展开，PC 与手机都要用户主动点击才展开：`<details class="lyrics-block">` 去掉 `open`，卡片结构与 66 行歌词保持不变。
- 站长指出「请开门」中文卡标题只有中文、其他三语都带 `문을 여시오`，改为 `任昌丁、金昌烈 — 문을 여시오（请开门）`。
- 校验新增：独岛卡年份 2025、位置在 hangroove 之后 seoeve 之前、歌词不得带 `open`、请开门中文标题须含韩文原名；故障注入 326 → 330（新增 4 条）。
- 验收：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 330/330`；CDP 桌面/手机实测卡片 index=2/17、默认折叠、点击后展开 66 行，英文页零残留。踩坑见 [PITFALLS.md](PITFALLS.md) §95。

## 2026-12-01 · 独岛专题音乐卡 + YouTube 特批（5894aa8 / 5d111fe）

- 站长更正：歌词不该单独开折叠块，要做成**音乐卡片**。上一版自作主张做成了独立 `<details>`，已按站长选定的「新建一张歌曲卡片」重做，并先确认再动手。
- 新卡 `<article class="pick-card dokdo-card" data-zh-only>`：封面 `assets/dokdo-spirit-cover.jpg`（视频官方缩略图 1280×720）、标题、简介、YouTube 按钮，66 行中韩对照歌词**嵌在卡片内部**。整卡中文专属，构建时 en/jp/ko 自动剥离。
- 站长特批：该曲涉及政治议题、国内平台未上架，中文页必须挂原视频链接 `https://www.youtube.com/watch?v=AheUe-8-sDY`（无 `si=`）。此前按港区规则去掉链接是误判，已恢复。
- 校验例外按「整卡」锁定：先剔除 dokdo 卡再跑全局 YouTube 禁令，卡内断言唯一外链 / 封面 / 66 行歌词，外文页禁止链接与封面外溢；`data-zh-only` 卡片禁令只放行这一张。故障注入 322 → 326（新增：链接剥离、换视频、删卡、歌词截断）。
- 验收：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 326/326`；CDP 桌面/手机截图确认卡片封面、按钮、歌词均正常，英文页零残留。踩坑见 [PITFALLS.md](PITFALLS.md) §94。

## 2026-12-01 · 音乐区新增中韩对照歌词块（4e036e7）

- 站长要求：在音乐区做《Dokdo is Korea's Spirit》（독도는 한국의 혼문 / 独岛是韩国的魂门）歌词展示，**先只做中文版，中韩对照**。
- 实现：`index.html` 音乐卡 grid 之后新增 `<details class="lyrics-block" data-zh-only open>`，66 行逐行「韩文 + 中文」对照，分 [1]/[2]/[3]/[4]/副歌/桥段/hook 等节；韩文取自视频自带韩语字幕（ID `AheUe-8-sDY`），中文采用上一轮核对修正后的译文（站长原译文有 5 处意思翻反，如把「靖国神社的阴影」错译成「真相依然在」，不能原样上线）。
- 元素级 `data-zh-only` + **不带任何 `data-i18n` 键**：`build-i18n.mjs` 生成 en/jp/ko 时整块剥离，字典键集不变；实测三语页歌词块残留为 0。中文页按港区规则不挂 YouTube 链接，只在来源说明里写视频 ID。
- 样式 `assets/styles.css` 新增 `.lyrics-*`：逐行上下对照、副歌橙边/ hook 绿边、可折叠、窄屏与暗色模式走变量。
- 校验 `VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 322/322`；CDP 桌面/手机截图确认中文页歌词块渲染正常、英文页无该块。踩坑见 [PITFALLS.md](PITFALLS.md) §93。

## 2026-12-01 · 四首新歌标题恢复混排展示原名（7ffca98）

- 站长纠正：音乐卡不套游戏卡「纯本语言」规则，要按站点存量惯例「艺人 — 原名（译名）」混排，韩文/英文原名一并展示；中文页 `Day By Day` 不得译成「逐日」。
- 四语标题定稿：
  | 页面 | 田园日记 | Day By Day | U-Go-Girl | 火花 |
  |---|---|---|---|---|
  | 中文 | T-ara N4 — 전원일기（田园日记） | T-ara — Day By Day（데이 바이 데이） | 李孝利（이효리）— U-Go-Girl | 高耀太（고유태）— 불꽃（火花） |
  | English | T-ara N4 — Jeon Won Diary (전원일기, 2013) | T-ara — Day By Day (데이 바이 데이) | Lee Hyori (이효리) — U-Go-Girl | Koyote (고유태) — Spark (불꽃) |
  | 日本語 | T-ara N4 — 田園日記（Jeon Won Diary / 전원일기） | T-ara — デイ・バイ・デイ（Day By Day / 데이 바이 데이） | イ・ヒョリ（이효리）— ウゴウゴール（U-Go-Girl） | コヨテ（고유태）— 火花（Spark / 불꽃） |
  | 한국어 | T-ara N4 — 전원일기 (Jeon Won Diary) | T-ara — 데이 바이 데이 (Day By Day) | 이효리 (Lee Hyori) — U-Go-Girl | 고유태 (Koyote) — 불꽃 (Spark) |
- 改中文源 `index.html` + `assets/i18n.js` 四语字典 + 重建三语页；`verify-i18n.mjs` 把「纯本语言」断言换成 `SONG_TITLE_PARTS` 混排要素断言（四语各自必须同时含艺人/原名/译名）+ 中文不得含「逐日」断言，故障注入换成 3 组削名反例（自检 320 → **322/322**）。游戏卡的纯本语言规则不动。
- 校验 `VERIFY OK · 527 nodes · 79 attrs`，CDP 四语渲染 `RESULT=PASS`。踩坑见 [PITFALLS.md](PITFALLS.md) §92。

## 2026-12-01 · 新增四首歌（田园日记 / 逐日 / U-Go-Girl / 火花）（e500055）

- 站长给 4 条 QQ 音乐短链 + 对应 YouTube 链接，要求按发行时间降序（最新在前）。短链 `c6.y.qq.com/base/fcgi-bin/u?__=<码>` 展开后剥掉 `ADTAG/redirecttag/mnst` 参数，只存干净落地页 `y.qq.com/n/ryqq_v2/mv/<vid>`；YouTube 去掉 `si=` 跟踪参数。
- 四首经短链落地页 + YouTube oEmbed 双向核对：**田园日记**（T-ara N4，2013-04-29）、**逐日 / Day By Day**（T-ara，2012-07-03）、**U-Go-Girl**（李孝利，2008-07-14）、**火花 / 불꽃**（高耀太，2004-03-26，站长备注「劲舞团推荐歌曲」）。《火花》年份经百度百科 + Shazam 双源确认为 2004，避免单一来源误报 2001。
- 按降序插入音乐区：study(2013-07) → 田园日记(2013-04) → 逐日(2012-07) → 짜라빠빠(2012) → U-Go-Girl(2008) → 火花(2004) → milksong(2004)。中文挂 QQ 音乐落地页、en/jp/ko 挂 YouTube 基础链接；四语标题初版按「哪个语言就写哪个语言」写（zh 田园日记/逐日/U-Go-Girl/火花 等），**已被 7ffca98 纠正为混排展示原名**（音乐卡不套游戏卡规则），以本节上方 7ffca98 条目为准。四张 YouTube 官方缩略图存 `assets/mv-*.jpg`。
- `scripts/verify-i18n.mjs` 登记六处常量（KPOP_SLUGS/IMAGE/ZH_LINK/YT_ID/MUSIC_DATE/SORT_RULES）+ MUSIC_DATE_TEXT，新增 12 条四语标题断言与 5 组故障注入（中文换 YouTube、外文换中文链接、YouTube  stripped、中文标题混韩文、年份漂移）。自检 315 → **320/320**；校验 `VERIFY OK · 527 nodes · 79 attrs`。CDP 四语 `RESULT=PASS`（顺序/标题/按区链接/4 图/无 si/ADTAG 全对）。PITFALLS §91。

## 2026-12-01 · 모두의마블 四语标题/alt 只写本语言（7214270）

- 站长二次指正：「哪个语言就写哪个语言」，中文页不该把韩文、英文全贴上。四语标题定稿为 zh「旅游大亨」/ en「Get Rich」/ jp「モゥドゥマーブル」/ ko「모두의마블」；`imageAlt` 同步只带本语名（中文「旅游大亨官方宣传图」、英文「Get Rich official promo art」、日文「モゥドゥマーブル公式プロモーション画像」、韩文「모두의마블 공식 프로모션 이미지」）。中文源 `index.html` 的 `title` 节点与 `alt` 属性、四语字典、三语生成页全部同步。
- 校验 `scripts/verify-i18n.mjs`：原「只锁日文」的 2 条断言升级为四语纯本语言断言（精确标题 + alt 带本语名 + 禁混语言字符），故障注入 2 → 6 组（zh/en/jp/ko 标题混语言 + zh/jp alt 混语言）；修正跨四语循环漏掉中文（`LANGS` 不含 zh）与日文自身汉字误判。自检 311 → **315/315**。
- CDP 四语实测 `momaTitle` 依次为 旅游大亨 / Get Rich / モゥドゥマーブル / 모두의마블，`RESULT=PASS`。PITFALLS §90。

## 2026-12-01 · 日文 모두의마블 名称改为纯片假名（20b7a6d）

- 站长指正：日文页手游标题只写 **モゥドゥマーブル**，不要写 Get Rich。`assets/i18n.js` 的 jp 字典 `picks.modoomarble.title` 由 `Get Rich（모두의마블 / モゥドゥマーブル）` 改为 `モゥドゥマーブル`；`picks.modoomarble.imageAlt` 同步去掉 `（Get Rich）`。重建 `jp/index.html`。
- 校验 `scripts/verify-i18n.mjs` 新增 2 条断言（jp 标题必须等于纯片假名、alt 不得含 Get Rich）与 2 组故障注入，自检 309 → **311/311**。（其余三语名称随后在 7214270 一并改为纯本语言，见上条。）

## 2026-12-01 · 新增 KCM 情歌与 모두의마블手游，韩语补 One Store（3129c99）

- **音乐**：新增 KCM & Soul Dive《죽도록 사랑해（爱你至死不渝）》（《面包王金卓求》OST Part.2，2010）。站长给的 QQ 音乐链接尾带 `#webchat_redirect`（微信跳转锚点），**剥掉后只保留基础链接** `https://i.y.qq.com/v8/playsong.html?songid=694310&songtype=0`，实测 200 且落地同一首歌。中文页挂 QQ 音乐；en/jp/ko 挂实查到的 Spotify 曲目 `open.spotify.com/track/2iV40E4Fu2ti9J0bN9IbgE`（经 Spotify oEmbed 核对标题/时长）。封面 `assets/kcm-loveyoutodeath-cover.jpg`（Spotify 官方 640×640），四语 alt + 来源说明齐全。
- **手游**：新增 Netmarble《모두의마블（旅游大亨 / Get Rich / モゥドゥマーブル）》，QooApp 247（`apps.qoo-app.com/app/247`）。各语名按 QooApp 各语页面取：中「旅游大亨」、英「Get Rich」、日「モゥドゥマーブル」（站长 2026-12-01 更正，见上条）、韩「모두의마블」。**中文 / en / jp 只挂 QooApp；韩语挂 Google Play（站长指定包名 `com.cjenm.ModooMarbleKakao`）+ One Store + QooApp。** 海报 `assets/modoomarble-poster.jpg`（Google Play 官方素材，512×512）。
- **韩语商店实查**：棕色尘埃2 在 One Store 在架（商品 ID `0001004374`，标题/包名核对一致）→ 韩语卡补挂 One Store。妮姬在 One Store、Galaxy Store 均无条目；三款手游按精确包名打 `galaxystore.samsung.com/detail/<pkg>` 全部 404 → 按站长口径**不出现三星应用商店按钮**。站长已确认「挂 One，不要出现三星应用商店按钮」。
- `scripts/verify-i18n.mjs` 新增 8 组校验与 6 组故障注入（QQ 链接去属性、外文 Spotify、QooApp 按区、韩语 Google Play + One Store、禁 Galaxy 链接、两张图片存在性），自检 303 → **309/309**。
- 校验：`VERIFY OK · 503 translated nodes · 75 translated attributes · 4 languages`，`SELF-TEST 309/309 injected faults rejected`。CDP 四语渲染 `RESULT=PASS`，截图 `D:/WorkBuddy-Cache/shots/arg-newcards/`，韩语手游区三卡按钮排版正常。
- 踩坑记入 [PITFALLS.md](PITFALLS.md) §89（微信跳转属性、Galaxy Store 分词假象与包名探测、Google Play 图片实为 PNG、attr 双引号闭合）。

## 2026-11-30 · 站长推荐子菜单加延迟关闭，四项点得上（1133632）

- 站长反馈：鼠标稍微动一下，「看韩剧 / 听K-pop / 玩游戏 / 学韩语」四个子项就点不上。
- 真因：菜单 `top: calc(100% + 8px)` 与触发文字之间有 8px 空隙，鼠标斜着移过去时 `:hover` 断掉、菜单瞬间 `display:none`。
- 修法（四语共用一份 CSS/JS，无需重建语言页）：
  - `assets/styles.css` 加 `.nav-dropdown-menu::before` 透明桥（`top:-12px; height:12px`）接住空隙；新增 `.nav-dropdown.is-open .nav-dropdown-menu { display:block }` 保活规则，原 `:hover` / `:focus-within` 规则不动。
  - `assets/app.js` 加 `mouseenter` 立即加 `is-open`、`mouseleave` 后 400ms 才移除的定时器；中途回到菜单 `clearTimeout` 取消关闭；`focusin/focusout` 同步处理键盘路径；点击子项立即收起。
  - `scripts/verify-i18n.mjs` 新增 7 条断言（CSS 保活规则 + 透明桥、JS 定时器/取消/事件监听）与 6 组故障注入，自检从 297 升到 **303/303**。
- 校验：`VERIFY OK · 491 translated nodes · 73 translated attributes · 4 languages`，`SELF-TEST 303/303 injected faults rejected`。
- 浏览器实测（CDP 真实鼠标事件）：悬停→空隙→斜移子项→点击全链路 `display:block` 未断；点击后 `#picks-dramas` 跳转且菜单收起；重新悬停后移开 120ms 菜单仍在（`hover:false` 但 `is-open:true`），570ms 已关闭，`RESULT=PASS`。截图 `D:/WorkBuddy-Cache/shots/arg-dropdown/dropdown-open.png`。
- 踩坑记入 [PITFALLS.md](PITFALLS.md) §88（含 Windows `path.resolve()` 反斜杠导致静态服务器 404 的测试脚本坑）。

## 2026-11-30 · 《拥抱太阳的月亮》《奇皇后》按台区补挂 Netflix（9682991）

- 站长定口径：**港澳台有 Netflix 就挂，没有不挂；确实找不到正版才考虑其他区带中文字幕的 Netflix**。按此复核，这两部台湾区在架（JustWatch TW 剧集页明确标 Netflix），此前「本片未见 Netflix 条目」的说法不准确。
- 中文页两张卡改成「Netflix（订阅）→ 港区合租入口（邀请码 `5rfpUarUEd`，标注非官方）→ 原香港 Viu」，《拥抱太阳的月亮》条目 `80031790`、《奇皇后》条目 `80093324`；红字如实写明「台湾区在架、香港区未见条目，香港观众走 Viu」，不冒充港区有片。
- `scripts/verify-i18n.mjs` 同步解锁：`NO_NF_CH` 里删掉 `zh/drama6`、`zh/drama14`，`NETFLIX_TITLE_ID` 新增这两条，自检 297 项未削减。
- 校验：`VERIFY OK · 491 translated nodes · 73 translated attributes · 4 languages`，`SELF-TEST 297/297`。
- 未动：《死期将至》台区为 Prime Video、韩区 TVING，本就无 Netflix；《大长今》各区均无 Netflix（日本两个站点实测 ×）；《无理的前进》《打架吧鬼神》《亲爱的恩东啊》《我亲爱的朋友们》《医生》《哦！文姬》仍查不到港台 Netflix 在架证据，维持原渠道。

## 2026-11-30 · 《太阳的后裔》补挂 Netflix 与港区邀请码（9ad161c）

- 站长指出：Netflix 港区、台湾都有《太阳的后裔》，卡片当时却只挂 Viu —— 有 Netflix 的地区，入口和港区邀请码都得挂上。
- 中文页 `picks.taeyang.actions` 改成三段式：Netflix（`title/80123798`，订阅）→ 港区第三方合租入口（邀请码 `5rfpUarUEd`，双标签明示非官方渠道）→ 香港 Viu（免费带广告）；红字说明改为「Netflix 香港 / 台湾在架（日本走 U-NEXT，美国走 Viki / Kocowa）」。
- 英文页补 Kocowa（Prime Video 频道详情页实测 200）；韩文页补 TVING 搜索入口（Netflix 韩国不在架，本地走 Wavve / TVING）；日文页维持 U-NEXT 独占不动。
- 顺手核到《拥抱太阳的月亮》《奇皇后》Netflix 台湾也在架，但站内 `NO_NF_CH` / `NO_NF_LINK` 与自检项把这两张锁成「港区未见 Netflix、不得挂合租入口」，本次未改，留待站长单独拍板是否解锁。
- 校验：`VERIFY OK · 491 translated nodes · 73 translated attributes · 4 languages`，`SELF-TEST 297/297`。

## 2026-11-30 · 卡片标题改成「一页一语」：不再中／原文／英文并列

- 站长指出《欢迎来到王之国》（킹더랜드 / King the Land）、《寄生虫》（기생충 / Parasite）这类写法不对：**什么语言页面写什么语言的版本**，标题里不并列其他语言。
- 影视区四张卡中文页去掉括注原文：《欢迎来到王之国》《太阳的后裔》《寄生虫》《医生》——中文页标题统一回到《片名》，不加年份、不加原文。
- 外文三页同步清掉标题里夹的外语：英文页 `Parasite (2019)`、`Doctor (2013)`（原为 `Parasite (기생충, 2019)`、`Doctor (닥터)`）；日文页 `パラサイト 半地下の家族（2019）`、`ドクター（2013）`、电影改日文上映名 `オ！ムニ（2020）`（原为 `『오! 문희』（Oh! My Gran）`）；韩文页 `기생충 (2019)`、`닥터 (2013)`、`오! 문희 (2020)`。
- **长期口径**：剧集 / 电影卡的 `pick-title` 只写该页语言的标题，中文页写通用中文译名，英文页写英文名 + 年份，日文页写日文上映名 + 年份，韩文页写韩文原名 + 年份；不写「中文（原文 / 英文）」并列。音乐与游戏区的「作品/艺人原名」属登记名，暂不套此规则。
- 校验：`VERIFY OK · 491 translated nodes · 73 translated attributes · 4 languages`，`SELF-TEST 297/297 injected faults rejected`。本条提交 `362a1b8`。

## 2026-11-30 · 链游区补「南韩禁止 P2E」公告；王国之韩国页加 TVING

- 站长要求：在链游区风险提示那句下面**换行**再插一条公告，讲南韩禁止 P2E，文案精简，后面挂相关新闻链接、链接另起一行、四家挤一行。中文用词按站长口径写「南韩」，不用「韩国」。
- 新增节点 `picks.chain.p2e`（`p class="picks-coming-note"`，接在 `picks.chain.risk` 后面，不新增 CSS）：正文一句「南韩已禁止 P2E（边玩边赚）链游上架：多数 P2E 游戏拿不到分级，政府还要求苹果、谷歌下架相关应用」，`<br>` 后一行四家报道——21 财经 / BeInCrypto / GameY / PlayToEarn（2021-12-29 起 GMC 致函苹果谷歌、年内取消 15 款链游分级的事实链）。四语同步（en / jp / ko），中文只存在 `index.html`。
- 《欢迎来到王之国》**韩国页补 TVING**（站长指出 TVING 也有正版）：`tving.com/search?keyword=킹더랜드`（实测 title「'킹더랜드' 검색 결과 | TVING」、页内 7 处命中；`tving.onelink.me` 短链只落到首页，不采用），按钮「TVING에서 보기 (정액제)」排在 Netflix 之后，红字说明改为「넷플릭스 전 세계 서비스, 국내는 TVING에서도 시청 가능」。
- 校验：`VERIFY OK · 491 translated nodes · 73 translated attributes · 4 languages`，`SELF-TEST 297/297 injected faults rejected`。本条提交 `fb467a1`。

## 2026-11-30 · 片单添两张：《太阳的后裔》《欢迎来到王之国》（四语）

- 站长口述列片单：先点《太阳的后裔》，再靠三条回忆（海边/记号后来回去过、跨国门留言、爱情锁）找第二部，我逐个排除后确认就是《太阳的后裔》本身（乌鲁克海滩那块石头，结局两人回去放回）；第三段描述（空降、见人就开除的老板、被救下的小胖当助理、女主从酒店最底层做到一起）站长认下是《欢迎来到王之国》。两张卡一起上，按站规**每区实查正版渠道**、海报落本地 `assets/`。
- 渠道实查（2026-11-30）：
  - 《太阳的后裔》（KBS 2016，16 集，2/24–4/14；金恩淑编剧，宋仲基、宋慧乔）：Netflix `title/80123798`（约 50 个地区，**日本无 Netflix**）；香港 **Viu** `ott/hk/zh-hk/vod/81216/`；美区 **Viki**（免费带广告）`videos/1097103v-descendants-of-the-sun-episode-1` + **OnDemandKorea**（订阅）`contentId=716318`；日区 **U-NEXT 独占见放题**（全 24 话），外链用官方落地页 `video.unext.jp/lp/loveunderthesun/`（`search?query=` 与 `title/SID0158164` 均实测无效，后者会回落首页）；韩区引用 Netflix 条目并写明「日本除外、区域差异」。
  - 《欢迎来到王之国》（JTBC 2023，16 集，6/17–8/6；李俊昊、林允儿）：Netflix 全球（`title/81671440`），四区都挂 Netflix；中文页按既有 Netflix 卡口径带港区合租按钮（邀请码 `5rfpUarUEd`，非官方渠道）。
- **剧情口径按官方资料写，不照抄站长的记忆**：千莎朗在原剧里是酒店**大厅接待**（不是餐厅服务员）、被救回来的同期是卢常识（中文百科也作卢常植），中文页文案按这两条写。
- 版式复用既有 `.pick-card` 骨架，无 BGM、无「站长备注」（本轮站长没点名要）；海报两张 `<img>` 宽高写实际像素（640×960、553×762），四语 alt + 来源说明齐全：`picks.taeyang.*` / `picks.kingtheland.*`，中文只存在 `index.html`，en / jp / ko 由 build 重建。
- 排序：`SORT_RULES.drama` 的 `order` / `year` 补进 `kingtheland`（2023，排在 drama10 后、film 前）与 `taeyang`（2016，排在 drama13 后、drama2 前），降序校验照样跑。
- 校验：`VERIFY OK · 490 translated nodes · 73 translated attributes · 4 languages`，`SELF-TEST 297/297 injected faults rejected`。本条提交 `1df693d`。

## 2026-11-30 · 《来自星星的你》卡补「站长备注」（四语）

- 站长口述背景：小学音乐课上老师教全班唱过《大长今》中文版主题曲《呼唤》，所以《大长今》不算他真正意义上「看过」的第一部韩剧；真正一集集追完的第一部是《星你》，这也是这张卡放在推荐里的由头。文案按站长要求**重写**、不复述原话，避免暴露他的写作口吻。
- 结构复用 2026-11-27 已有的「站长点评」组件 `.pick-review`（左侧 3px 竖线 + 正文色），插在 `pick-desc` 与 `pick-actions` 之间；**未新增 CSS、未新增类名**。中文标签写「站长备注」，与另两卡的「站长点评」同组件、同版式。
- 四语同步：`picks.drama3.review` 写进 `assets/i18n.js` 的 en / jp / ko 三段（中文只存在 `index.html`），外文标签沿用既有口径 `Webmaster's note` / `運営者のメモ` / `운영자의 한마디`。
- 校验：`VERIFY OK · 478 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 297/297 injected faults rejected`。本条提交 `1e6b642`。
- **口径修正（站长当场否掉「私心」）**：站长说推荐栏的规矩是「自己看过（没看完也算）、觉得值得推荐才放上来」，所以这段不该写成私人偏心。结尾改为「这一栏里的片子都有个共同前提：自己看过、也觉得值得推荐才放上来——它正好是最早追完的那一部」，四语同步改；提交 `fb9198a`。此后写推荐卡的备注，落点放在**「看过 + 值得」**这条门槛上，不写「私心 / 偏爱」这类词。

## 2026-11-29 · 《寄生虫》中文页挂台湾三家正版产品页（站长直接给出 URL）

- **站长直接给出三条台湾产品页 URL**，本机逐条验实后全部采用（此前是我自己猜域名猜错了）：
  | 平台 | 链接 | 实测 |
  |---|---|---|
  | Hami Video（中华电信） | `hamivideo.hinet.net/product/329722.do` | 200，title「寄生上流 - 線上看 - 電影 - 劇情 \| HamiVideo」；2019．韓國．132分鐘．輔12級．評分8.6．HD畫質、**發音 韓語**、**下架時間 2033年05月20日**、導演奉俊昊；觀看方式為訂閱或單次付費 |
  | MyVideo | `www.myvideo.net.tw/details/0/214106` | 200，title「寄生上流 線上看-深度品味-電影-MyVideo」；JSON-LD Movie（導演奉俊昊、演員宋康昊…）；直接觀看 / 立即訂閱 / 單次付費租借 |
  | friDay 影音 | `video.friday.tw/movie/detail/47238` | 200，title「寄生上流 - 電影 線上看 - friDay影音」；資訊欄 2019 \| 韓國 \| 每集 132 分鐘 \| 分級 輔12級+ \| 導演 奉俊昊，正片 02:12:00；會員方案或購買數位珍藏 |
- **friDay 链接末尾不能带斜杠**：带 `/` 的 `/movie/detail/47238/` 返回 **404**，去掉才 200 —— 校验里专门加了一条断言防它再被改回去。
- **字幕口径**：三家公开页都**没有**字幕语种字段（Hami 只标「發音 韓語」）→ 中文页写「字幕语种各平台未公开标注（中文字幕以平台实际为准）」，不宣称有繁中字幕；同时保留台版授权期限的硬事实（2033-05-20）。
- **中文页现在的三条入口**：台湾正版：Hami Video（订阅或单次付费）· MyVideo（订阅或单次租借）· friDay 影音（会员方案或购买数位珍藏）。美区 Google Play 租购（只有英文字幕）**从中文页撤下**，它只留在英文页；Netflix 港台（片名《上流寄生族》）未上架、内地暂无片源的事实写进说明。
- 校验：中文页渠道数锁 3（且必须就是这三条）；必须出现「台湾」「Hami Video」「MyVideo」「friDay 影音」「台版发行」「中文字幕」「港台」「未上架」；禁止 `play.google.com`（中文页不推美区英文版）、禁止 `today.line.me`（点不动的聚合页）、禁止 friDay 链接带尾斜杠。故障注入重写为 7 条（删光台湾渠道 / 重新挂聚合页 / 重新挂美区英文版 / friDay 加尾斜杠 / 删「中文字幕」措辞 / 删「台版发行」措辞 / 口径退回「按地区上架」）。结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 297/297 injected faults rejected`。
- 外文三页不变：英文页挂美区租购、日文页挂 Netflix 日本、韩文页挂 Netflix 韩国。

## 2026-11-29 · 《寄生虫》中文页定稿：中文各区都没正版 → 换英文区（美区数字租购）

- **站长定稿口径**：「既然中文都没正版，换英文区」—— 中文页改挂**美区数字租购版**（Google Play / YouTube 电影，`id=jo7G1ZX3Gik.P`，页面内 h1=Parasite、2019、132 minutes、$3.99 租 / $14.99 买、Audio: Korean、Subtitles: English），并把「中文各区（内地 / 港区 / 台湾）都查不到可确认的正版入口」写在说明里。
- **中文页现在的渠道说明**：「Netflix 港台（片名《上流寄生族》）未上架，台湾 friDay 影音 / MyVideo 的《寄生上流》产品页无法核实，LINE TV 站内搜索已无本片 —— 故本页只列美区数字租购版（韩语音轨 + 英文字幕），中文字幕请查所在商店实际为准 · 请支持正版。」
- **同时撤回上一版那句「台湾发行版含中文字幕」**：它的依据是台版公播片（「韓語發音、中英文字幕」）与 LINE TODAY 的 metadata，但台湾 OTT 的《寄生上流》产品页始终无法核实（官网不可达、搜索路由猜不中）→ 按「宁缺勿错、不宣称未核实的事」撤回，并在校验里加断言**禁止这句话复活**。
- 校验：中文页渠道数锁 1（且必须等于美区租购页）；必须出现「查不到可确认的正版入口」「中文字幕」「英文字幕」「港台」「未上架」；禁止 `today.line.me`（点不动的聚合页）、禁止再宣称「台湾发行版含中文字幕」。故障注入重写为 6 条（删掉唯一渠道 / 重新挂聚合页 / 删掉「查不到可确认的正版入口」/ 复活「台湾发行版含中文字幕」/ 删掉「英文字幕」措辞 / 口径退回「按地区上架」）。结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 296/296 injected faults rejected`。
- 外文三页不变：英文页挂美区租购、日文页挂 Netflix 日本、韩文页挂 Netflix 韩国。

## 2026-11-29 · 《寄生虫》中文页撤掉点不动的聚合页与英文版租购（台湾有中文版）

- **站长指出**：LINE TODAY 那条的「播出平台」也点不开，之前没检查。实测确认**它根本不是观看入口**：
  - 页面渲染出的三个平台（friDay 影音 / MyVideo / LINE TV）是 `<div class="platformItem">` 里的**纯文字 `<span>`**，没有 `href`、没有点击处理器；真实点击 friDay 影音 → **URL 不变、无新标签、零网络请求**。
  - JSON 里 `platformLinks[].url` 三个**全是空字符串**。
  - 页面自己的说明写的是「感謝由以下影音串流平台提供…**資料**」→ 这些平台是**海报 / 剧照 / 简介的资料提供方**，不是「在哪看」。我上一轮把它当「播出平台」读错了。
- **同时按站长指示撤掉英文版推荐**：台湾发行版含中文字幕（台版公播片明写「韓語發音、中英文字幕」），所以中文页不再挂美区 Google Play 租购（那支只有英文字幕）。
- **中文页现在 0 条链接**，只在渠道说明里写清去哪看：「台湾正版平台：friDay 影音 / MyVideo —— 台湾发行版含中文字幕（字幕语种以平台为准，可在 App 内搜索《寄生上流》）；Netflix 港台（片名《上流寄生族》）与内地目前都未上架，只在日本、韩国等地上架；美区 Google Play 数字租购版仅带英文字幕，故本页不列英文入口 · 请支持正版。」英文页仍挂美区租购、日韩页仍挂 Netflix，均不变。
- 校验同步收紧：中文页链接数必须为 0；必须出现「台湾」「friDay 影音」「MyVideo」「字幕语种以平台为准」「台湾发行版含中文字幕」「中文字幕」「英文字幕」「港台」「未上架」；**不得出现 `play.google.com`（美区英文版）**、**不得出现 `today.line.me`（点不动的聚合页）**。故障注入重写为 5 条（中文页重新挂美区租购 / 重新挂聚合页 / 说明里删掉「台湾发行版含中文字幕」/ 删掉平台名 / 原有「口径退回笼统说法」）。结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 295/295 injected faults rejected`。
- 方法论写进 PITFALLS 85：**资料提供方 ≠ 播出平台**；站内任何"可点击"的入口，都要真点一次并看有没有请求发出。

## 2026-11-29 · 《寄生虫》台湾渠道复核：LINE TV 站内搜索无本片，平台列表去掉 LINE TV

- **按站长要求复检 LINE TV**（切到韩国出口，IP `109.61.127.216`）：LINE TV 站内搜索对「寄生上流」返回**「找不到符合字詞『寄生上流』的搜尋結果」**（页面只出现「其他人都在搜尋」的推荐位，不是结果位）。
  - 搜索的正确 URL 形态是 `/search?action_value=<词>&q=<词>&source=SEARCH_BAR`（上次试的 `/search?q=`、`/search/<词>` 都是 404 外壳）；必须用 CDP 真实键入 + 回车才出结果，SSR HTML 对所有词都一样。
  - **同批次对照组证明搜索功能有效**：「異形寄生：起源」→ 命中 `/drama/17254`、「頭腦共助」→ 命中 `/drama/14289`（结果链接带 `source=SEARCH_RESULT_PAGE`）。所以「寄生上流」无结果是**查到了没有**，不是搜法不对。
  - 旁证：LINE TV 自有目录接口 `www.linetv.tw/api/drama`（`summary` 字段是二次编码的 JSON 字符串，要再 parse 一层）共 7217 部、其中电影（area_id=10）2855 部，片名/演员/「기생충」「上流」等全部变体 0 命中；**但该目录只含在架内容**（鬼怪、太阳的后裔、老千、头轮D、金福南等老片均不在其中），判定有无仍以站内搜索为准。
- **因此中文页台湾渠道的平台列表改为「friDay 影音 / MyVideo」**，去掉 LINE TV；渠道说明补一句「LINE TV 站内搜索已无本片」，避免读者白跑。LINE TODAY 节目页本身仍有效：HTTP 200，`type=MOVIE`、`releaseYear: 2019`、导演奉俊昊、演员宋康昊/李善均/曹汝贞/崔宇植/朴素丹，该片标题的 `platformLinks` 只列 3 家（friDay 影音 / LINE TV / MyVideo，url 字段为空）。
- 校验：台湾渠道锚文本必须含「friDay 影音」「MyVideo」且**不得再出现 LINE TV**（只针对该锚文本，不影响说明句里那句「LINE TV 站内搜索已无本片」）；新增 2 条故障注入（把 LINE TV 写回平台列表即判红 / 删光剩余平台即判红）。结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 294/294 injected faults rejected`。
- 字幕口径不变：三家的公开页只写「韩语发音」、字幕字段不对外，繁中字幕仍需登录试播 → 按钮继续写「字幕语种以平台为准」，不宣称有中文字幕或中文配音。方法论写进 PITFALLS 84。

## 2026-11-29 · 《寄生虫》卡补台湾正版渠道（中文页第二条入口）

- 站长提供另一份核查报告：**台湾有正版中文片源** —— Hami Video / MyVideo / friDay 都有正式上架页（Hami 标注下架时间 2033-05-20，等于长期授权），另有东晖、天腾的台版公播片（NT$5,000，明确写「韩语发音、中英文字幕」）。
- **本机复核结果**：① **LINE TODAY 台湾版《寄生上流》节目页** `today.line.me/tw/v3/drama/Mz9Jk` —— HTTP 200，标题「寄生上流 | 影劇節目 | LINE TODAY」，页面写明「電影 / 韓國・劇情 / 2019年首播 / 2:12:00」，并列出**播出平台 LINE TV、friDay 影音、MyVideo**，与那份报告互证；② **Hami Video / MyVideo / friDay 影音的影片页在本机网络不可达**（`www.hamivido.com.tw`、`www.myvideo.com.tw`、`video.friday.tw` 全部 ECONNRESET），LINE TV 站内搜索 URL 形态试遍（`/search?q=`、`/search_result?keyword=`、`/movie/<片名>`…）全落 404 页 → **拿不到三个平台各自的《寄生上流》产品页地址**，因此用官方 LINE TODAY 节目页作为「台湾在哪看」入口，并在按钮上写明三个平台名。
- **字幕不写死**：三家的公开页面只写「韩语发音」，没有公开字幕字段（繁中字幕需登录试播才能确认），所以按钮写「字幕语种以平台为准」，不宣称有中文字幕；台版公播片那种 B2B 采购页（NT$5,000）不是观众入口，不挂。
- **中文页现在两条入口**：台湾正版渠道（LINE TV / friDay 影音 / MyVideo）＋ 美区数字租购（$3.99 租 / $14.99 买，韩语音轨 + 英文字幕）；渠道说明仍写明「Netflix 港台（片名《上流寄生族》）与内地目前都未上架，只在日本、韩国等地上架；内地暂无中文字幕版」。按站内规则「中文页按港区，港区没有再看台湾」，港台 Netflix 无片 → 落到台湾渠道。
- 校验新增：`PARASITE_TW` 常量、中文页渠道数 1→2、别区渠道禁入加 `today.line.me`（外文三页不得出现台湾页）、中文页必须出现「台湾」与「字幕语种以平台为准」；新增 1 条故障注入（删掉台湾渠道即判红）。结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 292/292 injected faults rejected`。
- 顺带排掉一个坑：**腾讯视频 `v.qq.com/x/cover/mzc00200rrjdam4.html` 是预告片页不是正片** —— 页面标题是「戛纳最佳影片！奉俊昊《寄生虫》正式预告…」，页内观众评论在问「在哪看呢，获奖电影腾讯居然没有版权」→ 不挂。
- **追问「台湾 Hami 是否有中文配音或字幕」的核查结论**：① **Hami 页面本机读不到** —— `www.hamivido.com.tw` 在 Cloudflare DNS / doh.pub / 阿里 223.5.5.5 三个解析器上全部无 A 记录（内地 DNS 屏蔽），本机经 Clash fake-ip 表现为 `ECONNRESET`；用 DoH 取真实 IP + 覆盖 `lookup` 直连的办法只打通了 `video.friday.tw`（friDay 影音首页可读，但《寄生上流》产品页地址没拿到，其搜索接口在另一域名的 config 里）。② **字幕与配音分开说**：台版公播片（東暉 / 天騰）明确「**韓語發音、中英文字幕**」→ 台湾发行字幕含中文、音轨是韩语；Hami / MyVideo / friDay 公开页面只写「韓語發音」、字幕字段不对外（要登录试播）；另一份核查实测 Netflix 抽样 16 区字幕分别为「英/非/韩、日、英、西、西/葡」均无中文 → **中文字幕（繁中）很可能有，中文配音没有证据**。③ Hami Video 官方说明「仅限台湾地区收看」，对大陆读者可用性有限。
- 因此卡片文案**维持「字幕语种以平台为准」**：既不宣称有中文字幕，也不宣称有中文配音；查证方法与新坑记进 PITFALLS 82（含「Clash fake-ip 让站点不可达看起来像网站下线」的排查法）。
- **换台湾原生 IP（36.227.198.145，台北，Netflix 判到 /tw/）后复测，Hami 的原因变了**：不是网络封锁，而是**域名已下线** —— `www.hamivido.com.tw` 等 10 个候选域名在 Google/Cloudflare/Quad9/AdGuard 四个解析器上全部 NXDOMAIN，应答直接来自台湾 HiNet/TWNIC 权威服务器（204.61.216.119 / 60.199.165.187），Wayback 对该域名**零快照**；而 Hami Video 的 App 仍在更新 → **内容目录只在 App 端**。故「Hami 有正式上架页、下架时间 2033-05-20」这类描述网页端无法复现（多半来自 App 内页或缓存快照），**不作为可链接入口**。要坐实 Hami 的字幕/配音字段，只能在 App 内打开《寄生上流》介绍页看「語音 / 字幕」。详见 PITFALLS 83。

## 2026-11-29 · 《寄生虫》卡补写字幕语言实情（中文页此前只写「正版租购」，没写只有英文字幕）

- 站长追问「正版的没有中文？」。复查 Google Play 美区数字租购页原文：**「Audio language: Korean [5.1]」「Subtitles: English」** —— 只有英文字幕，**没有中文字幕**。上一轮中文页按钮只写「正版租购 · 美国区 $3.99 起」，等于用「正版」二字误导中文观众，现已补实情。
- 四语改法：中文页按钮写「（韩语音轨 + 英文字幕）」，渠道说明补「中文字幕请查所在商店当前上架情况」，note 补「字幕」二字；英文页按钮写「(Korean audio, English subtitles)」，说明补「please check your own store for a Chinese-subtitle edition」；日/韩页说明补「字幕/자막 語言はアカウントの言語設定に従います」。校验新增 `PARASITE_SUBTITLE_WORD` 逐语断言（中文页还必须出现「中文字幕」），字幕说明被删掉即判红。
- **正版中文片源本轮查证结论（写进 PITFALLS 79）**：优酷确有《寄生虫》(2019 · 韩国 · 导演奉俊昊) 的官方条目 —— 带正式剧情简介、`regionsAllowed: CN`、会员观看（`isAccessibleForFree: false`）、关键词含奉俊昊与角色名；**但把搜索接口的 `commonData` 拉下来就露馅：`episodeTotal = 1`，该条目只有 1 集，且条目名全是《寄生虫》电影解说 / 深度解析类内容**（「导演奉俊昊自述:拍摄《寄生虫》时,我差点死在地下室的楼梯上」等），公开播放页也是「娱乐 / 电影」类剪解读说 —— **官方简介 + 会员制 ≠ 有正片**。按站内规矩不挂。腾讯视频（`pbaccess` 搜索返 `ret:10401`）、爱奇艺、芒果 TV 的检索接口在本机不可用；B 站命中的是用户上传，同样不挂。
- **结论口径**：中文区（内地 / 港台）目前**没有可查证的中文字幕正版入口** —— Netflix 在 34 地上架但不含港台与内地，可查证的数字入口只有美区 Google Play 且**只有英文字幕**。但「完全没有任何正版」不成立：Netflix 日/韩区在架（中文读者用日/韩区账号也能看，字幕语言随账号与商店而定），Apple TV / Prime Video 港台数字片源本机被 403/404 挡住，属于「今天没验到」而非「不存在」。

## 2026-11-29 · 换香港 IP 复验：Netflix 港台确定没有本片，中文页口径改写

- 站长切换到**香港 IP** 后重跑港台全线探测，结论比第一轮更硬：
  - **Netflix 港台确定无片**：从港 IP 请求 `netflix.com/hk|title/81221938`，`og:title` 变成当地片名「**觀賞《上流寄生族》 | Netflix**」，DOM 带 `data-uia="locally-unavailable"` 标记 —— 与站内**已下架**的《来自星星的你》同档，而站内**仍在港台架上**的《暴君的厨师》**没有**该标记（双向校准通过）。《寄生虫》→ **港台不可看**。港台片名《上流寄生族》一并写进中文页。
  - **Amazon 港台店没有这部片**：`completion.amazon.com` 建议接口（港店 `mid=ATVPDKIKX0DER`）搜「寄生蟲」返回 `suggestions: []`（连关键词索引都没有），英文 `parasite` 只返回保健品词。Prime Video 港台分区页本身能开（站内已挂的《医生》《打架吧鬼神》港台页 200 + 本地化标题），但搜索页只给通用推荐条 → **拿不到港台 ASIN = 港台无片源**，不是「有片没找到链接」。
  - 港台其余持牌平台全部落空：Apple TV / iTunes 不可达、Disney+ 404、MUBI 404、Viki 404、HBO Max 404、Catchplay 跳首页、nowTV 403、myTV SUPER 是 CSR、iQIYI 国际版搜 parasite `total:1` 但 `videos:[]`、JustWatch 港台没有该片的地区页。
- **中文页文案改写**：渠道说明由「本片在 Netflix 按地区上架（含日本、韩国），美国与港台暂未见条目」改为「**Netflix 港台（片名《上流寄生族》）与内地目前都没有上架，只在日本、韩国等地上架**；中文字幕请查所在商店当前上架情况」。校验新增断言：中文页必须出现「港台」与「未上架」，防止口径退回到笼统的「按地区上架」。
- 方法论写进 PITFALLS 80：**判某区有没有片要去那个区的 IP 上问 + 双向校准**（同一台机器从韩区 IP 请求时，连站内早已下架的片子都返回 locally-unavailable 标记）；**Amazon 店内有无片用 suggestions 接口判**（商品页对自动化请求返 202 验证页）。
- 结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 291/291 injected faults rejected`。
- **还差两格没在本机闭合（记为「没验到」，不写成「没有」）**：Netflix 日/韩区的**字幕语种**（未登录条目页不暴露本片「音语与字幕」清单，必须登录日/韩账号进播放器看）、以及 Apple TV 港台 / MUBI / Kanopy（`tv.apple.com` 对本机 404；MUBI 对本机 IP 直接回 "Your access is temporarily blocked"；Kanopy 不可达）。判「某区没有正版」的四步顺序写进 PITFALLS 80：Netflix 分区标记 → Amazon 店 suggestions 是否为空 → Prime Video 分区页能否搜到片名 → 其余持牌平台逐个试，四步全落空才能下结论。

## 2026-11-29 · 电影区新增《寄生虫》(기생충 / Parasite, 2019)

- 站长给了一条片名线索页（网飞猫 `ncat30.com`）。按站内红线，**该域名只用于离线确认片名**，页面、注释、校验表里一律不出现它——`FORBIDDEN_PIRATE_DOMAINS` 早已含 `ncat30.com`，本次新增的卡照此执行，并在专项断言里再锁一次。
- 片名核实：奉俊昊执导，2019-05-30 韩国上映，片长 132 分钟，第 72 届戛纳金棕榈、2020 年第 92 届奥斯卡最佳影片（史上首部非英语片），主演宋康昊、李善均、曹汝贞、崔宇植、朴素丹。
- **海报**：TMDB / IMDb / Amazon 图源在本机一律被 Cloudflare 403 挡住（沿用 PITFALLS 45、49 的取图优先序），退到英文维基百科收录的**韩国官方院线海报**（265×378），按站内 2:3 裁切放大为 500×750，存 `assets/parasite-poster.jpg`，图注写明「经英文维基百科收录」，不假称 TMDB；并用多模态模型核对过画面（蒙眼人物 + 彩虹球 + 绿色调 + 戛纳金棕榈横幅 + 片名「기생충」）确属本片。
- **渠道实查（2026-11-29）**：Netflix 官方条目 `title/81221938` 逐区 curl —— 韩区 og:title 为「기생충, 지금 시청하세요 | 넷플릭스」，日/英/港/台/美区均 200 且 og:title = "Watch Parasite | Netflix"；第三方目录站快照显示 Netflix 当期在 139 个国家/地区中的 34 个上架（含日本、韩国），**美区与港台未上架**。因此：日区、韩区挂 Netflix 官方条目深链；美区与中文页（按港区无片源）挂 Google Play（YouTube 电影）数字租购页 `play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P`（页面内 h1=Parasite、2019、132 minutes、$3.99 租 / $14.99 买）。
- **合租平台入口一律不挂**：本片在港台 Netflix 没有条目，nfshare 帮不上忙，挂了是死路（与《医生》卡同口径）。
- 卡片排在电影区 2020 年《哦！文姬》与 2016 年《打架吧鬼神》之间（年份 2019），四语齐全：标签 / 海报 / 标题 / 简介 / 站长点评 / 按钮 / 渠道说明 / 注释 / alt。校验新增 `SORT_RULES.drama` 的 `parasite`（order + year）、`NETFLIX_TITLE_ID` 的 `jp/parasite` 与 `ko/parasite`、`FIXED_SLUGS` / `FIXED_IMAGE` 的海报与七键齐套，外加《寄生虫》专项断言（逐语年份/片长/上映日期/图注来源/点评文案/渠道数量与归属/别区渠道禁入/美区与港台禁挂 Netflix 深链/禁合租入口/禁盗版域名）与 8 条故障注入。结果 `VERIFY OK · 477 translated nodes · 71 translated attributes · 4 languages`，`SELF-TEST 290/290 injected faults rejected`。
- 验收：Edge headless + CDP 四语逐项核对（标签 / 标题 / 海报 500×750 实际加载 / 渠道链接 / 无横向溢出 / 网格 17 张卡），截图 `outputs/寄生虫-新增卡片-{zh,en,jp,ko}.png`。
- 取渠道时踩的坑记进 PITFALLS 77、78：Netflix 条目页 `isAvailable:false` 对未登录访客一律为 false（拿站内已知可看条目校准才敢用）、Prime Video 搜索页是 CSR 搜不出 ASIN、JustWatch 给的 amazon 链接可能是蓝光碟、iTunes API 本机整体返 0、Google Play 同名片必须按年份排除。

## 2026-11-28 · 《哲仁王后》的 BGM 改按 OST 合辑前两首

- 站长给了一条合辑视频（`youtu.be/bho7F4Vm8Qg`，bambooforest 频道「Mr. Queen OST & BGM (All 22 tracks)」），指示「按这个弄，只推前 2 个；YouTube 那边视频要自己去找了」。
- 合辑描述里的时间戳曲目表确认了官方顺序：第 1 首 **00:02 Bong Hwan A**、第 2 首 **02:40 Like A Star (by Jang Han Byul)**，与网易云官方合辑「철인왕후 OST」（20 首）的曲目顺序一致。
- 因此《哲仁王后》卡的第一首从 **별들 중에서（임한별，OST Part.8）** 换成 **봉환아（Norazo，OST Part.1）**；第二首仍是 마음이 별이 되어（장한별，OST Part.2），不变。原来那首 Part.8 退出本站这张卡。
- 中文页挂网易云 **1501717991**（철인왕후 OST Part.1，歌曲页标题「봉환아（奉焕啊） - Norazo - 单曲」，VIP 单曲）；外文三页挂 Dreamus Music 官方 Lyric Video **8FS2pOOixSo**（노라조 (Norazo) - 봉환아，说明写「released 2020.12.13」，与 Part.1 发行日一致）。第二首的外文链接仍是 ClsQ 官方 MV `zfo7gb4OqnM`。
- BGM 行总数仍是 27（一张卡换歌，不增不减）；校验登记表 `BGM_PICKS` 的 drama7 四语逐条锁定 id / 歌名 / 说明，新增 2 条故障注入（中文页第一首换成同剧其它曲目、外文页第一首挂合辑视频）。结果 `VERIFY OK · 464 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 279/279 injected faults rejected`。

## 2026-11-28 · 音乐区新增 한그루브《빈 수레（Empty Cart）》
- **补注（站长 2026-11-28 指出）**：한그루브 是**用 AI 参与制作**的原创乐队 —— 官方频道每一条视频的说明都写着「제작 과정에 AI를 활용했어요」（制作过程使用了 AI），本条亦同。卡片的简介与注释因此都写明了这一点，四语齐全，不把 AI 参与制作说成纯人工创作。
- 校验新增 `AI_PHRASE` / `AI_NOTE` 两张表与一条断言：四语的简介、注释都必须含 AI 声明（注释用精确措辞断言）；另加 1 条故障注入（删掉中文页的 AI 声明应判红）。结果 `VERIFY OK · 470 translated nodes · 70 translated attributes · 4 languages`，`SELF-TEST 282/282 injected faults rejected`。

- 站长给了一条 YouTube 链接（`youtu.be/VWzL61kyuF0`），核实为韩国厂牌 **한그루브（HanGroove）** 官方频道的《빈 수레（Empty Cart）》**KR/EN 歌词版视频**：官方频道（`@한그루브`，RSS 里的 channelId `UCFinJreD4z7En88n6ndLqWA`），**3 分 29 秒**，发布于 **2026-04-08**，视频描述写明「한그루브가 기획하고 만든 오리지널 음악」；缩略图取官方 `maxresdefault.jpg`（1280×720，存 `assets/mv-hangroove.jpg`）。
- 这不是韩剧 OST，是**国乐嘻哈（국악힙합）**：韩国民谣底子 + 暗黑嘻哈。收录于同日发行的十二首专辑《인간군상》（NetEase `369606050`，QQ 音乐 `003BYI8k2sfH7x`，厂牌 DINA Studio），本曲是专辑第一首。NetEase 曲目的 genre 标注就是「국악힙합 / Korean Traditional Hip」。
- **平台挂法**：这曲在网易云 / QQ 音乐只有单曲页、**没有 MV**（两边 `mvid` / `vid` 均为空），所以中文页挂网易云单曲页 `music.163.com/song?id=3367203039`（跟《미스코리아》卡同一写法），外文三语挂官方歌词版视频 `youtu.be/VWzL61kyuF0`；卡片注释写明「没有 MV，官方歌词版只在 YouTube」，不假装它是 MV。
- 卡片排在音乐区第二位（张民皓 2026-11-24 之后、SEO EVE 2024 之前），四语齐全：标签 / 缩略图 / 标题 / 简介 / 按钮 / 注释 / alt 七键。校验登记表新增 `hangroove`，并把精确发行日 `2026-04-08` 写进 `MUSIC_DATE`（参与同年排序）与 `MUSIC_DATE_TEXT`（逐语断言日期字符串）。
- 新增 2 条故障注入（中文页误挂 YouTube、韩文页泄漏网易云链接）。结果 `VERIFY OK · 470 translated nodes · 70 translated attributes · 4 languages`，`SELF-TEST 281/281 injected faults rejected`。

## 2026-11-28 · 《大长今》的 BGM 改成主题曲《呼唤》

- 站长指正：**大长今最出名的 OST 不是《何茫然》，是《呼唤》**——我之前按「专辑里排第一的曲子」挑了《하망연(何茫然)》，那是 Alessandro Safina 的**配乐主题**，挑错了。
- 现在《大长今》也挂两首，**主题曲在前**：第一首 **오나라 I（呼唤）**（网易云 id `5413443`，歌手 김지현，含 백보현；网易云歌曲页标题就是「오나라 I（呼唤）」），第二首保留《하망연(何茫然)》作为配乐推荐。外文页：主题曲挂官方 Track 页 `youtu.be/NhHftA5JeAc`（Release - Topic），配乐挂 `youtu.be/YrAUxK2SISU`（Alessandro Safina - Topic）。
- BGM 行总数 26 → 27；校验登记表 `BGM_PICKS` 的 drama5 改成两首并逐条锁定 id / 歌名 / 四语说明。结果 `VERIFY OK · 464 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 277/277 injected faults rejected`。

## 2026-11-28 · 每部剧补上第二首 OST（BGM 由 1 首变 1~2 首）

- 站长指正：**一部剧不止一首 OST**——《继承者们》还有《咬住下唇》（아랫입술 물고，OST Part.4，eSNa），「我不说你也不找」。这轮把 14 张卡的 **OST 专辑全部扫了一遍**（网易云各 Part 单曲 + 全曲专辑），逐部挑第二首，**12 张卡各加一首**，BGM 行总数 14 → 26。

| 卡 | 第二首 | 网易云 id | OST |
|---|---|---|---|
| 《暴君的厨师》 | 있어줘요 — 许阁（허각） | 2740922186 | Part.2 |
| 《车贞淑医生》 | 이 밤이 지나면 — 朴敏惠（박민혜） | 2047059099 | Part.4 |
| 《死期将至》 | 거짓말인데 — Sondia | 2103739607 | Part.1 |
| 《哲仁王后》 | 마음이 별이 되어 — 寒星（장한별） | 1806729608 | Part.2 |
| 《你好妈妈，再见》 | Touch — 김영근 | 1429356004 | Part 2 |
| 《打架吧鬼神》 | 우연한 일들 — 金昭希 / 宋宥彬（김소희, 송유빈） | 423407596 | Part 3 |
| 《我亲爱的朋友们》 | 바람에 머문다 — LYn | 414979313 | Part.3 |
| 《无理的前进》 | 거북이 날다 — Jadu | 35090939 | Part.1 |
| 《来自星星的你》 | 너의 모든 순간 — 成始璄（성시cery） | 28242975 | Part.7 |
| 《奇皇后》 | 사랑합니다 — 金俊秀（XIA 준수） | 28095030 | Part.3 |
| 《继承者们》 | 아랫입술 물고（咬住下唇） — eSNa | 27906297 | Part 4 |
| 《拥抱太阳的月亮》 | 달빛이 지고 — 임세주（해오라） | 527806269 | Part 1 |

- 仍是 1 首的两张：《亲爱的恩东啊》——该剧其余 OST（《처음 너를 본 순간》等）在韩方与网易云的署名对不上（南惠胜 / 박상희），也没找到官方 MV，**宁缺勿错**；《大长今》——OST 是纯配乐专辑，本来就**没有人声单曲**，只挂《하망연(何茫然)》。
- 外文三语同步补上第二首（YouTube，逐条 oEmbed 复核 HTTP 200 + 频道名）：Warner Music Korea、MUSIC&NEW ×2、VLENDING 블렌딩、ClsQ（站长已认可的频道，.《마음이 별이 되어》MV）、김영근 本人频道、STONE MUSIC ×2、The Jadu - Topic、1theK（원더케이）、XIA - Topic、RIAK OFFICIAL、Glimlach（eSNa《아랫입술 물고》中韩字幕版）。
- 校验：`BGM_PICKS` 登记表改成**每卡一个数组（1~2 首）**，逐条锁定 id / 歌名 / 四语说明；断言四语行数一致（26 行）、每行必须挂在自己的卡上、按区锁平台规则不变；新增 2 条故障注入（删掉中文页第二首 / 外文页第二首泄漏网易云链接）。结果 `VERIFY OK · 463 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 277/277 injected faults rejected`。

## 2026-11-28 · BGM 推荐行扩到外文三语：外文页优先 Spotify、没有才用 YouTube

- 站长定平台规矩：**中文页只挂网易云 / QQ 音乐（其他平台不挂）；外文页优先 Spotify，没有才用 YouTube。**
- 按此规则把 BGM 行做成**四语齐全**（此前只有中文页有）：BGM 行从「中文独有块（`data-zh-only`）」改成常规 i18n 节点 `picks.<slug>.bgm`——中文页挂网易云单曲，en / jp / ko 挂 YouTube 官方渠道。
- Spotify 先试了：本机拿不到可用凭据（`open.spotify.com/get_access_token` 403、`clienttoken.spotify.com` 400、`musicu.fcg` 搜索模块匿名请求列表恒空、`api.spotify.com/v1/search` 401、Spotify 搜索/专辑网页只有 SSR 空壳、MusicBrainz 这些韩剧 OST 单曲没有 Spotify 外链），所以 14 首**全部走 YouTube 兜底**。将来 Spotify 通道可用时，只改 `BGM_PICKS` 登记表的 `en/jp/ko.id`，版式与文案都不用动。
- 14 条外文链接逐条 oEmbed 复核（HTTP 200 + 歌名 + 频道），**频道全部是发行方 / 经纪公司 / OST 官方 / 艺人本人号**：Warner Music Korea、MUSIC&NEW 뮤직앤뉴、VLENDING 블렌딩、Luna OST드라마（tvN）、STONE MUSIC、Dreamus Music、DOREMI Entertainment、1theK（원더케이）、RIAK OFFICIAL、Alessandro Safina（艺人 Topic 号）、Lena Park（艺人本人频道）。
- 外文页说明文案用**各语区自己的剧名**（en `The Heirs (2013)` / jp「相続者たち（2013）」/ ko「상속자들 (2013)」）+ OST Part 号 + 平台名；歌名与歌手按官方 OST 命名（韩文原名，需要时附罗马字）。
- 校验：新增 `BGM_PICKS` 登记表（14 条 × 四语，逐条锁定 id / 歌名 / 说明文案）+ **按区锁平台**的断言（中文页 BGM 行只能指向 `music.163.com` / `y.qq.com`；外文三页只能指向 `open.spotify.com` / `youtu.be` / `youtube.com`，且大陆通道不得外溢）+ 四语行数一致 + 全站 `uct2` 扫描；故障注入改为 7 条（删行 / 带 uct2 / 中文行挂 YouTube / 外文行泄漏网易云 / 换同剧另一首 / 说明漂移 / 外文页少一行）。结果 `VERIFY OK · 451 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 275/275 injected faults rejected`。
- 站长指正两处：**《哲仁王后》**那条我原挂的是 Luna OST드라마 的 1 小时音频，站长指正应挂官方 MV，已换成 `youtu.be/BbZLHTfub3c`（Im Han Byul — 별들 중에서，Mr. Queen OST Part.8 MV，`si=` 跟踪参数照惯例去掉）；据此把「MV 优先、1 小时音频兜底」的取向统一到**《你好妈妈，再见》**，也换成 MV（`youtu.be/EDXVhBn9RB4`，Park Ji Min — 별처럼 빛나는 시간，Hi Bye Mama! OST Part.1 MV）。
- 顺带核实：《你好妈妈，再见》OST Part.1 的主唱 **JAMIE（제이미）就是 박지민**（Bugs / Genie 专辑页：아티스트 JAMIE（제이미），专辑介绍写「박지민 - 별처럼 빛나는 시간」），网易云记作 JAMIE、韩方记作 박지민，是同一人同一录音，不存在挂错版本。
- 《哦！文姬》《医生》(닥터, 2013) 仍无 BGM：两个大陆平台都没有这两部的 OST（且它们本就没有人声单曲），见上一条记录。

## 2026-11-28 · 看韩剧区 BGM 推荐行扩到 14 张卡（逐部查网易云 OST，仍只挂中文区）

- 站长指令：样式沿用上一版；其他几部剧的 BGM 自己去网易云查各自的 OST 挂上中文页；外文三语先不动。
- 看韩剧区共 16 张卡（14 部剧 + 《哦！文姬》《医生》两部电影），**14 张挂上 BGM**，2 张查不到（见下）。
- 挑选口径（写死，便于以后复核）：每部剧挂其官方 OST 的**主打曲**——Part.N 单曲专辑的首曲；同一部剧有多首时取流传最广的一首；说明行写明 OST Part 号与网易云计费方式（照抄歌曲页标题里的 `VIP单曲` / `单曲`，不一律写 VIP）。

| 卡 | BGM | 网易云 id | OST |
|---|---|---|---|
| 《暴君的厨师》 | 시간을 넘어 너에게로 — 道英 | 2738613686 | Part.1 |
| 《车贞淑医生》 | 숨 — 郑承焕 | 2043178599 | Part.3 |
| 《死期将至》 | 기적은 없어도 — 徐仁国 | 2108515847 | Part 2 |
| 《哲仁王后》 | 별들 중에서 — 林韩星 | 1818581719 | Part.8 |
| 《你好妈妈，再见》 | 별처럼 빛나는 시간 — JAMIE | 1427705631 | Part 1 |
| 《打架吧鬼神》 | 너만 보여 — 柳智娴 | 421423448 | Part.1 |
| 《我亲爱的朋友们》 | Baby Blue — Kevin Oh | 412902448 | Part.1 |
| 《无理的前进》 | Shooting Star — 寒星 | 35345403 | Part.2 |
| 《亲爱的恩东啊》 | 내맘이 그래요 — 金泰贤 | 32451208 | Part.1 |
| 《来自星星的你》 | 안녕 — 孝琳 | 28228208 | Part.4 |
| 《奇皇后》 | 가시사랑 — 4MEN | 27901889 | Part.1 |
| 《继承者们》 | My Wish — 朴正炫 | 1476000538 | Part.8 |
| 《拥抱太阳的月亮》 | 시간을 거슬러 — LYn | 5350321 | Part.2 |
| 《大长今》 | 하망연(何茫然) — Alessandro Safina | 5413431 | 原声配乐 |

- 逐首核对方式（2026-11-28）：网易云公开搜索接口取 id，`api/v1/album/<id>` 拉专辑曲目确认是不是该剧 OST 与该 Part 的主打曲，再打开歌曲页核对标题、歌手、专辑与计费标；每首都留下了上面的 id 与 Part 号，便于复查。
- 《大长今》特殊处理：网易云上的《대장금 OST》专辑全是配乐（无词），站点注明「OST 原声配乐」；该剧最出名的唱段「새로운 하늘을」网易云未收录。
- **查不到的两张**：《哦！文姬》（오! 문희）与《医生》（닥터, 2013）的 OST 专辑在**网易云与 QQ 音乐都没有收录**——
  - 检索口径：中文名 / 韩文名 / 去空格 / 去标点 / 加 OST 后缀 / 曲名直搜（`오! 문희 OST`、`오! 문희 O.S.T`、`오! 문희 soundtrack`、`오! 문희 정지훈`、`오! 문희 OST Part`、`닥터 OST`、`닥터 2013`、`닥터 원음곡`、`닥터 스코어`、`닥터 모그`、`닥터 김성홍`），两边都只返回同名无关内容（`닥터스`《Doctors》、`닥터 이방인`《Doctor 异乡人》、`닥터X`、`낭만닥터 김사부`、`고스트 닥터`、`닥터신`、`굿닥터`、`닥터진` 等剧的 OST，以及 MBC 剧《文姬》、`H.O.T.`、民谣《옹헤야》等）；
  - 原因也查清了：**《哦！文姬》的 OST 是纯配乐**（音乐总监 정지훈，代表曲《옹헤야》《당디기》《12번을 넘어져도 일어나는 사나이》），本来就没有「OST 单曲」；《医生》(닥터, 2013) 的 Mowg 配乐同样没有对应单曲发行。
  - 结论：这两张卡暂不挂 BGM 行（是「两个大陆平台都没收录 + 本就没有人声单曲」，不是「漏查」）。
- 链接脱敏：14 条链接全部只保留 `music.163.com/song?id=<id>`，不带 `uct2=` 账号令牌；仍标 `data-zh-only`，由 build 阶段在 en/jp/ko 整块摘除。
- 校验：从「单卡」升级为 `BGM_PICKS` 登记表（14 条：id / 歌名+歌手 / 说明文案逐条锁定），断言每行必须挂在自己的卡上、行数必须等于登记条数、外文三页 0 命中、全站 0 个 `uct2`；新增 2 条故障注入（换成同剧另一首 / 说明文案漂移）。结果 `VERIFY OK · 437 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 274/274 injected faults rejected`。

## 2026-11-28 · 看韩剧区新增 BGM 推荐行（先只挂中文区看效果）

- 站长给了一条网易云单曲链接（`music.163.com/song?id=1476000538`），是《继承者们》的 OST。站内只保留 `music.163.com/song?id=1476000538`，链接尾部的 `uct2=`（与登录账号绑定的加密令牌，见 PITFALLS §65）不写进仓库。
- 曲目核实：网易云页标题「My Wish - 朴正炫 - 单曲 - 网易云音乐」，VIP 单曲，专辑《Sky Flowers》；官方 OST 资料确认《My Wish》（마음으로만 / 只在心里）出自《继承者们》OST Part.8，是李敏镐×朴信惠的爱情主题曲。
- 卡片位置：《继承者们》卡（`picks.drama4`）的观看按钮下方、反盗版说明上方，新增一行「BGM 标签 + 歌名链接 + 通道说明」；新增 `.pick-bgm` 系列样式（比观看按钮轻一级，不抢主行动）。
- 按站长要求**先只挂中文区**：BGM 行标 `data-zh-only`，`build-i18n.mjs` 生成 en/jp/ko 时整块摘除（不走 i18n 字典），外文三页既不出现这一行、也不出现网易云歌曲链接（大陆通道不外溢）。
- 校验：`data-zh-only` 不变量从「源页一律不许出现」收紧为「卡片上不许出现」（元素级允许，且不得带 `data-i18n` 键）；新增 BGM 专项断言（必须挂在《继承者们》卡上、必须带 data-zh-only、链接已脱敏、全站 0 个 `uct2`、外文三页 0 个 BGM 块 / 0 条网易云歌曲链接）+ 4 条故障注入；结果 `VERIFY OK · 437 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 272/272 injected faults rejected`。

## 2026-11-27 · 看韩剧区新增电影卡《医生》（닥터 / Doctor, 2013）

- 站长指定挂这部 2013 年的韩国惊悚片，并加一条站长点评——原文照录「这种电影只有韩国敢拍，人性的丑陋发挥到极致，全程看的心惊肉跳！」，只补「站长点评：」标签。
- 影片信息核对：导演金成洪（김성홍），主演金昌完（김창완）、裴素恩（배소연），2013-06-20 韩国上映，97 分钟；IMDb `tt2466708` / TMDB `258936` / Wikidata `Q19483699`。
- 各区正版渠道实查（2026-11-28）：美区 Prime Video 可订阅 / 租 $1.99 / 买 $7.99，另 Tubi 免费带广告（JustWatch 美区，2026-11-24 数据）；韩区 wavve 租赁（JustWatch 韩区）；港区 / 台湾 / 日区挂 Prime Video 分区页（`primevideo.com/-/zh_HK`、`/zh_TW`、`/ja_JP`，同一影片条目 `0PX65SCPDHH3DU6GTVCH4438EA`，逐条 HTTP 200 且标题命中《Doctor》）。JustWatch 只为该片建了美区与韩区页面，港台日无条目页。
- 本片五区均未见 Netflix 条目 → 四语一律不挂 Netflix 链接，也不挂第三方合租平台入口；中文页红字改为本片专属说明（不再是「到 Netflix 搜索片名观看」）。
- 海报：官方竖版海报（英文维基百科收录的官方物料，原图 264×376，按站内 2:3 裁切放大为 500×750），存 `assets/dakter-poster.jpg`；TMDB / IMDb / Amazon 图源本机均被 Cloudflare 403 挡住，故走维基并在图注写明来源。
- 卡片按发行时间插入 2013 年组（《继承者们》之后、《拥抱太阳的月亮》之前），`SORT_RULES.drama` 同步登记；新增 `.pick-review` 样式（左侧橙色竖线）承载站长点评。
- 校验新增《医生》卡专项断言（四语 label/年份/海报引用/点评文案逐语锁定/渠道数量与归属/别区渠道禁入/禁 Netflix/禁盗版域名）+ 6 条故障注入；结果 `VERIFY OK · 437 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 265/265 injected faults rejected`。

## 2026-11-27 · 手机端新增导航按钮：CN 左边放菜单键，站长推荐做三级菜单（从左侧展开）

- 站长指令：手机端右上角「CN」是语言切换；在它**左边**再加一个同款按钮，用来承载 PC 端那条导航栏。
- 层级按站长定义：一级 = 菜单键；二级 = 导航项（缘起 / 理由 / 留一盏灯 / 延伸阅读 / 站长推荐）；三级 = 站长推荐子项（看韩剧 / 听K-pop / 玩游戏 / 学韩语）。
- 三级菜单**从左侧展开**（`.mobile-nav-pane-sub` 起点 `translateX(-100%)`，展开到 0），不是从右边推入；同时二级列表右移 24px、透明度降到 25% 做层次，三级面板顶部有「返回」。
- 桌面端不受影响：`.nav-toggle` / `.mobile-nav` 默认 `display:none`，≥721px 仍是原来的 hover 下拉导航（截图核对过）。
- 头部横向溢出实测（Edge headless，把页面塞进 320 / 360 / 390px 定宽 iframe 里渲染，中英两版逐个量 `getBoundingClientRect` 与 `scrollWidth`）：320px 可用宽 284、360px 324、390px 354；中文页占用 268 / 283 / 286，英文页 268 / 308 / 316，`scrollWidth` 全部等于视口宽度 → 不横向溢出。为此新增 `@media (max-width: 430px)`：菜单键只留图标、品牌名可省略号截断、语言胶囊收紧到 28px。
- 交互实测（真实点击）：菜单键开合 → 二级面板显示、`aria-expanded=true`、锁背景滚动；点「站长推荐」→ 三级面板从左滑入；点「返回」→ 三级收起复位；再点菜单键 → 整块关闭。
- 新增 i18n 键：`nav.toggle` / `nav.back`（html 段）与 `aria.navToggle` / `aria.navMobile` / `aria.navPicks`（attr 段），四语齐全。
- 校验新增手机端导航断言（菜单键必须在语言切换左边、二级四项 + 父按钮、三级四项 + 返回按钮、三级必须 `translateX(-100%)` 左侧展开且不得改成 `translateX(100%)`、桌面隐藏 / 手机显示）+ 6 条故障注入；另把「听K-pop 整页出现 2 次、玩游戏 1 次」这类旧整页计数改成**按区块计数**（桌面下拉 / 手机面板各一次），因为手机端复用同一套文案。
- 校验结果：`VERIFY OK · 430 translated nodes · 68 translated attributes · 4 languages`，`SELF-TEST 259/259 injected faults rejected`。

## 2026-11-27 · 查不到 Netflix 的卡统一按《医生》卡口径：不挂 Netflix 入口，红字换本片专属说明

- 站长新规：站内其他视频若查不到 Netflix，一律按《医生》那条规矩办——不挂 Netflix 入口、不挂第三方合租平台（AFF）入口，红字改成本片专属说明，并写明该页真正能用的渠道。
- 实查（2026-11-28）：站内已挂 Netflix 的 6 张卡逐条打开 `netflix.com/title/<id>` 复核，HTTP 200 且 og:title 是这部片（暴君的厨师 82024852 / 车贞淑医生 81682438 / 来自星星的你 80025266 / 继承者们 81033650 / 哲仁王后 81422314 / 你好妈妈再见 81243996）；查不到 Netflix 的按站内既有逐区核查记录判定。
- 按此口径改了 **37 处**卡片文案（中文页 9 张 + 外文页 28 处）：
  - 中文页去掉「中国香港地区：第三方合租平台开通（邀请码 5rfpUarUEd）」按钮，红字换成「本片未见 Netflix 条目，本站不挂 Netflix 入口；〈该页渠道〉，按所在商店结算 · 请支持正版。」
  - en / jp / ko 三语红字换成对应语言版本（英文 Not on Netflix in this region…、日文 この地域の Netflix には掲載がありません…、韩文 이 지역 Netflix에는 아직 없습니다…）
  - 涉及的卡：drama2 / drama5 / drama6 / drama10 / drama11 / drama12 / drama13 / drama14 / film（各语区查不到 Netflix 的那几语各自改），外加 jp/drama3（日区查不到）。
- 查得到 Netflix 的卡保持原样：Netflix 深链 + 港区合租入口 + 原红字一字不动（zh/en/ko 的 drama1、ko 的 drama7-9、jp 的 drama4 等）。
- 校验新增 `NO_NF_CH` / `NO_NF_NOTE` 登记表（37 条逐语锁定）与三条新断言（无 Netflix 授权不得挂合租平台入口、不得挂 Netflix 深链、红字必须是本片专属说明）；旧断言「aff 入口必须在」改为按卡判定；5 条旧故障注入改指向仍挂 aff 的 drama1。
- 结果 `VERIFY OK · 437 translated nodes · 69 translated attributes · 4 languages`，`SELF-TEST 268/268 injected faults rejected`。

## 2026-11-27 · 音乐区新增张民皓《산, 삶》MV 卡

- 站长给了一条网易云 MV 链接（`music.163.com/mv?id=34822862`）。链接尾部的 `uct2=` 是与登录账号绑定的加密令牌，**挂站前必须脱敏**：站内只保留 `music.163.com/#/mv?id=34822862`，全仓不出现 `uct2`，YouTube 链接也去掉 `si=` 分享跟踪参数，只留 `https://youtu.be/eSZiBdwbDH4`。
- MV 身份双向核实：YouTube oEmbed 标题为 `[MV] Jang Min Ho(장민호) _ Mountain, life(산, 삶)`，频道 1theK（원더케이）；网易云页是同名 MV、艺人「张民皓」、发布时间 2026-11-24；YouTube 页 `publishDate` 同为 2026-11-24。
- 按音乐区既有分区通道新增：中文页挂网易云大陆通道，en/jp/ko 挂 YouTube（中文页禁挂 YouTube、外文页禁挂大陆平台，校验里是硬断言）。
- 缩略图取该 YouTube 视频官方缩略图 `i.ytimg.com/vi/eSZiBdwbDH4/maxresdefault.jpg`（1280×720），存为 `assets/mv-jangminho.jpg`，图注沿用「YouTube 官方 MV 缩略图（1theK）」。
- 按发行时间降序排在音乐区第一位（原第一位是 2024 年的 SEO EVE）；同步登记 `KPOP_SLUGS` / `KPOP_IMAGE` / `KPOP_ZH_LINK` / `KPOP_YT_ID` / `MUSIC_DATE` / `MUSIC_DATE_TEXT` / `SORT_RULES.music`（order + year）。
- 校验结果：`VERIFY OK · 428 translated nodes · 65 translated attributes · 4 languages`，`SELF-TEST 253/253 injected faults rejected`（新增 5 条故障注入：中文页换 YouTube、网易云 MV ID 篡改、外文页 YouTube 链接写错、精确发行日 2026-11-24 被抹、缩略图缺失）。

## 2026-11-26 · 移除「不是韩国的 · 一个例外」整块

- 站长要求删掉影单里《刺杀金正恩》（The Interview）那一条，连小标题、栏目说明一起删；该题材本站不再涉及。
- 影响范围仅在中文源 `index.html`（这一块没有 `data-i18n`，en/jp/ko 三页本来就没有它），删后重跑 `verify-i18n.mjs` 仍全绿。

## 2026-11-26 · 历史重写：抹除旧号 dujeongil 的贡献归属

- 站长明确要求「抹除」，不再只做拦截：用 `git filter-branch --env-filter` 把 15 条提交的 author/committer 邮箱从 `dujeongil@users.noreply.github.com` 改为 `dujeongil-galaxy@users.noreply.github.com`，并修正 1 条错拼署名 `dujeil-galaxy`。
- 内容、时间、说明零改动；从 `4d5260a`（《奇皇后》那条）起共 **19 条提交换了哈希**，其余 144 条不变。
- 生成 [HASH-MAP.md](HASH-MAP.md) 记录旧→新对照；README「提交身份」段落同步改口径。
- 重写前完整备份：`D:\backup\a-reason-before-rewrite-20261126.bundle`（本地，不入库）。
- 已删除 `refs/original/*`，`git log --all` 里旧邮箱出现次数为 0；新 HEAD 的作者/提交者均为 `dujeongil-galaxy`。
- 代价：force push 覆盖远端；第二个克隆（`D:\Ai\WorkBuddy\2026-11-21-13-32-57`）会分叉，需要重新拉。

## 2026-11-26 · 提交身份上锁：pre-commit 拦截旧号邮箱（先做的一步）

- 站长发现贡献页多出 `dujeongil`（十年没用的旧账户）。查明原因：2026-11-25 有 **15 条提交**的 author/committer 邮箱是旧式 noreply `dujeongil@users.noreply.github.com`，GitHub 把它映射到同名旧号；其中一条署名还错拼成 `dujeil-galaxy`。本地当时配置是对的，问题来自另一个环境（云主机那边）沿用了旧格式。
- 处理口径：**旧号名下没有仓库，不删号、不改写历史**（改写会让 CHANGELOG 里引用的真实提交号全部失效），只保证以后不再添名字。
- 新增 `.githooks/pre-commit`：用 `git var GIT_AUTHOR_IDENT` 取实际邮箱，`dujeongil@users.noreply.github.com` 直接 exit 1 并提示改法；其他 `*@users.noreply.github.com` 也拦（防挂到别人名下）；非 noreply 只警告。
- 仓库本地配置固定：`user.name=dujeongil-galaxy`、`user.email=dujeongil-galaxy@users.noreply.github.com`、`core.hooksPath=.githooks`；README 补「提交身份（每个 clone 设一次）」与文件结构一行。
- 自测：模拟旧邮箱 → 退出码 1、正确邮箱 → 退出码 0。
- 遗留：当时判定「不划算」未改写；**同日站长改要求为「抹除」，见上一条，已完成重写**。

## 2026-11-25 · 新增专题报道：Minty／《You Do》／年龄风波（中文单页）

- 站长要求「做一页专题报道、外面挂内链」，并同步 YouTube 道歉视频 `youtu.be/m1D3yLwfGpA`（《죄송합니다.》，2019-12-25），摘要注明由 **Monica（monica.im）** 生成、写清「AI 叫什么」。
- 新增 `report/minty/index.html`：中文单页，9 节（为什么单开一页 → 时间线 → 《You Do》→ 人设怎么搭起来 → 另一半身份 → 承认 → 圣诞道歉视频 → 为什么不舒服 → 后来 → 来源），含可核对时间线表、Monica 五段带时间戳摘要、8 条来源、边界声明。
- 事实口径按**原始报道**重核，不沿用早前聊天里的转述：① CJ E&amp;M 2018-02-23 对 fn스타 确认「她没有递交《高等 Rapper 2》申请」，所以不写「被节目除名」；② 年龄 28 岁（国际 26）来自 CoronaX 2019-10-09 声明；③ 本名在媒体间分裂为 김아린／유소리나，页面按「写冲突、不合并」处理。
- 视频**点击后才加载**：默认是不发请求的播放按钮，点击注入 `youtube-nocookie.com` iframe，维持站点「不主动发外部请求」的调性。
- 主站 Minty 卡在 `.pick-note` 下新增 `.pick-report-link`（新样式在 `assets/styles.css`，一行 margin + 字号），按钮文案「专题报道：她为什么说自己 16 岁」。按钮放在 `data-i18n` **之外**，重建 en/jp/ko 时不会被字典覆盖，也不引入未翻译的 key——本页按预览期规则**只写中文**。
- `sitemap.xml` 增 1 条中文专题地址；`verify-i18n.mjs` 的 sitemap 断言由「恰好 4 条」改为「四语 + 1 篇专题」，并补一条 `report/minty/` 必存在的断言，避免以后每加一页就改脚本。
- 校验：`VERIFY OK 422 nodes / 64 attrs / 4 languages`，自检 **247/247**。
- 上线后站长追问「你这依据不做超链接？」：表格「依据」列与正文里的 `[1]`–`[8]` 全部改成**站内锚点**（`#src-1`…`#src-8`）；`sources` 的 `<li>` 补 `id="src-N"`，点角标直接跳到对应来源并用 `:target` 高亮那一条（`scroll-margin-top` 避开吸顶导航）。角标样式 `.cite-link` 用等宽橙色 + 虚线下划线，`white-space: nowrap`；「依据」列宽度 12em → 13.5em、字号 11px，避免两条来源被折成两行。
- 站长再提「能学维基百科吗，点击弹出小卡片、点小卡跳到底部」：加 `.cite-pop` 引用浮卡 + 8 条摘要数据（Koreaboo／朝鲜日报／머니투데이／首尔经济／fn스타／YouTube／OSEN／Apple Music）。桌面悬停即出、点角标钉住、再点同一角标收起；点卡片空白处或「查看第 N 条来源」跳到 `#src-N` 并触发 `:target` 高亮；Esc、点外部、滚动、改窗口大小都会关闭。纯手写 DOM，无第三方库。
- **顺手修上一轮遗留 bug**：来源条写的是 `id="src-01"`、角标指 `#src-1`，两套编号对不上，锚点其实跳不过去；已统一成 `src-1`…`src-8`。
- 未做：三语翻译（预览期只写中文）、争议 MV 画面复刻（边界声明里写明只转述媒体描述）。

## 2026-11-25 · 后记：尾句下面加一段「多年前的一条朋友圈」（四语原文照录）

- 站长要求把本人多年前的朋友圈原话插在结尾「这个世界不能没有小猫。也希望每一个喜欢，都有它说得出口的理由。」之后，保持原话、只做翻译，不用截图形式。
- 结构：footer 内新增 `.footer-moment`（全宽、顶部细分割线、字号比主句退一级），包含 `.footer-moment-head`（后记 · 多年前的一条朋友圈）、`blockquote.footer-moment-body`（原文）、`.footer-moment-src`（站长本人多年前的朋友圈，原文照录，未作修改）。
- 原文一字未改，含标点与论证顺序；英/日/韩三语只做直译，不软化「爱国」「娱乐圈比不过韩国」这类措辞，也不加译者按。
- 位置说明：没有塞进 `.footer-quote`（那是猫的收束主句，flex 里塞长段落会挤坏版式），而是放在 footer-inner 下方另起一行，视觉上明确退一级，读者读完主句再读到出处。
- 校验：`VERIFY OK 413 nodes / 64 attrs / 4 languages`，自检 **247/247**。

## 2026-11-25 · 附页折叠：PC 端默认收起，点击「附页：…」才展开

- `PC（>=721px）`：`#1thek-note`（1theK 附页）与 `#film-note`（影片档案）默认 `display:none`，点击卡内「附页：1theK 是什么」或「附页：影片档案」按钮才展开，再点一次收起；打开时平滑滚动到该块。
- 手机端（<721px）不加任何限制，保持原有的常显 + 锚点跳转，不影响移动端阅读。
- 实现走 id 选择器 + `is-open` 状态类，**没有改 section 的 class 字符串**——校验脚本对 `class="section archive film-record"` 是逐字比对的，先试过加 `collapsible` 类直接判红（`film-note section missing`），改成 id 后才过关。
- 内容仍完整存在于 HTML 里，只是视觉收起，不影响抓取与四语翻译；站点校验 `VERIFY OK 410/64/4`，自检 **247/247**。

## 2026-11-25 · 手机端港区按钮改短文案（仅 <=720px）

- `手机端`：站长要求「仅手机版优化此布局」。15 张卡的港区主按钮拆成双标签——桌面端仍显示全文
  「中国香港地区：第三方合租平台开通（邀请码 5rfpUarUEd，非 Netflix 官方渠道）」，
  `<=720px` 只显示「中国香港地区：合租平台开通（邀请码 5rfpUarUEd）」，定性交给下方红字括注，避免按钮折成两行。
- 实现：`index.html` 每个 featured 按钮内加 `.aff-label-long` / `.aff-label-short` 两个 span；
  `assets/styles.css` 默认隐藏 short，720px 断点内反转。信息量没减，只是把「非官方渠道」的说明从按钮移到红字。
- 校验不受影响（`PICKS_PRIMARY_LABEL.zh` 仍逐字存在于源码里，`VERIFY OK 410/64/4`，自检 **247/247**）。

## 2026-11-25 · 港区按钮定性：第三方合租平台，非 Netflix 官方渠道（四语同步）

- `d7eb064` — 站长确认邀请码链接（nfshare）背后是**第三方合租平台**，要求写清楚并同步四语。
- 中文按钮：「中国香港地区：通过此链接开通（邀请码 5rfpUarUEd）」→ **「中国香港地区：第三方合租平台开通（邀请码 5rfpUarUEd，非 Netflix 官方渠道）」**（15 张卡全覆盖，邀请码逐字保留）。
- 红字提示加一句括注：**「到 Netflix 搜索片名观看 · 请支持正版。（上方港区按钮为第三方合租平台，非 Netflix 官方渠道）」**，避免「请支持正版」紧贴一条合租入口造成误导。
- 英/日/韩三语的红字里 AFF 链接同句改写（不新增按钮、不直译港区口径）：
  - en … `to access Netflix through a third-party account-sharing platform (not an official Netflix channel).`
  - jp … `こちら</a>（第三者のアカウント共有サービス経由、Netflix 公式窓口ではありません）から…`
  - ko … `여기</a>(제3자 계정 공유 서비스, Netflix 공식 채널 아님)를 눌러…`
- 校验：`PICKS_ACTIONS_EXPECT` / `PICKS_PRIMARY_LABEL.zh` / `DRAMA_NOTE` 四处常量同步改写，`VERIFY OK 410/64/4`，自检 **247/247**。

## 2026-11-25 · 新增《奇皇后》(2013)：四语一卡四入口，不硬挂 Netflix

- `4d5260a` — 站长要求新增 MBC《奇皇后》(기황후 / Empress Ki, 2013-10-28 ~ 2014-04-29, 51 集) 卡，口径沿用「正版平台不限买断/短租/订阅，尽量别空着」。
- 逐区实查后落四个入口（都写清地区，不冒充本区）：
  - 中文页（港区）→ Viu 站内搜索页（Viu 官方专题页列有该剧，含简中/英文字幕；商品 ID 从机房 IP 取不到，沿用 63 号坑的搜索页口径）
  - 英文页（美区）→ Viki 商品页 `tv/37211c-empress-ki`（51 集、英文字幕，免费带广告 + 订阅；JustWatch 美区同日确认在架）
  - 日文页（日区）→ U-NEXT 商品页 `title/SID0022475`（全 51 话；大陆 IP 503 属地区封锁）
  - 韩文页（韩区）→ TVING 站内搜索结果页（拿不到 contents ID，文案写「검색」，不冒充商品页）
- 有一处**故意留白**：Netflix 在 SG/SA/FR 等区确认有该剧（51 集），但 `netflix.com/title/<id>` 的 ID 取不到（Netflix 商品页与搜索页全 JS + 403），按「不编号码、不挂死链」的既有规则不挂；四页的港区 AFF 与红字提示照旧保留。
- 位置按年份降序插在 `drama3`(星你, 2013-12-18) 与 `drama4`(继承者们, 2013-08-07) 之间：`SORT_RULES.drama.order` / `.year` 增 `drama14`(2013)，本地海报 `assets/empress-ki-poster.jpg`(500×750, MBC 官方物料)，四语 `label/imageCredit/title/desc/actions/note` + `imageAlt` 齐备。
- 校验：`SUB_DOMAINS` 增 `https://video.unext.jp/title/`（日区 title 级商品页）与 `https://www.tving.com/search?keyword=`（韩区站内搜索）；`LICENSED_SUB_EXTRA` 增四条并锁 URL/文案/位置；`VERIFY OK 410 nodes / 64 attrs / 4 languages`，自检 **247/247**。

## 2026-11-25 · 《拥抱太阳的月亮》年份：2012 单写 → 2011–2012（拍摄年 + 播出年）

- `db71938` — 站长多次强调「不是 2012 年的」。核对 MBC 官方页、维基、namu 后确认这部剧本身有**两个年份口径**：拍摄／制作年份 **2011 年 12 月开机**，播出年份 **2012 年 1 月 4 日—3 月 15 日（MBC 水木剧）**。之前卡片只写「2012 年 MBC 作品」，等于把播出年当成作品年，站长感到被无视是合理的。
- 四语统一改法：标签 `剧集 · 2012` → **`剧集 · 2011–2012`**（英/日/韩同步），正文改为「2011 年 12 月开机拍摄、2012 年 1 月 4 日在 MBC 首播」，英文/日文/韩文的标题年份同步成 2011–2012。
- 校验：`SORT_RULES.drama.year.drama6 = 2012` 保留（排序仍按播出年，年序 2013 > 2012 > 2003 不破）；label 仍强制含「2012」，故障注入改成替换 `剧集 · 2011–2012` 并验证被判红，自检 **247/247**。
- 备注：若站长要的是**纯 2011**（完全不出现 2012），改 `SORT_RULES.drama.year.drama6` 与四语标签即可，但会与 MBC 官方首播日期冲突，故本轮保留双年份写法。

## 2026-11-25 · 站长「所有的都是，实在找不到就挂英语的，尽量不要空着」：四语视频卡零空缺

- `6eb284a` — 收尾最后一轮：日区《无理的前进》改挂英語圏美区两条（Prime Video · Kocowa 频道、OnDemandKorea）；中英双语页的《亲爱的恩东啊》挂美区 Viki（免费带广告）。
- **Viki 禁令收窄**：`DEAD_SUB_PLATFORMS` 由整站前缀 `www.viki.com/tv/` 改为两条实测打不开的具体剧集页（`12699c-heirs`、`20503c-my-love-from-the-star`）。新挂的 `27377c-my-love-eun-dong` 本机实测 200 且标题命中，属于「找得到就挂」的例外；两条旧死链照旧判红，注入用例 247/247 仍全过。
- `DRAMA_SUB` 增 `jp/drama2`（日区本区无配信，按站长口径改挂英語圏），`LICENSED_SUB_EXTRA` 增 `en/drama12`、`zh/drama12`、`jp/drama2`。
- 覆盖终态：**中文 14/14、英文 14/14、日文 14/14、韩文 14/14**，视频区（含《哦！文姬》电影卡）零空缺；`VERIFY OK 404/63/4`，自检 247/247。
- 仍不碰的底线：所有卡片保留港区/AFF 与红字提示；外区入口一律写明「英文区/英語圏」，不冒充本区服务。

## 2026-11-25 · 站长「找不到就换英语区」：中文页三部港区无渠道作品改挂美区正版

- `aeea4b0` — 站长原话：「可以，找不到就换英语区」。港区实查确实没有持牌渠道的三部，中文页改为挂**英文区**入口，按钮文案逐条写明「英文区：…」，不让读者误认成港区服务。
  - 《大长今》→ 美区 Prime Video · Kocowa 频道（订阅）
  - 《我亲爱的朋友们》→ 美区 Tubi（免费带广告）
  - 《无理的前进》→ 美区 Prime Video · Kocowa 频道（订阅）+ OnDemandKorea（订阅）
- 中文页「禁挂外区订阅」的旧断言不删，改成**逐 URL 例外**：新增 `ZH_OVERSEAS_OK`，只有上面四条 URL 放行，其余外区订阅按钮照样判红（不做域名级放行，避免以后顺手把别的外区服务推给中文读者）。三条新入口同时进 `LICENSED_SUB_EXTRA`（URL + 文案 + 位置专项断言），`VERIFY OK 404/63/4`，自检仍 **247/247**（说明「外区订阅硬塞进中文页必判红」的旧用例还活着，只是换了未被放行的 URL）。
- 仍留空：中文页与英文页的《亲爱的恩东啊》——美区只剩 Rakuten Viki，站长 2026-11-24 已判 Viki 全站不挂；日区《无理的前进》日区未配信，是否也按「换英语区」挂美区入口，等站长一句话。

## 2026-11-25 · 视频区按站长「正版平台不限计费方式」复检：港区《拥抱太阳的月亮》补挂 Viu

- `77d2e66` — 站长指令：「补全视频区，4 语言版本，只要是正版平台，无论买断制还是短期租赁，或者会员订阅制，均可」。按此把四个语言页的视频卡（剧集 + 电影）逐张复检一遍，**能挂的真渠道就挂，挂不上的写清原因，绝不编号码**。
- **补挂 1 处（港区）**：中文页《拥抱太阳的月亮》原 `netflix.com/title/80031790` 已于 2026-11-25 判 404 并移除，此后只剩 AFF 红字。港区现存唯一持牌渠道是 **Viu**：Viu 官方 2024-11 稿件写明该剧「已上架 Viu，并提供粤语配音」，JustWatch 港区同日检索显示 1 季 HD 在架。Viu 商品 ID 从中国大陆 IP 取不到（站点按地区 503），故挂**港区站内搜索直达页**并写明是搜索入口，不编 `vod/<id>`。按钮文案「香港：Viu 观看（订阅）· 含粤语版」，排在 featured AFF 之上，AFF 与红字原样保留。
- **仍不挂（每条都留了证据）**：
  - 港区《大长今》《我亲爱的朋友们》《无理的前进》《亲爱的恩东啊》：JustWatch 港区与台区逐条检索均为「not available for streaming」；`tv.apple.com/hk` 四条商品页实测 404；爱奇艺国际站只有剪辑与解说、无正版专辑页。
  - 日区《无理的前进》（日文通行名《恋にチアアップ！》）：JustWatch 日区「まだ配信されていません」，`tv.apple.com/jp` 404。
  - 美区《亲爱的恩东啊》：JustWatch 美区只剩 Rakuten Viki；本站 2026-11-24 已按站长判定 Viki 全站不挂，维持不挂。
- **校验**：`SUB_DOMAINS` 增 `https://www.viu.com/ott/hk/`；`LICENSED_SUB_EXTRA` 增 `zh/drama6`（URL + 文案 + 位置的专项断言）。`VERIFY OK` **404 节点 / 63 属性 / 4 语**，自检 **247/247**。见 PITFALLS 63。

## 2026-11-25 · 影片卡 YouTube/Apple TV 复核：换租买版、日文页补 YouTube

- `de82c72`：英文页 YouTube 副按钮由已下架（UNPLAYABLE）的免费带广告版 `watch?v=Ck9onnQBStU` 换成同片 YouTube Movies 租买版 `youtu.be/cflWf3XKeFI`（label `Rent or buy on YouTube`）；日文页 Apple TV `id1691528206` 原本已 404，本轮把「日区无任何渠道」改为挂 YouTube 租买主按钮（韩语原版，日区可租买），文案「YouTube でレンタル・購入する · 正版で応援しましょう」。
- 同步：`PICKS_ACTIONS_EXPECT.jp.primary` null→`youtube`、`PICKS_PRIMARY_LABEL.jp` 改文案、`LICENSED_SUB_EXTRA['en/film']` 换 URL/label、`SUB_DOMAINS` 增 `https://youtu.be/`；两条故障注入改为「日文页注入美区 Amazon 主按钮」「日文页注入港区 aff 主按钮」，自检仍 247/247 全红。
- 结论口径：YouTube 免费版下架 ≠ 该片在 YouTube 消失（租买版仍在）；`itunes.apple.com/search` 日区返回空 ≠ 日区无上架，不能单独当判死依据（见 PITFALLS 62）。

## 2026-11-25 · 影片档案 teaser 移到加速器卡片下方（四语）+ 位置断言反转收紧

- `ae20406` — 站长：「附页：影片档案，请放在加速器下方」。`index.html` 里 `<p class="archive-teaser picks-film-teaser reveal">` 从链游 credit 之后、加速器小标题之前，移到 `#picks-accelerators` 卡片网格闭合之后、picks 区块 `</section>` 之前；`node scripts/build-i18n.mjs` 重生成 `en/` `jp/` `ko/`，四语入口现在都在加速器下方、`#archive` 与 `#film-note` 之上。
- **校验反转（强度只增不减）**：旧断言「teaser 必须在加速器标题之前」改为「必须在加速器小标题、`#picks-accelerators` 网格、最后一张加速器卡（`picks.geili.actions`）之后，且在 `#archive` / `#film-note` 之前」；四语循环里新增同序断言（网格后、film-note 前），以前只查中文 source，现在四语都锁。
- **故障注入 +2**：「teaser 移回加速器标题上方」（中文 source）、「teaser 推到 film-note 之下」（en 页），自检 **245/245 → 247/247**；`VERIFY OK` 404 节点 / 63 属性 / 4 语。
- **版权排查（结论：不挂）**：英文区《Beloved Eun-dong》(2015，JTBC《사랑하는 은동아》) 只有 Viki 收录（本站已判 Viki 地区不可用且不挂）、Netflix 授权互相矛盾，无可用持牌渠道；日语区《오! 문희》(Oh! My Gran, 2020) 在 U-NEXT / FOD / Amazon JP / Hulu / TSUTAYA / Rakuten 均无上架记录（此前 Apple TV 已 404），《チアアップ！》(발칙하게 고고, 2015，日文通行名《無理的前進》) 日本 VOD 无授权。宁可不挂，也不挂盗版与聚合站。

## 2026-11-25 · 按站长「中文找不到就推英文、尽可能补齐」补齐正版订阅 + 修两条死链

- `dbd680e` — 站长看《大长今》后定调：「中文没有、英文倒是有，中文实在找不到就去推英文，反正尽可能补齐」。本轮按 JustWatch 港/台/日/韩/美四区实查 + 逐条 `curl` 验 URL 200，只挂订阅制持牌平台，报 404 的一律不挂。
- **修死链（2 条）**：① drama6《拥抱太阳的月亮》`netflix.com/title/80031790` 已 404（该剧已从港区/美区下架）→ 中英文页均移除该 Netflix 按钮，`NETFLIX_TITLE_ID` 同步删 `zh/drama6`、`en/drama6`，英文卡改挂美区 OnDemandKorea（`contentId=707960`）；② 日文页《哦！文姬》Apple TV `id1691528206` 已 404 → 移除该按钮，日区实查无该片持牌租买/订阅渠道，整卡只留 AFF 红字。
- **补格（10 处，全部订阅制、URL 已验 200）**：en drama2 OnDemandKorea `contentId=1609890`；en drama3 OnDemandKorea `735544`；en drama6 OnDemandKorea `707960`；jp drama5《大长今》FOD（`fod.fujitv.co.jp/title/4e07/4e07120001/`，文案「FOD で見る（定額制）」）；ko drama5《大长今》wavve（`M_EP201703035422.1`，文案「wavve에서 보기 (정액제)」）；ko drama7 / drama8 / drama9 / drama10 各挂 TVING（`P001443981` / `P001158358` / `P001781079` / `P001754712`）；ko drama12 Watcha（`watcha.com/contents/tPVXJ4E`，文案「왓챠에서 보기 (정액제)」）；en film YouTube 免费带广告（`watch?v=Ck9onnQBStU`，文案「Watch free on YouTube (with ads)」）。新按钮一律排在 AFF 红字之上，AFF 邀请码与红字原样保留。
- **不挂（保持原状）**：大长今 / 我亲爱的朋友们 / 亲爱的恩东啊 / 无理的前进 港区实查无持牌渠道，中文页维持只挂 AFF 红字；Viki 全站不挂（本机打开 `viki.com/videos/1069131v-...` 即返回「该地区无法使用 Viki」，站长此前已判死链）；en/jp/ko 不新增 `netflix.com` 直链，仍由 `NETFLIX_TITLE_ID` 统一管理。
- **校验**：`DRAMA_SUB` / `DRAMA_SUB_EXTRA` / `LICENSED_SUB_EXTRA` 由「单平台」升级为「数组多平台」，逐条锁 URL + 文案 + 顺序，并用「订阅按钮数量 == 登记条目数」替代原来的「恰好一个」；`SUB_DOMAINS` 白名单加 `https://www.ondemandkorea.com/player/`、`https://fod.fujitv.co.jp/title/`、`https://www.youtube.com/watch?`；`PICKS_ACTIONS_EXPECT.jp.primary` 改为 `null`（无渠道区禁挂任何租买按钮与 YouTube，只留红字）；两条依赖已删 Apple TV 的故障注入改为「硬塞按钮」，Netflix 删除用例改用 en/drama1。`VERIFY OK` **404 节点 / 63 属性 / 4 语**，自检 **245/245**。

## 2026-11-24 · 影片档案挂正版 + 1theK 附页 + 影片档案按钮移入玩游戏区

- `37e2f38` — 站长怒指「影片档案故意不挂视频链接，一说政治就回避」。认账：film-note 区原文写着「本站不提供影片播放资源 / 不提供任何播放链接」，与已定的按区补挂正版规则冲突，属回避。核实外网：《出租车司机》Netflix title **80200945**（KR/JP 有，HK/TW/US 无；findmyvideos + netflix-movies.info + Netflix 官方条目交叉），美区 Prime Video、台区 Catchplay。
- **改动**：① film-note 新增「正版观看渠道 · 按所在地区」区块，四语各挂 Netflix 80200945（日/韩）+ Prime Video（美）+ Catchplay（台），删掉旧的「不提供播放链接」措辞；② 撤掉顶部导航的「影片档案」链接（四语），改在站长推荐「玩游戏」板块下（链游 credit 之后、加速器之前）新增「附页：影片档案」按钮跳 #film-note；③ 1theK 卡片 actions 内加「附页：1theK 是什么」按钮，新增独立 `#1thek-note` 介绍区块（CWAVE MEDIA 旗下平台、四语文案 + 中文站/YouTube 链接），位置在 1theK 卡片与端游区之间。
- **校验**：`FILM_KEYS` 移除 nav.film、加 9 个新 key；nav 断言反转（禁出现 film 链接、必带 teaser/watchLinks）；新增专项断言（三条正版深链写死、teaser 必须在 kpop 与 accelerator 之间、1theK 附页按钮在 actions 内且区块在端游前、禁「不提供播放链接」旧措辞回归）+ 5 条故障注入（nav film 复活、teaser 删除、watchLinks 删除、Netflix ID 篡改、1theK 按钮/区块删除）。`VERIFY OK` **404 节点 / 63 属性**，自检 **245/245**。
- **验收**：Edge CDP 四语桌面 **4/4**（导航无 film 链接、teaser 在玩游戏区、3 个正版按钮、1theK 附页按钮+区块、无溢出无坏图）；截图 `D:/WorkBuddy-Cache/shots/apx-20261124/`。

## 2026-11-24 · 中文《打架吧鬼神》补挂 Prime Video 正版

- `da2f01a` — 站长问「`primevideo.com/servicerestricted` 不是打架吧鬼神吗，为什么不做」。核实：该 URL 是 Prime Video **通用服务地区限制页**（无作品 ID，任何链接从受限地区打开都跳这里），不能当作品页挂；但 Prime Video 确实有《打架吧鬼神》真实详情页（`zh_TW/detail/打架吧,鬼神/0HVE4CVQNSBVA7YGU5OYIR2H51`，繁中简介吻合金所炫+玉泽演版）。JustWatch 港/台只收录 HBO Max（404 死链）故上一轮漏挂。按「港区没有退台湾」规则给中文卡补挂 Prime Video（台区 zh_TW 详情页），AFF 邀请码+红字原样保留。
- **校验**：`SUB_DOMAINS` 加 `primevideo.com/-/zh_TW/detail/`，`LICENSED_SUB_EXTRA` 加 `zh/drama11`，新增 2 组故障注入（按钮删除 / URL 篡改）。`VERIFY OK` **396 节点 / 63 属性**，自检 **240/240**。
- **验收**：Edge CDP 真浏览器验中文 drama11 卡——Prime 按钮在 AFF 之上、无溢出、无坏图；截图 `D:/WorkBuddy-Cache/shots/d11-20261124/zh-d11-card2.png`。

## 2026-11-24 · 按区补挂正规正版订阅（中文港区→台区，日韩本区）

- `a114acc` — 站长问「文姬在 Netflix 不是有吗」，核实后确认没有（聚合站 WebSearch 摘要断章取义说「Yes」，正文实为「not yet available on Netflix」）；随即定新规则：「港区没有的推荐台区（仅中文版），英文版/日韩只要是正规正版平台都可以推，AFF 不删」。
- **全区实查**：JustWatch GraphQL 对 14 卡（13 剧 + 文姬）× 港/台/日/韩/美五区抓全部 FLATRATE/RENT/BUY/FREE 渠道（1074 次请求限速跑完），逐条 curl 验证 URL 200。排除 HBO Max（404 死链）、Viki（历史死链）、Tencent onelink（跳转不稳）。
- **改动**：只给「本区有正版但当前无订阅按钮」的卡补齐——zh 死期将至→港区 Prime、文姬→港区无退台区 Catchplay；jp 拥抱月亮/恩东啊→U-NEXT，死期将至/打架吧鬼神/我亲爱的朋友们→Prime Video JP；ko 拥抱月亮/死期将至/恩东啊→wavve，打架吧鬼神/我亲爱的朋友们→TVING。共 12 个按钮，文案四语本地化，全部排在 aff 红字之上，AFF 邀请码与红字原样保留。drama2/5/12 美区、文姬港/日/美无订阅仍保持无按钮。
- **校验**：新增 `LICENSED_SUB_EXTRA` 写死 12 条 URL+文案 + 专项断言（覆盖不在 `DRAMA_SLUGS` 的 drama6/10-13/film，否则会漏判）；`SUB_DOMAINS` 加 catchplay/app.primevideo；新增 4 组故障注入（文姬按钮删除/URL 篡改、日文按钮删除、韩语文案漂移）。`VERIFY OK` **396 节点 / 63 属性**，自检 **238/238**。
- **验收**：Edge CDP 四语桌面 **4/4**，逐卡验新增按钮 URL/文案/位置、AFF 保留、无溢出、图片加载；截图 `D:/WorkBuddy-Cache/shots/subs-zones-20261124/`。

## 2026-11-24 · 四语按区挂 Netflix 正版，AFF 全部保留

- `c211776` — 站长指出「日韩也没做 Netflix 链接，中文按港区算、港区没有再看台湾，AFF 不删」。
- **地区实查**：JustWatch 港/台/日/韩/美五区逐条查 13 剧（GraphQL offers + 官方交叉）。Netflix title ID 跨区通用，带 locale 前缀反而是 404，链接统一 `netflix.com/title/{ID}`。港区与台湾一致：drama1/3/4/6/7/8/9 有；日区 drama1/4/7/8/9 有（星你/拥抱月亮/大长今等无）；韩区 drama1/3/4/7/8/9 有（拥抱月亮等无）；美区沿用上一轮 drama1/6/7/8/9。
- **改动**：zh 7 卡、jp 5 卡、ko 6 卡挂对应地区 Netflix 订阅按钮，文案四语本地化；所有卡的 aff 邀请码按钮与红字提示原样保留， Netflix 按钮排在其上。查无 Netflix 的卡（drama2/5/10-13）一律不挂，避免死链。
- **校验**：`NETFLIX_TITLE_ID` 扩为四语映射 + `NETFLIX_LABEL` 文案锁死；禁链断言改为「允许 title 深链、禁首页/搜索页泛链」，中文源只禁非 Netflix 外区订阅按钮；订阅按钮并存规则（Netflix 不计入 DRAMA_SUB 唯一占位）；新增 6 组故障注入（中文/日文 ID 篡改、韩文无授权区注入、按钮删除、文案漂移、按钮挪到红字下方）。`VERIFY OK` **396 节点 / 63 属性**，自检 **234/234**。
- **验收**：Edge CDP 四语桌面 **4/4** 全过，逐卡验 Netflix ID/文案/位置、无串区、AFF 保留、无横向溢出、图片加载；截图 `D:/WorkBuddy-Cache/shots/netflix-zones-20261124/`。

## 2026-11-24 · 英文视频区补挂 Netflix/Prime/Tubi 正版，修正误导性无版权提示

- `6318663` — 站长质疑「英文版视频区怎么那么多无版权的，是真的没有英文版吗？奈飞也没有吗？」。
- **查证**：JustWatch 美区 2026-11-24 逐条实查 + Netflix 官方条目交叉核对，英文区 14 张卡里有 8 张存在可用正版：暴君的厨师 `netflix.com/title/82024852`、车贞淑医生 `81682438`、哲仁王后 `81422314`、你好再见妈妈 `81243996`、拥抱太阳的月亮 `80031790`、死亡游戏 Prime `gti a3b03bc3`，打架吧鬼神与亲爱的朋友们 Tubi 免费带广告。亲爱的恩东啊美区仅剩已封禁的 Viki 死链，确实无有效正版。
- **根因**：旧规则（2026-11-22）以「Netflix 入口就是 aff 红字」为由禁止任何 `netflix.com` 链接，且上一轮把「未检索到正版」做成放在剧集区顶部的全局一句，两个因素叠加让英文用户误以为整区无正版。
- **修正**：英文区 8 张卡挂上真实正版订阅按钮（Netflix 条目深链 / Prime / Tubi），中国大陆 aff 红字照旧保留；全局提示改为「未列出观看按钮的作品，本站未检索到正版资源，可能已下架」限定范围，四语各自手写同义改写。Netflix 禁令收窄为「中文源全禁、外文页只允许 title/ID 条目深链，禁首页/搜索页泛链」。
- **校验**：`NETFLIX_TITLE_PREFIX` / `NETFLIX_TITLE_ID` / `DRAMA_SUB_EXTRA` 写死链接与条目 ID，`SUB_DOMAINS` 加 Netflix title 前缀；新增 4 组故障注入（改首页泛链、篡改条目 ID、日文页注入 Netflix、删 Prime 按钮）。`VERIFY OK` **396 节点 / 63 属性**，自检 **228/228**。
- **验收**：Edge CDP 四语桌面/移动 **8/8** 全过，逐组验 Netflix ID、Prime/Tubi 链接、无 Viki、提示限定语、无横向溢出；截图 `D:/WorkBuddy-Cache/shots/streaming-20261124/`。

## 2026-11-24 · 新增剑灵与天堂2四语卡：中文台服、英文美服

- `24f4fef` — 站长要求新增剑灵（中文挂台服、英文按美服算）与天堂2（中文台服、英文优先美服/国际服）。
- **官网核实**：剑灵台服 `tw.ncsoft.com/bns/`（页面标题「劍靈-台灣官方網站」，2026-11-18 仍有活动）、美服 `bladeandsoul.com` → `bladeandsoul.plaync.com/en-us/`（Blade & Soul NEO）、韩服 `bns.plaync.com`；`bns.tw` 虽返回 200 但实为玩家门派站，不可挂。天堂2台服 `tw.ncsoft.com/lineage2/`（新天堂II，2026-11-18 仍在更新）、美服 `lineage2.com` → `na-lineage2.plaync.com/en-us/`、韩服 `lineage2.plaync.com`（不是 l2.plaync.com）。剑灵日服原版与 NEO 已于 2026-03-11 停服、天堂2未找到活跃日服，故日语页也挂台服。
- **发行日与排序**：剑灵韩国首发 2012-06-30、天堂2韩国首发 2003-10-01（英文维基交叉核对）。卡片按韩国首发年降序插入 pubg 之后、kart 之前与 audition 之后、bnb 之前；天堂2(2003-10) 与泡泡堂(2003-04) 同年，新增 `PC_GAME_DATE` 精确到日，并把旧版 `PC_GAME_YEAR` 循环的严格 `>` 改成 `>=`。
- **图片**：`assets/bladeandsoul-poster.jpg`、`assets/lineage2-poster.jpg` 取自各自台服官网官方主视觉（og:image / meta 图），裁成 460×215；两作无主机版，不挂 PS/Xbox/Steam 按钮，只挂地区官网按钮。
- **校验**：`PC_OFFICIAL_SLUGS` / `PC_OFFICIAL_LINK` 写死四语地区链接，新增地区串链、无主机按钮、图片引用、四语节点断言；7 组故障注入（中文挂美服、英文挂台服、韩文挂美服、注入 Xbox、海报引用破坏、天堂2挪到泡泡堂之后、日语 note 删除）。`VERIFY OK` **396 节点 / 63 属性**，自检 **224/224**。
- **验收**：Edge CDP 四语桌面/移动 **8/8** 全过，逐卡验链接、按钮文案、图片 naturalWidth、顺序、无横向溢出；截图 `D:/WorkBuddy-Cache/shots/mmorpg-20261124/`。

## 2026-11-24 · 全站视频订阅体检：三条 Viki 死链换正版 + 劲舞团地区入口

- `aba2389` — 站长指出截图中三条 Viki 是死链、要求「对视频做一次全站检查，有正版的就挂正版，没有的写『本站未检索到正版资源，可能已下架』（自己写这句话，不要改变原意）」；劲舞团英文版挂台服 `https://landing.mangot5.com/`，日韩找对应服务器，找不到也用台服。
- **体检方法**：HTTP 状态 + Edge headless + CDP 真浏览器渲染逐条看页面标题/正文。HTTP 200 一律不等于有效——三条 Viki 返回 200 且能渲染剧集页，但按站长判定为死链（他的网络环境打不开），全部替换；U-NEXT 星你第一次抓到 U-NEXT 首页，延长等待后确认是「星から来たあなた 第1話」正常页；wavve 第一次 body 为空，延长后确认「발칙하게 고고」正常页，两条均保留。其余 TVING / Prime Video / watcha 均实测有内容。
- **三条 Viki 替换**（JustWatch 美区 2026-11-24 逐条查 + 真浏览器验证页面标题）：《来自星星的你》→ Kocowa via Prime Video（`amzn1.dv.gti.b8608d49...`，页面标题 "Watch My Love From the Star | Prime Video"）；《继承者们》→ Tubi 免费带广告（`tubitv.com/series/300001259/the-heirs`，页面标题 "Watch The Heirs Streaming Online | Tubi Free TV"，美区除 Viki 外无订阅平台，Prime 购买按钮保留）；《大长今》→ Kocowa via Prime Video（`amzn1.dv.gti.e409f09d...`）。三语字典订阅按钮文字同步改，站长的「查不到就写提示」以 `SUB_UNAVAILABLE` 四语手写文案落地（zh/en/jp/ko 各写各的，含义一致），写进校验；`DEAD_SUB_PLATFORMS` 禁 Viki 剧集页复发。
- **劲舞团**：zh 保持国服 au.9you.com；en/jp 挂台服 MangoT5（日服 X-BEAT 2016-03-31 关服，外网核实）；ko 挂韩服 audition.hanbiton.com（2026-11-18 仍有更新公告，活跃运营）。四语 note 全部重写，纠正旧文案「韩服 2019 年停运、台服未核实」的错误说法。校验 `AUDITION_SERVER` 按区写死 + 串区检测。
- **校验**：`DRAMA_SUB` 三条替换、`SUB_DOMAINS` 加 Tubi、死链平台黑名单、四语提示文案断言、劲舞团地区断言；新增 5 组故障注入（Viki 复活、提示文案被删、英/韩串区、旧注入更新）。`VERIFY OK` **384 节点 / 61 属性**，自检 **217/217**（上轮 213）。
- **验收**：Edge headless + CDP 四语桌面 1440 / 移动 390 共 **8/8**，逐组验提示文案、无 Viki 死链、订阅链接归属、劲舞团地区链接、图片 naturalWidth、无横向溢出；逐卡截图肉眼确认三剧按钮与劲舞团 note 渲染正常。截图 `D:/WorkBuddy-Cache/shots/sub-audition-20261124/`。

## 2026-11-24 · 复核《拥抱太阳的月亮》年份：以 Netflix 官方为准，确为 2012

- `74ed794` — 站长提出「《拥抱太阳的月亮》不是 2012 年的，去 nf 查，盗版网站那个标记是错误数据，不可信」。按要求以 Netflix 官方为准核验，但结论与质疑相反：真浏览器（Edge headless + CDP）打开 `netflix.com/title/80031790`，中文界面显示「拥抱太阳的月亮 2012⁨TV-14⁩剧情片」，英文界面显示「The Moon Embracing the Sun 2012 20 Episodes」，zh/hu-en/tw-en 多地区一致。
- **外网交叉核对同结论**：en 维基 `January 4, 2012 – March 15, 2012`（MBC，20 集 + 2 特辑）；ko 维基、百度百科、韩星网均为 MBC 2012-01-04 首播。站点当前 `picks.drama6.label` 的 2012 与 Netflix 及所有权威源一致，并非盗版站错误数据，故**不改年份**。
- **校验加固**：在 `verify-i18n.mjs` 故障注入尾部加一条「把 drama6 年份从 Netflix 核实的 2012 篡改成 2013」，连同注释写明核验来源与日期；确认该注入被判红。`VERIFY OK` 383 节点 / 61 属性 / 4 语言，自检 **213/213**（上轮 212）。

## 2026-11-24 · 两首新歌：임효라《미스코리아》+ Stellar《공부하세요》

- `504d25e` — 站长给 QQ 音乐歌曲页（songid 204137216）说「这首歌没有 MV，中文版你看着处理；而且很容易搜到李孝利，其他 3 语言用这个 YouTube」，并要求新增《学习吧》（QQ MV q0012sypyu1 / YouTube rS_k1DhhDy4）、「不是北韩的那个，不要去推、别给线索」，还要看发行时间。
- **核实**：QQ 页确认前者是 trot 歌手 임효라 的《미스코리아》（2017-09-20），不是李孝利；指定 YouTube `iB0FLshLbLk` 是她在 가요콘서트 的现场演出，不是官方 MV。后者是 Stellar 第三支数字单曲《공부하세요》，QQ 与 en 维基均记 **2013-07-11**；相邻曲目真实发行日是 U.sso.boy 2017-11-16、《请开门》2013-10-30，所以新卡分别插在 ussoboy 之后、music1 之后。
- **四语实现**：新卡 `picks.misskorea.*` / `picks.study.*` 各 7 键 + imageAlt，中文《미스코리아》只挂 QQ 歌曲页并写明「QQ 音乐只有歌曲页，没有 MV；不是李孝利」，三语挂指定 YouTube 且说明是现场舞台；Stellar 中文挂 QQ MV、三语挂 YouTube。新增两张 1280×720 真图：`assets/mv-misskorea.jpg`（YouTube 缩略图裁掉黑边与广告条）、`assets/mv-study.jpg`（官方 MV 缩略图）。图片与来源说明四语齐全，**全站不出现任何北韩相关线索词**。
- **校验写死**：`KPOP_SLUGS` / `KPOP_IMAGE` / `KPOP_ZH_LINK` / `KPOP_YT_ID` 纳入两首；新增 `MUSIC_DATE`（精确到日）、`MUSIC_DATE_TEXT`、`MUSIC_DISAMBIG`、`FORBIDDEN_DPRK`，`SORT_RULES.music` 加 date 比对，四语逐页检查链接归属、无 MV 说明、不是李孝利、精确日期、无北韩词。新增 **7 组故障注入**（中文挂 YouTube、外文泄漏 QQ、两卡倒序、删韩语辨析、抹掉 2013-07-11、注入北韩词、海报缺失）。`VERIFY OK` **383 节点 / 61 属性**，自检 **212/212**（上轮 371/205）。
- **验收**：Edge headless + CDP 四语桌面 1440 / 移动 390 共 8 组，逐组验 9 首歌顺序、图片 naturalWidth、链接地区归属、中文无 YouTube、辨析文案、无横向溢出，全过；肉眼确认四语卡片渲染。截图 `D:/WorkBuddy-Cache/shots/songs-20261124/`。

## 2026-11-24 · 影片档案：补写光州事件，不采纳线索站的「剧情片」口径

- `7a77309` — 站长给出 ncat30.com 的一条《出租车司机》详情页，要求「记载一下这个，不要完全采纳此网站的说法，对光州事件避而不谈。国内你大概也搜不到什么内容了，去外网抓数据」。该站有 cdndefend SHA-1 Cookie 挑战，本地算出 Cookie 后抓到原文：只有片名、导演（写作「张薰」）、演员、2017-09-21 首映和播放地址，正文一句「韩国剧情片」，光州事件只字未提。
- **不采纳、不挂链**：仓库 `FORBIDDEN_PIRATE_DOMAINS` 已禁 ncat30.com，档案只写可核对事实，原站域名四语一律不出现（校验加注入确认）。
- **外网取数**：en/ko 维基百科交叉核对——2017-08-02 韩国上映、137 分钟、张勋导演/严宥娜编剧；取材于 ARD 记者 Jürgen Hinzpeter 与出租车司机 Kim Sa-bok（片中「金万燮」为虚构姓名）；KOFIC 首日 698,090 张、8 月 20 日累计 10,068,708 人，Showbox 称 9 月 9 日破 1,200 万，全球约 8,710 万美元；1980-05-18 至 27 光州民主化运动，英文维基援引估计死亡最高约 2,500 人，长期被列为禁忌，Hinzpeter 把影像带出封锁线经国际媒体播出。
- **实现**：新 `id="film-note"` 附页 + 导航「影片档案」，四语新增 22 键（371 节点 / 59 属性）；五条外网来源全部 `target="_blank" rel="noopener noreferrer"`，2026-11-24 实测 HTTP 200；样式为事实表 + 档案正文，窄屏单列。
- **校验**：`FILM_SECTION` / `FILM_SOURCE_LINKS` / `FILM_MARKERS` / `FILM_KEYS` 四语写死光州事件年份、约 2,500 人、原型姓名与票房数字，缺任一即判红；新增 8 组故障注入（删区、抹掉英文光州段、删日文年份、删韩文死亡数、掉一条来源、导航漂移、注入盗版域名、删字典键）。`VERIFY OK` **371 节点 / 59 属性**，自检 **205/205**（上轮 349/197）。
- **验收**：Edge headless + CDP 四语桌面 1440 + 移动 390 共 8 组，逐组验导航锚点 / 区块 / 光州标记 / 5 条外链 / target+rel / 无盗版域名 / 无横向溢出，全过；肉眼确认四语标题、事实表与来源区渲染正常。截图 `D:/WorkBuddy-Cache/shots/film-record/`。
- **记账坑**：插入来源列表时 Python 的 `crlf()` 把已含 CRLF 的片段再转一次，产生 4 处 `\r\r\n`，Git 把 HTML 当二进制、单次提交出现 5000 行 diff；统一改回 LF 后重提，最终 326 行。见 PITFALLS 50。

## 2026-11-24 · 导航锚点 + 搜索框分区 + 三区排序规则写死

- `f00f36d` — 站长三条指令一次性落地：①「导航『看韩剧』锚点指向 #picks 不对」→ 改为 `#picks-dramas`（`NAV_SUB_HREFS` 同步）；②「端游下面做一个只能搜端游、手游区独立只能搜手游，不然数据很乱」→ 原 `searchGame` 一框搜四容器拆成 `searchPC`（只扫 `picks-pc-games`）/ `searchMobile`（只扫 `picks-mobile-games`），分别置于各自子标题下，app.js SCOPES 同步，i18n 四语 `picks.search.game.*` 换成 pc/mobile 两组；③「严格遵循最新上映的在前，写死；视频音乐游戏都是」→ 三区全部按发行年降序重排。
- **剧集 14 张**：2025 暴君的厨师 → 2023 车贞淑医生/死期将至 → 2020 哦！文姬/哲仁王后/你好妈妈再见 → 2016 打架吧鬼神/我亲爱的朋友们 → 2015 无理的前进/亲爱的恩东啊 → 2013 来自星星的你/继承者们 → 2012 拥抱太阳的月亮 → 2003 大长今。film 卡 label 补「电影 · 2020」（《哦！文姬》KBS 官方 2020-09-02）以便排序。
- **音乐 7 首 MV**：2024 마라탕후루 → 2019 Arcadia → 2018 So Special → 2017 Let's Go Now → 2013 请开门 → 2012 짜라빠빠（网络爆红版）→ 2004 우유송；1theK 平台卡无年份、保持在网格外最后。四语 label 全部补年份。MV 年份经查证（1theK/音乐平台/维基），非编造。
- **端游 10 款**：此前新加的 4 款（bnb/kart/audition/rbeat）没纳入排序断言，现已补 2022 R2Beat / 2006 跑跑 / 2005 劲舞团 / 2003 泡泡堂，整体降序；手游 browndust 2023 / nikke 2022 已正确。
- **校验写死**：新增 `SORT_RULES`（drama/music/pc/mobile 四区 order + year 映射）+ `checkDescending()` 通用断言，按 label 节点 DOM 出现顺序逐年比对，**四语页面全部覆盖**；同年并列允许（`>=`），缺年/倒序/串位判红。导航锚点、搜索框 id/占位键/app.js 作用域均加四语断言。新增 8 组故障注入（锚点回退、搜索框残留、作用域放宽、剧集/音乐序倒转、年份漂移等）。`VERIFY OK` **349 节点 / 59 属性**，自检 **197/197**（上轮 189）。
- **验收**：Edge headless 四语桌面 + 390px 移动 8 组，每组验导航 href / 双搜索框存在 / 四区年份降序 / PC 搜索不误伤手游卡，全过；肉眼看剧集区 2025 在前、端游搜索框位置正确。截图 `D:/WorkBuddy-Cache/shots/arg-rules/`。

## 2026-11-24 · 韩剧区新增两部：《亲爱的恩东啊》《我亲爱的朋友们》

- `b460d34` — 站长「想起了两个我看过的」给出 ncat30 两个详情页链接（该站有 cdndefend 防护抓不到，改用 TMDB + 维基核实）。**《亲爱的恩东啊》**（사랑하는 은동아 / My Love Eun Dong，2015 JTBC 金土剧，朱镇模、金莎朗主演，跨越二十年的初恋重逢）；**《我亲爱的朋友们》**（디어 마이 프렌즈 / Dear My Friends，2016 tvN 十周年企划，卢熙京编剧，高贤贞、金惠子、罗文姬等主演，第 53 届百想最佳电视剧）。两部均已看过、非瞎推。
- **易错点**：TMDB 搜 "Dear My Sister" 返回的是《TV Novel: Dear My Sister》(id 200556)，**不是**《亲爱的恩东啊》——后者英文名是 *My Love Eun Dong*（id **62838**）。《我亲爱的朋友们》= id **66434**（非 138461 "My Dear Friend" 等其他同名条目）。逐个读详情页标题 + 首播年份确认后才用。
- **实现**：drama12/drama13 标准两栏海报卡，海报经 TMDB jina 代理取路径、`image.tmdb.org/t/p/w780` 下载、转 500×750 入库，肉眼确认剧名对应；四语各 7 键 + zh imageAlt 补齐，韩剧 actions 沿用各语既有 nfshare 写法。
- **校验**：`FIXED_SLUGS`/`FIXED_IMAGE` 加两卡，新增 2 组故障注入（韩语页删海报、英文页删标题）。`VERIFY OK` **349 节点 / 57 属性 / 4 语言**，自检 **189/189**（上轮 337/55/187）。
- **验收**：Edge headless 四语桌面 + 390px 移动 8 组全过；肉眼看两卡海报与标题正确对应、布局整齐。截图 `D:/WorkBuddy-Cache/shots/arg-d12/`。

## 2026-11-24 · 补齐前一轮 10 张「仅中文纯文字卡」：抓海报 + 补四语

- `b8d6002` — 站长接手反馈：Qwen 那 9 个提交（`02ac8eb`~`31ff796`）把 6 部韩剧 + 4 款端游做成 `data-zh-only` 纯文字卡，**既没抓图、也只做中文**，理由是「抓不到」。实际前 5 部韩剧和 6 首 MV 都四语齐全有图，证明不是抓不到而是偷懒。本轮全部补齐。
- **海报补齐**：6 部韩剧从 TMDB 官方剧集页抓海报（经 jina.ai 代理读渲染后页面拿 poster 路径，再从 `image.tmdb.org/t/p/w780` 下载），逐张肉眼确认对应剧名，转码 500×750 JPEG——`moon-embracing-sun` / `mr-queen` / `hi-bye-mama` / `tyrants-chef` / `deaths-game` / `fight-ghost`。4 款端游：R2Beat 从 `git show 02ac8eb:assets/rbeat-poster.jpg` 恢复（Qwen 曾抓了又删），泡泡堂 / 跑跑卡丁车 / 劲舞团用 Wikipedia Commons 的官方 logo + 主题色渐变底合成 460×215 头图（无盗版水印）。
- **结构 + 四语**：10 张卡全部去掉 `data-zh-only`、改为标准两栏海报结构，新增 `picks.drama6~11` 与 `picks.bnb/kart/audition/rbeat` 各 7 键（label/imageCredit/title/desc/actions/note/imageAlt）四语齐全。韩剧各语 actions 沿用本语既有观看渠道写法（nfshare 链接 + 本语提示），端游四语说明自然翻译；R2Beat 那句「Steam 仅简中所以只在中文站推荐」删掉，改为中性说明「Steam 页面为简体中文」。
- **校验**：verify 删掉整套 zh-only 断言与 4 组注入，新增 `FIXED_SLUGS` / `FIXED_IMAGE` + 10 卡的四语键/海报/渲染断言 + 6 组故障注入（海报缺失、label 键改错、日文译文删除、韩文 imageAlt 删除、data-zh-only 复用、英文页海报缺失）。`VERIFY OK` **337 节点 / 55 属性 / 4 语言**，自检 **187/187**（此前 Qwen 版 277/45/185）。
- **验收**：Edge headless + CDP 四语桌面 1440 + 390px 移动共 8 组、每组 10 卡 × 4 项断言（label/title/图片加载/图片路径）全过，无横向溢出、无 data-zh-only 残留；肉眼确认 6 部韩剧海报与标题一一对应、4 款端游 logo 头图正常。截图 `D:/WorkBuddy-Cache/shots/arg-fix/`。

## 2026-11-23 · 端游卡加 PlayStation / Xbox 按钮（四语按地区挂链接）

- `f44ce23` — 站长指令「端游板块把 PlayStation 和 Xbox 的也挂一下，中文用港区、英文美区、日语日区、韩语韩区，以后都这个规则」。**这条地区规则是长期约定**，已写入项目 `.workbuddy/memory/MEMORY.md` 与用户级记忆。
- **地区映射**：zh=港区（PS `zh-hant-hk` / Xbox `zh-HK`）、en=美区（`en-us` / `en-US`）、jp=日区（`ja-jp` / `ja-JP`）、ko=韩区（`ko-kr` / `ko-KR`）。PS 前缀全小写、Xbox 首字母大写，写错即 404。
- **链接形式（关键）**：PS 商品 ID 按地区绑定、跨区失效，**改用 concept 页**（concept ID 跨区通用，`/{地区}/concept/{ID}` 自动落该地区 SKU）；Xbox 商品 ID 跨区通用，只换前缀。逐个 curl 验证 6 个 PS concept + 3 个 Xbox 商品页在四语地区均 200 且命中游戏名。
- **平台例外**：剑星无 Xbox 版（截至 2026-11 仍 PS/PC/Switch2，跳过 Xbox）；神佑释放 PS/Xbox 主机服 2022-11-30 已停服；永恒轮回 PC only（Xbox 页是 2021 遗留占位、从未正式发售）。这三张按实际可用性挂按钮——前两张里的神佑释放/永恒轮回只有 Steam，剑星 Steam + PS。三款有全平台的（我独自升级/Lies of P/PUBG）挂 Steam + PS + Xbox 三按钮。Steam 保持橙色主按钮，PS/Xbox 用 secondary 样式（复用既有 `.pick-link-secondary`，无新 CSS）。
- **校验**：新增 `REGION_LOCALE` / `PC_PLATFORM` / `PS_BASE` / `XB_BASE` 常量；四语逐语断言每张卡的平台按钮组合、地区前缀正确、串区检测（其他三地区前缀泄露即判红）、无平台卡不得挂按钮；新增 4 组故障注入（地区前缀错、串区泄露、无 PS 版本卡强挂 PS、有 PS 版本卡漏挂）。`VERIFY OK` **240 节点 / 33 属性 / 4 语言**，自检 **176/176**（上一轮 172）。
- **验收**：Edge headless + CDP 四语各 6 张卡共 124 项断言全过——按钮组合、地区前缀、无串区泄露全部正确；肉眼看中文页确认 Steam 橙色高亮 + PlayStation + Xbox 竖排整齐。截图 `D:/WorkBuddy-Cache/shots/arg-plat/`。

## 2026-11-23 · 端游区按发行时间降序重排为 6 款

- `543afe6` — 站长指令「端游区新增 2 个，按发行时间最新的靠前」。用 Steam 官方 `store.steampowered.com/api/appdetails` 核实发行日与开发商：app/2373990《我独自升级：起立·觉醒》Netmarble Neo / Netmarble、2025-11-24；app/1254120《神佑释放 Bless Unleashed》VALOFE、2021-08-06（用户给的链接标题写「神网释放」，以 Steam 官方名「神佑释放」为准，链接原样保留）。
- **重排**：端游区从 4 卡扩到 6 卡，按发行日降序——我独自升级 2025 → 剑星 2024 → Lies of P 2023 → 神佑释放 2021 → 永恒轮回 2020 → PUBG 2017。此前顺序（2023/2024/2017/2020）本就是乱的，一并理顺。两款新卡沿用标准两栏海报结构，单 Steam 按钮；两张 Steam 官方头图转码为 460×215 JPEG。
- **四语**：`assets/i18n.js` 为两款新卡补齐 en/jp/ko 的 label / imageCredit / title / desc / actions / note 与四语 imageAlt（zh 只补 attr，html 在源页面），共 44 行键。generated 三语页面已重建。
- **校验**：`PC_GAME_SLUGS` / `GAME_IMAGE` 加入两款新卡；新增 `PC_GAME_YEAR` 年份映射 + 源页面 label 出现顺序与降序双重断言；故障注入新增 4 组（卡序颠倒、新卡删除、Steam 链接被换、海报文件缺失）。`VERIFY OK` **240 节点 / 33 属性 / 4 语言**，自检 **172/172**（此前 228/31/168）。
- **验收**：Edge headless + CDP 四语桌面 + 390px 移动共 8 组 56 项断言全过——六卡顺序一致、年份降序、6 张海报加载、6 个 Steam 链接、标准两栏、无横向溢出。截图 `D:/WorkBuddy-Cache/shots/arg-pc/`。

## 2026-11-23 · 撤 Yooldo 与占位卡，链游区定 4 卡 + 健康度徽章

- `836e946` — 上一轮体检结论落地：Yooldo 代币 5 月单日暴跌约 93%、原团队 Catze Labs 停更、被秃鹫基金接管且第三方评级 4.2/10「Avoid」，判定「危险」→ 撤卡；站长确认「占位的那个一起撤」，链游区从 5 卡 + 占位卡收敛为 **ONE → WEMIX → MSU → Planetarium 四张**，正好铺满两列网格，无空格。
- **健康度标记**：按体检结论给每张卡的标题上方加徽章——ONE / WEMIX = **尚可**（琥珀），MSU / Planetarium = **健康**（绿）；「危险」档 Yooldo 已撤故四卡无红档，但 CSS 保留 `.pick-health-risk`（防未来回退）。徽章文案逐语锁定：zh「健康/尚可」、en「Healthy/Fair」、jp「健全/まずまず」、ko「양호/보통」，均为自然译文，未照搬站长措辞。
- **图例说明**：底部新增 `picks.chain.legend` 独立行解释评级口径——zh「标记说明：健康＝运营与数据都在增长；尚可＝仍在运营，但有明显隐忧。评级依据公开信息，仅供参考。」，四语自然句。`picks.chain.credit`（站长推荐，内容由 AI 生成）从原占位卡内移回网格下方独立行（`.picks-chain-credit-standalone`），保持加粗。
- **资源清理**：`git rm assets/yooldo-chain.jpg` 与 `assets/chain-soon.jpg`；四语字典删除全部 `picks.yooldo.*` / `picks.chain.soon.*` 键（attr + html 共 38 行）。
- **校验**：`CHAIN_SLUGS` 从 5 去 yooldo，`CHAIN_HEALTH` / `CHAIN_HEALTH_ZH` / `CHAIN_HEALTH_EXPECT` / `CHAIN_LEGEND_ZH` / `CHAIN_LEGEND_EXPECT` 常量 + 四语逐语锁定断言 + 徽章 class 断言 + 图例断言 + 旧卡残留断言 + CSS 颜色断言；删占位卡相关断言与 4 组故障注入，新增 10 组健康徽章故障注入。`VERIFY OK` **228 节点 / 31 属性 / 4 语言**，自检 **168/168**（此前 233/33/162，因删卡减少、加徽章图例增加）。
- **验收**：Edge headless + CDP 四语桌面 + 390px 移动共 8 组截图与 DOM 断言全过——四卡数=4、徽章文案/颜色正确（尚可 rgb(138,90,0) / 健康 rgb(19,115,51)）、无 Yooldo/占位残留、credit 独立行、图例行齐全、无横向溢出。截图 `D:/WorkBuddy-Cache/shots/arg-health/`。

## 2026-11-23 · 链游区加区块链高风险提示（四语红字警示条）

- `67308e8` — 站长要求提醒访客「区块链属高风险投资、请量力而行」，并强调整句自己写、不照搬其措辞与写作风格。在链游区说明行下方、`#picks-chain-games` 网格上方新增 `picks.chain.risk` 警示条：中「风险提示：区块链项目与虚拟资产价格波动剧烈，投入前请先确认自己能够承受相应损失，按自身财力谨慎参与。」；en/jp/ko 各写自然完整句（含 <strong> 加粗前缀），覆盖「高波动 + 量力而行」两层意思，未照抄原话标签式表达。
- 样式 `.picks-chain-risk`：浅色警示块 + 3px 红左边框 + 红字加粗（#C5221F / 700），`<strong>` 前缀 800；不动 `.picks-coming-note` 与其他红字规则。
- 校验：`CHAIN_RISK_ZH` / `CHAIN_RISK_CSS` 常量、中文源三处文案断言、四语节点 + <strong> 断言、CSS 红字加粗 + 红边框断言、3 组故障注入（删提示 / 文案软化 / 去红加粗）。节点 232 → 233，自检 159 → **162/162**。
- 验收：四语桌面 CDP 截图确认红字加粗警示条与文案；390px 视口读取计算样式确认 color rgb(197,34,31)、weight 700、3px 红边框、元素宽 354px 无溢出。

## 2026-11-23 · 链游区加「敬请期待」占位卡，底部备注移入卡内

- `5ff251a` — 站长截图反馈：链游区 5 卡在两列网格里落单（Planetarium 右下空一格），要求右边补一张占位卡；底部独立的「站长推荐，内容由 AI 生成」那行删掉，写进占位卡；占位卡上半文案「正在开发/建设中」自由发挥多写点，底部贴备注。
  - 新占位卡 `picks.chain.soon.*`：标准两栏结构、海报 `assets/chain-soon.jpg`（ffmpeg 深蓝渐变 + 双层框 + COMING SOON，1280×720）；正文写「链游生态变化快、项目停运/转支付基建/地区法规调整，本站持续跟踪仍运营且有官网的项目，逐一核实再补进来」。四语 label/title/desc/imageCredit + imageAlt 齐全。底部复用 `picks.chain.credit` 节点，保持加粗。
  - 校验新增占位卡断言（标准两栏、图片引用、四语节点、credit 必须在卡内而非区级独立行）+ 5 组故障注入；`VERIFY OK` 232 节点 / 33 属性 / **159/159** 自检；四语桌面 + 移动端 CDP 截图确认 6 卡 3 行、占位卡右下、备注在卡内、无乱码溢出。

## 2026-11-23 · 链游区底部备注整句重写去「自动」并加粗

- `6dd6503` — 站长反馈底部备注「站长推荐 + AI 自动生成」：不要写「自动」、整句重写、加粗，并强调「别学我写作风格」（不要照搬标签式堆砌）。四语改成自然完整句：zh「站长推荐，内容由 AI 生成」/ en「Recommended by the webmaster, with content generated by AI」/ jp「運営者がおすすめする内容を AI が生成」/ ko「운영자가 추천하는 내용을 AI가 생성」。
  - CSS 新增 `.picks-chain-credit { font-weight: 700; }`（只作用于这一行，不碰 `.picks-coming-note` 其他提示）。校验脚本同步更新 `CHAIN_CREDIT_ZH` 常量 + 加粗断言 + 1 组故障注入（去掉加粗判红）。
  - 验收：`VERIFY OK` 228 节点 / 32 属性 / **155/155** 自检；四语桌面 CDP 特写截图确认文案无「自动/自動/자동」且明显加粗，移动端无横向溢出。

## 2026-11-23 · 链游区重写为 5 卡（顺序打乱 + 底部 AI 备注）

- `bade3b8` — 站长指令「这几都加上吧，mir4 还是转 wemixplay，msu 保持不变，顺序打乱，底部写『站长推荐 + AI 自动生成』」。按上一轮「第一梯队」口径落地 5 卡，顺序打乱为 **ONE → Yooldo → WEMIX PLAY → MapleStory Universe → Planetarium Labs**。
  - **选型与链接规则**：有平台挂平台官网（ONE → `to.nexus`、WEMIX → `wemixplay.com`、MSU → `msu.io`），工作室挂其官网（Planetarium → `planetariumlabs.com`）；Yooldo 原 `yooldo.gg` 已失效（402），改用仍在运营的 `app.yooldo.pro`，note 内说明域名变更。MIR4 卡换回 WEMIX（四语文案 + 图片从 `45e8536^` 历史恢复），MSU 卡未动。
  - **图片**：ONE / Planetarium 用官网 og:image、WEMIX 从 git 历史恢复、Yooldo 用 Trouble Punk 官方 logo 叠底生成（原站有 Cloudflare 验证抓不到 og）；统一 ffmpeg 转 1280×720 JPEG。已关停的 Arena-Z / XOCIETY / Intella X / Ragnarok Libre 与转型金融的 CONX(XPLA) 未加入。
  - **底部备注**：新增 `picks.chain.credit` 四语键（zh「站长推荐 + AI 自动生成」/ en「Webmaster picks + AI-generated」/ jp「運営者のおすすめ + AI 自動生成」/ ko「운영자 추천 + AI 자동 생성」），带专属 class `picks-chain-credit`，校验锁定。区级 notice 从「只推荐平台」改为「平台与工作室为主」以匹配实况。
  - **记账**：校验常量 `CHAIN_SLUGS` 从 2 改 5，新增 credit 断言 2 组 + 故障注入 4 组，149 → **154/154**；节点 209 → 228、属性 29 → 32。四语桌面 + 390px 移动真渲染截图确认 5 卡、图片、南韩 IP 提示、AI 备注齐全，无溢出/乱码。截图 `D:/WorkBuddy-Cache/shots/arg-chain-v3/`。

## 2026-11-23 · 加速器正文内联超链接改红色加粗

- `a7f61d4` — 站长发截图要求「超链接，文字改用红色加粗」：指加速器两卡正文里的内联链接（外星仔「外星仔加速器 PC 端」/ 给梨「专属邀请链接」），原为继承 `--ink-soft` 的墨色，看不出是链接。
  - 实质确认：全站只有这两处正文段落含内联 `<a>`（四语各两处，其余卡片正文无链接），故一条 `.pick-desc a { font-weight: 700; color: #C5221F; }` 精确命中、四语同步，不改 HTML / i18n、不动按钮样式。
  - **坑**：属性顺序要与已存在的 `.pick-netflix-note { color:#C5221F; font-weight:700 }` 相反（写成 `font-weight` 在前），否则校验里 Netflix 红字那条故障注入 `replace('color: #C5221F; font-weight: 700;', ...)` 会连同新规则一起改，自检对不上。
  - 校验新增 `pick-desc a` 红加粗断言 + 1 组故障注入，149 → **150/150**；zh/en/jp/ko 桌面 + 390px 移动真渲染截图确认链接红加粗、正文其余墨色、按钮未误伤、无溢出。截图 `D:/WorkBuddy-Cache/shots/arg-acc-red/`。

## 2026-11-23 · 链游区收敛为 MIR4 + MSU（移除 WEMIX / MARBLEX / ONECHAIN）

- `45e8536` — 站长决定「只保留 wemixplay 和 msu，算了，wemixplay 也替换成 mir4 吧 传奇4」「删掉 MARBLEX」。
  - 链游区从四平台收敛为两张具体推荐：MIR4（传奇4，WEMADE，官网 `https://mir4global.com/?lang=cn`）+ MapleStory Universe（`https://msu.io/`）；删除 WEMIX PLAY / MARBLEX / ONECHAIN NEXUS 三张卡及其四语字典键，删掉三张旧主视觉，`assets/mir4-platform.jpg`（官方 og 图转码 1280×720）入库。
  - 四语卡文案保留链上经济 / NFT 风险提示；英文 / 日文 / 韩文 MSU note 仍锁定「南韩（남한）IP 访问 NFT 受限」（中文面不出现，中文读者不在该限制区）。
  - `CHAIN_SLUGS` 改为 `['mir4','msu']`，`CHAIN_IMAGE` / `CHAIN_LINK` 同步；故障注入里的 wemix / marblex / onechain 引用全部改成 mir4。
  - 构建 209 节点；`VERIFY OK` + **149/149** 自检全过；zh / en / jp / ko 桌面与 390px 移动 CDP 截图验收通过（两卡完整、无旧内容残留、无溢出）。
  - 踩坑见 PITFALLS 35（精确整块字符串替换失败，改用 data-i18n label 正则定位 article）。

## 2026-11-23 · 棕色尘埃2 更正 + 新增加速器推荐区

- `d785b76` — 站长更正「棕色尘埃不对，准确说是棕色尘埃2」，并要求链游下方新增加速器推荐（带口令 / 邀请码）。
  - 手游卡 Brave Nine → Brown Dust 2：四语文案、三通道下载链接（App Store `id6450099588` / Google Play `com.neowizgames.game.browndust2` / QooApp `22741`）、Google Play feature graphic 转码覆盖 `assets/browndust-poster.jpg`；保留 `picks.browndust.*` slug 与文件名，避免连带改校验键。
  - 加速区两张卡：外星仔（口令 `574567`，50 小时萌新卡，`https://www.et001.com/`）、给梨（邀请码 `9ydA8H`，120 小时 SVIP，`https://www.geilijiasu.com/fission/accept?inviteCode=9ydA8H`）；新增 `picks.accelerator.notice` 风险声明 + `nav.picks.game.accelerator` 导航键，两张官方品牌图本地化。
  - 校验新增加速器断言 + 8 组故障注入；构建 221 节点、**149/149** 自检全过；四语桌面 + 390px 移动真渲染验收通过。
  - 踩坑：英文 `webmaster's` 与 `'574567'` 的单引号破坏 JS 字符串，改成无撇号写法；故障注入只删第一处 `574567` 会漏掉正文 `<strong>` 里的第二处，改为 `split().join()` 全删。

## 2026-11-23 · 游戏板块新增链游平台区

- `acfc271` — 站长给出四个平台并要求「手游下方新增链游（注意仍属于游戏板块），仅推荐平台」。
  - 四个平台单官网按钮卡：WEMIX PLAY / MARBLEX / ONECHAIN NEXUS / MapleStory Universe；官方主视觉转码 1280×720，四语 alt / 来源说明齐备。
  - 韩文 MSU note 明确「남한 IP 限制访问 NFT」（站长要求写「南韩」而非普通「韩国」）；校验锁定该提示。
  - 构建 207 节点、142/142 自检全过；四语桌面 + 移动验收通过。该区的四平台后续在 `45e8536` 收敛为 MIR4 + MSU。

## 2026-11-23 · 游戏区落地端游 / 手游两分类

- `7c459a2` — 站长给出四款端游 Steam 链接，要求游戏区做端游 / 手游分类，手游要 App Store + Google Play + QooApp。
  - 端游 4 款：Lies of P / 剑星 / PUBG / 永恒轮回，各挂 Steam；手游 2 款：棕色尘埃 / NIKKE，各挂三通道下载。六张官方海报本地化（Steam 头图 / Google Play 宣传图，ffmpeg 转 1280×720 JPEG）。
  - 导航锚点 `#picks-games` 拆为 `#picks-pc-games` / `#picks-mobile-games`；旧游戏占位与 `picks.coming` 键同步撤销。
  - 校验新增游戏区断言 + 12 组故障注入；构建 181 节点、131/131 自检全过；桌面 + 移动真渲染验收通过。

## 2026-11-22 · 1theK 卡按区挂链，每语只留一个按钮

- `06488a4` — 站长纠正「这个页面你只做中文按钮就可以了啊……别搞这么多按钮出来」。
  - `picks.1thek.actions` 每语只保留一个对应语言站按钮：zh `/china/`、en `/english/`、jp `/japan/`、ko `/`（此前一张卡挂了多语按钮）。
  - 构建 144 节点、122/122 自检全过。

## 2026-11-22 · 音乐区加入任昌丁《请开门》MV 卡（大陆 QQ / 外文 YouTube）

- `62a7c29` — 站长说「音乐区域先加一下这个吧」，给了 QQ 音乐 MV 链接（大陆）和 YouTube MV 链接（其他区域）。
  - 中文源新增音乐卡，**标准两栏结构**（与剧集卡完全一致，锁死排版规则）：左竖版 MV 缩略图（`assets/door-mv-thumb.jpg`，1280×720，任昌丁白西装领舞，CSS `object-fit: cover` 自动裁成竖版）、右文字区（标题/简介/按钮/红字/注记）。
  - **按区挂链接**：中文页 actions 按钮挂 QQ 音乐 MV（`https://y.qq.com/n/m/detail/mv/index.html?vid=f0015hf64je`），外文三页 actions 按钮挂 YouTube MV（`https://youtu.be/GQ53MTOVS04`）。中文页 ytnote 改为纯文字提示（无链接，遵守「中文源禁 YouTube 直链」红线），外文页 ytnote 保留 YouTube 链接。
  - 四语字典新增 `picks.music1.*` 键（label/title/desc/actions/note/ytnote/imageAlt/imageCredit），年份锁定 2013（MV 发行年）。
  - CSS 调整：`.picks-grid` 单卡时居中收窄（`max-width: 720px; margin: 0 auto`），避免右侧空洞。
  - 校验新增音乐卡断言（标准两栏结构、按区通道、年份 2013、图片资源存在）+ 11 组故障注入（MV 缩略图漂移、通道错区、结构回退、年份漂移等），修复 zh 字典无 html 段的故障注入（改操作 `s.source` 而非 `s.dict.zh.html`），**122/122**。
  - 踩坑见 PITFALLS 34（zh 字典没有 html 段，故障注入不能写 `s.dict.zh.html[...]`）。

## 2026-11-22 · 文姬卡改回标准两栏竖版海报（与剧集卡同款）

- 站长给两张标准卡截图：「文姬那张卡片做成这种大小不行吗，大不了图片缩小」。确认要的是与剧集卡完全一致的尺寸与结构，不是特殊布局。
  - 《哦！文姬》卡撤掉 `.pick-poster-row-feature` / `.pick-figure-still` 堆叠，换成与五部剧集卡相同的 `.pick-poster-row` + `.pick-figure-poster` + `.pick-image-poster`，海报缩到同样的 210px 栏宽。
  - 图片从 16:9 横剧照换成竖版海报 `assets/oh-my-gran-poster.jpg`（1010×1440，GoldPoster），四语 alt / 来源说明从「剧照 / Letterboxd」改成「海报 / GoldPoster」。
  - 清掉 CSS 里所有只为特殊布局服务的规则；verify 改为断言六张卡统一标准两栏、禁止回退到 feature/still/stacked，故障注入同步重做，保持 **111/111**。
  - 实测桌面六张卡高度一致（446-447px）、海报栏宽均 210px、卡底空白 35px，手机端竖版海报在上无溢出；真实文件把文姬卡塞回 feature 布局判红 2 条。

## 2026-11-22 · 保持等高，用内容把卡片撑满

- `778e5c6` — 站长追问：「用657px然后想尽一切办法占满，是做不到吗」。上一轮把高度降到 380px 不是要的——要保持与电影卡等高，把内容填满。
  - 撤掉 `align-items: start` 恢复等高；`.pick-card` 改 flex column、`.pick-poster-row { flex:1 }`，竖版海报列加宽到 210px 并 `height:100%; object-fit:cover` 撑满整卡；`.pick-poster-body .pick-actions { margin-top:auto }` 把按钮/红字/注记贴到卡底，标题简介留在顶部，中间的间距自然吸收高度差。
  - 实测首卡 657px、卡底空白从 311px 降到 35px（与其他卡一致），没有任何溢出；两列框架、电影卡图上文下都不动。
  - 校验把「不得拉伸」改成「必须等高 + 内容撑满」的 5 条断言 + 3 组故障注入，并把旧的海报比例断言/注入改到新规则，109 → **111/111**。踩坑见 PITFALLS 32。

## 2026-11-22 · 网格卡片按内容高度，消除首卡空白

- `348727e` — 站长给两张截图：第一行《车贞淑医生》卡被右边更高的电影卡一起拉伸，底部空出一大块；下面四张卡高度贴合内容，「这个多好」。
  - `.picks-grid` 加 `align-items: start`：卡片各按自身内容高度排，不再被同行最高的卡拉长。实测首卡高度 657 → 380px，底部空白消失；网格仍是两列、电影卡仍图上文下，框架没动。
  - 手机 390px 下 `sw=iw=390` 无溢出。
  - 校验新增网格对齐断言 + 1 组故障注入，108 → **109/109**；踩到的坑见 PITFALLS 31。

## 2026-11-22 · 电影卡图上文下（网格框架不变）

- `38a3477` — 站长纠正：「我说的是独占吗？原有框架不变，图片在上面，文字在下面」。`b75d374` 的跨两列置顶做过了头，本轮撤掉 `.pick-card-feature`，恢复成两列网格里的普通卡。
  - 只保留卡内竖向堆叠：`.pick-poster-row-feature { display:flex; flex-direction:column }`，16:9 剧照在上，片名 / 简介 / 按钮 / 注记在下；卡片宽度与相邻剧集卡一致。
  - 校验把「必须跨栏」改成「**不得跨栏**」的反向断言 + 1 组故障注入，109 → **108/108**；桌面 1280 / 手机 390 均无横向溢出。

## 2026-11-22 · 电影卡改为置顶跨栏横向大图（已撤回）

- `b75d374` — 站长两张截图：「这个横向放，这些滚去它下面」。上一轮把电影卡压成两栏小图不是站长要的。
  - 《哦！文姬》卡加 `.pick-card-feature`（`grid-column:1/-1; order:-1`）置顶并跨满两列；内部 `.pick-poster-row-feature` 改为 `flex-column`，剧照 16:9 横向铺满（桌面实测 1090px 宽），片名 / 简介 / 购买按钮 / 红字 / 注记全部落到图下方。
  - 五部剧集卡保持两栏不变，相邻卡不再被撑高；桌面 1280 下 `sw=iw=1280`，手机 390 下 `sw=iw=390` 无溢出。
  - 校验新增置顶跨栏 class、图上文下 DOM 顺序、两条 CSS 规则断言 + 3 组故障注入，106 → **109/109**；真实文件去掉 feature class 判红 1 条，恢复全绿。

## 2026-11-22 · 推荐区二级菜单、K-pop/游戏占位与卡片排版优化

- `32e745f` — 站长给了 5 张截图：① 首卡被右侧电影卡撑出一大块空白；② 要在**四语**「站长推荐」下做二级菜单「看韩剧 / 听K-pop / 玩游戏」；③ 手机端先不做，「不然布局会很乱」；④ 标题下「看韩剧」位置要对应二级菜单；⑤ 占位写「正在开发中，请等待站长写入数据」。
  - **排版**：电影卡从整幅横图改成和剧集卡相同的「图 + 文」两栏（`.pick-poster-row` + `.pick-figure-still`，16:9 不变）。六张卡实测高度从「671 / 380」变成 412 / 412、420 / 420、466 / 466，首卡底部空白从 325px 降到 95px，肉眼看不再是一大片空地。
  - **菜单**：`.nav-dropdown` 悬停 / 键盘聚焦展开，默认 `display:none`；三项四语手写文案，锚点 `#picks` / `#picks-kpop` / `#picks-games`。≤720px 时整条 `.site-nav` 隐藏，手机端天然没有下拉，实测 390px `nav=none`、`scrollWidth=390`。
  - **对应与占位**：标题下 `.picks-subhead` 写「看韩剧」（与菜单第一项同一标签）；`#picks-kpop` / `#picks-games` 两块虚线占位标注「正在开发中，请等待站长写入数据」，K-pop / 游戏标题复用菜单标签，保证下拉与页面一一对应。
  - **机器强制**：新增 `NAV_SUB` / `COMING_NOTE` / `NAV_SUB_HREFS`，逐页断言三项顺序、锚点、标题分类、两处标签与占位注记；CSS 断言默认收起 + hover 展开 + 电影图 16:9；中文源断言两栏结构与占位锚点。新增 6 组故障注入（菜单死链、日文分类回退中文、韩文注记删除、中文游戏锚点删除、菜单默认展开、电影卡回退），100 → **106/106**。
  - **验证**：真实文件把 en 菜单 kpop 改成 `#picks-dead` → 精准判红 1 条，恢复全绿；CDP 截图核对 zh 菜单展开三项、en 首卡排版与两块占位、ko 390px 无导航下拉无溢出；四语 × 320/360/390/414 共 16 项 `overflow=0`。
  - **记账依据**：README 更新推荐区口径与注入计数；PITFALLS 新增第 29 条。

## 2026-11-22 · 撤销推荐区韩国音乐占位卡

- `9db3f54` — 站长：「韩国音乐那个专区撤了，删一行代码」。中文源里其实是一个 4 行 `<article class="pick-card pick-card-soon">`（标签 + 占位句），删掉卡片后还有三语字典里的 6 个 `picks.music.*` 键、两条废弃 CSS 规则和对应的校验断言要一起清，不是真的一行。
  - **改了什么**：中文源删掉音乐卡；`assets/i18n.js` 删 en/jp/ko 的 `picks.music.label` / `picks.music.soon` 各 2 键；`assets/styles.css` 删 `.pick-card-soon` / `.pick-placeholder`；`build-i18n.mjs` 重建三语页（每语 126 节点，原 128）。推荐区现在只有 6 张影视卡，末卡是《大长今》，无空位。
  - **机器强制**：`MUSIC_SOON` 常量改为 `MUSIC_FORBIDDEN`（类名 + 4 语占位文案共 8 个标记），中文源与三语页都断言音乐专区不得回退；删掉旧的「音乐占位句中文残留」注入（已失效），新增「中文源重新塞回音乐卡」「英文页重新塞回占位标记」「整个 picks 区被删」三组注入。故障注入 **99 → 100/100**。
  - **验证**：真实文件把音乐卡塞回中文源 → 判红 8 条（5 条音乐专区回退 + 三条语言字典键集失配），恢复全绿；CDP 四语 × 320/360/390/414 共 16 项 `overflow=0`，截图确认推荐区末卡后干净收尾、音乐卡不残留。
  - **记账依据**：README 更新推荐区口径与注入计数；PITFALLS 新增第 28 条。

## 2026-11-22 · 外文剧集卡补挂订阅制渠道（AFF 原样保留）

- `406950b` — 站长质疑上一轮的取舍：「其余外文区（含韩区全部五部）只有订阅制（Netflix / TVING / Viki / Kocowa），既然能买正版，为什么不挂？」。这条质疑成立：上一轮我用的是**自己定的「只挂单片可租买」口径**，把订阅制整体排除在主按钮之外，并不是站长定的规则。站长随后拍板两件事：**不要删除 AFF**，订阅制有就**加在 AFF 上面那个按钮的位置**；并且**按区严格区分**，不统一列平台名。
  - **判断修正**：主按钮的语义是「点进去就能看这一部」，订阅平台给不出「买断」承诺，所以订阅不做主按钮、改用**虚线次级按钮**（`.pick-link-sub`），文案标明 `subscription` / `定額制` / `정액제`；位置固定在租买按钮与红字 AFF **之上**，AFF 一个都不删、不挪、不降级。
  - **实查（JustWatch GraphQL，`apis.justwatch.com/graphql`，country = US / JP / KR，2026-11-22 取数）**：en《无理的前进》Kocowa（Prime 频道）、`The Heirs`/`My Love from the Star`/`Jewel in the Palace` 挂 Rakuten Viki 剧集页；jp《星から来たあなた》《相続者たち》《宮廷女官チャングムの誓い》挂 U-NEXT；ko《닥터 차정숙》《별에서 온 그대》《대장금》挂 TVING、《발칙하게 고고》挂 wavve、《상속자들》挂 왓챠。**查不到就不挂**：美/日《车贞淑医生》只有 Netflix、《无理的前进》日区无条目、《哦！文姬》日/韩区只有 Apple TV / YouTube 租买 → 一张卡都不加订阅按钮，宁缺勿造死链。
  - **Netflix 的边界**：订阅按钮一律不挂 `netflix.com` 直链（Netflix 的入口就是那条红字 AFF，四页「禁 netflix.com」的站规不动）；该区只有 Netflix 时干脆不加按钮。中文四页也不挂——TVING / Viki / U-NEXT / wavve 在中国大陆均不可用。
  - **链接复核**：12 条链接逐条 curl，TVING / wavve / U-NEXT / Viki 均 200；`watcha.com` 返回 451（非韩区地域封锁，韩区正常）、`watch.amazon.com` 302 落地 `amazon.com/gp/video/detail/B0B67G9KTW` 200，都不算死链。
  - **机器强制**：`verify-i18n.mjs` 新增 `DRAMA_SUB`（12 条链接 + 逐语文案）与 `SUB_DOMAINS` 前缀白名单；断言「有渠道必须有且仅有一条订阅按钮」「链接必须以表内地址开头并在白名单内」「订阅按钮必须排在 featured 与红字之前」「无渠道区禁挂」「中文源禁挂外区订阅」；新增 5 组故障注入（Viki 链接漂移 / U-NEXT 指向 Netflix / TVING 按钮重复 / 塞进 Netflix 独家卡 / 被挤到购买按钮下面），94 → **99/99**。
  - **验证**：`build-i18n.mjs` 重建三语（每语 128 节点）；真实文件把 jp 的 U-NEXT 换成 netflix 直链 → 判红 5 条（node out of sync + 两处 Netflix 链接 + 订阅链接漂移 + 白名单外），恢复后全绿；CDP 四页 × 320/360/390/414 共 16 项 `overflow=0`；截图肉眼核对 en `The Heirs`（Viki → Prime 买断 → 红字）、jp `星から来たあなた`（U-NEXT → Amazon 租买 → 红字）、ko 首卡（TVING → 红字）三处顺序与文案。
  - **记账依据**：README 新增「订阅制渠道也要挂，但只挂查得到的」长期规则；PITFALLS 新增第 27 条。

## 2026-11-22 · 站长推荐按时间线新增五部韩剧

- `d35e71e` — 站长：「我自己没看过的，就不推了。按时间线去记载吧，以后也是，年份越近，越靠前」+ 四个 ncat 链接与「医生车智淑」，要求先推这几部；ncat 有 CDN 质询（四个链接全打不开），改用无头浏览器执行 JS 过验证，读出四部片名（59002 无理的前进 / 21689 来自星星的你 / 35549 继承者们 / 34776 大长今），第五部「医生车智淑」按标准译名《车贞淑医生》（2023 JTBC，严正花、金炳哲）另查维基/百度百科确认。
  - **时间线**：车贞淑医生 2023 → 哦！文姬 2020 → 无理的前进 2015 → 来自星星的你 2013 → 继承者们 2013 → 大长今 2003。五部剧竖版海报 + 四语本地化（人工撰写，非机翻），本地 `assets/*-poster.jpg`（TMDB / MBC 官方页）；`.pick-image-poster` 保留 2:3 原始比例，≤420px 上下堆叠。
  - **按区实查**（五组并行，均用原名+导演+主演确认非同名撞片）：车贞淑医生三区无租买（仅 Netflix/TVING 订阅）；无理的前进三区无租买（Kocowa 订阅）；来自星星的你仅日区 Amazon JP 租 ¥3,080/买 ¥9,240 + FOD；继承者们美区 Amazon 买断 $15.99、日区 Amazon JP 租 ¥4,400；大长今三区无租买（Viki）。按规则：中文五部挂港区 aff；en 继承者们挂美区 Amazon、jp 星你/继承者们挂日区 Amazon；其余外文区只有红字 AFF 入口，无主按钮；四页零 Netflix 链接、零盗版域名。
  - **机器强制**：`verify-i18n.mjs` 新增 `DRAMA_SLUGS / DRAMA_IMAGE / DRAMA_YEAR / DRAMA_PRIMARY / DRAMA_NOTE` 与三区 Amazon 链接常量；中文源校验五部齐全 + 年份倒序顺序 + 海报引用 + 港区 aff 按钮 + 红字原文；四语校验字段齐全 + 红字本地化 + 按区按钮 + 无渠道区禁按钮；新增 16 组故障注入（时间线倒序、卡片删除、海报引用/文件删除、年份漂移、无渠道区加按钮、红字回退中文、三处购买链接改错、中文源塞 Netflix 链接、aff 入口删除、中文 aff 按钮删除、imageAlt 机翻、竖版比例断言删除），79 → **94/94**。真实文件把英文继承者们按钮改回 aff → 判红 2 条；删掉中文第二部剧的 aff 按钮 → 判红 1 条；恢复后全绿。
  - **验证**：build 128 节点 / 17 属性；CDP 四语 × 320/360/390/414 共 16 项 `overflow=0`；CDP 截图肉眼核对手机端竖版海报完整、文字无溢出。
  - **记账依据**：README 新增「按时间线排列」「剧集购买按区实查」两条长期规则；PITFALLS 新增第 26 条。

## 2026-11-22 · SEO 长尾改造（A+C+D）

- `25a1330` — 站长：「有记载，但是很差，看看 seo 怎么做，你先给我一些关键词，我来决定吧」→ 给出 A 品牌 / B 主题 / C 猫与善意 / D 影视四组，站长选「按你的推荐执行」（A+C+D），并提到双休购进了 AI、此站若也能进更好（AI 摘要不稳定，本站在站内只把结构化数据做扎实，不承诺必进）。
  - **title / description**：中文「哈韩的一个理由｜为什么喜欢韩国：猫、善意与《哦！文姬》」；en `Why I Like Korea: Cats, Kindness and K-pop | One Good Reason`；jp「韓国が好きな理由｜猫と善意、K-POPと映画「オ！ムニ」」；ko「한국을 좋아하는 이유｜고양이와 선의, K-POP, 영화 「오 문희」」。四语 description 关键词前置、各自本地化，旧文艺 title 一律禁回退。
  - **JSON-LD**：每语一段 `WebSite`，`inLanguage` = `zh-CN/en/ja/ko`，`url` 指向各自页面，`keywords` 用当地语言；`sitemap.xml`（四语 + hreflang + x-default）、`robots.txt`（指向 sitemap）、四页 head 的 `<link rel="sitemap">` 新增。
  - **机器强制**：`verify-i18n.mjs` 新增 `SEO_TITLE_KEYWORD / SEO_DESC_KEYWORD / SEO_STALE_TITLE / SEO_LD_LANG / SEO_SITEMAP_URLS / SEO_HREFLANG`；`extractTitle / extractJsonLd` 解析；state 纳入 sitemap/robots 文本；新增 11 组故障注入（title 回退、描述去词、日文 title 去词、韩文 JSON-LD 语言错、英文 JSON-LD url 错、中文 JSON-LD 删除、英文 sitemap link 删、sitemap 缺 ko / 缺 x-default、robots 丢 sitemap、sitemap 删除），68 → **79/79**。真实文件删掉 sitemap 的 ko loc → 判红 1 条，恢复后全绿。
  - **验证**：build 98 节点 / 12 属性；CDP 四语 × 320/360/390/414 共 16 项 `overflow=0`。
  - **记账依据**：PITFALLS 新增第 25 条（金句型 title 不利于检索 + 四语 JSON-LD 语言/地址必须逐语对应 + AI 摘要不可承诺）。

## 2026-11-22 · 三语红字提示改为本地化 AFF 入口

- `a13b74d` — 站长指出其他语言按钮下方那条红字「还在机翻」，要求统一替换为「中国大陆用户请点击这里访问 Netflix」，每个语言单独翻译，替掉原来的红色加粗提示语。
  - **改了什么**：en `Viewers in mainland China: click here to access Netflix.`；jp `中国大陸からご覧になる場合は、こちらから Netflix にアクセスできます。`；ko `중국 본토 시청자는 여기를 눌러 Netflix에 접속하세요.`。三语的「这里 / click here / こちら / 여기」都指向 `https://nfshare.cn/?sid=5rfpUarUEd`（站长额外增加的 AFF 入口），**不是 Netflix 官网链接**；中文源红字原文不动，四语主按钮不动，四页仍禁 `netflix.com` 链接。
  - **机器强制**：`PICKS_ACTIONS_EXPECT[lang].note` 改为逐语整段锁定（含 aff 链接）；主按钮校验从「整段 actions 不得含 aff」改成**只取 featured 按钮的 href** 比对，aff 允许出现在外文红字、但禁止当主按钮；新增 2 组故障注入（英文红字链接去掉邀请码 / 日文红字回退旧机翻），66 → **68/68**。真实文件把英文红字链接的邀请码去掉 → 判红 2 条（`node out of sync` + `note wording drift`），恢复后全绿。
  - **验证**：Pages 第 2 次轮询生效；线上 en/jp/ko 新红字各 1、旧机翻文案 0、`netflix.com` 链接 0，三语主按钮按区不变；CDP 四页 × 320/360/390/414 共 16 项 `overflow=0`。
  - **记账依据**：PITFALLS 新增第 24 条（机翻提示语逐语重写 + AFF 入口与 Netflix 官网链接区分 + featured href 校验范围）。

## 2026-11-22 · README 固化「按区实查」长期规则

- `eb8a5ea` — 站长确认上一轮做法：「以后都要这样去检查一次，这个规则写进 README，但备注，这只是站长额外增加的 AFF」。README「站长推荐」段新增长期规则：每新增或改动推荐片的正版引导，必须重新按**当地**实查租买渠道，先用原名 + 导演 + 主演确认同一部片（避免 `Oh! Baby` 同名撞片），再查 JustWatch 国家页 / Moviefone / iTunes API 等地区化来源，`YouTube Free` 不算租买，当地有渠道就挂当地官方页、中文港区 aff 单独保留、Netflix 只留红字不成链接；并按站长原话备注「这只是站长额外增加的 AFF」，非本站原有通用规则，但挂了就要挂对。
  - **本次纯文档**：不动页面代码；`verify-i18n.mjs` 复跑仍 `VERIFY OK` + `SELF-TEST 66/66`。

## 2026-11-22 · 美区 / 日区购买按钮改到当地真实可租买渠道

- `50b731e` — 站长追问「美区和日区建议优化一下，美区看看亚马逊那边，日本的话还是不行吗？奈飞也搜不到？」。复核时发现上一轮检索用的是同名印度电影 `Oh! Baby`，本片正确英文名是 **Oh! My Gran**（오! 문희，2020，罗文姬主演）。
  - **查证结论**：美区 Prime Video 可租 $2.99 / 买 $9.99（JustWatch 美区页 + Moviefone + `watch.amazon.com` 商品页）；日区 Netflix、Amazon Japan、YouTube 均无此片（JustWatch JP 搜索页显示日文名「オ！ムニ (字幕版)」），但 **Apple TV 日区可租 ¥550 / 买 ¥2,100**（iTunes Search API `trackId 1691528206` 确认）；韩区 YouTube 租买不变；中文港区 aff 不变。
  - **改了什么**：`assets/i18n.js` 英文主按钮 → `https://watch.amazon.com/detail?gti=amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72`，文案 `Rent or buy on Prime Video`；日文主按钮 → `https://itunes.apple.com/jp/movie/%E3%82%AA-%E3%83%A0%E3%83%8B-%E5%AD%97%E5%B9%95%E7%89%88/id1691528206?uo=4`，文案 `Apple TV でレンタル・購入する · 正版で応援しましょう`。邀请码只留中文源；四页红字 Netflix 提示、禁 Netflix 链接规则均不动；`en/jp/index.html` 由 `build-i18n.mjs` 重建。
  - **机器强制**：`verify-i18n.mjs` 新增 `PRIMARY_LINK`（aff / amazon / apple / youtube 四渠道总表），`PICKS_ACTIONS_EXPECT.primary` 从二值扩到四类，`PICKS_PRIMARY_LABEL` 锁新文案；跨区渠道、YouTube 域、aff/邀请码按区禁入。故障注入 65 → **66/66**。真实文件把英文页 Prime Video 链接改回 aff → 判红 4 条（`primary link missing` / `wrong-region primary link` / `aff forbidden` / 节点不同步），重建恢复后全绿。
  - **记账依据**：PITFALLS 新增第 23 条（同名片误检索 + YouTube 之外渠道复核 + Apple TV 商品页地区 404 干扰）。

## 2026-11-22 · 购买按钮按地区重设（zh/en/jp=aff、ko=YouTube）

- `2ae0f5c` — 站长终版规则：所有语言检查、不直译，只有中文按港区；英文按美区、日文按日区（YouTube 能租买推 YouTube，反之推 aff）；韩文按韩区（YouTube 可租买）。
  - **查证结论**：美区 YouTube 仅免费带广告、租买在 Amazon；日区无 YouTube 租买证据（疑似 Prime Video）；韩区官方 YouTube Movies 可租买。据此 zh=aff、en=aff、jp=aff、ko=YouTube。
  - **改了什么**：`assets/i18n.js` —— jp `picks.film.actions` 从「仅红字」新增 aff 按钮「このリンクから視聴権を取得（招待コード 5rfpUarUEd）」；ko 从 aff 改为 YouTube 按钮「YouTube에서 대여하거나 구매하기 · 정식 서비스로 응원해 주세요」，链接 `https://youtu.be/cflWf3XKeFI?si=pZ-WkU6w5wYkh4Wq`，撤掉 aff/邀请码。中文源不变（唯一保留港区口径）。`en/jp/ko/index.html` 由 `build-i18n.mjs` 重建。四页红字 Netflix 提示都不动。
  - **机器强制**：`scripts/verify-i18n.mjs` 把 `PICKS_ACTIONS_EXPECT` 从 `aff:bool` 升级为 `primary:'aff'|'youtube'`，新增 `PICKS_PRIMARY_LABEL` 逐语锁定按钮文案、`YOUTUBE_DOMAINS`/`FORBIDDEN_NETFLIX_LINK` 分区禁链，`FORBIDDEN_REGION_CALQUES` 加 `香港地区/香港地域`；故障注入 63 → **65/65**。真实文件把韩区按钮改回 aff → 精准判红两条，恢复后全绿。
  - **验证**：CDP 截图 `picks-jp-final.png` / `picks-ko-final.png`（及手机版）肉眼确认按钮与红字；`cdp-overflow.cjs` 四档宽度（320/360/390/414）溢出元素 0。
  - **记账依据**：PITFALLS 新增第 22 条（按区查 YouTube 租买 + YouTube Free≠租买 + 日文新增按钮后重测溢出）。

## 2026-11-22 · 外文页 aff 按钮去掉「港区」直译

- `ea093ee` — 站长截图指出英文页 aff 按钮写着 `Hong Kong, China: get access through this link`，是把中文的「中国香港地区」直译过去的。站长：英语直接链奈飞没错、挂 aff 也没错，只是不该直译港区。
  - **改了什么**：`assets/i18n.js` 的 en / ko `picks.film.actions` 文案去掉地区前缀——英文改为 `Get access through this link (invitation code 5rfpUarUEd)`，韩文改为 `이 링크로 이용권 구매 (초대 코드 5rfpUarUEd)`；aff 链接、邀请码、红字 Netflix 提示、按钮 class 全部不变。中文源「中国香港地区」是上轮拍板的原始口径、保留；日文页无 aff 按钮，不受影响。`en/index.html` / `ko/index.html` 由 `build-i18n.mjs` 重建。
  - **机器强制**：`scripts/verify-i18n.mjs` 新增 `FORBIDDEN_REGION_CALQUES`（`Hong Kong, China` / `중국 홍콩`），en/ko aff 分支逐页断言不得出现；新增 1 组故障注入，`SELF-TEST 62 → 63/63`。真实文件把 `Hong Kong, China` 塞回英文页 → 精准判红，恢复后全绿。
  - **验证**：`build-i18n.mjs` 重建三语页（每语 97 节点）；四页 actions 文案核对正确、en/ko/i18n 里禁词计数 0；CDP 截图 `picks-en-final.png` / `picks-en-final-mobile.png` 肉眼确认按钮文案与红字 Netflix 完整。
  - **诊断记录**：截图里英文页中英逐句对照是浏览器翻译插件叠加，不是页面 bug——`en/index.html` 的 CJK 仅导航「中文 / 日本語」与署名「新浪」三处。

## 2026-11-22 · 站长推荐链接改港区 aff 口径，日区不挂购买链接

- `86266b0` — 站长指令：韩国 YouTube 租买页只有韩国 IP 可用；中国大陆以后一律按港区算，港区 YouTube 搜不到也不能租买，所以 aff 邀请码链接继续保留。日区不挂链接，直接推荐奈飞。
  - **检索结论**：YouTube Movies 的《오!문희》租买页锁韩区 IP；美区 YouTube 只有「免费带广告」，租买在 Amazon（$2.99/$9.99）；日区、港区 JustWatch 无该片条目。不存在美/日/港的 YouTube 租买替代链接。`&gl=` 参数不改出口 IP，四地都返回同一韩区页面。
  - **改了什么**：`index.html` 三条独立按钮 key（youtube/netflix/cn）合并为一条整块 `picks.film.actions`；zh/en/ko 的片段含 aff 链接（港区口径文案 + 邀请码 5rfpUarUEd）+ 红字 Netflix 原文案；jp 片段只有红字 Netflix 日文推荐、无任何 `<a>`。`assets/i18n.js` 三语字典同步。`scripts/verify-i18n.mjs` 新增 `PICKS_ACTIONS_EXPECT`（逐语 aff 有无 / 邀请码 / Netflix 文案）、`FORBIDDEN_PURCHASE_LINKS`（四页禁 youtu.be / youtube.com/watch / netflix.com）；`AFF_LINK_LANGS` 常量。README 计数 56 → 62；PITFALLS 新增第 20 条。
  - **为什么**：日区要「不挂链接」，而构建器是逐字复制中文源 href 的，三条独立 `<a>` 无法让单语去链接——合并成整块 HTML 片段后，各语可独立决定有没有按钮。
  - **验证**：`VERIFY OK` + `SELF-TEST 62/62`；真实文件给日区片段塞回 aff 链接，重建后精准判红两条（JP 不得挂购买链接 / 邀请码不得出现在日区），恢复后全绿。CDP 渲染截图确认：中文桌面/手机显示 aff 按钮 + 红字、YouTube 按钮消失；日区只有一行红字 Netflix、无任何按钮。

## 2026-11-22 · 推荐内容加预览图（长期规则）

- `072a6df` — 站长指出《哦！文姬》推荐卡没有预览图，要求「带图推是最好的，以后也遵循这个规则」。这条作为本站推荐区的**长期约定**：每条推荐都要有来自正版资料站的预览图，本地化引用，四语 alt + 来源说明齐全。
  - **选图**：盗版站素材一概不用。TMDB 有 Cloudflare 验证、Naver 搜索页是 JS 渲染，最终从 Letterboxd 影片页取到片方宣传剧照——罗文姬与李熙俊在废车场奔跑，正好对应「追查肇事逃逸」的剧情。原图 1200×675 / 386 KB，用 ffmpeg `-q:v 5` 压到 **174 KB**，存为 `assets/oh-my-gran-still.jpg`。
  - **改了什么**：`index.html` 电影卡在标签与片名之间插入 `<figure>`（图片 + 来源说明），四语 `alt` 与 `picks.film.imageCredit` 手写翻译；`assets/styles.css` 新增 `.pick-figure / .pick-image / .pick-image-credit`；`en/jp/ko/index.html` 由 `build-i18n.mjs` 重建（每语 98 节点 / 12 属性）。
  - **踩坑（见 PITFALLS 第 19 条）**：图片写了 `width="1200" height="675"` 但 CSS 漏了 `height:auto`，HTML 尺寸属性压过 `aspect-ratio`，CDP 实测渲染成 **441×675 竖长条**；补 `height:auto` 后为正确的 **441×248（16:9）**。已加机器断言防回退。
  - **校验**：`verify-i18n.mjs` VERIFY OK + **SELF-TEST 56/56**（53 + 3）；真实文件两次注入（删图片引用、删 `height:auto`）均精准判红、恢复后全绿。CDP 渲染确认 `naturalWidth=1200 / complete=true / renderedHeight=248`，桌面两栏对齐、手机 390px 文字与来源说明完整；320/360/390/414 四档 `overflowElements=0`。
  - **文档同步**：README 故障注入 53 → 56，写明「推荐必须带预览图」长期规则；PITFALLS 第 19 条。

## 2026-11-22 · 极窄屏（320px）横向溢出修复

- `678866b` — 站长问「手机端加了站长推荐会不会溢出」。量化审计结论：**推荐区块本身不溢出**（320/360/390/414 四档 `picks.right` 均等于视口宽度），但 320px 下页面整体有 **6px 横向溢出**，源头是**原有的**顶部语言切换器 `.lang-switch`（right=326），与本次新增无关。
  - **诊断坑**：第一版审计用 `window.innerWidth` 当屏幕宽度，320px 时它返回 326（layout viewport 被最宽内容撑开），于是误报「0 溢出」。改用 `documentElement.clientWidth`（320）后准确抓到 `.lang-switch` 与其内部 `한국어` 链接两处越界。见 PITFALLS 第 18 条。
  - **改了什么**：`assets/styles.css` 新增 `@media (max-width: 360px)`——header gap 12→8px、brand 15→14px、`.lang-switch a` 的 min-width 34→30px / padding 10→7px；只影响 ≤360px，360px 及以上视觉不变。`scripts/verify-i18n.mjs` 1e 段新增窄屏规则断言 + 1 组故障注入。
  - **验证**：`verify-i18n.mjs` VERIFY OK + **SELF-TEST 53/53**（52 + 1）；真实文件删掉 media block 后只报「narrow-viewport guard missing / lang switch not tightened」两条、退出码 1，恢复后全绿。CDP 四档重测：`innerWidth = scrollWidth = bodyScrollWidth = clientWidth`（320/360/390/414），`overflowElements = 0`。截图 `D:/WorkBuddy-Cache/shots/picks-mobile-check.png`。
  - **文档同步**：README 故障注入 52 → 53；PITFALLS 第 18 条「手机溢出要看 clientWidth，不是 innerWidth」。

## 2026-11-22 · 新增「站长推荐」区块（韩国影视 + 音乐占位）

- `b3003c1` — 站长指令：在「延伸阅读」旁边新增「站长推荐」，用来收集韩国歌曲与韩国电影（电视剧也算）。电影先推荐《哦！文姬》，但站长给的片源链接是盗版站，**不得挂出**；要引导读者去 Netflix 支持正版，中国大陆链接 `https://nfshare.cn/?sid=5rfpUarUEd` 的邀请码必须保留。音乐暂时占位，备注「此专区正在建设中，请稍安勿躁」。
  - **片名核对**：盗版站有浏览器校验，curl/WebFetch 只拿到验证页；用无头 Edge（缓存 profile 放 `D:/WorkBuddy-Cache/edge-profiles`）过校验后读到标题 `哦文姬`，再经搜索确认正式译名《哦！文姬》（原名 `오! 문희`，国际名 `Oh! My Gran`，2020 年韩国电影，罗文姬主演）。**该域名只用于确认片名，页面里 0 次出现。**
  - **改了什么**：`index.html` 导航新增 `#picks` 项，并在「延伸阅读」与「附页」之间插入 `<section id="picks">`——两栏卡片，左电影（标签、片名、一句剧情、Netflix 引导、大陆购买链接、不链接盗版的声明），右音乐占位；`assets/styles.css` 新增 `.picks-*` 样式并纳入 960px 断点单栏；`assets/i18n.js` 三语各补 11 个 `picks.*` 键 + `nav.picks`；`en/jp/ko/index.html` 由 `build-i18n.mjs` 重建（每语 97 节点）。
  - **没改什么**：延伸阅读四条、附页、四个理由、AdSense、语言切换器全部不动；不引用盗版站海报，不写资源站字样；`nfshare.cn` 邀请码 `5rfpUarUEd` 四页逐字保留。
  - **四语文案（手写、非机翻）**：zh《哦！文姬》/「此专区正在建设中，请稍安勿躁」；en `Oh! My Gran (2020)` / `This section is under construction. Please stay tuned.`；jp `『오! 문희』（Oh! My Gran）` / `このコーナーは準備中です。しばらくお待ちください。`；ko `『오! 문희』(Oh! My Gran)` / `이 코너는 준비 중입니다. 조금만 기다려 주세요.`。片名用原名或国际发行名，不自造译名。
  - **校验**：`build` 重建 → `verify` VERIFY OK（97 节点）+ **SELF-TEST 52/52**（原 47 + 5）；按项目硬性要求用真实文件注入盗版链接，确认只报「picks link missing」+「盗版站域名不得出现」两项、退出码 1，恢复后复跑全绿；四页 `ncat30` 计数 0、邀请码四页均在。
  - **肉眼验收**：CDP 无头 Edge 渲染校验 + 截图（缓存放 D 盘）——桌面两栏 `508.5px × 2`、手机 `354px` 单栏，中文与英文页均无溢出/截断，两条链接文字完整（`D:/WorkBuddy-Cache/shots/picks-{desktop,mobile,en-desktop}.png`）。
  - **文档同步**：README 故障注入计数 47 → 52 并补推荐区口径；PITFALLS 新增第 17 条「链接线索来自盗版站时，只取片名，不取链接」。

## 2026-11-22 · read4 标签「近例」改为「抖音」，三语统一 TikTok

- `c231dc5` — 站长截图指出延伸阅读第二条的标签「近例」含糊，要求改成「抖音」，其他语言也翻译，并强调「注意是 TikTok 不是 douyin，禁止机翻」。
  - **理解**：这不是逐字翻译，而是把含糊的时序标签换成平台名。中文写「抖音」，en/jp/ko 一律用该产品通行的国际名 `TikTok`，延续 `19b1330` 已统一的站内口径；不写 `Douyin` / `더우인` / `抖音（Douyin）` 这类拼音或机翻腔。
  - **改了什么**：`index.html` 的 `read4.tag` 近例 → 抖音；`assets/i18n.js` 的 en `Another` / jp `もう一本` / ko `또 하나` 一律改为 `TikTok`；`en/jp/ko/index.html` 由 `scripts/build-i18n.mjs` 重建；`scripts/verify-i18n.mjs` 新增 2c 段（中文源 + 三语字典 + 三张生成页共 7 处逐字断言，旧标签 `近例 / Another / もう一本 / 또 하나` 禁回退）+ 5 组故障注入。
  - **没改什么**：`read4.title` 四语标题本就写了 TikTok，不动；`v.douyin.com` 是原始分享的真实链接域名、属 URL 不是译文，不动；其余三条延伸阅读、四个理由、附页、AdSense 均不动。
  - **同步坑**：动手前本地落后远端 4 个提交（`69afbb7..00c724f`，含新增 `read4` 那条链接），先 `git fetch origin && git merge --ff-only origin/main` 快进再改，否则会在旧结构上动手。
  - **校验**：`build` 重建（每语 86 节点）；`verify` → `VERIFY OK` + `SELF-TEST 47/47`（原 42 + 5）；按项目硬性要求又用真实文件注入一次故障（把 `read4.tag` 改回「近例」），确认**仅新增断言判红**且退出码 1，恢复后复跑全绿；四页标签扫描 `抖音 / TikTok / TikTok / TikTok`，三语页 `Douyin|더우인|抖音` 计数均为 0。
  - **文档同步**：README 故障注入计数 35 → 47（此前漏同步），并补记 read4 标签口径。
  - **推送状态（已上线）**：`c231dc5`（代码）+ `9e4295b`（记账、故障计数 47）+ `1f9ca34`（403 诊断记账）三笔，在站长提供 fine-grained PAT 后推送成功（`00c724f..1f9ca34 main -> main`）。Pages 部署后线上核对：中文 `read4.tag` = `抖音`，en/jp/ko = `TikTok`（运行时 `assets/i18n.js` 三语同为 `TikTok`）；三语页 `Douyin|더우인|抖音` 计数 0，中文页「抖音」只出现在正文（符合中文口径）。此前导出的 `format-patch` 补丁作废，无需应用。
  - **403 排查结论（见 PITFALLS 第 16 条）**：本地原凭据 `x-access-token`（GitHub App 安装令牌）无本仓库写权限；GitHub 连接器同样 `403 Resource not accessible by integration`。`/repos/...` 返回的 `push: true` 反映的是**账号**权限而非**令牌**权限，不能作为令牌可写的依据。最终以 Repository access 含本站、Contents: Read and write 的 fine-grained PAT（`github_pat_` 开头）直连推送成功；推送时令牌只走命令行变量，不落盘、不写日志。

## 2026-11-21 18:05 · 延伸阅读新增一条同频视频链接（`9c2738a`）

- `9c2738a` — 站长给出一条抖音视频（「为了防止韩国人想不开，操碎了心」），要求把这条视频放上站。不写作者名、粉丝数与点赞数，只留标题与链接。
  - **落点**：放在「延伸阅读」章节、原分享下方，作为第二条链接（`read4`）。理由：它与站点「善意落在细节里 / 怎么对待最弱小的那一个」同频，但不是论据——「延伸阅读」本来就只挂公开链接、末尾已有「不核查、不背书、不作断言」的免责声明，自动覆盖新条目；塞进「缘起」会破坏原分享的单一叙事，塞进「四个理由」会变成论据，都不符合本站的内容边界。
  - **改了什么**：`index.html`（中文源）延伸阅读列表新增一个 `<li>`（标签 `近例`、标题「另一条抖音视频：为了防止韩国人想不开，操碎了心」、链接 `https://v.douyin.com/kDbYuYZROUU/`）；`assets/i18n.js` 的 en/jp/ko 各补 `read4.tag` / `read4.title` 两个键（译文按既有口径写 TikTok，不出现 Douyin / 抖音）；`en/jp/ko/index.html` 由 `scripts/build-i18n.mjs` 重建，不手改。
  - **没改什么**：作者、粉丝数、点赞数一概不写（站长明确不喜欢这些）；原分享、四条理由、点灯互动、附页全部不动；四语章节结构与视觉无变化。
  - **校验**：`node scripts/build-i18n.mjs` 重建成功（每语 86 节点）；`node scripts/verify-i18n.mjs` → `VERIFY OK · 86 translated nodes · 11 translated attributes · 4 languages`（原 84 节点 +2）且 `SELF-TEST 42/42 injected faults rejected`；四页 grep 新链接各 1 处；四页扫描确认无「两活宝 / 万赞 / 粉丝 / 关注」等作者与数据字样。
  - **推送状态**：已提交为 `9c2738a` 并推送上线；`00c724f` 为后续基线，本地已快进同步。

## 2026-11-17 22:56 · 接入 Google AdSense：元标记 + Auto Ads 全站挂载（`18dac5e`）

- `18dac5e` — 站长指令：把已验证的 AdSense 接到本站。唯一源页 `index.html` 的 `</head>` 前幂等插入 `<meta name="google-adsense-account" content="ca-pub-5270311938787209">` 与 `adsbygoogle.js`（pub-5270311938787209）两行；en/jp/ko 三语页由 `scripts/build-i18n.mjs` 重新生成（各 84 处翻译节点，标记随模板透传）。Auto Ads 为主机级开关，过审后四语页自动投放，无需逐页加广告单元。
  - **验证**：重建成功；`verify-i18n.mjs` VERIFY OK（84 nodes / 11 attributes / 4 languages）且 SELF-TEST 42/42 全数命中；四页 grep `adsbygoogle` 各 1 处。

## 2026-11-16 14:27 · 译文产品名统一为 TikTok（`19b1330`）

- `19b1330` — 站长指令：「抖音是 TikTok 不是 douyin」，检查机翻后修正 en/jp/ko 译文里的产品名；中文源页与原始链接域名不动。
  - **改了什么**：`assets/i18n.js` 共 12 处 —— en 的 `hero.sub` / `origin.badge` / `read1.title` / `meta.description`（`Douyin` → `TikTok`）；jp 的同一组（「抖音（Douyin）」「あの抖音」→ `TikTok`）；ko 的同一组（`더우인(Douyin)` / `그 더우인` → `TikTok`）。其中日文公共从句「ある抖音（Douyin）の投稿と、その裏にある四つの理由。」在 `hero.sub` 与 `meta.description` 各出现一次，一次替换两处。`en/jp/ko/index.html` 由 `scripts/build-i18n.mjs` 重建，每语页 4 处 `TikTok`。
  - **没改什么**：中文源 `index.html` 四处「抖音」原文（meta description / hero.sub / origin.badge / read1.title）一字未动；`https://v.douyin.com/ETkls6EwUXo/` 是那条原始分享的真实链接，href 与可读文字 `v.douyin.com` 全部保留（URL 不是译文）。
  - **机器强制**：`scripts/verify-i18n.mjs` 新增 2b 段断言 —— ① 中文源四处抖音原文逐条核对（`ZH_PRODUCT_COPY`）；② en/jp/ko 字典与生成页不得出现 `Douyin` / `더우인` / `抖音`（检查可见文本，排除 href 与 script）；③ 每语生成页必须出现 `TikTok`。配套 **5 组**故障注入（en/jp/ko 各自回退旧名、生成页删掉 TikTok、中文源被改掉），`SELF-TEST` 由 37/37 升到 **42/42** 全判红。README「译文口径」段落同步改为 `TikTok` 并写明 URL 例外。
  - **验收**：`node scripts/build-i18n.mjs` 三页重建成功；`node scripts/verify-i18n.mjs` 输出 `VERIFY OK · 84 translated nodes · 11 translated attributes · 4 languages` 且 `SELF-TEST 42/42 injected faults rejected`；三张生成页 grep 旧名（排除 URL）无残留。

## 2026-11-13 · 死链口径统一为 404（去掉 504 措辞）

- `1931a4e` — 站长指令：附页「同题公开报道存档 · 外部链接」核查说明里，人民网「已无法连接」与山西新闻网「返回错误（504 / 404）」口径不统一，统一改成「均已失效（返回 404）」，去掉 504 与无状态码的「已无法连接」两种说法。
  - **改了什么**：`index.html`（中文源）`archive.linksNote` 末句前一段改为「人民网与山西新闻网两条外链均已失效（返回 404）」；`assets/i18n.js` 的 en/jp/ko 三语 `archive.linksNote` 同步为「both…return 404 / いずれも切れており、404 を返します / 모두 끊겨 있으며 404를 반환한다」；`en/jp/ko/index.html` 由 `build-i18n.mjs` 重建；`scripts/verify-i18n.mjs` 新增「死链核查说明不得出现 504」断言（中文源 + 三张生成页）+ 一条「504 被加回」故障注入。
  - **为什么**：站长明确「统一口径为 404」，两条死链用同一状态码描述，不再混用 504 / 无码。徽章（`is-dead` 2、`is-live` 1）、href 指向本页、核查日期均不变。
  - **机器强制**：`verify-i18n.mjs` 新增 504 禁现断言 + 故障注入；`SELF-TEST` 由 36/36 升到 **37/37**，全部判红。

## 2026-11-13 · 附页失效外链统一口径

- `7f0d1a3` — 站长指令：附页「同题公开报道存档 · 外部链接」里前两条失效外链（人民网广东频道、山西新闻网，均 404/504）不再保留原死链，href 统一改为 `https://dujeongil-galaxy.github.io/why-i-like-korea/`；凤凰网仍可访问，保留。四语核查说明末句改为「前两条已失效的外链统一指向本页（why-i-like-korea）留存」。
  - **改了什么**：`index.html`（中文源）两条失效 `<a>` 的 `href`；`assets/i18n.js` 的 en/jp/ko 三语 `archive.linksNote`；`scripts/verify-i18n.mjs` 的 `ARCHIVE_LINKS` 常量前两项改为本页 URL，新增 `FORBIDDEN_DEAD_DOMAINS`（旧 `gd.people.com.cn` / `news.sxrb.com`）断言 + 一条「死链域名被加回」故障注入；`en/index.html` / `jp/index.html` / `ko/index.html` 由 `build-i18n.mjs` 重建（构建逐字复制中文源 href）。
  - **为什么**：原死链本身已是「这一页曾经存在过」的痕迹（附页主题），但 404/504 既打不开又误导；站长要求「失效的都是 404，统一口径本页」。`is-dead` 仍 2 个、`is-live` 仍 1 个，徽章与核查日期不变。
  - **机器强制**：`verify-i18n.mjs` 新增「旧死链域名不得复现」断言（中文源 + 三张生成页）；`SELF-TEST` 由 35/35 升到 **36/36**。

## 2026-11-13 · 日语版路径统一 ja→jp

- `351aa6d` — 站长指令：日语版的 `ja` 全部改成 `jp`，包括文件夹和网址。路径/文件夹/内部标识层与语言切换器已有的 **JP** 徽标统一，语言代码层保持 ISO。
  - **改了什么**：文件夹 `ja/` → `jp/`（git mv）；根页与四页的 hreflang 链接网址 `/why-i-like-korea/ja/` → `/jp/`；语言切换器 href `ja/`、`../ja/` → `jp/`、`../jp/`；`data-lang-link="ja"` → `"jp"`；`assets/i18n.js` 字典键 `ja:` → `jp:`；`scripts/build-i18n.mjs`（`LANGS`、`HTML_LANG`、新增 `LANG_ATTR = { jp: 'ja' }` 负责切换器 `<a lang>` 回填 ISO）与 `scripts/verify-i18n.mjs`（`LANGS` / `HTML_LANG` / `SHORT_LABELS` / `OWNER_MARKERS` / `AI_MARKERS` / 全部故障注入改键）同步；en/ko/jp 三页全部由脚本重新生成，不手改；README 网址表与文件树、PITFALLS 第 2 / 第 9 条同步。
  - **什么没改、为什么**：W3C 语言代码层不动——`<html lang="ja">`、`hreflang="ja"`、切换器 `<a lang="ja">` 仍按 ISO 639-1 用 `ja`（`jp` 不是合法语言代码，改了 hreflang 信号会失效），`styles.css` 的 `html[lang="ja"]` 字体栈选择器也依赖这一点。三层各管各的：视觉缩写 `JP` ／ 路径与内部标识 `jp` ／ W3C 语言代码 `ja`。
  - **旧网址**：`/ja/` 改名后为 404，不留 redirect stub（会违背「文件夹统一」的本意）；如有外链需要可后续在 Pages 层加跳转。
  - 校验：`node scripts/verify-i18n.mjs` → **VERIFY OK（84 译文节点 + 11 译文属性 + 四语）· SELF-TEST 35/35 注入故障全拒**。

## 2026-11-13 · 首版上线

- `0a1b003` — 首版：单页站点「哈韩，也要有一个理由」。
  - 内容结构：Hero / 缘起（一条抖音分享的引用卡）/ 四个理由（其中第 03 条「喜欢不是免检」是整页底线）/ 点灯互动 / 延伸阅读 / 页脚。
  - 内容边界：个人观点页，不引用未经核实的数据，不写全称判断；延伸阅读只列公开链接并明确声明不核查、不背书。
  - 技术：纯静态 HTML + CSS + JS，零依赖、零网络请求、零埋点；全部资源相对路径，适配 GitHub Pages 子路径。
  - 交互：滚动淡入（内容默认可见，只对首屏外元素做动画，并有 2.5s 兜底）、「留一盏灯」本地计数、「写下你的理由」卡片生成与复制（用户输入走 `textContent`）。
  - 部署：公开仓库 `dujeongil-galaxy/why-i-like-korea`，GitHub Pages 从 **main 分支 / 根目录** 发布。

### 首版已跑过的校验

- `node --check assets/app.js` 通过；脚本扫描 3 处资源引用、10 个 JS 取用的元素 id，缺失 0；5 个 `<section>` 标签配对。
- 无头浏览器渲染验收（桌面 1440px、长图、整页页脚）+ 真实 390px 设备模拟：
  - `docScrollWidth <= innerWidth`（390 / 390、1425 / 1440），无横向溢出；
  - 五个章节与深色页脚全部可见，无整块空白；
  - 点灯按钮：计数 1 → 2、灯亮、按钮文案变「再留一盏灯」；理由卡片生成与文本读取正常。
- 过程中修掉两处真问题，见 [PITFALLS.md](PITFALLS.md)。

## 2026-11-13 · 四语版本（中 / 英 / 日 / 韩）

- `b1ed072` — 新增英 / 日 / 韩三个独立语言页面，中文原文仍是唯一源文案，未删改。
  - 架构：`index.html`（唯一中文源 + `data-i18n` 钩子）→ `assets/i18n.js`（en/ja/ko 译文 + 四语属性 / 运行时文案）→ `scripts/build-i18n.mjs` 生成 `en|ja|ko/index.html`（完整静态译文，关掉 JS 也能读）→ `scripts/verify-i18n.mjs` 校验。
  - 每页独立 URL / `hreflang` / `canonical` / `og:url`；右上角切换器，当前语言高亮，窄屏换短标签；各语言字体栈与非中文标题字号单独适配。
  - 69 个译文节点 + 10 个属性文案；第 03 条「喜欢不是免检」四语一致保留；版式小标签在日/韩页也本地化，产品名与来源名保留原文。
  - 交互文案（点灯按钮、卡片默认文案、复制提示与后缀）四语本地化，`app.js` 按 `body[data-lang]` 取词。

### 四语版本已跑过的校验

- `node --check`（`i18n.js` / `app.js`）、`scripts/build-i18n.mjs`、`scripts/verify-i18n.mjs` 全通过：69 节点 / 10 属性 / 4 语 key 一致，**7/7 故意造错的自检全部判红**（漏 key、中文残留、错 lang、路径未加前缀、中文被删、属性漂移、切换器高亮错误）。
- CDP 逐语验收（1440 桌面 + 真实 390px 设备模拟）：四语 `lang` / `title` / 导航 / 正文 / placeholder / 按钮 / 卡片文案全部本地化；`docScrollWidth <= innerWidth` 无溢出；CSS 与字典均加载；日/韩无豆腐块乱码；点灯计数、灯亮、卡片生成在四语下均通过。
- 中文页视觉与首版保持一致（Hero / 插画 / 章节 / 页脚），仅新增语言切换器；header 元素数值实测无重叠（间距 20px）。
- 新踩的坑记进 [PITFALLS.md](PITFALLS.md) 第 4—6 条：生成脚本多补引号、截图像素错觉、中文只留一份的强制层。

## 2026-11-13 · 附页：一页差点找不到的旧报（四语）

- `17a4478` — 新增「附页」章节：一张站长本人提供的旧网页剪报，四语齐全，中文原文一字未删。（归属措辞后于本日更正，见文末。）
  - **落位**：放在「延伸阅读」之后、页脚之前，像夹在书末的一张剪报；「延伸阅读」末尾加一行站内链接引过去。刻意不塞进「四个理由」——它是一段记忆，不是论据。
  - **内容边界**：图片 `assets/clipping-hkcd.jpg` 原样保留（890×386 / 178 KB），标注来源、版权与可见范围（止于标题、无正文、无明确日期）；页面文字不复述标题、不评价事件、不核查细节、不背书、不代表立场，并写明「记得一件事，不等于替它下结论」。
  - 检索说明：香港商报那个具体页面已难检索，但同题报道在 2014-07-02/03 仍有公开存档（人民网广东频道、山西新闻网、凤凰网等），故把这三条可访问链接一并留在页面上，只作线索。
  - 四语：新增 12 个译文节点 + 1 个 `alt` 属性（累计 81 节点 / 11 属性）；图片四语共用、未翻译，各语 `alt` 与全部说明文字独立本地化。
  - 技术：新增 `.archive-*` 样式（图片卡、两栏说明、暗色模式下柔化白底截图、960px 以下改单栏）；两个脚本的 `ATTR_TARGETS` 支持 `alt`，属性匹配正则改为 `(^|\s)`，不再依赖属性书写顺序。

### 附页已跑过的校验

- `node --check`（`i18n.js` / `app.js` / 两个脚本）、`build-i18n.mjs`、`verify-i18n.mjs` 全通过：**81 节点 / 11 属性 / 4 语一致**，附页章节、边界声明、剪报图片与三条存档链接在四语里齐全；**14/14 故意造错全部判红**（原有 7 项 + 图片文件丢失、附页标题被删、中文边界声明被删、译页边界声明丢失、存档链接丢失、图片路径未加前缀、`alt` 未翻译）。
- CDP 四语 × 两种视口（1440 桌面 / 真实 390px 设备模拟）共 **8 例全绿**：剪报图 `naturalWidth×Height = 890×386` 加载成功、四语 `alt` 已本地化、CSS 加载、`docScrollWidth <= innerWidth`（1425/1440、390/390）、窄屏图片宽 328px 不溢出、三条链接齐全、teaser 指向 `#archive`、滚动并等待兜底后 `revealHidden = 0`。
- 桌面与移动端截图逐语肉眼验收：剪报图完整清晰、图注与边界声明可读、英/日/韩无豆腐块乱码、无重叠或异常留白；DOM 探针确认附页是 `main` 最后一节、页脚紧随其后。
- 新增两条踩坑记录：[PITFALLS.md](PITFALLS.md) 第 7—8 条（`\b` 正则误匹配 `data-i18n-*` 尾部；验收脚本在滚动前检查 reveal 会假红）。

## 2026-11-13 · 窄屏语言切换器短标签修正

- `54f7678` — 站长反馈：韩文页窄屏高亮显示繁体汉字「韓」不对，日语也该用 `JP` 而不是「日」。中文原文一字未删。
  - 四个页面共用的短标签由 `中 / EN / 日 / 韓` 改为 **`中 / EN / JP / KR`**：日/韩统一用两字母拉丁地区缩写，不再用单个汉字，也不再混简繁。桌面仍显示全名 `中文 / English / 日本語 / 한국어`，不受影响。
  - 技术层的 `lang` / `hreflang` 仍是 ISO 639-1 的 `zh / en / ja / ko`，与给人看的视觉缩写互不冲突；这一点写进了 [PITFALLS.md](PITFALLS.md) 第 9 条。
  - 顺带修可访问性缺陷：窄屏原先用 `.lang-long { display: none }` 隐藏全名，读屏只剩缩写可念。改为 1px + `clip: rect(...)` 视觉隐藏（全名仍在可访问性树里），短标签加 `aria-hidden="true"`，`.lang-switch a` 加 `position: relative` 承接定位。
  - `verify-i18n.mjs` 新增校验：四个短标签的值、`aria-hidden`、CSS 禁止 `display: none` 且必须有 `clip: rect(...)`，中文源页与三张生成页都查；新增 6 项对应故障注入（累计 20 项）。

### 短标签修正已跑过的校验

- `node --check`（`i18n.js` / `app.js` / 两个脚本）、`build-i18n.mjs`、`verify-i18n.mjs` 全通过：**81 节点 / 11 属性 / 4 语一致，20/20 故意造错全部判红**（新增 6 项：汉字回退、日文不是 JP、标签丢失、`aria-hidden` 缺失、`display:none` 回归、`clip` 被删）。
- CDP 四语 × 两种视口共 **8 例全绿**：四个短标签均为 `中/EN/JP/KR`、全名四语正确、`aria-hidden` 齐全、当前语言高亮正确；`docScrollWidth <= innerWidth`（1425/1440、390/390），切换器与品牌 `overlap < 0`，切换器右缘未超出 header；桌面 `shortDisplay=none / longWidth=23`，窄屏 `shortDisplay=inline / longWidth=1 / clip=rect(...)`。
- 窄屏 header 特写截图逐语肉眼验收：韩文页 `KR` 高亮、中文页「中」高亮，无「韓」「日」汉字残留，无裁切或重叠。

## 2026-11-13 · 附页归属更正 + 存档链接状态标记

- `8137b22` — 站长指出两处不对：附页把**他本人发来的截图**写成了「有人留下」「读者提供」；三条存档链接里前两条已失效，只有凤凰网还能看。
  - **归属更正**：中文引言改为「这张网页截图是站长给我的」，图注改为「站长提供的这张网页截图」；英 / 日 / 韩同步为 `the owner of this site` / `このサイトの持ち主` / `이 사이트의 주인`。Hero 里「有人给它留了一碗水」是修辞意象、不是归属，保留不动。README 与历史记录里的「读者提供」也一并更正。
  - **链接核查（2026-11-13 实测）**：人民网广东频道连接失败（`000`）、山西新闻网返回 `404`（站长遇到的是 `504`）、凤凰网 `200` 正常。三条链接全部保留，前两条标「已失效」（虚线灰徽章），凤凰网标「仍可访问」（橘色徽章）。
  - 新增核查说明：写明日期、两条链接的错误表现、仅凤凰网可阅读、「状态随时会变，此处只记录本次核查」、失效链接保留作线索。四语本地化。
  - **同步修正边界声明**：原写「同题报道仍可在几处存档里找到」已不成立，改为「曾在几处留有存档，链接与当前可访问状态都附在本页」，四语一致；不核查、不背书、不作论据的底线不变。
  - 新增 3 个可译节点（`archive.statusDead` / `statusLive` / `linksNote`，累计 84 节点 / 11 属性）；`.link-status` 徽章样式（虚线灰 / 橘色实心）与 `.archive-links-note`，链接行改 flex-wrap 以适配窄屏。

### 本次已跑过的校验

- `node --check`（`i18n.js` / `app.js` / 两个脚本）、`build-i18n.mjs`、`verify-i18n.mjs` 全通过：**84 节点 / 11 属性 / 四语一致，29/29 故意造错全部判红**（新增 9 项：中/英/日/韩归属匿名化回退、徽章被删、全标可访问、中文源页丢徽章、核查说明被删、边界声明回退成「仍可访问」）。
- 校验新增：`ANONYMOUS_MARKERS`（四语旧匿名措辞与「仍可访问」旧断言）在中文源页及三张生成页都不许出现；intro 与 caption 必须含各语归属词；`is-dead` 恰好 2 个、`is-live` 恰好 1 个；核查日期存在。
- CDP 四语 × 桌面 1440 + 真实 390px 共 **8 例全绿**：徽章数量 / 文案 / 可见性、三条 href、核查日期、归属词、`docScrollWidth <= innerWidth`（1425/1440、390/390）、无残留 `pending` 元素；桌面与窄屏截图逐语肉眼验收，徽章与说明无裁切、无重叠、日韩无豆腐块。
- 验收脚本自身踩了一次假红（导航后少等 1s、且把淡入过渡中间值当「隐藏」），按已验证时序修正；另修正 CDP `clip` 用文档坐标导致的空白截图，改整屏截图。两条记进 [PITFALLS.md](PITFALLS.md) 第 8 条补充与第 12 条，归属与链接失效的规则分别记在第 10、11 条。

## 2026-11-13 · 短标签体系收口：`中` → `CN`

- `4762c20` — 站长指出：既然是 `EN / JP / KR`，中文没道理还留一个汉字「中」。上一轮只修了被点名的日/韩，留了半套统一。
  - 中文源页短标签 `中` → `CN`，由 `build-i18n.mjs` 自动同步到 `en/` `ja/` `ko/`，四页统一为 **`CN / EN / JP / KR`**。桌面全名 `中文 / English / 日本語 / 한국어` 不变；技术层 `lang` / `hreflang` 仍按 ISO 639-1 用 `zh / en / ja / ko`，未改动。
  - `verify-i18n.mjs`：`SHORT_LABELS` 四个值全部改为拉丁缩写；新增 `SHORT_LABEL_PATTERN = /^[A-Z]{2}$/`，对中文源页与四张页面逐个断言「两大写拉丁字母」，防止以后任何一语回退成汉字或小写。故障注入新增 2 项（中文回退成「中」、中文写成小写 `cn`），累计 **31 项**；同步修正原有故障注入里的 `>中<` 字面量。
  - 文档：`README.md` 短标签说明与自检计数（29 → 31）更新；`PITFALLS.md` 第 9 条规则改为「四个一律拉丁、不留汉字例外」，新增第 13 条记「统一一套视觉体系时别留例外、也别把一致性问题包装成用户偏好选项」。

### 本次已跑过的校验

- `node --check`（`i18n.js` / `app.js` / 两个脚本）、`build-i18n.mjs`、`verify-i18n.mjs` 全通过：**84 节点 / 11 属性 / 四语一致，31/31 故意造错全部判红**；逐页扫描短标签均为 `CN / EN / JP / KR`。
- CDP 四语 × 桌面 1440 + 真实 390px 共 **8 例全绿**：四标签值与全名正确、`aria-hidden` 齐全、当前语言高亮正确；`docScrollWidth <= innerWidth`（1425/1440、390/390），品牌与切换器 `overlap < 0`，切换器右缘未超出 header；桌面 `shortDisplay=none / longWidth=23`，窄屏 `shortDisplay=inline / longWidth=1 / clip=rect(...)`。
- 窄屏 header 特写截图肉眼验收：中文页 `CN` 黑色胶囊高亮、韩文页 `KR` 高亮，四个标签全是拉丁字母，无「中 / 日 / 韓」残留，无裁切或重叠。

## 2026-11-13 · 附页归属去掉第一人称「我」，改为 AI

- `740e393` — 站长要求把「这张网页截图是站长给**我**的」里的「我」替换为 `AI`。上一轮虽然写清了来源，却用了第一人称：网页是 AI 写的、给访客看的，「我」既像站长自称又像网站自称，视角乱了。真实关系是**站长把截图交给了 AI**。
  - 中文引言改为「这张网页截图是**站长给 AI 的**」；英 / 日 / 韩同步为 `The owner of this site gave this screenshot to the AI` / `このサイトの持ち主が AI に渡したものです` / `이 사이트의 주인이 AI에게 건넨 것입니다`。三语译文写入 `assets/i18n.js`，由 `build-i18n.mjs` 从中文源页生成三张语言页。
  - 图注「站长提供的这张网页截图」及三语对应文案没有视角歧义，**保持不动**；不核查、不背书、不作论据的边界声明与链接状态标记也未改。
  - `verify-i18n.mjs` 新增 `AI_MARKERS`（四语 intro 必含）与 `FIRST_PERSON_MARKERS`（四语旧第一人称句一律不许回来），中文源页与三张生成页都查；同步更新 2 项旧故障注入的字面量，新增 4 项（中文回退「给我的」、英文删 `to the AI`、日 / 韩回退旧句），累计 **35 项**。
  - 文档：`README.md` 归属说明与自检计数（31 → 35）更新；`PITFALLS.md` 第 10 条规则改为「归属要写清谁 → 谁」，新增第 14 条「网页文案里的『我』不是站长」。

### 本次已跑过的校验

- `node --check`（`i18n.js` / `app.js` / 两个脚本）、`build-i18n.mjs`、`verify-i18n.mjs` 全通过：**84 节点 / 11 属性 / 四语一致，35/35 故意造错全部判红**；四页 intro 逐字扫描均含各语 AI 标记。
- CDP 四语 × 桌面 1440 + 真实 390px 共 **8 例全绿**：intro 含 AI 与站长词、caption 含站长词、无旧第一人称串、无残留 `pending`、`docScrollWidth <= innerWidth`（1425/1440、390/390）、intro 未被右边缘裁切、剪报图片加载成功。
- 截图逐语肉眼验收：中文「站长给 AI 的」中英间距自然，英文长句换行无裁切，剪报图、图注与状态徽章完好，无重叠或异常留白。
