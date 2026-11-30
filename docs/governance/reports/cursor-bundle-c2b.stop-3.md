STOP — cursor-bundle-c2b ruling 3, item 4: PP-25 is red on a third cause that is neither of the ruling's two; fixing it needs `e2e/photo-pipeline.spec.ts`, which the ruling's file list does not name
DONE: items 1, 2 and 3 (commits 16d877a50, bd9f919b1; the ruling saved in b4cff03c3); item 4 run, with the result below; item 5 NOT done (no `bun run checks`, no report addendum, no final push)
LEFT: item 4's PP-25 (both projects) and its sibling PP-8; item 5
CI: Commit f98bf690c (short f98bf69), Conclusion FAILURE, completed 2026-11-30T01:50:32Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46334999439 — lanes 4, 7, 11, 14 and webkit red; the other jobs green (the ruling's run; no run exists yet on the commits below)
FILES (`git diff --name-only f98bf690c`):
```
docs/governance/briefs/cursor-bundle-c2b-ruling-3.md
e2e/admin-categories-lifecycle.spec.ts
e2e/legal-certify.spec.ts
e2e/legal-doors.spec.ts
scripts/conformance/e2e-helpers-allowlist.txt
scripts/conformance/non-null-allowlist.txt
src/routes/api/upload/photo.test.ts
src/routes/api/upload/photo.ts
src/server/listings/own-listing.test.ts
src/server/listings/own-listing.ts
src/test/provider-errors.test.ts
src/test/provider-errors.ts
docs/governance/reports/cursor-bundle-c2b.stop-3.md
```

## What stopped the turn

The owed run by id (item 4: PP-12, PP-25, PW-4, SC-21, PR-50, LG-19, DRF-5, DRF-6, `mobile-360` and `desktop-1280`, 0 retries, `bun run e2e:local`, ethio-staging) ended:

`2 failed` · `14 passed (2.4m)` — the two reds are PP-25 in both projects.

```
PP-25: the old photo's default/<seller>/<listing>/<photo>/cover.webp is still stored
  e2e/photo-pipeline.spec.ts:1573   expect(await objectExists(key), …).toBe(false)   Expected: false, Received: true
```

Cause (read, not guessed): C2b Part F (migration file 5, `listing_photos_files_queue`, AFTER DELETE) moved the deleter of photo files off the routes: `replace_listing_photo` deletes the old row, the trigger queues its files in `storage_purges` (`row_deleted`), and the `storage-purge` job deletes them later (`docs/features/scheduled-jobs.md`, `media-pipeline.md`; report §3 and §10, "A replaced photo's old files are no longer deleted by the upload route"). PP-25 still asserts the old contract, an object gone from storage when the answer returns. The first C2b run never ran this spec (report §12), and PP-25 was red in CI for the 500s before it could reach this line, so nothing had shown it.

Its sibling by definition (census over `e2e/`, `objectExists` and `storage.from(…).list|remove|download` read as assertions): `e2e/photo-pipeline.spec.ts:375` (PP-8, "must be gone from storage" after the delete route) asserts the same old contract and was red in CI run 46334999439 for the 500s as well. Every other `objectExists` line asserts a file that stays (359, 416, 433, 1637). PP-8 is not in this ruling's owed list, so it was not run; it fails by the same cause on the code read.

Rule 20: a spec change the brief did not enumerate is a STOP naming the test and line; the ruling's item 5 limits the files and says "Anything else is a STOP". The tests to change are `e2e/photo-pipeline.spec.ts` PP-8 (line 375) and PP-25 (line 1573).

## The question

What do PP-8 and PP-25 assert in place of "the object is gone when the answer returns"? The two options the code allows:
1. The row's files are in `storage_purges` for this partition and key (a service-client read, reason `row_deleted`), the object still stands until the job runs: the test proves the queue, as PHT-3 does at the route (`deletes === 0`).
2. The test also runs the `storage-purge` job route (the shared job runner, CI's own call) and then asserts the object is gone: this proves the whole path, and needs the job's secret-gated call from the harness, which the lane does not hold (rule 50) unless a harness helper for it exists; none was found.

I recommend 1 (and nothing else changes). I need the ruling, with `e2e/photo-pipeline.spec.ts` added to the file list and PP-8 added to the owed ids.

## Where item 4 stands

- By id (`run-ids.out`): DRF-5, DRF-6, SC-21, LG-19, PP-12, PW-4, PR-50 green in `mobile-360` and `desktop-1280` (14 of 16); PP-25 red in both. `[ssr-error]` count by path in that run: 0 (the count of `[ssr-error]` lines in the output is 0).
- Each changed spec whole and alone (`run-files.out`, `bun run e2e:local -- e2e/legal-doors.spec.ts e2e/legal-certify.spec.ts e2e/admin-categories-lifecycle.spec.ts --project=mobile-360 --project=desktop-1280 --retries=0`): `1 skipped` · `133 passed (10.9m)` · exit 0. The skip is LGC-4 in `mobile-360` (by its own declaration). `[ssr-error]` by path: `/api/admin/categories/import` ×4 (`badHeader` ×2, `wrongFile` ×2, the category-import refusal tests; no other path).
- A first start of the by-id run was killed with the shell that started it after 4 of 16 tests (4 passed); it was not counted, and the run above is a fresh complete run. The orphaned server it left was stopped. The by-id run's first 4 tests passed there too.
- Not run in the browser: PP-8 (above).

## What the three items did

- Item 1 (upload route): the ownership read names `id, status, title, category_id`; after the status check the service client reads `home_country_code` by the listing's id (`listingCountry`, through `ctx.service()`); a failed read answers the route's server error; no row answers `notYourListing` 404. `marketPartitionFor` and `unknownCountry` unchanged and before any dial or byte. Tests in `photo.test.ts`: the caller's mocked client refuses a select naming `home_country_code` with the fixture's `42501`; UPH-13, UPH-14, UPH-15 added (three, the ruling asked for one, see Departures); every existing assertion keeps its text. Red first on `f98bf690c`'s route with the new test file: `Tests  8 failed | 7 passed (15)` (UPH-6, 7, 8, 10, 11 and the three new ones; the five existing ones fail on the base because the caller's mock now refuses the column the base route names, as the real grant does); green after: `Tests  15 passed (15)`.
- Provider fixture: `src/test/provider-errors.ts` gains `42501` — message "permission denied for table listings" (the server log text of run 46334999439, `/api/upload/photo … listing read:`), status 403, source `PostgREST/postgrest v16.4 src/library/PostgREST/Error.hs:591` (`"42501" -> if authed then HTTP.status403 else HTTP.status401`; read at tag v16.4, where line 485 is the entry `PGRST000` already quotes). No `body` is stored for it: I captured the message from CI's server log and the status from the source, and did not capture the body, which no command I may run reads (the throwaway stack answers only through `bun run db:proof`). PEF-7 added. The service-read failure in UPH-15 takes `providerError("PGRST000")`.
- Item 2 (`own-listing.ts`): `OWNER_READABLE_COLUMNS` (the 36 columns of the ruling, compared by script with the ruling's list: equal) and `columnsOutsideGrant`; `ownListing` throws before its read, naming the column. OL-4 (`home_country_code` throws, no read is made), OL-5 (a star, an alias, an embed, an empty list, and `contact_pref`, `pin_lat`, `pin_lng` are outside), OL-6 (reads the four callers' source: `assist.ts`, `background.ts`, `photos.$id.ts` and the upload route each hold one `ownListing` call whose literal column list is inside the set). OL-6 is red on `f98bf690c`'s route (`home_country_code`).
- Item 3 (census, by definition): every writer under `e2e/` of the seven columns of file 4 (`rg` over `from("<table>").insert|upsert|update` for the six tables and `user_roles`, then the door and REST writers: `rest(…)`, `admin_save_market_settings`, `admin_save_legal_draft`, `admin_publish_legal_version`, the UI doors that write exclusions, overrides, markets, rail order):
  - a market on a fresh backend: `ET` and `US` (the migrations' seed, active) and every scratch market `seedCountry` makes (now with its `markets` row);
  - `legal_documents`: `e2e/helpers/legal-scratch.ts:57` (the plain insert; callers pass `null` everywhere except `legal-doors.spec.ts:214` `ET` ✓, `:348` `DE` ✗ LG-3, `:484` `DE` ✗ LG-4, `:603` `DE` ✗ LG-5; `legal-certify.spec.ts:398` `KE` ✗ LG-15, `:397`, `:556`, `:1311` `ET` ✓); `legal-admin.spec.ts` LGA-23 writes nothing by its own assertion;
  - `market_settings`: `my-listings-promote.spec.ts:213`, `my-listings-levels.spec.ts:235`, `admin-monetisation.spec.ts:1443` (scratch markets from `seedSingleOptionMarket` ✓); `reach-rows.ts:66` and `my-listings-levels.spec.ts:442` update other columns (the check fires on the country column only);
  - `package_prices`: `my-listings-promote.spec.ts:242`, `my-listings-levels.spec.ts:265` (scratch ✓), `admin-monetisation.spec.ts:457` (callers pass no country: global ✓), `legal-certify.spec.ts:328` (the ad's country, `ET` ✓);
  - `level_overrides`: `helpers/level-overrides.ts:57` (`null` ✓); the console's override rows in `admin-monetisation.spec.ts` name `market.code` (scratch ✓);
  - `category_country_exclusions`: `admin-categories-lifecycle.spec.ts:171` CT-13 named the first row of `countries` (`limit(1)`, no order: no named country, and its insert's error was never read), changed to `ET` with its error asserted; CT-5 (`admin-categories-console.spec.ts`) and CT-17 choose `ET` in the screen ✓;
  - `country_root_order`: written only through the screen on a scratch market (CO-6 in `admin-countries.spec.ts` seeds it with `seedCountry`) ✓;
  - `user_roles.scope_country`: `door-refusals.spec.ts:61` (seeded by `seedCountry`, earlier in this lane) and `admin-locations.spec.ts:1381` (`first.code` of `twoMarkets`, `seedSingleOptionMarket` ✓); every other `user_roles` insert names `scope_type: "global"`.
  - Changed: `legal-doors.spec.ts` (`scratchMarketCode`, LG-3, LG-4, LG-5; LG-5's home country follows the scratch code; afterEach destroys the scratch markets after the documents, a failure is collected and thrown), `legal-certify.spec.ts` (`scratchMarketCode(s)`, LG-15, its `destroy` removes the markets after `destroyLegalChain`), `admin-categories-lifecycle.spec.ts` (CT-13). `seedLegalDocument` unchanged. No test makes a real country a market or active.
  - Two allowlist counts fell with CT-13 (the rule: counts only fall): `non-null-allowlist.txt:13` 29 → 28, `e2e-helpers-allowlist.txt:36` `drops-error` 15 → 14.

## Gate state at the stop

`bun run typecheck`: pass. `bun run lint`: pass (`--max-warnings 0`). `bunx vitest run scripts --maxWorkers=2`: `Test Files  168 passed (168)`, `Tests  951 passed | 1 skipped (952)` (the first run after the edits showed three reds, all this turn's and fixed in the commits above: CF-NN-1 and CF-HELPERS stale counts from CT-13, CF-PROVERR-1 on UPH-15's invented `"boom"`). `bunx vitest run src --maxWorkers=2`: `Test Files  628 passed (628)`, `Tests  3933 passed (3933)`. `bun run checks`: NOT RUN (the tree is not final: PP-8 and PP-25 are still to change). The self-review (`80-review.mdc`) and the report addendum: not done, for the same reason.

## Departures (so far)

- Three new route tests (UPH-13, UPH-14, UPH-15) where the ruling says one: UPH-14 is the ruled one ("a listing that is not the caller's is refused before the service reads anything"); UPH-13 proves the caller's select names no column outside the grant and the country is read by the service by id; UPH-15 proves the two branches the ruling words (a failed read is the server error; no row is `notYourListing`). Say if they are to go.
- CT-13 (`admin-categories-lifecycle.spec.ts`) changed: the census found a writer of a checked column that names no country (`limit(1)`); the change names `ET` and reads the insert's error. Whole file run: green.
- `e2e/photo-pipeline.spec.ts` not changed (this STOP).

## Limits

- No body was captured for the `42501` fixture entry (above).
- PP-8 not run in the browser.
- The runs are on ethio-staging (file 6 applied, as the ruling states); I read none of its marks or bodies.

## Records (for the report's addendum, word for word, no numbers)

- "INC-1405 (the supervisor's record) — C2b's upload route named home_country_code in its ownership read made as the caller, and every photo upload answered 500 on CI's temporary backends: the server log's `listing read: permission denied for table listings` (run 46334999439; photo-pipeline, post-wizard-category, legal-certify, admin-screening and posting-routes). Cause: listings is granted to the browser roles column by column and home_country_code is outside the grant (read: src/routes/api/upload/photo.ts:180; read: supabase/migrations/20261003215007_b9aa66a4-fa1e-4ef5-910b-31bbfc65b211.sql:188); the route's unit tests answer from a mocked client, which knows no grant. Class: a read made as the caller names a column outside the role's column grant (INC-537's class, its second time; mechanism: ownListing). Fixed in C2b ruling 3 item 1; prevention: item 2 — ownListing refuses a column outside the owner-readable set, in the unit run."
- "INC-1406 (the supervisor's record) — C2b's row check on the per-market columns refuses the legal specs' seeds on a fresh backend: LG-3, LG-4, LG-5 and LG-15 seed a legal document for a country that is no market there, and the insert answers badValue:country (read: e2e/helpers/legal-scratch.ts:57; read: e2e/legal-doors.spec.ts:90; read: e2e/legal-certify.spec.ts:116). Cause: the lane's census of browser-test writers read seedCountry's callers, not every writer of the checked columns. Class: a new row check without the census of every test writer of the checked columns. Fixed in C2b ruling 3 item 3; prevention: the lanes on temporary backends, which found it, and the owed run by id before a final report (S888)."
- register row — `OWNER_READABLE_COLUMNS` and `columnsOutsideGrant` (`src/server/listings/own-listing.ts`): the columns a seller's own read of `listings` may name, the columns `authenticated` holds; `ownListing` refuses any other before it reads; guard OL-4…OL-6 (`src/server/listings/own-listing.test.ts`, which reads the four callers' column lists).
- INC — a sibling of INC-1406's class, found by the owed run: C2b Part F moved every photo file's deletion to a queue and a job, and the browser specs PP-8 (`e2e/photo-pipeline.spec.ts:375`) and PP-25 (`:1573`) still assert an object gone when the answer returns; the lane's first run never ran them. Class: a changed contract without the census of every test that asserts the old one (mechanism: `storage_purges` and the `storage-purge` job).
- slip — the by-id browser run owed since the first C2b report ran only at ruling 3; it found PP-25's third cause.
