STOP — cursor-wider-market-files step 7: IMK-7 cannot be shown red on the base's door
DONE: parts S1 to S7, steps 0 to 6, and step 7 up to the push
LEFT: a ruling on the two questions below; then `gh pr ready`, the report, CI green and the comment
CI: the last run read for this branch (run of f0d6379; the one red job was the staging preflight, which the apply answered). Dev at 451e1ee71 is green (run 52328851645).

# CI Status (auto-generated — do not edit by hand)

- Commit: `f0d637966bb63560707a7618f6df69b44ad2f927` (short `f0d6379`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-28T15:13:06Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52320389826

FILES:
docs/features/attributes.md
docs/features/categories.md
docs/features/geography.md
docs/features/imports.md
docs/features/routes.md
docs/governance/briefs/cursor-wider-market-files-ruling-1.md
docs/governance/briefs/cursor-wider-market-files.md
docs/governance/reports/cursor-wider-market-core.report.md
docs/governance/reports/cursor-wider-market-files.stop-1.md
e2e/admin-attributes-editor.spec.ts
e2e/admin-attributes-import.spec.ts
e2e/admin-attributes-library.spec.ts
e2e/admin-categories-console.spec.ts
e2e/admin-categories-lifecycle.spec.ts
e2e/helpers/categories.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/posting-routes-catalog.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/catalogue-readers-allowlist.txt
scripts/conformance/catalogue-readers.test.ts
scripts/conformance/catalogue-readers.ts
scripts/conformance/catalogue-readers.txt
scripts/conformance/e2e-helpers-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/scratch-market-removal.ts
scripts/doors/allowances/cursor-wider-market-core-allowlist.txt
scripts/doors/allowances/cursor-wider-market-files-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routeTree.gen.ts
src/routes/api/admin/exports.test.ts
src/routes/api/categories.examples.test.ts
src/routes/api/categories.examples.ts
src/routes/api/categories.tree.test.ts
src/routes/api/categories.tree.ts
src/server/imports/csv.test.ts
src/server/imports/gate.test.ts
src/server/imports/gate.ts
src/server/imports/registry.ts
supabase/migrations/20261229150000_97254708-52d9-46eb-bba8-86b7c6e0a55a.sql
supabase/migrations/20261229150100_693002e1-2ebd-4e26-acec-55ad76672b98.sql
supabase/migrations/20261229150200_aa557637-9896-45ef-b5b0-79f4d5b32046.sql
supabase/migrations/20261229150300_6dcdef84-fbc2-46e8-a111-e90ae1952203.sql
supabase/migrations/20261229150400_e2787d5d-5787-47f7-af60-4f3b9d0b8e9b.sql
supabase/migrations/20261229150500_0fee3373-bb8a-4843-8db6-1e90471621a0.sql
supabase/migrations/20261229150600_fdfad98f-2afd-4b52-b6ec-ed9c1351d01f.sql
supabase/migrations/20261229150700_70d020be-de5a-4084-acb9-85b1171ee7fa.sql
supabase/migrations/20261229150800_10063ae8-08b0-4370-ae71-0662d2730cce.sql
supabase/migrations/20261229150900_0e24087a-f73e-4acd-ad46-0ed30b85750c.sql
supabase/migrations/20261229151000_6c6b399e-08db-43f0-9675-dd8e1fe438c6.sql
supabase/migrations/20261229151100_5379be7e-96e5-44a7-bb5a-75998bf2e954.sql
supabase/migrations/20261229151200_b0cf3aa6-b493-4e4d-82c2-724090a13119.sql
supabase/migrations/20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql
supabase/migrations/20261229151400_33a00b77-9161-423e-a05f-5e2ee42e1313.sql
Review: READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on 30fb032 · tree 00d12a1b7421efd75a67143cf721cf423a1812bf

## Questions

1. IMK-7 and premise 8 (the MAJOR). The brief asks for IMK-7 red on the base's door.
   Staging has held the new door since the apply of stop 1, browser tests may target only
   ethio-staging or CI's temporary backend (both hold the new door), and no other database
   is allowed. So the red cannot be run. What stands instead, stated as such: the newest
   earlier `CREATE OR REPLACE` of `admin_upsert_attribute`
   (`20261201144400_…:338,466`) stores `p_options` as given, and `toOptionsJson` names no
   `facts`, `swatch` or `markets` — both read, not run. Proof (c) of file 11 runs the new
   door's keeping of the three. Do you accept IMK-7 without its red?
2. IMK-6's place. The brief names `e2e/admin-categories-lifecycle.spec.ts`, which holds 26
   tests, its ceiling in CF-E2E-SIZE-1/3 (a 27th fails the law, and a ceiling only
   falls). IMK-6 is in `e2e/admin-categories-console.spec.ts` (17 tests before it). Do you
   accept the move?

## The fifteenth migration (ruling 1, item 4)

- `supabase/migrations/20261229151400_33a00b77-9161-423e-a05f-5e2ee42e1313.sql`
- sha256 `067a795db66b2307dba4ef11f7f4bd30d827d8180128008e61531b8f82b7137f`
- body md5 of `category_examples_view_build(text)`: `245d3c8e98f20779c97c05a6eed6b9ed`
- apply 33a00b77 → expect mark 20261229161400

This push carries it. The staging preflight is expected to be red until it is applied.

`bun run db:proof --fresh`, last lines:

```
db:proof PASS — applied 808/808, acceptance check OK (230 write doors), CLI 2.120.0, cold, 240 s
db:proof PASS (production-shaped) — applied 808/808, the turn's 15 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 232 s
```

## The gate

`bun run checks` on dfe9ace:

```
checks (fast): 28 PASS · 0 FAIL · 1014s
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1111s
```

The 30 NOT RUN are the classes stop 1 names: the Actions API steps, the linux-only
binaries, the installs, the job-times fetch, the staging preflight, the browser merge,
`promote` and the SARIF upload. After it, one test file changed (30fb032, IMK-6 reads its
row and the preview's count): `bun run typecheck`, ESLint on the file and
`bunx vitest run scripts --maxWorkers=2` pass (`236 passed`; `1367 passed | 1 skipped`).

A run of the gate before it, on 847c4ba, had one FAIL: RXE-3, `SCOPE_RE` built with
`new RegExp`; it is a literal since dfe9ace.

First download, against CI's run of the same merge tree as the base (52284200928): 88
lines on each side; 83 equal, 3 up 0.1 KiB, 2 down 0.1 KiB (local against CI); no ceiling
moved; least headroom 0.6 KiB.

## The review's findings

- MAJOR: IMK-7 is not shown red (question 1).
- MINOR: IMK-6 is outside the named spec (question 2).
- MINOR: some commits were red on one guard and fixed by a later commit: dd2c7aa8e on
  CF-KIT-7 (fixed a0c1a54f8); 825949bc5 up to 847c4ba on RXE-3 (fixed dfe9ace).
- MINOR: CMS-6, CMS-7 and IMK-4 to IMK-7 have never run. The local run of
  `e2e/posting-routes-catalog.spec.ts` (the OWED RUN) stopped at the preflight:
  `STAGING BEHIND: apply 20261229151400_33a00b77-…sql`. CI is their first run.

## For the final report

- The three exact headers in the categories console, lifecycle and import-security specs
  are unchanged: the 21-column form is still accepted.
- IMK-2's "small or long code" is read as one or three letters; lower case passes, as the
  SQL reader raises it.
- The gate checks only that an option's `markets` is an object; its shape and codes are
  the database's.
- CMS-6's agreement reads a catch-all as the view's exclusion, not the rule's.

## Slips

- slip — a command that linked `.env` into a scratch copy of the base (for a base build)
  was refused by the hook (rule 50). Nothing in it ran and no other route to the file was
  tried; the base's sizes come from its CI log.
