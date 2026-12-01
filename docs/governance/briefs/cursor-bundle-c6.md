CURSOR BUNDLE C6 — the browser tests that pass only on a second try are fixed at their cause, the WebKit failures leave their evidence, the service worker gets its browser test, the lanes are balanced again, and the process tests declare their timeouts. Base: dev 9c1d67ec3

Stem: `cursor-bundle-c6` (brief `docs/governance/briefs/cursor-bundle-c6.md` (new); report `docs/governance/reports/cursor-bundle-c6.report.md` (new)). Tier B (tests, CI and their guards). FLAGS: no-migration, no-package-change, no-new-string, no-agents-change. NO PLANNING STOP (card A5). NO MIGRATION STOP.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER: the operator, 30 Nov 20:25 — Cursor works beside Lovable's L9 (the touch sizes) on what only Cursor may change, so that nothing of it waits on the before-launch list. A finding made while the lane runs goes to §13, never into the lane, unless it is a security hole, a data loss or a block on the lane in flight (DEC-510).

BESIDE L9 (DEC-346's two-lane rule): Lovable's L9 changes, at least, `src/components/shell/**`, `src/styles.css`, `src/components/ui/touch-size.census.test.ts`, `scripts/conformance/shell-bands.test.ts`, `e2e/shell-bands.spec.ts`, `e2e/shell.spec.ts`, `e2e/sage-bands.spec.ts`, `e2e/submenu-touch.spec.ts`, `e2e/press.spec.ts` and `e2e/ad-page.spec.ts`. This lane changes none of them. A file this lane needs from that list is a STOP naming it; the supervisor computes the overlap again when L9's plan lands and rules.

PREVENTION (G70): every part below ends in a test or a guard that fails when its class returns — a red-first test for each flake's cause, a self-test for the artifact step, the lane-spread finding, the slow-test check (DEC-535) already in CI.

PART A. A BROWSER TEST PASSES ON ITS FIRST TRY (INC-1382, INC-1384, INC-1411)
CONCERN: a test that passes only on a retry hides a defect in the test or in the screen; three repeat it in the seven-day flake ledger.
MECHANISM: the flake ledger on ci-evidence (`docs/tracking/flake-ledger.md`, read with `gh api` GET) names them, and the supervisor maps them so: INC-1382 is `e2e/admin-guides.spec.ts:125` AG-1 (four entries since 29 Nov, both projects); INC-1411 is `e2e/dialogs.spec.ts:319` DLG-E5 (three entries, both projects); INC-1384 is `e2e/choice-lists.spec.ts:389` CL-E10 (two entries, 1440 light and dark). Each failing attempt's body is in the ledger's run link and in that run's `e2e-last-failure.md` on ci-evidence (`git show`-style reads by `gh api` GET of the branch's file at the run's commit).
COVERED HERE: for each test, the failing attempt's body read first (G21) and its cause named, then fixed at the cause — in the spec, in a helper under `e2e/helpers/`, or, when the screen is the cause, named in §13 for Lovable with its file and line (no screen file is in this scope). Rule 20 binds: no assertion loosened, no timeout raised without a named cause, Playwright's own waiting only, `settled(page)` after an overlay opens, `layoutBoxes` for boxes compared.
CONFORMANCE GUARD: red-first per cause (a local run against the old code, nothing reverted committed) where the cause can be shown; otherwise a positive control named; CI's repeat lane (`.github/workflows/local-backend-proof.yml`, its `repeat` lane) repeats each changed spec file (DEC-283).
EXCEPTIONS: none.

PART B. A WEBKIT FAILURE LEAVES ITS EVIDENCE; THE SERVICE WORKER HAS ITS BROWSER TEST (INC-1413, INC-1416)
CONCERN: a failure in a WebKit run can be diagnosed from what the run kept, and the worker the app starts after its first paint (`src/routes/__root.tsx:485`) never breaks a page that is left while it loads.
MECHANISM: Playwright keeps a trace and a screenshot of a failed test (`playwright.config.ts:60`, `retain-on-failure`, `only-on-failure`); the lanes upload their results with `actions/upload-artifact` (`.github/workflows/local-backend-proof.yml:1032`). C4 found that the trace and screenshot of the failing repetition of MF-1 on `webkit-1280` were not among the downloadable artifacts (`docs/governance/reports/cursor-bundle-c4.report.md`, §12).
COVERED HERE: (1) every lane's upload carries the trace and screenshot of every failed attempt, the repeat and WebKit lanes included, so INC-1413's next occurrence names its cause; the census reads which path the artifact step misses today. (2) A browser test (`e2e/app-worker.spec.ts` (new), tagged `@webkit` so the WebKit lane runs it too): a page left during the worker's idle-time download reaches the next page with no navigation error and no on-demand failure notice; a page left alone registers the worker; a failed download of the worker's code is said through `reportOnDemandFailure` (the route stub fails it). If the test shows the race INC-1416 named as a HYPOTHESIS, its cause and the fix's owner are named in §13 (the root route is not in this scope; it is Lovable's).
CONFORMANCE GUARD: the artifact step's paths are read by `scripts/conformance/wired.test.ts` or the existing lane-evidence test (`scripts/ci/lane-failure-evidence.test.ts`) — the census names which one already reads the upload step and the new line goes there, proven on a planted path that is missing.
EXCEPTIONS: none.

