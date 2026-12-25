> **CI 推送规则（2026-12-07 新增，长期有效）**：每次推送前必须先在本地跑一遍全量校验、确认所有 CI 检查项全绿，全绿才准推送；禁止推完再补验、等 CI 红了再修——「推完才出问题」会不断触发邮件告警。README 改动也要四语同步后再推。

# README 细则：内容边界与推荐规则

> 本文归档 README.md「内容边界（重要）」段落全文，以及文件结构里校验脚本的完整说明。README.md 只留摘要与本页链接，明细不在首页堆砌。

## 内容边界（重要）

- 本站是**个人观点页**，不引用未经核实的数据，不写「某国人都如何」这类全称判断，也不代表任何机构。
- 「延伸阅读」只列公开可访问的链接（原抖音分享、话题文章、一篇关于韩国猫岛计划的报道），仅作线索；本站不对其中的事实、数据与时效性作核查或背书。
- 「站长推荐」收集韩国电影 / 剧集 / 音乐。**导航二级菜单**（2026-11-22）：四语的「站长推荐」下面挂「看韩剧 / 听K-pop / 玩游戏」三项，分别指向 `#picks` / `#picks-kpop` / `#picks-games`；标题下的分类名与菜单第一项一一对应。**只在桌面显示**（≤720px 整条导航隐藏），站长明确要求手机端先不做。K-pop 与游戏目前只是**占位**，写「正在开发中，请等待站长写入数据」，等站长填数据。**音乐区**（2026-11-22 新增）：当前只有一张卡——任昌丁 & 金昌烈《请开门》(문을 여시오, 2013) MV，使用标准两栏布局（与剧集卡完全同款，锁死排版规则），左竖版 MV 缩略图（`assets/door-mv-thumb.jpg`）、右文字区。**按区挂链接**：中文页主按钮挂 QQ 音乐 MV（`https://y.qq.com/n/m/detail/mv/index.html?vid=f0015hf64je`，大陆专用），外文三页主按钮挂 YouTube MV（`https://youtu.be/GQ53MTOVS04`，其他地区）；中文页 ytnote 改为纯文字提示（无链接，遵守「中文源禁 YouTube 直链」红线），外文页 ytnote 保留 YouTube 链接。六张影视卡仍在**原有两列网格**里（不跨列、不置顶、不独占）：《哦！文姬》与五部剧集**完全同款**：标准两栏、左边竖版海报、右边片名 / 简介 / 购买按钮 / 注记，卡片尺寸一致，无任何特殊布局。片名线索即使来自盗版站，页面也**只写片名、绝不挂该链接**。**主购买按钮按地区定**（2026-11-22 复核版）：
  - **中文（港区）**：aff 邀请码链接 `https://nfshare.cn/?sid=5rfpUarUEd`，文案「中国香港地区：通过此链接开通（邀请码 5rfpUarUEd）」——**港区口径只有中文能写**。
  - **英文（美区）**：Prime Video 可租可买 → 主按钮挂 `https://watch.amazon.com/detail?gti=amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72`，文案「Rent or buy on Prime Video」；副按钮挂 YouTube Movies 租买 `https://youtu.be/cflWf3XKeFI?si=pZ-WkU6w5wYkh4Wq`，文案「Rent or buy on YouTube」（2026-11-25：原挂的免费带广告版 `watch?v=Ck9onnQBStU` 已下架成死链，YouTube 现存版本只能租买，两个链接并列挂）。
  - **日文（日区）**：Netflix / Amazon Japan 均无此片；原 Apple TV 日区商品页 `id1691528206` 实测 404（2026-11-25 移除，勿回挂）→ 改挂 YouTube Movies《오! 문희》日区租买 `https://youtu.be/cflWf3XKeFI?si=pZ-WkU6w5wYkh4Wq`，文案「YouTube でレンタル・購入する · 正版で応援しましょう」。
  - **韩文（韩区）**：YouTube 可租借买断 → 主按钮挂 `https://youtu.be/cflWf3XKeFI?si=pZ-WkU6w5wYkh4Wq`。**三个外文主按钮都不挂 aff / 邀请码**。
  - **按钮下方的红色加粗提示**（2026-11-22 站长指令）：中文页保留原文「到 Netflix 搜索片名观看 · 请支持正版」；**英 / 日 / 韩三语各自本地化**为「中国大陆用户请点击**这里**访问 Netflix」——en `Viewers in mainland China: click here to access Netflix.`、jp `中国大陸からご覧になる場合は、こちらから Netflix にアクセスできます。`、ko `중국 본토 시청자는 여기를 눌러 Netflix에 접속하세요.`。其中「这里 / click here / こちら / 여기」都是指向 `https://nfshare.cn/?sid=5rfpUarUEd` 的链接（站长额外增加的 AFF 入口），**不是 Netflix 官网链接**。四页仍一律禁 `netflix.com` 链接与盗版链接；港区口径不得直译进外文（`Hong Kong, China` / `중국 홍콩` / `香港地区` 一律禁）。
