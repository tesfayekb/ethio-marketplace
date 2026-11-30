STOP — cursor-bundle-c5 part B: CI's own run names 12 tests over half of their timeout (ruling 2: "More than ten is still a STOP"), and the same tree passed with 0 over one run earlier
DONE: parts A and B as ruled (commits `54573d6d9` code, `c66c3370b` report), steps 0–5; step 6's report written, its CI section not complete
LEFT: the CI green on the last code commit; step 6's final CI line
CI: for `c66c3370b7333ee7c4567bd319a3038fc7d8b15a` (the report commit; `ci-evidence`, `branches/cursor/bundle-c5/ci-status.md`, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46526045270): `Conclusion: FAILURE`, completed 2026-11-30T22:37:43Z. `gh pr checks 149`: 42 pass, 1 fail (`Component tests`, the step `Slow component tests (INC-1394)`; every other step of the job, vitest's 822 test files included, passed), 2 skipping (Lovable branch guard, Promote). Every one of the 16 browser lanes, smoke, email, webkit, repeat and the bundle budget ran and passed.
FILES: `git diff --name-only 349289c82` — the 20 paths of the report's section 2, plus `docs/governance/reports/cursor-bundle-c5.report.md` and this file.

## What happened

The check is wired and works in CI (it printed its own findings). Two CI runs of the same code tree `54573d6d9` (the report commit adds only records) gave opposite verdicts, and the difference is the runner's load:

| Run | Vitest start → end | Component tests job | `slow-tests:` line |
| --- | --- | --- | --- |
| 46524254177 (commit `54573d6d9`, pull request still a draft for the lanes) | 22:10:24 → 22:18:35 (8 min 11 s) | 8m43s, green | `5052 tests timed, 0 over half of their timeout, 0 of the over allowed` |
| 46526045270 (commit `c66c3370b`) | 22:20:29 → 22:33:38 (13 min 9 s) | 13m22s, red | `5052 tests timed, 12 over half of their timeout, 0 of the over allowed` |

Ruling 2: "CI's runner is the judge, and a red there names its test." The 12, as CI printed them (milliseconds of the timeout each runs under, and where the script read that timeout):

| Test (file) | ms of timeout | Timeout read from |
| --- | --- | --- |
| `scripts/doors/check-doors.test.ts` DOORS-6 | 10397 of 20000 | its own call |
| `scripts/conformance/migration-reader.test.ts` MGR-7 | 3790 of 5000 | configured |
| `scripts/conformance/refusal-readers.test.ts` CFRR-7 | 3425 of 5000 | configured |
| `scripts/conformance/migration-reader.test.ts` MGR-6 | 3400 of 5000 | configured |
| `scripts/conformance/refusal-readers.test.ts` CFRR-3 | 3397 of 5000 | configured |
| `scripts/conformance/refusal-readers.test.ts` CFRR-10 | 3352 of 5000 | configured |
| `src/features/admin-listings/staff-edit-states.test.tsx` UFA-21 | 3159 of 5000 | configured |
| `scripts/conformance/lanes.test.ts` CF-LANES-4 | 3137 of 5000 | configured |
| `src/test/void-reader-calls.census.test.ts` VDC-1 | 2845 of 5000 | configured |
| `src/routes/sitemap.test.ts` SMP-10 | 2743 of 5000 | configured |
| `scripts/conformance/error-reports.test.ts` ERCE-4 | 2673 of 5000 | configured |
| `src/features/admin-monetisation/monetisation-page-states.test.tsx` UFA-71 | 2607 of 5000 | configured |

None of these files is in my scope, and none is one of the two files ruling 2 point 3 added. On this computer the same check measured 0 over at `--maxWorkers=2` and `--maxWorkers=3` (five runs, the last on the final tree: 0 of 5029; the nearest was 2429 ms of 5000). The 12 above are whole-tree census tests (they read every file of `src/`, `scripts/` or the migrations) plus three component tests; they grow with the runner's speed, which is the effect the check was built to catch — and UFA-71 is the test that started INC-1394.

## The question

The check as ruled cannot be both "fails on a test near its timeout" and "green on the same tree twice": the verdict follows the runner. Which of these:

A. Allowlist the 12 (`key | reason | until`, at most 45 days), as ruling 2 says for tests outside the scope. More than ten is a STOP, so this needs your ruling. The list is then stable for these tests, but a slower runner than run B will name others; the next red is the next test.

B. Fix the cause in each file: a census test that reads the tree declares `TREE_SCAN_MS` as its timeout, as 91 test files already do (and DOORS-6 a larger one than its 20 s); the three component tests (UFA-21, UFA-71 and SMP-10) are fixed at what makes them slow or given a named timeout. That is 12 files outside my scope (a timeout raised with its cause named, no assertion changes); say so in a ruling that adds them. I recommend this one: it is the brief's own aim (a timeout that fits the test), it is what ruling 2 did for the two process tests, and it needs no list. My local runs cannot reproduce run B, so the check will be proven only by CI's next runs; a still slower runner may name further tests, and I would stop again with its list.

C. Change the limit (half of the timeout) or make the step report instead of fail (`::warning`) until a few runs have shown the spread. Your decision; the brief says the step fails a test past half.

D. Something else.

Until you rule, `Component tests` is red on the pull request (it is 1 of 1 failing checks); nothing else is. I have not re-run it (class (e), not (b) or (d): a re-run would only hide the load effect).

## Other things since the push

- The first run of this pull request (commit `54573d6d9`, run 46524254177, `SUCCESS`) skipped the browser lanes and the bundle budget: `gh pr ready` ran four seconds after the push and that run read the pull request as a draft (`DEC-365 lanes: skipped: draft pull request`). The report commit's run is the one that ran them; all passed. Say if the order of my push and `gh pr ready` should change in the protocol.
- The pull request is marked ready (it was a draft until the first push of part B); I have not set it back to draft.
