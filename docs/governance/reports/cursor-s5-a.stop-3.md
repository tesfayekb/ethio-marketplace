STOP — cursor-s5-a part B: contract 13's first patch does not apply at STEP 4
DONE: part A (STEPS 1 to 3); of STEP 4, the types patch
LEFT: of STEP 4, `inc-1903.patch`, `inc-1908.patch` and ruling 2's further migration file; STEPS 5 to 8

CI: (the last run read for this branch)

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a030b3765c5b060d85ff1db75f197dc7b27e37da` (short `a030b37`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-22T16:45:27Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51110159326
```

Ruling 2 read that red as STAGING BEHIND alone, closed by the apply.

FILES:

```
docs/features/attributes.md
docs/features/feed-engine.md
docs/features/imports.md
docs/governance/briefs/cursor-s5-a-ruling-1.md
docs/governance/briefs/cursor-s5-a-ruling-2.md
docs/governance/briefs/cursor-s5-a.md
docs/governance/reports/cursor-s5-a.stop-1.md
docs/governance/reports/cursor-s5-a.stop-2.md
docs/governance/reports/cursor-s5-a.stop-3.md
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
src/integrations/supabase/types.ts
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

Review: READY · 0 BLOCKER · 3 MAJOR · 2 MINOR · on ec1aa1a · tree 9806e7b06cf1666429320820c10e5304733ba32e

The three MAJOR are stop-2's, decided by ruling 2 (decision 3) and not yet built. The review of this stop read the one
code change since stop-2, the types patch.

## The refused hunk

`git apply --check` of `inc-1903.patch` (sha256 31528188de8d15002364c62ae630bb7137175e02723f6970d7dd14f2fcbfdfbe,
equal to `expected.txt`):

```
error: patch failed: scripts/doors/manifest.txt:215
error: scripts/doors/manifest.txt: patch does not apply
```

The hunk is `@@ -215,7 +215,7 @@` of `scripts/doors/manifest.txt`: it adds `paused` to
`edit_my_listing(uuid,jsonb,uuid[],text)`'s refusal codes. Its second trailing context line is
`feed_page(uuid,uuid,jsonb,integer)`'s line, to whose codes this lane's `22dc67c72` added `badShape`. Nothing of the
patch is applied.

- On the base `4c9cb1231` the whole patch applies (checked against a temporary index).
- On the branch its other six files apply (`--exclude=scripts/doors/manifest.txt`).
- `inc-1908.patch` (sha256 77dd00bc47cf22367881df39113a1ce69e0dbea2b4479494295401fb0ee3ebe4, equal) applies by
  `--check`. It is not applied: the brief orders it after the first.
- Tried in a throwaway copy, `/tmp/ethio-scratch/cursor-s5-a/patch-tree` (the tracked tree, `node_modules` linked;
  the operator's to remove): `git apply -C1` applies all seven files of `inc-1903.patch`, then `inc-1908.patch`
  applies; `scripts/doors`, `refusal-readers`, `door-words`, `pattern-sites` and `route-budgets` answer
  "Test Files 8 passed (8), Tests 66 passed (66)"; `check-doors static OK: 308 manifest lines`. The whole scripts
  suite, typecheck and lint were not run there.

## The question

Which should STEP 4 do?

1. Apply `inc-1903.patch` with `git apply -C1` (one line of context on each side). The change is the patch's own.
   Proposed.
2. Take a patch the supervisor rebuilds on the branch's head.

## This turn

- Ruling 2 saved as `docs/governance/briefs/cursor-s5-a-ruling-2.md`, sha256
  eb229fbdc9292898bd613be8b17acbb344aa550877e7ad08110d8f3b25e278fb.
- The types patch (sha256 6b519160ce639cf0b064332f3f749ca405259204fff57c385b606ca35de60841) applied by `git apply` as
  its own commit, `ec1aa1a6d`.
- `bun run checks` on that tree: `checks (fast): 27 PASS · 0 FAIL · 1083s`; last line
  `checks: 39 PASS · 0 FAIL · 30 NOT RUN · 1179s`. NOT RUN: the jobs that need a backend, a browser, GitHub or an
  install.
- `origin/dev` moved from `4c9cb1231` to `7f5ee8dc2` ([#253](https://github.com/tesfayekb/ethio-marketplace/pull/253),
  Lovable). No path is in both diffs. Not merged, not rebased. Its CI run 51122495172 is SUCCESS. It changes
  `scripts/route-budgets.mjs` and `scripts/check-bundle-size.mjs`.

## For STEP 8: first-download

The same run notes four ceilings in the NEAR band: `/admin/attributes` 341.6 / 342, `/admin/listings` 346.6 / 347,
`/admin/listings_/$listingId_/edit` 440.7 / 441, and entry JS 215.6 / 216 (grew +0.1, +0.1, +0.2 and +0.0 since the
base). The run on `22dc67c72` noted none; why the two differ is not established. No ceiling is moved at this stop.

## Correction to stop-2

Its census lines "chunk-graph: not applicable — no client module changes in this task" and "first-download: no client
module changes" were wrong. This lane changes two client modules, `src/lib/reader-failure.ts` and
`src/features/permissions/door-permissions.generated.ts`.
