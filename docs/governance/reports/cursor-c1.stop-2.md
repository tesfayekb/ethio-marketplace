STOP — cursor-c1 part A (STEP 5): a browser spec line the brief did not enumerate
DONE: STEP 4 whole (13 commits after the ruling's patch), STEP 5 browser runs by id, `--retries=0`, alone (below)
LEFT: STEP 5's one open line (SCD-15), then STEP 6 (the gate, the self-review, the one push), STEP 7 (the report)
CI: not yet run (nothing of this chat's commits was pushed before this stop; base `a92067b2c` was the last completed run, SUCCESS, read at the first stop)
FILES:
- docs/features/screening-pipeline.md
- docs/governance/briefs/cursor-c1-ruling-1.md
- docs/governance/briefs/cursor-c1.md
- docs/governance/reports/cursor-c1.stop-1.md
- e2e/helpers/screening-moves.ts
- e2e/screening-pipeline.spec.ts
- e2e/screening-readings.spec.ts
- roadmap.md
- scripts/conformance/migration-guards.test.ts
- scripts/conformance/migration-guards.ts
- scripts/doors/check-doors-allowlist.txt
- scripts/doors/manifest.txt
- scripts/doors/permission-register.txt
- src/features/admin-listings/edit-listing.test.ts
- src/features/admin-listings/listing-refusals.ts
- src/features/admin-listings/photo-remove.test.ts
- src/features/admin-listings/undo-edit.test.ts
- src/i18n/locales/am-member.ts
- src/i18n/locales/en-member.ts
- src/integrations/supabase/types.ts
- src/lib/door-codes.generated.ts
- src/routes/api/listings/publish.ts
- src/routes/api/publish.test.ts
- src/routes/api/translate-test.route.test.ts
- src/routes/api/translate-test.ts
- src/server/jobs/screening-run.test.ts
- src/server/screening/claim-shape.ts
- src/server/screening/doors.test.ts
- src/server/screening/doors.ts
- src/server/screening/judge-material.test.ts
- src/server/screening/worker-types.ts
- src/server/screening/worker.test.ts
- src/server/screening/worker.ts
- supabase/migrations/20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql
- supabase/migrations/20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql
- supabase/migrations/20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql
- supabase/migrations/20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql
- supabase/migrations/20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql
- supabase/migrations/20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
- supabase/migrations/20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql

THE QUESTION. `e2e/screening-pipeline.spec.ts` SCD-15, line 1796, asserts that a hold a reviewer places by hand carries no `severe` key (`toBeUndefined()`). Migration file 7 (`20261209050700`, INC-1551, already on ethio-staging) makes `transition_listing_core` write the key on every hold: `true` for the service role's hold, `false` for a hold placed by hand. The run read `false`. The assertion is therefore stale by design, not by a defect: it fails in `mobile-360` and `desktop-1280`, with the message "SCD-15: a hold by hand carries no severe mark".
Rule 20: "a spec change the brief did not enumerate is a STOP naming the test and line." The brief's census did not name SCD-15. I have not edited it.
The change I would make, on your word: line 1796 `.toBeUndefined()` becomes `.toBe(false)`, line 1795's message becomes "SCD-15: a hold by hand carries severe false", and the comment above line 1790 says "carries a false mark" in place of "carries no mark". Nothing else in the spec moves. (The ruling and the brief name no other expectation on a hand hold; I searched `e2e/` for `severe` on the held path and found this one.)

THE BROWSER RUNS (staging, preflight migration parity OK), each alone, `--retries=0`, both projects, output under `/tmp/ethio-scratch/cursor-c1/runs/`:
- screening-readings SRL-4, SRL-6: 4 passed; SRL-5, SRL-7: 4 passed.
- screening-pipeline SCP-2, SCP-4..7, SCD-1, SCD-2, SCD-3, SCD-5, SCD-6, SCD-7: 22 passed.
- screening-pipeline SCD-8, SCD-9, SRA-1, SCD-10, SCD-14: 10 passed; SCD-15: 2 FAILED (the line above); SCD-4: see next line.
- SCD-4 failed in one project in each of two runs when both projects ran it at the same moment (its emergency stop closes every market's switch, so the second project's first read sees 0 where it expects 1). Run alone with `--project=mobile-360` and then `--project=desktop-1280` it passed in each (2 of 2). SCD-4 touches none of this lane's code; I report the collision (K2) and change nothing.
- screening-judge SJB-1..4, SJA-9..12, SST-5, SPM-1: 20 passed.
- admin-screening SC-19: 2 passed.
- Not run, with the reason: SCD-11, SCD-12, SCD-13 (none calls `pipelineMove`, `claimOne` or the worker; they read doors this lane did not change), SC-15 (my first list named it; its body calls none of the changed helpers).

I need: `continue` with the SCD-15 edit above (or your own wording), or a ruling that leaves the line as it is and changes the migration instead (the migrations are on staging, so I would not expect that).
