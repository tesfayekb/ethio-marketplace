# LS2 — the eleven screen lines (Part A) and three user-facing rows (Part B)

Branch `lovable/next`, head `4a8b0f1ff` (sandbox name `edit/ast-WZUWEW5L`). Nothing changed.

## Premises (confirmed on the base)
- Allowance file read whole: 16 lines; the eleven screen lines are 2–7 and 12–16; lines 8–11 are rule `500` in `src/server.ts` (×2), `src/server/ad-photo.ts`, `src/server/supabase/user-client.ts`.
- `rg -n "feed-category-failed|legal-public-load-error|post-photo-failed|seller-page-error|seller-page-more-error|ai-bulk-count-error|ai-bulk-flags-unread|lang-delete-counts-error" e2e/` → no hit (rc 1).
- `answerReport` at `e2e/helpers/failure-crawl.ts:298` fulfils every report POST with `{recorded:true}`.
- `rg -n "ERCE-6|ERCE-7|\bNRP-[0-9]|\bFRC-[0-9]" src e2e scripts` → no hit (rc 1).

## Part A
### A1 — the two hand-built readings
Callers: `AiBulkBar` is drawn by `strings-page.tsx:409` and `data-scope.tsx:224`; both pass `countState` and `countRead={{ error: stats.error, onRetry }}`.
- `error` without a read (`:277`): unreachable from both callers. `countRead` becomes required; `error` draws `countRead.error`. Branch and `COUNT_UNREAD` go.
- `missing` (`:285`): the stats call answered with no row for the language. Change the read: `listTranslationStats(lang)` and `listEntityTranslationStats(lang)` throw `readFailed("translation stats: no row for the language")` when a language is given and there is no matching row. `missing` then becomes `error` with `stats.error`; `CountState` loses `missing` (no `e2e/` reader of `data-state="missing"`; searched). Side effect: with no row, the strings page's count chips draw the same as a failed read (INC-1144 already holds them back), and `strings-stats-error` shows when the person cannot run AI translation. → Q1.
- unknown flagged count (`:313`): `postTranslate` sets `flagFailure = readFailed("machine translate: flags not read back")` when `flagRead === "failed"`. The summary keeps the first one, and `ai-bulk-flags-unread` draws `error={summary.flagFailure}`. `flagged` stays `number | null`.
- `PREVIEW_EMPTY` (`delete-language-dialog.tsx:53`): `mapDeleteCounts` already throws `RpcShapeError` for missing counts, so `!preview.data` after pending/error cannot happen. The condition becomes `preview.isError` and draws `error={preview.error}`; the constant goes.
- What each draws afterwards: the same words and Retry. A failure from the server is now reported once.

### A2 — the legal boundaries
- `LegalKindError`, `PublishingError`, `PrivacyError` and `TermsError` take `{ error }` (`ErrorComponentProps`) and draw `<LegalDocumentPage … data={null} error={error} />`. Publishing keeps its hidden class span.
- `LegalDocumentPage` gains `error?: unknown` and hands it to both notices (`:50`, `:139`).
- When a legal page or section draws with no failure: the loaders return full `LegalPageData` or throw (`Promise.all` in `legal.$kind.tsx`/`legal.publishing.tsx`, `legalPage` rethrows). So `answer.global ?? null` and `section.data ?? null` are unreachable by type, and only tests draw a null section. → Q2.

### A3 — the census boundary rule (ERCE-6)
A module passes the boundary rule when it reports (unchanged), or when every `errorComponent: X` resolves in the file (a named function or an inline arrow) to a function that takes the error from its first parameter (`{ error }` or `props.error`) and puts that same binding into a JSX `error={…}` attribute. The receiving file is then judged by the unseen rule. `componentDidCatch` still has to report.
ERCE-6 planted cases: drops its error → fails; `error={null}` → fails; hands on `error={error}` → passes; `props.error` → passes; a root that calls `reportBrowserFailure` → passes.

### A4 — feed and seller
- `feed.tsx:238`: `const { tree, failure } = useCategoryTree()`, then `error={failure}`. The rail draws the same failure, and `seenThisVisit` sends it once.
- `use-seller-feed.ts`: `SellerFeedResult` error becomes `{ kind: "error"; failure: unknown }`. It carries `await routeFailure(answer)` when the answer is unreachable, signed out or not 200 (404 stays `notFound`). An answer that does not parse carries `readFailed("seller page: an answer that does not parse")`. A rejected `readPage` gets a `.catch` that keeps its error (today the page would spin forever). The hook adds `failure` and `moreFailure` and keeps its booleans. `seller-page.tsx:76,140` draw `error={failure}` and `error={moreFailure}`.

### A5 — photo tile constructors (ERCE-7)
- `failure-reason.ts`: `signedOutReading()` → `{kind:"signedOut",diagnostic:"signedOut"}` and `offlineReading()` → `{kind:"network",diagnostic:"unreachable"}`, beside `goneReading` and `rateReading`.
- The tile stores `failedAs: "signedOut" | "offline" | null` in place of `reading` (`types.ts:189`, `step-photos.tsx:234,293,307`). It draws `reading={item.failedAs === "signedOut" ? signedOutReading() : offlineReading()}`.
- Census: `REFUSAL_READINGS` adds both names. `judgedElsewhere` accepts a conditional when both branches are judged.
- ERCE-7 planted cases: each constructor passes; the conditional of both passes; a conditional with an object or identifier branch fails; `reading={item.reading}` fails.

