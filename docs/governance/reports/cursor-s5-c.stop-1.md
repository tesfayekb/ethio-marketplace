MIGRATION — cursor-s5-c part 1: the search's rules in staff's hands, and the find engine's repairs

DONE: parts contracts 1, 2 and 6 (patch 1), steps 0, 1, 2, 3
LEFT: parts contracts 3, 4 (the bench) and patch 2's test and feature-doc lines; steps 4, 5, the OWED RUN, 6
CI: not yet run on this branch. Base (dev), from `ci-evidence:docs/tracking/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `42fa03d2770e2f5c3480912bb7b7180780224774` (short `42fa03d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T11:33:40Z
```

FILES:

```
docs/features/search.md
docs/governance/briefs/cursor-s5-c.md
e2e/search-rules.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/find-readers.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/shared-value-tables.txt
scripts/db-proof.sh
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261227100000_5a9d2e71-3c48-4b06-8f1d-7e2b94c6a035.sql
supabase/migrations/20261227100100_c2f7a840-91be-4d35-a6d3-08e5b7f1c924.sql
```

Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 16ad6d1 · tree da56a0325fcc44a69a94e8a6976f3b2eaab6975d

## The package and STEP 0

- sha256, proven with `shasum -a 256`: brief `9c727b9e33835ff7de55f8f701ce9b9828a7e337c4addee8d0509136d83c7e2b` (the saved copy too), patch 1 `8d078690cc2eb65ad23578eb487dd00f637b8996d5163e16b450c719ee1f1193`, patch 2 `7752e7a3a87d3b85893f76aacc5a3c83b71dd578e7376756391dc1f9538f358c`. The folder also holds `expected.txt`, which lists the same three values.
- `git merge-base --is-ancestor 42fa03d27 origin/dev` passed. `origin/dev` is `42fa03d2770e2f5c3480912bb7b7180780224774`, tree `40719b632e8606ffdfd534540c89f4609237c797`, the tree the supervisor built on.
- dev's newest mark is `20261226130000`, not past it.
- `scripts/conformance/briefs-allowlist.txt` holds no line, only its comment, so none was removed.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-c.md --root .` printed `[check-go] no finding`.
- Patch 1 applied whole and unchanged (commit `16ad6d1`); `git apply --check` of patch 2 passes on the base tree with patch 1.

## Review findings (rule 80; STEP 2's findings; no file was edited for any of them)

MAJOR

1. `supabase/migrations/20261227100000_5a9d2e71-…sql`, the proof. Rule 30 says: "A statement that spans a whole table is proven through a service-only core that takes an id scope … the live wrapper is never called by the proof." The proof calls `admin_search_prepare` itself (lines 486 and 488), which queues jobs for up to 2,000 real shown ads in the scratch language. Its letter calls fire `search_rules_changed`, which spans `search_aliases` (lines 69–73). It also writes the two real likeness rows of `search_settings` (line 447). All of it is inside the sentinel rollback, the brief's LIMITS sentence names the letter and number proofs as made this way, and the migration guard passes. It is here for the supervisor to rule before the apply.

MINOR

2. `admin_search_fold_clear` compares `p_from` as typed (line 180); `admin_search_fold_set` stores it lower-cased and normalised (line 136). Clearing `A` after setting `A` answers `nothingChanged`.
3. A changed letter can delete a name pair inside `search_rules_changed` (lines 69–71). The audit line records the letter alone, not the pair that went.
4. `admin_search_prepare` takes ads with no job for the language (line 303). An ad whose job there ended `failed` is not queued again by it.
5. `e2e/search-rules.spec.ts` SRU-1 proves "nothing written" by the name row alone. The migration's proof (f) checks the letter, the name and the number after a viewer's six refusals.
6. Contract 4's new line of `scripts/db-proof.sh` (line 404) has no test.

## Census (STEP 1)

- **consumers:**
  - `search_norm` — uses, unchanged; it reads `search_fold_map` (`20261226100000…:254`).
  - `search_query` — uses, unchanged (`20261226100200…:57`).
  - `search_ids` — uses, unchanged (`20261226110000…:302`).
  - `catalog_find_refresh` — uses, unchanged (`20261226100000…:366`).
  - `ad_translation_jobs` — uses: `admin_search_prepare` inserts in the queue's form, with the language condition of `ad_translation_enqueue` (`20261211062300…:55-72`: public and `ai_approval`, `same` for the ad's own language where the enqueue writes no row).
  - Readers the CONSUMERS line does not name, all using: `catalog_find`, `catalog_find_version`, `search_stem`, `search_roman_of`, `find_search_off`.
