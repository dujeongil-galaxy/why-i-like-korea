> 언어: **한국어** · [中文](README.md) · [English](README.en.md) · [日本語](README.ja.md)
> **README 동기화 규칙(2026-12-05 추가, 장기 유효)**: 중국어 README를 업데이트하면 다른 언어 README(English / 日本語 / 한국어)도 같은 변경에서 번역 및 업데이트해야 합니다. 중국어 원문만 수정하고 번역을 이전 버전으로 남기는 것은 허용되지 않습니다.
> **CI 푸시 규칙(2026-12-07 추가, 장기 유효)**: 푸시하기 전에 반드시 로컬에서 전체 검증을 실행하고 CI 검사가 모두 통과(초록)한 것을 확인한 뒤 푸시하세요. 푸시 후에 검증하거나 CI가 빨간 뒤에 수정하는 것은 금지입니다. "푸시 후 문제"가 계속 이메일 알림을 유발합니다. README 변경도 4개 언어를 모두 동기화한 뒤 푸시하세요.


# 한국을 좋아하는 한 가지 이유 - Nice Korea

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> **푸시 하드 룰(기계 강제, 2026-12-07 제정)**: 로컬 `.git/hooks/pre-push` 훅이 설치되어 있어 푸시할 때마다 전체 검증을 자동 실행합니다. 어떤 검사든 빨간이면 push는 즉시 거부됩니다 — 자율이 아니라 훅에 의한 강제입니다. `--no-verify`로 우회하거나 푸시 후에 검증하는 것은 금지입니다.

> 무대가 얼마나 밝았기 때문이 아니라, 길모퉁이의 그 고양이에게 누군가 물 한 그릇을 남겨 두었기 때문이다.

어떤 장소를 좋아하는 것에 대해 '그럴듯한 이유를 말할 수 있는가'를 다루는 웹사이트입니다. 시작은 다음과 같은 Douyin 공유였습니다:

> "고양이가 많이 한국에서 자랐으면 좋겠다" #이세상에는고양이가필요해 #한국 #선의 #긍정에너지

## 4개 언어, 4개의 독립된 주소

| 언어 | 주소 |
| --- | --- |
| 중국어(원본 문안) | https://dujeongil-galaxy.github.io/why-i-like-korea/ |
| English | https://dujeongil-galaxy.github.io/why-i-like-korea/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/why-i-like-korea/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/why-i-like-korea/ko/ |

모든 페이지 오른쪽 상단에서 언어를 전환할 수 있고 현재 언어가 강조 표시됩니다. 좁은 화면에서는 자동으로 짧은 라벨(`CN / EN / JA / KR`)로 바뀝니다. 네 개 모두 두 글자 대문자 라틴 지역 약어로 통일하며, '中'·'日'·'韓' 같은 한 글자 한자나 간체·번체 혼용은 쓰지 않습니다. 짧은 라벨에는 `aria-hidden`이 붙어 있고, 언어 전체 이름은 시각적으로 숨긴 방식으로 화면 낭독 프로그램을 위해 남겨 둡니다. 네 페이지 각각이 자체 `hreflang`, `canonical`, `og:url`을 가지며 모두 **완전히 번역된 정적 HTML**입니다. JavaScript를 꺼도 정상적으로 읽을 수 있어 개별 공유와 수록에 편리합니다.

## SEO

- **title / description은 키워드를 앞에, 명언을 뒤에 배치**하며 4개 언어가 각각 현지화했습니다. 핵심 롱테일: 중국어 '为什么喜欢韩国', 영어 `Why I Like Korea`, 일본어 '韓国が好きな理由', 한국어 '한국을 좋아하는 이유'.
- **언어마다 JSON-LD 하나**(`WebSite`): `inLanguage` / `url` / `keywords`를 각각 현지화하며 언어를 섞지 않습니다.
- **`sitemap.xml`**에 4개 언어 + `hreflang`(`x-default` 포함)을 수록하고, `robots.txt`가 이를 가리킵니다. 네 페이지 head 모두 `<link rel="sitemap">`을 갖습니다.
- 2026-12-04에 저장소 이름을 `why-i-like-korea`(으)로 변경하고, 도메인 접미사와 4개 언어의 canonical / og:url / hreflang을 동기화했습니다. 이전 slug가 되살아나는 것은 검증 주입으로 차단합니다.

