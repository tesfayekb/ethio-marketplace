Stage 2, Cursor's task j1629: a job whose first judge gives no usable answer within its tries is read by the second judge, in the live queue and the test queue alike (INC-1629). One task, one migration stop. Base: dev 65a4d4e04

Stem: `cursor-stage2-j1629` (brief `docs/governance/briefs/cursor-stage2-j1629.md` (new); report `docs/governance/reports/cursor-stage2-j1629.report.md` (new)). Tier A (the screening queue's claim doors). FLAGS: no-package-change, no-agents-change, no-new-string. ONE MIGRATION STOP (card A5). ONE CHAT for the whole task (DEC-628 E).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the design is written here, card A5).**

DESIGN: approved by the operator's words of 16 Dec 02:44 New York ("1629 yes"; DEC-641). The figures behind the item are in the supervisor's record; this brief names no test-set item and no expected answer (they are private).

THE SYSTEM (G0)
CONCERN: a screening job that has spent its tries at the first judge without a recorded pass is read by the second judge before it is given up; the live queue and the test queue follow one rule.
MECHANISM: NONE YET — built in STEP 2 as one shared SQL function that names what a job out of tries does at its stage (your name, DECIDE-AND-NAME), read by both claim doors: the live `screening_claim` (its out-of-tries branch, last declared in `supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql`) and the test `screening_test_claim` (its out-of-tries branch, last declared in `supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql`), to the queue's own laws (rule 30; each door's locking stays as it is: the change takes no row the door does not already hold). The two branches as they stand: `git grep -n "tries >= public.screening_dial" -- supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql` answers `supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:334`, `supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql:140`.
CONSUMERS: both claim doors; both record doors (`screening_record`, `screening_test_record`: a pass `second` recorded with no pass `first` before it); the pure worker `src/server/screening/worker.ts` (cited only: it walks a claimed job from the stage the claim names); the run's close `screening_test_close` (its counts of first and second calls); every test and proof that reads a job or an item out of tries, by your census.
COVERED HERE: both claim doors move onto the shared function. LEFT: a provider outage (both judges failing) and the alert for it — the judges lane before launch, named under queued.
CONFORMANCE GUARD: `supabase/migrations/` — the database proofs in this task's one migration file (new), which enumerate every stage a job can be out of tries at and fail on a spent first-stage job that ends unjudged; allowlist none; lands in STEP 2, the same turn as the mechanism. On scratch rows: (a) live — a job at stage `first` whose tries are spent is, at the next claim, at stage `second` with its tries at zero and is claimable, is not `failed`, and a second-judge answer recorded for it decides it; (b) the same job spent again at stage `second` ends `failed` exactly as today; (c) a job spent at stage `rules`, and an appeal job, end exactly as today; (d) test — an item spent at stage `first` is claimed at stage `second`, its recorded second pass gives it a decision and the run's close counts it by that decision; (e) an item spent at stage `second` ends undecided as today.
EXCEPTIONS: none.
FIVE LENSES — security: an ad whose text makes the first judge answer nothing usable can no longer end unjudged by an AI; it meets the stronger judge, and nothing is published without a recorded decision, as today · performance: one stage update per spent job; no new read on the claim's path for a job with tries left · failure modes: the second judge failing its own tries ends the job as today (live: the staff failure list; test: undecided); the second judge's switch and budget gate its calls as today · consistency: one function, two callers, each proven · future growth: a later stage or judge joins by one branch of the shared function.
FORWARD-SCAN: the judges lane before launch (INC-1628) reads the same function for a provider hold. REGISTER: one new row in the report's Records: "a job out of tries at the first judge goes to the second" → the shared function → the migration's proofs → exceptions: none.

THE ITEM
1. INC-1629 — the escalation.
   (a) SQL. One shared function answers, for a job's stage, what a job out of tries does: at stage `first`, it moves to stage `second`; at every other stage, it ends as today. Both claim doors call it at their out-of-tries branch. A job that moves: its stage becomes `second`, its tries become 0, it is forced to the second judge (`forced_second` true), its `last_failure` is kept, its lease and claim token are cleared, and it is claimable in the same claim call or the next (your choice by the doors' own loops; say which under Departures). The live door does not mark it `failed`; the test door does not close it undecided. Both doors keep their argument lists, flags, comments and grants (a changed body is the one change), so no function is dropped.
   (b) The record doors: prove, and change only if a proof demands it, that a pass `second` recorded for a job with no recorded pass `first` is decided by `screening_route_core` as a second pass and applied as any other; a refusal met on that path is a STOP with its text.
   (c) The rules version: `RULES_CONSTANT` (`src/server/screening/rules-version.ts:24`) rises by one, so every language is proven again from new runs under the new path, and `scripts/conformance/screening-rules-hash.txt` follows as its census names.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-j1629 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage2-j1629.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage2-j1629.md (Stage 2 j1629: a job out of tries at the first judge goes to the second; INC-1629). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every reader and writer of a job's or a test item's `tries`, `stage` and out-of-tries end in SQL and in `src/` (`rg -n "tries.max|tries >=" supabase/migrations src e2e scripts`, the command and its hits pasted), each marked uses or bypasses.
