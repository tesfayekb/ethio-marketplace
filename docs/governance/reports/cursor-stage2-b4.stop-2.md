STOP — cursor-stage2-b4 part D: the legal documents of a scratch market meet CF-HELPERS-14 (a census hit the brief did not anticipate)
DONE: ruling 1 saved (sha256 verified); file 3 corrected in place (DEC-595, INC-1533); Part B (commit `ad27a7312`); Part C (commit `7048fc78f`); Part D (commit `6ef5af1f4`), STEP 4's first three parts
LEFT: Part E (gateway word, AIG-45 to AIG-48), Part F (sitemap line, selector globs), Part G (template item, CF-BRIEF-29), SRA-1, the manifest check, the documents, STEP 5's checks, the owed browser run, the self-review, the report (STEP 7), the single push's CI wait
CI: the first six lines of ci-status.md for the last commit CI read, `b65fb1239` (the lane's migration stop; the run is red on PRF-5 at file 3, which `1d2a19fad` corrects):
```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b65fb1239c89a29f8632212597e8bb90c95ed990` (short `b65fb12`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-08T03:22:43Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47976368626
- Lanes: skipped: draft pull request
```
Nothing has run for `6ef5af1f4`.
FILES: `git diff --name-only a3510dc29` (26 files):
```
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b4-ruling-1.md
docs/governance/briefs/cursor-stage2-b4.md
docs/governance/reports/cursor-stage2-b4.stop-1.md
e2e/global-setup.ts
e2e/helpers/countries.ts
e2e/helpers/scratch-market-rows.ts
e2e/screening-pipeline.spec.ts
roadmap.md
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
scripts/feed-bench-market.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
supabase/migrations/20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
supabase/migrations/20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
supabase/migrations/20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
```

THE CONFLICT. The brief's Part D (COVERED HERE) gives `removeScratchMarketRows` a step for `legal_documents` "and the rows that name the market's documents: `legal_acceptances`, `legal_notices`, `legal_reviews`", "children before parents". The first run of `bunx vitest run scripts` with that remover written whole failed four census tests, three of which the brief's lists do not name:

1. `scripts/conformance/e2e-helpers.test.ts`, CF-HELPERS-1 → 17 and the planted CF-HELPERS-14 ("passes every e2e file today", no allowance: it loops over every `e2e/` file and expects no finding): rule 10's "only the legal helper seeds or removes the scratch legal chain" (`LEGAL_HOME` = `e2e/helpers/legal-scratch.ts`) refuses `scratch-market-rows.ts` lines 112, 114, 116, 122: a delete of `legal_acceptances` / `legal_notices` by `version_id`, of `legal_versions` and of `legal_documents`. The one legal helper cannot be the remover's import: `legal-scratch.ts` imports `adminClient` from `e2e/helpers/users.ts` (the global setup), and the brief requires the remover to be pure (the Feed bench imports it).
2. `scripts/conformance/listing-levels.test.ts` CFL-1 and `scripts/conformance/package-price.test.ts` CFP-1: the remover's deletes of `level_overrides` and `package_prices` read as "a reader outside the one reader". Each has a dated allowlist (`listing-levels-allowlist.txt`, `package-price-allowlist.txt`: the standing allowance names `scripts/conformance/*-allowlist.txt`): I added one line to each, `reader:e2e/helpers/scratch-market-rows.ts`, until INC-1475, the reason saying the remover deletes the market's own rows and reads and computes nothing. This is the same shape as the three existing lines for the other e2e seeders; I took it as inside the allowance and say so here.
3. `scripts/conformance/planted-proofs.test.ts` PPF-1: my own census test wrote a planted file in a helper outside a test's `rmSync`; fixed in my test (the `temps` + `afterEach` form `listing-levels.test.ts` uses).

WHAT I DID, AND WHERE IT DEPARTS FROM THE BRIEF. Item 1 has no change inside my scope that keeps both the brief's remover and CF-HELPERS-14 (the guard's home and its planted test are outside Part D's scope; making the remover reach the legal helper makes it impure; writing the delete so the guard's regexes do not see it would dodge a guard, which I did not do). To leave a green tree I took the narrowest reading: the remover keeps `legal_acceptances`, `legal_notices` and `legal_reviews` by the code (a delete by `home_country_code` is not the guard's "by version"), and no longer touches `legal_documents`, `legal_versions` or what names a version. `legal_documents` is a line in `scratch-market-removal-allowlist.txt` (until INC-1475): "removed by the legal helper (`destroyLegalChain`, `e2e/helpers/legal-scratch.ts:116`) before the market's remover; a document left stops the country's delete on its key". That is true of every spec today (the specs that seed a legal document for a country remove it with the helper, and `destroyCountry` did not remove legal rows before this lane), but it is not the brief's "a step that deletes the code's rows". Everything else of Part D is as the brief words it: 27 keys read from the migrations with their `onDelete`, 24 tables with a step, the three identity tables on lines (reason: the scratch user's removal, `e2e/global-teardown.ts:82`), `protected_names` with its two second-order tables, SMR-1 to SMR-4 and FB-14 passing, the red-first for INC-1475 (the census on `a3510dc29`'s migrations and remover with an empty allowlist names 24 tables: `alias_history, category_country_exclusions, contact_reveals, country_root_order, legal_acceptances, legal_documents, legal_notices, legal_reviews, level_overrides, listing_certifications, listing_reports, listing_revisions, listings, locations, market_settings, package_prices, profiles, protected_names, reveal_flags, saved_listings, seller_notices, seller_places, user_directory, user_roles`) and FB-14 red on the base's bench (its log holds `market_settings delete` and no `remove <code>`).

CHECKS AT `6ef5af1f4`: `bun run typecheck` green; `bun run lint` green; `bunx vitest run scripts --maxWorkers=2`: 191 files, 1127 passed, 1 skipped, 0 failed. `bun run checks` and the browser tests have not run (the tree is not final).

ONE SMALL THING I CHANGED THAT THE RULING DID NOT NAME. `e2e/helpers/screening-paths.ts` and `screening-moves.ts` are "named only as read, changed nowhere" (OWED RUN): I left both untouched, so `screening-paths.ts`'s comment at :36 (`destroyCountry removes the market's dial rows, policy codes and appeals first (INC-1475 …)`) stays as it was; it is still true.

THE QUESTION (the supervisor answers one of):
 A. Keep as built: the legal documents stay the legal helper's; the allowlist line stands; the brief's reading of the three tables is amended to "the rows that name the market's documents by the code" (the report's Departures name it).
 B. Give the remover's legal steps a home the guard admits: extend CF-HELPERS-14's `LEGAL_HOME` (and its planted loop) to name `e2e/helpers/scratch-market-rows.ts` as a second home, with its own planted case — a file this lane's scope does not reach (`scripts/conformance/e2e-helpers.test.ts`), so the ruling names it — and the remover gets back the versions-and-documents block (written and run in this lane, then taken out before the commit; it is in no commit, and I write it again).
 C. Another way you name.
The CFL-1 and CFP-1 allowlist lines (item 2) are the one other thing for you to confirm or strike.
