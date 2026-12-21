# Cursor rules turn 4 (lane CRULES, DEC-712): THE RED LAW in rule 00 and rule 40 with the CI check that counts red pushes (INC-1681); the push judge reads the pushed branch and the report's review line is committed before the push (INC-1607); one amend rule for rule 00 and the hook (INC-1613); the rulebook names only files that exist (INC-1624). Base: dev f62e51cc2 — report

Base: e1cef1edf (the re-land's `origin/dev`; the brief's own line is `Base: dev f62e51cc2`) · Final commit: 1cf77087e · Brief: docs/governance/briefs/cursor-rules-4.md (sha256 4a8fa4d4be48de80de60e5b2e73153b443c57324532cdf113003249aee599207) · Ruling 1: docs/governance/briefs/cursor-rules-4-ruling-1.md (sha256 b2bf1e1eaa02d001824bc71501af1c14638c6ccc67462782b0ffa663bffd6121)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 1cf7708 · tree 866d51f91a35ace9dae82f5048abab08f0f1720e


This report is for the re-landed pull request: branch `cursor/rules-4-2` from `origin/dev` `e1cef1edf`, by ruling 1 (stop 1 of the first branch `cursor/rules-4`, whose pull request #241 conflicted with dev in `roadmap.md` line 3 and ran no CI). Every "base" below is `e1cef1edf` unless it says `f62e51cc2`, the brief's own base; the 15 files dev gained between them (the screening judges, their e2e helpers, the 1642 brief and report, `roadmap.md` line 3) are not this lane's.

## 1. Done / not done, by part and step

Done, by the brief's five changes (the first branch's commits are in `origin/cursor/rules-4`, closed unmerged by the operator; on this branch the copy is one commit):

