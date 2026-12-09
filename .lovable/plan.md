# Lane L-1 — before-launch plan (DEC-602, DEC-603)

Branch lovable/next, head a92067b2c (sandbox name edit/ast-PLKEQ7OK, never a stop). Plan only; no file changed but this plan. No build or check ran (plan mode allows no state-changing command), so every byte figure below is owed by turn 1 and is not estimated here.

## L1-1 — a page left while a download runs (INC-1416)

Premise confirmed: `__root.tsx` :460–466 `afterFirstPaint` returns a cancel of the idle wait/timeout only; :485–489 the `.load().catch(reportOnDemandFailure("app worker"))` already started is never cancelled.

Existing mechanism found: `src/lib/stale-chunk.ts` :62 `hearLeaving(win)` — the page's leaving mark (INC-1127): `beforeunload`/`pagehide` set it, `pageshow` persisted / `pointerdown` / `keydown` clear it, heard once per window from module evaluation (:86). It serves only the stale-chunk reload today.

Proposal: the rule lives in the reporter. `reportOnDemandFailure` (`on-demand-failure.ts` :36) reads `hearLeaving(window).now`; when leaving, it still logs one `[client-error] … (page leaving)` line? — Q1 — and raises no notice; otherwise as today. Not in `loadOnce`: its callers answer in their own place (LoadFailedHere) too, and those are a leaving page's words as well; the reporter is where "the notice" is decided. Root route unchanged.

Census (COUNT 32 `.load()` lines, at a92067b2c): reporting through `reportOnDemandFailure` directly: `__root.tsx:487`, `failure-reason.ts:69`, `failure-reason.ts:152`, `filter-panel-loader.ts:12`, `select-list-loader.ts:11`, `overlay-loader.ts:30`; the remaining 26 (supabase-door :94, error-report :26, compiled-catalog :23/:54–56/:97, provider :772, route-client :94, date-field :52/:89, impersonation-notice :44/:72, use-category-glyphs :39, phone-parse :37, dev.style :267/:940, leaflet :43, listing-detail :98/:576, auth-service :368, use-level-rows :37, staff-factor-gate :103, session-level :61, preferred-language :37, use-seller-feed :82) are classified line by line in turn 1 against `scripts/conformance/on-demand-failure.test.ts`'s caller list (reports / says it in place / swallows by design); I did not finish that classification this turn.

Guard: ODF test in `src/lib/on-demand-failure.test.ts` — leaving then rejection: no notice (count unchanged); stay then rejection: one notice; leave then `pageshow` persisted then rejection: one notice. AW-1…AW-4 unchanged.

User case: the person leaves a page mid-download → the next page shows no "something didn't load" notice (AW-1/AW-2/AW-3/AW-4); a download that truly fails on a page that stays → the shell's one notice with Refresh (ODF test, existing ODC tests).

## L1-2 — the language bundle through the one route reader (INC-1380)

Premise: `bundle.ts` :157–178 `fetchUiBundle` calls `fetchWithDeadline(fetch, bundleUrl(lang))`; RPC fallback with `console.warn`. Callers: `src/i18n/provider.tsx:673` (the only one; `translations-service.ts:386` is a different function of the same name — K2 naming hazard, not a caller).

Census list (`route-client.census.test.ts` :21–25), each line: (1) `bundle.ts#bundleUrl(lang)` — our route, INC-1380, removed by this item; (2) `provider.tsx` `/rest/v1/languages` — database REST, not our route; (3) `photo-editor.tsx#sourceUrl` — storage, outside host; (4) `session-level.ts` `/auth/v1/user` — auth server; (5) `supabase-door.ts` `/rest/v1/rpc/` — database. So the bundle line is the only exception for a route of ours: confirmed.

Proposal: extract the GET path of `route-client.ts` (headers, bearer through session-bearer, deadline from `call-deadline.ts`, answer shape) into one leaf `src/lib/route-get.ts`; `callRoute` uses it for GET, so there is still one reader; the leaf does not import `readerModule`/failure reading (that stays behind `routeFailure`, loaded on demand). `fetchUiBundle` calls the leaf with the same deadline; non-ok and thrown keep today's two warnings and the RPC fallback. Census: line :22 removed; census SKIP gains the leaf as the mechanism's own file (Q3). Bytes: owed, measured in turn 2 before/after for `/` and `/admin`, chunk by chunk.

Tests: `bundle.test.ts` (route ok, route 5xx → RPC + warn, route throws → RPC + warn, deadline passed); `route-client` tests unchanged and passing; census.

