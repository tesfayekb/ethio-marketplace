RULING — cursor-s5-b, stop 1: the three files read back on ethio-staging; continue with the types patch, then patch 2. Base: cursor/s5-b f1e24fb60d05bc01236af8ad844e74027316be0c

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs every push from here: `bun run checks` whole before the first push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; a red whose cause is in a migration is a STOP; no retry, planted row or raised timeout in place of a named cause.

READ BY THE SUPERVISOR before this ruling, on ethio-staging after the operator's paste: the marks 20261226120000, 20261226120100 and 20261226120200 by their own values; the 27 function bodies' `md5(replace(prosrc, chr(13), ''))`, all equal to the report's table; none of them executable by a browser role; the nine new tables closed (row security on, no read for anon); the old index gone; the job `search-terms` registered every 1800 seconds; scratch rows at zero.

DECISIONS
1. Continue: STEPS 4 to 7 as the brief says, with the decisions below.
2. The types patch: the package's `cursor-s5-b-types.patch` (sha256 18eb7085bbefb603cbc4e7aa0ec29a5710177ad4dd8e32cc2bd30c8da9541d26), built by script from ethio-staging after the apply; it adds the new tables and functions and changes no other line. Applied at STEP 4 by `git apply` as its own commit, before `c5b-2-search.patch`. It changes `src/integrations/supabase/types.ts` only. Tests that name that file read its path, not its entries: `scripts/ci/lovable-branch-guard.test.ts`, `scripts/conformance/executor-hooks.test.ts`, `scripts/conformance/mail-sender.ts` with `scripts/conformance/mail-sender.test.ts`, `scripts/conformance/type-casts.test.ts` and `src/server/ai/gateway.census.test.ts` (cited only); all passed with the patch applied (CENSUS RUN below).
3. The slow test NCP-1 (`src/features/admin-notices/notice-control-page-states.test.tsx`): INC-1944, Stage 3's, filed. You were right not to touch it. If the final push's component job is red again in the step "Slow component tests" alone, on that file alone, name it under Limits with its milliseconds, push nothing for it, and end the turn with the report: the supervisor rules it there.
4. The search's quality lines: quoted in the final report from the smoke lane of the final push's own CI run, which the preflight no longer stops. If that lane does not print them, say so; do not open db:proof's log.
5. The review's three MINOR points stay as they are: the files are landed on ethio-staging and are not edited. The branch name `cursor/s5-b` is accepted. The `usedQuery` finding goes to lane L5B.

THE BASE'S RUN: CI run 51815582977 on f1e24fb60 failed two jobs of its 21: "E2E preflight (migration parity, staging)", STAGING BEHIND for the three files (class a, closed by the apply), and "Component tests", every test passing and its last step refusing NCP-1's 4184 ms (decision 3). Neither needs a re-run.

CENSUS RUN: on f1e24fb60 with the types patch and patch 2 applied: `bun run typecheck` exit 0; `bunx vitest run scripts/conformance` with the five tests above and the search and feed route tests: "Test Files  176 passed (176)", "Tests  950 passed (950)".

RULES NO CODE: this ruling decides the stop's questions; the code of STEPS 4 to 7 is the brief's two patches, unchanged, and CI on the pull request judges with the supervisor's verification at the final report.

NUMBERS: DEC-945 (the brief's) and DEC-947 (25 Dec: the search goes before the currency filter, so the dial, the job's name and its one word travel with this lane). INC-1944 as the slow-test decision names it. The lane writes none into a shared ledger (DEC-346); its Records section carries the lines, with the register row unnumbered.

CHECKED: the staging read-back by execute_sql; `tools/types-patch.py` printed additions alone against ethio-staging's types, ending "types-patch: 22 entries changed"; the types patch and then `c5b-2-search.patch` apply on f1e24fb60 by `git apply`; every file this ruling cites read at f1e24fb60; no repository file is changed by this ruling.