- **购买引导以后都要按区实查一次**（站长 2026-11-22 追加的长期规则）：每新增或改动一条推荐片的正版引导，都必须**重新查一遍当地真实的租买渠道**，不沿用旧结论、不给所有语言套同一口径。顺序：① 先用**原名 + 导演 + 主演**确认是同一部片（避免像 `Oh! Baby` 那种同名撞片，本片真名是 `Oh! My Gran` / `오! 문희`）；② 再查 JustWatch 对应国家页、Moviefone where-to-watch、iTunes Search API（日区）等**地区化**来源；③ `YouTube Free`（免费带广告）**不算**租买；④ 当地有可租买渠道就挂当地官方商品页，中文港区 aff 单独保留，Netflix 只留红字提示、不许把 `netflix.com` 做成链接（外文的红字里「这里」是 AFF 入口）。
  - **备注：这只是站长额外增加的 AFF**（推广 / 邀请码引导），不是本站原有栏目的通用规则；但既然挂了，就必须按实查结果挂对、挂到当地，不能想当然。
- **推荐必须带预览图**（站长 2026-11-22 定下的长期规则）：每条推荐都要有一张来自正版资料站的剧照 / 海报，下载到 `assets/` 本地引用，四语 alt + 来源说明齐全；不用盗版站素材，不挂外链图片。六张卡各用本地竖版海报（首部影片为 `assets/oh-my-gran-poster.jpg`，1010×1440，300 KB，GoldPoster 收录的官方宣传海报）。`verify-i18n.mjs` 对盗版域名、两条链接、四语推荐文案、图片引用/alt/来源说明、海报两栏布局均有断言 + 8 组故障注入。
- **推荐按时间线排列**（站长 2026-11-22 追加的长期规则）：「以后也是，年份越近，越靠前」——推荐区按作品年份倒序排列，新片在前、老片在后。当前顺序：《车贞淑医生》2023 → 《哦！文姬》2020 → 《无理的前进》2015 → 《来自星星的你》2013 → 《继承者们》2013 → 《大长今》2003。剧集卡片用竖版海报（2:3 / 3:4），`.pick-image-poster` 保留原始比例，≤420px 时海报与文字改为上下堆叠。海报来自 TMDB / MBC 官方页，本地存放在 `assets/*-poster.jpg`。
- **剧集购买按钮按区实查结果挂**（2026-11-22）：中文五部统一挂港区 aff 邀请码；外文只有在当地查到可租买时才挂主按钮——en《继承者们》挂美区 Amazon 买断页、jp《来自星星的你》《继承者们》挂日区 Amazon 租买页；其余外文区（含韩区全部五部）查无租买渠道，只有本地化的红字 AFF 入口，不挂任何购买按钮。`verify-i18n.mjs` 对五部剧的四语字段、年份顺序、海报引用、按区按钮、无渠道区禁按钮均有断言 + 20 组故障注入。
- **订阅制渠道也要挂，但只挂查得到的**（2026-11-22 站长追问「只有订阅制，既然能买正版，为什么不挂」）：订阅当然算正版，所以**按区实查到的持牌订阅平台要挂出来**，形式是卡内**虚线边框的订阅按钮**（`.pick-link-sub`），位置固定在租买按钮与红字 AFF **之上**，文案必须标明订阅属性（`subscription` / `定額制` / `정액제`），不冒充买断。
  - **AFF 入口一律保留**：不删、不挪、不降级；订阅按钮只是加在它上面一行。
  - **只挂非 Netflix 平台**：Netflix 的入口就是那条红字 AFF，四页仍禁 `netflix.com` 直链。
  - **查不到就不挂**：该区只有 Netflix（如《车贞淑医生》美区 / 日区）或查无订阅渠道（如《无理的前进》日区、《哦！文姬》日 / 韩区）的卡片，一个订阅按钮都不挂，宁缺勿造死链。
  - 当前挂法：en《无理的前进》Kocowa（Prime 频道）、《来自星星的你》《继承者们》《大长今》Viki；jp《来自星星的你》《继承者们》《大长今》U-NEXT；ko《车贞淑医生》《来自星星的你》《大长今》TVING、《无理的前进》wavve、《继承者们》왓챠；中文四页不挂（这些平台在中国大陆均不可用）。
  - 取数方式：JustWatch GraphQL（`apis.justwatch.com/graphql`，`country=US/JP/KR`）逐区拉 `offers`，再逐条 curl 复核落地页状态码（Viki 剧集页从 episode 页里的 `/tv/NNNc-` 反查）。`verify-i18n.mjs` 以 `DRAMA_SUB` 锁定链接与文案、`SUB_DOMAINS` 白名单卡域名，并断言「订阅按钮必须在租买按钮与红字之上」「每卡仅一条」「无渠道区禁挂」「中文页禁挂外区订阅」。
