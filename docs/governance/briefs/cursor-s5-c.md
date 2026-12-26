Stage 5, Cursor's lane C5C, part 1 (DEC-946, DEC-851): the search's rules in staff's hands, and the find engine's small repairs. Base: dev 42fa03d2770e2f5c3480912bb7b7180780224774

Stem: `cursor-s5-c` (brief `docs/governance/briefs/cursor-s5-c.md` (new); report `docs/governance/reports/cursor-s5-c.report.md` (new)). Tier A (a new permission, staff doors, a scheduled check's functions). FLAGS: no-package-change, no-agents-change. One migration stop.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** Nothing is left to design: the database files, the lists, the client types, the code and the tests are in the package as two patches, built and run by the supervisor. Opus only if a red neither you nor the supervisor can diagnose (DEC-492).

THE PACKAGE: `c5c-1-database.patch` (sha256 8d078690cc2eb65ad23578eb487dd00f637b8996d5163e16b450c719ee1f1193) and `c5c-2-app.patch` (sha256 7752e7a3a87d3b85893f76aacc5a3c83b71dd578e7376756391dc1f9538f358c). Each is applied by `git apply` at its step, never retyped; a hunk that does not apply is a STOP with the refused hunk.

LOVABLE'S LANE: the branch check gives Cursor what these patches hold, but for the few lines that cannot stand without it: the new permission's name and its two help lines in the two admin locale files, the generated code list, and the first page's reader beside its own test. Lovable's, and not touched here: the admin Search page (lane L5B).

RED LAW: rule 00's THE RED LAW governs every push of this task: `bun run checks` whole before the first push; at most one fix push after a red; a test that existed at the base is not edited to turn it green; a red whose cause is in a migration is a STOP; no retry, planted row or raised timeout in place of a named cause.

THE SYSTEM (G0)
CONCERN: a rule every search reads is a row staff change through one door that checks it, and no code or migration has to change for a letter, a name, a number or a language.
MECHANISM: the search's rule tables of lane C5B, `search_folds`, `search_aliases` and `search_settings`, with their statement trigger's `search_rules_changed`; NONE YET for the doors (`git grep -n "admin_search_" 42fa03d27 -- supabase/migrations src scripts e2e` answers nothing) — built in contract 1 on the door shell, `door_context` and `door_refuse`, by the manifest's staff form.
CONSUMERS (grep of the Base): `search_norm`, `search_query`, `search_ids` and `catalog_find_refresh` read the rule tables — use them, unchanged; `ad_translation_jobs`, the translation queue — uses, by `admin_search_prepare`'s insert in the queue's own form.
COVERED HERE: the three rule tables and the preparing of a language. LEFT, each by name: the admin Search page (lane L5B); `catalog_find` per market (the wider-market plan's W7, which waits for its own lane); saved ads, saved searches, alerts, the note, the price-drop alert, the week and year of a price in the find's address, and the other unit's system in a filter's answer (C5C part 2).
CONFORMANCE GUARD: `scripts/doors/check-doors.test.ts` with `scripts/doors/check-doors.ts` — enumerates every browser-callable function against the manifest; fails on a door without its line, its permission or its refusals; and `scripts/conformance/find-readers.test.ts`, whose list gains the two doors that read `listing_search`. Both stand at the Base; their lists gain lines in patch 1.
GUARD BASE RUN: `git grep -c "admin_search_" 42fa03d27 -- scripts/doors/manifest.txt`: none.
EXCEPTIONS: one `reader-names-other` line of `scripts/doors/check-doors-allowlist.txt`, with its reason and its date: the languages are the reader's rows, never their own settings. No door is without a caller: SRU-1 and SRU-2 call all eight. So no line waits for a Lovable lane to take it out (`scripts/ci/lovable-branch-guard.sh`).
FIVE LENSES — security: `search:view` reads and `search:manage` writes, both global grants alone, a second factor at each write by the manifest's row; no role is given the permission here; every write has one audit line; the readers answer counts and rules, never an ad or a person; SRU-1 proves each refusal and that nothing was written. performance: `admin_search_prepare` is a bounded step of 2,000 ads; the seller's count of live ads reads the seller's own ads first (33 ms to 1.2 ms at 100,500 ads, local); the daily check computes what the ads owe once. failure modes: a fold that would chain, a number past its bound, a name of two words, a language not ready: each its own code, nothing written. consistency: one door a rule, one audit family `search.`. future growth: a script, a language or a number is a row; no language, market or currency is named in code.
FORWARD-SCAN: lane L5B's page calls the eight doors; C5C part 2 adds its own tables; the wider-market plan's W7 scopes the finder, not these rules. REGISTER: the search's row (lane C5B's) amended: its rules are written by the eight doors.

THE CONTRACTS (all in the patches; read them against these)

1. THE RULES' DOORS (file 1, `20261227100000_5a9d2e71-3c48-4b06-8f1d-7e2b94c6a035.sql`). The permission `search` (`view`, `manage`); each number's bounds beside it; `search_rules_changed` redeclared whole (the other names are read again when a letter's rule changes); the readers `admin_search_rules` and `admin_search_languages`; the doors `admin_search_fold_set`, `admin_search_fold_clear`, `admin_search_name_set`, `admin_search_name_clear`, `admin_search_number_set`, `admin_search_prepare`. Refusals: `badValue`, `foldChain`, `nothingChanged`, `oneWord`, `sameWord`, `pairExists`, `numbersCross`, `languageNotReady`.
2. THE REPAIRS (file 2, `20261227100100_c2f7a840-91be-4d35-a6d3-08e5b7f1c924.sql`). `seller_regular_live`, both forms (INC-1948); `feed_find_off` and `feed_index_rows_check` (new), `feed_find_repair`, `feed_index_check` and `feed_index_check_sweep` redeclared whole (INC-1910); `fx_table` names its `reference`, `admin_fx_rates` answers each rate as `text` beside the number (INC-1930). No signature, grant, dial or refusal changes, and no answer loses a member.
3. THE FIRST PAGE (`src/server/first-screen.ts`). An address that carries a find reads no plain page on the server (INC-2001, INC-1925): the browser's own read answers it.
4. THE BENCH AND THE PROOF. `scripts/feed-bench.ts`: a shape cut by the time limit is one miss, not two; `scripts/db-proof.sh` prints the search's marks on a pass too.
5. THE BROWSER TESTS. `e2e/search-rules.spec.ts` (new), SRU-1 and SRU-2, in patch 1: the door guard reads a browser test as a door's caller.
6. THE LISTS. The doors' manifest with its two allowlists, the public surface, the permission register, the acceptance doors' allowlist, the refusal classes, the shared-value tables, `scripts/e2e-select.ts`, the generated permissions and codes, the client types (ten functions), three strings in each admin locale file.

WRITERS: `search_folds`, `search_aliases`, `search_settings` — the six doors, and a migration. `ad_translation_jobs` — its own writers as today, and `admin_search_prepare`. `audit_log` — one line a write, by the shell's own helper. `resources`, `permissions` — file 1 alone. `search_aliases` in a browser test — SRU-2's own two words, removed after it.

GUARDS (resources): `scripts/conformance/perm-vocabulary.test.ts` with `scripts/conformance/perm-vocabulary.ts`: the resource `search` has its word in each locale file, in patch 1.
GUARDS (permissions): `scripts/conformance/perm-vocabulary.test.ts` with `scripts/conformance/perm-vocabulary.ts`, and `scripts/conformance/door-permissions.ts`: the generated permissions, in patch 1.

READERS: `e2e/admin-shell.spec.ts` reads the generated permissions by the admin sections' own doors; the eight new lines change nothing there. FE-13 (`e2e/feed-index.spec.ts`) asserts the exact list of counts `feed_index_check_sweep` answers: the redeclared body answers the same list.

CENSUSES THAT READ THE TWO ADMIN LOCALE FILES: `scripts/conformance/admin-guides.test.ts`, `scripts/conformance/strings-layers.test.ts` and `scripts/conformance/locale-imports.test.ts`: three keys more in each language, in the admin layer, read as the other permissions' keys are.

SCREEN FEEDS: `admin_search_rules` and `admin_search_languages` feed the admin Search page of lane L5B: the first answers `folds`, `names`, `numbers` (each with `least`, `most`, `whole`), `version`, `waiting`; the second `ads` and `languages` (each with `held`, `ready`, `waiting`, `mayPrepare`).

SEEDED GATES: the dial `staff_config`, spent by SRU-1 and SRU-2 a few times each for their own leased accounts; no feature switch and no real row is changed.

GATE REACH: the permission `search` is a new gate on new doors alone and no existing caller asks it; in SRU-1 and SRU-2 it is opened by a scratch role, which holds `admin_panel:access` too (`ADMIN_PANEL_PERMISSION` in `src/routes/admin.tsx` (cited only)) and is reaped after each test.

REFUSALS: contract 1's eight codes, each raised by `door_refuse`, each with its class in `scripts/conformance/refusal-classes.txt`, which `scripts/conformance/refusal-readers.test.ts` reads; `permissionDenied` and the second factor's are the shell's own.

USER CASES: the doors' answers of contract 1 (SRU-1, SRU-2); an address with a find opens as it did, without the server's plain page (FSP-11). No screen changes.

SCOPE, by area (the two patches' own paths, nothing beside them): `supabase/migrations/` (the two new files only); the lists and allowlists under `scripts/doors/`, judged by `scripts/doors/check-doors.test.ts` and `scripts/doors/permission-register.test.ts`; `scripts/acceptance-doors-allowlist.txt` and `scripts/public-surface-allowlist.txt`; under `scripts/conformance/` the refusal classes, the shared-value tables and `scripts/conformance/find-readers.test.ts`; db:proof's own script with `scripts/conformance/db-proof.test.ts`; `scripts/e2e-select.ts` with `scripts/e2e-select.test.ts`; `scripts/feed-bench.ts` with `scripts/feed-bench.test.ts`; `e2e/search-rules.spec.ts` (new); the generated code list under `src/lib/`; the first page's reader (contract 3) with `src/server/first-screen.test.ts`; the generated permissions; the client types file by patch 1 alone; three strings in each admin locale file, with `src/features/permissions/permission-help.test.ts`; `docs/features/search.md` and `docs/features/feed-engine.md`; the lane records. A mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls, byte for byte, named under Departures.

NEW STRINGS (three; the operator runs Sync keys after the Publish), in the admin layer, each in English and Amharic, in patch 1, never retyped: `admin.roles.perm.resource.search`, `admin.roles.perm.help.search.view`, `admin.roles.perm.help.search.manage`.

NOT IN SCOPE: every screen; the rest of `src/`; `.github/`; `.claude/`; `CLAUDE.md`; the user-facing list (no screen, no row).

OPEN PULL REQUESTS: #268 (`lovable/next`, another thread's Help list) adds other lines to `src/i18n/locales/am-admin.ts` and `src/i18n/locales/en-admin.ts`. Both patches were tried on that head merged with this Base and apply to it as they do to the Base, so either may merge first.

THE TURN, IN THIS ORDER
STEP 0 — `git fetch origin`; `git merge-base --is-ancestor 42fa03d27 origin/dev`: if it fails, the Base is not on dev; STOP before any change and push nothing. `git rev-parse 'origin/dev^{tree}'`: the supervisor built on the tree 40719b632e8606ffdfd534540c89f4609237c797; if dev's differs, paste `git diff --name-only 40719b632e8606ffdfd534540c89f4609237c797 origin/dev` in the census and go on (premise (2) and the patches judge it). On a NEW branch `cursor/s5-c` from origin/dev: `git switch -c cursor/s5-c origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-s5-c.md` (new; scripted copy; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-s5-c.md (Stage 5 lane C5C, part 1). Previous: ` + the line as it stands after "The brief in force: ". Remove from `scripts/conformance/briefs-allowlist.txt` every line keyed to a brief other than this one (`scripts/conformance/briefs.test.ts` judges it). Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-c.md --root .` and paste its output in the census. Then `git apply c5c-1-database.patch`, as one commit. Change nothing in it. If dev's newest mark is past 20261226130000, STOP and say so: the supervisor sends the files with later stamps.
STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the CONSUMERS line, each marked uses or bypasses after this task.
- definition: a rule of the search is every row of the three rule tables; a door of a rule is every function that writes one.
- tests: every existing test that reads `fx_table`, `admin_fx_rates` or `feed_index_check` (`rg -n "fx_table|admin_fx_rates|feed_index_check" src e2e scripts`), each with what it reads after this task: one member more, none less.
- lists: contract 6's, each cited with the test that reads it.
- old-file-readers: not applicable — no answer loses a member and no file moves.
- second-readers: not applicable — no export under `src/` changes.
- chunk-graph: not applicable — of the client's code only the generated code list changes, and it is types alone.
- environments: not applicable — no build option changes.
- mechanisms: the MECHANISM line's tables and functions, read before anything is applied.
- first-download: a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
- premises:
  - (1) the doors and the permission are new. SOURCE: `git grep -n -E "admin_search_|resource\.search" 42fa03d27 -- supabase/migrations src scripts` answers nothing; OPEN: a hit on dev means another lane added one: STOP before any change.
  - (2) the live bodies the files expect. SOURCE: each file's own pre-check carries the md5 of every function it redeclares, read by the supervisor on a schema replayed from the Base's migrations; OPEN: `bun run db:proof --fresh` is the proof, and a difference is a STOP.
- callee-codes: `door_context`, `door_refuse` and the audit helper: each one's answers and what each door does with it.
- whole-app-calls: the security lints, the doors manifest, the permission censuses and the failure crawl: each marked affected or not.
- findings: anything major outside the task, file and line.
- gate-reach: GATE REACH above.
- seeded-gates: SEEDED GATES above.
- user-cases: USER CASES above; no screen changes.
- permission-owner: `search:view` and `search:manage` are asked by the eight doors of file 1 alone; the operator gives them in the Roles console; a super admin holds them.
- queued: `rg -n "C5C|cursor-s5-c|INC-1910|INC-1930|INC-1948" roadmap.md docs/governance/briefs docs/governance/reports`.

STEP 2 — read the two files and the lists against contracts 1, 2 and 6; what they do not do as written there is a finding of the stop report, never an edit.

STEP 3 — the MIGRATION STOP: `bunx vitest run scripts` whole on the stop's tree, its last lines in the stop report; `docs/governance/reports/cursor-s5-c.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS with its last line and the lines of the search's quality, the pairing lines "apply 5a9d2e71 → expect mark 20261227120000; apply c2f7a840 → expect mark 20261227120100", and the md5 of every new or redeclared function body as `md5(replace(prosrc, chr(13), ''))`; push; `gh pr create --draft` into dev; STOP. The staging apply and the read-back follow.

STOP REDS: the staging preflight alone, until the apply; no other red.

STEP 4 — after `continue`: `git apply c5c-2-app.patch`, one commit.

STEP 5 — the browser tests by id, both projects, retries 0: SRU-1 and SRU-2. SRU-1 and SRU-2 were written by the supervisor and typechecked, not run: a defect in the test itself is yours to fix, without loosening what it asserts, and is named under Departures; a defect in a door is a STOP.

OWED RUN: `e2e/find.spec.ts`, `e2e/find-bar.spec.ts`, `e2e/search.spec.ts`, `e2e/exchange-rates.spec.ts` and `e2e/search-rules.spec.ts` (new), whole, both projects, retries 0.

STEP 6 — `bun run typecheck`; `bun run lint`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-c.md --at <the commit STEP 0 began from>` (its output pasted); the self-review (rule 80); `gh pr ready <number>`; ONE push; `gh pr checks <number> --watch --interval 60`; the report written while CI runs (rule 60), its push changing records only.

DECIDE-AND-NAME: a fix inside the new test; an id that turns out taken; the wording of the report.

RECORDS: DEC-851 (the search's rules are staff's rows behind the permission `search`, `view` and `manage`, global; a language is prepared in bounded steps; the lane C5C is delivered in two parts); the search's register row amended; INC-1910, INC-1925, INC-1930, INC-1948 and INC-2001 closed by this lane, at the production apply for those that live in file 2; the changelog line.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this turn changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: no screen in this task, so no person can reach the doors until lane L5B; the doors' rules hold for every market and the finder per market waits for the wider-market plan's lane; no test writes a letter's rule or a number (each is every visitor's at once): file 1's own proof does, under a rollback.

CHECKED under DEC-628 (CI judges), by the supervisor. Where: on the trial merge of #266 (tree 209614a90966); on this dev again: `bun run typecheck` exit 0 and `bunx vitest run scripts/conformance scripts/doors scripts/test-ids.test.ts` exit 0, Tests 893 passed (893). What: the whole pre-send run, its log ending "Tests  8480 passed (8480)", `bun run checks --no-tests` 39 PASS, 0 FAIL, 31 NOT RUN (what needs GitHub, a linux image or the tests, run above), Semgrep OK; both database files run with their proofs on a schema replayed from the Base's migrations; the Feed bench on a local copy of 100,500 ads, every shape within its bar; both patches apply to the Base and give the judged files. Not run here: SRU-1 and SRU-2 (no browser backend in this workspace).
