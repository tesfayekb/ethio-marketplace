Stage 2, Cursor's task judges-twice: the first screening AI reads an ad under two wordings, and only an ad both readings clear is cleared. The code is written; no migration, no stop. Base: dev 688f71910

Stem: `cursor-judges-twice` (brief `docs/governance/briefs/cursor-judges-twice.md` (new); report `docs/governance/reports/cursor-judges-twice.report.md` (new)). Tier A (the check every posted ad passes). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change. NO PLANNING STOP (DEC-492, card A5) and no migration stop: one turn.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE OPERATOR'S WORD: his yes of 30 Dec, 23:17 New York, to "May both parts go ahead, with one Cursor turn?" (DEC-998). The code is written already and rides in this package (`code.patch`): you apply it and prove it.

THE OPERATOR'S TIME: hands about 10 minutes (ESTIMATE): this task handed over, its report brought back, one Publish with Sync keys (this turn adds no string; dev holds newer ones); wait: about an hour after the Publish for the test runs, which start by themselves on the new rules version; again: nothing by hand.

EVERY MARKET (DEC-726, rule W4): the instruction, the code and the tests name no country, language or currency. Read against Kenya: an ad there is read twice under the same two wordings, with Kenya's own names or none.

NEVER IN A COMMITTED FILE: a real name or slang word for a thing a rule refuses, a pass mark, an item of a test set.

