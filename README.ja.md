> 言語：**日本語** · [中文](README.md) · [English](README.en.md) · [한국어](README.ko.md)
> **README 同期ルール（2026-12-05 追加・長期有効）**：中国語 README を更新した場合、他言語の README（English / 日本語 / 한국어）も同じ変更で翻訳・更新しなければなりません。中国語の原文だけを更新し、訳文を古いまま残すことは禁止です。
> **CI プッシュルール（2026-12-07 追加・長期有効）**：プッシュする前に必ずローカルで全検証を実行し、CI チェックがすべて緑であることを確認してからプッシュしてください。プッシュ後の追加検証や CI が赤くなってからの修正は禁止です。「プッシュ後に問題が出る」とメール通知が繰り返し届きます。README の変更も4言語すべて同期してからプッシュしてください。


# 韓国が好きな理由 - Nice Korea

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> **プッシュの硬性ルール（機械強制、2026-12-07 制定）**：ローカルの `.git/hooks/pre-push` フックが導入済みで、プッシュごとに全検証を自動実行します。いずれかのチェックが赤なら push は即座に拒否されます——自主性ではなくフックによる強制です。`--no-verify` での回避と、プッシュ後の追加検証は禁止です。

> ステージがどれだけ明るいからではない。街角のあの猫に、誰かが一碗の水を残してくれたからだ。

「ある場所が好きだ」と言うとき、きちんとした理由を言えるのか——そんなことについてのサイト。きっかけは抖音でのあるシェアだった：

> 「多くの猫が韓国で育ってほしい」 #この世界には子猫が必要だ #韓国 #善意 #ポジティブエネルギー

## 4言語、4つの独立したURL

| 言語 | URL |
| --- | --- |
| 中国語（原文） | https://dujeongil-galaxy.github.io/why-i-like-korea/ |
| English | https://dujeongil-galaxy.github.io/why-i-like-korea/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/why-i-like-korea/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/why-i-like-korea/ko/ |

各ページの右上で言語を切り替えられ、現在の言語がハイライトされる。画面が狭い場合は自動的に短いラベル（`CN / EN / JA / KR`）に変わる——4つはいずれも2文字の大文字ラテン文字による地域略称で、「中」「日」「韓」のような単漢字は使わず、簡体字と繁体字も混ぜない。短いラベルには `aria-hidden` が付き、言語の完全な名称は視覚的に隠す形でスクリーンリーダー向けに残されている。4つのページはそれぞれ独自の `hreflang`、`canonical`、`og:url` を持ち、いずれも**完全に翻訳された静的 HTML**——JavaScript を切っても普通に読め、個別の共有やインデックス登録に便利。

## SEO

- **title / description はキーワードを前に、印象的な一文を後ろに**配置し、4言語それぞれでローカライズ。コアのロングテール：中国語「为什么喜欢韩国」、英語 `Why I Like Korea`、日本語「韓国が好きな理由」、韓国語「한국을 좋아하는 이유」。
- **言語ごとに1つの JSON-LD**（`WebSite`）：`inLanguage` / `url` / `keywords` をそれぞれローカライズし、言語を混ぜない。
- **`sitemap.xml`** は4言語 + `hreflang`（`x-default` を含む）を収録し、`robots.txt` がそれを指す。4ページの head はいずれも `<link rel="sitemap">` を持つ。
- 2026-12-04 にリポジトリ名を `why-i-like-korea` に変更。ドメインのサフィックスと4言語の canonical / og:url / hreflang を同期させた。古いスラッグの復活は検証用の注入でブロックされる。

**中国語の原文は削除しておらず、2部目として複製してもいない**：`index.html` が唯一の中国語ソース文案であり、中国語ページは今もデフォルトのトップページである。

## このページは何を言っているのか

4つの理由、ひとつの最低線：

1. 善意は細部に宿る——一つの碗、片付けられずに残された段ボール、一度かがんで拾う動作。
2. 最も弱い存在をどう扱うかを見る——猫はとても軽い物差しだが、とても重いものを測り出せる。
3. **好きは免検ではない**——好きなことは、すべてを弁護することでも、現実の国を加工済みの写真のように想像することでもない。判断を保ってこそ「理由がある」と言える。
4. 好きな気持ちを自分の身の回りに持ち帰る——清潔な水を一碗、飼い捨てしない、購入ではなく里親になる。

ページには二つの小さな仕掛けがある。「子猫に灯りを残す」と「自分の理由を書く」カードジェネレーターだ。どちらも4言語でローカライズされた文言である。

## 付録：もう少しで見つからなかった古い記事

