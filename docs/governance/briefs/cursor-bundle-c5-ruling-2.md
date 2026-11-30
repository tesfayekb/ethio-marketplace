RULING — cursor-bundle-c5, stop 2: the timeout is read per test, named constants included; two process tests declare theirs; continue. Base: cursor/bundle-c5 de8ecdc1e

1. THE CAUSE OF THE LIST (my ruling 1's design, corrected). Most tests in your list do declare a timeout, by a named constant rather than a number. `TREE_SCAN_MS` is 30 000 ms (`TREE_SCAN_MS` at `scripts/conformance/kit.ts:5`); it is the third argument in 91 test files under `src/` and `scripts/`, among them `language-records.test.ts:54`, `switch-doors.test.ts:161` (`TREE_SCAN_MS * 2`) and RT-23's own `TREE_SCAN_MS * 2` at `src/server/route.test.ts:804`. Ruling 1's "the largest number in the file" read none of them, so each was judged against 5000 ms. Option A is not taken: the class (a test whose duration nears the timeout it runs under) is not only in `src/` (point 3 below), and the brief judges the whole component-test job.

2. THE TIMEOUT A TEST RUNS UNDER (replaces ruling 1, point 3's first two sentences). The script reads each test's own declared timeout from the `it`/`test` call that the report's title names. That is the call whose title literal equals the report's last title segment. If more than one call has that title, or the title is built and not a literal, the file's largest declared timeout stands; the script's first lines state this.
   - The value is the call's third argument, or `{ timeout }` in its options.
   - It is evaluated when it is a numeric literal (with `_` separators), an identifier bound to one in the file or exported by `scripts/conformance/kit.ts`, or a product or sum of these. Anything else is a finding, never a guess.
   - A `describe(…, { timeout })` around the test, then `vi.setConfig({ testTimeout })` in the file, then `vitest.config.ts`'s `testTimeout`, then vitest's 5000 ms default apply in that order when the call declares none.
   - A `timeout:` inside a process call's options (`spawnSync`, `execSync`) is a process deadline, not the test's.
   - Your test gains a planted named-constant case and a planted product case.

3. THE TWO PROCESS TESTS, fixed at their cause (added to SCOPE by this ruling, with their own files' tests passing). These are the real case of INC-1394's class in your run 2: each runs processes whose own deadline is longer than the 5000 ms default the test runs under.
   - `scripts/conformance/lovable-next.test.ts` CF-LVB-16 (`:276`, its process deadline `timeout: 30_000` at `:254`).
   - `scripts/ci/install-browser-deps.test.ts` IBD-1 (`:378`, its process deadline `timeout: 20_000` at `:162`).
   - Each declares a test timeout of its own, as its third argument, at least the sum of the process deadlines its body can reach. Add a one-line comment naming that cause (G38: a timeout raised with its cause named).
   - No assertion changes.

4. THEN. Re-measure on the final tree with `--maxWorkers=3`, and paste the list over the limit.
   - A test over its limit whose file is in scope is fixed at its cause.
   - Any other test gets a `scripts/conformance/slow-tests-allowlist.txt` (new; read by `scripts/ci/slow-tests.test.ts` (new) and the CI step) line, as ruling 1 says.
   - More than ten is still a STOP.
   - Run 2's heavy-load numbers are reported in §13, not allowlisted: CI's runner is the judge, and a red there names its test.
   Then commit Part B, wire the step and `wired.test.ts` as your stop report states, probe `turn-checks.ts`'s second `--` (its change is in scope by ruling 1, point 4) and run STEPS 4 to 6.

5. §13 also carries: `staff-edit-states.test.tsx` UFA-21 (2576 ms in run 2) and the whole-tree censuses' growth with load (CF-LANG-1 at 17 151 ms beside ten workers), each as a finding with its numbers.

RULES NO CODE: a design ruling; the executor writes the code and its tests, and CI judges.

CHECKED (supervisor, lane de8ecdc1e): `TREE_SCAN_MS = 30_000 at scripts/conformance/kit.ts:5; 91 test files carry it (rg -l "^\s*(it|test)\(" src scripts --glob '*.test.*' | xargs rg -l TREE_SCAN_MS | wc -l); language-records.test.ts:54, switch-doors.test.ts:161 and route.test.ts:804 read; CF-LVB-16 at lovable-next.test.ts:276 with its process deadline at :254; IBD-1 at install-browser-deps.test.ts:378 with its process deadline at :162`
