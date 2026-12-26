Stage 5, Cursor's lane C5B (DEC-921, DEC-945): the search. The words a buyer types become one more filter of the find engine, with one record an ad, one normaliser, one public route, and the frozen quality test in CI. Base: dev f374e4bb757b6afb06abd8891d6df359aa3de576

Stem: `cursor-s5-b` (brief `docs/governance/briefs/cursor-s5-b.md` (new); report `docs/governance/reports/cursor-s5-b.report.md` (new)). Tier A (a public route, a writer every listing path calls, the catalogue finder's normaliser). FLAGS: no-package-change, no-agents-change. One migration stop.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** Nothing is left to design: the database files, the route, the tests and the quality runner are in the package as two patches, built and run by the supervisor. Opus only if a red neither you nor the supervisor can diagnose (DEC-492).

THE PACKAGE: `c5b-1-database.patch` (sha256 4bea3c053e290b64af3cb039378da067157fb8eab5f692530293893b6d7f68e1) and `c5b-2-search.patch` (sha256 eb6ac720003f83d8d288cb42b164c3538fab651cbe25282309f4a25a939f5953). Each is applied by `git apply` at its step, never retyped; a hunk that does not apply is a STOP with the refused hunk.

LOVABLE'S LANE: the branch check gives Cursor what these patches hold, but for four small additions that a new job and a new route cannot stand without, as in the last database task: the dial `searchAddress` in `src/lib/dials.ts`, the job's line in `src/features/admin-operations/job-names.ts`, and its one name in `src/i18n/locales/en-admin.ts` and `src/i18n/locales/am-admin.ts`. Lovable's, and not touched here: the search page, the header's box and the admin page (lane L5B).

RED LAW: rule 00's THE RED LAW governs every push of this task: `bun run checks` whole before the first push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; a red whose cause is in a migration is a STOP; no retry, planted row or raised timeout in place of a named cause.

THE SYSTEM (G0)
CONCERN: a word a buyer types finds an ad that holds it, in any language and script, and every list, count, sort and later alert answers for words exactly as it does for a filter.
MECHANISM: the find engine's description, `find_normalise` and `find_ids` (newest declarations in `supabase/migrations/`), which gains the filter `$words`; NONE YET for the rest (`git grep -n -E "listing_search|search_query" -- supabase/migrations src scripts e2e` answers nothing at the Base) — built in contracts 1 to 3 as `search_norm` (the one normaliser), `listing_search` with its one writer `listing_search_refresh` inside `listing_find_refresh`, `search_query` (the one reader of a typed text) and `search_page`, to the Stage 5 baseline's part 7 and DEC-918's marks.
CONSUMERS (grep of the Base): `listing_find_refresh` and its callers — uses after file 2; `find_page` and `find_count` — use `$words` through `find_normalise`; `catalog_find_norm` in `catalog_find` and `catalog_find_refresh` — a call of `search_norm` after file 1; `listings.search_tsv` with its trigger `listings_search_tsv_refresh` — no reader, its writer goes in file 2; `name_folds` (`name_folds_rebuild`) — bypasses, on purpose: it folds look-alike letters across scripts to catch an imitated name, the opposite of keeping words apart.
COVERED HERE: all of them. LEFT, each by name: `search_folds` and the other rule tables edited by staff, `catalog_find` per market (the wider-market plan's W7), and an alert's use of `find_passes` — lane C5C; the screens — lane L5B; the column `listings.search_tsv` itself — a later file, once nothing deployed names it.
CONFORMANCE GUARD: `scripts/conformance/find-readers.test.ts` FRD-5 — enumerates every function whose newest text reads `listing_search`; fails on a planted reader; no allowlist; lands with patch 1. `scripts/search-quality/run.ts` (new) judges what the words find, in the smoke lane and in db:proof.
GUARD BASE RUN: `git grep -l -E "listing_search|search_terms" -- supabase/migrations src scripts e2e` at f374e4bb7: none.
EXCEPTIONS: DEC-945 (`search_terms` keeps no timestamps: a derived list, two lines of the allowlist `scripts/conformance/schema-template.test.ts` judges).
FIVE LENSES — security: every function is the service role's alone; the route is metered by address before any read; each word of the query is letters and digits quoted as a literal, so no typed text reaches a query's grammar; no log line holds the words; a draft, a removed, a screening or an expired ad has no record. performance: measured on a local copy of 100,000 ads (Limits); the work of a search follows its matches, never the size of the place, up to `many_matches`, and is a bounded walk above it. failure modes: a word nothing holds shortens the search and says so; a malformed cursor is `badCursor`; the word list may be minutes old and a word it lacks is asked of the records. consistency: one normaliser for the finder and the search; one description for the list, the count and the sorts. future growth: a language, a script, a name's other name or a number is a row; a market's scope joins the finder by its resolver.
FORWARD-SCAN: lane C5C's alerts keep a description with `q` and read `find_passes`; lane L5B's page reads the route; Stage 8's shop page may pass `q` to its own reader. REGISTER: a new row — "a typed word finds an ad" → `search_norm` / `listing_search` / `search_query` / `$words` → FRD-5 and `scripts/search-quality` → exceptions: `name_folds`.

THE CONTRACTS (all in the patches; read them against these)

1. THE RULES AND THE NORMALISER (file 1, `20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql`). Seven tables born closed; `search_norm`, `search_stem`, `search_roman_of`, `search_roman_key`; a statement trigger that raises the rules' version. `catalog_find_norm`, `catalog_find_version`, `catalog_find`, `catalog_find_refresh` redeclared whole: the finder reads words by the one normaliser; a likeness alone needs the search's least likeness (INC-1649); a category whose words, filters or price rules changed queues its shown ads (INC-1911, INC-1921's stale periods).
2. THE WORDS OF AN AD (file 2, `20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql`). `listing_search`, `search_terms` with the job `search-terms`; `listing_find_refresh`, `find_facets_off` (what an ad owes is read once, INC-1915) and `feed_find_repair` redeclared whole; two triggers; the old column's trigger, function and index dropped; every shown ad's record written in the file.
3. THE SEARCH (file 3, `20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql`). `search_query`, `find_filter_set`, `search_ids`, `search_page`; `find_passing`, `find_ids`, `find_normalise`, `find_page` redeclared whole. The order `best`: the level, the match, the newest (DEC-903). `find_page` hands the engine the cursor's values, never its text (INC-1919), and its cursor keeps the last step of the first page (INC-1920).
4. THE ROUTE (`src/routes/api/search.ts` (new)). GET `/api/search`: `q` 1 to 80 characters after trimming, the feed's parameters and find parameters; `auth: "anon"`, dial `searchAddress` by address; refusals `badQuery` 400 and the find routes' own; the answer is the feed's page through `src/routes/api/-page-answer.ts` (new), which `src/routes/api/feed.ts` now uses too, with `words`, `corrected`, `usedQuery`, `relaxed`. `/api/feed/count` takes `q`.
5. THE QUALITY TEST (`scripts/search-quality/` (new); DEC-918, DEC-925). The files `corpus.jsonl` and `set.jsonl` are frozen: never edited, whatever a run says. `search_quality_check` in `scripts/ci/local-backend-db.sh` runs one rolled-back transaction and judges it; the smoke lane has it as one step, db:proof calls the same function. G22: the named decision is DEC-918, its rule the marks in `scripts/search-quality/judge.ts` (new); no job is added to the workflow graph.
6. THE BENCH (`scripts/feed-bench.ts`). Five search shapes, each to the plan's row 'Search': 150 ms at the 95th percentile inside the database, by `find_bench`; the status file names a shape within a tenth of its bar (INC-1917).
7. THE BROWSER TESTS (`e2e/search.spec.ts` (new)). SRCH-1 to SRCH-6 and SDN-1 to SDN-3, route-level, signed out, on scratch ads.
8. THE LISTS. `scripts/doors/permission-register.txt`, `scripts/conformance/shared-value-tables.txt`, the table template's allowlist and `scripts/e2e-select.ts`.

WRITERS: `listings` — `scripts/feed-bench.ts` writes its scratch market's ads directly, as today, and this task puts no rule on the table: a trigger rewrites the written ad's own record. `listing_translations` — the same, no rule. `find_refresh_queue` — `catalog_find_refresh` joins `fx_apply`, by the same insert. `scheduled_jobs` — one row in file 2. `listing_search` — `listing_search_refresh` alone; `search_terms` — `search_terms_rebuild` alone; `search_fold_map` — its trigger alone; `catalog_find_marks` — `catalog_find_refresh` alone; the rule tables — file 1 alone. `scripts/feed-bench.ts` and `scripts/search-quality/run.ts` (new) write scratch rows, removed by the bench's cleanup and by the runner's ROLLBACK.

GUARDS (the new tables): FRD-5; `scripts/doors/permission-register.test.ts`; `scripts/conformance/schema-template.test.ts`; `scripts/conformance/lanes.test.ts` (the three rule tables with a statement trigger); STEP 1 names every other reader by `rg -n "listing_search|search_terms|search_folds|search_settings" scripts src e2e`.

GUARDS (listings): `scripts/admin-tables.test.ts`, `scripts/conformance/briefs.test.ts`, `scripts/conformance/e2e-codes.test.ts`, `scripts/conformance/listing-designation.test.ts` with `scripts/conformance/listing-designation.ts`, `scripts/conformance/listing-seed.test.ts`, `scripts/conformance/migration-guards.test.ts` with `scripts/conformance/migration-guards.ts` and `scripts/conformance/migration-reader.ts`, `scripts/conformance/pause-switches.ts`, `scripts/conformance/perm-vocabulary.test.ts`, `scripts/conformance/press.test.ts`, `scripts/conformance/screening-worker.test.ts`, `scripts/doors/check-doors.test.ts` and `scripts/doors/permission-register.test.ts` name the table; this task adds one AFTER UPDATE trigger, drops one BEFORE trigger and an index, and adds no column. The whole `scripts` suite was run on the patched tree (CHECKED).

GUARDS (scheduled_jobs): `scripts/conformance/scheduled-jobs.ts` reads the registry; this task adds the row `search-terms` with its cron line in the registry's form.

CENSUSES THAT READ THE TWO LOCALE FILES AND THE JOB'S NAME: `scripts/conformance/admin-guides.test.ts`, `scripts/conformance/perm-vocabulary.ts` with its test, `scripts/conformance/strings-layers.test.ts`, `scripts/conformance/locale-imports.test.ts` and `src/features/admin-operations/job-names.census.test.ts`: one key more in each language, in the admin layer, read as the other job names are.

CENSUSES THAT READ THE CHANGED ROUTES: `scripts/conformance/jobs.test.ts`, `scripts/conformance/dials.test.ts`; and, for the generated route tree, `scripts/conformance/failure-crawl.ts`, `scripts/conformance/non-null.test.ts`, `scripts/conformance/refusal-readers.test.ts`, `scripts/conformance/safe-href.test.ts`, `scripts/conformance/script-text.test.ts`, `scripts/conformance/type-casts.test.ts` and `scripts/conformance/user-facing.ts`.

THE UNIT AND ROUTE TESTS: SRQ-1 to SRQ-5, SQT-1 to SQT-5, FB-17, FRD-5.

SCREEN FEEDS: none in this task; lane L5B's page reads the route's `cards`, `steps`, `ladder`, `find`, `words`, `corrected`, `usedQuery` and `relaxed`, and `/api/feed/count`'s `count`.

SEEDED GATES: the dial `searchAddress` (240 an hour); no test changes a real row (G27). The quality runner turns one language public inside its rolled-back transaction, for the probes that carry no mark.

GATE REACH: SDN-2's limit is opened by its own address's counter row, which `afterEach` removes; every other test's few searches stay far under the dial.

REFUSALS: `badQuery` is `search_page`'s own by `door_refuse`; `badCursor`, `badFind` and the others are the readers' own, unchanged.

SCOPE, by area (the two patches' own paths, nothing beside them): `supabase/migrations/` (the three new files only); `scripts/search-quality/` (new) with `scripts/search-quality/run.test.ts` (new); the temporary backend's shared database steps under `scripts/ci/` and db:proof's own script, with `scripts/conformance/db-proof.test.ts`; `.github/workflows/local-backend-proof.yml` (one step); `scripts/doors/permission-register.txt` with `scripts/doors/permission-register.test.ts`; `scripts/conformance/shared-value-tables.txt` with `scripts/conformance/lanes.test.ts`; the table template's allowlist with `scripts/conformance/schema-template.test.ts`; `scripts/conformance/find-readers.test.ts`; `scripts/conformance/scheduled-jobs.test.ts` (the new job's name); `scripts/e2e-select.ts` with `scripts/e2e-select.test.ts`; `scripts/feed-bench.ts` with `scripts/feed-bench.test.ts`; the search, feed and count routes under `src/routes/api/` and the two modules beside them, with `src/routes/api/feed.test.ts`, `src/routes/api/feed.readers.test.ts` and the new route's test file; `e2e/search.spec.ts` (new); `docs/features/search.md` (new); the generated route tree by the build alone; the generated address permissions by their script alone, with `scripts/conformance/door-words.test.ts`; the client types file by the supervisor's patch alone; the lane records. A mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures.

NEW STRING (one; the operator runs Sync keys after the Publish): `admin.operations.jobs.name.search_terms`, English "Search word list", Amharic "የፍለጋ ቃላት ዝርዝር"; it travels in patch 1, never retyped.

NOT IN SCOPE: the rest of `src/lib/`, `src/features/` and `src/i18n/`; `src/server/`; the screens; `.claude/`; `CLAUDE.md`.

OPEN PULL REQUESTS: #264 (`lovable/next`, another thread's staff Inbox) adds other lines to the two locale files and to the generated route tree this task changes; the build writes the tree again. If it is merged first, the patches still apply or STOP by STEP 0's rule.

THE TURN, IN THIS ORDER
STEP 0 — `git fetch origin`; `git merge-base --is-ancestor f374e4bb7 origin/dev`: if it fails, the Base is not on dev; STOP before any change and push nothing. `git rev-parse 'origin/dev^{tree}'`: the supervisor built on the tree e80b878ff5cff03b0d7de4b04848d47e9c57544d; if dev's differs, paste `git diff --name-only e80b878ff5cff03b0d7de4b04848d47e9c57544d origin/dev` in the census and go on (premise (2) and the patches judge it). On a NEW branch `cursor/s5-b` from origin/dev: `git switch -c cursor/s5-b origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-s5-b.md` (new; scripted copy; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-s5-b.md (Stage 5 lane C5B). Previous: ` + the line as it stands after "The brief in force: ". Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-b.md --root .` and paste its output in the census. Then `git apply c5b-1-database.patch`, before any other change: the three migrations, the quality test with its step and its db:proof call, FRD-5, the lists and the job's name, as one commit. Change nothing in it. If dev's newest mark is past 20261226120000, STOP and say so: the supervisor sends the files with later stamps.
STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the CONSUMERS line, each marked uses or bypasses after this task.
- definition: a reader of an ad's words is every function that reads `listing_search`; a normaliser is every function that folds a typed word.
- tests: every existing test that reads `catalog_find`'s or `find_page`'s answer, or `listings.search_tsv` (`rg -n "catalog_find|catalog.find|find_page|search_tsv" src e2e scripts`), each with what it reads after this task.
- lists: contract 8's, each cited with the test that reads it.
- old-file-readers: every reader of `/api/feed`'s and `/api/feed/count`'s answer keys; the shapes are unchanged but for a cursor that carries one key more, which no client reads. `e2e/admin-shell.spec.ts:83` reads the generated permission list by the admin sections' doors alone, so the new address's line changes nothing there.
- second-readers: not applicable — `pageOf` and `pageAnswer` are new names; `feed.ts` exports what it did.
- chunk-graph: not applicable — no client module changes.
- environments: server and database only.
- mechanisms: the MECHANISM line's functions, read before anything is applied.
- first-download: a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
- premises:
  - (1) the dial and the job's name are new. SOURCE: `git grep -n -E "searchAddress|search-terms" f374e4bb7 -- src scripts` answers nothing; OPEN: a hit on dev means another lane added them: STOP before any change.
  - (2) the live bodies the files expect. SOURCE: each file's own pre-check carries the md5 of every function it redeclares, read by the supervisor on a schema replayed from the Base's migrations; OPEN: `bun run db:proof --fresh` is the proof, and a difference is a STOP.
  - (3) `listings.search_tsv` has no reader. SOURCE: `rg -n "search_tsv" src e2e scripts` names the client types alone, and in `supabase/migrations/` only its trigger, its index and doors that leave the column out; OPEN: any other reader is a STOP.
  - (4) the marks. SOURCE: `scripts/search-quality/judge.ts` (new), DEC-918. RED-FIRST: SQT-3 and SQT-4 fail a planted answer below each mark; CONTROL: the runner passes on the patched tree.
- callee-codes: `door_context`, `door_refuse`, `find_page`, `search_query`, `json_integer`, `json_numeric`, `json_uuid`: each one's answers and what `search_page` and the route do with each.
- whole-app-calls: the security lints, the doors manifest, the jobs census, the route censuses and the failure crawl: each marked affected or not.
- findings: anything major outside the task, file and line.
- gate-reach: GATE REACH: SDN-2's limit is opened by its own address's counter row.
- seeded-gates: SEEDED GATES: the dial `searchAddress`, 240 an hour, reached by SDN-2 through its own counter alone.
- user-cases: the route's answers of contract 4 (SRCH-1 to SRCH-6, SDN-1 to SDN-3, SRQ-1 to SRQ-5); no screen changes.
- permission-owner: not applicable — no staff door and no permission row in this task.
- queued: `rg -n "C5B|cursor-s5-b" roadmap.md docs/governance/briefs docs/governance/reports`.

STEP 2 — read the three files, the quality runner and the lists against contracts 1, 2, 3, 5 and 8; what they do not do as written there is a finding of the stop report, never an edit.

STEP 3 — the MIGRATION STOP: `bunx vitest run scripts` whole on the stop's tree, its last lines in the stop report; `docs/governance/reports/cursor-s5-b.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS with its last line and the lines of the search's quality, the pairing lines "apply 5e2c7a90 → expect mark 20261226120000; apply b81d4f36 → expect mark 20261226120100; apply 94a6e3d7 → expect mark 20261226120200", and the md5 of every new or redeclared function body as `md5(replace(prosrc, chr(13), ''))`; push; STOP. The staging apply and the read-back follow, then the types patch.

STOP REDS: the staging preflight alone, until the apply; no other red.

STEP 4 — after `continue`: the types patch (`git apply`), its own commit. Then `git apply c5b-2-search.patch`, `bun run build` (it writes `src/routeTree.gen.ts`) and `bun scripts/doors/door-types.ts` (it writes the new address's line in `src/features/permissions/door-permissions.generated.ts`; it needs the staging apply because the address itself does, being typed by the types patch), one commit.

STEP 5 — the browser tests by id, both projects, retries 0: SRCH-1 to SRCH-6 and SDN-1 to SDN-3 (each id free at the base: `rg -n "<id>" src scripts e2e`). They were written by the supervisor and typechecked, not run: a defect in the test itself is yours to fix and is named under Departures; a defect in the search is a STOP.

OWED RUN: `e2e/find.spec.ts`, `e2e/feed-route.spec.ts`, `e2e/feed-bench-path.spec.ts` and every spec that reads the category finder (`rg -l "catalog/find" e2e`), whole, both projects, retries 0.

STEP 6 — the Feed bench dispatched on this branch in a quiet window (`gh workflow run feed-bench.yml --ref cursor/s5-b`): the five search shapes and the earlier shapes against their bars, the seed's seconds beside `RUN_ALLOWANCE_MINUTES`; a miss is a STOP with its numbers; a seed that needs more minutes raises the allowance by the measured seconds and half as much again (DEC-412).

STEP 7 — `bun run typecheck`; `bun run lint`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-b.md --at <the commit STEP 0 began from>` (its output pasted); the self-review (rule 80); `gh pr ready <number>`; ONE push; `gh pr checks <number> --watch --interval 60`; the report written while CI runs (rule 60), its push changing records only.

DECIDE-AND-NAME: a fix inside `e2e/search.spec.ts` (new); the bench's allowance; the wording of the report.

RECORDS: the register row of the header; the INC status lines by number (INC-1649, INC-1911, INC-1915, INC-1917, INC-1919, INC-1920, INC-1921 in part); DEC-945; the changelog line; the job row; every number is assigned in the migration stop's ruling.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this turn changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; the marks of `scripts/search-quality/judge.ts` (new) and the bench's bars as written.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: no screen in this task; the rules' staff doors, the finder per market, the reader-language names, the rates' reference and the rates service's job follow in lane C5C; the probes (Oromo, Tigrinya, a language not yet added) carry no mark; the supervisor's timing was on a local Postgres 16 with two shared cores, so the bench on ethio-staging is the judge.

CHECKED under DEC-628 (the supervisor's whole pre-send run goes on beside this turn, and CI judges). Run on dev f374e4bb7 with both patches: all 754 database files replayed on a fresh local Postgres 16, every proof passing; the frozen search test on it, 108 of 110 launch searches, 20 of 20 empty, no hidden ad; `bun run typecheck` exit 0; `bunx vitest run scripts`, 1328 of 1329 passed, the one failure being this task's own line in the local checks' list, which #262 had made needless: the line was taken out and `scripts/ci/turn-checks.test.ts` then passed; the job, dial, route, feed and word-list tests under `src`, 179 passed; the format, lint and migration checks clean; both patches apply to that dev and give the judged files. The same search passed the whole pre-send run on the dev before it, with another lane's files beside it.
