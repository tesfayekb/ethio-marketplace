STOP — cursor-s5-a part C: the bench asks find_bench one run a call; it needs a bench run this lane may not make

DONE: parts A and B (STEPS 1 to 5, the further files); STEP 6's code, the bench inside the database, one run a call; STEP 7's spec; rulings 4 and 5
LEFT: the bench run; contract 10's judge, W, M and K; STEP 7 (FND-1 to FND-10), the owed run, STEP 8 and the final report (ruling 6)

CI: (the last run read for this branch, before this push)

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `641ff501d70e030871a4c8b23ef38dddd86d81d7` (short `641ff50`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-23T05:47:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51257125110
- Lanes: skipped: draft pull request
```

Its one red was the staging preflight (STAGING BEHIND) for file 13, since applied and read back (ruling 5).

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
docs/governance/briefs/cursor-s5-a.md
docs/governance/reports/cursor-s5-a.stop-1.md
docs/governance/reports/cursor-s5-a.stop-2.md
docs/governance/reports/cursor-s5-a.stop-3.md
docs/governance/reports/cursor-s5-a.stop-4.md
docs/governance/reports/cursor-s5-a.stop-5.md
docs/governance/reports/cursor-s5-a.stop-6.md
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

Review: READY · 0 BLOCKER · 2 MAJOR · 2 MINOR · on fcddac1 · tree 6949e59e6815f612a5f1f23a9e9ebb034c2b3461

MAJOR 1: contract 10 is unmeasured inside the database.
MAJOR 2: FND-1 to FND-10 have not run anywhere (ruling 6 makes the pull request ready before the final push).
MINOR 1: file 13's proof (b) lowers W and M by text replacement and does not assert that the replacement took effect
(as stop 5).
MINOR 2: two doc comments stand above `answeringClient` in `scripts/feed-bench.test.ts`, from ruling 4's patch (as
stop 5).

## This turn

- Ruling 5 saved (sha256 283da931ae42d1b2204aa9c8fe78ca63cc7db12863354efb89a850235edb0ddf, as stated); its patch
  applied by `git apply` as its own commit (`fcddac18c`). No migration.
- `bunx vitest run scripts/feed-bench.test.ts`: 17 passed.
- `bun run checks`, whole, on `fcddac18c`: `checks (fast): 27 PASS · 0 FAIL · 1095s`; last line
  `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1183s`. NOT RUN: the jobs that need a backend, a browser, GitHub, a linux
  binary or an install.
- 3 NEAR, local: `/admin/attributes` 341.6 / 342, `/admin/listings_/$listingId_/edit` 440.6 / 441, entry JS
  215.6 / 216 KiB. No file under `src/` changed since stop 4, and ruling 3 leaves the ceilings to `dev`, whose merge CI
  measures.
- `origin/dev` is `de4b60884`. No path is in both diffs. Not merged, not rebased.
- Scratch copies under `/tmp/ethio-scratch/cursor-s5-a/` are the operator's to remove.
