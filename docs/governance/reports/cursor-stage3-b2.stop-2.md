MIGRATION — cursor-stage3-b2 ruling 1 point 1: the four migrations moved after LPRICE's mark (names and marks only)
DONE: steps 0, 1, 2, 3; ruling 1 point 1
LEFT: steps 4, 5, 6, 7, 8 (with ruling 1 points 3, 5 and 6)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `e7c7b28e19ffd9c33bea3338e8a8c19ffebf8de4` (short `e7c7b28`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-18T14:11:16Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50309883847
FILES:
docs/governance/briefs/cursor-stage3-b2-ruling-1.md
docs/governance/briefs/cursor-stage3-b2.md
docs/governance/reports/cursor-stage3-b2.stop-1.md
roadmap.md
scripts/doors/manifest.txt
src/lib/door-codes.generated.ts
supabase/migrations/20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql
supabase/migrations/20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql
supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
supabase/migrations/20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 0e38e90 · tree 0769a6f7e75a06d2f3942dff0ec376b612474e12

The CI lines above are dev's root `ci-status.md` for the base `e7c7b28`, as at stop 1. The ruling names this branch's stop-1 run, 50369757200: one job red, `E2E preflight (migration parity, staging)` with STAGING BEHIND. It stays red on this push until the staging apply.

Ruling 1 is saved as `docs/governance/briefs/cursor-stage3-b2-ruling-1.md` by a scripted copy. Its sha256, `86a0256d7efef35574516e21adcf999fccc77c71509783a3786085a32da88b0e`, equals the carrier's `expected.txt`. Its premise was read: `git show origin/dev:supabase/migrations/20261218190000_f910fa5a-8cbc-4fac-bd86-143e6d813955.sql` line 65 (dev `196116b53`) inserts the mark `20261218210000`.

## The apply pairing (in this order)

```
apply 9d75af88 → expect mark 20261219020000
apply 0a385a09 → expect mark 20261219020100
apply 704dbce2 → expect mark 20261219020200
apply 5ac71272 → expect mark 20261219020300
```

## The files

| new name | old name | mark | sha256 |
|---|---|---|---|
| `20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql` | `20261218183000_…` | 20261219020000 | `58eba9f685efcd282784fc894a10d79bc03e1e3ef83e0d049751c11143f44f5b` |
| `20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql` | `20261218183100_…` | 20261219020100 | `1f7b8acd13a877e43e56c08fa5d7f18a5469924c44524f2cdfa902a57a20e662` |
| `20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql` | `20261218183200_…` | 20261219020200 | `00d94a28cc0709614867b992a0b6cad8f2a0e85041c5665e2376e883ee5295b5` |
| `20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql` | `20261218183300_…` | 20261219020300 | `6fd8bf0b08965fd1d5508e64951341da7892ad568eb5a674725eb3ec9e9ce808` |

- The change is the marks only: 21 lines in each direction across the four files. They are each file's own mark (its pre-check and its last line) and the previous file's mark in files 2 to 4's pre-checks.
- File 1 stays chained after `20261218080300`.
- No file names its own stamp, so no stamp in the text changed.
- Git records the four as renames. `bash scripts/check-deletions.sh 40bce1e83 HEAD` answers "No files deleted in 40bce1e83..HEAD.", so no deletion declaration is needed.

## md5 of every body (unchanged from stop 1)

No body names a mark. The generator's md5 lines for the moved files equal stop 1's line for line (`diff` empty):

- message_verdict_outcome 7d5922d254fbe6117d92b04bc8d5f8bc
- message_notify_received e1a39f46d6224b573501df0351a6b040
- screening_item_country e2847f628b485061975bb94685517ed4
- screening_material 459dc8e4b4ced61ec684ed16f3106fb6
- screening_enqueue b47c23d7c031b3dedfad79b795a0abed
- screening_gate 03066dfc67a1728fe003f892946b9576
- screening_person_verdict da0a8690d9b1330353b235882b9a299c
- screening_claim 57d79e609b002e59c16cb99fdee20c64
- screening_apply dd878f330a4c33821b95e4eb59b1d554
- message_frozen 1b9435076fe927d687707d90c47dd81b
- message_fallback ff432d77988420602caf96371f6897b2
- message_gate b439491493fabcd428c0c8f572a89b74
- my_conversations 4fa01857edd95059a6ec22651d21e5c7
- conversation_messages 479925472c8862729ad53d1ef07f3b03
- message_store 30aa50fae1f5f42b245ef9a0f978dad8

## The checks on this tree

- `bun run db:proof --fresh`:
  - `db:proof PASS — applied 695/695, acceptance check OK (155 write doors), CLI 2.120.0, cold, 114 s`
  - `db:proof PASS (production-shaped) — applied 695/695, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (155 write doors), CLI 2.120.0, cold, 111 s`
- `bash scripts/check-migrations.sh`: exit 0, last line `Migration guard OK.`
- The conformance tests that read `supabase/migrations`, plus `scripts/doors`: `Test Files 17 passed (17)`, `Tests 172 passed (172)`.

## The review (rule 80), on `git diff 40bce1e83..0e38e90`

- 0 BLOCKER, 0 MAJOR.
- MINOR 1: the commit `dd352c335` "cursor-stage3-b2: ruling 1 saved" also carries the four renames. `git mv` had staged them before that commit. Its tree holds the four new names with their old marks, so each mark sits below its file's stamp until `0e38e905b` writes the new marks. Rule 00 says a commit's title claims only what happened and a commit is never red; this commit breaks both, and it cannot be split without a reset or a rebase, which my git rules forbid. The branch head is whole and green-shaped (the checks above).
- Nothing else changes in this push, as point 1 says. Points 3, 5 and 6 belong to STEPS 5 and 7.

## Records (for the records turn, unnumbered)

- slip — cursor-stage3-b2: a `git mv` staged before an unrelated commit went into it (`dd352c335`); staging the moves only in their own commit, after `git status --short` shows a clean index, prevents it.
