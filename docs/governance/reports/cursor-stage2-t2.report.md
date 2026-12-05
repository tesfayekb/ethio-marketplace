# cursor-stage2-t2 — the translation system's database (ACT-037) — report

Base: dev 4c1f91454 (the branch `cursor/stage2-t` already carried stage 2 T1 on top of it, tip d11162ea8 when this task started; this report's lists read from d11162ea8, and say so) · Final commit: 7ddad8d0d028cb39651171d4a376eb725dd3b23a · Brief: docs/governance/briefs/cursor-stage2-t2.md (sha256 96c986e0640e2cfb7882ca2d51496e51570f576ae5eccdccfee3372526cd301b)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 7ddad8d

## 1. Done / not done, by part and step

- STEP 0 to STEP 3 (stop 1, `cursor-stage2-t2.stop-1.md`): the task saved, the census, the three migrations written, proved by `bun run db:proof`, stopped at the migration stop.
- Ruling 1 (`docs/governance/briefs/cursor-stage2-t2-ruling-1.md`, sha256 a4d273fb…c2d0, stop 2): file 3's md5 reads without the carriage return, and the raw-md5 guard that refuses the class (`scripts/check-migrations.sh`, the migration reader's `--raw-md5`, MGR-20, MGR-20b).
- Ruling 2 (`docs/governance/briefs/cursor-stage2-t2-ruling-2.md`, sha256 75e7f4a9…7504): continue after the staging read-back.
  - The supervisor's types patch applied by `git apply` (hash checked, own commit `657111396`).
  - STEP 4: the five manifest lines and the register lines the judge asked for; the lint baseline and the test's list; TR-46 and TR-47; the feature document; the generated door codes (a standing guard's consequence).
  - STEP 5: typecheck, lint, `bunx vitest run scripts --maxWorkers=2`, `bun run checks`, the owed browser run, `check-go`, the self-review (§5, §12).
  - STEP 6: one push of `cursor/stage2-t` (no force); the pull request stays a draft; CI read to green (§11).
  - STEP 7: this report.
- Not done, by the brief's own limits: the production apply (waits for the bundle's merge), the console's readers and the server part (the last part of the stage), Lovable's lane.

## 2. Files changed

`git diff --name-only d11162ea8..HEAD` (this task's own commits; the branch's earlier T1 files are the other part of the pull request):

```
docs/features/ci-guards.md
docs/features/translations.md
docs/governance/briefs/cursor-stage2-t2-ruling-1.md
docs/governance/briefs/cursor-stage2-t2-ruling-2.md
docs/governance/briefs/cursor-stage2-t2.md
docs/governance/reports/cursor-stage2-t2.stop-1.md
docs/governance/reports/cursor-stage2-t2.stop-2.md
e2e/admin-translations-governance.spec.ts
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/check-migrations.sh
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/shared-values-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/fixtures/bad-raw-md5-example.sql
scripts/fixtures/good-raw-md5-example.sql
scripts/public-surface-allowlist.txt
scripts/security-lints-baseline.json
scripts/security-lints.test.ts
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql
supabase/migrations/20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql
supabase/migrations/20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql
```

`git diff --stat d11162ea8..HEAD`: 30 files changed, 3498 insertions, 9 deletions (the report, committed after this list, is the thirty-first path). New files are the brief and rulings, the two stop reports, the two raw-md5 fixtures and the three migrations. The report itself is added by the `stage2-t2: report` commit.

Outside the brief's SCOPE line, each by a ruling or the scope's own last sentence: the raw-md5 guard's files (`scripts/check-migrations.sh`, `migration-reader.ts` and its test, the two fixtures, `wired.test.ts`, `docs/features/ci-guards.md`) are ruling 1 part 3; `scripts/acceptance-doors-allowlist.txt`, `scripts/conformance/refusal-classes.txt` and `e2e/helpers/pool-reset-map.ts` are the lists the new names had to join (stop 1's census); `src/lib/door-codes.generated.ts` and `src/features/permissions/door-permissions.generated.ts` are the scope's "mechanical edit a standing conformance guard demands" (DW-1); `scripts/conformance/shared-values-allowlist.txt` is the standing allowance for allowlists (CF-LANES-4).

