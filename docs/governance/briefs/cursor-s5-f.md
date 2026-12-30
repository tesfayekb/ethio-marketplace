Stage 5, Cursor's lane C5W2 (DEC-861, DEC-878, DEC-949): the last database work of the search. Base: dev b1c7ba58e1858c345d26e058b027e70b5f38df7c

Stem: `cursor-s5-f` (brief `docs/governance/briefs/cursor-s5-f.md` (new); report `docs/governance/reports/cursor-s5-f.report.md` (new)). Tier A (two staff doors, the search's reader of a price, a public reader, a nightly job behind the AI's switch). FLAGS: no-package-change, no-agents-change. One migration stop.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** Nothing is left to design: the database files, the lists, the client types, the routes, the job and the tests are in the package as one patch, built and run by the supervisor. Opus only if a red neither you nor the supervisor can diagnose (DEC-492).

THE PACKAGE: `c5w2-1-lane.patch` (sha256 ef8ebd8e9865db9f735936bbc08259b4796e6d8b65a961a1b0846665aee048eb). It is applied by `git apply` at its step, never retyped; a hunk that does not apply is a STOP with the refused hunk.

LOVABLE'S LANE: the branch check gives Cursor the database, the server, the routes, the browser tests and `scripts/`. The patch also carries files under `src/` that follow them: the client types and one generated list, four words of the AI page in English and Amharic, the address's list of periods (its test holds the route's list and this one equal), and the time limit of every test that walks the whole tree, which the new guard of contract 6 demands in the same landing. Lovable's, and not touched here: the price boxes that send `pany`, and the pages that read `compare` from the category tree (the next Lovable lane).

RED LAW: rule 00's THE RED LAW governs every push of this task: `bun run checks` whole before the first push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; a red whose cause is in a migration is a STOP; no retry, planted row or raised timeout in place of a named cause.

THE SYSTEM (G0)
CONCERN: a buyer's question is read the same way by every part of the search: an amount in any currency, a word nobody taught the site yet, and which categories offer Compare.
MECHANISM: `find_normalise`, the one reader of a find (its newest text in `supabase/migrations/20261227130000_7d3f0a52-84c6-4b1e-9f27-3e6a51c8d094.sql`); the leased job's one frame, `src/server/jobs/job-core.ts`, and the one AI gateway, `src/server/ai/gateway.ts` (cited only: `scripts/conformance/ai-response-schema.test.ts` and `scripts/conformance/executor-hooks.test.ts` name it, and neither changes); the category tree's one route, `src/routes/api/categories.tree.ts`. NONE YET for the words a search finds nothing by (`git grep -n "search_misses" b1c7ba58e -- supabase/migrations src scripts e2e` answers nothing) — built in contract 3 as one closed table with one writer.
CONSUMERS (grep of the Base): `find_normalise` is called by the feed's, the count's, the search's and the saved search's functions — uses, with no change of theirs: a price without `any` reads as before; `get_category_tree_version` by the tree's route, the site map and `catalogue_answer_version` — uses; `/api/categories/tree` by `src/features/categories/category-tree.ts` and `src/server/first-screen.ts` — uses: a node gains one member they do not read yet; `RateSpec` by every route that declares a dial — unchanged by its narrower type.
COVERED HERE: an amount asked of every currency (INC-2030); the six periods of a price (INC-1945); the staff doors' audit of a changed letter and the failed translations (INC-2004); the words nobody found (DEC-861); the switch for Compare (DEC-878); a dial's choice before the parse (INC-2028); the guards of contract 6 and the browser test's repair of contract 8. LEFT, each by name: the twelve writers no screen calls, each a line of the new allowlist (the main supervisor's); the two screens' parts (the next Lovable lane).
CONFORMANCE GUARD: `scripts/conformance/scan-limits.test.ts` (new) — enumerates every test that walks the tree; fails on a planted walk without its own limit; `scripts/conformance/uncalled-writers.test.ts` (new) — enumerates every database function that writes; fails on a planted writer that a test alone calls; its allowlist `scripts/conformance/uncalled-writers-allowlist.txt` (new), each line until INC-2032. Standing: `scripts/doors/check-doors.test.ts`, `scripts/conformance/catalogue-readers.test.ts`, `scripts/conformance/dials.test.ts`.
GUARD BASE RUN: `bunx vitest run scripts/conformance/uncalled-writers.test.ts scripts/conformance/scan-limits.test.ts` at b1c7ba58e: tests that walk the tree with no limit of their own (each gets one in the patch), and the twelve writers of the new allowlist, each a line there until INC-2032.
EXCEPTIONS: the twelve lines of the new allowlist, each until INC-2032.
FIVE LENSES — security: `search_misses` is closed to both browser roles; it keeps letters alone (a number, an address or a name with a digit is never kept), never who asked: one salted mark of the first address stands until a second one asks and then goes; the job's words reach the AI as quoted material, its answer is parsed by a schema and taken only when it names a category that was offered; the feature ships off with its own day's budget. performance (local copies): `category_compares` 13 ms, asked only when the tree is built anew; the tree's version 2.5 ms; a counted word is one statement after the answer is known, for a search a person pressed for, on its first page alone. failure modes: a count that fails changes nothing for the buyer; a job with its switch off, its budget spent or an answer out of shape files nothing and says so in its run; a currency with no rate says `noRate`. consistency: the list, the count, a kept search and the matches read `find_normalise`, so they agree. future growth: a word is a row with a language; no language, market, currency or category is named in code.
FORWARD-SCAN: the next Lovable lane reads `compare` and sends `pany`. REGISTER: the search's row amended (`search_misses`, the job `search-words`); the category tree's row amended (`category_compares`).

