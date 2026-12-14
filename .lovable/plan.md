# Lane LS2F — plan (A0, nothing changed)

Branch lovable/next (sandbox name edit/ast-OW3TTYR2), head 5651e4550, `git diff --stat 5651e4550` empty.

## Premises (read at 5651e4550)
All four hold as cited. One detail differs: item 3's switch is at languages-page.tsx:651 (`data-testid="lang-public-${code}"`, `disabled={!mayManage || row.isBase || blocked || flags.isPending}`); `blocked` at :622-624 as cited.

## Item 1 — INC-1616 page head through `fill`
- page-head.ts:18 and :22 become `fill(base[key], { name: value })`; import `@/lib/fill` (no imports of its own). Fallbacks and the `ethio-head` meta unchanged.
- Remove line 2 of message-values-allowlist.txt (header line 1 stays).
- (a) `rg -n "\{name\}.*\{name\}" src/i18n/locales/en*.ts | rg "head\."` → no hits. No head text changes.
- (b) The census walks src with tests included unless excluded; page-head.test.ts:8 `fillOne` uses `.replace("{name}"` and would be a hit once the allowance is gone. It is replaced by importing `fill` from `@/lib/fill` in the test (same answer for one-placeholder heads). I confirm in the build by running the census before and after.
- (c) PGH-1…PGH-7 prove the heads (PGH-1 base, PGH-2 fallbacks, PGH-3/4 name, PGH-5 applied catalogue). New PGH-8: a head whose value is drawn twice is filled in every place, and every `head.*` key with `{name}` gives the same text as the old `.replace` (written-down expected values).

## Item 2 — INC-1615 unsealed dial, market row
- dials-page.tsx value cell: when `maySeal && row.country !== null && !row.sealed && row.numbers && !row.isSwitch`, draw `<p data-testid="safety-dial-seal-site-first-<dial>-<country>">` with `admin.safety.dials.sealSiteFirst` beside `followsSite`.
- Other actionless rows today:
  - switch row (`row.isSwitch`): value On/Off (:375); no edit, no seal (:445-447); no line.
  - not numeric (`!row.numbers`): Set/Unset (:373); no action; no line.
  - sealed row, viewer without write: value + sealed limits; page-level `admin.safety.dials.readOnly` (:224).
  - unsealed site row, viewer without seal: Unset; page read-only notice.
- Test DSF-1 (dials-page-states.test.tsx): every row drawn with no action has a reason line or the page's read-only notice; DSF-2 the new line absent for a viewer who may not seal; en and am.

## Item 3 — INC-1610 publish switch while counts load
- `blocked` becomes also true while `stats.isLoading`; the gate line (`lang-public-gate-<code>`) shows the loading words. Failed read: unchanged (FailureNotice + Retry at :195-197; switch as INC-1591).
- Loading words: existing `common.loading` "Loading…" (en-base.ts:51) — no new key. Alternative: new key (Q3).
- Test LPS-1 (languages-page tests): pending → `lang-public-<code>` disabled with "Loading…"; answered with remaining > 0 → disabled with the gate words; answered complete → enabled; failed → as today.
- Census DQL-1 (src/components/shell/disabled-loading.census.test.ts): a JSX `disabled={…}` whose expression reads a name bound from a query hook result's `.data` (or a value derived in the same component from it) and does not read that query's `isLoading`/`isPending`/`data === undefined` guard in the same expression or its derivation. Planted case: a temp tree with a `useX()` query and `disabled={x.data.length === 0}` (hit) and the guarded twin (no hit).
- K2 (sites seen; the census run in the build fixes the exact list): languages-page.tsx:651 (this item); ai-bulk-bar.tsx:261 already guards `countKnown` (no hit); filter-chips.tsx:131 and data-table.tsx:479 read props, not queries (no hit). Any further hit is named in the build report for your filing.

