> Language: **English** · [中文](README.md) · [日本語](README.ja.md) · [한국어](README.ko.md)
> **README sync rule (added 2026-12-05, long-term)**: whenever the Chinese README is updated, all other language READMEs (English / 日本語 / 한국어) must be translated and updated in the same change. Updating only the Chinese source and leaving translations at an older version is not allowed.
> **CI push rule (added 2026-12-07, long-term)**: before every push, run the full local verification suite and confirm all CI checks pass — push only when everything is green. Never verify after pushing or fix a red CI afterwards; "broken after push" keeps triggering email alerts. README changes must also be synced across all four languages before pushing.


# One Reason I Like Korea - Nice Korea

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> **Hard push rule (machine-enforced, set 2026-12-07)**: a local `.git/hooks/pre-push` hook is installed and runs the full verification suite on every push. If any check fails, the push is rejected outright — this is enforced by the hook, not by goodwill. Do not bypass with `--no-verify`, and never verify after pushing.

> Not because of how bright the stage is, but because someone left a bowl of water for that cat on the street corner.

A website about "whether you can give a decent reason for liking a place." It started with a TikTok share:

> "I hope lots of kittens grow up in Korea" #TheWorldCannotDoWithoutKittens #Korea #Kindness #PositiveEnergy

## Four Languages, Four Separate URLs

| Language | URL |
| --- | --- |
| Chinese (source copy) | https://dujeongil-galaxy.github.io/why-i-like-korea/ |
| English | https://dujeongil-galaxy.github.io/why-i-like-korea/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/why-i-like-korea/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/why-i-like-korea/ko/ |

Each page has a language switcher in the top right corner, with the current language highlighted; on narrow screens it automatically switches to short labels (`CN / EN / JA / KR`) — all four are two-letter uppercase Latin regional abbreviations, not single Chinese characters like 「中」「日」「韓」, and without mixing simplified and traditional. The short labels carry `aria-hidden`, while the full language names are kept visually hidden for screen readers. Each of the four pages has its own `hreflang`, `canonical`, and `og:url`, all **fully translated static HTML** — readable even with JavaScript turned off, making them easy to share and index individually.

## SEO

- **title / description keywords first, punchline last**, localized separately for each of the four languages. Core long-tail terms: Chinese 「为什么喜欢韩国」, English `Why I Like Korea`, Japanese 「韓国が好きな理由」, Korean 「한국을 좋아하는 이유」.
- **One JSON-LD block per language** (`WebSite`): `inLanguage` / `url` / `keywords` localized individually, without mixing languages.
- **`sitemap.xml`** includes all four languages + `hreflang` (including `x-default`), `robots.txt` points to it; all four pages have `<link rel="sitemap">` in their head.
- On 2026-12-04 the repository was renamed `why-i-like-korea`, and the domain suffix was synced with the four-language canonical / og:url / hreflang; regression to the old slug is blocked by verification injection.
- Whether it enters AI summaries is decided by the search engines; the site itself only makes sure the structured data, keywords, and entry points are solid.

**The Chinese original was neither deleted nor copied into a second version**: `index.html` is the only Chinese source copy, and the Chinese page remains the default homepage.

## What This Page Is About

Four reasons, one bottom line:

1. Kindness lands in the details — a bowl, a cardboard box left uncleared, a stoop.
2. Look at how it treats the smallest and weakest one — a cat is a very light ruler, yet it can weigh something very heavy.
3. **Liking is not exempt from scrutiny** — liking does not mean defending everything, nor does it mean imagining a real country as a retouched photo. Only by keeping your judgment can it be called "having a reason."
4. Bring that liking back to your own surroundings — a bowl of clean water, not abandoning pets, adoption instead of buying.

The page also has two small interactions: "Leave a light on for the kitten" and a card generator for "Write down your own reason." Both are localized in all four languages.

## Appendix: An Old News Page That Was Almost Impossible to Find

