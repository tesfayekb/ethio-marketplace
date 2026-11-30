# Lovable L5, part 3 — market readiness on Admin › Countries (PLAN, nothing built)

Branch lovable/next, head d57fa484d. Dev CI: ci-status `8ad79b8: SUCCESS` (07:12Z); e2e-last-failure at d57fa484d: "ran no lanes — the code tree was proven by run 46375826987".

## consumers
- `src/features/admin-countries/countries-service.ts` (+ `.test.ts`): `listMarkets()` (rpc `admin_markets`, typed `ReaderError` via `readFailed`, malformed element → typed failure, never dropped), `setMarket(code, changes)` (rpc `admin_set_market`).
- `src/features/admin-countries/use-countries.ts`: `useAdminMarkets()` under `ADMIN_COUNTRIES_KEY` (so the existing `refreshAfterWrite` refreshes it), `useSetMarket()`.
- `src/features/admin-countries/market-readiness.ts` (new, + test): pure `marketSummary(row)` → status + passed/total; `changedMarketKeys(before, form)` → only changed keys, blank → null; check order constant.
- `src/features/admin-countries/countries-page.tsx` + `countries-page-states.test.tsx`: the "market" column; market map by `ownValue`; failed read → failure notice above the table, table still draws.
- `src/features/admin-countries/country-market-part.tsx` (new, + test): four fields (Field primitive), checks list, Save in the editor's verb bar; Open confirmation listing missing checks; Pause destructive.
- `src/features/admin-countries/country-editor.tsx` + `country-editor.test.tsx`: mounts the market part.
- `src/features/admin-countries/country-refusals.ts` + `country-refusals.test.tsx`: family gains door `admin_set_market`; `badValue:<key>` words.
- `src/i18n/locales/en-admin.ts`, `am-admin.ts`.
- `docs/features/admin-countries.md` (H1).

## definition
Places a market's state is shown or changed: the Countries table and editor (this task); Overview's Markets tile (`overview-stat-markets`, A21.2) counts `is_active` countries, not markets — unchanged, reported; Monetisation › Markets (`market_settings`, A25.2) is a different "market" record — unchanged. Difference from your list: the new `market-readiness.ts` helper and `country-market-part.tsx` (file size, B4).

## lists
- user-facing manifest: A23.12 market column + failed read; A23.13 market part fields/checks/save; A23.14 open/pause/plan confirm; A23.15 refusals. Rows/IDs from your ruling.
- strings: admin layer only (en-admin/am-admin).
- check-doors-allowlist: remove lines 46–47 only; line 42 (`filter-off-helper admin_set_market`) stays.
- route-budgets: `/admin/countries` moves (own chunk + admin words); you measure and supply the ceiling.

## old-file-readers
`rg -n "country-\$\{|country-[A-Z]{2}-" e2e` → e2e/admin-countries.spec.ts:123 (`country-ET-status`), :498–513 (`country-ET-units`), e2e/helpers/countries.ts:96,101. No reader of column order; new testids `country-<code>-market`, `country-market-*` are new and free (to recheck at build).

## second-readers
`rg -n "admin_markets|admin_set_market" src e2e scripts`: door-permissions.generated.ts:84,135; door-codes.generated.ts:211,413; supabase types.ts:5201,5573; check-doors-allowlist 42,46,47; acceptance-doors-allowlist 65; public-surface-allowlist 253–254. No screen, no e2e.

## chunk-graph
Market part and column in the `admin.countries` route chunk; words in the admin layer chunk. No public page's first download moves.

## environments
360 (cards, `cardUntil="lg"` existing), 768, 1280. ethio-staging/prod hold both doors (not re-checked from here).

## mechanisms
This page reads through `supabase.rpc` + `readFailed` (listCountries) and writes through `rpc()` from supabase-door; same for the two new calls. `mayCall({ door: "admin_set_market" })` / `admin_markets` gates; `ownValue` for the map; FailureNotice; `useCountryRefusal`; DataTable; StepUpGate via the editor's `guard`.

