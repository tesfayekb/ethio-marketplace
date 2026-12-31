MIGRATION — cursor-stage3-sec1 part B: one further file, a severe stop waits with its item and an AI's quote is read in the person's own words
DONE: ruling 1's types patch (point 1) and the one further file (points 2 and 3); steps 0, 1, 2
LEFT: ruling 1 point 5 (`src/server/messages/judge.ts` and its test) and steps 4, 5, 6 (contract 3's test, contract 10's conformance check, browser tests by id, contract 12's documents with the one sentence on a stop whose item is gone, the report)
CI: last read, the stop-1 push:
- Commit: `056ddcc5def2641c1edd7854dcbc1f89416cb2e8` (short `056ddcc`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-31T12:30:41Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52962954662
The one failed job of that run is `E2E preflight (migration parity, staging)`; the lanes were skipped on the draft.
FILES: (`git diff --name-only 855cf75b8`)
docs/governance/briefs/cursor-stage3-sec1-ruling-1.md
docs/governance/briefs/cursor-stage3-sec1.md
docs/governance/reports/cursor-stage3-sec1.stop-1.md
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
Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on cb01cb6 · tree 7306eb63e5df71e685380346ce4e74e15feeac87

## Questions for the supervisor (the two MAJOR findings)

Both concern when a severe stop ends. The file follows the ruling's wording for both, and it can still change before it is applied.

Q4, ruling point 2: the question rule reads whether a part is hidden now. Whether a question's stop should hold through every later change of the question before a person decides is for you to rule; the case is described in the chat.

Q5, ruling point 2: only an ad has a door for the person's decision. A severe held ad is decided at `admin_decide_exception` (release or refuse); the reviewer's door `admin_review_listing` refuses it. For a severe hidden message or question I found no door: the reversal and the AI review answer `severeStays`, an appeal is refused `severeNoAppeal`, and a report's `confirm` acts only on a message that is not hidden. Under the ruled rule those stops stand until a door exists.

## The four MINOR findings

- The writers' proof reads the real `ai_features` row of `age_check`, as file 6's proof does. The scratch market's row overrides its switch; a site-wide budget stop in the month of the apply would fail the proof. Parking the row would turn the site's feature on (G27).
- The message and question decisions are proven through the writers `message_person_decide` and `screening_person_verdict`, there being no door (Q5).
- Fixture: the ruling asks for a cut quote "from the middle of a longer sentence in two more scripts of the fixture". The fixture holds two scripts, Latin and Ethiopic, and I write no Amharic. Added: a Latin quote cut from the middle of a longer sentence, and the two seeded Ethiopic forms cut out of a range.
- The sentence in `docs/features/` on a stop whose item is gone lands with contract 12, after `continue`.

## The migration

| File (`supabase/migrations/`) | sha256 | Mark |
| --- | --- | --- |
| `20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql` | `a8956266c50228c72a249a3500e62ff98759d2c63e82bf05d138e54d1e8ca966` | 20261231180000 |

apply f983ace0 → expect mark 20261231180000

It chains after the mark 20261231130600.

| Function | | md5 before | md5 after, `md5(replace(prosrc, chr(13), ''))` |
| --- | --- | --- | --- |
| `standing_strike_waits(text,uuid)` | new, service only | | 0fbf6fcb9bb2508544f5187d0147192d |
| `message_frozen(uuid)` | redeclared | a41c8375be577ec0bae917916c45f76e | 3ba33807d7a0ac24c34ce635dcdcf546 |
| `minor_quote_said(...)` | new, service only | | 5ac95145db297c09e3c3b6c0f32c6e2f |
| `minor_check_record(...)` | redeclared | ff77ef5798fa76b1666b3021104beeaa | 1e87d60327200ce1dc9baae576355ac1 |
| `minor_pause_write(uuid,text,uuid,text)` | redeclared | 30f1f0d0bbd8be8e2c7a5617ca4df0d9 | 71cfc9e43b3d900b3e03a6175ad6ccff |

Proofs, on scratch rows under a sentinel rollback:

- Stop: an ad, a message and a question each held and undecided (stopped); decided by a person each way, by a staff member without `standing:decide`, with no strike lifted (not stopped); the item removed while undecided (stopped); a lifted severe strike and a strike that is not severe (not stopped); equality with file 1's test, read with decided and waiting strikes together, the gone item apart.
- Quote: the fixture's rows with `words` through `minor_quote_said`, with the fixture's forms and age; the words found in the person's other message and in an ad's own words; through both writers, with a scratch phrase and a scratch adult age, "… 15 minutes away" goes to a person and "… 15." pauses; a staff pause keeps its rule.

Notes on point 3: the AI's road still needs the quote in the item's own words first (`minor_quote_ok`, unchanged); the second test then reads any of the person's texts that holds the quote, the conversation's included. It asks the whole text, so a text that states an age in another of its sentences satisfies it, as the ruling words it.

pre-stop scan: 8 of 8, f983ace0

Guard lines of `bash scripts/check-migrations.sh`: Born-closed, Definer, Self-marking, Public-surface, Real-row proof, Spanning-literal, Raw-md5, CF-SQLC-1/2/3, Random-text, Mark and EXPLAIN-text guards OK; `Migration guard OK.`

## Checks on the stop's tree (cb01cb6)

- `bun run db:proof --fresh`:
  - `db:proof PASS — applied 831/831, acceptance check OK (231 write doors), CLI 2.120.0, cold, 261 s`
  - `db:proof PASS (production-shaped) — applied 831/831, the turn's 8 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 258 s`
- The conformance suites that read `supabase/migrations`: `Test Files  19 passed (19)` · `Tests  176 passed (176)`.
- `bun run typecheck` and `bun run lint`: exit 0 (on the tree before the review's proof fixes, which changed only the migration).
- `bunx vitest run scripts src/server/age --maxWorkers=2`, same tree: `Test Files  240 passed (240)` · `Tests  1399 passed | 1 skipped (1400)`.
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1253s`; its fast line: `checks (fast): 28 PASS · 0 FAIL · 1148s`. NOT RUN, as at stop 1: the GitHub-only steps (Actions API, artifacts, SARIF upload), the dependency installs, the linux-only actionlint binary, dev's job times, the staging preflight, the browser lanes and promote.
- Browser tests: none run (ruling 1: none before `continue`).

Expected red until the apply: the staging preflight. Neither new function is in the client types; no browser or server code calls them.

## Departures

- One hook refusal in this turn, mine: I appended version probes that passed code on a command line; rule 50 refuses that, and I did not retry it.
- `origin/dev` has moved to `aa3d79a04` and is not merged, as ruled.

## Limits

No screen. An AI's grant on a first appeal still ends a pause (DEC-725 (3)). INC-1793: a message or question that only the second reader passed has no staff list. A replayed send of a message left `releasedUndelivered` draws no line of its own until `src/features/messages/message-sheet-body.tsx` does. Local runs use the stand-ins.
