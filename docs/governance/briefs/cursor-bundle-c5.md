CURSOR BUNDLE C5 — the staff photo read carries each photo's size (INC-1375, the door half) and a CI check that no component test runs near its timeout (INC-1394's prevention). Base: dev 349289c82

Stem: `cursor-bundle-c5` (brief `docs/governance/briefs/cursor-bundle-c5.md` (new); report `docs/governance/reports/cursor-bundle-c5.report.md` (new)). Tier A for Part A (a staff door); Tier B for Part B. FLAGS: no-package-change, no-new-string, no-agents-change. NO PLANNING STOP (card A5). ONE MIGRATION STOP (Part A).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER: two items returned from Lovable L6 (ruling 1, 30 Nov) because their files are Cursor's; a finding made while the lane runs goes to §13, never into the lane, unless it is a security hole, a data loss or a block on the lane in flight (DEC-510).

PREVENTION (G70): Part A's proof asserts the door's answer columns by catalogue, so a later redeclaration that drops them fails its own apply; Part B is itself the prevention of INC-1394's class, self-tested on a planted slow result.

PART A. THE STAFF PHOTO READ CARRIES WIDTH AND HEIGHT (INC-1375, the door half) — MIGRATION
CONCERN: every gallery sizes its images from the stored width and height, whichever read fed it.
MECHANISM: the gallery's width rule (`galleryPhotos`, which the public read already feeds); the staff read is door `admin_listing_photos(uuid)` (`scripts/doors/manifest.txt:84`), read by `readStaffPhotos` (`src/features/posting/posting-service.ts:542`), whose parser `parseStaffPhotos` (same file) takes extra keys without refusing.
COVERED HERE: `admin_listing_photos(uuid)` answers two more columns, `width integer` and `height integer`, read from `listing_photos.width` and `listing_photos.height`; every other column, gate and refusal unchanged. The return shape changes, so DROP + CREATE (rule 30), its REVOKE and GRANT restated as the latest file declares them (`supabase/migrations/20261123020700_ffed7b34-03eb-495f-a743-c0c02e79d393.sql`). Live on ethio-prod and ethio-staging (read by the supervisor, 30 Nov): `md5(replace(prosrc, chr(13), ''))` = `730f84c7e0e5350268b04c2cfa0aa52e`, provolatile `s`, prosecdef `true`, proconfig `search_path=public`, result `TABLE(id uuid, display_order integer, paths jsonb, storage_path text, unscreened boolean, warning jsonb, review jsonb)`; the file pre-checks that md5 and post-checks the new one. The body is byte for byte the live one apart from the two added columns in its select list and its RETURNS TABLE. The screens' half (the staff gallery passing the sizes on) is Lovable's next turn, after the production apply.
CONFORMANCE GUARD: the migration's own proof (its file under `supabase/migrations/` (new)) reads the function's result columns from the catalogue (`pg_get_function_result`) and raises unless `width integer` and `height integer` are there; a scratch ad with a scratch photo of known size, read as a scratch staff member, answers those sizes.
EXCEPTIONS: none.

