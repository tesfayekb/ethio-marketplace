MIGRATION — cursor-bundle-c10 part C: every staff door asks its own resource's permission (PC1b)
DONE: part C built (C1 to C8, plus one file the ruling did not name, see Departures 1); `db:proof --fresh` both passes; `check-migrations.sh`; the gate (`bun run checks`); the self-review. Browser tests not run (they need the staging apply below).
LEFT: after the operator applies the seven files on ethio-staging and says `continue`: the browser runs by `--grep` (`bun run e2e:local -- e2e/permissions-move.spec.ts e2e/legal-admin.spec.ts e2e/admin-screening.spec.ts e2e/admin-attributes-library.spec.ts e2e/admin-attributes-import.spec.ts e2e/admin-attributes-editor.spec.ts --grep "PM-|LGA-22|SC-15|AT-14|AT-16|AT-23|AT-34"`, `mobile-360` and `desktop-1280`, no retries), a second look at the self-review on any fix, CI to green, and the Part C section of the report.
CI: not yet run for this push. Last completed run read: pull request 156 at `155ba020b` (this part's base), every check green. The preflight job will report "STAGING BEHIND" until ethio-staging holds the seven marks (expected).
FILES: `git diff --name-only 155ba020b..HEAD` at this stop (61 files before this report), grouped:
```
supabase/migrations/20261201144200_401f8781-11f4-4b42-8cb6-b3b19ed7cc74.sql … 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql   (7 files)
scripts/doors/{door-context,door-types,judge,manifest}.ts, check-doors.test.ts, manifest.txt, permission-register.txt, check-doors-allowlist.txt
scripts/public-surface-allowlist.txt, scripts/acceptance-doors-allowlist.txt, scripts/e2e-select.ts
scripts/brief/{go-laws,check-go}.ts, scripts/conformance/briefs.test.ts, docs/governance/go-template.md
src/features/permissions/{use-may-call.ts,use-may-call.test.ts,door-permissions.generated.ts}, src/lib/door-codes.generated.ts
src/routes/api/admin/attributes/export.ts, src/routes/api/admin/exports.test.ts, src/server/imports/registry.ts
src/i18n/locales/{en-admin,am-admin}.ts
e2e/{permissions-move (new),admin-attributes-library,admin-attributes-import,admin-attributes-editor,legal-admin,admin-screening}.spec.ts
docs/features/{admin-roles,doors,catalog-finder,ci-guards}.md, roadmap.md (line 3), docs/governance/briefs/cursor-bundle-c10-ruling-3.md and its folder
```
(this report adds `docs/governance/reports/cursor-bundle-c10.stop-3.md`)

## 1. The ruling, saved

`docs/governance/briefs/cursor-bundle-c10-ruling-3.md` sha256 `ac9057b6…e234` (as stated by the message) and the folder `cursor-bundle-c10-ruling-3/` (18 files), compared by `sha256sum` at the start of the part.

## 2. The migration files — in the order to apply

Each file: whole redeclaration from the live definition with an md5 pre-check (live body, `chr(13)`-stripped) and post-check, the previous mark checked in its first block, closers (the restated grants) in the file, a self-mark last, sentinel-free read-only or rolled-back proofs that RAISE on failure. The six fragments of A to F are the ruling's, copied by script; each fragment's sha256 was compared inside its file by the generator with the value in `expected.txt` (all equal).

| file | sha256 | mark | redeclares | proofs |
| --- | --- | --- | --- | --- |
| A `20261201144200_401f8781-…` | `fd3e8b2a26204177992edebf9a2d541397abd29451fcb6ae89a2b6a5734fc512` | `20261201160000` | five resources, fifteen permission rows, the eighteen rows set live (with their steps), every role's copy of each row's source with the role editor's audit row, `admin_delete_category_core` | the five resources, the eighteen rows' state and step, the copies and their audit rows, the three lints at zero, the core's new ask |
| B `20261201144300_cc6d5176-…` | `3509ab759208596b6e090cb03119148352bdcf9816246981470b4b7adf9c61fe` | `20261201160100` | `admin_commit_attribute_import` | pre/post md5 |
| C `20261201144400_44bfbb59-…` | `2cea5a927f40f0509fad0aa48c2fef08e20eff3e5b724fc5fc279970de286dd3` | `20261201160200` | `admin_undo_attribute_import`, `admin_upsert_attribute` | pre/post md5 |
| D `20261201144500_314bed3b-…` | `f5631a673eb8835f9a99b18fe6e0696aaa0b243af7f6e7419ceaefb3161326dd` | `20261201160300` | `admin_delete_attribute`, `admin_merge_attributes`, `admin_attribute_option_coverage`, `admin_list_attributes`, `admin_preview_attribute_import`, `admin_list_attribute_categories`, `admin_attribute_holders`, `admin_export_attributes` (both), `admin_delete_category`, `admin_delete_location` | pre/post md5 |
| E `20261201144600_d7e02c17-…` | `8a99876d38970fdc2fce0847b3812d5eeedc040f564ca536a091a9555ae83689` | `20261201160400` | `admin_upsert_language`, `admin_set_language_flags`, `admin_set_language_order`, `admin_delete_language`, `admin_language_delete_preview`, `base_languages`, `admin_name_check_clear`, `admin_name_check_list`, `admin_name_check_summary` | pre/post md5 |
| F `20261201144700_6db91e8e-…` | `41ca06d481d8cbecb34fc9d4a454bd4fc386dc1648f97fc35e4d86d8e9221c44` | `20261201160500` | `admin_set_market`, `admin_upsert_country`, `admin_set_pause`, `admin_job_resume`, `admin_jobs_health`, `admin_job_health`; `catalog_find_rebuild()` closed to browsers | the proof over the move: 67 cases (old permission refused, new permission passes the gate, create/update halves on scratch rows, steps compared for staff doors), unparsable-call SQLSTATEs raise, a case-count assertion |
| G `20261201144800_754cd574-…` | `4dbc58d830a25b0b3865bd6f202444b9251be667c30702aaed9c4355d4f116d4` | `20261201160600` | `import_gate_audit(uuid,text,text,uuid,jsonb)` (Departures 1) | four scratch callers: attributes:import passes for its family and is refused for the categories family; categories:import the reverse; each audit row written or not |

Pairing lines (apply in this order; each file starts by checking the previous mark):

```
apply 401f8781 → expect mark 20261201160000
apply cc6d5176 → expect mark 20261201160100
apply 44bfbb59 → expect mark 20261201160200
apply 314bed3b → expect mark 20261201160300
apply d7e02c17 → expect mark 20261201160400
apply 6db91e8e → expect mark 20261201160500
apply 754cd574 → expect mark 20261201160600
```

pre-stop scan: 7 of 7, 401f8781, cc6d5176, 44bfbb59, 314bed3b, d7e02c17, 6db91e8e, 754cd574

Guard lines (`bash scripts/check-migrations.sh` on the final tree, exit 0): `Self-marking guard OK (floor 20260817054246).` · `Real-row proof guard OK (floor 20261007000000).` · `Spanning-literal guard OK (floor 20261109000000).` · `Random-text guard OK (floor 20261115000000).` · `Migration guard OK.`

`bun run db:proof --fresh` on the final tree, last lines of each pass:

```
db:proof PASS — applied 588/588, acceptance check OK (125 write doors), CLI 2.120.0, cold, 63 s
db:proof PASS (production-shaped) — applied 588/588, the turn's 8 file(s) applied after the reference rows were planted, acceptance check OK (125 write doors), CLI 2.120.0, cold, 59 s
```

## 3. Part C in the tree (C2 to C8)

- C2: manifest cell `<resource>:create+update` (grammar in `manifest.ts`; judge rules in `judge.ts`; every `door_context` read by `doorContextCalls`, comment-blind; `door-types.ts` writes `update`); `mayCall({ door, act: "update" })` and its test MAYC-6; DOORS-27 plants each refusal and shows the four real doors clean. 30 permission cells moved (29 doors of `doors.tsv` and `admin_upsert_location`), `catalog_find_rebuild()`'s line removed. Maps regenerated.
- C3: 27 `also` lines appended to the register, `admin_delete_category`'s old line removed; in `check-doors-allowlist.txt` the twelve limit lines carry the ruling's text (INC-1430), 80 stale lines removed, none added; `catalog_find_rebuild` gone from `acceptance-doors-allowlist.txt`.
- C4: export route `attributes:view`, registry `attributes:import`, EXR-1 follows; IMD-7 follows file G.
- C5: seven keys by script into `en-admin.ts` and `am-admin.ts`; `am-script` and `perm-vocabulary` tests pass. `bun run i18n:usage` ran (1957 keys); the two maps are git-ignored (`.gitignore:59-60`), so there is nothing to commit.
- C6: AT-14, AT-16 (:comment and title), AT-23, AT-34, LGA-22, SC-15 edited as ruled; `e2e/permissions-move.spec.ts` new (PM-1 :34, PM-2 :74, PM-3 :103); scratch roles reaped in `afterEach`, two leased accounts per test, anchors on test ids (`admin-section-link-*`, `admin-section-operations`, `admin-nav-cards`), refusals through `asStaff(...).rpc`, a turned-away page by its redirect to `/admin`. Not run yet.
- C7: the template item `permission-owner`; the law is `permissionOwnerFindings` over `answeredItemFindings`; test: a planted brief naming `door_context('staff', …)` and one with the manifest in SCOPE fail, the same briefs with the item pass, a ruling's `not applicable` fails, a ruling's `covered` passes, a brief naming no permission is not read. The law is named CF-BRIEF-28 (Departures 3).
- C8: docs `admin-roles.md`, `doors.md`, `catalog-finder.md`, and `ci-guards.md` (the new law).
- Tests run on the final tree: `bunx vitest run scripts --maxWorkers=2` (green after the two fixes below), `bunx vitest run src --maxWorkers=2` (651 files, 4068 tests, all passed), `bun run typecheck`, `bun run lint` (exit 0).

The gate, `bun run checks` on the final tree (`05a5c1ff9`), fast line and last line:

```
PASS     laws-first › scripts/ tests first (INC-1030)  (179s)
checks: 39 PASS · 0 FAIL · 26 NOT RUN · 993s
```

The 26 NOT RUN are the same classes as Part B's (the browser lanes' merge, installs skipped, pinned linux binaries, GitHub-only uploads, the staging preflight, the main promotion).

