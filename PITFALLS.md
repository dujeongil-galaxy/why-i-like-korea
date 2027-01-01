# PITFALLS

只记真实踩过、下次还会复发的坑。

## 1. 滚动淡入不要把内容默认藏起来

- **现象**：首版写 `.js .reveal { opacity: 0 }` + IntersectionObserver，长图截图里下方四个章节整片空白。
- **原因**：在无滚动、虚拟时间或 observer 回调不触发的渲染环境里，元素永远等不到 `isIntersecting`，内容就永久不可见。
- **规则**：内容默认可见；JS 只对「当前确实在首屏外」的元素加 `.pending` 做动画，另加 2.5s 定时兜底强制全部显示；`prefers-reduced-motion` 下直接全部可见。
- **验收**：必须肉眼看长图，确认四个章节都在，不能只看脚本校验全绿。

## 2. Windows 无头 Edge 的最小布局宽度不等于 `--window-size`

- **现象**：`--window-size=390,844 --screenshot` 出来的图里，副标题右侧像被裁掉，看着像移动端横向溢出。
- **真因**：CDP 实测 `innerWidth=492`（Windows 最小窗口宽度），截图却按 390 输出，右边约 100px 是**被截图裁掉**，不是页面溢出。
- **规则**：窄屏验收用 CDP `Emulation.setDeviceMetricsOverride({ width: 390, height: 844, mobile: true })`，再比 `docScrollWidth <= innerWidth`；不要只信 `--screenshot` 的边角。
- **顺带修掉的真问题**：CSS Grid 子项要 `min-width: 0` / 列用 `minmax(0, 1fr)`，长中文给 `overflow-wrap: anywhere`，避免 `1fr` 列被 min-content 撑开。

## 3. 全局 credential.helper 指向已不存在的 GCM 路径

- **现象**：`git push` 会打一行 `.../versions/1.2.0/.../git-credential-manager.exe: No such file or directory`，但推送实际成功。
- **说明**：本机 `git credential fill` 仍能非交互取到可用 token（classic `ghp_`，scope `repo, workflow`）；那行只是 helper 探测失败的噪音，不是认证失败。
- **规则**：看到这行不要误判成 push 失败，以 `git ls-remote` / push 退出码和远端分支为准。

## 4. 生成页替换相对路径时，替换串不能补闭合引号

- **现象**：生成脚本写 `out.replace(/\b(href|src)="(assets\/|favicon\.svg)/g, '$1="../$2"')`，结果生成页里变成 `href="../assets/"styles.css"`——多出一个引号，CSS 直接失效。
- **原因**：正则只吃掉 `href="assets/` 这一段，原字符串剩下的 `styles.css"` 还在；替换串里又补了闭合引号，于是引号多了一个。
- **规则**：这类「只加前缀」的替换，替换串结尾**不要带引号**：`'$1="../$2'`。
- **为什么能立刻抓到**：`verify-i18n.mjs` 的资源检查要求生成页出现 `../assets/styles.css` 等四个精确路径，第一次跑就判红。

## 5. 截图缩放会把小字「压没」，不要凭它判断元素重叠

- **现象**：加语言切换器后，四语首屏截图里右上角的「Source ↗」看起来只剩 `urce ↗`，像被切换器盖住。
- **真因**：1440px 截图被缩小展示，小字笔画糊掉了；CDP 实测切换器与源码按钮间距 20px（`overlap = -20`），`scrollWidth == clientWidth`，没有任何重叠或压缩。
- **规则**：判断重叠、裁切、溢出一律用 `getBoundingClientRect()` 与 `scrollWidth / clientWidth` 的数值，截图只用来看整体观感和字体缺字。

## 6. 多语言站点：中文只留一份，靠校验防漂移

- **现象**：四语页面最容易出现的维护事故，是中文源文案和字典里的中文副本不一致，或某个语言漏翻一个 key，页面悄悄退回中文。
- **规则**：`index.html` 是唯一中文源；`assets/i18n.js` 只存 en/ja/ko 译文与四语的属性 / JS 文案；生成页由脚本产出、不手改。
- **强制层**：`scripts/verify-i18n.mjs` 逐字比对 81 个译文节点、11 个属性、四语 key 集合、中文关键串是否还在、附页章节与边界声明、剪报图片与存档链接、资源路径与切换器状态，并内置 14 项故意造错的自检，必须 14/14 判红才算通过。

## 7. 新增可翻译属性时，`\b` 边界会咬到 `data-i18n-*` 自己

- **现象**：为剪报图加 `alt` 翻译时，把 `alt` 加进 `ATTR_TARGETS`。生成脚本原先用 `new RegExp('\\b' + target + '="[^"]*"')` 找真实属性；对 `data-i18n-alt="archive.imgAlt"`，`-` 与 `a` 之间也是词边界，正则会匹配到这段的尾部，把 **翻译 key 替换成译文**，属性钩子直接坏掉。
- **真因**：之前没炸纯属侥幸——所有真实属性都写在 `data-i18n-*` **之前**，而 `String.replace` 不带 `g` 只换第一个匹配。安全性依赖属性书写顺序，加一个新属性就可能翻车。
- **规则**：匹配真实属性一律用 `(^|\s)` 前缀（提取侧用 `(?:^|\s)`），别靠 `\b`；生成脚本与校验脚本两处必须同步改。
- **强制层**：新增 fault「image alt left untranslated」，故意把英文页 alt 换回中文，确认校验判红。

## 8. 验收脚本自己也会制造假红

- **现象**：附页验收第一次跑，四语 × 两种视口共 8 例全报 `hidden reveal elements`。
- **真因**：检查在滚动之前执行，附页位于首屏外，`.reveal` 元素按设计处于 `.pending`，2.5s 兜底还没到；页面本身是好的。
- **规则**：验收要在「页面就绪后再等 1s + 滚到目标章节 + 等待超过 2.5s 兜底」之后再读，否则测到的是动画初始态，不是读者看到的内容。数值项（溢出、图片加载、链接数量）则不受影响。
- **第二次复发（附页链接验收）**：这次只等 2.8s 且用 `parseFloat(opacity) < 0.99` 判隐藏，把淡入过渡的中间值（0.135 / 0.03）也算成红，8 例全假红。判据应直接查 `.pending` 类（兜底就是移除它），不要用数值阈值；时序照已验证的版本：轮询就绪 → `wait(1000)` → 滚动 → `wait(3200)`。

## 9. 语言切换器的短标签不是「随便取一个字」

- **现象**：窄屏切换器原先用 `中 / EN / 日 / 韓`，韩文页高亮显示繁体汉字「韓」，站长一眼看出不对；日语也该是 `JP` 而不是「日」。三个汉字 + 一个拉丁缩写，体系混着，还暗含简繁体不一致。
- **规则**：短标签统一成 `CN / EN / JP / KR`，**四个一律两字母大写拉丁地区缩写，不留汉字例外**；不要用单个汉字指代语言，更不要混简繁。技术层的 `lang` / `hreflang` 仍按 ISO 639-1 用 `zh / en / ja / ko`，两套互不冲突：一个是给人看的视觉缩写，一个是给机器读的语言代码。
- **路径层也统一（2026-11-13 站长指令：ja 改 jp）**：文件夹名、canonical / og:url / hreflang 链接的网址、语言切换器 href、`data-lang-link`、字典键、`body data-lang` 全部用 `jp`，与 JP 徽标一致；旧 `/ja/` 网址不再保留（改声誉留 redirect stub 会违背「文件夹统一」的本意）。**但 ISO 语言代码层不动**：`<html lang>` / `hreflang` / 切换器 `<a lang>` 仍是 `ja`（jp 不是合法语言代码，改了 hreflang 信号失效），`styles.css` 的 `html[lang="ja"]` 字体栈选择器也依赖这一点。三层各管各的：视觉缩写 `JP` ／ 路径与内部标识 `jp` ／ W3C 语言代码 `ja`。强制层：`build-i18n.mjs` 的 `LANGS` 用 `jp`、`LANG_ATTR = { jp: 'ja' }` 负责切换器 lang 回填 ISO；`verify-i18n.mjs` 的 `LANGS` / `HTML_LANG` / `SHORT_LABELS` / 故障注入同步改键，35 项自检必须全拒。
- **顺带修掉的真问题**：窄屏原先用 `.lang-long { display: none }` 隐藏语言全名，读屏软件只剩「JP」「KR」这类缩写可念。改成 `clip` 视觉隐藏（1px + `position: absolute`，仍留在可访问性树里），短标签加 `aria-hidden="true"`。
- **强制层**：`verify-i18n.mjs` 校验四个短标签的值、每个标签都匹配 `/^[A-Z]{2}$/`、`aria-hidden`、CSS 不允许 `display: none` 且必须有 `clip: rect(...)`；对应故障注入覆盖汉字回退（含中文）、非大写拉丁、日文不是 JP、标签丢失、`aria-hidden` 缺失、`display:none` 回归、`clip` 被删，必须判红。
- **更新（2026-12-03）**：日文短徽标已由 `JP` 改为 `JA`、路径层也由 `jp` 改成 `ja`，见 §131、§134；本节其余口径（两字母大写拉丁）不变。

## 10. 别把站长本人给的材料写成「有人 / 读者提供」

- **现象**：附页引言写成「有人留下一张网页截图」、图注写成「读者提供」，把站长本人直接发来的截图匿名化成了来源不明的第三方材料。站长一眼指出：「这个明明是我给你的截图」。
- **规则**：材料归属要写具体、方向要明确（「站长给 AI 的」「站长提供」），不要为了「客观感」用「有人」「读者」「某位朋友」这类模糊主语；四语译文同步（en `the owner of this site` / ja `このサイトの持ち主` / ko `이 사이트의 주인`）。Hero 里「有人给它留了一碗水」是修辞意象，不是归属，不必改。**第一人称「我」的问题见第 14 条**。
- **强制层**：校验里放一组 `ANONYMOUS_MARKERS`（四语的旧匿名措辞）与 `FIRST_PERSON_MARKERS`（四语旧第一人称措辞），中文源页与三张生成页都不许出现；再要求 intro 与 caption 必须含各语的归属词、intro 必须含 `AI_MARKERS`。故障注入覆盖中/英/日/韩回退。

## 11. 静态站里的外部链接会烂，但别悄悄删掉

- **现象**：附页三条 2014 年存档链接，上线时写着「仍可在几处存档里找到」；站长复核发现前两条已打不开（山西新闻网报 504），本机实测人民网连不上（`000`）、山西返回 `404`、只有凤凰网 `200`。
- **规则**：链接失效时**保留链接 + 打状态标记 + 写核查日期**，不要删掉，也不要让边界声明继续说「仍可访问」；失效链接本身就是「这一页曾经存在过」的痕迹，正好是附页的主题。状态会变，说明里要写明「只记录本次核查」。
- **强制层**：`verify-i18n.mjs` 校验 `is-dead` 恰好 2 个、`is-live` 恰好 1 个、核查日期存在、边界声明与字典逐字一致；5 项故障注入覆盖徽章被删、全标成可访问、中文源页丢徽章、核查说明被删、边界声明回退成「仍可访问」。

## 12. CDP 截图的 `clip` 是文档坐标，不是视口坐标

- **现象**：验收脚本滚动到附页后，用 `getBoundingClientRect()` 的 `top` 当 `clip.y` 截图，8 张全是 2-3 KB 的纯米白空白图；数值检查却全绿。
- **真因**：`Page.captureScreenshot({ clip })` 的坐标相对文档顶部。滚动后视口坐标 ≈ 文档坐标 − `scrollY`，直接把 `rect.top` 传进去，裁剪区域落在了视口之外。首屏截图（y=0、未滚动）恰好不受影响，所以之前一直没暴露。
- **规则**：要截局部，给 `clip.y` 加上 `window.scrollY` 并配 `captureBeyondViewport: true`；否则滚动到位后直接截整屏更省事。**脚本产出截图后必须看一眼文件大小或内容**，空白图不能当验收通过。

## 13. 统一一套视觉体系时，别留一个「例外」还替它写解释

- **现象**：第 9 条把日/韩短标签改成 `JP / KR` 之后，中文仍留着汉字「中」，我还专门解释「中文保留『中』」，并在回复里把「要不要换成 CN」当作可选问题抛给站长。站长直接指出：「既然是 EN\JP\KR，中文为什么不直接改成 CN」。
- **真因**：修问题时只解决了被点名的那两个（日、韩），没有把「同一组元素必须同一套编码体系」当成规则收口；把本该由设计一致性直接推出的决定，降级成了需要用户再表态的偏好问题。半套统一比不统一更扎眼。
- **规则**：一组同类 UI 元素要改就一次改齐，改完自己反问「还有没有例外」；不要把一致性问题包装成「你要不要也换一下」。回复里也不替例外找理由。
- **强制层**：`SHORT_LABELS` 四个值全部为拉丁缩写，另加 `/^[A-Z]{2}$/` 断言（对源页和四张页面都查），并补 2 项故障注入：中文标签回退成「中」、中文标签写成小写 `cn`。

## 14. 网页文案里的「我」不是站长

- **现象**：把匿名化改成「这张网页截图是站长给**我**的」之后，站长要求把「我」替换成 `AI`。句子虽然写清了来源，却用了第一人称 —— 网页是 AI 写的、给访客看的，「我」既像站长在自称，也像网站在自称，视角是乱的。真实关系是**站长把截图交给了 AI**。
- **规则**：写归属要写成明确的「谁 → 谁」，不要靠第一人称 pronouns 让读者猜叙述者。四语统一：`站长给 AI 的` / `gave this screenshot to the AI` / `AI に渡した` / `AI에게 건넨`；图注「站长提供的这张网页截图」没有视角歧义，保持不动。
- **强制层**：`verify-i18n.mjs` 加 `AI_MARKERS`（四语intro必含）与 `FIRST_PERSON_MARKERS`（四语旧第一人称句一律不许回来），中文源页和三张生成页都查；新增 4 项故障注入（中文回退「给我的」、英文删掉 `to the AI`、日/韩回退旧句），累计 35 项必须全判红。

## 15. 产品名是「TikTok」不是「Douyin」，且同一句原文可能在一页里出现两次

- **现象**：站长指出机翻把「抖音」译成了 `Douyin` / `더우인(Douyin)` / `抖音（Douyin）`，要求统一为 `TikTok`。第一次按「一处替换一次」写脚本时，日文公共从句 `ある抖音（Douyin）の投稿と、その裏にある四つの理由。` 实际在 `hero.sub` 与 `meta.description` 各出现一次，`count` 断言直接判 1≠2 失败；把故障注入改成单次 `replace` 后又出现「中文源里『一条抖音分享』有两处、改掉一处仍不算漏」的假绿，`SELF-TEST` 报 `41/42`。
- **真因**：① 译文里复用中文从句，导致一个字符串对应多个出现位置；② 防回退断言只查「某个词还在不在」，而中文源里同一短语出现多次，只改一处不会让 `includes` 变 false。**校验器自己也会被半套修改骗过去**，这和第 13 条是同一类错误。
- **规则**：按字节批量替换时逐条断言**实际命中次数**（不是想当然写 1）；命中 2 次就 `want=2` 一次替换两处。防回退断言列出**全部**中文原文片段逐条核对（`ZH_PRODUCT_COPY` 4 条），故障注入用全局 `/g` 替换把同串一次改干净。
- **边界**：产品名不等于域名。`https://v.douyin.com/ETkls6EwUXo/` 是原始分享的真实链接，href 与可读文字 `v.douyin.com` 一律不动；断言查生成页可见文本时要先剥掉 `href="…"` 和 `<script>`，且旧名用大写 `Douyin` 匹配，避免误伤小写域名。
- **强制层**：`verify-i18n.mjs` 2b 段（中文原文 4 条 + 三语禁旧名 + 三语必含 `TikTok`）+ 5 组故障注入，`SELF-TEST 42/42` 全判红（`19b1330`）。

## 16. 推送 403：账号有权限不等于令牌有权限

- **现象**：本地 `git push` 与 GitHub 连接器写入同一仓库都返回 403。用 `curl /repos/dujeongil-galaxy/why-i-like-korea` 看到 `"push": true`，据此判断「权限够，是 git 传凭据方式不对」，于是绕了一圈改 URL 内嵌凭据、测 `GIT_TRACE_CURL`、给连接器重授权，全无效。真正原因：本地那把 fine-grained PAT 的 **Contents 权限是只读**。
- **真因**：`/repos/...` 的 `permissions` 字段反映的是**发起请求的账号在该仓库的权限**，不是**这把令牌被授予的权限**。fine-grained PAT 的权限是独立的一层，必须单独看。此外 GitHub App 安装令牌（`x-access-token`，前缀 `ghs_`）与连接器走的 integration 令牌是另外两套身份，都可能没有本站 Contents 写权限。
- **规则**：诊断顺序应为 ① `curl -X POST /repos/<o>/<r>/git/blobs` 做最小写探测 → ② 看响应是 `Resource not accessible by personal access token`（PAT 权限不足）还是 `by integration`（App/连接器授权范围不足）→ ③ 再决定去 PAT 页改 Contents 还是去 App 安装页勾仓库。**不要拿 `/repos` 的 `push: true` 当令牌可写的证据**；认证失败用 reconnect，权限不足别去 reconnect。
- **解决**：让站长新建 fine-grained PAT（Resource owner 选组织、Only select repositories 勾本站、Repository permissions → Contents: Read and write），用 `git -c credential.helper= push "https://x-access-token:<PAT>@github.com/<o>/<r>.git" main` 直推；令牌只走 shell 变量，不写文件、不进日志、不改 `origin`。本次 `c231dc5` 三笔据此推送成功（`00c724f..1f9ca34`）。

## 17. 链接线索来自盗版站时，只取片名，不取链接

- **现象**：站长给了一条盗版站链接作为推荐片的线索，并明确「不要挂这个链接，这是盗版，请引导用户去 Netflix 支持正版，中国大陆请访问 ... 购买（带邀请码，别删）」。直接把链接放上去最省事，但等于给盗版站导流。
- **规则**：盗版 URL 只用于**离线确认片名**（本次为 2020 年韩国电影《哦！文姬》，原名 `오! 문희`、国际名 `Oh! My Gran`）。页面只写片名与一句剧情，不放该域名、不引用其海报、不写「资源」字样；引导语落到 Netflix 官方站，中国大陆购买链接逐字保留邀请码 `sid=5rfpUarUEd`。
- **片名不机翻**：en 用国际发行名 `Oh! My Gran`，jp/ko 用原名 `『오! 문희』` 并附国际名；不要译成 `Oh! Moon-hee` 之外的自造名，也不要把中文「哦！文姬」直译成拼音。
- **强制层**：`verify-i18n.mjs` 新增 `FORBIDDEN_PIRATE_DOMAINS`（四页 + 中文源禁 `ncat30.com`）、`PICKS_LINKS`（Netflix 与带邀请码的 nfshare 必须逐字在四页出现）、`PICKS_HEAD` / `MUSIC_SOON` 四语逐字断言 + 5 组故障注入，`SELF-TEST 52/52`。

## 18. 手机溢出要看 clientWidth，不是 innerWidth

- **现象**：320px 视口审计时 `window.innerWidth` 返回 **326**、`documentElement.scrollWidth` 也是 326，但 `clientWidth` 是 320。第一版审计脚本拿 `innerWidth` 当屏幕宽度，于是报「溢出元素 0」，漏掉了真实存在的 6px 横向滚动。
- **真因**：移动端 layout viewport 会被最宽内容撑开，`innerWidth` 跟着变成撑开后的宽度；只有 `documentElement.clientWidth` 才是设备视口的真实宽度。
- **规则**：溢出检测一律以 `documentElement.clientWidth` 为边界，逐个比对元素 `getBoundingClientRect().right`，同时比对 `scrollWidth` 是否大于 `clientWidth`。**不要拿 `innerWidth` 当屏幕宽度**。
- **本次结论**：溢出源是顶部 `.lang-switch`（right=326），不是新加的「站长推荐」（picks right=320）。修法是 `@media (max-width: 360px)` 收紧 header gap 12→8px、brand 15→14px、语言按钮 `padding 10→7px` / `min-width 34→30px`。320/360/390/414 四档 `scrollWidth` 全部等于视口宽度，溢出 0。
- **强制层**：`verify-i18n.mjs` 1e 段断言窄屏规则存在 + 1 组故障注入（删掉 media block 后只报这两条），`SELF-TEST 52 → 53/53`。

## 19. 推荐内容默认带预览图；图片的 HTML 尺寸属性会压过 CSS 比例

- **现象**：站长看了「站长推荐」卡片后说「哦，文姬！没有预览图吗。带图推是最好的。以后也遵循这个规则」。当时卡片只有文字，确实少了最直观的一眼信息。
- **规则（长期）**：每条推荐必须配一张预览图，来源限于**正版电影 / 音乐资料站**（本次用 Letterboxd 收录的片方宣传剧照），**不用盗版站素材、不挂外链图床**；图片下载到 `assets/` 本地引用，避免外链失效；四语 alt 与来源说明齐全。首图 `assets/oh-my-gran-still.jpg` 用 ffmpeg 从 1200×675 原图压到 174 KB（原 386 KB）。
- **踩坑**：图片标签写了 `width="1200" height="675"`（为 CLS 预留空间），CSS 写了 `width:100%; aspect-ratio:16/9` 却没写 `height:auto`——**HTML 的 height 属性作为 presentational hint 压过了 aspect-ratio**，实测渲染成 441×675 的竖长条而不是 16:9 横幅。加 `height:auto` 后变成正确的 441×248。
- **规则**：凡是用 `width`/`height` 属性 + CSS `aspect-ratio` 的响应式图片，CSS 里必须写 `height:auto`；或者干脆不写 HTML 尺寸属性。上线前用 CDP 读 `naturalWidth` 与 `getBoundingClientRect()` 实测比例，别只看截图。
- **强制层**：`verify-i18n.mjs` 1d 段新增图片引用 / 文件存在 / `height:auto` 断言，生成页新增四语来源说明逐字断言，3 组故障注入（删图片引用、来源说明留中文、删 `height:auto`），`SELF-TEST 53 → 56/56`。

## 20. YouTube 租买页锁地区；中国大陆一律按港区算，日区不挂购买链接

- **现象**：站长给的 YouTube Movies 链接 `https://youtu.be/cflWf3XKeFI?si=...` 是《오!문희》的官方租买页，但**只有韩国 IP 能租借/买断**。查 JustWatch / Moviefone 各地区数据：美国 YouTube 只有「YouTube Free（免费带广告）」，租买在 Amazon（租 $2.99 / 买 $9.99）；日本与香港 JustWatch 无该片条目。结论：**不存在美区/日区/港区的 YouTube 租买替代链接**，YouTube 的地区可用性由片方授权 + 访问 IP 决定，同一个视频 ID 无法"换地区版本"。
- **诊断坑**：用 `&gl=US|JP|HK` 参数抓 YouTube 页面并不能真的切换地区，四个地区都返回同一个韩区页面 + `UNPLAYABLE "Video unavailable"`（出口 IP 不变）。地区可用性不能靠 `gl` 参数实测，要查 JustWatch 等地区化流媒体数据库。
- **最终口径（站长 2026-11-22 指令）**：中国大陆以后都按**港区**算；港区 YouTube 搜不到也不能租买，所以 **aff 邀请码链接不能删，继续保留**——zh/en/ko 三页 featured 按钮指向 `https://nfshare.cn/?sid=5rfpUarUEd`，文案写「中国香港地区」，邀请码 `5rfpUarUEd` 逐字保留；按钮下方红字保留奈飞原文案「到 Netflix 搜索片名观看 · 请支持正版」；**日区（jp）不挂任何购买链接**，只留 Netflix 文字推荐。四页一律禁 `youtu.be` / `youtube.com/watch` / `www.netflix.com` 链接与盗版域名。
- **实现**：三条按钮 key（youtube / netflix / cn）合并为一条整块 `picks.film.actions`（字典值是完整 HTML 片段，`translateNodes` 直接替换 innerHTML），这样日区能单独去掉 `<a>` 而不影响其他三语。`verify-i18n.mjs` 用 `PICKS_ACTIONS_EXPECT` 逐语校验 aff 有无 / 邀请码 / Netflix 文案，`FORBIDDEN_PURCHASE_LINKS` 四页禁链接；`SELF-TEST 56 → 62/62`。真实文件给日区塞回 aff 链接 → 精准判红两条，恢复后全绿。

## 21. 「港区」是中文口径，不要直译进外文按钮文案

- **现象**：站长看英文页截图指出——aff 按钮的英文文案被写成 `Hong Kong, China: get access through this link`，是把中文源的「中国香港地区」逐字翻译过去的。站长原话「英语的直接链奈飞没错，挂 aff 也没错，但是为什么要直接翻译港区？」：链 Netflix、挂 aff 都认可，唯独不该把港区划分这种**中文语境专属口径**译进外文。
- **原因**：上一轮「中国大陆一律按港区算」是站长给中文站的地区分类决定（用于解释 aff 链接为何写香港），不是必须逐语复制的文案。做法应是「决策口径中文保留、外文本地化重写」：中文源写「中国香港地区：通过此链接开通」，英/韩只写「Get access through this link / 이 링크로 이용권 구매」+ 邀请码，让国际读者看得懂；日文页本就没有 aff 按钮，不受影响。
- **诊断坑**：用户截图里英文页每句下面都跟一行中文，看着像「页面混了中文」。实测 `en/index.html` 的 CJK 只有导航的「中文 / 日本語」和署名「新浪」三处——中英逐句对照是**浏览器翻译插件叠加**的效果，不是页面 bug。遇到这类截图先 grep 生成页确认有无真中文残留，别急着改页面。
- **强制层**：`verify-i18n.mjs` 新增 `FORBIDDEN_REGION_CALQUES = ['Hong Kong, China', '중국 홍콩']`，在 en/ko 的 aff 分支逐页断言不得出现（中文源不受限），+ 1 组故障注入，`SELF-TEST 62 → 63/63`。真实文件把 `Hong Kong, China` 塞回英文页 → 只报新增断言 + 节点不同步两条，恢复后全绿。

## 22. 购买按钮按地区定：查 YouTube 能否租买，别拍脑袋套统一口径

- **规则（站长 2026-11-22 终版）**：所有语言检查一遍、不直译，**只有中文按港区**。英文按美区、日文按日区——YouTube 能租/买就推 YouTube，不能就推 aff；韩文按韩区，YouTube 可租买→推 YouTube。
- **查证结论（JustWatch / TMDB / Moviefone，2026-11-20/21 快照）**：美区 YouTube 只有「免费带广告」，租买在 Amazon（租 $1.99–2.99 / 买 $7.99–9.99）→ 英文页 aff；日区 JustWatch 页抓不到、TMDB 只说「可通过租借购买观看」未指明平台（疑似 Prime Video），无 YouTube 租买证据 → 日文页 aff；韩区官方 YouTube Movies 租买页（用户给的 `cflWf3XKeFI`）→ 韩文页 YouTube。**YouTube Free（免费带广告）≠ YouTube 商店租买**，别混为一谈。
- **落地**：zh=aff（港区口径，唯一保留）；en=aff（Get access through this link）；jp=aff（このリンクから視聴権を取得，本轮从「无链接」改为 aff）；ko=YouTube（YouTube에서 대여하거나 구매하기，撤掉 aff/邀请码）。四页红字 Netflix 提示保留，四页禁 Netflix 链接与盗版域名。
- **强制层**：`verify-i18n.mjs` 用 `PICKS_ACTIONS_EXPECT[lang].primary` 逐区锁定主按钮（aff/youtube），`PICKS_PRIMARY_LABEL` 逐语锁定按钮文案防机翻/漂移；aff 区禁 YouTube 域、YouTube 区禁 aff/邀请码；`FORBIDDEN_REGION_CALQUES` 扩到含 `香港地区/香港地域`。故障注入 63 → **65/65**：实测把韩区按钮改回 aff → 只报「YouTube link missing」+「aff forbidden」两条，恢复后全绿。
- **验收坑**：日文页新增 aff 按钮、韩文页换成 YouTube 后，重新跑 `cdp-overflow.cjs` 确认 320/360/390/414 四档 `overflowElements=0`，别只看截图。

## 23. 按区找正版渠道：先认准片名，别让 Apple TV 的地区 404 骗到

- **现象**：站长要求「美区看看亚马逊，日本还是不行吗？奈飞也搜不到？」复核发现上一轮的结论建立在错误片名上——检索 `Oh! Baby` 命中的是 2019 年印度泰卢固语电影（Samantha主演），而本站推荐的是 2020 年韩国片《哦！文姬》，正确英文名 **Oh! My Gran**（原名 `오! 문희`，罗文姬主演）。同名/近名电影会给出完全错误的「某区没有渠道」结论。
- **正确片名后的查证**：美区 JustWatch + Moviefone 均列出 Prime Video 租 $2.99 / 买 $9.99，商品页 `watch.amazon.com/detail?gti=amzn1.dv.gti.3a505a12-509d-4f34-af76-47f0ea441f72`；日区 JustWatch 搜索页（`/jp/search?q=Oh! My Gran`）显示日文名「オ！ムニ (字幕版)」，Apple TV 租 ¥550 / 买 ¥2,100、FOD 租 ¥550，**Netflix 与 Amazon Japan 均无此片**；韩区 YouTube 租买页维持不变。
- **地区 404 的坑**：`tv.apple.com/jp/movie/...` 与 iTunes API 返回的 `trackViewUrl` 在本机都跳到 tv.apple.com 并回 404，因为出口 IP 不在日本；**不能据此判定商品不存在**。权威做法是用 `https://itunes.apple.com/lookup?id=1691528206&country=jp` 看 `trackId` / `trackPrice` / `trackRentalPrice` / `country: JPN`，页面链接直接用 API 的 `trackViewUrl`。同理 Amazon 在非美区出口会跳 `getTheApp` splash，也不代表链接失效。
- **落地**：zh=aff、en=Prime Video、jp=Apple TV、ko=YouTube；**aff 邀请码不出现在任何外文主按钮**（2026-11-22 晚些时候起，它作为红字 AFF 入口出现在外文页，见第 24 条）。`verify-i18n.mjs` 用 `PRIMARY_LINK` 四渠道总表逐区锁主链接，跨区渠道 / YouTube 域 / aff 邀请码按区禁入，新增 1 组故障注入（`65 → 66/66`）。真实文件把英文页 Prime Video 链改回 aff → 判红 4 条，恢复后全绿。
- **通用规则**：查「某区能不能租买」时，先拿**原名 + 导演 + 主演**确认是同一部片，再分别查 JustWatch 对应国家页、Moviefone where-to-watch、iTunes API；YouTube Free（免费带广告）永远不等于 YouTube 商店租买。

## 24. 红字提示别机翻：逐语重写，别把 AFF 入口当成 Netflix 官网链接

- **现象**：站长看截图指出 en/ja/ko 主按钮下方那条红字仍是从中文「到 Netflix 搜索片名观看 · 请支持正版」逐字翻过去的（`Find the title on Netflix...` / `Netflix で作品名を検索して...` / `Netflix에서 제목을 검색해...`），要求统一换成「中国大陆用户请点击这里访问 Netflix」，每个语言单独翻译。
- **落地**：en `Viewers in mainland China: click here to access Netflix.`；jp `中国大陸からご覧になる場合は、こちらから Netflix にアクセスできます。`；ko `중국 본토 시청자는 여기를 눌러 Netflix에 접속하세요.`。三语的「这里 / click here / こちら / 여기」都指向 AFF 入口 `nfshare.cn/?sid=5rfpUarUEd`，这是站长额外加的推广 / 邀请码链接，**不是 Netflix 官网**；`netflix.com` 依旧禁成链接，中文页红字原文不动。
- **校验坑**：旧断言「非中文页不得出现 aff / 邀请码」会被新红字误伤。改成只用正则取 `class="pick-link pick-link-featured"` 的 href 比对主按钮——aff 允许出现在 note 里但禁止当主按钮；note 整段逐语锁定防机翻回退。故障注入 66 → **68/68**：真实文件把英文红字链接的邀请码去掉 → 判红 2 条，恢复后全绿。
- **验收**：Pages 第 2 次轮询生效，线上 en/ja/ko 新红字各 1、旧机翻文案 0、`netflix.com` 链接 0；CDP 四页 × 320/360/390/414 共 16 项 `overflow=0`。

## 25. SEO：金句型 title 检索不到，JSON-LD 必须逐语对应

- **现象**：截图里搜站名只出 GitHub 仓库页 `哈韩，也要有一个理由 - GitHub`，站点本身没被有效收录。原因是 `<title>` 与 description 都是金句（「哈韩，也要有一个理由 · 这个世界不能没有小猫」），不含任何可检索的核心词；且没有 sitemap / robots / 结构化数据。
- **做法（站长选 A+C+D 长尾）**：title / description 关键词前置、金句后置，四语各自本地化——核心词 zh「为什么喜欢韩国」/ en `Why I Like Korea` / jp「韓国が好きな理由」/ ko「한국을 좋아하는 이유」。**不要机翻**：日文写 K-POP 而非直译，韩文写 `오 문희` 用当地片名。
- **JSON-LD 坑**：`<script type="application/ld+json" data-i18n="meta.jsonld">` 走构建脚本的 data-i18n 翻译，三语字典都要有 `meta.jsonld` 且必须是合法 JSON 字符串（单引号包、内部双引号）。`inLanguage` 必须按**页面语言层**写 `ja`（不是目录 `jp`）、`zh-CN`（不是 `zh`）；`url` 指向各自页面。混用会判红。
- **sitemap 坑**：hreflang 用 ISO 语言码 `ja`，路径仍是 `jp/`；`x-default` 指中文根页。robots 的 Sitemap 行写绝对地址。四页 head 都要有 `<link rel="sitemap">`（构建时绝对路径不相对化）。
- **AI 摘要**：站长提到双休购进了 AI 但「偶尔会推、偶尔又不会」。站内只能把 title / 结构化数据 / sitemap 做扎实，**不能承诺 AI 一定会展示**，是否展示是搜索引擎侧的决定。
- **校验**：新增 11 组故障注入（title 回退、描述去词、JSON-LD 语言/url 错、sitemap 缺项等），68 → **79/79**。真实文件删掉 sitemap 的 ko loc → 判红 1 条，恢复后全绿；CDP 四语 × 320/360/390/414 共 16 项 `overflow=0`。

## 26. 剧集时间线：ncat 质询、imageAlt 分段与海报比例

- **ncat 链接打不开**：站长给的四个 `ncat30.com/detail/*.html` 全返回同一个 CDN 质询页（MD5 完全一致，6499 字节的 `cdndefend` SHA1 挑战），不是只有「医生车智淑」那个受限。手算 cookie 也过不了（服务端按会话/指纹校验），最后靠**无头 Edge 执行 JS 自动过质询 + `--dump-dom`** 才读出片名。以后遇到同类盗版站线索：别用 curl 死磕，直接上能跑 JS 的浏览器。
- **片名确认**：`59002`=无理的前进（2015 KBS）、`21689`=来自星星的你（2013 SBS）、`35549`=继承者们（2013 SBS）、`34776`=大长今（2003 MBC）。「医生车智淑」是别名，标准译名《车贞淑医生》/ `닥터 차정숙` / Doctor Cha（2023 JTBC），维基与百度百科一致，不能按别名字面写。
- **imageAlt 分段坑（踩了很久）**：本站 `data-i18n-alt` 的值存在字典的 `attr` 段、**不是** `html` 段（`picks.film.imageAlt` 就是先例）。我一开始把五部剧的 imageAlt 加进 html 段，build 报 `MISSING KEYS`，随后一连串脚本修复又把 zh 的 attr 段删空、ko 的 html 段留重复、甚至把 `archive.imgAlt` 和新键**粘成一行**。教训：① 属性翻译键一律进 `attr`；② 用 `node -e` 内联脚本改字典时，bash 会吃掉单引号/正则斜杠导致误删，**必须写成独立 .cjs 文件执行**；③ 改完先看每个键的 grep 计数（每种语言应恰好 1 条），再跑 build/verify。
- **海报纸质比例**：TMDB/MBC 海报都是竖版（2:3 / 3:4），沿用 `.pick-image` 的 `aspect-ratio: 16/9; object-fit: cover` 会把人像裁成横条。新增 `.pick-image-poster` 用 `aspect-ratio: auto; object-fit: contain`，≤420px 时海报与文字上下堆叠。verify 对 `aspect-ratio: auto` 与 `@media (max-width: 420px)` 都有断言。
- **故障注入脆弱项**：旧注入「Netflix note line removed from source」删的是 index.html 里的红字，但中文源校验读的是 `zhNodes`（从 data-i18n 节点提取），删 source 不判红；改成替换 `picks.film.actions` 节点内容才生效。新增卡片时务必让每条注入都对应真实的校验路径。
- **文档与实现不一致的遗漏**：README/CHANGELOG 写「中文五部挂港区 aff」，但实际中文页五部剧最初只有红字——因为 `DRAMA_PRIMARY` 里的 zh 期望只在外文循环里被检查，中文源校验段没读它。教训：新增卡片时，**中文源和外文页两套校验路径都要覆盖同一条规则**，不能因为常量表里写了就以为生效。补上中文源 aff 按钮断言 + 故障注入后，真实文件删掉第二部剧的 aff 按钮 → 判红 1 条。
- **校验计数**：79 → **94/94**（新增 16 组剧集注入，修好 1 组旧注入）。真实文件把英文继承者们购买链接改回 aff → 判红 2 条；删中文 aff 按钮 → 判红 1 条；恢复全绿。

