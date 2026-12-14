Stage 2, Cursor's task b16: two browser tests that race their own page (INC-1608, TR-30; INC-1609, ASF-3) read the page's own state. One small task (DEC-628 C). Base: dev 1bfb28153

Stem: `cursor-stage2-b16` (brief `docs/governance/briefs/cursor-stage2-b16.md` (new); report `docs/governance/reports/cursor-stage2-b16.report.md` (new)). Tier B (browser tests only). FLAGS: no-package-change, no-agents-change, no-new-string, no-migration. NO STOP (card A5). ONE CHAT for the whole task (DEC-628 E).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the design is written here, card A5).**

DESIGN: approved by the operator's words of 13 Dec 22:01 New York ("yes tests"). Both reds are the test's own race, found in CI and written up in your report of cursor-stage2-b15 (§13 item 4) and in my read of run 49197905186. No file under `src/` and no SQL changes: the screens are right, the tests sample too early.

THE SYSTEM (G0)
CONCERN: a browser test judges a page by the state the page itself has reached, never by a value sampled before the page's own read answered, and never by an earlier read of a list that other tests grow (G28).
MECHANISM: the shared waits of the harness — `gotoReady` and the page's own responses (`page.waitForResponse`), and a locator assertion that polls (`expect(locator).toBeEnabled()` or `toBeDisabled()`), in `e2e/helpers/`; no new helper unless your census finds none that fits (DECIDE-AND-NAME).
CONSUMERS: TR-30 in `e2e/admin-translations-governance.spec.ts` and ASF-3 in `e2e/admin-services.spec.ts`; every other spec that branches on one sample of `isEnabled()` or builds an expected row count of a shared list from a read made before the page loaded, by your census.
COVERED HERE: TR-30, ASF-3 and every other instance your census finds of the two shapes. LEFT: none, or each named with its reason under Departures.
CONFORMANCE GUARD: the two fixed tests pass CI's repeat lane on this pull request (every changed spec repeated, retries 0); and one census under `scripts/conformance/` (new, its file and ids yours, DECIDE-AND-NAME) that refuses a spec branching on a bare `await <locator>.isEnabled()` without a wait for the read that decides it named on the line before, proven on a planted case.
EXCEPTIONS: none.
FIVE LENSES — security: none touched · performance: a wait for one response the page already makes · failure modes: a page whose read fails still fails the test, with the read named · consistency: one way to wait for a page's read · future growth: Stage 3's specs meet the same census.
FORWARD-SCAN: none. REGISTER: a new row in the report's Records: "a browser test judges a page by the page's own read" (the census, its file).