## Item 4 — INC-1612 pseudo generator in flight
- Helper `src/lib/run-limited.ts`: `runLimited<T>(items: readonly T[], limit: number, work: (item: T, index: number) => Promise<void>, signal?: AbortSignal): Promise<void>` — at most `limit` in flight, order of starts kept, rejections propagate after in-flight settle. Test `run-limited.test.ts` (RLM-1 never more than limit in flight; RLM-2 every item once; RLM-3 a rejection stops new starts).
- B1 search: `rg -ln "concurrency|mapLimit|withLimit|pLimit|inFlight" src/lib` → use-settling, load-once, refresh-after-write: none limits concurrency.
- In flight: ESTIMATE 6. 385 s / ~1,900 keys ≈ 0.2 s a call; 6 gives ~65 s, ~105 calls/min, far under 12,000/h for one run (~1,900 calls) and leaves the browser's 6-per-host connections for nothing else heavier. Progress `onProgress(done,total)` after each settle; failed keys named as today.
- Test PSG-1 (use-translations tests): calls overlap up to 6, progress reaches total, a refused key is named.
- Census AWL-1 (src/lib/run-limited.census.test.ts): a `for…of`/`for` body or `.forEach` in src/features|components|lib (not tests, not src/server, src/routes/api) that `await`s a call into a feature service/door inside the loop. No allowlist.
- K2 today:
  - use-translations.ts:368 pseudo generator — moves.
  - categories-page.tsx:790 bulk image generation — could move (each call is an AI image; Q4).
  - screening-page.tsx:656 decideListing — sequential on purpose: "confirmed prefix" retries the undecided suffix.
  - listings-page.tsx:388 moveAdminListing — sequential on purpose: stops at `rateLimited`, step-up rethrow.
  - my-listings-page.tsx:415 runListAction — sequential on purpose: an owed acceptance stops the set.
  - step-photos.tsx:346 photo uploads — sequential on purpose (data cost, order of photos).
  - wizard.tsx:646 loadAttributeOptions — reads, not writes; cached options.
  Moving the four "on purpose" sites would change what the person sees (Q4).

## Browser tests (none edited)
`rg -n "safety-dial-|translations-public|pseudo" e2e`: admin-services.spec.ts:1367,1384,1387,1424 (row, edit action, value ids — unchanged); admin-translations-governance.spec.ts:2202-2257 TR-30 (pseudo-generate, confirm, strings-pseudo-summary/error — unchanged; finishes faster); legal-admin.spec.ts:19 imports PSEUDO_LANG only. TR-30's reds on the switch are what item 3 fixes. No read is altered.

## User cases
- Head: every page title/description identical (PGH-1…8).
- Dials: market row of unsealed dial, sealer sees "Seal the whole site's row first."; non-sealer sees page read-only notice; loading/failed as today (DataTable states).
- Roster: loading → switch off-limits, "Loading…"; answered → as today; failed → FailureNotice + Retry; refused toggle → existing refusal words.
- Generator: confirm → progress bar climbs faster; success summary; refused keys named; failed read of keys → `strings-pseudo-error`.
- New ids free (checked by rg in src/e2e/scripts): DSF-, LPS-, DQL-, RLM-, PSG-, AWL-, PGH-8, `safety-dial-seal-site-first-`. TI-1 run in the build.

## Lists joined
en-admin.ts (one key); user-facing-manifest.txt (your rows); docs/features/admin-safety.md and docs/features/translations (one sentence each); allowlist line 2 removed.

## First download
Item 1 adds `@/lib/fill` to every page's head path (no imports; already on every page through `tv`, so likely 0 new bytes). Items 2-4 are staff pages only: `@/lib/run-limited` on the translations chunk; no public page changes.

## Files
src/lib/page-head.ts, page-head.test.ts; src/i18n/message-values-allowlist.txt; src/features/admin-safety/dials-page.tsx, dials-page-states.test.tsx; src/features/admin/translations/languages-page.tsx + its test, use-translations.ts + its test; src/lib/run-limited.ts, run-limited.test.ts, run-limited.census.test.ts; src/components/shell/disabled-loading.census.test.ts; src/i18n/locales/en-admin.ts; scripts/conformance/user-facing-manifest.txt; docs/features/admin-safety.md, docs/features/translations.md.

## Words
- `admin.safety.dials.sealSiteFirst` — "Seal the whole site's row first." — Dials value cell, market row of an unsealed numeric dial; no value.

## Questions
1. Item 1: replace `fillOne` with `fill` in the test (my proposal) or keep a written-out expected string per head?
2. Item 2: do switch and non-numeric rows need their own line, or does the page notice cover them?
3. Item 3: `common.loading` or a new admin key such as "Reading the counts…"?
4. Item 4: which K2 sites move onto the helper (I propose pseudo + category images only), and the census narrowed to loops whose body has no break/stop rule?
5. Item 4: 6 in flight acceptable?

## Turns
ESTIMATE: one build turn (English), one words turn (Amharic pasted).