## L1-3 — the AI translate button's label (INC-1486)

Premise confirmed: `ai-bulk-bar.tsx` :249–256 — `countKnown ? counted : t("admin.translations.ai.pending")`; disabled at :246 whenever `!countKnown`.

Proposal: three branches: a run on (`busy`) → `admin.translations.ai.pending`; count known → counted action as today; count not known → new key without a number (filtered or not, Q4). Error notice at :257 unchanged.

Guard: AIB tests in `ai-bulk-bar.test.tsx`, at 360/768/1280: pending, error, missing, success (0 and n), running — each its own label; only running shows "Translating…". TR-26 in the browser.

## L1-4 — a language named in words (INC-1517)

Premise confirmed: `format-locale.ts` :25 returns `code` when not in rows; `language-name.ts` :19 and the `rows` branch (:20) also fall to `code`.

Proposal: `formatLanguageName(code, language)` beside `formatCountryName` in `reader-locale.ts`, a `languageNames` Map cache of `Intl.DisplayNames(type "language")`; `names.of(code)` in the reader's language, else English display name, else the code; RangeError → code. Both fallbacks in `useLanguageName` use it. Checked in this sandbox's ICU (Node): am → ትግርኛ / ኦሮሚኛ / አማርኛ, en → Tigrinya / Oromo / Amharic. Chromium uses the same CLDR; WebKit/Firefox not checked here — owed to a browser read (Q5).

Guard: LNM test (`ti`, admin-only) in `language-name.test.tsx`, en and am, three widths; the census unchanged unless its list must name the new function (Q6).

## Files and tests

- Turn 1 (L1-1): `src/lib/on-demand-failure.ts`, `src/lib/on-demand-failure.test.ts`.
- Turn 2 (L1-2): `src/lib/route-get.ts` (new), `src/lib/route-client.ts`, `src/lib/route-client.census.test.ts`, `src/i18n/bundle.ts`, `src/i18n/bundle.test.ts`; `scripts/route-budgets.mjs` only with your measured text.
- Turn 3 (L1-3): `ai-bulk-bar.tsx`, `ai-bulk-bar.test.tsx`, `en-admin.ts`, `am-admin.ts` (English placeholder).
- Turn 4 (L1-4): `src/lib/reader-locale.ts`, its test, `language-name.ts`, `language-name.test.tsx`.
- Turn 5: Amharic from your file. Turn 6: the browser runs, alone.
Each turn: write-back from base, then its own tests, `vitest related`, whole `vitest run scripts`, `i18n:usage`, prettier, eslint, `format:check`; commit.

## Words

- `admin.translations.ai.bulkActionUncounted` — "AI-translate untranslated" — the AI bar's start button on Translations, while the count loads, failed, or the language is empty; no value.
- (if Q4 says yes) `admin.translations.ai.bulkActionFilteredUncounted` — "AI-fill filtered untranslated"; no value.
Changed shipped string: none.

## Lists (A8)

New test ids: none. New key(s): admin layer (`en-admin.ts`/`am-admin.ts`). New file `route-get.ts` joins the route-client census SKIP and the on-demand census only if it loads on demand (it does not). Command hits owed in turn 1 (not run this turn).

## First download (ceilings at a92067b2c; measurements owed)

| Page | Ceiling KiB | Measured |
|---|---|---|
| `/` | 233 | owed (turn 2, before change) |
| `/admin` | 227 | owed |
| `/admin/translations` | 329 | owed |

## K2 (found so far)

- Leaving page: `stale-chunk.ts` handles its own case; every reporter caller above inherits the fix. 
- Own route outside the reader: only `bundle.ts:159`; `static-json.ts:40` `fetch(path)` — a static file, to classify (Q2).
- Label naming an absent state: none other found this turn (search owed).
- Language by its code: `language-name.ts:20` rows branch; `format-locale.ts:25`.

## Questions

1. Should a leaving page's rejection still write its `[client-error]` log line, or nothing at all?
2. Is `src/lib/static-json.ts:40` (`fetch(path)`) a route of ours the census should name?
3. May the census's SKIP name the new leaf as the mechanism's own file?
4. One uncounted key for both filtered and all, or two?
5. If WebKit lacks an Amharic name for `ti`/`om`, English name — confirm, and may a browser read prove it in the runs' turn?
6. Should `language-name.census.test.ts` also name `formatLanguageName`?
