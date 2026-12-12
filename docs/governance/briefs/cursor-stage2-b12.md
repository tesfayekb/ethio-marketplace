Stage 2, Cursor's task b12: the gate's proofs, Stage 2's test findings, and today's follow-ups. One task by DEC-628 (C). Base: dev ca1d7be89

Stem: `cursor-stage2-b12` (brief `docs/governance/briefs/cursor-stage2-b12.md` (new); report `docs/governance/reports/cursor-stage2-b12.report.md` (new)). Tier A (a lane-only seed that CI's workflow applies, one redeclared claim door, the branch guard). FLAGS: no-package-change, no-agents-change, no-new-string. ONE MIGRATION STOP (Part C alone). NO PLANNING STOP (DEC-492, card A5). ONE CHAT for the whole task (DEC-628 E): after the stop's "continue" you go on in the same chat.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

DESIGN: each item's design is its recorded Fix and Prevention in `docs/tracking/incidental-findings.md`, or the text written here; the supervisor's word, approved by the operator's paste. Part B is DEC-627 (the operator's yes to the lane-only seed).

THE ORDER (DEC-604 to DEC-606, DEC-625): B5 of the supervisor's Stage 2 plan, on a NEW branch `cursor/stage2-b12` from dev and a NEW pull request. b11 (the e-mail sender) follows once the operator has named the mail sink and the sending domain.

THE SAFETY LAWS (DEC-440 to DEC-458): no pass mark, no word of the forcing list, no test item and no expected answer enters this repository, a test, a report, a log line or a commit message. The seed of Part B sets switches and bands; it carries no mark value of a real market and no list word.

THE SYSTEM (G0) — Part B: the gate's proofs run on CI's temporary backends only
CONCERN: a browser test proves a screening outcome that needs a switch on and a pass mark inside its band, without a test ever changing a real row and without a hosted database ever receiving the change.
MECHANISM: NONE YET (`git grep -n "lane-seed" -- .github supabase scripts` answers no line at the base) — built here as `supabase/lane-seed/screening-gates.sql` (new), applied only by `.github/workflows/local-backend-proof.yml` after the migrations on each temporary backend, to the plan's design (the supervisor's Stage 2 plan, row A3; DEC-627).
CONSUMERS: the two new end-to-end tests of B2; the ad translation's run through its switch; no hosted workflow.
COVERED HERE: the seed, its one reader, its guard, the tests. LEFT: none.
CONFORMANCE GUARD: a census under `scripts/conformance/` (new) that refuses any file other than `.github/workflows/local-backend-proof.yml` naming `supabase/lane-seed` (new), and refuses `.github/workflows/apply-migrations.yml` reading that folder; proven on a planted name in another workflow.
EXCEPTIONS: none.
FIVE LENSES — security: the seed is never on a path a hosted apply reads; it opens test switches on a throwaway database only · performance: one file applied once per lane · failure modes: a seed that fails to apply fails the lane's setup with its own message · consistency: one seed, one reader · future growth: a later gate's seed lines join the same file.
FORWARD-SCAN: Stage 3's gates add lines to the same seed. REGISTER: a new row "a switch or band a test needs on a temporary backend" → the lane seed → its census → exceptions: none.

THE SYSTEM (G0) — Part C: a test claim takes an aim
CONCERN: a test-set claim opens and takes runs of the set it is asked for alone, so a test can claim on a backend without touching another set's run (INC-1570).
MECHANISM: `screening_test_claim` (its newest declaration, found by the census), redeclared whole (DEC-383) with an optional set argument; the cores it calls are not changed.
CONSUMERS: every caller of `screening_test_claim` in `supabase/migrations`, `src/` and `e2e/` (the census pastes them); SPT-5.
COVERED HERE: the door, its callers, SPT-5 out of the serial lane. LEFT: none.
CONFORMANCE GUARD: the migration file's proof (an aimed claim touches no other set's run) and SPT-5 of `e2e/screening-pipeline.spec.ts`, run in a parallel lane.
EXCEPTIONS: none.
FIVE LENSES — security: the door's grants unchanged; the argument is validated against the sets table · performance: one indexed filter · failure modes: an unknown set answers the door's existing refusal · consistency: one claim with an optional aim, no second door · future growth: a market's own runner passes its set.
FORWARD-SCAN: the Models and languages page's per-set run passes its set. REGISTER: the screening claim's row gains "aimed by set".

THE ITEMS