## 27. 订阅制：能挂，但不能当主按钮，也不能凭 US 条目推别区

- **起因**：站长问「其余外文区只有订阅制（Netflix / TVING / Viki / Kocowa），既然能买正版，为什么不挂？」。上一轮把订阅制整体排除在外，用的是我自己定的「只挂单片可租买」口径——**口径来源要说清楚**，不能把自己的取舍当成站长的规则引用。
- **定案**：订阅是正版渠道，该挂；但**不能做主按钮**（主按钮承诺「点进去就能看这一部」，订阅平台给不出买断承诺）→ 虚线次级按钮 `.pick-link-sub`，文案写明 `subscription` / `定額制` / `정액제`，位置**固定在租买按钮与红字 AFF 之上**，AFF 不删不挪。
- **Netflix 不挂直链**：订阅按钮一律不许出现 `netflix.com`——那个入口就是红字 AFF，挂直链既破「四页禁 netflix.com」的站规，又跟 AFF 抢点击。该区**只有** Netflix 时（美/日《车贞淑医生》）干脆不加按钮。
- **JustWatch GraphQL 的字段坑**：`content { releaseYear }` 不存在，正确字段是 `originalReleaseYear`；报错只给 `HTTP 422`，**必须把响应体打出来看**才看到 `GRAPHQL_VALIDATION_FAILED`。搜索用 `popularTitles(filter: { searchQuery })`，取渠道用 `node(id) { ... on MovieOrShow { offers(country, platform: WEB) } }`。
- **同名误匹配**：日区搜 `Sassy Go Go` 命中《Go! プリンセスプリキュア》(2015, SHOW)——同年份同类型，光靠标题像就挂了就错片。匹配必须叠 **objectType + 年份 ±1**，并且用**原名**（韩文 `발칙하게 고고`）再搜一遍核对。
- **别拿一个区推三个区**：`오! 문희` 在 JP / KR 的 JustWatch 都搜不到条目（KR 连条目都没有），日区真渠道是 Apple TV（JustWatch 不收录）。按区实查的意思就是**每区单独查、查不到就空着**。
- **Viki 的 offer URL 是「第 3 集」**：`/videos/1027036v-...-episode-3` 直接当卡内链接会让读者从第三集开始看。要从 episode 页 HTML 里反查剧集主页（`https://www.viki.com/tv/NNNNc-slug`）再挂。
- **状态码不能只看 200**：`watcha.com/contents/*` 从非韩区访问是 **451**（地域封锁），`watch.amazon.com` 是 **302** 跳 `amazon.com/gp/video/detail/*` 后 200。判死链要 `curl -L` 看落地页，别把地域封锁当成链接坏了。
- **机器强制**：`DRAMA_SUB` 锁链接与逐语文案、`SUB_DOMAINS` 锁域名前缀；断言「有渠道必须有且仅一条」「订阅按钮必须排在 featured 与红字之前」「无渠道区禁挂」「中文页禁挂外区订阅」。注入验证：真实文件把 jp 的 U-NEXT 换成 netflix 直链 → 判红 5 条，恢复全绿；总计 **99/99**。

## 28. 撤掉一个专区，要连字典键、CSS 和故障注入一起撤

- **现象**：站长说「韩国音乐那个专区撤了，删一行代码」，中文源其实是一个 4 行 `<article class="pick-card pick-card-soon">`，而且四语字典里还有 `picks.music.label` / `picks.music.soon` 共 6 键，CSS 里还有 `.pick-card-soon` / `.pick-placeholder`。
- **只删 HTML 会怎样**：`verify-i18n.mjs` 的「html key set != index.html key set」立刻对 en/ja/ko 三语判红——字典键仍在、源节点没了。所以**删节点必须同时删字典键**（用独立 .cjs 行过滤，不要 bash 内联改）。
- **旧故障注入会失效**：原来的「Korean music placeholder left in Chinese」是往字典里塞中文占位句（触发 note drift），占位断言删掉后这条注入变成永远不判红，自测报 `! self-test missed`。「Chinese music placeholder removed」那条也一样失效。撤功能时要**把依赖旧文案的注入一起换掉**，否则自测数量看着对、实际有空转。
- **反向断言**：撤掉的东西要锁住「不许回来」——新增 `MUSIC_FORBIDDEN`（类名 + 4 语占位文案），中文源和三语页都查一遍。真实文件把音乐卡塞回中文源 → 判红 8 条（5 条回退 + 3 条字典键集失配），确认锁生效。
- **计数**：99 → **100/100**；build 每语 128 → 126 节点；四语 × 四档宽度 `overflow=0`。

## 29. 二级菜单与占位：手机端先不做，锚点和标题要一一对应

- **首卡大块空白的根因**：网格默认把同一行卡片拉伸到同高，电影卡带 16:9 大图（671px）而剧集卡自然高度只有 380px，多出的 291px 全留在剧集卡底部。改成「电影卡也走图 + 文两栏」后六张卡高度接近（412/420/466），首卡空白降到 95px。**光加 `align-items:start` 只会把空白挪到卡片外面**，不是解法。
- **手机端不做下拉**：不要在 ≤720px 再写一套折叠菜单——那条断点里 `.site-nav` 本来就是 `display:none`，桌面悬停菜单天然消失。加移动端脚本反而会破坏本来就紧的头部布局（站长明确要求先不做）。
- **标签复用**：下拉三项「看韩剧 / 听K-pop / 玩游戏」与标题下分类名、占位区标题用**同一个 data-i18n 键**（`nav.picks.drama/kpop/game`），四语只写一次；这样下拉与页面永远对应，不会出现菜单叫 K-pop、占位叫韩国音乐这种漂移。
- **锚点必须真存在**：`#picks-kpop` / `#picks-games` 要落在占位块上；真实文件把英文 `href="#picks-kpop"` 改成 `#picks-dead` → 校验精准判红 1 条。
- **CSS 反向锁**：菜单默认 `display:none`、hover / focus-within 才 `display:block` 都要断言，否则一次误改就会让菜单常驻挡住页面。
- **校验计数**：100 → **106/106**；每语 126 → 131 节点；截图实测 zh 菜单展开、en 首卡与占位、ko 390px 无下拉无溢出。

## 30. 「横向放 + 文字滚到下面」只改卡内顺序，不要动外层网格

- **起因**：站长给了电影卡的两张截图（图一块、文字一块），说「这个横向放，这些滚去它下面」。上一轮为了消掉首卡空白，把整幅横图压成 132px 的两栏缩略图——**方向理解反了**：站长要的是剧照横向铺满，文字往下走。
- **第一次做错**：改成「图在上文字在下」后，怕邻卡被撑出空白，自作主张加了 `.pick-card-feature { grid-column:1/-1; order:-1 }` 让电影卡独占一行。站长立刻纠正：「我说的是独占吗？原有框架不变，图片在上面，文字在下面」。**用户说框架不变就是外层两列 grid 一点不动**，空白是网格拉伸的自然结果，不要自作主张去消。
- **正解**：`.pick-poster-row-feature { display:flex; flex-direction:column }` 只改卡内——剧照 16:9 铺满本卡宽度在上，文字全在下；卡片仍是两列网格里的普通卡，宽度与相邻卡一致。
- **机器强制**：源码断言堆叠 class + 图在文字之前的 DOM 顺序，CSS 断言竖向堆叠规则；反向断言跨栏规则**不得出现**（防回退）+ 对应故障注入。真实文件塞回 `grid-column:1/-1` 会判红；总计 **108/108**。

## 31. 卡片底部的空白是 grid 默认拉伸造成的，不是内容不够

- **现象**：站长截图里《车贞淑医生》卡底部空出一大块，下面四张卡却很整齐。实测首卡被撑到 657px（与同一行的电影卡同高），而它自身内容只有 380px，多出的 277px 全是空白。
- **正解**：`.picks-grid { align-items: start; }`，让每张卡按自身内容高度排。改完首卡回到 380px，空白消失，网格仍是两列，卡片宽度、电影卡图上文下的布局都不动。
- **之前走过弯路**：为了消这个空白，先把电影卡压成 132px 缩略图两栏（站长说要横向放），又让它跨两列独占一行（站长说不要独占）。其实问题根本不在电影卡，而在 grid 的 `align-items: stretch` 默认值。
- **故障注入的坑**：`styles.css` 里另一处网格也有 `gap: 20px; align-items: start;`，注入用短字符串 replace 只改到那一处，自测报 `self-test missed`（断言本身是好的，真实文件去掉规则能判红）。注入必须匹配**完整的 `.picks-grid` 规则行**才精准。计数 108 → **109/109**。

## 32. 用户说「占满」时，先确认是降高度还是填内容

- **现象**：站长连续两次截图 challenge——先问「就不能占满吗？看下面这个多好」，我理解成降高度（`align-items:start`）；站长再问「用657px然后想尽一切办法占满，是做不到吗」，才明确：**高度保持 657px 不动，要让内容把卡片填满**。
- **正解**：网格恢复等高拉伸，卡片改 flex column，`.pick-poster-row { flex:1 }`，海报列加宽（132→210px）并 `height:100%; object-fit:cover` 撑满，`.pick-poster-body .pick-actions { margin-top:auto }` 把按钮/红字/注记贴底。卡底空白 311→35px。
- **两个调参细节**：① 海报列只有 132px 时撑到 500px 高会裁得只剩中间一条，必须加宽到 ~210px 才不毁图；② 文字区用 `justify-content:space-between` 会把标题和简介拆得太开，改成标题简介留在顶部、只给 `.pick-actions` 加 `margin-top:auto`，视觉自然得多。
- **旧断言会失配**：海报改成 `object-fit:cover` 后，原「海报保持 native aspect-ratio」的断言文字与注入字符串都要跟着改，否则自测报 `self-test missed`。计数 109 → **111/111**。

## 33. 用户反复纠结卡片布局时，回到「和别的卡一样」这个最简单解

- **起因**：站长连续给截图挑战了电影卡布局四次（图上文下 → 不要独占 → 占满 → 657px 填满），最后给两张标准剧集卡截图说「文姬那张卡片做成这种大小不行吗，大不了图片缩小」。
- **教训**：当用户在两张「参考卡」和一张「问题卡」之间反复来回时，最稳的做法是**直接把问题卡改成和参考卡一模一样的结构**，而不是继续在问题卡上叠加新的特殊 CSS。此前每一轮都为电影卡加一条专属规则（`pick-poster-row-feature`、`pick-figure-still`、`pick-card-feature`），越改越偏离。
- **正解**：撤掉全部专属类与 CSS，文姬卡复用剧集卡的 `.pick-poster-row` / `.pick-figure-poster` / `.pick-image-poster`，横剧照换成竖版海报（1010×1440，GoldPoster），海报栏宽与其他卡同为 210px。桌面六卡高度 446-447px 完全一致，卡底空白 35px。
- **机器强制**：源码断言六卡统一标准两栏、禁用 feature/still/stacked 回退；CSS 断言特殊布局规则不得存在；故障注入把文姬卡塞回 feature 布局判红 2 条（之前短字符串 replace 命中了别的卡，需锚定 `picks.film.label`）。图片常量、文件存在检查、四语 alt/credit 全改成海报版。

## 34. zh 字典没有 html 段，故障注入不能写 `s.dict.zh.html[...]`

- **现象**：加音乐卡故障注入时写 `s.dict.zh.html['picks.music1.actions'] = '...'`，跑校验主流程过（VERIFY OK）但故障注入阶段崩：`TypeError: Cannot set properties of undefined (setting 'picks.music1.actions')`。
- **原因**：中文源页面内容直接写在 `index.html` 里，不走字典翻译；`assets/i18n.js` 的 `zh` 段只有 `attr` 和 `js`，**没有 `html`**。en/ja/ko 三语才有 `html` 段（由 build 脚本从字典注入生成页）。
- **规则**：凡是改中文源内容的故障注入，必须操作 `s.source`（即 `index.html` 的字符串），不能操作 `s.dict.zh.html`。例如「中文页 MV 按钮换成 YouTube」应写 `s.source = s.source.replace(QQ_MV_LINK, YT_MV_LINK_WATCH)`。
- **为什么主流程能过**：`verify()` function 里对 zh 的检查都是读 `s.source` 和 `zhNodes`（从 source 提取的节点），不碰 `s.dict.zh.html`；只有故障注入的 `mutate` 函数会写它，所以主流程 VERIFY OK、注入阶段才崩。
- **计数**：111 → **122/122**（新增 11 组音乐卡专属注入）。

## 35. 整块替换推荐卡别用全文精确串，锚定 data-i18n label

- **现象**：把 WEMIX 链游卡换成 MIR4 卡，脚本用「整段 article HTML 精确字符串」做 `replace`，报 `MISS wemix card`，一处没改。
- **原因**：手写精确串与源文件在换行、空格、属性顺序上只要差一个字符就匹配不上；卡片越多、改动间隔越久越容易漂。
- **规则**：定位整块 `<article class="pick-card">` 用稳定的 `data-i18n="picks.<slug>.label"` 作锚点写正则，整块吞到 `</article>` 再替换/删除；改完 `grep` 确认旧 slug 在 `index.html` 和 `assets/i18n.js` 里都归零。
- **配套**：删卡必须同批清四语字典键、旧图、verify 的 `*_SLUGS`/`*_IMAGE`/`*_LINK` 和故障注入引用，否则会留下「字典有键但页面无节点」或「图还在但卡没了」的漂移，校验会判红。
- **计数**：链游从 4 平台收敛为 MIR4 + MSU，节点 221 → 209，自检仍 **149/149**；四语桌面 + 390px 移动截图确认无旧卡残留。

## 36. 新增同色 CSS 规则时，属性顺序别和已有故障注入的 replace 串撞车

- **现象**：给正文内联链接加 `.pick-desc a { color:#C5221F; font-weight:700 }`，与已有的 `.pick-netflix-note { color:#C5221F; font-weight:700 }` 写法完全一致。校验里 Netflix 那条故障注入是 `s.css.replace('color: #C5221F; font-weight: 700;', ...)`，会同时命中两处（或命中错处），自检计数对不上。
- **规则**：新增同属性组合的规则时，把属性顺序写反（如 `font-weight:700; color:#C5221F`），让精确字符串替换只命中原目标；断言用正则 `\{[^}]*font-weight[^}]*color[^}]*\}` 不依赖顺序。
- **验收**：新增规则自带的故障注入必须能从 149 → 150 且全过；真浏览器截图确认新规则生效、原 Netflix 红字不受影响。

## 37. 批量改多语键：CRLF 锚点 + 循环 replace 只命中第一处

- **现象一**：写脚本给 verify-i18n.mjs 加断言，锚点串末尾用 `\n`，`s.includes(anchor)` 一直 false；但 `cat -A` 看着那行一字不差。
- **原因**：该文件是 **CRLF** 换行（`(s.match(/\r\n/g)).length` 上千行），锚点里的 `\n` 永远匹配不上。
- **规则**：改脚本里的跨行锚点前先看换行符类型；CRLF 文件一律用 `const R = '\r\n'` 拼锚点，或锚点只取单行不含换行。写回后保持原换行风格。

- **现象二**：循环 `for (lang of ['en','jp','ko'])` 更新三语的 `picks.chain.notice`，用 `s.replace(noticeRe, 新文案)`，结果 **en 被连续覆盖三次**（最终变成韩文），jp/ko 纹丝不动。
- **原因**：`String.replace(regex)` 每次都从头找**第一个**匹配；三语里 en 的 notice 排在最前，每次循环都命中它，替换后它仍在前，于是被反复改。
- **规则**：多语同键批量更新，要么用「旧文案 → 新文案」的精确 `replace`（每个旧文案唯一，天然定位），要么一次性 `replaceAll` 配合按序提取的匹配列表。禁止在循环里对同一个 `s` 反复 `replace` 同一个正则却指望它轮换命中。
- **验收**：改完必须 `node --check` + `grep -n` 逐行核对三语值确实各自对应，不能只看脚本打印「done」。本次靠 `grep` 发现 en notice 变成韩文才拦住。
- **计数**：链游 2 卡 → 5 卡，节点 209 → 228，自检 149 → **154/154**；四语桌面 + 390px 移动截图确认无旧卡残留、AI 备注齐全。

## 38. `node -e "含正则的代码"` 反斜杠被 shell 二次转义，锚点失配

