MIGRATION — cursor-stage3-sec1 part B: one further file, corrected by ruling 2: the severe strike holds the record of a person's decision, and an AI's quote is read in the person's own words
DONE: ruling 1's types patch (point 1); ruling 2's points 1 to 5; steps 0, 1, 2
LEFT: ruling 1 point 5 (`src/server/messages/judge.ts` and its test) and steps 4, 5, 6 (contract 3's test, contract 10's conformance check, browser tests by id, contract 12's documents, the report)
CI: last read, the previous push of this stop:
- Commit: `f924f5ab4ab02edb67dcd356350d8b343edab880` (short `f924f5a`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-31T17:00:58Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53002369597
The one failed job of that run is `E2E preflight (migration parity, staging)`.
FILES: (`git diff --name-only 855cf75b8`)
docs/governance/briefs/cursor-stage3-sec1-ruling-1.md
docs/governance/briefs/cursor-stage3-sec1-ruling-2.md
docs/governance/briefs/cursor-stage3-sec1.md
docs/governance/reports/cursor-stage3-sec1.stop-1.md
docs/governance/reports/cursor-stage3-sec1.stop-2.md
roadmap.md
scripts/conformance/holds.test.ts
scripts/conformance/holds.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/doors/permission-register.txt
src/integrations/supabase/types.ts
src/server/age/age-quote-fixture.json
src/server/age/age-words.test.ts
supabase/migrations/20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
supabase/migrations/20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
supabase/migrations/20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
supabase/migrations/20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
supabase/migrations/20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
supabase/migrations/20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
supabase/migrations/20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
supabase/migrations/20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 88da896 · tree 6845c2c7cf4c26ddb617432b02937d14a428041a

## The migration

| File (`supabase/migrations/`) | sha256 | Mark |
| --- | --- | --- |
| `20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql` | `0360444c3ef737c05a9eb7270f99c90dbfe08ac96381f83f4e06af949f2d1eaf` | 20261231230000 |

apply f983ace0 → expect mark 20261231230000

It chains after the mark 20261231130600.

| Function | | md5 before | md5 after, `md5(replace(prosrc, chr(13), ''))` |
| --- | --- | --- | --- |
| `standing_apply(uuid,text,text,uuid,text,timestamptz)` | redeclared | fe154b7fcee9c30795389774d114530c | 0d617c25166c6b44fd7864193399f8b1 |
| `transition_listing_core(uuid,text)` | one line, computed insertion | 0a51b47f58c4328b3b76c59acca1ea87 | 47b1d4fbd8e95dfe07721044da4c62a2 |
| `appeal_person_apply(uuid,text,uuid)` | redeclared | f072fe68cb634183a1b07c01102923e7 | 2938250d564ba31fb319d79ea58c7df2 |
| `minor_quote_said(...)` | new, service only | | 5ac95145db297c09e3c3b6c0f32c6e2f |
| `minor_check_record(...)` | redeclared | ff77ef5798fa76b1666b3021104beeaa | 1e87d60327200ce1dc9baae576355ac1 |
| `minor_pause_write(uuid,text,uuid,text)` | redeclared | 30f1f0d0bbd8be8e2c7a5617ca4df0d9 | 71cfc9e43b3d900b3e03a6175ad6ccff |

`standing_strike_waits` is not created and `message_frozen` is not redeclared. The quote part is byte for byte as before.

## The calls that carry a person's decision to `standing_apply` (ruling 2, point 2)

| Item | A person releases | A person refuses |
| --- | --- | --- |
| Ad | `admin_decide_exception` → `transition_listing_core`, its ladder line | the same road; the line now covers `rejected` (added here) |
| Message | `message_person_decide` → `screening_apply` → `message_release_refusal` | `message_person_decide` → `screening_apply`, its hide's ladder call |
| Question | `appeal_person_apply` → `screening_apply` → the appeal's close → the trigger `standing_appeal_overturned` | `appeal_person_apply`, its upheld outcome (added here) |

`question_person_hide` carries the refusal of a part that was showing, through `screening_apply`.

Proofs, on scratch rows under a sentinel rollback, the reviewer without `standing:decide`: an ad, a message and a question each held by a judge and undecided (stopped); a judge's pass of an appeal on each (`unchanged`, still stopped); released and refused by a person, each by its road (`lifted_at` set, not stopped); the rows removed after the decision (not stopped); held again, a judge's later pass on a question's other part (`unchanged`), then the rows removed by the proof's own delete (still stopped); a severe strike born of a person's refusal is born lifted (ad, message, question); the three roads of `standing_apply` each by itself; a strike that is not severe is overturned by a lifted hide as before. The proof removes the scratch appeals' jobs before the rows, because inside one transaction a job's cascade and its update meet.

The quote proofs are unchanged.

pre-stop scan: 8 of 8, f983ace0

Guard lines of `bash scripts/check-migrations.sh`: Born-closed, Definer, Self-marking, Public-surface, Real-row proof, Spanning-literal, Raw-md5, CF-SQLC-1/2/3, Random-text, Mark and EXPLAIN-text guards OK; `Migration guard OK.`

## The two MINOR findings

- Removing a held severe ad (enforcement) records no verdict, so its stop stands and the ad can no longer be approved or refused; a super admin's restore is the one way back. This follows ruling 2; INC-1794 names messages and questions only.
- One narrow path ends a stop that nobody approved as such: staff remove the held ad, a super admin restores it, the judge passes it, a staff member edits it, the owner closes and reopens it. The reopen calls the ladder, and the edit's person `pass` is then the newest verdict.

## Checks on the stop's tree (88da896)

- `bun run db:proof --fresh`:
  - `db:proof PASS — applied 831/831, acceptance check OK (231 write doors), CLI 2.120.0, cold, 258 s`
  - `db:proof PASS (production-shaped) — applied 831/831, the turn's 8 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 252 s`
- `bun run typecheck` and `bun run lint`: exit 0.
- `bunx vitest run scripts src/server/age --maxWorkers=2`: `Test Files  240 passed (240)` · `Tests  1399 passed | 1 skipped (1400)`.
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1240s`; its fast line: `checks (fast): 28 PASS · 0 FAIL · 1142s`. NOT RUN, as at stop 1: the GitHub-only steps (Actions API, artifacts, SARIF upload), the dependency installs, the linux-only actionlint binary, dev's job times, the staging preflight, the browser lanes and promote.
- Browser tests: none run (none before `continue`).

Expected red until the apply: the staging preflight.

## Departures

- `appeal_person_apply`'s new call is a backstop: a severe item is refused an appeal at the door. `admin_decide_appeal`'s upheld outcome for an ad writes a person's refusal and calls nothing; it is left so, a severe held ad having no appeal to decide.
- I first put one call in `screening_person_verdict`, the writer of every person's verdict. The door guard (DOORS-4) refused it, because the staff edit doors would then reach the ladder. It was replaced by the two calls above before any push.
- One hook refusal earlier in this stop, mine: I appended version probes that passed code on a command line; rule 50 refuses that, and I did not retry it.
- `origin/dev` has moved to `62d7b163b` and is not merged, as ruled.

## Limits

No screen. An AI's grant on a first appeal still ends a pause (DEC-725 (3)). INC-1793: a message or question that only the second reader passed has no staff list. INC-1794: no door lets a person decide a severe hidden message or question, so their stops stand until it exists. The comment beside `transition_listing_core`'s ladder call ("when the caller holds the standing permission") is older than this rule. The sender's line for `releasedUndelivered` is not on this branch; `dev` has it (`src/features/messages/message-sheet-body.tsx`). Local runs use the stand-ins.
