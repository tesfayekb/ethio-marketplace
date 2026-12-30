MIGRATION — cursor-stage3-x7 ruling 1 point 2: the share slips over a full set alone

DONE: parts ruling 1 point 1 (the client types patch) and point 2 (the fourth migration file, the writer's document); steps 0, 1, 2, 3 and step 4's first commit
LEFT: parts contract 5 and the guard CF-DWR-7; the rest of step 4, steps 5 and 6

CI: the last run read, `origin/ci-evidence:docs/tracking/branches/cursor/stage3-x7/ci-status.md`, for stop 1's commit; its one failed job was the staging preflight, before the apply.

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `12643fffb39649f39cb1ceec26bcbe81431b9b8c` (short `12643ff`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-30T08:05:02Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52706362372
```

FILES: `git diff --name-only 12643fffb` (stop 1's push), and this report:

```
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x7-ruling-1.md
src/integrations/supabase/types.ts
supabase/migrations/20261230110300_181472a8-327f-4f01-9488-deae02267933.sql
docs/governance/reports/cursor-stage3-x7.stop-2.md
```

Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 6dddbac · tree 505395ed3bfecca6a8e01cdda0c972fdc9bada23

The two MINOR are stop 1's, both ruled on: file 1's size (accepted) and the topic switched off between a claim and its record (filed as INC-1786).

## The file

- File: `supabase/migrations/20261230110300_181472a8-327f-4f01-9488-deae02267933.sql`
- sha256: `4ac6f71763e7c052806dd609f8a04f73d1d4db6557e61217503e8ad0d80bc236`
- Mark: `20261230130300`, chained after `20261230130200`
- Creates `desk_writer_slips(integer, integer, integer, integer)`: IMMUTABLE, service role only, no number of the bar in it.
- Redeclares `desk_writer_bar(text)`: one line differs from the applied body, `slipping`, which is now that function's answer with the bar's count and share. A `diff` of the two declarations shows that line alone. Grants restated.
- Sets the comment on `desk_write_claim(integer, text)`.
- Proofs: (a) both functions closed to browser roles and open to the server; (b) no mark, one wrong among five, 99 with none right: not slipping; 100 with 96 right: slipping; 100 with 97: not; (c) the bar under a scratch stamp with its own count of scratch marks, all made now: one wrong too many slips and is not met, the share exactly is met and does not slip.
- apply 181472a8 → expect mark 20261230130300

| Function | Old | New |
| --- | --- | --- |
| `desk_writer_bar(text)` | `e4b0966648a086218906ba32d2d29089` | `51653057bad066e4c7fa3de20e8f7ad5` |
| `desk_writer_slips(integer,integer,integer,integer)` | new | `feb8e4c7dcb484304e035dd4c7524de9` |

## Proof lines

- `db:proof PASS — applied 819/819, acceptance check OK (230 write doors), CLI 2.120.0, cold, 216 s`
- `db:proof PASS (production-shaped) — applied 819/819, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 222 s`
- `bunx vitest run scripts`: `Test Files  238 passed (238)` · `Tests  1373 passed | 1 skipped (1374)`
- `bun run typecheck` and `bun run lint`: clean.
- `scripts/check-migrations.sh`: `Self-marking guard OK (floor 20260817054246).`, `Born-closed guard OK`, `Definer guard OK.`, `Public-surface guard OK`, `Real-row proof guard OK`, `Spanning-literal guard OK`, `Raw-md5 guard OK`, `Random-text guard OK`, `Mark guard OK`, `EXPLAIN-text guard OK`, `Migration guard OK.`
- pre-stop scan: 8 of 8, 181472a8

`bun run checks` was not run again for this stop: it passed whole before the turn's first push (stop 1), and step 6 runs it on the final tree.

Expected red on the pull request until the apply: the staging preflight alone.

## Departures

None beyond stop 1's, which ruling 1 accepted.