**중국어 원문은 삭제하지 않았고, 두 번째 사본으로 복제하지도 않았습니다**: `index.html`이 유일한 중국어 원본 문안이며, 중국어 페이지는 여전히 기본 홈 페이지입니다.

## 이 페이지는 무엇을 말하는가

네 가지 이유, 한 가지 최소선:

1. 선의는 세부 사항에 담긴다 — 그릇 하나, 치워지지 않은 종이 상자 하나, 허리 한 번 굽힘.
2. 가장 약한 존재를 어떻게 대하는지 보라 — 고양이는 매우 가벼운 자이지만 무거운 것을 잴 수 있습니다.
3. **좋아함은 면제가 아니다** — 좋아하는 것이 모든 것을 변호하는 것은 아니며, 실제 국가를 보정된 사진으로 상상하는 것도 아닙니다. 판단을 유지해야 비로소 '이유가 있다'고 할 수 있습니다.
4. 좋아함을 자신의 곁으로 가져오기 — 깨끗한 물 한 그릇, 유기하지 않기, 구매 대신 입양.

페이지에는 두 가지 작은 상호작용이 더 있습니다. '새끼 고양이를 위해 불을 켜 두기'와 '나만의 이유를 적어 보기' 카드 생성기입니다. 두 기능 모두 4개 언어에서 현지화된 문구를 사용합니다.

## 부록: 거의 찾을 뻔한 오래된 신문

'추가 읽기' 뒤, 푸터 앞에 배치하며 책 끝에 끼워 넣은 신문 스크랩처럼 **위의 네 가지 이유에 포함되지 않습니다**. '추가 읽기' 끝에 사이트 내 링크 한 줄이 이를 가리킵니다.이 스크랩은 **사이트 운영자 본인이 AI에게 보낸 것**이며, 이미지 `assets/clipping-hkcd.jpg`는 원 그대로 보존했습니다(수정하지 않았고 출처와 저작권을 표기). 페이지에는 이 화면에서 확인할 수 있는 범위만 명확히 적었습니다. 캡처는 제목에서 끝나고 본문은 포함되지 않았으며 이미지에 명시적 게시 날짜도 없습니다. 같은 주제의 공개 보도 보관 링크 세 개를 덧붙였으나 단서일 뿐입니다. 페이지는 2026-11-13 기준 접근 가능 상태를 항목별로 표기했습니다(人民网, 山西新闻网는 접근 불가, 凤凰网만 정상적으로 읽을 수 있음). 접근 불가한 링크는 삭제하지 않고 단서로 남겼습니다. 4개 언어의 문구는 제목을 그대로 옮기지 않고, 사건을 평가하지 않으며, 대신 결론을 내리지도 않습니다. 또한 '세부 내용을 확인하지 않으며, 그 표현을 보증하지 않고, 어떤 입장도 대변하지 않는다'고 명확히 밝혔습니다. 부록 서두는 4개 언어 모두 귀속 관계가 '사이트 운영자 → AI'임을 통일되게 밝혔습니다(`站长给 AI 的` / `gave this screenshot to the AI` / `AI に渡した` / `AI에게 건넨`). 1인칭 '나'는 쓰지 않습니다. 웹페이지는 사이트 운영자 본인이 말하는 것이 아니기 때문입니다.

## 콘텐츠 경계(중요)

