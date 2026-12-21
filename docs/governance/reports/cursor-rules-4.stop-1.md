QUESTION — cursor-rules-4, STEPS 0–5 done and the self-review READY: origin/dev moved under the branch (pull request #240 merged) and `roadmap.md` line 3 changed on both sides, so a pull request from this branch conflicts and its CI cannot start; a RE-LAND ruling is needed
DONE: STEP 0 (brief saved by scripted copy, sha256 4a8fa4d4be48de80de60e5b2e73153b443c57324532cdf113003249aee599207 equal to the expected value; roadmap line 3; `cursor-rules-4: task saved` 19a72fb47), STEP 2 (change 3, the judge, red first), STEP 3 (changes 1, 3's rule text, 4 and 5), STEP 4 (change 2, the check, its tests and the job), STEP 5 (the whole gate and the self-review, below)
LEFT: STEP 6 (the one push of the code, the pull request, CI green on the last code commit, the comment), STEP 7 (the report's fourteen headings: §4 the census of STEP 1 written down, §5's planted-bypass proofs re-run and pasted, §14 Records from the brief's RECORDS)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `e1cef1edfffb9148f6255ade0bf4ae84f17a81dc` (short `e1cef1e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T01:45:32Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50707450570

(dev's newest completed run, read after `git fetch origin dev main ci-evidence`; its commit equals `origin/dev`, so the two-step SHA check holds; `guards-last-failure.md` for that run: "No failed build/guard jobs in this run." This branch has no run: not yet run.)
FILES:
.cursor/hooks/judge-git.ts
.cursor/hooks/judge.ts
.cursor/hooks/refuse-env-print.ts
.cursor/rules/00-protocol.mdc
.cursor/rules/10-code-laws.mdc
.cursor/rules/40-ci-evidence.mdc
.cursor/rules/60-report.mdc
.github/workflows/ci.yml
docs/features/executor.md
docs/governance/briefs/cursor-rules-4.md
docs/governance/reports/cursor-rules-4.stop-1.md
roadmap.md
scripts/check-promote-needs.sh
scripts/ci/check-red-law.test.ts
scripts/ci/check-red-law.ts
scripts/ci/turn-checks-allowlist.txt
scripts/conformance/env-print-hook.test.ts
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on 3aca09f · tree da1acf884343e67be04e88e76b6b743951503887

## Q1 — the ruling I need: RE-LAND onto the moved dev

At the start of this turn `origin/dev` was the BASE `f62e51cc2`. Before this push, `git fetch origin dev main ci-evidence` shows `origin/dev` at `e1cef1edf`: the operator's merge of pull request #240 (`cursor/stage2-1642`, commits `c6ee9a4bc` … `7880c7db2`). The brief's order (DEC-712) put this task before any other Cursor task of any thread, and the stage2-1642 lane merged first; I note it, I do not rule on it.

`git diff --name-only f62e51cc2..origin/dev` lists 15 files (the screening judges, their e2e helpers, `docs/features/screening-judges.md`, the 1642 brief and report, `roadmap.md`). The intersection with this lane's `git diff --name-only f62e51cc2` is exactly one file, `roadmap.md`, and the hunk on both sides is line 3 alone (`@@ -3 +3 @@` on dev's side): this lane's line 3 names `cursor-rules-4`, dev's names `cursor-stage2-1642`. A pull request from this branch therefore has a merge conflict. `ci.yml` starts a run for a `cursor/…` branch only on `pull_request` into dev (its `push` trigger is dev alone), and GitHub's documented behaviour is that it starts no `pull_request` run for a pull request whose head conflicts with its base: the first run of the new job `red-law`, and every other check STEP 6 needs, cannot happen on this branch. After the push I read `gh run list --branch cursor/rules-4` and `gh pr view` once and say in the chat what they show.

Rule 00 §Git: "When `origin/dev` moves during your task, you do not merge or rebase: finish, push, and say so in the report; the supervisor rules." The move is the operator's merge of a Cursor lane, not a Lovable commit, so "One executor at a time" does not stop the turn; and none of the other 14 moved files is in this lane's scope, so no anchor of this lane's text is stale.

Ruling asked: `RE-LAND` as `cursor/rules-4-2` from `origin/dev` `e1cef1edf`. What I would do on that ruling, and nothing else: copy every other file of this lane by script from this branch (`git show cursor/rules-4:<path>`, each path of FILES above but `roadmap.md` and this stop report), prove each copy with an empty `git diff --stat` against the first branch, make line 3 of `roadmap.md` name `cursor-rules-4` and keep dev's line as its `Previous:`, re-run the whole gate on that tree (`bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks`, the go-check at `--at f62e51cc2`), re-do the self-review for the new tree (its `Review:` line committed alone before the push), push once, open the pull request, and say which one it replaces. The brief's `Base: dev f62e51cc2` line stays as saved. If you rule another course, name it.

## Q2 — a conflict inside rule 00 as the brief words it (MAJOR in the self-review)

THE RED LAW (1), copied from the brief, says `bun run checks` runs whole on the tree of every push that changes code. Rule 00 step 8, which the brief does not name for change except its last sentence, still says that a fix the review makes is followed by the checks the fix can affect and "the gate (step 6) is not run again for it". A review fix is a push that changes code: the two sentences disagree. I did not edit step 8's older sentence (not one of the brief's numbered changes: A2). Until ruled, I read (1) as binding: a code fix after the review means `bun run checks` whole again. Proposed one-clause edit for a rules turn, if you want it: step 8 says the gate runs whole again on a fix that changes code, as THE RED LAW (1) says. Location: `.cursor/rules/00-protocol.mdc` step 8 (the sentence "the gate (step 6) is not run again for it") against the paragraph "THE RED LAW" (1).

## The branch, as it stands (nothing was pushed before this report)

```
19a72fb47 cursor-rules-4: task saved
9daaaa053 cursor-rules-4 change 3: the push judge reads the pushed branch
40ef09bad cursor-rules-4 change 1: THE RED LAW in rule 00 and rule 40
7a35c101f cursor-rules-4 change 3: the review line is committed before the push
6e9bfee47 cursor-rules-4 change 4: one amend rule in rule 00
a7fef4f70 cursor-rules-4 change 5: the rulebook names only files that exist
3aca09fc7 cursor-rules-4 change 2: the red-law CI check and its job
```

`3aca09fc7` is the last commit that changes a path outside `docs/governance/reports/`; its tree is the `Review:` line's tree. This stop report is committed alone.

## STEP 5, the gate, pasted from this turn's runs

- `bun run typecheck`: exit 0 (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`).
- `bun run lint`: exit 0 (`eslint . --max-warnings 0`).
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  209 passed (209)`, `Tests  1260 passed | 1 skipped (1261)`. The one skip is `scripts/ci/nightly-hour.test.ts` NH-6 (`it.runIf(process.platform === "linux")`; this machine is darwin, CI is ubuntu), named by a verbose run of that file and `scripts/shell-guards.test.ts` (`Tests  10 passed | 1 skipped (11)`); the brief's CHECKED line counts `Tests 1261 passed` on the supervisor's run of the prototype, which is this run's 1260 plus that one test.
- `bun run checks`, its fast line: `checks (fast): 27 PASS · 0 FAIL · 963s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`.
- `bun run checks`, its last line: `checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1042s`. The 29 NOT RUN, each with the reason the run printed (the whole output is in the scratch file named under Limits): `scope › Decide whether the lanes run` and `scope › Index the code tree the lanes prove` (the Actions API's artifacts exist only in a GitHub run); `lovable-guard-ran › Judge the guard's run` (the Actions API); `red-law › Count the red pushes` (the Actions API; the new allowlist line); `build-and-check › Workflow lint (actionlint, pinned)` (pinned binary linux/x64, this machine darwin/arm64); `secrets-scan › Secrets scan (gitleaks, pinned)` (pinned binary linux/x64); `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget` › `Install dependencies` (already installed; a package change is its own turn); `dependency-audit › Install dependencies` and `› Audit` (the advisory service is not reachable from the sandbox); `e2e-preflight` ×4 (staging credentials the script never holds); `e2e` ×6 (merges the browser lanes' artifacts from GitHub); `promote` ×4 (only CI promotes, DEC-020); `semgrep › Upload SARIF` and `› Warn: the SARIF upload failed` (GitHub-only).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-rules-4.md --at f62e51cc2`: `[check-go] no finding`.
- No browser test: the brief asks none.

## What was proven, and how

- Change 3, red first: CF-ENVHOOK-13 run against the base's judge (written from `git show f62e51cc2:.cursor/hooks/judge-git.ts` into a scratch copy, never checked out) failed: `AssertionError: expected { refused: false } to deeply equal { refused: true, …(1) }`, `Tests  1 failed | 13 skipped (14)`; green on the changed judge. CF-ENVHOOK-11's three direct calls of the review now pass `("HEAD", "cursor/y")`, the edit the brief names for the calls of CF-ENVHOOK-10 to 12.
- Change 2: CF-REDLAW-1 to 5 (`scripts/ci/check-red-law.test.ts`) pass on scratch git repositories, planted API answers and one real captured API answer (its shape pinned by a sha256 in the test). The planted-bypass (mutant) runs that proved them red were made in this turn and their output was not kept: they are re-run and pasted in the report's §5 on the re-landed tree.
- The entry against the real thing, read-only: this branch (unpushed): `red-law: 0 red push(es) since 19a72fb; at most 1 fix push is allowed after a red (rule 00, THE RED LAW)`, exit 0 (the reset point is the brief's own commit); a `push` event: `red-law: not a cursor/… pull request: nothing to judge`; `cursor/stage2-1642`'s head: `red-law: 0 red push(es) since c6ee9a4; …`, exit 0. The runs list answers the same two runs for the URL-encoded branch name (`cursor%2Fstage2-1642`) as for the plain one, both `success`, so the encoded form is not an empty answer read as a pass.
- `bash scripts/check-promote-needs.sh`: `Promote-needs guard OK (20 jobs; signal-only: red-law)`; its bad fixture still fails with the four errors it owed.

## Departures (every difference from the brief)

1. `scripts/check-promote-needs.sh` lines 16 to 18: `SIGNAL_ONLY=(red-law)` with a comment naming DEC-712 and INC-1681. Demanded by the standing guard DEC-137: without it `::error::promote.needs does not name job 'red-law' (.github/workflows/ci.yml; DEC-137)`. The brief says no other job needs `red-law` and that it never runs on a push to dev, so it cannot be a `promote` requirement. In scope by the brief's "mechanical edit a standing conformance guard demands".
2. `scripts/ci/turn-checks-allowlist.txt` line 15: `red-law › *` with its reason and `2027-04-30`, in the form of the `lovable-guard-ran › *` line above it. Demanded by `bun run checks`, which reads `ci.yml` and would run the step without the Actions environment. Same clause of the scope.
3. `docs/features/executor.md` (the paragraph "A push carries its self-review"): updated to the judge's new reading. The standing allowance (`docs/features/**`); the structural-change law of rule 10.
4. The dev move above (Q1).

## Findings of the self-review (rule 80, headings 1 to 8; no BLOCKER)

- MAJOR — Q2 above: rule 00 step 8's "the gate (step 6) is not run again for it" against THE RED LAW (1). Raised, not edited.
- MINOR — `docs/features/ci-guards.md:1145` says "SIGNAL_ONLY is empty: turn 16 (D228) retired DEC-023-B's fast lane; every CI job gates main." After this lane SIGNAL_ONLY names `red-law`. The file is lane LCRULES's by the brief; I did not touch it. It owes that section of the file the sentence and the job's own section.
- MINOR — K2: a fifth local wrapper of "read the Actions API with `gh api`": `scripts/ci/check-lovable-guard-ran.ts:142`, `scripts/ci/docs-only.ts:273`, `scripts/ci/lane-weights-read.sh:43`, `:48`, `:61`, and `scripts/ci/check-red-law.ts:323`. There is no shared reader to extend (the census found none); `check-red-law.ts` follows `check-lovable-guard-ran.ts`'s `with-deadline.sh` form. A shared Actions reader is a later turn's.
- SCOPE (heading 1): every file of FILES is named by the brief's SCOPE or the standing allowance except the two one-line guard edits (Departures 1 and 2). BANNED PATTERNS (heading 3): `rg -n "waitForTimeout|\.only\(|\bany\b|as unknown as|ts-ignore|ts-expect-error|\w!\.|\w!\)"` over the two new files: none. SECURITY (heading 8): the diff was read and a visible scan for token-, key- and password-shaped text found none; the only token mentions are `${{ github.token }}` in the job's `env` and the doc line `GH_TOKEN=…`; the job has `contents: read` and `actions: read` only.

## Limits (what I could not run or prove)

- `actionlint` is NOT RUN here (its pinned binary is linux/x64): the new job in `ci.yml` is judged by CI's actionlint, not by me. I wrote it in the form of the `lovable-guard-ran` job beside it.
- `gitleaks` is NOT RUN here (same reason): the diff was read and scanned by eye and by a visible pattern search (above).
- The job `red-law` has never run in CI. Its first run is on the re-landed pull request, and the brief asks that it pass there on its first run (no red run before it).
- The CF-REDLAW planted-bypass outputs were not kept (see "What was proven").
- Scratch files of this turn: `/tmp/ethio-scratch/cursor-rules-4/` (the base judge copy, the CF-ENVHOOK-13 red output, the `bun run checks` output, a captured runs answer, two working copies). They are the operator's to remove.