THE ITEMS
1. INC-1608 — TR-30 reads `publish.isEnabled()` once, right after the switch is visible, at `e2e/admin-translations-governance.spec.ts:2268`. The roster leaves the switch enabled until the language's coverage count has been read and then disables it for the pseudo-language (`blocked`, `src/features/admin/translations/languages-page.tsx:622`); a click sent in that window waits on a disabled control until the test's timeout. Red on run 49119515173 and on run 49193582568 attempt 1. Fix: the test waits until the roster's coverage read has answered for the page (the response of the read that feeds `statsByLang`, or the gate caption or the enabled switch settled by a polling assertion), then takes its branch; both branches keep their assertions.
2. INC-1609 — ASF-3 reads the dials and the overview itself, `viewerReader.rpc` at `e2e/admin-services.spec.ts:1321`. It opens the page and expects the page's range from that earlier read (`expectedDialRows(dials, markets)`, `e2e/admin-services.spec.ts:1341`); since #216 the page draws a row per market, and another test of the lane adds a market between the two reads (run 49197905186, lane 15: expected 18 rows, drew 24). Fix: the expected rows are built from the answers the page itself received (the two responses awaited from the page), and the test's own calls stay only for what the page does not show (the holder's private values).

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-b16 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage2-b16.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage2-b16.md (Stage 2 b16: TR-30 and ASF-3 read the page's own state, INC-1608, INC-1609). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every bare `isEnabled()` sample in `e2e/` by `rg -n "isEnabled\(\)" e2e`, the command and its hits pasted, each with what decides the control's state; every spec that passes an earlier rpc read into an expected count of a page's rows of a shared list, by your search, the command pasted.
- definition: a shared list is one other tests of the same lane add rows to (markets, languages, dials, categories).
- tests: TR-30 and ASF-3, each named with what it reads after this task; any other test the census moves.
- lists: no spec file is added, so the areas of `scripts/e2e-select.ts` (e2e-select) do not move; if a helper is added, every exact list of helper names a census reads, each cited with the test that reads it.
- old-file-readers: not applicable — no file moves.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: not applicable — no file under `src/` changes.
- environments: no new secret and no new setting.
- mechanisms: `gotoReady`, the harness's response waits, the polling locator assertions.
- callee-codes: not applicable — no door changes.
- cell-meaning: not applicable — no dial and no country cell changes.
- first-download: not applicable — no file under `src/` changes.
- premises: (1) OPEN: INC-1608 RED-FIRST: TR-30 with the roster's coverage read delayed by a route handler for the test's page clicks a switch that then disables, shown red on the base, its output kept; (2) OPEN: INC-1609 RED-FIRST: ASF-3 with a scratch market added between its own reads and the page's load, shown red on the base, its output kept; if either cannot be made red locally, CONTROL: say why and name the CI runs above as the proof.
- whole-app-calls: not applicable — no route or screen changes.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH below.
- seeded-gates: as SEEDED GATES below.
- user-cases: not applicable — nothing a person sees changes.
- permission-owner: not applicable — no new door and no new permission.
- queued: your report of cursor-stage2-b15, §13 item 4 and its INC text; INC-1608's entry in `docs/tracking/incidental-findings.md`.

GATE REACH: neither test's outcome is gated by a switch this task changes; TR-30 runs in the smoke lane (`@global-state`), ASF-3 in a numbered lane.

SEEDED GATES: none read by the changed assertions; this task changes no dial or switch.

STEP 2 — the two fixes and the census, each in its own commit, with the mechanical lists each change demands in the same commit.

STEP 3 — the browser runs, both projects, retries 0, each file run whole and alone against your local stack, its output kept: `e2e/admin-translations-governance.spec.ts`, `e2e/admin-services.spec.ts`; then TR-30 and ASF-3 each repeated by id (`--repeat-each 12`). Then `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b16.md --at 1bfb28153` (its output pasted); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report's last commit is pushed BEFORE you say the task is done, and you say so only after it is on the pull request.

OWED RUN: `e2e/admin-translations-governance.spec.ts` and `e2e/admin-services.spec.ts`, each whole; on CI, every lane and the repeat lane. If a helper under `e2e/helpers/` changes, every spec that imports it, by id.

STEP 4 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: which wait each test takes; the census's file, ids (free, grep-checked) and exact shape; the commit titles; a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: the register row named above; the changelog line "Stage 2 b16: TR-30 and ASF-3 read the page's own state (INC-1608, INC-1609)"; INC-1608's and INC-1609's later word "FIXED in cursor-stage2-b16" with its commit; INC-1609's entry word for word: "INC-1609 (14 Dec; class: a browser test compares a page with an earlier read of a list other tests grow, G28): ASF-3 expected the Dials page's range from its own earlier read of the markets while another test of the lane added a market (run 49197905186, lane 15)."

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; no timeout is raised.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: one green run does not prove a race absent; the report names the repeat lane's count for both tests.

CHECKED (cursor, base 1bfb28153): `bun scripts/brief/check-go.ts` on this file at 1bfb28153; gate/task-lists.py; the cited lines read at 1bfb28153 (`publish.isEnabled()` at `e2e/admin-translations-governance.spec.ts:2268`, `blocked` at `src/features/admin/translations/languages-page.tsx:622`, `viewerReader.rpc` at `e2e/admin-services.spec.ts:1321`, `expectedDialRows` at `e2e/admin-services.spec.ts:1341`); CI runs 49119515173, 49193582568 and 49197905186 read job by job. Not run: a prototype of the fixes, by DEC-628 A and D (the design is two waits; the repeat lane and CI judge them).