「参考文献」の後、フッターの前に置かれている。本の末尾に挟まれた切り抜きのようで、**上記4つの理由には含まれない**。「参考文献」の末尾に、そこへ誘導するサイト内リンクが1行ある。この切り抜きは**サイト主本人が AI に送った**もので、画像 `assets/clipping-hkcd.jpg` はそのまま保持されている（未変更、出典と著作権を明記）。ページには、この1画面で確認できる範囲だけが書かれている：スクリーンショットはタイトルで止まり、本文は含まれておらず、画像には明確な公開日もない。さらに同題の公開報道のアーカイブリンクを3件添えているが、あくまで手がかりとしてのみ；ページには 2026-11-13 時点のアクセス可否が1件ずつ明記されている（人民網と山西新聞網は既に無効、鳳凰網のみ依然として正常に読める）。無効になったリンクは削除せず、手がかりとして残す。4言語の文はいずれもタイトルを繰り返さず、事件を評価せず、代わりに結論を下さず、「詳細を確認せず、その表現を保証せず、いかなる立場も代表しない」と明記している。付録の導入文は4言語で帰属の連鎖を「サイト主 → AI」（`站长给 AI 的` / `gave this screenshot to the AI` / `AI に渡した` / `AI에게 건넨`）と統一して書き、一人称「私」は使わない——ウェブページはサイト主本人が話しているわけではないからだ。

## コンテンツの境界（重要）

- 本サイトは個人の意見ページである：未確認のデータは引用せず、「ある国の人はみなこうだ」といった全称判断も書かず、いかなる機関も代表しない。「参考文献」は公開リンクを列挙するだけで、あくまで手がかりとして示し、確認も保証もしない。
- 4言語のナビゲーションにある「サイト主のおすすめ」には「韓国ドラマを見る / K-pop を聴く / ゲームを遊ぶ」の3項目を掲載。おすすめは年号の降順で掲載し、各項目にはローカルプレビュー画像と出典の説明が必須。正規チャンネルは地域ごとに実際に確認してから掲載し（中国語は香港地域の aff、米国地域は Prime、日本 / 韓国は YouTube、サブスクは確認できる非 Netflix プラットフォームのみ）、海賊版リンクは掲載しない。
- **並び順の固定ルール（2026-12-07・長期有効）**：ドラマ / 音楽 / PCゲーム / モバイルゲームの4区は公開（発売）日の降順で並べ、日付単位で比較します。新規カードはまず日付どおりの位置に挿入し、slug を `scripts/verify-i18n.mjs` の `SORT_RULES[区].order / year / date` に追加してください。区内の全カードが order に載っている必要があり、漏れ・错位・年号欠落・日付逆転はすべて検証で赤判定です。4言語ページも同じ順で再生成します。
- **おすすめ理由の固定ルール（2026-12-07・長期有効）**：K-pop セクションの全カード（プラットフォーム card と AI 動画 card を含む）には独立した「おすすめする理由」の段落が必要です。中国語の元ページは `.pick-why` を使い、英 / 日 / 韓はそれぞれ現地語のラベルで翻訳します。新規 card は `scripts/verify-i18n.mjs` の `WHY_SLUGS` リストに追加してください。段落・キー・訳ラベルの欠落や中国語ラベルの漏れはすべて赤判定です。
- 音楽セクションは地域別にリンクを掲載：中国語は QQ 音楽を優先し、無効なら NetEase Cloud Music に切り替える。掲載できる MV がなければ中国本土のシングルページ（曲を聴く）を掲載し、YouTube へ直接は張らない。外国語は原則 YouTube だが、站长が明示的に Spotify を指定した曲（イ・ジョンヒョン「바꿔」「와」）は Spotify アルバムへ。ゲームセクションには PC ゲーム / モバイルゲーム / ブロックチェーンゲーム / アクセラレーター / 韓国バラエティを含み、ブロックチェーンゲームにはリスク注意を添える。**YouTube リンクを差し替えるときはサムネイル・タイトル・説明・日付・長さも同時に更新する（2026-12-07 站长決定、長期有効）**：情報源は動画自体の oEmbed / アップロードページとし、カバーは新しいリンクと同じ動画でなければならない。旧曲名・旧カバーファイル名・旧日付の復活はすべて赤判定で、AI 動画カードにも適用する。
- **歌手ごとにカード1枚（2026-12-07 站长決定、長期有効）**：BOL4「给你宇宙」カードを手本に、同じ歌手は1枚のカードにまとめ、主推曲を featured ボタン、同じ歌手の別曲を `pick-link-secondary` の補助ボタンにして備考に「このカードとは別の曲」と明記する。検証が補助ボタンの存在と復活をチェックする。ゲームのプロモMVも同様（2026-12-07 站长決定）：パク・ジニョン「모두의마블 Song」は「모두의마블」ゲームカードの `pick-link-secondary` 補助ボタンに統合し、独立カードと旧サムネイルは検証で判紅する。2026-12-07 にイ・ジョンヒョンの「와（Wa）」カードを追加し、「바꿔（Change）」は同じカードの補助ボタンにした（中国語は QQ ミュージック MV、外国語は Spotify アルバム）。また J.Fla の「Shape Of You」カバー（中国語は QQ ミュージック、外国語は YouTube）を追加。カバー曲の原曲クレジットは備考だけに書き、中国語はフル名、外国語は「Ed Sheeran」のみ。年齢確認ボタンは `href` のない `<button>` に変え、目標 URL は `data-age-href` に置いて状態欄に出さない。日付プルダウンは年・月ごとに作り直し、2月は年によって日数を計算する（平年は28日、閏年は29日。毎年28日とは限らない）。出ないのは30/31のみで、4/6/9/11月は30日、それ以外は31日、送信時にもう一度検証する。サイト直下の `sw.js` が4言語ページと CSS/JS/画像をプリキャッシュ。HTML/CSS/JS は stale-while-revalidate で、更新時はキャッシュを即返し裏で更新。画像は cache-first で再ダウンロードなし、オフラインでも更新できる。登録スクリプト `assets/sw-register.js` は自身の URL から SW パスを導出し、ビルドが外国語ページに `../` を付けるため、パスの直書きは禁止。同名ファイルの内容変更時は `sw.js` の `CACHE` バージョンを上げ、`verify-i18n.mjs` の断言も更新しないと古いキャッシュが残る。
- 2026-12-06 に N.Flying「Rooftop（옥탑방）」のカードを追加：中国語ページは NetEase Cloud の楽曲ページ、外国語ページは 1theK 公式 MV へ。2026-12-07 に ZICO「아무노래（Any song）」のカードを追加：中国語ページは展開済みの QQ ミュージック公式 MV ページ、外国語ページは 1theK 公式 YouTube へ。どちらも独立した「おすすめする理由」の段落とローカルサムネイルが必要で、4言語同期で生成します。
- 第 03 条は4言語で「好きは免検ではない」と統一して明記。付録の切り抜きは記憶のアーカイブであり、論拠ではない。特集記事は独立した中国語の単一ページ。抖音の国際名は TikTok に統一し、Douyin に戻さない。