PART A — today's follow-ups (INC-1315's server line is Lovable's: both its files are under `src/`)
A1 (forced to Cursor by the new allowlist file, whose lines Lovable may not add). S1187: b10's allowance `scripts/notices/allowlist.txt` moves to `scripts/conformance/notice-events-allowlist.txt` (new), the same lines; its reader `scripts/conformance/notice-events.ts` reads the new path; so a Lovable lane can retire its lines (DEC-396).
A2 (a guard file). ENTRY_CLOSURE for Lovable: `scripts/ci/lovable-branch-guard.sh` admits an added or removed line inside `ENTRY_CLOSURE` of `scripts/route-budgets.mjs`, as it admits a page's ceiling line there (DEC-390), with its guard test: a planted change of any other line of that file is still refused. Lovable's next lane (the bell) depends on it.
A3 (forced to Cursor by the allowance line it lowers, which must land with the code). INC-1474: `countText` of `src/features/admin-ai/ai-service.ts` retired; its readers use the one number formatter; the allowance line of `scripts/conformance/format-allowlist.txt` (read by `scripts/conformance/format.test.ts`) lowered to the file's new count, in the same commit.

PART B — the gate's proofs (DEC-627)
B1. The lane seed: `supabase/lane-seed/screening-gates.sql` (new). It widens the site band of `second.pass_mark`, turns on the two test switches and the ad translation's switch, on the temporary backend alone. `.github/workflows/local-backend-proof.yml` applies it after the migrations in every lane. Its census as THE SYSTEM header says.
B2. End to end, through the real routes on the temporary backend, in scratch markets inside the widened band: SJA, an appeal overturned by the second AI; SST, the start claiming an ad's job; and the ad translation's run through its switch (an ad entering live gets its translation row checked). Test ids are the census's to choose free (DECIDE-AND-NAME).

PART C — the migration (the one stop)
C1. INC-1570: `screening_test_claim` takes an optional set argument; a call without it behaves as today; the file's proof shows an aimed claim opens and takes no other set's run; SPT-5 leaves the serial lane.