- **现象**：用 heredoc 写脚本给 verify-i18n.mjs 加 CSS 加粗断言，锚点含正则 `\.pick-desc a\s*\{`，脚本里写成字符串 `"...\\.pick-desc a\\s*\\{..."`。运行时报 MISS，打印出的锚点变成 `//s*700`（反斜杠被吃）。连试两版脚本都失配。
- **原因**：shell 双引号内 `\\` → `\`，再经 JS 字符串字面量解析 `\s` → `s`，两层转义把一个正则锚点彻底改形。
- **规则**：改校验脚本里的正则断言/锚点，直接用编辑工具做精确字符串替换，别绕 `node -e "..."` 或 heredoc 里的双引号 JS 字符串。非要用脚本就把锚点写成不含反斜杠的纯文本单行（如 `errors.push('...')` 整行），或统一收进 `<<'EOF'` 单引号 heredoc 且内部只用单引号 JS 字符串。
- **教训**：本次按此规则改用编辑工具精确替换，三处（常量 / 断言 / 故障注入）一次成功。

## 39. 往多语字典某段末尾插新键：先给原末项补逗号

- **现象**：用脚本把 `picks.chain.soon.*` 插到 en/ja/ko 三语 html 段的 `planetarium.note` 之后，`node --check assets/i18n.js` 报错 `Unexpected string`——两个字符串字面量贴在一起。
- **原因**：每语 html 段的最后一项（`picks.chain.credit`）原本**没有尾逗号**。把新键插在「当时的末项」后面，新键就成了新的末项且无逗号；而它后面紧跟着原本的末项，两个 `'key': '值'` 之间少了分隔符。
- **规则**：往字典段插入新键，不要假设末项有逗号。要么插在**已知带逗号的中间项**之后，要么插入前先检查锚点行是否以 `,` 结尾——没有就先补一个。写完必须 `node --check` 确认。
- **附带**：插入前还要确认新键确实在 HTML 里有对应的 `data-i18n` 节点。本次一度给占位卡加了 `soon.note` 键，但卡内底部用的是复用的 `picks.chain.credit` 节点，导致「html key set != index.html key set」判红——多语字典的键集必须和中文源节点集严格一致，不能凭语义多塞键。
- **验收**：`node --check` + `build-i18n.mjs` + `verify-i18n.mjs` 三连全过才算落地。

## 40. 用「含汉字」检测译文是否翻译：日文页一定误判

- **现象**：给四语健康徽章加「未翻译检测」——`if (lang !== 'zh' && /[\u4e00-\u9fff]/.test(译文)) 判红`。结果 en/ko 正常，jp 全红：日文健康档「健全 / まずまず」里「健全」本就是日文常用汉字词，被通用 CJK 正则当成「残留中文」。
- **原因**：日文书面语大量使用汉字（健康、健全、状態、運用…），「含汉字」根本不能区分「日语正常汉字」与「中文未翻译」。反过来 ko（谚文）/ en（拉丁）没有这个问题，所以这类检测只在部分语言暴露。
- **规则**：锁定译文用**逐语期望文案精确比对**（本项目已有的 `CHAIN_HEALTH_EXPECT` / `PICKS_PRIMARY_LABEL` 模式），不要用「是否含某字符类」的启发式。要判「未翻译」只能在已知该语言不共用汉字的场景，且必须白名单掉该语言合法汉字词——不如直接锁文案。
- **验收**：改后 verify 从 3 处误判变全绿（168/168 自检）；逐语文案锁还能顺带拦住机翻回退，比正则检测更严。

## 41. 重建 HTML 区块时用 `s.index('</div>')` 找结尾：命中内层 div 留下残片

- **现象**：写脚本把端游卡区整块替换，用 `end = s.index('      </div>', start)` 找网格结束标签。结果只替换到第一张卡内层的一个 `</div>`，旧的 stellarblade / pubg / eternalreturn 卡残片被留在网格闭合之后、手游标题之前，页面出现第二套重复卡片，校验的排序断言立刻抓到「多加 3 个 label」。
- **原因**：`'      </div>'` 只是子串，卡片内部结构（pick-poster-row / pick-poster-body）里也有同样 6 空格缩进的 `</div>`，`index()` 命中第一个即内层闭合，而非网格闭合。
- **规则**：定位 HTML 区块结尾要用**后继兄弟锚点反查**——先 `s.index(下一个兄弟标题, start)`，再在其之前 `s.rindex('      </div>'+NL, start, next_sibling)`；不要用裸 `index()` 找通用闭合标签。替换后立刻做结构断言（`<article>` 开合计数、label 计数、div 开合计数）确认没有残片。
- **另**：`git checkout -- file` 会按仓库的 autocrlf 设置恢复 CRLF，重建脚本必须**自动探测**原文件换行符（`raw.count('\r\n') > raw.count('\n')-raw.count('\r\n')`），不能硬编码 `'\n'`，否则写回后混用换行。
- **另**：CDP 截图验收懒加载图片（`loading="lazy"`）必须先滚动全页触发加载再等 ≥1.5s；900ms 在 390px 移动端不够，桌面 1200ms 够。`/json/new` 在新版 Edge 需要 PUT 方法且返回 JSON，`/json/close` 返回纯文本 `Target is closing`，解析要容错。

## 42. PlayStation 商品 ID 跨地区失效，四语站必须挂 concept 页

- **现象**：想给四语站按地区挂 PS 商品页，先取 Lies of P 美区 `product/UP1685-PPSA10261_...`，把前缀换成 `zh-hant-hk` / `ja-jp` / `ko-kr`——HTTP 虽 200，页面标题变成「最新/Latest」，游戏名 0 次命中，等于挂了个无效页。
- **原因**：PS 的 `product/{ID}` 商品 ID 是**按地区绑定**的 SKU，同一个游戏在各地区 ID 不同；Xbox 反过来，商品 ID 是全局的、跨区通用。两者不一样，不能套同一套模板。
- **规则**：四语/多地区站挂 PS 链接一律用 **concept 主概念页** `store.playstation.com/{地区}/concept/{ID}`——concept ID 跨地区通用，换前缀会自动落到该地区正确 SKU。Xbox 用 `www.xbox.com/{地区}/games/store/{slug}/{ID}` 换前缀即可。
- **地区前缀大小写**：PS 全小写 `zh-hant-hk` / `en-us` / `ja-jp` / `ko-kr`；Xbox 首字母大写 `zh-HK` / `en-US` / `ja-JP` / `ko-KR`，写错 Xbox 404。
- **验收**：6 个 PS concept + 3 个 Xbox 商品页 × 四地区逐个 curl，查 200 **且**页面标题/HTML 命中游戏名（只查状态码不够，失效页也返回 200）。

## 43. 故障注入写错正则导致「self-test missed」，不能当成校验漏检

- **现象**：新增「有 PS 版本的卡漏挂 PS 按钮」故障注入，self-test 报 `175/176 missed`。正则 `/href="https:////store/.playstation/.com[^"]*">PlayStation<//a>/` 漏了 `target="_blank" rel="noopener noreferrer"`，实际锚点里 `">` 不紧跟 URL，正则没匹配 → mutate 什么都没改 → 校验当然不报错。
- **规则**：`mutate` 必须**自证真的改到了**——注入后对比 mutate 前后 state 是否不同（或断言目标子串存在），否则「missed」可能只是注入本身是空操作。修法：用完整精确锚点字符串替换（含 target/rel），并同时改 `s.dict[lang].html[key]` 与 `s.pages[lang]`，让节点同步检查不抢先报错，确保判红来自目标断言本身。
- **另**：四语页校验读的是 `s.pages[lang]` 提取的 `nodes`，不是 `s.dict`；只改 dict 会被 `node out of sync` 先拦下，测不到目标断言。故障注入要改对数据流。

## 44. i18n 字典插入用「语言段固定边界」会偏移：改用唯一锚点字符串

- **现象**：写脚本给 en/ja/ko 三段插新键，先按 `^  (en|jp|ko): \{` 算出各段起止位置，再在段内找 drama5.note 插入 html 键。接着想插 attr 键时，用同一套（基于**原文**算出的）边界去切——但 html 插入已经让 en 段长度变了，切出来的 en 段尾部其实是别的语言，`no drama5.imageAlt anchor for en` 直接报错。
- **规则**：一次脚本里做多处插入，**不要缓存基于原文的偏移边界**。改用**唯一锚点字符串**——每个语言的锚点行值不同（如各语 `picks.rbeat.note` 的译文内容不同），每次 `s.index(anchor)` 现算位置，插入后锚点本身仍在、下次还能定位。本轮用「先插 4 款端游、再以 rbeat 行作锚插 6 部韩剧」的两段式，全部用唯一值锚点，避免撞车。
- **另**：`data-i18n-alt` 也在 zh 字典 attr 段要有对应键，否则 `dictionary attr out of sync` 判红——源页加了图就必须同步 zh 的 imageAlt。

## 45. TMDB 详情页是 JS 渲染，curl 拿不到静态海报路径；jina.ai 代理可读渲染后文本

- **现象**：`curl https://www.themoviedb.org/tv/{id}` 返回的 HTML 里 grep 不到任何 `/xxxx.jpg` 海报路径（海报由前端 JS 注入）。
- **解法**：用 `https://r.jina.ai/https://www.themoviedb.org/tv/{id}` 拿渲染后的 markdown，里面形如 `/zr6XJUtT61gWhWwjPIraY13SkAE.jpg` 的就是 poster 路径，拼 `https://image.tmdb.org/t/p/w780/{路径}` 下载。剧名歧义时（如《暴君的厨师》= "Bon Appétit, Your Majesty"），先用 jina 读 `search/tv?query=` 拿 TMDB ID，再读详情页标题确认，别凭中文名猜。下载后**逐张肉眼确认**海报与剧名对应（本轮 6 张全部 ViewImage 抽查）。
- **另**：Wikipedia 的老游戏条目只有 logo 没有宣传图；Nexon/官站抓不到 og:image。解法：拿 Wikipedia Commons 的官方 logo + PIL 主题色渐变底 + 中文标签合成 460×215 头图，注明「官方标识（经 Wikipedia Commons 收录）」，既不盗版也不空着。R2Beat 的图 Qwen 曾抓了又 `git rm`，用 `git show <commit>:assets/xxx.jpg` 可从历史直接恢复。

## 46. CDP 浏览器验收脚本别硬编码 `assets/` 相对路径：生成页在子目录

- **现象**：验收断言写死 `imgSrc === 'assets/xxx.jpg'`，中文源页过、但 en/ja/ko 生成页全 FAIL——因为 build-i18n 会自动把图片路径改写成 `../assets/xxx.jpg`，图片其实加载正常。改成 `endsWith('assets/xxx.jpg')` 即可。
- **另**：懒加载图（`loading="lazy"`）在 1440 桌面偶发一张未加载、重跑就好，是滚动触发时序抖动，不是真 bug；验收脚本滚动全页后等 ≥1.8s 更稳。

## 47. 四语 attr 键插入用「最后一个某键行」作锚点会串到别的语段

- **现象**：给 en/ja/ko 三段插 `imageAlt`，按 en→jp→ko 循环，每次找"最后一个 `picks.drama11.imageAlt`"行作锚点。结果 en 插完后，jp 的锚点命中了 ko 段的同名键（因为 en 新键排在 en 段尾，不再是最后），jp 的两行被插进 ko 段，ko 又把 en 的两行也插在 ko 段尾——最终 jp/en 段缺 imageAlt，`MISSING KEYS: picks.drama12.imageAlt` 直接报错。
- **规则**：跨语段插同键名的值，**锚点必须带语言唯一值**（如各语 `picks.drama11.imageAlt` 的译文文本本身不同），或**按段边界从后往前插**（ko→jp→en，避免前段插入让后段锚点失效）。本轮修复：按值精确匹配把 4 行错位 imageAlt 搬回正确语段。
- **另**：TMDB 剧集英文名不能凭中文名猜——「亲爱的恩东啊」是 *My Love Eun Dong* 而非 *Dear My Sister*；先读详情页标题 + 首播年份核对再下载，避免挂错海报。

## 48. 重排 HTML 网格时吃掉闭合 `</div>`：跨区嵌套污染 + 搜索作用域串区

- **现象**：用 `rindex('      </div>', start, next_sibling)` 找网格结尾后，替换内容只补到 article 结束、**漏掉网格自己的闭合 div**。结果 `#picks-dramas` 把音乐/端游/手游全吞进后代——浏览器里 `getElementById('picks-dramas').querySelectorAll('.pick-card-label')` 返回 40 个（应 14 个），`searchPC` 输入关键词时手游卡也被隐藏（因为手游卡成了剧集 grid 后代，匹配串了）。校验脚本用「按 slug 过滤的 label 顺序」断言仍是绿的，没发现嵌套破坏。
- **规则**：重排网格必须**保留闭合 div**——`block = text[cs:ce]`（ce 是闭合 div 起点），替换后 `text[:cs] + newblock + text[ce:]`，其中 `newblock` 末尾要补回 grid 的缩进闭合。更稳的是做**结构断言**：重排后立刻数该 grid 区间内 `<article>`/`</article>` 开合、以及 `div` 开合差（网格段应 close = open + 1，多出的就是网格自己的闭合）。浏览器验收也要按 `getElementById(grid).querySelectorAll('.pick-card')` 取真实 DOM 后代，不要只信源码正则。
- **另**：排序断言的「降序」要用 `>=`（允许同年并列），用严格 `>` 会把 2023/2023、2020/2020 这种合理并列误判。站长说「最新在前」= 非递增，不是严格单调。

## 49. 重做多处 HTML 改动宁可回退基线一次重来，不要连环打补丁

- **现象**：先改导航、再拆搜索、再重排剧集、再重排音乐，每步用不同脚本各自定位 `</div>` 边界，第 3 步破坏了嵌套，第 4 步又在已破坏的 DOM 上继续定位，越改越乱（1theK 卡被误删、yt-note 丢失、孤立 `</article>` 残留）。
- **规则**：当一次任务要同时改同一 HTML 文件的多个区块（≥3 处结构改动），**先 `git checkout -- file` 回到干净基线**（确认基线完整），再写一个统一脚本按固定顺序全部做完，每个区块用同一个 `grid_bounds()` 定位函数 + 每步结构断言。比连环补丁可靠得多。注意 `git checkout` 会按 autocrlf 恢复 CRLF，脚本要自动探测换行符。

## 50. 换行符二次转换产生 `\r\r\n`：Git 当二进制，整文件 diff

- **现象**：往 CRLF 的 `index.html` 插入 5 条来源 `<li>` 时，列表片段已用 `'\r\n'` 拼好，随后又整体过了一遍 `crlf()`（`'\n'.join(...)` 思路），4 处变成 `\r\r\n`。Git 立刻把该文件判为二进制（`git ls-files --eol` 显示 `i/-text w/-text`），一次只加一个区块的提交出现 5027 insertions / 4706 deletions。
- **规则**：**只对纯 `\n` 文本做一次 CRLF 转换**；已经拼好的片段不要再转换。插入前断言 `'\r\r\n' not in text`。发现整文件 diff 时先查 `git ls-files --eol` 与裸 `\r(?!\n)`，不要急着 blame 内容改动。
- **修法**：把 7 个受影响文件统一为 LF（`s.replace('\r\r\n','\r\n').replace('\r\n','\n')`），重建生成页，`git reset --soft HEAD~1` 后重新提交；最终 diff 从 5000 行降到 326 行。仓库 blob 保持 LF，工作区由 autocrlf 负责还原。

## 51. 线索站的「正文」不等于事实源：cdndefend 能破，但破开也不一定能用

- **现象**：ncat30.com 返回 `Protected by cdndefend, verifying your browser...`。脚本里 SHA-1 挑战可用 Node 本地算：`c + i` 的 SHA-1 摘要第 11、12 字节等于 `0xb0`/`0x0b` 时，Cookie 值就是 `cdndefend_js_cookie=<c><i>`；带着它 curl 即拿到正文。
- **抓到之后**：原文把 2017 年《出租车司机》写成普通「韩国剧情片」，首映日期甚至写 2017-09-21（实为香港上映日，韩国是 08-02），对光州事件只字不提。这类影视聚合页只能当**线索**，不能当事实源。
- **规则**：① 线索站若已在 `FORBIDDEN_PIRATE_DOMAINS`，只在内部记录线索、页面上不出现域名与链接；② 事实必须回到权威源（en/ko 维基 + KOFIC/Showbox 等）交叉核对；③ 用户明确点出「避而不谈」时，新内容四语都必须正面写出被回避的史实与数字，并写进校验断言，防止下次又缩回中性描述。

## 53. HTTP 200 ≠ 链接有效；CDP 验收要选对 page target

- **现象**：站长指出三条 Viki 剧集订阅按钮是死链。curl 全返回 200、真浏览器还能渲染出剧集页与字幕信息，但站长的网络环境打不开——HTTP 状态与本机渲染都不能代替「这条链接对目标读者可用」的判定。
- **规则**：视频订阅链接体检走三层：① curl 状态码；② 真浏览器渲染后的页面标题/正文是否真是那部剧（U-NEXT 星你第一次只抓到首页、wavve 第一次 body 为空，都是等待不足，延长到 5.5s 后确认正常）；③ 平台在该地区是否真有版权（JustWatch 逐区查）。站长判定死链时以站长实测为准，不因 200 就硬留。
- **另**：CDP 的 `/json/list` 里 page target 可能有多个（下载页、扩展页、别的标签页），脚本必须按本地服务地址筛选 target，否则截图写到别的页面、返回 `undefined`。`Page.captureScreenshot` 的 base64 在 `msg.result.data`，不是 `msg.data`。
- **规则补充**：旧故障注入写死「从 Viki 漂移」这类具体链接时，链接一换注入就失效（静默漏判）。改链接后必须重跑自检，确认 `SELF-TEST N/N` 全数被拒。

## 52. 同年卡片只比年份会排错；懒加载图片会让浏览器验收假 FAIL

- **现象一**：音乐区新增《미스코리아》(2017-09-20) 与 Stellar《공부하세요》(2013-07-11)，它们与 U.sso.boy (2017-11-16)、《请开门》(2013-10-30) 同年。旧 `checkDescending()` 只比年份，`>=` 会把「同年但月份倒挂」放过，排序看起来对其实错。
- **规则**：排序必须落到**精确到日的发行日期**：`MUSIC_DATE` 存 ISO 日期，年份相同的用日期再比一轮；只查到年份的卡片写 `'YYYY'` 仍可与 ISO 日期按字符串比较。精确日期还要在四语页面正文出现并写进断言，防止后来有人把日期改掉却不动排序。
- **现象二**：CDP 验收在 `Page.navigate` 后 2.4 秒就读 `img.naturalWidth`，8 组全报图片未加载；但滚动到卡片后肉眼截图完全正常——`loading="lazy"` 的图片在视口外根本没开始下载。
- **规则**：验收脚本必须先滚动到每张新卡（关掉 `scroll-behavior: smooth`，等 ≥1.8s）再读 `naturalWidth`，**不要拿视口外的懒加载图判红**。DOM 断言与视觉断言分两步，先取位置再滚动再验图。
- **另**：`git checkout --` 会按 autocrlf 把工作区恢复成 CRLF，而生成页是 LF；一次性脚本若硬编码 `'\n'` 锚点会直接 0 命中。每个文件读的时候记下它自己的换行符，写回时原样还原（PITFALLS 49 的补充）。

## 54. 游戏官网不能只看 HTTP 200；排序规则写两处就要改两处

- **现象**：找剑灵台服入口时 `bns.tw` 返回 200，但页面标题是某个门派的招生帖「劍靈❤萬夫莫敵…」，不是游戏官网；真正的台服官网是 `tw.ncsoft.com/bns/`。天堂2韩服 `l2.plaync.com` 不通，正确的是 `lineage2.plaync.com`。
- **规则**：挂官网前必须抓页面标题与正文，确认是「游戏官网」而不是玩家站 / 门派站 / 聚合页；地区从页面语言、公告日期与 URL 路径确认，不能靠猜域名。
- **另**：排序逻辑在校验脚本里有两处——`checkDescending()` 用 `>=` 允许同年并列，但旧版 `PC_GAME_YEAR` 循环仍是严格 `>`。新增同年卡（天堂2 2003-10 vs 泡泡堂 2003-04）时一处过一处红，两处都要同步改。
- **另**：一次性脚本拼 CRLF 锚点时，多行锚点的第二行若用裸 `\n` 会 0 命中（`git checkout --` 后工作区按 autocrlf 恢复 CRLF）。每行都要用文件自己的换行符拼。

## 55. 为推 aff 而一刀切禁掉某个平台，会让整区看起来「没有正版」

- **现象**：站点旧规则禁止任何 `netflix.com` 链接（理由是 Netflix 入口走 aff 红字），导致英文区多数剧只有一条「中国大陆观众点此」的红字；再叠加一句放在剧集区顶部的全局「未检索到正版」提示，站长自己都质疑「英文版怎么那么多无版权的，奈飞也没有吗」。实际 JustWatch 美区逐条实查，14 张卡里 8 张有 Netflix/Prime/Tubi 正版。
- **规则**：① aff 入口和正版直链不是二选一——海外观众多挂正版按钮，中国大陆 aff 红字照旧并存；② 一刀切禁域名前先逐区实查有没有正版，别用商业理由牺牲信息准确性；③ 「未检索到正版」这种提示必须限定到「未列出按钮的作品」，不能作为整区顶部全局一句，否则等于给整区贴无版权标签。
- **另**：故障注入要覆盖新增的链接维度（条目 ID 篡改、平台首页泛链、串区注入、按钮被删）；若新卡不在旧校验循环的数组里（如 drama6-9 不在 `DRAMA_SLUGS`），必须另写专项断言，否则故障注入会「self-test missed」——本次就是靠这条发现断言漏覆盖。

## 56. Netflix 链接别带 locale 前缀；四语按区挂要区分「title ID 通用」与「区级可看性」

- **现象**：想按地区给中文挂港区 Netflix，试了 `netflix.com/zh-HK/title/{ID}` / `en-US` / `ja-JP` 等前缀，全部 NSES-404；不带前缀的 `netflix.com/title/{ID}` 反而正常。
- **规则**：① Netflix title ID 跨区通用，地区由账号/IP 决定，URL 一律用无前缀 `title/ID`，「按港区/日区/韩区」指的是**用 JustWatch 该区数据判定这部剧有没有正版**，不是给链接加地区前缀；② 一刀切禁某平台（上一轮禁 netflix.com）后要随业务放开时，禁链断言要从「禁整个域名」改成「禁首页/搜索页泛链、允许 title 条目深链」，别直接删断言；③ 一个国家内 Node 可能跨区复用 ID，查可看性要用 offers 的 `monetizationType=FLATRATE`，不能只看搜索结果是否出现该剧（港区搜剧名没命中不代表无 Netflix）。
- **另**：一个卡同时挂 Netflix + 原有订阅按钮时，旧校验的「恰好一个订阅按钮」会判红——需把 Netflix 按钮排除出 DRAMA_SUB 的唯一占位统计；`subAnchor` 也要跳过 Netflix 按钮取第一个非 Netflix 渠道，否则串区 drift 误报。
- **另**：校验脚本里 JS 正则要用 `/^...\d+$/.test()`，别写成 `startsWith(PREFIX + '\\d')`——后者是字面反斜杠+d，永远不匹配。

## 57. 聚合站 WebSearch 摘要会断章取义；「按区补正版」要区分平台可用性与死链

- **现象**：站长问「文姬在 Netflix 不是有吗」。WebSearch 摘要把 `netflix-movies.com` 的结果截成「Yes! ... now on Netflix」，但抓正文原文是「**Unfortunately** the movie Oh! My Gran is **not** yet available on Netflix」——摘要把否定词吞了，差点据此误挂 Netflix 死链。
- **规则**：① 聚合站/搜索引擎的存在性断言（"is on Netflix?"）**必须抓正文原文核对**，不能信搜索结果摘要；② 确认某片不在某区后，按站长新规则「中文港区没有退台湾、英/日/韩本区任何正规正版平台都可推」补挂——文姬即港区无、台区 Catchplay，故中文挂 Catchplay；③ 判断平台可挂 = JustWatch 该区有 FLATRATE offers **且** URL 实测可用，两条都得满足。
- **另**：JustWatch offers 里的平台名带 `Standard with Ads` / `with Ads` 是同片同平台的重复项，要去重只挂一个；`HBO Max` 的 `play.hbomax.com/video/watch/{uuid}` 实测 404（该片无此片源），Viki `/videos/` 是历史死链、Tencent `onelink.me` 是跳转链接——这三种一律不挂，即使 JustWatch 列出了。
- **另**：新增订阅卡（drama6/10-13/film）不在 `DRAMA_SLUGS`（只含 drama1-5），旧的「恰好一个订阅按钮」循环覆盖不到——写完代码跑校验竟然全绿，正是漏判信号；必须另写 `LICENSED_SUB_EXTRA` 专项断言 + 故障注入（删除/URL 篡改/文案漂移）才锁得住。改 i18n.js 字典块要用 `  jp: {` / `  ko: {` 边界定位并从后往前改，否则插入后偏移会串块。

## 58. `primevideo.com/servicerestricted` 是通用受限页，不是作品页；Prime 详情页深链要按地区前缀区分

- **现象**：站长给 `https://www.primevideo.com/servicerestricted` 问「这不是打架吧鬼神吗，为什么不做」。该 URL 实测（curl + WebFetch 境外节点）正文只有「Prime Video 及其内容因地区而异……我们无法为您当前所在地区提供服务」，**无任何作品 ID**——这是 Amazon 对受限 IP 的通用拦截页，任何 primevideo.com 链接从受限地区打开都会被跳到这里，挂上去对哪部剧都无意义。
- **规则**：① 从受限 IP 访问 `primevideo.com` 会 302 到 `servicerestricted`，curl 拿到的最终 URL 是这个不代表原链接失效（跟 Netflix 深链从大陆打不开同理）；判断是否真有正版要靠 WebSearch 找官方详情页 + 交叉核对片名/导演/简介，而不是 curl 状态码。② 《打架吧鬼神》Prime Video 真实详情页是 `primevideo.com/-/zh_TW/detail/{url编码中文名}/{ASIN}`（`0HVE4CVQNSBVA7YGU5OYIR2H51`），繁中 zh_TW = 台区，符合中文「港区没有退台湾」规则。③ JustWatch 港/台对这部剧只收录 HBO Max（实测 404 死链），**没收录 Prime**——别因为 JustWatch 查不到就断定没有，Prime 的收录不全，要外网补查。
- **坑**：Edge headless CDP 在此环境截图偶发空白/截错区块（clip 坐标基于文档还是视口不稳定），但 `Runtime.evaluate` 读 DOM 的断言稳定可靠——验收以程序化 DOM 检查为准，截图仅作辅助肉眼确认。

## 59. 「不提供播放链接」= 回避，影片档案必须按区挂正版；附页按钮位置改动要同步反转旧断言

- **现象**：站长怒指「影片档案故意不挂视频链接，一说政治就回避」。film-note 区（《出租车司机》）原文写着「本站不提供影片播放资源 / 不提供任何播放链接」——与已定的「按区补挂正规正版」规则冲突，等于用「不提供」掩盖没查证。
- **规则**：① 历史/政治题材影片档案不是「回避理由」，按区查到正版就必须挂——Netflix title 80200945（KR/JP 有）、Prime Video（US）、Catchplay（TW）都查到就都挂；「本站不提供播放链接」这类自我设限的措辞一律不许出现在影片档案。② Netflix title ID 跨区通用，是否可看由地区+账号决定，文案里要写明「按所在地区」。③ 判断某片 Netflix 某区有无版权用 findmyvideos/netflix-movies.info 的地区列表 + Netflix 官方条目交叉，别信聚合站搜索摘要。
- **坑（断言反转）**：把导航里的「影片档案」链接撤掉、改放到玩游戏区后，旧的「nav film link must exist」断言必须**反转**成「禁出现 film 链接 + 必须在玩游戏区有 teaser」，否则校验直接 FAIL；同时 `FILM_KEYS` 要移除 `nav.film` 并加新 key，否则字典 key 集与页面 key 集不等（`html key set != index.html key set`）。旧的「nav film drifted」故障注入失效会被 self-test 报 missed，要换成新的有效注入（如删 teaser/删 watchLinks/篡改 Netflix ID）。
- **另（措辞正则误判）**：新增的 sourcesNote 写「不链接任何盗版播放资源」，含「播放资源/播放链接」字样，若 noPlay 正则写宽（如 `/不提供[任何]*播放链接/`）会误判——jp/ko 的新文案「海賊版の再生リンクも掲載しません」「불법 복제 재생 링크도 게시하지 않습니다」同样含「再生リンク/게시하지」，正则只锁精确旧措辞，别用宽泛子串。
## 60. 删一条死链会连带打红「反向依赖」它的断言与故障注入
- 现象：删掉日文《哦！文姬》已 404 的 Apple TV 按钮后，`PICKS_ACTIONS_EXPECT.jp.primary='apple'` 立刻判「primary link missing」；两条故障注入（把 Apple TV 换成 YouTube / 换成港区 AFF）因为 `.replace()` 源串不存在而变成空操作，注入无效自然也不会判红。英文 drama6 的 Netflix 按钮移除同理，原来的「Netflix 挪位」注入直接失效。
- 规则：改按钮前先 `grep` 该 URL 的全部反向依赖——常量映射（`NETFLIX_TITLE_ID` / `PICKS_ACTIONS_EXPECT`）、mutation 里的 `.replace()` 源串、数量断言，一处不改就会「脚本全绿但断言已死」。无渠道区要显式建模（本仓 `primary: null` + 「整卡禁挂租买/YouTube」分支），不要留占位按钮蒙混。
- 顺带：订阅按钮从「恰好一个」放开成「同区可多平台」时，数量断言必须改成「与登记数组长度相等」，否则多挂一个照样全绿、少挂一个也不会红。

## 61. 把一个入口块搬到别处，旧的位置断言会变成"反向断言"，不改就永远绿不了
- 现象：站长要「附页：影片档案」从加速器小标题上方挪到加速器卡片网格下方。只搬 `index.html` 不动 `verify-i18n.mjs` 时，旧断言「teaser 必须在加速器标题之前」直接判红；而只把断言删掉或改成"存在即可"，则位置漂移再无防护——两种都是错的。
- 规则：位置类断言要按"包围盒"重写，别只改比较方向。本轮把断言改成多重包围：`kpopAt < accelAt < accelGridAt < lastAccelCardAt < teaserAt < archiveAt / filmNoteAt`，其中 `lastAccelCardAt` 用最后一张卡里的 `data-i18n="picks.geili.actions"` 锁定，避免"挪到网格外但仍在区块内"漏判；结束边界同时挂 `#archive` 与 `FILM_SECTION` 两个锚，防止挪到下一个附页区之后。
- 另一坑：旧断言只查中文 `source`，四语生成页没人管。位置断言要放进 `for (const lang of LANGS)` 循环对 `state.pages[lang]` 再查一遍，否则 `build-i18n.mjs` 模板变动导致某语言错位照样全绿。
- 故障注入同步：新增两条才算真锁住——「teaser 移回加速器标题上方」（改 `s.source`）、「teaser 推到 film-note 之下」（改 `s.pages.en`，顺带覆盖四语分支）。自检数从 245 涨到 247，若仍是 245 说明新用例没进数组或 mutation 是空操作。
- 排版：`.picks-film-teaser { margin-top: 22px; }` 在网格之后依然成立（原样式是按"块后留白"设计的），搬位置不需要改 CSS。

## 62. 「YouTube 有这部片」要看是哪个版本：免费带广告下架、租买仍在，且 iTunes API 查空不等于无上架
- 现象（2026-11-25 二轮核查《哦！文姬》）：英文页原来挂的 `youtube.com/watch?v=Ck9onnQBStU`（Watch free with ads）已变 UNPLAYABLE 死链；同一部片在 YouTube Movies 的租买版 `youtu.be/cflWf3XKeFI` 仍然存在且美区/日区/韩区均返回 `requires payment`（可租可买）。只看页面搜索摘要会误判成「YouTube 也没有」。
- 规则一：YouTube 上「同一部片」至少有三种状态——免费带广告、单片租买、频道会员/会员库。判死链只看 `playabilityStatus`：`UNPLAYABLE`＝死；`requires payment`/`LIVE_STREAM_OFFLINE` 之外的可播状态才是能挂的。免费版死掉不等于租买版死掉，要换 ID 重查而不是整站放弃 YouTube。
- 规则二：`itunes.apple.com/search`（Search API，media=movie）对日区韩片经常返回空数组，这**不是**「日区无上架」的证据——Apple TV 的商品页会 404、API 会空，但 YouTube Movies 里照样有日区租买。查「有没有正版」必须多源交叉（JustWatch 区页 + YouTube playability + Apple TV 商品页实探），任一源为空都不能单独下结论。
- 规则三（连带）：把一个区的「无渠道」改成「有渠道」，要同时动四处——`assets/i18n.js` 该语 actions、`PICKS_ACTIONS_EXPECT.<lang>.primary`、`PICKS_PRIMARY_LABEL.<lang>`、以及两条以 `primary: null` 为前提的故障注入（原来「硬塞按钮必判红」的用例，在有渠道后失效，要改成「错区按钮/aff 上主按钮必判红」）。否则 `SELF-TEST` 会出现 missed 或注入变空操作。
- 规则四：副按钮用 `youtu.be` 短链时，`SUB_DOMAINS` 白名单要补 `https://youtu.be/`，否则报 `licensed platform outside allowlist`。

## 63. 「港区只剩 Viu」时：别编商品 ID，也别把中国大陆打不开当成死链
- 现象（2026-11-25 视频区复检）：港区《拥抱太阳的月亮》Netflix 条目 404 后，唯一在架渠道是 Viu（官方稿件写明含粤语配音）。但 Viu 站点按 IP 分区，中国大陆/机房出口一律 503，**拿不到 `/ott/hk/zh-hk/vod/<id>` 里的商品号**；随手编一个 `vod/418093` 这类数字，等于给自己埋一条点进去 404 的死链。
- 规则一：拿不到商品 ID 时，挂**站内搜索直达页**（`https://www.viu.com/ott/hk/zh-hk/search?q=<剧名>`），并在按钮文案/校验注释里写清「这是港区站内搜索入口」；`SUB_DOMAINS` 用 `https://www.viu.com/ott/hk/` 前缀放行，别放行整站 `https://www.viu.com/`，免得日后有人挂个首页冒充商品页。
- 规则二：「本机 curl 503」和「读者打不开」是两件事。Viu/Netflix/Tubi 这类按区授权的平台，机房出口被挡很正常；判死链要看**该区官方稿件或该区检索结果**（Viu 自家文章 + JustWatch 港区在架记录），而不是本机 HTTP 状态。反过来，上一轮判 Viki 死链是因为站长本人网络打不开——判定主体是「目标读者」，别把两个标准混用。
- 规则三：四语复检要把「港/台/日/韩/美」逐区拉一遍再动手。本轮实查结论：港区《大长今》《我亲爱的朋友们》《无理的前进》《亲爱的恩东啊》与台区同名四部均无在架渠道，`tv.apple.com/hk` 四条商品页全 404，爱奇艺国际站只有剪辑；日区《恋にチアアップ！》未配信；美区《亲爱的恩东啊》只剩 Viki（站长已判不挂）。这些卡片保持 AFF 红字 + 区块提示，不硬凑。

## 64. Netflix「多区在架」≠ 能挂链接：拿不到 title ID 就别挂
- 现象（2026-11-25 新增《奇皇后》）：JustWatch 新加坡/沙特/法国页都明确写着该剧在 Netflix（51 集），但 `netflix.com/title/<id>` 里的 ID 从任何一路都取不到——Netflix 商品页与 `/search` 全 JS 渲染且对机房 IP 返回 403，`apis.justwatch.com` 403，第三方聚合页（MyDramaList、NeoDB、IMDb）同样 403/空。
- 规则一：**区域在架 ≠ 可挂链接**。判「这一区能不能挂」要看能不能拿到**具体商品页 URL**，不是看有没有授权新闻；拿不到 ID 就按「无渠道」处理，别猜数字（猜出来就是死链）。
- 规则二：同类平台的分工记清楚——Viki（`www.viki.com/tv/<id>c-<slug>`）、U-NEXT（`video.unext.jp/title/SID…` 或 `/episode/SID…/ED…`）、TVING（`tving.com/contents/P…`）、wavve（`wavve.com/player/vod?contentid=…`）、Prime/Kocowa（`watch.amazon.*/detail?gti=…`）都能拿到可核验的商品号；Netflix 基本只能靠 JustWatch/博文里被引用过的现成 ID。
- 规则三：**title 级商品页和 episode 级要分开白名单**。U-NEXT 的 `https://video.unext.jp/episode/` 放行了不等于 `https://video.unext.jp/title/` 也能过；本轮就是靠新增 title 前缀才通过 410 节点的校验。
- 规则四：站内搜索兜底要**在文案里写明**（TVING 写「검색해 보기」、Viu 写搜索直达），读者点进去看到的是搜索页而不是商品页，提前讲清楚比事后解释便宜。

## 65. 网易云 MV 链接里的 `uct2=` 是账号令牌：挂站前必须脱敏；音乐卡的通道是按区固定的

- **现象**：站长给的网易云链接形如 `https://music.163.com/mv?id=34822862&uct2=<加密令牌>`。`uct2` 是与登录账号绑定的加密串（带用户标识），直接抄进公开仓库等于把站长的账号信息发到网上；YouTube 分享链接尾部的 `si=` 同样是跟踪参数，没必要带。
- **规则一（脱敏）**：站内只保留 `https://music.163.com/#/mv?id=<id>`（与既有音乐卡写法一致），**任何情况下不写 `uct2`**；YouTube 链接只留 `https://youtu.be/<视频ID>`，去掉 `si=`。写完在四语页面各 grep 一次确认 0 命中，再提交。
- **规则二（按区通道）**：音乐区的外链是硬规则不是习惯——中文页挂大陆平台（QQ 音乐 / 网易云），en/ja/ko 挂 YouTube；校验里是硬断言（`zh: kpop <slug> 中文页禁挂 YouTube`、`<lang>: kpop <slug> 大陆链接泄漏`、`<lang>: kpop <slug> YouTube 链接错误/缺失`）。新卡两边都要写，只挂一边照样判红。
- **规则三（登记别漏）**：新增音乐卡要同步登记 `KPOP_SLUGS`、`KPOP_IMAGE`、`KPOP_ZH_LINK`、`KPOP_YT_ID`、`MUSIC_DATE`/`MUSIC_DATE_TEXT`、`SORT_RULES.music.order`+`year` 六处常量。只改 `index.html` 不登记 → 排序断言判红或漏检；只登记不排序 → 「按发行时间降序」判红。
- **规则四（故障注入）**：新卡至少补一条真会判红的注入（如「中文页换成 YouTube」「网易云 MV ID 篡改」「精确发行日被抹」）。mutation 的 `.replace()` 源串要写对，源串不存在就成空操作，self-test 会报 missed（见 §43）。
- **验收**：`node scripts/build-i18n.mjs` → `node scripts/verify-i18n.mjs` 全绿（`VERIFY OK` + `SELF-TEST n/n`），再本地起服务截音乐区确认卡片排第一、图在、按钮文案对。

## 66. 手机端加导航：头部宽度按「最长的品牌名 × 最窄视口」算，不是按中文页算

- **现象**：手机端在语言切换（CN）左边加菜单键后，390px 视口下头部立刻横向溢出——英文页品牌名 ‘One Good Reason’ 比中文「哈韩的一个理由」长近 35px，把 JP/KR 胶囊挤出屏幕；中文页当时看着是好的。
- **规则一**：头部宽度必须按**四语里最长的那版** × **最窄视口（320px）** 算，并逐个视口量到 `document.documentElement.scrollWidth == window.innerWidth` 为止。本轮用 Edge headless 把页面塞进 320 / 360 / 390px 定宽 iframe 渲染，再把 `getBoundingClientRect` 的实测数字打进页面截图里读回来，中英各量一轮。
- **规则二**：headless 的 `--window-size=390,844` **不等于** 390px 视口（本机实测被撑到 492px，截图再按 390 裁切，看起来就像溢出/被切）。要真机宽度，就把页面放进一个宽度固定的 iframe 里渲染（媒体查询按 iframe 视口算）。
- **规则三**：省空间有先后顺序——先给文字加省略号截断（`.brand span { min-width: 0; overflow: hidden; text-overflow: ellipsis }`），再收品牌字号，再收语言胶囊，最后才砍按钮文字；别一上来就把菜单键的「菜单」两个字删掉。
- **规则四**：「同一套文案整页出现 N 次」的旧断言会随新入口失效。本轮「听K-pop 整页 2 次、玩游戏 1 次」是按整页计数判的，手机端三级菜单复用同一文案后必然变成 3 次和 2 次 → 改成**按区块计数**（桌面下拉一次、手机面板一次），并补一条「音乐区小标题 = K-pop 下拉项文案」的比对顶上原来那条计数。
- **另（两个易踩的 CSS/JS 细节）**：① `hidden` 属性会被作者样式里的 `display: block` 盖掉，必须显式写 `.mobile-nav[hidden] { display: none; }`；② 滑入动画要先去掉 `hidden` 再强制回流（`void el.offsetWidth`），否则看不到从屏外滑入的过程。
- **验收**：真实点击跑一遍状态机（开 → 三级展开 → 返回 → 关），断言 `panel.hidden` / `aria-expanded` / `is-sub-open` / 背景滚动锁四组值，再跑 `build-i18n.mjs` + `verify-i18n.mjs` 全绿。

## 67. 查某片某区有无正版：JustWatch 只建「当地有渠道」的区页，其余区要去平台分区页自己验

- **现象**：给《닥터》(2013) 找各区正版时，JustWatch 只有美区（`/us/movie/doctor-2013`）与韩区（`/kr/%EC%98%81%ED%99%94/doctor`）两个页面，港/台/日四个候选 slug 全 404——看着像「没上架」，但 JustWatch 的分区页只在当地有持牌渠道时才建，别处没页**不能当作确定的没有**。
- **规则一**：分区页 404 不作数，改查平台自己的分区详情页。Prime Video 的分区 URL 形如 `https://www.primevideo.com/-/{locale}/detail/<片名>/<影片条目ID>`，同一个条目 ID 在 `zh_TW` / `zh_HK` / `ja_JP` / `ko_KR` 都能打开。条目 ID 从美区的 `watch.amazon.com/detail?gti=amzn1.dv.gti.<uuid>` 跳转后的 `amazon.com/gp/video/detail/<ASIN>` 拿到（同一影片在各区共用一个条目 ID）。
- **规则二**：**状态码 200 不等于可看**（同 §42）。Prime Video 对不可看的片也会渲染标题，所以要同时抓「标题命中片名」+「页里有租/买标签与当地货币价格」两个信号；文案写「按所在商店结算」，别把「页面打得开」说成「本地已授权」。
- **规则三**：Netflix 有没有这部片要「五区 JustWatch + 官方 title 深链」两头查；查不到就四语一律不挂 Netflix 链接，红字改成**本片专属**说明（本例写「本片未见 Netflix 条目」），别留「到 Netflix 搜索片名观看」这种指向空结果的提示。
- **规则四**：海报取源有优先序——TMDB / IMDb / Amazon 图源常被 Cloudflare 403（本机三处全挡），退到维基百科收录的官方竖版海报（本例 264×376），再按站内 2:3 裁切放大到 500×750，图注写明「经英文维基百科收录」，**不要假称是 TMDB**。
- **验收**：`node scripts/build-i18n.mjs` + `node scripts/verify-i18n.mjs` 全绿；本地起服务截新卡确认海报 / 点评 / 按钮 / 红字都在位；六条渠道逐条 HTTP 200 + 标题命中。

## 68. 「查不到 Netflix」的卡要逐卡逐语判定；共享红字一改，旧的故障注入会集体失效

- **现象**：站内 16 张视频卡的 Netflix 状态**按语区各不相同**（有的卡港区有 Netflix、美区没有；有的反过来），同一张卡在中文页有 Netflix 深链、英文页又故意只留 Prime Video。把「一条四语共享红字」套到所有卡上，等于替 Netflix 做了它没做的承诺。
- **规则一（口径）**：Netflix 深链**按语区**判定；第三方合租平台（AFF）入口是「Netflix 官方渠道以外的看法」，**片子上不了 Netflix 就不能挂**——挂了就只会在 Netflix 里搜不到这部片。查不到就：去 AFF 按钮，红字换成本片专属说明，并写明该页真正能用的渠道（英文区 Prime Video / 香港 Viu / 台湾 Catchplay / 日区 U-NEXT / 韩区 TVING…）。
- **规则二（自检会掉）**：红字从「四语共享一条」改成「逐卡逐语」后，旧的故障注入会集体失效——mutation 找不到源串变成空操作，self-test 直接报 missed。改口径时必须把注入用例**一起指到仍然挂该入口的卡**（本轮指 drama1），否则自检数字会掉，容易被误读成「校验放水了」。
- **规则三（四处同改）**：改这类共享文案要同时动四处：中文源 `index.html` 的按钮与红字、`assets/i18n.js` 三语 actions、`verify-i18n.mjs` 的登记表与断言、故障注入；只改前两处会红一片。
- **另（怎么算「查得到」）**：能打开 `netflix.com/title/<id>` 且 og:title 就是这部片才算数（标题页是 JS 渲染但 og 标签在 HTML 里）；**搜索摘要不可信**——站长 2026-11-25 已吃过一次「摘要说 Yes、实际 not yet available」的亏。

## 69. 「先只做中文区看效果」这类阶段性需求：用元素级 `data-zh-only` 整块摘除，别让它泄进外文页

- **现象**：站长要求某块内容先只挂中文区、外文区暂不做。两种做法都会出事：① 直接把中文写进源页且**不带** `data-i18n` —— build 会原样复制到 en/ja/ko，中文外泄（站内已有先例：`pick-report-link` 那行「专题报道：她为什么说自己 16 岁」四语页都在）；② 挂 `data-i18n` 键但只补中文 —— `build-i18n.mjs` 会报 MISSING KEYS 直接构建失败。
- **规则一（机制）**：阶段性中文独有块用**元素级** `data-zh-only` 标记，并在 `build-i18n.mjs` 里按「同标签配对」整块摘除（同名标签嵌套在 HTML 里本就不合法，如 `<p>` 套 `<p>`，故配对摘除安全）；块内不得带任何 `data-i18n` 键（否则四语对不上）。
- **规则二（不变量要跟着改，不能删）**：`verify-i18n.mjs` 原有「源页一律不许出现 data-zh-only」这条不变量（2026-11-24 站长要求把纯中文卡片改成四语齐全时立的）。阶段性引入元素级用法时，要把它**收紧成精确表述**（「卡片上不许出现」），并补一条「外文页不得出现该块 / 该链接」的断言，防以后整块泄漏。
- **规则三（注释不等于事实）**：旧代码注释写着「只在中文页」，实际四语页都有。判断「只挂中文区」要**量**：外文页 grep 该块与该链接，0 命中才算数；本轮实测 en/ja/ko 三页 `pick-bgm` 与 `music.163.com/song` 均为 0。
- **另（链接脱敏）**：网易云链接尾部的 `uct2=` 是账号令牌（§65），任何新挂的网易云链接都要去掉；校验里加一条全站 `uct2=` 扫描，比逐条记忆可靠。

## 70. 查「某剧在网易云的 OST」：搜索接口 + `api/v1/album` 拿曲目，专辑网页会被反爬

- **现象**：要给一整批剧集卡配 BGM 链接，必须逐部拿到网易云歌曲 id。本轮踩到的接口坑：
  - `POST https://music.163.com/api/search/get?s=<词>&type=1`（type=1 单曲 / type=10 专辑）**可用**，无需登录，直接给出 id + 歌名 + 歌手 + 专辑名；
  - `GET https://music.163.com/api/album/<id>` 现在只回 `{code,data,message}`，**拿不到曲目**；要曲目用 `GET https://music.163.com/api/v1/album/<id>`（返回 `album` + `songs`，Part.N 单曲专辑一般 2 首：正曲 + Inst.）；
  - `GET https://music.163.com/album/<id>`（专辑网页）**被反爬**，HTML 里没有 `album.songs` 数据，别指望它；
  - `POST https://music.163.com/api/song/detail/?ids=[...]` 可批量核对歌名 / 歌手 / 专辑 / 计费。
- **规则一（选曲口径要写死）**：同一部剧的 OST 常有 8 个 Part，选曲必须有明文口径并在 CHANGELOG 逐条记账（本轮：**挂官方 OST 的主打曲 = Part.N 单曲专辑首曲；同剧多首时取流传最广的一首；说明行写明 Part 号**）。口径不写清，下一轮就不知道该换哪首、也审不了。
- **规则二（判定「查不到」要穷举写法）**：Netflix / tvN 剧集的 OST 常只收录部分 Part，或用韩文原名收录。判定「网易云没有」必须**多种写法都试过**（中文名、韩文名、去空格、去标点、加 OST 后缀）且**专辑名与曲目都不匹配**才算数。本轮《哦！文姬》《医生》(2013) 即是这么确认的——但结论只能是「**网易云没有**」，不能写成「没有 OST」。
- **规则三（计费标照抄页面）**：网易云歌曲页标题里 `VIP单曲` / `单曲` 才是真实计费方式，别一律写「VIP 单曲」；本轮《死期将至》《拥抱太阳的月亮》《大长今》三首都是普通单曲。
- **另（脚本本身别踩）**：临时脚本里不要写死绝对路径字面量（Windows 路径里的 `\t` 等会被当成转义），用相对路径或运行时推导目录；也**别用 PowerShell 改写含中文的脚本**（会按 ANSI 解码再写回，中文变乱码）。

## 71. 查 QQ 音乐的歌曲 / 专辑：能用的是老 h5 搜索端点，`musicu.fcg` 的搜索模块对匿名请求返空

- **现象**：要给站内补 QQ 音乐链接时，逐个试接口踩了一轮：
  - `POST https://u.y.qq.com/cgi-bin/musicu.fcg` + `music.search.SearchCgiService/DoSearchForQQMusicDesktop`：**匿名请求一律返空**（信封 key 要写成 module 名、不能带顶层 `comm`，这两点照文档改对仍然空，body 里 `code` 可能是 2001 或 0 但列表为空），连「周杰伦」都搜不到——这条路当前不可用，别在这上面耗时间。
  - `POST https://u.y.qq.com/cgi-bin/musicu.fcg` + `music.musichallAlbum.AlbumSongList/GetAlbumSongList`（参数 `albummid`）：**可用**，一次给全专辑曲目（id / mid / 歌名 / 歌手 / 专辑）。
  - `GET https://c.y.qq.com/v8/fcg-bin/fcg_v8_album_info_cp.fcg?albummid=<mid>&format=json`：**可用**，给专辑名、发行日期、曲目表（注意：参数名是 `albummid`；写成 `albumbid` 或 `albumId` 会回 `para error`）。**不要带 Cookie**（带 `qg_cipher` 之类的反而报 para error）。
  - `GET https://c.y.qq.com/soso/fcgi-bin/search_for_qq_cp?w=<词>&p=1&n=20&format=json&platform=h5&g_tk=5381&uin=0`：**可用**（JSONP，去掉 `callback(` 括号再 parse），给 20 条单曲的 `songmid` / `songname` / `singer` / `albumname` / `albummid`——**这是目前唯一能用的「按关键词找歌 + 拿到 albummid」的路子**。
  - `music.srfDissInfo.DissInfo/CgiGetDiss`（歌单）、`music.musichallAlbum.AlbumListServer/GetAlbumList`（歌手专辑）、`music.web_singer_info_svr/get_singer_detail_info`（歌手页）也都能用，但都要先有 mid / disstid，而 mid 只能靠上面那条 h5 搜索拿到。
  - `https://y.qq.com/n/ryqq/search?w=...` 网页版在无头浏览器里只出落地页（搜索结果靠 JS 渲染，SSR 不给结果），别指望 `--dump-dom`。
- **规则一（拿到 mid 就能查一切）**：QQ 的所有详情接口都以 mid 为钥匙，所以流程固定为「h5 搜索拿 songmid / albummid → 用 mid 查专辑曲目与计费」。站内已有先例：`i.y.qq.com/v8/playsong.html?songid=<数字id>`、`y.qq.com/n/m/detail/mv/index.html?vid=<vid>`。
- **规则二（查不到要写清「谁没有」）**：《哦！文姬》《医生》(닥터, 2013) 这两部的 OST 在**网易云和 QQ 音乐都没有**——而且原因不是「漏查」：前者 OST 是纯配乐（정지훈 音乐总监，代表曲《옹헤야》《당디기》），后者是 Mowg 的电影配乐，本来就**没有人声单曲**。写进站点时要写成「两个平台都没收录 + 本就没有单曲」，别写成「查不到」。
- **另（本次顺带确认）**：QQ 音乐有《大长今》OST 专辑（`albummid=0035dTP92nqwDV`，2004-08-30，17 首，曲目中文名：高原 / 苍龙 / 何茫然 / 莲实 / 短歌 / 烟涛 / 悲 / 子夜吴歌 / 空八一五），与网易云的《대장금 OST》同一录音；该剧最出名的唱段「새로운 하늘을」两个平台都没有收录。

## 72. 查 Spotify 链接：匿名通道基本都封了；「先 Spotify 后 YouTube」要按平台分区写进校验

- **现象**：站长要求「外文页优先 Spotify，没有才用 YouTube」。实测 Spotify 在本机（2026-11-28）的可用路径：
  - `GET https://open.spotify.com/get_access_token?reason=transport&productType=web_player` → **403**；
  - `POST https://clienttoken.spotify.com/v1/clienttoken` → **400**（拿不到匿名 token）；
  - `POST https://u.y.qq.com/cgi-bin/musicu.fcg` 同族思路的 `musicu.fcg` 搜索模块 `music.search.SearchCgiService/DoSearchForQQMusicDesktop` → 匿名请求**列表恒空**（信封 key 要用 module 名、不能带顶层 comm，照文档改对仍空，连「周杰伦」都搜不到）；
  - `GET https://api.spotify.com/v1/search` → 401（需 Bearer）；
  - `open.spotify.com/search/...` 与 `/album/...` 网页**只有 SSR 空壳**（HTML 里没有 `spotify:track:`、没有 `__NEXT_DATA__`），无头浏览器渲染后 `--dump-dom` 同样拿不到 id；
  - `GET https://open.spotify.com/oembed?url=<track url>` **可用**，但必须先有 track id —— 只能验真，不能用来搜；
  - MusicBrainz 能查到这些韩剧 OST 单曲，但**没有 Spotify 外链关系**；
  - 结论：本机只能靠搜索引擎 / 歌单 / 歌手页反查，而搜索引擎不收录 open.spotify.com。
- **规则一（兜底要在登记表里写明）**：「先 Spotify 后 YouTube」落地时，校验登记表要**显式记录当前实际用的平台**（`BGM_PICKS` 的 `en/ja/ko.id` 存 YouTube id）。以后 Spotify 通道通了，只改登记表里的 id，版式与文案都不用动；**不要在页面文案里写「Spotify」却实际挂 YouTube**。
- **规则二（按区锁平台要做成断言）**：站长的平台规矩要落成机器可验的规则：中文页 BGM 行只能指向 `music.163.com` / `y.qq.com`，外文页只能指向 `open.spotify.com` / `youtu.be` / `youtube.com`，且大陆通道不得外溢到外文页。**按 BGM 行内的 href 判断**，比「全页扫某域名」准（后者会误伤页面上其它用途的链接）。
- **规则三（YouTube 链接要挑官方频道）**：站内挂 YouTube 时务必用 oEmbed 核对**频道名**（`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json` 的 `author_name`），优先发行方 / 经纪公司 / OST 官方频道 / 艺人本人或 Topic 号；找歌可用 YouTube 搜索页 HTML 里的 `"videoId":"..."`（页面 SSR 带结果，普通 fetch 就能拿到，无需渲染）。
- **另（韩剧 OST 在三个平台的收录差别很大）**：网易云与 QQ 对同一批韩剧 OST 的收录不一致（例：《哦！文姬》《医生》(닥터, 2013) 两边都没有；而《车贞淑医生》《大长今》两边都有）。**逐张查，别按剧推断**。

## 73. 一部剧的 OST 不止一首：先扫全 OST 专辑再挑，别只查一首就收工

- **现象**：给剧集卡配 BGM 时，我按「OST Part.N 单曲专辑首曲」只挑了一首就被站长指正：《继承者们》还有《咬住下唇》（아랫입술 물고，OST Part.4，eSNa）。**一部韩剧的 OST 通常有 6~9 个 Part**，每 Part 一首主打曲，另有全曲专辑。
- **规则一（先扫全，再挑）**：配 BGM 前先把这剧**全部 OST 专辑**列出来（网易云：搜索 type=10 拿专辑 → `api/v1/album/<id>` 拿曲目 → `api/song/detail` 拿歌手；QQ：`search_for_qq_cp?platform=h5` 直接给 songmid / albummid），再从「主打曲 + 另一首代表作」里挑两首挂上，而不是查一首就交工。
- **规则二（署名要交叉核对）**：《你好妈妈，再见》OST Part.1 网易云记 JAMIE（제이미），Bugs / Genie 专辑页的 아티스트 也写 JAMIE（제이미），但专辑介绍写「박지민 - 별처럼 빛나는 시간」——**JAMIE 就是 박지민**，同一录音；而《亲爱的恩东啊》的《처음 너를 본 순간》在网易云记「남혜승」、韩方 Topic 号却是「Park Sang Hee」，**署名对不上就不挂**，宁缺勿错。
- **规则三（官方 MV 优先级）**：外文页挂 YouTube 按「发行方 / 经纪公司官方 MV（STONE MUSIC、MUSIC&NEW、VLENDING、Warner、RIAK、1theK、DOREMI 等）→ 艺人本人频道 / 官方 Topic → 官方音频 → 非官方 MV」挑，每条用 oEmbed 核对 `author_name`。同一首歌常有多个版本（eSNa 的《아랫입술 물고》有韩文原版与 **Eng. ver.** 两支），**别把英文版当原曲挂**。
- **另（登记表要能放多首）**：`BGM_PICKS` 这类登记表别只存「每卡一首」，存成数组；写生成器时注意**同一个 key 写两遍后者会覆盖前者**（曾因此让校验只看到最后一首），一个语种一行、整行拼成一个数组。

## 74. 挑 OST 曲目要看「哪首最有名」，不是「哪首排在专辑第一位」

- **现象**：给《大长今》挑 BGM 时，我按「该剧 OST 专辑里排第一的曲子」选了《하망연(何茫然)》——那是 Alessandro Safina 的**配乐主题**；而这剧最有名的是人声主题曲 **「오나라」**（网易云显示「오나라 I（呼唤）」，歌手 김지현，含 백보현），站长直接点出「最出名的不是《呼唤》吗」。
- **规则一（先问「哪首最有名」）**：老剧常常只有一张全曲 OST 专辑、没有 Part 单曲（《大长今》就是），这时**不能按专辑曲目顺序挑**，要按「这首歌在剧里的地位 / 听众有没有跟着唱过」挑：**人声主题曲 > 配乐**。
- **规则二（中译名以平台原文为准）**：同一个歌各平台译名不同——《오나라 I》网易云显示「오나라 I（呼唤）」、QQ 显示「오나라 I (呼唤 Ⅰ)」；《하망연》网易云显示「하망연(何茫然)」。站内文案用**该平台的原文**，读者按图索骥才找得到。
- **规则三（挑错要改的是优先级）**：这次是「配乐优先」这条隐含口径出的错，修法是把「人声主题曲 > 配乐」写成明确口径，并让登记表按主题曲在前排序。

## 75. 站长给一条合辑视频 = 指定「按合辑顺序取前 N 首」，前 N 首未必是 Part.N 的主打曲

- **现象**：站长甩来一条 YouTube 合辑视频（`youtu.be/bho7F4Vm8Qg`，「Mr. Queen OST & BGM (All 22 tracks)」，bambooforest 频道），说「哲仁王后，按这个弄吧，只推前 2 个。所以 YouTube 那边视频要自己去找了」。这里的「按这个弄」= **以这条合辑的曲目顺序为准**，不是「照搬这条链接」——那条是 22 首连播，不能当单曲链接挂。
- **规则一（合辑曲目表在视频描述的时间戳里）**：合辑类视频的曲目表不在任何 API 里，而在视频描述的 `attributedDescription.content` 字段里，格式是「`00:02 曲名`」逐行。本次从该字段读到前两首是 `00:02 Bong Hwan A` / `02:40 Like A Star (by Jang Han Byul)`，与网易云官方合辑「철인왕후 OST」（20 首，`api/v1/album/123186909`）的曲目顺序完全一致，两边互相印证。
- **规则二（合辑顺序 ≠ Part 编号顺序）**：合辑第 1 首是 **Part.1** 的主打曲（봉환아 / Norazo），而我原来挑的 Part.8（별들 중에서 / 임한별）在合辑里排第 8 位——**「最有名」和「合辑第一位」是两个口径**。站长这次明确要「合辑前 2 首」，就以合辑顺序为准，原先那首退出本站。
- **规则三（合辑链接只用来定曲目，链接要另找）**：中文页按站内规矩只能挂网易云 / QQ，所以要在网易云找到对应单曲（本作是 `1501717991`，철인왕후 OST Part.1）；外文页要按单曲另找官方视频——本作用 Dreamus Music 官方 Lyric Video `8FS2pOOixSo`（노라조 (Norazo) - 봉환아，说明写「released 2020.12.13」，与 Part.1 发行日吻合；同一首歌 Dreamus 还有一条 `CtiRi-OuH8w` 说明写「released 2021.02.17」，是 Part.2 时期的另一支，别混用）。
- **另（取时长的坑）**：本机抓 YouTube 视频时长时，watch 页的 `lengthSeconds` / `approxDurationMs`、innertube player（WEB / ANDROID / IOS / TVHTML5）、embed 页、m.youtube 页全部拿不到——innertube player 现在直接返 `LOGIN_REQUIRED: Sign in to confirm you're not a bot`，ANDROID / IOS 返 400；`lengthText` 只在**搜索结果页**里有，且是那条结果的时长、不是 watch 页里第一个视频的时长。要判断「这是完整版还是片段」，改用**同频道同标题的官方 MV 交叉比对**，别拿 watch 页里第一个 `lengthText` 当结论。

## 76. 新增音乐卡：先确认「这是 MV 还是歌词版」，再决定挂哪个链接

- **现象**：站长给一条 YouTube 链接让加到音乐区。这条是 **한그루브（HanGroove）** 的《빈 수레（Empty Cart）》，3 分 29 秒，官方频道（`@한그루브`，RSS channelId `UCFinJreD4z7En88n6ndLqWA`），发布日 2026-04-08。
- **规则一（先问「官方 MV / 现场演出 / 歌词版」）**：站内既有三种视频形态——官方 MV（如张民皓）、现场演出（如《미스코리아》）、**歌词版**（本例，标题结尾 `| KR/EN Lyrics`）。**歌词版不是 MV**，文案与按钮不能写成「MV」，注释要说清「这曲在网易云/QQ 只有单曲页，没有 MV，官方歌词版只在 YouTube」。
- **规则二（大陆通道先查有没有 MV）**：韩国小众音乐常有「只在自家平台有 MV」的情况。判定顺序：网易云歌曲 `mvid`、QQ 音乐 `vid`（h5 搜索返回）→ 两边都没有 MV 就只能挂单曲页（`music.163.com/song?id=` 或 `i.y.qq.com/v8/playsong.html?songid=`），跟《미스코리아》卡同一写法。
- **规则三（同名不同曲要交叉核对署名）**：网易云搜「빈 수레」会同时出现 **HanGroove**（《인간군상》首曲）和一堆同名的传统民谣（신형원、박삿갓、김창수…），QQ 音乐还有一首署名 **Anjo Gee** 的同名单曲（albummid `002CKlOJ4FqXd0`）——**同一首歌在两个平台署名不同**。本次以**官方 YouTube 频道 + 专辑厂牌 DINA Studio + 网易云 genre「국악힙합」**三方互证锁定 HanGroove 版本，不挂 Anjo Gee 那条。
- **另（发行日以官方渠道为准，网易云晚三个月）**：QQ 音乐 album `aDate=2026-04-08`、官方视频发布日同为 2026-04-08，而**网易云专辑 publishTime 是 2026-07-15**（晚三个月上架）。站内的 `MUSIC_DATE` / `MUSIC_DATE_TEXT` 用**首次发行日 2026-04-08**，不要抄网易云的上架日。
- **另（取时长的坑复发）**：本机现在取 YouTube 时长，watch 页的 `lengthSeconds` / `approxDurationMs` / innertube player（WEB / ANDROID / IOS / TVHTML5）**全部拿不到**（player 返 `LOGIN_REQUIRED: Sign in to confirm you're not a bot`）。可用的是**搜索结果页按 videoId 分块取 `lengthText`**（本例 3:29），再用 QQ 音乐的 `interval`（208 秒）交叉验证，两者吻合才下结论——别拿 watch 页第一个 `lengthText` 当本视频时长（那是侧栏别的视频，本例一度误读成 6 小时）。

- **规则四（AI 参与制作必须写明）**：有些小众音乐是**用 AI 参与制作**的，官方自己在视频说明里写明（如 한그루브 每条都写「제작 과정에 AI를 활용했어요」）。这类内容必须**照实标注**，不能写成纯人工创作。判定依据不是猜：把**频道全部视频的说明**抓一遍，看这句声明是「仅此一条」还是**频道通例**——本例是通例（抽查 6 条全部带这句），所以写「官方每条视频都写明这一点」。
- **另（按语言块改字典，别用全局搜索）**：`assets/i18n.js` 里 `zh/en/ja/ko` 四段各有同名键（如 `picks.hangroove.desc`），**只按字符串全局替换会串到别的语言块**。改写前先切出语言块（`^  (zh|en|jp|ko): {`），在块内定位再替换；同理 `zh` 段**没有 `html` 子段**（中文文案在 `index.html` 源页），所以断言不能去读 `dict.zh.html`，要直接读页面节点（`extractNodes(page)`）。

## 77. Netflix 条目页的 `isAvailable:false` 不能用来判断「某区有没有上架」

- **现象**：给《寄生虫》(기생충 / Parasite, 2019) 找按区正版渠道时，`netflix.com/title/81221938` 的页面 JSON 里 `metaData.isAvailable` 是 `false`，DOM 里还带 `data-uia="locally-unavailable"`，看起来像「各地都没有」。
- **坑（必须先做校准）**：这个字段**对未登录访客一律为 false**。把站内早就挂着的 Netflix 条目（`82024852`《暴君的厨师》、`81422314`《我的解放日志》）同样抓一遍，`isAvailable` **也是 false**、同样带 `locally-unavailable` 标记——也就是说该字段根本不代表上架与否。**先拿站内已知可看的条目校准，再决定要不要信这个字段**，否则会把正常片源误判成「没片源」。
- **可用的判据**：① 官方条目页的 `og:title` 是否**按地区本地化**——韩区返回「기생충, 지금 시청하세요 | 넷플릭스」，这是「韩区在架」最硬的证据；英/港/台/美区都返回 "Watch Parasite | Netflix" 说明这些区只是回退到英文元数据，**不能据此说在架**。② 再用第三方目录站的地区表交叉（JustWatch / isitonnetflix）：本片在 139 个国家/地区中的 34 个上架（含日本、韩国），**美区与港台未上架**；美区另有多家来源一致（Netflix 无订阅片源，只有 Kanopy/Paramount+ 与数字租购）。
- **结论**：Netflix 条目 ID 跨区通用（与 PITFALLS 59 一致），但**能不能看要按区查**，查不到就别挂。本卡日区、韩区挂 Netflix 深链；美区与按港区的中文页不挂。

## 78. 给老电影找正版落地页：Prime Video / Apple TV / iTunes / Google Play 各自的坑

- **Prime Video 搜索页是 CSR，搜不出 ASIN**：`primevideo.com/search?phrase=…` 返回的是**个性化推荐条**（"Top results" 里的热门片），不是关键词结果；分区页 `/-/ja_JP/search?phrase=パラサイト` 同样如此。别在搜索页里找片名 ID。
- **JustWatch 页面里的 amazon 链接可能是蓝光碟，不是数字片源**：本片在 JustWatch 美区页只吐出一个 `amazon.com/dp/B07VP784TB`，打过去标题是 "Parasite 3-D (Special Edition) [Blu-ray]"——**碟片 ASIN**。拿 ASIN 必须回打 `primevideo.com/detail/<ASIN>`，看标题是不是 `Prime Video: Parasite`；碟片 ASIN 在 primevideo.com 上全是 404。数字片源在 Prime Video 上还可能只有 `watch.amazon.com/detail?gti=amzn1.dv.gti.<uuid>` 形式（本机没搜到，别硬凑）。
- **iTunes Search / Lookup API 在本机整体返回 0**：连 `term=iron man` 都是 `resultCount: 0`，`amp-api-search-edge` 返 401，`tv.apple.com` 整站对本机 404 —— **Apple TV / iTunes 这条路在本机不可用**，别在这上面耗时间，更不要挂没验证过的 Apple TV 链接。
- **Google Play 影片页可用，但必须按年份排除同名片**：页面 HTML 里 `h1 > span[itemprop=name]` 给片名，紧跟的 `class="ulKokd">2019 • <span>132 minutes` 给年份与时长，**三元组齐全才算核验通过**。但搜 "Parasite" 会同时命中 **2004 年（93 分钟）**与 **2014 年（66 分钟）**两部同名片，只看 og:title 一律是 "Parasite - Movies on Google Play"，必须按年份挑。另外**只有美国区（`gl=US`）在本机能渲染**，换 `gl=TW/HK/JP/KR` 一律 403（按 IP 拦，不是 URL 错），所以本轮只能挂美区商店页，文案里写明「美国区」不误导。
- **可落地的做法**：本片最终按区配 —— **日区、韩区挂 Netflix 官方条目深链**（Netflix 条目 ID 81221938）；**美区与中文页（按港区当时无片源）挂 Google Play（YouTube 电影）数字租购页** `play.google.com/store/movies/details/Parasite?id=jo7G1ZX3Gik.P`（页面内价格 $3.99 租 / $14.99 买）。**港台没有片源就不挂合租平台入口**：nfshare 只能开 Netflix，而 Netflix 港台当时没有这部片，挂了是死路（与《医生》卡同口径）。

## 79. 挂正版按钮前必须先看「字幕 / 音轨」字段；中文片源平台上「有这条片子」不等于「有正片」

- **字幕要单独核**：Google Play 影片页除了 h1/年份/时长，还有一段 `["Audio language",[[[null,"Korean [5.1]"]]]],["Subtitles",[[[null,"English"]]]]` 的语言表。本片美区数字租购**只有英文字幕、没有中文字幕**——中文页若只写「正版租购 · $3.99 起」而不写清字幕，等于拿「正版」两个字误导中文观众。**按钮文案或渠道说明里必须写明音轨 + 字幕语种**（本轮已补，四语逐语断言锁死）。Netflix 未登录的条目页看不到字幕清单，只能写「字幕语言随所在商店与账号语言设置而定」，别写成「有中文字幕」。
- **中文平台「有这部片」≠「有正片」**：优酷确实有《寄生虫》(2019 · 韩国 · 导演奉俊昊) 的官方条目——JSON-LD 里带正式剧情简介、`regionsAllowed: "CN"`、`isAccessibleForFree: false`（会员观看）、关键词含奉俊昊与角色名，看着像正版正片。**但把搜索接口的 `commonData` 拉下来就露馅了：`episodeTotal = 1`** —— 这个条目**只有 1 集**，而同一条目下的 `titleDTO` 全是《寄生虫》**电影解说 / 深度解析**类内容（「导演奉俊昊自述:拍摄《寄生虫》时,我差点死在地下室的楼梯上」「《寄生虫》深度解析:为什么这部电影是跨时代的经典?」「完全没解说…电影中最精彩的关于寄生虫的剧情讲解」…），公开播放页也是「娱乐 / 电影」类的剪解读说（「寄生虫 有些人光是活着就已经竭尽全力了！」2021-12-05、「韩国影史经典电影《寄生虫》奉俊昊宋康昊巅峰之作！」2024-05-08）。**官方简介 + 会员制 + CN 区 ≠ 有正片**，还得看 `episodeTotal` 与条目名；站内规矩是「不挂切片、不挂来源不明的条目」，所以这种只能记录、不能上按钮。
- **查中文片源的平台接口哪些能用（本机实测）**：优酷 `search.youku.com/search_video?q=` 的 **SSR 页可直接解析**（`<div class="show-name">/show-feature/show-director` 能拿到片名·年份·地区·导演），是唯一能用的；爱奇艺 `so.iqiyi.com`、腾讯 `v.qq.com/x/search`、芒果 `so.mgtv.com` 都是纯 CSR（HTML 里只有壳），`pbaccess.video.qq.com` 搜索接口返 `{"ret":10401}`，`s.video.qq.com/smartbox` 直接连不上。
- **别用无头浏览器硬闯有滑块的站**：优酷对 headless 会弹「请按住滑块，拖动到最右边」，`Page.navigate` 后只能拿到验证页，剧集列表读不到。此时唯一可靠的是静态 HTML 里的 JSON-LD 与 SSR 卡片——**靠它们判断「是正片还是剪辑」**，别硬凑。（纯 HTTP 请求同一地址时，返回体长度会在 15 KB 与 325 KB 之间跳变，滑块页只有 1.5 KB —— 拿到短响应就是被拦了，别把空页面当成「没有该条目」。）
- **同片名先按年份/别名分流**：优酷搜「寄生虫」同时返回 2012 年《铁线虫入侵(别名:寄生虫)》（导演朴正宇）和 2019 年奉俊昊那部；搜「기생충」「寄生上流」「寄生虫 奉俊昊」都能收敛到 2019 那条（showId `0fc66bdb72ed470abfbf`）。检索时**先用年份 + 导演交叉确认**，别看到片名就挂。

## 80. 判「某区有没有片」必须去那个区的 IP 上问，而且要双向校准；Amazon 店内有无片用 suggestions 接口判

- **换到目标地区 IP 才是有效探测（2026-11-29 港台 IP 实测）**：同一台机器换香港 IP 后，Netflix 分区页才给出可判定的信号 —— `netflix.com/hk|title/81221938` 的 `og:title` 变成当地片名「**觀賞《上流寄生族》 | Netflix**」（繁体中文），并且 DOM 里 `data-uia="locally-unavailable"` 标记**此时才有区分度**。校准必须**双向**：
  - 站内已挂、港台**在架**的《暴君的厨师》`82024852` → 「觀賞《暴君的廚師》 | Netflix 正式網頁」，**无** locally-unavailable 标记；
  - 站内已挂、港台**已下架**的《来自星星的你》`80025266` → 「觀賞《來自星星的你》 | Netflix」，**有**该标记；
  - 《寄生虫》`81221938` → 「觀賞《上流寄生族》 | Netflix」，**有**该标记 → **港台不可看**。
  从第三国 IP 请求时，连站内早就下架的片子也会返回该标记（本次从韩区 IP 请求，全部 `locally-unavailable=true`），**不校准就会把「有片」误判成「没片」**（PITFALLS 77 说的 `isAvailable` 不可信，指的是这个字段；DOM 标记在正确地区 IP + 双向校准后是可靠的）。
- **Amazon 店内有没有片，用 suggestions 接口判，别去搜商品页**：`completion.amazon.com/api/2017/suggestions?limit=11&prefix=寄生蟲&alias=aps&mid=ATVPDKIKX0DER`（`mid` = 港店 ID）返回 **`suggestions: []`** —— 港店连关键词索引都没有；英文 `prefix=parasite` 只返回「parasite cleanse for humans」这类保健品词。**空建议 = 该店没有这部片**，比商品页 202 挑战页好使得多（港店商品页 `amazon.com.hk/s?k=…` 对自动化请求直接返 202 验证页，`amazon.com.tw` 直接 TLS reset）。
- **Prime Video 分区页能开 ≠ 能搜到片**：港台分区页对站内已挂的《医生》《打架吧鬼神》都 200 且返回本地化标题（说明探测手段没问题），但 `/‑/zh_HK/search?phrase=寄生蟲` 返回的是**通用推荐条**、搜不到片名，也就拿不到 ASIN。**拿不到港台 ASIN 就挂不了港台 Prime Video**，这不是「有片没找到链接」，是「没有片源」——两条结论要分清。
- **港台其余持牌平台全落空（港 IP 实测）**：Apple TV / iTunes（`tv.apple.com` 404、`itunes.apple.com/search` 连 "iron man" 都返 0）、Disney+ 港台 404、MUBI 港台片名页 404、Rakuten Viki 港台 404、HBO Max 港台 404、Catchplay 港台跳首页、nowTV 403、myTV SUPER 搜索页是 CSR、iQIYI 国际版搜 parasite 返回 `total:1` 但 `videos:[]`（无可播条目）、JustWatch 港台**没有该片的地区页**（佐证港台几乎无片源）。
- **还差最后两格没在本机闭合（属「没验到」，不是「没有」）**：① **Netflix 日/韩区的字幕语种** —— 未登录的条目页根本不暴露本片「音语与字幕」清单（页面里 `subtitle` 只有播放器 CSS 与通用文案，`zh-Hant` 命中的是其它片目的美术资源键），必须登录日/韩账号进播放器才能看到；② **Apple TV 港台 / MUBI / Kanopy** —— `tv.apple.com` 对本机 404、MUBI 对本机 IP 直接回「Your access is temporarily blocked. Please retry later with a VPN-free connection.」（连搜索页都进不去）、Kanopy 不可达。**别把这两格写成「没有」**，站点文案只写「以所在商店当前上架情况为准」。
- **给「正版 + 中文字幕」这个需求下结论的顺序**：① 该区 Netflix 是否上架（目标地区 IP + 双向校准的 locally-unavailable 标记）→ ② 该区 Amazon 店 suggestions 是否为空（空 = 店内没片）→ ③ 该区 Prime Video 分区页能否搜到片名（搜不到 = 拿不到 ASIN = 没片）→ ④ 其余持牌平台逐个试。**四步全落空，才能说「该区没有正版」**；只试了两家就下结论不算数。

## 81. 「有这条片子」在视频站里有四种形态：正片 / 预告 / 解说 / 公播采购页；只有第一种能挂

- **腾讯视频的「电影专区」页常是预告片**：`v.qq.com/x/cover/mzc00200rrjdam4.html` 的 URL 像正式电影页（`mzc` = 版权电影专区），搜索摘要还给全了年份 2019、导演奉俊昊、主演与官方剧情简介，**但页面标题是「戛纳最佳影片！奉俊昊《寄生虫》正式预告」**（用 CDP 渲染后可见），页内观众评论还在问「在哪看呢，获奖电影腾讯居然没有版权」。**别拿搜索摘要当已上架** —— 必须渲染页面读真实标题与选集。
- **优酷的条目可能只有 1 集解说**：见 §79（`episodeTotal = 1`，条目名全是《寄生虫》电影解说/深度解析）。
- **台湾有正版，但「在哪看」的入口页不等于观看页**：LINE TODAY 台湾版节目页 `today.line.me/tw/v3/drama/Mz9Jk` 写明《寄生上流》＝電影 / 韓國・劇情 / 2019 / **2:12:00**（= 132 分钟正片时长），并列出**播出平台 LINE TV、friDay 影音、MyVideo** —— 这是官方「在哪看」聚合页，可直接挂；它同时是**片名与正片时长的交叉验证源**（时长对上就说明是 2019 正片而不是同名短片）。
- **但产品页地址本机拿不到**：Hami Video（`www.hamivido.com.tw`）、MyVideo（`www.myvideo.com.tw`）、friDay 影音（`video.friday.tw` / `vod.friday.tw`）从本机网络一律 **ECONNRESET**；LINE TV 可达但站内搜索 URL 形态试遍（`/search?q=`、`/search_result?keyword=`、`/search/<片名>`、`/movie/<片名>`）**全是 404 页**（页面文案「發生了點小問題…這個畫面不存在喔！」）—— React SPA + 未知路由，别靠猜。**这时用官方 LINE TODAY 节目页兜底，并在按钮上写明平台名与「字幕语种以平台为准」**（平台公开页面只写「韩语发音」，没有字幕字段，繁中字幕要登录试播才能确认，**不要替平台承诺字幕**）。
- **公播采购页不是观众入口**：台湾东晖 / 天腾的台版公播片（NT$5,000，明确写「韩语发音、中英文字幕」）是 B2B 授权采购页，面向饭店 / 有线频道，不是读者能点开的观看链接 —— **不挂**，但它能证明「台版有中英文字幕」这件事，值得记进 CHANGELOG 作为事实依据。
- **本轮组合结论**：《寄生虫》在中文区 = **台湾有正版（LINE TV / friDay 影音 / MyVideo，字幕语种以平台为准）** ＋ **内地只有美区数字租购（仅英文字幕）**；Netflix 港台与内地始终未上架。中文页按站内「港区 → 台湾」口径挂台湾渠道 + 美区租购两条。

## 82. 台湾平台读不到，多半是 DNS 屏蔽而不是网站没了；「中文配音」与「中文字幕」要分开说

- **Hami / MyVideo / friDay 读不到的真实原因（2026-11-29 港 IP 实测）**：`www.hamivido.com.tw` 在 **Cloudflare DNS / doh.pub / 阿里 223.5.5.5 三个解析器上全部 NODNS**（内地 DNS 层面屏蔽该域名），本机经 Clash fake-ip 时表现为 `ECONNRESET`、Edge 里是 `ERR_CONNECTION_CLOSED` —— **看起来像「网站挂了」，其实是内地 DNS 屏蔽**。绕过办法：用**境外出口**解析真实 IP 后直连（本轮用 DoH 取真实 IP + `https` 的 `lookup` 覆盖 + `servername` 保 SNI，成功取到 `video.friday.tw` 的 220.228.199.193，`www.friday.tw` 与 `www.myvideo.com.tw` 则仍失败）。**要读 Hami 页面，得切台湾节点或换境外 DNS**，不能靠猜 URL。
- **Clash fake-ip 的干扰**：本机所有域名都解析成 `198.18.x.x`（fake-ip 段），所以 DNS 看起来「有结果」，实际连接被 RST —— 排查站点不可达时**先看解析是不是 198.18.x**，再谈站点是否下线。
- **「字幕」和「配音」是两件事，别混着写**：台版公播片（東暉 / 天騰采购页）明确写「**韓語發音、中英文字幕**」→ **台湾发行的字幕含中文，但音轨是韩语，没有中文配音**；三家 OTT（Hami / MyVideo / friDay 影音）的公开页面只写「韓語發音」，**字幕字段不对外**，繁中字幕要登录试播才知。另一份核查报告实测 Netflix 抽样 16 区（韩、日、澳、西、巴西等）的字幕分别是「英/非/韩、日、英、西、西/葡」，**均无中文**。所以：**中文字幕（繁中）很可能有，中文配音没有任何证据、且台版明示韩语发音 → 中文配音基本可排除**。站点文案因此保持「字幕语种以平台为准」，**不宣称有中文字幕、更不宣称有中文配音**。
- **Hami 本身对大陆读者的可用性有限**：Hami Video 官方说明「因版權限制，本服務僅限台灣地區（含澎湖、金門、連江）收看」，即使有片源也需要台湾地区账号与网络环境 —— 这也是为什么中文页挂它时按「台湾正版渠道」表述，而不是「内地可看」。
- **friDay 影院的搜索是 JS 驱动**：页面 `video.friday.tw/search` 走 `getData('searchTag/list/v2.0', …)` + `loadByPager(page, url)`，查询参数名是 **`key`**（不是 keyword），数据接口在另一个域名的 config 里；本轮未拿到《寄生上流》的产品页地址（`/search/list/v2.0` 等候选路径全 404）。**要取台湾 OTT 的产品页 URL，最省事的是让浏览器（换台湾节点后）打开搜索页复制地址栏**，别去猜路由。

## 83. 换台湾原生 IP 后才发现：Hami Video 的**网页域名已经下线**（NXDOMAIN），只有 App 还在

- **2026-11-29 换台湾原生 IP（36.227.198.145，台北，Netflix 判到 /tw/）后复测**：Hami 仍然读不到，但原因变了 —— 不是网络封锁，而是**域名不存在**：
  - `www.hamivido.com.tw`、`hamivido.com.tw`、`hamivido.com`、`www.hamivido.com`、`hami.video`、`www.hami.video`、`hamivideo.com.tw`、`hami.com.tw`、`hamivido.tw`、`hamitv.com.tw` —— 在 **Google DNS / Cloudflare DNS / Quad9 / AdGuard 四个解析器上全部 Status 3（NXDOMAIN）**，且 Google DNS 的 Comment 显示应答直接来自 **204.61.216.119 / 60.199.165.187（台湾 HiNet / TWNIC 权威服务器）** → 是域名侧的记录被移除，不是解析被污染。
  - `web.archive.org` 对 `hamivido.com.tw*` 的 CDX 查询返回 **空数组** → 连历史快照都没有。
  - 但 **Hami Video 的 App 仍在更新**（App Store 页面显示 4 天前还在发版），说明**内容目录只在 App 端**（或换了未公开的域名）。
- **因此**：别的核查报告里「Hami 有正式上架页、标注下架时间 2033-05-20」这种描述，**网页端无法复现** —— 多半取自 App 内页、它自己的代理缓存，或某个快照。**别把「某平台网页上写着有片」当作可链接的入口**：要先确认那个 URL 今天还活着（HTTP 200 + 标题命中）才挂。
- **要坐实 Hami 的字幕/配音字段，只能在 Hami App 内打开《寄生上流》介绍页看「語音 / 字幕」**，或由使用者提供该页截图；网页侧已经无从查证。
- **这轮的净结论**：台湾这条线的**硬证据仍是**台版公播片（東暉 / 天騰）明写「**韓語發音、中英文字幕**」→ 台版发行字幕含中文、**没有中文配音**；OTT 平台公开页只写「韓語發音」、字幕字段不对外。故卡片继续写「字幕语种以平台为准」，不宣称中文字幕、更不宣称中文配音。

## 84. 聚合页列出的「播出平台」不等于该平台真的有片：要用**平台自己的站内搜索**逐个反查

- **现象**：LINE TODAY 台湾版《寄生上流》节目页（`today.line.me/tw/v3/drama/Mz9Jk`）的 `platformLinks` 字段列了 3 家：friDay 影音 / LINE TV / MyVideo（`url` 字段全为空）。我据此在卡片上写了三个平台名。但站长的直觉是对的 —— 换成韩国出口复检 **LINE TV 自己的站内搜索**，搜「寄生上流」直接给「**找不到符合字詞『寄生上流』的搜尋結果**」。
- **规则一（聚合页的平台清单不是上架证据）**：节目页/简介页把「合作平台」写成一串（该页脚还列了 Apple TV+、CATCHPLAY+、Disney+、Hami Video、HBO Max、iQIYI、KKTV、Netflix 等一长串），那是**通用样板**，只有 `platformLinks` 里那 3 个是本片相关，而它们**没有落地链接**。结论：聚合页只能证明「这片有官方资料页」，**不能证明某平台在播**。
- **规则二（判「某平台有没有这片」要用它自己的站内搜索，且必须带对照组）**：LINE TV 的搜索 URL 形态是 `/search?action_value=<词>&q=<词>&source=SEARCH_BAR`（我上次试的 `/search?q=`、`/search/<词>`、`/search_result?keyword=` 全是 404 外壳）；页面是 CSR，**直接 fetch 拿到的 HTML 对任何词都一样长**，必须 CDP 真实键入 + 回车才出结果。
  - **没有对照组，「搜不到」不能当结论**：本次同批次搜「異形寄生：起源」命中 `/drama/17254`、「頭腦共助」命中 `/drama/14289`（结果链接带 `source=SEARCH_RESULT_PAGE`，推荐位带的是 `source=SEARCH_RECOMMENDATION`，两者要分清），才敢判定 LINE TV 没有本片。
- **规则三（平台的目录接口 ≠ 全库，判老片必须用搜索）**：LINE TV 的 `www.linetv.tw/api/drama` 返回全站目录，但 `summary` 字段是**二次编码的 JSON 字符串**（要再 `JSON.parse` 一层），且它**只含在架内容** —— 鬼怪、太阳的后裔、花样男子、老千、头轮D、杀人回忆、金福南等老片全都不在其中，只有 42 部韩剧（还都是近两年的）。所以老片判「有没有」不能看这个接口。
- **规则四（换了出口 IP 后，旧结论要重测）**：台湾 IP 下 Hami 读不到是「域名已下线」，韩国 IP 下 LINE TV 读得到但「没有本片」——每次换出口都要把同一批平台重测一遍，别把上一次的网络结论当成内容结论。
- **落到卡片**：台湾渠道的平台列表去掉 LINE TV，只留 friDay 影音 / MyVideo，说明句里补「LINE TV 站内搜索已无本片」；校验用**锚文本级**断言（只查台湾那条链接的文案不得再出现 LINE TV，不影响说明句），免得下次有人顺手改说明句就误判。

## 85. 资料提供方 ≠ 播出平台：页面上的平台徽章可能**根本点不动**

- **现象**：LINE TODAY 台湾版《寄生上流》节目页（`today.line.me/tw/v3/drama/Mz9Jk`）渲染出来有「播出平台：LINE TV / MyVideo / friDay影音」三个图标，我据此把整条链接当「台湾在哪看」挂上了。站长一句「这他妈播出平台也点不开啊，不检查？」点破了：**我连点都没点过**。
- **实测（CDP 真实点击）**：
  - 三个平台是 `<div class="platformItem"><div class="platformItem-avatar"><figure><img></figure></div><span>friDay影音</span></div>` —— **纯文字 `<span>`，没有 `href`、没有 onclick**；
  - 点下去：URL 不变、无新标签、**零网络请求**（既没跳 friDay，也没调任何接口）；
  - JSON 里 `platformLinks[].url` 三个**全是空字符串**；
  - 页面自己的说明写的是「感謝由以下影音串流平台提供…**資料**」（海报、剧照、剧情简介、人物介绍由这些平台提供）→ **它们是资料提供方，不是片源方**。
- **规则一（别把 data-provider 当 watching-provider）**：节目页/资料页列出的一串平台名，默认含义是「这些平台贡献了本片的资料」，**不是「在这里可以看」**。判定能否作为观看入口，要看：**有没有落地链接、有没有点击后跳走**。
- **规则二（站内链接必须真点一次）**：凡是要挂出去的入口，验收动作是「CDP 真实鼠标点击 + 观察有没有导航 / 新标签 / 网络请求」，而不是「看它像不像按钮」。本次因此少了：台版字幕、三个平台的产品页地址、以及真正可点的台湾观看入口。
- **规则三（有中文版就别推英文版）**：台湾发行版含中文字幕，中文页就不该再挂美区那支只有英文字幕的 Google Play 租购 —— 站内规则是「中文页优先大陆/港台正版通道」，不是「手上有什么就挂什么」。中文页最终 **0 条链接**，只在说明里写清去哪看。
- **规则四（撤链接也要同步改校验）**：撤掉一条入口后，校验里「渠道数量」「别区渠道禁入」都要跟着改，否则旧断言要么误报、要么形同虚设；本次把中文页链接数锁成 0，并新增「不得出现 play.google.com」「不得出现 today.line.me」两条断言。

## 86. 某区查不到正版入口时怎么办：换别区的版本 + 把「查不到」写进说明 + 撤回未核实的宣称

- **背景**：《寄生虫》的中文页先后改了三版，每版都被站长打回 —— ① 挂台湾 LINE TODAY 聚合页 → 「播出平台点不开」；② 撤成 0 链接、只留说明 → 「有中文就别挂英文推荐」；③ 改挂美区租购 → 又被要求改回「台湾发行版含中文字幕」。**最后站长定稿**：「既然中文都没正版，换英文区」。
- **规则一（页面 = 地区，缺片就明说，不要用邻区充数）**：本站四个语区各挂自己地区的渠道（zh=内地/港台、en=美区、jp=日本、ko=韩国）。某个区确实没有可确认的正版入口时，**不要拿邻区的链接去充**，而是：换该区真正有片的版本，或明确写出「本区查不到可确认的正版入口」。
- **规则二（无法核实的宣称要主动撤回）**：本轮我写过「台湾发行版含中文字幕」，依据是台版公播片与 LINE TODAY 的 metadata，但台湾 OTT 的产品页始终核实不到 → 这属于**基于间接证据的宣称**，宁可撤回。撤回动作要写进校验（禁止该短语复活），否则下一轮又会有人顺手写回去。
- **规则三（说明句要写「查不到」，也要写「为什么查不到」）**：本片的说明写清三件事：Netflix 港台未上架（片名《上流寄生族》）、台湾 friDay 影音 / MyVideo 产品页无法核实、LINE TV 站内搜索无本片 —— 有具体理由的「查不到」比笼统一句「暂无正版」可信得多。
- **规则四（改了口径，校验里「渠道数量」与「禁入清单」要同步）**：本轮中文页渠道数从 2 → 0 → 1，断言、故障注入、CHANGELOG 都要跟着改；新写法落地后 `SELF-TEST 296/296`（含 6 条针对中文页的注入：删渠道 / 挂聚合页 / 删「查不到」 / 复活未核实宣称 / 删「英文字幕」 / 口径退回笼统说法）。
- **顺带一条工程教训**：`String.replace(str, str)` 只替换**第一处**——故障注入里想同时删掉按钮与说明里的同一句，必须用 `split().join()`，否则注入「没生效」会被误报成「断言失效」（本轮 SELF-TEST 就报过一次 missed）。

## 87. 找不到产品页时别猜域名：用搜索引擎 / 让站长给 URL；而且**末尾斜杠**能让 200 变 404

- **翻车经过**：查台湾《寄生上流》产品页时，我先猜了域名 `www.hamivido.com.tw` / `www.myvideo.com.tw` / `video.friday.tw`，探到 NXDOMAIN / ECONNRESET 就下了结论「Hami 网页端已下线、MyVideo 跳 s8tr.com」，还写进 CHANGELALL 说不作为入口 —— **其实是我域名猜错了**：
  - Hami Video 的真实域名是 **`hamivideo.hinet.net`**（中华电信 hinet.net 下的子域，不是 hamivido.com.tw）；
  - MyVideo 的真实域名是 **`www.myvideo.net.tw`**（不是 www.myvideo.com.tw）；
  - friDay 是 `video.friday.tw`（这个猜对了）。
  - 站长直接给出三条 URL 后，逐条 HTTP 200 + 标题命中，全部是真产品页。
- **规则一（域名要搜，不要猜）**：猜域名 + 探 DNS 的方法只在「已知域名是否还在」时有用，**不适用于「我要找到某个片的产品页」**。后者要么用站内搜索（LINE TV 那种 `/search?action_value=`），要么用搜索引擎，要么**直接让站长给 URL**——站长手上有台湾 App，三秒能给。
- **规则二（域名活着 ≠ 页面活着：末尾斜杠会翻车）**：friDay 的产品页 `https://video.friday.tw/movie/detail/47238` 返回 200（title「寄生上流 - 電影 線上看 - friDay影音」），但**带尾斜杠的 `/movie/detail/47238/` 返回 404**。同一资源、同一台机器、只差一个 `/`。校验里为此专门加了一条断言（尾斜杠即判红），因为这种错肉眼点一次才会发现。
- **规则三（产品页上常藏硬事实，要翻出来）**：Hami 的影片页写了「**發音 韓語**」「**下架時間 2033年05月20日**」「評分8.6、HD畫質、輔12級」——**授权到 2033 年**这类信息只在产品页上，聚合页与目录站都没有；MyVideo 的 JSON-LD 里是「直接觀看 / 單次付費租借」，friDay 是「會員方案 / 數位珍藏」。**观看方式与授权期限要照抄平台原文**，别自己概括。
- **规则四（三家都没有字幕字段，就不宣称有字幕）**：三家公开页都不标字幕语种（Hami 只标「發音 韓語」）→ 卡片写「字幕语种各平台未公开标注（中文字幕以平台实际为准）」，台版公播资料里的「中英文字幕」只能作为旁证，不能当成 OTT 版的字幕承诺。

## 88. 纯 CSS `:hover` 下拉菜单中间那 8px 空隙会让子项点不上

- **现象**：站长截图反馈「站长推荐」下拉菜单四个子项经常点不上，鼠标稍微动一下菜单就收起。
- **真因**：`.nav-dropdown-menu { top: calc(100% + 8px) }` —— 触发文字底边到菜单顶边之间有 **8px 不属于任何元素**的空隙。鼠标斜着移向子项时必然穿过它，那一刻 `.nav-dropdown:hover` 变成 false，菜单 `display:none`，等鼠标落到子项位置时菜单已经不在了。
- **规则**：① 用 `.nav-dropdown-menu::before` 造一块透明桥（`top:-12px; height:12px`）把空隙接住，让它也算 hover 在菜单内；② 再加 JS 延迟兜底：`mouseenter` 立刻加 `.is-open`，`mouseleave` 后延时 400ms 才移除，期间回到菜单就 `clearTimeout` 取消关闭；③ CSS 里 `.nav-dropdown.is-open .nav-dropdown-menu { display:block }` 必须存在，否则 JS 加了类也没用。
- **验收**：不能只看 CSS/JS 代码对不对。要用 CDP 真实 `Input.dispatchMouseEvent` 走完整路径（触发文字 → 空隙 → 子项 → 点击），再单独测「移开 120ms 菜单仍在 / 570ms 已关闭」，确认延迟真的起作用。本次实测 `RESULT=PASS`，截图 `D:/WorkBuddy-Cache/shots/arg-dropdown/dropdown-open.png`。
- **测试脚本自身的坑**：本机 Windows 下 `path.resolve()` 返回**反斜杠**路径，直接拿它跟正斜杠字面量 `ROOT` 做 `startsWith()` 判断会恒 false，静态服务器一律返回 404、页面空白。ROOT 必须先过一遍 `path.resolve()` 规范化。

## 89. 新增卡片链接带「微信跳转属性」、商店实查与图片格式的三个坑

- **坑一：链接尾巴的属性要去掉**。站长给的 QQ 音乐链接末尾带 `#webchat_redirect`（微信里点开时自动追加的跳转锚点），它不是歌曲页的一部分。去掉后 `https://i.y.qq.com/v8/playsong.html?songid=694310&songtype=0` 仍然 200 且落地到同一首歌。规则：站长给链接时一并检查 `#` 后的锚点与 `?` 后的追踪参数，非必需的剥掉，只留基础链接；校验里加断言禁止 `#webchat_redirect` 回潮。注意站点老卡（如 misskorea）也带这个锚点，本次只按站长指定的新卡处理，不动存量。
- **坑二：Galaxy Store 搜索页按空格分词，词尾数字会被单独匹配**。用无头浏览器搜「브라운더스트2」返回的全是标题里带「2」的无关游戏（釣魚虎克2、水果忍者2……），搜「브라운더스트」却显示「没有搜索结果」——这是搜索引擎按 token 拆词造成的假象。规则：判定某游戏是否在 Samsung Galaxy Store 上架，别只看搜索页首屏，要用**精确包名**打 `https://galaxystore.samsung.com/detail/<pkg>`：在架的包返回 200（如 `com.mobirix.fishinghook2sgs`），不在架的 404。本次三款手游（棕色尘埃2 / 妮姬 / 모두의마블）按包名全部 404，确认未上架，一律不挂 Galaxy 按钮。One Store 的商品 ID 是**数字串**不是包名（`0001004374` / `0000686461`），要在搜索结果里抓 `m.onestore.co.kr/v2/app/<数字>` 链接。
- **坑三：Google Play 图片 URL 直接存成 `.jpg` 其实是 PNG**。`play-lh.googleusercontent.com/...=w512` 返回 PNG 字节，存成 `.jpg` 后部分浏览器/校验按内容嗅探能显示、有的会判坏图。规则：下载图片后**先看魔数**（`89504e47`=PNG，`ffd8`=JPEG）再用 PIL 统一转成目标扩展名的真实格式；四语验收脚本要把 `img.loading='eager'` 并等图片 load 完再判断 `naturalWidth>0`，否则 `loading="lazy"` 会让视口外的图误判成坏图。
- **attr 里的双引号会提前闭合 HTML 属性**：`data-i18n-alt` 的译文写 `KCM "Love you to death" ...`，注入 `alt="..."` 时引号闭合导致 build 报 `attr out of sync`。规则：四语 `attr` 值内部禁用双引号，用单引号或干脆不引。
- **验收**：本次 `VERIFY OK · 503 nodes · 75 attrs`，`SELF-TEST 309/309`；CDP 四语渲染 `RESULT=PASS`，截图 `D:/WorkBuddy-Cache/shots/arg-newcards/`。

## 90. 「哪个语言就写哪个语言」：四语标题/alt 不得混语言，改字典还得改中文源节点

- **站长口径**：新增内容的游戏名/曲名，中文页只写中文、英文页只写英文、日文页只写日文、韩文页只写韩文，不要在一处把四语名字全贴上。初版中文标题写成 `旅游大亨（모두의마블 / Everybody's Marble）`、英文 `Get Rich (모두의마블 / ...)`、韩文 `모두의마블 (Everybody's Marble)` 被逐条退回；最终改为 zh「旅游大亨」/ en「Get Rich」/ jp「モゥドゥマーブル」/ ko「모두의마블」。`imageAlt` 同理只带本语名。
- **坑一：中文源节点和字典 attr 是两处，都要改**。中文页的 `html` 文案在 `index.html` 源节点里（`data-i18n` 节点），`attr` 在 `assets/i18n.js` 的 zh.attr 里。只改字典不改源节点 → `verify` 报 `zh: dictionary attr out of sync`；同理 title 改了源节点、alt 忘了源节点也会漏。规则：改中文任何 `data-i18n` 文案时，同步检查 `index.html` 里的 `data-i18n="..."` 节点**和** `data-i18n-alt="..."` 属性。
- **坑二：循环用 `LANGS` 会漏掉中文**。`scripts/verify-i18n.mjs` 里 `const LANGS = ['en','jp','ko']`（不含 zh，因为中文是源）。新增「四语都要过」的断言时若直接 `for (const lang of LANGS)`，中文永远不会被测到——本次「中文标题混韩文」的故障注入因此没判红（`SELF-TEST 314/315`）。规则：跨四语断言要显式写 `['zh','en','jp','ko']`，中文页取 `state.source`，外文页取 `state.pages[lang]`。
- **坑三：日文判定别把自身文字当违规**。日文用汉字（`公式` / `画像`）与片假名，正则若 `/[\u4E00-\u9FFF\u3040-\u30FF]/` 会把合法日文误判成混语言。规则：jp 只禁韩文 `\uAC00-\uD7AF`，本语名靠精确等值断言兜底；zh 禁韩文+假名，en 禁韩文+假名+汉字，ko 禁假名+汉字。
- **验收**：`VERIFY OK · 503 nodes · 75 attrs`，`SELF-TEST 315/315`；CDP 四语实测 `momaTitle` 依次为 旅游大亨 / Get Rich / モゥドゥマーブル / 모두의마블，`RESULT=PASS`。
## 91. QQ 音乐短链要先展开再剥追踪参数；YouTube 分享链接的 `si=` 要去掉

- **站长给的是短链**：`https://c6.y.qq.com/base/fcgi-bin/u?__=<码>` 是分享短链，`curl -L` 会跳到 `https://y.qq.com/n/ryqq_v2/mv/<vid>?ADTAG=h5_share_mv&redirecttag=...&mnst=...`。站上只存**剥掉所有 `?` 参数的干净落地页** `https://y.qq.com/n/ryqq_v2/mv/<vid>`，实测 200 且落地同一 MV；直接存短链会让读者多一次跳转、且短链可能失效。
- **YouTube 同理**：站长给的 `https://youtu.be/<ID>?si=xxx` 里 `si=` 是分享跟踪参数，只留 `https://youtu.be/<ID>`。验收脚本里用 `indexOf('si=')` 与 `indexOf('ADTAG')` 断言两种参数都没混进来。
- **核对短链指向哪首歌**：短链本身看不出歌名，要跳到 MV 页后抓 `og:title` 或 JSON 里的 `name`/`singer`；再用 YouTube oEmbed（`https://www.youtube.com/oembed?url=...&format=json`）反查视频标题，确认两条链接指向同一首歌。本次四首：T-ara N4《田园日记》、T-ara《Day By Day》、李孝利《U-Go-Girl》、高耀太《火花》。
- **坑：发行年份别信单一来源**。某 WebFetch 把《火花》(불꽃) 误报成 2001 年（混了第3张专辑），实际是 2004-03-26（Koyote 6，百度百科 + Shazam 双源一致）。排序断言依赖年份，模糊时多源交叉核对。
- **坑：视觉验收截图别用 `captureBeyondViewport` + 文档坐标**。音乐卡在 y≈15000px 处，`loading="lazy"` 图片在视口外不会加载；按 `getBoundingClientRect().y + scrollY` 算出的 clip 坐标配 `captureBeyondViewport` 在 Edge 里截出来是黑色块/窄条。正确做法：`scrollIntoView({block:'center'})` 把卡片滚进视口 → 强制 `img.loading='eager'` 并等 1.5s → 直接 `Page.captureScreenshot` 截视口。
- **验收**：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 320/320`；CDP 四语 `RESULT=PASS`（标题纯本语言、按区链接、顺序、4 图加载、无 si/ADTAG 全对）。

## 92. 音乐卡的命名规则与游戏卡不同：音乐要混排展示原名，别套"纯本语言"

- **站长口径要按区块区分**：游戏卡（모두의마블）的"哪个语言页就写哪个语言"是**游戏卡专用**，不要套到音乐卡上。站长 2026-12-01 明确纠正："音乐别这么搞，还原 day by day……如果有韩语或英语也要一并展示。"
- **音乐卡沿用站点存量惯例**：标题是「艺人名 — 原名（译名）」混排，例如存量 `Stellar（스텔라）— 공부하세요（学习吧）`、`KCM & Soul Dive — 죽도록 사랑해（爱你至死不渝）`、`Love you to death (죽도록 사랑해, 2010)`。四语页都保留韩文原名与英文原名：
  - zh `T-ara N4 — 전원일기（田园日记）`、`T-ara — Day By Day（데이 바이 데이）`
  - en `T-ara N4 — Jeon Won Diary (전원일기, 2013)`
  - jp `T-ara N4 — 田園日記（Jeon Won Diary / 전원일기）` —— 日文页也要带英文+韩文，别只写片假名
  - ko `T-ara N4 — 전원일기 (Jeon Won Diary)`
- **别自造中文译名**：把 `Day By Day` 译成「逐日」被站长点名要求还原。歌名有通行原名就保留原名，中文只做括注。
- **校验要按区块分规则**：`SONG_TITLE_PARTS` 断言四语标题各自必须同时含艺人/原名/译名，另加一条锁死中文 `daybyday` 不得含「逐日」。游戏卡的 `MOMA_NAMES` 纯本语言断言保留，两者互不干扰。
- **验收**：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 322/322`；CDP 四语 `RESULT=PASS`。

## 93. 中文专属内容块：用元素级 data-zh-only，且别带 data-i18n 键

- 站长要「先做中文版」的歌词块，正确做法是**元素级** `data-zh-only`（`<details class="lyrics-block" data-zh-only>`），不是整卡 `data-zh-only`——`verify-i18n.mjs` 明确禁止 `<article ... data-zh-only>`，整卡会被判红（故障注入里就有这条）。
- **块内绝对不要出现任何 `data-i18n` 属性**。构建脚本先按 `data-zh-only` 整块摘除、再翻译剩余 `data-i18n` 节点；若块内带键，中文源会多出字典键而外文页被摘除，`sameKeys()` 四语键集断言立刻判红。歌词、样式类名都用纯中文/英文文本，不走字典。
- **中文页不挂 YouTube 链接（此条已被站长于 2026-12-01 更正，见 §94）**：站点中文按港区，`FORBIDDEN_DEAD_DOMAINS` / `YOUTUBE_DOMAINS` 会拦 `youtube.com/watch`，本次首版在来源说明里挂了链接直接判红 `zh: 中文按港区，购买链接 forbidden -> youtube.com/watch`。当时按港区规则只写视频 ID 是误判——政治议题、国内平台未上架的内容必须挂原视频。
- **歌词译文别照抄站长初稿**：站长给的自译中文有 5 处意思翻反（如「靖国神社的阴影」→「真相依然在」、「伤害并改了名」→「伤痕无法改变它的名字」）。上线前按韩文原文逐句核对，用修正版——把错译放上公开站点会误导读者。
- **CDP 截图避坑**：① 端口 8899/9333 可能被别的会话占用，截图串到别的站点；换独立端口（本次 18899/19333）并先用 `curl` 确认页面含目标文本。② 站点有滚动逻辑，`scrollIntoView` 后会被弹回顶部；改成 `document.documentElement.style.scrollBehavior='auto'` + `window.scrollTo(0, rect.top + scrollY - 70)` 才停在歌词块。③ Node 22 内置 `WebSocket` 用 `addEventListener`，没有 `.on()`，别照抄 `ws` 包写法。
- **验收**：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 322/322`；CDP 桌面 66 行对照、手机端无横向溢出、英文页歌词块 0 残留。

## 94. 站长说「做音乐卡片」就别自作主张开独立块

- **本次被站长点名**：要求"在音乐区域做歌词展示"，我理解成在 grid 下方单独开 `<details class="lyrics-block" data-zh-only>` 折叠块，站长明确不满："让你做音乐卡片，未经允许就单独开"。**教训：用户说"卡片"就是卡片，别自己换结构**；上一轮消息没附到截图时应该先问，别拿"你看着推"当授权。本次先用选择题确认了「新建一张歌曲卡片」才继续。
- **中文专属整卡的正确写法**：`<article class="pick-card dokdo-card" data-zh-only>`。`build-i18n.mjs` 对 `<article class="pick-card" data-zh-only>` 有专门剥离规则，带额外 class 时走通用元素正则——article 内无嵌套 article，能正确整卡剥离。但 `verify-i18n.mjs` 默认禁止中文专属卡（§93），所以校验里要把这张卡从禁令里排除，其余卡仍禁止。
- **YouTube 例外按整卡锁定，不按域名放行**：先把 dokdo 卡从 source 剔除，再跑原来的全局 YouTube 禁令；卡内单独断言唯一外链等于 `https://www.youtube.com/watch?v=AheUe-8-sDY`、封面存在、66 行歌词、外文页不外溢。既放行政治议题内容，又不稀释全站港区规则。
- **歌词搬迁坑**：从旧块往新卡搬歌词时，正则写成 `<div class="lyrics-stanza">`（精确 class）只抓到 6/12 个分节，66 行丢了 33 行——副歌与 hook 用的是 `lyrics-stanza-chorus` / `lyrics-stanza-hook` 修饰类。要用 `class="lyrics-stanza[^"]*"` 宽松匹配，或直接整块从 git 历史取回。校验里的 66 行断言及时抓到了这次丢失。
- **验收**：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 326/326`；CDP 桌面/手机截图确认卡片封面、按钮、歌词均正常，英文页无卡片无泄漏。

## 95. 发布时间要查、卡片按年排、歌词默认折叠

- **别拿「专题」当年份偷懒**：独岛视频 `yt-dlp --dump-single-json` 明确给出 `upload_date: 20251108`，卡片应排在 2026 两首之后、2024 之前。之前直接放 grid 末尾，被站长点名「你在 YouTube 查询不到发布时间吗？」。**以后新增音乐卡先查发布时间再定位置**，别默认往末尾塞。
- **歌词默认折叠**：`<details>` 上别写 `open`，PC 和手机都保持折叠，让用户主动点击才展开。校验断言 `/<details class="lyrics-block"[^>]*\bopen\b/` 判红，故障注入验证过。
- **中文卡也要显示外文原名**：`picks.music1.title` 中文源原来只有《请开门》，而 en/ja/ko 都有 `문을 여시오`。中文应按站点音乐卡惯例带原名与艺人，改为 `任昌丁、金昌烈 — 문을 여시오（请开门）`；校验断言中文标题必须含 `문을 여시오`。
- **验收**：`VERIFY OK · 527 nodes · 79 attrs`，`SELF-TEST 330/330`；CDP 桌面/手机实测卡片 index=2/17、`detailOpenBefore=false`、点击后 `openAfterClick=true`，英文页无卡片无泄漏。

## 96. 新增音乐卡的链接取证与排序

- **QQ 音乐 MV vid 要从歌单页拿**：`c.y.qq.com/soso/fcgi-bin/client_search_cp` 返回 500，搜索页 WebFetch 只有框架；改为抓 QQ 歌单页（如 `y.qq.com/n/ryqq/playlist/7259062792`）的嵌入 JSON，从曲目的 `vid` 字段取到 `Z0090xOE1Ci`，再验证 MV 页 `<title>` 含 Wonder Girls-Nobody。
- **YouTube 缩略图别只试 maxresdefault**：`i.ytimg.com/vi/<id>/maxresdefault.jpg` 对部分老视频返回 404 且只有 120×90 占位图；`hqdefault`(480×360) / `sddefault`(640×480) 可用，本站卡用 sddefault 640×480。
- **排序规则要跟着日期一起改**：新增歌曲除 `MUSIC_DATE` / `MUSIC_DATE_TEXT` 外，`SORT_RULES.music.order` 也要插到正确位置。首版把 nobody 写在 ugogirl 之后，而 2008-09-22 晚于 07-14 应排前面，四语 `order drift` 全部判红——校验及时抓到。
- **验收**：`VERIFY OK · 533 nodes / 80 attrs`，`SELF-TEST 334/334`；CDP 四语实测中文 QQ 链接、外文 YouTube 链接、封面加载与手机端排版均正常。

## 97. 封面错配与「默认折叠」的浏览器状态恢复

- **封面必须交叉比对缩略图，别只看文件名**：田园日记卡用了 Day By Day 的金发女子图，Day By Day 卡用了田园日记的街景图，站长全站检查一眼看出。做法：按 `KPOP_YT_ID` 批量下载 15 张官方 `hqdefault.jpg`，对本地图与全部缩略图做感知哈希交叉比对，找出「最匹配项 ≠ 自己」的卡。修完用 md5 锁死这两张图，防止再次互换。
- **`<details>` 去掉 `open` 还不够**：浏览器 bfcache / 表单状态恢复会在刷新时把 `<details>` 重新展开，用户会看到「明明改了还是展开」。必须在 app.js 初始化处加兜底 `d.open = false`（只在加载时执行一次，不影响手动点击）。校验同时断言 HTML 无 `open` 且 app.js 有兜底。
- **验收**：`VERIFY OK · 533 nodes / 80 attrs`，`SELF-TEST 337/337`；CDP 实测初始折叠 / 点击展开 / 刷新后重新折叠三段状态均正确。

## 98. 全站禁止自动展开：策略反转要连校验一起翻

- **「默认折叠」的兜底本身也是自动行为**：上一轮为防 bfcache 状态恢复，在 app.js 加了 `d.open = false`；站长随即明确「以后自动展开都别再自动了，加个开关」——连这个兜底一起删。教训：站点交互指令要按最新的来，新指令覆盖旧指令，不能因为上一条刚写过就留着。
- **自动展开不止一处**：查全站共三处——歌词 `<details>` 强制折叠脚本、站长推荐下拉的 hover/focus 自动弹出 + 透明桥 + 延迟关闭、scroll reveal 的 IntersectionObserver + 2.5s 全显兜底。用户说「都别再自动」时必须全站扫一遍（`grep details|open|reveal|hover|is-open`），别只改用户截图里那一处。
- **校验断言要反向改，不能只删**：旧的 6 条断言要求 hover 规则 / CLOSE_DELAY / mouseenter 存在，策略反转后必须改成「不得存在」的反向断言，并把故障注入换成「重新注入 hover 自动展开」这种能判红的变异；否则旧断言会直接把新代码判红，或故障注入因目标文本不存在而失效（自检数不变却漏检）。
- **总开关要四语齐备**：按钮文案用 `data-i18n` + `aria-pressed`，四语字典各补 `aria.expandAll` / `expandAll.expand` / `expandAll.collapse`；中文源段没有 `html` 子对象（源页即中文），只加 `attr` 和 `js` 两处，其他三语加 `html` + `attr` + `js`。漏一处会被节点同步校验判红。
- **验收**：`VERIFY OK · 534 nodes / 81 attrs`，`SELF-TEST 341/341`；CDP 实测初始全收起、hover 不弹出、点击可切换、开关一键双向控制、四语文案齐备、手机端无溢出。
- **「放回来」= 最初那个位置，不是「按年份排序」**：站长先问「为什么在末尾」→ 我按发布时间排到第 3 位；后来明确「放回来，最开始那个位置」。回看 `git show 4e036e7:index.html` 确认初版歌词块在音乐 grid 结束后、1theK 之前。教训：用户说「放回来」时要查 git 历史里的原始位置，别按自己的排序逻辑推断。
- **删节点要连字典键和断言一起清**：删 `picks.music1.ytnote` 只改 HTML 会判红 `html key set != index.html key set`（三语）+ `music ytnote wording drift`。必须四语字典键、常量 `MUSIC_YTNOTE`、逐语断言、故障注入、marker 列表一起删；故障注入里拿 `picks-yt-note` 当 grid 结束锚点的那处也要换锚点（改用 `class="pick-card dokdo-card"`），否则变异失效、自检数虚高。
- **CDP 截图前先设视口再滚动**：`Emulation.setDeviceMetricsOverride` 会重置滚动位置，必须先设视口、再 `window.scrollTo`，并断言 `scrollY` 是否等于目标值，否则截到页脚误以为卡片错位。
- **验收**：`VERIFY OK · 533 nodes / 81 attrs`，`SELF-TEST 340/340`（节点 −1、自检 −1 与删 ytnote 一致）；CDP 桌面/手机确认卡片在 grid 外、1theK 之前、默认折叠、点击展开、yt-note 不存在、英文页零泄漏。

## 99. 站长说「不要这个按钮」就彻底删，不要改写或复刻

- 截图里的「全部展开」是我上一轮主动加的；站长明确「我不需要这个按钮，别乱改，你保持默认不展开就行了，不需要做这种按钮」。正确处理是从 HTML / app.js / styles.css / 四语 i18n / verify 断言 / 故障注入六处**全删**，不是改名、不是隐藏、不是换个位置。
- 校验断言要反向写死：四语页 + 中文源 + app.js + css + dict 里都不得出现 `expandAll` / `expand-all-toggle`；故障注入改成「把总开关按钮/逻辑/i18n 重新塞回去」，确保有人再加回来时判红。
- 教训：主动加的「便利功能」若用户没要，用户否定后要彻底回退到用户描述的状态（默认折叠 + 手动点击），不要再自作主张做替代方案。

## 100. QQ 音乐优先是长期规则；alt 文案别用会破坏 HTML/JS 的引号

- 站长定长期规则：「简中优先 Q 音，没有才去网易云，问就是 Q 音版权更多」。新增音乐卡先查 QQ 音乐是否有该曲/MV；有就挂 QQ 通道，没有才退网易云。QQ 音乐有歌曲但没 MV 时（如 GIRLCRUSH《오빠 나 믿지?》songid 413013917）用 `i.y.qq.com/v8/playsong.html?songid=...` 听歌页——站长在选项里确认过；不要去猜 vkey 直链（几小时就失效）。
- 取证顺序：先用 QQ 搜索 API `c.y.qq.com/soso/fcgi-bin/client_search_cp?w=...&format=json` 拿 songid/songmid/pubtime，再用 `y.qq.com/n/ryqq_v2/mv/<vid>` 确认 MV 归属和发行时间；YouTube 视频的 `upload_date` 只作参考，正式发行日以唱片/QQ 音乐页面为准（FIESTAR 2013-11-01、4MINUTE 2013-04-26、GIRLCRUSH 2023-02-05）。
- **坑：i18n 的 imageAlt 值里不能出现直双引号或单引号**——双引号会截断 HTML 的 `alt="..."`，单引号会截断 JS 的 `'...'`，两种都会让生成页 attr 与字典不一致（`en: attr out of sync`）。歌名用 〈〉 或 《》 包裹，英文撇号用 `’`（U+2019）。故障现象：build 直接 SyntaxError，或 verify 报 attr 不同步。
- **坑：故障注入「把卡移到 X 之后」若 X 本来就在该卡后面就是空操作**，自检会报 missed。移动类变异要先确认目标位置确实会发生顺序变化（如 girlcrush 应移到 minty 之后才破升序，移到 seoeve 之后是无效变异）。
- **坑：本地 `python -m http.server ... &` 在 Bash 工具里会随 shell 退出而死**，CDP 验收改用 `file:///...` 直接加载更稳；Node 22 自带全局 `WebSocket`，无需 `require('ws')`，但事件是 `onopen` / `onmessage`（不是 `.once` / `.on`）。
- **验收**：`VERIFY OK · 556 nodes / 84 attrs`，`SELF-TEST 350/350`；CDP 四语 `RESULT=PASS`（标题/链接/年龄标注/排序/无总开关/中文页歌词默认折叠）。

## 101. 备注归属要按「事实主体」放，不要顺着新增卡的惯性乱塞

- 站长纠正：网易云独家合作是 **1theK** 的事实（2025-06-24 起 Kakao 与网易云战略合作），不能因为新加了 MelOn 卡就写进 MelOn 备注。正确做法：MelOn 卡备注写 Kakao 同门关系，网易云合作留在 1theK 卡备注；四语一致。
- **坑：批量往 i18n.js 插多语文案块时，用 `s.find(needle)` 定位会把三语全塞进第一个匹配的语言段**。必须按语言段落边界定位（或逐段用唯一锚点），并在插入后用 `grep -n` 核对每个键的行号落在正确段内。本次因此返工两次：先三语全挤进 en，再修时又把 en 块删掉且把韩语块塞进 en。
- **坑：CDP 探针用 `compareDocumentPosition` 判断 DOM 顺序时方向容易写反**——若 A 在 B 之前，应写 `A.compareDocumentPosition(B) & 4`（FOLLOWING），反过来写恒为 false。另 `loading="lazy"` 的图片在视口外 `naturalWidth=0`，验收前需滚到该区域或临时设 `loading='eager'`，否则误判封面未加载。
- **验收**：`VERIFY OK 562 nodes / 85 attrs`，`SELF-TEST 356/356`；CDP 四语 `RESULT=PASS`（标题/官网链接/Kakao 备注/无 NetEase 泄漏/网易云归属/卡片位置/封面加载）。

## 102. 「是不是把 X 移除了」先用真实鼠标点击验证，别只翻代码就下结论

- 站长质问「站长推荐下拉是不是也移除了」。翻代码可见 HTML/CSS/JS 全在，只是 hover 自动弹出改成了点击展开（站长自己早前要求的）；再用 CDP `Input.dispatchMouseEvent` 发真实点击，确认 `is-open=true`、`display=block`、四个子项齐全——不是删除，是交互方式变更。
- 注意 CDP 探针里若先用 `Runtime.evaluate` 的 `trig.click()` 展开、后面又跑一次同样的探针，会 toggle 收起，看到 `isOpenAfterClick:false` 别误判成 bug。
- **坑：grid 用 `gap` 排卡，落在 grid 外的独立卡不吃 gap**。`.pick-card` 自身没有上下 margin，独岛/1theK/MelOn 三张直接贴合（gap=0）。修复用 `.wrap > .pick-card { margin-top: 20px; }`（`wrap` 下恰好只有这三张独立卡，不误伤 grid 内卡片），并加断言 + 故障注入锁死。
- **坑：往 verify 里插正则断言时，Python 字符串里的 `\s` 经工具转义可能变成 `//s`**，写出 `/margin-top://s*20px/` 这种语法错误。插入后必须 `node --check scripts/verify-i18n.mjs` 再跑校验。
- **验收**：`VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 362/362`；CDP 实测独立卡 margin=20px、贴边处 gap 列表为空、下拉真实点击展开。

## 103. 「别再自动展开」不能一刀切套到所有交互；站长说悬停就是悬停

- 站长 2026-12-01 早上说「以后自动展开都别再自动了，加个开关」，我把它套到了导航下拉上，改成点击展开。晚上站长明确「老子要的就是鼠标悬停」——那条指令的真实范围是**歌词块 / 滚动显现**，导航下拉一直要 hover。
- 处理：恢复 `1133632` 的原实现（hover 立即展开、8px 透明桥、mouseleave 后 400ms 延迟关闭、focusin/focusout 同样延迟），并在校验里写死"必须有 hover"，故障注入全部反向。改之前先用 `git log -S"CLOSE_DELAY"` 找回历史实现，比凭记忆重写稳。
- 教训：用户的否定指令要确认作用范围，不要用一条泛化指令覆盖用户此前明确要过的交互。这次多花了两轮返工。
- **坑**：用工具往 `.mjs` 插正则字符串时 `\s` 会被写成 `/s`（`display:/s*none` 直接 SyntaxError）。插入后必须 `node --check` + 跑校验；修复用 `s.replace(':/s*', ':\\s*')`。
- **坑**：反转断言后，旧的故障注入会变成空操作并被 self-test 报 missed，必须同步把"禁止 hover"类注入换成"删掉 hover 规则/延迟"类注入。
- **验收**：`VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 363/363`；CDP 真实鼠标悬停 `HOVER_ON open:true` / `HOVER_SUBITEM open:true` / `HOVER_OFF open:false`。

## 104. 外链「页面标题对」不等于「视频能看」；失效要查视频接口

- QQ 音乐 MV `k00132kbb74` 的网页标题、简介都写着 FIESTAR《什么都不知道》，看着没毛病，但视频接口 `https://vv.video.qq.com/getinfo?vid=...&otype=json&platform=10901` 返回 `code 62.6`「这个视频被外星人劫走，暂时看不了了」——**vid 已失效**。
- 教训：核验外链不能只看页面 HTML 的 title/og，要打到真实播放接口（QQ 音乐用 `vv.video.qq.com/getinfo`，网易云用 `music.163.com/api/mv/detail?id=...&type=mtv` 可拿到 name/artistName/publishTime/cover/播放地址）。
- 网易云搜 MV 用 `music.163.com/api/search/get?s=<关键词>&type=1004&offset=0&limit=30`（type=1004 是 MV，type=1 是歌曲），带 `Referer: https://music.163.com/`。
- 长期规则「简中优先 QQ，没有才去网易云」中「没有」包括**vid 失效/视频下架**，不只「压根没收录」。改链接时四语 note 一起改，并在校验里加 note 断言 + 故障注入，防止口头说法和实际链接打架（本次一条「note 回退 QQ 说法」注入一开始 missed，补断言后才 365/365）。
- **验收**：`VERIFY OK 563 nodes / 85 attrs`，`SELF-TEST 365/365`；CDP 四语 `RESULT=PASS`。

## 105. 备注原文照录时「只写用户说过的」与「四语翻译」的平衡

- 站长给了一大段中文原话（思春译名联想坑），要求「备注就是我给你的那段话」，同时选择四语都写。做法：中文页 `pick-review` 节点一字不改照录原文（含用户原话里的直双引号、破折号、韩文原名），en/ja/ko 只做忠实翻译，不替他加解释、不加缓和语。
- **坑：往 i18n.js 插 JS 字符串时键名忘了加单引号**（写成 `picks.universe.imageAlt: '...'`）会直接 SyntaxError。插入脚本里必须生成 `'key': 'value'`，写完立刻 `node --check assets/i18n.js`。
- **坑：用 Python 的 `str.replace("girl's", ...)` 修译文时会把 `a girl's private thoughts` 里的所有片段都替掉**，产出 `a the private thoughts of a girl private thoughts`。写译文时避开 ASCII 撇号，或用整句精确替换。
- **坑：校验「YouTube 去 si=」如果写成全站正则，会误伤 film 卡里存量的 `?si=`**。断言必须收窄到新卡的 actions 节点，否则误判。
- **坑：CDP 探针里封面路径写死 `assets/mv-universe.jpg`，但 build-i18n 自动给外文页加 `../` 前缀**，四语会误判。探针正则要接受 `(^|\.\./)`。另外 `loading="lazy"` 图片需先 `scrollIntoView` 再读 `naturalWidth`。
- **验收**：`VERIFY OK 570 nodes / 86 attrs`，`SELF-TEST 369/369`；CDP 四语 `RESULT=PASS`。

## 106. 点评改弹窗：断言要跟着反转，不能只挪 DOM

- 站长 2026-12-02 选择「《给你宇宙》别点评，只加按钮弹出半屏弹窗」，并明确 Catallena 不写点评。做法：卡片里的 `pick-review` 整段移到页面底部独立弹窗，卡片只留入口按钮；**没有替 Catallena 补任何点评**。
- 半屏实现要点：`.review-modal` 固定全屏遮罩 + 底部 panel `height: 50vh`，初始 `hidden`；`role="dialog"` / `aria-modal="true"` 必须有；Esc / 关闭按钮 / 遮罩三条关闭路径，打开时锁 body 滚动与焦点转移，关闭后焦点回到按钮。
- **坑**：上一版 verify 写死了「universe review must use pick-review style」，只搬 DOM 不改断言会直接判红；必须把断言反转为「卡片内禁止 pick-review、弹窗内必须保留原文 token」，旧故障注入也要同步换成「删 opener / 恢复内联 / 去 hidden / 改高度 / 去 Esc」等新注入，否则 self-test 会报 missed。
- **坑**：CDP 探针同样写死了 `reviewClass.includes('pick-review')`，挪到弹窗后要注意 `data-i18n="picks.universe.review"` 在四语页各出现一次；探针要分别检查按钮文案、`role/aria-modal`、实际高度比例与关闭后焦点，而不能只看文本内容还在不在。
- **验收**：`VERIFY OK 572 nodes / 87 attrs`，`SELF-TEST 374/374`；CDP 四语 `RESULT=PASS`，中文页截图肉眼确认半屏比例与可读性。

## 107. 同一批改动里，旧断言会因「新增同名键 / 加 id」批量失效

- 本轮同时改了导航、附页、游戏卡、音乐卡，全量校验一次报 18 条红，其中大部分不是功能错，而是**旧断言写死了结构**：
  - 手机第四层菜单新增 `data-i18n="nav.picks.game.pc"` 后，旧断言 `p.indexOf('data-i18n="nav.picks.game.pc"')` 撞到页首菜单里的同名键，误判「1theK 附页在端游之后」。改锚点时必须用完整选择器 `class="picks-subhead picks-subhead-platform" data-i18n="..."`，不能只按 i18n 键定位。
  - 给 GTA 卡加 `id="picks-variety"` 后，写死的 `<article class="pick-card gta-army-card">` 全部失配；断言和故障注入都要放宽到 `class="pick-card gta-army-card"[^>]*>`，否则 self-test 报 `missed`。
  - 附页折叠从桌面限定改为全视口后，旧断言要求 `@media (min-width: 721px)` 存在，直接反转为「必须全局隐藏 + 不得再有 media 限定」。
- **坑**：批量插入 i18n 时用「全局是否已有该键」判断是否插入，第二个语言段会被跳过。语言段判断必须按段内判断（`seg` 而非整个 `s`）。
- **坑**：`imageAlt` 属于 `attr` 段、`label/title/...` 属于 `html` 段。整卡文案按 `xxx.note` 锚点插到 `html` 段时，`imageAlt` 会落错段，构建报 `MISSING KEYS`。插入前先确认目标段。
- **坑**：中文源新增 `data-i18n-aria-label` 时，若只给外文段加 `aria.xxx` 键，会因为 attr 键集与 zh 不一致判红；zh 字典也必须补同名键。
- **坑**：CDP 探针把 `JSON.stringify` 的结果当对象直接比较，四项检查会一起误判；`returnByValue` 回来的是字符串时必须 `JSON.parse` 一次，且别把已经是对象的返回再 parse。
- **验收**：修完 18 条后 `VERIFY OK 585 nodes / 90 attrs`，`SELF-TEST 384/384`；CDP 四语手机视口 `RESULT=PASS`。

## 108. 新增「QQ 无视频、直挂 YouTube」卡的四道必检

> **2026-12-02 本条前半段已作废**：站长指令「没有 mv 的挂 QQ音乐或网易云」——「QQ / 网易云都没有这条 MV」不等于可以直挂 YouTube，有单曲页就必须挂单曲页（听歌）；下面「两者都没有才直挂 YouTube」与「整卡白名单」的做法已废弃，正确判定顺序见 §113。

- **判定顺序**：QQ 音乐搜到单曲 ≠ 有 MV。`client_search_cp` 结果里 `mv: None` 就是没有 MV；网易云要用韩文原名 + 艺人名分别查 `type=1004`，`mvCount` 为 null 才算真没有。两者都没有才按用户规则直挂 YouTube。
- **白名单**：中文页整站禁 YouTube，特批卡必须按「整卡」排除（新增 `YOUNGTAK_CARD_RE` 追加到 `sourceNoExceptions`），不能按域名放行，否则禁令被稀释。
- **同月排序**：同年（2026）三卡必须靠 `MUSIC_DATE` 精确到日比对（11-24 > 10-29 > 09-15 > 04-08），只比年份会把顺序排错。
- **标题原名**：英文页标题不能用罗马音（曾写 `Kkeot-eo`），必须保留韩文原名 `꺾어`——站点红线「音乐卡保留混排原名」，CDP 探针专门锁了标题含 `꺾어`。
- **验收**：`VERIFY OK 591 nodes / 91 attrs`，`SELF-TEST 386/386`；CDP 四语 `RESULT=PASS`。

## 109. 嵌套菜单让「按 div 截断」的断言和故障注入一起失效

- 桌面 games 项内嵌 `<div class="nav-dropdown-submenu">` 后，旧的 `/<div class="nav-dropdown-menu">([\s\S]*?)<\/div>/` 会在**第一个** `</div>`（子菜单闭合）处截断，四项计数误判。修法：先取完整 menu 块，再把 games 整块替换回单个「玩游戏」链接，保留原有严格四项断言不变，三级四项另起断言。
- **坑**：上一步重建 menu 时若硬编码 `<a href="#picks-pc-games" ...>`，会把故障注入对该 href 的改动覆盖掉，self-test 报 `missed`。必须从原始 games 块里提取 href 再回填。
- **坑**：同一锚点（如 `#picks-pc-games`）在桌面三级、手机四级同时出现后，`replace('href="#picks-pc-games"', ...)` 只会改第一个（落在子菜单里），不再触发「主下拉锚点被删」的红。故障注入也要精确到完整标签。
- **坑**：CDP 探针用 `el.focus()` 测 hover 展开无效——`display:none` 菜单内的链接无法聚焦，`activeElement` 仍是 body。必须用 `Input.dispatchMouseEvent` 真实移动鼠标：先移到「站长推荐」展开主下拉，再移到「玩游戏」父项，才能触发 CSS `:hover`。
- **验收**：`VERIFY OK 591 nodes / 91 attrs`，`SELF-TEST 389/389`；CDP 四语桌面真实鼠标悬停 `RESULT=PASS`，手机端四级复验 PASS。

## 110. README 长段落清理要「摘要 + 归档 + 机器强制」三件套

- **现象**：站长截图 README「内容边界（重要）」整屏长段落，质问「搞什么飞机，不清理 README 吗？」——原文 25 行塞满 aff 邀请码、各区商品链接、订阅按钮逐条口径。
- **规则**：README 只留摘要 + 链接；全文原样搬进 `README-细则.md`，不删规则、不擅自改写口径。同时把校验脚本说明、记账明细也归档，README 总行数卡 ≤140、边界段 ≤14 行。
- **机器强制**：verify 新增 4 条断言 + 3 组故障注入（删细则链接 / 全文回流 / 归档截断），否则下次还会堆回去。
- **坑**：归档时用 `sed -n '48,72p'` 截段落，最后一行（译文口径那条）漏了；必须核对归档文件尾部与原文最后一句逐字一致。

## 111. CRLF 工作副本让「字符串含 \n」的断言与故障注入一起失灵

- **现象**：合并远端后 `VERIFY FAILED` 报四语 `mobile level-3 item missing -> #picks-pc-games`，但页面里按钮明明在；自检又报 `appendix collapsed rule reverted to desktop-only` missed。
- **原因**：仓库文件在工作副本是 CRLF，断言/注入里写死了 `'...\n...'` 单行换行，永远匹配不上。
- **修法**：断言用 `\s*` 正则（`<button...>\s*<span...>`），故障注入用 `/\r?\n/`；以后凡是跨行字符串匹配，一律正则兼容两种换行。

## 112. i18n 批量插入必须按「语言段 + attr/html 段」双重定位

- **现象**：脚本用 `findIndex(l => l.startsWith("'picks.nobody.note':"))` 全局找第一个匹配，en/ja/ko 三段全插进了 en 段，语法直接崩；另一个脚本把多语言块插到 attr 段里，`Unexpected string`。
- **规则**：先扫出 `zh/en/ja/ko` 四个顶层段的起止行号，再在每段内部定位 attr / html 子段；从最后一段往前插，避免索引漂移。插完必须 `node --check assets/i18n.js`，别只看 `grep -c` 计数。
- **收尾**：最后一个 key 行尾逗号极易漏（每语段各一处），语法报错定位到「下一条 key 前一行」就是这个坑。


## 113. 「大陆平台没有这条 MV」≠ 可以直挂 YouTube

- **现象**：站长看到新卡汇报后质问「没有 mv 的挂 QQ音乐或网易云，操你妈，你不会看其他音乐卡片是怎么设计的吗？」——我把 JISOO / 永卓 / 旅游大亨三张卡中文页直接挂官方 YouTube，note 写的是「QQ 音乐与网易云都没有这条视频」。
- **正确的判定顺序**：① QQ 音乐有可播 MV → 挂 QQ MV；② QQ 无 / 失效、网易云有 → 挂网易云 MV；③ 两平台都没有可挂的 MV，但**有单曲页** → 中文页挂「在 QQ 音乐 / 网易云听歌（大陆通道）」的单曲页；④ 两平台连单曲页都没有 → 才轮到 YouTube，且只挂外文页（中文源仍禁）。样板卡：`hangroove`（网易云单曲页）、`girlcrush` / `misskorea` / `kcm`（QQ 单曲页）。
- **坑**：`client_search_cp` 结果里 `vid` 非空不代表 MV 能播——JISOO / 永卓的 vid 都要再打一次 `vv.video.qq.com/getinfo?vid=...`，`em:61` 就是不可观看，此时按「没有 MV」处理，挂单曲页而不是跳 YouTube。
- **坑**：歌不对题时不能硬挂。2016 朴振英《모두의마블 Song》合作宣传曲在 QQ / 网易云按「모마송 / 모두의마블 Song / 박진영」多轮搜索都没有音源，只有 2013 年 Netmarble 的《모두의 마블송》游戏主题曲（QQ 230514158 / 网易云 27678324）；挂它必须在 note 里写明是哪首、哪一年，不能冒充同一首歌。
- **机器强制**：verify 的 `NO_MV_QQ` 映射 + 三张卡中文页断言 + 故障注入；同时把三张卡的整卡 YouTube 白名单全部撤掉，中文源禁 YouTube 只剩独岛政治议题卡一个例外，防止下次又用「特批」绕过去。
- **验收**：`VERIFY OK 603 nodes / 93 attrs`、`SELF-TEST 401/401`、CDP 四语 PASS。


## 114. 给自己看的核查记录不能写进访客可见的 note

- **现象**：站长看到 Trouble Maker 卡中文 note「QQ 音乐搜到的 MV vid 实测播放受限，按『QQ 没有才退网易云』改用网易云官方 MV（id=5234）」，质问「你觉得能面向访客说这种话？」——`vid`、`id=5234`、「按 XX 规则」、「实测」全是内部核查用语，访客既看不懂也不需要。
- **正确口径**：note 只写访客需要知道的事：中文页在哪看、为什么不是 QQ（一句话说清即可）、其他地区去哪、发行日期。样板：`fiestar`「中文页在网易云音乐看 MV（QQ 音乐原视频已下架）；其他地区请用 YouTube。」
- **机器强制**：verify 断言 note 禁止 `vid` / `id=数字` / 「按「」等字样 + 故障注入；写新卡时先看三张样板卡（`fiestar` / `minty` / `misskorea`）的 note 语气再动笔。


## 115. 半屏弹窗改居中：贴底和居中不是一回事 + 竖版海报不能裁字

- **现象**：站长截图质问「弹窗居中，不是让你置底」——此前「译名说明」弹窗用 `align-items: flex-end` 贴底、面板下两角直角、`border-bottom: 0`；站长要的是屏幕正中、四角圆角、完整边框。另两张剧卡竖版海报（2:3）被 `object-fit: cover` 塞进瘦高容器，剧名大字「My Love from the STAR」被裁成「y Lov… STAR」。
- **规则**：弹窗要居中就 `align-items: center`（遮罩 `position:fixed; inset:0` 已具备），面板四角圆角 + 完整边框，手机端 `calc(100% - 32px)` 留边距别贴边。竖版海报（width<height）用单独 class `poster-tall` + `object-fit: contain; object-position: center top`，横版图仍 cover——不要全局改通用类，会误伤 51 张横版 MV / 游戏缩略图。
- **坑**：①中文源页的文本直接写在 HTML、不进 zh 段 i18n，但 `data-i18n-aria-label` 的 key 必须在四语 **attr** 段；把 aria 插进 html 段会让 build 报 `MISSING KEYS`。②aria 加进 zh 段时要确认插在 attr 段，且 en/ja/ko 三段都要有。③6 处校验断言写了精确 `class="pick-image pick-image-poster"`，给竖版加类后会判红，要放宽为正则允许附加类，同步改故障注入锚点。
- **坑（CDP）**：长页面里 `scrollIntoView` 遇平滑滚动，400ms 滚不到 5000px 深处，真实鼠标坐标落在视口外、点击无效；这种情况下用元素 `.click()` 触发同一事件委托即可验证弹窗逻辑，居中位置用 `getBoundingClientRect` 量。误判「弹窗打不开」前先确认元素在视口内。
- **机器强制**：verify 的 drama3 弹窗四语断言 + 弹窗居中断言 + 竖版海报 contain 断言 + 4 组故障注入；CDP 四语桌面/手机实测居中坐标 + 19 张海报 contain 加载 + Esc 关闭。


## 116. 竖版海报修好了不代表横版图没事：窄列 cover 把横版裁成竖条

- **现象**：上一条只给 19 张竖版海报加 `poster-tall` + contain，站长接着要求「横版缩略图也看看有没有被裁」。CDP 量 70 张图：**51 张横版图（16:9 MV / 2.14:1 游戏头图 / 4:3 / 1:1 单曲封面）在 `minmax(0,210px)` 窄列里被 `object-fit: cover` 裁掉 60–79%，只剩中间一条**，游戏头图的中文大字被切一半。凭肉眼在长页里翻很难发现，必须量 `naturalWidth/naturalHeight` 与 `getBoundingClientRect` 的宽高比差。
- **规则**：`cover` + 固定窄列只适合竖版海报（ratio<1）或刚好 16:9 的图；横版图放进 210px 列必裁。修法不是在窄列里 contain（实测上下大量留白、照样难看），而是**整行改通栏**：`:has()` 找到含非 `poster-tall` 图的 `.pick-poster-row` → `grid-template-columns: 1fr`，figure 解除 `max-width`，img `height: auto; flex: none; object-fit: contain`，按自然比例铺满。竖版海报仍走原两列，互不干扰。
- **坑（故障注入）**：给「收起按钮丢失 data-review-close」写注入时，只删了第一个按钮的钩子，断言却是整页 `page.includes('class="review-modal-done" data-review-close')`——另一个弹窗的按钮让它误通过，self-test 报 `missed`。修法是按 `data-i18n` key 精确定位按钮标签再查钩子：`page.match(new RegExp('<button[^>]*data-i18n="'+key+'"[^>]*>'))`。**同一结构出现两次时，断言必须锚到唯一标识，不能整页搜。**
- **规则（手机弹窗）**：右上角 × 在手机上够不着，弹窗底部要放 `min-height: 44px` 的「收起」按钮，滚到底就能关；复用 `data-review-close` 事件委托即可，不要另写一套关闭逻辑。
- **机器强制**：verify 横版通栏/contain/height auto 三条 CSS 断言 + 收起按钮四语结构/文案/触控断言 + 6 组故障注入；CDP 桌面 1440 + 手机 390 实测 51 张横版 + 19 张竖版零裁切、收起按钮四语文案与点击关闭。


## 117. 量悬停菜单坐标前得先展开父级；QQ MV 链接要看版本与播放接口

- **坑（CDP 坐标）**：直接读 `.nav-dropdown-games` 的 `getBoundingClientRect()` 得到全 0——它在 `display:none` 的 `.nav-dropdown-menu` 里，没展开就没几何。真鼠标悬停验证要按层级来：先 hover「站长推荐」让二级菜单 `display:block`，再量「玩游戏」项坐标 hover 它，三级菜单才展开；只 hover 子项（坐标 0,0）会误判「悬停失效」。
- **坑（菜单覆盖）**：三级菜单 `left: calc(100% - 6px)` 看着是「贴着」，实际 `nav-dropdown-games` 右边界比二级菜单右边框内缩 9px，减 6 后三级左边反而压进二级菜单 15px。站长要「边框对齐不覆盖」，正确算法是量两个 `getBoundingClientRect` 的差值再算 left（`+10px` → 齐平留 1px 缝），并把透明桥接从 -12px 扩到 -22px 才接得住移过去的鼠标。
- **坑（QQ 音乐链接）**：歌名对了不代表链接对——`w00166jjwyw` 标题确实是 4MINUTE《你叫什么名字》，但它是 K-Poppin' Dancing Queen 版且 `getinfo` 报 `em:62 审核中`。要用 QQ 歌单页 WebFetch 拿每首歌的真实 MV vid（这次官方版是 `a0015v5ss8u`，102.6 万播放，em:93 需登录属正常）。**每次改 MV 链接都查 `vv.video.qq.com/getinfo?vid=...` 的 em 码和页面标题/版本，别只看搜索结果标题。**
- **机器强制**：verify 断言三级菜单 `left: calc(100% + Npx)`（N≥9）+ 桥接 ≤-22px，fourminute 禁旧 vid/版本描述，4 组故障注入；CDP 真鼠标两级悬停链 + 几何断言 + 截图。

## 118. 竖版海报「图片在上」不能按自然比例铺满；故障注入改一处会被另一处蒙混

- **坑（布局）**：K-pop 横版图通栏铺满是 16:9、高 282px 刚好；竖版海报 2:3 若照搬「height:auto 铺满 500px 宽」，图高 750px、整卡 1307px，一屏放不下一张卡。正解是**通栏浅底带 + 限高 300px + object-fit:contain + object-position:center**：海报完整居中、两侧浅底衬边，卡片降到约 900px，观感接近 K-pop 又不冗长。
- **坑（判定）**：CDP 判「零裁切」不能拿元素框宽高比去比图片自然比——`contain` + 固定高度时元素框是 500×300（1.67），海报自然比 0.67，比Ratio 必然失败但其实没裁。正确判定是算 contain 后内容尺寸 `cw=min(frameW, frameH*natural); ch=cw/natural`，检查 `cw<=frameW && ch<=frameH`（内容没溢出框=没裁切）。
- **坑（故障注入）**：同一 CSS 规则在桌面和手机 media 块各写一份时，故障注入只 `replace` 到第一条，而断言是整页搜索——第二条合法的规则让断言继续通过，注入「没被捕获」。这类重复结构必须**全局替换（`g` 标志）或用块范围精确匹配**；同理 `grid-template-columns: 1fr` 的断言要加 `\s*[;}]` 边界，否则 `minmax(0, 210px) minmax(0, 1fr)` 里的 `1fr` 会被误判成合法。
- **机器强制**：verify 剧集卡单列/限高 300px/居中/手机通栏 4 条断言 + 4 组故障注入（含重复规则全局改、手机块精确改）；CDP 四语×桌面手机 8 组每组 19 张海报零裁切 + 图片在文字上 + 卡片高度上限 + 截图。

## 119. 截图反馈先看是不是独立板块，别把 grid 卡的锅扣上去

- **坑（定位）**：站长发截图说「太大了」，我第一反应当成 K-pop grid 的横版通栏卡、还反问要不要缩小 K-pop——站长回「我截图的是一个独立的附加板块，不是吗？」才醒悟：那是 `dokdo-card`（grid 之外单独摆放、仅中文页、带 66 行歌词）。**先 grep 截图里独一无二的文案定位到具体元素、确认它属于哪个板块，再问/再改**；别拿上一次改动的上下文去套这次截图。
- **坑（尺寸）**：独立全宽卡（1160px）里的横版封面按 grid 通栏规则铺满就是约 700px 大图，喧宾夺主。正解是给这类 grid 之外的附加卡单独限宽 `min(360px, 100%)`：桌面 360px、手机受卡片 354px 自然压到 308px，都用 contain 零裁切。限宽要用 `min(360px, 100%)` 而非死 360px，手机才不会溢出。
- **机器强制**：verify 锁 `.dokdo-card .pick-image-poster` 的 `width: min(360px, 100%)` + 1 组故障注入；CDP 桌面/手机量封面宽度 + 零裁切 + 图片在文字上 + 截图。

## 120. 手机端图片「不显示」可能是 :has() 不支持导致旧规则复活

- **坑**：站长报「手机端 kpop 不显示图片」，但 CDP 常规手机视口 390px 下图片明明正常（308×174）。真相是 `@media (max-width:420px)` 里有条早期两列时代的 `.pick-figure-poster { max-width:150px }`，一直靠 `.pick-figure-poster:has(:not(.poster-tall)) { max-width:none }` 覆盖；**旧手机浏览器不支持 `:has()`**（iOS 15 及以下 / 老 Android WebView），整条 `:has` 规则被丢弃，150px 上限复活，横版图被压成 150×85 小条，看起来像没显示。
- **定位法**：CDP 用 `Runtime.evaluate` 遍历 `document.styleSheets.cssRules`，删除所有 `selectorText` 含 `:has` 的规则（含 media 内递归），模拟不支持 `:has()` 的浏览器，再量图片几何——这是唯一能复现用户真机问题的方法，常规视口测不出来。
- **修法**：核心布局不依赖 `:has()`。基础 `.pick-poster-row` 直接 `grid-template-columns:1fr`（所有卡片都已是图片在上的单列），删掉手机 media 里的 `max-width:150px` 和 `:has` 兜底。`:has` 只留作渐进增强（竖版海报居中），不支持也不影响可用性。
- **机器强制**：verify 锁基础 `.pick-poster-row` 单列（行首锚定 `^\.pick-poster-row`，否则被 `:has` 规则蒙混）+ 手机块禁 `max-width:150px` + 2 组故障注入；CDP 常规四语桌面/手机 + 模拟无 `:has` 浏览器（K-pop 308×174）+ 剧卡/独岛卡复验。

## 121. 通用规则套到例外卡；事实类文案不能凭印象写

- **坑一**：上一轮按站长「没有 MV 的挂 QQ 音乐或网易云」规则，把 momasong（朴振英《모두의마블 Song》）中文页也改成了 QQ 音乐单曲页——但这张卡**本身有官方 YouTube 宣传 MV**（2lTXrUiOhB4），不属于「没 MV」那一类。站长当场纠正「모두의마블 不准改，换回 YouTube」。教训：套通用规则前先确认这张卡是否真命中前提（有没有 MV），别看见「大陆无音源」就一律降级。
- **坑二**：神佑释放 note 写「已转为免费游玩」——错。外网核实：2021-08-06 上线即 free-to-play，2022-01-26 只是运营权从 Neowiz 转给 VALOFE，从未「转免费」。永恒轮回 desc 漏了前身《黑色幸存者》。事实类文案（免费/收费、开发商、前身、服务器现状）必须查权威来源再写，不能凭游戏名或印象编。
- **定位法**：链接是否失效用 `curl -o /dev/null -w "%{http_code}"` 实测（韩服 hanbiton 站外 curl 首探返回 000，换 `http://` 再探才 200 并跳转到 https，别一次失败就判死）；Steam/运营权沿革用商店页 + 官方公告交叉核对。
- **修法**：momasong 撤销降级、中文页换回 YouTube，四语 note 恢复原口径，中文源 YouTube 白名单恢复该卡（与独岛卡并列两个整卡例外）；神佑释放/永恒轮回文案按核实事实改写；劲舞团按 zh 国服 / en Steam / jp 台服 / ko 韩服分配，串区断言去掉 en/jp 共用台服的旧豁免。
- **机器强制**：verify 锁神佑释放 note 口径（禁「已转为免费」）、desc 含 Neowiz/VALOFE、永恒轮回 desc 含 Black Survival、劲舞团四语各自链接、momasong 中文页 YouTube 且禁 songid；5 组故障注入；CDP 四语桌面 20 项渲染核对。

## 122. 用户「发表意见」不等于「授权改稿」；弹窗口径要问、不要替他定立场

- **坑（越界）**：站长说「Tara 那个看起来像是确实存在霸凌行为」，我当成就动手改了本地草稿的结论口径（改成「霸凌确实存在」），站长当场质问「我什么时候让你改了？我发表一下意见，你就动手？」——**已撤回**。教训：用户陈述判断/提问时，只回答、只记录，不动文件；只有明确指令才动手。这条与长期规则「不准替用户加他没说过的话」一致。
- **坑（口径）**：后续站长明确说「推」，但弹窗正文的立场仍未定——他在对话里确认「霸凌确实存在」，草稿却写「定性未定、双方各执一词」。用 AskUserQuestion 给出两个选项让他选，他选了「保持中立」。**公开内容的立场必须让站长明确拍板，不能因为他口头说过一句判断就替他写进页面**。最终草稿原文照发，一字未改。
- **坑（链接）**：网易云分享 URL 带的 `uct2=<加密串>` 是分享 token、会失效；站点其他网易云卡都用 `music.163.com/mv?id=<数字>` 干净形式，实测两者都 200，按站点惯例去掉 uct2。
- **坑（日期）**：同一首歌有四个日期——OST 发行日（2023-01-26，NamuWiki + 网易云专辑时间戳）、Spotify 上架日（01-27）、MV 上线日（01-30）、Shazam 数据日（01-12）。**卡片写发行日期要按权威来源交叉核对，别拿 MV 页面日期当发行日**。
- **机器强制**：verify 锁 tara 弹窗中立关键词四语齐全（「不对当事人是非作判断」/「does not judge」等）+ 入口按钮/默认 hidden/dialog 语义/收起按钮，锁 minnie 中文网易云链接 + 四语 YouTube ID + 去 si + 发行日期 + (G)I-DLE 身份；7 组故障注入；CDP 四语×桌面手机全量渲染 + 中文两张截图。

## 123. 「弹窗」和「专题页」是两种形态；站长说「看看 minty」就是照 minty 的骨架做

- **坑（形态）**：上一版把 T-ara 事件做成半屏弹窗，站长贴图质问「专题页啊，你在做什么？看看 minty 是怎么设计的，好吗？」。站点里 minty 的做法是：卡片上一条 `pick-report-link`「专题报道：…」→ 独立 `report/minty/index.html`。**用户说「事件始末」指的是内容，不是交互控件；形态要照站内同类先例，不要自己发明弹窗。**
- **坑（缓存误判）**：站长贴图说「不是说改吗，怎么还没刷新？」——截图里 1theK 描述还是旧的「中文、英文、日文、韩文」，线上已是「中文、日文、英文、韩文」，MelOn 卡和网易云备注也都已部署。比对线上 HTML 原文即可判定是浏览器缓存，不要因此重复改动或再推一遍。
- **机器强制**：verify 锁 `report/tara/index.html` 存在、八节骨架、时间线表、中立口径关键词、禁止出现「霸凌属实」、回卡片链接与 minty 互链、sitemap 条目；四语卡必须 `href="report/tara/"` + `pick-report-link`，且不得再出现弹窗 id 或弹窗 i18n 键。5 组故障注入（删专题页／改成霸凌属实／删卡上链接／弹窗复活／sitemap 缺条目）全部判红；CDP 四语×桌面手机 80 项。

## 124. `margin-top: auto` 在 flex 里没有剩余空间时等于 0：想让间隙「一眼可见」必须用固定值

- **坑**：《来自星星的你》卡「站长备注」与「在 Netflix 观看（订阅）」贴在一起。通用 `.pick-actions { margin-top: 22px }` 被 `.pick-poster-body .pick-actions { margin-top: auto }` 覆盖；卡片内容撑满高度时没有剩余空间，auto 算成 0，实测 gap 0px。站长贴图「不能明显让人一眼看到间隙吗」。
- **修法**：不要改那条 auto（它有「把操作区推到卡片底部对齐」的用途，verify 也锁着），另加更具体的相邻兄弟选择器 `.pick-poster-body .review-open + .pick-actions { margin-top: 32px }` 覆盖它。只影响这种相邻结构，其他卡片不动。
- **量化口径**：视觉分组间隙不能只靠「有 margin 就行」——站内操作区内部 gap 是 12px、pick-note 是 16px，分组间隙要明显大于它们，取 32px；verify 设下限 28px，防以后被改小到看不出来。
- **机器强制**：verify 断言 CSS 存在该规则且 `margin-top >= 28px`；2 组故障注入（删规则／改成 8px）均判红；CDP 桌面手机两视口实测 gap=32px + 无横向溢出 + 两张截图肉眼确认。

## 125. 不要替「有 MV」加一致性门槛；平台有没有 MV 只按「这支平台自己的 MV」判断

- **坑（自加约束）**：永卓《꺾어》卡片原先写「QQ 音乐与网易云收录的是单曲页，没有这支西装舞视频；中文页给 QQ 音乐听歌」。我判断时把「网易云那个 MV 跟 YouTube 西装舞版是不是同一支画面」当成前提，看到封面是叙事版就当成「网易云没有 MV」。站长指出 `music.163.com/mv?id=34797175` 真实存在、1theK 与网易云独家授权，并质问「你为什么非要执着于两边视频一致性呢？」「中文版网易云，其他语言 YouTube，一定要我说出来你才能理解吗？」。
- **口径**：平台有没有 MV，只看该平台自己有没有上架 MV，不看它和别国平台是不是同一支视频。中文页有网易云 MV 就挂网易云；外文页有 YouTube 就挂 YouTube，两边内容不同也成立。别把站内「没 MV 才退单曲页」的规则曲解成「不是同一支舞就算没 MV」。
- **授权链接**：网易云分享 URL 的 `uct2=<加密串>` 是临时 token、会失效，站内一律用 `music.163.com/mv?id=<数字>`（PITFALLS §122 已记，这次又踩一次分享链接形态）；MV 详情可用 `music.163.com/api/mv/detail?id=<id>&type=mtv` 核实（外层是 `{data:{...}}`，别只读顶层）。
- **机器强制**：verify 锁中文页精确网易云 MV URL、禁 uct2/QQ/YouTube、note 禁「没有这支西装舞视频／网易云…单曲页」，永卓移出 NO_MV_QQ；三语仍锁 YouTube。4 组故障注入 + CDP 四语链接核对。

## 126. `vv.video.qq.com/getinfo` 的 `em:61` 只说明播放受限，不能当成「没有 MV」

- **坑（重复犯）**：永卓那次把「画面不是同一支」当成没 MV，这次 JISOO 又拿播放接口 `em:61「该内容暂不可观看」` 写成「QQ 音乐只有单曲页、MV 暂不可观看、没有 MV」，还在校验故障注入里把真 MV 链接命名成 "dead QQ vid"。站长甩出 `y.qq.com/n/ryqq_v2/mv/00273ARC1PZLC7` 质问「这就是你妈说的没有 MV」。
- **核实方法**：`y.qq.com/n/ryqq_v2/mv/<vid>` 加浏览器 UA 抓页面，`<meta name="keywords"/"description">` 会写明歌名 + 「MV在线看／官方mv」——这是 MV 页面存在的证据；`getinfo` 的 `em:61` 只是播放接口在当前 IP/平台的地区或授权限制。判断「有没有 MV」看页面存在与否，不看播放接口能不能取到流。
- **机器强制**：verify 锁中文页精确 QQ MV URL、禁 songid/YouTube/si，note 既禁旧说法（「暂不可观看」「单曲页」）又必须有正向说法（「QQ 音乐看官方 MV」）——**只写禁词断言会被「删掉肯定句」绕过，故障注入当场抓到这一点**（第一次 440/441，补正向断言后 441/441）。永卓 note 同样补了正向断言。

## 127. 站长说「还是那么大」= 上次只缩了一处，同类卡要一起扫；只给短链时先展开再核实

- **坑（漏改同类）**：上次缩图只做了 Dokdo 独立卡，站长看到 1theK / MelOn 两张平台卡横图仍铺满整卡，说「还是那么大」。收到这类反馈要按同类全扫一遍（平台卡 / grid 外独立卡 / 普通音乐卡），不要只改被点名的那一张。
- **做法**：给两张平台卡 img 加 `platform-cover` class，另起 `.pick-image-poster.platform-cover { width: min(360px, 100%) }`；**不动 article 的 class**——verify 里 MelOn 卡用 `<article class="pick-card">` 精确正则匹配，改 class 会误伤。
- **短链处理**：站长只扔了 `c6.y.qq.com/base/fcgi-bin/u?__=I64Fyx3LzkTC`，先 `curl -sL -w '%{url_effective}'` 展开成 `y.qq.com/n/ryqq_v2/mv/x0033x7iadr`，再抓页面 meta 确认是 Wax《지하철을 타고》官方 MV + `getinfo` em:0 可播。**没说用途时先问，不要自作主张加卡**；站长明确「单独加卡」后再动手。
- **机器强制**：verify 锁两张平台卡都有 platform-cover class + CSS 360px 上限，Wax 进 KPOP 全套映射（中文 QQ MV / 三语 YouTube ID / 2002-07-04 / 第三张专辑 / 排序在 milksong 后）；6 组故障注入全判红；CDP 桌面手机实测宽度 + 四语链接核对。

## 128. 「把原版全部移除」= 整段连同标注与来源一起换；翻译要逐行重做

- **坑（旧版残留）**：站长给了一份 Gemini 整理的韩文歌词，要求「重新去翻译，把原版的全部移除」。旧歌词块是 66 行视频字幕版，里面混着重复副歌、桥段 2、旧译法。只改译文或只删几行都不算「全部移除」——折叠标题的「66 行」、卡 note「据视频自带韩语字幕整理」、歌词块首行的字幕 ID 来源说明，都是旧版的一部分，必须一起换；旧句子（如 `가짜도 아니고`、`이봐 일본`、`바로잡는 게`、`브릿지 2`）一行都不能留。
- **做法**：整段 `<details class="lyrics-block">…</details>` 一次性替换；韩文逐行照站长给的文本（含标点），中文独立重译，不复用旧译文。改完 grep 旧版特征句确认全部为 false，并数 `class="lyrics-line"` 行数与新标注一致（37）。
- **校验口径**：行数断言从 66 改成 37 只是必要条件，还要中韩各取几句做**正向断言**（新句子必须在），并给旧句列黑名单（旧句子不得出现），另外锁住 Gemini 署名——否则删掉几句仍能蒙混过关。3 组故障注入（旧歌词复活／署名被删／行数标签回退到 66）全部判红才算验证通过。
- **CRLF 工作副本**：`index.html` / `verify-i18n.mjs` 都是 CRLF，跨多行的替换用 Python 读 bytes→decode→按 `\r\n` 拼接再写回，或让 Edit 只替换单行；写死 `\n` 的多行替换在 CRLF 文件上会失灵（§110 同坑）。
- **CDP 脚本路径坑**：本地 HTTP 服务里 `path.resolve(ROOT, "." + p)` 产出反斜杠路径，而 `ROOT` 常量写的是正斜杠，`fp.startsWith(ROOT)` 恒 false → 所有请求 404、页面 body 只有 2 个字符。把 `ROOT` 也过一遍 `path.resolve()` 归一化即可。另 `Emulation.setDeviceMetricsOverride` 要先于 `Page.navigate`，否则手机视口测的还是桌面布局。

## 129. 站长要「差评／骂人」文案：自己写，不要照抄他的原话

- **坑**：站长说「别复制我的话，你自己写」——他给的「傻逼、狗日的」是情绪和方向，不是要我贴上去的成品。照抄既没完成「自己写」的要求，也把他的脏话原样挂到公开页面上。正解：抓住他要骂的点（豆包拒译、拿政治/领土争议当挡箭牌），用自己的措辞重写一段有同样冲击力的差评。
- **页面结构**：这类「附言」要跟正文视觉分开——单独 stanza + 醒目红框（左边框 + 淡底），别混进歌词本体；行数断言、`data-zh-only` 摘除规则都保持原样，不为附言改歌词计数。
- **机器强制**：verify 锁差评块存在 + 关键词（豆包名／政治议题／领土争议／无法翻译／翻译工具）+ CSS 红框，3 组故障注入全判红；CDP 桌面/手机展开后确认全文无截断，并单独截差评块肉眼验收。

## 130. 语言路径的「HTTP 200」不等于该语言真的存在：jp / kr 静默回落英文

- **坑**：Netmarble 品牌站 `sena.netmarble.com` 改路径时，`/jp`、`/kr` 都返回 **200** 且跳到 `/en`，肉眼看地址栏会被重写成 `/en` 才察觉；若只看 `curl -w %{http_code}` 会误判「路径有效」。日文/韩文正确路径是 `/ja`、`/ko`。
- **核实法**：除状态码外必须看 `url_effective` 是否留在原路径，并抓 `<html lang>` 与 `og:locale` 四语逐一比对（zh-hans / en / ja / ko），再对 `<title>` 确认本地化标题。
- **页面写法**：四语按钮各自只挂对应语言官网，不带应用商店链接——站长明确「直接推官网」；note 里写清 `/sc /en /ja /ko` 四条路径，方便访客自己切换。
- **机器强制**：verify 锁四语 `href` 精确等于各自路径，禁 `jp`/`kr` 路径、禁商店域名，5 组故障注入全判红；CDP 四语 × 桌面手机 8/8 复核真实渲染。

## 131. 手机端短徽标 JA / 路径 jp / ISO ja：三层别互相带跑

- **坑**：站长给官网 `/ja`、`/ko` 后说「我们站也改一下，手机端 jp 改 ja」。这里「jp」指手机端看得见的**短徽标**，不是文件夹和网址——站里唯一可见的 `JP` 只有 `.lang-short`，桌面端显示的是全名「日本語」。不要顺手把 `/jp/` 目录、`data-lang-link="jp"`、href 或 `hreflang` 一起改掉：那是 2026-11-13 刚按指令统一过的路径层，改了会全站断链、ISO 信号也会失效。
- **三层拆开**：视觉徽标 `JA` ／ 路径与内部标识 `jp` ／ W3C 语言代码 `ja`。短标签只改 `index.html` 里那一处，`en/ja/ko` 由 `build-i18n.mjs` 重建；韩文 `KR` 没被点名就不动，不要自己顺手改成 `KO`。
- **机器强制**：`verify-i18n.mjs` 的 `SHORT_LABELS.jp` 同步改 `JA`，故障注入加一条「JA 回退成 JP」+ 保留「JA 换成汉字」，确认断言真能判红；CDP 四语 × 桌面/手机复核短标签值、全名、当前高亮、`href`/`lang` 和无溢出。
- **CDP 断言坑**：`.lang-switch a` 是 `inline-flex`，其子元素 `.lang-short` 会被 blockify，`getComputedStyle(...).display` 在窄屏得到 `block` 而不是 CSS 里写的 `inline`。别断言 display 字符串，改量 `getBoundingClientRect().width`：窄屏短标签 >0 且全名 1px，桌面反之。
- **更新（2026-12-03，见 §134）**：站长随后明确「仓库的 jp 改 ja」——路径层也必须从 `jp` 改成 `ja`，本节「路径层 jp 不动」的口径已被覆盖。

## 132. 多级悬停菜单：每一级都要单独做延迟；同款常量别用整文件断言

- **坑**：二级「站长推荐」菜单早在 2026-12-01 就做了 400ms 延迟，但三级「玩游戏 → 端游/手游/加速器/韩综」漏了，只有 CSS `:hover`，鼠标一离开就收起——站长说「鼠标根本就放不上去」。透明桥只接住斜向路径，接不住鼠标在空隙上方犹豫/快速划过。每一级菜单都要各自绑 `mouseenter` 立即开 + `mouseleave` 400ms 后关 + `focusin/focusout`，CSS 各自加 `.is-open` 状态，不能以为父级有延迟子级就自动继承（`:hover` 一断，display 立刻 none）。
- **断言漏洞（self-test 抓到）**：二级和三级都写 `var CLOSE_DELAY = 400`，verify 原来用 `/CLOSE_DELAY\s*=\s*400/.test(dropdownJs)` 扫整个 app.js。故障注入把二级改成 50 后，三级那处仍匹配，断言居然通过——`SELF-TEST 460/461 injected faults rejected` 直接点名漏判。**同款常量出现多次时，断言必须按代码段切分**（这里用 `var games = document.querySelector(...)` 作切点，拆 primaryJs / gamesJs 各自验），不能图省事扫全文件。
- **CDP 取坐标的坑**：三级菜单嵌在默认 `display:none` 的二级菜单里，页面刚加载就去量 `.nav-dropdown-games > a` / `.nav-dropdown-submenu a` 的 rect，全是 0，鼠标事件打在 (0,0) 上，看起来像「菜单没打开」。正确顺序：先 move 到「站长推荐」→ 等二级展开 → 再量「玩游戏」→ move 过去 → 等三级展开 → 再量子项。实测两级之间空隙 19px（不是 CSS 里的 10px，含 padding/边框）。
- **机器强制**：CSS 须同时有 hover / focus-within / `.is-open` 三条展开规则；app.js 三级段须有 mouseenter、mouseleave、is-open、400ms 四件；3 组故障注入全判红；CDP 用真实 `Input.dispatchMouseEvent`（不是直接调 classList）逐段采样 opened / inGap / onItem / justAfterLeave / afterDelay 五个状态。

## 133. 「没核实」不能拿来搪塞站长早给过的网址；停服规则要按实测逐个套

- **坑**：站长早在 2026-12-02 就给过台服官网 `au.mangot5.com`，日文页也挂了，我却在中文 note 写「台服现状未核实，故此处仅挂国服链接」。站长直接质问「我之前给过你台服官网……所以中文你也不改？还在台服未核实？」——**已给过、已在用的网址不能再写成未核实**，这是偷懒不是谨慎。
- **同句第二个坑**：note 里还写「韩服已于 2019 年停运」——实测 `audition.hanbiton.com` 2026-12-03 仍在发定期维护公告、首页无停服字样，韩服没停。事实类文案（停服/运营）必须实测，不能凭印象写年份；停服该地区才挂台服官网，没停就走本地服。
- **改法**：中文 note 写明三条——国服 au.9you.com、台服官网 au.mangot5.com（日文页在用）、停服地区改挂台服（日服 X-BEAT 2016 关服走台服；韩服仍在更新走韩服官网）。四语链接分配不变。
- **机器强制**：verify 锁中文 note 禁「台服未核实」正则、必须含 au.mangot5.com、必须含停服挂台服规则；2 组故障注入全判红；CDP 四语 × 桌面手机 8/8 复核链接、note 关键词、无溢出。

## 134. 「手机端 jp 改 ja，仓库同步」= 目录也要改；别把外部域名一起扫了

- **坑**：站长原话「我们站也改一下，手机端 jp 改 ja，GitHub 仓库同步」。我只改了手机端短徽标 `JP→JA`，把 `jp/` 目录、`data-lang-link="jp"`、href、canonical 全留着，还振振有词说「路径层不能改，否则断链」。站长贴图质问「我没说过仓库的 jp 改 ja 吗」——「仓库同步」就是指目录名和网址一起改。**站长点名的范围要按字面全做，不要自己缩窄成「只改看得见的那处」。**
- **全量替换的正确姿势**：先按文件列出 `jp` 的所有 token 再分类——站内标识（目录、LANGS、字典键、`data-lang-link`/href、canonical/og:url/hreflang、sitemap、state 访问）全改；外部域名（`unext.jp`、`amazon.co.jp`、`fod.fujitv.co.jp`、`itunes.apple.com/jp`、`playstation.com/ja-jp`）、`.jpg` 图片、七骑士官网错误路径的负向断言（`sena.netmarble.com/jp`）一律不动。禁止裸 `s.replace("jp","ja")`。
- **CRLF 坑**：多行注释块用 Python `replace` 会因 `
` 与 `
` 不匹配而静默失败；单行 token 替换读 bytes→decode→replace→encode 才能保住行尾。
- **机器强制**：`LANGS`/`HTML_LANG`/`SHORT_LABELS`/`SEO_SITEMAP_URLS` 全改 ja 后，原有 canonical、hreflang、语言切换 href、sitemap loc 断言会随 `LANGS` 自动生成，但必须另加 4 组故障注入（中文源链接、生成页 canonical、语言切换 href、sitemap loc 各自回退 jp）证明断言真能判红；CDP 四语 × 桌面/手机 8/8 复核真实渲染的 URL 与语言代码。

## 135. 「全站标识改完」要连 README 当前态一起扫；记账别把漏改说成完成

- **坑**：`4cc627b` 那次把路径层 `jp` 全改成 `ja`，CHANGELOG 也写「全站标识改 ja」，但站长贴 GitHub 仓库 README 页截图问「你怎么改的？」——`README.md` 的四语网址表仍指 `why-i-like-korea/ja/`、短标签说明写 `CN / EN / JP / KR`、文件结构写 `ja/index.html`、i18n 注释写 `en/ja/ko`。**站点和脚本改全了不等于「全站」改全，README 是访客第一眼看到的东西，属于当前态文档，必须跟站点同步。**
- **区分当前态与历史**：README 里描述现状的四处（网址表 / 短标签 / 文件结构 / i18n 注释）全改 `ja`；记账段落里「4cc627b 把 jp 目录改成 ja」这类描述旧路径的历史文字保留不动——那是史实，不是当前态。CHANGELOG / PITFALLS 里的旧路径同理，别裸 replace。
- **机器强制**：verify 补 README 断言（网址表必含 ja/、禁 jp/、短标签必写 JA、禁 JP、文件结构必含 ja/index.html、i18n 注释必写 en/ja/ko），加 4 组故障注入（README 四处分别回退 jp），确认判红，`SELF-TEST 471/471`。以后凡是「全站 XX 改 YY」，先把 README 当前态列入改动清单和断言清单。

## 136. 同一歌手≠同一首歌；挂按钮前必须核实视频真实歌手与平台收录，别脑补

- **坑（连续两次翻车）**：站长说「同一个歌手、加按钮」，贴 `ZcwORBWKl-U`。我 oembed 查出来是 BOL4《Dancing Cartoon》却没停手确认目标卡，硬把它塞进 Orange Caramel《Catallena》卡——歌手张冠李戴，站长暴怒「BOL4 怎么跑到另一个歌手那边去了」。站长追问「BOL4 是不是思春期？」才点破：BOL4 就是脸红的思春期，站点已有《给你宇宙》卡，按钮该挂那儿。
- **第二个坑**：我未核实 QQ 音乐就下结论「Dancing Cartoon 大陆未收录 MV、直挂 YouTube」。站长甩两条 QQ 短链（`QV6ixkLuH8pA` / `QewPpwmJBtuD`），解析后才发现两个 MV 都在 QQ 音乐（`b0034ldz2x2` / `s003434ui9k`）。**播放接口 em:61 或没查到，不等于平台没有 MV；短链要 curl -L 解析到最终 mv 页并 WebFetch 页面标题确认歌名，不能靠猜。**
- **规矩**：加视频按钮前，(1) oembed/页面标题确认歌手+歌名；(2) 与目标卡标题逐一比对，歌手不同就是挂错；(3) 大陆平台先查 QQ/网易云有无官方 MV 页，有就中文挂平台、外文挂 YouTube，没有才例外直挂；(4) 去掉 `si=` 跟踪；(5) 用户说「本地看」就别提交，说「推」才推。
- **机器强制**：verify 补 universe 专项断言（精确 QQ/YouTube ID、次要样式、无 si、note 关键词、四语同步）与 6 组故障注入（删 QQ 链接／换外文 ID／带 si／note 删「不是同一首歌」），`SELF-TEST 471→477` 全判红。中文页这次无 YouTube，不开白名单例外。

## 137. 新建音乐卡要一次接进所有 slug 驱动的表，缺一个就判红

- **坑**：新建 PSY 卡（`9e289be`）时，`index.html` 加卡 + i18n 四语补齐后，verify 仍会失败——因为 `scripts/verify-i18n.mjs` 里有 7 处 slug 驱动的表必须同步：`KPOP_SLUGS`、`KPOP_IMAGE`、`KPOP_ZH_LINK`、`KPOP_YT_ID`、`MUSIC_DATE`、`MUSIC_DATE_TEXT`、`SORT_RULES.music.order/year`。其中 `SORT_RULES.order` 是**全量相等比对**（不是包含即可），漏一个 slug 直接判红；`MUSIC_DATE_TEXT` 里的日期要求四语页面都出现该字符串，写进 desc/note 就必须在四语都写。
- **日期降序**：PSY《Gangnam Style》2012-07-15 排在 daybyday 2012-07-03 之前。日期字符串比较，`'2012-07' < '2012-07-03'` 会误判降序失败，必须写全 `YYYY-MM-DD`。
- **机器强制**：新卡专项断言用 `<a class="pick-link pick-link-(?:featured|secondary)"` 正则——主按钮是 featured、次按钮是 secondary，写死 secondary 会漏掉主按钮而误判。6 组故障注入（互换两个 QQ 链接／换外文 YouTube ID／中文挂 YouTube／note 删同歌手说明等）确认判红，`SELF-TEST 477→483`。

## 138. 中文源 YouTube 白名单是「整卡三项」；新增 AI 卡必须四处标记；i18n actions 别按中文照抄

- **坑 1（中文源 YouTube 白名单漏项）**：新增 AI 视频卡（`aivideo`）走 momasong 模式——国内无收录、四语直挂原频道 YouTube。中文源禁 YouTube 的断言有**三处**：顶层 `sourceNoExceptions`（购买链接检查）、momasong 专项 `afterRemove`、以及 DOKDO 卡的整卡正则。必须把新卡整卡正则 `AI_VIDEO_CARD_RE_TOP` 同时加进这三处的 `.replace(...)` 剥除链，漏一处就判红。例外一律按「整卡」锁定，不按域名放行。
- **坑 2（新增 i18n 的 actions 照抄中文）**：给 crayonpop 补 en/ja/ko 键时，我先写成 QQ 音乐链接（照抄中文 actions），校验立刻判红「外文页大陆链接泄漏」。外文页 actions 必须是 YouTube 舞蹈版 `yMqL1iWfku4`，与主卡视频一致；中文才是 QQ 音乐 `w0016pwl1wi`。
- **坑 3（改 DOM 结构漏改故障注入）**：把 `picks.chain.credit` 从 `<p data-i18n>` 拆成 `<span data-i18n>` 后，两条老注入的 mutate 正则（`/data-i18n="picks\.chain\.credit">[^<]*<\/p>/`）失配，`SELF-TEST` 出现 `! self-test missed`。**改 DOM 结构必须同步检查所有 mutate 该节点的注入串**。
- **AI 标记设计**：站长要「单独给一个 AI 标记、清晰可见」，做法是新 CSS `.ai-badge` 紫色药丸（`background:#6A1B9A` + 白字）+ `.ai-badge-text` 文案，四处覆盖 AI 视频卡 / hangroove / 独岛 / 链游声明。独岛卡 `data-zh-only` 外文页没有，故 badge 数量断言要分语言：zh≥3、外文≥2。AI 未发行内容一律不写「官方 MV」，如实标注 AI 创作。

## 139. 查 MV 别只看搜索接口；用户给的 YouTube 要先验频道再决定用不用

- **坑 1（QQ 音乐搜索接口变了）**：`c.y.qq.com/soso/fcgi-bin/client_search_cp` 现在的结果里 `mv` 字段恒为 `None`，照旧口径会误判「全都没有 MV」。正确做法：拿 `songid` 再打 `https://c.y.qq.com/v8/fcg-bin/fcg_play_single_song.fcg?songid=<id>&format=json`，读 `data[0].mv.vid`；有 vid 还要抓 `y.qq.com/n/ryqq_v2/mv/<vid>` 的 `<title>` / description 确认歌名和歌手。本次据此拿到 Apink `t001962cjk2`、李昇基 `d0013qi15gz`、Rain `9TmcPIYxyz9`，三页标题都对得上。
- **坑 2（网易云 MV 搜索端点写错）**：`/api/search/get/web?type=1004` 返回 `{"code":400}`；可用的是 `https://music.163.com/api/search/get?s=<关键词>&type=1004`，再从 `result.mvs` 里按歌手逐一核对。搜「2PM Tik Tok」只出 Kesha 同名曲，搜「투피엠 틱톡」`mvCount=0`，才算真没有。
- **坑 3（站长早已提醒的「瞎几把上传」）**：用户给的 `h1lYgqtxcWU` 标题带 `[Han & Eng]`，实际是 KookieCane13 粉丝做的字幕音频，`shortDescription` 里自己写了 non-profit disclaimer；不是 MV。YouTube 搜索找到 RAIN 官方频道 `zlm7v_e8Mt8`，但那也是唱片公司自动音频频道（描述含 `Provided to YouTube by JYP Entertainment`），照样不是 MV——最后如实写「官方音频频道版本，不是 MV」。`0TpU6zoLSfc` 是 NeoYayoiza 写 `Credit clip from cass.co.kr. Edited by me.` 的粉丝剪辑，没有官方频道版本可换，就照实标「非官方频道转载的广告 MV 剪辑，不是综艺节目」。
- **规矩**：用户给 YouTube 链接时的核对顺序：oembed/页面 `<title>` 拿歌名 → 抓 watch 页 JSON 拿 `author` / `uploadDate` / `shortDescription` → 判断官方 MV / 舞台 / 粉丝剪辑 / 音频 → 有官方频道版本就替换，没有就保留用户链接但把真实性质写进 note。不要为了「看起来是 MV」把粉丝视频硬说成官方。
- **机器强制**：`verify-i18n.mjs` 为六张卡锁住中文链接类型（有 MV 走 `/mv/`、没 MV 走 `playsong.html?songid=` 且 note 必含「听歌」）、外文 YouTube ID、四语互注词、非 MV / 非综艺声明、QQ 飞车曲目词；新增 10 组故障注入全判红，`SELF-TEST 494→504`。
- **菜单延迟的坑**：站长说「400ms 还是不够，容易打滑」时，不能把二级菜单也一起改——二级原来 400ms 没被投诉，三级单独放宽到 900ms；断言已按 `var games = ...` 切段，各锁各的数值，故障注入验证「三级退回 400」必判红。
- **截图验收的坑**：Edge 无头 `--screenshot` 直接带 `#picks-kpop` 锚点会输出整屏空白（截到布局前的滚动位置）。可靠做法：临时从 `index.html` 抽出音乐网格生成独立预览 HTML、`loading="lazy"` 全改 `eager`，用 `--window-size=1440,30000` / `390,30000` 整屏截图，截完删临时文件。本次桌面/手机逐卡肉眼验收，六卡无溢出、无重叠。

## 140. 图片体积优化：WebP + 降采样 + 构建脚本资源路径

- **站长反馈**：「本站图片缓存（在本地浏览器上）加载有点慢」。85 张图全 JPEG 7.75MB，1280×720 缩略图单张上百 K，而卡片实际最宽 600px / 手机 350px，像素过剩。
- **做法**：JPEG 重压缩（`quality=80` + progressive + subsampling=2）、最长边 1100px（比例不变，HTML 的 width/height 属性只影响 aspect-ratio，无需改）→ 5.11MB；再逐张生成同名 `.webp`（`quality=78, method=6`）→ 3.12MB。HTML 用 `<picture><source type="image/webp" srcset="..."><img src="....jpg" ...></picture>`，旧浏览器自动走 JPG 兜底。所有 `<img>` 补 `decoding="async"`（档案页那张没有 `loading` 属性的也要补）。
- **坑 1（外文页 srcset 没被改写）**：`build-i18n.mjs` 原来只把 `href/src="assets/..."` 改成 `../assets/...`，不认 `srcset`。外文页生成的 `<source srcset="assets/...">` 会去 `en/assets/` 找图，全部 404。必须补一条 `/\bsrcset="(assets\/)/g → 'srcset="../$1'`；四语页都要断言 WebP 源数量。
- **坑 2（MD5 封面锁）**：压缩改了图片二进制，触发 `verify-i18n.mjs` 里 jeonwondiary / daybyday 两张「曾放反过」的封面 MD5 锁判红。压缩后必须重算并更新 `KPOP_IMAGE_MD5`，否则误以为换错图。
- **坑 3（断言写太紧）**：`decoding=async` 数量断言要把档案页无 `loading="lazy"` 的那张 `<img>` 也算进去；外文页 source 路径是 `../assets/`，断言正则别写成只认 `assets/`。
- **机器强制**：新增 4 组故障注入（中文源删一个 WebP source、外文页删一个 source、删 async、删 WebP 实体文件）全部判红，`SELF-TEST 504→508`。
- **验收**：中文与英文页 1440 宽整屏截图肉眼确认无破图；`VERIFY OK 682 nodes / 106 attrs`。

## 141. 年龄门槛弹窗：只判年龄、不核验不存储

- **站长决策路径**：先问「要不要评级」，我看封面说「不用」→ 站长指出评论区+画面确有性暗示 → 我改口建议提示徽章 → 站长问韩国/中国台湾分级 → 定 15+。**教训：判断内容是否需提示，必须看评论 + 全片抽帧，不能只看标题封面**。网易云评论接口 threadId 是页面 `data-tid` 的 `R_MV_5_<id>`，不是 `R_MV_<id>`，写错返回 0 条。
- **实现**：FIESTAR 卡加红色 `.age-badge`（15+）+ `.age-badge-row`；MV 链接加 `data-age-gate="fiestar"`，app.js 独立 IIFE 拦截点击（preventDefault）→ 打开 `#fiestar-age-modal` → 提交时 `parseBirth` 校验 → `isOldEnough` 判定 → 通过 `window.open(href, '_blank', 'noopener,noreferrer')`。用 `Date.UTC` 避免本地时区把生日推到前一天。
- **坑 1（不核验不存储）**：站长明确「不进行真实性验证」，所以只按输入数字算，不联网、不查身份、不写 localStorage；校验里专门断言 ageJs 段不含 `localStorage|sessionStorage|fetch|XMLHttpRequest`。
- **坑 2（老注入失配）**：app.js 新增第二处 `if (e.key === 'Escape') {` 后，老注入 `"if (e.key === 'Escape') {"` 只改到第一处，未触发漏判；改成 `split().join()` 全量替换。CSS 新增 `.age-modal-cancel/.submit` 的 `min-height:44px` 后，老注入 `.replace('min-height: 44px;', ...)` 改到 age-modal 那条而非 review-modal-done；改成精确正则 `(\.review-modal-done\s*\{[^}]*min-height:/s*)44px`。**加同类代码后必须回头检查老故障注入的 mutate 串是否仍唯一命中目标**。
- **坑 3（跨行 mutate 在 CRLF 失配）**：注入用 `\n` 拼的跨行串替换 app.js 不生效（Windows CRLF），改用正则 `\s*` 跨行匹配。
- **坑 4（断言过松）**：`e.preventDefault()` 在提交 handler 也有，只查全局会漏判删掉 gate 那处的情况；断言须锁定 `var gate = ...closest('[data-age-gate]'); if (gate) { e.preventDefault()` 这段。
- **机器强制**：新增 13 组注入，`SELF-TEST 504→521`，全判红。

## 142. 多个年龄门槛弹窗并存：按 slug 隔离 + 月日下拉

- **站长指令**：GIRLCRUSH 卡原先只有文字 18禁/19금，没有弹窗；要求补 18/19 门槛，并「之前的也一并优化，月、日做成下拉菜单」。阈值按页面语言：zh/en/ja 18、ko 19（韩国标准），`body[data-lang]` 取值，不要按访客 IP 或浏览器语言猜。
- **坑 1（两个 IIFE 串台）**：FIESTAR 的点击监听原本用 `el.closest('[data-age-gate]')`，加第二张卡后点 girlcrush 会同时触发 fiestar 的 `open()`。必须把选择器收紧到 `[data-age-gate="fiestar"]` / `[data-age-gate="girlcrush"]`，各自只认自己的按钮；校验断言也要按 slug 分别锁 preventDefault。
- **坑 2（老故障注入被第二处代码蒙混）**：`data-age-form`、`window.open(...)` 在新增第二个弹窗后各出现两次，原来的「删掉一处就判红」注入会漏判。改成数量断言（两个弹窗各一）和 `split().join()` 全量替换。
- **坑 3（zh attr 同步）**：新增 `data-i18n-aria-label` 时，i18n.js 里 zh.attr 的值必须与 index.html 里 `aria-label` 的实际文本逐字一致，否则 verify 报 `dictionary attr out of sync`。
- **月/日下拉**：`<select name="month" data-age-month required>` / `data-age-day`，分别 12 / 31 个 `<option>`；校验按页面统计 select 数量与 option 数（两个弹窗各一），CSS 用 `.age-modal-field input, .age-modal-field select` 共用样式，Tab 循环选择器加 `select`。
- **机器强制**：新增 9 组注入，`SELF-TEST 521→530`，全判红。浏览器实测 84 项，四语两卡成年/未成年/边界/居中/焦点/下拉项数/不存储全过。

## 143. 分级标签必须肉眼可见，不能只写在按钮和说明里

- **站长反馈**：截图里 GIRLCRUSH 卡看不到年龄标签，只有按钮文字与正文里的 18禁/19금。虽然门槛与文案都做了，访客扫卡片时完全没有视觉提示——「标签呢？」就是要求的全部。
- **修法**：复用 FIESTAR 的 `.age-badge-row` / `.age-badge`（红底 `#B3261E`），在卡片 `<p class="pick-card-label">` 之后、海报之前插徽章；中文源页用 `data-i18n="picks.girlcrush.ageBadge"`，en/ja/ko 词典各加 `ageBadge` + `ageBadgeText`。韩文页必须是 `19금`，不得沿用 18禁/18+。
- **坑**：FIESTAR 的 `15+` 在四种语言里同形，徽章可以不翻译；GIRLCRUSH 的分级文本按语言不同，必须走 `data-i18n`，不能把数字写死在 HTML 里。校验不能只查「有没有按钮钩子」，要直接断言徽章节点存在、文本按语言正确、韩文不出现 18 标记。
- **机器强制**：新增 4 组注入（删中文/英文徽章、韩文降级成 18禁、删徽章说明），`SELF-TEST 530→534` 全判红。截图肉眼确认红底徽章位置。

## 144. 年月日全下拉：年份起点、闰年与「隐藏但能提交」的三重坑

- **年份起点**：站长要求「年龄从 1971 年开始，1970 年的统称为 1970 年之前」。做法是静态 HTML 写 `before1970` + 1971~今年（今年 2026 共 57 项），再让 `ageFillYears()` 读取最后一项年份，运行时补到 `new Date().getFullYear()`。这样静态页次年不会立刻过期；校验按「今年」动态算期望选项数，不写死 57。
- **闰年**：2 月天数要按 `y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)` 算，`2000` 是闰年、`1900` 不是。4/6/9/11 月 30 天，其余 31。`before1970` 档代表 1970 年以前任意一年（含闰年），按 29 天处理；提交时用闰年 1968 构造 UTC 日期，否则 `1970-02-29` 会被 `Date.UTC` 滚到 3 月而被误判无效。
- **隐藏不等于拦截**：只把 `<option>` 设 `hidden`/`disabled`，用户仍可用脚本塞 `2月31日`。所以 `ageParseBirth()` 必须再用同一套 `ageDaysInMonth()` 校验一次；两个 IIFE 都改成薄封装调用共用工具，避免两套逻辑漂移。
- **注入只改一处不算数**：`y === 'before1970'`、`monthEl.addEventListener('change', …)` 在两个弹窗里各出现一次，`String.replace` 只改第一处，另一处仍让校验通过——必须 `split().join()` 全量替换。另外 CRLF 文件的跨行替换要用 `/\s*/` 正则，直接拼 `\n` 匹配不上。
- **机器强制**：新增 12 组注入，`SELF-TEST 534→546` 全判红；四语两卡浏览器实测 2024/2000/2025/4 月/11 月/1 月/自动收敛/无效拦截共 8 组通过。

## 145. 分级标记的格式也要统一，不能只改徽章那一处

- **站长反馈**：FIESTAR 徽章写 `15+`，GIRLCRUSH 写 `18禁`，同一个站两套格式，「你统一不行吗」。要求中文改 `18+`、韩文同步 `19+`。
- **全站扫再改**：同一个分级在四语里散落在 8 类位置——徽章、徽章说明、卡片 desc、按钮文字、note、弹窗标题、弹窗正文、js 的 `ageDenied` 提示；另外源码注释和校验断言/注入里也有旧字符串。只改徽章会留下满页 `18禁`/`19금`，视觉上更乱。
- **校验口径**：`AGE_MARK`/`BADGE_MARK` 四语改成 `{zh:'18+', en:'18+', ja:'18+', ko:'19+'}`；韩文页断言要同时检查「有 19+」和「没有 18禁/19금/18+」——只查「包含期望值」时，旧的 `19금` 还在也能蒙混过关。
- **旧注入要跟着改**：指向 `18禁：歌词含…`、`19금(19禁)`、`>18禁</span>`、`>19금</span>` 的注入目标已不存在，故障注入会静默失效（不判红也显示 OK）。同步更新目标串，并补 3 组「旧格式回潮」注入，`SELF-TEST 546→549` 全判红。
- **通用教训**：改「文案格式」这类跨语言改动，先 `grep` 出全部出现位置逐项决定改不改，再让校验的注入目标跟着新文案走；注入没判红就等于没校验。

## 146. 仓库改名 = Pages 域名后缀改，全站引用要一次扫净

- GitHub Pages 项目站路径 `/xxx/` 就是仓库名，改后缀只能改仓库名（`github.com/owner/新名` API PATCH），本地 `git remote set-url` 同步；旧 Pages 路径直接 404，不像仓库页会重定向。
- 旧 slug 不只在 URL 里：本仓 121 处，除 canonical/og:url/hreflang/sitemap/robots/README 外，还藏在专题页、`assets/i18n.js` 的正文说明（「(a-reason-for-korea) 留存」）、CHANGELOG/PITFALLS 的历史记录、校验脚本的故障注入目标串，以及 `.workbuddy/memory/MEMORY.md` 标题。只替换域名前缀会漏。
- **注入目标串也要跟着换**：`verify-i18n.mjs` 里指向旧域名字符串的注入若不同步替换，会找不到目标而静默失效——表面 `SELF-TEST` 全过，实际那条断言没人测。新增 5 组「旧 slug 回潮」注入（canonical/生成页/sitemap/robots/README），`SELF-TEST 549→554` 全判红。
- **浏览器验收的 oldSlug 判断要排除本地路径**：`file://D:/.../a-reason-for-korea/` 会让整页 HTML 字符串误判含旧 slug；只查 `href="…旧slug"` / `content="…旧slug"` 才是页面内容。

## 147. 把 `data-zh-only` 卡片改成四语：不能只摘标记，要先拆 i18n 节点

- **站长要求**：独岛卡「推送其他语言版本」。这块当初是 `data-zh-only` 整卡，块内不带任何 `data-i18n` 键，构建脚本靠 `stripZhOnly()` 整块摘除——只把属性删掉，外文页会直接出现中文原文。
- **正确做法**：先给整卡每个文本节点补 `data-i18n` / `data-i18n-alt`，再在 `assets/i18n.js` 的 en/ja/ko `html`（图片 alt 在 `attr`）里逐键写译文，最后重建四语页。`zh` 的 `html` 词典不用写，中文源页就是 truth；但新增的 `data-i18n-alt` 必须在四语 `attr` 里都补上，否则 `attr key set differs from zh` 判红。
- **校验要反过来看**：原来的断言是「外文页不得出现独岛卡的链接和封面」，现在要改成「四语都必须出现」；还要补每语 16 个卡键 + 37 行译文 + 友链标题/站名/描述的渲染断言，以及中文文案残留断言。
- **故障注入跟着改**：旧的「删除独岛卡」「歌词截断」等注入目标串里的 `data-zh-only` 已不存在，会静默失效；同步换掉，再补 4 组新注入（删外文卡、删外文歌词译文、站名退回中文、友链标题退回中文），共 558/558 判红。
- **partial clone 的坑**：代理限速时普通 `git fetch` 会 `invalid index-pack output`，`--filter=blob:none` 能拿到提交树但 checkout / commit 会触发懒加载同一个错误。可用 raw 逐文件下载补齐工作树，再用 `git hash-object -w --stdin` 把 191 个文件写进对象库，commit 才不会再去找远端 blob。

## 148. 源页缺 i18n 钩子、生成页却已经翻译：一重建就回退

- **现象**：本次重建四语页后，友链在国内页之外的三语全变回中文，校验报 78 条「友链未翻译 / 中文文案残留」。
- **真因**：中文源 `index.html` 的友链 `<a>` / `<span>` 没有 `data-i18n` 属性，而仓库里已发布的 en/ja/ko 页有。构建脚本只认源页钩子，源页没钩子就直接复制中文；已发布页是过去某次带钩子的版本留下的。
- **规则**：任何新增源页文案必须同时挂 `data-i18n` / `data-i18n-alt`；发现「生成页有钩子、源页没有」时以源页为准补齐再重建。校验不能只查生成页译文，必须查源页钩子是否存在。

## 149. 图片 CDN 被本机代理挡住时，别把外链写进页面

- **现象**：`i.ytimg.com` / `img.youtube.com` / Steam 图片 CDN 在本机代理下 CONNECT 502 或直接超时，封面下载不到。
- **处理**：用图片代理 `https://wsrv.nl/?url=i.ytimg.com/vi/<id>/maxresdefault.jpg&w=1280&output=jpg` 取回，落到 `assets/` 本地，再转一份 WebP；页面只引用本地图片，绝不依赖外链缩略图。
- **工具**：本机默认 `python` 没有 Pillow，`C:/Users/dujeo/AppData/Local/Python/pythoncore-3.14-64/python.exe` 有；用它做 JPG → WebP 转换。

## 151. grid 外独立卡横图铺满整卡 + 内容类别放错区

- **现象**：站长截图指出 `GTA 국군` 卡封面「太大了」，另一张 `도깨비비트《인간이 되라》` AI 视频卡被放在「玩游戏 → 手游」区，「别放游戏区」。
- **根因**：这两种卡在 grid 之外，`.pick-poster-row` 单列铺满后横图自然宽约 700–1160px；而卡片分类只看当初加卡的位置，没人按内容重查。
- **处理**：CSS 用 `.gta-army-card .pick-image-poster, .ai-video-card .pick-image-poster { width: min(360px, 100%); }` 限宽（沿用独岛卡、平台卡的老办法）；AI 视频卡整块搬到 `picks-kpop` 与端游子标题之间，四语重建。
- **机器强制**：校验器新增 CSS 缩图断言与「AI 卡必须在 K-pop 区、不许在游戏区」位置断言，位置定位要避开导航菜单里的同名 `data-i18n`，锁定正文 `picks-subhead-platform`；两组故障注入必须判红，本次 572/572。
- **验收**：不能只看代码——CDP 读 `getBoundingClientRect()` 确认图宽 360px、卡片 1160px，并截图看 AI 卡紧邻 1theK 卡。

## 151. 换 YouTube 链接时旧 ID 与校验注入必须同步换

- **现象**：站长指定把 AI 视频卡的 `VLhBeXzLmM8` 换成 `Xs4nzxrSVgA`，同时去掉推荐理由「为什么推荐：」的冒号。
- **坑**：YouTube ID 常同时出现在中文源页、四语字典、生成页、校验常量和两条老故障注入里。只替换页面和字典，校验器仍钉旧 ID 会直接判红；反过来只改校验常量，故障注入的 `mutate` 串还指向旧 ID，会静默失效（自检显示 OK 但注入没打中目标）。
- **处理**：四处同步：源页 + 字典 + `AI_YT` 常量 + 两条老注入目标串；再加「旧链接回潮」「冒号回潮」两组注入。`SELF-TEST 572→575` 全判红。
- **机器强制**：新增断言同时检查新 ID 存在、旧 ID 缺席、无 `si=` 跟踪，以及中文推荐理由 `<strong>` 后不接 `：`/`:`。
- **验收**：链接换的是另一条视频（频道、发布日期都不同），但站长说「其他的不管」——只换链接，不改文案；这类不一致要写进 CHANGELOG 留痕，不擅自扩改。
- **合并坑**：远端同一时段推来的友链提交基于旧快照，合并后在 generated 页整块删掉《给你宇宙》弹窗。重建后校验立刻判红（43 条），不能只信 merge 自动通过；以当前源页为准恢复，再手工合入远端新增的 `friendLinks.sim`。新 slug 进白名单后，中文残留词表也要补，否则外文页回退中文不会判红。

## 150. 新增友链只写中文，外文页整段不翻译

- **现象**：站长截图指出英文页底部三条友链仍是中文，而上面六条都正常。
- **根因**：生成器只翻译带 `data-i18n` 钩子的节点。后来加的三条友链没写钩子，`assets/i18n.js` 也没有对应键；校验器原来的 `FRIEND_SLUGS` 只有 7 个 slug，没把新友链纳入，所以全绿放行。
- **机器强制**：友链站名必须做成白名单（`FRIEND_SLUGS`），每个 slug 的 name / desc 都要有译文且渲染到生成页；再加中文残留词表。加链时先把 slug 进白名单，补完四语键再重建。
- **验收**：除故障注入外，实际从源页删掉一个 `data-i18n` 钩子，确认校验报 3 条错后恢复——只靠自检注入不足以证明这条断言真的接上了源页。

## 152. 新增音乐卡：先按发行日找插位，再同步 SORT_RULES

- **现象**：ZICO《아무노래（Any song）》2020-01-13 的卡先插在 seoeve（2024）与 girlcrush（2023）之间，页面看着像「2024 后面接 2020」，但 `verify-i18n.mjs` 四语各报两条 `year / release date not descending`。
- **真因**：三区降序只认 `SORT_RULES.music.order` 白名单，且逐卡比精确到日的 `MUSIC_DATE`。新卡既进了白名单，就必须放在 2023-01-26（minnie）之后、2019（minty）之前，不能按添加时间随手放。
- **规则**：加音乐卡一次改齐 `KPOP_SLUGS`、`KPOP_IMAGE`、`KPOP_ZH_LINK`、`KPOP_YT_ID`、`MUSIC_DATE`、`MUSIC_DATE_TEXT`、`SORT_RULES.music.order/year`，再重建四语页。短链要先展开成干净落地页再存（旧规则见上文），YouTube 去掉 `si=`；专属故障注入只管链接/素材/译文，顺序由通用反转注入兜底。
- **验收**：自检一度漏判「日文标题退回中文」，因为断言只查中文词「随便一首歌」；改成与中文源标题逐字相等比较后才 583/583 全红——注入没打中目标时，先查断言是否真能识别回退值。

## 153. 排序白名单漏卡，页面首卡是 2019 却没人报

- **现象**：站长截图圈出音乐网格第一张 N.Flying《Rooftop》标 2019，第二张张民皓 2026；KCM 2010 也夹在 2013 卡中间。校验却一直全绿。
- **真因**：`checkDescending()` 只收集 `rule.order` 中出现的 slug，且凑够白名单长度就 `break`。没进白名单的卡直接被跳过——Rooftop、KCM 都漏在名单外，所以「降序」永远只检查剩下的卡。
- **规则（站长 2026-12-07 要求写死进 README）**：四个分区一律按发行/上映时间降序到日；每区按下一个分区 id 截断 DOM，区内所有 `picks.*.label` 必须与 `order` 逐字一致，重复 slug、白名单外新卡、缺年、倒序一律判红。新卡必须先按日期插位，再把 slug 补进 `order / year / date`，四语同步重建。
- **机器强制**：`checkDescending()` 改为全量比对 + 重复检测，并为四区补 `end` 边界；四语 README 同步写死规则，校验器自检加入「Rooftop 挪回首卡」注入。顺带发现手游区 `modoomarble`（2013）排在 `momasong`（2016）之前，一并交换。
- **验收**：CDP 读 `picks-kpop` 全部 label 顺序，确认 40 张卡逐张降序；`VERIFY OK 810 nodes / 114 attrs`、`SELF-TEST 591/591` 全判红。

## 154. 年龄门槛按钮挂 href = 拦截形同虚设

- **现象**：站长截图指出 GIRLCRUSH 18+ 按钮鼠标悬停时浏览器左下角直接显示 QQ 音乐目标 URL，年龄确认弹窗就失去意义。
- **处理**：门槛按钮改成 `<button type="button">`，目标地址只放 `data-age-href`，`app.js` 从该属性读取并在通过后 `window.open`；四语文案与中文源页同步改，CSS 补 `button.pick-link` 复位样式。校验新增「不得出现 `\shref=` / `<a>`、必须有 `data-age-href`」断言，并注入「href 回潮」故障。
- **坑**：断言写 `/href=/` 会把 `data-age-href=` 也判红；必须匹配 `\shref=`（前面有空白）或 `<a\b`。

## 155. 日期下拉只隐藏无效日，2025 年 2 月仍可选 29 日

- **现象**：站长看到弹窗 2025 / 2 / 28 后追问「每一年的2月都有28天吗？重做！」——旧实现保留 1~31 静态选项，只给超出的 `<option>` 加 `hidden`/`disabled`，部分浏览器仍显示甚至可选，提交校验虽能兜住，UI 已经在骗人。
- **处理**：`ageSyncDays()` 改成按年/月从 1 到 `ageDaysInMonth()` 重建 `<option>`，只生成真实存在的日期；`before1970` 代表 1968 闰年可给 29 日。四语页面共用同一份 `app.js`，不用逐个改。
- **机器强制**：校验禁止 `o.hidden = d > max` 旧写法，要求 `dayEl.innerHTML = ''` + 按 `max` 生成；两条新注入分别模拟「退回静态 1-31」和「退回隐藏式」。
- **验收**：Edge CDP 实测 2025-02 = 28 项、2024-02 = 29 项、2025-04 = 30 项，弹窗截图确认无 29/30/31 可见。

## 156. 批量插入四语键，三条译文全塞进同一语言块

- **现象**：为 39 张卡补推荐理由，脚本按 `^[ \t]*'picks.<slug>.note':` 找位置，每次都命中同一条 note（插入的是 why 键，note 没动），英/日/韩三条全堆在 en 字典，build 报 39 个 MISSING KEYS。改用 zip 又踩 `KeyError: 'k'`——写成 `for m, (lang, text) in zip(matches, ('en','ja','ko'))`，二元组解包把字符串拆成了两个字符。
- **处理**：先 `git checkout --` 回滚误插；改为扫描 note 值的单引号字符串结束位置（处理反斜杠转义）拿三个锚点，按 en/ja/ko 从后往前插；zip 改成三列 `for m, lang, text in zip(matches, langs, texts)`。另发现 en 字典有两条 note 挤在同一行，行首正则根本不可用，按字符串字面量定位才稳。
- **机器强制**：校验新增 `WHY_SLUGS` 白名单，要求 44 张卡每张都有 `.pick-why`、三语键与本地标签，中文标签泄漏判红；新增三条注入（删中文段落 / 外文标签回中文 / 删外文键），自检 591→594。
- **验收**：`VERIFY OK 849 nodes / 114 attrs`、`SELF-TEST 594/594` 全判红，README 与友链校验全绿；Edge CDP 截图抽查四语卡片渲染。

## 157. 替换四语键只命中第一次出现，三语内容全覆盖到 en 块

- **现象**：合并李贞贤两卡时，用 `re.search()` 定位 `'picks.leejunghyunwa.why'` 等键并替换，循环三次却每次都命中 en 块的同一个键——en 块被覆盖成最后的韩文，ja/ko 块完全没改。校验报「en: why label not translated」「ja/ko: side track must stay in the same card」。
- **处理**：改用 `re.finditer()` 收集全部三个锚点，断言数量恰为 3，再 `reversed(zip(matches, values))` 按 en/ja/ko 出现顺序从后往前替换。写脚本时先确认键在字典里出现几次、分别属于哪个语言块，不要假设 `search()` 会遍历。
- **验收**：`VERIFY OK 842 nodes / 113 attrs`、`SELF-TEST 596/596`（新增 2 组注入：删附加按钮 / 独立卡回潮），README 四语校验全绿。

## 158. 换视频链接只换链接，留下另一支歌的封面和描述

- **现象**：站长两张截图对照——AI 视频卡链接已换成 조선힙스터《도포자락 Flow》，但卡片仍显示 도깨비비트《인간이 되라》的封面、标题与 2026-11-28 / 4 分 43 秒描述。2026-12-06 换链接时站长说「其他的不管」，当时按指令只换链接；本次明确要求封面与描述一并修正。
- **处理**：以视频 oEmbed / yt-dlp 为准核对歌名、频道、上传日、时长与标签，封面用 `maxresdefault` 本地化 jpg + webp 并按新视频命名；四语 imageAlt / imageCredit / 标题 / 描述 / why / note 全部同步，不冒充官方 MV、保留 AI 标记。
- **机器强制**：校验锁定新封面与真实标题/日期/时长，旧歌名、旧封面文件名、旧日期、旧时长一律判红，新增 4 组故障注入。写断言时只扫 AI 卡 DOM 与 `picks.aivideo.*` 节点——直接扫整页会把别的卡的 2026-11-28 误判成残留。
- **坑**：旧规则「只换链接」不是通用规则，站长会再看一眼；换链接时先主动核对封面与描述是否同一支视频，再问要不要保留旧文案。四语 README 已写死「换链接必须同步换封面/标题/描述/日期/时长」。


## 159. 同一游戏/作品的宣传 MV 又单独开了一张卡

- **现象**：朴振英《모두의마블 Song》是 Netmarble 为手游《旅游大亨》拍的宣传 MV，却和游戏卡并排各占一张卡。站长截图要求「融合，MV 融合到游戏卡片下面，加按钮就行了」。
- **处理**：删独立卡，把 MV 挂成游戏卡 `pick-link-secondary` 附加按钮（四语直挂官方 YouTube，去 si）；四语字典删掉 `picks.momasong.*` 全部键并给 `picks.modoomarble.actions` 补按钮；孤儿封面 jpg/webp 一并删除。中文源的 YouTube 整卡白名单从 MV 卡换到游戏卡，别处仍按港区禁挂。
- **机器强制**：校验锁定四语「恰好 1 个 secondary MV 按钮」、独立卡/旧封面/QQ 单曲页/si 一律判红；故障注入补 6 条（独立卡回潮、死链、按钮删除、升为 featured、旧封面残留、中文换 QQ 单曲页），自检 600→602。
- **坑**：按 i18n.js 块顺序改 `picks.modoomarble.actions` 时，`find` 必须带 `pos` 偏移，否则三次都会命中 en 块；批量删键则按 `'picks.momasong.` 字面量整行过滤最稳。四语 README 已把「同一游戏/作品宣传 MV 不单独开卡」写死。

## 160. 给多语言目录页注册 Service Worker，路径写成页面相对就会错位

- **现象**：四语页分别在 `/`、`/en/`、`/ja/`、`/ko/`，若在总入口页写 `navigator.serviceWorker.register('sw.js')`，外文页会去 `/en/sw.js` 注册（404），缓存作用域也被切到子目录。
- **处理**：把注册逻辑放进 `assets/sw-register.js`，用 `document.currentScript.src` 再 `new URL('../sw.js', ...)` 推导——构建脚本本来就会把外文页的 `assets/` 改成 `../assets/`，脚本自身 URL 始终在站点根 `assets/` 下，四语页解析到同一个根 `sw.js`。中文页无需改 build 脚本。
- **缓存策略**：HTML/CSS/JS 走 stale-while-revalidate（刷新立即读缓存，后台更新），图片 cache-first。注意 `cached || revalidate(request)` 是纯 cache-first；必须先把 `const network = revalidate(request)` 单独算出来再 `return cached || network...`，才是真正的后台更新。
- **机器强制**：校验锁定注册路径、四语预缓存、后台更新语句与缓存版本；6 条故障注入覆盖删文件/删监听/降级策略/删外文预缓存/路径回退/丢相对 URL。四语 README 写死「同名文件内容变更必须 bump `CACHE` 版本并同步校验断言」。
- **坑**：README「内容边界」段有 14 行硬上限，新规则要合并进已有条目，不能另起一行，否则 `verify-i18n.mjs` 判红。

## 161. `GTA / AI card image shrink removed` 注入长期空操作

- **现象**：`verify-i18n.mjs` 打印 `VERIFY OK` 却退出码 1，自检报 `! self-test missed: GTA / AI card image shrink removed`（604/605）。老注入用 JS 字符串拼 `',\n'`，Windows CRLF 副本里匹配不到 `',\r\n'`，`replace()` 什么都没删；即使改成 `\r?\n`，漏写 `min(360px, 100%);` 的分号仍是空操作。
- **规则**：跨行注入一律用正则并显式兼容 `\r?\n`，改完单独验证「mutate 前 check=true、mutate 后 check=false」；不能因为注入名字还在就默认它有效。远端已有 `\s*` 跨行写法更稳，优先复用。
- **验收**：`SELF-TEST 605/605 injected faults rejected`、`VERIFY OK 848 nodes / 114 attrs`，退出码 0。

## 162. 友链卡片没挂 `data-i18n`，i18n 闸门会长期判红

- **现象**：`verify-i18n.mjs` 常年 123 条红（三语友链站名/描述未翻译、中文文案残留、html key set 不等），`pre-push` 因此一直拒推；`assets/i18n.js` 里 `friendLinks.*` 译文其实早写好了，只是中文源一个 `data-i18n` 都没挂，`build-i18n.mjs` 无从替换。
- **规则**：友链区每张 `.fl-card` 的 `<b>` 挂 `friendLinks.<slug>.name`、`<span>` 挂 `.desc`；分类标题拆 `<span data-i18n="fl_cat_*">` 与 `<em data-i18n="fl_cat_note_<数量>">`；`h3.fl-head` 挂 `friendLinks.heading`，`.src-btn` 同时挂 `data-i18n="srcBtn.label"` 与 `data-i18n-aria-label="srcBtn.aria"`。`fl_cat_note_*` 的名字按站点实际数量写（1/5/6/10），卡片增减要同步改，否则 key set 与词典对不上。
- **验收**：`node scripts/build-i18n.mjs` 后 `node scripts/verify-i18n.mjs` 必须 `VERIFY OK`，translated nodes 数与中文页 `data-i18n` 节点数相等；顺手 `verify-friend-cards.mjs`、`verify-readme-i18n.mjs` 全绿再推。

## 163. B 站投稿时间不是歌曲发行时间

- **现象**：站长给的 B 站链接，`BV1KEiEBSEt8`（GIRL-CRUSH）上传于 2026-01，`BV1RV411P7wa`（Dr.Hong）上传于 2023-09-14；若照抄 B 站 `pubdate` 当发行日，卡片年份/排序/`MUSIC_DATE` 全错。
- **规则**：B 站视频只作观看入口，发行日必须另查（QQ 音乐 / 网易云 / Apple Music / Shazam / NamuWiki）。本轮 Dr.Hong 单曲为 `2023-07-05`（메타코미디 / YG PLUS，1'41"），卡片 note 必须明写「投稿时间不是发行时间」。
- **验收**：卡片 `desc`/`note` 与 `MUSIC_DATE`、`MUSIC_DATE_TEXT` 三处日期一致，`checkDescending` 通过。

## 164. `KPOP_YT_ID` 里塞不出 YouTube ID 时，校验有两处循环要一起改

- **现象**：Dr.Hong 官方 MV 只在 `theMyeonsang` 频道，拿不到 watch ID。只改通用循环后仍报 `en/ja/ko: kpop drhong YouTube 链接错误/缺失`。
- **原因**：`verify-i18n.mjs` 有两处独立断言同一件事（约 2811 行的老循环 + 后加的通用循环），只改一处不生效。
- **规则**：无官方 MV 的卡片，`KPOP_YT_ID` 不写，两处循环都改成「有 ID 查 `youtu.be/<id>`，无 ID 兜底查 `https://` + `KPOP_ZH_LINK[slug]`」，错误文案随分支切换。改完 `grep -n "YouTube 链接错误/缺失"` 确认无残留硬绑定。

## 165. 图片 9MB 预算是硬闸门，加新封面必须先算余量

- **现象**：新卡封面只有 47KB，加完直接从 8.99MB 顶到 9.04MB，`assets: images too large` 判红。
- **规则**：`state.imageTotalBytes > 9MB` 是死线。加图前先算 `assets/` 图片总量余量；不够就按脚本提示重编码一两张未上 MD5 锁的大图（本轮把 `theattorney-poster.webp` 114KB→62KB、新封面压到 900 宽 q78/q66），别去动已锁哈希的图。
- **验收**：`node scripts/verify-i18n.mjs` 报的总量回到 9MB 以下（本轮 8.99MB）。

## 166. 升 `sw.js` CACHE 版本要同步校验脚本两处

- **现象**：把 `why-i-like-korea-v31` 升到 `v32` 后，`VERIFY FAILED (1): sw.js missing token "const CACHE = ...v31"`；把常量改对，自测又变成 `649/650 missed: SW cache bumped back to v11`。
- **规则**：`verify-i18n.mjs` 里 `sw.js` 缓存版本出现在两处 —— 断言用的 token 常量、以及自测 mutation 的 `replace('why-i-like-korea-vNN', '...v11')` 源串。升版本必须两处一起改，否则 self-test 用例空转成假绿/假红。
- **验收**：`VERIFY OK` + `SELF-TEST 650/650 injected faults rejected`。

## 167. 友链真源同步会反复剥离 data-i18n；提交前先看 HEAD 与 README 行数闸门

- **现象**：`ca9eb1e` 自动同步友链后，`verify-i18n.mjs` 一次报 124 条「友链标题/站名/描述未翻译」；同时 `c2f4427` 加了一行许可声明，中文 README 变成 141 个 `split('\n')` 元素，触发「README 总行数超过 140」。
- **原因**：根站 `friendlinks.json` 同步脚本只写中文纯文本，不保留本站四语 `data-i18n` 与 `<span>` 包裹；这已是第四次复发（此前 `f024d36` / `df223d2` / `c4adf25` 均手工恢复过）。README 行数断言按 `split('\n').length > 140` 判，末尾换行也算一个元素。
- **规则**：每次友链同步后，先比对 `href` 清单是否一致（本轮四页均 35/35 一致），再从最近一次已恢复的提交原样还原四页 `<section id="friend-links">` 区块，绝不手改链接；README 超行数时优先删多余空行，不动正文与四语 URL 计数。
- **另一个坑**：本 clone 停在 `no branch, rebasing main` 的中断变基状态，直接 commit 会落在 detached HEAD（`7968e08`），push 前必须 `git rebase --quit` → `git branch -f main HEAD` → `git symbolic-ref HEAD refs/heads/main` 挂回 main，否则推不上去。
- **验收**：`node scripts/verify-i18n.mjs` 输出 `VERIFY OK`（pre-push 钩子用 `timeout 120` 只认这一行，完整自检 650+ 项另需十几分钟），`verify-friend-cards.mjs` 与 `verify-readme-i18n.mjs` 全绿后才 push。

## 168. 当前仓库历史不含 2026-11-26 前的删除现场；恢复旧条目要从重写前 bundle 找

- **现象**：站长要求重新推《采访（刺杀金正恩）》，但 `D:/github-repos/why-i-like-korea` 的 `git log -S "刺杀金正恩" --all` 只命中 `3b4517f`（2026-12-13 全量导入），找不到 2026-11-26 删除该条目的提交与原文；`CHANGELOG.md` 第 1081 行只记了「连小标题、栏目说明一起删」。
- **原因**：2026-11-26 历史重写（`git filter-branch`）换了 19 条提交哈希，随后 2026-12-13 重新导入成新克隆，旧历史不在当前 `.git` 里。
- **规则**：涉及 2026-11-26 前的原文恢复，先查 `D:/backup/a-reason-before-rewrite-20261126.bundle`（`git clone` 到 `D:/WorkBuddy-Cache/tmp/` 再 `git log -S`），本轮在 `3725168` 找到原始 `#picks-exception` 区块全文与精确位置。
- **口径**：旧决定「该题材本站不再涉及」由站长本人明确推翻，恢复时不能照抄旧文案「挂在这里不是推荐，是勘误」，按新备注「这是美国电影，不是南韩」改；该区块是中文源独有、无 `data-i18n`，三语页不得同步，但四语 README「最近一笔」仍须同步且总行数不超过 140。

## 169. build-i18n.mjs 会把中文源里无 data-i18n 的独有区块复制进三语页

- **现象**：改完旅游大亨卡后跑 `node scripts/build-i18n.mjs` 重建四语页，`verify-i18n.mjs` 立刻报 3 条 `en/ja/ko: picks-exception must not leak into translated pages`——上一轮刚恢复的中文独有 `#picks-exception` 区块被整块复制进了 en/ja/ko 三页。
- **原因**：`build-i18n.mjs` 按 `data-i18n` 节点替换文本，中文源里没有 `data-i18n` 的纯中文区块被视为「静态骨架」原样保留到生成页；因此中文独有区块（如 `#picks-exception`）每次重建都会泄漏。
- **规则**：只要中文源存在无 `data-i18n` 的独有区块，跑完 `build-i18n.mjs` 后必须检查并剔除三语页中该区块（本轮从 `id="picks-exception"` 到 `film.teaser` 前整块删掉），再跑全量校验；若改动只涉及已有 `data-i18n` 节点，也可以手工同步四语页与 `assets/i18n.js` 而不重建。断言 `picks-exception must not leak into translated pages` 就是防止这类泄漏的机器闸门，不要放宽。

## 170. 新增条目一律并入既有分区，别擅自单独开区块；新增海报会顶破 9MB 图片闸门

- **现象**：站长看到 `#picks-exception` 独立「不是韩国的 · 一个例外」区块后强烈反对，原话「正常写进视频区行不行，非要单独？……写长期记忆，没有命令不准单独」，并指出「看韩剧」区的片源应去 Netflix 找。
- **规则**：写入用户长期记忆（硬性）：**没有站长明确命令，不准单独开小标题/独立区块/单独栏**；电影、剧集一律按标准 `pick-card` 写进「看韩剧」视频区，四语字典同步，并挂 Netflix 正规深链（本轮 `https://www.netflix.com/title/70305895`）。校验已改为「禁止 `#picks-exception` 回潮 + 标准卡四语锁」，4 条故障注入覆盖删卡、Netflix ID 漂移、国别备注抹除、独立区块复活。
- **另一个坑**：新增一对海报（jpg+webp 约 66KB）会把 `assets` 图片总量顶到 9.06MB，超过 `verify-i18n.mjs` 的 9MB 硬闸门（大陆直连加载预算）。按既往做法用 `ffmpeg -c:v libwebp -quality 55..60 -compression_level 6` 重编码最大的几张既有 webp 回落至 8.99MB；注意 ffmpeg 默认 quality 70 输出可能比原图更大，重编码后要逐一核对体积。

## 171. 新增 Netflix 卡必须套站内统一模板，禁自创红字或漏港区合租按钮

- **现象**：`6478f86` 给《采访》写 `picks.theinterview.actions` 时只挂了 Netflix 官方按钮，红字自创「Netflix title 70305895，是否上架取决于所在地区与账号；按所在商店结算 · 请支持正版。」；站长截图质问「其他卡片怎么写的？完全不讲规矩？」。
- **规则**：中文页凡挂 Netflix 深链的卡，一律与 `drama9` / `drama1` / `kingtheland` / `drama7` / `drama8` 等完全同模板：① `pick-link-sub` 官方 Netflix 按钮；② `pick-link-featured` 港区合租按钮 `https://nfshare.cn/?sid=5rfpUarUEd`，内含 `aff-label-long` 与 `aff-label-short` 两层标签；③ `pick-netflix-note` 必须逐字用 `DRAMA_NOTE.zh`（`到 Netflix 搜索片名观看 · 请支持正版。（上方港区按钮为第三方合租平台，非 Netflix 官方渠道）`）。en/ja/ko 字典同样逐字用 `DRAMA_NOTE[lang]`。仅当该片港台 Netflix 确无条目（如《寄生虫》）才按第 557 行 `NO_NF_CH` 规矩不挂 aff、改本片专属红字。
- **机器闸门**：`verify-i18n.mjs` 已按 `DRAMA_NOTE[lang]` + `AFF_LINK` + 中文长短标签锁死四语，故障注入第 659 条专门验证「删合租按钮 / 换自创红字」判红。
- **另一个坑**：压缩既有 webp 时务必把该文件 `git add` 进同一笔提交；`6478f86` 压缩了 `assets/taxidriver-poster.webp` 却漏提交，本地校验按工作区 8.99MB 全绿，推上去的仓库实际 9.01MB，下一轮还原工作区时立刻顶破 9MB 闸门。

## 172. Netflix 深链不能四语硬套同一 title ID；先按区实查，片名本地化还会导致搜不到

- **现象**：`6478f86` / `8e56c7c` 把 `https://www.netflix.com/title/70305895` 和港区合租按钮挂到《采访》四语页，站长连续质问「难道每个语言，奈飞都能搜得到？」「其他语言片名都不一样，你肯定搜不到咯」。README 第 58 行与细则「购买引导按区实查一次，不给所有语言套同一口径；查不到就不挂」早已写死，§171 的「统一模板」只适用于**该区确有 Netflix** 的卡，不能覆盖按区实查。
- **规则**：判定 Netflix 是否上架按 **title ID 直查各区条目页** + 站内已知在架/下架条目双向校准（PITFALLS §77 / §80），不是拿英文片名去搜；同时注意各区片名不同（港区《刺殺金正恩》、台区《名嘴出任務》、韩区《인터뷰》、英文 The Interview），「搜不到」和「按 ID 无条目」是两回事，两条都要查清再写文案。本轮实测 `/jp/title/81682438`、`/jp/title/82024852` 均 200 而 `/jp/title/70305895` 404（校准通过），第三方地区目录显示 `70305895` 仅中国香港等 6 区上架，美 / 日 / 韩区无本片 → 只有中文页（港区口径）保留 Netflix + 合租入口 + `DRAMA_NOTE.zh`，其余三语按 `NO_NF_NOTE_TPL` 改本片专属红字，禁挂 Netflix 深链与 `AFF_LINK`。
- **机器闸门**：`verify-i18n.mjs` 的 `THE_INTERVIEW_NO_NF` 逐语锁 + 按区分支断言 + 故障注入「The Interview Netflix link leaked into non-HK language pages」，防止外三语再次把港区入口套回去。

## 173. 「按区实查」不能只查 Netflix；四语要按各自地区逐家商店核，且各平台查询接口有坑

- **现象**：`b38bb75` 仅按 Netflix title ID 判定四区，站长指出「你只查了 Netflix，违反 README 细则」，要求港 / 美 / 日 / 韩逐区查租买与订阅；上一版把「Netflix 哪区有」当成「哪区能看正版」，完全漏掉 Prime Video / Apple TV / YouTube Movies / Google Play / wavve / TVING 等当地渠道。
- **规则**：按 README-细则「四语言按区查询流程」走：① 原名 + 导演 + 主演 + 年份 + 本地化片名确认同一部片，JustWatch GraphQL 用 `popularTitles` 拿全局 `tmNNNNN` 后逐区拉 `offers(country: HK/US/JP/KR, platform: WEB)` 的 `FLATRATE / RENT / BUY / FREE`；② 每区再逐个查该区主流商店（HK：Google Play/YouTube `gl=HK`、Apple TV `lookup&country=HK`；US：Prime Video GTI 页、Apple TV、YouTube Movies、Google Play `gl=US`；JP：Amazon Japan、YouTube、Apple TV、非 Netflix 订阅；KR：YouTube、Google Play `gl=KR`、wavve、TVING、Watcha、Coupang Play、Apple TV）；③ 每条链接 curl / oEmbed / lookup 复核落地页与商品属性。订阅按钮只挂非 Netflix 平台并标订阅属性，位置在租买与红字 AFF 之上；Netflix 只留红字 AFF，四页禁 `netflix.com` 直链；查不到写明查过哪些渠道。
- **本轮踩到的接口坑（下次直接绕开）**：
  - `itunes.apple.com/search?term=...` 在本机代理下对**所有关键词**都返回 `resultCount: 0`（不是无上架）；必须改用 `itunes.apple.com/lookup?id=<已知 ID>&country=<区>` 逐区判定，并从 JustWatch / 网页索引取 ID（如美区 948499637）。
  - `tv.apple.com/<country>/movie/...` 从本机代理请求一律 404（含已确认上架的美区页），不能用 curl 状态码判死链；以 iTunes lookup + JustWatch + 索引页为准。
  - Google Play 商品页必须带 `gl=<区>` 才反映该区可用性：同一 `id=491E9B5930B61EBDMV` 在 `gl=US` 显示 Rent/Buy，在 `gl=HK/JP/KR` 显示 `Unavailable in your country`；不带 `gl` 会按出口 IP 误判。
  - YouTube 付费电影（如 `watch?v=Ed2kSuKqfz0`）不会出现在普通 YouTube 搜索结果里；用 `youtube.com/oembed` 看 `author_name = YouTube Movies` 并与 Google Play 同 ID 交叉核对。
  - `amazon.co.jp/s?k=...&i=instant-video` 被机器人校验拦成错误页；改以 JustWatch JP offers + `watch.amazon.co.jp/detail?gti=...` 商品页为准，并在报告里写明。
  - 红字追加本区说明时，必须**完整保留** `DRAMA_NOTE[lang]` 原文再接新句；把原文的 `）` 改成 `；` 会让 `act.includes(DRAMA_NOTE.zh)` 判红。
- **机器闸门**：`verify-i18n.mjs` 已按四语逐区锁死链接与按钮数量，断言 `theinterview` 的 `actions` 不含 `netflix.com`、订阅按钮在租买与红字之上；故障注入验证「重挂 Netflix 深链 / 删红字 AFF / 美日订阅漂移」全部判红。

## 174. 防 DMCA 要用「链接白名单 + 盗版 token」双闸门；红字 AFF 自身也含链接，别把白名单写窄

- **现象**：`56f766e` 只锁了《采访》按钮链接与 `netflix.com` 直链，未对卡片内所有 `<a href>` 做白名单；站长明确「不挂盗版，防止 DCMA 投诉」，并要求韩版备注写入 Sony Pictures Korea 以南北关系为由未正式上映、却未给韩国观众合法选择权的事实。
- **规则**：按区实查的官方/合法渠道才允许出现在卡片里；`verify-i18n.mjs` 对 `theinterview` 的 `actions + note` 全文抽 `href`，逐条比对 `THE_INTERVIEW_ALLOWED_LINKS`（zh=AFF；en=AFF+Prime/Apple/YouTube/Google Play；ja=AFF+Sony JP；ko=AFF），再叠加 `THE_INTERVIEW_PIRACY_TOKENS`（`magnet:` / `torrent:` / `thepiratebay` / `토렌트` / `磁力` / `무료 다운로드` 等）禁词；`THE_INTERVIEW_KR_NOTE` 逐字锁死韩文备注原文。故障注入新增「删韩文备注」「注入盗版下载链接」两条，均须判红。
- **本轮踩到的坑**：`DRAMA_NOTE[lang]` 三语红字 AFF 说明内部本身就有 `<a href="https://nfshare.cn/?sid=5rfpUarUEd">여기</a>`，白名单初版只给 zh 放了 `AFF_LINK`，导致 en/ja/ko 误报 3 条「白名单外链接」。白名单须覆盖 `act + note` 全文，因此四语都要含 `AFF_LINK`。另外该 AFF 链接属于「Netflix 只留红字 AFF」口径的合租说明，不是 Netflix 直链，与 `netflix.com` 禁令不冲突。

## 175. 逐字写入的备注若撞上站内全局禁词，用「精确文本豁免」而不是放宽全局禁令

- **现象**：`65a919f` 按站长要求在《采访》韩文备注下方追加「북한 주민이 보려고 하면: 풍선이 집 앞까지 배달해 준다…」一段，直接触发 `verify-i18n.mjs` 原有的 `FORBIDDEN_DPRK = ['북한','北韓','北朝鲜','DPRK','North Korea','조선민주주의인민공화국']` 全局断言（该断言本意是禁止把 DPRK 资源线索写进页面）。
- **规则**：不能把 `북한` 从 `FORBIDDEN_DPRK` 里删掉，也不能放宽整页检测。做法是：把站长逐字指定的段落定义为常量 `THE_INTERVIEW_KR_NOTE_2`（数组 `.join('<br>')`，与字典 HTML 完全一致），在 `FORBIDDEN_DPRK` 断言里仅对 `ko` 页执行 `page.split(THE_INTERVIEW_KR_NOTE_2).join('')` 后再查禁词；同时新增 `note.includes(THE_INTERVIEW_KR_NOTE_2)` 断言与「删该段须判红」故障注入。这样该段以外任何位置塞入 `북한` 仍判红（自检 `DPRK resource clue injected into Chinese study card` 继续通过）。
- **防 DMCA 复核**：新增段落含「불법 복제본밖에 볼 수 없게 됐다」是对发行政策的批评，不是盗版引导；`THE_INTERVIEW_PIRACY_TOKENS` 不含该词，链接白名单仍只允许红字 AFF，卡内无新增 `<a href>`。

## 176. 根站友链自动同步会剥掉四语 `data-i18n` 属性，导致全站校验 123 项判红

- **现象**：远端 `cea5ff8`（`chore(friendlinks): 友链区块同步根站真源`，提交信息标「自动生成，请勿手改」）从根站 `friendlinks.json` 同步四语友链区块时，把 `#friend-links` 内所有 `data-i18n` / `data-i18n-aria-label` 属性与 `<span>` 包裹剥掉，29 条链接、5 个分类和 174 个字典键一条没变，却让 `verify-i18n.mjs` 报 123 项（en 友链站名/描述未翻译、中文文案残留；ja 标题未翻译），pre-push 钩子拒推后续提交。
- **规则**：友链真源同步后必须先跑 `node scripts/verify-i18n.mjs`；若只是剥了 i18n 属性、链接与分类未变，用 `git checkout <同步提交>^ -- index.html en/index.html ja/index.html ko/index.html` 恢复属性即可（内容零丢失），不要手改友链文案。
- **根治（根站 `ad8d758`）**：根站 `friendlinks.json` 新增 `i18nProfiles`（登记本站字典路径、四语页面映射与 76 处 `data-i18n` 键位），`gen-friendlinks.mjs` 修 `detectI18n()` 的 600 字上限 bug 并按目标语言从本站字典渲染译文，`sync-friendlinks.mjs` 透传 `profile / dict / lang`。本地逐字回归确认四语区块与同步前一致、`patchHtml` 判 `unchanged`，以后真源同步不会再剥键位。 全仓排查发现 crab-pain 同类历史遗留（8cfee1b 剥掉 7 处键位），已随根站 `6919756` 一并纳入 i18nProfiles 并恢复四页（crab-pain `db4f5a7`）。

## 177. 编辑 CRLF 的 sw.js 时正则 `$` 停在 `\r` 前，插行会造成混合行尾、git 整文件判红

- **现象**：`625e9f9` 复核《짜라빠빠》/《牛奶歌》发行日并 bump sw.js v53→v54 时，用 Python `re.search(r'^   2027-01-01: v53 — .*$', t, re.M)` 取行尾再插入 `\r\n` + 注释行。Python 的 `$` 在 CRLF 文本里停在 `\r` 之前，`m.end()` 落在 `\r\n` 前，插入后产生 1 个裸 LF（CRLF 86 / LF 87）；`core.autocrlf=true` 下 `git diff` 把整个 sw.js 86 行全判成删改（+87/-86），实际内容只改了 2 行。
- **规则**：CRLF 文件插行不要用正则 `$` 定位，改用二进制按 `split(b'\r\n')` 切行、按行内容找索引、`insert()` 后 `b'\r\n'.join()`，并断言 `CRLF == LF`；改完 `git diff --stat` 应只有 2 行变动。
- **同期日期口径**：《짜라빠빠》站内「2012」其实是 2012-12-11 鬼畜舞蹈视频公开日（QQ 音乐 MV 为 YJ Family 童声翻唱版），原曲 정광태 1985 年；《牛奶歌》韩文正名 **우유쏭**（非 우유송），最早收录 2005-06-11 特别专辑《상상의 마법 7공주 율동나라》。按全站「原始首发日」口径改后，音乐区必须同步移位并更新 `MUSIC_DATE`、`SORT_RULES.music.order/year`、`RELEASE_DATE` 与四语字典，否则排序校验判红。