THE SYSTEM (G0)
CONCERN: an ad is cleared by the cheap AI only when its answer does not hang on one wording of the question.
MECHANISM: `runScreening` in `src/server/screening/worker.ts` (one orchestrator for live ads, appeals, messages and the language tests); `AI_TASKS` in `src/server/ai/tasks.ts`; `renderField` and `render` in `src/server/ai/template.ts`. NONE YET for a second wording (`git grep -l WORDING_KEY -- src e2e scripts` answers nothing): `src/server/ai/wording.ts` (new) and `src/server/screening/first-readings.ts` (new), both in `code.patch`.
CONSUMERS: `src/server/jobs/screening-run.ts` and `src/server/jobs/screening-test-run.ts` (both give their judges to the one worker and change no line); the browser tests' worker on scripted judges (the helper screening-judge, untouched, whose `runScreening` keeps its form). A message and a question are read once, under their own instruction.
COVERED HERE: INC-1959, INC-1973. LEFT: nothing; the staff box for the names people use is on dev (`src/features/admin-safety/names-editor.tsx`).
CONFORMANCE GUARD: `src/server/ai/gateway.census.test.ts` GWC-16 (a wording is part of a task's words, shown on a planted wording), SJT-8, SFR-1 to SFR-4 and SJW-15 to SJW-17 (all new, all in `code.patch`).
EXCEPTIONS: the judge at once of a message asks once: its send waits three seconds for it.

FIVE LENSES — security: no new door, table, grant or secret; the wording's name is the code's own word, never a person's text, and is not drawn for the model · performance: the two readings run side by side, so the first pass takes the longer of the two; one more cheap call an ad · failure modes: a reading that failed fails the pass unless the other named a rule; an unusable answer is asked for once more at once, then the queue as today · consistency: live ads and test items take the same path · future growth: a third wording is one more entry of the list.
FORWARD-SCAN: any task may hold other wordings; the desk's and the translator's hold none today. REGISTER: the row of the screening pipeline gains this line.

SCOPE, by area: the files of `code.patch`; the brief, the report and roadmap line 3; `docs/features/screening-judges.md` (in the patch). No file of `supabase/`, no screen, no locale file. A mechanical edit a standing guard demands as a consequence of this change is in scope wherever it falls, named under Departures.

THE CODE (`code.patch`, sha256 in `expected.txt`), written and proven by the supervisor. What it does: (1) the first judge's task gains a second wording, the instruction it had before `cursor-judges-net`, with that brief's line on the names people use; its version goes 5 to 6, the test twin's with it. (2) The worker asks the first judge twice for an ad, without a wording's name and with it, and joins the answers: every rule named, the higher risk, the stricter fit, and the language `other` when the two differ. (3) An unusable first answer is asked for once more in the same walk. (4) Four browser assertions of the judges' calls in `e2e/screening-judge.spec.ts` and `e2e/screening-test-sets.spec.ts` say two first calls for an ad.

CENSUSES THAT READ THE CHANGED FILES (each run by the supervisor on the prototype, each passing; none asks for a line): `scripts/conformance/ai-providers.test.ts`, `scripts/conformance/ai-response-schema.test.ts`, `scripts/conformance/ai-tools.test.ts`, `scripts/conformance/screening-worker.test.ts`, `scripts/conformance/screening-rules.test.ts`, `scripts/conformance/wired.test.ts`.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/judges-twice origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-judges-twice.md` (new) by a scripted copy, checked against its sha256; `code.patch` is checked against `expected.txt` and stays outside the repository. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-judges-twice.md (the first AI reads an ad under two wordings). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every caller of `runScreening` and of `render` across `src/` and `e2e/`.
- definition: a first pass is a call of a judge under the name `first`.
- tests: the tests beside each changed file, all in the patch.
- lists: `scripts/conformance/ai-task-versions.txt` (GWC-16; two lines, in the patch). `scripts/conformance/screening-rules-hash.txt` does not move: no rules module changes (`scripts/conformance/screening-rules.test.ts`).
- old-file-readers: not applicable — nothing moves or is renamed.
- second-readers: not applicable — no export moves.
- chunk-graph: the changed files under `src/` are server modules: no page's chunk gains code.
- environments: no new secret and no new setting.
- mechanisms: the gateway, the task registry's words, the worker.
- first-download: no page grows; the table before and after.
- premises:
  - (1) INC-1959: the first judge misses by chance; of the 9 ads it let through on 30 Dec, its older wording had caught 6 on 28 Dec. CONTROL: SJW-15 (an ad the first reading clears and the other flags is recorded flagged); the proof is the next test runs on ethio-prod, which start by themselves. SOURCE: ethio-prod's test runs of 28 and 30 Dec, read by the supervisor.
  - (2) INC-1973: an unusable answer cost an ad a wait of a minute or more. CONTROL: SJW-16. SOURCE: `src/server/screening/worker.ts` at the base, and the same runs.
  - (3) the record door takes one answer a pass, so the two answers are joined before it. SOURCE: `src/server/screening/doors.ts` at the base.
- callee-codes: not applicable — no door changes.
- whole-app-calls: not applicable — no shared hook, component or client helper changes.
- findings: what the census finds beyond the task, file:line.
- gate-reach: not applicable — no gate is added.
- seeded-gates: as the line below.
- user-cases: not applicable — no screen and no words change; an ad's seller sees the same answers.
- permission-owner: not applicable — no door is added or moved.
- queued: nothing is queued for this turn.

STEP 2 — `git apply --index code.patch`; one commit. A hunk that does not apply is a STOP with the hunk. You write no other code.

STEP 3 — THE CHECKS. `bun run typecheck`; `bun run lint`; `bunx vitest run src/server/screening src/server/ai src/server/jobs`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; the browser tests SJB-1, SJB-2, SPT-1 and SPT-5 by `--grep`, both projects, retries 0; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-judges-twice.md --at 688f71910` (its output pasted); the self-review (rule 80).

SEEDED GATES: none — no dial or switch is added; the four browser tests plant their own market and marks as before.

OWED RUN: SJB-1, SJB-2, SPT-1, SPT-5 by `--grep`, both projects, retries 0; the rest of both files runs in CI.

BROWSER TESTS THAT RUN THE WORKER (through the helper screening-judge, untouched): `e2e/desk-writer.spec.ts`, `e2e/help-page.spec.ts`, `e2e/messages-judge.spec.ts`, `e2e/messages-safety.spec.ts`, `e2e/messages-seller-tools.spec.ts`, `e2e/records-hold.spec.ts`, `e2e/screening-judge.spec.ts`, `e2e/screening-test-sets.spec.ts`, `e2e/shops-deny.spec.ts`, `e2e/shops.spec.ts`, `e2e/site-channels.spec.ts`, `e2e/staff-inbox.spec.ts`, `e2e/staff-read-conversations.spec.ts`, `e2e/telegram-deny.spec.ts`, `e2e/telegram-link.spec.ts`. Only the two named in the patch count the judges' calls; the rest run in CI.

STEP 4 — ONE push after the checks, the pull request into dev opened ready; `gh pr checks <n> --watch --interval 60`; the report (rule 60's headings; §14 Records word for word), its last commit pushed BEFORE you say the task is done.

DECIDE-AND-NAME: a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: the register row's line; INC-1959 "the first AI reads an ad under two wordings; the proof is the next test runs" and INC-1973 "closed by `cursor-judges-twice`"; the changelog line "The first AI reads an ad under two wordings, and only an ad both clear is cleared".

TOLERANCES (G60), by defect: a red whose failure or server log names a path this turn changed is a STOP after one fix at its cause; any other red is named under Limits and CI judges; nothing is retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: whether the two wordings pass the language tests cannot be shown here; the runs on ethio-prod after the Publish are the proof.

CHECKED: `code.patch` applies on dev 688f71910 with no file in common with anything merged since the patch was written, and was tested there whole; the four browser assertions were edited from the specs' own lists and were not run by me: the owed run and CI judge them. Read against a second market: Kenya.
CHECKED (cursor, base 688f71910, head 688f71910+edits): `456 test files run, Tests  2642 passed (2642);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 14 changed files, no ERROR)`