詳細全文（地域別購入ボタンの個別基準、4言語の地域別実査手順、検証スクリプトの完全な説明、変更記録の明細原文を含む）は **[README-细则.md](./README-细则.md)** を参照。

## ファイル構成

`index.html` が唯一の中国語ソース文案。`en/index.html`、`ja/index.html`、`ko/index.html` 为脚本生成页（勿手改） はスクリプト生成ページ（手動編集禁止）。 `assets/i18n.js` は en/ja/ko の訳文と 4 言語属性を収録。`assets/app.js`、`assets/styles.css`、`sw.js` がインタラクションとオフラインキャッシュを担当。完全なファイル一覧は [README-细则.md](./README-细则.md) を参照。

## 文案を変更した後の手順

中国語は `index.html` のみ、他の言語は `assets/i18n.js` のみを変更する。`en/`、`ja/`、`ko/` 内の HTML は直接編集しない（上書きされる）：

```bash
node scripts/build-i18n.mjs     # 3つの言語ページを再生成
node scripts/verify-i18n.mjs    # 検証。わざと間違いを作る自己検証を含み、594/594 が赤判定であること
```
## ローカルプレビューとデプロイ



- コミットメールは `dujeongil-galaxy@users.noreply.github.com` を使い、`.githooks/pre-commit` が旧アカウントのメールをブロックする（旧 15 件は 2026-11-26 に履歴書き換え済み、対応は [HASH-MAP.md](HASH-MAP.md)）。
完全な静的 HTML / CSS / JS。サードパーティ製ライブラリなし、ネットワークリクエストなし、トラッキングなし。入力は `textContent` で描画し、キーボードフォーカス、`prefers-reduced-motion`、システムのダークモードに対応。「灯りを残す」のカウントは訪問者自身の `localStorage` にだけ書き込まれ、アップロードされない。
- すべてのリソースは相対パス。`index.html` をダブルクリックでプレビュー。オンラインのサブパスを再現するには `python -m http.server 8000`（`/en/ /ja/ /ko/`）。GitHub Pages は main ブランチのルートから公開し、1 回の push で 4 言語すべてが更新される。

## 変更の記録

変更と実際のコミット番号は [CHANGELOG.md](CHANGELOG.md) を、陥った罠は [PITFALLS.md](PITFALLS.md) を参照。文案ルール（2026-12-26 サイト主が制定：要点は自分の言葉でまとめ、逐語コピー禁止）は [README-细则.md](./README-细则.md) を参照。

## フレンドリンク

同じアカウントの他のプロジェクト（GitHub Pages があればサイト、なければリポジトリページ）。立ち上げが古い順。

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
- [05后女生的隐私与消费观](https://dujeongil-galaxy.github.io/privacy-and-consumption/)

### 数据 · 观察 · 随笔

- [车载 ETC 与 NOA 收费对比](https://dujeongil-galaxy.github.io/etc-fee-comparison/)
- [双休购 ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/)
- [婚恋数据溯源核查](https://dujeongil-galaxy.github.io/dating-data-factcheck/)
- [成都地铁 16 年](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/)

### 站点入口

- [站点首页](https://dujeongil-galaxy.github.io/) —— 同じアカウントの全プロジェクトの入口