- **附页的剪报是记忆存档，不是论据**：图片原样保留并标注来源，页面不复述其内容、不评价、不核查，也不把它算作任何一条理由；外部存档链接同样不核查、不背书。四语都写着「记得一件事，不等于替它下结论」。
- **专题报道（2026-11-25）**：`report/minty/` 是独立的**中文单页**，讲 Minty 的年龄风波，不属于四条理由，也不进 i18n 字典（预览期只写中文）。主站只在 K-pop 的 Minty 卡下挂一个 `.pick-report-link` 入口；按钮放在 `data-i18n` 之外，重建语言页不会覆盖它，也不会漏翻译。视频默认不加载，点击后才注入 `youtube-nocookie.com`。页面事实以原始报道为准（CJ E&amp;M 曾确认她没有递交《高等 Rapper 2》申请），不写未核实的「被 Mnet 除名」。
- 第 03 条四语一致地写明「喜欢不是免检」：喜欢一部分，同时保留自己的判断。这是整页的底线。
- 译文是人工撰写的自然表达，不是逐字直译；版式小标签（栏目名、理由小标题）在日/韩页也做了本地化，产品名（WorkBuddy / GitHub Pages / TikTok）与来源名保留原文。插画里纸箱上的 `CAT` 属于图案，不翻译。**抖音的国际产品名是 TikTok**：中文源页照写「抖音」，en/ja/ko 译文一律写 `TikTok`，不得回退成 `Douyin` / `더우인` / `抖音（Douyin）`；`v.douyin.com` 是那条原始分享的真实链接域名，属 URL 不是译文，保留不动。`scripts/verify-i18n.mjs` 有专门断言 + 故障注入防回退（站长 2026-11-16 指令）。延伸阅读第二条标签同样按此口径：中文「抖音」，en/ja/ko 一律 `TikTok`，不写 `Douyin` / `더우인`，也不回退成旧标签「近例 / Another / もう一本 / 또 하나」（站长 2026-11-22 指令）。

