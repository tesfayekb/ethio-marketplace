# Cursor bundle C2b — report
Base: cbb0c1f5b (`dev`) · Final commit: cf78b62c7 · Brief: docs/governance/briefs/cursor-bundle-c2b.md (sha256 90056bd4accfa1338925947df1132905d397f6cabea458a48de33b152a5cd82f); ruling 1: docs/governance/briefs/cursor-bundle-c2b-ruling-1.md (sha256 ddfebc4ab210eeae9dabe09a498efc8e3d8c23f701c57dcc2d0c2408709c8a51)
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on cf78b62

The MAJOR is the browser check not run (§12); the two MINORs are the nine provisional rule-holder lines and the rollback departure (§10, §13).

## 1. Done / not done, by part and step
- STEP 0–3: done earlier (the brief saved, five migration files, the stop report, ruling 1 saved by script).
- Ruling 1: the types patch applied (with `markets`' pool-reset line); file 1's proof corrected in place (INC-1399); file 6 written (INC-1400, DEC-526); STEP 4's lists, codes and words; the stale policy names in comments and docs now name `listings_member_read`, `listing_photos_member_read` and the two `*_public_read` policies that stand.
- Part A: `markets` registry, `market_partition`, `admin_markets`, `admin_set_market`; the storage partition comes from the registry (`src/server/media/market-partition.ts`, `storage.ts`'s registry-shaped `Partition`, the upload route). Guard CF-MARKETS-1…5.
- Part B: `market_row_check` trigger and keys on the seven per-market columns. Guard CF-MARKET-COLUMNS-1…4.
- Part C: the schema-template census. Guard CF-SCHEMA-TEMPLATE-1…3.
- Part D: `is_country_code` / `language_code` replace literals in SQL. Guard CF-SQL-LOCALE-1…2.
- Part E: FK indexes, one read policy per role, `listing_is_public` in its three-argument form (file 6). Guard CF-FK-INDEX-1…5, the last two being ruling 2's: every caller passes exactly `(SELECT public.sold_cutoff())`; the rule's body calls no function.
- Part F: `storage_purges` queue, trigger, backfill, the `storage-purge` job (`src/server/jobs/storage-purge.ts`, registered in `JOB_NAMES` and the route's table), both photo routes onto the queue. Guard CF-STORAGE-DELETE-1…3.
- Part G: file 1's three redeclarations (migrations); the guard `pause-switches.ts` widened (CF-PAUSE-6…9): the census finds every writer of `'screening'`, `GOVERNED.posting` gains `edit_my_listing`, the check sits before the first write (plain or `IF v_… AND` form), `door_refused` holds `paused`, `transition_listing_core` holds its staff refusal.
- E2E: `seedCountry` also inserts the `markets` row (planned, default partition) and removes its country on a failed seed; `destroyCountry` and the reaper need no change (the country delete cascades to the row; checked by reading the key); `e2e/door-refusals.spec.ts` seeds each scoped code through `seedCountry` and destroys it in `afterEach`.
- STEP 5: the gate ran (§5). The browser check by `--grep` did NOT run (§12). STEP 6: one push of `cursor/bundle-c2b` (cf78b62c7), the draft opened ready. STEP 7: this report.
- Not done: nothing the brief names is left, except what needs ethio-staging (§12) and the operator's apply of file 6 (§9).

## 2. Files changed
`git diff --name-only cbb0c1f5b` (72 files):

```
docs/features/ci-guards.md
docs/features/geography.md
docs/features/listings.md
docs/features/media-pipeline.md
docs/features/scheduled-jobs.md
docs/governance/briefs/cursor-bundle-c2b-ruling-1.md
docs/governance/briefs/cursor-bundle-c2b-types.patch
docs/governance/briefs/cursor-bundle-c2b.md
docs/governance/reports/cursor-bundle-c2b.stop-1.md
e2e/door-refusals.spec.ts
e2e/helpers/countries.ts
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/fk-index-allowlist.txt
scripts/conformance/fk-index.test.ts
scripts/conformance/fk-index.ts
scripts/conformance/market-columns.test.ts
scripts/conformance/market-columns.ts
scripts/conformance/market-columns.txt
scripts/conformance/markets-allowlist.txt
scripts/conformance/markets.test.ts
scripts/conformance/markets.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-state.ts
scripts/conformance/schema-template.test.ts
scripts/conformance/schema-template.ts
scripts/conformance/sql-locale-allowlist.txt
scripts/conformance/sql-locale.test.ts
scripts/conformance/sql-locale.ts
scripts/conformance/storage-delete-allowlist.txt
scripts/conformance/storage-delete.test.ts
scripts/conformance/storage-delete.ts
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/manifest.txt
scripts/public-surface-allowlist.txt
src/features/admin-countries/country-refusals.test.tsx
src/features/admin-countries/country-refusals.ts
src/features/admin-monetisation/monetisation-refusals.ts
src/features/my-listings/promote-service.ts
src/features/permissions/door-permissions.generated.ts
src/features/posting/posting-service.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/jobs.ts
src/routes/api/listings/photos.$id.ts
src/routes/api/listings/photos.test.ts
src/routes/api/upload/photo.test.ts
src/routes/api/upload/photo.ts
src/server/jobs/route.ts
src/server/jobs/storage-purge.test.ts
src/server/jobs/storage-purge.ts
src/server/media/links.test.ts
src/server/media/links.ts
src/server/media/market-partition.test.ts
src/server/media/market-partition.ts
src/server/media/purge-queue.test.ts
src/server/media/purge-queue.ts
src/server/media/storage.ts
supabase/migrations/20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql
supabase/migrations/20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql
supabase/migrations/20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql
supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
supabase/migrations/20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql
supabase/migrations/20261129145500_8ba4aab4-3af1-4696-9d7e-d4fb7ff5418f.sql
```
New files (`git diff --diff-filter=A --name-only cbb0c1f5b`, outside the migrations): the ruling, the types patch, the brief, the stop report; `scripts/conformance/{fk-index,market-columns,markets,schema-state,schema-template,sql-locale,storage-delete}.ts`, their tests and allowlists; `src/server/jobs/storage-purge{,.test}.ts`; `src/server/media/{market-partition,purge-queue}{,.test}.ts`.

## 3. Behaviour contract — answer tables before → after
- `POST /api/upload/photo`: before: partition from a fixed list; after: from `market_partition(country)` (cached 60 s); a country that is no market answers 404 `unknownCountry` before any byte is stored (the brief's numbered change; `refusalAt` table: 404). A rolled-back upload queues its orphans (`queueOrphans`) and logs a queue failure; before it deleted the files itself. A replaced photo's old files are no longer deleted by the route: the AFTER DELETE trigger queues them. All other answers as before.
- `DELETE`/remove route `photos.$id.ts`: before: the route deleted files after the door; after: the door `remove_listing_photo` only; the trigger queues; PHT-3 expects `deletes === 0`.
- `storage-purge` job route: new, through the shared job runner (`job_run_claim`, lease, `job_run_finish`); answers counts only.
- `edit_my_listing` (file 1): a review-needing edit refuses `paused:posting` while posting is paused, before its first write, leaving row, revisions and dial counts as they were; an edit needing no review applies as before. `transition_listing_core`: a move into screening is staff's and the service role's (`reviewerOnly:<from>-screening`, `ownListing`); a seller's `transition_listing` into screening is refused. `door_refused`: `paused` counts no dial. Proven in file 1's proof (b), red on the base bodies (stop-1 report).
- The visible-ad rule (file 6): same rows visible; `listing_is_public(status, sold_at, cutoff)` inlined, the cut-off read once per statement.
- `admin_markets()`, `admin_set_market(text, jsonb)`: new doors (codes `badCountryCode`, `unknownCountry`, `badValue:<key>`).
- Every redeclared body keeps its flags, grants and answers (file 3's proof (a) compares the snapshot before and after).

## 4. Censuses
STEP 1's census is in `docs/governance/reports/cursor-bundle-c2b.stop-1.md`. STEP 4 re-read each item against the tree:
- Part G writers of `'screening'` (migration reader over the last declarations, then the new `screeningWriters`): `publish_listing`, `edit_my_listing` (writers, governed); `renew_listing` (governed beside them); `transition_listing_core` writes the status it is given (CF-PAUSE-9 judges it separately). Red on dev `cbb0c1f5b`'s migrations: `scratch/pause-red-base.out` shows the three findings (`edit_my_listing: does not refuse paused:posting`, `door_refused: its gate codes lack paused`, `transition_listing_core: its move into screening holds no staff refusal`); green on this tree.
- Stale policy names: `rg "listings_seller_read|listing_photos_seller_read|listing_locations_owner_read"` over `src docs/features e2e scripts` found `docs/features/media-pipeline.md`, `listings.md`, `src/routes/api/upload/photo.ts`, `src/features/posting/posting-service.ts`, `src/server/media/links.ts`: all five edited; the remaining hits are `docs/tracking`, earlier briefs and reports (records, left as history).
- Per-market writers in `e2e/`: `rg 'from\("(market_settings|package_prices|level_overrides|category_country_exclusions|country_root_order|legal_documents)"\)'` — every scratch country they write for comes from `seedSingleOptionMarket` → `seedCountry` (`e2e/helpers/locations.ts:672`), now with its market row; the rest write the NULL (global) row or real markets that the seed made markets.
- Partition literals: `photo_file_refs` only (ruling 6; its allowlist line).

## 5. Tests
- Ids added: CF-MARKETS-1…5, CF-MARKET-COLUMNS-1…4, CF-SCHEMA-TEMPLATE-1…3, CF-SQL-LOCALE-1…2, CF-FK-INDEX-1…5, CF-STORAGE-DELETE-1…3, CF-PAUSE-6…9; MP-1…3 (market-partition), PQ-1…3 (purge-queue), SPG-1…8 (storage-purge; renamed from SP-n, which e2e/auth-signout.spec.ts holds: TI-1), UPH-10…12 (upload), LK-2 changed (links: "eu" is now a valid partition shape), PHT-3 changed (no deletion), CF-PAUSE-1 changed (four governed doors), `scheduled-jobs.test.ts` registry list gains `storage-purge`.
- Changed shape of assertions, listed: LK-2 (the invalid set is "EU", "a b", undefined; "eu-west" signable); PHT-3 (`deletes === 0`); UPH-10's rate calls `["upload","upload:day"]`; CF-PAUSE-1's governed list; the `unknownCountry` status 404 (route and test).
- Red-first: CF-PAUSE-6…9 each on a planted case in the test; the whole pause guard red on `cbb0c1f5b`'s migrations (§4). Part D and E controls on the base's bodies: `sql-locale-control-base.out`, `fk-index-control-base.out`. File 1's proofs red on the base bodies (stop-1 report).
- Unit totals: `bunx vitest run src` — `Test Files 628 passed (628); Tests 3926 passed (3926)` (this turn's last full run, before the final e2e-helper commit, which no unit test reads); `bunx vitest run scripts --maxWorkers=2` ran twice: the first showed 3 failures (TI-1 duplicate ids, CF-CAST-1 two double casts, VS-1 `purge-queue.ts` reaching the Supabase package), fixed in 3e82afade; CI's Component tests then ran the whole suite green on cf78b62c7.
- `bun run typecheck`: pass (tsc, both projects). `bun run lint`: pass (`--max-warnings 0`).
- `bun run checks` (first run, FAIL: Format check — `docs/features/listings.md`, my edit; fixed, run again whole). Last run: `checks (fast): 25 PASS · 0 FAIL · 795s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)` and the last line `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 1166s`. NOT RUN, named: scope's tree-index steps (they read the Actions API artifacts), actionlint and gitleaks (pinned linux/x64 binaries; this machine is darwin/arm64), every `Install dependencies` (already installed), dependency-audit's two steps (the advisory service is unreachable), e2e-preflight's four steps (it compares migrations with ethio-staging through credentials the script never holds), the six e2e artifact steps, the four promote steps (CI alone promotes), the two Semgrep SARIF steps.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c2b.md --at 06c8e8fc1`: `[check-go] no finding`.
- Browser check: not run (§12). CI's lanes were skipped by the preflight red (§11).
- J-audit (e2e/** changed: `e2e/helpers/countries.ts`, `e2e/door-refusals.spec.ts`): no `.first()`, no `waitForTimeout`, no `.only`, no timeout raised (read by grep over the diff); fixtures are scratch markets made and removed by the harness (J1, J3).

## 6. K2 — siblings that bypass the mechanism
Greps run: `rg "status = 'active'.*sold_cutoff|sold_cutoff\(\)"` over the migrations' last declarations (the census itself); `rg "deleteObject|storage.*remove\("` over `src scripts`; `rg "[A-Z]{2}'|'am'|'en'"` over the last declarations (CF-SQL-LOCALE); the `new RegExp` and `as unknown as` rules over the new files.
- Nine function bodies write the visible-ad rule themselves (not named in the brief; the INC-1388 family), each reading `(SELECT public.sold_cutoff())` once per statement: `count_listing_share`, `count_listing_view`, `feed_index_check`, `feed_index_refresh`, `feed_page`, `my_saved_listings`, `report_listing`, `save_listing`, `seller_feed_page`. Listed in `scripts/conformance/fk-index-allowlist.txt` (until 2026-12-31). Moving them onto `listing_is_public` is a whole redeclaration of nine bodies, its own migration turn.
- `src/features/admin-categories/category-images-service.ts`: a staff browser's `storage.remove(stale)` of a category's superseded image variants in the category-assets bucket (not a photo file): `storage-delete-allowlist.txt`, one line.
- `admin_edit_listing_core`'s comment says the file stays in storage until retention ends; the body is not redeclared (ruling 11); its photo removal now queues through the trigger.
- `storage_purges.bucket` is a column the queue stores, but `deleteObject` (src/server/media/storage.ts) names one bucket: the job honours the partition and key, not another bucket (nothing writes another bucket).
- The 77 tables created before the template's floor lack `created_at`/`updated_at`/the trigger (read from `templateGaps`, a static view of the migrations; not enforced, since the census starts at the floor).

## 7. Allowlists and guards
- Counts (non-comment lines) before → after: `acceptance-doors-allowlist.txt` 121 → 122; `door-rows-allowlist.txt` 9 → 10; `check-doors-allowlist.txt` 41 → 44; `public-surface-allowlist.txt` 246 → 249; new files: `fk-index-allowlist.txt` 9, `markets-allowlist.txt` 1, `sql-locale-allowlist.txt` 8 (permanent), `storage-delete-allowlist.txt` 1, `market-columns.txt` 27 (the class table, one line per column).
- New lines, with reason and until: `admin_set_market(text,jsonb)` acceptance line (writes markets and audit_log; countries:update before its mutations); `listing_is_public` door-rows line (a pure check of a status and a date the caller holds; no row read; DEC-471); `filter-off-helper admin_set_market` (2027-05-31); `grant-without-caller admin_markets()` and `admin_set_market(text,jsonb)` (their caller is Lovable L5's readiness page; 2026-12-31); `public-surface` lines for `listing_is_public`, `admin_markets`, `admin_set_market`; `photo_file_refs` in `markets-allowlist.txt` (ruling 6, DEC-252 as its until); the nine rule-holders (§6, 2026-12-31).
- `market-columns.txt` grammar: the brief's line `table.column | market | residency | reference | reason` read as the file's own grammar; the census reads it as written (its tests plant a missing line, a wrong class and a market column without its trigger).
- Guard self-tests run: every new census has a planted case in its own test and its caller in `wired.test.ts` (blocks for CF-MARKETS-5, CF-MARKET-COLUMNS-4, CF-SCHEMA-TEMPLATE-3, CF-SQL-LOCALE-2, CF-FK-INDEX-5, CF-STORAGE-DELETE-3, CF-PAUSE-9); `check-migrations.sh` OK; the door guard's self-test and static check pass inside `bun run checks`.

## 8. Strings
none new. The words for the new door codes already existed (ruling 1 item 12: no screen change); `bun run i18n:usage` ran inside `bun run checks` (i18n-usage-map PASS: the build's map equals a fresh generation).

## 9. Migrations
db:proof last lines on the final migrations (file 6 in place, file 1 corrected):
- `db:proof PASS — applied 576/576, CLI 2.120.0, cold, 62 s`
- the planted run (a one-file scratch copy that adds a seventh file): `db:proof PASS — applied 577/577, CLI 2.120.0, cold, 59 s`
- the red run of the same plant (`plant-red`): `db:proof FAIL — 20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql failed (server record: stream)` (scratch `plant-red.out`, with `plant-green.out` for the 577/577 line; the scratch directory `/tmp/ethio-scratch/cursor-bundle-c2b/`, the operator's to remove).
- `bash scripts/check-migrations.sh`: OK on the final tree.

| file | sha256 | mark | apply line |
|---|---|---|---|
| 20261129145000_7e9527e2… (file 1, proof corrected) | dbda9a3da32a64449884b93046727a4cfb5c86a765e096b853926078373097fe (was b91fb6fdff789204bbed8e40d626b1f0c0f36bbd8c483405702174908283e939) | 20261129180000 | `apply 7e9527e2 → expect mark 20261129180000` (already applied on ethio-staging; not applied on ethio-prod) |
| 20261129145100_f78f7c0e… (file 2) | f969d38a65aea67baf269428c88748177f65f94e12d52cf9130d666aa14d70e3 | 20261129180100 | `apply f78f7c0e → expect mark 20261129180100` |
| 20261129145200_620e051c… (file 3) | 0df985ab07e902907f1ba7a8992223512c9247512be77318f2ccb4be479da72f | 20261129180200 | `apply 620e051c → expect mark 20261129180200` |
| 20261129145300_d612534a… (file 4) | 3b15df19322ba2488cf2ca518e873b0454afaeac6549bb59ba2cbb2fda8b4e06 | 20261129180300 | `apply d612534a → expect mark 20261129180300` |
| 20261129145400_139b3206… (file 5) | cd196299135401a3069bca2a7f9a8afc394bb68d6875b3c8682129e493ace196 | 20261129180400 | `apply 139b3206 → expect mark 20261129180400` |
| 20261129145500_8ba4aab4… (file 6, new) | 681e2d34ccfeafebccbeead0e91a27bbc3f77aff0b057b5bb4bc53008174d8d0 | 20261130000000 | `apply 8ba4aab4 → expect mark 20261130000000` |

- File 6 holds a DROP (the two-argument `listing_is_public`, which the three-argument form replaces): the operator applies it on ethio-staging from the supervisor's link. It has no `e2e-areas` line (ruling 1 item 2). Its objects: `listing_is_public(text, timestamptz, timestamptz)` (IMMUTABLE, invoker, no SET, no sub-select; grants anon, authenticated, service_role), the six policies and `public_listing`, `sitemap_listing_page`, `sitemap_listing_count` passing `(SELECT public.sold_cutoff())`, and the manifest line of `sold_cutoff()` naming the six policies that call it.
- File-1 comparison (INC-1399, DEC-345): file 1 with its `DO $proof$` blocks and comment lines removed is identical before and after the correction — `diff -q` of the two 441-line extracts (`f1.before.txt`, `f1.after.txt` in the scratch directory) printed no difference; every schema statement, mark and grant is byte-identical.

## 10. Departures
- The rollback of a failed upload now queues its stored files as orphans (`queueOrphans`) and logs a queue failure, where the base's route deleted them itself; the task's "no route deletes a file" law (CF-STORAGE-DELETE-1) requires it. The route's other answers are unchanged.
- The replaced photo's old files are no longer deleted by the upload route; the AFTER DELETE trigger of file 5 queues them.
- The nine rule-holder bodies are allowlisted until 2026-12-31 (a census hit the brief did not anticipate; the operator chose "allowlist and report" when asked).
- Rulings in the turn: ruling 1 (items 1–14 applied as written; item 8's `function_search_path_mutable` is named in §12 and not fixed).
- `origin/dev` moved during the task (the dlg-e12 lane, 4 commits); none of its files is in this lane's file list except `scripts/route-budgets.mjs`, which this lane did not touch; I did not merge.

## 11. CI
- Base: dev `cbb0c1f5b` — `ci-status.md` (the base, read at STEP 1): Conclusion SUCCESS, run 46272071846.
- This pull request's run on cf78b62c7 (https://github.com/tesfayekb/ethio-marketplace/actions/runs/46333079267), `branches/cursor/bundle-c2b/ci-status.md`: Conclusion **FAILURE**, completed 2026-11-30T01:23:36Z, commit cf78b62c7602e6149d7cba3854da9f213405e986 (matches).
- The one red: `E2E preflight (migration parity, staging)` — "STAGING BEHIND: apply 20261129145500_8ba4aab4-3af1-4696-9d7e-d4fb7ff5418f.sql to ethio-staging before E2E can pass". Class (a) of rule 40: file 6's staging apply is pending; not a code finding; no re-run. Because of it `E2E lanes`, the repeat lane and `First-paint bundle budget` were skipped and `E2E (Playwright, ethio-staging)`'s verdict job ran its skipped branch ("pass" in the list, with no lane having run).
- Green on cf78b62c7: Build, typecheck, lint; Component tests (the whole laws suite); Migration linter; i18n map; Hardcoded string scan; Import gate; Listing-write seam; Browse-path guard; Marketplace weight; Dependency audit; Gitleaks; Semgrep; CodeQL and its three Analyze jobs; Scope.
- Earlier red fixed first: CI run 46282311466 on `2aa63b581` (the lists, codes and manifest the migrations need): fixed in 08a1b490e per ruling 1 item 1.

## 12. Limits
- The browser check (rule 00 step 7) did not run: `E2E_*` names are set, but `bun run e2e:local` stopped at the migration preflight (`STAGING BEHIND`, file 6 pending). The test ids it owed: DRF-5 and DRF-6 in `mobile-360` and `desktop-1280` (they now seed scratch markets), and the specs that call `seedCountry`. CI's lanes are the proof once file 6 is applied and the run is repeated.
- The ethio-staging marks, bodies and policies were read by the supervisor; I read none of them.
- `function_search_path_mutable` (the security advisor) will name `is_country_code`, `photo_file_refs` and `listing_is_public`: none holds a `SET search_path` because each inlines and reads no table (ruling 1 item 8). CF-ADVISOR-1 gates `auth_rls_initplan` and `duplicate_index` only.
- The census over the schema is static (the migrations' text): dynamic DDL is seen only through `dynamicKeys`.
- Not run locally: the pinned actionlint, gitleaks (darwin/arm64), the dependency advisory, the staging preflight; CI ran gitleaks and the dependency audit (green).

## 13. Findings
- INC-1388's family: nine function bodies repeat the visible-ad rule (§6); each is a whole-body redeclaration; plan as its own migration turn.
- 77 tables from before the schema template's floor have no `created_at`/`updated_at`/trigger (`templateGaps`, `scripts/conformance/schema-template.ts`); not enforced for old tables; plan a backfill decision.
- `storage_purges.bucket` is stored but `deleteObject` (`src/server/media/storage.ts`) is single-bucket: the column has no reader until a second bucket exists.
- A proof whose path depends on reference rows (INC-1399's class) is common: db:proof's production-shaped pass is lane C3's.
- `e2e/auth-signout.spec.ts` already holds the ids SP-1…SP-8: a test-id prefix is a shared list (TI-1 caught it); the purge tests are `SPG-`.
- The hook that blocks a shell command printing an environment refused a harmless loop (`IFS=: read … <<<`) once during the census; I rewrote the read with the search tool. A hook that refuses on shape alone may mislead the next executor.

## 14. Records
- "INC-1399 (the supervisor's record) — C2b's file 1 proof would refuse on ethio-prod: its edit that needs no review sends no publishing certification while a published global publishing statement applies (read: supabase/migrations/20261019140533_709c3922-984d-4e4d-a62a-a89543f08e83.sql:74), and its after-check expects every real pause switch never changed (read: supabase/migrations/20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql:112). Class: a proof whose path depends on reference rows production holds and the local stack does not (INC-1067's; mechanism: db:proof). Fixed in place in C2b (DEC-345); prevention: lane C3, db:proof's production-shaped pass."
- "INC-1400 (the supervisor's record) — C2b's file 2 made listing_is_public call sold_cutoff() in its inlined body, so the cut-off was evaluated for every sold row a read touched (read: supabase/migrations/20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql:258); measured on ethio-staging, 1,438.8 ms per 20,000 rows against 8.7 ms as one InitPlan. Class: a per-row call where one per statement was intended (mechanism: listing_is_public). Fixed in C2b's file 6 (DEC-526); prevention: scripts/conformance/fk-index.test.ts."
- "DEC-526 (the supervisor, 2026-11-29, under G17; INC-1400) — the visible-ad rule takes its cut-off as an argument: listing_is_public(p_status, p_sold_at, p_cutoff), IMMUTABLE, inlined, and every caller passes (SELECT public.sold_cutoff()), so the rule is written once and the cut-off is read once per statement."
- INC — nine function bodies write the visible-ad rule themselves (`count_listing_share`, `count_listing_view`, `feed_index_check`, `feed_index_refresh`, `feed_page`, `my_saved_listings`, `report_listing`, `save_listing`, `seller_feed_page`), each reading `(SELECT public.sold_cutoff())` once per statement; class: a rule written in more bodies than its one function (mechanism: `listing_is_public`; guard: CF-FK-INDEX-3's allowlist, until 2026-12-31).
- INC — 77 public tables created before the schema template's floor lack `created_at`, `updated_at` or the `update_updated_at_column` trigger; class: a table without the shared template (mechanism: `scripts/conformance/schema-template.ts`).
- register row — `markets` (the market registry, `admin_markets`, `admin_set_market`, `market_partition`) and `market_row_check`: mechanism for "everything that differs by market"; guards CF-MARKETS-1…5, CF-MARKET-COLUMNS-1…4.
- register row — `storage_purges` and the `storage-purge` job: the one deleter of stored photo files; guard CF-STORAGE-DELETE-1…3.
- register row — `listing_is_public(status, sold_at, cutoff)`: the one visible-ad rule; guard CF-FK-INDEX-3…5.
- register row — `is_country_code` and `language_code`: the one place SQL names a country code's shape and the language codes; guard CF-SQL-LOCALE-1…2.
- register row — `schema-state.ts` (the migrations' replayed tables, columns, keys, indexes, policies and triggers) and the schema template; guards CF-SCHEMA-TEMPLATE-1…3, CF-FK-INDEX-1…2.
- register row — the pause guard widened: the posting switch governs every writer of `'screening'`; CF-PAUSE-6…9.
- changelog — Cursor bundle C2b: a market registry (`markets`) every per-market row names, with its readiness reader and staff door; every foreign key has its index and each table one read policy per role; the visible-ad rule is written once and its cut-off read once per statement; a stored photo file never outlives its row (a queue and a job delete it); a seller's ad enters review only through Publish and Edit, both closed by the posting pause, and a pause's refusal costs no dial.
- roadmap — tick the C2b line after the operator applies file 6 on ethio-staging and CI is green; the supervisor writes any new line for the nine rule-holder bodies.
- slip — the browser check did not run locally: ethio-staging lacked file 6 at the time of the check.
