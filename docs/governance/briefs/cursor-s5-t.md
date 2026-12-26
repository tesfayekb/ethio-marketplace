Stage 5, Cursor's lane C5T (DEC-948): a browser test for every control a person presses in Stage 5's screens, and the guard that keeps it so. Base: dev 7c1f3a99802ccfc206337869d82dcf4951d54a10

Stem: `cursor-s5-t` (brief `docs/governance/briefs/cursor-s5-t.md` (new); report `docs/governance/reports/cursor-s5-t.report.md` (new)). Tier B (browser tests, their helpers, one conformance guard; no code a person runs changes). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change. NO STOP (card A5). ONE CHAT for the whole task.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** Nothing is left to design: the tests, the helpers and the guard are in the package as one patch, written by the supervisor. Opus only if a red neither you nor the supervisor can diagnose (DEC-492).

THE PACKAGE: `c5t-browser-tests.patch` (sha256 ddd671bb5b3f86337e0d23226329414479960dd1390b2765fac02bee1615db90). It is applied by `git apply` at STEP 0, never retyped; a hunk that does not apply is a STOP with the refused hunk.

RED LAW: rule 00's THE RED LAW governs every push of this task: `bun run checks` whole before the first push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; no retry, planted row or raised timeout in place of a named cause.

THE SYSTEM (G0)
CONCERN: a control a person presses, and an action that changes data, is proven by a test that presses it in a browser, and a new one cannot join the list without such a test.
MECHANISM: the user-facing list and its reader, `scripts/conformance/user-facing.ts` over `scripts/conformance/user-facing-manifest.txt` (register row 197), which gains the ranges file `scripts/conformance/user-facing-browser.txt` (new); for the tests, the helpers `e2e/helpers/find-scene.ts` (new), `e2e/helpers/currencies.ts` (new) and `e2e/helpers/failing-read.ts` (new) beside the ones the repository has.
CONSUMERS (grep of 7c1f3a998): the rows of the four ranges, `S1.23` to `S1.30`, `S1.33` to `S1.42`, `S2.33` to `S2.36` and `A25.13` to `A25.21`: 27 bypass (component tests alone answer them), `S1.24` uses (FND-11), three only show text (`A25.13`, `A25.14`, `A25.16`).
COVERED HERE: all 27. LEFT: `S1.31` and `S1.32`, whose controls the currency lane L5H replaces with its own browser test FND-13, and `e2e/find.spec.ts`'s own copy of the scene and of the scratch currency: that lane edits the file now, so lane C5C moves it onto the helpers; the rows of the other stages (DEC-948 binds Stage 5's lanes; another lane joins by one line of the ranges file).
CONFORMANCE GUARD: `scripts/conformance/user-facing.test.ts` CF-UF-6 — enumerates every row of the ranges; fails on a planted row a component test alone answers, a stale `shown` line, one of no range, a range that ends at no row, a line of no grammar and an empty scope; no allowlist: a row that only shows text has its own line in the ranges file, with what it shows. Lands in the patch, with the tests.
GUARD BASE RUN: at 7c1f3a998 the rule would name 27 rows; on the patched tree it names none.
EXCEPTIONS: DEC-948's own: a row that only shows text may stay with component tests, by its `shown` line.
FIVE LENSES — security: FXB-2 proves that a reviewer and a staff member who may only look (each scratch role holds `admin_panel:access`, `ADMIN_PANEL_PERMISSION` in `src/routes/admin.tsx` (cited only), beside its own) are refused by the doors and that nothing is written; SRH-1 proves that a text written as a query, a statement or a pattern is read as words. performance: twelve tests in three spec files, two of them new; no page's code changes. failure modes: every failure state of the find bar, the approximate price and the rates table is met in the browser, the failed read held down by a switch, so a reader that asks again by itself is failed too. consistency: one way to make a scratch currency, a list to find things in, and a read that fails. future growth: a lane adds its rows' range in the change that adds the rows; no market, language or currency is an expectation: the market's currency is read from its row, a scratch currency is drawn.
FORWARD-SCAN: lanes L5H, L5B, C5C, L5C, C5K and L5K add rows to the list; each adds its range and its browser tests; L5H may land before or after this task, since the two share no file. REGISTER: row 197 amended — its reader gains `user-facing-browser.txt`, its guard CF-UF-6.

WHAT IS IN THE PATCH

1. `e2e/find-bar.spec.ts` (new): FNB-1 to FNB-7, a group of the find bar's rows each, on the category's own page; `e2e/helpers/find-scene.ts` (new) makes the category, its filters, its place and its ads.
2. `e2e/exchange-rates.spec.ts` (new): APW-1 and APW-2 (the approximate price on an ad's page), FXB-1 and FXB-2 (the staff's rates table, its two dialogs, its refusals); `e2e/helpers/currencies.ts` (new) makes the scratch currency.
3. `e2e/search.spec.ts`: SRH-1. `e2e/helpers/failing-read.ts` (new) holds a read down until the test lets it up.
4. The guard and its ranges file, `docs/features/user-facing-list.md` and one line of `docs/features/ci-guards.md`. The list itself is not edited: each title names its rows by `uf:<row id>`.
5. The lists a new name joins: `scripts/e2e-select.ts` (three areas) and `CODE_WRITERS` in `scripts/conformance/e2e-codes.test.ts` (`destroyCurrency`).

