# Cursor bundle C2b — report
Base: cbb0c1f5b (`dev`) · Final commit: cf78b62c7 · Brief: docs/governance/briefs/cursor-bundle-c2b.md (sha256 90056bd4accfa1338925947df1132905d397f6cabea458a48de33b152a5cd82f); ruling 1: docs/governance/briefs/cursor-bundle-c2b-ruling-1.md (sha256 ddfebc4ab210eeae9dabe09a498efc8e3d8c23f701c57dcc2d0c2408709c8a51)
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on cf78b62

Addendum (rulings 3 and 4, at the end of this file; base f98bf690c, final code commit af9a13a19): it supersedes §5's "Browser check: not run", §10, §11 and §12 where it says so. Briefs: docs/governance/briefs/cursor-bundle-c2b-ruling-3.md (sha256 2b5fcdb10f674d8d49605e2839909449ff14d8c85018523ec93309fd16bb26c6), docs/governance/briefs/cursor-bundle-c2b-ruling-4.md (sha256 0bfa6187c3580caa67bbbb173e4661b257a7891f45fad680c1bcda309cdd0c52).
Review (addendum): READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on af9a13a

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

---

# Addendum — rulings 3 and 4 (cursor-bundle-c2b, base f98bf690c)

Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on af9a13a

The three MINORs are in §A13 (a spec-local helper, what PP-8 and PP-25 now prove, a stale doc line fixed).

