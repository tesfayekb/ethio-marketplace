RULING — cursor-bundle-c5, stop 1: continue; the types patch; Part B's two questions. Base: cursor/bundle-c5 db1a1b0bf

1. STAGING. Applied on ethio-staging by the operator's paste (30 Nov 15:50 New York) from commit 6e6d8fb4d (file sha256 b463f510568656ff5b0ff97aa0306e42aa76e69f180ec8dc0812954db1bbf0ac). Read back by the supervisor: mark 20261130180000 present (newest); `admin_listing_photos(uuid)` body md5 0a86cdcd330f02840e1c17b5da58746d; result `TABLE(id uuid, display_order integer, paths jsonb, storage_path text, unscreened boolean, warning jsonb, review jsonb, width integer, height integer)`; definer, stable, `search_path=public`; anon no, authenticated yes, service_role yes; scratch rows 0. Part A is accepted as reported.

2. THE TYPES PATCH. `cursor-bundle-c5-types.patch` in this folder (sha256 4dcb0cce18adbf514b2fe4c4fe5e7e6d541d67fe3e85488bcd6566fe22b149ab): the `admin_listing_photos` entry of `src/integrations/supabase/types.ts` gains `height: number` and `width: number`, copied from the generator's output on ethio-staging after the apply. `git apply` it, check the sha256 first, commit as STEP 3 says.

3. PART B, THE TIMEOUT A TEST RUNS UNDER (your question 1). The limit stays half of the timeout the test runs under. The report carries no timeout, so the script reads it from the test file. The timeout a file declares is the largest number among: the third argument of `it`/`test`, a `{ timeout: N }` options object on `it`/`test`/`describe`, and `vi.setConfig({ testTimeout: N })`. It applies to every test in that file (a deliberate simplification, stated in the script's first lines). A file that declares none takes `vitest.config.ts`'s `testTimeout`, else vitest's default of 5000 ms, a named constant citing vitest's documentation. Measure first, on the whole component suite with the JSON reporter, and list every test over its limit with its milliseconds in §13.
   - A test over its limit whose file is in this scope is fixed at its cause.
   - Any other test over its limit gets a line in `scripts/conformance/slow-tests-allowlist.txt` (new; added to SCOPE by this ruling; read by `scripts/ci/slow-tests.test.ts` (new) and the CI step), read through `kit.ts`'s allowlist reader (K1). The line reads `<file> > <title> | <its milliseconds and limit> | <date at most 45 days ahead>`. A line is stale only when its test no longer exists in the report, never because a run happened to come in under the limit.
   - More than ten tests over their limits is a STOP: send the list, because the design changes at that scale.

4. PART B, THE STEP'S COMMAND (your question 2). Decide and name it under Departures. The CI step is the one that must write the report. `scripts/ci/turn-checks.ts`'s local run keeps its bound (`LOCAL_UNIT_BOUND`) and passes. If a change to turn-checks is needed, it is in scope, with its own test passing.

5. The draft folder `/tmp/ethio-scratch/cursor-bundle-c5/` sits outside the repository. Rule 50 forbids removing it, so leave it; the operator removes it.

Then STEP 3 → STEP 6 as the brief says.

CHECKED (supervisor, lane db1a1b0bf): `staging read-back: mark 20261130180000, md5 0a86cdcd330f02840e1c17b5da58746d, 9-column result, grants anon false / authenticated true / service_role true, scratch rows 0; types patch from the staging generator, git apply --check clean on 6e6d8fb4d's tree; kit.ts readAllowlist at scripts/conformance/kit.ts:138; LOCAL_UNIT_BOUND at scripts/ci/turn-checks.ts:238`
