CURSOR BUNDLE C4 — the foundation close's last Cursor lane: the menus' permission list on the role cores (INC-1387); the ads' sitemap cached (INC-1392); the root route's server lines on the one logger (INC-1376); Lovable's branch check refuses the rulebooks and the server's files (INC-1398, INC-1372); package turns restore the lockfile's addresses (INC-1410); the acceptance check and the production-shaped proof locally and in CI (INC-1393, C3a's finding); a CI warning before an allowance ends (DEC-512); the failure report folds repeats again (INC-1371); browser-test hygiene (INC-1369, INC-1367, INC-1364, INC-1411, INC-1382, INC-1383, INC-1384); the hook file split. Base: dev 49e97980e

Stem: `cursor-bundle-c4` (brief `docs/governance/briefs/cursor-bundle-c4.md` (new); report `docs/governance/reports/cursor-bundle-c4.report.md` (new)). Tier A for Part A (a permission reader) and Part C (the branch check); Tier B otherwise. FLAGS: no-package-change, no-new-string, no-agents-change. NO PLANNING STOP (card A5). ONE MIGRATION STOP (Part A).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER (the operator's word, 30 Nov 04:06 New York: "LETS PROCEED WITH C4, PLEASE DO NOT ADD MORE"): the foundation close's last Cursor lane, fixed as listed; a finding made while it runs goes to §13, never into the lane, unless it is a security hole, a data loss or a block on the lane in flight (DEC-510).

PREVENTION (G70): each part lands its own guard: Part A narrows the door judge's rule so it tells a permission decision from a role editor's read (DOORS-25 and DOORS-26, new ids); Part B widens the server log census to the root route and adds the sitemap to the cache census; Part C's guard test plants each newly refused path; Part D's restore step is wired beside CF-LOCK-1, the allowance warning is self-tested, the acceptance check runs in `db:proof`; Part E's census refuses a spec over the size law and a spec that writes a real `ai_features` key.

PART A. THE MENUS' PERMISSION LIST READS THE ROLE CORES (INC-1387) — MIGRATION
CONCERN: whether a person holds a permission is decided in one place, the role cores; a reader of a person's permissions walks no role hierarchy of its own.
MECHANISM: the role cores (the functions `has_permission(uuid,text,text)` reads; the census names them by file:line); judge `scripts/doors/judge.ts` rule `permission-join-off-core` (line 65 and 486), its test DOORS-24 (`scripts/doors/check-doors.test.ts:1217`).
CONSUMERS: `get_my_permissions()` (`scripts/doors/manifest.txt:183`, signed-in-reader) walks `get_role_hierarchy` (`scripts/doors/check-doors-allowlist.txt:53`) itself; `admin_delete_role(uuid)`, `admin_get_role(uuid)`, `admin_list_roles_detailed()` read a role's own members and grants and decide no person's permission (lines 50 to 52).
COVERED HERE: `get_my_permissions()` redeclared WHOLE from its live definition, its body byte for byte the same apart from its grant walk, which reads the role cores. Live on ethio-prod (read by the supervisor, 30 Nov): `md5(replace(prosrc, chr(13), ''))` = `d0566a3cbb2d1a173c48bcff3078ec53`, provolatile `s`, prosecdef `true`, proconfig `search_path=public`; the file pre-checks that md5 and post-checks the new one (rule 30). The judge's rule is narrowed so a body that reads `user_roles` and `role_permissions` only for one role's own rows (a `role_id` match, no caller) is not a permission decision; the four `permission-join-off-core` lines (50 to 53) leave the allowlist; its two comment lines (48 and 49) stay untouched in this lane, because the readiness page's pull request removes the two lines just above them (46 and 47) and an edit beside that would make the two pull requests conflict; the records turn removes the comment. The answer's shape and every caller's reading are unchanged: the census proves both (`rg -n "get_my_permissions" src e2e scripts`).
CONFORMANCE GUARD: `scripts/doors/check-doors.test.ts` gains DOORS-25 (new id; a role editor's read, one role's rows by `role_id`, does not fire) and DOORS-26 (new id; a body that walks `get_role_hierarchy` for the caller fires); DOORS-24 stays as it is.
EXCEPTIONS: none.

PART B. THE SERVER'S TWO LOOSE ENDS
B1 (INC-1392) CONCERN: public-path database work is version-cached. MECHANISM: `versionCache` (`src/server/version-cache.ts`; consumers such as `src/routes/api/locations.ts`). COVERED HERE: `src/routes/sitemap-ads[.]xml.ts` reads `sitemap_listing_page` (line 53) and `sitemap_listing_count` (line 69) through a `versionCache` entry keyed by page, with the cache header it has today. GUARD: the census that judges public routes' database reads (the census names it; if none reads the sitemap routes, the sitemap routes join it).
B2 (INC-1376) CONCERN: every server line goes through the one logger with its request id. MECHANISM: `src/server/log.ts`; guard `scripts/conformance/server-log.test.ts` (TREES at line 23). COVERED HERE: the server-side `console.warn`/`console.error` calls of `src/routes/__root.tsx` (lines 140, 157, 181, 201, 204, 291) go through the logger where they run on the server; a call that also runs in the browser keeps its browser path (the census says which run where). TREES gains `src/routes/__root.tsx`.

PART C. LOVABLE'S BRANCH CHECK REFUSES WHAT ITS KNOWLEDGE FORBIDS (INC-1398, INC-1372)
CONCERN: a Lovable branch changes no file its rulebook forbids. MECHANISM: `scripts/ci/lovable-branch-guard.sh` (refusal table lines 138 to 152), its test `scripts/ci/lovable-branch-guard.test.ts`. COVERED HERE: the guard also refuses `AGENTS.md`, `CLAUDE.md`, `.cursor/**`, `.claude/**` (the executors' rules), `src/server.ts` (the server's entry), `src/routes/admin.tsx` (the staff gate) and a server route outside `src/routes/api/` (a file under `src/routes/` that declares server handlers; the census names how the guard recognises one and lists today's files). GUARD: one planted path per new refusal in the guard's test. The Lovable branch the readiness page is on is judged by dev's guard at its merge; the census confirms none of its files is newly refused.

PART D. CI AND THE TOOLS
D1 (INC-1410) a committed step that puts `registry.npmjs.org` addresses back into every default-registry entry of `bun.lock` after `bun add`, `bun remove` or `bun patch` (C3b did it by a scratch script); run by package turns, named in `docs/features/executor.md`, with a test that a Bun-written lock fails CF-LOCK-1 and passes after the step.
D2 (INC-1393) the acceptance check's live half runs on the local proof stack too: `bun run db:proof` runs `scripts/check-acceptance-doors.ts` against its catalogue after the migrations (CI's form: `.github/workflows/local-backend-proof.yml:617`).
D3 (C3a's finding, `.github/workflows/local-backend-proof.yml:498`) CI's backend lanes prove the migrations against production's shape as `db:proof --shaped` does (`plant_reference_rows`, `scripts/ci/local-backend-db.sh`).
D4 (DEC-512) every conformance allowlist line whose `until` date falls within 14 days prints a CI warning naming the file, key and date (the census reads `scripts/conformance/kit.ts` lines 98 to 120 for the one parser); a self-test plants a near line.
D5 (INC-1371) the failure report folds repeats of one server line again: `normaliseSsr` (`scripts/e2e-failure-report.ts:1149`) drops the `[req <id>]` prefix before it compares; its counts stay right; a test with two requests' copies of one line.

PART E. BROWSER-TEST HYGIENE
E1 (INC-1369) a census refuses a spec that writes a real `ai_features` key (a scratch key only; the census names the helper they use).
E2 (INC-1367) every `} finally {` that removes a test's scratch rows moves to `afterEach` (rule 20, J3: "a hook that survives a timeout"); the census lists the blocks by `rg -n "} finally {" e2e`; a `finally` that is not scratch removal stays and is named. A guard refuses a new scratch removal inside `finally`.
E3 (INC-1364) a size census refuses a spec file over the test rules' size law (the census quotes its limit from the rule); the eight files named in the 8c-3c report (`docs/governance/reports/cursor-bundle-8c-3c.report.md`, lines 299 and 311) are split by area, titles and bodies intact, hooks travelling with their tests.
E4 (INC-1411, INC-1382, INC-1383, INC-1384) each flaky test: its failure bodies read first (G21; flake ledger on ci-evidence), its root fixed, the fix proven by CI's repeat lane. INC-1383 (`e2e/failure-crawl-member-account.spec.ts` FCR-34, "/settings rpc has_password (malformed): the read failed and the screen said nothing") is read first: if the settings page draws no failure notice, that is a screen defect, named in §13 for Lovable, and the test is not loosened.
E5 the hook file `.cursor/hooks/refuse-env-print.ts` (COUNT: 749 := `wc -l .cursor/hooks/refuse-env-print.ts`) split by family into files under `.cursor/hooks/` with no behaviour change (CF-ENVHOOK-1 to CF-ENVHOOK-8 unchanged and green); C3b's two small findings: one exported constant for the client record's path read by `scripts/check-bundle-size.mjs`, `scripts/bundle-closure.mjs` and `scripts/check-build-only.ts`, and the filtered list in `scripts/check-build-only.ts` typed so the `?? ""` at lines 69 and 101 goes.

SCOPE, by area (the census narrows it to files; each source file's own tests included): Part A: one new migration under `supabase/migrations/` (new), `scripts/doors/` (the judge, its test `scripts/doors/check-doors.test.ts`, the allowlist). Part B: `src/routes/sitemap-ads[.]xml.ts` with `src/routes/sitemap.test.ts`, `src/server/version-cache.ts` with `src/server/version-cache.test.ts`, `src/server/log.ts` with `src/server/log.test.ts`, the root route's file in `src/routes/` with `src/routes/root-error.test.tsx` and `src/routes/root-reads-once.test.ts`, `scripts/conformance/server-log.test.ts` and the public-route cache census. Part C: `scripts/ci/lovable-branch-guard.sh`, `scripts/ci/lovable-branch-guard.test.ts`. Part D: the restore step under `scripts/` with its test, the proof stack's scripts (`scripts/` and `scripts/ci/`, db:proof and the local backend's database step) with `scripts/conformance/db-proof.test.ts`, the conformance kit in `scripts/conformance/` with `scripts/conformance/kit-adoption.test.ts`, `scripts/e2e-failure-report.ts` with `scripts/e2e-failure-report.test.ts`, `.github/workflows/ci.yml`, `.github/workflows/local-backend-proof.yml`. Part E: `e2e/**/*.spec.ts`, `e2e/helpers/**`, `scripts/conformance/` (the new censuses and their allowlists), `.cursor/hooks/**` with `scripts/conformance/env-print-hook.test.ts`, the three readers of the client record in `scripts/` (the size check, the closure reader, the build-only check) with `scripts/conformance/budget-band.test.ts`, `scripts/bundle-closure.test.ts` and `scripts/audit-gate.test.ts`. Always: `scripts/conformance/wired.test.ts`, `docs/features/**`, the standing allowance. A mechanical edit a standing guard demands of this turn's change is in scope wherever it falls, named under §10 (S618).

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c4 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c4.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c4.md (the foundation close's last Cursor lane). Previous: ` + the line as it stands after C3b. Commit `cursor-bundle-c4: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — each part's files, by its concern: Part A every caller of `get_my_permissions` and every body the narrowed rule reads; Part B every public route that reads the database and whether it uses `versionCache`, every `console.` call on the server's path outside the logger; Part C every path the guard admits today that the rulebooks forbid; Part D every reader of `bun.lock`'s hosts, of `check-acceptance-doors.ts`, of `plant_reference_rows`, of the allowlist parser, of `normaliseSsr`; Part E every `} finally {` in `e2e/`, every spec over the size law, every spec that names `ai_features`.
<!-- CENSUS-ITEM: definition -->
- definition — the consumers by each concern's definition, not by a COUNT; the difference from the files named above.
<!-- CENSUS-ITEM: tests -->
- tests — the unit and browser tests that read each changed file, each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/doors/check-doors-allowlist.txt` (read by `scripts/doors/check-doors.test.ts`), `scripts/conformance/wired.test.ts`, each new census's allowlist, `scripts/route-budgets.mjs` (read by `scripts/check-bundle-size.mjs`; only if a page's first download moves).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — readers of `get_my_permissions`'s answer keys and of the failure report's quoted server lines (`rg -n` across `src/`, `e2e/`, `scripts/`).
<!-- CENSUS-ITEM: second-readers -->
- second-readers — anything else that reads the guard's refusal messages or the allowlist parser's output (`rg -F` of each message across `scripts/` and `.github/`).
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — B2's logger calls: which chunks they land in (`dist/.chunk-modules.json`); the logger never in a browser chunk.
<!-- CENSUS-ITEM: environments -->
- environments — the operator's computer (`db:proof`, the hook), CI's lanes, Lovable's pull requests (the guard), ethio-staging and ethio-prod (Part A's apply).
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the role cores; `scripts/doors/judge.ts`; `versionCache`; `src/server/log.ts`; `scripts/ci/lovable-branch-guard.sh`; `scripts/conformance/kit.ts`; `afterEach` (J3).
<!-- CENSUS-ITEM: first-download -->
- first-download — every page's first download before and after, from your build; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the supervisor's read of ethio-prod on 30 Nov (`get_my_permissions` md5, provolatile, prosecdef, proconfig as stated in Part A).
  - SOURCE: the supervisor's `rg` on dev 49e97980e for every file:line in Parts B to E.
  - OPEN: which role core `get_my_permissions` should read (the census reads the cores and names the one whose answer is a person's granted permissions).
  - SOURCE: the controls — DOORS-25 and DOORS-26 red on today's judge, green after; the size census red on a planted oversize spec.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — every refusal the role core `get_my_permissions` will call can answer, and what `get_my_permissions` does with each (it answers the caller's list; a refusal it cannot answer is a STOP).
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — the menus' permission read on every staff page (one call, unchanged shape); the sitemap route.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — `get_my_permissions()` (`scripts/doors/manifest.txt:183`) stays a signed-in reader with no permission cell; no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — the root route (`src/routes/__root.tsx`) draws what it draws today at 360, 768 and 1280 px; only where its server lines go changes; the menus show what they show today; the census names the test that proves each (`src/routes/root-error.test.tsx` and the menus' tests).
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1387|INC-1392|INC-1376|INC-1398|INC-1372|INC-1410|INC-1393|INC-1371|INC-1369|INC-1367|INC-1364|INC-1411|INC-1382|INC-1383|INC-1384|DEC-512"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Part A: the migration (rule 30: whole redeclaration, md5 pre- and post-check, proofs on scratch rows, closers, mark), the judge's narrowing with DOORS-25 and DOORS-26 red-first then green, the allowlist lines removed; `bun run db:proof --fresh` PASS. Commit `cursor-bundle-c4 part A: the menus' permission list reads the role cores`. THE MIGRATION STOP: the stop report (rule 30's form, its pairing line `apply <fragment> → expect mark <MARK>`), push, end the turn; the supervisor applies on ethio-staging and answers.
STEP 3 — after the supervisor's "continue": Part C (smallest), commit `cursor-bundle-c4 part C: branch check refuses rulebooks and server files`.
STEP 4 — Part B, commit `cursor-bundle-c4 part B: sitemap cached, root lines logged`.
STEP 5 — Part D, commit `cursor-bundle-c4 part D: CI and tool fixes`.
STEP 6 — Part E, one commit per item, titles claiming what happened.
STEP 7 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run build` and `node scripts/check-bundle-size.mjs`; `bun run checks`; every split or edited spec file whole by `bun run e2e:local -- <files>` where your environment runs browsers, else named under Limits; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c4.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 8 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 9 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the role core `get_my_permissions` reads; the restore step's script name; the size census's exact limit from rule 20; which `finally` blocks are not scratch removal — each under §10 with its law. If E2 or E3 alone would exceed this turn, finish every other part, land E2 and E3 as far as they are green, and name what is left in §12; never a half-moved spec.

RECORDS: INC-1387 FIXED (`get_my_permissions` reads the role cores; the judge tells a role editor's read from a permission decision). INC-1392 FIXED. INC-1376 FIXED. INC-1398 FIXED. INC-1372 FIXED. INC-1410 FIXED. INC-1393 FIXED. INC-1371 FIXED. INC-1369 FIXED. INC-1367 FIXED (or the part left, §12). INC-1364 FIXED. INC-1411, INC-1382, INC-1383, INC-1384 each FIXED with its cause, or left with its failure body named.

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: Part A's proofs run in `db:proof`; the staging apply is their first run on a shared database. A flake fix is proven only by CI's repeat lane.

CHECKED (cursor task, base dev 49e97980e): `bun scripts/brief/check-go.ts` on this text at 49e97980e — [check-go] no finding; my list checks (task-lists.py) pass; routing (my route.py): Parts A, C, D and E force Cursor (database, guards, CI, browser tests, rulebooks); Part B's sitemap file and the root route are server code its Knowledge forbids Lovable (INC-1372, which Part C closes), so they ride with the logger and the cache; the app version (ACT-034) moved to Lovable; every file:line above read on dev 49e97980e; get_my_permissions read on ethio-prod 30 Nov.`
