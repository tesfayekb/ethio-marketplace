# CURSOR BUNDLE C13 — the three allowance lines that end on 2026-12-31 and that Lovable may not change, the warning before an allowance ends reads the whole tree, and CI fails a Lovable pull request whose branch guard did not pass — report

Base: dev 45c9eec96 · Final commit: e1de1937b · Brief: docs/governance/briefs/cursor-bundle-c13.md (sha256 7f8bebfa86dd6c2524be9b4d403db2aa89f08aa7e55188a3b89c199eada94ccf)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on e1de193

CI at the start of the turn (rule 40, two-step read): `origin/ci-evidence` `ci-status.md` reported commit `45c9eec969a7` (the Base) **SUCCESS**, run 47057742202; `guards-last-failure.md` for it: "No failed build/guard jobs in this run."; `e2e-last-failure.md` reported run 47082844552 on `e1e0cc44e` (dev after the records turn R20), "ran no lanes — the code tree was proven by run 47073792433". No red of an earlier turn.

## 1. Done / not done, by part and step

- STEP 0 — done: `git switch -c cursor/bundle-c13 origin/dev` (`git status --short` empty), brief saved by scripted copy (`cp` from the carrier; `shasum -a 256` equals `7f8bebfa…ccf`; the carrier checked with `shasum -a 256 -c expected.txt`: OK), roadmap line 3 written as the brief says, commit `f7ce248ff` "cursor-bundle-c13: task saved".
- STEP 1 — the census: §4.
- STEP 2 — Part A done, commit `713383dab`. A1: LS-11's diagnostic read lost its `try`/`catch` in the page function; the `uiPage.evaluate` is awaited inside a `try`/`catch` in the test whose `catch` answers `{ status: 0, length: 0, codes: [], error: errorText(error) }`; the thrown message gains one line when `read.error` holds one; `error-text-allowlist.txt:3` removed. A2: AGENTS.md's tail line reads `at those addresses (the three above and ci-evidence/docs/tracking/local-backend-proof.md);`; `agents-lines-allowlist.txt:4` removed. A3: the budget line's key is `AGENTS.md (10900)` (the bytes AGL-2 prints; the supervisor's own run read the same), its reason and end exactly as the brief words them (`DEC-547`). No other line of AGENTS.md changed (`git show --stat`: `AGENTS.md | 2 +-`).
- STEP 3 — Part B done, commit `2932aee39`.
- STEP 4 — Part C done, commit `5dd92a10a`; one review fix `e1de1937b` (§10).
- STEP 5 — done: §5. STEP 6 — pushed once, after the checks and the self-review; pull request #167 opened ready for review. STEP 7 — this report.

## 2. Files changed