## 3. Behaviour contract — answer tables before → after

No landed door, route, screen or function changes. The three migrations create only new objects, and no writer of the two translation tables is redeclared. The one landed function redeclared whole is `security_lints()` (file 3), with one added element and nothing else. Its body md5 before `f0e94187c34303e7a846775f129a42ab`, after `4786ac7af0fdd20ebfc5c2f864b3f5c3`.

New doors (none existed at the base):

| Door | Refusals (`code[:detail]`) | Answer |
| --- | --- | --- |
| `admin_set_translation_term(lang, item)` | `permissionDenied`, `badLanguage`, `baseLocked`, `badValue`, `required`, `tooLong`, `tooManyRows`, `termExists`, `unknownTerm` | `{ok, id, result: added/changed/unchanged}` |
| `admin_import_translation_terms(lang, items)` | the same, per item inside `refused[]` (`place`, `code`, `detail`), except a file-wide `badValue:items`, `tooManyRows` | `{ok, added, changed, unchanged, refused[], refusedCount}` |
| `admin_set_translation_style(lang, guide)` | `permissionDenied`, `badLanguage`, `baseLocked`, `tooLong:guide` | `{ok}` |
| `admin_translation_kit(lang)` | `permissionDenied`, `badLanguage` | `{guide, terms[]}` |
| `admin_translation_pipeline_kit(lang, keys)` | `permissionDenied` (also `:language`), `badLanguage`, `baseLocked`, `badValue:keys` | `{name_en, name_native, guide, terms[], keep[], examples[]}` |

The verdict functions `ui_translation_verdict` and `entity_translation_verdict` answer `gone`, `stale`, `approved`, `passed` or `held` to the service role alone. The trigger `translation_ai_mark()` makes four rules on the two tables (`docs/features/translations.md`, "Stage 2 (T2)"). DEC-579 is the one reading the supervisor ruled at stop 1 (§14).

## 4. Censuses

- The writers of the two tables (stop 1, `cursor-stage2-t2.stop-1.md`): twenty-two, none redeclared; the lint (file 3) names any other function that names `ai_approved_value`.
- Every list a new name must join, by the brief's list line, the command and the hits:
  - the door manifest: `rg -n "admin_(import_translation_terms|set_translation_style|set_translation_term|translation_kit|translation_pipeline_kit)" scripts/doors/manifest.txt` → five lines (253 → 258 lines);
  - the permission register: `scripts/doors/permission-register.txt` 227 → 232 (two table lines, `reader`, `also` and `verb` lines);
  - the public-surface allowlist 271 → 276; the acceptance-doors allowlist 130 → 133; the refusal classes 149 → 151 (`termExists`, `unknownTerm`);
  - the regenerated door codes: `bun scripts/doors/door-types.ts` (30 insertions in two files); `bun scripts/doors/check-doors.ts` → `check-doors static OK: 258 manifest lines reconcile with the migrations' catalogue`;
  - the security lints' baseline (`translation_ai_mark_writers: 0`) and the test's key list, `live()` fixture and "ten names";
  - the e2e selector: no list names `admin-translations-governance.spec.ts` outside `e2e/` (grep `admin-translations-governance` outside `e2e/`: only ledgers, `roadmap.md`, the non-null allowlist and lane weights — none a selector group of this spec);
  - the pool-reset map: the two tables in `POOL_EXEMPT_TABLES` (`e2e/helpers/pool-reset-map.ts`);
  - test ids: `rg -n '"TR-4[67] ' e2e src scripts` → TR-46 and TR-47 once each (`e2e/admin-translations-governance.spec.ts`).

## 5. Tests