- **definition:** writers of the three rule tables after this task: `admin_search_fold_set`, `admin_search_fold_clear`, `admin_search_name_set`, `admin_search_name_clear`, `admin_search_number_set`, the trigger function `search_rules_changed` (`search_aliases`), and migrations. The brief's WRITERS line says six doors; the sixth, `admin_search_prepare`, writes `ad_translation_jobs` and no rule table.
- **tests:** each reads one member more and none less, or is untouched:
  - `src/routes/api/feed.readers.test.ts:93-97` — the route answers `{day, rates}`; `src/routes/api/rates.ts:37` copies those two, so `reference` does not reach it.
  - `src/lib/schemas/find-reads.test.ts:8` — a comment; `ratesAnswer` (`find-reads.ts:62`) is not strict.
  - `src/features/admin-monetisation/monetisation-service.test.ts:468` — its own fixture; `readFxRates` reads named members, so `text` is ignored.
  - `e2e/exchange-rates.spec.ts:353,368` — a refusal and a failed read; no key list.
  - `e2e/feed-index.spec.ts:138,255,459-468` — one ad's check and anon refusals; `:419-446` (FE-13) asserts the exact keys of the sweep, and the redeclared sweep answers the same eleven.
  - `scripts/conformance/find-readers.test.ts:56,63` — member lists; passes.
- **lists** (each with the test or check that reads it):
  - `scripts/doors/manifest.txt` — `scripts/doors/check-doors.test.ts`, `check-doors.ts`.
  - `scripts/doors/check-doors-allowlist.txt` (one `reader-names-other` line, until 2027-05-31) — `check-doors.ts`.
  - `scripts/doors/permission-register.txt` — `scripts/doors/permission-register.test.ts`.
  - `scripts/acceptance-doors-allowlist.txt` — `scripts/check-acceptance-doors.ts`.
  - `scripts/public-surface-allowlist.txt` — `scripts/check-migrations.sh`, `scripts/public-surface.test.ts`.
  - `scripts/conformance/refusal-classes.txt` — `scripts/conformance/refusal-readers.test.ts`.
  - `scripts/conformance/shared-value-tables.txt` — `scripts/conformance/shared-values.ts`.
  - `scripts/conformance/find-readers.test.ts` — itself.
  - `scripts/db-proof.sh` — `scripts/conformance/db-proof.test.ts`.
  - `scripts/e2e-select.ts` — `scripts/e2e-select.test.ts`.
  - `door-permissions.generated.ts` — `scripts/conformance/door-permissions.test.ts`, `src/features/permissions/permission-help.test.ts`.
  - `door-codes.generated.ts`, `types.ts` — `scripts/doors/check-doors.test.ts`, `bun run typecheck`.
  - the two admin locale files — `perm-vocabulary.test.ts`, `admin-guides.test.ts`, `strings-layers.test.ts`, `locale-imports.test.ts`, `permission-help.test.ts`.
- **old-file-readers:** not applicable — no answer loses a member and no file moves.
- **second-readers:** not applicable — no export under `src/` changes.
- **chunk-graph:** not applicable — of the client's code only the generated code list changes, and it is types alone.
- **environments:** not applicable — no build option changes.
- **mechanisms:** read before patch 1 was applied: `search_folds`, `search_settings`, `search_aliases`, `search_fold_map`, `search_rules_changed`, `search_norm` (`20261226100000…`), `door_context` (`20261124203800…:50`), `door_refuse` (`20261120100000…:137`), `door_refused` (`20261129145000…:44`), `log_audit` (`20260809010130…:170`), `ad_translation_enqueue`.
- **first-download:** not measured at this stop. The final report lists base against tree by chunk. The one expected cause is the three strings of each admin locale file.
- **premises:**
  - (1) holds: `git grep -n -E "admin_search_|resource\.search" 42fa03d27 -- supabase/migrations src scripts` answers nothing; `git grep -c "admin_search_" 42fa03d27 -- scripts/doors/manifest.txt` answers nothing.
  - (2) holds: `bun run db:proof --fresh` passed with each file's own pre-check.