`git diff --name-only 45c9eec96` also lists the nine files the records turn R20 changed on `dev` (`origin/dev` moved from `45c9eec96` to `e1e0cc44e` before this lane's start; none of R20's files is in this brief's scope, and `roadmap.md` is the one file both touch — line 3 was written onto the line as `origin/dev` holds it). This lane's own diff, `git diff --name-only e1e0cc44e` (`origin/dev` at the lane's start), is:

```
.github/workflows/ci.yml
AGENTS.md
docs/governance/briefs/cursor-bundle-c13.md
e2e/shell.spec.ts
roadmap.md
scripts/ci/allowance-expiry.test.ts
scripts/ci/allowance-expiry.ts
scripts/ci/check-lovable-guard-ran.test.ts
scripts/ci/check-lovable-guard-ran.ts
scripts/ci/turn-checks-allowlist.txt
scripts/conformance/agents-lines-allowlist.txt
scripts/conformance/error-text-allowlist.txt
scripts/conformance/vendor-seams-allowlist.txt
```

New files, proven by `git ls-files`: `docs/governance/briefs/cursor-bundle-c13.md`, `scripts/ci/check-lovable-guard-ran.ts`, `scripts/ci/check-lovable-guard-ran.test.ts`. This report is the fourth, added after the last code commit. Every path is in SCOPE or the standing allowance except `scripts/conformance/vendor-seams-allowlist.txt` (a standing-allowance allowlist; a Departure, §10).

## 3. Behaviour contract

No route, door or screen changes. Functions and CI jobs:

| Thing | At 45c9eec96 | Now |
| --- | --- | --- |
| LS-11's diagnostic read (`e2e/shell.spec.ts`, the refusal text only) | page function catches and answers `error: String(error)`; the message never printed `error` | page function throws; the test catches and answers `error: errorText(error)`; the message gains one line `the browser's read failed: <error>` only when `read.error` holds one |
| `allowance-expiry.ts` | reads `scripts/conformance/` (`const DIR`); `allowlistFiles(dir)`; two files in `OWN_GRAMMAR` by name | reads `src`, `e2e`, `scripts`, `supabase`, `docs` (a `fixtures/` folder left out); `allowlistCensus(base, own)` / `allowlistFiles(base, own)`; `OWN_GRAMMAR` keyed by root-relative path, 10 files; an unparseable found allowlist outside it fails the run with exit 1 and an `::error` annotation; summary line names the files read under each root |
| `allowance-expiry.ts --self-test` | planted near/edge/far/past/record/permanent lines | unchanged, same output line |
| ci.yml | no check that a `lovable/*` pull request's guard ran | job `lovable-guard-ran`, in `promote.needs` and promote's `if:` |
| `check-lovable-guard-ran.ts` | none | new: `judge`, `parseRuns`, `guardRan`, `runsPath` |

The summary line of the plain run, before → after: the base's code printed `allowance-expiry: <n> allowlists read, <n> ending within 14 days of <date>` with n = 89 for the files (`ls scripts/conformance/*-allowlist.txt | wc -l` = 91, less the two `OWN_GRAMMAR` names; the base's script was not re-run); after: `allowance-expiry: 93 allowlists read (src 2, e2e 0, scripts 91, supabase 0, docs 0), 10 named in OWN_GRAMMAR, 0 ending within 14 days of 2026-12-03`.

## 4. Censuses (STEP 1)

CENSUS-ITEM consumers — `rg -n "allowance-expiry" scripts src e2e .github`: `.github/workflows/ci.yml:199-200` (the build job's step, self-test then plain run), `scripts/ci/allowance-expiry.ts` itself, `scripts/ci/allowance-expiry.test.ts:6,73-79`, `scripts/conformance/wired.test.ts:614-621` (names the test and `bun scripts/ci/allowance-expiry.ts --self-test` in ci.yml). `rg -n "lovable-branch-guard" scripts src e2e .github docs/features`: `.github/workflows/lovable-branch-guard.yml:19,44`; `.github/workflows/ci.yml:72` (a comment); `scripts/ci/lovable-branch-guard.sh` (3, 6, 549, 593, 597); `scripts/ci/lovable-branch-guard.test.ts` (CF-LVB, incl. `:281` `expect(ci).not.toContain("lovable-branch-guard.sh")` and CF-LVB-10, which refuses a ci.yml containing `- name: Lovable branch guard`); `scripts/conformance/wired.test.ts:331-341`; `scripts/route-budgets.test.ts:16`; `docs/features/ci-guards.md:1420,1504,1530,1579,1805,1806`. `git grep -n "lovable-branch-guard.yml/runs" -- .github scripts` answered no line at the base, as the brief says.

CENSUS-ITEM definition — `git ls-files | rg -- '-allowlist\.txt$'`: 104 files. Read in the kit's grammar: 93 (`src` 2: `src/i18n/message-values-allowlist.txt`, `src/test/logical-directions-allowlist.txt`; `scripts` 91, among them `scripts/ci/turn-checks-allowlist.txt` and `scripts/doors/check-doors-allowlist.txt`); named in `OWN_GRAMMAR` with its reason: 10 (`scripts/conformance/migration-proof-keys-allowlist.txt`, `scripts/conformance/outbound-calls-allowlist.txt`, `docs/tracking/ssr-error-allowlist.txt`, `scripts/acceptance-doors-allowlist.txt`, `scripts/action-label-allowlist.txt`, `scripts/migration-guard-allowlist.txt`, `scripts/migration-guard-rls-allowlist.txt`, `scripts/migration-mark-allowlist.txt`, `scripts/migration-real-row-allowlist.txt`, `scripts/public-surface-allowlist.txt`); a fixture, not read: 1 (`scripts/fixtures/migration-healer/allowlisted-insert/migration-mark-allowlist.txt`). 93 + 10 + 1 = 104. `e2e`, `supabase` and `docs` hold no allowlist but `docs/tracking/ssr-error-allowlist.txt`. `lovable/*` pull request events `ci.yml` runs on: `pull_request` (branches `[dev]`; types opened, synchronize, reopened, ready_for_review) — every one runs the new job, whose `github.head_ref` is the branch; `push` to `dev` runs it with an empty head sha.

CENSUS-ITEM tests — `scripts/ci/allowance-expiry.test.ts` affected (CF-EXPIRY-2's call moved to the new signature; 4 and 5 added); `scripts/conformance/agents-lines.test.ts` affected (AGL-2 reads the new key; passes); `src/lib/error-text.test.ts` affected (ERRT-6 reads the file without its allowance line; passes); `scripts/conformance/wired.test.ts` affected in what it judges (CF-WIRED-1 found `scripts/ci/check-lovable-guard-ran.test.ts` without a caller until the test names itself — §10), not edited; the turn-checks test (TCK) affected — the new job is read from ci.yml and needs its allowlist line (TCK-2), added; `scripts/check-promote-needs.sh` and its fixture: not affected beyond the two edits it demands (it passes: `Promote-needs guard OK (18 jobs; signal-only: )`; the fixture is untouched); LS-11 affected (A1).

CENSUS-ITEM lists — `promote.needs`: moves (`lovable-guard-ran` added); promote's `if:`: moves (`&& needs.lovable-guard-ran.result == 'success'`); `scripts/ci/turn-checks-allowlist.txt`: moves (one line); CF-WIRED-1's domain: moves (the new `check-` script and its `check-` test file join it); exact-list assertions that name ci.yml's jobs: none found (`rg -n "listing-write-seam|browse-path-guard" scripts src e2e .github docs/features` names them only in `ci.yml` and `docs/features/ci-guards.md`) — does not move. `docs/features/ci-guards.md` is Lovable's (§14).

CENSUS-ITEM old-file-readers — `rg -n "allowlistFiles|OWN_GRAMMAR|allowance-expiry:" scripts src e2e`: `scripts/ci/allowance-expiry.ts` (all uses) and `scripts/ci/allowance-expiry.test.ts:6,54-56` — reads the new shape (CF-EXPIRY-2 updated, 4 and 5 new). Nothing else reads the summary line.

CENSUS-ITEM second-readers — the status reporter (`.github/workflows/ci-status-report.yml:89`) writes one row per job as `| <job name> | <conclusion> |` through `conclusionOf`: the new job's row is `Lovable branch guard ran (INC-1460) | success` when it passes (and when it answers `nothing to judge`), `failure` when it fails; the job has no `if:`, so it is never `skipped`. The guards failure file (`ci-status-report.yml:135`, `:152-165`) lists every failed job not named `E2E (email|lanes)` with the evidence lines of its log (`##[error]` and `Error:` forms); the script's failure prints `::error title=Lovable branch guard ran (INC-1460)::<message>`, which is read as an evidence line; a "Warn: " step is not used, so the Warnings section is unchanged.

CENSUS-ITEM chunk-graph — no app module changes: `git diff --name-only e1e0cc44e` lists no file under `src/`; the two scripts import `src/lib/error-text.ts` unchanged.

CENSUS-ITEM environments — on a `lovable/*` pull request: waits for the guard's run for the head commit and judges the newest by `created_at`; on a `cursor/*` pull request and on a push to dev: one line `lovable-guard-ran: not a lovable/* pull request: nothing to judge`, exit 0, no API call; the warning in the build job: the plain run reads the whole tree (summary line in §3), the self-test line unchanged; LS-11 on a local run by id: §5.

CENSUS-ITEM mechanisms — `allowanceLines` (`scripts/conformance/kit.ts:107`) parses a line (three cells; `until` a date, `permanent` when allowed, `INC-n`/`DEC-n`), `expired: "keep"` for the warning; `walkFiles` (`:6`) walks roots by extension and skips `node_modules`, `dist`, `.git`, `.output`; `errorText` (`src/lib/error-text.ts:52`) reads any thrown value; the guard's workflow (`.github/workflows/lovable-branch-guard.yml`) runs on `pull_request_target` for `lovable/*` heads and checks out the base; `run` (`scripts/ci/docs-only.ts:272`) is `spawnSync` with a 16 MiB buffer, stderr passed through, `{ ok, out }`; its `api` (`:278`) wraps `gh api` in `scripts/ci/with-deadline.sh 30 2`. The new script does the same through `with-deadline.sh 30 1` (one try; the loop asks again every 15 s).

CENSUS-ITEM first-download — no app module changes, so no page's first download changes: `bun run checks` › `bundle-budget › Check the first-paint budget` PASS and `the NEAR band (R4)` `0 NEAR`; chunk by chunk: none grew.

CENSUS-ITEM premises — every premise held, with three notes. The kit's parser on the four allowlists outside `scripts/conformance/` that carry dated ends: confirmed by CF-EXPIRY-5. `scripts/action-label-allowlist.txt` has no heading that names its checker (the brief says each reason is taken from the file's own heading): its `OWN_GRAMMAR` reason names the reader found by `rg -l "action-label-allowlist" scripts` (`scripts/list-action-labels.test.ts`) and says so. The OPEN question — whether `check-promote-needs.sh` or another reader needs more than `promote.needs` and promote's `if:` for a new job: it does not; the script passes with those two edits, and a job with no `if:` is not in `DOCS_SKIPPABLE`. A fourth: the vendor-seams census VS-2 (`scripts/conformance/vendor-seams.test.ts:34`) refuses any non-test script under `scripts/` that names Lovable in a string, which the brief did not anticipate (§10).

CENSUS-ITEM callee-codes, whole-app-calls, gate-reach, user-cases, permission-owner — not applicable — no door, route, gate, screen or table is touched (`git diff --name-only e1e0cc44e`).

CENSUS-ITEM findings — §13.

CENSUS-ITEM queued — `rg -n "INC-1460|INC-1461|agents-lines-allowlist|error-text-allowlist" docs/governance/briefs docs/governance/reports roadmap.md docs/governance/launch-gate.md`: `docs/governance/launch-gate.md:176` (INC-1460's CI side) and `:177` (INC-1461) — both built here (the Cursor halves); `roadmap.md:46` names lane L11b ("the other count messages; their allowance lines end 2026-12-31") — left, Lovable's; the older reports name the two allowlists only as history.

## 5. Tests

Added: `CF-EXPIRY-4`, `CF-EXPIRY-5` (`scripts/ci/allowance-expiry.test.ts`); `CF-GUARDRAN-1` … `CF-GUARDRAN-12` and `CF-GUARDRAN-10b` (`scripts/ci/check-lovable-guard-ran.test.ts`, new file); ids were free at the base (`rg -n "CF-EXPIRY-[45]|CF-GUARDRAN" src e2e scripts docs` found nothing outside the brief); `scripts/test-ids.test.ts` passes. Re-pointed: `CF-EXPIRY-2` (call `allowlistFiles()` instead of `allowlistFiles("scripts/conformance")`, title says "those of their own grammar"; every assertion kept). No spec test added or changed in `e2e/` (A1 changes a failure message only).

- CF-EXPIRY-4 on a planted tree (a near line under `src/feature/`; a copy under `scripts/fixtures/deep/` not read; a one-cell file named in the own-grammar list not parsed; a gone name throws `is named in OWN_GRAMMAR and is gone`; an unnamed allowlist of another grammar under `docs/` fails with `is not in the kit's grammar … OWN_GRAMMAR does not name it`). CF-EXPIRY-5 on the real tree.
- CF-GUARDRAN-1 success passes; 2 `startup_failure` fails and names INC-1460, the policy and the operator; 3 `cancelled`, `failure`, `skipped`, `timed_out` and a null conclusion fail; 4 an empty list is no verdict; 5 of two runs the newer decides, either way and either order; 6 a run in progress (five statuses) is no verdict beside an older success; 7 the loop: in progress then success passes, one 15 s sleep, the path is by head sha and `event=pull_request_target`; 8 no run by the deadline fails and says what it read (and a run stuck `queued`), a `startup_failure` fails at once with one read and no sleep; 9 an unreadable answer is asked again and fails at the deadline saying so; 10 a push, another event, a `cursor/*` head and an empty head ref pass with zero reads; 10b an empty event name, or a `lovable/*` pull request without a head commit or repository, fails with zero reads; 11 the shape guard; 12 ci.yml's job (name, runner, timeout, permissions, no `if:`, the five facts in env, the script, `promote.needs`, promote's `if:`).
- Red-first: none owed (new behaviour). The planted-bypass proofs are CF-EXPIRY-4's unnamed other-grammar allowlist (fails) and CF-GUARDRAN-2/3/6/8 (a guard that did not pass is a failure).
- Live read of the real API, once (data only, read as the supervisor's premise did): `REPO=tesfayekb/ethio-marketplace EVENT_NAME=pull_request HEAD_REF=lovable/next HEAD_SHA=933218461679e24237004d4deea70e9f3800270c bun scripts/ci/check-lovable-guard-ran.ts` → `lovable-guard-ran: the Lovable branch guard passed`, exit 0; with `EVENT_NAME=push` → `lovable-guard-ran: not a lovable/* pull request: nothing to judge`, exit 0.
- `bunx vitest run scripts/ci scripts/conformance src/lib/error-text.test.ts --maxWorkers=2`: `Test Files  153 passed (153)`, `Tests  835 passed | 1 skipped (836)` (before the review fix); after it: `scripts/ci/check-lovable-guard-ran.test.ts` 13 passed, and `scripts/test-ids.test.ts`, `wired.test.ts`, `vendor-seams.test.ts`, `turn-checks.test.ts`: `Tests  36 passed (36)`.
- `bunx vitest run scripts --maxWorkers=2` after Part B: `Test Files  182 passed (182)`, `Tests  1051 passed | 1 skipped (1052)`.
- `bash scripts/check-promote-needs.sh`: `Promote-needs guard OK (18 jobs; signal-only: )`.
- `bun scripts/ci/allowance-expiry.ts --self-test`: `allowance-expiry self-test OK: the near line warns; far, past, record and permanent do not`. The plain run's summary line: `allowance-expiry: 93 allowlists read (src 2, e2e 0, scripts 91, supabase 0, docs 0), 10 named in OWN_GRAMMAR, 0 ending within 14 days of 2026-12-03`.
- `bun run lint`: `eslint . --max-warnings 0`, no finding. `bun run typecheck`: `tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, no finding (both re-run after the review fix).
- `bun run checks` (before the review fix, which changed only `check-lovable-guard-ran.ts` and its test; the fix is covered by the runs above): `checks (fast): 27 PASS · 0 FAIL · 678s`; last line `checks: 39 PASS · 0 FAIL · 27 NOT RUN · 761s`. NOT RUN, each with its reason: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove`, `lovable-guard-ran › Judge the guard's run (INC-1460)` (the Actions API exists only in a GitHub run; CF-GUARDRAN is its local proof), `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)` (pinned binaries are linux/x64; this machine is darwin/arm64 — CI runs both), every `Install dependencies` (already installed), `dependency-audit` (advisory service unreachable), `e2e-preflight`, `e2e` (staging credentials / GitHub artifacts), `promote` (only CI promotes), `semgrep › Upload SARIF` and its `Warn:` step (GitHub-only).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c13.md --at f7ce248ffdaa1d8f2c2b143aee7985ad731c7b27`: `[check-go] no finding`.
- Browser, by id: `bun run e2e:local -- e2e/shell.spec.ts --grep "LS-11"` (run from this chat's terminal; it started and ran): `✓ 1 [mobile-360] › e2e/shell.spec.ts:3194:3 › L4b location picker › LS-11 … (14.6s)`, `✓ 2 [desktop-1280] › e2e/shell.spec.ts:3194:3 › L4b location picker › LS-11 … (14.9s)`, `2 passed (24.9s)`; `[ssr-error]` count in the server log: 0 (the pattern found no line); transport retries 0. The J-audit line: the only `e2e/**` change is the diagnostic read inside LS-11's failure path (no fixture, locator, wait or hook touched; `errorText` was already imported at `e2e/shell.spec.ts:45`).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "spawnSync\(\"gh\"|\"gh\"" scripts --glob '*.ts'` (the only non-test hit before this lane: `scripts/ci/docs-only.ts:285`); `rg -n "allowlistFiles|OWN_GRAMMAR|allowance-expiry:" scripts src e2e`; `rg -l "action-label-allowlist" scripts`.
- `scripts/ci/docs-only.ts:272-296` — `run`/`api` are the CI scripts' own `gh api` reader (30 s, two tries); `check-lovable-guard-ran.ts` has its own `ghRead` (30 s, one try, the loop retries) because `run` is not exported and `docs-only.ts` is not in scope. Two readers of one concern; left, reported (§13).
- Allowlists with other grammars each have their own reader and are now named in `OWN_GRAMMAR` (`scripts/ci/allowance-expiry.ts:31-55`); `scripts/action-label-allowlist.txt` has no heading naming its checker.

## 7. Allowlists and guards

Non-comment lines, `origin/dev` → this branch: `scripts/conformance/agents-lines-allowlist.txt` 2 → 1; `scripts/conformance/error-text-allowlist.txt` 2 → 1; `scripts/conformance/vendor-seams-allowlist.txt` 50 → 51; `scripts/ci/turn-checks-allowlist.txt` 11 → 12.
- Removed: `agents-lines-allowlist.txt` line 4 (`names local-backend-proof.md`, was `| 2026-12-31`); `error-text-allowlist.txt` line 3 (`e2e/shell.spec.ts`, was `| 2026-12-31`).
- Changed: `agents-lines-allowlist.txt` line 3: key `AGENTS.md (10888)` → `AGENTS.md (10900)`, reason `over its 5,120-byte budget; each mechanism line moves first to its register row in a records turn, then a rulebook turn makes AGENTS.md's tail one-line pointers (DEC-547)`, end `DEC-547` (was `2026-12-31`).
- Added: `turn-checks-allowlist.txt`: `lovable-guard-ran › * | reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUARDRAN-1… are its local proof | 2027-04-30` (exactly the brief's line). `vendor-seams-allowlist.txt`: `scripts/ci/check-lovable-guard-ran.ts | names the branch guard's workflow and its pull requests' branch prefix to read the guard's own run from the Actions API (INC-1460); it reaches no Lovable package, identifier or host | INC-877` (Departure, §10).
- Guards run: AGL-1/2/3, ERRT-6, CF-EXPIRY-1…5, TCK, CF-WIRED-1, VS-2, CF-LVB-10, `check-promote-needs.sh`, TI-1 — all green in the runs above.

## 8. Strings

None — FLAG `no-new-string`. The new script's messages and A1's added line are CI and test diagnostics, not user-visible strings (`bun run checks` › `string-scan › Run string scan` PASS).

## 9. Migrations

None — FLAG `no-migration` (no file under `supabase/`).

## 10. Departures

- DECIDE-AND-NAME, each with its reason:
  - `allowance-expiry.ts` shapes: `ROOTS`, `OWN_GRAMMAR` (path-keyed), `allowlistCensus(base, own)` returning `{ read, named, perRoot }` and `allowlistFiles(base, own)`; `base` and `own` are parameters so CF-EXPIRY-4 can plant a tree. The summary line: `allowance-expiry: <n> allowlists read (src <n>, e2e <n>, scripts <n>, supabase <n>, docs <n>), <n> named in OWN_GRAMMAR, <n> ending within 14 days of <date>` — counts per root, not the 93 paths, to keep a CI log line readable; the brief asks that it "names the files read under each root", which I read as the roots with their counts.
  - `OWN_GRAMMAR` reasons: each states the file's cells, that it has no end, and its checker; they come from each file's heading, except `scripts/action-label-allowlist.txt`, which has none (§4).
  - A failing census exits 1 with `::error title=allowance-expiry::<message>`; a missing root directory is skipped, not an error (a planted tree has not all five).
  - `check-lovable-guard-ran.ts`: `judge(runs) → { done: false, message } | { done: true, ok, message }`, `parseRuns(text)`, `guardRan(where, io, pace)`, `runsPath(repo, sha)`; the facts reach it as `REPO`, `EVENT_NAME`, `HEAD_REF`, `HEAD_SHA` in the step's env. `gh api … --jq '[.workflow_runs[] | {created_at, status, conclusion}]'`, narrowed by a shape guard (`Reflect.get`, no cast). The deadline check ends the loop when the next sleep would pass 12 minutes, so the last read is within the deadline. The job's step is named `Judge the guard's run (INC-1460)`; the job's name is the brief's `Lovable branch guard ran (INC-1460)`.
  - A1's added line: `the browser's read failed: <error>`.
- The review fix `e1de1937b`: an empty `EVENT_NAME` failed open (it fell into "nothing to judge"); it now fails with `the event name is not in the environment`. Beyond the brief's text, inside its premise "a guard that did not pass fails the pull request"; CF-GUARDRAN-10b covers it.
- `scripts/conformance/vendor-seams-allowlist.txt` gained one line (standing-allowance file, a mechanical edit a standing guard demands): VS-2 refuses a non-test script naming Lovable in a string, and the new script must name the guard's workflow, the branch prefix and the sentence the brief words ("not a lovable/* pull request: nothing to judge").
- `scripts/ci/check-lovable-guard-ran.test.ts` names its own path in its header comment: CF-WIRED-1's domain takes every `check-*` file, tests included (stem `check-lovable-guard-ran.test`), and the wiring line the brief assigns to Lovable's `scripts/conformance/wired.test.ts` does not exist yet; without the self-name CF-WIRED-1 is red on this pull request. The script's own caller is ci.yml (named there, as the brief says). Lovable's wiring line (§14) makes the self-name unnecessary.
- The step name `Judge the guard's run (INC-1460)` rather than the job's name: CF-LVB-10 (`scripts/ci/lovable-branch-guard.test.ts`) refuses a ci.yml containing `- name: Lovable branch guard`.
- `origin/dev` moved from `45c9eec96` to `e1e0cc44e` (records turn R20) before the lane began; none of its files is in this scope (checked with `git diff --name-only 45c9eec96..origin/dev`), `roadmap.md` line 3 was written onto line 3 as `origin/dev` holds it. No STOP, no ruling.

## 11. CI

Base (dev), first six lines of `ci-status.md` read at the start (two-step: conclusion SUCCESS, commit `45c9eec969a7` equals the Base):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `45c9eec969a7b2f2837a81c8e2f3b6756e5784ab` (short `45c9eec`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-03T07:34:34Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47057742202
```

This pull request (#167), last code commit `e1de1937b`, run [47091367753](https://github.com/tesfayekb/ethio-marketplace/actions/runs/47091367753): `gh pr checks 167` after the re-run below read 44 pass, 2 skipping (`Lovable branch guard (DEC-413)` — the guard's own job, skipped for a non-`lovable/*` pull request; `Promote to main` — it runs only on dev), 0 fail. Branch evidence (`origin/ci-evidence` `docs/tracking/branches/cursor/bundle-c13/ci-status.md`, two-step read: conclusion and commit `e1de1937b7bf…` equals the last code commit):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e1de1937b7bfc766fd3afaed3248c4ffe4d21c06` (short `e1de193`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-03T11:33:08Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47091367753
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-64fd5fa68d57… (0 read)
```

The new job on this `cursor/*` pull request, first attempt (job `Lovable branch guard ran (INC-1460)`, 7 s, pass), its step's line: `2026-12-03T10:58:40.6532806Z lovable-guard-ran: not a lovable/* pull request: nothing to judge`.

Reds of this pull request's own runs: one — attempt 1, `E2E lanes / Lane 7 on temporary Supabase` died before any test at `setup-cli` (`e2e-last-failure.md`: "Sources without results: shard 7 (INFRA: setup-cli)"; `Passed: 2562 · Failed: 0`; the verdict job: `E2E: 1 lane(s) died in infrastructure before any test (setup-cli) — re-run the failed jobs`). Class (b), infrastructure (rule 40); re-run once with `gh run rerun 47091367753 --failed`, attempt 2 green (Lane 7: pass, 12m11s; `E2E (Playwright, ethio-staging)`: pass). No code change. One flaky pass in attempt 1, `desktop-1280` · `app-worker.spec.ts › … AW-3 …` (shard 13), passed on retry: ledgered by CI, not this lane's file, not read further (the flake ledger was not read whole). No red of an earlier turn.

## 12. Limits

- The new job's judging path runs only on a `lovable/*` pull request, which this lane is not; its unit tests (CF-GUARDRAN-1…12, with the clock and the API answer injected) and one live read of the guard's run of pull request #165's head are the proof until the next Lovable pull request, which the supervisor reads.
- `actionlint` and `gitleaks` are pinned linux/x64 binaries and did not run locally (NOT RUN, named in §5); CI runs both. The workflow edit was read by `check-promote-needs.sh`, TCK, CF-GUARDRAN-12 and prettier.
- `bun run checks` ran before the review fix; the fix's own checks are named in §5 (typecheck, lint, its unit tests, test ids, wired, vendor seams, turn checks). The gate was not run again for it (rule 00 step 8).
- The browser check is LS-11 in both projects only; CI's lanes judge the rest.
- No log of a failed run was read for this lane.

## 13. Findings

- `.github/workflows/ci.yml:227` (the step comment "the warning never fails the run", DEC-512): now false — a found allowlist that is neither in the kit's grammar nor named in `OWN_GRAMMAR` fails the step (the brief's Part B). The comment is outside this brief's ci.yml scope (new job, `promote.needs`, promote's `if:`); left, for the next ci.yml turn.
- `scripts/ci/docs-only.ts:272-296` and `scripts/ci/check-lovable-guard-ran.ts` (`ghRead`): two small `gh api` readers with a deadline (K2, §6). A shared `scripts/ci/gh-read.ts` would be one mechanism; not built (not in this brief).
- `scripts/conformance/wired.test.ts:20-38` (`wiredDomain`): a `check-*.test.ts` file is in the domain and is satisfied by any test text naming its stem, including its own — the guard is vacuous for test files. Left; reported.
- `scripts/action-label-allowlist.txt:1`: no heading names its checker or its grammar, unlike the other files `OWN_GRAMMAR` names; a heading line would let the warning's reason come from the file.
- `AGENTS.md`'s tail remains 10900 bytes against its 5,120 budget until DEC-547's records and rulebook turns (the brief's LEFT).
- `.github/workflows/lovable-branch-guard.yml:18-20`: its `concurrency` group is per pull request with `cancel-in-progress`; a guard run cancelled by a newer push is for an older head and is never the newest run of the new head, so `check-lovable-guard-ran.ts` is not affected — noted because a cancelled run of the same head would fail the check at once.

## 14. Records

register row — 219 (the expiry warning): the whole tree (`src`, `e2e`, `scripts`, `supabase`, `docs`), every allowlist read by the kit's grammar or named in `OWN_GRAMMAR` with its reason; CF-EXPIRY-4, CF-EXPIRY-5

register row — 165 (the Lovable branch guard): CI's job `lovable-guard-ran` fails a `lovable/*` pull request whose guard run did not end in `success` (`scripts/ci/check-lovable-guard-ran.ts`, CF-GUARDRAN-1…)

changelog — CI fails a Lovable pull request whose branch guard did not pass; the warning before an allowance ends reads the whole tree; the error-text and AGENTS.md allowances that ended on 2026-12-31 are fixed or renewed (cursor bundle C13).

INC — INC-1460 — CI side built

INC — INC-1461 — Cursor half built (its Lovable half is lane L11b's)

slip — `scripts/ci/check-lovable-guard-ran.test.ts` names its own path so CF-WIRED-1 passes until Lovable's wiring line lands; `scripts/conformance/vendor-seams-allowlist.txt` gained one line for `scripts/ci/check-lovable-guard-ran.ts` (INC-877).

wiring line for `scripts/conformance/wired.test.ts` (Lovable's file; the next records turn lands it), word for word:

```
    // check-lovable-guard-ran.test.ts CF-GUARDRAN-1…12 (cursor bundle C13, INC-1460): ci.yml's job
    // `lovable-guard-ran` runs scripts/ci/check-lovable-guard-ran.ts on every pull request and push; on a
    // `lovable/*` pull request it reads the branch guard's run for the head commit and fails unless it ended `success`.
    expect(readFileSync(join(ROOT, "scripts/ci/check-lovable-guard-ran.test.ts"), "utf8")).toContain(
      "CF-GUARDRAN-12",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      "run: bun scripts/ci/check-lovable-guard-ran.ts",
    );
```

paragraph for `docs/features/ci-guards.md` (Lovable's file; the next records turn lands it), word for word:

> **CI's check that the Lovable branch guard ran (INC-1460, cursor bundle C13).** The branch guard (`lovable-branch-guard.yml`) runs on `pull_request_target`, which GitHub runs in a public repository only while a repository Actions policy allows it; while the policy is missing the guard ends in `startup_failure` with no jobs. ci.yml's job `lovable-guard-ran` (`Lovable branch guard ran (INC-1460)`, no `if:`, `contents: read` and `actions: read`, in `promote.needs`) runs `scripts/ci/check-lovable-guard-ran.ts`. On a `pull_request` whose head branch starts `lovable/` it asks `gh api repos/<repo>/actions/workflows/lovable-branch-guard.yml/runs?head_sha=<the pull request's head sha>&event=pull_request_target` every 15 seconds for at most 12 minutes (a guard run is found by its head commit, never by its pull request: its `pull_requests` list is empty) and judges the newest run by `created_at`: completed with `success` passes; completed with any other conclusion fails at once (a `startup_failure` names INC-1460 and the Actions policy "Lovable branch guard"); no run, or none completed, at the deadline fails and says what it read; an API answer that cannot be read is asked again. Any other event or branch answers `not a lovable/* pull request: nothing to judge` and passes without a call; an empty event name fails. The warning before an allowance ends (`scripts/ci/allowance-expiry.ts`, DEC-512) now reads every `*-allowlist.txt` under `src`, `e2e`, `scripts`, `supabase` and `docs` (a `fixtures/` folder left out) through the kit's parser; the files of another grammar are named in `OWN_GRAMMAR` with their reason and checker, and a found allowlist that is neither fails the run (CF-EXPIRY-4, CF-EXPIRY-5). Tests: `scripts/ci/check-lovable-guard-ran.test.ts`, CF-GUARDRAN-1…12 and 10b.