PART D — the test findings, each by its recorded Fix and Prevention
INC-1575, INC-1564 (the screening spec split under its rule of 25; its allowance line removed), INC-1557, INC-1566, INC-1459 (the nightly's parity smoke), INC-1492, INC-1497, INC-1500, INC-1503, INC-1512, INC-1533, INC-1534, INC-1535, INC-1583 (the job core's census named in `scripts/conformance/wired.test.ts`), INC-1584 (a reaper for a killed run's scratch language), INC-1586, INC-1587, INC-1588, INC-1589 (the scratch-market reaper removes its staff notices), INC-1590 (the reaper removes a scratch staff account's scoped base role before the market; the stale scratch markets on ethio-staging are named for the operator's step, never removed by a test).

SEEDED GATES: the lane seed of B1 is the only place a switch or a band changes, and only on a temporary backend; no test writes a real switch, band or mark.

GATE REACH: SJA and SST are opened by B1's lane seed, on the temporary backend alone (the second AI's decision and the start's claim); the census names, for each, the switch and band the route reads and the seed line that opens it.

WRITERS: the census lists every writer of `screening_test_runs` (or the table the claim writes, named by the census) and of the switches and bands the seed sets, with what each test reads after this task.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-b12 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage2-b12.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage2-b12.md (Stage 2 b12: the gate's proofs and the test findings). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). First, for each item of Parts A and D, its open check: a command that shows it is still open at the base, pasted; an item already fixed is named FIXED with the commit and dropped. Then answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every caller of `screening_test_claim` and every reader of the switches and bands the seed sets, by `rg`, the commands and their hits pasted.
- definition: the lane seed's readers are every workflow step that names `supabase/lane-seed` (new); the claim's callers are every statement that calls it by name.
- tests: every test whose expected count or list a change here moves (the spec split, the reapers, the allowance moves), each named with what it reads after this task.
- lists: every list the files join, each cited with the test that reads it (the allowlists, `scripts/conformance/wired.test.ts`, the door manifest, the serial lane's list).
- old-file-readers: every reader of `scripts/notices/allowlist.txt` and of `countText`, by `rg`, moved in the same commit.
- second-readers: not applicable — no export moves between modules but `countText`, covered above.
- chunk-graph: `src/features/admin-ai/ai-service.ts` changes; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
- environments: no new secret and no new setting.
- mechanisms: the job core (`src/server/jobs/job-core.ts`); the number formatter; `errorStack`; the residue reaper; the door shell.
- first-download: as chunk-graph.
- premises: (1) every Part D item is open at the base, OPEN: the open checks above; (2) `.github/workflows/local-backend-proof.yml` has one step after the migrations where a seed can be applied in every lane, OPEN: the census names its line; (3) the hosted apply workflow reads only `supabase/migrations`, OPEN: the census names its line.
- callee-codes: `screening_test_claim`'s refusals, with what the tests do with each.
- whole-app-calls: every whole-app test that enumerates doors or calls (the failure crawl, the per-address dials, the server-error census): each marked affected or not.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH above.
- seeded-gates: as SEEDED GATES above.
- user-cases: A3 changes how counts are written on the AI page; the census names every user-facing row of that page and its test.
- permission-owner: not applicable — no new door and no new permission.
- queued: B5 of the Stage 2 plan; the reports of `cursor-stage2-b10` and `cursor-stage2-notices`, §13 (what they queued for b12, named here).

STEP 2 — Part A and Part D's script and test items, each in its own commit; then Part B's seed, its workflow step and its census; then Part C's migration, self-marking with its proof (rule 30; its mark above the ledger's newest; the door's body written out whole, md5 pre-checked and post-checked). In the same commits, the mechanical lists each change demands, so the stop's tree passes the scripts suite.

STEP 3 — the MIGRATION STOP: before the stop push the whole `bunx vitest run scripts` runs on the stop's tree and its last lines go in the stop report; `docs/governance/reports/cursor-stage2-b12.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS and its last line, the file's pairing line "apply <fragment> → expect mark <value>", and the md5 of the new body as `md5(replace(prosrc, chr(13), ''))`; push; STOP. The supervisor reads the file, applies it on ethio-staging by its connector (DEC-628 B: no DROP), reads it back and answers with a ruling file and "continue".

STOP REDS: the staging preflight alone, until the apply; no other red. A red whose failure names an allowlist or a generated list is a list STEP 2 missed and is fixed before the stop report.

STEP 4 — after "continue", in the same chat: the types patch, if the ruling carries one (`git apply`), its own commit; a patch that does not apply is a STOP with the refused hunk.

STEP 5 — the browser tests of B2 and C1, by id, on scratch rows only, both projects, retries 0, each run alone with its output kept; then every spec file Part D changes, whole, alone.

OWED RUN: `e2e/screening-pipeline.spec.ts` and every spec the INC-1564 split makes, whole, both projects, retries 0; the reaper's own tests after INC-1584, INC-1589 and INC-1590.

STEP 6 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b12.md --at ca1d7be89` (its output pasted); the self-review (rule 80, its heading 4 included: every new census named in `scripts/conformance/wired.test.ts`); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`.

STEP 7 — the report while CI runs: rule 60's headings; §14 Records word for word; the operator's steps named (the ethio-prod apply after the merge by the Apply migrations workflow, one file; a Publish only if A3's page changes are visible; no new string).

DECIDE-AND-NAME: the migration file's fragment; the new tests' ids (free, grep-checked); the census file's name for B1; the order of the commits; a list a census demands that this brief did not name (in scope, named under Departures, G60); the commit titles.

RECORDS: the register rows of the two THE SYSTEM headers; the changelog line "Stage 2 b12: the lane seed and the gate's end-to-end proofs; an aimed test claim; Stage 2's test findings"; the roadmap text "Stage 2, b12 (the gate's proofs): done; b11 (the e-mail sender) follows"; each Part D item's later word "FIXED in cursor-stage2-b12" with its commit.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the hosted databases never receive the seed, so the second AI's real decision on a real market is proven only when the operator's switch is turned on there (the plan's section D).

CHECKED (cursor, base ca1d7be89): `bun scripts/brief/check-go.ts` on this file at ca1d7be89: no finding; gate/task-lists.py: pass; the cited lines read at ca1d7be89 (`scripts/ci/lovable-branch-guard.sh` its DEC-390 exception, `scripts/route-budgets.mjs` its `ENTRY_CLOSURE`, `scripts/conformance/notice-events.ts` its `ALLOW_FILE`, `.github/workflows/local-backend-proof.yml` its temporary backend's start, the `lane-seed` grep); the named files routed by gate/route.py, each Cursor item with the file that forces it. Not run: a prototype or presend of the design, by DEC-628 A and D (the design is the executor's from the recorded Fix; CI judges the pull request).