### A6 — component tests (reporter mocked as in the census's notice tests)
| id | file | proves |
|---|---|---|
| FRC-1 | failure-reason.test.ts | both constructors' kinds; notice reports neither |
| NRP-1 | ai-bulk-bar.test.tsx | count read server failure reports once; network does not |
| NRP-2 | ai-bulk-bar.test.tsx | flags-unread failure reports once |
| NRP-3 | translations-service.test.ts | per-language stats with no row throws a typed failure |
| NRP-4 | delete-language-dialog.test.tsx | preview server failure reports once; network does not |
| NRP-5 | legal-public-states.test.tsx | page and section notices report a server failure once, not an offline one |
| NRP-6 | feed-states.test.tsx | category tree server failure reports; offline does not |
| NRP-7 | use-seller-feed.test.ts | route failure, thrown fetch, unparsable page each kept |
| NRP-8 | seller-page-states.test.tsx | both notices report server, not offline/refused |
| NRP-9 | step-photos.test.tsx | signed-out and unreachable tiles draw their words, no report |
| ERCE-6, ERCE-7 | error-reports.test.ts | as above |
The existing tests UFP-2, UFP-17…24, SPSF-*, SL-1…3 and the ai-bulk/delete tests are updated without weakening them. `missing` cases become the typed failure.

### A7 — allowance lines
Remove lines 2–7 and 12–16, each in the commit of its fix: `reading` ×2 (A1), `boundary` ×4 (A2+A3), unseen feed (A4), legal (A2), photo (A5), seller ×2 (A4). No line is added or changed.

## Part B
`user-facing-manifest.txt`: `S6c.2 | BRC-4 |`, `A18.2 | CT-11,CT-2,CT-31,TPB-2 |`, `A19.2 | AT-48 |`. S6c.2 and A19.2 are already answered by `uf:` titles (UFP-32, UFA-56), so the allowlist has no line to remove. The reader (`user-facing.ts` `testTitles`) walks `TEST_ROOTS = ["e2e","src"]` for `*.spec.ts|*.test.ts(x)` and reads each title's leading id with `titlesIn`. It never runs the test. CF-UF-2 only checks that `AT-48` exists (`e2e/admin-attributes-editor.spec.ts:764`).

## Files
translations: `ai-bulk-bar.tsx`, `delete-language-dialog.tsx`, `translations-service.ts`, `strings-page.tsx`, `data-scope.tsx` and their tests. Routes: `legal.$kind.tsx`, `legal.publishing.tsx`, `privacy.tsx`, `terms.tsx` (boundaries only). `legal-document-page.tsx` and `legal-public-states.test.tsx`. `feed.tsx` and `feed-states.test.tsx`. `step-photos.tsx`, `posting/types.ts` and `step-photos.test.tsx`. `use-seller-feed.ts`, `seller-page.tsx` and their tests. `failure-reason.ts` and its test. `error-reports.ts` and its test. The two allowance/manifest files. `docs/features/error-reports.md` (§ lines 105–114: ERCE-1…7, the hand-on boundary, four constructors). Usage maps regenerate only if a file is added (none planned). No new string.

## Page sizes before (own build at base, `check-bundle-size.mjs`, "Bundle budget OK")
`/` 229.7/231 · `/c/$slug` 229.7/231 · `/l/$slug` 255.9/257 · `/privacy` 214.3/215 · `/terms` 214.3/215 · `/legal/$kind` 214.5/216 · `/legal/publishing` 215.9/217 · `/post` 410.7/413 · `/post_/$listingId` 410.7/413 · `/my-listings_/$listingId_/edit` 410.8/413 · `/admin/translations` 324.3/326 · `/admin/translations_/$lang` 325.8/327 · tightest overall `/admin/listings_/$listingId_/edit` 431.4/433. Entry JS 210.2/211. Expected growth: a few bytes for the two constructors in the `failure-reason` chunk (first paint); the rest is on-demand.

## K2 (notices drawn without their failure, or readings built by hand)
- In scope: the eleven above.
- Outside: `src/features/posting/step-specifications.tsx:1216` and `:1232`, spread `{ error: undefined }` when not rate-limited (the census misses spreads). `failure-reason.ts:123` builds `{kind:"server",diagnostic:"unreadable"}` (the notice's home; judged by the notice rule).

## Questions
1. A1 `missing`: should the per-language stats read throw (recommended), with the strings page's chips drawing as failed? Or should the bar's callers make the failure instead?
2. A2 section notice: hand the page's `error` to it as you ruled, or make section `data` non-null and remove the unreachable notice?
3. A18.2 order: append `TPB-2` after CT-31, or sort?
4. K2 step-specifications spreads: a later bundle, or add a spread rule to the census now (it would add a line)?
