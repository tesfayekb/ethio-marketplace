STOP — cursor-s5-t part STEP 3: FNB-5, a filtered list draws the plain list while an ad opens from it (row S1.37)

DONE: parts none (the brief has steps only), steps 0, 1, 2, 3 (run; one test red by a screen finding), 4 as far as the one push

LEFT: parts none; a green CI and the report `docs/governance/reports/cursor-s5-t.report.md`

CI: the base `7c1f3a99802ccfc206337869d82dcf4951d54a10`; this branch: not yet run.

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `7c1f3a99802ccfc206337869d82dcf4951d54a10` (short `7c1f3a9`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T02:54:01Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51885073031
```

FILES: `git diff --name-only 7c1f3a998` before this report was committed:

```
docs/features/ci-guards.md
docs/features/user-facing-list.md
docs/governance/briefs/cursor-s5-t.md
e2e/exchange-rates.spec.ts
e2e/find-bar.spec.ts
e2e/helpers/currencies.ts
e2e/helpers/failing-read.ts
e2e/helpers/find-scene.ts
e2e/search.spec.ts
roadmap.md
scripts/conformance/e2e-codes.test.ts
scripts/conformance/user-facing-browser.txt
scripts/conformance/user-facing.test.ts
scripts/conformance/user-facing.ts
scripts/e2e-select.ts
```

Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on 9d15ee6 · tree 6b1cc581ed7d751daff68f10705a41810b4d68c0

## The finding and the question

The brief's header says NO STOP. Its STEP 3 orders a STOP for this one case: a test that fails because the screen does not do what its row says.

- **Row S1.37:** "Reload and Back restore the find from the address alone; a find's address never draws the plain feed's first page".
- **Test line:** `e2e/find-bar.spec.ts:256`, `expect(await everDrawn(), …).toBe(wanted)`. FNB-5 is as the patch wrote it. It fails on `mobile-360` and `desktop-1280`.
- **What holds:** a reload restores the find, and so does Back from an ad. The half that answers row S1.26 passes.
- **What the screen did:** after a reload, a card of the filtered list was pressed. While the address was already the ad's, the list was still mounted and went back to the plain list. It drew the server's held plain first page: the left-out ad appeared, the filter chips went away, and the invitation card showed. This lasts as long as the ad page takes to arrive. In the run that was looked at, no `/api/feed` request went out.
- **Not observed:** the same for a find chosen by pressing in the page, with no server render. No claim is made about it.
- **Cause, as read:** `src/components/marketplace/feed.tsx:112` reads the find from the router's current location (`useFindAddress`, `src/features/feed/find-address.ts:146-149`). Once the location is the ad's, the find text is empty. `firstRead` (`src/features/feed/use-feed.ts:82-99`) then takes the server's held page, which was never taken while the find stood. The server reads that page without the find (`src/server/first-screen.ts:233`).
- **Why it stops here:** passing needs a change under `src/`, which is outside SCOPE, or a narrower assertion, which STEP 3 forbids.

**The ruling needed.** Either (a, recommended) a change under `src/`, in this lane or another, so a mounted list does not fall back to the held plain page once the address has left its own page; FNB-5 then stands unchanged. Or (b) rule that FNB-5 judges less. (b) would leave the second half of row S1.37 unproven for this case.

**CI.** FNB-5 is expected to be red on this pull request. Under THE RED LAW that is a red run; no fix push is made before the ruling.

## Runs

Every browser run is `bun run e2e:local`, projects `mobile-360` and `desktop-1280`, against ethio-staging.

| Run | Tree | What ran | Result |
| --- | --- | --- | --- |
| 1 | the patch as written | the three spec files, whole | 35 passed, 7 failed |
| 2 | with the three test fixes, and temporary FNB-5 logging | FNB-3, FNB-5, FNB-7, FXB-1 | 6 passed, 2 failed |
| 3 | temporary FNB-5 delay and screenshot | FNB-5 | 1 failed |
| 4 | `a32929c22` | the three spec files, whole (the OWED RUN) | 40 passed, 2 failed (FNB-5, both projects) |

- `[ssr-error]` lines: 0 in each of the four logs.
- The temporary logging and delay were never committed.
- After run 4 the only commit that changes code is a header comment in `scripts/conformance/user-facing.test.ts`.
- Run 1's seven failures: FXB-1 (mobile), and FNB-3, FNB-5, FNB-7 (both projects each).

Gate, on the tree of `9d15ee6`:

- `bun run typecheck`: exit 0. `bun run lint`: exit 0.
- `bunx vitest run scripts --maxWorkers=2`: Test Files 226 passed (226); Tests 1331 passed, 1 skipped (1332).
- `bun run checks`, fast line: `checks (fast): 29 PASS · 0 FAIL · 901s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
- Last line: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 990s`
- NOT RUN (29):
  - dependency installs (6): build-and-check, component-tests, changed-tests, i18n-usage-map, dependency-audit, bundle-budget; the dependencies are already installed.
  - linux binaries (2): actionlint, gitleaks.
  - GitHub-only (5): the two `scope` steps, `lovable-guard-ran`, the two `red-law` steps.
  - staging preflight (4): the four `e2e-preflight` steps.
  - merged browser report (6): the six `e2e` steps.
  - promote (4): the four `promote` steps.
  - code-scanning upload (2): the two `semgrep` SARIF steps.
- `check-go --at 7c1f3a998`, its last line: `[check-go] no finding` (exit 0). STEP 0's `check-go --root .`, run before the patch: `[check-go] no finding`.

## STEP 1 — the census

- **consumers:** 31 bound rows: 27 that component tests alone answered, S1.24, and three shown rows.
  - S1.23 FNB-1; S1.24 FND-11 (`e2e/find.spec.ts`); S1.25 FNB-2; S1.26 FNB-5; S1.27 FNB-1; S1.28 FNB-3.
  - S1.29, S1.30, S1.33 FNB-4; S1.34 FNB-7; S1.35 FNB-2; S1.36 FNB-6; S1.37 FNB-5; S1.38 FNB-6.
  - S1.39, S1.40 FNB-1; S1.41 FNB-2; S1.42 FNB-7.
  - S2.33, S2.34, S2.36 APW-1; S2.35 APW-2.
  - A25.13, A25.14, A25.16 shown; A25.15, A25.20 FXB-2; A25.17, A25.18, A25.19, A25.21 FXB-1.
- **definition:** every row of a range of `scripts/conformance/user-facing-browser.txt`.
- **tests:** `scripts/conformance/user-facing.test.ts`; the spec rules under `scripts/conformance/` ran with `bunx vitest run scripts`.
- **lists:** the three areas in `scripts/e2e-select.ts` (read by `scripts/e2e-select.test.ts`); `destroyCurrency` in `CODE_WRITERS` (`scripts/conformance/e2e-codes.test.ts`). `scripts/ci/lane-weights.json` is not edited.
- **old-file-readers:** not applicable — no file or name is moved.
- **second-readers:** not applicable — no export under `src/` changes.
- **chunk-graph:** not applicable — no client module changes.
- **environments:** not applicable — no build option changes.
- **mechanisms:** the reader and its two data files; the helpers the new tests import: `fixtures`, `failing-read` (new), `find-scene` (new), `currencies` (new), `filters`, `posting`, `ui`, `users`, `listing-seed`, `locations`, `rate-window`, `scratch`, `countries`, `ad-page`, `door-callers`, `layout`, `route-guard`, `screening-moves`, `staff-factor`, `totp`.
- **first-download:** not applicable — no file under `src/` changes.
- **premises:** (1) `git grep` at `7c1f3a998` for the new ids: exit 1, no hit. (2) STEP 3 ran. (3) `ON DELETE CASCADE` at lines 46, 56 and 67 of `supabase/migrations/20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql`.
- **callee-codes:** not applicable — no door changes.
- **whole-app-calls:** not applicable — no shared code a page runs changes.
- **findings:** under Findings below.
- **gate-reach:** as the brief states; no gate is added.
- **seeded-gates:** as the brief states.
- **user-cases:** the 27 rows' words; no screen changes.
- **permission-owner:** not applicable — no door is added or moved.
- **queued:** hits only at `roadmap.md:3` and in the brief itself.

STEP 0: the Base is on dev, and dev's tree equals the supervisor's (`7af86b9e…`). `briefs-allowlist.txt` held comment lines only, so nothing was removed.

## STEP 2 — what a row says and its test does not press

The list is not edited.

- **S1.23:** "in the first paint" is not asserted; of the reads of the first approach, only the filters read is asserted, not the rates; no approach by pointer or focus alone.
- **S1.25:** only the "here" chip's remove is pressed, though FNB-2's title says "each chip's remove"; "writes the address once" is not asserted.
- **S1.27:** only the count with a place; not the `.one` or `.over` wording, not the count with no place.
- **S1.28:** not the sentence with no place, nor the absent Change area.
- **S1.34:** the "nearby" and "only" sentences are not told apart; not the no-place case.
- **S1.35, S1.41:** not the no-place case (no row, no chip).
- **S1.39:** not the placeholder while the feed streams.
- **S1.40:** no press before the part arrives; no pointer or focus approach alone.
- **S2.33:** not "no market", nor a price with no amount.
- **S2.36:** not "no day", nor no rate for either currency.
- **A25.15:** the loading state is not asserted.
- **A25.17:** the Set dialog's Cancel is never pressed; seeding from the stored hand rate and the note's 200 limit are not asserted.
- **A25.18:** `unknownCurrency` is not met; the door's own `badValue` is not reached (the dialog refuses "0" itself).
- **A25.20:** not "drawn only for a caller who may call `admin_fx_rates`, and no rates read asked of one who may not".
- **A25.21:** not the Amharic, nor the next-step link to Operations.

## The review (rule 80)

1. **Scope:** every file is in SCOPE or the standing allowance (the FILES list). `git diff --name-only 7c1f3a998` names no `src/`, `supabase/`, `.github/`, `.claude/`, `e2e/find.spec.ts` or manifest file.
2. **Behaviour contract:** no route, door, screen or function a person runs changes.
3. **Banned patterns:** none found. `rg` over the new and changed test files and the reader for `.first()`, `.last()`, `.nth(`, `waitForTimeout`, `test.only`, `@ts-`, `as unknown` and `: any` hit only the planted source strings of CF-UF-5b.
4. **One mechanism:** CF-UF-6 extends the user-facing reader and is planted in its own test. Siblings are under K2 below.
5. **Tests:**
   - MAJOR: FNB-5 is red (above).
   - MAJOR: rows are counted as answered while parts of their words are not pressed (STEP 2), one of them against FNB-2's own title.
   - MINOR: CF-UF-6 counts a `.skip` or `.fixme` browser test as answering a row, because the reader's title grammar includes them.
   - MINOR: `e2e/find-bar.spec.ts` says FNB-5's drawn set is "kept across the reload"; each document writes its own set. The set before the reload is asserted before the reload.
   - MINOR: FNB-6's answered count has no `place` key; the route sends one (`src/routes/api/feed.count.ts`).
   - MINOR: `scripts/conformance/wired.test.ts` still names CF-UF-1…5 (out of SCOPE; the test file it names holds CF-UF-6).
6. **Migrations:** none.
7. **Docs and records:** `user-facing-list.md` and `ci-guards.md` updated; records below; no allowlist file changed; no string key moved.
8. **Security:** nothing found that the public repository should not carry.

**J-audit (J1, J3, J5, J9):** scratch names carry the run; scratch rows are removed in `afterEach` by removals that fail the test on error; no real reference row is written; FXB-2 leases two pooled accounts. `fx_store` writes rows only for the codes it is given.

## Departures

- FNB-3, before: `await expect(none).toContainText(seed.chain.city.name_en);` after: `await expect(none).toContainText(seed.chain.subCity.name_en);`. The scratch city holds one sub-city, so the shell's place is the sub-city.
- FNB-7, before: `await expect(line).toContainText(seed.chain.city.name_en);` after: `await expect(line).toContainText(seed.chain.subCity.name_en);`. Same cause.
- FXB-1, before (twice): `await expect(cell(page, code, "hand")).toBeEmpty();` after: `await expectNoHandRate(page, code);`. A card leaves an empty cell out (INC-1219); the table draws it empty. The helper first asserts that the row is drawn.
- `scripts/conformance/user-facing.test.ts`, header comment: it now names `user-facing-browser.txt`. CF-BRIEF-20 failed on the patched tree ("cites scripts/conformance/user-facing-browser.txt; no test it cites reads it by name"): the test reads the file through `BROWSER_SCOPE`. A standing guard's demand.
- `e2e/search.spec.ts` ran whole, as the brief's OWED RUN says; rule 00 step 7 runs no unchanged-in-whole spec file.
- One command of mine that named the E2E env file was refused by the shell hook. It was not retried; the three names were tested as set.

## K2 — siblings

- `e2e/find.spec.ts`: its own scene and its own `scratchRate` (line 115). The brief leaves them to lane C5C.
- Inline failed reads: `e2e/admin-attributes-safety.spec.ts:258`, `e2e/photo-pipeline.spec.ts:528` (searched: `rg "status: 500" e2e`). Out of SCOPE.

## Limits

- The rates reader that cannot be downloaded (the second half of row S2.35) stays with component test APX-7.
- The test database holds no real rate, so APW-1 adds one for the market's currency to the route's own answer in the browser.
- The brief's "at the base the rule would name 27 rows" was not re-run.

## Findings

- A list drawn under a find falls back to the server's plain first page while another page is loading (the finding above; `src/features/feed/use-feed.ts:82-99`).
- The server reads and streams the plain first page for a find's address, which the list then does not draw on arrival (`src/server/first-screen.ts:233`): bytes on the visitor's data for nothing.

## Records

- DEC — every control a person presses and every action that changes data gets a browser test, in the lane that builds it; a row that only shows text may stay with component tests; binds Stage 5's lanes. (The brief calls it DEC-948.)
- INC — a filtered list, after a server render, draws the server's held plain first page while an ad opened from it is loading (row S1.37; test FNB-5).
- register row — row 197 amended: its reader gains `scripts/conformance/user-facing-browser.txt`, its guard CF-UF-6.
- changelog — Stage 5 lane C5T: browser tests for the find bar, the approximate price, the staff's rates table and a search text written as a query; CF-UF-6 asks a browser test of every bound row of the user-facing list.
- slip — CF-BRIEF-20 can judge the brief's citation of `user-facing-browser.txt` only once the file exists, so STEP 0's `check-go`, run before the patch, answered no finding.
