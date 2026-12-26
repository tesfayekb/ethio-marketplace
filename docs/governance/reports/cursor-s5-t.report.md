# Stage 5, Cursor's lane C5T (DEC-948): a browser test for every control a person presses in Stage 5's screens, and the guard that keeps it so — report

Base: 7c1f3a99802ccfc206337869d82dcf4951d54a10 · Final commit: 4a8597acc · Brief: docs/governance/briefs/cursor-s5-t.md (sha256 06de1a3538d627a09d579d0c0fac2c39301058babbb2dc59f739a5f68cd59008) · Ruling 1: docs/governance/briefs/cursor-s5-t-ruling-1.md (sha256 a35ae14c0d58a6648576152278771761281b7c2d18a90e2b228109bf2a3f52ed)
Review: READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on 4a8597a · tree edafc69a83ec2fb85e76600baf6626e5586067df

## 1. Done / not done, by part and step

The brief has steps, no parts.

- Brief steps 0 to 2: done. Step 3: done; FNB-5 was red by what the screen did, so the turn stopped (`cursor-s5-t.stop-1.md`).
- Ruling 1, step 1 (ruling saved), step 2 (patch applied by `git apply`, one commit), step 3 (`db:proof`), step 5 (unit tests, `checks`, review): done.
- Ruling 1, step 4 (browser tests): done, **after the push, not before it.** Before the push the harness's preflight answered `STAGING BEHIND: apply 20261226110000_4e8b1c57-9d02-4f6a-8a3e-c1f25d706b98.sql to ethio-staging before E2E can pass`; once CI's staging preflight passed, the tests ran and passed.
- Ruling 1, steps 6 to 8: done. The review line's one MAJOR (browser tests of this tree not yet run) was closed by those runs; the line stands as written when the tree was reviewed.

## 2. Files changed

`git diff --name-only 7c1f3a998`, with this report:

```
docs/features/ci-guards.md
docs/features/feed-engine.md
docs/features/user-facing-list.md
docs/governance/briefs/cursor-s5-t-ruling-1.md
docs/governance/briefs/cursor-s5-t.md
docs/governance/reports/cursor-s5-t.report.md
docs/governance/reports/cursor-s5-t.stop-1.md
e2e/exchange-rates.spec.ts
e2e/find-bar.spec.ts
e2e/helpers/currencies.ts
e2e/helpers/failing-read.ts
e2e/helpers/find-scene.ts
e2e/search.spec.ts
roadmap.md
scripts/conformance/e2e-codes.test.ts
scripts/conformance/user-facing-browser.txt
scripts/conformance/user-facing-manifest.txt
scripts/conformance/user-facing.test.ts
scripts/conformance/user-facing.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.ts
src/features/feed/find-address.test.ts
src/features/feed/find-address.ts
supabase/migrations/20261226110000_4e8b1c57-9d02-4f6a-8a3e-c1f25d706b98.sql
```

No file is deleted (`git diff --diff-filter=D --name-only 7c1f3a998`: nothing).

## 3. Behaviour contract — before → after

| What | Before | After |
| --- | --- | --- |
| A filtered list still drawn while another page opens from it | the find read as empty, so the list drew the plain list | the find is read from the page still drawn |
| The same list at any other time | the find from the address | unchanged |
| `find_ids`, a page's first walk | 2,000 rows | 20 rows for each ad still needed, 200 at least; then walks of 2,000 |
| `find_last_step`, the last step | read | answered without a read |
| `find_passing` | the filter list taken apart for each ad | once for the set |
| `search_ids` | every match tested for being shown, then ordered | ordered, then tested until the page is full |
| `find_links` with no category | each category asked for its home | one read |
| Answers, order, names, arguments, grants of the five functions | — | unchanged |
| CF-UF-6 | a `test.skip` or `test.fixme` title answered a row | it answers none |

No route, string or screen layout changes.

First download (`node scripts/check-bundle-size.mjs`, built with `find-address.ts` at `d00cafcc4` and then on the tree; the only file under `src/` that a page loads and that differs): entry JS 219.3 of 220 KiB both; `/` and `/c/$slug` 243.6 of 245 both; no chunk added. No page grew; several pages read 0.1 KiB lower, with the same chunks. `Bundle budget OK.` both.