- definition: a job out of tries, as both claim doors read it today; every place that ends such a job, listed.
- tests: every proof and test that asserts a spent job's end (`failed`, undecided), each named with what it reads after this task.
- lists: every exact list a census reads that a new function joins (the function censuses under `scripts/`, the hooks record), each cited with the test that reads it.
- old-file-readers: not applicable — no file moves.
- second-readers: not applicable — no export changes but `RULES_CONSTANT`'s value.
- chunk-graph: not applicable — no file a page downloads changes.
- environments: no new secret and no new setting.
- mechanisms: the two claim doors' branches named in THE SYSTEM, and `screening_route_core`.
- callee-codes: every refusal `screening_record` and `screening_test_record` can answer at pass `second` for a job with no first pass, and what the worker does with each.
- cell-meaning: not applicable — no dial or country cell changes (`tries.max` is read as today, per stage).
- first-download: not applicable — no file under `src/` that a page imports changes.
- premises: (1) OPEN: INC-1629 RED-FIRST: proof (a) of THE SYSTEM shown red on the base by db:proof (the job ends `failed`), and proof (d) shown red on the base (the item ends undecided); (2) OPEN: whether either record door refuses or misroutes a second pass with no first pass before it; (3) SOURCE: both claim doors' bodies are equal on ethio-staging and ethio-prod (the supervisor's read, in CHECKED).
- whole-app-calls: not applicable — no route or screen changes.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH below.
- seeded-gates: as SEEDED GATES below.
- user-cases: not applicable — no screen changes.
- permission-owner: not applicable — no new door and no new permission.
- queued: INC-1628 and the rest of the judges lane are not this task's.

GATE REACH: no browser test is asked for a new outcome. The escalation is not reachable in a browser lane on its own (a judge must fail its tries) and is held by the database proofs of STEP 2 and by the operator's runs after the production apply.

SEEDED GATES: none — no browser test is asked to assert a new outcome; a test that runs a screening pass meets the new rules version, by your census.

GUARDS: `scripts/conformance/screening-rules.test.ts` judges the rules constant and its record; `scripts/conformance/screening-worker.test.ts` and `scripts/conformance/screening-hooks.test.ts` read the screening job's files (cited only). STEP 4's gate runs every one of them; the change that breaks one is fixed in the same commit.

STEP 2 — item 1 (a) and (b) as ONE migration file with its proofs on scratch rows (rule 30, the pre-stop scan: the live md5 of each redeclared body pre-checked and the new md5 post-checked in the file); with it, in the same commit, every mechanical list the file's own lines demand. Then STOP with `bun run db:proof --fresh` PASS and the pairing line "apply <fragment> → expect mark <value>". The file drops nothing, so the supervisor applies it on ethio-staging by the connector, reads it back and sends "continue".

STEP 3 — after "continue": item 1 (c) in its own commit, with the lists it demands.

STEP 4 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-j1629.md --at 65a4d4e04` (its output pasted); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report's last commit is pushed BEFORE you say the task is done, and you say so only after it is on the pull request.

OWED RUN: on CI, every lane and the repeat lane; locally, the unit suite of `src/server/screening` and every browser spec your census finds that runs a screening pass, each whole.

STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word; the operator's steps: the production apply of the one migration file after the merge, then Publish (the new rules version starts every language's runs again by itself).

STOP REDS: a red whose failure or server log names a path this task changed.

DECIDE-AND-NAME: the shared function's name and return; whether a moved job is claimed in the same claim call or the next; the commit titles; a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: one register row (named in THE SYSTEM); the changelog line "Stage 2 j1629: a job out of tries at the first judge goes to the second judge (INC-1629)"; INC-1629's later word "FIXED in cursor-stage2-j1629" with its commit.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; no timeout is raised.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: that the second judge answers where the first did not is proven by the runs after the production apply, not by this task's tests; the report says so.

CHECKED (cursor, base 65a4d4e04): read at 65a4d4e04: the live claim's out-of-tries branch (supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql, line 334: the job ends failed) and the test claim's (supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql, line 140: the item ends undecided); the worker's walk from the claimed stage (src/server/screening/worker.ts, lines 205 to 214); `RULES_CONSTANT` at `src/server/screening/rules-version.ts:24` and its record's census; on ethio-staging and ethio-prod by execute_sql: `screening_claim`, `screening_test_claim`, `screening_record` and `screening_test_record` equal on both (md5 of each body read), each SECURITY DEFINER and volatile, no argument list changed by this task; `screening_jobs`' columns. Not run: a prototype, by DEC-628 A (the design is written here and is SQL).
