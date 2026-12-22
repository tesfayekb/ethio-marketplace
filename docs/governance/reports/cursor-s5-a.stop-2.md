MIGRATION — cursor-s5-a part A: rates and units, the filter order, the answers table and the find readers

DONE: STEPS 0 to 3 (the STEP 1 census, the eleven migration files, contract 9's lists, CF-SQLC-3)
LEFT: STEPS 4 to 8 (the types patch and contract 13's two patches, the routes and their guards, contract 14, the bench and its judge, the browser tests, the gate, the report)
CI: the last commit CI ran on this branch, `47f6aa0c1`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `47f6aa0c14dcd7310617f4cd9c037f3d98465ac8` (short `47f6aa0`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T14:05:17Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51073167159
```

`origin/dev` is still the base, `4c9cb1231`.

FILES:

```
docs/features/attributes.md
docs/features/feed-engine.md
docs/features/imports.md
docs/governance/briefs/cursor-s5-a-ruling-1.md
docs/governance/briefs/cursor-s5-a.md
docs/governance/reports/cursor-s5-a.stop-1.md
docs/governance/reports/cursor-s5-a.stop-2.md
e2e/feed-index.spec.ts
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/check-migrations.sh
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-template-allowlist.txt
scripts/conformance/schema-template.ts
scripts/conformance/shared-value-tables.txt
scripts/conformance/sql-locale-allowlist.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/fixtures/bad-declared-door-example.sql
scripts/fixtures/good-declared-door-example.sql
scripts/public-surface-allowlist.txt
scripts/security-lints-baseline.json
scripts/security-lints.test.ts
src/features/permissions/door-permissions.generated.ts
src/lib/door-codes.generated.ts
src/lib/reader-failure.ts
supabase/migrations/20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql
supabase/migrations/20261222150100_b742f8cc-c8a0-48c1-b129-0a63371499fd.sql
supabase/migrations/20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql
supabase/migrations/20261222150300_25f6ddfc-7bac-42ca-85cf-4a9187265a56.sql
supabase/migrations/20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql
supabase/migrations/20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql
supabase/migrations/20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql
supabase/migrations/20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql
supabase/migrations/20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql
supabase/migrations/20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql
supabase/migrations/20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql
```

Review: READY · 0 BLOCKER · 3 MAJOR · 2 MINOR · on f542b83 · tree 9ca22e603f6c2a2af9133e402fa16ed067bba3e5

**Three open MAJOR findings need a ruling before the apply** (items 1 to 3 under "For the supervisor").

## The apply lines, in this order

`apply 4b901512 → expect mark 20261222180000`
`apply b742f8cc → expect mark 20261222180100`
`apply 078759d5 → expect mark 20261222180200`
`apply 25f6ddfc → expect mark 20261222180300`
`apply f2b5a340 → expect mark 20261222180400`
`apply 815d953a → expect mark 20261222180500`
`apply 9e6d9d4e → expect mark 20261222180600`
`apply 1fc57625 → expect mark 20261222180700`
`apply 7cea8c0d → expect mark 20261222180800`
`apply 0443d16a → expect mark 20261222180900`
`apply 634ae7cc → expect mark 20261222181000`

Committed at 15:49 UTC on 22 December (`22dc67c72`); the review's fixes at 16:29 UTC (`f542b83`), which moved
every mark to the 18:00 hour. The brief's three files are eleven, split by concern because of
their size (rule 30). Each file's pre-check needs the mark of the file before it, and reads the live md5 of each body
it redeclares. Each proof runs on scratch rows under a sentinel rollback.

Function md5s below are `md5(replace(prosrc, chr(13), ''))`.

### 1. `20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql` — mark 20261222180000

sha256 `eda0bd31746abecba6276a47e2a45095c96ec7e0b99c08f63c6cfd60ed40f7d4`

- Tables `fx_rates`, `fx_hand_rates`, `fx_applied`, `find_refresh_queue`, `unit_conversions`; job `fx-apply`.
- `fx_reference` 61642d511c4e41c7243736ff5af9a6d1, `fx_rate` c41451bde09999838fe9b96bdf29ff9f,
  `fx_day` 513a1b5f4582632733e942a5da387a61, `fx_convert` 57e6d7bf92db885d7a79fd335cff9ee6,
  `find_cmp_price` eddce9d424d3852c3f85f0ec207c2882, `fx_store` a59ea9c7ef0a9c8cd39053a501c7c2f2,
  `fx_used_currencies` c2e4ba1718d1c9b665a6499adc352b9d, `fx_apply` 6fbaa4fd19aa1a92b7531fb2eebe2f95,
  `admin_fx_rates` 682667cac193166578fad62648613fb4, `admin_fx_hand_set` b8eeebb117f85e4b7fe6f32eb52c1daa,
  `admin_fx_hand_clear` b114bdc8bc136231bba3599772160c98, `fx_table` 38ba91b892e24af5d74f2986e16aba88.
- Proofs (a) to (j): born closed; hand rate over service rate and back; the 30% refusal; comparison prices; apply
  and queue; a removed rate; a signed-out and a member caller; the table and audit rows.

### 2. `20261222150100_b742f8cc-c8a0-48c1-b129-0a63371499fd.sql` — mark 20261222180100

sha256 `ff1d3e179b4eb94ab77633969655b51c5bd796d2e0a8e6d7a2e5008da464e56c`

- Column `category_attribute_links.filter_rank`.
- `attr_export_payload` b5055ed0f321c16d56606d9b7136f995, `security_lints` 13ba9a63064fa4ceed6af4fb4ea03bb8.
- Proofs (a) to (c): bodies and grants; the export's cell; the new lint.

### 3. `20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql` — mark 20261222180200

sha256 `61ecafcab612e76c93192c9e5c441cf7724c566182680097debdc16e7fbd3331`

- `attr_import_plan` 10f663c0c9109c5cba45daec68c40c10 and `admin_commit_attribute_import`
  ada7f6c2df53aac853e52dac9ef53654, both by computed insertion into the md5-checked live bodies.
- Proofs (a) to (d): bodies and grants; refusals; the planned steps; the export round trip.

### 4. `20261222150300_25f6ddfc-7bac-42ca-85cf-4a9187265a56.sql` — mark 20261222180300

sha256 `147ac2b63c3cc6d9243c07ce01a6ab1c7cb1311c4c57cc5ad56d2d706e889b5f`

- Tables `listing_facets`, `facet_sizes`; `feed_index.cmp_price` with two indexes; the backfill.
- `listing_facets_expected` 490ba4ae6a781c719051bf5308f758df, `listing_facets_refresh`
  5d7acd7ae7e1b6617c6cae06ecdfbd38, `listing_find_refresh` 2de45aeec80678e6b23fbcef489b5bf1, `feed_index_refresh`
  7ea60550ba7de5af0a4409399ca8feb5.
- Proofs (a) to (c): born closed; a live ad's rows; hidden ads hold none.

### 5. `20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql` — mark 20261222180400

sha256 `cfd79688c994b2dc9d508d357c45e36030f4c34c4bb9512e9a157ef8ed3efede`

- Triggers `listing_facets_on_edit` and `listing_facets_on_photo_insert`, `_update`, `_delete`.
- `feed_index_on_listing_insert` 97512a6dd1cfe15a2058cd2b87544e08, `…_on_listing_update`
  61c2a548fe78f067dc1fd5d4723c6fe1, `…_on_place_insert` 6e2816ec1fdc9b91d8c68c0e0e3840ab, `…_on_place_delete`
  c3569cb3aff4f5ab91ee80a12a9515af, `…_on_place_update` f432245eac16d2be853c17230275f3dd, `feed_reindex_sweep`
  13b852477820c9550f2250a130ea7d11, `listing_facets_on_edit` bdd9cb92cb485cab805ca2d5aa526711,
  `…_on_photo_insert` a780ad1681b2715f24f8866b21292abf, `…_on_photo_update` 1387e245822705a1bed3b81e1610990c,
  `…_on_photo_delete` 1fabf3b6e778c17ef027fead6a63cd2a.
- Proofs (a) to (f): bodies; live and hidden ads; an answer edit, a price edit and a photo change each refresh.

### 6. `20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql` — mark 20261222180500

sha256 `6f026beccccec5d6cf562ca7c4340ae2b2483335f78c2811271842159b75631b`

- Jobs `find-refresh` (every minute) and `facet-sizes` (every 15 minutes).
- `find_facets_off` 888d60c6c573c67cfffe71f5070aab8d, `feed_find_repair` f4ed126f32367ccb96657a4e23b95d61,
  `feed_index_check` b762bb48eccd3c6c4bbfc5547f5f3a40, `feed_index_check_sweep` 3f62cb057d62b0e15c1766138193ee50,
  `find_refresh_run` 2e8ddd42657c11380d1db92ee12dd1c6, `facet_sizes_rebuild` 1f4733002d607ee10e5ada1ae6d098fe.
- Proofs (a), (g), (h), (i): bodies; check and repair; the queue run; the sizes.

### 7. `20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql` — mark 20261222180600

sha256 `5bc3254c83145d7be8d41ec1c6f28094c9c0ba5ea3546e37abe7e1ab74fcadbb`

- `find_links` cdf8e503b67bf31a5bbe11a9a40d9a62, `find_normalise` 0fe1e2ad7926a2186953fb21fc4a07a2, `find_passes`
  e22b6c16bbfe860d74ca51da50e1067e.
- Proofs (a) to (d): grants; descriptions; refusals; which ads pass.

### 8. `20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql` — mark 20261222180700

sha256 `e7cfdb2152d3eaf33db4f80d0b86e9198f6f8aaf983bf5e68b5ee79fd7999ed0`

- `find_ids` 5866e0d5dd8e1c1b735703ac9895cf52.
- Proofs (a), (e), (f): grants; every order; the bounded walks, on tiny bounds inside the rolled-back block.

### 9. `20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql` — mark 20261222180800

sha256 `e94d6714a25e515166e6170fa7a5939e2247945232d281adb17130cb901c2ca8`

- `listing_cards` 270b19dd496eb19228f8a0d683beddfd, `find_filters` ad187d7ddf47f06102d374845f352422,
  `door_refusal_status` e56f8d74850a4a5343230f5d4052ebfa (`noRate` 409).
- Proofs (a), (b), (e): grants; the cards equal the feed's; the panel.

### 10. `20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql` — mark 20261222180900

sha256 `d1d552df5a44976acae0074f17743de8e01accdaf1b6c302a675995ef537a888`

- `find_scope` c6c8868750668557c34e8824b423e244, `find_page` 644a68c45ce9ddff8fb2a9f1ee6b6aef, `find_count`
  0e6e87bbb522da71d279778dc8316888.
- Proofs (a), (c) to (f): grants; pages; counts; refusals; past the bounds the count is NULL.

### 11. `20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql` — mark 20261222181000

sha256 `1cb690a19d7da9f11a98dec91d048230bfe04774310cbdf3eb6a3f911797f3bf`

- `feed_page` df49d6eb0eda073a9f200f21c3b183a4, `seller_feed_page` eab9ffa1d46ba10ed8e29d5aaab51b1f (live md5s
  85759c34c4800fea984a01a67a7e15ce and e08eb59e81bdc6f767f52721666ef493 pre-checked).
- Proofs (a) to (d): bodies and grants; each page equals `find_page` with nothing asked; the seller's order, cursor
  and the card's keys against the ad; a malformed cursor answers `badCursor`.
- It stands alone, so STEP 6's judge can leave it out. That judge runs after the apply: if it fails once this file
  is applied, restoring the inline builders needs a new migration.

## Checks

- `bun run db:proof --fresh` on this tree, last line:
  `db:proof PASS (production-shaped) — applied 727/727, the turn's 11 file(s) applied after the reference rows were planted, acceptance check OK (166 write doors), CLI 2.120.0, cold, 138 s`
- `bun run checks`, on `22dc67c72`'s tree (before the review's fixes, which touch the migrations alone and were
  followed by `db:proof`, the migration guards and the law tests): `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1194s`; fast line
  `checks (fast): 27 PASS · 0 FAIL · 1109s`. NOT RUN: the steps that need GitHub's API, the staging credentials,
  linux/x64 pinned binaries (actionlint, gitleaks), the advisory service, a dependency install, or the browser lanes.
- `bunx vitest run scripts --maxWorkers=2`: 210 files passed; 1278 tests passed, 1 skipped.
- `bash scripts/check-migrations.sh`: Born-closed, Definer, Self-marking, Public-surface, Real-row proof,
  Spanning-literal, Raw-md5, CF-SQLC-1, CF-SQLC-2, CF-SQLC-3, Random-text, Mark and EXPLAIN-text guards OK;
  `Migration guard OK.`
- pre-stop scan: 8 of 8, 4b901512 b742f8cc 078759d5 25f6ddfc f2b5a340 815d953a 9e6d9d4e 1fc57625 7cea8c0d 0443d16a
  634ae7cc
- Expected on this push: the staging preflight answers STAGING BEHIND until ethio-staging holds mark
  20261222181000.
- Refused by the hook and not retried: the Python on standard input named in stop-1, a `bun -e` no-op (rule 50,
  DEC-527), and one inline script of the review's reader.
- The self-review was read by a separate read-only reader of the whole diff at `22dc67c72`: 0 BLOCKER, 3 MAJOR,
  4 MINOR. Two MINOR are fixed (`find_page`'s cursor now reads through the `json_*` helpers; file 11 proves the
  card against the ad), and one in part (`find_filters` reads the links once).

## For the supervisor

Open MAJOR findings. Each follows the brief's contracts as written, so none is changed without a ruling. A change
made before the apply edits these files; after it, a new migration.

1. Undo leaves the filter order. The importer now writes `filter_rank`, and `admin_undo_attribute_import`
   (20261201144400) does not restore it: an undone import keeps the new rank, and a relinked row comes back with
   none. Proposed: redeclare it in this stop, restoring the rank when the revision holds the key.
2. A price filter can drop a subcategory's ads. `find_normalise` adds `$period` from the browsed category, while
   the answer rows carry `$period` by the ad's own category (contracts 4 and 5). Browsing a parent that takes
   periods with default `once`, a price bound excludes every ad of a child locked to `once`. Proposed: write the
   `$period` row for every ad of a price-enabled category that has a period.
3. A true rate move over 30% is refused for good. `fx_store` compares with the newest stored service rate, which
   then never advances (contract 1). Proposed: compare with the hand rate when one is set, so staff can accept
   the new level.

Open MINOR: `fx_table` and `find_filters` may be called directly with the public key, with no dial, and
`fx_table` scans the visible ads on each call; `feed_index_check_sweep` computes every ad's expected rows twice
(repair, then check), which FE-13 runs on staging (not timed).

Also for a ruling:

4. FRD-4 as worded would fail on `fx_day` (reads `fx_rates`) and on `admin_fx_hand_set` and `admin_fx_hand_clear`
   (read `fx_hand_rates` for the audit's old value). FRD-1 as worded would fail on `find_facets_off` and `find_ids`
   (read `listing_facets`). Proposed for STEP 5: one reasoned line each in `find-readers-allowlist.txt`.
5. CF-SCHEMA-TEMPLATE-1 refused the three derived tables, which ruling 1 leaves without timestamps. It had no
   exception form, so `schema-template.ts` now reads `schema-template-allowlist.txt` (six lines, DEC-928).

## Departures

- Eleven files for the brief's A-1, A-2 and A-3 (size).
- Mechanical edits a standing guard demanded: `acceptance-doors-allowlist.txt` (two lines, DEC-215), `noRate: 409` in
  `src/lib/reader-failure.ts` (CFRR-3), the two generated door files (DW-1), `badShape` on the manifest lines of
  `feed_page` and `seller_feed_page`, MGR-7's list, CF-JOBS-1, SLB-9 (its title now says eleven names) with its
  baseline, the doors, permission-register, public-surface, refusal-class, SQL-locale and shared-value lists.
- Ruled: FE-13's two keys; the `pool-reset-map.ts` line.
- CF-SQLC-1 refused the two feed readers' own cursor casts, so they read the cursor through `json_integer` and
  `json_uuid`. A malformed cursor still answers `badCursor`; an id written without hyphens was accepted before and
  is now `badCursor`. The server issues hyphenated ids.
- Contract 3: `admin_preview_attribute_import` and `admin_export_attributes` needed no change;
  `attr_import_plan` and `attr_export_payload` changed instead.
- Shapes the contracts did not fix: `fx_store` answers `{stored, suspect}`; `fx_apply`, `find_refresh_run` and
  `facet_sizes_rebuild` take a scope for their proofs; `fx_apply` removes the applied row and queues the ads when a
  rate is gone; the price sorts' cursor carries `p` for the unpriced tail; new helpers `fx_used_currencies`,
  `find_links`, `find_scope`, `find_last_step`, `listing_facets_expected`, `find_facets_off`, `feed_find_repair`.

## The census of STEP 1 (after stop-1)

- consumers: `feed_page` and `seller_feed_page` use `listing_cards` (file 11); `src/routes/api/feed.ts` still calls
  `feed_page` (STEP 5 adds `find_page`); `feed_index_refresh` and its callers use `listing_find_refresh` (files 4
  to 6); the importer's commit door is redeclared, its preview and export answer through the two changed bodies.
  `listing_facets_refresh`, `feed_index_refresh`, `find_normalise` and `fx_table` use the rate. The feed readers and
  the new readers use the reader form; the 32 below bypass it until their next redeclaration.
- definition: `listing_facets` is read by `find_passes`, `listing_facets_refresh`, `facet_sizes_rebuild`,
  `find_facets_off`, `find_ids`; `fx_rates`/`fx_hand_rates` by `fx_rate`, `fx_day`, `fx_store`, `admin_fx_rates`,
  `admin_fx_hand_set`, `admin_fx_hand_clear`; `fx_applied` by `find_cmp_price`, `fx_apply`, `admin_fx_rates`. Card
  builders: `listing_cards`, `my_listing`, `my_listings`, `my_saved_listings`. Feed writer: `feed_index_refresh`.
- tests: the feed answer: `e2e/feed-route.spec.ts`, `e2e/feed-screens.spec.ts`, `e2e/ad-page*.spec.ts`,
  `src/routes/api/feed.test.ts`, `src/routes/api/seller.test.ts`, `src/features/feed/feed-page.test.ts`,
  `src/server/first-screen.test.ts`, `src/server/seller-page.test.ts`: all keys unchanged. The importer's columns:
  `e2e/admin-attributes-*.spec.ts`, `e2e/import-security.spec.ts`: `filter_rank` is one more column after
  `card_rank`. The check's answer: `e2e/feed-index.spec.ts` (FE-13, edited). STEP 7 runs these.
- lists: the doors manifest (DOORS-4), permission register (DOORS-6), public surface (SLB-11), acceptance doors,
  scheduled jobs (CF-JOBS-1), security lints (SLB-9), schema template, pool-reset map, shared-value tables,
  refusal classes, SQL locale, generated door files (DW-1).
- old-file-readers: the feed's keys are unchanged. The export gains a column; `src/server/imports/registry.ts` does
  not declare it until lane L5A2, so the console's CSV does not carry it yet.
- second-readers: not applicable — no export moves.
- chunk-graph: not applicable — no client module changes in this task.
- environments: server and database only.
- mechanisms: `door_context`, `door_refuse`, `door_refusal_status`, `log_audit`, `listing_is_public`,
  `sold_cutoff`, `scheduled_jobs`/`job_run`, the `json_*` readers, `like_contains`.
- first-download: no client module changes; `bun run checks` measured every page under its ceiling (0 NEAR).
- premises: (1) `findAddress` and `findCountAddress` are in `src/lib/dials.ts`. (2) the seven callers, no other.
  (3) `security_lints()`. (4) the stored answer forms match; the md5 matches. (5) `find_filters` answers the panel
  whole. (6) `src/server/mail/mail-words.ts` selects `code, rtl`; no whole-row reader. (7) each redeclared body's
  live md5 is pre-checked in its file, and `db:proof` applied all eleven.
- callee-codes: `door_refuse` raises, and every new refusal is classed (400, or `noRate` 409); `door_context`'s
  codes are the staff doors' own; `consume_rate_limit` is spent by STEP 5's routes; `log_audit` answers nothing;
  `feed_index_refresh` answers nothing; `find_normalise`'s refusals reach `find_page` and `find_count` unchanged.
- whole-app-calls: the doors manifest, the jobs census and the security lints are affected and edited; the failure
  crawl is not (no route or screen changes in this stop).
- findings: `admin_undo_attribute_import` (20261201144400) and `admin_undo_category_import` (20261115021900) restore
  links without `filter_rank` (the latter also without `fact_rank`). The three new jobs show their identifiers on
  the operations screen (`src/features/admin-operations/job-names.ts` has no name for them; `no-new-string`). A
  link newly made filterable gives the ads already live their answer rows only when the daily check repairs them.
  Functions whose newest declaration calls `door_context` in DECLARE (32, not stop-1's 31):
  `conversation_messages`, `impersonated_get_profile`, `impersonated_list_listings`, `legal_in_force`,
  `legal_scheduled`, `listing_counts`, `listing_history`, `listing_messaging`, `listing_viewer_state`,
  `my_conversations`, `my_last_listing_private`, `my_legal_history`, `my_legal_status`, `my_legal_version`,
  `my_listing`, `my_listing_certification`, `my_listing_private`, `my_listing_questions`, `my_listing_result`,
  `my_listings`, `my_notice_prefs`, `my_notices`, `my_notices_unseen`, `my_panel_notices`, `my_recent_categories`,
  `my_saved_listings`, `my_seller_line`, `my_seller_place`, `my_seller_tools`, `my_standing`, `my_unseen`,
  `my_viewing_location`.
- gate-reach: FND-10's limit by its own override row; the staff doors by the proofs' scratch staff.
- seeded-gates: `findAddress` 240 an hour and `findCountAddress` 600 an hour, read by FND-10 through an override.
- user-cases: STEPS 5 and 7 (FND-1 to FND-10, FNDR-1 to FNDR-6); no screen changes.
- permission-owner: `packages:view` and `packages:update`; no new permission.
- queued: nothing on the roadmap or in an earlier brief queues work into this lane beyond the two lines of
  `cursor-s5-c2.md` (lines 21 and 41), both met: contract 2's classes and the `json_*` readers.