## 4. Censuses

- The brief's STEP 1 census is in `cursor-s5-t.stop-1.md`, and stands. FADR-7 now also names row S1.37.
- `rg "useFindAddress|find-address" src`, tests left out: `feed-find-bar.tsx`, `feed.tsx`, `feed-find.tsx`, `find-spec.ts`, the file itself. `useFindAddress()` is called by `src/components/marketplace/feed.tsx:112` alone.
- `testTitles`: `scripts/conformance/user-facing.ts:431` and `user-facing.test.ts:64`.
- A `test.skip` or `test.fixme` with a literal title (`rg`, multiline, `src`, `e2e`, `scripts`): only inside planted source strings of four tests.
- `rg "location\.search" src`: under K2.

## 5. Tests

- Added: FNB-1 to FNB-7, APW-1, APW-2, FXB-1, FXB-2, SRH-1, CF-UF-6, FADR-7.
- Changed by ruling 1: FNB-2 (the property chip's remove, one history entry), FNB-6 (`place` in the answered count), FXB-1 (the Set dialog's Cancel).
- Red first: FADR-7 with `find-address.ts` at `d00cafcc4`: `Tests 1 failed | 9 passed (10)`; FNB-5 was red on that code in the runs of stop 1.
- `bunx vitest run src/features/feed/find-address.test.ts src/components/marketplace`: Test Files 20 passed (20), Tests 136 passed (136).
- `bun run checks`: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1043s`; its typecheck and lint pass. Fast line: `checks (fast): 29 PASS · 0 FAIL · 956s`.
- NOT RUN (29): six dependency installs; actionlint and gitleaks (linux binaries); five GitHub-only scope, guard-ran and red-law steps; four staging preflight steps; six merged-report steps; four promote steps; two SARIF upload steps.
- Browser, before ruling 1 (tree `a32929c22`): 40 passed, 2 failed (FNB-5, both projects).
- Browser, after ruling 1, before the push: both commands stopped in global setup (`STAGING BEHIND`); no test ran.
- Browser, after the apply (tree `edafc69a`, both projects): FNB-2, FNB-5, FNB-6 and FXB-1 by `--grep`: `Running 8 tests` … `8 passed`; `find-bar.spec.ts`, `exchange-rates.spec.ts` and `find.spec.ts` whole: `Running 46 tests` … `46 passed`. `[ssr-error]` lines in both logs: 0.
- CI, run 51904091976: `lanes finished=20/20; passed=3504; failed=0; flaky=0; skipped=507`.
- J-audit: as in stop 1; the added lines write no real row and add no wait.

## 6. K2 — siblings that bypass the mechanism

- `src/components/shell/breadcrumbs.tsx:106` reads `view` from the router's location, the same class as INC-2000. Out of SCOPE; not exercised.
- `src/features/legal/legal-gate.tsx:12` reads the location's search for a gate. Out of SCOPE.
- `src/components/shell/use-shown-pathname.ts` reads the committed match for a path; `find-address.ts` now reads it inline for the search.
- `e2e/find.spec.ts`: its own scene and scratch currency (lane C5C). Inline failed reads: `e2e/admin-attributes-safety.spec.ts:258`, `e2e/photo-pipeline.spec.ts:528`.

## 7. Allowlists and guards

No allowlist file changed (`git diff --name-only 7c1f3a998 -- 'scripts/conformance/*-allowlist.txt'`: nothing). CF-UF-6 is planted in its own test, now with the never-running test; `wired.test.ts` names CF-UF-6.

## 8. Strings

none.

## 9. Migrations

- `supabase/migrations/20261226110000_4e8b1c57-9d02-4f6a-8a3e-c1f25d706b98.sql`, sha256 `01bfcc01f69321447ae01e50f899c6f621a135485f6122da0d27069a07fd0f64`, mark `20261226130000`; the supervisor's text.
- Pairing: apply 20261226110000 → expect mark 20261226130000.
- `bun run db:proof --fresh`, last line: `db:proof PASS (production-shaped) — applied 756/756, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (200 write doors), CLI 2.120.0, cold, 210 s`
- `bash scripts/check-migrations.sh`: `Born-closed guard OK (floor 20261007143529).` `Definer guard OK.` `Self-marking guard OK (floor 20260817054246).` `Migration guard OK.`

## 10. Departures

- Before ruling 1: FNB-3 and FNB-7 expect the sub-city's name, not the city's; FXB-1 reads a missing hand rate as a card leaves it out (INC-1219); a header line in `user-facing.test.ts` names the ranges file (CF-BRIEF-20). The lines before and after are in stop 1.
- `e2e/search.spec.ts` ran whole, as the brief says.
- One command that named the E2E env file was refused by the shell hook and not retried.
- STOP 1 (FNB-5), answered by ruling 1, which widened SCOPE, replaced the flags and brought one database file with no migration stop.
- Ruling 1, step 4 moved after step 6: the preflight refuses a browser run until staging holds the file, and the supervisor applies it after the push.

## 11. CI

The base's CI, `ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `7c1f3a99802ccfc206337869d82dcf4951d54a10` (short `7c1f3a9`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T02:54:01Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51885073031
```

This branch, run 51893276572 on `d00cafcc4` (draft): every job that ran passed; the browser lanes and the page-size budget were skipped.

The ruled push, run 51904091976 on `52abe7af9` (code tree of `4a8597acc`), ready for review: **SUCCESS**; the browser lanes, the repeat lane and the page-size budget ran. No red, no re-run. Its budget, on the merge with `dev`: entry JS 219.5 of 220 KiB, `/` 243.8 of 245, `Bundle budget OK.`

`gh pr ready 266` itself started run 51904088922 on the old head `d00cafcc4`; the push that followed at once replaced it.

## 12. Limits

- The rates reader that cannot be downloaded (the second half of row S2.35) stays with component test APX-7.
- The test database holds no real rate, so APW-1 adds one for the market's currency to the route's own answer in the browser.
- The Feed bench was not run by me; its bars are the supervisor's and CI's to judge.
- `dev` moved during the turn (58bcadfa4, Lovable LX3, pull request 267). It changes `user-facing-manifest.txt` at screen 26, not row S1.37. Nothing was merged or rebased.

## 13. Findings

- INC-2001: the server reads and sends the plain first page for a find's address, which the list does not draw (`src/server/first-screen.ts:233`). For lane C5C; nothing changed for it.
- Rows are answered while some of their presses are not made (stop 1, STEP 2). Ruled: the parts that only show text stay with component tests. Still unpressed and not text alone: S1.23 and S1.40 (an approach by pointer or focus; a press before the part arrives) and A25.21 (the Guide's next-step link).
- A test inside a `describe.skip` still answers a row (`scripts/conformance/user-facing.ts`, `runningTitles` reads the test's own call).

## 14. Records

DEC — DEC-948 (every control a person presses and every action that changes data gets a browser test, in the lane that builds it; a row that only shows text may stay with component tests; binds Stage 5's lanes)

register row — register row 197 amended as in the header: its reader gains `user-facing-browser.txt`, its guard CF-UF-6.

changelog — Stage 5 lane C5T: browser tests for the find bar, the approximate price, the staff's rates table and a search text written as a query; CF-UF-6 asks a running browser test of every bound row; a filtered list keeps its find while an ad opens from it; the find engine reads only what the answer needs.

INC — INC-1949 — the count and a word of thousands over 150 ms on the second Feed bench. Cause and fix as CAUSE 2 above. PREVENTION: `scripts/feed-bench.ts`, whose bars stay.

INC — INC-2000 — a filtered list draws the plain list while an ad opens from it. Cause and fix as CAUSE 1 above. PREVENTION: FADR-7 in `src/features/feed/find-address.test.ts`, FNB-5 in `e2e/find-bar.spec.ts`.

INC — INC-2001 — the server reads and sends the plain first page for a find's address, which the list does not draw: bytes on the visitor's data for nothing. Open. PREVENTION: lane C5C, with a test that such a link reads no plain page.

("Above" in the two INC lines is ruling 1's PREVENTION block.)