Placed after "Further Reading" and before the footer, like a clipping tucked at the end of a book, **not one of the four reasons above**. At the end of "Further Reading" there is a line with an internal site link leading to it.

This clipping was **sent to the AI by the site owner personally**; the image `assets/clipping-hkcd.jpg` is kept as-is (unmodified, with source and copyright noted), and the page states only what can be confirmed within this one screen: the screenshot ends at the headline, does not include the body text, and has no clearly stated publication date on it. Three archive links to public reports on the same topic are also attached, as leads only; the page labels the accessibility status of each as of 2026-11-13 (People's Daily Online and Shanxi News Network have expired, only Ifeng is still readable normally), and broken links are not deleted but kept as leads. The text in all four languages does not restate the headline, does not evaluate the event, does not draw a conclusion on its behalf, and explicitly states "does not verify the details therein, does not vouch for its wording, and does not represent any position." The appendix introduction states the attribution chain uniformly in all four languages as "site owner → AI" (`站长给 AI 的` / `gave this screenshot to the AI` / `AI に渡した` / `AI에게 건넨`), avoiding the first-person "I" — the web page is not the site owner speaking in person.

## Content Boundaries (Important)

- This site is a personal-opinion page: it cites no unverified data, makes no blanket judgments such as "all people of a certain country are such-and-such," and represents no institution; "Further Reading" lists only public links, serves only as leads, and is neither checked nor endorsed.
- The four-language navigation's "Site Owner's Picks" has three items: "Watch K-dramas / Listen to K-pop / Play games"; picks are listed in reverse chronological order, each must have a local preview image and a source note, and legitimate channels are linked only after being checked by region (Chinese-language Hong Kong region aff, US region Prime, Japan / Korea YouTube, and for subscriptions only verifiable non-Netflix platforms); no pirated links are posted.
- **Sorting rule fixed on 2026-12-07 (long term)**: dramas / music / PC games / mobile games are all sorted by release date descending, down to the day. A new card must first be inserted at its correct date position, then its slug added to `scripts/verify-i18n.mjs` under `SORT_RULES[section].order / year / date`. Every card in a section must appear in `order`; a missing slug, wrong slot, missing year or reversed date fails verification. All four language pages must be regenerated in the same order.
- **Why-recommend rule fixed on 2026-12-07 (long term)**: every card in the K-pop section, including platform and AI-video cards, must carry its own "why I recommend it" paragraph. The Chinese source uses `.pick-why`; English, Japanese and Korean each translate it with a local label. New cards must be added to the `WHY_SLUGS` whitelist in `scripts/verify-i18n.mjs`; a missing paragraph, key, translated label, or a leaked Chinese label fails verification.
- The music section links by region: for Chinese, QQ Music first, falling back to NetEase Cloud Music if broken; if there is no linkable MV, link to a mainland single page (for listening), not directly to YouTube; foreign pages use YouTube by default, except tracks the site owner explicitly assigned to Spotify (Lee Jung-hyun's 와 / 바꿔); the games section includes PC games / mobile games / blockchain games / accelerators / Korean variety shows, with a risk note attached to blockchain games. **Changing a YouTube link requires changing the thumbnail, title, description, date and duration too (site owner rule 2026-12-07, long term)**: use the video's own oEmbed / upload page as the source of truth, the cover must belong to the new link, and any return of the old song title, old cover filename or old date fails verification; this applies to AI-video cards as well.
- **One card per artist (site owner's rule 2026-12-07, long-term)**: follow the BOL4 "Give You the Universe" card — one card per artist, the lead track on the featured button, other songs by the same artist as `pick-link-secondary` buttons with a note saying "not the same song as this card"; verification locks the side-track button in place and rejects its return as a standalone card. A game promo MV follows the same rule (2026-12-07): Park Jin-young's 모두의마블 Song is folded into the Get Rich game card as a `pick-link-secondary` button after the store buttons; a standalone MV card or its old cover is rejected. On 2026-12-07 a Lee Jung-hyun card for 와 (Wa) was added, with 바꿔 (Change) as a secondary button on the same card (Chinese QQ Music MV, foreign Spotify album), plus a J.Fla "Shape Of You" cover card (Chinese QQ Music, foreign YouTube). The cover card credits the original only in the note: Chinese writes the full name, foreign pages only "Ed Sheeran". Age-gate buttons are now `<button>` elements without `href` (target in `data-age-href`) so the status bar cannot reveal the link; the date dropdown is rebuilt per year and month: February counts days by year — 28 in a common year, 29 in a leap year (not always 28); only 30/31 never appear, April/June/September/November have 30 days and the rest 31, with a second check on submit.the root `sw.js` precaches all four pages plus CSS/JS/images. HTML/CSS/JS use stale-while-revalidate — refresh hits cache instantly and updates in the background — while images use cache-first; refreshes never re-download and the site works offline. The registration script `assets/sw-register.js` derives the SW path from its own URL and the build script adds `../` for foreign pages, so hard-coded paths are forbidden. If a file keeps its name but changes content, bump the `CACHE` version in `sw.js` and update the `verify-i18n.mjs` assertion, otherwise visitors keep the old cache.
- On 2026-12-06 an N.Flying "Rooftop (옥탑방)" card was added: the Chinese page links to the NetEase single, foreign pages to the 1theK official MV. On 2026-12-07 a ZICO "Any song (아무노래)" card was added: the Chinese page links to the resolved QQ Music official MV landing page, foreign pages to the 1theK official YouTube upload. Both cards need a separate "why I recommend it" paragraph and a local thumbnail, generated in all four languages.
- Item 03 states "liking is not exempt from scrutiny" consistently in all four languages; the appendix clipping is a memory archive, not evidence; the feature report is a standalone Chinese page. Douyin's international name is uniformly written as TikTok, with no fallback to Douyin.

The full detailed rules (including the per-region purchase-button wording, the four-language per-region lookup workflow, the complete verification-script description, and the original change-accounting details) are in **[README-细则.md](./README-细则.md)**.

## File Structure

```
index.html                    only Chinese source copy (with data-i18n hooks, language switcher, hreflang)
en/index.html                 English static page (generated by script, do not edit by hand)
ja/index.html                 Japanese static page (generated by script, do not edit by hand)
ko/index.html                 Korean static page (generated by script, do not edit by hand)
report/minty/index.html       Chinese feature report: Minty / 《You Do》 / age controversy (standalone page, not translated yet)
report/bolbbalgan4/index.html     Chinese feature report: Bolbbalgan4 / 2019 lineup change (standalone page, not translated yet, cites a YouTube source)
.githooks/pre-commit          commit identity check: blocks the old-account email dujeongil@users.noreply.github.com
HASH-MAP.md                   old→new commit correspondence for the 2026-11-26 history rewrite
README-细则.md                full archive of content boundaries and recommendation rules (README keeps only a summary)
assets/styles.css             styles, responsive layout, language font stacks, dark mode, motion degradation
assets/i18n.js                en/ja/ko translations + four-language attributes / runtime copy
assets/app.js                 scroll fade-in / light counter / reason cards / copy
assets/clipping-hkcd.jpg      appendix clipping (sent by the site owner to the AI, left unmodified)
favicon.svg                   paw-print icon
sitemap.xml                   four-language URLs + hreflang (x-default points to Chinese)
robots.txt                    allows crawling and points to sitemap.xml
scripts/build-i18n.mjs        generates the three language pages from index.html + dictionary
scripts/verify-i18n.mjs       assertions and fault-injection self-checks for four-language consistency / per-region recommendation links / per-region music channels / navigation menu / SEO / JSON-LD / sitemap / overflow prevention on very narrow screens (full list in README-细则.md)
.nojekyll                     makes GitHub Pages skip Jekyll
CHANGELOG.md / PITFALLS.md    change accounting and pitfall notes
```

## What to Do After Changing Copy

For Chinese, edit only `index.html`; for other languages, edit only `assets/i18n.js`; **do not directly edit the HTML in `en/`, `ja/`, `ko/`** (they will be overwritten):

```bash
node scripts/build-i18n.mjs     # regenerate the three language pages
node scripts/verify-i18n.mjs    # verify; includes deliberately broken self-tests, must flag 594/594 red
```

Verification checks whether all four-language keys are present (98 nodes / 12 attributes), whether Chinese has been deleted, whether generated pages match the dictionary word for word, whether asset paths / language-switch links / canonical are correct, whether the appendix section, boundary statement, clipping attribution wording, three archive links and their status labels are all present in all four languages, as well as SEO keywords, the languages and URLs of the four-language JSON-LD, the four-language entries in sitemap, and the robots pointer.

**Live-site verification troubleshooting (confirmed by the site owner 2026-12-07, long-term rule)**: when local `curl` returns `http=000` with exit code 35 and reports `CRYPT_E_NO_REVOCATION_CHECK` for GitHub Pages / raw / API, that is a schannel certificate-revocation failure combined with DNS resolving GitHub hostnames to a loopback address — **it does not mean the site was not published**. On a 000, re-check with PowerShell `Invoke-WebRequest -UseBasicParsing` or headless Edge first; only conclude after confirming HTTP 200 and that the live pages match the locally generated files byte for byte. Never judge a publishing failure from curl's 000 alone.

## Commit Identity (Set Once Per Clone)

On 2026-11-25, 15 commits used the old-style noreply address `dujeongil@users.noreply.github.com`; GitHub maps it to the `dujeongil` account, unused for a decade, adding an extra name to the contribution page. The repository now ships a pre-commit hook that blocks a wrong email address outright:

```bash
git config --local user.email "dujeongil-galaxy@users.noreply.github.com"
git config --local core.hooksPath .githooks
```

A safer approach is the noreply address with a numeric ID in GitHub settings. Those 15 commits from the old account were history-rewritten on 2026-11-26 to the new account; see [HASH-MAP.md](HASH-MAP.md) for the hash correspondence.

## Local preview

All assets use relative paths; the Chinese page can be viewed by double-clicking `index.html`; language pages can also be opened directly as files. To fully simulate the live subpath:

```bash
python -m http.server 8000
# http://localhost:8000/  ·  /en/  ·  /ja/  ·  /ko/
```

## Technology and Deployment

- Pure static HTML / CSS / JS, **no third-party libraries, no network requests, no tracking** (build scripts run only during development).
- The "Leave a light on" counter is written only to the visitor's own `localStorage`, is not uploaded, and the page says so explicitly.
- User input is rendered with `textContent`, never into `innerHTML`; HTML snippets in the dictionary are manually maintained trusted content, and the verification script blocks executable markup.
- Responsive layout, keyboard focus, skip-to-content, `prefers-reduced-motion`, and system dark mode are supported.
- GitHub Pages publishes from the **main branch / root directory**; a single push updates all four entry points.

## Change Accounting

Changes and real commit hashes are in [CHANGELOG.md](CHANGELOG.md), pitfalls in [PITFALLS.md](PITFALLS.md).

Most recent (`65a919f`): the Korean note on "The Interview" adds commentary on Korean viewers having no legal place to buy, balloons delivering the film north, and only the legal purchase route being blocked; the DPRK-token ban is exempted only for that exact passage; no pirated links; cache v47, all checks pass. See [CHANGELOG.md](./CHANGELOG.md).Copywriting rule (set by the site owner, 2026-12-26): when the owner supplies talking points and asks for integration, rewrite the copy in this site's own words and never copy-paste the owner's wording verbatim; verbatim copying is allowed only for explicitly delivered final copy or "do not change a single word", with no facts or stance added or dropped, synchronized across all four languages and locked by checks.
