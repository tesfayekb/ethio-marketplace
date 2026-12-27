RULING — cursor-stage3-x4, stop 2: the four test edits are yours to make, and there is no re-land; take dev by fast-forward, then finish STEPS 5 to 7. Base: cursor/stage3-x4 bdd11d697

**MODEL — the same Cursor chat goes on**, on the Sonnet model it runs on. Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-x4-ruling-2.md` (new; scripted copy, saved bare; its sha256 is in the operator's line and in `expected.txt` in the package folder). Tier A.

FLAGS: no-package-change, no-agents-change.

EVERY MARKET (DEC-726): read against Kenya: nothing here holds a word a person reads, and nothing names a country.
MARKET WORDS: 0 line(s) read.

PREVENTION. Two classes. The first, mine: A CONTRACT THAT CHANGES A STANDING TEST'S SUBJECT WITHOUT NAMING THE TEST. Repository: not needed, THE RED LAW (3) caught it as it should. Supervisor's gate: a brief whose contract adds a step to a job, a line to a list or a change to a workflow names every test that reads that file. The second: TWO OPEN LANES WHOSE FILE NAMES AND MARKS CROSS (point 1b). Repository: `MGR-32b` stands and caught it. Supervisor's gate: before one lane with database files merges while another is open, the merged tree's names and marks are read. Cursor rules and Knowledge: not needed.

1. DEV FIRST, NO RE-LAND. The operator ends the one conflict on GitHub (`docs/tracking/intentional-deletions.txt`, both sides' lines kept) before he brings you this, so the merge commit of `dev` stands on your own branch. `git fetch origin dev cursor/stage3-x4`, then `git merge --ff-only origin/cursor/stage3-x4` (rule 00 allows this form). I made the same merge here, with points 1b, 2 and 3 on it: `en-admin.ts` and `am-admin.ts` joined by themselves with both sides' keys. If the fast-forward is refused, that is a STOP with its words.

1b. YOUR SIX MIGRATION FILES TAKE NEW NAMES, their bytes unchanged. Dev's newest database file (Stage 5's, stamp 20261227130000) sorts after yours and its mark, 20261227150000, is below yours, so `MGR-32b` is red on the merged tree. `git mv` each, in order, to the stamps 20261227130100, 130200, 130300, 130400, 130500 and 130600, the rest of each name kept. No byte, no mark and no proof changes: ethio-staging holds the marks and is not touched. The six old paths go into `docs/tracking/intentional-deletions.txt` under one comment line naming this lane, and the commit's message carries `[intentional-delete]`. Then `bun run db:proof --fresh` once, in the new order, its last line in the report; no body of dev's file is one of yours, so I expect no difference, and one is a STOP.
READERS docs/tracking/intentional-deletions.txt: the readers judge the file's form or name it in a list, and none counts its lines.
READERS scripts/ci/turn-checks-allowlist.txt: `TCK-1` and `TCK-15` read it, both green on my tree with the line in place.

2. THE FOUR TESTS (THE RED LAW (3): named here). `CMW-1` in `src/server/jobs/case-minute.test.ts` (cited only: change), `HLE-1` in `src/server/jobs/case-minute-lease.test.ts` (cited only: change), `TCK-14` in `scripts/ci/turn-checks.test.ts` (cited only: change) with the new `TCK-15`, and `CF-JOBTIME-2` in `scripts/ci/job-time.test.ts` (cited only: change): they change exactly as your report's diff has them, with its other parts: `case-minute.ts`, `scripts/ci/turn-checks-allowlist.txt`, `.github/workflows/ci-status-report.yml`. All seven files, with point 3's two changes, are in the package as a patch, tested here on the merged tree: `git apply --index cursor-stage3-x4-ruling-2.patch` (sha256 f27c809a0f6c5b6231c01f538f55d67daf0cfc3ae97a91d1ed8399af7f5f0ac8), one commit. You retype none of it. I read the two files that call the step: `src/server/jobs/message-minute.ts` (cited only) passes the lease's end through, and `src/server/jobs/screening-run.test.ts` (cited only) stands in for the whole step; neither changes. The workflow linter and the security scan ran here; where one is not installed on your machine write NOT RUN: the patch's sha256 proves the file and CI's pinned build judges. A patch that does not apply is a STOP with the refused hunk.

3. TWO CHANGES to the reporter's half of that diff. (a) Only a job that ended keeps its time: the filter reads `j.conclusion === 'success' || j.conclusion === 'failure'`, because a cancelled job's short time would pull the middle down. (b) The two new GitHub reads must never cost the status file: the whole job-times block stands in its own `try`, and its `catch` is one `core.warning` naming the error; no times file is written then, and the last one on ci-evidence stays. `CF-JOBTIME-2` asserts both.

4. THE TESTS YOU ALREADY EDITED are approved as they stand, each named here for THE RED LAW: `scripts/conformance/scheduled-jobs.test.ts` (cited only), `src/server/ai/response-schema.test.ts` (cited only) (`AIRS-1`), `src/server/ai/gateway.test.ts` (cited only) (`AIG-14`), `src/server/desk/assistant.test.ts` (cited only) with `DSA-10`, `scripts/ci/job-time.test.ts` (cited only) (`CF-JOBTIME-1`), `scripts/ci/lovable-branch-guard.test.ts` (cited only) (`CF-LVB-25`), `scripts/ci/allowance-expiry.test.ts` (cited only) and `scripts/conformance/wired.test.ts` (cited only). None of them asserts less than before.

5. FROM HERE ON, no stop for a test of this kind: a standing test that lists the steps, tasks, jobs or files a contract of this task adds to is edited to hold the new entry and named under Departures. A test that would assert LESS, or a different behaviour, is still a STOP.

6. YOUR DEPARTURES of this stop are accepted. The shallow clone at old `ci-evidence` commits harms nothing; leave it. `docs/features/staff-desks.md` says which job runs the writer (your MINOR).

THEN: STEP 6 and STEP 7 as the brief and ruling 1 have them.

RED LAW: this ruling's commit starts the count again. The pull request is set ready (`gh pr ready 275`) BEFORE the one final push, so that this push runs the browser lanes; after a red one you make at most one fix push.

STOP REDS: a red whose failure body or server log touches a path this task changed is a STOP with its body; any other red is named under Limits and CI judges.

CI ON THE BASE: no run of the CI workflow exists on bdd11d697: the conflict kept it from starting. The staging preflight's red of the run before it is answered: the six files are on ethio-staging.

SEEDED GATES: none new: STEP 6's stand as the brief names them.

OWED RUN: as the brief's, unchanged.

RECORDS: none new for you; the Records section stays as the brief names it.

CHECKED (cursor, base 465412ade, head 465412ade8+edits): `305 test files run, Tests  1645 passed (1645);bun run checks --no-tests: checks: 38 PASS · 0 FAIL · 32 NOT RUN · 980s · --no-test;workflow lint OK (actionlint 1.7.7, the changed workflow);Semgrep OK (pinned 1.179.0, 5 changed files, no ERROR)`: your branch with dev b9ebf34df merged and points 1b, 2 and 3 in place (465412ade is that merge in my clone).