WRITERS: `currencies` — `seedCurrency` and `destroyCurrency` alone, on a user-assigned code; `fx_rates` and `fx_applied` — `fx_store` and `fx_apply` through the helper, for that code alone; `fx_hand_rates` — the two doors, and FXB-1 for its own code as "another person"; `rate_limits` — FNB-4's own address, removed by the scene's cleanup; `attributes` — the scene's own scratch properties, one renamed by FNB-7; `listings` — by `seedListingRow` and `updateListingRow`.

WRITERS: `attributes` — `scripts/feed-bench-market.ts`: writes its own scratch market as today; this task puts no rule on the table.
WRITERS: `currencies` — `scripts/feed-bench-market.ts`: the same.
WRITERS: `listings` — `scripts/feed-bench.ts`: the same.

GUARDS (currencies): `scripts/conformance/e2e-codes.test.ts` — a helper that writes the table from a code it is given joins `CODE_WRITERS`: `destroyCurrency` does, in the patch.

GUARDS (attributes): `scripts/conformance/door-args.test.ts`, `scripts/conformance/migration-guards.test.ts` with `scripts/conformance/migration-guards.ts` and `scripts/doors/permission-register.test.ts` name the table; they read migrations and doors, and this task adds none.

GUARDS (listings): `scripts/conformance/listing-seed.test.ts` (a browser test writes an ad by the seeder alone: these do), `scripts/conformance/e2e-codes.test.ts`, `scripts/admin-tables.test.ts`, `scripts/conformance/briefs.test.ts`, `scripts/conformance/listing-designation.test.ts` with `scripts/conformance/listing-designation.ts`, `scripts/conformance/migration-guards.test.ts` with `scripts/conformance/migration-guards.ts` and `scripts/conformance/migration-reader.ts`, `scripts/conformance/pause-switches.ts`, `scripts/conformance/perm-vocabulary.test.ts`, `scripts/conformance/press.test.ts`, `scripts/conformance/screening-worker.test.ts`, `scripts/search-quality/run.test.ts`, `scripts/doors/check-doors.test.ts` and `scripts/doors/permission-register.test.ts` name the table; no migration, door or column changes here.

SCREEN FEEDS: none — no read door is built or changed.

SEEDED GATES: the dial `findAddress` (`find:address`), opened past its limit by FNB-4 on its own address alone, as FND-10 does; `searchAddress`, far under its limit in SRH-1. No feature switch is read.

GATE REACH: the refusal for too many requests that FNB-4 asks is opened by its own address's counter row, which the scene's cleanup removes; every other new test stays far under each dial. FXB-1 signs in as the pooled super admin (`signInJobSuperAdmin`); FXB-2 signs two leased accounts in by `signInStaff` with scratch roles, the ad's seller being the first of them (J9: two pooled accounts at most).

USER CASES: the 27 rows' own words are the cases; each test's title names its rows.