- 이 사이트는 개인 의견 페이지입니다. 확인되지 않은 데이터를 인용하지 않고, '특정 나라 사람들은 모두 그렇다'는 식의 전체 판단을 쓰지 않으며, 어떤 기관도 대변하지 않습니다. '추가 읽기'는 공개 링크만 나열하며 단서일 뿐, 확인하거나 보증하지 않습니다.
- 4개 언어 탐색의 '사이트 운영자 추천'에는 '한국 드라마 보기 / K-pop 듣기 / 게임 하기' 세 항목을 겁니다. 추천은 연도 역순으로 나열하며, 각 항목에는 반드시 로컬 미리보기 이미지와 출처 설명이 있어야 합니다. 정품 채널은 지역별로 실제 확인한 뒤에만 게시합니다(중국어판은 홍콩 지역 aff, 미국 지역 Prime, 일본 / 한국 YouTube, 구독제는 확인 가능한 비Netflix 플랫폼만). 불법 복제 링크는 걸지 않습니다.
- **정렬 고정 규칙(2026-12-07・장기 유효)**: 드라마 / 음악 / PC 게임 / 모바일 게임 네 영역은 공개(발매)일 내림차순으로 정렬하고 날짜 단위로 비교합니다. 새 카드는 먼저 날짜에 맞는 위치에 넣고 slug를 `scripts/verify-i18n.mjs`의 `SORT_RULES[영역].order / year / date`에 추가해야 합니다. 영역 안의 모든 카드가 order에 있어야 하며, 누락·순서 오류·연도 누락·날짜 역전은 모두 검증에서 실패합니다. 네 언어 페이지도 같은 순서로 다시 생성합니다.
- **추천 이유 고정 규칙(2026-12-07・장기 유효)**: K-pop 영역의 모든 카드(플랫폼 카드와 AI 영상 카드 포함)에는 별도의 '추천하는 이유' 단락이 있어야 합니다. 중국어 원본은 `.pick-why`를 쓰고, 영어・일본어・한국어는 각각 현지 언어 라벨로 번역합니다. 새 카드는 `scripts/verify-i18n.mjs`의 `WHY_SLUGS` 목록에 추가해야 하며, 단락・키・번역 라벨 누락이나 중국어 라벨 유출은 모두 실패로 판정됩니다.
- 음악 영역은 지역별로 링크를 겁니다. 중국어판은 QQ 뮤직을 우선하고, 접근 불가하면 NetEase Cloud로 대체합니다. 걸 수 있는 MV가 없으면 대륙 싱글 페이지(노래 듣기)를 걸고 YouTube에 직접 연결하지 않습니다. 외국어판은 기본 YouTube이며, 운영자가 명시적으로 Spotify를 지정한 곡(이정현 「바꿔」「와」)만 Spotify 앨범으로 연결합니다. 게임 영역에는 PC 게임 / 모바일 게임 / 블록체인 게임 / 가속기 / 한국 예능이 포함되며, 블록체인 게임에는 위험 안내를 붙입니다. **YouTube 링크를 바꿀 때는 썸네일·제목·설명·날짜·길이도 함께 바꿔야 한다(2026-12-07 운영자 결정, 장기 유효)**: 기준은 영상 자체의 oEmbed / 업로드 페이지이고, 표지는 새 링크와 같은 영상이어야 합니다. 옛 곡명·옛 표지 파일명·옛 날짜가 되살아나면 모두 검증 실패이며, AI 영상 카드에도 적용합니다.
- **가수별 카드 한 장(2026-12-07 운영자 결정, 장기 유효)**: BOL4 〈给你宇宙〉 카드를 본보기로 삼아 같은 가수는 한 장의 카드로 묶고, 대표곡은 featured 버튼, 같은 가수의 다른 곡은 `pick-link-secondary` 보조 버튼으로 넣어 메모에 "이 카드와는 다른 노래"라고 밝힙니다. 검증이 보조 버튼 존재와 부활을 막습니다. 게임 프로모 MV도 같은 규칙(2026-12-07 운영자 결정): 박진영 〈모두의마블 Song〉은 모두의마블 게임 카드의 `pick-link-secondary` 보조 버튼으로 합치며, 독립 카드와 옛 커버는 검증에서 거부합니다. 2026-12-07에 이정현 〈와(Wa)〉 카드를 추가했고 〈바꿔(Change)〉는 같은 카드의 보조 버튼으로 넣었습니다(중국어판 QQ 뮤직 MV / 외국어판 Spotify 앨범). 또한 J.Fla 「Shape Of You」 커버(중국어판 QQ 뮤직 / 외국어판 YouTube)를 추가했습니다. 원곡 정보는 메모에만 적고 중국어판은 전체 이름, 외국어판은 「Ed Sheeran」만 씁니다. 연령 확인 버튼은 `href`가 없는 `<button>`으로 바꾸고 목표 URL은 `data-age-href`에 두어 상태 표시줄에 노출되지 않게 했습니다. 날짜 선택은 연/월마다 다시 만들며 2월은 연도에 따라 일수를 계산합니다(평년은 28일, 윤년은 29일. 매년 28일이 아닙니다). 나오지 않는 것은 30/31뿐이고 4/6/9/11월은 30일, 나머지는 31일이며 제출 시 한 번 더 검증합니다.사이트 루트의 `sw.js`가 네 언어 페이지와 CSS/JS/이미지를 미리 캐시합니다. HTML/CSS/JS는 stale-while-revalidate로 새로고침 시 캐시를 즉시 반환하고 백그라운드에서 갱신하며, 이미지는 cache-first로 다시 내려받지 않습니다. 오프라인에서도 새로고침됩니다. 등록 스크립트 `assets/sw-register.js`는 자기 URL에서 SW 경로를 유도하고 빌드가 외국어 페이지에 `../`를 붙이므로 경로 하드코딩은 금지입니다. 이름이 같은 파일의 내용이 바뀌면 `sw.js`의 `CACHE` 버전을 올리고 `verify-i18n.mjs` 단언도 갱신해야 합니다.
- 2026-12-06에 N.Flying 「Rooftop(옥탑방)」 카드를 추가했습니다. 중국어판은 NetEase 곡 페이지, 외국어판은 1theK 공식 MV로 연결합니다. 2026-12-07에는 ZICO 「아무노래(Any song)」 카드를 추가했습니다. 중국어판은 펼친 QQ 뮤직 공식 MV 착지 페이지, 외국어판은 1theK 공식 YouTube로 연결합니다. 두 카드 모두 별도의 「추천하는 이유」 단락과 로컬 썸네일이 필요하며 4개 언어로 동시에 생성됩니다.
- 03번 항목은 4개 언어 모두 '좋아함은 면제가 아니다'로 통일해 적었습니다. 부록 스크랩은 기억 보관용이며 논거가 아닙니다. 특집 보도는 독립된 중국어 단일 페이지입니다. Douyin의 국제 이름은 TikTok으로 통일해 적으며 Douyin으로 되돌리지 않습니다.