## 4. STEP 1 — the census (old and new permission strings, `rg -n` across `src/ e2e/ scripts/ supabase/migrations/`)

- consumers (the new strings): `scripts/doors/manifest.txt` and `src/features/permissions/door-permissions.generated.ts` (changed here; the map follows the manifest), `scripts/doors/permission-register.txt` (changed here), `src/routes/api/admin/attributes/export.ts`, `src/server/imports/registry.ts` (changed here), `e2e/` specs above (changed here), `supabase/migrations/20261201104800_*` (a landed migration: the three rows Part B left planned), the files of this part (changed here). No other hit in `src/`.
- old strings: every screen's gate follows by the map (`ADMIN_SECTIONS` reads `door-permissions.generated.ts`; the Operations and Attributes entries therefore follow `operations:view` and `attributes:view`); no `src/` code names a moved door's old permission as a literal; COMMENTS in `src/` still say the old words (K2, not touched, outside scope): `src/routes/admin.operations.tsx:8`, `src/features/admin-operations/operations-page.tsx:12-13`, `jobs-query.ts:8`, `jobs-query.ts:24`, `pauses-service.ts:14` (services:view / services:manage for Operations), `src/features/admin-countries/countries-service.ts:134` (still true: countries:update), `src/routes/admin.categories.tsx:7` and `src/routes/api/admin/categories/export.ts:7-10` (still true). Lovable's PL2 or a later lane words them. Tests that name an old slug for an unmoved door (`listings:view`, `profiles:view`, `categories:import` for the category imports) stay: other.
- permission-owner (per door): each moved door's owner is the resource the register names for the table it writes or answers; the 29 + 1 moved cells are in `scripts/doors/manifest.txt` and in `docs/governance/briefs/cursor-bundle-c10-ruling-3/doors.tsv`; the four add-or-edit doors take `create+update`.
- premises: a premise the census proved wrong: ruling 3 names no file for `import_gate_audit`, which checks the attributes family against `categories:import` (Departures 1). Also CF-BRIEF-27 is already a law (Departures 3), and `doors.tsv` holds 29 doors (Departures 5).
- old-file-readers: `scripts/conformance/shared-value-tables.txt` mentions `catalog_find_rebuild` in a comment (read, not shared): other; nothing pins it.
- gate-reach: every spec granting a scratch role for a moved door was read (`rg '\["(services|translations|countries|categories|locations|profiles|listings|legal)", …\]' e2e`): the attributes specs and LGA-22 and SC-15 changed here; `admin-categories-lifecycle.spec.ts:1861/1913` grants `categories:view` and `categories:import` for the category imports (not a moved door, stays); `admin-translations-*`, `ad-page-doors`, `admin-audit`, `admin-users` are Lovable's L10a and not mine (a spec there that grants `translations:manage` for a language door, or `services:*` for Operations, moves when L10a lands: reported, not touched).
- user-cases: PM-1 to PM-3 map the refusal (menu entry absent, page turned away to `/admin`, door answers `permissionDenied`) and the opening for each of the three moves; the other moved doors' refusals are the 67 cases of file F.
- lists a new name must join: `scripts/e2e-select.ts` AREAS (the new spec), `scripts/doors/manifest.txt`, the register, the generated maps, `en-admin`/`am-admin`; the lane-weights file did not need a line (`scripts/ci` tests pass).

