Stage 5, Cursor's lane C5W (DEC-860, DEC-861, DEC-863): a search understands everyday words and places. Base: dev 468766b88fd57462f830d1447711961fb5ed5d1c

Stem: `cursor-s5-e` (brief `docs/governance/briefs/cursor-s5-e.md` (new); report `docs/governance/reports/cursor-s5-e.report.md` (new)). Tier A (three staff doors, the search's own functions, a dial of a public route). FLAGS: no-package-change, no-agents-change. One migration stop.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** Nothing is left to design: the database files, the lists, the client types, the routes and the tests are in the package as one patch, built and run by the supervisor. Opus only if a red neither you nor the supervisor can diagnose (DEC-492).

THE PACKAGE: `c5w-1-words.patch` (sha256 40561e5cea9c9c19aed4aed17bd2bfdba387e2d859945cbd9b0aa0051c9af329). It is applied by `git apply` at its step, never retyped; a hunk that does not apply is a STOP with the refused hunk.

LOVABLE'S LANE: the branch check gives Cursor every file of the patch but the client types and the two generated lists, which follow the database files. Lovable's, and not touched here: the words' table and its file upload on the admin Search page, and the header's box asking with `for=typing` and with the country looked at (the next Lovable lane).

RED LAW: rule 00's THE RED LAW governs every push of this task: `bun run checks` whole before the first push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; a red whose cause is in a migration is a STOP; no retry, planted row or raised timeout in place of a named cause.

THE SYSTEM (G0)
CONCERN: what a person types is understood by what people mean by it: the thing or the service a category holds, called by its everyday name, and the place where an ad is.
MECHANISM: the search's one record an ad (`listing_search_expected`, written by `listing_search_refresh` alone), its one reader of typed words (`search_query`) and the category finder's one index (`catalog_find_refresh`, `catalog_find`), all of lane C5B; the route's dials (`rate` in `src/server/route.ts`). NONE YET for the words themselves (`git grep -n "category_words" 468766b88 -- supabase/migrations src scripts e2e` answers nothing) — built in contract 1 as rows of data with a market, on the door shell (`door_context`, `door_refuse`).
CONSUMERS (grep of the Base): `search_query` is called by `find_normalise`, `search_page` and `saved_search_read` — uses, with no change of theirs: its answer keeps its form and gains one word's kind, `category`; `catalog_find` is called by `catalog_search` alone, and that by `src/server/catalog-find.server.ts` alone — both here; `listing_search_expected` by `listing_search_refresh` — unchanged.
COVERED HERE: everyday words reach their category and its ads (INC-2009); a place typed among the words finds the ads that are there (INC-2013); the finder reads the names people see and puts a category's own name and the visitor's own country first (INC-2014, INC-2015); the matches read while a buyer types spend a dial of their own (INC-2010). LEFT, each by name: a nightly job over the searches that found nothing, NONE YET, no name is given it here (lane C5W2, after the curator's words are in); the curator's list of about 300 test searches, which joins `scripts/search-quality` when it is delivered (DEC-864); the screens (Lovable's next lane).
CONFORMANCE GUARD: `scripts/conformance/find-readers.test.ts` — enumerates every function whose newest text reads `listing_search`; fails on a planted reader; `scripts/doors/check-doors.test.ts` with `scripts/doors/check-doors.ts` — every browser-callable function against the manifest; `scripts/conformance/dials.test.ts` — every dial spent through the registry. They stand at the Base; the first gains one member in the patch.
GUARD BASE RUN: `git grep -c "category_words" 468766b88 -- scripts/doors/manifest.txt`: none.
EXCEPTIONS: one `reader-names-other` line of `scripts/doors/allowances/standing-allowlist.txt` (each word names its category by its id alone); it stands until 2027-05-31 and no Lovable lane retires it, so `scripts/ci/lovable-branch-guard.sh` has nothing to admit.
FIVE LENSES — security: the words are closed to both browser roles; staff read them with `search:view` and change them with `search:manage`, and SRU-3 proves the refusals write nothing; a typed word never reaches a query as syntax: the normaliser leaves letters, digits and spaces, and every word is quoted; no typed word is logged. performance (100,500 test ads, local): a word with a category 13 ms for a page and 15 ms for its count, a phrase 14 and 15, a place 11 and 14; the bar is 150. failure modes: with no word stored a search reads as it does today; a word of a category with no ad finds nothing and the search goes on without it, as with any word nothing holds. consistency: the list, the count, a kept search and the matches read `search_query`, so they agree. future growth: a word is a row with a language and, where it belongs to one country, a market; no language, market or word is named in code.
FORWARD-SCAN: lane C5W2 writes rows with `source` `ai`; the next Lovable lane calls the three doors. REGISTER: the search's row (a typed word finds an ad) amended: `category_words`, the places, `search_category_of`.

THE CONTRACTS (all in the patch; read them against these)

1. THE WORDS AND THE FINDER (file 1, `20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql`). `category_words` (new, closed): a category, a language, a word or phrase, `main` or `also`, a market or none, its source and a note. `catalog_find_refresh` and `catalog_find_version` redeclared whole: the words join the finder's index as kind `synonym`, for the category and all below it. `catalog_find` and `catalog_search` are dropped and made anew with one argument more, `p_market`, null by default: a word of one market answers there alone, a whole word outranks a word that only begins alike, and a word and its plural are one word (the finder's terms gain `term_key`). The finder reads the old column `name_am` of a category or a question only where no approved translation stands (INC-2014), and its order is mended (INC-2015): a phrase that is a word of a category comes before its words met one by one, a whole word of a category's own name before another category's answer, a word of the country looked at before every country's. Every row `catalog_search` answers carries `live`: whether an ad that is shown stands in that category (DEC-868), so a screen offers no empty category. `consume_catalog_find_rate` is redeclared: it takes a dial up to 10,000 and a key the route hashes whole (INC-2016: it refused a dial past 120 and any key that was not a bare hash, so the raised dial and the typing key would have closed the finder). The file's proofs (b), (d), (e) and (f) hold these. `search_rules_changed` redeclared: a changed letter reads the words again.
2. THE SEARCH (file 2, `20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql`). `listing_search_expected` redeclared: an ad's record gains the names of its place and the places above it, at the weight that adds no rank, and marks no typed word can equal, for its categories and its country. `search_query` redeclared: an everyday word or phrase that no ad of its category writes is answered by that category's ads beside the ads that write it, and its entry says kind `category`. `search_terms_rebuild` and `find_search_off` redeclared. Every shown ad's record is written again in this file: on production's few ads a moment; 100,500 local test ads took 323 s.
3. STAFF'S DOORS (file 3, `20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql`). `admin_category_words`, `admin_category_words_set`, `admin_category_word_clear`, behind `search:view` and `search:manage`, which stand since cursor-s5-c. A file is judged row by row and nothing is written while one row is refused; the same file twice changes nothing.
4. THE ROUTES. `RateSpec` gains `only`, the requests a dial counts; `GET /api/search` with `for=typing` spends `suggestAddress` alone, every other search `searchAddress`; `GET /api/catalog/find` takes `market` and `for=typing`, and a typed read is counted under a key of its own, hashed whole in `src/server/catalog-find.server.ts`. The dials: `suggestAddress` 1,200 an hour (new), `searchAddress` 240 to 600 and `catalogFind` 120 to 300, because many people share one carrier's address.
5. THE LISTS. The doors' manifest and its allowlist, the public surface, the permission register, the acceptance doors' allowlist, the generated lists, the find readers' members, the client types.
6. THE TESTS. SRQ-6, CFR-6, RT-40 and one test of `src/server/catalog-find.test.ts`; SRCH-7 and SRCH-8 in `e2e/search.spec.ts`; SRU-3 in `e2e/search-rules.spec.ts`. CFR-3's expected call gains the finder's fourth argument: the contract changed, the assertion is not loosened.

WRITERS: `category_words` — `admin_category_words_set`, `admin_category_word_clear`, and `search_rules_changed` for the two read columns. `catalog_find_index` — `catalog_find_refresh` alone. `listing_search` — `listing_search_refresh` alone; `search_terms` — `search_terms_rebuild` alone.

GUARDS (route.ts): `scripts/conformance/routes.test.ts`, `scripts/conformance/telegram.ts` and `scripts/conformance/agents-lines.test.ts` name `src/server/route.ts`: the file keeps its path and its one `defineRoute`, and gains one optional member of `RateSpec`; none of the three changes.
GUARDS (category_words): `scripts/conformance/schema-template.test.ts`: the table is born with row security, its four closed policies and its two stamps.

READERS: `e2e/admin-shell.spec.ts` reads the generated permissions by the admin sections' own doors; the three new lines are doors of `admin/search` and change nothing it reads.

SCREEN FEEDS: none changes. The finder's answer keeps its form; the search's `words` may say `category`, which no screen reads yet.

SEEDED GATES: the dials `search:address` and `suggest:address`, spent on the tests' own address keys; no feature switch and no real row is changed; the words the tests write name the tests' own scratch categories and go with them.

GATE REACH: no gate is new. The staff doors SRU-3 asks are opened by the test's own staff account, given `search:view` first and `search:manage` after; the two dials are opened by an address key of the test's own.

REFUSALS: `badValue`, `badCursor`, `badShape`, `nothingChanged`, each raised by `door_refuse` and known to `scripts/conformance/refusal-classes.txt`, which `scripts/conformance/refusal-readers.test.ts` reads; the reasons of a refused row (`unknownCategory`, `unknownLanguage`, `badWord`, `badFit`, `unknownMarket`, `twice`, `badValue`) are members of the answer, given their words by the lane that draws them.

USER CASES: no screen changes. A visitor's search answers more ads: SRCH-7.

SCOPE, by area (the patch's own paths, nothing beside them): `supabase/migrations/` (the three new files only); `src/server/route.ts` with `src/server/route.test.ts`, the finder's server module of contract 4 with `src/server/catalog-find.test.ts`, `src/routes/api/search.ts` with `src/routes/api/search.test.ts`, `src/routes/api/catalog.find.ts` with `src/routes/api/catalog.find.test.ts`, and the dials' list, judged by `scripts/conformance/dials.test.ts` (unchanged); the lists of contract 5, each with the test that reads it; `e2e/search.spec.ts` and `e2e/search-rules.spec.ts`; `docs/features/search.md` and `docs/features/catalog-finder.md`. A mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures.

NEW STRINGS: none.

NOT IN SCOPE: every screen; the rest of `src/`; `.github/`; `.claude/`; `CLAUDE.md`; `scripts/search-quality/` (its files are frozen by the operator, DEC-918); the user-facing list (no screen, no row).

OPEN PULL REQUESTS: none that touches these paths.

THE TURN, IN THIS ORDER
STEP 0 — `git fetch origin`; `git merge-base --is-ancestor 468766b88 origin/dev`: if it fails, the Base is not on dev; STOP before any change and push nothing. `git rev-parse 'origin/dev^{tree}'`: the supervisor built on the tree b50319b6caf82f9fd3cf8ffe2e6e0fb515d273b0; if dev's differs, paste `git diff --name-only b50319b6caf82f9fd3cf8ffe2e6e0fb515d273b0 origin/dev` in the census and go on (premise (2) and the patch judge it). On a NEW branch `cursor/s5-e` from origin/dev: `git switch -c cursor/s5-e origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-s5-e.md` (new; scripted copy; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-s5-e.md (Stage 5 lane C5W). Previous: ` + the line as it stands after "The brief in force: ". Remove from `scripts/conformance/briefs-allowlist.txt` every line keyed to a brief other than this one (`scripts/conformance/briefs.test.ts`). Commit "cursor-s5-e: task saved"; not pushed alone. Then `git apply c5w-1-words.patch`, one commit.
STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the CONSUMERS line, each marked uses or bypasses after this task.
- definition: a word people call a category by is every row of `category_words`; its readers are `catalog_find_refresh`, `catalog_find_version`, `search_category_of`, `search_rules_changed` and the three doors.
- tests: every existing test that reads `/api/search`, `/api/catalog/find` or `catalogSearch` (`rg -n "api/search|catalog/find|catalogSearch" src e2e scripts`), each with what it reads after this task.
- lists: contract 5's, each cited with the test that reads it.
- old-file-readers: `rg -n '"exact"|"fuzzy"|"prefix"' src e2e`: each reader of a word's kind, and what it does with `category`.
- second-readers: `RateSpec` and `catalogSearch`: every caller, each unchanged by an optional member.
- chunk-graph: not applicable — no client code changes; `src/lib/dials.ts` is read by the server.
- environments: not applicable — no build option changes.
- mechanisms: the MECHANISM line's functions, read before anything is applied.
- first-download: a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
- premises:
  - (1) nothing of the words stands yet. SOURCE: `git grep -n -E "category_words|search_category_of|suggestAddress" 468766b88 -- supabase/migrations src scripts` answers nothing; OPEN: a hit on dev means another lane added one: STOP before any change.
  - (2) the live bodies the files expect. SOURCE: each file's own pre-check carries the md5 of every function it redeclares or drops, read by the supervisor on a schema replayed from the Base's migrations; OPEN: `bun run db:proof --fresh` is the proof, and a difference is a STOP.
  - (3) INC-2013, an ad in a place is not found by the place's name. CONTROL: file 2's proof (b) and SRCH-7 ask for the city, the region and the city's other name. SOURCE: the newest text of `listing_search_expected`, in `supabase/migrations/20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql`, writes no place's name.
  - (4) INC-2010, typing spends the search's own dial. CONTROL: SRCH-8 spends the typing dial and searches. SOURCE: `src/routes/api/search.ts` line 87 names one dial, `searchAddress`, for every request.
  - (9) INC-2009, no everyday word reaches a category. SOURCE: `git grep -c "category_words" 468766b88 -- supabase/migrations`: none. CONTROL: file 1's proof (b) and file 2's proofs (b), (c) and (d) write scratch words and find their categories and ads; SRCH-7 asks the same through the site.
  - (5) the frozen searches answer as before. SOURCE: `scripts/search-quality` on the supervisor's copy with these files: the same marks and the same two misses as without them; OPEN: `bun run db:proof` runs it again.
  - (6) INC-2014, a category answered to a name nobody sees any more. SOURCE: `supabase/migrations/20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql` line 391, the newest text of the finder's builder, reads the old column `name_am` without a condition; CONTROL: file 1's proof (d) gives a scratch category an old name and an approved one and reads the approved one alone.
  - (7) INC-2015, the finder's order. SOURCE: the curator's 150 test searches on the supervisor's copy of ethio-prod's categories and answers of 27 December: 121 found their category first before the change and 125 after it, with the same words. CONTROL: file 1's proof (e).
  - (8) INC-2016, the finder's counter under the new dial and the typing key. SOURCE: the live body of `consume_catalog_find_rate` on the Base refuses a limit past 120 and a key that is no bare hash; CONTROL: file 1's proof (f) asks the counted door at the typing dial, the unit test beside `src/server/catalog-find.server.ts` reads the hashed key, and SRCH-8 asks the real finder.
- callee-codes: `door_context`, `door_refuse`, `door_filter_categories` and `json_uuid`: each one's answers and what each door does with it.
- whole-app-calls: the security lints, the doors manifest, the dial census and the failure crawl: each marked affected or not.
- findings: anything major outside the task, file and line.
- gate-reach: GATE REACH above.
- seeded-gates: SEEDED GATES above.
- user-cases: USER CASES above.
- permission-owner: `search`, of cursor-s5-c; no role is given it here.
- queued: `rg -n "cursor-s5-e|C5W|INC-2009|INC-2010|INC-201[345]" roadmap.md docs/governance/briefs docs/governance/reports`.

STEP 2 — read the three files and the lists against contracts 1, 2, 3 and 5; what they do not do as written there is a finding of the stop report, never an edit.

STEP 3 — the MIGRATION STOP: `bunx vitest run scripts` whole on the stop's tree, its last lines in the stop report; `docs/governance/reports/cursor-s5-e.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS with its last line, the pairing lines "apply 6d0c2b8f → expect mark 20261229120000; apply b94e7a13 → expect mark 20261229120100; apply 2f71c5e8 → expect mark 20261229120200", and the md5 of every new or redeclared function body as `md5(replace(prosrc, chr(13), ''))`; push; `gh pr create --draft` into dev; STOP. The staging apply and the read-back follow.

STOP REDS: the staging preflight alone, until the apply; no other red.

STEP 4 — after `continue`: the browser tests by id, both projects, retries 0: SRCH-7, SRCH-8 and SRU-3. They were written by the supervisor and typechecked, not run: a defect in the test itself is yours to fix, without loosening what it asserts, and is named under Departures; a defect in a door is a STOP.

OWED RUN: `e2e/search.spec.ts`, `e2e/search-rules.spec.ts`, `e2e/post-wizard-finder.spec.ts`, `e2e/posting-routes.spec.ts` and `e2e/find-bar.spec.ts`, whole, both projects, retries 0.

STEP 5 — `bun run typecheck`; `bun run lint`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-e.md --at <the commit STEP 0 began from>` (its output pasted); the self-review (rule 80); `gh pr ready <number>`; before the ONE push read `gh run list --workflow feed-bench.yml --limit 1` and wait while that run is queued or in progress; `gh pr checks <number> --watch --interval 60`; the report written while CI runs (rule 60), its push changing records only.

DECIDE-AND-NAME: a fix inside a new test; an id that turns out taken; the wording of the report.

RECORDS: DEC-860 and DEC-861 (everyday words are data, read at once by a search; no outside call when a person searches) and DEC-868 (no empty category is offered: the finder's rows say whether an ad stands there); INC-2009, INC-2010, INC-2013, INC-2014, INC-2015 and INC-2016 closed by this lane, the first once the curator's file is imported; the search's register row amended; the changelog line.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this turn changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: until the curator's file is imported no word is stored and a search differs by its places alone; the category finder reads a new word at its next sweep, a search at once; until the next Lovable lane the header's box still asks without `for=typing`.

CHECKED under DEC-628 (CI judges), by the supervisor. Where: on this very tree. What: the whole pre-send run, its log ending "Tests 8727 passed (8727)", `bun run checks --no-tests` 38 PASS, 0 FAIL, 32 NOT RUN (what needs GitHub, a linux image or the tests, run above), Semgrep OK; the three database files run with their proofs on a schema replayed from the Base's migrations; the Feed bench on a local copy of 100,500 ads, every shape within its bar; the patch applies to the Base and gives the judged files. Not run here: SRCH-7, SRCH-8 and SRU-3 (no browser backend in this workspace).