## 四语言按区查询流程（2026-12-24 站长定，长期有效）

> 核心红线：**禁止只查 Netflix 就交差**，禁止四语套同一口径；订阅按钮只挂非 Netflix 平台，Netflix 只留红字 AFF，四页禁 `netflix.com` 直链；查不到必须写明查过哪些渠道再说查不到。**只挂逐区实查核实的官方/合法渠道，绝不提供或链接盗版资源、磁力/种子/网盘分享，防止 DMCA 投诉**（`verify-i18n.mjs` 以链接白名单 + 盗版 token 双闸门锁死）。

1. **先确认同一部片**：用原名 + 导演 + 主演 + 年份 + 各区本地化片名核对（避免同名撞片，如 1998《The Interview》）。JustWatch GraphQL `popularTitles(country, filter:{searchQuery})` 拿全局 node ID（`tmNNNNN` / `tsNNNNN`），再用 `node(id:) { content(country, language) { title originalReleaseYear } offers(country, platform: WEB) { monetizationType package { clearName } standardWebURL } }` 对 **HK / US / JP / KR 四区逐区**拉 `FLATRATE / RENT / BUY / FREE`。
2. **中文（港区）**：保留 `https://nfshare.cn/?sid=5rfpUarUEd` AFF 入口；另查港区 Google Play / YouTube Movies（`gl=HK` 商品页）、Apple TV / iTunes（`lookup?id=&country=HK`）、JustWatch `HK` 与港区本地 OTT。有租买渠道才挂当地官方商品页；查无则不挂按钮，红字注明查过哪些渠道。
3. **英文（美区）**：逐个查 Prime Video / Amazon（`watch.amazon.com/detail?gti=`）、Apple TV（`itunes.apple.com/lookup` + `tv.apple.com/us/movie/...`）、YouTube Movies（oEmbed 作者须为 `YouTube Movies`，并与 Google Play 同 ID 交叉核对）、Google Play（`gl=US` 商品页须出现 Rent / Buy）；非 Netflix 订阅（如 Sony Pictures Core Amazon Channel）挂 `.pick-link-sub` 并标 `subscription`、位置在租买按钮与红字 AFF 之上。
4. **日文（日区）**：逐个查 Amazon Japan（`watch.amazon.co.jp` + JustWatch `JP`）、YouTube Movies、Apple TV 日区（`lookup&country=JP`），并单列非 Netflix 订阅（如 Sony Pictures Core Amazon チャンネル）。Amazon 站内搜索若被机器人校验拦截，以 JustWatch + 官方 GTI 商品页为准并在报告里写明。
5. **韩文（韩区）**：逐个查 YouTube、Google Play（`gl=KR`）、wavve、TVING、Watcha、Coupang Play、Apple TV 韩区与 JustWatch `KR`；无当地渠道就不挂按钮，逐条列明查过的渠道。若发行方明确放弃韩国正式上映（如《采访》Sony Pictures Korea 以「남북 관계를 고려했다」为由未在韩国开映），在韩文备注保留该事实与「韩国观众合法选择权」的说明，仍**不挂任何非官方渠道**。站长逐字指定的备注若含 `북한` 等 `FORBIDDEN_DPRK` 词，只对该精确段落豁免，其余位置禁令不动（见 PITFALLS §175）。
6. **落地与校验**：每条链接 curl / oEmbed / lookup 复核落地页与商品属性；四语更新 `index.html` + `assets/i18n.js` 后跑 `node scripts/build-i18n.mjs`、`node scripts/verify-i18n.mjs`（含按区断言与故障注入）与 `verify-readme-i18n.mjs` 全绿，同步 bump `sw.js` CACHE 版本与校验脚本 token，README 四语同步后再推。实查样例见《采访》卡（`b38bb75` 起按区重做，现行版本 `65a919f`）。