- Added: TR-46 (the kit's doors through the app's connection) and TR-47 (the verdict through PostgREST), both inside "U4g bulk approval, order and orphans" of `e2e/admin-translations-governance.spec.ts`. Neither changes an existing test; no assertion changed shape.
  - TR-46: one leased account holds in turn `translations:manage` (adds, changes, retires, restores, imports a file with one bad item, writes and empties the guide; an Add over an active source answers `termExists`), `translations:view` (reads the kit), `translations:machine` with the scratch language assigned (reads the pipeline's kit; refused with `permissionDenied` for another language), then nothing (every one of the five doors answers `permissionDenied`; the language's entries and guide are byte-equal to before and the kit's audit rows count the same).
  - TR-47: a scratch language with `ai_approval` on and one with it off, set by the harness's service client on scratch rows only. A machine text is approved by the checks (`approved`, kind `ai`, no approver) in the first and held (`passed`, status `machine`) in the second; a text changed since is `stale`; a person's approval then reads `person` with `ai_approved_value` cleared; an import over an approved text reads `edited` and its undo restores `ai`; `staff.rpc("ui_translation_verdict")` is refused and the row stays as it was.
- Owed browser run, local, against ethio-staging, 0 retries, by id in `mobile-360` and `desktop-1280` (`bun run e2e:local -- e2e/admin-translations-governance.spec.ts e2e/admin-translations-console.spec.ts --grep "TR-46|TR-47|TR-11 |TR-8 |TR-19 |TR-32 |TR-16 |TR-40 " --retries=0`): `16 passed (2.2m)` (the eight ids twice). The two new ones first failed on my own errors before they passed (the leased account's base role cannot be unassigned; the door's raised refusals read as the transport's error; the note's task shape wants `model`; the import and undo answer without `ok`); each was fixed in the test and the final tree is the one that passed.
- J-audit: one pooled account per test (J9), every scratch row of its own name (J1), removed in the describe's hook (J3: languages through the existing list, the account's translator assignment and its scratch roles in the added lines). No `.first()`, no `waitForTimeout`, no `test.only`, no `!`.
- `bun run typecheck`: clean. `bun run lint`: clean.
- `bunx vitest run scripts --maxWorkers=2`: two red at the first run on the final tree (`DW-1`, the generated door codes not yet regenerated; `CF-LANES-4`, TR-46 and TR-47's scratch languages not on the shared-values allowlist); fixed (the regeneration, two allowlist lines); `door-words.test.ts` and `lanes.test.ts` rerun alone, green (8 and 8). I did not run the whole `scripts` suite a second time; `bun run checks`' laws-first step (`scripts/ tests first`, 174 s) ran the whole suite on the final tree and passed.
- `bun run checks`, last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 814s` (the fast line: `checks (fast): 27 PASS · 0 FAIL · 726s`). The NOT RUNs, as the script names them: the install steps (the sandbox's dependencies are installed), `e2e-preflight` (staging comparison through credentials the script never holds), the e2e job's merge steps (GitHub artifacts), `promote` (CI alone promotes), `semgrep › Upload SARIF` (GitHub only). One bundle NOTE: `/admin/images` 223.6 / 224 KiB, +0.0 since 4c1f9145 (not this turn's).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-t2.md --at 404d7a4b8` → `no finding`.
- Red-first: none owed (the brief fixes no defect). The raw-md5 guard's red-first run is in stop 2 §3.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "\.from\(\"languages\"\)" e2e/*.spec.ts`, `rg -n "zzq-" e2e`, `rg -n "user_roles\"\)\.delete" e2e`.

- `e2e/admin-translations-governance.spec.ts` (TR-31, the `zzq-` code built inline from `scratchAxes`, about lines 1208 to 1220 of the pre-turn file): the same concern as my `kitLanguage` (a scratch language). Left: the brief's scope is the two new tests.
- `e2e/admin-translations-console.spec.ts:112-137` (`scopeRoles`, `tr10Roles`): its own scratch-role reaping, the same concern as my `kitRoles` hook lines. Left, out of scope.
- No other sibling found for the new doors: no second kit reader or writer exists; the language rule is one function (`translation_kit_language`) used by the three writers and the pipeline reader.

## 7. Allowlists and guards

- Allowlist counts, before → after (`grep -vc '^#'`): manifest 253 → 258; permission register 227 → 232; acceptance doors 130 → 133; public surface 271 → 276; refusal classes 149 → 151; shared values 8 → 10; security-lints baseline 10 → 11.
- New lines, each with its reason in the file: the five manifest lines (`stage2-t2: a language's kit is configuration (plan §3.3), as admin_upsert_language's line gives it`); the three acceptance lines (the kit's writers, no listing or photo); the five public-surface lines (the new browser grants); `termExists` and `unknownTerm`; the two shared-values lines, `e2e/admin-translations-governance.spec.ts::TR-46::languages` and `::TR-47::languages` (`writes its own scratch language(s) through kitLanguage … never public`, until INC-1136, as the neighbouring lines).
- New guard (K3): the raw-md5 guard in `scripts/check-migrations.sh` with its reader mode, planted fixtures (bad: three findings, good: none), tests MGR-20 and MGR-20b, its call named in `wired.test.ts`. Named limit: a literal held in a variable is not read.
- Guard self-tests run: `check-doors self-test OK: 36 finding kinds fired on their planted fixtures`; the migration script's self-tests (listed in stop 2 §3); `bun run checks` ran every self-test it holds.

## 8. Strings

None. The brief carries the flag `no-new-string`; the diff touches no file under `src/i18n/` and no `t(` key (the generated door codes are types; `bun run i18n:usage` was run by `bun run checks`' i18n-usage-map step: `The build's map equals a fresh generation`, so no map moved).

## 9. Migrations

| File | sha256 | Mark |
| --- | --- | --- |
| `supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql` | `4af17039eb26c71a4c66b28381120a16109175d6c6046fb846a5a8993908661c` | `20261205100000` |
| `supabase/migrations/20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql` | `75532862b703acf673024043d7388d09baaf072e0f7cbfcccc721c01253a0c9d` | `20261205100100` |
| `supabase/migrations/20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql` | `b8c3e470e39ffdcbbf692475ff6344f16b0aaa5d4dbe9a0c11e7d81139c93677` | `20261205100200` |

Apply pairing (unchanged since stop 1; the three files are applied on ethio-staging and read back by the supervisor):

```
apply 1e9af69c → expect mark 20261205100000
apply 4dccc259 → expect mark 20261205100100
apply a28bed6c → expect mark 20261205100200
```

`bun run db:proof`, last line, pasted from stop 2's run on these three files (sha256 above, byte-equal to the files at HEAD; I did not run it again in this step, since no migration changed after it): `db:proof PASS (production-shaped) — applied 611/611, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (137 write doors), CLI 2.120.0, cold, 62 s`.

## 10. Departures

Rulings and stops in the turn: stop 1 (migration stop), ruling 1 (a: as built; file 3 corrected in place; the raw-md5 guard), stop 2, ruling 2 (continue; the types patch; DEC-579 and INC-1493 into §14).

- The branch started stacked on T1 (d11162ea8); `git diff 4c1f91454..HEAD` therefore also lists T1's files. The base named by the brief, 4c1f91454, is the dev tip `origin/dev` still has (`git rev-parse origin/dev` at the push).
- The migrations were first stamped before the commit hour and re-stamped in their own commit (`8dbafeeb6`); marks by rule 30's form.
- The door judge asked beyond the brief's cells, and the judge decides (the brief's own wording): `admin_import_translation_terms`'s codes cell lists every code its per-item refusals can carry (`badLanguage,badValue,baseLocked,required,termExists,tooLong,tooManyRows,unknownTerm`), and the register gained a `reader` line for `admin_translation_pipeline_kit`, an `also` line (`translations:manage`, as the machine core's scope reads it) and a `verb` line (the glossary import asks manage, not update).
- The spec: the brief says "the two new tests and nothing else"; the file also gained imports, the two list lines and hook lines (`kitUsers`, `kitRoles`), and the helpers `kitLanguage`, `holdsOnly`, `readOf` and `itemsOf`, because J3 requires the scratch rows' removal in a hook and the tests need them. One leased account is swapped through four roles by `holdsOnly` (J9 allows two accounts a test); the swap unassigns only its own scratch roles, since the base role cannot be removed.
- Refusals in TR-46 and TR-47 are asserted as the transport's error (`.error` contains the code), as other specs do for a raised refusal: `door_refused` sets the response status, so the data API answers an error for these doors (§13).
- Decide-and-name: the split of the files (kit, mark, lint); the language rule as a function (`translation_kit_language`) and not as lines; the helper shapes above; the wording of the feature document (a new section "Stage 2 (T2)" appended to `docs/features/translations.md`).

## 11. CI

- Base: `docs/tracking/ci-status.md` on `ci-evidence` (read by `git show origin/ci-evidence:…`): commit `4c1f9145427168a6303d140c627c44f927d59632`, Conclusion **SUCCESS**, completed 2026-12-05T02:58:01Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/47469218412. Two-step SHA check: the commit is the base this task names.
- This pull request's earlier run on `3a0d79ccb` (stop 2's push), run 47510242718, was red: "Build, typecheck, lint" (check-doors static, ten findings: five `grant-without-caller` and five `missing-line`) and "Component tests" (`DOORS-4` and `DOORS-6`, the same ten). Class: this turn's own, expected by ruling 1 ("the guards job red on check-doors' ten findings"); cause: the five doors had no manifest line and no caller by name; fixed at the root by the manifest lines (`ee117d6f6`) and TR-46's calls by name (`2cdf8acb7`).
- The run of the last code commit `7ddad8d`: run https://github.com/tesfayekb/ethio-marketplace/actions/runs/47518552244, the lane's `docs/tracking/branches/cursor/stage2-t/ci-status.md` reads commit `7ddad8d0d028cb39651171d4a376eb725dd3b23a`, Conclusion **SUCCESS**, completed 2026-12-05T12:28:33Z. The checks that ran passed: Build, typecheck, lint; Component tests (14m20s); Changed test files; Migration linter; the staging-parity preflight; Semgrep; Gitleaks; the string, import, listing-write, browse-path, weight and dependency guards; the i18n map; CodeQL. Skipped by the workflow on this draft pull request: E2E lanes, First-paint bundle budget, Lovable branch guard (DEC-413), Promote to main (§12).
- No re-run was made. The final "every check green" line goes in the pull request's description.

## 12. Limits

- CI on the draft skipped `E2E lanes` and `First-paint bundle budget`; I did not read why beyond the check list's "skipping". The browser proof is therefore my local run of 16 test results against ethio-staging (§5), and the first-download numbers are my own build's (`bun run checks`' bundle-budget step: one NEAR note, `/admin/images`, +0.0 KiB since 4c1f9145). The two generated files under `src/` are types and `DOOR_PERMISSIONS`, read by admin chunks only; I measured no per-chunk change.
- `bun run db:proof` was not re-run after stop 2 (no migration changed); `bun run checks`' `e2e-preflight` is NOT RUN locally (the staging credentials) and passed in CI.
- No language's `ai_approval` is on and no code calls the verdict functions until the server part, so on a real backend no text is approved by the checks after this part; the trigger's four rules meet real rows only through today's writers, which set neither column; the kit is empty until staff or the supervisor's seed file fill it; the console shows none of this until Lovable's lane and the last part's readers (the brief's own limits).
- INC-1491 stands as the brief records it (a catalogue undo that re-creates a deleted row loses the checks' mark); proof (b) states it as the present answer.
- The raw-md5 guard does not read a literal held in a variable.
- I read no log under `~/.cache/ethio-db-proof/` (rule 50); the proof outputs I quote are the commands' printed last lines.

## 13. Findings

- `e2e/helpers/door-answer.ts:2-4` says an envelope door's refusal "comes back with `error` null". For doors that answer through `door_refused` (the one this turn's five writers use, `supabase/migrations/20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql:44`, setting `response.status` at line 67, which also sets `response.status`), TR-46 observed the opposite: the call's `error` is the refusal code (`termExists`) and no envelope. The helper's `doorRefusal` therefore fails on such a refusal. Not fixed (the helper is outside scope); the doc comment or the helper should say which doors answer which way.
- `e2e/admin-translations-governance.spec.ts` (TR-31) and `e2e/admin-translations-console.spec.ts:112-137` hold a local copy of a scratch-language and of a scratch-role reaping (K2, §6).
- Beyond these: none, after the read of the diff against `.cursor/rules/80-review.mdc` headings 1 to 8 (scope, behaviour, banned patterns, mechanisms, tests, migrations, docs, security), and `rg -n "(\\.first\\(\\)|waitForTimeout|test\\.only|as unknown| any\\b|@ts-)"` over the added e2e and scripts lines (no hit).
- The two MINORs of the review line: the spec's added helpers beyond "two tests and nothing else" (§10), and the two scratch copies of K2 (§6).

## 14. Records

DEC — The translation system's database (the supervisor, 5 Dec; DEC-565, DEC-575, DEC-577 stand): the kit is data (`translation_terms`, `translation_style`) behind five doors; the mark is a generated column over the text the checks approved, kept true by the tables' trigger, with no writer redeclared; the verdict never flags; the test runs' table and the console's readers move to the last part; the examples are interface texts alone.

DEC — DEC-579 (the supervisor, 5 Dec, Cursor's question at stop 1): a flagged row whose checks passed with the switch on answers `passed`, stays a machine row, keeps `flagged` and `flag_note`, and gets its note; the person's flag stands until a person lifts it through the status door.

INC — INC-1493 FIXED in this lane (5 Dec): file 3's pre-check and proof (a) compared the md5 of `security_lints`' body with the carriage return a paste in the SQL editor adds, so a correct apply would have been refused; corrected before any apply. Prevention: the raw-md5 guard in `scripts/check-migrations.sh` (the migration reader's `--raw-md5`, MGR-20 and MGR-20b; floor 20261205090000). Its named limit: a literal held in a variable is not read.

INC — INC-1491 OPEN (recorded by the brief, not fixed here): a catalogue undo that re-creates a deleted row loses the checks' mark, so a name the checks approved reads `person` after that undo; the lane that next redeclares the catalogue imports fixes it.

INC — a stale doc comment: `e2e/helpers/door-answer.ts:2-4` says an envelope door refuses with `error` null; a `door_refused` door answers a transport error with the refusal code (§13). To be corrected by the lane that owns the helper.

register row — The translation kit: `translation_terms` (a term or a keep entry of one language, or a keep entry of every language; one active entry per language-or-every-language and source, case folded; 2,000 active entries a language) and `translation_style` (a language's guide, 4,000 characters), both closed to browser roles; written by `admin_set_translation_term`, `admin_import_translation_terms` and `admin_set_translation_style` (`translations:manage`), read by `admin_translation_kit` (`translations:view`) and, for the pipeline, `admin_translation_pipeline_kit` (`translations:machine`, in the caller's language scope); one language rule (`translation_kit_language`) and one writer core (`translation_term_put_core`). Guards: the door manifest and `check-doors`, TR-46.

register row — The translation mark and verdict: `approved_kind` (generated, stored) on `ui_translations` and `entity_translations`, `ai_approved_value` and `ai_note`, kept true by the trigger `translation_ai_mark()` (four rules); `languages.ai_approval`; `ui_translation_verdict` and `entity_translation_verdict`, run by the service role alone; the lint `translation_ai_mark_writers` in `security_lints()` (baseline 0). Guards: the lint's baseline and test, TR-47.

register row — The raw-md5 guard: a migration at or after floor 20261205090000 never compares an md5 of a body with a 32-hex literal without `replace(…, chr(13), '')` (`scripts/check-migrations.sh`, the migration reader's `--raw-md5`, MGR-20 and MGR-20b, its call in `wired.test.ts`).

changelog — Stage 2, the translation system's database: the translation kit as data behind five doors; every translated text says who approved it, a person or the AI's checks, truly after every writer; the verdict functions the service role alone runs; the lint that names any other writer of the mark; the raw-md5 guard for migrations.

roadmap — ACT-037's database part BUILT (the kit as data; the mark; the verdict).
