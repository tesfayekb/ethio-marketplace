STOP — cursor-s5-a part C: contracts 8 and 10 need a feed bench run this lane may not make
DONE: parts A and B (STEPS 1 to 5, ruling 2's further file); STEP 6's code; STEP 7's spec; of STEP 8, the checks, the brief check and the self-review
LEFT: the bench run, contract 8's judge, W, M and K; the FND and owed runs; the final report

CI: (the last run read for this branch, before this push)

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e09290389ec4fc5562a7a268c9e1cefa518944ee` (short `e092903`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T18:28:09Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51132395841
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
docs/governance/briefs/cursor-s5-a.md
docs/governance/reports/cursor-s5-a.stop-1.md
docs/governance/reports/cursor-s5-a.stop-2.md
docs/governance/reports/cursor-s5-a.stop-3.md
docs/governance/reports/cursor-s5-a.stop-4.md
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
```

Review: READY · 0 BLOCKER · 2 MAJOR · 1 MINOR · on 295c5a0 · tree 71b88901ec040cf58ab6ed202688b3aa9335c023

MAJOR 1: contract 8's judge and contract 10's 100 ms bar are unmeasured (the question below).
MAJOR 2: FND-1 to FND-10 have not run anywhere. Locally the preflight answers STAGING BEHIND, and CI skips the browser
lanes on a draft pull request.
MINOR: stop-2's `feed_index_check_sweep` computes every ad's expected rows twice; not timed.

## The question

`scripts/feed-bench.ts` writes 100,500 rows to ethio-staging with the service key. Rule 50 lets this lane write there
only through the browser tests' scratch rows. Three things are needed, in this order:

1. Supervisor: apply the further file on ethio-staging.
   `apply 5b0c7f2e → expect mark 20261222220000`, sha256
   0f68d7719e5714e73c3e99bc94cb8bb67aa38f14b494e94826d4b9dddb930ceb.
2. Operator: run the "Feed bench" workflow on branch `cursor/s5-a` (Actions, Feed bench, Run workflow). Start it when
   no CI, Nightly E2E or Guard Proof run is queued, and push nothing while it runs. Its status file goes to
   `ci-evidence` under `docs/tracking/branches/cursor/s5-a/feed-bench-status.md`.
3. Supervisor: judge contract 8 against the base numbers below, judge contract 10, and set W, M and K (2000, 20000
   and 5 in `find_ids` today; a change is a migration).

Base numbers for contract 8 (run 50629832879 on 5b734e704, 2026-12-20, PASS), p95 ms: all everywhere 5.83, top country
4.29, leaf city 2.62, top city widening 2.92, page 50 by cursor 4.08, guest host country 3.63; page 15005 bytes.

Two limits of the run:

- The find shapes are timed as round trips from the runner, so their numbers include the network. `feed_bench` times
  `feed_page` only, and timing `find_page` inside the database would take a migration.
- Seeding now writes the answer rows too. The longer run is unmeasured; the job's limit stays 78 minutes.

## This turn

- Ruling 3's two patches applied, each as its own commit. Ruling 2's further file built; `bun run db:proof --fresh`
  PASS 728/728.
- The four routes, FNDR-1 to FNDR-6, FRD-1, FRD-2 and FRD-4, SEL-HS-1, the bench's find shapes (FB-15, FB-16) and
  `e2e/find.spec.ts` (FND-1 to FND-10, added to the `feed` area).
- `bun run checks`, first run on `6fc2cc61b`: one FAIL, RT-23 (the find refusal code was a plain `string`). Fixed in
  `1abb18612`. Second run, whole, on the final code tree: `checks (fast): 27 PASS · 0 FAIL · 1092s`; last line
  `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1174s`; 0 NEAR. NOT RUN: the jobs that need a backend, a browser, GitHub, a
  linux binary or an install.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-a.md --at 4c9cb1231`: `[check-go] no finding`.
- This push's CI preflight is expected to answer STAGING BEHIND until step 1 above (ruling 2, point 6); it is not
  re-run.
- `origin/dev` is `de4b60884` ([#255](https://github.com/tesfayekb/ethio-marketplace/pull/255)). No path is in both
  diffs. Not merged, not rebased.
- Scratch copies under `/tmp/ethio-scratch/cursor-s5-a/` are the operator's to remove.

## Premises the census corrected

- FND-10 asks for a rate override row. `rate_overrides` is per user, and `consume_rate_limit` does not read it. The test
  sets its own address's counter row in `rate_limits`, as PR-50 does. No dial is changed.
- FND-3 names a price range in ETB. The test uses a scratch currency at a scratch applied rate, because writing ETB's
  rate on the shared staging database would reprice every ad there.