세부 규칙 전문(지역별 구매 버튼의 항목별 기준, 4개 언어 지역별 실사 절차, 검증 스크립트 전체 설명, 변경 내역 상세 원문 포함)은 **[README-细则.md](./README-细则.md)**를 참조하세요.

## 파일 구조

`index.html`이 유일한 중국어 소스 문안이고, `en/index.html`、`ja/index.html`、`ko/index.html` 为脚本生成页（勿手改）은 스크립트 생성 페이지(수동 편집 금지). `assets/i18n.js`에 en/ja/ko 번역문과 4개 언어 속성을 수록. `assets/app.js`, `assets/styles.css`, `sw.js`가 인터랙션과 오프라인 캐시를 담당. 전체 파일 목록은 [README-细则.md](./README-细则.md)를 참조.

## 문구를 수정한 뒤 할 일

중국어는 `index.html`만, 다른 언어는 `assets/i18n.js`만 수정한다. `en/`, `ja/`, `ko/` 안의 HTML은 직접 편집하지 않는다(덮어써짐):

```bash
node scripts/build-i18n.mjs     # 3개 언어 페이지 재생성
node scripts/verify-i18n.mjs    # 검증. 일부러 틀리게 만드는 자기 검증 포함, 594/594 적색 판정이어야 함
```
## 로컬 미리보기와 배포



- 커밋 이메일은 `dujeongil-galaxy@users.noreply.github.com`을 사용하며, `.githooks/pre-commit`이 구계정 이메일을 차단한다(구계정 15건은 2026-11-26에 히스토리 재작성, 대조는 [HASH-MAP.md](HASH-MAP.md)).
완전한 정적 HTML / CSS / JS. 서드파티 라이브러리 없음, 네트워크 요청 없음, 트래킹 없음. 입력은 `textContent`로 렌더링하며 키보드 포커스, `prefers-reduced-motion`, 시스템 다크 모드를 지원. "불 켜주기" 카운트는 방문자 자신의 `localStorage`에만 저장되고 업로드되지 않음.
- 모든 리소스는 상대 경로. `index.html`을 더블클릭하면 바로 미리보기. 온라인 하위 경로를 재현하려면 `python -m http.server 8000`(`/en/ /ja/ /ko/`). GitHub Pages는 main 브랜치 루트에서 배포하며 한 번의 push로 4개 언어가 모두 갱신됨.

## 변경 기록

변경 내역과 실제 커밋 해시는 [CHANGELOG.md](CHANGELOG.md)를, 빠진 함정은 [PITFALLS.md](PITFALLS.md)를 참조. 문구 규칙(2026-12-26 사이트 주 지정: 요점은 자기 말로 정리하고 그대로 복사 금지)은 [README-细则.md](./README-细则.md)를 참조.

## 친구 링크

같은 계정의 다른 프로젝트(GitHub Pages가 있으면 사이트, 없으면 저장소 페이지). 개설 시점이 오래된 순.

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

- [站点首页](https://dujeongil-galaxy.github.io/) —— 같은 계정의 모든 프로젝트의 입구
