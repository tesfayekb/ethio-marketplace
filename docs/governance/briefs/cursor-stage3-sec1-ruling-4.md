RULING — cursor-stage3-sec1, stop 3: B. A severe flag acts only while the market's switch is on (DEC-550): one further file gives the strike's branch the switch the ad's own branch reads; SCD-10 stays as written. Base: cursor/stage3-sec1 ef7190219

**MODEL — the same Cursor chat goes on**, on the Sonnet model it runs on. Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-sec1-ruling-4.md` (new; scripted copy, saved bare; its sha256 is in the operator's line and in `expected.txt` in the package folder). Tier A.

FLAGS: no-package-change, no-agents-change.

DECISIONS ONLY (DEC-628 A): this ruling carries no edit of the supervisor's; every change it names is yours to write and prove.

EVERY MARKET (DEC-726): read against Kenya. The rule reads the switch of the ad's own market, whichever market that is; nothing names a country, a language or a currency.
MARKET WORDS: 0 line(s) read (this ruling adds no word a person sees).

PREVENTION. Class: A CONTRACT THAT MOVES A STOP AND LEAVES OUT ONE OF ITS DECIDED CONDITIONS. Contract 5 and rulings 1 and 2 were the supervisor's; they carried DEC-454 and left out DEC-550, so your build followed them and the red is not your defect. Repository: not needed, SCD-10 is the test that fails when the class comes back, and it did; point 2's proof states the rule in the database. Supervisor's instructions: changed, the supervisor's gate for a contract that moves a stop now refuses one that carries no searched list of every decided condition and of every browser test that states the stop. The Cursor rules: in force from this ruling and listed for the next rules turn: a turn that changes a function a posting or messaging gate reads runs, by id, every browser test that asserts that gate's code, before its final push (point 4). Knowledge and AGENTS.md: not needed, the class is the supervisor's contract.

1. THE DECISION IS B. `docs/spec/spec-ledger.md` line 6791 (DEC-550, the operator, 3 December) ends: "a severe flag acts only while the switch is on". The ad's own branch of `message_frozen` (`supabase/migrations/20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql`, lines 245 to 248) and the posting gate (`supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql`, lines 1173 to 1176) read it; the strike's branch (lines 260 to 262 of the first file) does not. A is a change of that decision and only the operator makes one; it is not made.

2. ONE FURTHER MIGRATION FILE, THE LANE'S NINTH: the strike of an ad acts only while the switch of the ad's market is on.
DECIDED RULE (point 2): DEC-550 "a severe flag acts only while the switch is on" — kept
ENDS BY RECORD (point 2): `standing_strikes.lifted_at`, written by `standing_apply` alone, as ruling 2 left it, and the switch ends nothing; item gone: the switch read is then the strike's own market's, and the strike still ends by that column alone; later change: a switch turned on again brings the stop back, as SCD-10 reads it
CONDITIONS OF RECORD (point 2): searched `git grep -n -E "message_frozen|screening_posting_gate|postingHeld|severe flag|switch is on" ef7190219 -- docs/spec/spec-ledger.md docs/features e2e`; conditions: DEC-454 a person decides, DEC-447 never overturned, DEC-550 only while the switch is on, INC-1484 the ad's hold reads its severe mark; tests: SCD-10, SCD-15 and SIB-4
- `message_frozen` is redeclared whole from its live body (its md5 a41c8375be577ec0bae917916c45f76e pre-checked, the new md5 post-checked, the previous mark 20261231230000 pre-checked; CREATE OR REPLACE, no DROP; its REVOKE and GRANT restated, the service role alone). ONE change, in the branch that ruling 2 left as contract 5 wrote it: after `AND s.lifted_at IS NULL` the branch gains
  `AND (s.item_kind <> 'listing' OR public.screening_dial('auto_decide.listing', coalesce((SELECT l.home_country_code FROM public.listings l WHERE l.id = s.item_id), s.home_country_code)) <> 0)`
  and its comment says: the strike of an ad acts only while the switch of the ad's market is on (DEC-550); of an ad that is gone, the strike's own market. No other line of the body changes, and no other function is declared.
- A message's and a question's strike read no switch, as before: no switch of theirs exists.
- EXISTING ROWS: the table of strikes holds no row on ethio-staging and none on ethio-prod (read today), so no stored row changes its answer.
- MAGNITUDE: the added read runs only for a person's severe strike of an ad that is neither overturned nor lifted; every other call reads what it read before.
- PROOFS, on scratch rows under the sentinel, each write and each read in its own statement, in a scratch market with its own row of the switch: (a) an ad's severe strike, not lifted, the ad held: stopped with the switch on, not stopped with it off, stopped again with it on; (b) the same ad's row removed by the proof's own delete: the strike's own market's switch decides, on then off; (c) a message's severe strike: stopped with the switch off too; (d) the ad's strike lifted: not stopped, whatever the switch. No real row's value is an expectation.
- The mark is chosen at the commit, above 20261231230000. The file changes no signature: no types patch follows.
GUARDS (standing_strikes): `scripts/conformance/messages-ladder.ts` with `scripts/conformance/messages-store.test.ts` (CF-MSG-7: the ladder's two tables have one writer, `standing_apply`); this file reads the table and writes no row of it; no new table, no new grant.

3. SCD-10 IS NOT EDITED, and no other browser test is. With the file it reads what it states: the switch off publishes the draft, the switch on again refuses. The sentence of `docs/features/conversations.md` that begins "**The severe stop** (DEC-454)." gains the condition in one clause: for an ad, only while the switch of the ad's market is on (DEC-550). The register note you wrote for contract 5, if it states the stop without the switch, gains the same clause.

4. BEFORE THE PUSH: `bun run db:proof --fresh` PASS, `bun run checks`, and by id on both projects SCD-10, SCD-15 and SIB-4 (the browser tests that assert the gate's code), each green.

5. ONE SHORT REPORT AND A WAIT, AS AT FILE 8: commit the file with point 3's sentences, push once, and wait with `docs/governance/reports/cursor-stage3-sec1.stop-4.md` (new): the file's name and sha256, the pairing line "apply <fragment> → expect mark <value>", the md5 of `message_frozen` before and after, db:proof's last line, and the three ids' result. KNOWN WAIT on that push: the staging preflight alone is red, because the supervisor applies the file on ethio-staging after reading it; lane 1 green with SCD-10 is the proof of this ruling. A red of any other job comes back with its body. After the supervisor's read-back the operator pastes `continue`: then the final report's section 11, the pull request's comment and READY, as a records-only push. LGC-7's retried pass is not this lane's; the supervisor files it.

SEEDED GATES: SCD-10 sets its own scratch market's row of the switch `auto_decide.listing` (its `switchTo`, `e2e/screening-pipeline.spec.ts` line 1376) and reads no site row; each database's own rows stay as they are (G27).
GATE REACH: SCD-10's gate is opened by the test itself: its `switchTo` sets its scratch market's row of the switch to 0 and to 1, so both branches are reached on every backend.

PERMISSIONS: none added, removed or renamed (PV-1, PL2 and the e2e i18n-coverage read no change).

THE OPERATOR'S TIME: hands one paste of this ruling's block into the same Cursor chat now, then the word "stopped" and one more paste, about 3 minutes in all; wait none of his; again never

CHECKED: decisions only, no edit of the supervisor's. Read today: your stop-3 report whole at ef7190219; the run of your final push (53071781906: two jobs not green, lane 1 and the merged verdict, SCD-10 on both projects); `docs/spec/spec-ledger.md` line 6791; the two bodies at the lines the first point cites; SCD-10 at `e2e/screening-pipeline.spec.ts` lines 1386 to 1471; ethio-staging by execute_sql: `message_frozen` md5 a41c8375be577ec0bae917916c45f76e, newest mark 20261231230000, no row in the table of strikes; ethio-prod: no row in it, none of the lane's files applied.
