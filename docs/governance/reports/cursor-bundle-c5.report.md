# CURSOR BUNDLE C5 — the staff photo read carries each photo's size (INC-1375, the door half) and a CI check that no component test runs near its timeout (INC-1394's prevention) — report
Base: 349289c82 · Final code commit: 09c861d87 · Brief: docs/governance/briefs/cursor-bundle-c5.md (sha256 782699d08f45272fe5a9322d6d6827d2f7a1484aae716771179aeb123a6dc27a)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 09c861d

## 1. Done / not done, by part and step

- Step 0 (branch, brief, roadmap line 3): done. Step 1 (census): done, reported in the MIGRATION stop (`cursor-bundle-c5.stop-1.md`) for Part A and in stop 2 for Part B.
- Part A (the migration): done, stop 1; the supervisor applied it on ethio-staging and gave the types patch (ruling 1), which is `f19bf5ffa`.
- Part B (`scripts/ci/slow-tests.ts`, its test, the component-test job's two steps, `wired.test.ts`): done at `09c861d87`. It stopped twice at the more-than-ten-tests threshold (stops 2 and 3); ruling 2 changed how the timeout is read, ruling 3 set the two limits (DEC-535): the step fails past 0.8 of a test's timeout and warns past 0.5. The re-measure on the final tree: 0 past 0.8, 1 past 0.5 (section 5).
- Ruling 2's items: the per-test timeout reading (done), the two process tests' own timeouts (done, `ea9cbd7b7`), the re-measure (done), the probe of `turn-checks.ts`'s second `--` (done: it dropped the bound; fixed, with its test).
- Ruling 3's items: the two limits with the allowlist read for the fail limit only (done, `09c861d87`); `TREE_SCAN_MS` as the third argument of the eight tree-reading tests, DOORS-6 at `TREE_SCAN_MS * 2` (done, `cd0cfd9b2`); UFA-21, UFA-71 and SMP-10 unchanged and in section 13 (done); `gh pr ready` before the final push (the pull request was already ready, so nothing to do this turn).
- Steps 4 to 6: step 4 done except the NOT RUNs named in section 5 and section 12; step 5 is the push of this branch's ruling-3 commits (the pull request already ready); step 6 is this report.

## 2. Files changed

`git diff --name-only 349289c82` at `09c861d87` (29 paths; the ruling-3 additions to the list below are `docs/governance/briefs/cursor-bundle-c5-ruling-3.md`, `docs/governance/reports/cursor-bundle-c5.stop-3.md`, this report, and the six test files `scripts/conformance/error-reports.test.ts`, `lanes.test.ts`, `migration-reader.test.ts`, `refusal-readers.test.ts`, `scripts/doors/check-doors.test.ts`, `src/test/void-reader-calls.census.test.ts`; the list shows the paths at `54573d6d9`):

```
.github/workflows/ci.yml
docs/features/ci-guards.md
docs/governance/briefs/cursor-bundle-c5-ruling-1.md
docs/governance/briefs/cursor-bundle-c5-ruling-2.md
docs/governance/briefs/cursor-bundle-c5.md
docs/governance/reports/cursor-bundle-c5.stop-1.md
docs/governance/reports/cursor-bundle-c5.stop-2.md
roadmap.md
scripts/ci/install-browser-deps.test.ts
scripts/ci/slow-tests.test.ts
scripts/ci/slow-tests.ts
scripts/ci/turn-checks.test.ts
scripts/ci/turn-checks.ts
scripts/conformance/lovable-next.test.ts
scripts/conformance/slow-tests-allowlist.txt
scripts/conformance/wired.test.ts
scripts/fixtures/slow-tests/sample-run.test.ts.txt
scripts/fixtures/slow-tests/vitest-report.json
src/integrations/supabase/types.ts
supabase/migrations/20261130162100_c4197d5c-0eaf-4279-a5cc-ee9b358b39d7.sql
```

New files, proven by `git ls-files`: `scripts/ci/slow-tests.ts`, `scripts/ci/slow-tests.test.ts`, `scripts/conformance/slow-tests-allowlist.txt`, `scripts/fixtures/slow-tests/sample-run.test.ts.txt`, `scripts/fixtures/slow-tests/vitest-report.json`, `docs/governance/briefs/cursor-bundle-c5-ruling-2.md` (each listed by `git ls-files`). This report adds `docs/governance/reports/cursor-bundle-c5.report.md`.

## 3. Behaviour contract — answer tables before → after

- `public.admin_listing_photos(uuid)`: before, 7 columns (`id, display_order, paths, storage_path, unscreened, warning, review`); after, 9 (those, then `width integer, height integer`, read from `listing_photos.width/height`). Header (`SECURITY DEFINER`, volatility, `search_path`), ACL (`authenticated`, `service_role`; nothing for `PUBLIC`/`anon`), gate (`door_context('staff-reader', 'listings', 'view', …, 'filter')`) and refusal codes (`listingNotFound`, `permissionDenied`, `notSignedIn`, `stepUpRequired`) are unchanged; the migration's proof asserts the header, the ACL and the body (with the two select items removed it equals the live body's md5 `730f84c7…`). Its client reader (`parseStaffPhotos`) ignores keys it does not name, so the two new keys change nothing until Lovable's next turn.
- The component-test job: before, one step (`bun run test:unit`); after, the same vitest run also writes its JSON report, and a second step (`Slow component tests (INC-1394, DEC-535)`: `bun scripts/ci/slow-tests.ts "${RUNNER_TEMP:-/tmp}/vitest-report.json"`, `timeout-minutes: 2`) judges it: exit 1 for a test past 0.8 of its timeout (not allowlisted), one `::warning` line per test past 0.5 plus a summary line, exit 0 otherwise. No other job changed.
- Eight tree-reading tests (`migration-reader.test.ts` MGR-6, MGR-7; `refusal-readers.test.ts` CFRR-3, CFRR-7, CFRR-10; `lanes.test.ts` CF-LANES-4; `error-reports.test.ts` ERCE-4; `src/test/void-reader-calls.census.test.ts` VDC-1): the same assertions, `TREE_SCAN_MS` (30 s, `kit.ts`) as the third argument with a comment naming the tree each reads; `scripts/doors/check-doors.test.ts` DOORS-6: `{ timeout: TREE_SCAN_MS * 2 }` in place of `{ timeout: TREE_READ_MS }`. `git diff -w` over the six files shows only those lines and their import.
- `localUnitTests` (`scripts/ci/turn-checks.ts`, the local `bun run checks` only): before, always ` -- --maxWorkers=2` appended; after, the same unless the step already carries a ` -- `, in which case the bound follows its arguments (`bun run test:unit -- <flags> --maxWorkers=2`). CI's command is not read by it.
- CF-LVB-16 and IBD-1: the same assertions, each with its own timeout (150_000 and 80_000 ms) instead of vitest's 5000 ms default.