THE CONTRACTS (all in the patch; read them against these)

1. A PRICE ASKED OF EVERY CURRENCY, THE STAFF'S REPAIRS AND THE WORDS A CATEGORY MAY HOLD (file 1, `20261230100000_5e2b9c74-1a6d-4f83-b0e7-93c4d816af25.sql`). `find_normalise` redeclared: a price may say `any` beside a currency; the amounts are then read in that currency and met by the comparison price every ad holds. `admin_search_fold_set` and `admin_search_fold_clear` redeclared: the audit names each name and word a changed letter took with it, and a letter is removed as it was kept. `admin_search_prepare` redeclared: an ad whose translation failed for good is queued again. `categories.capabilities` may hold `compare` and `no_compare`, and the import's list reads the same.
2. THE ROUTE. `GET /api/feed`, its count and the search take `pany=1`; the periods are the six an ad may hold.
3. THE WORDS NOBODY FOUND (file 2, `20261230100100_c8f14d30-7b92-4e6a-a5d1-20e96b3f7c48.sql`). `search_misses` (new, closed), `search_miss_note`, `search_miss_claim`, `search_miss_record`; the job `search-words` at 02:25 UTC, `src/server/jobs/search-words.ts`, with one AI call a night at most; the feature `search_words`, off. What it files is an everyday word with the source `ai`, which staff see and remove on the Search page of the admin.
4. WHICH CATEGORIES OFFER COMPARE (file 3, `20261230100200_a47e63b2-0c95-4d18-8f6a-5b1d92e7c340.sql`). `category_compares` (new, a public reader of ids): the category's own word decides, `no_compare` before `compare`; with neither, three filters or more offer it. `get_category_tree_version` redeclared: the version follows the questions' links. `GET /api/categories/tree` lays `compare: true` on each such node.
5. THE DIAL'S TYPE. A dial spent before the parse can no longer declare which requests it counts.
6. THE GUARDS of the header, and `openFindList` (`e2e/helpers/find-scene.ts`), which refuses an address the list would drop in silence.
7. THE LISTS. The doors' manifest, the public surface, the permission register, the catalogue's readers, the AI tasks' versions, the features that ship off, the scheduled jobs, the generated codes, the client types.
8. THE TESTS. TREE-9; the job's SWJ-1 to SWJ-4 and SWT-1 to SWT-3; SRQ-7; RT-41; FNDR-8; FND-14 and FND-15 in `e2e/find.spec.ts`; SRCH-9 in `e2e/search.spec.ts`. SRCH-7's everyday word gets a fixed end with a vowel (INC-2037: English drops a plural's s only after one); no assertion changes. TREE-5 and TREE-6 name the one read the route gained.

WRITERS: `search_misses` — `search_miss_note`, `search_miss_claim`, `search_miss_record`. `category_words` — the two staff doors and `search_miss_record`.
WRITERS: `categories` — `scripts/feed-bench.ts`: it plants the bench's own categories with no word in `capabilities`; this task widens the list of words the column may hold and puts no other rule on it.

GUARDS (route.ts): `scripts/conformance/routes.test.ts`, `scripts/conformance/telegram.ts` and `scripts/conformance/agents-lines.test.ts` name `src/server/route.ts`: the file keeps its path and its one `defineRoute`; none of the three changes for it.
GUARDS (tasks.ts): `scripts/conformance/ai-providers.test.ts` and `scripts/conformance/ai-tools.test.ts` read `src/server/ai/tasks.ts`: the new task names a provider and a model that stand there and asks for no tool; neither changes.
GUARDS (categories): `scripts/conformance/catalogue-readers.test.ts` with `scripts/conformance/catalogue-readers.ts` (the new reader has its line), `scripts/conformance/door-args.test.ts`, `scripts/conformance/e2e-scratch-removal.test.ts`, `scripts/conformance/migration-guards.test.ts` with `scripts/conformance/migration-guards.ts`, `scripts/conformance/registry-walks.test.ts` and `scripts/doors/permission-register.test.ts`: the task adds one word list to a column and no column, and FND-15 changes its own scratch categories alone; none of them changes but the reader's line.
GUARDS (search_misses): `scripts/conformance/schema-template.test.ts`: the table is born with row security, its four closed policies and its two stamps.

READERS: the readers of a tree node take the members they know and leave the new one; `e2e/posting-routes-catalog.spec.ts` and `e2e/i18n-coverage.spec.ts` read the tree by ids and names and change nothing they read. SRU-1 and ASP-2 (`e2e/search-rules.spec.ts`) call `admin_search_fold_clear` and read the answer's code and the audit's actions, which stay; the audit's details gain `gone`, which neither reads.

SCREEN FEEDS: the AI page's list of features gains one row, off; the operations page's list of jobs gains one row; Admin, Search draws a word of the source `ai` in the table that stands.

SEEDED GATES: the tests' own address keys, categories, currencies and words, which go with them; no feature switch and no real row is changed.

GATE REACH: no gate is new. The search's and the finds' dials are opened by the tests' own address keys; the job's switch `search_words` is not reachable from a browser test, and SWJ-1 to SWJ-4 hold it with the gateway's answer planted.

REFUSALS: `noRate`, known to `scripts/conformance/refusal-classes.txt`, which `scripts/conformance/refusal-readers.test.ts` reads; it joins the codes `save_search` may answer.

USER CASES: no screen changes in this lane.

SCOPE, by area (the patch's own paths, nothing beside them): `supabase/migrations/` (the three new files only); `src/server/` and `src/routes/api/` with their tests; the lists of contract 7, each with the test that reads it; the tests that walk the tree (contract 6) under `src/` and `scripts/`; `src/features/feed/find-spec.ts` with `src/features/feed/find-spec.test.ts`; the two locale files of the AI page's words; `e2e/`; `docs/features/`. A mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures.

NEW STRINGS (written by the supervisor, both languages in the patch): `admin.ai.feature.search_words`, `admin.ai.about.search_words`, `admin.operations.jobs.name.search_words`. After the Publish the operator presses Sync keys on the Translations page.

NOT IN SCOPE: every screen; the rest of `src/`; `.github/`; `.claude/`; `CLAUDE.md`; `scripts/search-quality/` (its files are frozen by the operator, DEC-918).

OPEN PULL REQUESTS: none is open into dev.

THE TURN, IN THIS ORDER
STEP 0 — `git fetch origin`; `git merge-base --is-ancestor b1c7ba58e origin/dev`: if it fails, the Base is not on dev; STOP before any change and push nothing. `git rev-parse 'origin/dev^{tree}'`: the supervisor built on the tree b60ebeb33cff019b665f62c964254295acdd5fef; if dev's differs, paste `git diff --name-only b60ebeb33cff019b665f62c964254295acdd5fef origin/dev` in the census and go on (premise (2) and the patch judge it). On a NEW branch `cursor/s5-f` from origin/dev: `git switch -c cursor/s5-f origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-s5-f.md` (new; scripted copy; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-s5-f.md (Stage 5 lane C5W2). Previous: ` + the line as it stands after "The brief in force: ". Remove from `scripts/conformance/briefs-allowlist.txt` every line keyed to a brief other than this one (`scripts/conformance/briefs.test.ts`). Commit "cursor-s5-f: task saved"; not pushed alone. Then `git apply c5w2-1-lane.patch`, one commit.
STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the CONSUMERS line, each marked uses or bypasses after this task.
- definition: a word nobody found is every row of `search_misses`; its readers are its three functions.
- tests: every existing test that reads the feed's price or the category tree (`rg -n "pmin|categories/tree" src e2e`), each with what it reads after this task.
- lists: contract 7's, each cited with the test that reads it.
- old-file-readers: `rg -n "allow_listings" src/features/categories src/server`: each reader of a tree node, unchanged by one member more.
- second-readers: `RateSpec`: every declaration, each still accepted by the narrower type.
- chunk-graph: not applicable — no client code changes but one list of periods and the words of an admin page.
- environments: not applicable — no build option changes.
- mechanisms: the MECHANISM line's files, read before anything is applied.
- first-download: a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
- premises:
  - (1) nothing of this stands yet. SOURCE: `git grep -n -E "search_misses|category_compares|search_words" b1c7ba58e -- supabase/migrations src scripts` answers nothing; OPEN: a hit on dev means another lane added one: STOP before any change.
  - (2) the live bodies the files expect. SOURCE: each file's own pre-check carries the md5 of every function it redeclares, read by the supervisor on ethio-staging on 29 December and on a schema replayed from the Base's migrations; OPEN: `bun run db:proof --fresh` is the proof, and a difference is a STOP.
  - (3) INC-2030, an amount under every currency is read in the reference currency alone. SOURCE: `supabase/migrations/20261227130000_7d3f0a52-84c6-4b1e-9f27-3e6a51c8d094.sql` line 184; CONTROL: FND-14.
  - (4) INC-1945, a price by the week or the year is refused in an address. SOURCE: `src/routes/api/-find-query.ts` names four periods; CONTROL: FSPEC-8 holds the route's list and the address's equal to the six an ad may hold.
  - (5) INC-2004, the audit of a changed letter. SOURCE: `supabase/migrations/20261227100000_5a9d2e71-3c48-4b06-8f1d-7e2b94c6a035.sql`; CONTROL: file 1's proofs (c) and (d).
  - (6) INC-2028, a dial spent before the parse could name a choice nobody reads. SOURCE: `src/server/route.ts`; CONTROL: RT-41.
  - (7) INC-2037, a random word may keep its plural's s. SOURCE: `e2e/search.spec.ts` line 41 draws letters with no vowel asked; CONTROL: SRCH-7 with the fixed end.
- callee-codes: `door_context`, `door_refuse`, `search_norm`, `find_scope`: each one's answers and what each caller does with it.
- whole-app-calls: the security lints, the doors manifest, the dial census and the failure crawl: each marked affected or not.
- findings: anything major outside the task, file and line.
- gate-reach: GATE REACH above.
- seeded-gates: SEEDED GATES above.
- user-cases: USER CASES above.
- permission-owner: `search`, of cursor-s5-c; no role is given it here.
- queued: `rg -n "cursor-s5-f|C5W2|C5K|INC-1945|INC-2004|INC-2028|INC-203[037]" roadmap.md docs/governance/briefs docs/governance/reports`.

STEP 2 — read the three files and the lists against contracts 1, 3, 4 and 7; what they do not do as written there is a finding of the stop report, never an edit.

STEP 3 — the MIGRATION STOP: `bunx vitest run scripts` whole on the stop's tree, its last lines in the stop report; `docs/governance/reports/cursor-s5-f.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS with its last line, the pairing lines "apply 5e2b9c74 → expect mark 20261230120000; apply c8f14d30 → expect mark 20261230120100; apply a47e63b2 → expect mark 20261230120200", and the md5 of every new or redeclared function body as `md5(replace(prosrc, chr(13), ''))`; push; `gh pr create --draft` into dev; STOP. The staging apply and the read-back follow.

STOP REDS: the staging preflight alone, until the apply; no other red.

STEP 4 — after `continue`: the browser tests by id, both projects, retries 0: FND-14, FND-15, SRCH-7 and SRCH-9. They were written by the supervisor and typechecked, not run: a defect in the test itself is yours to fix, without loosening what it asserts, and is named under Departures; a defect in a door is a STOP.

OWED RUN: `e2e/find.spec.ts`, `e2e/find-bar.spec.ts`, `e2e/search.spec.ts`, `e2e/saved-searches.spec.ts` and `e2e/posting-routes-catalog.spec.ts`, whole, both projects, retries 0.

STEP 5 — `bun run typecheck`; `bun run lint`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-f.md --at <the commit STEP 0 began from>` (its output pasted); the self-review (rule 80); `gh pr ready <number>`; before the ONE push read `gh run list --workflow feed-bench.yml --limit 1` and wait while that run is queued or in progress; `gh pr checks <number> --watch --interval 60`; the report written while CI runs (rule 60), its push changing records only.

DECIDE-AND-NAME: a fix inside a new test; an id that turns out taken; the wording of the report.

RECORDS: DEC-861 (its nightly part), DEC-878 and DEC-949 (the switch for Compare); INC-1945, INC-2004, INC-2028, INC-2030 and INC-2037 closed by this lane; INC-1394, INC-2006 and INC-2033 get their guards; INC-2032 stays open with its twelve lines; the two register rows amended; the changelog line.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this turn changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the feature `search_words` ships off, so no word is filed until the operator turns it on; until the next Lovable lane the price boxes ask for a currency and every category offers Compare.

CHECKED (cursor, base b1c7ba58e, head b1c7ba58e+edits): `1212 test files run, Tests  8991 passed (8991);bun run checks --no-tests: checks: 38 PASS · 0 FAIL · 32 NOT RUN · 867s · --no-test;Semgrep OK (pinned 1.179.0, 118 changed files, no ERROR)`
