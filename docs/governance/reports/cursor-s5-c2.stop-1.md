MIGRATION — cursor-s5-c2 part 1: six migration files (the helpers, the free slot, the audit rows, the public readers and the intake, the ad edit, the staff searches), the lists of contract 10 and contract 9's guard; STEP 3, awaiting the supervisor's `continue`
DONE: STEP 0 (branch `cursor/s5-c2` from origin/dev 71d6b30ca; brief saved bare, sha256 equal to the carrier's 98e833fe352d2de82ce74f5d22f5591652623af9decac8b9cf65b2f994492823; roadmap line 3; check-go "no finding" at the Base), STEP 1 (the census, below), STEP 2 (six migrations, then the lists of contract 10 and the guards of contracts 4, 7 and 9, each with its planted fixture), STEP 3 up to this push.
LEFT: STEP 4 (the types patch, by the supervisor's file), STEP 5 (site-origin.ts and its consumers, the sitemap routes on the admin client, the intake's NULL answer, the SIO guard with its allowlist), STEP 6 (the unit tests SLB-11 and SLB-12 in scripts/public-surface.test.ts, SIO-1 to SIO-6, EDC-1 to EDC-4; the classes they judge are already on the allowlist lines), STEP 7 (PBR-1 to PBR-4, ERRO-9, the owed run), STEP 8 (gates, one push, CI, the completion report with the docs/features updates and section 14).
CI: (the Base's, read again by `git fetch origin ci-evidence` just before this push, G67)
# CI Status (auto-generated — do not edit by hand)

- Commit: `71d6b30ca6c2e16971db1deb10aebedabea08224` (short `71d6b30`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T05:42:58Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50734684306
FILES:
docs/governance/briefs/cursor-s5-c2.md
roadmap.md
scripts/check-migrations.sh
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/fixtures/bad-raw-search-example.sql
scripts/fixtures/bad-sql-cast-example.sql
scripts/fixtures/good-raw-search-example.sql
scripts/fixtures/good-sql-cast-example.sql
scripts/public-surface-allowlist.txt
src/features/admin-listings/listing-refusals.ts
src/features/admin-listings/photo-remove.ts
src/features/admin-listings/undo-edit.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
supabase/migrations/20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
supabase/migrations/20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
supabase/migrations/20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
supabase/migrations/20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
supabase/migrations/20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
docs/governance/reports/cursor-s5-c2.stop-1.md
Review: READY · 0 BLOCKER · 2 MAJOR · 3 MINOR · on d66b059 · tree 95677d33d80001b4afc10a25801a67a4c9949f4c

SELF-REVIEW (rule 80, read on `git diff 71d6b30ca..HEAD`, 26 files, the six migrations 2912 of the 3517 added lines):
1 SCOPE — outside the brief's file lists, each named under Departures: `scripts/conformance/migration-reader.ts` and `.test.ts`, `scripts/conformance/migration-guards.ts` (the linter's own modules: CF-SQLC-1/2 and contract 9 live there), `scripts/conformance/wired.test.ts` (names the two new reader modes), `scripts/conformance/pause-switches.ts` and `.test.ts`, `src/features/admin-listings/{listing-refusals,photo-remove,undo-edit}.ts`, `src/lib/door-codes.generated.ts` (the pause census, the three word maps and the generated codes are the standing-guard mechanical edits the SCOPE clause allows; the linter modules and `wired.test.ts` are Departure 4). Files the brief names and this stop does not yet change: STEPS 4 to 7's files, by design.
2 BEHAVIOUR CONTRACT — each changed function differs from its newest live body only by the named lines (the post-check of every file proves it: the new body with the changes put back has the old md5). The one answer that changes shape outside the brief's own words: a paused edit that goes to review now ends `RETURN public.door_refused('edit_my_listing','revise','paused:posting')` where the old body raised the refusal with `PERFORM door_refuse` (contract 5's own line); the pause census had to learn that form (Departures).
3 BANNED PATTERNS — none found: `git diff 71d6b30ca..HEAD` read for `?? '`, `as unknown as`, `: any`, `!` assertions, `@ts-ignore`, `.only`, `.skip`, `waitForTimeout`, `new RegExp` (the only `!` hits are shell negations in `check-migrations.sh`); every proof that writes a row keys it on `e2e-mig-` and ends in a sentinel rollback (file 1's proofs write none); every new function is born closed and its closers restate REVOKE/GRANT; no key- or secret-shaped text (the diff read for it; table names and the word "token" in allowlist reasons only).
4 ONE MECHANISM — the new mechanisms (the four `json_*` readers and `like_contains`; the anon classes) land with their guards in the same stop: CF-SQLC-1/2 (self-tested on `bad-sql-cast-example.sql` and `bad-raw-search-example.sql`, wired in `wired.test.ts`), contract 9's seven tables (MGR-34), SLB-11/12 (STEP 6). Siblings that bypass: the seven other functions with a `->>` cast of a `p_` argument and no `invalid_text_representation` branch (listed under the census, premise 5; each shape-checks first, none redeclared); `src/routes/l.$id.qr[.]svg.ts:28` writes an address from the request origin and is on neither header's consumer list; `src/server/messages/links.ts:21` holds a second list of the site's hosts (`OUR_HOSTS`, production hosts only; its test pins it).
5 TESTS — MGR-34 (contract 9), MGR-35 and MGR-36 (the two reader modes), CF-PAUSE-7b (the pause census's second accepted form) are new; no test that existed at the Base was edited. `scripts/conformance/wired.test.ts` gained two list entries. The SQL proofs are the migrations' own (FRS-1 to FRS-3, SAU-1 to SAU-4, EDC-1/EDC-2 for both doors, LKE-1 to LKE-3, the intake's ceiling at two, the four helpers).
6 MIGRATIONS — born closed; whole `CREATE OR REPLACE` from the live definition (the pre-check reads the live md5 and refuses on a difference); closers in-file, then the mark; marks above the ledger's newest (20261221060000) and chained; proofs raise on failure; no new table, so no key to `auth.users` and no pool-reset-map line (the proofs insert their scratch users with an `e2e-mig-` key as the earlier proofs do, and read them absent after the rollback).
7 DOCS AND RECORDS — `docs/features/*` updates, the changelog, register and roadmap lines are STEP 8's and go into the completion report's section 14; none is written yet. Allowlist lines carry a reason (a class, or RETIRED with its INC). No deletion of a file.
8 SECURITY — nothing the public repository should not carry before a fix is live: the commit titles, comments and this report say what the code does now (MINOR 1 below names the one comment that also words the old behaviour); no input is validated differently at a boundary in this stop; no provider or Postgres text reaches a client (the helpers answer the door's own `badShape`).

FINDINGS OF THE REVIEW:
MAJOR 1 — CF-SQLC-1 judges the helper types only (numeric, integer, boolean, char(3)), not every `->>` cast: contract 4's text ("a raw cast of `->>` on a `p_` argument outside the four helpers is refused") cannot hold beside "nothing else in either body changed" — `admin_edit_listing_core` (file 5) carries `(p_changes->>'category_id')::uuid` three times and no helper reads a uuid. Left as built; ruling asked (Q3).
MAJOR 2 — the brief says COVERED HERE: "both doors and every other the census lists". The census, by the brief's definition, lists seven more functions (premise 5); each reads its value only after its own shape check or inside `EXCEPTION WHEN others`, so none can answer a raw database error; I redeclared none of them (three are the feed and saved-list readers every page of those lists calls). Ruling asked (Q4).
MINOR 1 — file 5's header words the old behaviour ("where a raw cast raised a database error"); the casts are INC-447's and the brief's own words, no mechanism of a hole is named. Left.
MINOR 2 — whole-body literal redeclarations (every file 2 to 6 carries the full new body and proves the put-back md5), as the precedent of the C-1 stop's file 7, not rule 30's computed-insertion note; recorded under Departures.
MINOR 3 — the allowlist keeps the two sitemap reader lines as RETIRED (Departures).

THE FILES (marks chosen at the commit: 06:50 UTC, rounded up 07:00, plus one hour = 080000, +100 per further file; the ledger's newest mark is 20261221060000):
1 `20261221061500_6eb78057-…` (the helpers) — creates `json_numeric`, `json_integer`, `json_boolean`, `json_currency` (IMMUTABLE, refuse through `door_refuse('badShape', p_key)`), `like_contains` (IMMUTABLE), each born closed; inserts the `rate_dials` row `error_report_site` (2000 per 3600 s). Proofs: (a) each helper's flags and grants and the dial row; (b) a table of cases per helper (accepted shapes, absent and JSON null answer NULL, a malformed value refuses) and the refusal names the key asked; (c) `like_contains` matches what it should and nothing else (escaping of `\`, `%`, `_`). No scratch row is written.
2 `20261221061600_89af57af-…` (the free slot) — redeclares `listings_free_slot_guard` (contract 6; FRS-1: a move into a market whose free slot is taken is refused and writes nothing; FRS-2: the same move with a free slot applies; FRS-3: a change of place inside a full market, and a status that stays counted in it, are never counted, and the move back applies) and recreates its trigger on `INSERT OR UPDATE OF status, tier, location_id`.
3 `20261221061700_516de97f-…` (the audit rows) — redeclares `transition_listing_core` (SAU-1: a reviewer's approve writes one `listing.status` row; SAU-2: the owner's own close and the service role's move write none), `assign_role` and `revoke_role` (a `role.assign` / `role.revoke` row only when the INSERT / DELETE changed a row; SAU-3: a repeated assignment in a market writes one grant and one audit row; SAU-4: a revoke of a role not held writes no row, the revoke of a held one writes one).
4 `20261221061800_ca66b9f8-…` (the public readers and the intake) — redeclares `record_error_report` (the site-wide ceiling through `consume_rate_limit('error_report_site','site',…)`; over it, nothing is written and the answer is NULL; proof: the dial at two lets two reports in and writes no third, then a missing dial row is an error, never a default); revokes `sitemap_listing_page` and `sitemap_listing_count` from `anon` and `authenticated` (bodies untouched, `service_role` keeps EXECUTE).
5 `20261221061900_b97b51ab-…` (the ad edit) — redeclares `edit_my_listing` and `admin_edit_listing_core` (the four casts through the helpers; EDC-1 seller door, EDC-2 staff door, for `price_amount`, `price_bp`, `price_negotiable`, `price_currency`: `badShape:<field>`, nothing written, the dial spent once) and the pause form of contract 5 (`RETURN door_refused('edit_my_listing','revise','paused:posting')`; the dial spent before it stays spent; an edit needing no review applies).
6 `20261221062000_551346e2-…` (the staff searches) — redeclares `admin_list_audit`, `admin_list_entity_translations`, `admin_list_locations`, `admin_list_translations`, `admin_list_users`: each `ILIKE '%' || p_search || '%'` is `ILIKE public.like_contains(p_search)` (LKE-1 to LKE-3; the post-check counts 3, 2, 3, 3, 3 changed lines and proves the put-back md5). `admin_list_users` keeps its live grants (authenticated only).

APPLY PAIRING LINES (each file's sha256 pasted from `sha256sum`):
apply 6eb78057 → expect mark 20261221080000   (20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql, sha256 b71aa9e658f2b22f627dff188247a1ba790d68640016654bc4b3bf1dcc32458d)
apply 89af57af → expect mark 20261221080100   (20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql, sha256 06fec03196c6ec1d9bcb36c0614b19634a4fa1376ee71395b55fd8aa5c66d33f)
apply 516de97f → expect mark 20261221080200   (20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql, sha256 3e769e8d878785f990364e2d1c8577ad5aa796afcd6545ad7f251bc8d70c2116)
apply ca66b9f8 → expect mark 20261221080300   (20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql, sha256 381cd1e58b42b9ee49ac53af1b2487aab4266e0d90b4fc5652582f068e9de1c5)
apply b97b51ab → expect mark 20261221080400   (20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql, sha256 0198253fec51ab944960ad7ec79e81d4d29c7e82f0e8acd4d3ff251ab4d9e7c0)
apply 551346e2 → expect mark 20261221080500   (20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql, sha256 a44a69a0b2bd3bf236abd4b7cf2e21e1506a27017fc6caeb4ff4d784ca483585)

MD5 of every new or redeclared body, md5(replace(prosrc, chr(13), '')), computed from each file's declared body by a scratch script (the file's own post-check compares the live prosrc md5 to the same value, and db:proof applied every file; the old md5 of each redeclared body is in its file's header):
FILE 20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql sha256 b71aa9e658f2b22f627dff188247a1ba790d68640016654bc4b3bf1dcc32458d mark 20261221080000
  json_numeric	5c3ca3a3d877f95cef6d61ed3dfe7330
  json_integer	ef8ee84ec5b9a40eafb7f749d514e091
  json_boolean	49d8f538a77b36ba72c452fe8afd1244
  json_currency	1d5de71e62dfffb69b4e23730bfcb16d
  like_contains	99bc90952ea7ce5c1699190ce9009310
FILE 20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql sha256 06fec03196c6ec1d9bcb36c0614b19634a4fa1376ee71395b55fd8aa5c66d33f mark 20261221080100
  listings_free_slot_guard	8a281ca2c3a6f23f90a63c9d7af21a47
FILE 20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql sha256 3e769e8d878785f990364e2d1c8577ad5aa796afcd6545ad7f251bc8d70c2116 mark 20261221080200
  transition_listing_core	4085e81fa401244cb7162c11734139dd
  assign_role	1748338144cd986f3f1ae81129057569
  revoke_role	d78e039368593bdc4d889b0f41e08038
FILE 20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql sha256 381cd1e58b42b9ee49ac53af1b2487aab4266e0d90b4fc5652582f068e9de1c5 mark 20261221080300
  record_error_report	22a54097489e22432b133cd28595d7d6
FILE 20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql sha256 0198253fec51ab944960ad7ec79e81d4d29c7e82f0e8acd4d3ff251ab4d9e7c0 mark 20261221080400
  edit_my_listing	9efc097abcb1ecbdb115d2dae0ecec5a
  admin_edit_listing_core	6b523f048aa707d290b872ae936d9ea3
FILE 20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql sha256 a44a69a0b2bd3bf236abd4b7cf2e21e1506a27017fc6caeb4ff4d784ca483585 mark 20261221080500
  admin_list_audit	e4e9d6d434d9bfb672b3c36592e5551c
  admin_list_entity_translations	c4e973baf253a76e463d7619ebc3e69f
  admin_list_locations	accff589dc91194a800b659c305bd868
  admin_list_translations	15aa30624d82d60598aba973b925f7c1
  admin_list_users	3b4026084e08db4c89ba08f7d0252932

GUARD LINES of `bash scripts/check-migrations.sh` (exit 0):
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard self-test OK (a grant whose object a later file drops is no offender; without the drop it is).
Public-surface guard self-test OK (a GRANT then REVOKE in one file is closed; a REVOKE then GRANT is open).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard self-test OK (the bad fixture is refused).
Real-row proof guard self-test OK (an allowlisted statement is skipped and printed; the other statement of its file and the bad fixture are still refused).
Real-row proof guard self-test OK (a head containing '||' is refused without its line, skipped by its sha256 line, and a stale sha256 line does not skip it).
Real-row proof guard self-test OK (a stale line, a new file's line, a line with no reason and a line with another end are each refused).
Real-row proof guard self-test OK (a reference pick is refused; a scratch-keyed pick and a pick without ORDER BY … LIMIT 1 pass).
Real-row proof guard self-test OK (a reader that does not finish fails the rows, the picks and the split).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Raw-md5 guard OK (floor 20261205090000).
CF-SQLC-1 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-1 guard OK (floor 20261221061500).
CF-SQLC-2 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-2 guard OK (floor 20261221061500).
Random-text guard self-test OK (the bad fixture's four lines are refused, the good one passes, a reader that does not finish fails).
Random-text guard OK (floor 20261115000000).
Mark guard self-test OK (a shared mark and a mark against the names are each refused, ordered files pass, a reader that does not finish fails).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard self-test OK (the bad fixture's proof is refused, the good one passes, a reader that does not finish fails).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.

WHOLE `bunx vitest run scripts --maxWorkers=2` on this tree (exit 0):
 Test Files  209 passed (209)
      Tests  1265 passed | 1 skipped (1266)

`bun run db:proof --fresh` (both passes; the last line is the second):
db:proof PASS — applied 710/710, acceptance check OK (164 write doors), CLI 2.120.0, cold, 127 s
db:proof PASS (production-shaped) — applied 710/710, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (164 write doors), CLI 2.120.0, cold, 130 s

`bun run checks` on this tree (typecheck, lint, format, the component tests, the laws, Semgrep and the migration lint are among its PASS lines); its fast line and its last line:
checks (fast): 27 PASS · 0 FAIL · 1049s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1136s
NOT RUN, each with its reason (29):
scope › Decide whether the lanes run — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-D
scope › Index the code tree the lanes prove — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub ru
lovable-guard-ran › Judge the guard's run (INC-1460) — reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUA
red-law › Count the red pushes (INC-1681) — reads the head branch's completed runs of ci.yml from the Actions API, which exists only in a GitHub run; CF-REDLAW-1… are its loca
build-and-check › Workflow lint (actionlint, pinned) — pinned binary linux/x64 (actionlint_1.7.7_linux_amd64.tar.gz); this machine darwin/arm64
build-and-check › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
component-tests › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
changed-tests › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
secrets-scan › Secrets scan (gitleaks, pinned) — pinned binary linux/x64 (gitleaks_8.24.3_linux_x64.tar.gz); this machine darwin/arm64
i18n-usage-map › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
dependency-audit › Install dependencies — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
dependency-audit › Audit — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
e2e-preflight › Cache bun install — compares migrations with ethio-staging through the staging credentials, which the script never holds
e2e-preflight › Bun cache hit? — compares migrations with ethio-staging through the staging credentials, which the script never holds
e2e-preflight › Install dependencies — compares migrations with ethio-staging through the staging credentials, which the script never holds
e2e-preflight › Migration parity preflight (staging) — compares migrations with ethio-staging through the staging credentials, which the script never holds
e2e › Download shard results — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
e2e › Download job log tails — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
e2e › Download error contexts — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
e2e › Verify the downloaded artifacts belong to this attempt — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
e2e › Publish merged E2E report — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
e2e › Verdict — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
promote › Promote token present (DEC-210) — pushes main with the promote token; only CI promotes (DEC-020)
promote › Configure the actions bot — pushes main with the promote token; only CI promotes (DEC-020)
promote › Fast-forward guard (ff-only law — never merge/rebase here) — pushes main with the promote token; only CI promotes (DEC-020)
promote › Promote dev to main — pushes main with the promote token; only CI promotes (DEC-020)
bundle-budget › Install dependencies — the sandbox's dependencies are already installed; a package change is its own turn
semgrep › Upload SARIF — GitHub's code-scanning upload, only GitHub can receive it
semgrep › Warn: the SARIF upload failed — answers the GitHub-only upload above

STEP 1 CENSUS (read on this branch at HEAD d66b05904 against the Base 71d6b30ca; the Base's newest declarations read by `lastDeclarations` in `scripts/conformance/migration-reader.ts`):
- consumers: header 1 (anon classes): every anon function of the allowlist now carries a class on its line (feed_page, public_listing, seller_feed_page, legal_in_force, legal_scheduled `metered`; listing_is_public `pure`; get_location_tree and get_open_countries `bounded 1000`, the Data API's row cap (Departures 7); listing_questions `bounded 50`; the one-value readers `bounded 1`); `sitemap_listing_page`/`sitemap_listing_count` — read by `src/routes/sitemap-ads[.]xml.ts:54,86` and `src/routes/sitemap[.]xml.ts:30` with the anon client: BYPASS until STEP 5 moves them to the admin client (file 4 closes the grant); the intake `record_error_report` — `src/server/error-reports.ts:69` USES it and reads only `error` (`if (error === null) return true`), so a NULL answer is already treated as written; STEP 5's change there is its comment and its test. Header 2 (site origin): `src/routes/sitemap[.]xml.ts:34`, `src/routes/sitemap-pages[.]xml.ts:71`, `src/routes/sitemap-ads[.]xml.ts:115`, `src/server/jobs/route.ts:97` BYPASS until STEP 5; `src/routes/__root.tsx:228` (Lovable's, cited only) with its readers `privacy.tsx:20`, `terms.tsx:20`, `l.$slug.tsx:78`, `why-refused.tsx:12` follow it; `src/server/first-screen.ts:94` (and its in-process calls at 195, 222, 234) stay. NOT ON THE HEADER: `src/routes/l.$id.qr[.]svg.ts:28` writes an address from the request's own origin (Q1). Header 3 (typed values): `edit_my_listing` and `admin_edit_listing_core` USE the helpers after file 5 (four casts each).
- definition: read as the brief words it. An anon function: `has_function_privilege('anon', oid, 'EXECUTE')` over the newest declarations, plus the allowlist's own lines: of the 31 lines naming `anon`, 20 are function lines and now carry a class, 8 are RETIRED lines (two of them this task's) and 3 are table-grant lines (listings, listing_packages, package_prices); the diff of the file is 24 insertions and 22 deletions (22 lines rewritten, 2 restated-grant lines added: `admin_list_audit`, `admin_list_users`). A raw cast: `(p_<name>->>'<key>')::<type>` in a newest declaration; the guard judges the four helper types (MAJOR 1). A raw search: `LIKE '%' || p_…`.
- tests: read after this task — `src/server/error-reports.test.ts`, `src/routes/api/error-reports.test.ts` (the route's answer does not change; STEP 5/6 add the NULL case); `src/routes/sitemap.test.ts` mocks the anon client's two readers and is re-pointed in STEP 5 with the routes (it is in the brief's scope); `e2e/admin-users.spec.ts:331,336` read `role.assign` and `role.revoke` rows of a first grant and a held revoke, which still write one row each; `e2e/my-listings-doors.spec.ts`, `e2e/my-listings-page.spec.ts`, `e2e/admin-listings.spec.ts`, `e2e/posting-routes-dials.spec.ts` drive the edit doors (the ad-edit route file is `src/routes/my-listings_.$listingId_.edit.tsx`, premise 4); `scripts/conformance/pause-switches.ts` (with its test) reads the edit door's refusal form (extended, Departures 2) and `scripts/conformance/door-answers.test.ts` reads the regenerated door codes (not edited). `rg -n "invalid input syntax|invalid_text_representation|22P02" e2e src scripts` (outside the generated files): none asserts a raw database error. No `listing.status` audit row is asserted anywhere in `e2e/` or `src/`.
- lists: `scripts/public-surface-allowlist.txt` (read by `scripts/public-surface.test.ts`, `scripts/security-lints.ts`, `scripts/conformance/markets.ts`, `scripts/ci/allowance-expiry.ts`, and the migration guard); `scripts/doors/manifest.txt` and `src/lib/door-codes.generated.ts` (read by `scripts/doors/check-doors.ts` and `door-answers.test.ts`); `scripts/conformance/wired.test.ts` (the two new reader modes); `scripts/check-migrations.sh` (CF-SQLC floor 20261221061500); `PROOF_HYGIENE_AFTER` in `scripts/conformance/migration-guards.ts` (MGR-34); the `-- e2e-areas:` header of each file (read by `scripts/e2e-select.ts`; the areas named exist). Lists with no row to add: `rate_dials` rows are in no list (`rg -n "error_report_site|rate_dials" src scripts` names no census of rows).
- old-file-readers: `rg -n "sitemap_listing_(page|count)|request\.url\)\.origin" src e2e scripts`: the allowlist lines (`public-surface-allowlist.txt:251-252`, kept as RETIRED because the guard reads the grants of older files), the three sitemap routes, `src/server/sitemap.ts:29` (a comment), `src/routes/sitemap.test.ts:20-79` (mocks), `scripts/conformance/sitemap-cache.test.ts:80` and `sitemap-cache-allowlist.txt:2` (the index's one-number read, cache law), `fk-index-allowlist.txt:3` (comment), `src/integrations/supabase/types.ts:9556-9557` (the supervisor's patch keeps the two functions: the server still calls them), the origin readers listed under consumers.
- second-readers: not applicable — no export moves.
- chunk-graph: not applicable at this stop — `src/server/site-origin.ts` does not exist yet; STEP 8 reads the build's server chunk record for it.
- environments: server only (no browser file is added; the three admin-listings word maps are shared files and are named under Departures).
- mechanisms: read before anything was added: `door_context`, `door_refuse`, `door_refused`, `rate_gate`, `consume_rate_limit`, `log_audit`, `lastDeclarations` / `declarationsOf` in `migration-reader.ts`, `flaggedPattern` in `scripts/lib/pattern.ts` (CF-PATTERN-4), the real-row lint in `migration-guards.ts`, the allowlist parser in `scripts/public-surface.test.ts`, `doorProblems` in `pause-switches.ts`.
- first-download: no first-download byte changes at this stop: the only runtime source touched is the three word maps; `bun run checks` ran the bundle-budget check on this tree ("NOTE NEAR /admin/notices 318.6 / 319 KiB, grew +0.0 since 71d6b30c"; no page grew). STEP 8 repeats it with the server files.
- premises: (1) hosts: `scripts/perf/lab.ts:17` names `my-market-dawn.lovable.app`; the CI lanes and the harness serve on loopback (`playwright.config.ts:9` `http://127.0.0.1:<port>`, the temporary backend `https://127.0.0.1:31321` in `e2e/global-setup.ts:555`), already loopback in the brief's list; `E2E_BASE_URL` (`playwright.config.ts:9`) can name another address, and its value is the operator's or the lane's, not read here. OPEN: `.github/workflows/zap-baseline.yml:25` targets `https://ethio-market-dawn.lovable.app` (a spelling the brief's list does not hold; `rg ethio-market-dawn` also finds `src/features/ad-page/json-ld.test.ts:52`): Q2. (2) the sitemap routes hold their pages: `sitemap-ads[.]xml.ts` keeps INC-1392's held pages (read at `:49-59`, `:86`, `:115`); the held form stays. (3) `consume_rate_limit` answers jsonb read as `->> 'allowed'` (file 4's body reads it so, proved at two). (4) the ad-edit route test file: `rg -l "edit_my_listing" src/routes src/server` names only `src/routes/my-listings_.$listingId_.edit.tsx`, a route and not a test; the specs that drive it are the `e2e/` ones above, and no route test file for the edit exists (Q5). (5) the other functions the definitions find, after this task, newest declarations (the seven by the brief's definition, no `invalid_text_representation` branch: `admin_save_listing_package`, `admin_set_legal_settings`, `feed_page`, `seller_feed_page`, `my_saved_listings`, `listing_contact_refusals`, `screening_answer_read`; two more carry the branch): raw casts — `admin_save_listing_package` (`p_caps` ×3, after a `^[1-9][0-9]{0,8}$` check and `jsonb_typeof`), `admin_set_legal_settings` (`p_settings` ×4, after the `^[0-9]{1,7}$` check of each key), `feed_page`, `seller_feed_page`, `my_saved_listings` (`p_after`, inside `EXCEPTION WHEN others`), `listing_contact_refusals` (`p_pref`, after `jsonb_typeof`), `screening_answer_read` (`p_answer`, after `jsonb_typeof`), `admin_list_entity_translations` and `translation_term_put_core` (guarded by `invalid_text_representation`), and `admin_edit_listing_core`'s `category_id` uuid ×3 (no uuid helper); raw searches — none remain (the two `LIKE 'option:%'` lines in `admin_machine_entity_translation_core` and `admin_save_entity_translation_core` carry no `p_` argument).
- callee-codes: `door_refuse(code, key)` raises P0D01 and the door answers `door_refused`'s text; `door_refused(fn, dial, reason)` is the returned form (its gate list has no `badShape`, so a malformed edit spends the door's own dial once, as the brief states, and the proofs read the count); `door_context` answers the caller's context or refuses; `consume_rate_limit(action, key, limit, window)` answers jsonb with `allowed`; `log_audit(action, entity_type, entity_id, meta)` writes one row; `transition_listing_core(uuid, text)` answers the move's jsonb as before and now also writes the `listing.status` row for a person's move. What each changed function does with each is in its file's header and proofs.
- whole-app-calls: affected and green — `scripts/public-surface.test.ts`, `scripts/security-lints.ts`, `scripts/doors/check-doors.ts` (callee-code cells), `scripts/conformance/door-answers.test.ts`, `pause-switches.test.ts`, `wired.test.ts`, `migration-guards.test.ts`, `migration-reader.test.ts`; not affected — the failure crawls (`e2e/failure-crawl-public.spec.ts`, `failure-crawl-member-public.spec.ts`: no route is added or moved at this stop).
- findings: below.
- gate-reach: not applicable — no gate is added.
- seeded-gates: the dial row `error_report_site` (2000 per 3600 s) is made by file 1 and read by file 4. `rate_overrides` is keyed by a user, and the intake counts under the fixed key `site`, so a browser test has no scratch override that lowers it: ERRO-9 will be the proof line the brief allows (file 4's proof at two), named in the completion report.
- user-cases: the seller's malformed edit field answers `badShape:<field>` (EDC-1 to EDC-4 at STEP 6; the SQL proof of both doors is in file 5); `paused` for a review edit while posting is paused (file 5's contract 5 proof). No screen changes.
- permission-owner: not applicable — no door is added or moved.
- queued: `rg -n "C-2|cursor-s5-c2" roadmap.md docs/governance/briefs docs/governance/reports` names this brief, roadmap line 3 and nothing else of this lane.
- check-go: `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-c2.md --root . --at 71d6b30ca6c2e16971db1deb10aebedabea08224` printed "[check-go] no finding" (read at the Base's snapshot).

pre-stop scan: 8 of 8, 6eb78057 89af57af 516de97f ca66b9f8 b97b51ab 551346e2

DEPARTURES (everything the brief did not ask for or words differently):
1. Two RETIRED allowlist lines: contract 2 says the sitemap readers' lines "are removed"; `scripts/check-migrations.sh`'s public-surface guard reads the grants of the older files (20261129…) and refuses a removal while those grants stand, so `sitemap_listing_count` and `sitemap_listing_page` stay as lines whose reason begins `RETIRED (cursor-s5-c2, INC-846)`; SLB-11 (STEP 6) must exempt a line that starts "RETIRED (".
2. The pause census (`scripts/conformance/pause-switches.ts` `doorProblems`, CF-PAUSE-1) accepted only `PERFORM public.door_refuse('paused','<switch>')`; contract 5's form is a returned `door_refused(...,'paused:<switch>')`. A standing guard's mechanical consequence (the SCOPE clause): the check now accepts either form, with `CF-PAUSE-7b` proving the second and its refusal of a wrong switch.
3. `src/features/admin-listings/{listing-refusals,photo-remove,undo-edit}.ts`: each `DoorFamily` word map gained `badShape` under `unreachable` (the generated door codes now carry `badShape` for `admin_edit_listing` and `admin_undo_listing_edit`; typecheck refused the maps otherwise). `scripts/doors/manifest.txt` carries the matching callee-code cells; `src/lib/door-codes.generated.ts` is regenerated by `bun scripts/doors/door-types.ts`.
4. `scripts/conformance/migration-reader.ts`/`.test.ts` (two reader modes `--json-casts` and `--raw-searches`, MGR-35/36), `scripts/conformance/migration-guards.ts` (contract 9's seven tables, MGR-34) and `scripts/conformance/wired.test.ts` (the two modes named): the linter's own modules, beyond the brief's file lists ("its check-migrations script and fixtures" and `migration-guards.test.ts`). Contract 9's guard is the real-row lint in `migration-guards.ts` and not in `check-migrations.sh`; the brief said "the real-row guard", which lives there.
5. CF-SQLC-1 judges numeric, integer, boolean and char(3) casts of `p_` arguments (MAJOR 1); a uuid cast is not judged.
6. Whole-body literal redeclarations in files 2 to 6 (MINOR 2), each with its pre-check md5, its post-check put-back md5 and its closers.
7. The allowlist class of a table-returning anon reader is its Data API cap (`bounded 1000`), the one number the code names as the Data API's row cap (`PAGE_ROWS` in `src/lib/read-all-pages.ts:13`).
8. Intermediate commits of parts 4 to 6 are individually red on the list guards (allowlist, manifest, generated codes) until the lists commit `b46faabad`; the stop's tree is green as a whole, and no push happens before it.

FINDINGS (beyond the task):
F1 — `src/routes/l.$id.qr[.]svg.ts:28` encodes `${new URL(ctx.request.url).origin}/l/<id>` into a QR code: a written address built from the request's own origin, neither a consumer of the brief nor on SIO-5's allowlist, so SIO-5 will flag it (a QR code is the one written address a person carries away).
F2 — `.github/workflows/zap-baseline.yml:25` targets `ethio-market-dawn.lovable.app`; `scripts/perf/lab.ts:17` and the brief's list say `my-market-dawn.lovable.app`. One of them is a spelling.
F3 — `src/server/messages/links.ts:21` `OUR_HOSTS = ["ethio.com", "www.ethio.com"]` is a second host list (the chat's link judge); its test pins it. Different concern (links a person writes), same facts.
F4 — a global `user_roles` grant (NULL scope) is not held to one row by the table's key, so a repeated global `assign_role` writes a second row and, now, a second `role.assign` audit row; the proof SAU-3 uses a market scope for that reason (`20261221061700_…sql:648`).
F5 — no sitemap spec exists in `e2e/` and `scripts/e2e-select.ts` has no sitemap area; `e2e/public-readers.spec.ts` (STEP 7) needs an area of its own, and "the owed run of the sitemap specs whole" has no spec to run (Q5).
F6 — `admin_list_translation_revisions` has no search and is untouched; `catalog_find` is lane C5B's (both as file 6's header says).
F7 — apply order: file 4 closes the sitemap readers to the browser roles; until STEP 5's routes (admin client) are deployed, a staging apply of file 4 makes the staging sitemaps answer an error. Apply files 1 to 3 and 5 to 6 first, or file 4 together with the server change.

QUESTIONS FOR THE SUPERVISOR (the continue answers them by number):
Q1 — move `src/routes/l.$id.qr[.]svg.ts:28` onto `siteOrigin` in STEP 5 (recommended: it is the same concern and SIO-5 would otherwise need a third allowlist line), or allowlist it?
Q2 — is `ethio-market-dawn.lovable.app` (ZAP's target) a site host to add to `SITE_HOSTS`, or a spelling to leave to its own lane? (No file of this stop depends on it.)
Q3 — MAJOR 1: accept CF-SQLC-1 as judging the four helper types, or add a `json_uuid` reader in a follow-up file (it would redeclare `admin_edit_listing_core` a second time)?
Q4 — MAJOR 2: accept that the seven other census-listed functions are left as they are because each shape-checks first, or redeclare any of them (named)?
Q5 — there is no ad-edit route test file and no sitemap e2e area: confirm EDC-1 to EDC-4 go in a new `src/routes/my-listings-edit.test.ts` (or the supervisor's file name) and `public-readers` becomes a new `e2e-select` area with `src/routes/sitemap*`, `src/server/sitemap.ts` and `src/server/site-origin.ts` as its sources.
Q6 — apply order (F7) as stated: files 1, 2, 3, 5, 6 now, file 4 with the STEP 5 deploy?