SCOPE, by area (the patch's own paths, nothing beside them): `e2e/find-bar.spec.ts` (new); `e2e/exchange-rates.spec.ts` (new); `e2e/search.spec.ts`; `e2e/helpers/find-scene.ts` (new); `e2e/helpers/currencies.ts` (new); `e2e/helpers/failing-read.ts` (new); `scripts/conformance/user-facing.ts` with `scripts/conformance/user-facing.test.ts`; `scripts/conformance/user-facing-browser.txt` (new); `scripts/conformance/e2e-codes.test.ts`; `scripts/e2e-select.ts` with `scripts/e2e-select.test.ts`; `docs/features/user-facing-list.md`; `docs/features/ci-guards.md`; the lane records. A mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures.

NOT IN SCOPE: `e2e/find.spec.ts` and `scripts/conformance/user-facing-manifest.txt` (cited only; the currency lane edits both); `src/`; `supabase/`; `.github/`; `.claude/`; `CLAUDE.md`.

THE TURN, IN THIS ORDER
STEP 0 — `git fetch origin`; `git merge-base --is-ancestor 7c1f3a998 origin/dev`: if it fails, the Base is not on dev; STOP before any change and push nothing. `git rev-parse 'origin/dev^{tree}'`: the supervisor built on the tree 7af86b9e56871dd8e2792daae3bcc5307cc6fe32; if dev's differs, paste `git diff --name-only 7af86b9e56871dd8e2792daae3bcc5307cc6fe32 origin/dev` in the census and go on (the patch judges it). On a NEW branch `cursor/s5-t` from origin/dev: `git switch -c cursor/s5-t origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-s5-t.md` (new; scripted copy; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-s5-t.md (Stage 5 lane C5T). Previous: ` + the line as it stands after "The brief in force: ". Remove from `scripts/conformance/briefs-allowlist.txt` every line keyed to a brief other than this one (`scripts/conformance/briefs.test.ts` judges it). Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-t.md --root .` and paste its output in the census. Then `git apply c5t-browser-tests.patch`, as one commit.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the CONSUMERS line, each row marked by the test that answers it after this task.
- definition: a row the rule binds is every row of a range of `scripts/conformance/user-facing-browser.txt` (new).
- tests: `scripts/conformance/user-facing.test.ts`, and the four spec rules of `scripts/conformance/` that judge a file under `e2e/` (size, waits, removal, codes).
- lists: part 5 of the patch, each cited with the test that reads it; `scripts/ci/lane-weights.json` holds measured seconds and is not edited by hand.
- old-file-readers: not applicable — no file or name is moved.
- second-readers: not applicable — no export under `src/` changes.
- chunk-graph: not applicable — no client module changes.
- environments: not applicable — no build option changes.
- mechanisms: the MECHANISM line's files, and every helper the new tests import.
- first-download: not applicable — no file under `src/` changes.
- premises:
  - (1) the ids are new. SOURCE: `git grep -n -E "FNB-[0-9]|APW-[0-9]|FXB-[0-9]|SRH-[0-9]|CF-UF-6" 7c1f3a998 -- src e2e scripts` answers nothing; OPEN: a hit on dev means another lane took one: rename it here and name it.
  - (2) the handles the tests press. SOURCE: `src/components/marketplace/feed-find.tsx`, `src/components/marketplace/find-buttons.tsx`, `src/components/marketplace/find-parts.tsx`, `src/components/marketplace/filter-sheet.tsx`, `src/features/ad-page/approx-price.tsx`, `src/features/admin-monetisation/rates-section.tsx` and its two dialogs, read at the Base; OPEN: STEP 3's run is the proof.
  - (3) a currency's rates go with its row. SOURCE: ON DELETE CASCADE in `supabase/migrations/20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql`; OPEN: none.
- callee-codes: not applicable — no door changes.
- whole-app-calls: not applicable — no shared code a page runs changes; the failure crawl and the server-error census are not affected: each failed read is answered in the browser, by the test.
- findings: anything major outside the task, file and line.
- gate-reach: GATE REACH above; no gate is added.
- seeded-gates: SEEDED GATES above.
- user-cases: USER CASES above; no screen changes.
- permission-owner: not applicable — no door is added or moved.
- queued: `rg -n "C5T|cursor-s5-t|DEC-948" roadmap.md docs/governance/briefs docs/governance/reports`.

STEP 2 — read each new test against the rows it answers in the list: what a row says and its test does not press is a finding of the report, never an edit of the row.

STEP 3 — the tests by id, both projects, retries 0: FNB-1 to FNB-7, APW-1, APW-2, FXB-1, FXB-2, SRH-1. They were written by the supervisor, typechecked and judged by the repository's rules, not run: a defect in a test is yours to fix, without loosening what it asserts, and is named under Departures with the line before and after. A test that fails because the SCREEN does not do what its row says is a finding: STOP, with the row, the test's line and what the screen did, after the other tests have run.

OWED RUN: `e2e/find-bar.spec.ts` (new), `e2e/exchange-rates.spec.ts` (new) and `e2e/search.spec.ts`, whole, both projects, retries 0.

STEP 4 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-t.md --at <the commit STEP 0 began from>` (its output pasted); the self-review (rule 80); ONE push, then `gh pr create` (not a draft) into dev; `gh pr checks <number> --watch --interval 60`; the report written while CI runs (rule 60), its push changing records only.

DECIDE-AND-NAME: a fix inside the new tests and the three helpers; an id that turns out taken; the wording of the report.

RECORDS: DEC-948 (every control a person presses and every action that changes data gets a browser test, in the lane that builds it; a row that only shows text may stay with component tests; binds Stage 5's lanes); register row 197 amended as in the header; the changelog line.

TOLERANCES (G60), by defect: a CI red in one of the new tests is fixed at its cause by the red law's one fix push, and a second red is a STOP; a red of any other test whose failure or server log names a path this turn changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: a rates reader that cannot be downloaded (the second half of row `S2.35`) stays with its component test APX-7; the database the tests run on holds no real rate, so APW-1 adds one for the market's currency to the route's own answer in the browser.

CHECKED under DEC-628 (CI judges), by the supervisor. Where: on the trial merge of #264 and #265 (tree 0f891f6cdb71); on this dev but for its record files under docs/governance (tree c4ea43c71cbb): `bun run typecheck` exit 0 and `bunx vitest run scripts/conformance scripts/e2e-select.test.ts scripts/test-ids.test.ts` exit 0, Tests 883 passed (883). What: `bun run typecheck` exit 0; `bunx vitest run scripts`, 1330 of 1331 passed, the one failure being a request handler of the new tests that stood without the harness's guard: it has the guard now, and `scripts/conformance/route-guard.test.ts` passes; `bun run checks --no-tests`, 39 PASS, 0 FAIL, 31 NOT RUN (the laws and the unit tests, run above, and what needs GitHub or a linux image); the patch applies to the Base and gives the judged files; the two lanes C5T and L5H share no file and merge with each other. Not run here: the twelve browser tests (no browser backend in this workspace).
