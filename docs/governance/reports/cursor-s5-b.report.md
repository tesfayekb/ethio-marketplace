# Stage 5, Cursor's lane C5B (DEC-921, DEC-945): the search — report

Base: f374e4bb757b6afb06abd8891d6df359aa3de576 · Final commit: 44ac2131191910120f3bdbc373d4561ef5585826 · Brief: docs/governance/briefs/cursor-s5-b.md (sha256 278216ae4297cefb822fed923fd17e79a29b3d52d552b31f36b62a37af579a6d)

Review: READY · 0 BLOCKER · 0 MAJOR · 7 MINOR · on 44ac213 · tree 0ce07c916fe0f543809265fa0c2f10d30f6c9079

## 1. Done / not done, by part and step

| Step | State |
| --- | --- |
| 0. Base, brief saved, patch 1 applied unchanged | done |
| 1. Census | done (`cursor-s5-b.stop-1.md`) |
| 2. Files read against contracts 1, 2, 3, 5, 8 | done, no difference found |
| 3. Migration stop, `db:proof`, md5s | done; the search's quality lines were not in stop 1 |
| 4. Types patch, patch 2, build, door types | done |
| 5. SRCH-1 to SRCH-6, SDN-1 to SDN-3, both projects, and the owed specs | done |
| 6. Feed bench | run 51838505771 (the operator's) missed on the search; ruling 2's index is in; **the second run is owed, the supervisor's** |
| 7. Checks, check-go, self-review, push | done |
| Ruling 2, steps 1 to 4 | done |
| Ruling 2, step 5 | this report |

## 2. Files changed

`git diff --name-only f374e4bb7`:

```
.github/workflows/feed-bench.yml
.github/workflows/local-backend-proof.yml
docs/features/feed-engine.md
docs/features/search.md
docs/governance/briefs/cursor-s5-b-ruling-1.md
docs/governance/briefs/cursor-s5-b-ruling-2.md
docs/governance/briefs/cursor-s5-b.md
docs/governance/reports/cursor-s5-b.report.md
docs/governance/reports/cursor-s5-b.stop-1.md
docs/governance/reports/cursor-s5-b.stop-2.md
e2e/search.spec.ts
roadmap.md
scripts/ci/local-backend-db.sh
scripts/conformance/find-readers.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-template-allowlist.txt
scripts/conformance/shared-value-tables.txt
scripts/db-proof.sh
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/search-quality/catalogue.json
scripts/search-quality/corpus.jsonl
scripts/search-quality/judge.ts
scripts/search-quality/run.test.ts
scripts/search-quality/run.ts
scripts/search-quality/set.jsonl
src/features/admin-operations/job-names.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/routeTree.gen.ts
src/routes/api/-find-query.ts
src/routes/api/-page-answer.ts
src/routes/api/feed.count.ts
src/routes/api/feed.ts
src/routes/api/search.test.ts
src/routes/api/search.ts
supabase/migrations/20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql
supabase/migrations/20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql
supabase/migrations/20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql
supabase/migrations/20261226100300_c7f0b3a8-6d24-4e1b-93c5-0a8e7d21f94b.sql
```

New files (`git diff --diff-filter=A`): the four migrations, `scripts/search-quality/` (six files), `src/routes/api/{search.ts,search.test.ts,-page-answer.ts}`, `e2e/search.spec.ts`, `docs/features/search.md`, the briefs and reports.

## 3. Behaviour contract

| Route | Before | After |
| --- | --- | --- |
| `GET /api/search` | no such route | 200: the feed's page with `find`, `words`, `corrected`, `usedQuery`, `relaxed` (and `coverLinks`, `linksExpireIn` as the feed). 400 `badQuery`, `badSize`, `badCursor`, `badCategory`, `badPlace`, `badFind`, `unknownFilter`, `badFilterValue`, `tooManyFilters`, `unknownCurrency`; 404 `unknownCategory`, `unknownPlace`; 409 `noRate`; 429 `rateLimited` (240 an hour by address). Public, no session |
| `GET /api/feed` | the page | the same answers, headers and cache; the page shape and link signing moved to `-page-answer.ts` |
| `GET /api/feed/count` | `q` ignored (stripped by the shape) | `q` (1 to 80 characters trimmed) joins the description; a bad one is 400 `badQuery`; without `q`, as before |

| Database (applied to staging before patch 2, but for file 4) | Change |
| --- | --- |
| `find_normalise`, `find_ids`, `find_passing`, `find_page` | the filter `$words`; order `best` (level, match, newest, up to `many_matches`); the engine gets the cursor's values; the cursor keeps the first page's last step |
| `catalog_find_norm`, `catalog_find_version`, `catalog_find`, `catalog_find_refresh` | the one normaliser `search_norm`; a likeness alone needs the least likeness; a changed category queues its shown ads |
| `listing_find_refresh`, `find_facets_off`, `feed_find_repair` | the ad's word record is its third step; what an ad owes is read once |
| `listings.search_tsv` | its trigger, function and index are gone; the column stays |
| `feed_index` | the index `feed_index_ad_place_idx` (file 4) |

| Bench and workflow | Before | After |
| --- | --- | --- |
| find shapes | 10 | 15 (five search shapes, bar 150 ms) |
| a shape the database cuts | the measure ends | written as 8,000 ms (a miss); the next shapes are timed |
| `RUN_ALLOWANCE_MINUTES` / `timeout-minutes` | 38 / 78 | 65 / 105 |

## 4. Censuses

- The brief's STEP 1 census, every key word: `cursor-s5-b.stop-1.md`, "Census (STEP 1)". It holds, except that patch 2 has since added the client types' readers of the route.
- `listing_search|search_terms|search_folds|search_settings` in `src e2e scripts`: `scripts/search-quality/run.ts:122`, `scripts/conformance/schema-template-allowlist.txt:9`, `scripts/doors/permission-register.txt:85,148-152`, `scripts/feed-bench.ts:751`, `scripts/conformance/find-readers.test.ts:35`, `scripts/conformance/shared-value-tables.txt:22`, `e2e/search.spec.ts:117`, `src/i18n/locales/{en-admin.ts:816,am-admin.ts:779}`, `src/features/admin-operations/job-names.ts:28` (and the generated client types, left out of the grep).
- `git grep feed_index_listing_idx -- src e2e scripts docs/features supabase`: its own migration (`20261009032615_…sql:13`) and file 4's header comment (line 8). No code reads it by name.
- `git grep RUN_ALLOWANCE_MINUTES -- scripts .github docs/features`: `scripts/feed-bench.ts:62`, `scripts/conformance/ci-deadlines.test.ts:35,603`, `.github/workflows/feed-bench.yml:38`, `docs/features/feed-engine.md:56`.
- SRCH and SDN ids at the base (`git grep` on f374e4bb7 in `src scripts e2e`): none.

## 5. Tests

- Added: SRQ-1 to SRQ-5, SQT-1 to SQT-5, FB-17, FB-18, FRD-5, SRCH-1 to SRCH-6, SDN-1 to SDN-3.
- Changed: `find-readers.test.ts` (the facet readers' `find_ids` is now `find_filter_set`), `scheduled-jobs.test.ts` (the job `search-terms`).
- Red-first: SQT-3 and SQT-4 fail a planted answer below each mark. FB-18 in a scratch copy with `scripts/feed-bench.ts` of aad29cd2f: `1 failed | 18 skipped (19)`, `Error: find_bench search, a word of thousands: canceling statement due to statement timeout`.
- Local: `bun run typecheck` exit 0; `scripts/feed-bench.test.ts` with `ci-deadlines.test.ts` 31 passed; `bun run checks` on 44ac213: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1004s`. NOT RUN: the install steps (dependencies installed); actionlint and gitleaks (linux/x64 binaries, this machine darwin/arm64); `e2e-preflight` (staging credentials); `scope`, `lovable-guard-ran`, `red-law`, `promote`, `e2e` and the SARIF upload (GitHub only). Semgrep ran and passed.
- Browser (on patch 2's tree; `mobile-360` and `desktop-1280`, `--retries=0`): SRCH and SDN `18 passed (1.4m)`; `find`, `feed-route`, `feed-bench-path`, `post-wizard-finder`, `posting-routes` whole `136 passed (13.2m)`. `[ssr-error]` lines in both logs: 0.
- J-audit, `e2e/search.spec.ts` (new): scratch category, place and ads tagged with the run and a random tag (J1); removed in `afterEach` with the address's counter rows (J3); no real row edited; no `.first()`, `waitForTimeout` or `test.only`. No test in it was changed.

## 6. K2 — siblings that bypass the mechanism

- Normaliser (`rg` of `supabase/migrations`, stop 1): `name_fold`, `name_fold_am` (`20261004011235_…:535,545`), `name_unaccent` (`20261018142444_…:172`), `import_norm_text` (`20261119150900_…:89`): other concerns (imitated names, import matching), left.
- `rg "max\(50\)\)" src/routes src/lib/schemas`: `src/routes/api/feed.ts:49` and `search.ts:35` spell the same `size` shape. Lane C5C (ruling 2, decision 4).
- `rg "readAndSignPhotoLinks\(" src`: `-page-answer.ts` (feed and search) and `media/photo-links.ts`, the signer's own route.

## 7. Allowlists and guards

| List | Entries before → after | New lines |
| --- | --- | --- |
| `schema-template-allowlist.txt` | 6 → 8 | `search_terms` has no `created_at`, no `updated_at`; reason: a derived word list; DEC-945 |
| `shared-value-tables.txt` | 16 → 19 | `search_folds`, `search_affixes`, `search_roman`: read, not shared |
| `permission-register.txt` | 363 → 372 | the nine new tables, permission `none` |

`scripts/e2e-select.ts` gains three paths in the feed area. FRD-5 fails its planted reader. CF-CID-11 passes with 40 + 65 = 105.

## 8. Strings

| Key | English | Amharic |
| --- | --- | --- |
| `admin.operations.jobs.name.search_terms` | Search word list | የፍለጋ ቃላት ዝርዝር |

## 9. Migrations

| File | sha256 | Mark |
| --- | --- | --- |
| `20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql` | `96c1fbd49f810a428ebaa01874b06ef9fd20f53ac6015a376b81c5796e208edf` | 20261226120000 |
| `20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql` | `6dcaeec39aa0421ca913ca7d4fc346a661436fa376a417cb24cfa1f59e7239bb` | 20261226120100 |
| `20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql` | `e0585e330455cdafa2d5b7f6e784d31d7ba2779289ad5fb2ba88f665526f36a5` | 20261226120200 |
| `20261226100300_c7f0b3a8-6d24-4e1b-93c5-0a8e7d21f94b.sql` | `122d4ffccd6b5b99b821e5cd0b08a724ce556efb6844f1042db4640ec596c9da` | 20261226120300 |

apply 5e2c7a90 → expect mark 20261226120000; apply b81d4f36 → expect mark 20261226120100; apply 94a6e3d7 → expect mark 20261226120200 (read back on ethio-staging by ruling 1). apply 20261226100300 → expect mark 20261226120300 (applied by the supervisor after this push: mark read back, `feed_index_ad_place_idx` valid; the supervisor's read of 2026-12-26 02:21 UTC, not mine).

`bun run db:proof --fresh` on 44ac213:

```
db:proof PASS — applied 755/755, acceptance check OK (200 write doors), CLI 2.120.0, cold, 189 s
db:proof PASS (production-shaped) — applied 755/755, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (200 write doors), CLI 2.120.0, cold, 180 s
```

## 10. Departures

- The branch is `cursor/s5-b`, as the brief's STEP 0 names it (ruling 1, decision 5).
- STOP 1 (the migration, STEP 3) → ruling 1. STOP 2 (STEP 6 needs `gh workflow`, which rule 50 forbids) → ruling 2.
- Step 7 ran before step 6: the bench needed the code pushed.
- Ruling 2's migration came without a migration stop (its decision 3).
- Ruling 2 changes `.github/workflows/feed-bench.yml`; the file's sha256 is `a1ce274b16dbc207e3c7a5085abab784fc6e084548d739a8e8879ebfdaaa165e`, the ruling's.
- `dev` moved during the task: [#264](https://github.com/tesfayekb/ethio-marketplace/pull/264) merged (847e1a00c). It touches `en-admin.ts`, `am-admin.ts` and `routeTree.gen.ts`, as the brief foresaw, and no file of ruling 2's patch. Nothing was merged or rebased; GitHub read the pull request as mergeable.
- Ruling 2's step 5 says to push this report when the run ends; its decision 3 says to push nothing when the preflight is red for file 4 alone. The report was committed and held, so that the run could be re-run on the same head. The supervisor's message after the apply replaced decision 3's "push nothing" for that run: push the report alone once every check is green.
- At stop 1 one command chained a commit and the push; the push hook refused it; the report was committed alone, then pushed.
- Correction to stop 1: it said CI's smoke lane would print the quality lines on that push. The lanes did not run.
- Extra: the FB-18 red-first run, and the page-size comparison, used copies under `/tmp/ethio-scratch/cursor-s5-b/` (`base`, `red`, `chunkdiff.ts`, logs). The folder is the operator's to remove.

First download, base f374e4bb7 against patch 2's tree, both built here (ruling 2 changes no file under `src/`): 348 chunks each, none joins or leaves, none moves 30 B or more gzipped. `wizard` +20 B (the dial in `src/lib/dials.ts`, imported by `src/features/posting/types.ts`), `en-admin` +20 B and `am-admin` +13 B (the job's name), `admin.operations` +15 B (`job-names.ts`), `index` +16 B and the rest chunk addresses. No ceiling moved.

## 11. CI

The base: the root `ci-status.md` named `b24a991`, not the base (stale); `gh run list` showed run 51810561049 on f374e4bb7, success.

Earlier runs of this pull request:

| Run | Commit | Red | Class and cause |
| --- | --- | --- | --- |
| 51815582977 | f1e24fb60 | preflight; component tests | (a) STAGING BEHIND, closed by the apply; NCP-1 4184 ms over 4000 (INC-1944) |
| 51825694115 | aad29cd2f | component tests | every test passed (8230); NCP-11 4307 ms and NCP-1 4060 ms over 4000 (INC-1944) |

Neither of these two was re-run. Feed bench 51838505771 on aad29cd2f, the operator's: MISS on the search shapes (ruling 2's table).

This push's run, [51877229357](https://github.com/tesfayekb/ethio-marketplace/actions/runs/51877229357) on 1b242fc71 (the last code is 44ac213; 1b242fc71 adds this report).

**Attempt 2: SUCCESS. Every check green** (`gh pr checks 265`: 46 pass, 0 fail, 2 skipping: the Lovable branch guard and the promote job). After file 4 was applied to ethio-staging, the operator re-ran the failed job; the preflight passed at 2026-12-26T02:24:51Z. The first six lines of `branches/cursor/s5-b/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `1b242fc71a2d3a3078d4cadd195659b95f51a95d` (short `1b242fc`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T02:24:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51877229357
```

Attempt 1: FAILURE. Its first six lines:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `1b242fc71a2d3a3078d4cadd195659b95f51a95d` (short `1b242fc`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-26T01:47:18Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51877229357
```

`gh pr checks 265` after attempt 1: 45 pass, 1 fail, 2 skipping.

- The one red: "E2E preflight (migration parity, staging)", class (a): `STAGING BEHIND: apply 20261226100300_c7f0b3a8-6d24-4e1b-93c5-0a8e7d21f94b.sql`. File 4 alone was missing, in all 28 attempts, the last at 01:39:07 UTC. Ruling 2, decision 3: named, no fix pushed, the run left to the supervisor.
- "Component tests" passed: 1133 files, 8496 tests (the run is of the merge with `dev`); `slow-tests: 8496 tests timed, 0 past 0.8 of their timeout (fail)`.
- Every browser lane passed; flaky (passed on retry): 0.

The search's quality, from this run's smoke lane:

```
search-quality: overall 108/110, empty 20/20, hidden shown 0
search-quality: en 38/38
search-quality: am 38/38
search-quality: am-latin 21/22
search-quality: mixed 11/12
search-quality: probe-om 16/20 (a probe: no mark)
search-quality: probe-ti 7/15 (a probe: no mark)
search-quality: probe-new 0/15 (a probe: no mark)
search-quality: missed q116 am-latin find "silkoch" (ስልኮች (smartphones)) read as "silkoch": c0244
search-quality: missed q141 mixed find "zeaot" (a misspelling of Zealot) read as "zeaot": no ad
```

## 12. Limits

- The Feed bench with file 4 has not run: owed, the supervisor's. The times with the index in ruling 2 are the supervisor's local copy, not mine.
- I applied nothing to ethio-staging; file 4's apply is the supervisor's.
- actionlint and gitleaks did not run on this machine; CI's pinned builds judge them.
- The browser tests were not re-run after ruling 2, which changes no file under `src/` and no spec.
- No screen in this task. The rules' staff doors, the finder per market, reader-language names, the rates' reference and the rates service's job follow in lane C5C. The probes (Oromo, Tigrinya, a language not yet added) carry no mark. The supervisor's earlier timing was on a local Postgres 16 with two shared cores, so the bench on ethio-staging is the judge.

## 13. Findings

The seven MINOR points of the self-review, all left; the supervisor puts them in lane C5C:

1. `supabase/migrations/20261226100100_…:107` selects `own`, which nothing reads.
2. Files 1 to 3 are 39537, 30405 and 59730 bytes, over rule 30's "about 25 KB".
3. `scripts/db-proof.sh:400` prints the search-quality lines only on a miss.
4. `src/routes/api/search.test.ts:79` sets `process.env` directly, not `vi.stubEnv`, as the feed's tests do (lane C5C, ruling 2).
5. `src/routes/api/search.ts:31` repeats the `size` and `after` shape of `feed.ts:45` (lane C5C, ruling 2).
6. `docs/features/feed-engine.md:53` says "Ten more shapes" and names ten; `scripts/feed-bench.ts:124` holds fifteen.
7. `scripts/feed-bench.ts:871,890`: a cut shape is written with `cards` 0, so the status file shows 0 answered and `findVerdict` (`:165`) adds an "answered 0" miss beside the time's, though nothing answered.

Others:

- For lane L5B: when `search_page` answers `relaxed`, `/api/feed/count` asked with the original words counts 0; the screen should count with `usedQuery`.
- `admin-categories-console.spec.ts` CT-8 had three flake-ledger lines since 20 December; its incident (INC-384) is older and marked fixed.
- `feed_index_listing_idx` is covered by the new index and goes in a later file (file 4's header).

## 14. Records

```
DEC — DEC-945: search_terms keeps no timestamps: a derived list, two lines of the allowlist scripts/conformance/schema-template.test.ts judges.
DEC — DEC-947: (25 Dec) the search goes before the currency filter, so the dial, the job's name and its one word travel with this lane.
INC — INC-1649: fixed by cursor-s5-b (file 1): in the category finder a likeness alone needs the search's least likeness.
INC — INC-1911: fixed by cursor-s5-b (file 1): a category whose words, filters or price rules changed queues its shown ads.
INC — INC-1915: fixed by cursor-s5-b (file 2): what an ad owes is read once.
INC — INC-1917: fixed by cursor-s5-b (patch 2): the bench's status file names a find shape within a tenth of its bar.
INC — INC-1919: fixed by cursor-s5-b (file 3): find_page hands the engine the cursor's values, never its text.
INC — INC-1920: fixed by cursor-s5-b (file 3): the cursor keeps the last step of the first page.
INC — INC-1921: fixed in part by cursor-s5-b (file 1): the stale periods, by the queueing of a changed category's shown ads.
INC — INC-1944: Stage 3's slow test NCP-1 (src/features/admin-notices/notice-control-page-states.test.tsx); NCP-11 of the same file was over the limit too on run 51825694115 (4307 ms).
INC — INC-1947: class: a lookup with no index of its own, so the planner's statistics choose its cost. CAUSE: search_ids in supabase/migrations/20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql looks each matching ad up in feed_index by the ad, the category and the place, and no index begins with the ad and holds the other two. With the bench's many places the planner read the whole place once for each match. The supervisor's own timing before the task used a copy whose ads stood in few places, where the planner chose the ad's own rows. FIX: the index feed_index_ad_place_idx on (listing_id, category_key, place_key): one descent for each match, whatever the statistics say. PREVENTION: a shape the database cuts is now written as a miss and the shapes after it are still timed (FB-18), so one run of the bench names every slow shape; the supervisor's tool bench-local.sh runs this bench's own seed and measure on a local copy before a task about finding ads is sent.
register row — a typed word finds an ad → search_norm / listing_search / search_query / $words → FRD-5 and scripts/search-quality → exceptions: name_folds.
changelog — Stage 5, lane C5B: the search. Typed words are one more filter of the find engine; GET /api/search; q on /api/feed/count; the frozen quality test in CI; five search shapes in the Feed bench; the index feed_index_ad_place_idx.
job row — search-terms · sql · search_terms_rebuild · every 1800 s (cron */30 * * * *) · rebuilds the word list search_terms.
```
