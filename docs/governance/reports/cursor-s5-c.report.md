# Stage 5, Cursor's lane C5C, part 1 (DEC-946, DEC-851): the search's rules in staff's hands, and the find engine's small repairs — report

Base: 42fa03d2770e2f5c3480912bb7b7180780224774 · Final commit: 58129762eeefe231c20f479ff044ab5e54135b06 · Brief: docs/governance/briefs/cursor-s5-c.md (sha256 9c727b9e33835ff7de55f8f701ce9b9828a7e337c4addee8d0509136d83c7e2b)
Review: READY · 0 BLOCKER · 2 MAJOR · 6 MINOR · on 5812976 · tree 4ba0cab95551a3501877b8967bdb0ed7ca083a98

The two MAJORs: (1) file 1's proof calls a live function that spans a table, excepted by ruling 1 decision 1; (2) new in this review: an address with search words alone no longer gets the server's first page (§13.1).

## 1. Done / not done, by part and step

Done: STEP 0 (three hashes, brief saved, patch 1), STEP 1 (census, in `cursor-s5-c.stop-1.md`), STEP 2, STEP 3 (migration stop), ruling 1 (saved), STEP 4 (patch 2), STEP 5 (SRU-1, SRU-2 by id), the OWED RUN, STEP 6. Contracts 1 to 6 are in the two patches, applied by `git apply`, unchanged.

Not done: nothing of the brief. The admin Search page is lane L5B's; the rest of lane C5C is part 2.

## 2. Files changed

`git diff --name-only 42fa03d2770e2f5c3480912bb7b7180780224774`, at the final code commit (this report is added by the report commit):

```
docs/features/feed-engine.md
docs/features/search.md
docs/governance/briefs/cursor-s5-c-ruling-1.md
docs/governance/briefs/cursor-s5-c.md
docs/governance/reports/cursor-s5-c.stop-1.md
e2e/search-rules.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/find-readers.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/shared-value-tables.txt
scripts/db-proof.sh
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/server/first-screen.test.ts
src/server/first-screen.ts
supabase/migrations/20261227100000_5a9d2e71-3c48-4b06-8f1d-7e2b94c6a035.sql
supabase/migrations/20261227100100_c2f7a840-91be-4d35-a6d3-08e5b7f1c924.sql
```

New files, each answered by `git ls-files`: the two migrations, `e2e/search-rules.spec.ts`, the brief, the ruling, the stop report.

## 3. Behaviour contract — before → after

| Touched | Before | After |
|---|---|---|
| `admin_search_rules`, `admin_search_languages` | none | `search:view`; rules and counts, never an ad or a person |
| `admin_search_fold_set`, `_fold_clear` | none | `search:manage`; `badValue`, `foldChain`, `nothingChanged` |
| `admin_search_name_set`, `_name_clear` | none | `search:manage`; `badValue`, `oneWord`, `sameWord`, `pairExists`, `nothingChanged` |
| `admin_search_number_set` | none | `search:manage`; `badValue`, `nothingChanged`, `numbersCross` |
| `admin_search_prepare` | none | `search:manage`; up to 2,000 ads a call; `languageNotReady`, `nothingChanged` |
| `search_rules_changed` | raises the rules' version | also reads the other names again when a letter's rule changes |
| `seller_regular_live` (both forms) | the seller's count | the same count, started from the seller's own ads |
| `feed_find_off`, `feed_index_rows_check` | none | the ads that owe something; the check of the feed's own rows |
| `feed_find_repair`, `feed_index_check`, `feed_index_check_sweep` | the daily check | computes what the ads owe once; the same answer members (FE-13) |
| `fx_table` | rates | the same, plus `reference` |
| `admin_fx_rates` | each rate as a number | the same, plus `text` |
| `readFirstFeedPage`, address that names a sort, only-here, photos, price or filter | read and sent the plain page, which the list did not draw | null, nothing read |
| `readFirstFeedPage`, address with search words alone | read and sent the plain page, which the list DID draw | null, nothing read; the browser reads it (§13.1) |
| `readFirstFeedPage`, any other address | the plain page | unchanged |
| `findVerdict`, a shape cut by the time limit | two miss lines | one |
| `scripts/db-proof.sh` on a pass | no search marks | prints the last 12 lines of the search quality log |

## 4. Censuses

