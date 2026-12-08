# Stage 2, pull request B, part 2: the judge in the shadow, second half, second task — report
Base: a3510dc29 · Final commit: 8f103222a (the last code commit; this report is the one commit after it) · Brief: docs/governance/briefs/cursor-stage2-b4.md (rulings: cursor-stage2-b4-ruling-1.md, sha256 1b0e2b609cbe023b884a5d96e5a598cccec2d5180b9d81964efa4905f55a4ea5; cursor-stage2-b4-ruling-2.md, sha256 ee8c62288fa27e63983ce4e7f8da9fdbd7d676684042d682e9d1fbfd8c3a0632)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 8f10322

## 1. Done / not done, by part and step
- STEP 0, 1, 2, 3 (the first chat): the lane, the census, the four migrations, the migration stop (`cursor-stage2-b4.stop-1.md`). Commit `b65fb1239` at the stop.
- Ruling 1 (saved, sha256 proven): file 3 corrected in place (commit `1d2a19fad`, DEC-595, INC-1533). No types commit (the ruling: no client-types patch).
- Part A (the appeal's id in the seller's result): file 4 (`20261208025300_…`); proven in the browser by SRA-1 (commit `8f103222a`).
- Part B (one lock order, ad → appeal → job): files 1 and 2; the generalised rule with MGR-22 to MGR-24 (commit `ad27a7312`).
- Part C (the real-row lint reads `public.ai_features`; the park census): MGR-25, MGR-26 (commit `7048fc78f`).
- Part D (the one remover of a scratch market, its census): commits `6ef5af1f4`, then, by ruling 2, `bf54f46b4` (the legal chain's one pure home, the delegated census step, SMR-5, LG-34).
- Part E (the gateway logs a block as `providerBlocked`): file 3 and `944f9a038`.
- Part F (`/why-refused` in the sitemap; the selector's two globs): `fd62ee27e`.
- Part G (the GO template's `seeded-gates` item, CF-BRIEF-29): `6c2a1a0d4`.
- STEP 5 (checks and the owed browser run), the self-review (STEP 6), the single push (`8f103222a`), this report (STEP 7): done. The manifest check: no cell of `scripts/doors/manifest.txt` moves (the four redeclarations keep signature, flags and grants; db:proof's acceptance check reads 142 write doors OK on the final tree).
- Not done: nothing the brief or the rulings ask. The production apply waits for the merge (the operator's).

## 2. Files changed
`git diff --name-only a3510dc29` (46 files; this report is the 47th and lands in its own commit):
```
docs/features/ai-gateway.md
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/routes.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b4-ruling-1.md
docs/governance/briefs/cursor-stage2-b4-ruling-2.md
docs/governance/briefs/cursor-stage2-b4.md
docs/governance/go-template.md
docs/governance/reports/cursor-stage2-b4.stop-1.md
docs/governance/reports/cursor-stage2-b4.stop-2.md
e2e/global-setup.ts
e2e/helpers/countries.ts
e2e/helpers/legal-chain.ts
e2e/helpers/legal-scratch.ts
e2e/helpers/scratch-market-rows.ts
e2e/legal-certify.spec.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/brief/go-laws.ts
scripts/conformance/briefs.test.ts
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/listing-levels-allowlist.txt
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.ts
scripts/conformance/package-price-allowlist.txt
scripts/conformance/schema-state.ts
scripts/conformance/scratch-market-removal-allowlist.txt
scripts/conformance/scratch-market-removal.test.ts
scripts/conformance/scratch-market-removal.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/feed-bench-market.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
src/routes/sitemap-pages[.]xml.ts
src/routes/sitemap.test.ts
src/server/ai/gateway.test.ts
src/server/ai/gateway.ts
src/server/sitemap.ts
supabase/migrations/20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
supabase/migrations/20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
supabase/migrations/20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
```
New files, proven by `git ls-files --error-unmatch` (all tracked): `e2e/helpers/legal-chain.ts`, `scripts/conformance/scratch-market-removal.ts`, `scripts/conformance/scratch-market-removal.test.ts`, `scripts/conformance/scratch-market-removal-allowlist.txt`, both rulings, both stop reports, the four migrations. No change under `.cursor/`, `AGENTS.md`, `.github/`, `package.json`, `bun.lock`, or `src/integrations/supabase/types.ts` (no types commit, ruling 1).

## 3. Behaviour contract — answer tables before → after
- `my_listing_result(uuid)` (file 4): the `appeal` object gains ONE key, `appeal_id` (the newest appeal of the ad's present content, the row whose `level` and `state` it answers). Keys before `[level, state]` (or `appeal: null`), after `[appeal_id, level, state]`; every other key, the flags, the grants and the refusals as at the base. SRA-1 reads the keys (`appeal_id, level, state`) and the stranger's `notYourListing`; SCD-7 (the `my_listing_result` shape test) still passes.
- `screening_claim`, `screening_apply` (files 1, 2): the lock order is ad → appeal → job (the claim takes the job with SKIP LOCKED and then the appeal with SKIP LOCKED); every answer and body as the first task's proofs (each case holds on the redeclared bodies, db:proof green).
- `ai_call_log` check and `admin_list_ai_calls` (file 3): the log's `outcome` check gains `providerBlocked` (replaced under its own name, read from the catalog, ruling 1's correction); the staff list's filter gains the word; no row changes. Gateway: a provider's block is logged as `providerBlocked` (before: the word the removed `outcomeWord` mapped it to). AIG-45 expects it.
- `/sitemap-pages.xml`: `FIXED_PAGES` gains `/why-refused` after `/privacy`; the other fixed pages and the order are the base's (SMP-2 "four fixed pages").
- `scripts/e2e-select.ts`: the area `my-listings` gains two globs (SEL-2).
- `removeScratchMarketRows(supabase, code)`: one remover replacing `removeScreeningRowsOf`; its callers (`destroyCountry`, the global setup's reaper, SCD-14, the Feed bench's `removeBench`) moved to it.

## 4. Censuses
The brief's census is in the migration stop's report (`cursor-stage2-b4.stop-1.md`, STEP 1). This turn's own reads:
- Foreign keys to `countries`/`markets` with NO ACTION or RESTRICT in `schemaState`'s replay: 27 keys, 24 tables with a step in the remover or the delegated call, 3 identity tables on `permanent` lines (`profiles`, `user_directory`, `alias_history`).
- Red-first (Part D, INC-1475's class): the census run on `a3510dc29`'s migrations and remover with an empty allowlist names 24 tables: `alias_history, category_country_exclusions, contact_reveals, country_root_order, legal_acceptances, legal_documents, legal_notices, legal_reviews, level_overrides, listing_certifications, listing_reports, listing_revisions, listings, locations, market_settings, package_prices, profiles, protected_names, reveal_flags, saved_listings, seller_notices, seller_places, user_directory, user_roles`. FB-14 red on the base's bench (its log held `market_settings delete` and no `remove <code>`).
- Owed browser run's file list: `rg -l "destroyCountry|scratchMarket|openPipelineMarket|removeScreeningRowsOf" e2e` answers 20 files, 15 of them specs: `admin-countries`, `admin-locations`, `admin-monetisation`, `admin-screening`, `admin-services`, `door-refusals`, `legal-certify`, `legal-doors`, `my-listings-levels`, `my-listings-promote`, `my-listings-screening`, `screening-judge`, `screening-pipeline`, `screening-readings`, `shell` (the five others are helpers).
- Sitemap and selector names: the ruling-time hits `rg -n "FIXED_PAGES|sitemap-pages" src scripts e2e` were each read; `src/routes/sitemap.test.ts` (SMP-2) and the routes doc were the lists that named the fixed pages, both updated.

## 5. Tests
Added or changed: MGR-22 to MGR-26 (`migration-guards.test.ts`); SMR-1 to SMR-5 (`scratch-market-removal.test.ts`, with planted keys of all four grammars and each `ON DELETE` form replayed with its `onDelete`); FB-14 (`feed-bench.test.ts`); AIG-45 (re-pointed to `providerBlocked`); SMP-2 (four fixed pages); SEL-2 (the selector); CF-BRIEF-29 (`briefs.test.ts`, three planted GOs); the CF-HELPERS-14 planted test (`LEGAL_HOME` moved to `legal-chain.ts`, two planted cases); browser: SRA-1 (`e2e/screening-pipeline.spec.ts`), LG-34 (`e2e/legal-certify.spec.ts`).
- Red-first: Part B's generalised rule on the base's tree names `screening_apply` and `screening_claim`; Part D as in §4; CF-BRIEF-29's checker on this task's brief by `--at 094f3f03a`: no finding.
- Unit: `bunx vitest run scripts --maxWorkers=2` on the final tree: Test Files 191 passed (191), Tests 1130 passed | 1 skipped (1131). `bun run typecheck` and `bun run lint`: green on the final tree.
- `bun run checks` (final tree, `8f103222a`): `checks (fast): 27 PASS · 0 FAIL · 805s` — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 890s`. NOT RUN, each with its reason in the run: scope › Decide whether the lanes run, scope › Index the code tree (Actions API); lovable-guard-ran › Judge the guard's run; build-and-check › Workflow lint (pinned linux binary), Install dependencies; component-tests, changed-tests, i18n-usage-map, bundle-budget › Install dependencies (installed already, no package change); secrets-scan › Secrets scan (pinned linux binary; CI's gitleaks judges); dependency-audit › Install, Audit (advisory service not reachable); e2e-preflight › Cache bun install, Bun cache hit?, Install, Migration parity preflight (the browser run's own preflight read parity OK against staging, newest `20261208025300_…`); e2e › Download shard results, Download job log tails, Download error contexts, Verify artifacts, Publish merged report, Verdict (GitHub artifacts); promote › four steps (CI promotes only); semgrep › Upload SARIF, Warn the upload failed (GitHub-only). The first-paint budget: `bundle-budget › Check the first-paint budget` PASS, `0 NEAR`; no page's code changed (the sitemap module and the gateway are server-side), so no ceiling moved.
- Browser, by id, through `bun run e2e:local`, 0 retries, `mobile-360` and `desktop-1280`, the E2E values set (names only checked) and parity OK:
  - `--grep "SRA-1|SCD-14"` on `e2e/screening-pipeline.spec.ts`: 4 passed (SRA-1 and SCD-14, both projects).
  - the owed run (command in `/tmp/ethio-scratch/cursor-stage2-b4/owed-command.txt`): the 15 spec files above plus `e2e/legal-accept.spec.ts`, `--grep "(CO-4|OV-1|MON-12|SC-19|ASF-8|DRF-1|LG-15|LG-34|LG-3|LDR-1|LVP-1|SSD-1|SJB-2|SRL-4|LS-11|LAC-2|SCD-7|SCD-9) "`: 36 passed (4.9m) = 18 ids × 2 projects: one test of each spec file that calls the helpers, plus ruling 2's LG-34, LG-15, LG-3, LAC-2 and SCD-7, SCD-9 (the door's tests beside SRA-1). CI's lanes run every spec of the 70 that import `scratch-market-rows.ts` and the 17 that import `legal-scratch.ts`.
  - An earlier run of the same grep without the file list (my shell passed the list as one argument) ran only LAC-2: 2 passed; it proves nothing beyond LAC-2 and is named here for honesty.
- J-audit line for `e2e/**`: SRA-1 and LG-34 use scratch rows only (the service client for reads, the helpers for seeds and removals), no `.first()`, no `waitForTimeout`, no `test.only`; LG-34 registers its market for afterEach (J3) and seeds the document and version directly so only `destroyCountry` removes them.
- `bun run db:proof --fresh` on the final tree is in §9.

## 6. K2 — siblings that bypass the mechanism
Greps run: `rg -n "\.from\(\"(market_settings|seller_places|level_overrides|package_prices|country_root_order|category_country_exclusions|screening_policy|screening_dials|protected_names)\"\)\s*\.delete|\.from\(\"countries\"\)\s*\.delete" e2e scripts src` (outside the remover and test files); `rg -n "providerBlocked|outcomeWord" src scripts e2e`.
- Removers of one table's scratch rows by their own steps, outside the one remover (left, outside the brief's callers; each removes rows of a fixture it made, not a market): `e2e/my-listings-levels.spec.ts:203,211`, `e2e/my-listings-promote.spec.ts:176,184` (`package_prices`, `market_settings` by code, before `destroyCountry`), `e2e/legal-certify.spec.ts:102` (`package_prices` by id), `e2e/admin-monetisation.spec.ts:293,295` (`level_overrides`, `package_prices` by key), `e2e/admin-services.spec.ts:906` (`screening_policy` by code), `e2e/helpers/screening-moves.ts:113` (`screening_dials`, named read-only by the brief), `e2e/helpers/level-overrides.ts:69`, `e2e/helpers/users.ts:275`, `e2e/post-wizard-*.spec.ts`, `e2e/posting-routes-catalog.spec.ts:33` (`seller_places` by user).
- `e2e/helpers/countries.ts:78,299` and `e2e/global-setup.ts:803` delete the `countries` row after the remover (the intended order); `scripts/feed-bench-market.ts:180` deletes the bench countries after each code's remover call (the brief's `deleteCountries`).
- `outcomeWord`: none remains (`src/server/ai/gateway.ts` writes `answer.ok ? "ok" : answer.reason`); `providerBlocked` is read by `src/server/media/policy.ts:145`, `src/server/translation-pipeline.ts:170`, `src/server/jobs/name-check-catchup.ts:128`, each by the answer's reason, unchanged.

## 7. Allowlists and guards
- `scripts/conformance/scratch-market-removal-allowlist.txt` (new): 0 → 3 lines (the file is new), `permanent` (`profiles`, `user_directory`, `alias_history`: removed with the scratch user by `auth.admin.deleteUser`, `e2e/global-teardown.ts:82`); the `legal_documents` line of stop 2's build was struck by ruling 2 (the delegated step).
- `scripts/conformance/listing-levels-allowlist.txt`: 3 → 4 lines (the added `reader:e2e/helpers/scratch-market-rows.ts`, until `DEC-596`, ruling 2).
- `scripts/conformance/package-price-allowlist.txt`: 0 → 1 line (the same, until `DEC-596`). (Counts are non-comment lines, read by command at the base and at the final tree.)
- New guards: the census `scratch-market-removal.test.ts` (SMR-1 to SMR-5; wired in `wired.test.ts` by SMR-3's name and the allowlist's read); CF-BRIEF-29 (wired in `wired.test.ts`); MGR-22 to MGR-26 (the existing `migration-guards.test.ts`). Each is proven on planted cases (PPF-1 clean: temp files removed in `afterEach`).
- CF-HELPERS-14: `LEGAL_HOME` is `e2e/helpers/legal-chain.ts`; the planted test fails a planted write by the binding and passes the remover's call.

## 8. Strings
none — the brief's FLAG (no new string); no `t(` key was touched, so `bun run i18n:usage` was not owed (the fast check's `i18n-usage-map` job read the maps fresh: PASS).

## 9. Migrations
Four files, each self-marking, born closed (redeclarations keep their grants), no landed file edited except file 3 (the correction before any production apply, ruling 1). sha256 on the final tree:
- `20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql` — `c78665bde8b0ae57a5e6904afc8f0dc4038c8d21a8fd78d409784e4f277c7017`; apply bc181d3a-0e4c-48ef-948c-9a902cfae127 → expect mark 20261208050000
- `20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql` — `06cc71fc2adf74aff503b0fe993e3e778d5b3686a4f19baea41a48c24dd3401a`; apply 6cca3e54-1443-49f9-a16a-91ac2a4b25a1 → expect mark 20261208050100
- `20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql` — `6afb3811402ec6ed1692ab66b72a4788d03e285a4f514904e88bb346310605f3` (old `9ba87f10031110aaf03deb98627eed50a2a5931b510a6ce84bbb022c6f5f3f51`; the diff against `64e326b73`'s file is in the commit `1d2a19fad`: the three `pg_get_constraintdef LIKE` lookups now read `pg_constraint`'s `conkey` against the `outcome` column's `attnum`); apply d5c5a2db-1d93-480a-b05e-25872d07ac6a → expect mark 20261208050200
- `20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql` — `8c134d2866d2ac047e63084cc4ed703cf976a084cefc86598e2d1eb42cc19817`; apply 424dc872-ca30-44a9-9f0f-c6a771e005e2 → expect mark 20261208050300
`bun run db:proof --fresh` last line on the final tree: `db:proof PASS (production-shaped) — applied 637/637, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (142 write doors), CLI 2.120.0, cold, 69 s`.
ethio-staging holds all four (the browser runs' preflight read parity OK, newest `20261208025300_…`, through the `e2e_migration_ledger()` definer RPC). Production: the apply waits for the merge (the operator's).

## 10. Departures
- Stop 1 (migration stop) and ruling 1: file 3 corrected in place (DEC-595, INC-1533); no types patch. Stop 2 and ruling 2: answer C (the legal chain's one pure home `e2e/helpers/legal-chain.ts`, the binding `legal-scratch.ts`, `LEGAL_HOME` moved with two planted cases, the delegated census step with SMR-5, LG-34, the docs, the CFL-1 and CFP-1 lines under DEC-596). Each file this touched outside the brief's named scope (`scripts/conformance/e2e-helpers.test.ts`, the two allowlists, `e2e/legal-certify.spec.ts`, `e2e/helpers/legal-scratch.ts`) is named by ruling 2.
- The ruling-2 owed run lists LG-34, LG-15, LG-3, LAC-2; I added SCD-7 and SCD-9 (the neighbouring door tests of SRA-1, one command) and SCD-14 (the remover's own browser test); no other test ran.
- A stray edit to `e2e/helpers/screening-paths.ts` (a comment) was reverted: the ruling says it is changed nowhere.
- Ordering risk with Lovable's part D (its screens and the `AI_OUTCOMES` list that names the log's new word): the brief's files and Lovable's are disjoint; `origin/dev` is still `a3510dc29` at the push (`git rev-parse --short origin/dev`).

## 11. CI
- The base: `ci-status.md` on `ci-evidence` for `a3510dc29`: Conclusion SUCCESS, completed 2026-12-07T22:04:01Z, run 47924073310 (the commit equals the base: the two-step check holds).
- This lane's earlier runs: `b65fb1239` red on PRF-5 (class e: my defect, file 3's `LIKE` lookups; fixed at its root by `1d2a19fad`, INC-1533); `a465997d5` SUCCESS (run 47992661854, lanes skipped while a draft).
- The final code commit `8f103222a`: `ci-status.md` on `ci-evidence` for `cursor/stage2-b4`: Commit `8f103222aae559e3baef5acc32c9c2a3e6a7c704`, Conclusion SUCCESS, completed 2026-12-08T10:48:09Z, run 48041687694 (the commit equals the one judged: the two-step check holds); `Lanes: skipped: draft pull request`. Every job that ran is green (build, typecheck, lint; component tests; changed tests; i18n map; migration linter; string scan; import gate; listing-write seam; browse-path guard; marketplace weight; dependency audit; gitleaks; semgrep; CodeQL; E2E preflight; scope; lovable guard ran). The E2E lanes, the first-paint budget job and promote are SKIPPED because the pull request is a draft, which the brief keeps (STEP 6: "It remains a draft; you do not mark it ready"); their proof here is the local one in §5 (the budget check 0 NEAR; the browser runs by id). No red, no re-run.

## 12. Limits
- `bun run checks` NOT RUNs are listed in §5 with their reasons; CI's jobs are their proof.
- No browser run of a spec file whole (the local runs are by id); CI runs every spec in its lane and the repeat lane the changed ones.
- I cannot read ethio-staging's or production's data; parity comes from the preflight's ledger read only.
- The first-download table was not produced as a before/after table: no page's code changed, the budget check passes with 0 NEAR.
- The CF-BRIEF-29 law was proven on planted GOs and on this brief; the supervisor's own gate holds it as its check.

## 13. Findings
- INC-1533 (below): the migration stop's own checks run no conformance test that reads migration files.
- `e2e/my-listings-levels.spec.ts:203,211`, `e2e/my-listings-promote.spec.ts:176,184`, `e2e/legal-certify.spec.ts:102`, `e2e/admin-monetisation.spec.ts:293,295`, `e2e/admin-services.spec.ts:906`: local per-table removals that sit beside `destroyCountry` (§6): not wrong (the remover tolerates rows already gone) but a second place to keep in step with the remover; raised for the supervisor's plan.
- The self-review's one MINOR: `scripts/conformance/migration-guards.ts` and `migration-reader.ts` read a regex match's `index ?? 0` (a match always has an index; not an identity, geography or screening path, so not the banned sentinel); left as written.
- My shell passes `$FILES` as one argument under zsh unless split: `bun run e2e:local` ran only the last spec in my first owed run; no rule misled me, the slip is named in §5.
- `my_listing_result` read in my first SRA-1 orientation: the `appeal_id` key comes from file 4, not file 2 (my note was wrong; no code was).

## 14. Records
INC — INC-1533 OPEN (found at cursor-stage2-b4's stop 1): the migration stop's checks run no conformance test that reads migration files, so PRF-5's refusal of file 3's LIKE lookups was first seen by CI; file 3 corrected in place under DEC-595. Owner: the next Cursor rules turn (rule 30's pre-stop scan).
DEC — DEC-596 (the supervisor's, cursor-stage2-b4 ruling 2): the scratch market's one remover deletes the market's own level_overrides and package_prices rows by its code, and the two readers' censuses admit it for good; Part D's census counts a delegated step for a table whose every write one mechanism holds (legal_documents → removeMarketLegalChain).
register row — Register row 198 amended (cursor-stage2-b4 ruling 2): the scratch legal chain's home is e2e/helpers/legal-chain.ts, pure, taking its caller's client; e2e/helpers/legal-scratch.ts binds the service client for the specs and writes nothing itself; the scratch market's remover reaches the chain by removeMarketLegalChain. Guard: CF-HELPERS-14 (LEGAL_HOME) and SMR-5.
changelog — Stage 2, pull request B part 2 (second task): `my_listing_result` answers its appeal's id; `screening_claim` and `screening_apply` take locks in one order (ad, appeal, job); the real-row lint reads `ai_features`; one remover of a scratch market (`removeScratchMarketRows`) with its census (SMR-1 to SMR-5); the AI call log's word `providerBlocked`; `/why-refused` in the sitemap; the GO template's `seeded-gates` item with CF-BRIEF-29.
roadmap — none dictated by the brief.
slip — none.

The operator's steps: after the merge, apply the four files to ethio-prod in order (the pairing lines in §9); no Publish is owed (no page changes). The scratch copies under `/tmp/ethio-scratch/cursor-stage2-b4/` are the operator's to remove.
