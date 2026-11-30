STOP — cursor-bundle-c5 part B: more than ten tests run over half of their timeout (ruling 1, point 3: "send the list")
DONE: part A (accepted by ruling 1); STEP 3's types patch (`git apply`, sha256 `4dcb0cce18adbf514b2fe4c4fe5e7e6d541d67fe3e85488bcd6566fe22b149ab` checked first, `bun run typecheck` green, commit `f19bf5ffa`); the ruling saved (`docs/governance/briefs/cursor-bundle-c5-ruling-1.md`, sha256 `cd5d9c393db10673c15ce55b31e88b86e70f340935a823a7c4f05adc0ac7e796`, commit `2f525f57c`); part B's script, its test and the measurement, built and measured but NOT committed (below)
LEFT: part B (the commit, `.github/workflows/ci.yml`'s step, `scripts/conformance/wired.test.ts`, the allowlist), steps 4–6
CI: not yet run on this branch (draft pull request https://github.com/tesfayekb/ethio-marketplace/pull/149; its last pushed commit is `db1a1b0bf`, the migration stop report). Dev's newest completed run is still the one the first stop quoted (`85ae103e5`, SUCCESS); not re-read as the base's.
FILES (`git diff --name-only 349289c82`):
docs/governance/briefs/cursor-bundle-c5-ruling-1.md
docs/governance/briefs/cursor-bundle-c5.md
docs/governance/reports/cursor-bundle-c5.stop-1.md
docs/governance/reports/cursor-bundle-c5.stop-2.md
roadmap.md
src/integrations/supabase/types.ts
supabase/migrations/20261130162100_c4197d5c-0eaf-4279-a5cc-ee9b358b39d7.sql

## What stops the turn

Ruling 1 says: "More than ten tests over their limits is a STOP: send the list, because the design changes at that scale." I built the check as ruled (the timeout read from the test file, the allowlist through `kit.ts`) and measured the whole component suite three ways, each run on this computer (Docker's proof stack was up beside it, so every duration carries that load) with vitest's own `--reporter=json`. The tests over half of their timeout, by the same script that CI would run (no allowlist yet):

| run | workers | tests timed | over their limit |
| --- | --- | --- | --- |
| 1 | `--maxWorkers=2` (the local bound, `LOCAL_UNIT_BOUND`) | 5022 | 8 |
| 2 | vitest's default on this computer (11 cores) | 5022 | 42 |
| 3 | `--maxWorkers=3` (an estimate of ubuntu-24.04's 4 vCPU default; CI's real number is not measured) | 5022 | 11 |

Run 3, the nearest to CI, over 2500 ms (milliseconds as measured; the limit is 2500 ms for each: none of these files declares a timeout of its own, so each is judged against the configured 5000 ms):

```
7530  scripts/conformance/language-records.test.ts > … CF-LANG-1 no file under src/ (provider.tsx excepted) or e2e/ writes a language record
5786  scripts/conformance/switch-doors.test.ts > … SWD-1 no switch gates a write it does not name, outside the allowlist
5201  scripts/conformance/switch-doors.test.ts > … SWD-2 the reading finds the switches and regions the tree has (a floor)
4013  src/server/route.test.ts > defineRoute — the one boundary (B4) RT-23 no route answers a refusal whose error is a sentence; a name is read by its type
3638  scripts/conformance/error-reports.test.ts > … ERCE-1 every server reading, crash boundary and notice report in src/ reports as the one reading decides, but the allowlist's
3013  scripts/conformance/markets.test.ts > … CF-MARKETS-1 the tree: the registry is born closed, its functions are granted as designed, no partition is named by literal
2863  scripts/conformance/proof-readers.test.ts > … PRF-1 no DO block of the tree names a STABLE RAISE-ing function inside a WHERE clause
2728  scripts/conformance/script-text.test.ts > … CF-SCRIPT-3 every head script, dangerouslySetInnerHTML, <script>/<style> child and script region of a string under src/ …
2711  scripts/conformance/e2e-helpers.test.ts > … CF-HELPERS-1 → CF-HELPERS-3, CF-HELPERS-5 → CF-HELPERS-15 no spec declares a helper's copy, …
2605  scripts/conformance/lovable-next.test.ts > … CF-LVB-16 an absent branch is left; an ancestor is fast-forwarded; …
2581  scripts/ci/install-browser-deps.test.ts > … IBD-1 a mirror that resolves but serves slowly is dropped for the next, never the last one; …
```

Run 1 (the 8 over at two workers) is that list without `e2e-helpers`, `lovable-next` and `install-browser-deps` (7 under `scripts/conformance/`, 1 under `src/server/`). Run 2 (default workers) names 42: 35 under `scripts/conformance/`, 5 under `scripts/ci/`, 1 under `src/server/` (RT-23, 9794 ms) and 1 under `src/features/admin-listings/` (`staff-edit-states.test.tsx` UFA-21, 2576 ms); the slowest are `language-records` CF-LANG-1 at 17151 ms, `switch-doors` SWD-1 14429 ms and SWD-2 11874 ms, `route.test.ts` RT-23 9794 ms and `error-reports` ERCE-1 9386 ms. Run 3 (the 11): 9 under `scripts/conformance/`, 1 under `scripts/ci/`, 1 under `src/server/`.

What the list shows:

1. Nearly all of them are CENSUSES of the whole tree (a `scripts/conformance/*` law, or `src/server/route.test.ts` RT-23): each reads the tree's source files in one test body. Such a test is not near a timeout in the way INC-1394 was: CF-LANG-1 took 17 151 ms under a 5000 ms timeout in run 2 and PASSED (the body holds the thread; no timer ran). In run 3, 8 of the 11 are censuses; `lovable-next` CF-LVB-16 and `install-browser-deps` IBD-1 start processes (git, a stand-in apt), and `e2e-helpers` CF-HELPERS-1 → 15 is a census. Its duration grows with the machine's load (7.4 s alone, 17 s beside ten workers), not with its distance from a timeout. Half of the timeout is a measure of what INC-1394 was (an asynchronous component test that waits on a timer, UFA-71) but not of these.
2. The only component test (jsdom + Testing Library, the brief's own words) over a limit in any run: `src/features/admin-listings/staff-edit-states.test.tsx` UFA-21 (2576 ms, run 2 only).
3. A real instance of INC-1394's class turned up in run 2: `scripts/conformance/lovable-next.test.ts` CF-LVB-16 failed with "Test timed out in 5000ms" under the default workers' load (run 3 had it at 2605 ms, run 1 under 2500 ms). It is outside Part B's files; it is the finding for §13 (with its line, `lovable-next.test.ts:276`), left for the supervisor's ruling.
4. In run 2, three other tests failed for causes of my draft, none of the tree's: the new test file imported `vitest.config.ts` (its `import.meta.url` is not a file URL under vitest — the script now reads `testTimeout` from the file's text, as it reads the test files'), `briefs.test.ts` CF-BRIEF-20 (the ruling cites `scripts/conformance/slow-tests-allowlist.txt`; a test must name it — the draft's test now does), and `kit.test.ts` CF-KIT-7 (a `readAllowlist` caller hands a variable named as the finding keys — fixed). The draft's own test (7 tests) passes but CF-SLOW-7, which needs ci.yml's step (not edited).

## The design question

With 11 to 42 lines the allowlist is not an exception list but a second census, and the lines would move with the machine's load, so a test that is 2.4 s on one runner is a red on the next. Options (the ruling's point 3 says the design changes at this scale; I do not choose):

A. Judge the component tests only: tests whose file is under `src/` (the brief's own words: "no component test runs near its timeout"); the `scripts/**` laws are the job's other tests and their census bodies are out of the limit's reach (point 1). Over their limit then: `src/server/route.test.ts` RT-23 (run 3: 4013 ms; a census of `src/server/`, which the prefix does not set aside) and, under heavy load, UFA-21 (2576 ms) — two allowlist lines; a census under `src/` could be set aside too by naming `route.test.ts` in the allowlist as one line. The script, its test and the allowlist keep the ruled shape; one more rule (a path prefix, `src/`), stated in the script's first lines.
B. Judge every test but allowlist every one over the limit in the three runs' union (about 45 lines, until at most 45 days ahead). Not recommended: it states a limit CI cannot keep, and the lines are stale only when their test is gone, so a quiet runner hides nothing and a loaded one finds a new line each push.
C. Judge only tests that wait on a timer: not decidable from vitest's report (it carries no flag for it).
D. Raise the limit's fraction above one half (the numbers: run 3's smallest over is 2581 ms, so 0.55 clears the third-run list but not run 2's 42): not recommended, the fraction is the brief's.

I recommend A. If you say `continue` with A, I commit the draft, add the `src/` prefix and its test, wire the step and `wired.test.ts`, write the two allowlist lines from the third run on the final tree, and finish steps 4 to 6.

## The step's command (ruling point 4), already decided

The step: `bun run test:unit -- --reporter=default --reporter=json --outputFile.json="${RUNNER_TEMP:-/tmp}/vitest-report.json"`, then `bun scripts/ci/slow-tests.ts "${RUNNER_TEMP:-/tmp}/vitest-report.json"` as the next step of the same job. Probed on a scratch run: vitest accepts two reporters with `--outputFile.json=`; `bun run <script> --a -- --b` passes `--a -- --b` through (only a leading `--` is dropped). `scripts/ci/turn-checks.ts`'s `localUnitTests` appends ` -- --maxWorkers=2` to a step's text, which would put a second `--` in vitest's arguments; I have not probed vitest's reading of it nor edited turn-checks. If it breaks, the one-line change in `localUnitTests` (the bound goes before an existing `--`) is in scope by the ruling, with its own test; named under Departures then.

## Left on this computer, not in the tree

The draft is in `/tmp/ethio-scratch/cursor-bundle-c5/partB-draft-2/` (the script, its test, the allowlist header, the captured vitest report and the sample's source); the three vitest JSON reports and logs are `full-report.json`, `full-report-2.json`, `full-report-3.json` and `full-run*.log` beside it, and the first draft is in `partB-draft/`. The operator removes them (rule 50).
