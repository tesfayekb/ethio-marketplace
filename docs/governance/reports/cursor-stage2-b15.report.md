# Stage 2, Cursor's task b15: INC-1582's door half — the safety log's door answers each row's ad title — report

Base: 7185bb553 · Final commit: 9bca31ba0cea01f0699c7d4d869edd191253f51a · Brief: docs/governance/briefs/cursor-stage2-b15.md (sha256 c28618c0f43f9ce66e0f79e5a96a792b8c454d3eec11184acef5a29eaac9feb6 — the brief's message stated none; this is the source file's hash, equal to the saved copy's, both from `shasum -a 256`)
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on 9bca31b · tree 6df27ad5cba0bb7385809bd409e0f7545a5e0d4c

Ruling in force: docs/governance/briefs/cursor-stage2-b15-ruling-1.md (sha256 c6307f1d8a0429335d3e9c47dffcb3a2ced4c9f8a2e0bbddbbeb38be95fd99e0; neither the file nor the operator's message stated it, so I stopped and asked in the chat; the operator answered that the supervisor's stated sha256 equals this value).

## 1. Done / not done, by part and step

- STEP 0 (the lane): done. Branch `cursor/stage2-b15` cut from `origin/dev` `da891b946`; the brief saved by scripted copy; roadmap line 3 written; commit `ca08a92c7`.
- STEP 1 (the census): done, §4.
- STEP 2 (part A, the one migration): done. File and its feature-doc line in commit `6cf13bab2`; the MIGRATION stop is `docs/governance/reports/cursor-stage2-b15.stop-1.md` (commit `4ade137f6`, draft pull request [#218](https://github.com/tesfayekb/ethio-marketplace/pull/218)). The supervisor applied the file on ethio-staging and sent ruling 1 ("continue"), saved in commit `518e656a1`.
- STEP 3 (part B, the browser assertion): done, commit `9bca31ba0`. SCD-1 gained the title assertion; SCD-3's exact key list gained `"title"`. Red on the old door before the stop (4 failed), green on the applied door.
- STEP 4: done — the spec whole, both projects, retries 0 (45 passed, 1 skipped); `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` (39 PASS · 0 FAIL · 28 NOT RUN); `bun run db:proof --fresh` on the final tree; `check-go` (no finding); the self-review below; then `gh pr ready 218` first, the ONE push (`8ece99902`), and `gh pr checks 218 --watch --interval 60`. CI's result is in §11: attempt 1 red on one test outside my paths, attempt 2 green on the same commit.
- STEP 5 (this report): written before the push because the push judge (INC-1513) reads a `Review:` line for the tree being pushed from the report at HEAD (§13, item 2); §11 and §12 were completed after the run, in the report commit.
- Not done, by the brief's own division: the screen's cell and the census IDC-1 (INC-1582's screen half, Lovable's lane).

Self-review (rule 80), on `git diff origin/dev..HEAD` (the brief's BASE `7185bb553`; dev has moved by ten docs-only files, §10 item 1), the final tree:

1. SCOPE — seven paths vs `origin/dev`: the migration and `e2e/screening-pipeline.spec.ts` (both named by the brief), `docs/features/screening-pipeline.md`, the brief, ruling 1, the stop report and `roadmap.md` (line 3 only, `git diff -U0 origin/dev..HEAD -- roadmap.md` has one hunk, `@@ -3`) — all the standing allowance. None outside.
2. BEHAVIOUR CONTRACT — `admin_screening_log`: two lines differ from the live definition (§3). The spec diff changes only SCD-1's and SCD-3's assertions.
3. BANNED PATTERNS — none. Grepped the added spec lines for `.first()`, `waitForTimeout`, `test.only`, `any`, `as unknown as`, `@ts-`, non-null `!`, `?? `, `timeout:`: none found; no file's non-null count moves. The migration: no `DROP`, no new object, no real row in the proof.
4. ONE MECHANISM PER CONCERN — the exceptions door's own form (`'title', l.title`), no second version; K2 in §6. No new mechanism, so no new guard; the migration's proofs are the guard, shown red by a planted change.
5. TESTS — the assertion is red before the door change (4 failed), green after (4 passed by `--grep`; the whole file 45 passed, 1 skipped); it is not vacuous (the title is first asserted a non-empty string, and the row is compared to the title read as the service role). Changed shapes: SCD-1 gains an assertion (no new id); SCD-3's exact list gains `"title"`.
6. MIGRATIONS — whole redeclaration from the live definition, md5 pre-check and put-back post-check, closers in-file, mark last and above the ledger, proofs on scratch rows that raise (shown by a planted change), no new table or column. The earlier MINOR (26,895 bytes against rule 30's "about 25 KB") is ruled: ruling 1, answer 1 ("keep the one file").
7. DOCS AND RECORDS — feature doc updated; records in §14; findings in §13.
8. SECURITY — comments, tests and this report say what the door now answers; no new input; the title goes to the holders (`screening:view`) the exceptions door already answers it to; no provider or Postgres text reaches a client.

## 2. Files changed

`git diff --name-only 7185bb553` at the last code commit `9bca31ba0` and the stop-report and ruling commits before it (verbatim):

```
docs/_changelog.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b15-ruling-1.md
docs/governance/briefs/cursor-stage2-b15.md
docs/governance/briefs/records-turn-r22.md
docs/governance/briefs/records-turn-r22.records.sha256
docs/governance/handoffs/2026-12-13-records-turn-r22-handover.md
docs/governance/instructions-amendments.md
docs/governance/launch-gate.md
docs/governance/mechanisms.md
docs/governance/reports/cursor-stage2-b15.stop-1.md
docs/governance/system-state.md
docs/spec/spec-ledger.md
docs/tracking/incidental-findings.md
e2e/screening-pipeline.spec.ts
roadmap.md
supabase/migrations/20261214003538_30cad8f1-734c-4b54-85ac-8e3386180a53.sql
```

Mine are seven of these (the list in §1 item 1); the ten others (`docs/_changelog.md`, `records-turn-r22.md`, `records-turn-r22.records.sha256`, the R22 handover, `instructions-amendments.md`, `launch-gate.md`, `mechanisms.md`, `system-state.md`, `docs/spec/spec-ledger.md`, `docs/tracking/incidental-findings.md`) came in with dev's records turn R22 (#217) between the base and `da891b946`; ruling 1, answer 4, confirms none is in my scope. This report is the one further path, added by its own commit. `git ls-files` proof for the new files:

```
docs/governance/briefs/cursor-stage2-b15-ruling-1.md
docs/governance/briefs/cursor-stage2-b15.md
docs/governance/reports/cursor-stage2-b15.stop-1.md
supabase/migrations/20261214003538_30cad8f1-734c-4b54-85ac-8e3386180a53.sql
```

No file under `src/`, no helper under `e2e/helpers/`, no allowlist, no generated file, no i18n map changed.

## 3. Behaviour contract — answer tables before → after

`public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer)` (staff-reader, `screening:view`). Read at `7185bb553` beside the new one; the whole definition differs by two lines (`diff` of the old definition, lines 149–219 of `20261209050500_c1a10005-…sql`, against lines 38–109 of the new file, prints only those).

| Call | At the base | After |
| --- | --- | --- |
| a `screening:view` holder, any filter | `{ more, rows[] }`; a row's keys: `at, blocked, codes, decision, id, job_outcome, language, listing_id, model, pass, rules_version` (SCD-3's list at `7185bb553`) | the same, plus `title`: the ad's own stored title |
| a holder of `screening:dials` with a fresh second factor | the same keys plus `risk` | the same, plus `title` |
| a bad decision, limit (51 or 0), offset (-1) or reversed range | `badValue:decision`, `badValue:limit`, `badValue:offset`, `badValue:range` | the same |
| a caller with no staff right | `permissionDenied` | the same |
| an ad outside the caller's markets | no row | no row |
| order, paging, `more`, filters, header attributes, comment, grants | as they stand | as they stand |

Everything else is today's. The two lines: `'title', l.title` in the row's object, and `JOIN public.listings l ON l.id = v.listing_id` in the final read (`screening_verdicts.listing_id` is NOT NULL and a foreign key, so the join drops no row and adds none; ruling 1, answer 2, accepts it).

## 4. Censuses (STEP 1; each item by its key word)

- CENSUS-ITEM consumers: the newest body of `admin_screening_log` is in `supabase/migrations/20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql` (its self-mark is `20261209070400`; the whole-tree search for `CREATE [OR REPLACE] FUNCTION public.admin_screening_log` finds, newest last, `20261204060400_…`, `20261209050500_…` and now mine). Its md5 (CR-stripped): `42467297adddbf5909782de1615ad6fa` (the file's pre-check, line 30 of the new file). The readers, `rg -n "admin_screening_log" src e2e scripts`, 37 hits (kept at `/tmp/ethio-scratch/cursor-stage2-b15/census-consumers.txt`):
  - the reader of the rows: `src/features/admin-safety/safety-service.ts:115, 660, 714–715` (`safetyLogOf` reads named keys only — it ignores `title` after this task; unchanged);
  - the screen: `src/features/admin-safety/log-page.tsx:164` (the permission), `safety-tabs.tsx:35` and `src/features/admin/sections.ts:127` (the section's door); the id cell is `log-page.tsx:63` (the screen half);
  - the unit tests that name the door: `log-page-controls.test.tsx` (111, 144–274), `log-page-states.test.tsx` (113, 295), `readings-page-states.test.tsx:120`, `safety-service.test.ts:375`, `sections.test.ts:82`, `rail-items.test.ts:118` — call arguments and permissions only; none reads a row's keys from the door;
  - generated or declared: `src/integrations/supabase/types.ts:6905`, `src/lib/door-codes.generated.ts:421`, `src/features/permissions/door-permissions.generated.ts:125` — unchanged (the door returns JSON; signature unchanged);
  - the door lists: `scripts/doors/manifest.txt:130`, `scripts/doors/permission-register.txt:204, 269`, `scripts/doors/check-doors-allowlist.txt:152`, `scripts/public-surface-allowlist.txt:264` — unchanged (see `lists`);
  - the browser tests: `e2e/screening-pipeline.spec.ts:375` (the reader refusals loop), `:440` (SCD-1), `:459`, `:688` (SCD-3); `e2e/admin-services.spec.ts:858, 1622, 1651` (the page's door call and the refusal) — after this task SCD-1 and SCD-3 read `title`; the others read the call's error or the page.
- CENSUS-ITEM definition: a screening list door is a staff-reader door of `screening:view` answering rows that name an ad: `admin_screening_exceptions` (`manifest.txt:128`, `permission-register.txt:203`; it answers `title` in both lists, `20261211062200_37d58506-…sql:57` and `:80`), `admin_screening_log` (this task) and, for the readings, the page at `src/features/admin-safety/readings-page.tsx:148–162`, which already draws `row.title`.
- CENSUS-ITEM tests: an exact key list over a log row: ONE — `e2e/screening-pipeline.spec.ts:700` (SCD-3), 11 keys at the base, 12 after (`title`); `:442` compares the envelope (`more`, `rows`), not a row. A whole-object comparison of a log row: none found (`rg -n "keysOf\(|Object\.keys\(|toStrictEqual|toMatchObject" e2e/screening-pipeline.spec.ts`: the `toMatchObject` hits at 990–1524 are the appeal, the seller's result and the clock, not the log). Unit fixtures that feed `safetyLogOf` (`log-page-controls.test.tsx:71`, `log-page-states.test.tsx:74`, `safety-service.test.ts:339`, `:437`) hold the old keys; the reader takes named keys, so none changes.
- CENSUS-ITEM lists: the door is named by the manifest, the permission register and the public-surface allowlist (above); the signature, the permission and the grants do not change, so no line moves — confirmed by the laws (`bunx vitest run scripts --maxWorkers=2`: 203 files passed, 1211 tests passed, 1 skipped; they read every list) and the static door check inside `bun run checks`.
- CENSUS-ITEM old-file-readers: not applicable — no answer key is removed or renamed; one key is added.
- CENSUS-ITEM second-readers: not applicable — no export moves between modules.
- CENSUS-ITEM chunk-graph: not applicable — no file under `src/` changes (`git diff --name-only` in §2).
- CENSUS-ITEM environments: no new secret and no new setting (the diff holds none).
- CENSUS-ITEM mechanisms: the door shell `door_context('staff-reader','screening','view',NULL,NULL,'filter')` (unchanged, inside the body) and rule 30's redeclaration form for a door (body whole, md5 before and after, DEC-383): the pre-check refuses unless the live body is `42467297…`, the post-check demands `af30bc2c85ab33aeafd7c2597f43ce00` and that putting the two named changes back recovers the old md5.
- CENSUS-ITEM callee-codes: not applicable — the door calls no new function.
- CENSUS-ITEM cell-meaning: not applicable — no dial and no country cell changes.
- CENSUS-ITEM first-download: not applicable — no file under `src/` changes. `bun run checks`' bundle-budget job passed (§5).
- CENSUS-ITEM premises: (1) the newest body is the one in `20261209050500_…` — answered by md5: `42467297…` was the pre-check's value and the ruling reports ethio-staging held it before the apply; (2) "no test compares a log row's whole object" — whole object: none found; key list: one, SCD-3 (the brief's `tests` item anticipates it; a Departure, §10 item 3); (3) RED-FIRST — the assertion failed on the base's door (no `title` in a log row): §5.
- CENSUS-ITEM whole-app-calls: not applicable — no route or screen changes.
- CENSUS-ITEM findings: §13.
- CENSUS-ITEM gate-reach: the log door's rows are gated by no switch; the held ad whose log SCD-1 reads is made by that test's own seeded verdicts (the test's `held` ad, read as the service role by id).
- CENSUS-ITEM seeded-gates: none read by the new assertion; no dial or switch changes.
- CENSUS-ITEM user-cases: not applicable — nothing a person sees changes until the screen half.
- CENSUS-ITEM permission-owner: not applicable — no new door and no new permission.
- CENSUS-ITEM queued: INC-1582's recorded Fix (`docs/tracking/incidental-findings.md:10578`): "the log door answers the ad's title … and the cell draws the title beside the id (LS2G)" — the door half is this task; its later word (`:10580`) says the door half "never entered" b12's task (S1213, `docs/governance/instructions-amendments.md:3562`); b12's own report holds no mention of INC-1582 or S1213 (`rg -n "INC-1582|S1213"` over `cursor-stage2-b12.report.md` and its stop reports: no hit).

## 5. Tests

- Added or changed ids: **SCD-1** (`e2e/screening-pipeline.spec.ts:358`, now also asserts each log row's `title` equals the held ad's stored title, read as the service role; no new test id) and **SCD-3** (`:635`, its exact row key list gains `"title"`). Applied by hand and compared with the hashed patch saved before the stop: `git diff` of the spec is byte-identical to `assertion.patch` (sha256 `9df01cad757058e760f0daf513c14f4a1b9c2907195bcb8e07cdbe84a5c6e603`, both).
- RED-FIRST (premise 3), run before the stop because the supervisor's staging apply removes the old door: `bun run e2e:local -- e2e/screening-pipeline.spec.ts --grep "SCD-(1|3) " --project=mobile-360 --project=desktop-1280` with the assertion in and the old door: **4 failed** — SCD-1 in both projects (`SCD-1: each log row answers the ad's title`, `toEqual([stored.data?.title])` at `:456`: expected the scratch ad's title, received `undefined`) and SCD-3 in both (`"title"` expected in the key list, absent). Output: `/tmp/ethio-scratch/cursor-stage2-b15/red-first.txt`.
- GREEN on the applied door, the same command with `--retries=0`: `4 passed (58.4s)`. The whole file, both projects, retries 0, as STEP 4 orders: `bun run e2e:local -- e2e/screening-pipeline.spec.ts --project=mobile-360 --project=desktop-1280 --retries=0` → `1 skipped`, `45 passed (7.6m)` (the skip is SCD-4 in `mobile-360`: the spec presses the emergency stop in one project, INC-1557, `:728–730`). The output's `[e2e:teardown]` line: `transport retries this run: 0`. `[ssr-error]` lines in either output: 0 (`rg -c '\[ssr-error\]'` matched nothing). Outputs: `green-scd13.txt`, `spec-whole.txt` in `/tmp/ethio-scratch/cursor-stage2-b15/`. These ran on ethio-staging (the operator's E2E values), the target `e2e:local` uses here.
- The migration's own proof is red when its expectation is wrong: on the committed tree one planted change (the proof's expected title made wrong, the door untouched), `bun run db:proof --shaped` → `db:proof FAIL — 20261214003538_30cad8f1-….sql failed`, `proof (b): a row does not name the first ad and its own title`; restored with `git show HEAD:<path> >` and its sha256 compared.
- Unit totals: `bunx vitest run scripts --maxWorkers=2` on the final tree: 203 files passed, 1211 tests passed, 1 skipped. `bun run typecheck`: clean (`tsc --noEmit` and the scripts project). `bun run lint` (`eslint . --max-warnings 0`): clean.
- `bun run checks` on the final tree (its fast line and its last line, pasted):
  `checks (fast): 27 PASS · 0 FAIL · 859s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
  `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 965s`
  The 28 NOT RUN, each with the reason the run printed: `scope` (2: the run's artifact index lookup, GitHub only); `lovable-guard-ran` (1: reads the Actions API); `build-and-check` (2: the pinned actionlint is linux/x64, this machine darwin/arm64; install dependencies — the sandbox's are installed); `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget` (1 each: install dependencies); `secrets-scan` (1: the pinned gitleaks is linux/x64); `dependency-audit` (2: the advisory service is not reachable from here); `e2e-preflight` (4: it compares migrations with ethio-staging through credentials the script never holds); `e2e` (6: merges the lanes' artifacts from GitHub); `promote` (4: only CI promotes); `semgrep` (2: the SARIF upload, GitHub only). `check-go`: `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b15.md --at 7185bb553` printed `[check-go] no finding` (exit 0).
- J-audit (e2e/** changed), against `docs/features/e2e-harness.md` §Authoring laws: J1 identity ✓ — no new fixture: the held ad is that test's own scratch ad, read by its id; J2/J3 fences ✓ — no sweep and no reference row read or edited; a read that takes `data` takes its `error` ✓ — `stored.error` is asserted null before `stored.data` is used; single-project ✓ — the assertion runs in both projects like the test around it; seed-before-navigate ✓ — n/a, no navigation; no `.first()`, `waitForTimeout`, `test.only`, `any`, `!` in the added lines (grepped, none); cleanup-survives-timeout ✓ — n/a, no row is created. No helper under `e2e/helpers/` changed.
- What CI proves instead of local: every test in its lane on the temporary backend built from the repository's migrations, and the repeat lane (DEC-283). The whole spec ran locally because the brief's STEP 4 orders it (rule 60's "no changed spec file ran whole locally unless new" gives way to the brief; §10 item 7).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "admin_screening_log" src e2e scripts`; `rg -c -g 'src/features/admin*/**' "\b(listing_id|listingId|item_id|itemId|seller_id|sellerId|subject_id|target_user_id|account_id)\b" src/features`; `rg -n "CutText text=\{[a-zA-Z.]*(userId|user_id|sellerId|seller_id|reporterId|actorId|actor_id|subjectId|memberId|accountId)\b" src`; `rg -n "text=\{(row|r|item)\.[a-zA-Z]*Id\}" src/features`.

- the one staff cell that draws an ad's id as its text: `src/features/admin-safety/log-page.tsx:63` (`<CutText text={row.listingId} />`) — this task's pair, the screen half, left for Lovable's lane with the census IDC-1;
- `src/features/admin-screening/name-checks.tsx:212` draws `row.profileId` as the quiet second line under the owner's name (INC-1562) — the register row's own form, not a bypass;
- `src/features/admin-safety/readings-page.tsx:148–162` (`<CutText text={row.title} />`) and `src/features/admin-safety/exceptions-list.tsx:88` and `:239` (`row.title`) already draw the ad's title (their doors answer it).

Limit of the search: a list that draws an id through a component other than `CutText`.

## 7. Allowlists and guards

No allowlist file changed (none is in §2): `scripts/doors/manifest.txt`, `permission-register.txt`, `check-doors-allowlist.txt`, `scripts/public-surface-allowlist.txt` and `scripts/conformance/*-allowlist.txt` — counts before → after: unchanged. Guard self-tests run: `bash scripts/check-migrations.sh` on the committed tree, exit 0, every guard line OK (Born-closed, Definer, Self-marking, Public-surface, Real-row proof, Spanning-literal, Raw-md5, Random-text, "Migration guard OK") with each guard's self-test lines; the laws (§5) read the whole door and test-id censuses.

## 8. Strings

none — the brief's FLAG `no-new-string`; no file under `src/`, no `t(` key and no i18n map changed (`git diff --name-only` in §2; the `i18n-usage-map` job is in the fast line, PASS).

## 9. Migrations

- `supabase/migrations/20261214003538_30cad8f1-734c-4b54-85ac-8e3386180a53.sql` — 26,895 bytes, sha256 `47076bbb46bd7b563eaf10a645575c8918b918eadfe954b345a90f6549e052c3` (commit `6cf13bab2`; `git diff --stat 6cf13bab2..HEAD -- supabase/migrations` is empty, so the final tree holds exactly these bytes); declared mark `20261214020000` (the file's last statement, above the ledger's newest `20261213100000`).
- Objects: `admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer)` redeclared whole; no table, column, grant or door-list line is new; no DROP.
- Proofs: the pre-check (previous mark, live md5 `42467297adddbf5909782de1615ad6fa` and header attributes), the post-check (new md5 `af30bc2c85ab33aeafd7c2597f43ce00`, each named change present once, put-back recovers the old md5), proofs (a) grants, flags, comment, (b) rows, keys, titles, scope, order, paging, risk, (c) the typed refusals and the no-staff-right refusal — all on scratch rows under the sentinel rollback `stage2-b15-file-1-proof-ok`, then a check that no scratch row remains.
- Apply pairing line: `apply 30cad8f1 → expect mark 20261214020000`. The supervisor applied it on ethio-staging (ruling 1: applied whole at 14 Dec 01:1xZ; read back: the mark once, `admin_screening_log` `af30bc2c85ab33aeafd7c2597f43ce00`, anon does not execute it, authenticated does, scratch rows 0). The production apply is the operator's step after the merge (§14).
- `bun run db:proof --fresh` on the final tree, its LAST line:
  `db:proof PASS (production-shaped) — applied 675/675, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 103 s`
  (the plain pass before it: `db:proof PASS — applied 675/675, acceptance check OK (147 write doors), CLI 2.120.0, cold, 107 s`).

## 10. Departures

1. Dev moved between the base and my branch point: `origin/dev` is `da891b946`, the base `7185bb553`; ten docs-only paths (records turn R22, #217; §2). None is in my scope; I proceeded (rule 00 step 1). Ruling 1, answer 4: "none is in your scope. Roadmap line 3 stays as your STEP 0 wrote it."
2. The red-first run came before the stop, not after "continue": the supervisor's staging apply is what ends the old door, so the assertion could only be shown red first; the assertion was committed after "continue", as the brief orders.
3. SCD-3's exact row key list gained `"title"` — a list the census demands that the brief did not name (DECIDE-AND-NAME, G60). The assertion joins SCD-1; no new test id.
4. The migration is 26,895 bytes; rule 30 says "about 25 KB or more is split by concern". One door redeclared whole on one concern, in the one file the brief names. Ruling 1, answer 1: "keep the one file. It is one door redeclared whole with its proof, one concern, and rule 30 never splits inside a redeclared body."
5. Roadmap line 3 is in the chain form (`… Previous: The brief in force: … records-turn-r22.md …`), the form the line already had. Ruling 1, answer 4.
6. STOPs in the turn: stop 1, the MIGRATION stop (`cursor-stage2-b15.stop-1.md`), answered by ruling 1 ("continue, with your points answered"); and a STOP at the ruling itself — its file states no sha256 (rule 00: "a ruling with no stated sha256, is a STOP"). I asked in the chat; the operator answered that the supervisor's stated sha256 equals `c6307f1d…`; saved and compared, then I went on. The brief's own message also stated no sha256; for a task rule 00 compares one only "when the task states" it, so I compared the source file with the saved copy.
7. The spec ran whole locally (45 passed, 1 skipped): the brief's STEP 4 orders it; rule 60 §5 says no changed spec file runs whole locally unless the turn wrote it new. I followed the brief.
8. The ruling says CI run 49188444940 on `4ade137f6` "was still running"; it completed SUCCESS with its lanes skipped because the pull request was a draft (§11). No staging-behind red appeared and nothing was re-run.
9. One red on the final push, not mine, and a re-run I did not do (§11, §13 item 4): rule 40 allows a re-run only of an infrastructure red or a superseded run, and this red is neither. I read its body, showed it names none of my paths, and asked in the chat; the operator chose to re-run the failed jobs in the GitHub UI (attempt 2 followed). I ran no `gh run rerun`.

## 11. CI

- The base's CI (rule 40's two steps), `git show origin/ci-evidence:docs/tracking/ci-status.md | head -7`, read after a fetch just before this report:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `da891b94690e579a98728234741ecaa13a7d3977` (short `da891b9`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-14T00:30:23Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49184111105
- Lanes: skipped — the code tree was proven by run 49175421478 (pull_request, lovable/next, head 92cc309)
```

  Step 1: SUCCESS. Step 2: the commit is `origin/dev`'s head (`git rev-parse origin/dev` = `da891b946`), the commit this branch is cut from. `guards-last-failure.md`: "No failed build/guard jobs in this run"; `e2e-last-failure.md`: no lanes ran.
- No red of an earlier turn to fix.
- This pull request's first run (the stop's push, `4ade137f6`): run [49188444940](https://github.com/tesfayekb/ethio-marketplace/actions/runs/49188444940), `docs/tracking/branches/cursor/stage2-b15/ci-status.md`: Conclusion SUCCESS, completed 2026-12-14T01:09:18Z, `Lanes: skipped: draft pull request`. No red.
- The run of the one final push (head `8ece99902`, whose code is the last code commit `9bca31ba0`): [run 49193582568](https://github.com/tesfayekb/ethio-marketplace/actions/runs/49193582568).
  - **Attempt 1: FAILURE**, completed 2026-12-14T02:06:56Z. 43 checks passed; 2 failed — `E2E lanes / Lane smoke on temporary Supabase` and the aggregate `E2E (Playwright, ethio-staging)` that reads it. The evidence (`docs/tracking/branches/cursor/stage2-b15/e2e-last-failure.md`, attempt 1): `Passed: 3295 · Skipped: 455 · Failed: 1`, ONE gating failure — `admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state`, `smoke`, `desktop-1280`: `Test timeout of 300000ms exceeded` in `locator.click` on `lang-public-zxa`, "element is not enabled" for the whole wait (602.9 s: both attempts of the test). Two flaky passes on retry, non-gating: `dialogs.spec.ts › DLG-E8` (`webkit-1280`) and `screening-test-sets.spec.ts › SPT-4` (`desktop-1280`, shard 14). My spec `screening-pipeline.spec.ts` ran in smoke, shard 4 and the repeat lane (its row in the timing table: 322 runs, 7.2 min) and is in neither the failed nor the flaky list; the repeat lane repeated 23 of 23 tests, "specs directly changed 1/1".
  - **Class (rule 40):** not (a), (b) or (d); by the rule's letter (e), so I read the body before anything else. It names no path this task changed (the failed log, 4,689 lines, holds no `admin_screening_log`, no `30cad8f1`, no `SCD-`; its `screening-pipeline` hits are the lane-weights JSON, its `safety-service` hits are bundle-size lines). The branch changes no file under `src/` and not that spec (`git diff --name-only origin/dev..HEAD -- src e2e/admin-translations-governance.spec.ts` is empty); `92cc309`, the head of run 49175421478 which proved dev's tree green, is an ancestor of my branch. Cause: a time-of-check/time-of-use race outside my scope (§13 item 4). The brief's tolerance applies ("any other red is named under Limits and CI judges"); it is not a STOP condition (no path I changed is named).
  - **Re-run:** none by me. I asked in the chat (rule 40 allows a re-run only of (b) or (d)); the operator chose to re-run the failed jobs in the GitHub UI.
  - **Attempt 2: SUCCESS** on the same commit, completed 2026-12-14T02:20:50Z. The two steps of rule 40: `docs/tracking/branches/cursor/stage2-b15/ci-status.md` reads `Conclusion: SUCCESS`, `Commit: 8ece99902490887ad0a6f53ea3eeb735bf7fa5b1`, which is my pushed head; `gh pr checks 218`: 45 pass, 2 skipping (the `Promote to main` job runs only on dev; the Lovable branch guard is skipped for a `cursor/` branch), 0 fail. The evidence's own header: `last E2E run 49193582568 passed`, `Attempt: 2`, `Repeat: 23 of 23 tests repeated — specs directly changed 1/1`. (The `Commit:` line of `e2e-last-failure.md`, `d4a11169524e43744195f6e64120e47e64dc3aab`, differs from the head in both attempts: by `gh api repos/…/commits/<sha>` it is GitHub's merge of `8ece99902…` into `da891b946…`, the commit the pull request's run builds; the run id and attempt are the same run's, and I judged on `ci-status.md`'s head.)
  - Flake ledger, read whole for the three tests named: one line each in the last seven days (TR-30, 13 Dec, run 49078349325, `lovable/next`; DLG-E8 and SPT-4, 14 Dec) — below the three that make a finding; TR-30's earlier line shows this race is not new.
- This report commit changes records only: its run reuses the proven code tree (DEC-375 a) and runs no lane; its result, and the final "every check green" comment, are in the pull request.

## 12. Limits

- The screen still draws the id until Lovable's lane lands (`log-page.tsx:63`); nothing a person sees changes before it.
- The browser runs here are against ethio-staging, which holds the migration since the supervisor's apply; that proves the staged door, not ethio-prod's. CI proves every lane on its own temporary backend built from the repository's migrations.
- CI on the final push is green on its second attempt only: attempt 1 was red on TR-30, a test outside my paths (§11, §13 item 4), and the operator re-ran the failed jobs. The green is therefore a pass after a re-run of a known-racy test, not a first-time pass; my own spec passed in both attempts.
- I could not read ethio-staging's or ethio-prod's live body myself (rule 50): the pre-check's md5 is the repository chain's body; the staging read-back (`af30bc2c…`, the mark once) is the supervisor's, taken from ruling 1.
- Not run locally, each with its printed reason: the 28 NOT RUN of `bun run checks` (§5).
- The rendered log page was not walked: the page changes only in the screen half. The operator's walk of `/admin/safety/log` belongs to that lane.
- The K2 search reaches lists that draw an id through `CutText`, `text={…Id}` or the id keys named; a list drawing an id through another component is outside it.
- The scratch copies (outputs, patches, scratch files) are under `/tmp/ethio-scratch/cursor-stage2-b15/`; removing them is the operator's.

## 13. Findings

1. `src/features/admin-safety/log-page.tsx:63` draws `row.listingId` — INC-1582's screen half and the census IDC-1, planned (Lovable's lane); raised, not touched (outside scope).
2. A seam between rule 00 step 10 and the push judge: step 10 writes the report "while CI runs", after the push; the judge (`.cursor/hooks/judge-git.ts`, INC-1513; `.cursor/rules/80-review.mdc:67`) needs the report file at HEAD with a `Review:` line for the tree being pushed, so the report has to exist, with its `Review:` header, before the one push. This turn commits the report once before the push and its CI section after the run. The two rules would read straight if step 10 said so.
3. A seam in the ruling rule: `.cursor/rules/00-protocol.mdc:71–75` makes "a ruling with no stated sha256" a STOP; ruling 1's file holds no hash of itself and the operator's message was the bare attachment, so every ruling of this shape stops once for a confirmation. The supervisor's message (or a first line of the ruling file) could state it.
4. A time-of-check/time-of-use race in TR-30, which failed run 49193582568 attempt 1 (§11): `e2e/admin-translations-governance.spec.ts:2266–2269` reads `publish.isEnabled()` once and clicks if true, while `src/features/admin/translations/languages-page.tsx:613–624` and `:654` leave the switch enabled until the language's coverage count has loaded (INC-1591, "an unread count blocks nothing and says nothing") and then disable it for a pseudo-language (`blocked`, `:622–624`); a click sent in that window waits 300 s on a disabled control. It passed attempt 2, flaked once before (13 Dec, run 49078349325, `lovable/next`), and passed on the proving run of this base — a window, not a regression. Outside b15's scope (neither file is in it), so raised, not fixed: for the supervisor to plan — the test should wait for the count (or poll `isEnabled`/read the gate caption) before it samples; arguably the roster should not offer an enabled switch that becomes disabled a moment later.
5. No security finding. The title the door now answers is the seller's own ad text to holders of `screening:view` already allowed to read the ad's row through the screening area; the screen draws it as text (the brief's lens).

## 14. Records

register row — a staff list names an account or an ad by its name, the id as the second line (the doors that answer the name; the census IDC-1 when the screen half lands). Doors that answer the ad's name after this turn, read in the census: `admin_screening_exceptions` (both lists, `20261211062200_37d58506-…sql:57, :80`) and `admin_screening_log` (`20261214003538_30cad8f1-…sql`); the account side already draws the name first and the id as the quiet second line at `src/features/admin-screening/name-checks.tsx:212` (INC-1562).

changelog — Stage 2 b15: the safety log's door answers the ad's title (INC-1582, the door half)

INC — INC-1582's later word: the door half FIXED in cursor-stage2-b15; the screen half is Lovable's. Commits: the migration `6cf13bab2c2192c546d887338b42bd0dd2a56bd7`; the browser assertion `9bca31ba0cea01f0699c7d4d869edd191253f51a`; pull request [#218](https://github.com/tesfayekb/ethio-marketplace/pull/218).

INC — TR-30 (`e2e/admin-translations-governance.spec.ts:2266–2269`) samples the publish switch's enabled state once while the roster's coverage count may still be unread (`src/features/admin/translations/languages-page.tsx:613–624`, `:654`; INC-1591): the switch is enabled until the count arrives and then disabled for the pseudo-language, so its click can wait 300 s on a disabled control. It failed run 49193582568 attempt 1 (602.9 s, both attempts of the test), passed attempt 2 after the operator's re-run, flaked once on 13 Dec (run 49078349325) and passed on the run that proved this base. Outside cursor-stage2-b15's scope; for the supervisor to plan.

INC — a ruling file states no sha256 of itself, so rule 00's "a ruling with no stated sha256 is a STOP" stops each such ruling once (§13, item 3); and rule 00 step 10 against the push judge (§13, item 2). For the supervisor to rule on; no code is affected.

roadmap — none dictated by the brief. The unticked line the INC-1582 later word names (`roadmap.md` or `docs/governance/launch-gate.md`) is the records turn's.

operator's steps — after the merge: apply the one migration file to ethio-prod: `apply 30cad8f1 → expect mark 20261214020000` (the file's first block refuses unless ethio-prod's `admin_screening_log` is the body whose md5 is `42467297adddbf5909782de1615ad6fa` and the mark `20261213100000` is present); read back the mark `20261214020000` once and the function's md5 `af30bc2c85ab33aeafd7c2597f43ce00`. The screen half follows in Lovable's lane.