- STEP 1, answered item by item: `docs/governance/reports/cursor-s5-c.stop-1.md`, §Census. Patch 2 changes none of its answers.
- `rg "readFirstFeedPage|useHeldFirstPage|isPlain|useFindAddress" src` (tests left out): the reader `src/server/first-screen.ts`, its one caller `src/routes/__root.tsx:134-135`, the drawer `src/components/marketplace/feed.tsx:143`, `src/features/feed/use-feed.ts:129`, `src/features/feed/find-spec.ts:210`, `src/features/feed/find-address.ts:146`.
- An in-app writer of `q` into a listings address, `rg "search: *\{[^}]*\bq\b" src/components src/features/feed src/routes`: none found.
- First download, chunk by chunk. Two identical scratch copies were built, one with the six changed `src/` files written from the Base; gzipped bytes, base → tree:

| Chunk | Base | Tree | Change | Cause |
|---|---|---|---|---|
| `am-admin.js` | 58461 | 58534 | +73 | the three new strings |
| `en-admin.js` | 47635 | 47694 | +59 | the three new strings |
| `use-may-call.js` | 3134 | 3191 | +57 | eight lines of `door-permissions.generated.ts` |
| `admin.ai.js` | 8072 | 8063 | −9 | no source change |
| `admin.screening.js` | 8842 | 8827 | −15 | no source change |

The other 377 chunk names are within 8 bytes. The entry's closure is JS 219.5 of 220 KiB and CSS 22.5 of 24 KiB on the tree (local); `node scripts/check-bundle-size.mjs` answers "Bundle budget OK", no NEAR line, and no ceiling moved.

## 5. Tests

