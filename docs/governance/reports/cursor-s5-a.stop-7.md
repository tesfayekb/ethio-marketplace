MIGRATION — cursor-s5-a part C: ruling 6's file 14, a rare list filter answers from its exact set first

DONE: parts A and B (STEPS 1 to 5, the further files); STEP 6's code and two bench runs; STEP 7's spec; rulings 4 to 6 and file 14
LEFT: apply file 14; the third bench run; contract 10's judge; STEP 7 (FND-1 to FND-10), the owed run, STEP 8 and the final report (ruling 7)

CI: (the last run read for this branch, before this push)

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `ef4587f9782928f54efe78c34c2b65c73e046066` (short `ef4587f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-23T12:49:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51334326616
- Lanes: skipped: draft pull request
```

FILES:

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
docs/governance/briefs/cursor-s5-a.md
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

Review: READY · 0 BLOCKER · 2 MAJOR · 2 MINOR · on 5fd7165 · tree 7acc06f88c0adc07b8e6d1eb2a708826b2e13cf4

MAJOR 1: "no match" is unmeasured with file 14 (the third bench run); the other nine find shapes passed their rows in
the second.
MAJOR 2: FND-1 to FND-10 have not run anywhere (ruling 7 makes the pull request ready before the final push).
MINOR 1: file 14's mark is `20261223160000`. Its commit ran at 13:58 UTC, so rule 30's commit-hour value was
`20261223150000`; I chose the mark expecting the commit after 14:00 and did not wait. It is above every recorded mark
and the mark guard passes. It is not lowered: any new commit of the file now takes `160000` or later.
MINOR 2: two doc comments stand above `answeringClient` in `scripts/feed-bench.test.ts`, from ruling 4's patch.

## The file

`supabase/migrations/20261223135121_996b2473-a007-481d-92f7-664952196044.sql`

- sha256: `59afc671abe97264202699365206200630e618aff548554e28dff7fb445403a0`
- Mark: `20261223160000`, chained after `20261223070000`.
- Redeclares whole: `find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)`, md5 `37a0b8d26078fd691622ce7c13cf4a40` →
  `f65901ca9f6a8140aee687a4423c9f04`. Nothing else. Grants restated: `service_role` alone.
- The one change: in each phase, before the first walk, with a filter list: the list filter with the smallest
  `facet_sizes.n` (a missing row is 0); below W, its exact set is read (`LIMIT M + 1`); at most M, the phase is
  answered from the set by the query the walk's set branch already runs, with the cursor's bound only when the phase
  has a cursor. Every other case goes on as before. W, M and K are 2000, 20000 and 5.
- Proofs, on scratch rows under a sentinel rollback: (a) body, header and grants; (b) for the four sorts, paged one ad
  at a time (a first page, then a page after each cursor, the unpriced phase included): a pick, another pick and a pick
  with a number range answer what the per-row test answers, at the file's bounds, with a walk that raises (so the exact
  set answered alone), with W 2 (walk, then set) and with W 2 / M 0 (walks only); a filter no ad holds answers no row;
  the walk that raises does raise for a number range and for a pick at W 2; with stale sizes (n 1 for four ads) at
  W 4 / M 2 the set is refused and the walk answers the same, and it is shown to walk. Every replacement asserts that
  it took effect.
- Guard lines (`bash scripts/check-migrations.sh`):

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Mark guard OK (floor 20261219010000).
Migration guard OK.
```

`apply 996b2473 → expect mark 20261223160000`

pre-stop scan: 8 of 8, 996b2473

`db:proof PASS (production-shaped) — applied 730/730, the turn's 14 file(s) applied after the reference rows were planted, acceptance check OK (166 write doors), CLI 2.120.0, cold, 157 s`

## Departures (ruling 6 left these to me)

- The proof seeds `facet_sizes` with `facet_sizes_rebuild` over its two scratch keys, and makes the stale case by
  setting one scratch row's `n` to 1.
- Beyond the ruling: the redeclaration whose walk raises, which shows which path answered; without it, a new path that
  never ran would pass the comparisons.
- The per-row test is `find_passes`.

## Records (kept for the final report)

- INC-1918 (23 Dec 2026; the second Feed bench on cursor/s5-a). Class: a reader that pays its general path before it reads how small its answer is. Cause: `find_ids` walked a window of the feed's order at every step of the place ladder before it read the filter's size, so a filter that matches nothing cost 110.07 ms, where the plan's row 'Browse with filters and sort' is 100 ms inside the database. Fix: file 14: a list filter rarer than one window answers from its exact set first. Prevention: the bench's "no match" shape with its bar in `scripts/feed-bench.ts`, which runs on dev every week and fails when the class comes back; file 14's proof holds the two paths to one answer.

## This turn

- Ruling 6 saved (sha256 136d8f389fd33d1d1c8fe694e7c2405ad6658015db0a72b88da0a6b7102d5389, as stated).
- `docs/features/feed-engine.md`: the sentence on `find_ids` says the order it now takes.
- The migration conformance tests: 15 files, 156 passed.
- `bun run checks`, whole, on `5fd71658d`: `checks (fast): 27 PASS · 0 FAIL · 1089s`; last line
  `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1168s`. NOT RUN: the jobs that need a backend, a browser, GitHub, a linux
  binary or an install.
- 4 NEAR, local: `/admin/attributes`, `/admin/listings`, `/admin/listings_/$listingId_/edit` and entry JS. This turn
  changes nothing under `src/`, and ruling 3 leaves the ceilings to `dev`, whose merge CI measures.
- This push's CI preflight is expected to answer STAGING BEHIND until file 14 is applied; it is not re-run.
- `origin/dev` is `de4b60884`. No path is in both diffs. Not merged, not rebased.
- Scratch copies under `/tmp/ethio-scratch/cursor-s5-a/` are the operator's to remove.
