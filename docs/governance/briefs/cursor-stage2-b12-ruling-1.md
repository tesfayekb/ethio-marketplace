RULING — cursor-stage2-b12, stop 1: the file as written, your eight questions answered, two items added; finish the task in this chat. Base: cursor/stage2-b12 f5bf78fed

**MODEL — the same chat (DEC-628 E): go on in it after "continue".**

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-b12-ruling-1.md` (new; scripted copy, saved bare). FLAGS (the task's, unchanged): no-package-change, no-agents-change, no-new-string.

DECISIONS ONLY (DEC-628 A): I answer with decisions and the exact text below; you build, run the brief's gate, and CI judges the one push.

CI: run 49023952652 of the stop's push (f5bf78fed) ended failure with one red job, E2E preflight (migration parity, staging): STAGING BEHIND for this file, expected until the staging apply (class a). The jobs it gates (E2E lanes, the first-paint budget, promote) were skipped; every other job passed (gate/job-read.py).

1. QUESTION 1 — the file as written: one `DROP FUNCTION public.screening_test_claim(integer, text)` and the three-argument `CREATE` in the same file, no CASCADE, no second function. DEC-628 B covers a stop with no DROP; this file holds one, so it is applied on ethio-staging by the operator's paste from its link (DEC-384), and I read it back. Wait for "continue".

2. QUESTION 2 — your reading is right: the seed turns on `screening_first`, `screening_second` and `ad_translation`; `screening_test_first` and `screening_test_second` stay off, as the seed's proof asserts.

3. QUESTION 3 — build INC-1586, INC-1587 and INC-1588 after "continue", from this text (my brief named them without it):
   - INC-1586 — a scratch market that fails removal holds one of its worker's five codes until the three-hour sweep, so two failed local runs of a test that makes two markets exhaust the worker's pool. Cause: a code is free only when no `countries` row holds it, and nothing frees a failed removal's row before the setup's three-hour sweep (the maker's "is taken" refusal in `e2e/helpers/countries.ts`). Fix: the scratch-market maker first reaps its own slot's stale scratch markets (rows of the scratch form older than the running test's start) before it refuses. Prevention: a unit test of the maker's reap-before-refuse plan beside `e2e/helpers/countries.ts`.
   - INC-1587 — the browser lanes' measured spread is over DEC-375 (b)'s limit (b9's run: mean 538 s, largest 699 s, lane 1). Cause: HYPOTHESIS until your census reads where the lanes' weights live — they were set before b8's and b9's spec files joined their areas. Fix: re-weigh the lanes from the newest measured times by the repository's own weighing step, in one change. Prevention: a unit test under `scripts/` that the committed weights' predicted spread is within DEC-375 (b)'s limit. The reporter's spread line stays non-gating (making it gate is a harness decision, not this lane's).
   - INC-1588 — three K2 siblings in b9's test files. Fix: PLT-3's malformed codes (the `for (const code of` at `e2e/ad-translation-counts.spec.ts:237`) drawn from the scratch generator; the local `fingerprintOf` (`e2e/ad-translation-jobs.spec.ts:124`) replaced by the helper's; `reapScreening` and `reapTargets` (lines 89 and 90 of `e2e/ad-translation-jobs.spec.ts`) chained so the second runs when the first throws. Prevention: decide and name it under Departures — the census of code-shaped literals in `e2e/` spec files under `scripts/conformance/` if it exists, else one line saying none exists and which lane owns it.

4. QUESTIONS 4 and 5 — departures accepted. INC-1459 waits for its own package turn. INC-1533 and INC-1512's rule 20 sentence wait for the next Cursor rules turn.

5. QUESTIONS 6, 7 and 8 — accepted as you built them: PLT-7 proves the read side, `badValue:set` through `door_refuse`, and one file (the door and its proof are one concern; b9's and b10's files are the precedent).

6. ADDED — INC-1315's server line. In `src/server.ts`, lines 41 to 43 become one statement:
   `const stack = (errorStack(error) ?? "").split("\n").slice(1, 4).join("\n");`
   and line 5 becomes `import { errorStack, errorText } from "@/lib/error-text";`. In `src/lib/error-stack.census.test.ts`, remove the `src/server.ts` exception (lines 16 to 20). ESC-1 then proves no exception is stale.

7. ADDED — your finding F1, the same class as SPT-5: SPT-1 (`e2e/screening-test-sets.spec.ts:124`) also passes its own set to `runTestWorkerUntil` (which hands it to `runTestWorker`) and leaves `@global-state` with SPT-5.

8. Your findings F2 to F6 do not join this lane (card A6). F2 is INC-1595, on the before-launch list; F3 and F5 are dated allowlist lines already; F4 is CI's to judge; F6 is my step with the operator.

CALLERS: `runTestWorkerUntil` — `e2e/screening-test-sets.spec.ts` (SPT-1, SPT-5); `runTestWorker` — `e2e/helpers/screening-judge.ts:148` alone; `reapTargets` — `e2e/ad-translation-counts.spec.ts`, `e2e/ad-translation-jobs.spec.ts`; `reapScreening` — eleven spec files, among them `e2e/ad-translation-jobs.spec.ts` and `e2e/screening-test-sets.spec.ts` (`git grep -l` at f5bf78fed). Item 3's chain changes only how lines 89 and 90 of `e2e/ad-translation-jobs.spec.ts` follow each other; neither helper's default changes.

OWED RUN: the specs that import `e2e/helpers/countries.ts` directly or through another helper (item 3, INC-1586); the maker's reap-before-refuse unit test runs at step 6, and CI's lanes run every one of them. The specs that import `e2e/helpers/screening-judge.ts` (item 7): `e2e/screening-judge.spec.ts` and `e2e/screening-test-sets.spec.ts`, run whole at step 5, both projects, retries 0. Their number, the closure of `countries.ts`'s importers: COUNT: 76 := rg -l -e 'helpers/ad-page"' -e 'helpers/ad-translation"' -e 'helpers/countries"' -e 'helpers/crawl-fixtures"' -e 'helpers/failure-crawl-tests"' -e 'helpers/locations"' -e 'helpers/notice-paths"' -e 'helpers/screening-judge"' -e 'helpers/screening-moves"' -e 'helpers/screening-paths"' -e 'helpers/screening-test-sets"' e2e --glob '*.spec.ts' | wc -l

GATE REACH: SJA-13, SST-12 and PLT-7, each gate opened by the lane seed, as your stop report's gate-reach line says — the seed opens `second.pass_mark`'s band to [0, 1] and the three switches, and each test reads the seeded state through `laneSeeded()`; they skip on ethio-staging, so their asked outcomes are proven by CI's temporary backends alone. SPT-1 and SPT-5 judge by the harness' scripted judges, which no switch gates.

GUARDS (countries): item 3's reap removes stale scratch markets through the existing market remover, so `scripts/conformance/scratch-market-removal.ts` judges it; `scripts/conformance/door-args.test.ts`, `scripts/doors/permission-register.test.ts` and `scripts/feed-bench.test.ts` read the table and no door or permission changes. The step-6 gate runs all four.

SEEDED GATES: as the brief and your stop report — the lane seed opens `second.pass_mark`'s band and the three switches on a temporary backend alone; items 6 and 7 read no dial or switch.

9. THEN step 4 (the types patch: `p_set?: string` on `screening_test_claim`'s `Args`), step 5, step 6's gate and the one push, and step 7's report. Its Records section carries this line word for word:
   - "INC-1595 OPEN (cursor-stage2-b12 stop 1, finding F2; owner: the before-launch list): ASF-5 (e2e/admin-services.spec.ts:1513) presses the emergency stop through its screen, which CF-HELPERS-19 does not see because it judges a call of the stop door by name."

CHECKED (cursor, base f5bf78fed): the stop report `docs/governance/reports/cursor-stage2-b12.stop-1.md` read whole at f5bf78fed; the migration file read whole (sha256 43b6c3d7ec080aa901e3aa314c07eb8a0fa33e3fe94f765ae678281885a28f42), its body diffed against `20261210064700`'s: the five named changes and no other line; its proof's writes are scratch rows, two parked singleton rows (DEC-350) and a sentinel rollback; on ethio-staging and ethio-prod the live `screening_test_claim(integer,text)` has md5 dea8be05786443d08de043b59ebc7153, definer, volatile, `search_path=public`, and neither holds mark 20261212220000; lines 1 to 44 of `src/server.ts`, lines 15 to 20 of `src/lib/error-stack.census.test.ts` and lines 65 to 73 of `src/lib/error-text.ts` at f5bf78fed; `git grep INC-1595` at f5bf78fed: no line. Not run: the tests and the gate, by DEC-628 A (your gate and CI judge the one push).
