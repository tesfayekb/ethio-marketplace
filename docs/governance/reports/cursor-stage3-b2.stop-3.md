MIGRATION — cursor-stage3-b2 ruling 2 point 1: file 3's proof (b) corrected in place (DEC-345), files 3 and 4 to apply
DONE: steps 0, 1, 2, 3; ruling 1 point 1; ruling 2 point 1
LEFT: steps 4, 5, 6, 7, 8 (with ruling 1 points 3, 5 and 6 and ruling 2 point 3)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `e7c7b28e19ffd9c33bea3338e8a8c19ffebf8de4` (short `e7c7b28`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-18T14:11:16Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50309883847
FILES:
docs/governance/briefs/cursor-stage3-b2-ruling-1.md
docs/governance/briefs/cursor-stage3-b2-ruling-2.md
docs/governance/briefs/cursor-stage3-b2.md
docs/governance/reports/cursor-stage3-b2.stop-1.md
docs/governance/reports/cursor-stage3-b2.stop-2.md
roadmap.md
scripts/doors/manifest.txt
src/lib/door-codes.generated.ts
supabase/migrations/20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
supabase/migrations/20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
supabase/migrations/20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on 104c9aa · tree 1ca918cf70aabdb83982643debfe3ca583b02187

The CI lines above are dev's root `ci-status.md` for the base `e7c7b28`, as at stops 1 and 2. The ruling names this branch's stop-2 run, 50412593552: one job red, `E2E preflight (migration parity, staging)` with STAGING BEHIND. It stays red until files 3 and 4 are applied.

Ruling 2 is saved as `docs/governance/briefs/cursor-stage3-b2-ruling-2.md` by a scripted copy, in its own commit (`cursor-stage3-b2: ruling 2 saved`). Its sha256 is `d9ea9d2c45951fb5a56f79351caf218443a84a8e9b2bb5f32a6fbeec47fe461a`. The package's `r2-edit.py` has sha256 `cf04b081e7132d04e97eeec6110ea265a493552646ac8116a683a3ac89ef07bf`. Both equal the carrier's `expected.txt`.

## The apply pairing (files 3 and 4 only, in this order)

```
apply 704dbce2 → expect mark 20261219020200
apply 5ac71272 → expect mark 20261219020300
```

## The correction

- `python3 <package>/r2-edit.py supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql` printed `1586 bytes removed` and `declaration removed`.
- The file's new sha256 is `931f2e00ca9d8e8729366ea00ad7fc36d7dc449c23c89f495396e114efc92948`, equal to the ruling's.
- `git diff --stat` of the commit `104c9aa` (`cursor-stage3-b2: file 3's proof (b) without the plan assertion`):
  ```
   ...010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql | 24 +---------------------
   1 file changed, 1 insertion(+), 23 deletions(-)
  ```
- The removed lines:
  - the plan helper `pg_temp.s3b2f3_plan` and its `REVOKE` line;
  - proof (b)'s plan block;
  - the `v_plan` declaration;
  - the header's clause about the plan.
- Every schema statement, mark, grant and function body is byte-identical. File 4 is unchanged (sha256 as at stop 2: `6fd8bf0b08965fd1d5508e64951341da7892ad568eb5a674725eb3ec9e9ce808`).
- My scratch generator's template for file 3 took the same script. Regenerating gives the same bytes (sha256 `931f2e00…`), so the bodies' md5s are stop 1's.
- Proof (a) of file 3 checks each body's md5 again in the run below.

## The checks on this tree

- `bun run db:proof --fresh`:
  - `db:proof PASS — applied 695/695, acceptance check OK (155 write doors), CLI 2.120.0, cold, 141 s`
  - `db:proof PASS (production-shaped) — applied 695/695, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (155 write doors), CLI 2.120.0, cold, 122 s`
- `bash scripts/check-migrations.sh`: exit 0, last line `Migration guard OK.`

## The review (rule 80), on `git diff 6e6617102..104c9aa`

- 0 BLOCKER, 0 MAJOR, 0 MINOR.
- The diff is the ruling's saved text and the script's removal, nothing else.
- Proof (b) still proves both things:
  - the two conversations of one time are read across two pages with no gap or repeat;
  - a lone `p_before` and a lone `p_before_id` are each `badValue`.
- The removed block cleared the request claims before (c). Proof (c) clears them as its own first statement, so nothing depends on that removal.
