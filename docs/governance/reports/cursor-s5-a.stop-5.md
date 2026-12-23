MIGRATION — cursor-s5-a part C: ruling 4's file 13, the find walk's one test in a set form and the bench's measure

DONE: parts A and B (STEPS 1 to 5, the further files); STEP 6's code with the bench inside the database; STEP 7's spec; ruling 4's patch and file 13; FRD-1's member
LEFT: apply file 13; the bench run; contract 10's judge, W, M and K; STEP 7 (FND-1 to FND-10), the owed run, STEP 8 and the final report (ruling 5)

CI: (the last run read for this branch, before this push)

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `f109789b888f10a085d0b4ed353990c451cdd380` (short `f109789`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-22T23:37:18Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51196787348
```

Its one red was the staging preflight (STAGING BEHIND) for file 12, since applied and read back (ruling 4).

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
docs/governance/briefs/cursor-s5-a.md
docs/governance/reports/cursor-s5-a.stop-1.md
docs/governance/reports/cursor-s5-a.stop-2.md
docs/governance/reports/cursor-s5-a.stop-3.md
docs/governance/reports/cursor-s5-a.stop-4.md
docs/governance/reports/cursor-s5-a.stop-5.md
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
```

Review: READY · 0 BLOCKER · 2 MAJOR · 2 MINOR · on 62d339d · tree f4fd7caa727b98ba05ed8971d342e4896e3774b8

MAJOR 1: contract 10 is unmeasured inside the database; file 13 is proven for its answers, not its speed.
MAJOR 2: FND-1 to FND-10 have not run anywhere (ruling 5; `gh pr ready` judges them).
MINOR 1: file 13's proof (b) lowers W and M by text replacement and does not assert that the replacement took effect.
The two literals match lines 83 and 84 of the file, read.
MINOR 2: ruling 4's bench patch leaves two doc comments stacked above `answeringClient` in
`scripts/feed-bench.test.ts`; applied byte for byte.

## The file

`supabase/migrations/20261223050400_d81d8e25-abd6-4152-a22e-3ee275a9fa84.sql`

- sha256: `4407d190966398c3bc1c8e1e561946be9bdc7a7bd5f6565c3a372261877536c0`
- Mark: `20261223070000`, chained after `20261222220000`.
- Creates: `find_passing(uuid[],jsonb)` (md5 `56d00d8d4a0bdb5026598eb2288da179`),
  `find_bench(uuid,uuid,jsonb,boolean,integer)` (md5 `cac1bc7a6af2470219c1bf4a5b47d2bd`).
- Redeclares whole: `find_passes(uuid,jsonb)` (md5 `e22b6c16bbfe860d74ca51da50e1067e` →
  `a820a6bc4e26cd96146fd737ffffb948`), `find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)` (md5
  `5866e0d5dd8e1c1b735703ac9895cf52` → `37a0b8d26078fd691622ce7c13cf4a40`).
- Grants: the four to `service_role` alone.
- `find_ids` changes in three places: the filter condition asks `find_passing` once for the ids read; the walk reads
  its W rows as `w` and returns the passing ones in order; the exact-set read does the same. W, M and K are 2000,
  20000 and 5.
- Proofs, on scratch rows under a sentinel rollback: (a) bodies, headers and grants; (b) four sorts by three filter
  kinds (pick, number range, price range) equal to the per-row test as it stood and to literal answers, at the file's
  bounds, at W 2 / M 4 (the exact set) and at W 2 / M 0 (walks only); (c) `find_passes` as before for every ad, no ad
  and no filter, and `find_passing`'s set answers; (d) `find_bench`'s page and count answers and its run bounds.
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

`apply d81d8e25 → expect mark 20261223070000`

pre-stop scan: 8 of 8, d81d8e25

`db:proof PASS (production-shaped) — applied 729/729, the turn's 13 file(s) applied after the reference rows were planted, acceptance check OK (166 write doors), CLI 2.120.0, cold, 147 s`

## For ruling 5, before the bench runs

- HYPOTHESIS, not tested: `find_bench` makes all its runs (33) in one statement, so it may meet the statement timeout
  of the service role's API connection. At the last run's round trips less about 100 ms of network, the count would
  take about 15 s in one statement and "no match" about 13 s on the OLD walk. I did not find in the repository which
  timeout `service_role` has on ethio-staging. A read settles it:
  `SELECT rolname, rolconfig FROM pg_roles WHERE rolname IN ('authenticator', 'service_role');`
  `feed_bench` has the same form, and its calls take a few milliseconds each.
- The new walk tests all the rows it reads (up to W) even when the page fills early, as ruling 4 words it; the old one
  stopped at the page's last row. The bench will show what that costs a common filter.

## This turn

- Ruling 4 saved (sha256 as stated); its bench patch applied by `git apply` as its own commit.
- `bunx vitest run scripts --maxWorkers=2`: 213 files, 1290 passed, 1 skipped. `bun run typecheck` and
  `bun run lint` clean.
- `bun run checks`, whole, on the final code tree: `checks (fast): 27 PASS · 0 FAIL · 1085s`; last line
  `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1167s`. NOT RUN: the jobs that need a backend, a browser, GitHub, a linux
  binary or an install. 1 NEAR: `/admin/listings_/$listingId_/edit` 440.6 / 441 KiB, local; this turn's two commits
  change nothing under `src/`, and ruling 3 leaves the ceilings to `dev`, whose merge CI measures.
- This push's CI preflight is expected to answer STAGING BEHIND until file 13 is applied; it is not re-run.
- `origin/dev` is `de4b60884`. No path is in both diffs. Not merged, not rebased.
- Scratch copies under `/tmp/ethio-scratch/cursor-s5-a/` are the operator's to remove.