## 4. Censuses

- Who reads a test's timeout: `rg -n "testTimeout|setConfig" vitest.config.ts scripts src e2e --glob '*.ts*'` — `vitest.config.ts` sets none, so the default 5000 ms is the configured one; `vi.setConfig({ testTimeout })` is declared in the files the script reads (CF-SLOW-2 plants it). Named-constant users: `TREE_SCAN_MS` is `scripts/conformance/kit.ts:5` (30_000) and the third argument of 91 test files (ruling 2's count; the script reads it from kit.ts by name, only where the file imports it from a module ending in `/kit`).
- Every vitest run in CI: `rg -n "test:unit|vitest run" .github` — one site, `.github/workflows/ci.yml:247` (the component-test job). Nightly and other workflows run none.
- Every consumer of `localUnitTests`: `rg -n "localUnitTests" scripts` — `scripts/ci/turn-checks.ts` (definition and its one caller at the step key) and `scripts/ci/turn-checks.test.ts` (TCK-6).
- Exact-list assertions over the plan's test steps: `rg -n "Component tests \(vitest" scripts/ci/turn-checks.test.ts` — TCK-8 listed three test steps; the new step joins it (its text carries `vitest-report.json`, so `isTestStep` counts it, which is right: `--no-tests` leaves it NOT RUN because no report is written).
- Allowlist readers that walk `scripts/conformance/*-allowlist.txt`: `rg -n "allowlist" scripts/ci/allowance-expiry.ts` — it reads the new file by glob; the file holds its header only, so it prints nothing (the script reads every `scripts/conformance/*-allowlist.txt` by glob, per its header).
- Test ids: `rg -n "CF-SLOW|CF-LVB-16|IBD-1" src scripts e2e --glob '*.test.*'` — CF-SLOW-1…7 are used once each (`scripts/test-ids.test.ts` passed in the laws run).

