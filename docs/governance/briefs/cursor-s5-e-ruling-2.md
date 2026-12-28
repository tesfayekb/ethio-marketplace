RULING — cursor-s5-e, stop 2: staging holds the three files; one small correction of the exchange rates rides in this lane's last push. Base: cursor/s5-e 5ebd072937f13eaf2746be4b7ea528f71b8c8795

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs this push: `bun run checks` whole before it; at most one fix push after a red; a test that existed at the base is not edited to turn it green; no retry, planted row or raised timeout in place of a named cause.

FLAGS: the brief's stand; none is added.

continue

PREVENTION
- CAUSE (INC-2029; class: a route that drops a field its reader needs, and a test that plants what the server leaves out): `fx_table` answers the reference currency beside the rates and keeps no row for it; `src/routes/api/rates.ts` sent the day and the rates alone, so the ad page found no rate for that currency and said "No rate for this currency today" for every pair that holds it. APW-1 adds the market's rate to the answer in the browser, so it could not see this. FIX: the route writes the reference currency into the rates at 1, so every reader of `/api/rates` is right with no change of its own. PREVENTION: the route's own unit test reads that rate in the answer, and APW-3 (new) prices an ad in the reference currency and adds no rate for it.

DECISIONS
1. Your stop report is right in full. ethio-staging was read back: marks 20261229120000, 20261229120100 and 20261229120200 stand, the seventeen bodies equal the files, and no scratch row is left.
2. Your new point stands as built: a word other ads use keeps the kind `category`, and those ads are found.
3. `s5e-r2-rates.patch` (sha256 c076d99ea4f2f949075912306a8cc4d44251087c728f3142f11b2f89e7d59a9d) changes four files: `src/routes/api/rates.ts`, `src/routes/api/feed.readers.test.ts`, `e2e/exchange-rates.spec.ts` and the route's row in `docs/features/routes.md`. The lane grows by these four on the operator's word of 27 Dec, 23:24 New York. One expectation of the route's unit test follows the route's answer: it was seen failing on the old route.

STEPS
1. `git fetch origin`; the branch stands at the Base. Save this ruling as `docs/governance/briefs/cursor-s5-e-ruling-2.md` (new) by the scripted copy.
2. `git apply --check s5e-r2-rates.patch`, then `git apply s5e-r2-rates.patch`, one commit. A hunk that does not apply is a STOP with the refused hunk.
3. The brief's STEP 4, with APW-1, APW-2 and APW-3 beside its ids, both projects, retries 0. APW-3 was written and typechecked by the supervisor, not run: a defect in the test itself is yours to fix, without loosening what it asserts.
4. The OWED RUN, as written, and `e2e/exchange-rates.spec.ts` whole, both projects, retries 0.
5. The brief's STEP 5, one push.

SEEDED GATES: none. APW-3 prices its own scratch seller's ad, writes no rate, and changes no switch, dial or real row; a test database holds no rate for the viewing market's currency, so `serveRates` adds that one, as it does for APW-1, and never the reference's.

STOP REDS on the last push: none is expected; the staging preflight is green now.

THE BASE'S RUN: CI run 52217593282 on the Base ended failure in one job, `E2E preflight (migration parity, staging)`, which waited for the three files. They are applied now, and the last push is judged by its own run.

OPEN PULL REQUESTS: #280 (`lovable/next`, lane L5B4) is open into dev beside #279. The two share `e2e/search.spec.ts`, in different tests, and the trial merge is clean. This ruling's four files are in neither.

READERS of `src/routes/api/rates.ts`, each read, none changed: `src/features/feed/find-reads.ts` (its reader in the browser; the answer keeps its shape), `src/features/feed/find-reads.test.ts` (its own planted answers), `src/features/feed/find-names.census.test.ts` (who may write the path), `e2e/find-bar.spec.ts` (that a plain list never asks it), `scripts/e2e-select.ts` (which browser tests its change runs), `src/features/permissions/door-permissions.generated.ts` and `src/routeTree.gen.ts` (generated; the path and its method stay).

NUMBERS: INC-2029, assigned here, in the report's Records with this ruling's decisions. The lane writes none into a shared ledger (DEC-346).

EVERY MARKET: no currency is named in the code: the reference is the one the database answers, and APW-3 reads it there. A visitor in Kenya, Nigeria, South Africa or the United States gets the approximate price in that market's own currency.

Also read by the supervisor: The fault was met by a press on the published site, on a birr ad seen from the United States, and the route's published answer was read: it holds no rate for the reference currency. Not run here: the browser tests.

CHECKED (cursor, base 5ebd07293, head 5ebd07293+edits): `544 test files run, Tests  3777 passed (3777);bun run checks --no-tests: checks: 38 PASS · 0 FAIL · 32 NOT RUN · 757s · --no-test;Semgrep OK (pinned 1.179.0, 3 changed files, no ERROR)`
