# CURSOR BUNDLE C6 — report
Base: 9c1d67ec3 · Final commit: 37cd53675 (last code commit) · Brief: docs/governance/briefs/cursor-bundle-c6.md (sha256 65b4b0c501a3b34c5f8f774c36aa0b157271b652fdb99f6603c80a1881320121, equal to the carrier's `expected.txt`)
Review: READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on 37cd536

CI of the base: dev `9c1d67ec3` — SUCCESS (run 46552214329, read from `ci-status.md` on `ci-evidence`); `git rev-parse origin/dev` is still `9c1d67ec3e9cdb312c5524f2e110278970bfc87c`, so no file of the scope moved.

## 1. Done / not done, by part and step

| Part | Item | Result |
|---|---|---|
| A | INC-1411 · DLG-E5 (`e2e/dialogs.spec.ts`) | FIXED. Cause: `/dev/style`'s first section, the theme grid (`style-sage-grid`), mounts when the theme data's on-demand download ends (`src/routes/dev.style.tsx:263`, `SageGrid`, fed by `loadOnce` at `:252`), so the document's height and every control below it move after the page hydrated; the test read `scrollY` and the trigger's box from the page without the grid (a recorded failure: expected 4389, received 4025). Fix: `gotoStyle` (below) and `stillPage` before the read. Red-first: the old body with the theme chunk held and released after `before` was read failed in both projects (`dlg5-run1.log`: 2 failed, 2 passed; expected 2614 received 8605 and expected 1484 received 4510); the fixed body passed in both (`partA-run1.log`, with the rest of the two files). |
| A | INC-1384 · CL-E10 (`e2e/choice-lists.spec.ts`) | FIXED. Same cause: the click on `style-row-1-more` lands where the control was when the grid arrives mid-click, and the menu never opens (all three recorded failures: `style-row-1-menu` not visible, `desktop-1280`). `gotoStyle` replaces the three `gotoReady(page, "/dev/style")` of the file. Red-first: the old body with the theme chunk's release delay varied relative to the click failed 3 of 12 (`cle10-run2.log`: 3 failed, 9 passed; the same `style-row-1-menu` locator); with no delay it passed (`cle10-run1.log`, 10 passed), which is why the old body only failed when the window was made wide; the fixed body with the same delays passed 12 of 12 (`cle10-run3.log`; scratch specs, removed). |
| A | INC-1382 · AG-1 (`e2e/admin-guides.spec.ts`) | PART. The cause of what the page showed is named; the cause of the failed read is not. The recorded failures' request lists (the evidence files read: five; the ones that list requests, `ag1-*.md` in the scratch folder) carry `GET /auth/v1/user (net::ERR_FAILED)`: the staff gate's one read of the session failed, the gate drew its own notice (`admin-factor-read-failed`, `src/features/auth/mfa/staff-factor-gate.tsx:57`) in place of every staff screen, and it stays until a person presses Retry — so `admin-section-errors` never came and the test waited its 20 s. Positive control: a scratch spec aborting one `/auth/v1/user` read on `/admin/errors` left the page with the notice 25 s later (`agp-run2.log`: `PROBE 25000: url=…/admin/errors?days=7 failed=1`); the URL is `/admin/errors?days=7`, so it is no redirect. Why one browser read of `/auth/v1/user` fails in CI is not shown by anything I can read (§12). What changed: AG-1 waits for the frame or that notice (`frame.or(…)`) and fails at once with the cause in its message instead of after 20 s; a planted failed read (scratch, `ag1-planted.log`) failed at once with that message on `/admin/errors`. It does not make the test pass first time: it makes the next occurrence name itself. |
| B (1) | INC-1413 · lane artifacts | PART (the evidence is kept from the next run on; the cause of the MF-1 failure stays C4's open PART until a trace of it is read). Census: `Upload lane results` (`local-backend-proof.yml:1043`) carries `test-results/results.json` only, `Upload lane log` (`:1057`) the lane's logs, `Upload lane error contexts` (`:1071`) `error-context.md`: no step carried a trace or a screenshot. New step `Upload lane traces and screenshots` (`:1090`, `if: always()`, a step of the one matrix job, so lanes 1 → 16, smoke, email, webkit and repeat all run it) uploads `test-results/**/trace.zip` and `test-results/**/test-failed-*.png` as `lane-traces-<lane>` (7 days, `if-no-files-found: ignore`). The name does not start with `e2e-`: ci.yml's INC-100 attempt check reads an `e2e-*` artifact kept from attempt 1 as a stale result (named in the step's comment). No job downloads it; a person does (`gh run download <run> -n lane-traces-<lane>`). Guard: LFE-5 in `scripts/ci/lane-failure-evidence.test.ts` (the file that already reads the upload steps; `wired.test.ts` did not and is unchanged). |
| B (2) | INC-1416 · `e2e/app-worker.spec.ts` (new, AW-1 → AW-4, `@webkit`) | FIXED (prevention). AW-1 a page left by a full navigation while the registrar's chunk is held; AW-2 left by an in-app link; AW-3 a page left alone downloads the registrar and it runs; AW-4 a refused download is said through `reportOnDemandFailure`. The race INC-1416 named as a hypothesis is real on WebKit and is named in §13 for Lovable: the page being left reports its cancelled download as `[client-error] app worker failed to load: Importing a module script failed.` (a console error and a cancelled `GET /assets/sw-register-<hash>.js`); the page reached shows no notice and no error (AW-1, AW-2 assert it on `said()`), and the message is recorded as the test's `said-while-left` annotation (read from a JSON run on `webkit-390` and `webkit-1280`). |
| C | INC-1381 · lane balance | PART (the cause is removed and guarded; the spread on this turn's own run is +30 %, over the limit, because the plan still carried the old weights — §11, §12). Cause: Playwright gives a worker a whole (spec file, project) group, so one lane's wall time is at least its longest group whatever the plan does with the seconds around it. Run 46543500114's weights: 14690.9 s over 16 lanes, about 918 s planned each, lanes run `LANE_WORKERS` = 2, so a balanced lane's wall share is about 459 s (+ about 41 s of set-up). `failure-crawl-admin-content.spec.ts` held its rows in ONE `mobile-360` group of 657.8 s (the desktop rows skip), in lane 1: that lane's wall time was 677 s, about 35 % over the lanes' mean of 500 s (both read from the run's lane list when I worked the census). The planner's own rule (`lane-plan.ts:184`, a file heavier than the mean gets a lane alone) reads seconds over both workers, so it never fired (657.8 < 918). Fix: the crawl's rows filed by area into three spec files — `admin-content` (FCR-70 → 73, 184.6 s), `admin-legal` (FCR-74 → 76, 242.8 s), `admin-system` (FCR-77 → 81, 230.4 s; each row's seconds read from lane 1's `results.json` of run 46543500114) — with `heavyGroups` (`lane-plan.ts`) and LWM-11 failing any group over a lane's wall share plus `SPREAD_LIMIT`. The limit is not raised and no L9 file is touched. |
| D | CF-INSTALL-5, -7, -8, -9, WDL-3 | FIXED. `INSTALL_TEST_MS = 15_000` (`install-browser-deps.test.ts:49`, C5 measured 3142, 3683, 2922 and 4246 ms of 5000) and `DEADLINE_TEST_MS = 10_000` (`with-deadline.test.ts`, 2035 ms), each with its cause in the comment; no assertion changed (the diff of those two files is the timeout argument and the indentation prettier gave the longer call). `bun scripts/ci/slow-tests.ts <this turn's vitest JSON report>`: `slow-tests: 1005 tests timed, 0 past 0.8 of their timeout (fail), 0 of the past allowed, 0 past 0.5 (warned) (configured 5000 ms)`. |

Steps: 0 (brief saved, `roadmap.md` line 3, `95a4e23bc`), parts A → D, the checks (§5), the self-review, one push, the pull request (https://github.com/tesfayekb/ethio-marketplace/pull/151), the report.

## 2. Files changed

`git diff --name-only 9c1d67ec3..HEAD` (code tree at `37cd53675`; this report and nothing else follow it):

```
.github/workflows/local-backend-proof.yml
docs/features/ci-guards.md
docs/features/failure-crawl.md
docs/features/installable-app.md
docs/governance/briefs/cursor-bundle-c6.md
e2e/admin-guides.spec.ts
e2e/app-worker.spec.ts
e2e/choice-lists.spec.ts
e2e/dialogs.spec.ts
e2e/failure-crawl-admin-legal.spec.ts
e2e/failure-crawl-admin-system.spec.ts
e2e/helpers/crawl-pages.ts
e2e/helpers/ui.ts
roadmap.md
scripts/ci/install-browser-deps.test.ts
scripts/ci/lane-failure-evidence.test.ts
scripts/ci/lane-plan.ts
scripts/ci/lane-weights.json
scripts/ci/lane-weights.test.ts
scripts/ci/with-deadline.test.ts
scripts/conformance/lanes.test.ts
scripts/e2e-select.ts
```

New files (each in `git ls-files` after the commits): `docs/governance/briefs/cursor-bundle-c6.md`, `e2e/app-worker.spec.ts`, `e2e/failure-crawl-admin-legal.spec.ts`, `e2e/failure-crawl-admin-system.spec.ts`. `git diff --name-only 9c1d67ec3..HEAD | rg '^(src|supabase|public)/'` answers nothing: no product file changed.

## 3. Behaviour contract — answer tables before → after

None. No route, door, screen, function of `src/` or migration changed (the command above). The tests, the helper `gotoStyle`, the planner's new exported function `heavyGroups` (read by LWM-11 only; no lane step calls it) and the workflow's new upload step are the whole change.

## 4. Censuses

- consumers — `/dev/style` openers in `e2e/`: `dialogs.spec.ts` (5, now `gotoStyle`), `choice-lists.spec.ts` (3, now `gotoStyle`), `house-style.spec.ts:65,76,89,135,178,231,247,271,284`, `sage-tiers.spec.ts:716`, `dark-cards.spec.ts:20,93` (not changed: §6), `phone-frame.spec.ts:93` (a route list), `crawl-pages.ts:47` (the crawl). Readers of `style-sage-grid`: before, none in `e2e/`.
- definition — `SageGrid` `src/routes/dev.style.tsx:263`, mounted in the first `Section` (`:1209`, above "Row actions" `:1291` and the dialog specimens); the registrar `src/lib/sw-register.ts` (`startAppWorker`), fetched after first paint at `src/routes/__root.tsx:462 → 489` and reported by `reportOnDemandFailure("app worker", …)` (`:489`); the staff gate `src/routes/admin.tsx` (`AdminGate`) over `src/features/auth/mfa/staff-factor-gate.tsx`.
- tests — LFE-5 (new), LWM-11 (new), CF-LANES-2 (one expectation), LWM-2 and LWM-9 (the committed weights' run, see §5), AW-1 → AW-4 (new).
- lists a new name must join — the repeat lane's areas `scripts/e2e-select.ts` (an `app-worker` area: the selfTest named `e2e/app-worker.spec.ts` unreachable; the new crawl files join the existing `failure-crawl-*` glob, `:256`); `scripts/test-ids.ts`, `scripts/conformance/wired.test.ts` and the exact-list assertions read: no other list names a crawl spec file or `app-worker` (`rg "failure-crawl-(admin|member)" scripts` answers only `repeat-lane.test.ts`'s and `ranks.3c9086dc0.txt`'s captured fixtures, which are captured data and not changed).
- old-file-readers — `failure-crawl-admin-content` is named by `scripts/fixtures/repeat-lane/ranks.3c9086dc0.txt:3`, `scripts/fixtures/repeat-lane/changed-lines.3c9086dc0.diff:203-204` and `scripts/conformance/repeat-lane.test.ts:443-464` (captured fixtures and a test built on them: they pass, and name the file as it was); `docs/features/failure-crawl.md` (updated). The weights file now holds the three new names and the old one with its four rows.
- second-readers — the lane plan reads `lane-weights.json` only through `readWeights` (`lane-plan.ts`); the failure report reads the spread through `measuredSpreadLine` (unchanged).
- chunk-graph, first-download, callee-codes, permission-owner, gate-reach, user-cases — not applicable (no product file).
- environments — local `e2e:local` against ethio-staging (the tests' own scratch rows), `bun run checks`, `bunx vitest run scripts`; CI's temporary backend is CI's.
- mechanisms — `docs/governance/mechanisms.md` read for the concerns (lane plan, upload steps, on-demand failure, `stillPage`): extended by a row/parameter each (`gotoStyle` beside `stillPage` in `e2e/helpers/ui.ts`; the step beside the three upload steps; `heavyGroups` beside `measuredSpreadLine`); no second mechanism.
- premises — "a page left alone registers the worker" is wrong in the E2E build: `isE2E` refuses and removes the registration (INC-1415), so AW-3 uses a worker registered by hand as its positive control; "the heavy file is a lane alone" is wrong: the planner never isolates it (§1, Part C).
- whole-app-calls — no `src/` function changed; the one new function is `heavyGroups` (test-only caller).
- findings — §13.
- queued — `rg "INC-1381|INC-1382|INC-1384|INC-1411|INC-1413|INC-1416"` over `docs/governance/briefs`, `docs/governance/reports` and `roadmap.md`: `cursor-bundle-c4.md`, `cursor-bundle-c4.report.md` (INC-1382, -1384, -1411 as "not identified", INC-1413 PART) and this brief; each item built here (Part A, B, C), none left.

## 5. Tests

- Added: `AW-1`, `AW-2`, `AW-3`, `AW-4` (`e2e/app-worker.spec.ts`); the three crawl files' rows (`FCR-70 → 81` moved, titles and bodies unchanged; `e2e/failure-crawl-admin-legal.spec.ts`, `e2e/failure-crawl-admin-system.spec.ts`); `LFE-5`; `LWM-11`.
- Changed (shape listed): DLG-E5 (the open through `gotoStyle`, `stillPage` before the read; no assertion loosened); the other `/dev/style` openers of `dialogs.spec.ts` and the three of `choice-lists.spec.ts` (the open only; ids `DLG-E1, E2, E3, E6, E10, E11, E12, E13`, `CL-E4`, `CL-E9`, `CL-E10`); AG-1 (the frame wait is `frame.or(notice)` and a `toHaveCount(0)` of the notice; the 20 s is unchanged); `LWM-2` and `LWM-9` (they pinned the committed weights' run `43431755160` and its date, which a refresh moves; they now read the run and the date from the committed file); `CF-LANES-2` (its `unweighed` expectation named only the planted file; a spec file added after the weights' run is unweighed too, so the expectation is the planted one plus the files the committed weights lack — it failed on `app-worker.spec.ts` for that reason).
- Red-first (local, scratch specs, removed, nothing reverted committed): DLG-E5 2 of 2 red old / 2 of 2 green fixed; CL-E10 3 of 12 red old / 12 of 12 green fixed; LWM-11 on run 46543500114's own weights names `failure-crawl-admin-content.spec.ts · mobile-360 · 657.8` (`heavyGroups`, scratch probe) and nothing on the committed weights; LFE-5's planted workflows (no trace path, no screenshot path, neither, a folder Playwright does not write to) are in the test; AG-1's message by a planted failed read.
- Browser runs (0 retries, `bun run e2e:local`, by `--grep`; the E2E values are set in this environment): `app-worker.spec.ts` (new) — `16 passed (29.5s)` in `mobile-360`, `desktop-1280`, `webkit-1280`, `webkit-390`; `dialogs.spec.ts` + `choice-lists.spec.ts` ids `DLG-E(1|2|3|5|6|10|11|12|13)` and `CL-E(4|9|10)` — `28 passed (1.6m)` in `mobile-360` and `desktop-1280`; `admin-guides.spec.ts` `AG-1` — `2 passed (35.6s)` in both. `[ssr-error]` lines in those runs' logs: 0. A changed spec ran whole only where it is new. `rg "first\(\)|waitForTimeout|test\.only"` over the three new spec files answers nothing.
- Unit: `bunx vitest run scripts --maxWorkers=2` — vitest's JSON report: 1006 tests, 1005 passed, 1 skipped, 0 failed (`numTotalTests`, `numPassedTests`, `numPendingTests`); first run before the fixes: three failures (CF-ADOPT-1 for a `readdirSync` in my test, now `walkFiles` from `scripts/conformance/kit.ts`; the e2e selector self-test; CF-LANES-2), all fixed at their root.
- `bun run typecheck`: passed. `bun run lint`: passed (both are steps of `bun run checks`' build-and-check, which has no FAIL).
- `bun run checks` — fast line: `checks (fast): 27 PASS · 0 FAIL · 712s`; last line: `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 788s`. NOT RUN, named: scope (decide the lanes, index the code tree: the Actions API's artifacts); `Workflow lint (actionlint, pinned)` and the secrets scan (the pinned binaries are linux/x64, this machine is darwin/arm64); the `Install dependencies` steps of build-and-check, component-tests, i18n-usage-map, dependency-audit, e2e-preflight and bundle-budget (the sandbox's are installed); dependency-audit's audit (the advisory service is not reachable); e2e-preflight (the staging credentials, which the script never holds); the merged `e2e` steps (they merge the lanes' GitHub artifacts); promote (only CI promotes); the Semgrep SARIF upload and its warning.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c6.md --at 95a4e23bc` (STEP 0's commit) — last line `[check-go] no finding` (rerun while writing this report).
- `i18n:usage`: no `t(` key touched; not run, and `docs/generated/i18n-usage.json` is unchanged.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg "dev/style" e2e`, `rg "style-sage-grid" e2e`, `rg "failure-crawl-" scripts docs/features`, `rg "CrawlArea|crawlArea" scripts e2e`, `rg "auth/v1/user|admin-factor" e2e`.
- `/dev/style` opened with `gotoReady` and acted on: `e2e/house-style.spec.ts:65,76,89,135,178,231,247,271,284` (nine), `e2e/sage-tiers.spec.ts:716`, `e2e/dark-cards.spec.ts:20,93`. Each reads or clicks below the theme grid and carries the same exposure as DLG-E5 and CL-E10. Left: outside this brief's scope; each is one line, `gotoStyle(page)` (the helper is in `e2e/helpers/ui.ts`).
- `scripts/conformance/failure-crawl.test.ts` (CFC-1 → CFC-5) checks that every page route has a row, and no check reads that every `CrawlArea` of `crawl-pages.ts` has its own `e2e/failure-crawl-<area>.spec.ts` calling `crawlArea("<area>")`: a row filed under an area no spec runs would never run. I wrote this guard (CFC-6, proven on planted trees) and removed it again before committing: the file is outside the brief's scope. Left for a brief that names it.
- Groups near a lane's wall share: after the split none exceeds the ceiling of about 574 s (a lane's share of about 459 s plus `SPREAD_LIMIT` 0.25; LWM-11 holds it on the committed weights); the heaviest left are `failure-crawl-member-listings` (467.9 s, `mobile-360`), `failure-crawl-admin-people` (452.7 s) and `failure-crawl-admin-catalog` (445.8 s) (`scripts/ci/lane-weights.json`). Each is about a lane's share, so a lane holding one needs its second worker busy with the rest to stay inside the limit: the turn's own run is the proof (§11).

## 7. Allowlists and guards

Allowlists: none touched (`scripts/conformance/*-allowlist.txt` unchanged; `git diff --name-only` above). Guards added: LFE-5, LWM-11 (with `heavyGroups`), the `app-worker` area in `e2e-select.ts` (its selfTest passes). Self-tests run: LFE-5 and LWM-11 on their planted cases (in the tests), `scripts/e2e-select.test.ts` (inside `bunx vitest run scripts`, 0 failed), `scripts/conformance/lanes.test.ts`, `scripts/conformance/kit-adoption.test.ts` (the `readdirSync` it found in my test is gone).

## 8. Strings

None (FLAG `no-new-string`): `rg` over the diff for `t(` and `*.ts` locale files answers nothing; the new test titles and messages are English test text in `e2e/` and `scripts/`, never user-visible.

## 9. Migrations

None (FLAG `no-migration`): `git diff --name-only 9c1d67ec3..HEAD | rg supabase` answers nothing.

## 10. Departures

1. `scripts/e2e-select.ts` — a new area `app-worker` (`src/lib/sw-register.ts`, `public/sw.js` → `e2e/app-worker.spec.ts`): the selector's self-test fails a spec reachable from no area. The edit is demanded by a standing guard for this turn's own new file; the file is not in the brief's SCOPE list.
2. `e2e/helpers/crawl-pages.ts` — the `CrawlArea` union and nine rows' `area` (FCR-74 → 81): the split of a crawl spec is its table's edit; the brief names "a spec file the census names as too heavy" and its rows live there.
3. `e2e/helpers/ui.ts` (`gotoStyle`) — in scope by Part A (`e2e/helpers/**`).
4. `scripts/ci/lane-weights.json` — refreshed by the project's own `bun scripts/ci/lane-weights.ts <folder> --run 46543500114` from the sixteen `e2e-results-<n>` artifacts of that run, with ONE scripted change to a scratch copy of lane 1's `results.json` before the tool read it: the twelve crawl specs' `file` field renamed by row id (`FCR-74 → 76` to `failure-crawl-admin-legal.spec.ts`, `FCR-77 → 81` to `failure-crawl-admin-system.spec.ts`), so every second in the file is a measured one and none is typed. The weights' next run replaces it.
5. `docs/features/failure-crawl.md`, `ci-guards.md`, `installable-app.md` — the standing allowance.
6. LWM-2, LWM-9 and CF-LANES-2's expectations changed shape (§5): each pinned something a refresh of the weights or a new spec legitimately moves.
7. The pre-push gate's commit order: the first Part B commit (`7012f5f95`) was red on one law — `scripts/e2e-select.test.ts`'s self-test, for the new spec's missing area — until the next commit (`0dc08cf77`); the hook refuses `commit --amend`, so the fix is a commit of its own, and history shows it. Every other commit is green on the laws it touches.
8. LFE-5 stands in `scripts/ci/lane-failure-evidence.test.ts` (the brief allowed it or `wired.test.ts`); `wired.test.ts` is unchanged.
9. Part C: the planner's packing is unchanged (the cause was the file); `heavyGroups` is added to `lane-plan.ts` and read by LWM-11 only.
10. The brief's STEP 3 reads `bun run e2e:local -- <each changed spec file>`; rule 00 step 7 reads "only the test ids the task adds or changes, by `--grep`, no spec file runs whole locally unless the task wrote it new". I followed the rule: the changed ids of `dialogs.spec.ts`, `choice-lists.spec.ts` and `admin-guides.spec.ts` ran by `--grep`, the new `app-worker.spec.ts` whole; CI runs every file whole.
11. STEP 3's `actionlint -shellcheck= -pyflakes=` on the workflow did not run: `actionlint` is not on this machine's PATH (§12); CI's lint job judges the workflow.
12. AG-1 is PART, not FIXED (§1, §12). No STOP and no ruling in the turn.

## 11. CI

Base: see the head of this report. This pull request's runs: see below.

Pull request https://github.com/tesfayekb/ethio-marketplace/pull/151, run 46562595790 on `37cd5367538bd089196815187fe8589f6856bedc` (the last code commit): `gh run view` answers `completed success`; `gh pr checks 151 --watch` ended with every check `pass` (one `Promote to main` and one `Lovable branch guard` `skipping`, as for any dev-bound pull request). The report commit that follows changes records only.

Measured lane spread of this run (DEC-375 b): `bun` over the sixteen `e2e-results-<n>/results.json` this run uploaded (downloaded by `gh run download`, read through the repository's own `measuredSeconds` and `measuredSpreadLine`; probe at `/tmp/ethio-scratch/cursor-bundle-c6-work/spread-probe.ts`):

`- Measured lane spread (DEC-375 b): mean 487 s, largest 633 s (lane 10, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights`

Lane seconds: 1 → 195, 2 → 548, 3 → 502, 4 → 543, 5 → 540, 6 → 529, 7 → 533, 8 → 460, 9 → 441, 10 → 633, 11 → 472, 12 → 433, 13 → 533, 14 → 456, 15 → 487, 16 → 485. Lane 1 held `failure-crawl-admin-content.spec.ts · mobile-360` (182 s now) with small files; lane 10's largest groups are `post-wizard-specs` (193 s, 175 s), `admin-users` (154 s, 149 s) and `mfa-stepup` (129 s, 104 s), none a file of this turn. The split removed the 657.8 s group (the same file's group is 182 s in this run), but the limit is not met on this run, and I claim no more than that.

## 12. Limits

- AG-1: why the browser's read of `GET /auth/v1/user` fails with `net::ERR_FAILED` in CI's temporary backend (a reset connection, a refused preflight, a throttled answer) is not shown by anything I can read: the failing attempts' bodies carry the request line only, their page snapshots are cut to the footer's last 20 lines, and the failure did not occur by itself in my local runs (`agp-run1.log` 4 passed, `agp-run2.log` 2 passed, `ag1-after.log` 2 passed). Which section it hits varies across the recordings I read; I found no reason for it.
- The trace and screenshot artifact (`lane-traces-<lane>`) has not yet run in CI at the time of writing; LFE-5 reads the step and the globs against real Playwright names, not an upload.
- `actionlint` is not installed on this machine (`which actionlint` finds nothing), and the pinned `actionlint` and `gitleaks` of `bun run checks` are linux/x64 binaries (NOT RUN on darwin/arm64); CI's jobs lint the workflow edit and scan the diff. I read the diff for secret-shaped text before the commit (none).
- The measured spread of the turn's own run is a CI number (§11); before the push I only had a model (a lane's wall time as the makespan of its groups on two workers plus about 41 s), which I did not check against a measured lane beyond the census, so nothing in this report predicts the spread: it states it from the run.
- INC-1381's proof is not made: this run planned from the newest weights on `ci-evidence` (run 46543500114's), which hold `failure-crawl-admin-content` as one 657.8 s file and not the two new ones; the plan therefore gave lane 1 a file it expected at 657.8 s that now takes 182 s (lane 1: 195 s), and the other lanes the new files by the median weight. The planner's weights for the next run come from this run's evidence; whether the spread then falls inside 25 % is the next dev run's number, which I have not seen. I did not read the plan's own lane list for this run to confirm the lane-10 explanation (I read the groups the lanes ran), and I did not tune the weights by hand to hit the limit.
- Local browser runs are 0-retry runs of the changed ids; repeatability is CI's repeat lane's (DEC-283).

## 13. Findings

- For Lovable — `src/routes/__root.tsx:462-489` / `src/lib/sw-register.ts`: on WebKit a page left while the registrar's idle-time download runs reports its own cancelled import as a failure (`reportOnDemandFailure("app worker", …)` → `[client-error] app worker failed to load: Importing a module script failed.`; read by AW-1 as `said-while-left` on `webkit-390` and `webkit-1280`). The page reached is clean (no notice, no error). A cancelled download of a page that is unloading is not a failed download: the report (and the beacon it may send) should not fire after `pagehide`/`beforeunload`. INC-1416's hypothesis, shown; the fix is the root route's, outside this scope.
- For Lovable — `src/features/auth/mfa/staff-factor-gate.tsx:57,207` over `src/routes/admin.tsx`: the staff gate reads the session once; one transport failure of that read is final until a person presses Retry (`admin-factor-read-failed-retry`), for every staff page, with no second try. `staff-factor-gate.test.tsx:62-81` proves the Retry. Rule 10's "a failed gate fetch is logged and retried once" is not applied to this read. It is the screen's honest answer to a failed read (never "set up an authenticator"), and it is how a transient failure of one `GET /auth/v1/user` becomes a 20 s timeout in AG-1 (INC-1382). Whether the gate should retry once is the supervisor's ruling; AG-1 could instead press Retry (a person would), which would pass first time and hide the transport failure, so I did not.
- `scripts/ci/lane-plan.ts:184` — the planner's `heavy` rule compares a file's seconds with the mean over the lanes (918 s), while a lane runs two workers and a (file, project) group runs on one: the "alone" rule never fires for a group between 459 s and 918 s. LWM-11 now fails such a group by name; the planner itself is unchanged (the brief: change the packing only when the packing is the cause; the cause was the file).
- Other entries of the seven-day flake ledger on `ci-evidence` with two or more lines (read in this turn, not in the brief's scope): `LGA-21`, `FCR-34`, `AL-31` and others; each is one test and one ledger line family for a later brief.
- `lane-traces-<lane>` (Part B) holds Playwright traces, which record network requests with their headers: the test sessions' bearer tokens of throwaway or staging test accounts are in them. They are downloadable by people with access to the repository's Actions, for 7 days. I did not check what a trace of these tests holds beyond that; whether a trace should be redacted, or kept only for a lane that failed, is the supervisor's decision.
- `docs/features/installable-app.md` said nothing of the worker's browser proof; it does now (INC-1416).

## 14. Records

- INC — INC-1382 PART: AG-1's recorded failures are one failed `GET /auth/v1/user` read under the staff gate, whose own notice stands in place of the section until Retry; AG-1 names that state at once (planted failed read shown); the read's own cause and the gate's one-shot read are open (this report §12, §13; owner of the gate: Lovable).
- INC — INC-1384 FIXED: CL-E10's cause is the theme grid mounting after hydration above the row-actions specimen; `gotoStyle` waits for it and a still page; red 3 of 12 with the download's timing varied, green 12 of 12.
- INC — INC-1411 FIXED: DLG-E5's cause is the same grid; its scroll and its trigger's box were read from the page without it; red 2 of 2, green 2 of 2; the same sibling exposure in `house-style.spec.ts`, `sage-tiers.spec.ts` and `dark-cards.spec.ts` is open (§6).
- INC — INC-1413 PART: every lane (1 → 16, smoke, email, webkit, repeat) uploads `test-results/**/trace.zip` and `test-results/**/test-failed-*.png` as `lane-traces-<lane>`; the cause of the original MF-1 failure on `webkit-1280` stays open (C4's PART) until a trace of it is read.
- INC — INC-1416 prevention FIXED: `e2e/app-worker.spec.ts` (AW-1 → AW-4, `@webkit`); the race is real on WebKit: the leaving page reports its cancelled download as a failed one; the page reached is clean; the fix is the root route's (Lovable).
- INC — INC-1381 PART: the cause was one spec file's single worker group (`failure-crawl-admin-content`, 657.8 s against a 459 s lane share, lane 1 at +35 %); the crawl is three areas of 185, 243 and 230 s; LWM-11 fails such a group by name; the lane planner's "alone" rule reads seconds over two workers (finding). The spread on this turn's own run: mean 487 s, largest 633 s (lane 10, +30 %), over the 25 % limit, because that run was planned from the previous weights (lane 1: 195 s); not yet shown inside the limit — the next dev run's measured spread decides FIXED.
- INC — C5's §13 process-test timeouts FIXED: `INSTALL_TEST_MS = 15_000` for CF-INSTALL-5, -7, -8, -9 and `DEADLINE_TEST_MS = 10_000` for WDL-3, each with its measured cause; `slow-tests.ts` on this turn's report names none past 0.5.
- register row — Lane plan (`docs/governance/mechanisms.md`, the existing "lane plan" row): add "`heavyGroups` (`lane-plan.ts`): a (spec file, project) group runs on one worker, so one over a lane's wall share plus `SPREAD_LIMIT` is split by area (LWM-11)"; `e2e/helpers/ui.ts` `gotoStyle`: "`/dev/style` is opened by `gotoStyle` — the theme grid drawn and the page still — before a test acts on a control below it"; `local-backend-proof.yml` upload steps: "`lane-traces-<lane>`: the trace and the screenshot of a failed attempt, every lane (LFE-5)".
- changelog — cursor bundle C6: three flaky browser tests read at their cause (two fixed, one named); every lane keeps the trace and screenshot of a failed attempt; the service worker has its browser test (`@webkit`); the admin-content crawl is split into three areas and a guard fails a group a lane's two workers cannot share; the process tests declare their timeouts.
- roadmap — none beyond line 3 (which names this brief).
- slip — none.