**查询接口避坑速查**（详见 [PITFALLS.md](PITFALLS.md) §173）：① 本机代理下 `itunes.apple.com/search` 对所有词都返回 0，改用 `lookup?id=<已知 ID>&country=<区>` 逐区判定，ID 从 JustWatch / 网页索引取；② `tv.apple.com/<country>/movie/...` 从本机代理一律 404，不能用 curl 状态码判死链，以 iTunes lookup + JustWatch + 索引页交叉核对；③ Google Play 商品页必须带 `gl=<区>`，否则按出口 IP 误判；④ YouTube 付费电影不出现在普通搜索里，用 `youtube.com/oembed` 确认作者 `YouTube Movies` 并与 Google Play 同 ID 交叉核对；⑤ `amazon.co.jp/s?k=...&i=instant-video` 会被机器人校验拦截，改以 JustWatch JP offers + `watch.amazon.co.jp/detail?gti=...` 商品页为准并在报告里写明。

## 校验脚本完整说明

scripts/verify-i18n.mjs       四语一致性 + 附页 + 切换器 + 链接状态 + 归属措辞 + 产品名/read4 标签 + 站长推荐按区主按钮（zh=aff、en=Prime Video、jp=YouTube、ko=YouTube）/三语本地化红字 AFF 入口/港区只中文/预览图/五部剧集时间线（年份倒序、按区购买、竖版海报、按区订阅渠道）/订阅按钮位置与域名白名单/音乐区按区通道（zh=QQ 音乐、外文=YouTube）+ 标准两栏结构 + 年份 2013 锁定/二级菜单三项锚点与标题分类对应/K-pop 游戏占位/六张卡统一标准两栏（竖版海报在左、文字在右，不得回退到特殊堆叠布局）/等高网格 + 海报撑满卡片高度 + 按钮贴底（不留底部空白） + SEO title/description 关键词 + 四语 JSON-LD + sitemap/robots + 极窄屏防溢出校验 + 122 项故障注入自检

## 记账明细（原文归档）

最近一笔：`de82c72`（2026-11-25）站长追问「YouTube 和 Apple TV 什么的，也核实没有吗？」——实查后：英文页原挂的 YouTube 免费带广告版 `Ck9onnQBStU` 已 UNPLAYABLE（死链），同片 YouTube Movies 租买版 `cflWf3XKeFI` 仍在（带 offerId、需付费），故英文页把副按钮换成「Rent or buy on YouTube」；日文页原 Apple TV `id1691528206` 已是 404 且 iTunes Search API 日区返回空（API 空≠无上架），改挂同一 YouTube 租买版为主按钮，`PICKS_ACTIONS_EXPECT.jp.primary` 由 `null` 改为 `youtube`、`PICKS_PRIMARY_LABEL.jp` 同步改文案、`LICENSED_SUB_EXTRA['en/film']` 换链接、`SUB_DOMAINS` 补 `https://youtu.be/`，两条以「日文页无渠道」为前提的故障注入改为「错区 Amazon / 港区 aff 上主按钮必判红」；`node scripts/build-i18n.mjs` + `node scripts/verify-i18n.mjs` 全绿（404 节点 / 63 属性 / 自检 247/247）。
上一笔：`ae20406`（2026-11-25）按站长「附页：影片档案，请放在加速器下方」把 `film.teaser` 从加速器小标题之前移到 `#picks-accelerators` 卡片网格之后（四语同步重生成），并把位置断言反转为「加速器网格之后、`#film-note` 之前」、四语各加一条同序断言，新增 2 条故障注入；`node scripts/build-i18n.mjs` + `node scripts/verify-i18n.mjs` 全绿（404 节点 / 63 属性 / 自检 247/247）。
上一笔：`dbd680e`（2026-11-25）按站长「中文找不到就推英文、尽可能补齐」补齐 10 处正版订阅（OnDemandKorea / FOD / wavve / TVING ×4 / Watcha / YouTube），并修掉 drama6 Netflix 与日文《哦！文姬》Apple TV 两条死链（自检 245/245）。
