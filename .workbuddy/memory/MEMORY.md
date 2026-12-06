# why-i-like-korea 项目长期规则

## 音乐卡大陆通道：简中优先 QQ 音乐（站长 2026-12-01 明确，长期有效）

- 原话：「简中优先 Q 音，没有才去网易云，以后都是这个规则了，问就是 Q 音版权更多」。
- 新增音乐卡时，中文页先查 QQ 音乐是否有该曲/MV；有就挂 QQ 通道，没有才退网易云。
- QQ 音乐有歌曲但无 MV 时，用听歌页 `https://i.y.qq.com/v8/playsong.html?songid=<songid>&songtype=0`（站长 2026-12-01 在选项里确认过）；不要用带 vkey 的 mp3 直链（几小时失效）。
- 外文页（en/ja/ko）一律 YouTube，去 `si=` 追踪参数。
- 校验脚本 `scripts/verify-i18n.mjs` 的 `KPOP_ZH_LINK` / `KPOP_YT_ID` 写死每首歌的按区链接，新增卡必须同步登记。

## 交互：不做自动展开、不做「全部展开」按钮（站长 2026-12-01 二次明确）

- 歌词 `<details class="lyrics-block">` 默认折叠（无 `open`），由用户手动点击 `<summary>` 展开。
- 不要页头「全部展开」总开关按钮——站长看过截图明确不要。
- 导航下拉改点击展开，不要 hover 自动弹出；滚动 reveal 自动显现已移除。