- Added: SRU-1, SRU-2 (`e2e/search-rules.spec.ts`); FSP-11 (`src/server/first-screen.test.ts`).
- Changed: FB-18 (`scripts/feed-bench.test.ts`), one assertion from `toContain` on all lines to `toEqual` on the shape's own lines, which is stricter. `scripts/conformance/find-readers.test.ts`: two doors added to its list.
- Red-first: with `first-screen.ts` and `feed-bench.ts` written from the Base, FSP-11 and FB-18 failed (`Tests 2 failed | 28 passed (30)`); restored from HEAD, `Tests 30 passed (30)`.
- `bun run typecheck` and `bun run lint`: pass.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 226 passed (226)`, `Tests 1331 passed | 1 skipped (1332)`.
- Browser, `mobile-360` and `desktop-1280`, retries 0:
  - SRU-1 and SRU-2 by id: `4 passed (52.8s)`.
  - OWED RUN, `find`, `find-bar`, `search`, `exchange-rates`, `search-rules` whole: `70 passed (8.5m)`.
  - `[ssr-error]` lines: 0 in both logs; `[slow-rpc]`: 0. One `[first-screen] tree deadline passed` line in the owed run.
- J-audit: the two tests' own words carry a random id (J1); `afterEach` removes them and reaps the roles, failing on an error (J3); leased accounts; no letter's rule or number is written (those calls are refused ones); no `.first()`, `waitForTimeout` or `test.only`. No defect was found in the tests themselves; neither was edited.
- `bun run checks` on the final code tree: `checks (fast): 29 PASS · 0 FAIL · 929s`; last line `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1013s`. NOT RUN: every `Install dependencies` and `Cache bun install` step (already installed); actionlint and gitleaks (linux/x64 binaries, this machine is darwin/arm64); the scope, lovable-guard-ran and red-law steps (GitHub's Actions API); the `e2e-preflight` steps (staging credentials the script never holds); the `e2e` merge steps and `promote` (CI only); the two SARIF upload steps (GitHub only).

## 6. K2 — siblings that bypass the mechanism

- "Does the list draw the plain page for this address?" is answered twice: `isPlain` (`src/server/first-screen.ts:194`) and `findFeedQuery` (`src/features/feed/use-feed.ts:137,151`). They differ for search words alone (§13.1). Left: the patch and contract 3 say "a find".
- The eight doors use `door_context`, `door_refuse` and `door_refused`; `rg -l "admin_search_" src` finds generated files only.
- `admin_search_fold_clear` does not normalise `p_from` as `admin_search_fold_set` does (INC-2004).

## 7. Allowlists and guards

Lines that are not blank or comments, Base → tree:

| File | Count | New lines |
|---|---|---|
| `scripts/acceptance-doors-allowlist.txt` | 190 → 196 | the six write doors, `staff`, each refusing a caller without `search:manage` |
| `scripts/public-surface-allowlist.txt` | 386 → 394 | the eight doors, `authenticated`, each with its gate |
| `scripts/doors/check-doors-allowlist.txt` | 200 → 201 | `reader-names-other admin_search_languages`: the languages are the page's rows, never their own settings; until 2027-05-31 |
| `scripts/doors/manifest.txt` | 364 → 372 | the eight doors |
| `scripts/doors/permission-register.txt` | 372 → 372 | four tables move from `none` to `search` |
| `scripts/conformance/refusal-classes.txt` | 187 → 193 | `foldChain`, `numbersCross`, `pairExists`, `languageNotReady`, `oneWord`, `sameWord` |
| `scripts/conformance/shared-value-tables.txt` | 19 → 19 | `search_folds` reworded: written by a migration or `admin_search_fold_set` |

No `briefs-allowlist.txt` line to remove. Guard self-tests ran inside `bun run checks`.

## 8. Strings

| Key | EN | AM |
|---|---|---|
| `admin.roles.perm.resource.search` | Search | ፍለጋ |
| `admin.roles.perm.help.search.view` | See the rules a search reads words by, and how many ads each language holds. | ፍለጋ ቃላትን የሚያነብበትን ደንብና እያንዳንዱ ቋንቋ ያሉትን ማስታወቂያዎች ብዛት ይመልከቱ። |
| `admin.roles.perm.help.search.manage` | Change the rules a search reads words by, and prepare ads in a language. | ፍለጋ ቃላትን የሚያነብበትን ደንብ ይለውጡ፣ ማስታወቂያዎችንም በአንድ ቋንቋ ያዘጋጁ። |

## 9. Migrations

| File | sha256 | Mark |
|---|---|---|
| `20261227100000_5a9d2e71-3c48-4b06-8f1d-7e2b94c6a035.sql` | `c0f6c8ae5ba2c7341210daae735f57378dd453d75aa61b5163bf22151702f24c` | `20261227120000` |
| `20261227100100_c2f7a840-91be-4d35-a6d3-08e5b7f1c924.sql` | `ed21fc02f003c90d1c71081e8d3e928f469abe571a645712223feb3f75c77110` | `20261227120100` |

apply 5a9d2e71 → expect mark 20261227120000
apply c2f7a840 → expect mark 20261227120100

Both are applied on ethio-staging and read back (ruling 1). `bun run db:proof --fresh` on the final tree, last line:

```
db:proof PASS (production-shaped) — applied 758/758, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (206 write doors), CLI 2.120.0, cold, 179 s
```

Search quality: overall 108/110, empty 20/20, hidden shown 0.

## 10. Departures

- No file of either patch was changed. No test was loosened.
- STOP 1, the migration stop. Ruling 1: "The first file stands as it is, and the exception is recorded here for this file alone." and "Your five MINORs change nothing in this task." It was saved and committed alone.
- To test whether the three E2E values were set I first used `printenv`; the shell hook refused the command (rule 50), and nothing ran. I then tested the names with `[ -n "$NAME" ]`.
- My first red-first attempt was wrong: zsh read `$B:s…` as a modifier and left `first-screen.ts` empty. Both files were restored from HEAD, the tree was clean, and the run was repeated.
- Scratch copies for the chunk comparison are under `/tmp/ethio-scratch/cursor-s5-c/`, the operator's to remove.
- MAJOR 2 (§13.1) is listed, not fixed: the patch is applied as it is and matches contract 3.
- MINOR, six: the five of the stop report (ruling 1 decision 2), and `docs/features/performance-strategy.md:263` not saying that a find's address reads no first page (outside the brief's two docs).

## 11. CI

The base (dev), `ci-evidence:docs/tracking/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `42fa03d2770e2f5c3480912bb7b7180780224774` (short `42fa03d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T11:33:40Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51937728840
```

The stop commit `d94bc23cd`: run 51956201081, SUCCESS, lanes skipped (draft pull request).

The one push carried the final code commit `58129762e` and the report commit `6456581ba`, which shares its code tree. `ci-evidence:docs/tracking/branches/cursor/s5-c/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `6456581bab0d7bc3112ab5bb4d4f064c5230b18a` (short `6456581`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T15:04:11Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51962790651
```

`gh pr checks 269` on it: every check passes, the sixteen numbered browser lanes, smoke, e-mail, webkit and repeat among them; `Promote to main` and `Lovable branch guard (DEC-413)` are skipped, as on a pull request. No red and no re-run. Run 51962779827 was cancelled: marking the pull request ready started it, and the push six seconds later replaced it (rule 40, class d). `flake-ledger.md` holds no line for this branch or for SRU.

First download, CI against CI (the bundle job of dev's run 51937728840 and of run 51962790651): entry JS and CSS unchanged; no page grew; the pages that differ read 0.1 or 0.2 KiB smaller.

## 12. Limits

- No screen in this task, so no person can reach the doors until lane L5B.
- The doors' rules hold for every market; the finder per market waits for the wider-market plan's lane.
- No test writes a letter's rule or a number (each is every visitor's at once): file 1's own proof does, under a rollback.
- The SQL repairs have no red-first run of mine; their proofs are in the migration files.
- No live run of the security lints was made here.
- The local browser runs used ethio-staging while the Feed bench (run 51957945164) was loading it; both runs passed.
- The chunk sizes are local builds. A local build reads about 0.1 KiB under CI.

## 13. Findings

1. **An address with search words alone gets no server-drawn first page** (`src/server/first-screen.ts:194`). The list reads no words (`src/features/feed/find-spec.ts:204-207`), so for `?q=…` alone it asks the plain feed and used to take the server's page: FWIR-1 (`src/features/feed/use-feed.test.ts:245-261`) asserts it for a find of words alone. The comment at `first-screen.ts:192-193`, "the list draws no plain page for it", is not true for this case. Nothing in the app writes `q` into a listings address today. A one-line remedy, not applied: test `findFeedQuery(…spec) !== ""` in place of `!isPlain(…spec)`, with a words-only case in FSP-11; or leave it until the list reads words.
2. **The Feed bench on dev misses one shape.** Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/51957945164 (dev at the Base, ethio-staging with both files applied): 100,500 listings seeded, 0 left over; "count" p95 160.22 ms against a bar of 150 ms. Every other find shape and the six feed shapes are within their bars. I did not investigate the cause.
3. `docs/features/performance-strategy.md:263` describes `readFirstFeedPage` without the find rule.
4. File 1's proof against rule 30 (stop report, MAJOR 1): excepted by ruling 1 decision 1.

## 14. Records

DEC — DEC-851: the search's rules are staff's rows behind the permission `search`, `view` and `manage`, global; a language is prepared in bounded steps; the lane C5C is delivered in two parts.

DEC — ruling 1 decision 1 (cursor-s5-c): file 1 (5a9d2e71) stands as it is, its proof calling `admin_search_prepare` under the sentinel rollback; the exception to rule 30 is recorded for this file alone. PREVENTION: the supervisor's check of a database file refuses, from the next task on, a proof that calls a function whose body reads a whole table without an id scope.

register row — a typed word finds an ad → search_norm / listing_search / search_query / $words; its rules (search_folds, search_aliases, search_settings) are written by the admin_search_* doors (search:view reads, search:manage writes) or by a migration → FRD-5, scripts/search-quality and scripts/doors/check-doors.test.ts → exceptions: name_folds.

INC — INC-1910: the daily feed check computes what the ads owe once. Closed by this lane at the production apply of c2f7a840.

INC — INC-1930: `fx_table` names its reference currency and `admin_fx_rates` answers each rate whole as text. Closed by this lane at the production apply of c2f7a840.

INC — INC-1948: a seller's count of live ads starts from the seller's own ads. Closed by this lane at the production apply of c2f7a840.

INC — INC-1925: a find's first page is the browser's own read. Closed by this lane.

INC — INC-2001: an address that carries a find reads no plain page on the server. Closed by this lane; words alone are the open finding below.

INC — INC-2002 (ruling 1 decision 3): the Feed bench's red run 51952425069; its cause is INC-1948, which c2f7a840 mends.

INC — INC-2004 (ruling 1 decision 2): a letter cleared as typed, the name pair a changed letter removes with no audit line naming it, and a failed translation job not queued again. For the next database file of lane C5C.

INC — an address with search words alone gets no server-drawn first page, though the list draws the plain page for it (`src/server/first-screen.ts:194`). Open.

INC — the Feed bench's "count" shape, p95 160.22 ms against 150 ms (run 51957945164). Open; cause not investigated.

changelog — Stage 5 lane C5C part 1: staff's doors for the search's rules behind `search:view` and `search:manage`; the daily feed check computes what the ads owe once; a seller's count starts from the seller's ads; rates answered whole as text; an address that carries a find reads no first page on the server.
