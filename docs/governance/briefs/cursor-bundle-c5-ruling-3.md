RULING — cursor-bundle-c5, stop 3: the check fails a test near its timeout and warns on a slow one; the tree-reading tests declare their timeout; continue. Base: cursor/bundle-c5 155f63354

1. THE LIMIT, CORRECTED BY YOUR MEASUREMENT (DEC-535). One tree gave two verdicts: run 46524254177 named none over half, and run 46526045270 named twelve, with vitest taking 13 min 9 s against 8 min 11 s. A wall-clock gate at half of a timeout follows the runner, so it cannot be a gate. The brief's "half" was my number with no measurement behind it. Two limits replace it:
   - FAIL_FRACTION = 0.8. A test whose time is more than eight tenths of the timeout it runs under FAILS the step. That is the test INC-1394 names: one that passes only because it finished just inside its timeout.
   - WARN_FRACTION = 0.5. A test past half and not past eight tenths is REPORTED and does not fail: one `::warning` line each (file, name, milliseconds, timeout) and one summary line with the count.
   - The script's first lines state both numbers and name the two runs that set them.
   - The allowlist is read for tests past the FAIL limit only.
   - The step's name and comment in `.github/workflows/ci.yml`, the `ci-guards.md` entry and the tests follow. CF-SLOW gains a planted result in the warn band (the step passes and prints its warning) beside the one past the fail limit (the step fails) and the one under both.
2. THE TREE-READING TESTS DECLARE THEIR TIMEOUT (your option B, for the tests whose cause is a timeout smaller than their work). Added to SCOPE by this ruling, each with its own file's tests passing; no assertion changes:
   - `scripts/conformance/migration-reader.test.ts` (MGR-6, MGR-7), `scripts/conformance/refusal-readers.test.ts` (CFRR-3, CFRR-7, CFRR-10), `scripts/conformance/lanes.test.ts` (CF-LANES-4), `scripts/conformance/error-reports.test.ts` (ERCE-4) and `src/test/void-reader-calls.census.test.ts` (VDC-1): each named test that reads the tree declares `TREE_SCAN_MS` as its third argument, as 91 test files do, with a one-line comment naming which tree it reads (G38: a timeout raised with its cause named).
   - `scripts/doors/check-doors.test.ts` DOORS-6: `TREE_SCAN_MS * 2` in place of its own number, the form RT-23 uses.
   - A test of these that does not read the tree is left as it is and named in §13 with what makes it slow.
3. THE THREE THAT ARE NOT TREE READERS stay unchanged and go in §13 with their measured milliseconds from run 46526045270, for Lovable's next turn (K2): `src/features/admin-listings/staff-edit-states.test.tsx` UFA-21, `src/features/admin-monetisation/monetisation-page-states.test.tsx` UFA-71 and `src/routes/sitemap.test.ts` SMP-10. Under point 1 each is a warning, not a failure.
4. THE STOP RULE NOW: more than ten tests past the FAIL limit is a STOP. A warning is never a stop.
5. YOUR OTHER POINTS.
   - `gh pr ready` goes BEFORE the final push from now on, so the judged run is the code commit's own and runs every lane. For this turn nothing changes: your next push is a code push and the pull request is ready.
   - `CF-BRIEF-10` on the brief's line 84 is mine: my CHECKED line was put in after my check ran. Leave the brief byte for byte; name the finding under §12 Limits as the supervisor's.
   - `actionlint` on this computer: named under Limits; CI judges.
   - CF-LVB-16's five step deadlines of 30 s each are right as you set them.
6. THEN: `bun run checks` on the final tree, the self-review, ONE push, the report's CI line from that push's completed run. §14 Records carries: "DEC-535 — the slow-test check fails past 0.8 of a test's timeout and warns past 0.5 (runs 46524254177 and 46526045270: one tree, none and twelve past half)".

RULES NO CODE: a design ruling (two limits, the tests that declare a timeout); the executor writes the code and its tests, and CI judges.

CHECKED (supervisor, lane 155f63354): `run 46524254177 SUCCESS on 54573d6d9 and run 46526045270 FAILURE on c66c3370b read by gh (the one failed job: Component tests); LIMIT_FRACTION = 0.5 at scripts/ci/slow-tests.ts:47 on 155f63354; the twelve tests and their milliseconds read in docs/governance/reports/cursor-bundle-c5.stop-3.md; TREE_SCAN_MS at scripts/conformance/kit.ts:5; CF-BRIEF-10 reproduced on the brief as sent`