## 5. Departures (what differs from the ruling, and what needs an answer before the apply)

1. **A seventh migration file (G), not in the ruling. NEEDS AN ANSWER before the operator applies anything.** `import_gate_audit(uuid,text,text,uuid,jsonb)` (the server's audit row after an attributes import commits, undoes or refuses) maps the attributes family to `categories:import` in its own `VALUES` list, and IMD-7 (`scripts/conformance/import-doors.test.ts`) requires the newest definition to equal the registry. With the registry at `attributes:import` (C4) and no change here, a role holding `attributes:import` alone would pass the route and be refused its audit row after its work was saved (`42501`), and IMD-7 fails. File G redeclares the function whole from `20261028231519_fd0c7d09-…` with the one row changed to `('attributes', 'attributes', 'import')`, md5 `6fad2fc0f19d7fdd600ebdffcdb3fafb` → `626c5135e25de872d71c22388bdaa322`, grants restated (service role only), four proof cases. It is not a package fragment: hand-written. If you rule it out, drop G (and C4's registry line with it) before applying; A to F stand alone and nothing has been applied.
2. **The step rule is judged on staff doors only.** The ruling's proof compares the old row's step with the new row's for every line; the one reader on the list, `base_languages()`, asked `legal:edit` (step) and now asks `legal:view` (no step), which is the ruling's own permission for it. The proof's step comparison covers the staff doors; the reader is named in a comment.
3. **CF-BRIEF-27 is already a law** (S830: the user-cases bullets' `SOURCE:`/`OPEN:`, `scripts/conformance/briefs.test.ts:291`, `docs/features/ci-guards.md`). A second law with that id breaks the test-id law, so the new law is CF-BRIEF-28, with its test and its doc line. The supervisor's records line should say CF-BRIEF-28.
4. **Public-surface allowance.** The ruling says `catalog_find_rebuild`'s line leaves `scripts/public-surface-allowlist.txt`. The guard judges each file's GRANTs to anon/authenticated/PUBLIC, and only a REVOKE after the GRANT in the same file closes one, so the older files' grants of this function keep the guard asking for a line. The old line goes and one line returns in the RETIRED form (later in the file), and four lines restate the grants of readers that A to F redeclare (`admin_attribute_option_coverage`, `admin_list_attribute_categories`, `admin_export_attributes`, `admin_language_delete_preview`: a redeclaration is a GRANT the guard judges in that file). Net: one line removed, five added; named because rule 00 says a new allowance line is a STOP (C3's sentence covers the check-doors list, not this one; if the supervisor reads it as covering this list too, rule it).
5. `doors.tsv` holds 29 doors, not 26; `admin_upsert_location` is the thirtieth cell moved, to `locations:create+update` (the ruling names it among the four add-or-edit doors).
6. AT-16's title and comment were changed beside AT-14, AT-23 and AT-34 (its scratch role is the same `categories:view` operator).
7. `doorContextCall` (the old single-call reader in `scripts/doors/door-context.ts`) is now comment-blind and returns the first of `doorContextCalls`; a comment that names `door_context(` no longer counts.
8. `scripts/e2e-select.ts`: `e2e/permissions-move.spec.ts` joined the `admin-roles` area, because `scripts/e2e-select.test.ts` requires every spec reachable from an area (a list a new name must join; not in the ruling's SCOPE).
9. File sizes: B (28.9 KB), D (25.2 KB) and F (39.5 KB) pass rule 30's 25 KB line (the ruling's fragments and F's proof; one concern each).
10. The usage maps (`docs/generated/i18n-usage.json`, `public/i18n-usage.json`) are git-ignored; they were regenerated and there is no file to commit.
11. Nothing in the ruling's folder was edited. The self-review fixed nothing after the gate.

## 6. THE SELF-REVIEW (rule 80) over `git diff 155ba020b..HEAD`

1. SCOPE — every changed file is in the ruling's SCOPE FOR PART C or the standing allowance, except `scripts/e2e-select.ts` (Departures 8), the seventh migration (Departures 1), and `scripts/public-surface-allowlist.txt`'s added restating lines (Departures 4, inside the named file). `scripts/brief/check-go.ts` is under "the laws in `scripts/brief/`".
2. BEHAVIOUR CONTRACT — the routes and doors change permission only, as ruled; the add-or-edit doors ask `create` for a new row and `update` for an existing one (proved by file F's cases); `import_gate_audit` changes one row of its map (G). No status, body key, header or order of side effects changed in `src/`.
3. BANNED PATTERNS — none: no secret (`git diff --cached` read before each commit; the keyword grep over added lines found nothing); no sentinel default, `any`, `!`, `as unknown as` or `@ts-*` in the TypeScript added (`rg` over the added lines); no catch-and-continue (the SQL proofs re-raise anything but their own sentinel); the new functions and every redeclared function restate `REVOKE ALL … FROM PUBLIC, anon, authenticated`.
4. ONE MECHANISM PER CONCERN — the add-or-edit cell extends the manifest, judge and door-types (K1), with its tests (DOORS-27, MAYC-6); CF-BRIEF-28 extends `answeredItemFindings` with its planted test and its caller in `briefs.test.ts` and `check-go.ts`. Siblings that bypass the register's owner rule: none found beyond the doors this part moves; the Lovable specs named in §4 follow when L10a lands.
5. TESTS — DOORS-27 and CF-BRIEF-28 plant their refusals; MAYC-6 proves both answers and a door without `update`; PM-1 to PM-3 prove a refusal by its absence of the page and by the door's answer; no `.first()`, `waitForTimeout` or `test.only` in the spec; the assertions that changed shape: AT-14, AT-16, AT-23, AT-34, LGA-22 (names of the roles swapped), SC-15 (one more grant), EXR-1 (one resource word), IMD-7 (unchanged text, now satisfied by G).
6. MIGRATIONS — born closed (no new table or function; one function closed to browsers), whole redeclarations with md5 pre/post checks, closers in-file, self-marks above the ledger, proofs on scratch rows that RAISE on failure (A's proof reads the real rows by the ruling's design; F and G build scratch callers with a verified factor and roll back), CF-PROOF-KEY-1 respected (no epoch or `00000000-` keys). Sizes: Departures 9.
7. DOCS AND RECORDS — the four feature docs updated; records are in §7 below, not in the shared ledgers; allowance lines have reasons and `until`; no deletion; the i18n maps: Departures 10; findings: §4 and §5.
8. SECURITY — no input is parsed by new code; no provider or database text reaches a client; the new file G and F's proof read scratch rows only.

Findings: MAJOR 1 — file G is a hand-written seventh migration the ruling did not name (Departures 1): it needs the supervisor's answer before the apply. MINOR 1 — Departures 4 (the public-surface lines) reads a rule 00 STOP sentence narrowly. MINOR 2 — `scripts/e2e-select.ts` outside SCOPE (Departures 8). MINOR 3 — CF-BRIEF-28 instead of 27. MINOR 4 — file sizes. MINOR 5 — the browser tests are not run until the apply.

Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 05a5c1f

## 7. Records (for the report's §14, no numbers)

- INC — INC-1418 FIXED (every staff door asks the permission of the resource that owns what it writes or answers; the Operations and Attributes pages and their doors no longer ride on Services and Categories).
- INC — INC-1431 FIXED (the category delete core asks `categories:delete`, so the category imports' delete no longer leans on `categories:restructure`).
- INC — INC-1430: the static reader's limit lines stay on the allowlist with the ruling's reason, for a later tooling lane to retire.
- DEC — DEC-538 C1 to C4 and C7 to C9 built (five resources, the copies with audit rows, the add-or-edit cell, the register's `also` lines, the export route and import family, the template item and its law).
- register row — the add-or-edit cell (`<resource>:create+update`) on the door mechanism, `docs/features/doors.md`; the five resources and their rows, `docs/features/admin-roles.md`; the census item `permission-owner` and CF-BRIEF-28, `docs/governance/go-template.md` and `docs/features/ci-guards.md`.
- changelog — cursor bundle C10 part C: every staff door asks its own resource's permission (five new resources, fifteen new permissions, three planned permissions made live, every role keeps what it held); the add-or-edit doors ask create for a new row and update for an existing one; the attributes export and import ask `attributes`; the import audit follows (file G); a brief that names a door's permission answers `permission-owner`.
- roadmap — the line for PC1b: built, applied on staging after the operator's apply (browser proof pending).
- slip — file G is a seventh file, hand-written; the ruling asked for six.