## 5. Tests

- Added: `scripts/ci/slow-tests.test.ts` CF-SLOW-1…7. CF-SLOW-1: the real vitest report's slow test (3002 ms of 5000) fails and is named with file, name and milliseconds, the fast one never; the edge is "more than half". Ruling 3 reshaped it: the 3002 ms test is now a warning (it passes, one `::warning` line), a planted 4500 ms test past 0.8 fails, 2000 ms prints no warning; the edges are "more than 0.8" (fail) and "more than 0.5" (warn); the allowlist is read for the fail limit only (CF-SLOW-3 lines use `4500 ms, limit 4000 ms`); CF-SLOW-5 plants the three command-line cases (fail on stderr, warn on stdout, none). CF-SLOW-2 (ruling 2): per-test timeout from the call whose title literal equals the report's title; a literal with `_` separators; the named constant `TREE_SCAN_MS` (read from the real `kit.ts`); a product (`TREE_SCAN_MS * 2`) and a sum-and-product of the file's own consts; a sibling's 60 s does not widen a test's 5 s; a title used twice or built takes the file's largest; a describe's timeout (options, third argument, innermost first); `vi.setConfig`; own call beats group beats setConfig; a process call's and a Testing Library query's `timeout:` are not read; a name imported from another module and a call the script cannot evaluate are exit 2 naming file and line; the report's own `timeout` wins. CF-SLOW-3: the allowlist (allows only its own test; stale only when the test is gone; an expired line fails). CF-SLOW-4: an unusable report is exit 2. CF-SLOW-5: the command line (exit 1 with the finding on stderr, 0, 2). CF-SLOW-6: the real allowlist, through the kit. CF-SLOW-7: the job writes the JSON report and runs the check right after. The report fixture is vitest 4.1.11's own output for two sample tests (`scripts/fixtures/slow-tests/`), not authored.
- Changed: `turn-checks.test.ts` TCK-6 (the unit step's text now carries the report flags; the local form keeps one `--`; the old command's local form is asserted unchanged) and TCK-8 (the plan's test steps list gains the new step). `wired.test.ts`: one entry naming `CF-SLOW-7` and the step's line. `lovable-next.test.ts` CF-LVB-16 and `install-browser-deps.test.ts` IBD-1: a timeout each, with its cause on a comment line, assertions untouched.
- Red-first: CF-SLOW-7 failed (`expected -1 to be greater than 488`) before `ci.yml` held the step, then passed; the whole suite at `--maxWorkers=3` failed TCK-8 on the new step's key until the list was extended (run 4 below); the second `--` probe: `bun run test:unit -- --reporter=default --outputFile.json=<p> -- --maxWorkers=2` made vitest run `vitest run "--reporter=default" "--outputFile.json=<p>" -- "--maxWorkers=2"` over the whole suite, the bound dropped — that is the defect `localUnitTests` now avoids. CF-SLOW-1/5's planted slow report is the red side of the check itself (exit 1 naming the test).
- The re-measure (ruling 2, point 4), the whole suite on the final code tree, `bun run test:unit -- --reporter=default --reporter=json --outputFile.json=<path> --maxWorkers=3`, then `bun scripts/ci/slow-tests.ts <path>` with the empty allowlist: `slow-tests: 5029 tests timed, 0 over half of their timeout, 0 of the over allowed (configured 5000 ms)`. Of the 5029: 4835 run under the configured 5000 ms, 167 under their own call's, 20 under a describe's, 7 under the file's largest. (That run's one failing test was TCK-8, fixed in the commit that followed; the vitest totals were 816 files passed, 1 failed; 5028 tests passed, 1 failed, 1 skipped.) The list over the limit: none. Allowlist lines written: none.
- The re-measure on the ruling-3 tree (`09c861d87`), same command at `--maxWorkers=3`: vitest 817 files passed, 5029 tests passed, 1 skipped (288 s); `bun scripts/ci/slow-tests.ts <path>` exit 0: `slow-tests: 5029 tests timed, 0 past 0.8 of their timeout (fail), 0 of the past allowed, 1 past 0.5 (warned) (configured 5000 ms)`; the one warning: `install-browser-deps.test.ts` CF-INSTALL-9 at 2521 ms of 5000. Past the fail limit: none, so the stop rule (more than ten) is not reached.
- The same script over my earlier runs' reports (the ruling-2 limit, "over half"): run 1 (2 workers, tree before ruling 2) 0 over; run 3 (3 workers) 0 over; run 2 (the heavy-load run, Docker's proof stack beside ten workers) 7 over — in section 13, not allowlisted, as ruling 2 says.
- `bun run typecheck`: pass (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, no output). `bun run lint`: pass (`eslint . --max-warnings 0`). `bunx vitest run scripts --maxWorkers=2` on the final tree: 175 test files passed, 998 tests passed, 1 skipped. `bunx vitest run src/test/void-reader-calls.census.test.ts`: 2 passed.
- `bun run checks`, its fast line: `checks (fast): 27 PASS · 0 FAIL · 783s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`. Last line: `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 855s`. In it: `PASS component-tests › Slow component tests (INC-1394, DEC-535) (1s)` and `PASS component-tests › Component tests (vitest + RTL + jsdom) (414s)` (all on the ruling-3 tree `09c861d87`); bundle budget `0 NEAR`. The NOT RUNs, each with the reason the script printed: scope › Decide whether the lanes run, scope › Index the code tree the lanes prove (Actions API artifacts exist only in a GitHub run); build-and-check › Workflow lint (actionlint, pinned) (the pinned binary is linux/x64, this machine darwin/arm64 — so `actionlint -shellcheck= -pyflakes=` was NOT RUN, `actionlint` is not installed here; CI's job is the judge); the five Install dependencies steps (the sandbox's dependencies are installed); secrets-scan › Secrets scan (gitleaks, pinned) (pinned binary for another machine); dependency-audit › Install dependencies and Audit (the advisory service is not reachable from the sandbox); e2e-preflight (four steps: needs staging credentials the script never holds); e2e (six steps: GitHub artifacts); promote (four steps: only CI promotes); semgrep › Upload SARIF and its warning step (GitHub-only); bundle-budget › Install dependencies.
- The browser check: none of this turn's test ids is a browser test (no `e2e/**` change), so no `--grep` run; CI's lanes are the proof for the rest. The J-audit line: not applicable, `e2e/**` is unchanged.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c5.md --at 5af88acc6` (and `--at 349289c82`): 1 finding, `CF-BRIEF-10 docs/governance/briefs/cursor-bundle-c5.md:84 a bare count "5 files" — write COUNT: N := COMMAND`. The line is the brief's own CHECKED line (the supervisor wrote "no finding"); the brief is saved byte for byte and I did not change it (section 13).
- `bun run build` and `node scripts/check-bundle-size.mjs`: inside `bun run checks` (`PASS build-and-check › Build`, `PASS bundle-budget › Check the first-paint budget`, `0 NEAR`). No page's ceiling moved, no source of a page changed.

## 6. K2 — siblings that bypass the mechanism

- Vitest runs this check does not judge: the laws-first steps of `bun run checks` (`scripts/ci/laws-changed.ts`, run by `scripts/ci/turn-checks.ts`) and the changed-test-files step (`scripts/conformance/changed-tests.ts run`, `.github/workflows/ci.yml` component-tests job) run vitest without the JSON report. They run each changed file alone, so a slow test there still finishes under its timeout or fails by it. Left: the brief judges the component-test job.
- Tests that start processes and run under the 5000 ms default, near their limit: `scripts/ci/install-browser-deps.test.ts` (the CF-INSTALL tests; one at 2429 ms of 5000 in the final run) and `scripts/ci/with-deadline.test.ts` WDL-3 (2035 ms). Left unchanged: under their limits.
- Declarations the script reads only in the forms the ruling names: `rg -n "testTimeout|\.setConfig" src scripts --glob '*.test.*'` — none outside the test itself; a `timeout` built any other way is exit 2 by design.

## 7. Allowlists and guards

- `scripts/conformance/slow-tests-allowlist.txt` (new): 0 lines → 0 lines (a header only, reworded by ruling 3: it is read for tests past the 0.8 fail limit, a warning needs no line; the grammar is `<file> > <test name> | <ms and limit> | <until>`, through `readAllowlist`; CF-SLOW-3 plants the lines).
- `scripts/conformance/wired.test.ts`: one new entry (CF-SLOW-7 and the step's line). `scripts/conformance/non-null-allowlist.txt`: unchanged (the new files carry no `!`; `rg -n '[a-zA-Z)\]]!\.|[a-zA-Z)\]]!\)' scripts/ci/slow-tests*.ts` found none).
- Guard self-tests run: CF-SLOW-1…7 (the planted slow report and the unreadable declaration are the planted failures), TCK-6/8, the laws run above.

## 8. Strings

none — the brief says `no-new-string`; the check: `git diff --name-only 349289c82 | rg "src/i18n"` found no file, and no `t(` key was touched.

## 9. Migrations

- `supabase/migrations/20261130162100_c4197d5c-0eaf-4279-a5cc-ee9b358b39d7.sql`, sha256 `b463f510568656ff5b0ff97aa0306e42aa76e69f180ec8dc0812954db1bbf0ac` (`sha256sum` on the final tree), mark `20261130180000`.
- Apply pairing line: `apply c4197d5c-0eaf-4279-a5cc-ee9b358b39d7 → expect mark 20261130180000` (applied on ethio-staging by the supervisor, read back OK, per ruling 1).
- `bun run db:proof --fresh`'s last line, from stop 1 (the migration file is unchanged since): `db:proof PASS (production-shaped) — applied 580/580, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (126 write doors), CLI 2.120.0, cold, 60 s`. I did not run db:proof again on this tree: no migration or SQL file changed after stop 1 (`git diff --name-only 6e6d8fb4d..HEAD -- supabase` is empty).

## 10. Departures

- `scripts/fixtures/slow-tests/` (two files) is outside the brief's named SCOPE. Rule 20 requires a fixture captured from real tool output, and the check's test needs the real vitest report; the standing mechanical allowance ("edits a standing guard demands of this turn's own change") covers it. Named here.
- `scripts/conformance/slow-tests-allowlist.txt` (ruling 1), `scripts/ci/turn-checks.ts` and its test (ruling 1 point 4, ruling 2 point 4), `lovable-next.test.ts` and `install-browser-deps.test.ts` (ruling 2 point 3) are in scope by those rulings.
- The timeout I gave CF-LVB-16 (150_000 = 5 × the step's 30 s deadline) and IBD-1 (80_000 = 4 × 20 s) covers the process each call spawns for the assertions. Ruling 2 says "the sum of the process deadlines its body can reach"; the setup `git` calls of CF-LVB-16 each carry a 20 s deadline of their own (a dozen or so per call) and are not summed: a sum of those would be tens of minutes and no limit at all, and any one stalled setup call fails by its own deadline. I read the ruling as the processes under test. Say if you want the larger sum.
- The step's command is as stop 2 stated: `bun run test:unit -- --reporter=default --reporter=json --outputFile.json="${RUNNER_TEMP:-/tmp}/vitest-report.json"` and the next step `bun scripts/ci/slow-tests.ts "${RUNNER_TEMP:-/tmp}/vitest-report.json"` with `timeout-minutes: 2`. Locally, the step runs with the 2-worker bound the same way.
- Stops and rulings in the turn: MIGRATION stop 1 → ruling 1 (`docs/governance/briefs/cursor-bundle-c5-ruling-1.md`, sha256 `cd5d9c393db10673c15ce55b31e88b86e70f340935a823a7c4f05adc0ac7e796`); STOP 2 (more than ten over their limits) → ruling 2 (`docs/governance/briefs/cursor-bundle-c5-ruling-2.md`, sha256 `567aa71e072b9bec625eac537db1a03d54be82fa3a5aa0c832d0f30f2942a851`: "the timeout is read per test, named constants included; two process tests declare theirs"). Option A of stop 2 was not taken, as ruled.
- Ruling 3 (STOP 3: twelve tests past half on CI's slower runner, none on the faster one, one tree) → `docs/governance/briefs/cursor-bundle-c5-ruling-3.md`, sha256 `a47af717d1d9f3f8d9abd4006ec177aa41ffcd8b21f3af12b933a9391d49a9c9`: DEC-535, two limits (fail 0.8, warn 0.5), timeouts for the tree-reading tests. The eight tree-reading tests in section 3 gained a third argument (DOORS-6 the options form with `TREE_SCAN_MS * 2`) with the cause on a comment line each; prettier re-indented each touched test body (whitespace only, shown by `git diff -w`). `scripts/doors/check-doors.test.ts` still imports `TREE_READ_MS` for its other tests. Every one of the eight does read a tree (migrations, e2e specs or src); none was left alone, so there is no non-reader to name.
- `origin/dev` moved from `349289c82` to `f9d56f04a` during the turn (Lovable's write-backs and merge #148). None of its 36 changed files is a file of this lane (`comm -12` of the two name lists is empty); I did not merge or rebase.

## 11. CI

- The base's CI: dev's newest completed run is for `f9d56f04a6f0729d2c0c2a81445648ca56a521d3` (a descendant of the base `349289c82`, so the base's own run is not the one reported; STALE for the base by the two-step read, read as dev's state): `Conclusion: SUCCESS`, completed 2026-11-30T21:19:55Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46513279417. Red of an earlier turn: none to fix.
- This pull request (#149), the run on the last code commit `54573d6d9` (run 46524254177, `Conclusion: SUCCESS`, completed 2026-11-30T22:18:59Z; `gh pr checks 149`): 20 pass, 4 skipping, 0 fail, among them Build, typecheck, lint (2m44s), Component tests (8m43s: includes `Slow component tests (INC-1394)` in the CI job's own steps), Migration linter, Semgrep, Gitleaks, the i18n map, the string scan, E2E preflight (migration parity with staging). The 4 skipping are `E2E lanes`, `First-paint bundle budget (gzipped ceiling)`, `Promote to main` and `Lovable branch guard`. The first two were skipped by that run itself: the pull request was a draft when its event was read (`DOCS_ONLY_DRAFT: true`, `DEC-365 lanes: skipped: draft pull request`), because `gh pr ready` ran four seconds after the push; an earlier run of that minute was cancelled (class (d), 46524251737). So that run proves the code through the component tests and guards, and does NOT prove the browser lanes or the bundle budget on `54573d6d9`; the local bundle check is `PASS … 0 NEAR` (section 5).
- The run on the report commit `c66c3370b` (46526045270): the 16 lanes, smoke, email, webkit, repeat and the bundle budget ran and passed; `Component tests` was RED, on the step `Slow component tests (INC-1394)` itself: 12 tests over half of their timeout on CI's runner, where the same code tree had 0 over one run earlier (class (e), mine; not re-run). The list, the two runs' timings and the options are in `docs/governance/reports/cursor-bundle-c5.stop-3.md`; ruling 3 answered it (DEC-535).
- The run of this push (the ruling-3 commits, pull request already ready): CI LINE PENDING — written from that run's completed result in the report's last commit.
- One run of the same minute was cancelled by the next (class (d), no verdict, not re-run): 46524251737, superseded by 46524254177.


## 12. Limits

- `actionlint -shellcheck= -pyflakes=` NOT RUN: not on this machine and the pinned one is linux/x64 (the workflow's edit is two steps and their comments; CI's Workflow lint job is the judge).
- `docs/governance/briefs/cursor-bundle-c5.md:84` trips `CF-BRIEF-10` under `check-go.ts`; the line is the supervisor's, and the brief is left byte for byte (section 13).
- CF-LVB-16's five 30 s step deadlines: right as set (ruling 3 point 5), unchanged.
- gitleaks, dependency-audit, e2e-preflight, the browser lanes and semgrep's upload were NOT RUN locally (reasons in section 5).
- The measured set is from this computer. CI's runner (ubuntu-24.04, vitest's default workers) may differ: a CI red here names its test, and run 2's heavy-load list below is the likeliest place it comes from.
- I did not read any log under `~/.cache/ethio-db-proof/`, and did not open `.env*` files or secrets.

## 13. Findings

- The heavy-load run (run 2: Docker's stack beside ten workers) with ruling 2's reading: 7 tests over half of their timeout — `scripts/conformance/language-records.test.ts` CF-LANG-1 at 17151 ms of 30000 (own call; 7672 ms in the final run at 3 workers); `scripts/ci/install-browser-deps.test.ts` CF-INSTALL-9, CF-INSTALL-7, CF-INSTALL-5, CF-INSTALL-8 (4246, 3683, 3142 and 2922 ms of 5000; each spawns the script two to four times; 2429 ms for CF-INSTALL-9 in the final run, 71 ms under its 2500 ms limit — the nearest to the limit on CI's likeliest load); `scripts/conformance/refusal-readers.test.ts` CFRR-3 at 2734 ms (1195 ms in the final run); `src/features/admin-listings/staff-edit-states.test.tsx` UFA-21 at 2576 ms of 5000 (ruling 2 point 5; 790 ms in the final run). Not allowlisted, as ruled. The census tests grow with load because each reads the whole tree: CF-LANG-1's 17 s is that.
- Three tests that CI's run 46526045270 measured past half of their 5000 ms and ruling 3 left unchanged, for Lovable's next turn (K2; each is a warning under the new limits, none is past 0.8): `src/features/admin-listings/staff-edit-states.test.tsx` UFA-21, 3159 ms; `src/features/admin-monetisation/monetisation-page-states.test.tsx` UFA-71, 2607 ms; `src/routes/sitemap.test.ts` SMP-10, 2743 ms. (the figures are the rows of `cursor-bundle-c5.stop-3.md`'s table.)
- The twelve of run 46526045270 and where each now stands: DOORS-6 10397 of 20000 and the seven tree readers above are the ones whose timeouts ruling 3 raised (to `TREE_SCAN_MS`, 30 000 ms; DOORS-6 to 60 000 ms), so they are under 0.8 and 0.5 by a wide margin on a load like that run's; the three above stay at 5000 ms.
- `docs/governance/briefs/cursor-bundle-c5.md:84` — the brief's CHECKED line trips `CF-BRIEF-10` ("a bare count `5 files`") under `bun scripts/brief/check-go.ts`, at the base (`--at 349289c82`) and at the task commit (`--at 5af88acc6`), though the line says "no finding". The brief is a supervisor text; not edited.
- CF-LVB-16 and IBD-1 are the real instances of INC-1394's class (a process test running under the 5000 ms default); both fixed at their cause (section 1). The class is now judged by the CI step, not by memory.
- `scripts/ci/turn-checks.ts` `localUnitTests` dropped the worker bound for any step whose command had its own `--`; the probe is in section 5; fixed with its test. No other command in `ci.yml` carries one (`rg -n "test:unit" .github`).

## 14. Records

DEC-535 — the slow-test check fails past 0.8 of a test's timeout and warns past 0.5 (runs 46524254177 and 46526045270: one tree, none and twelve past half)
DEC — The component-test job writes vitest's JSON report and a second step (`scripts/ci/slow-tests.ts`) fails a test whose measured duration is more than 0.8 of the timeout it runs under and prints a `::warning` for each past 0.5 (DEC-535). The timeout is read per test from its own call (a literal, a named constant such as `TREE_SCAN_MS`, a product or sum), else its describe, `vi.setConfig`, `vitest.config.ts`, vitest's 5000 ms default; a title that is built or used twice takes the file's largest; an unreadable declaration is exit 2. A test over its limit is named in `scripts/conformance/slow-tests-allowlist.txt` (`key | reason | until`), which is empty.
INC — INC-1375 (the staff gallery's missing sizes), the door half: FIXED — `admin_listing_photos(uuid)` answers `width` and `height` (migration `20261130162100_c4197d5c-0eaf-4279-a5cc-ee9b358b39d7.sql`, mark `20261130180000`); the staff gallery's half is Lovable's next turn.
INC — INC-1394 (a component test that passes only just inside its timeout), the prevention: FIXED — `scripts/ci/slow-tests.ts`, run by the component-test job; its two live instances of the class among the process tests (`lovable-next.test.ts` CF-LVB-16, `install-browser-deps.test.ts` IBD-1) now declare their own timeout.
register row — `scripts/ci/slow-tests.ts` | no component test runs near its timeout | `ci.yml` component-tests job (the step after vitest's JSON report) | `scripts/ci/slow-tests.test.ts` CF-SLOW-1…7, `scripts/conformance/slow-tests-allowlist.txt`, `scripts/conformance/wired.test.ts` | docs/features/ci-guards.md.
changelog — Cursor bundle C5: `admin_listing_photos` answers each photo's width and height (staff gallery's data half); the component-test job fails a test that runs past 0.8 of its timeout and warns past 0.5 (`scripts/ci/slow-tests.ts`, CF-SLOW-1…7); `localUnitTests` keeps the local worker bound after a step's own arguments.
roadmap — tick the C5 line: the staff photo read carries sizes (door half) and the slow-test check is wired into the component-test job.
slip — none.