- **callee-codes:**
  - `door_context` — refuses `notSignedIn`, `accountDeactivated`, `permissionDenied`, `rateLimited`, or raises `P0009` for a missing second factor; the service role passes. The doors call it first and catch `P0D01` only, so `P0009` reaches the caller.
  - `door_refuse` — raises `P0D01` (`PGRST` in a reader). The six doors answer it through `door_refused`; the two readers let it through.
  - `door_refused` — spends the dial again unless the code is a gate's, counts the refusal, answers the envelope at `door_refusal_status` (the new codes take its `400`).
  - `log_audit` — inserts one `audit_log` row, returns nothing; each write door calls it once after its write.
- **whole-app-calls:** security lints — affected (they judge every function; `scripts/security-lints.test.ts` passed, and no live lint run was made here). Doors manifest — affected (eight lines). Permission censuses — affected. Failure crawl — not affected (no page).
- **findings:** one outside the task. The `Feed bench` run 51952425069 (`workflow_dispatch`, dev at the base `42fa03d2`) ended in failure before any shape was timed: `feed-bench FAILED: insert listings: canceling statement due to statement timeout` (`scripts/feed-bench.ts:721-727`). It ran before this branch's first push.
- **gate-reach:** `search` is asked by the eight new doors alone. SRU-1 and SRU-2 open it by a scratch role that also holds `admin_panel:access` (`src/routes/admin.tsx:94`), reaped after each test.
- **seeded-gates:** the dial `staff_config` (`src/lib/dials.ts:224`), spent by the two tests' own leased accounts; no switch and no real row changed.
- **user-cases:** the doors' answers (SRU-1, SRU-2); an address with a find opens without the server's plain page (FSP-11, patch 2). No screen changes.
- **permission-owner:** `search:view` and `search:manage` are asked by the eight doors of file 1 alone; the operator gives them in the Roles console; a super admin holds them.
- **queued:** `rg -n "C5C|cursor-s5-c|INC-1910|INC-1930|INC-1948" roadmap.md docs/governance/briefs docs/governance/reports` finds this brief and line 3, and these that name lane C5C and are not in part 1: `cursor-s5-b.report.md:118,238-244` (the `size` shape and the review's minor points), `cursor-s5-t.report.md:93` and `cursor-s5-t.stop-1.md:167` (`e2e/find.spec.ts`'s own scene), `cursor-s5-t.report.md:146` (INC-2001, in this task).

## The migration files

**`supabase/migrations/20261227100000_5a9d2e71-3c48-4b06-8f1d-7e2b94c6a035.sql`**

- sha256 `c0f6c8ae5ba2c7341210daae735f57378dd453d75aa61b5163bf22151702f24c`; mark `20261227120000`.
- Creates: resource `search` with permissions `view` and `manage`; `search_settings` columns `least`, `most`, `whole` and `search_settings_bounds_check`; the eight `admin_search_*` functions. Redeclares: `search_rules_changed`.
- Proofs: (a) grants, flags, body and permission rows; (b) a letter; (c) the names; (d) the numbers; (e) the queue; (f) a viewer, a member and staff readers; (g) the audit lines.

**`supabase/migrations/20261227100100_c2f7a840-91be-4d35-a6d3-08e5b7f1c924.sql`**

- sha256 `ed21fc02f003c90d1c71081e8d3e928f469abe571a645712223feb3f75c77110`; mark `20261227120100`.
- Creates: `feed_find_off`, `feed_index_rows_check`. Redeclares: `seller_regular_live` (both), `feed_find_repair`, `feed_index_check`, `feed_index_check_sweep`, `fx_table`, `admin_fx_rates`.
- Proofs: (a) bodies, headers, grants; (b) a seller's count per market; (c) off, repaired, found no more, the check's members; (d) the reference and a rate whole as text.

**Function bodies**, `md5(replace(prosrc, chr(13), ''))`, computed from the files' own dollar-quoted text; the values of `search_rules_changed` and of file 2's nine equal the values the files' proofs assert on the database:

```
a4a383363e54eba3538d1c8a3930c797  search_rules_changed()
15ddbbf0d1c0a30a72f80aeb597dd4a6  admin_search_rules()
0680ed4b07914e5caf43d062b652af6a  admin_search_languages()
f0a90bd0015b7fe2d9ed8e88c9644f04  admin_search_fold_set(p_from text, p_to text, p_script text, p_note text)
d073a8e6996b0d24335b3cf00c722c4d  admin_search_fold_clear(p_from text)
46e78b2d9409a14ac79d394c50fdb596  admin_search_name_set(p_term text, p_other text)
2cf776de435535d74574529ea3a968c5  admin_search_name_clear(p_id uuid)
f7623a2c673015752217cbb2031a4658  admin_search_number_set(p_key text, p_value numeric)
aa75c41208eca6511c26a64afc2d8b51  admin_search_prepare(p_language text)
def95c5ad3a5de37ac156299e9f06bd7  seller_regular_live(p_seller uuid, p_country_code character)
08d73628dddb12672316e5256049ab4f  seller_regular_live(p_seller uuid, p_country_code character, p_exclude uuid)
1a884489211ddb81a6140c350cdac4ff  feed_find_off(p_only uuid[])
f6eee99ac15ca699d984ce0db59388c5  feed_find_repair(p_only uuid[])
e236c7ebd9693bfaf589a74b74b8d837  feed_index_rows_check(p_listing_id uuid)
66e5e542dec1c700ec48361e56ed1e8b  feed_index_check(p_listing_id uuid DEFAULT NULL::uuid)
c1289079aec946d0ba797b284577f03d  feed_index_check_sweep()
40ae51a16c12d34609e22c59a5ae384c  fx_table()
a4f00d2673081b4063075d245e4cb4b8  admin_fx_rates()
```

**Apply pairing lines**

apply 5a9d2e71 → expect mark 20261227120000
apply c2f7a840 → expect mark 20261227120100

pre-stop scan: 8 of 8, 5a9d2e71 c2f7a840 (point 4 with the MAJOR above: the two likeness rows are set, not copied, inside the rollback)

Guard lines of `bash scripts/check-migrations.sh`: `Born-closed guard OK (floor 20261007143529).` · `Self-marking guard OK (floor 20260817054246).` · `Public-surface guard OK (floor 20261003215043).` · `Real-row proof guard OK (floor 20261007000000).` · `Mark guard OK (floor 20261219010000).` · `Migration guard OK.`

## Proof runs

`bun run db:proof --fresh`, last line:

```
db:proof PASS (production-shaped) — applied 758/758, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (206 write doors), CLI 2.120.0, cold, 203 s
```

The search's quality:

```
search-quality: overall 108/110, empty 20/20, hidden shown 0
search-quality: en 38/38
search-quality: am 38/38
search-quality: am-latin 21/22
search-quality: mixed 11/12
search-quality: probe-om 16/20 (a probe: no mark)
search-quality: probe-ti 7/15 (a probe: no mark)
search-quality: probe-new 0/15 (a probe: no mark)
search-quality: missed q116 am-latin find "silkoch" (ስልኮች (smartphones)) read as "silkoch": c0244
search-quality: missed q141 mixed find "zeaot" (a misspelling of Zealot) read as "zeaot": no ad
```

`bunx vitest run scripts --maxWorkers=2` on tree `da56a032…`:

```
 Test Files  226 passed (226)
      Tests  1331 passed | 1 skipped (1332)
```

`bun run checks` on the same tree (rule 00, THE RED LAW: before the first push), fast line and last line:

```
checks (fast): 29 PASS · 0 FAIL · 939s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1022s
```

NOT RUN, by reason: every `Install dependencies` and `Cache bun install` step (already installed); actionlint and gitleaks (linux/x64 binaries, this machine is darwin/arm64); the scope, lovable-guard-ran and red-law steps (they read GitHub's Actions API); the `e2e-preflight` steps (staging credentials the script never holds); the `e2e` merge steps and `promote` (CI only); the two SARIF upload steps (GitHub only).

## What is needed

Apply the two files on ethio-staging and read back the two marks, then send `continue`. Until then the pull request's staging preflight reports "STAGING BEHIND", the one expected red.