- Change 3, the push judge reads the pushed branch (INC-1607), STEP 2: `.cursor/hooks/judge-git.ts` (`PushReview` is `(source, destination) => boolean`; `readPushReview` resolves `<source>^{commit}`, reads the report of the pushed branch's stems at that commit and the tree of that commit's last non-report commit; `judgePush` asks once per refspec after every refspec passed its destination test); comments in `judge.ts` and `refuse-env-print.ts`; CF-ENVHOOK-13 new, CF-ENVHOOK-11's three direct calls re-pointed (`scripts/conformance/env-print-hook.test.ts`); `docs/features/executor.md` (first-branch commit `9daaaa053`).
- Change 1, THE RED LAW (INC-1681), STEP 3: rule 00 (the paragraph after step 10, the STOP list, step 10's wording) and rule 40 (the paragraph, `red-law` in "What each job proves") (`40ef09bad`).
- Change 3's rule text, STEP 3: rule 00's step 8 sentence (the `Review:` line goes into the report's header and the report is committed alone before the push), the stop template's `Review:` line, and rule 60's header form with `tree <its tree id>` (`7a35c101f`).
- Change 4, one amend rule (INC-1613): rule 00 §Git, "`commit --amend` in any form (a fix is its own commit; the hook refuses every amend)," (`6e9bfee47`).
- Change 5, the rulebook names only files that exist (INC-1624): rule 10's guard name is "the door guard `scripts/doors/check-doors.ts`"; rule 00's allowance drops the two usage-map paths (`a7fef4f70`).
- Change 2, the check, STEP 4: `scripts/ci/check-red-law.ts`, `scripts/ci/check-red-law.test.ts` (CF-REDLAW-1 to 5), the job `red-law` in `.github/workflows/ci.yml` (`3aca09fc7`).
- Ruling 1: point 1 the re-land (`97a457e04`, with the ruling and the stop report saved; line 3 of `roadmap.md` is the first branch's text up to and including its first "Previous: " followed by dev's whole line 3); point 2 THE RED LAW (1) in rule 00 (`1cf77087e`); point 3 accepted the three departures below; point 4 the gate (section 5); point 5 INC-1688 (section 14).
- STEP 5, the gate and the self-review, on the final code tree `1cf77087e` (section 5); the report header with its `Review:` line committed alone (`b84b04561`); STEP 6, one push and the pull request #242.

Not done here: `docs/features/ci-guards.md`'s section on the job `red-law` and its stale sentence at line 1145 (ruling 1 point 3 gives them to Lovable's lane LCRULES after this merges); `CF-RULES-2` to `CF-RULES-4`, `AGL-4`, `AGL-5` (the brief's LEFT, to LCRULES); the records turn's writes (section 14).

## 2. Files changed

`git diff --name-only origin/dev` (the re-land's base `e1cef1edf`; 19 paths, the report itself included):

```
.cursor/hooks/judge-git.ts
.cursor/hooks/judge.ts
.cursor/hooks/refuse-env-print.ts
.cursor/rules/00-protocol.mdc
.cursor/rules/10-code-laws.mdc
.cursor/rules/40-ci-evidence.mdc
.cursor/rules/60-report.mdc
.github/workflows/ci.yml
docs/features/executor.md
docs/governance/briefs/cursor-rules-4-ruling-1.md
docs/governance/briefs/cursor-rules-4.md
docs/governance/reports/cursor-rules-4.report.md
docs/governance/reports/cursor-rules-4.stop-1.md
roadmap.md
scripts/check-promote-needs.sh
scripts/ci/check-red-law.test.ts
scripts/ci/check-red-law.ts
scripts/ci/turn-checks-allowlist.txt
scripts/conformance/env-print-hook.test.ts
```

New files, each proven tracked by `git ls-files --error-unmatch`: `docs/governance/briefs/cursor-rules-4-ruling-1.md`, `docs/governance/briefs/cursor-rules-4.md`, `docs/governance/reports/cursor-rules-4.report.md`, `docs/governance/reports/cursor-rules-4.stop-1.md`, `scripts/ci/check-red-law.test.ts`, `scripts/ci/check-red-law.ts`. Every path is in the brief's SCOPE, the standing allowance, or named by ruling 1 (the ruling file and the stop report); the two guard lines are Departures 1 and 2, accepted by ruling 1 point 3. No path under `src/`, `e2e/` or `supabase/` changed (`git diff --name-only origin/dev | rg "^(src|e2e|supabase)/"`: none).

Each of the 16 files copied from the first branch was proven identical to `origin/cursor/rules-4` before point 2's edit: `git diff --cached --stat origin/cursor/rules-4 -- <path>` empty for every path, and `git rev-parse :<path>` equal to `git rev-parse origin/cursor/rules-4:<path>` (16 paths, 0 differ). `roadmap.md` against dev: `git diff -U0 origin/dev -- roadmap.md` shows the one hunk `@@ -3 +3 @@`, 900 lines either side.

## 3. Behaviour contract — answer tables before → after

No route, door, screen or function of the app changed. The surfaces this lane changes:

| Surface | Base `e1cef1edf` | After |
| --- | --- | --- |
| `git push origin cursor/<x>` through the hook | the review read HEAD's report, HEAD's own branch name and the tree of HEAD's last non-report commit; asked once | the review is read at the commit the push sends (`<source>^{commit}`), the report named by the pushed branch (`<destination>`'s stems), the tree of that commit's last non-report commit; asked once per refspec, only after every refspec passed its own destination test |
| refusal rules of a push | `git-push`, `push-unreviewed` | the same two, the same words; a `git-push` refusal (a `+` or `:` refspec, a non-`cursor/` destination) asks the review nothing |
| `PushReview` | `() => boolean` | `(source: string, destination: string) => boolean`; `readPushReview(root)` returns it; `judgeCommand`'s default review (`() => true`) accepts any arguments |
| `refuse-env-print.ts:58` | `readPushReview()` | unchanged |
| CI job list of `ci.yml` | no `red-law` | `red-law`, `if: github.event_name == 'pull_request'`, `contents: read` and `actions: read`; `promote` does not need it (`SIGNAL_ONLY=(red-law)`) |
| rule 00 / 40 / 60 / 10 text | as at the base | THE RED LAW (rule 00 after step 10, with ruling 1's part (1); rule 40's paragraph and job entry); step 8's `Review:` sentence; step 10's wording; the stop template's `Review:` line; the STOP list; §Git's amend words; the allowance list; rule 60's header form; rule 10's guard name |

Everything else is today's.

## 4. Censuses (STEP 1), run on the final tree and the base

- consumers: `rg -n "readPushReview|PushReview|setCurrentReview|judgePush" .cursor scripts src e2e`, 28 lines. `refuse-env-print.ts:42,45,47,58` (imports, re-exports `PushReview`, calls `readPushReview()` with no argument: the factory, unchanged; its closure now takes `(source, destination)`); `judge.ts:15,16,118,121` (`setCurrentReview(review)`, the default `() => true`); `judge-git.ts:25` (the type), `:75` (`readPushReview`), `:108,111` (`currentReview`, `setCurrentReview`), `:116` (`judgePush`), `:138` (`sends.push([source, destination])`), `:140-141` (`currentReview(source, destination)` per refspec), `:158` (the call); `scripts/conformance/env-print-hook.test.ts:579,640,733` (through `judgeCommand`, refspec forms), `:682,683,685` (direct, now `("HEAD", "cursor/y")`: the calls the brief names), `:694` (the `cursor/w-2` re-land form), `:770` (the closure under CF-ENVHOOK-13); `scripts/conformance/wired.test.ts:868,873` reads the hook's call text `judgeCommand(command, readPackageTurn(), readPushReview())`: still true. Readers of the rule files, by path (`rg -n -F "<file>" scripts src e2e .cursor`): `00-protocol.mdc`: `60-report.mdc:70` (names the stop short form: true), `scripts/ci/docs-only.test.ts:142` (rule 00 is a records path: true), `scripts/conformance/rules.test.ts:25,34` (CF-RULES-1: true; it passed in the laws); `10-code-laws.mdc`: `scripts/ci/lovable-branch-guard.test.ts:451` (a path listing: true); `40-ci-evidence.mdc`: none; `60-report.mdc`: `00-protocol.mdc:143` (names it: true), `rules.test.ts:27,35` (true).
- definition: a red push is a completed run of `ci.yml` whose conclusion is `failure` on a head commit of the branch; the window is the head's first-parent history strictly after the reset point. Built in `scripts/ci/check-red-law.ts`: `windowAfter` (`:151`), `redRuns` (`:167`: of each commit the newest run that ended `success` or `failure` decides; `cancelled`, `skipped` and `startup_failure` never count and never hide a failure), `verdict` (`:183`, `FIX_PUSHES = 1` at `:29`), the reset point `resetPoint`/`isResetFile` (`:136`, `:100`), `redLaw` (`:227`).
- tests: CF-ENVHOOK-1 to CF-ENVHOOK-12 pass unchanged except the three calls the brief names; CF-ENVHOOK-13 is new; CF-RULES-1 reads rule 00 and rule 60 for `bun run checks`, DEC-374, `--grep` and "the self-review before the push": each still holds after ruling 1 point 2; `scripts/ci/docs-only.test.ts` (rule 00 a records path); `scripts/ci/pr-runs.test.ts` reads named jobs' blocks by `jobBlock` and does not name `red-law`; the 18 test files that read `ci.yml` (`rg -l "ci\.yml" scripts --glob "*.test.ts"`: `e2e-migration-preflight`, `audit-gate`, `e2e-failure-report`, `changed-tests`, `lane-seed`, `briefs`, `env-print-hook`, `turn-checks`, `lanes`, `slow-tests`, `check-red-law`, `executor-hooks`, `lovable-branch-guard`, `repeat-lane`, `check-lovable-guard-ran`, `docs-only`, `pr-runs`, `wired`) all passed in the laws (section 5).
- lists: a new job joins these lists, checked by naming its sibling job `lovable-guard-ran` across the tree (`rg -l --hidden "lovable-guard-ran"`, tests and records excluded): `.github/workflows/ci.yml` (joined; `promote.needs` by `SIGNAL_ONLY`, `scripts/check-promote-needs.sh:16-18`), `scripts/ci/turn-checks-allowlist.txt` (joined: the `red-law › *` line), `scripts/ci/check-lovable-guard-ran.ts` (its own), `scripts/conformance/vendor-seams-allowlist.txt` (a line for that file's Lovable naming; `check-red-law.ts` names no vendor: `rg -n -i "lovable|supabase"` none), `docs/tracking/incidental-findings.md` (a ledger, the records turn's). Rule 40's job list: joined. The status reporter: no workflow lists job names (`rg -n --hidden "lovable-guard-ran|build-and-check" .github/workflows --glob '!ci.yml'`: none). `wired.test.ts`'s domain for `scripts/ci/check-red-law.ts`: named by the workflow step at `ci.yml:163` (`run: bun scripts/ci/check-red-law.ts`), and `CF-WIRED-1` passed in the laws.
- old-file-readers: none moved or renamed; `reportStems` stays in `.cursor/hooks/judge-git.ts` and `check-red-law.ts` imports it from there (DECIDE-AND-NAME, section 10).
- second-readers: not applicable — `reportStems` did not move, so no dynamic import or mock of a new place exists.
- chunk-graph: not applicable — nothing under `src/` changes.
- environments: not applicable — no build option changes.
- mechanisms: read before change 2 was written: `scripts/ci/check-lovable-guard-ran.ts:142` (the Actions API read under `scripts/ci/with-deadline.sh`: followed) and `.cursor/hooks/judge-git.ts` (`reportStems`, `reportFilesOf`: reused, not copied).
- first-download: not applicable — nothing under `src/` changes.
- premises: each held at the base: the hook refuses every amend (`judge-git.ts:151` at `e1cef1edf`: `return rest.includes("--amend") ? "git-forbidden" : null;`); `scripts/check-caller-gates.ts`, `docs/generated/i18n-usage.json` and `public/i18n-usage.json` are not in the base tree (`git ls-tree -r --name-only e1cef1edf` shows none) and `scripts/doors/check-doors.ts` is; the four rule files name no other missing path (a pass over every backticked repository path of rules 00, 10, 40 and 60 under `scripts|src|docs|e2e|.cursor|.github|supabase` with a file extension, wildcards and `<…>` placeholders skipped: 0 missing). One premise was overtaken, not wrong: the brief's `Base: dev f62e51cc2` is no longer dev's head (ruling 1).
- callee-codes: not applicable — no door changes.
- whole-app-calls: not applicable — no shared hook, component or helper of the app changes.
- findings: section 13.
- gate-reach: not applicable — no gate of the app changes.
- seeded-gates: not applicable — this task asks no browser test.
- user-cases: not applicable — no user-facing action changes.
- permission-owner: not applicable — no door is added or moved.
- queued: `rg -n "rules turn" roadmap.md` at `e1cef1edf`: line 61, "- [ ] Cursor's next rules turn: INC-1512, INC-1533, INC-1607." is built here (INC-1607; the brief's RECORDS ticks it with INC-1512 and INC-1533, FIXED in cursor-stage2-b14) and ticked by the records turn; line 134 (a `[housekeeping turn 3c]` item on the Claude Code kit's typecheck) is left (the brief's LEFT: the dormant kit, DEC-318); the other lines the grep names are older items this lane does not touch.

## 5. Tests

Ids added: `CF-ENVHOOK-13` (`scripts/conformance/env-print-hook.test.ts`: a push is judged at the branch it sends, never at HEAD, in both directions, over the refspec forms `cursor/p:cursor/p`, `refs/heads/…`, `HEAD:cursor/p`, `cursor/q:cursor/p`, `cursor/p:cursor/q`, an unresolvable source and a multi-refspec push, with the recorded `(source, destination)` calls and a `git-push` refusal that asks nothing); `CF-REDLAW-1` to `CF-REDLAW-5` (`scripts/ci/check-red-law.test.ts`, on scratch git repositories under `tmpdir()` removed in `afterEach`, planted Actions API answers as an injected `Io`, and one real captured answer whose sha256 the test asserts). Changed: `CF-ENVHOOK-11`'s three direct calls of the review (`env-print-hook.test.ts:682,683,685`) now pass `("HEAD", "cursor/y")` — the edit the brief names for the calls of CF-ENVHOOK-10 to 12; no assertion changed shape. Re-pointed: none. TI-1 (unique ids) passed in the laws.

Red first, CF-ENVHOOK-13 on the base's judge (`git show e1cef1edf:.cursor/hooks/judge-git.ts`, identical to `f62e51cc2`'s: 0 changed lines, written over the file by redirect inside one command with a restore trap, `git status --short` empty after; never checked out), run again on this tree:

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected { refused: false } to deeply equal { refused: true, …(1) }
      Tests  1 failed | 13 skipped (14)
```

and on this lane's judge: `Tests  1 passed | 13 skipped (14)`.

The planted-bypass runs of CF-REDLAW-1 to 5 on this tree (ruling 1 point 4): ten single-site bypasses of `scripts/ci/check-red-law.ts` (and one of the job's condition in `ci.yml`), each written by one literal substitution that aborts when it matches nothing, run with `bunx vitest run scripts/ci/check-red-law.test.ts --reporter=verbose`, the file restored from `git show HEAD:<path>` after each; each capture kept its first eight matching lines, so "failing tests" names the ones those lines show. The driver and the whole output are in the scratch directory (section 12).

```
=== MUTANT 1 — the threshold lets a second red push through (expected red: CF-REDLAW-1)
    failing tests: CF-REDLAW-1, CF-REDLAW-2
    first assertion: AssertionError: expected true to be false // Object.is equality
    => CF-REDLAW-1 FAILS on the planted bypass: yes

=== MUTANT 2 — only the first page of the runs list is read (expected red: CF-REDLAW-1)
    failing tests: CF-REDLAW-1
    first assertion: AssertionError: expected true to be false // Object.is equality
    => CF-REDLAW-1 FAILS on the planted bypass: yes

=== MUTANT 3 — a red run ON the reset point counts (expected red: CF-REDLAW-2)
    failing tests: CF-REDLAW-2, CF-REDLAW-4
    first assertion: AssertionError: 2 red pushes since 6881620 (run 3 on 8be18a1, run 2 on 6881620); rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix: expected false to be true // Object
    => CF-REDLAW-2 FAILS on the planted bypass: yes

=== MUTANT 4 — the oldest run of a commit decides, not the newest (expected red: CF-REDLAW-3)
    failing tests: CF-REDLAW-3
    first assertion: AssertionError: 2 red pushes since d07ffb8 (run 3 on 2ba5834, run 1 on 2d9604e); rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix: expected false to be true // Object
    => CF-REDLAW-3 FAILS on the planted bypass: yes

=== MUTANT 5b — cancelled, skipped and startup_failure runs count as red (both sites planted) (expected red: CF-REDLAW-3)
    failing tests: CF-REDLAW-3
    first assertion: AssertionError: 2 red pushes since 7c4a74a (run 4 on 398437c, run 2 on 0023a84); rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix: expected false to be true // Object
    => CF-REDLAW-3 FAILS on the planted bypass: yes

=== MUTANT 6 — a stop report no longer resets the count (expected red: CF-REDLAW-4)
    failing tests: CF-REDLAW-4
    first assertion: AssertionError: expected '1 red push(es) since 5ba1348; at most…' to contain 'its own reset point (ef56091)'
    => CF-REDLAW-4 FAILS on the planted bypass: yes

=== MUTANT 7 — a head that adds a stop report still asks the API (expected red: CF-REDLAW-4)
    failing tests: CF-REDLAW-4
    first assertion: AssertionError: expected '0 red push(es) since 1d1c54b; at most…' to contain 'its own reset point (1d1c54b)'
    => CF-REDLAW-4 FAILS on the planted bypass: yes

=== MUTANT 8 — an answer that is not a list reads as no runs (a phantom pass) (expected red: CF-REDLAW-5)
    failing tests: CF-REDLAW-5
    first assertion: AssertionError: expected true to be false // Object.is equality
    => CF-REDLAW-5 FAILS on the planted bypass: yes

=== MUTANT 9 — a push event is judged like a pull request (expected red: CF-REDLAW-5)
    failing tests: CF-REDLAW-5
    first assertion: 
    => CF-REDLAW-5 FAILS on the planted bypass: yes

=== MUTANT 10 — the red-law job loses its pull_request-only condition (expected red: CF-REDLAW-5)
    failing tests: CF-REDLAW-5
    first assertion: AssertionError: if: github.event_name == 'pull_request': expected '  red-law:\n    name: "Red law: no th…' to contain 'if: github.event_name == \'pull_reque…'
    => CF-REDLAW-5 FAILS on the planted bypass: yes
```

After the ten, `git status --short` was empty and the unmutated control read `Test Files  1 passed (1)`, `Tests  5 passed (5)`.

The entry against the real thing, read-only, on this branch before its push: `red-law: 0 red push(es) since 97a457e; at most 1 fix push is allowed after a red (rule 00, THE RED LAW)`, exit 0 — `97a457e04` is the re-land commit, which adds the brief, ruling 1 and the stop report, so the `-2` of the branch name is dropped by `reportStems` and the count starts there.

Unit and gate totals on the final code tree `1cf77087e` (the report commit above it changes records only):

- `bun run typecheck`: exit 0 (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`). `bun run lint`: exit 0 (`eslint . --max-warnings 0`).
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  209 passed (209)`, `Tests  1260 passed | 1 skipped (1261)`. The one skip is `scripts/ci/nightly-hour.test.ts` NH-6 (`it.runIf(process.platform === "linux")`; this machine is darwin, CI is ubuntu).
- Readers of the rule text after ruling 1 point 2, run alone before the commit: `rules.test.ts`, `docs-only.test.ts`, `agents-lines.test.ts`, `briefs.test.ts`: `Test Files  4 passed (4)`, `Tests  43 passed (43)`.
- `bun run checks`, fast line: `checks (fast): 27 PASS · 0 FAIL · 973s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
- `bun run checks`, last line: `checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1047s`
- The 29 NOT RUN, each with the reason the run printed (the same 29 as the first branch's gate; the whole output is in the scratch directory):

```
NOT RUN  scope › Decide whether the lanes run  (0s) — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
NOT RUN  scope › Index the code tree the lanes prove  (0s) — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
NOT RUN  lovable-guard-ran › Judge the guard's run (INC-1460)  (0s) — reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUARDRAN-1… are its local proof
NOT RUN  red-law › Count the red pushes (INC-1681)  (0s) — reads the head branch's completed runs of ci.yml from the Actions API, which exists only in a GitHub run; CF-REDLAW-1… are its local proof
NOT RUN  build-and-check › Workflow lint (actionlint, pinned)  (0s) — pinned binary linux/x64 (actionlint_1.7.7_linux_amd64.tar.gz); this machine darwin/arm64
NOT RUN  build-and-check › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  component-tests › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  changed-tests › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  secrets-scan › Secrets scan (gitleaks, pinned)  (0s) — pinned binary linux/x64 (gitleaks_8.24.3_linux_x64.tar.gz); this machine darwin/arm64
NOT RUN  i18n-usage-map › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  dependency-audit › Install dependencies  (0s) — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
NOT RUN  dependency-audit › Audit  (0s) — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
NOT RUN  e2e-preflight › Cache bun install  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Bun cache hit?  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Install dependencies  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Migration parity preflight (staging)  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e › Download shard results  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Download job log tails  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Download error contexts  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Verify the downloaded artifacts belong to this attempt  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Publish merged E2E report  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Verdict  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  promote › Promote token present (DEC-210)  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Configure the actions bot  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Fast-forward guard (ff-only law — never merge/rebase here)  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Promote dev to main  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  bundle-budget › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  semgrep › Upload SARIF  (0s) — GitHub's code-scanning upload, only GitHub can receive it
NOT RUN  semgrep › Warn: the SARIF upload failed  (0s) — answers the GitHub-only upload above
```

- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-rules-4.md --at e1cef1edf`: `[check-go] no finding`. The same for ruling 1, as ruling 1 point 4 words it (`--at e1cef1edf`): `CF-BRIEF-5 docs/governance/briefs/cursor-rules-4-ruling-1.md:13 cites docs/governance/reports/cursor-rules-4.stop-1.md, not in the tree` and `[check-go] 1 finding(s)`, exit 1. The cause, proven: the ruling's line 13 cites the stop report that the re-land itself creates, and `--at e1cef1edf` reads dev's snapshot, where it does not exist (`git cat-file -e e1cef1edf:docs/governance/reports/cursor-rules-4.stop-1.md` fails; at my HEAD it is present). Run at my HEAD (`--at HEAD`) and on the working tree (no `--at`): `[check-go] no finding`, exit 0 both. I did not edit the ruling (it is saved byte for byte); I read the finding as the snapshot's, not the ruling's (section 13).
- Browser runs: none (the brief asks none); the J-audit line does not apply (`e2e/**` unchanged). CI on the pull request is the proof of everything beyond this machine.

## 6. K2 — siblings that bypass the mechanism

- The push judge's report reader: `rg -n "reportStems|reportFilesOf|readPushReview" .cursor scripts src e2e` finds no second reader of a lane's report for a push; `scripts/ci/check-red-law.ts:25,240` imports `reportStems` from `.cursor/hooks/judge-git.ts:38` (one mechanism, not a copy).
- The Actions API read by `gh api` in its own wrapper — INC-1688 as ruled (section 14): `scripts/ci/check-lovable-guard-ran.ts:142`, `scripts/ci/docs-only.ts:273`, `scripts/ci/lane-weights-read.sh:43`, `:48`, `:61`, and this lane's `scripts/ci/check-red-law.ts:323`. My census of this tree (`rg -n "\"gh\"|gh api" scripts --glob '!*.test.ts'`) adds one more private reader of GitHub by `gh api` that the ruling's list does not name: `scripts/ci/lovable-branch-guard.sh:296` (the pull request's body; not the Actions API, the same class of wrapper). Left, for INC-1688's census: the ruling gives the fix to Cursor's next tests and tooling turn.
- `docs/features/ci-guards.md:1145`: see section 13.

## 7. Allowlists and guards

- `scripts/ci/turn-checks-allowlist.txt`: 14 → 15 lines (`rg -c '›'` at `origin/dev` and now). The new line: `red-law › * | reads the head branch's completed runs of ci.yml from the Actions API, which exists only in a GitHub run; CF-REDLAW-1… are its local proof | 2027-04-30` — reason and until, in the form of the `lovable-guard-ran › *` line above it; `scripts/ci/allowance-expiry.test.ts` warns only within its window, which 2027-04-30 is not.
- `scripts/check-promote-needs.sh`: `SIGNAL_ONLY=()` → `SIGNAL_ONLY=(red-law)` (line 18; comment lines 16-17 name DEC-712 and INC-1681). Guard self-test: `bash scripts/check-promote-needs.sh` → `Promote-needs guard OK (20 jobs; signal-only: red-law)`; against its bad fixture (`scripts/fixtures/ci-promote-needs-bad.yml`) it prints 10 `::error::` lines and fails, as before.
- Guards run in the laws and `bun run checks` (section 5): CF-WIRED-1 (the script is named by `ci.yml:163`), the vendor seams (the new files name no vendor), the non-null allowlist (the new files hold no `!`), TI-1.

## 8. Strings

None — the brief says no new string, and no path under `src/` or a locale file changed (`git diff --name-only origin/dev | rg "i18n|locales"`: none).

## 9. Migrations

None — no path under `supabase/` changed.

## 10. Departures

1. `scripts/check-promote-needs.sh` lines 16-18, `SIGNAL_ONLY=(red-law)`: demanded by the standing guard DEC-137 (without it `::error::promote.needs does not name job 'red-law'`); the job never runs on a push to dev, so it cannot be a `promote` requirement. The brief's "mechanical edit a standing conformance guard demands"; accepted by ruling 1 point 3.
2. `scripts/ci/turn-checks-allowlist.txt` line 15, `red-law › *`: demanded by `bun run checks`, which reads `ci.yml` and would run the step without the Actions environment. Accepted by ruling 1 point 3.
3. `docs/features/executor.md`, the paragraph "A push carries its self-review": the judge's new reading. The standing allowance (`docs/features/**`); accepted by ruling 1 point 3.
4. The re-land (ruling 1 point 1): the lane moved from `cursor/rules-4` to `cursor/rules-4-2` on `origin/dev` `e1cef1edf`; `roadmap.md` line 3 composed as the ruling words it; the stop report and ruling 1 travel with the lane. The brief's `Base: dev f62e51cc2` stays as saved.
5. Rule 00's THE RED LAW (1): the sentence is ruling 1 point 2's, word for word (extracted from the ruling file and compared by script; the block is otherwise the first branch's words, re-filled to the file's width). Step 8 is unchanged, as ruled.
6. DECIDE-AND-NAME (the brief's list, each with the law that answers it): where `reportStems` lives: it stays in `.cursor/hooks/judge-git.ts` and `scripts/ci/check-red-law.ts` imports it (K1: one mechanism, the hook owns the lane's stems; nothing moved, so no reader needed re-pointing). The check's internal form: a pure `redLaw(where, io)` with git and the API injected, an entry that reads the six environment names, one `gh api` read per page through `scripts/ci/with-deadline.sh` (30 s, two tries: a GET may be asked again) — the routes law's deadline on every outside call and the sibling's form. The scratch repository's form in the tests: a real `git` repository per case under `tmpdir()`, removed in `afterEach`; the API planted as an injected `Io`; one real captured answer pins the API's shape (rule 20: fixtures captured from real tool output). The commit titles: `cursor-rules-4 change n: …` and the re-land's, each at most 72 characters (rule 00 step 4).
7. Stop 1's `Review:` line (tree `da1acf884343e67be04e88e76b6b743951503887`) is the first branch's and stays as the record of stop 1; this report's line carries this tree.
8. This report is committed and pushed while run 50721290575 is red. Rule 00 step 10 and rule 60 say the report is committed "when every check is green on your last code commit". Two reds, in tests outside every path this lane changed, stand in the way of that (section 11); the brief's and the ruling's STOP REDS clause says such a red is named under Limits and CI judges, and the supervisor can judge only a report that is in the repository. So the report goes in now, with the reds named, and this push is the one push THE RED LAW (2) leaves after a red run. I did not wait for a green that nothing I may do could bring, and I did not re-run (rule 40 allows it only for (b) and (d)).

## 11. CI

Base, the first six lines of the root `ci-status.md` on `origin/ci-evidence` (read at the turn's start and again for this section, `git fetch origin ci-evidence`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e1cef1edfffb9148f6255ade0bf4ae84f17a81dc` (short `e1cef1e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T01:45:32Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50707450570
```

Two-step read of the base: the conclusion is SUCCESS, and the commit `e1cef1edf…` equals `origin/dev` that this branch was cut from. No red of an earlier turn was open at the base.

This pull request, [#242](https://github.com/tesfayekb/ethio-marketplace/pull/242), run [50721290575](https://github.com/tesfayekb/ethio-marketplace/actions/runs/50721290575), the one CI run on this branch so far. Its head is `b84b04561` (the report header, which changes only `docs/governance/reports/`); the last code commit is `1cf77087e`, tree `866d51f91a35ace9dae82f5048abab08f0f1720e`, the tree in the `Review:` line. Two-step read of `branches/cursor/rules-4-2/ci-status.md`: the conclusion is **FAILURE**, completed 2026-12-21T03:48:02Z; its commit is `b84b04561`, my head. `e2e-last-failure.md` of the same directory names the commit `d4fda1334`, which is the pull request's merge ref: `gh api repos/tesfayekb/ethio-marketplace/commits/d4fda1334e42…` (a read) answers its two parents `e1cef1edf` and `b84b04561`; both files carry the same run URL.

`gh pr checks 242`, read after the run completed: 48 lines, 43 pass, 3 fail, 2 skipping (the skipped two are `Lovable branch guard (DEC-413)` and `Promote to main (fast-forward on green)`; rule 40 says `promote` runs only on `dev`, and I did not read why the first is skipped). 19 of the 20 numbered, smoke, e-mail, webkit and repeat lanes pass. The job this lane adds, `Red law: no third push after two reds (INC-1681)`, **passes on its first run, in 19 s** (the ruling's requirement). The lane's other proofs, each green in this run: `Build, typecheck, lint` (which holds `actionlint`, the guard self-tests and the deletions guard), `Gitleaks secrets scan`, `Scope (docs-only push, DEC-365)`, `Changed test files, each alone`, `First-paint bundle budget`, `Migration linter`, `i18n used-on map`, `Hardcoded string scan`, `Marketplace weight guard`, `Browse-path guard`, `Import gate guard`, `Listing-write seam guard`, `Dependency vulnerability audit`, both Semgrep jobs, CodeQL, `E2E preflight`, `E2E lanes / Summarize temporary backend lanes`.

The three that are red:

```
Component tests                              fail  19m48s
E2E lanes / Lane 1 on temporary Supabase     fail  12m45s
E2E (Playwright, ethio-staging)              fail  21s     (the merged verdict; it fails because Lane 1 does)
```

Each red's body, read from the run's own log and evidence before anything else (rule 40):

1. `Component tests`. Its test step, `Component tests (vitest + RTL + jsdom)`, **passed**: `Test Files 1023 passed (1023)`, among them `scripts/conformance/env-print-hook.test.ts (14 tests)` (CF-ENVHOOK-13 included) and `scripts/ci/check-red-law.test.ts (5 tests)`, CF-REDLAW-1 to 5. The failing step is the one after it, `Slow component tests (INC-1394, DEC-535)`, and its body is one test:

   ```
   slow test: src/features/admin-notices/notice-control-page-states.test.tsx › NCP the notice control page (Stage 3, LS3A) NCP-9 a refusal draws its own words through the one refusal reader and says nothing saved: …: 4248 ms, over 4000 ms (0.8 of its 5000 ms timeout, from configured)
   slow-tests: 7508 tests timed, 1 past 0.8 of their timeout (fail), 0 of the past allowed, 9 past 0.5 (warned) (configured 5000 ms)
   ```

   The base run's own annotation for the same test (check run 156470107362, dev's `e1cef1edf`, green): `NCP-9 … 3611 ms of its 5000 ms timeout (past 0.5, from configured)`. The job took 19m8s at the base and 19m48s here.

2. `E2E lanes / Lane 1`, from `e2e-last-failure.md`: `Passed: 3112 · Skipped: 454 · Failed: 1`, gating failures 1, flaky 0 (the run's pass bar is `retries: 0`, rule 40). The one failure:

   ```
   failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read
   Source: shard 1 · Project: mobile-360
   Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch
   /account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)
   at helpers/failure-crawl-tests.ts:44    expect(result.problems, …).toEqual([])
   ```

   The run holds that one failure in all, so the test did not fail on `desktop-1280` (I did not read its line there). The flake ledger (`origin/ci-evidence:docs/tracking/flake-ledger.md`) holds this test on `mobile-360` twice: 2026-12-12 (run 49002906372) and 2026-12-18 (run 50208307985), each a pass on retry; this lane's runs have `retries: 0`.

Classification, rule 40, read before touching code: neither is (a) a staging-behind preflight, (b) an infrastructure red I can prove (the Lane 1 message is the page's own `Failed to fetch`, not a refused pull or a lost runner), (c) a red the task named, or (d) a cancelled run. Rule 40 (e) would make it mine; the brief's and the ruling's STOP REDS clause decides it instead: neither failure's body or log names a path this lane changed (checked: the lane's 19 changed paths, `git diff --name-only origin/dev..HEAD`, hold none of `failure-crawl-member-account`, `failure-crawl-tests`, `notice-control-page-states`, `admin-notices`, `my_seller_line`), so each is named under Limits (section 12) and CI judges. I name no cause for either: the measurements above are all I know. Both tests existed at the brief's base, so under THE RED LAW (3) I did not edit, skip, retry or lengthen either; I ran no `gh run rerun` (the rule allows it only for (b) and (d)); I made no code push after this red, and I will not say "every check green" for this run.

The report's own push starts one more run: no green `ci.yml` run holds this code tree yet (the evidence line says "no proven code tree"), so I expect the lanes to run again for it. It is the one push this red allows (THE RED LAW (2)); its result is read after the push and told in the chat, and, only if every check is green on it, in the closing comment on the pull request (rule 40: no commit). A second red on it is a STOP with each failure's body, and no third push.

## 12. Limits

- THE PULL REQUEST IS NOT "EVERY CHECK GREEN". Run 50721290575 on `b84b04561` has two red tests, named in section 11 and outside every path this lane changed: (1) `Component tests`, step `Slow component tests (INC-1394, DEC-535)`: `src/features/admin-notices/notice-control-page-states.test.tsx` NCP-9, 4248 ms over the 4000 ms limit (3611 ms on the base run); (2) `E2E lanes / Lane 1`: `failure-crawl-member-account.spec.ts` FCR-30 on `mobile-360`, `my_seller_line` `Failed to fetch` and "the screen said nothing". Both tests existed at the base. Under the STOP REDS clause I name them here and CI judges; I edited, skipped, retried and re-ran neither, and I name no cause for either. The merged verdict `E2E (Playwright, ethio-staging)` is red because Lane 1 is.
- `actionlint` and `gitleaks` are NOT RUN on this machine (their pinned binaries are linux/x64; this machine is darwin/arm64): the new job in `ci.yml` was linted by CI's `Build, typecheck, lint` (its `Workflow lint (actionlint, pinned)` step) and the diff scanned by `Gitleaks secrets scan`, both green in run 50721290575; not by me. I also ran a pattern search for key-, secret-, token- and password-shaped additions over the lane's code diff (`git diff origin/dev..HEAD`, reports and briefs excluded) and read all 6 hits: the job's `GH_TOKEN: ${{ github.token }}` (a name, no value), the test that asserts that line, its `not.toContain("secrets.")`, a doc line `GH_TOKEN=…`, rule 40's job name `secrets-scan`, and one comment. No value of any kind.
- No browser test was run locally (the brief asks none); CI's lanes are the proof of everything beyond this machine.
- The job `red-law`'s failing branch cannot be shown on this pull request without two red pushes (the brief's LIMITS TO STATE): its proof is CF-REDLAW-1 to 5 with the ten planted bypasses above, and its first green run here (section 11).
- The supervisor's tasks keep their RED LAW line until this merges (the brief's LIMITS TO STATE).
- The local gate ran on darwin: one Linux-only test (`nightly-hour.test.ts` NH-6) skipped; CI runs it.
- Each planted-bypass capture kept its first eight matching lines, so a mutant's "failing tests" list is what those lines show, not necessarily every failing test.
- The first branch `cursor/rules-4` and its pull request #241 stay as they are until the operator closes #241 unmerged (ruling 1 point 1).
- The check-go finding on ruling 1 at `--at e1cef1edf` is a snapshot artifact I explained and proved, not one I could remove: the ruling is saved byte for byte and the stop report it cites exists only from the re-land on.
- Scratch files of this turn (the operator's to remove): `/tmp/ethio-scratch/cursor-rules-4/` — the base judge copy and the red output (first branch's and this tree's), the `bun run checks` outputs of both gates, the planted-bypass driver `mutants.sh` and its whole output, `refill.sh` (rule 00's block), `assemble.sh` and the report's parts, a captured runs answer, the census outputs under `census/` and the report's evidence blocks under `blk/`.

## 13. Findings

- MINOR — `docs/features/ci-guards.md:1145` says "SIGNAL_ONLY is empty: turn 16 (D228) retired DEC-023-B's fast lane; every CI job gates main." After this lane `SIGNAL_ONLY` names `red-law` (`scripts/check-promote-needs.sh:18`). Ruling 1 point 3 gives that sentence and the section on the job `red-law` to Lovable's lane LCRULES, after this merges.
- MINOR — K2 / INC-1688 (section 6, section 14): four scripts (six call sites) each read the Actions API, or GitHub more widely, through their own `gh api` wrapper, as the ruling lists them; my census also finds a fifth script, `scripts/ci/lovable-branch-guard.sh:296` (the pull request's body), which the ruling's list does not name.
- MINOR — the ruling's own go-check: `bun scripts/brief/check-go.ts <ruling> --at <dev's sha>` prints `CF-BRIEF-5` for a ruling that cites a file its re-land creates (section 5). At the branch head it is clean. A ruling whose point 1 copies a stop report cannot pass `--at dev's sha`; the supervisor may want that check run at the branch head for a re-land.
- MINOR — two clauses of the same brief meet on an unrelated red. THE RED LAW (3) reads: "a red in such a test [one that existed at the task's BASE] is a STOP naming the test and its body"; the brief's and the ruling's STOP REDS read: "any other red is named under Limits and CI judges". I followed STOP REDS (the narrower clause, written for this turn) and treated (3) as forbidding what I did not do: edit, skip, retry or lengthen. The supervisor may want rule 00's text to say which governs when a base test is red outside the lane's paths; I did not change it (a rules change is outside this turn).
- Observation for the supervisor, not a defect of this lane — NCP-9 (`notice-control-page-states.test.tsx`) was 3611 ms on the base run against a 4000 ms bar and `scripts/conformance/slow-tests-allowlist.txt` (3 lines, all comments, no entry) names no test; `FCR-30` on `mobile-360` is in the flake ledger on 2026-12-12 and 2026-12-18 (rule 40's three-lines-in-seven-days bar is not met by those two).
- Resolved by ruling 1 point 2 — the conflict inside rule 00 between THE RED LAW (1) and step 8 (stop 1's Q2).
- Observed, owned by the supervisor's INC-1687 (the ruling's PREVENTION): a pull request that conflicts with dev in the shared `roadmap.md` line 3 starts no CI and shows no signal on the branch — after stop 1's push `gh pr view 241` read `CONFLICTING` / `DIRTY` and `gh run list --branch cursor/rules-4` held only the Lovable guard's skipped run, no `CI` run.
- Correction to my stop 1: it says the bad promote fixture "still fails with the four errors it owed"; the run I read showed the first four lines of the guard's output, and the guard prints 10 `::error::` lines on that fixture (`rg -c "^::error::"`: 10). The guard's verdict (exit non-zero) was and is right.
- A rule that misled me: none beyond the conflict above. Security: none found in the diff or the census (nothing exploitable is described in this report).

## 14. Records

Under plain labels, no numbers (DEC-346). From the brief's RECORDS, word for word:

```
register row — "Cursor's red pushes are counted: after a red push at most one fix push; a second is a STOP (THE RED LAW, rule 00 and rule 40) | `scripts/ci/check-red-law.ts` | CF-REDLAW-1 to 5 | none | the branch prefix and the limit are constants | DEC-712, INC-1681 (cursor-rules-4)". INC — INC-1681 FIXED in cursor-rules-4 (the rule, its CI check); INC-1607 FIXED in cursor-rules-4 (the judge reads the pushed branch; the review line committed before the push); INC-1613 FIXED in cursor-rules-4 (its second half: one amend rule; its first half the supervisor's, S1287); INC-1624 FIXED in cursor-rules-4 for the rulebook (rule 10 and rule 00's allowance); register row 1 still names the retired "scripts/check-caller-gates.ts", "scripts/caller-gates-allowlist.txt" and "scripts/fixtures/caller-gates-bad.tsv", which the records turn corrects to "the door guard `scripts/doors/check-doors.ts` (f1-doors-1 part B, 110eba3ef)". roadmap — the line "- [ ] Cursor's next rules turn: INC-1512, INC-1533, INC-1607." ticked, with "INC-1512 and INC-1533 were FIXED in cursor-stage2-b14 (63e5f5f08, f8d7337ef); INC-1607 FIXED in cursor-rules-4", in the same records turn as the three findings' later words. changelog — Cursor rules turn 4: THE RED LAW with its CI check; the push judge reads the pushed branch; one amend rule; the rulebook names only files that exist (DEC-712; INC-1681, INC-1607, INC-1613, INC-1624).
```

Added by ruling 1 point 5, word for word:

```
INC-1688 (OPEN; class: a shared reader missing, the Actions API read through `gh api` by its own wrapper in each script; owner: Cursor's next tests and tooling turn) — your K2 finding word for word: `scripts/ci/check-lovable-guard-ran.ts:142`, `scripts/ci/docs-only.ts:273`, `scripts/ci/lane-weights-read.sh:43`, `:48` and `:61`, and this lane's new `scripts/ci/check-red-law.ts` (new) at its line 323, each its own wrapper of the same read; the fix is one shared reader with a census refusing a new private wrapper.
```