## premises
1. The table already has a `status` column saying "Open"/"Closed" (is_active, `admin.countries.badge.open`). A market column saying "Open · 9 of 9" beside it uses "Open" twice for two facts. Proposal: header "Market", words "Market open/planned/paused", "No market". Question 1.
2. Gate `countries:view` is global: a country-scoped staff member gets `permissionDenied` on the read; the screen must draw that as no market column (absent, via mayCall), not as a failure. Door is row-scoped, so such staff could change a market they cannot read. Question 2.
3. A row is created only for an active country: inactive countries with no market show "No market" and the market part is read-only with a help line.
4. Language and time zone choices: no client list of "enabled public languages" or the database's time-zone names. Proposal: language from the existing languages reader (translations-service); time zone a free text field checked by the door (`badValue:time_zone`). Question 3.
5. Manifest line 89's reason names "the readiness page"; this plan has no page. OPEN: a part of Countries serves staff better — one row, one editor, its open/close beside the market; a page would duplicate the country roster.
6. `badValue` with no key is already worded as unknownCountry (`badValue:country`); keyed words added beside it.

## callee-codes
badCountryCode → existing; unknownCountry → existing; badValue:status/legal_entity/default_language/time_zone → new field words; badValue:changes/key → new "change not accepted"; badValue:country → existing unknownCountry; permissionDenied, step-up, rateLimited → existing family words.

## whole-app-calls
Failure crawl `/admin/countries` (FCR-53) gains `rpc admin_markets POST`; it is answered by the notice, so no allowlist line.

## findings
- Overview Markets tile counts active countries, not markets (A21.2).
- Two "market" records (markets vs market_settings) with one word in the UI.

## gate-reach
Read: `countries:view`; door: `countries:update` + step-up(row) + `staff_config`. No gate changes.

## user-cases (all at 360/768/1280; tests in market-readiness, countries-page-states, country-market-part)
No market / planned / open / paused × all pass / some missing; read loading; read failed (notice, table drawn); no permission (column absent); save sends only changed keys; unchanged → Save disabled; clear field → null; Open with missing checks lists them; Pause red; Plan; each refusal's words; step-up cancelled silent; inactive country read-only.

## queued
`rg "readiness|admin_markets"` briefs/reports/roadmap: only docs/governance/reports/cursor-bundle-c2b.stop-1.md (:22,:26,:40,:48,:49). No brief, no roadmap line.

## New string keys (English; Amharic from you)
- admin.countries.col.market — Market
- admin.countries.market.none — No market
- admin.countries.market.status.planned — Planned
- admin.countries.market.status.open — Open
- admin.countries.market.status.paused — Paused
- admin.countries.market.passed — {passed} of {total}
- admin.countries.market.title — Market
- admin.countries.market.field.status — Status
- admin.countries.market.field.legalEntity — Legal entity
- admin.countries.market.field.language — Default language
- admin.countries.market.field.timeZone — Time zone
- admin.countries.market.help.timeZone — A name such as Africa/Addis_Ababa.
- admin.countries.market.help.inactive — Open the country first to plan its market.
- admin.countries.market.check.{market,open,currency,language,timeZone,legalEntity,marketSettings,places,legal} — Market exists / Market is open / Currency set / Language set / Time zone set / Legal entity set / Market settings saved / Places added / Legal texts published
- admin.countries.market.ok — Ready
- admin.countries.market.missing — Missing
- admin.countries.market.save — Save market
- admin.countries.market.open — Open market
- admin.countries.market.pause — Pause market
- admin.countries.market.plan — Plan market
- admin.countries.market.confirmOpen — These checks are missing:
- admin.countries.market.confirmPause — New posts and contacts in {country} stop while paused.
- admin.countries.market.readFailed — (failure notice's own words; none new)
- admin.countries.error.badValue.{status,legal_entity,default_language,time_zone,changes} — Choose a valid status. / The legal entity needs 2 to 120 characters. / Choose an enabled language. / Enter a valid time-zone name. / This change was not accepted.

## Pages whose first download moves
Only /admin/countries (own chunk + admin layer words).

## Conflicts / questions
1. Word "Open" twice (premise 1).
2. Global read gate vs row-scoped door (premise 2).
3. Time zone as free text vs a list; language source.
4. Status change as its own verbs (Open/Pause/Plan) vs a status field saved by Save — proposal: verbs, Save sends the other three.