PART B. NO COMPONENT TEST RUNS NEAR ITS TIMEOUT (INC-1394's prevention)
CONCERN: a component test that passes only because it finished just inside its timeout fails CI, before luck runs out (UFA-71, `src/features/admin-monetisation/monetisation-page-states.test.tsx:174`, was the case).
MECHANISM: NONE YET — built here as `scripts/ci/slow-tests.ts` (new) with its test `scripts/ci/slow-tests.test.ts` (new), run by the component-test job of `.github/workflows/ci.yml` after vitest has written its JSON report (vitest's own `--reporter=json --outputFile=<path>`, beside the reporter the job uses today).
COVERED HERE: the check reads every test's duration from the report and fails, naming file, title and milliseconds, when one runs past half of the timeout that test ran under (the report's timeout, else vitest's configured `testTimeout`, the census quotes where it is set); the limit is stated in the script's first lines with how it measures. A test over the limit today is named in §13 with its time, fixed at its cause only when its file is in this scope, otherwise left for Lovable with its line.
CONFORMANCE GUARD: `scripts/ci/slow-tests.test.ts` (new) plants a report with one test over the limit (fails, names it) and one under (passes); `scripts/conformance/wired.test.ts` names the workflow step as its caller (a one-line entry; the census names the form).
EXCEPTIONS: none.

SCOPE, by area (the census narrows it to files; each source file's own tests included): Part A: one new migration under `supabase/migrations/` (new); the generated client types under `src/integrations/supabase/` only by the supervisor's types patch after the staging apply (G75). Part B: `scripts/ci/slow-tests.ts` (new), `scripts/ci/slow-tests.test.ts` (new), `.github/workflows/ci.yml` (the component-test job), `scripts/conformance/wired.test.ts`. Mechanical edits a standing guard demands of this turn's own change are in scope wherever they fall, byte for byte, named under Departures.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c5 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c5.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c5.md (the staff photo sizes and the slow-test check). Previous: ` + the line as it stands after C4. Commit `cursor-bundle-c5: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — Part A every caller of `admin_listing_photos` and every reader of its answer's keys; Part B the component-test job's steps and every reader of a vitest report.
<!-- CENSUS-ITEM: definition -->
- definition — every read that feeds a gallery and whether it carries width and height; every vitest run in CI; the difference from the files named above.
<!-- CENSUS-ITEM: tests -->
- tests — the unit and browser tests that read each changed file, each marked affected | not affected (the screening page's tests read the door's answer).
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/doors/manifest.txt` (its line keeps every cell; checked by `scripts/doors/check-doors.test.ts`), `scripts/public-surface-allowlist.txt` (judged by `bash scripts/check-migrations.sh`), `scripts/conformance/wired.test.ts`, `scripts/route-budgets.mjs` (read by `scripts/check-bundle-size.mjs`; only if a page's first download moves).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — readers of the door's answer keys across `src/`, `e2e/` and `scripts/` (`rg -n "admin_listing_photos|parseStaffPhotos|readStaffPhotos" src e2e scripts`), each resolved to a line; the door's return shape grows, so a strict reader of it would break.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — anything that reads the component-test job's output or artifacts (`rg -n "component-tests" .github scripts`).
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable unless `types.ts` moves a page's first download (it does not draw).
<!-- CENSUS-ITEM: environments -->
- environments — `db:proof`, ethio-staging and ethio-prod (Part A's apply), CI's component-test job (Part B).
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the door shell (`door_context`, `door_refuse`), the gallery's width rule, the vitest JSON reporter, `scripts/conformance/wired.test.ts`.
<!-- CENSUS-ITEM: first-download -->
- first-download — every page's first download before and after, from your build; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the supervisor's read of ethio-prod and ethio-staging on 30 Nov (the md5, provolatile, prosecdef, proconfig and result stated in Part A).
  - SOURCE: `parseStaffPhotos` in `src/features/posting/posting-service.ts` reads only the keys it names (the supervisor's read at dev 349289c82).
  - OPEN: the timeout each component test runs under (the census quotes where `testTimeout` is set).
  - SOURCE: the controls — the proof raises on the live result shape; `scripts/ci/slow-tests.test.ts` red on its planted slow result.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — every refusal `admin_listing_photos` can answer (its manifest cell names `listingNotFound`), each unchanged.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — the staff screening page's photo read (one call per ad, two more columns).
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — `admin_listing_photos(uuid)` keeps its gate (`listings:view`, the ad in the caller's countries, the review for `listings:review`); no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — the staff screening page draws what it draws today at 360, 768 and 1280 px until Lovable's half lands; the census names the tests that prove it (`src/features/admin-screening/photo-doors.test.ts`, `src/features/admin-screening/screening-decisions.test.tsx`).
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1375|INC-1394"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Part A: the migration (rule 30: DROP + CREATE, md5 pre- and post-check, proofs on scratch rows, closers, mark above every mark in the ledger and above ethio-staging's newest, 20261130120000); `bun run db:proof --fresh` PASS. Commit `cursor-bundle-c5 part A: staff photo read carries sizes`. THE MIGRATION STOP: the stop report (rule 30's form, its pairing line `apply <fragment> → expect mark <MARK>`), push, end the turn; the supervisor applies on ethio-staging, sends the types patch, and answers.
STEP 3 — after the supervisor's "continue": the types patch by `git apply`, commit `cursor-bundle-c5: client types for the staff photo read`; then Part B, red-first on the planted report, commit `cursor-bundle-c5 part B: CI fails a test near its timeout`.
STEP 4 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run build` and `node scripts/check-bundle-size.mjs`; `bun run checks`; `actionlint -shellcheck= -pyflakes=` on the workflow; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c5.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 5 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 6 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the report's path in the job; the exact limit from the configured timeout — each under §10 with its law.

RECORDS: INC-1375 door half FIXED (`admin_listing_photos` answers width and height; the staff gallery's half is Lovable's next turn). INC-1394 prevention FIXED (`scripts/ci/slow-tests.ts`, run by the component-test job).

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: Part A's proofs run in `db:proof`; the staging apply is their first run on a shared database.

CHECKED (cursor task, base dev 349289c82): `bun scripts/brief/check-go.ts` on this text at 349289c82 — [check-go] no finding; my list checks (task-lists.py) pass; routing (my route.py): 4 of the 5 files force Cursor (database, guards and tools, CI workflows); `scripts/conformance/wired.test.ts` is open to Lovable but rides here because a guard is landed only with its caller named in the same landing (G55, K3); every file:line above read on dev 349289c82; admin_listing_photos read on ethio-prod today (md5 730f84c7e0e5350268b04c2cfa0aa52e, the 7-column result).`
