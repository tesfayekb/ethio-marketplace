# Stage 5, Cursor's lane C5A (DEC-921): the find engine — report
Base: 4c9cb1231b0effe94dc224f86d073bc753f8d7a0 · Final commit: a457264 · Brief: docs/governance/briefs/cursor-s5-a.md (sha256 474aec7503989400a302c6764de8d1641c18d923b7cefa4443a1dc7b47246357)
Review: READY · 0 BLOCKER · 1 MAJOR · 9 MINOR · on a457264 · tree 50d0c4b27118a30fe4f59c7a703bd624d8b3e1ac

**Open MAJOR, for the supervisor (§13, first item):** a hand-made page cursor on a find request can answer 500
where it should answer 400 `badCursor`. Found by reading; not fixed, because ruling 7 orders no code and no further
migration.

## 1. Done / not done, by part and step

- STEP 0 to STEP 3: done (branch, brief, census, the migrations, CF-SQLC-3, the lists; stop-1 and stop-2).
- STEP 4: done (types patch; contract 13 by ruling 3's rebuilt patch, then `inc-1908.patch`).
- STEP 5: done (the four routes of contract 11, FNDR-1 to FNDR-6, the guards, SEL-HS-1).
- STEP 6: done. Contract 10 passes on the third bench run; W, M and K are 2000, 20000 and 5 (ruling 7). Contract 8 is
  closed by the operator's decision DEC-931: `feed_page` and `seller_feed_page` stay on `listing_cards`.
- STEP 7: done (FND-1 to FND-10, both projects).
- OWED RUN: done (10 specs whole, both projects).
- STEP 8: gates, check-go and self-review done; this report; push and CI follow.
- Not built, as ruled: FRD-3 (contract 8 kept the shared builder).

## 2. Files changed

`git diff --name-only 4c9cb1231` (83 paths) and this report:

```
docs/features/attributes.md
docs/features/feed-engine.md
docs/features/imports.md
docs/features/routes.md
docs/governance/briefs/cursor-s5-a-ruling-1.md
docs/governance/briefs/cursor-s5-a-ruling-2.md
docs/governance/briefs/cursor-s5-a-ruling-3.md
docs/governance/briefs/cursor-s5-a-ruling-4.md
docs/governance/briefs/cursor-s5-a-ruling-5.md
docs/governance/briefs/cursor-s5-a-ruling-6.md
docs/governance/briefs/cursor-s5-a-ruling-7.md
docs/governance/briefs/cursor-s5-a.md
docs/governance/reports/cursor-s5-a.report.md
docs/governance/reports/cursor-s5-a.stop-1.md
docs/governance/reports/cursor-s5-a.stop-2.md
docs/governance/reports/cursor-s5-a.stop-3.md
docs/governance/reports/cursor-s5-a.stop-4.md
docs/governance/reports/cursor-s5-a.stop-5.md
docs/governance/reports/cursor-s5-a.stop-6.md
docs/governance/reports/cursor-s5-a.stop-7.md
e2e/feed-index.spec.ts
e2e/find.spec.ts
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/check-migrations.sh
scripts/conformance/door-words-allowlist.txt
scripts/conformance/find-readers-allowlist.txt
scripts/conformance/find-readers.test.ts
scripts/conformance/link-undo.test.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/refusal-readers.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-template-allowlist.txt
scripts/conformance/schema-template.ts
scripts/conformance/shared-value-tables.txt
scripts/conformance/sql-locale-allowlist.txt
scripts/conformance/type-casts-allowlist.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.ts
scripts/doors/judge.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/doors/refusals.test.ts
scripts/doors/refusals.ts
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/feed-bench-market.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/fixtures/bad-declared-door-example.sql
scripts/fixtures/good-declared-door-example.sql
scripts/public-surface-allowlist.txt
scripts/route-budgets.test.ts
scripts/security-lints-baseline.json
scripts/security-lints.test.ts
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/reader-failure.ts
src/routeTree.gen.ts
src/routes/api/-find-query.ts
src/routes/api/feed.count.ts
src/routes/api/feed.filters.ts
src/routes/api/feed.readers.test.ts
src/routes/api/feed.test.ts
src/routes/api/feed.ts
src/routes/api/rates.ts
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
supabase/migrations/20261222205000_5b0c7f2e-9a41-4d8e-b3f6-2c1d8a7e4f90.sql
supabase/migrations/20261223050400_d81d8e25-abd6-4152-a22e-3ee275a9fa84.sql
supabase/migrations/20261223135121_996b2473-a007-481d-92f7-664952196044.sql
```

New files: `git diff --diff-filter=A --name-only 4c9cb1231` lists 43 before this report, and `git ls-files` over
that list answers 43. Deleted files: none (`--diff-filter=D` is empty).

`types.ts` is the supervisor's patch. `routeTree.gen.ts` is the router's generated file.

## 3. Behaviour contract

| Surface | Before (base) | After |
| --- | --- | --- |
| `GET /api/feed`, no find parameter | `feed_page`; `cards, levels, ladder, steps, next` | the same function, keys and cache header |
| `GET /api/feed` with `sort, here, photos, pmin, pmax, cur, per` or `f` | the parameter was ignored; the plain page answered | `find_page` through the service client, dial `findAddress` by address; the same keys plus `find`; a bad value is 400 `badFind` (`unknownCurrency` for `cur`) |
| its refusals | `badCategory, badPlace, badSize, badCursor, unknownCategory, unknownPlace` | those, plus `badFind, unknownFilter, badFilterValue, tooManyFilters, unknownCurrency` 400, `noRate` 409, `rateLimited` 429 |
| `GET /api/feed/count` | none | `{count, capped, place}`; dial `findCountAddress`; `public, max-age=30` |
| `GET /api/feed/filters` | none | `{filters, price, version}`; no dial; `max-age=300`, ETag = version; 404 `unknownCategory`; 400 `badCategory` |
| `GET /api/rates` | none | `{day, rates}`; no dial; `max-age=3600` |
| `feed_page`, `seller_feed_page` | cards built inline | the same keys, built by `listing_cards`; `badShape` on the manifest line |
| their cursor | an id written without hyphens was accepted | `badCursor` (the server issues hyphenated ids) |
| `find_page, find_count, find_filters, fx_table` | none | contracts 5 to 7; `find_filters` and `fx_table` are callable by `anon` and `authenticated` |
| `admin_fx_rates, admin_fx_hand_set, admin_fx_hand_clear` | none | staff doors: `packages:view` / `packages:update`, dial `staff_config`, one audit row a write |
| the links importer | no `filter_rank` | read, written when the key is present, planned as a change, exported after `card_rank` |
| the two import undo doors | did not put back every column of a category's link | they do (ruling 2) |
| `feed_index_refresh` | no comparison price | writes `cmp_price`; its callers go through `listing_find_refresh` |
| `feed_index_check`, its sweep | no facet count | `facets_off`, `facets_repaired` |
| `security_lints()` | no filter-order lint | adds `filter_rank_on_unfilterable_type` |
| `door_refusal_status` | no `noRate` | `noRate` 409 |
| scheduled jobs | — | `fx-apply` (hourly), `find-refresh` (every minute), `facet-sizes` (every 15 minutes) |
| `edit_my_listing` manifest line | did not list `paused` | lists it (contract 13); the door is unchanged |

## 4. Censuses

STEP 1's census is in `cursor-s5-a.stop-1.md` and, after ruling 1, in `cursor-s5-a.stop-2.md`. Its greps re-run on
the final tree:

- Tables (`fx_rates|fx_hand_rates|fx_applied|find_refresh_queue|listing_facets|facet_sizes|unit_conversions` over
  `scripts src e2e`): `e2e/helpers/pool-reset-map.ts`, `scripts/acceptance-doors-allowlist.txt`,
  `scripts/conformance/{find-readers.test.ts, schema-template-allowlist.txt, shared-value-tables.txt}`,
  `scripts/doors/{check-doors-allowlist.txt, manifest.txt, permission-register.txt}`, `scripts/feed-bench.ts`,
  `scripts/public-surface-allowlist.txt`, `src/features/permissions/door-permissions.generated.ts`,
  `src/integrations/supabase/types.ts`, `src/lib/door-codes.generated.ts`.
- Callers of the readers in `src`: `src/routes/api/feed.ts:97-98`, `feed.count.ts:37`, `feed.filters.ts:29`,
  `rates.ts:23`, `seller.ts:52`, `src/server/seller-page.ts:23`.
- The owed specs (`rg -l "api/feed|feed_page|attribute import" e2e`): `ad-page-doors`, `ad-page`,
  `admin-screening`, `error-reports`, `feed-route`, `feed-screens`, `find`, `messages-seller-tools`,
  `photo-pipeline`, `shell`.
- Test ids: `FND-`, `FNDR-`, `FRD-`, `REF-1..4`, `LUN-`, `SEL-HS`, `FB-15`, `FB-16` have no hit in `src scripts e2e`
  at the base.

## 5. Tests

Added: `e2e/find.spec.ts` FND-1 to FND-10; FNDR-1 to FNDR-4 (`src/routes/api/feed.test.ts`); FNDR-5, FNDR-6
(`feed.readers.test.ts`); FRD-1, FRD-2, FRD-4; LUN-1, LUN-2; REF-1 to REF-4; SEL-HS-1; FB-15, FB-16.
Changed: `e2e/feed-index.spec.ts` FE-13 (two answer keys, ruled); `feed.test.ts`'s harness calls the exported
`feedGet`, which removed its `type-casts-allowlist.txt` line; SLB-9 names the added lint; CF-JOBS-1's and MGR-7's
lists. No test was skipped, retried or given a longer wait.

Proven on planted input: FRD-1, FRD-2, FRD-4, LUN-2, REF-2, REF-3, SEL-HS-1, CF-SQLC-3 (its two fixtures).

Local, on `a457264a3`:

- `bun run typecheck`: exit 0. `bun run lint`: exit 0.
- `bunx vitest run scripts --maxWorkers=2`: 213 files passed; 1290 tests passed, 1 skipped.
- The touched unit files (7): 74 passed.
- `bun run checks`: `checks (fast): 27 PASS · 0 FAIL · 1112s`; last line
  `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1199s`. NOT RUN, by group: the GitHub-API jobs (scope, lovable-guard-ran,
  red-law), the linux-pinned actionlint and gitleaks, the dependency installs and audit, e2e-preflight, the e2e
  merge, promote, the SARIF upload.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-a.md --at 4c9cb1231b0effe94dc224f86d073bc753f8d7a0`:

```
[check-go] at 4c9cb1231… : the tree laws and every other COUNT read its snapshot …; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from …
[check-go] no finding
```

Browser, retries 0, against ethio-staging:

| Run | mobile-360 | desktop-1280 |
| --- | --- | --- |
| `--grep "FND-"` (one run, both projects) | 20 passed in all | (in the 20) |
| the ten owed specs, whole, one worker | 252 passed, 37 skipped (44.4m) | 250 passed, 39 skipped (43.6m) |

`[ssr-error]`: 0 in each of the three logs; `[slow-rpc]`: 0; no flaky line.

J-audit (`e2e/find.spec.ts`): scratch keys carry a random part or the run's tag (J1); it writes rows of its own
alone, a scratch currency included, and removes them in `afterEach` with each removal asserted (J3); sellers come
from the pool (J9); FND-10 sets and removes the counter row of its own address (ruling 4).

The bench (p95 ms). The plain feed, contract 8, Base run 50629832879 against three runs of this tree:

| Shape | Base | 51210398812 (f109789b8) | 51338074616 (ef4587f97) | 51357512429 (42d001196) |
| --- | --- | --- | --- | --- |
| all, everywhere | 5.83 | 5.60 | 5.06 | 5.84 |
| top, country | 4.29 | 4.37 | 5.03 | 5.24 |
| leaf, city | 2.62 | 3.90 | 5.10 | 3.70 |
| top, city, widening | 2.92 | 4.13 | 3.90 | 6.06 |
| page 50 by cursor | 4.08 | 4.09 | 3.96 | 5.01 |
| guest host, country | 3.63 | 5.09 | 5.97 | 4.11 |

The largest rise was 1.46, 2.48 and 3.14 ms, each time on a different shape, on the same feed code: DEC-931 closes
contract 8.

The find shapes, contract 10. The first run timed round trips from the runner; the other two time inside the
database (`find_bench`):

| Shape | 51210398812 (round trip) | 51338074616 | 51357512429 | Bar |
| --- | --- | --- | --- | --- |
| one list filter | 140.32 | 48.31 | 56.23 | 100 |
| three filters | 136.07 | 65.73 | 66.60 | 100 |
| number range | 144.08 | 59.71 | 56.79 | 100 |
| price range, across currencies | 143.65 | 51.38 | 49.87 | 100 |
| sort best | 118.83 | 6.76 | 6.72 | 100 |
| sort new | 166.58 | 7.83 | 6.70 | 100 |
| sort price low | 173.78 | 6.60 | 7.09 | 100 |
| sort price high | 144.92 | 6.84 | 6.43 | 100 |
| no match | 482.23 | 110.07 | 11.67 | 100 |
| count | 544.13 | 146.43 | 142.47 | 150 |

### First download

The NEAR notes of the local run are the base's own pages (ruling 3): `/admin/attributes` 341.6 / 342 and
`/admin/listings_/$listingId_/edit` 440.6 / 441, each "grew +0.1 since 4c9cb123". No ceiling line is edited.

This lane's growth, base build against `a457264a3` build, both without `.env`, both measured with
`node scripts/check-bundle-size.mjs`: entry JS 215.4 → 215.5 / 216 KiB; CSS 22.4 → 22.4; most pages +0.1 KiB.
By chunk (gzip bytes):

- `use-may-call.js` +40: `src/features/permissions/door-permissions.generated.ts`, the rows of the three rate doors
  and the three new routes.
- `reader-failure.js` +4: `src/lib/reader-failure.ts`, `noRate:409`.
- `src/lib/door-codes.generated.ts`: no bytes (imported for its type alone, `src/lib/door-family.ts:2`).
- The other chunks that move by 4 to 8 bytes, up or down (`index.js` +6 among them): their text diff is empty apart
  from the hashed names of the chunks they import.

## 6. K2 — siblings that bypass the mechanism

Greps: `coverPhotoId` builders through FRD-2; `rg -l "door_ctx := public.door_context" supabase/migrations`;
the rate and facet tables through FRD-1 and FRD-4; `rg "as never"` over the three new or changed routes.

- Card builders besides `listing_cards`, kept by DEC-928: `my_listings` and `my_listing`
  (`20261015012743_…sql:747`, `:860`), `my_saved_listings` (`20261119150400_…sql:43`).
- The reader form: 32 functions whose newest declaration still calls `door_context` in DECLARE (24 files carry the
  line); their names are listed in stop-2. Each meets CF-SQLC-3 at its next redeclaration.
- The routes' query shapes for find live in route files (`src/routes/api/-find-query.ts`), not in
  `src/lib/schemas`, and are not `.strict()` (FDR-3: unknown query keys pass). `src/lib/` is out of this lane's scope.
- The rate and facet tables: no other reader (FRD-1, FRD-4 pass with no allowlist line).

## 7. Allowlists and guards

| List | Before → after |
| --- | --- |
| `scripts/acceptance-doors-allowlist.txt` | 157 → 159 |
| `scripts/conformance/door-words-allowlist.txt` | 35 → 36 |
| `scripts/conformance/find-readers-allowlist.txt` | 0 → 3 (new) |
| `scripts/conformance/refusal-classes.txt` | 177 → 179 |
| `scripts/conformance/schema-template-allowlist.txt` | 0 → 6 (new) |
| `scripts/conformance/shared-value-tables.txt` | 15 → 16 |
| `scripts/conformance/sql-locale-allowlist.txt` | 8 → 9 |
| `scripts/conformance/type-casts-allowlist.txt` | 108 → 107 |
| `scripts/doors/check-doors-allowlist.txt` | 145 → 155 |
| `scripts/doors/manifest.txt` | 303 → 308 |
| `scripts/doors/permission-register.txt` | 271 → 278 |
| `scripts/public-surface-allowlist.txt` | 325 → 330 |

New lines that carry a reason and an until:

- `find-readers-allowlist.txt`: `my_listings`, `my_listing`, `my_saved_listings`, the owner's and saver's own forms,
  until DEC-928 (standing).
- `schema-template-allowlist.txt`: `created_at` and `updated_at` of `listing_facets`, `facet_sizes`,
  `find_refresh_queue`, derived rows, until DEC-928.
- `door-words-allowlist.txt`: `door find_filters`, the route's own 404, permanent; the `feed_page` line reworded.
- `sql-locale-allowlist.txt`: `fx_reference#'USD'`, the one constant naming the reference currency, permanent.
- `check-doors-allowlist.txt`: six `chain-writes-unread` / `register-line-stale` lines for bodies patched at apply,
  until INC-1430; `filter-off-helper find_filters(uuid)`, until 2027-05-31; three `grant-without-caller` lines for
  the rate doors, until 2027-03-31 (lane L5A2's screen is their first caller).

The other new lines (acceptance doors, refusal classes, shared values, public surface, register, manifest) are in
the grammar of their lists, which carry a reason and no until.

New guards: `find-readers.test.ts` (FRD), `link-undo.test.ts` (LUN), `refusals.test.ts` (REF), CF-SQLC-3, SEL-HS-1.

## 8. Strings

None. No file under `src/i18n/` is in §2.

## 9. Migrations

All are applied on ethio-staging by the supervisor's connector, as the rulings read back. Apply in this order:

| File (timestamp and fragment) | sha256 | Apply line |
| --- | --- | --- |
| `20261222150000_4b901512` | `eda0bd31746abecba6276a47e2a45095c96ec7e0b99c08f63c6cfd60ed40f7d4` | `apply 4b901512 → expect mark 20261222180000` |
| `20261222150100_b742f8cc` | `ff1d3e179b4eb94ab77633969655b51c5bd796d2e0a8e6d7a2e5008da464e56c` | `apply b742f8cc → expect mark 20261222180100` |
| `20261222150200_078759d5` | `61ecafcab612e76c93192c9e5c441cf7724c566182680097debdc16e7fbd3331` | `apply 078759d5 → expect mark 20261222180200` |
| `20261222150300_25f6ddfc` | `147ac2b63c3cc6d9243c07ce01a6ab1c7cb1311c4c57cc5ad56d2d706e889b5f` | `apply 25f6ddfc → expect mark 20261222180300` |
| `20261222150400_f2b5a340` | `cfd79688c994b2dc9d508d357c45e36030f4c34c4bb9512e9a157ef8ed3efede` | `apply f2b5a340 → expect mark 20261222180400` |
| `20261222150500_815d953a` | `6f026beccccec5d6cf562ca7c4340ae2b2483335f78c2811271842159b75631b` | `apply 815d953a → expect mark 20261222180500` |
| `20261222150600_9e6d9d4e` | `5bc3254c83145d7be8d41ec1c6f28094c9c0ba5ea3546e37abe7e1ab74fcadbb` | `apply 9e6d9d4e → expect mark 20261222180600` |
| `20261222150700_1fc57625` | `e7cfdb2152d3eaf33db4f80d0b86e9198f6f8aaf983bf5e68b5ee79fd7999ed0` | `apply 1fc57625 → expect mark 20261222180700` |
| `20261222150800_7cea8c0d` | `e94d6714a25e515166e6170fa7a5939e2247945232d281adb17130cb901c2ca8` | `apply 7cea8c0d → expect mark 20261222180800` |
| `20261222150900_0443d16a` | `d1d552df5a44976acae0074f17743de8e01accdaf1b6c302a675995ef537a888` | `apply 0443d16a → expect mark 20261222180900` |
| `20261222151000_634ae7cc` | `1cb690a19d7da9f11a98dec91d048230bfe04774310cbdf3eb6a3f911797f3bf` | `apply 634ae7cc → expect mark 20261222181000` |
| `20261222205000_5b0c7f2e` | `0f68d7719e5714e73c3e99bc94cb8bb67aa38f14b494e94826d4b9dddb930ceb` | `apply 5b0c7f2e → expect mark 20261222220000` |
| `20261223050400_d81d8e25` | `4407d190966398c3bc1c8e1e561946be9bdc7a7bd5f6565c3a372261877536c0` | `apply d81d8e25 → expect mark 20261223070000` |
| `20261223135121_996b2473` | `59afc671abe97264202699365206200630e618aff548554e28dff7fb445403a0` | `apply 996b2473 → expect mark 20261223160000` |

`bun run db:proof`, last line, on the tree of stop 7 (the commits after it change records alone):
`db:proof PASS (production-shaped) — applied 730/730, the turn's 14 file(s) applied after the reference rows were planted, acceptance check OK (166 write doors), CLI 2.120.0, cold, 157 s`

## 10. Departures

- The brief's three migration files are eleven, split by concern for size; rulings 2, 4 and 6 added three.
- Mechanical edits a standing guard demanded: two `acceptance-doors-allowlist.txt` lines (DEC-215); `noRate: 409` in
  `src/lib/reader-failure.ts` (CFRR-3); the two generated door files (DW-1); `badShape` on the manifest lines of
  `feed_page` and `seller_feed_page`; MGR-7's and CF-JOBS-1's lists; SLB-9 with its baseline; the doors,
  permission-register, public-surface, refusal-class, SQL-locale and shared-value lists.
- `src/lib/` is named out of scope: its two changes are the lines above (ruling 3 decision 3).
- Ruled: FE-13's two keys; the `pool-reset-map.ts` line; `schema-template.ts` gained an exception form (ruling 2).
- Contract 3: `admin_preview_attribute_import` and `admin_export_attributes` needed no change; `attr_import_plan` and
  `attr_export_payload` changed instead.
- Shapes the contracts did not fix: `fx_store` answers `{stored, suspect}`; `fx_apply`, `find_refresh_run` and
  `facet_sizes_rebuild` take a scope for their proofs; `fx_apply` removes the applied row and queues the ads when a
  rate is gone; the price sorts' cursor carries `p`; new helpers `fx_used_currencies`, `find_links`, `find_scope`,
  `find_last_step`, `listing_facets_expected`, `find_facets_off`, `feed_find_repair`, and `find_takes_periods`,
  `find_passing`, `find_bench`.
- File 14's proof (ruling 6 left these to the executor): sizes seeded by `facet_sizes_rebuild`; the stale case by
  one row's `n`; a redeclaration whose walk raises, to show which path answered.
- FND-10 counts on `rate_limits` for its own address, not by a rate override; FND-3 uses a scratch currency, not
  ETB (ruling 4 decisions 3 and 4).
- STOPs and rulings: stop-1 (census), stop-2 (migration), stop-3 (a patch hunk refused), stop-4 (bench question),
  stops 5 to 7 (files 13 and 14); rulings 1 to 7, saved under `docs/governance/briefs/`.
- Correction to stop-2: it said no client module changes; two do (stop-3).
- `origin/dev` is `de4b60884`, 122 paths past the base, none of them in §2. Not merged, not rebased.

## 11. CI

The base's run, from `ci-evidence`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `4c9cb1231b0effe94dc224f86d073bc753f8d7a0` (short `4c9cb12`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T13:34:40Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51066287736
```

This branch's runs before the final push, all as a draft (browser lanes skipped). No red of an earlier turn was left
to fix:

| Run | Commit | Verdict | Class and cause |
| --- | --- | --- | --- |
| 51073167159 | 47f6aa0c1 | success | |
| 51110159326 | a030b3765 | failure | (a) E2E preflight, STAGING BEHIND; closed by the apply |
| 51132395841 | e09290389 | success | |
| 51196787348 | f109789b8 | failure | (a) E2E preflight alone |
| 51257125110 | 641ff501d | failure | (a) E2E preflight alone |
| 51334326616 | ef4587f97 | success | |
| 51354527230 | 42d001196 | success | |

The final code push, `54f853cf9`: run 51396803301 (the pull request ready, the browser lanes on).

- Attempt 1, one red: `E2E lanes / Lane webkit`, class (b), infrastructure. `install-browser-deps.sh webkit` passed
  its 1500 s deadline while still downloading system packages from the Ubuntu mirror (44 fetched between 17:46 and
  18:08, then terminated). No test of that lane ran. The script is not a path of this lane. The merged `E2E` verdict
  was red for it.
- Re-run, once (rule 40, class (b)): `gh run rerun 51396803301 --failed`. Attempt 2: success.
- Run 51396780860 on `42d001196`, started by `gh pr ready`, was cancelled by the push: class (d), no verdict.

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `54f853cf95036e6357aa9943e4e7ee28ee312353` (short `54f853c`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-23T18:28:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51396803301
```

`gh pr checks 252`: 46 pass, 0 fail, 2 skipping (`Promote to main`, `Lovable branch guard`).

- Browser: every lane green. Flaky: 0. Errors outside any test: none. Repeat lane: 25 of 25 tests, `find.spec.ts`
  and `feed-index.spec.ts` among them, six times each, retries 0.
- Server errors (20 of 20 logs read): 4 messages off the allowlist, all
  `screening-start screening job … refused transport` (rules 7, first 6, second 3, apply 1). They name the screening
  job, which this lane does not change.
- Bundle budget, on the merge with `dev` `de4b60884`: entry JS 215.8 / 217, CSS 22.4 / 24, `/admin/attributes`
  341.9 / 343, `/admin/listings` 346.9 / 348, `/admin/listings_/$listingId_/edit` 441.3 / 442; `Bundle budget OK.`,
  no NEAR note.

## 12. Limits

- The lanes' logs print no passing test by name, so CI gives no per-test count for FND-1 to FND-10 beyond the
  green lanes and the repeat lane; the per-test counts of §5 are local.
- The four screening lines of §11 were not compared with `dev`'s own census: the command for it carried `git -C`, the
  hook refused it (rule 50), and it was not retried.
- `bun run checks` leaves 30 steps NOT RUN (§5). CI's jobs for them are green, except the promote steps, which do not
  run on a pull request.
- The first MAJOR of §13 was found by reading; it was not executed (no SQL may be run here outside the proofs).
- The find shapes are measured on the bench's scratch market of 100,500 ads, not on production's mix.
- The production apply has not happened; file 4's backfill duration on production is unmeasured.
- Scratch copies under `/tmp/ethio-scratch/cursor-s5-a/` (with `base-tree` and `head-tree-final`) are the operator's
  to remove.

## 13. Findings

- MAJOR: a find cursor's `t` is checked by `json_integer`, which admits text such as "1.0" or "1e0"
  (`supabase/migrations/20261222150900_0443d16a-…sql:121-130`); `find_ids` then casts the raw text into a smallint
  outside any handler (`20261223135121_996b2473-…sql:73`). Such a hand-made cursor answers 500 in the generic
  envelope, not 400 `badCursor`. No data is exposed; the server never issues such a cursor. A value too large for a
  smallint is caught by `find_page` and answers `badCursor`. Proposed: in a further file, `find_page` hands
  `find_ids` the values it has parsed, or `find_ids` casts through them.
- MINOR: paging can end with ads unseen: the last ladder step is recomputed on each request, so a cursor past it
  answers an empty page (`20261222150900_…sql:118-140`; `feed_page` does the same, `20261222151000_…sql:97-126`).
- MINOR: with no category, a price filter mixes periods, and `per` is ignored (`find_takes_periods(NULL)` is false,
  `20261222205000_…sql:159-175, 309-315`).
- MINOR: a change of a category's `price_enabled` or default period leaves `$period` rows stale until the daily
  check (`20261222205000_…sql:215-220`; INC-1911's class, another write).
- MINOR: file 4 backfills every `active` and `sold` ad, sold ones past 30 days included
  (`20261222150300_…sql:245`), which lengthens the production apply.
- MINOR: the find query shapes are in route files, not strict (§6).
- MINOR: `as never` casts on the rpc arguments (`src/routes/api/feed.ts:97, 104`, `feed.count.ts:41`,
  `feed.filters.ts:31`): the generated types make nullable arguments non-null.
- MINOR: file 14's mark is one hour past rule 30's commit-hour value (accepted by ruling 7).
- MINOR: file 13's proof (b) does not assert that its text replacement took effect.
- MINOR: two doc comments stand above `answeringClient` in `scripts/feed-bench.test.ts` (from ruling 4's patch).
- Not this lane's to decide: weekly and yearly prices cannot be asked for: the route's `per` is
  `once|hour|day|month` (contract 11), the database allows `week` and `year`
  (`20260916235955_…sql:29, 46`).
- By design (DEC-929): a price bound on a parent whose default is `once` drops a child's monthly ads unless the
  period is chosen.

## 14. Records

- DEC — FRD-2's three standing exceptions (`my_listings`, `my_listing`, `my_saved_listings`), and rule 30's
  timestamps left off `listing_facets`, `facet_sizes`, `find_refresh_queue` with their six schema-template lines
  (DEC-928).
- DEC — the price period is read over the browsed scope, `fx_table` answers the applied rates, and FRD-1's and
  FRD-4's members are as the guards name them (DEC-929).
- DEC — contract 8 is closed by the operator's decision (DEC-931).
- INC-1916 (23 Dec; C5A's bench, contract 10). Class: a per-row call of a function the planner cannot inline (DEC-353's class), in the find engine's walk. Cause: (a HYPOTHESIS until the bench times the engine inside the database) `find_ids` tests every walked row by `find_passes`, a SQL function declared SECURITY DEFINER with its own search_path, which Postgres never inlines, so a walk of W rows makes W calls; a filter that matches nothing walks every ladder step in `find_last_step` and again for the page, and the count walks until its cap of matches, `c_cap` (read: supabase/migrations/20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql:45). Fix: the one test in a set form, `find_passing`, called once per walk (file 13). Prevention: scripts/feed-bench.ts times every find shape inside the database on every bench run, each against its plan row's bar.
- INC-1918 (23 Dec 2026; the second Feed bench on cursor/s5-a). Class: a reader that pays its general path before it reads how small its answer is. Cause: `find_ids` walked a window of the feed's order at every step of the place ladder before it read the filter's size, so a filter that matches nothing cost 110.07 ms, where the plan's row 'Browse with filters and sort' is 100 ms inside the database. Fix: file 14: a list filter rarer than one window answers from its exact set first. Prevention: the bench's "no match" shape with its bar in `scripts/feed-bench.ts`, which runs on dev every week and fails when the class comes back; file 14's proof holds the two paths to one answer.
- INC — INC-1915 and INC-1917 are lane C5B's, as are INC-1910 and INC-1911.
- INC — INC-1909: the three new jobs have no name on the operations screen; Lovable's lane L5A2.
- INC — INC-1912, INC-1913, INC-1914: fixed in this lane by `20261222205000_5b0c7f2e` (ruling 2).
- INC — status after the production apply, by number only: INC-1449, INC-1903; and INC-1908, fixed by its patch.
- register row — "what a buyer asked for" → `find_normalise` / `find_passes` (over `find_passing`) /
  `listing_facets` → `scripts/conformance/find-readers.test.ts` → exceptions: contract 8's.
- register row — "a price compared across currencies" → `fx_rate` / `fx_applied` / `find_cmp_price` → FRD-4 →
  exceptions: none.
- register row — the `door_context` row gains the law CF-SQLC-3.
- register row — "every column of a category's link through undo" → `scripts/conformance/link-undo.test.ts` →
  exceptions: none.
- changelog — Stage 5, lane C5A: the find engine: currency rates and unit conversions, the filter order, the answers
  table, the find readers, `/api/feed`'s find parameters, `/api/feed/count`, `/api/feed/filters`, `/api/rates`.
- register row — manifest lines new or changed: `admin_fx_rates`, `admin_fx_hand_set`, `admin_fx_hand_clear`,
  `find_filters`, `fx_table`, `feed_page`, `seller_feed_page`, `edit_my_listing`.
- register row — scheduled jobs `fx-apply`, `find-refresh`, `facet-sizes`.
- slip — file 14's mark `20261223160000`, chosen one hour ahead of its commit.
