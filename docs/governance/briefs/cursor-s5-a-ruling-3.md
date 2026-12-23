RULING — cursor-s5-a, stop 3: contract 13's first patch, rebuilt on the lane; no ceiling moves. Base: cursor/s5-a e09290389ec4fc5562a7a268c9e1cefa518944ee

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs every push from here, as ruling 2 said.

READ BY THE SUPERVISOR before this ruling: the stop report `docs/governance/reports/cursor-s5-a.stop-3.md` at e09290389; `git apply --3way` of the package's first `inc-1903.patch` on a worktree of e09290389 applies all seven files cleanly, the manifest hunk merged against this lane's `badShape` line of `feed_page`; on `dev` 7f5ee8dc2 (#253; read by `git show 7f5ee8dc2:<path>`) `scripts/route-budgets.mjs` and `scripts/check-bundle-size.mjs` set the four ceilings the stop names to 343, 348, 442 and 217, and their DEC-296 lines measure the base 4c9cb1231 itself inside the old ceilings' NEAR band (`/admin/attributes`: base 341.592 KiB local, "in 342's band"); in `.github/workflows/ci.yml` the job `bundle-budget` checks out with `actions/checkout@v5` and no `ref`, so a pull request's budget measures its merge with `dev`.

DECISIONS
1. The second choice: a patch rebuilt on this lane's head. Not `git apply -C1`: one line of context lets a hunk land on a line it was not written for, and then nothing proves where it landed. The package's `inc-1903-lane.patch` is `inc-1903.patch` rebuilt on e09290389, with the same added and removed lines in the same seven files; only the manifest hunk's context is this lane's line. At STEP 4 apply it by `git apply` as its own commit, in place of `inc-1903.patch`, which is not applied. Then `inc-1908.patch` (unchanged) by `git apply` as its own commit, ruling 2's further migration file, and STEPS 5 to 8. A patch that does not apply is still a STOP.
2. First download: no ceiling moves in this lane, and `scripts/route-budgets.mjs` and `scripts/check-bundle-size.mjs` are not edited: `dev` already raised the four ceilings, and an edit here would conflict with #253's lines. The local NEAR notes on this branch are the base's own. STEP 8's first-download section names them as such, and lists this lane's own growth chunk by chunk (DEC-355): `src/lib/reader-failure.ts` (cited only), `src/features/permissions/door-permissions.generated.ts` (cited only) and `src/lib/door-codes.generated.ts` (cited only). If the final push's CI bundle budget, which measures the merge with `dev`, finds a page over or inside the NEAR band of its ceiling, that is a STOP.
3. Stop-2's correction is accepted. The two client modules are the lines this lane's own doors demand (the refusal class of `noRate`, the generated permission rows), named under Departures in the final report.
4. `dev` has moved to 7f5ee8dc2. Do not merge it: rule 00 allows no merge of `dev`, and the trial merge below is clean.

THE NIGHTLY: unchanged from ruling 2: until this lane merges, the Nightly E2E's lint step reads ethio-staging's new lint `filter_rank_on_unfilterable_type`, which dev's `scripts/security-lints-baseline.json` lacks, so that step is red for the window; it is expected and closes with the merge.

READERS scripts/security-lints-baseline.json: unchanged from ruling 2: `scripts/security-lints.ts` reads it and `scripts/security-lints.test.ts` (its SLB-9) holds the same list of lint names; the lane already added `filter_rank_on_unfilterable_type` to both, and this ruling adds no lint.

READERS scripts/security-lints.ts: this ruling does not change the script or its test.

RULES NO CODE: this ruling decides the stop's question and carries one patch the executor applies; the executor writes no code from it.

NUMBERS: none. No INC or DEC is assigned by this ruling.

CHECKED: on a worktree of e09290389 with `inc-1903-lane.patch` then `inc-1908.patch` applied by plain `git apply`, gate/presend.sh: `979 test files run, Tests  7297 passed (7297);bun run checks --no-tests: checks: 37 PASS · 0 FAIL · 32 NOT RUN · 768s · --no-test;Semgrep OK (pinned 1.179.0, 7 changed files, no ERROR)`; `git merge-tree --write-tree` of that tree with `dev` 7f5ee8dc2 clean (tree 140bee037), and on the merge `scripts/route-budgets.test.ts` and `scripts/conformance/budget-band.test.ts` both pass; a build of that merge with `GITHUB_SHA` pinned and `node scripts/check-bundle-size.mjs`: "Bundle budget OK.", entry JS 215.7 / 217 KiB, `/admin/attributes` 341.7 / 343, `/admin/listings` 346.6 / 348, `/admin/listings_/$listingId_/edit` 441.1 / 442; `tools/ceiling-lines.py` on two builds of that merge against a build of `dev` 7f5ee8dc2: no ceiling line needs to move.