PART C. THE LANES TAKE EQUAL TIME (INC-1381)
CONCERN: the sixteen numbered lanes end together, so a run ends with its average lane, not its slowest.
MECHANISM: the lane plan `scripts/ci/lane-plan.ts`, fed by the newest weights on ci-evidence and, as fallback, `scripts/ci/lane-weights.json` (`scripts/ci/lane-weights.ts`); the failure report states the spread (DEC-375 (b)). On L8's run 46543500114 it read: mean 500 s, largest 677 s (lane 1, +35 %), over the 25 % limit.
COVERED HERE: the census reads the spread of the last five green dev runs and names its cause (a spec file heavier than one lane's share; weights that do not match the run; the planner's packing); the fix is made there — a heavy spec file split by area (titles, bodies and hooks travelling together, within rule 20's limit of tests a file), the weights refreshed, or the packing changed — never by raising the limit. A file L9 touches is not split.
CONFORMANCE GUARD: `scripts/ci/lane-weights.test.ts` and the failure report's spread finding; the census names the test that proves the plan's new spread on the run's own weights.
EXCEPTIONS: none.

PART D. THE PROCESS TESTS DECLARE THEIR TIMEOUT (C5's §13, DEC-535)
CONCERN: a test that starts a process does more work than the default timeout allows for, so it declares its own with the cause on a comment.
MECHANISM: the slow-test check `scripts/ci/slow-tests.ts` reads a test's timeout from its own call (a literal, a file-local constant, or `TREE_SCAN_MS` from `scripts/conformance/kit.ts`).
COVERED HERE: CF-INSTALL-5, -7, -8 and -9 (`scripts/ci/install-browser-deps.test.ts`, lines 280, 335, 435 and 477) and WDL-3 (`scripts/ci/with-deadline.test.ts:51`) each take a file-local constant with its measured cause (C5's heavy-load run: 3142, 3683, 2922 and 4246 ms of 5000; WDL-3 2035 ms); no assertion changes.
CONFORMANCE GUARD: `bun scripts/ci/slow-tests.ts` on the turn's own vitest report names none of them past half of its new timeout.
EXCEPTIONS: none.

SCOPE, by area (the census narrows it to files; each source file's own tests included): Part A: `e2e/admin-guides.spec.ts`, `e2e/dialogs.spec.ts`, `e2e/choice-lists.spec.ts`, `e2e/helpers/**`. Part B: `.github/workflows/local-backend-proof.yml` (the upload steps), `e2e/app-worker.spec.ts` (new), `scripts/ci/lane-failure-evidence.test.ts`, `scripts/conformance/wired.test.ts`. Part C: `scripts/ci/lane-plan.ts` with `scripts/conformance/lanes.test.ts` and, when the packing changes, `scripts/ci/lane-plan.test.ts` (new), `scripts/ci/lane-weights.ts` with `scripts/ci/lane-weights.test.ts`, `scripts/ci/lane-weights.json`, and a spec file the census names as too heavy (outside L9's list). Part D: `scripts/ci/install-browser-deps.test.ts`, `scripts/ci/with-deadline.test.ts`. Mechanical edits a standing guard demands of this turn's own change are in scope wherever they fall, byte for byte, named under Departures — except a file on L9's list, which is a STOP.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c6 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c6.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c6.md (first-try browser tests, WebKit evidence, the worker test, lane balance, process-test timeouts). Previous: ` + the line as it stands after C5. Commit `cursor-bundle-c6: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every file each part changes, with the tests that read it.
<!-- CENSUS-ITEM: definition -->
- definition — Part A every test in the seven-day flake ledger with two or more entries and its INC (or none); Part B every lane's upload step and what it keeps of a failed attempt; Part C every lane's measured time on the last five green dev runs; Part D every test under `scripts/` whose measured time in the turn's own report passes half of its timeout.
<!-- CENSUS-ITEM: tests -->
- tests — the browser and unit tests that read each changed file, each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/conformance/slow-tests-allowlist.txt` (judged by `scripts/ci/slow-tests.ts`, its reading proven by `scripts/ci/slow-tests.test.ts`; lines are not added); `scripts/conformance/wired.test.ts`; `scripts/route-budgets.mjs` (read by `scripts/check-bundle-size.mjs`; not expected to move).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — readers of a split spec file's name and of each moved helper across `src/`, `e2e/` and `scripts/` (the lane plan, the repeat lane's selector `scripts/e2e-select.ts`, the weights), each resolved to a line.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — anything that reads the lanes' artifacts (`rg -n "e2e-results-|upload-artifact|download-artifact" .github scripts`).
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable: no app file changes.
<!-- CENSUS-ITEM: environments -->
- environments — CI's sixteen lanes, smoke, e-mail, WebKit and repeat; `bun run e2e:local` against ethio-staging for each changed spec file, both projects, 0 retries.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the flake ledger, Playwright's trace and screenshot, the upload steps, the lane plan and its weights, the slow-test check, `reportOnDemandFailure`.
<!-- CENSUS-ITEM: first-download -->
- first-download — not applicable: no app file changes; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the supervisor's read of the flake ledger on ci-evidence at 20:3x, 30 Nov (the three tests and their entries named in Part A).
  - SOURCE: C4's report, §12 (the WebKit trace missing from the artifacts).
  - SOURCE: L8's run 46543500114 (the lane spread named in Part D).
  - OPEN: the cause of each flake, of the spread, and of the missing trace.
  - SOURCE: the controls — each red-first run, the artifact step's planted miss.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — not applicable: no door changes.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — none new.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line; a screen defect behind a flake is named here for Lovable.
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — not applicable: no door or table is added or regated.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — not applicable: no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — not applicable: no screen changes; the browser tests keep every row they prove.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1381|INC-1382|INC-1384|INC-1411|INC-1413|INC-1416"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Parts A to D, in that order, each with its tests; a commit per part, its title claiming only what happened (`cursor-bundle-c6 part A: <what>`).
STEP 3 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run e2e:local -- <each changed spec file>` (both projects, 0 retries; the server log's `[ssr-error]` count by path); `bun run checks`; `actionlint -shellcheck= -pyflakes=` on the workflow; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c6.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 4 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: each flake's cause and where it is fixed; the artifact paths; the split or the packing change; each timeout's constant — each under §10 with its law.

RECORDS: INC-1382, INC-1384, INC-1411 each FIXED (cause named) or PART (cause named for Lovable in §13). INC-1413 PART (the WebKit evidence kept). INC-1416 prevention FIXED (`e2e/app-worker.spec.ts`). INC-1381 FIXED (cause named, the spread under the limit on the turn's own run). C5's §13 process-test timeouts FIXED.

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: a flake whose failing body cannot be read is named as such, with the positive control that stands in for red-first.

CHECKED (cursor task, base dev 9c1d67ec3): `bun scripts/brief/check-go.ts` on this text at 9c1d67ec3 — [check-go] no finding; routing (my route.py) on the files of SCOPE: all but two force Cursor (browser tests and harness, CI workflows, guards and tools), and `scripts/conformance/wired.test.ts` and `scripts/conformance/lanes.test.ts` are open to Lovable but ride here because a guard lands with its caller and its test (G55, K3); the overlap with L9's named files is empty; every file:line above read on dev 9c1d67ec3; the flake ledger read on ci-evidence at 20:3x.`