## A1. Done / not done
- Ruling 3 item 1 (upload route): the ownership read names `id, status, title, category_id`; after the status check `listingCountry` reads `home_country_code` through `ctx.service()` by the listing's id; a failed read answers `serverError`, no row answers 404 `listingId`/`notYourListing`; `marketPartitionFor` and `unknownCountry` stay as built, before any dial or byte. The caller's mocked client in `photo.test.ts` refuses a select naming `home_country_code` with the provider fixture's `42501`.
- Ruling 3 item 2 (`own-listing.ts`): `OWNER_READABLE_COLUMNS` (36 columns, compared with the ruling's list by script: equal), `columnsOutsideGrant`; `ownListing` throws before its read, naming the column.
- Ruling 3 item 3 (the legal specs' country): LG-3, LG-4, LG-5 and LG-15 seed a scratch market through `seedCountry` and destroy it in `afterEach` after its documents; CT-13 names `ET`. Census in A4.
- Ruling 4 item 1: the diff of ruling 4 applied by script (`git apply`) to `e2e/photo-pipeline.spec.ts`; sha256 of the file after: `f2d1898ca013765e708f921d628b5d102899d71b69bc99915184a0f7977d3d2f` (the ruling's value: equal). PP-8 and PP-25 read the deletion queue through the spec-local `queuedOrGone`.
- Ruling 4 item 2 and ruling 3 item 4: the owed browser run, A5.
- Ruling 3 item 5 / ruling 4 item 3: `bun run checks` once on the final code tree (A5), this addendum, one push, #137 out of draft. No migration, no new string, no package change.
- Not done: nothing the rulings name is left.

## A2. Files changed
`git diff --name-only f98bf690c` (16 files):
```
docs/features/routes.md
docs/governance/briefs/cursor-bundle-c2b-ruling-3.md
docs/governance/briefs/cursor-bundle-c2b-ruling-4.md
docs/governance/reports/cursor-bundle-c2b.stop-3.md
e2e/admin-categories-lifecycle.spec.ts
e2e/legal-certify.spec.ts
e2e/legal-doors.spec.ts
e2e/photo-pipeline.spec.ts
scripts/conformance/e2e-helpers-allowlist.txt
scripts/conformance/non-null-allowlist.txt
src/routes/api/upload/photo.test.ts
src/routes/api/upload/photo.ts
src/server/listings/own-listing.test.ts
src/server/listings/own-listing.ts
src/test/provider-errors.test.ts
src/test/provider-errors.ts
```
This report is the seventeenth file. New files: the two rulings and `cursor-bundle-c2b.stop-3.md`. `docs/features/routes.md` is the standing allowance (`ownListing`'s column set, the upload route's service country read, and photos.$id's and the upload route's storage line, which still said the route deleted files after the door: C2b's own omission).

## A3. Behaviour contract
- `POST /api/upload/photo`: before (f98bf690c): the caller's read named `home_country_code`, which the browser roles may not select, so every call answered 500 `listing read: permission denied for table listings` on a backend where the grant holds. After: the caller's read names `id, status, title, category_id`; the order is unchanged (caller → dials → ownership → status → the ad's market → …); the one new step is the service client's read of the country by the id the caller's read answered; a failed read is 500, no row is 404 `listingId`/`notYourListing` (as an absent listing). Every other answer is as before.
- `ownListing(supabase, userId, listingId, columns)`: before: any column list; after: throws `ownListing: "<column>" is outside the owner-readable columns of listings` before any read, on a column outside `OWNER_READABLE_COLUMNS`. The four callers' lists are inside the set (OL-6).
- No other route, door or screen changed.

## A4. Censuses
- Ruling 3 item 3, writers under `e2e/` of the seven columns file 4 checks (rg over `from("<table>").insert|upsert|update`, then door and REST writers); the whole census is in `docs/governance/reports/cursor-bundle-c2b.stop-3.md` ("Item 3"). Summary: a market on a fresh backend is `ET`, `US` and every scratch market `seedCountry` makes. Writers whose country is no market there: `legal-doors.spec.ts` LG-3 (`DE`), LG-4 (`DE`), LG-5 (`DE`), `legal-certify.spec.ts` LG-15 (`KE`): changed to scratch markets. CT-13 (`admin-categories-lifecycle.spec.ts`) named the first row of `countries` with no order: changed to `ET` with its insert's error read. All other writers name `null`, `ET` or a scratch market.
- Ruling 4's census, `rg -n "objectExists\(|objectsUnder|purgeListingObjects|storage\.from" e2e/`: the deleted-file assertions are PP-8 and PP-25, both changed; `photo-pipeline.spec.ts` lines 359, 416, 433 and 1637 assert files that stay (read, unchanged).

## A5. Tests
- Ids added: UPH-13, UPH-14, UPH-15 (`src/routes/api/upload/photo.test.ts`), OL-4, OL-5, OL-6 (`own-listing.test.ts`), PEF-7 (`src/test/provider-errors.test.ts`). Ids checked unique by TI-1 (`scripts/test-ids.test.ts`; OL-3 belongs to `one-line.test.ts`, so these start at OL-4). Changed shape: the route test's caller mock (it refuses a select that names `home_country_code`, and the listing row no longer carries the country; the service client's `from(...).select(...)` is mocked); UPH-6, 7, 8, 10, 11 keep their assertions' text (their setup moves the country from the caller's row to the service read). PP-8 and PP-25: one assertion each (ruling 4's diff).
- Red-first: with `f98bf690c`'s route and the new test file, `Tests  8 failed | 7 passed (15)` (UPH-6, 7, 8, 10, 11, 13, 14, 15); green after, `Tests  15 passed (15)`. OL-6 red on the base route (`home_country_code`). PP-25 red on the tree before ruling 4's edit, in both projects (stop 3's failure body: `the old photo's …/cover.webp is still stored`), green after.
- `bun run typecheck`: pass. `bun run lint`: pass. `bunx vitest run scripts --maxWorkers=2`: `Test Files  168 passed (168)`, `Tests  951 passed | 1 skipped (952)`. `bunx vitest run src --maxWorkers=2`: `Test Files  628 passed (628)`, `Tests  3933 passed (3933)`.
- `bun run checks` on the final code tree (before the docs-only edit of `routes.md` and this addendum, prettier-checked alone): fast line `checks (fast): 25 PASS · 0 FAIL · 762s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 849s`. NOT RUN, named: scope's two tree-index steps (Actions API artifacts), actionlint and gitleaks (pinned linux/x64 binaries; this machine is darwin/arm64), every `Install dependencies` (already installed), dependency-audit's audit (the advisory service is unreachable), e2e-preflight's four steps (staging credentials the script never holds), the six e2e artifact and verdict steps, the four promote steps (CI alone promotes), the two Semgrep SARIF steps.
- Browser runs (`bun run e2e:local`, ethio-staging with file 6 applied, `mobile-360` and `desktop-1280`, 0 retries, 2 workers):
  - by id, `PP-8|PP-12|PP-25|PW-4|SC-21|PR-50|LG-19|DRF-5|DRF-6`: `18 passed (2.7m)`, exit 0; `[ssr-error]` lines: 0.
  - `e2e/photo-pipeline.spec.ts` whole and alone: `1 skipped`, `69 passed (7.9m)`, exit 0; `[ssr-error]` lines: 0.
  - `e2e/legal-doors.spec.ts`, `e2e/legal-certify.spec.ts`, `e2e/admin-categories-lifecycle.spec.ts` whole (ruling 3, ran before ruling 4; no later edit touched them): `1 skipped`, `133 passed (10.9m)`, exit 0; `[ssr-error]` by path: `/api/admin/categories/import` ×4 (`badHeader` ×2, `wrongFile` ×2: the category-import refusal tests; no other path). The skip is LGC-4 in `mobile-360`, by its own declaration.
  - Ruling 3's first by-id run (before ruling 4): 14 passed, 2 failed (PP-25 in both projects); a first start of that run was killed with the shell that started it after 4 of 16 tests and was not counted.
- J-audit (e2e/** changed: `legal-doors`, `legal-certify`, `admin-categories-lifecycle`, `photo-pipeline`): no `.first()`, no `waitForTimeout`, no `.only`, no timeout raised (read over the diff); scratch markets are made through `seedCountry` and removed in `afterEach` by `destroyCountry`, which throws on failure (J1, J3); CT-13's exclusion row names a scratch category and goes with it; no real country is given a market row or made active.

## A6. K2 — siblings
- Greps run: `rg -n "home_country_code" src/routes src/server` (non-test): the upload route's service read and comments, `identity.ts:199` (a door argument, not a table read); no other read as the caller names it. Ruling 3's own census (every read in `src/` of a table granted column by column names only granted columns) is the supervisor's and was not repeated.
- `e2e/helpers/photos.ts:331` `objectExists` and the spec-local `queuedOrGone` (`photo-pipeline.spec.ts`, ruling 4's diff) are two helpers for a stored file's state in `e2e/`; one is the other's reader. Left as ruled.

## A7. Allowlists and guards
- `scripts/conformance/non-null-allowlist.txt:13` (`e2e/admin-categories-lifecycle.spec.ts`) 29 → 28; `scripts/conformance/e2e-helpers-allowlist.txt:36` (the same file's `drops-error`) 15 → 14. Both only fell (CT-13). No line added; CF-PROVERR-1 needed none (the fixture entry carries the mocked errors).
- Guards run: CF-NN-1, CF-HELPERS, CF-PROVERR-1, TI-1 (inside the laws run above, green).

## A8. Strings
none new (the rulings say no new string; `bun run i18n:usage` ran inside `bun run checks`, i18n-usage-map PASS).

## A9. Migrations
none. Ruling 3 and ruling 4 write none; file 6's apply on ethio-staging is the supervisor's, read by them (mark `20261130000000`).

## A10. Departures
- UPH-13, UPH-14, UPH-15 where ruling 3 asked for one test: UPH-14 is the ruled one; the ruling keeps all three (ruling 4 decision 3).
- CT-13 changed (names `ET`, reads the insert's error) and its two allowlist counts lowered: kept by ruling 4 decision 3.
- `e2e/photo-pipeline.spec.ts` changed by ruling 4's exact diff (PP-8, PP-25; the file joined the list by ruling 4 decision 2).
- The fixture entry `42501` carries no `body`: the response body was not captured (no command I may run reads it); its message is CI's server-log text of run 46334999439 and its source line is the PostgREST file at tag v16.4 (`Error.hs:591`).
- Rulings in the turn: ruling 3 (items 1–5), ruling 4 (items 1–3, decisions 1–3). A STOP (stop 3) between them: `docs/governance/reports/cursor-bundle-c2b.stop-3.md`.

## A11. CI
- Base: `branches/cursor/bundle-c2b/ci-status.md` read at the start of this turn: commit `f98bf690cc4ec4cb67b23677c061743225c57702`, Conclusion FAILURE, completed 2026-11-30T01:50:32Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46334999439; its reds (lanes 4, 7, 11, 14 and webkit) are INC-1405 and INC-1406, fixed here, and PP-25's third cause (ruling 4).
- This pull request's run on b9db2d432 (the addendum's commit, code tree of af9a13a19): https://github.com/tesfayekb/ethio-marketplace/actions/runs/46349327808, `branches/cursor/bundle-c2b/ci-status.md`: Conclusion **SUCCESS**, completed 2026-11-30T04:07:02Z, commit b9db2d432ef794694eef245df54c32bfb00146a7 (matches). Every job green, among them Build/typecheck/lint, Component tests, the 16 numbered lanes plus smoke, email, webkit and repeat on temporary Supabase (the lanes that were red on f98bf690c: 4, 7, 11, 14 and webkit), the E2E preflight, the bundle budget, Gitleaks, Semgrep and CodeQL. No red in this run, so no re-run.

## A12. Limits
- The browser runs are on ethio-staging, not on CI's temporary backend (where INC-1405 and INC-1406 showed): CI's lanes are the proof there. The legal specs seed scratch markets the same way on both.
- PP-8 and PP-25 now prove that a deleted photo's file is queued (reason `row_deleted`) or already deleted, not that the job deleted it: the deletion by the job is proven by SPG-1…8 (unit) only; no browser test runs the job.
- No `body` for the `42501` entry (A10); the status 403 is read from the source, not captured from a response.
- Not run locally: the pinned actionlint, gitleaks, the dependency advisory and the staging preflight (named in A5).
- The ethio-staging marks, bodies and policies were read by the supervisor; I read none of them.

## A13. Findings
- MINOR: `queuedOrGone` is spec-local while `objectExists` lives in `e2e/helpers/photos.ts` (ruled diff; A6).
- MINOR: PP-8 and PP-25 no longer prove a stored file's removal in a browser (A12): the one test of the job's deletion is a unit test.
- MINOR: `docs/features/routes.md` still said that photos.$id deleted storage after the door: fixed in this change (A2), a C2b omission.
- OL-6 reads the callers' source with a regular expression for one literal column list per caller: a caller that builds its list as a variable fails the test loudly (it asserts exactly one match), so the next caller to do so extends the test.
- Class of this turn's reds: a changed contract without the census of every test and every read that depended on it (INC-1405 the grant, INC-1406 the writers, the PP-8/PP-25 INC below).

## A14. Records
- "INC-1405 (the supervisor's record) — C2b's upload route named home_country_code in its ownership read made as the caller, and every photo upload answered 500 on CI's temporary backends: the server log's `listing read: permission denied for table listings` (run 46334999439; photo-pipeline, post-wizard-category, legal-certify, admin-screening and posting-routes). Cause: listings is granted to the browser roles column by column and home_country_code is outside the grant (read: src/routes/api/upload/photo.ts:180; read: supabase/migrations/20261003215007_b9aa66a4-fa1e-4ef5-910b-31bbfc65b211.sql:188); the route's unit tests answer from a mocked client, which knows no grant. Class: a read made as the caller names a column outside the role's column grant (INC-537's class, its second time; mechanism: ownListing). Fixed in C2b ruling 3 item 1; prevention: item 2 — ownListing refuses a column outside the owner-readable set, in the unit run."
- "INC-1406 (the supervisor's record) — C2b's row check on the per-market columns refuses the legal specs' seeds on a fresh backend: LG-3, LG-4, LG-5 and LG-15 seed a legal document for a country that is no market there, and the insert answers badValue:country (read: e2e/helpers/legal-scratch.ts:57; read: e2e/legal-doors.spec.ts:90; read: e2e/legal-certify.spec.ts:116). Cause: the lane's census of browser-test writers read seedCountry's callers, not every writer of the checked columns. Class: a new row check without the census of every test writer of the checked columns. Fixed in C2b ruling 3 item 3; prevention: the lanes on temporary backends, which found it, and the owed run by id before a final report (S888)."
- "S891 (the supervisor's record, ruling 4) — ruling 3's owed list and file list were drawn from the two causes CI's run had shown; C2b's own report already said \"a replaced photo's old files are no longer deleted by the upload route\", and the e2e tests that assert the old deletion were not grepped. Class: a behaviour change whose report names it, without the census of every browser assertion of the old behaviour (S875's class)."
- register row — `OWNER_READABLE_COLUMNS` and `columnsOutsideGrant` (`src/server/listings/own-listing.ts`): the columns a seller's own read of `listings` may name, the columns `authenticated` holds; `ownListing` refuses any other before it reads; guard OL-4…OL-6 (`src/server/listings/own-listing.test.ts`, which reads the four callers' column lists).
- INC — C2b Part F moved every photo file's deletion to a queue and a job, and the browser specs PP-8 (`e2e/photo-pipeline.spec.ts`) and PP-25 asserted an object gone when the answer returns (red on ruling 3's owed run; changed by ruling 4 to read the queue); class: a changed contract without the census of every test that asserts the old one (mechanism: `storage_purges` and the `storage-purge` job).
- changelog — C2b follow-up: a seller's own read of a listing names only the columns the browser roles may select, and the photo upload reads the ad's country as the service; the legal specs seed their country documents for scratch markets; the photo specs read the deletion queue.
- roadmap — unchanged from the first report's line (tick after file 6 is applied on ethio-staging and CI is green).
- slip — the by-id browser run owed since the first C2b report ran at ruling 3 and ruling 4; it found PP-25's third cause.
