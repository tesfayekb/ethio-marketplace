# L5A2 — the list pages read the find engine: census and plan

Branch lovable/next, head a346ae6dc (sandbox name edit/ast-C62RS2AS). CI, last completed run 51423567977 on 622b783: SUCCESS; browser tests passed (one flaky MON-9, non-gating); no failed guard. Nothing changed in this turn but this plan.

## consumers

- useFeed: `src/components/marketplace/feed.tsx:127` (uses). Tests that stand in for it: `feed.test.tsx:39`, `feed-states.test.tsx:77`; its own `use-feed.test.ts`. None in scripts/ or e2e/.
- The feed's page reader (`feedPath`, `parseFeedPage`): `use-feed.ts:41,68,119` (uses); `src/server/first-screen.ts:233,236` (uses); `src/features/ad-page/similar.ts:28,30` (uses, own size 11, never a find).
- formatDate: 23 calls in 16 files (account/standing-card 2, admin-safety 8 in 6 files, translations/language-ai-cell 2, messages 5 in 4 files, my-listings/promote-sheet 2, notices 2) — all use.
- BYPASS of the premise: 55 further call sites in 37 files format a date through `dateFormatter(intent, language).format(...)`, never through formatDate (the ad's posted date in `posting/seller-line.tsx:43`, My listings, legal dates, settings, every admin table, `date-field.tsx:113-116`). `scripts/conformance/format.test.ts` allows both, as both live in format.ts. A second calendar inside formatDate alone reaches 23 of 78 dates.

## definition

FIND_PARAMS: sort, here, photos, pmin, pmax, cur, per, f. FindSpec: q, sort, here, photos, price{min,max,currency,period}, filters.
- `q` is in FindSpec and `findSearch`, not in FIND_PARAMS (the route's object drops it silently). The feed's read must send the find without q.
- sort: the server refuses `best`; `findSearch` leaves it out. Agree.
- cur: the client keeps 1..12 letters, digits, _ or -, any case; the server takes three capitals only. `cur=usd` parses here and answers 400 `unknownCurrency` there.
- per: the client keeps any address word; the server takes once, hour, day, month. The posting periods also hold week and year, which the server refuses as `badFind`.
- pmin/pmax: the server takes at most 12 digits and 2 decimals; the client's number is wider.
- f: the server refuses text over 600 characters; the client has no ceiling.

## mechanisms

- Held first page: `first-screen.ts:233` builds `feedPath(category, place, null)`; `use-feed.ts:68` (firstRead) and `:119` (useHeldFirstPage) take the server's page only when `held.path` equals the same call. A find joins by one address builder: `feedPath` gains the find's query text, and all three sites pass it. Codebase note 4 applies: both settled-input checks change together.
- Cursor: `use-feed.ts:196` reads the next page with the same inputs; `:154-187` starts over on a change of category, place or enabled. The find's canonical text (`findQuery`) joins both dependency lists as a string, never the object (I3).
- Dropped parameter: no list page has `validateSearch` today. `parseFind` answers `{ spec, dropped }`; the page's check keeps `findSearch(spec)`; the feed, seeing `dropped` non-empty on the raw address, navigates to the same page with `findSearch(spec)` and `replace: true` and shows the one notice. Existing replace form: `screening-page.tsx:401`.
- Draft to address: `filter-sheet.tsx:59` holds the draft (`useFilterDraft`), `:71` says each change (`onDraft`), `:125` hands the whole draft on Show. New pure functions in `src/features/feed/find-rows.ts` turn the filters' answer plus a FindSpec into rows, and a draft back into a FindSpec; Show navigates with `findSearch`.

## second-readers

`find-bar.tsx:18-27` loads filter-sheet and sort-sheet through `resilientLazy` (the only dynamic imports). `vi.mock` of use-feed: `feed.test.tsx:39`, `feed-states.test.tsx:77`. No `loadOnce`. `scripts/e2e-select.test.ts:266` plants the feed's import path as text.

## whole-app-calls

- FindBar: `src/routes/dev.style.tsx:1241` only (specimen: two rows, a price row with the literal codes ETB and USD at :1131, photos, sort, a fixed count) and `find-bar.test.tsx:142`.
- FilterSheet, SortSheet: FindBar only (`find-bar.tsx:110,126`) and their own tests.

## lists

- `scripts/conformance/call-deadline.test.ts:106` (CF-DEADLINE-4) asserts the exact list of deadline classes: the new row must be added there. That file is closed to me: needs the supervisor's line.
- `scripts/conformance/strings-layers.test.ts`: once index.tsx reaches find-bar, filter-chips and filter-range, every `find.*` key read there must sit in en-base/am-base. The two sheets are plain `import()` targets with no layer gate, so their keys move too.
- `scripts/conformance/admin-guides.test.ts`: index.tsx stays a covered page with its PageGuide; no new Guide part is asked unless ruled (the find bar is a new part a Guide could name).
- `scripts/conformance/briefs.test.ts:394` holds `feed.tsx line 163` as planted text only; no demand.
- dialogs, holds-its-box (`listing-detail.tsx#MapPreview`), shell-bands (SECTION_BAR), visible-area (AREA_ON_DEMAND) and `listing-detail.census.test.ts` (ADV-1..3): the approximate price is drawn inside listing-detail as a prop-fed part; its lazy rates read must hold its box (HB) and reports through `reportOnDemandFailure`; an ad section part imported by no other screen (ADV-2).
- `scripts/conformance/on-demand-failure.test.ts`: every new on-demand caller.
- `scripts/conformance/user-facing-manifest.txt` and its allowlist; `scripts/test-ids.test.ts`; the usage maps (built, never committed).
- `scripts/route-budgets.mjs` ceilings for `/`, `/c/$slug`, `/l/$slug`, `/admin/monetisation`: the supervisor's.
- `src/server/imports/gate.test.ts:132` and `csv.test.ts:138` hold the links header; e2e holds it in six specs (reported, Cursor's).

## old-file-readers

Command, per key: `rg -n -F '"<key>"' src e2e scripts -g '!src/i18n/locales/**'`.
- find.sort.* (12 keys): find-bar.tsx:30-33,75; sort-sheet.tsx:13-16,54,55,61,105.
- find.count, find.count.over: find-bar.tsx:102-103. find.show, .over, .plain, find.countFailed, find.reset: filter-sheet.tsx:75-78,101,115.
- find.price, find.currency, find.period, find.photosOnly: dev.style.tsx:1194-1209 only.
- find.range.*: shell/filter-range.tsx:67-148. find.chip.*: shell/filter-chips.tsx:34-37.
- feed.headingIn: feed.tsx:156,358,405; e2e/feed-screens.spec.ts:305,314,366,552,716,724,727. Already in en-base:407.
No reader in scripts/. No key is retired; all 36 `find.*` keys move from member to base.

## premises

- useFeed takes no find: true.
- Pages draw the feed with no props and no find parameter: true.
- FindBar reads nothing itself: true.
- Find words in the member layer: true (en-member:179-214).
- formatDate is the one date formatter: WRONG (see consumers).
- Six deadline rows: true.
- links.csv has card_rank, no filter_rank: true.
- Job names are a map: true; no test reads it. Twenty jobs are registered in the migrations; nine have no name: the three of this task and ad-translation-run, notice-send, notices-prune, screening-run, screening-test-run, seller-away-return.
- Monetisation sections one under another: true (three inside one StepUpGate).
- The market's currency and unit system on the client: MISSING. `/api/locations` answers both; `parseMarkets` (`src/components/shell/location-data.ts:180`) drops them, and that file is outside SCOPE.
- The language's calendar on the client: MISSING. The public languages read (`src/i18n/provider.tsx:142`) selects no `calendar`; provider.tsx is outside SCOPE. formatDate takes a language code, not a row.
- A card's button outside the card's link: not possible as built. `listing-card.tsx:208-216` wraps the whole content in one link; a button would nest inside it.
- Mine: the rates' reference currency is not in `/api/rates` (the database names it only inside `fx_reference()`), so "the rates' reference currency" would be a literal in the browser (K4). Staff doors name it in the field `perUsd`.
- Mine: the filters' answer carries `other: { unit, factor }` without the other unit's system, names as `name_en`/`name_am` and labels as `label_en`/`label_am`, and no attribute id. The client cannot tell which system the other unit belongs to, and cannot resolve a third language's name.
- Mine: the ad page receives no `other` unit for its facts (`AttrDef` has unit and unitAm only); it would read `/api/feed/filters?category=` for the ad's category, which lists filterable facts only.
- Mine: the server's first page asks the feed route with a bare request (`first-screen.ts:72`). With a find the route spends the address dial under the address "unknown": every visitor's first find page would share one allowance of 240 an hour.
- Mine: the count's answer has `count: null`; `FindCount` has no state for it.
- Mine: `find.count.*` has no place slot; a list with no place needs its own sentence.

## every-market

- Feed's read, count, address: nothing market-bound.
- Filters' rows: units and factors are data; names in two languages only (above).
- Price row: currencies from `/api/rates`; today it answers none, so the row offers the market's currency alone (once that reaches the client) and the note "own currency only".
- Approximate price: needs the market's currency and the reference; both missing as data.
- Other unit: needs the market's unit system and the unit's system.
- Both dates: Intl carries the calendar's data; the calendar's name must arrive from the language's row.
- Places where one market is the rule in the files read: `src/lib/locale.ts:25` (long months for one language code), `posting/attribute-display.ts:127` and `post.specs.yearEcSuffix` (listing-detail.tsx:475: one calendar's year by language code), `pricing-data.ts:220` (fallback currency), `countries-service.ts:60` (metric default), `dev.style.tsx:1131` (two currency codes), `entity.ts:62`. Reported, not touched.

## chunk-graph and first-download

- Feed's chunk (both list pages) gains: find-bar.tsx, find-spec.ts, `src/lib/filter-param.ts`, find-rows.ts, the three readers, the area line, and the shell's filter-chips and FiltersTrigger with what they import (unmeasured; the supervisor's build names it).
- filter-sheet and sort-sheet keep their own chunks, loaded at first opening; the rates read starts when the panel opens.
- Ad page: approx-price.tsx in the ad page's chunks; rates reader shared with the feed's.
- Monetisation page: rates-section.tsx in its chunk.
- Every page: base strings grow by the 36 moved keys plus the new public keys; format.ts by the second calendar; call-deadline.ts by one row.

## words (English; Amharic from the supervisor)

Moved member to base: all 36 `find.*` keys of en-member:179-214, unchanged.
New, base:
- find.dropped: A filter in this link is no longer available
- find.countIn.one: {count} listing in {place}
- find.countIn.other: {count} listings in {place}
- find.countIn.over: {count}+ listings in {place}
- find.none: No listings match these filters in {place}.
- find.none.everywhere: No listings match these filters.
- find.none.removeLast: Remove the last filter
- find.none.changeArea: Change the area
- find.clear: Clear filters
- find.tooMany: Too many searches from this connection. Try again in a minute.
- find.price.noRate: Prices in {currency} cannot be compared just now
- find.price.useMarket: Use {currency}
- find.price.ownOnly: Comparing each ad in its own currency only
- find.area.nearby: Showing listings in {place} and nearby areas. Change the area above.
- find.area.only: Showing listings in {place} only.
- find.area.onlyHere: Only here
- price.approx.button: ≈ in another currency
- price.approx.amount: ≈ {amount}
- price.approx.rate: rate of {date}
- price.approx.failed: We couldn't load the rates.
- unit.other.value: {value} (≈ {other})
New, admin:
- admin.rates.title: Exchange rates
- admin.rates.column.currency: Currency
- admin.rates.column.service: Service rate
- admin.rates.column.day: Day
- admin.rates.column.hand: Hand rate
- admin.rates.column.applied: Applied rate
- admin.rates.set: Set by hand
- admin.rates.remove: Remove
- admin.rates.dialog.title: Set the rate of {currency}
- admin.rates.field.amount: Units for one {reference}
- admin.rates.field.note: Note
- admin.rates.field.noteHint: Up to 200 characters. Kept in the audit log.
- admin.rates.removeConfirm: Remove the hand rate of {currency}?
- admin.rates.noSource: No rate source is set.
- admin.rates.stale: The newest rates are of {date}.
- admin.rates.empty: No currency is in use yet.
- admin.rates.refusal.unknownCurrency: This currency is not known.
- admin.rates.refusal.badValue: Enter an amount above zero and a note of at most 200 characters.
- admin.rates.refusal.nothingChanged: This currency has no hand rate.
- admin.operations.jobs.name.fx_apply: Apply exchange rates
- admin.operations.jobs.name.find_refresh: Refresh comparison prices
- admin.operations.jobs.name.facet_sizes: Count filter choices
Reused: prim.table.filters, the chips' Clear all, common.retry, post.price.period.*.

## tests (files, each with its tests)

- `src/features/feed/find-spec.ts` (only if a ruling aligns it with the server) — find-spec.test.ts.
- `src/features/feed/feed-page.ts` (feedPath takes the find text) — feed-page.test.ts.
- `src/features/feed/use-feed.ts` — use-feed.test.ts: FWIR-1 plain find asks the old address and takes the held page; FWIR-2 a find adds its query; FWIR-3 a new find starts over; FWIR-4 next page keeps the find; FWIR-5 q is never sent.
- `src/features/feed/find-readers.ts` (new: filters, count, rates, each with its schema under `src/lib/schemas/`) — find-readers.test.ts: FCNT-1 filters held by version, one function; FCNT-2 count 300 ms after the last change, only while open; FCNT-3 count null; FCNT-4 count failure never blocks Show; FCNT-5 rates held an hour; FCNT-6 no rates; FCNT-7 a malformed answer is a failure; FCNT-8 the count's own deadline.
- `src/features/feed/find-rows.ts` (new) — find-rows.test.ts: FWIR-6 rows in the answer's order; FWIR-7 draft to FindSpec and back; FWIR-8 no curated filters: price and photos only; FWIR-9 period select only when open.
- `src/features/feed/find-names.census.test.ts` (new): the two name lists and a planted name.
- `src/components/marketplace/feed.tsx`, new `feed-find.tsx` (the bar's wiring, notice, empty state) and `area-line.tsx` — feed-find.test.tsx: FWIR-10 Show writes the address; FWIR-11 dropped parameter replaced and said once; FWIR-12 reload restores; FWIR-13 results line with and without place, 1,000+; FWIR-14 nothing matches and its three actions; FWIR-15 failure with Retry and Clear filters; FWIR-16 too many requests; FWIR-17 noRate offers the market's currency; FWIR-18 stale or no rates note. area-line.test.tsx: FARE-1 nearby; FARE-2 only; FARE-3 the switch writes `here=1`; FARE-4 no place, no line. feed.test.tsx and feed-states.test.tsx take the new stand-in fields.
- `src/routes/index.tsx`, `src/routes/c.$slug.tsx` — new `src/routes/list-find-search.test.ts`: FWIR-19 both pages' search check is parseFind's canonical form.
- `src/features/ad-page/approx-price.tsx` (new) — approx-price.test.tsx APX-1..6 (button, both amounts, same currency hidden, stale, none, no fixed price, failed read).
- `src/features/posting/preview/listing-detail.tsx` (+ a small `other-unit.ts`) — other-unit.test.ts CNV-1..3.
- `src/lib/format.ts` — format.test.ts CNV-4..7 (second calendar first, Gregorian in brackets, none named, every intent).
- `src/lib/call-deadline.ts` — call-deadline.test.ts (CDL-8, the count's row).
- `src/features/admin-monetisation/rates-section.tsx` (new), monetisation-service.ts, monetisation-refusals.ts, monetisation-page.tsx — rates-section.test.tsx FXR-1..8 (rows, empty, failed, set with second sign-in, each refusal, remove, no source, stale); monetisation-service.test.ts.
- `src/features/admin-operations/job-names.ts` — new job-names.census.test.ts.
- `src/server/first-screen.ts` — first-screen.test.ts FFS-1..3. `rail-first-paint.test.tsx` reads `firstRailPayload` only; its fixture takes nothing.
- `src/server/imports/registry.ts` — gate.test.ts, csv.test.ts (the header with filter_rank).
- `src/test/regexp-escape.census.test.ts`. Count today of `new RegExp(` built from text with no escape on its line: src 50, e2e 85, scripts/conformance 33, the rest of scripts 11 (179). No one-occurrence escape found in the rest of scripts.
- `src/i18n/locales/*`, `docs/features/` (feed and monetisation), `scripts/conformance/user-facing-manifest.txt`.

## user-cases

Filters button and badge (FBAR-1, WIDTH); Sort button (FBAR-2, WIDTH); chips and Clear all (FBAR-3, WIDTH); results line (FWIR-13, WIDTH); panel rows from the answer (FWIR-6); price row, currencies, period (FWIR-9); photos switch (FSHT); Show with count, 1,000+, no number (FSHT, FCNT-3); count failed with Retry (FSHT, FCNT-4); Show writes the address (FWIR-10); Back and reload (FWIR-12; Back is a browser's: Cursor); dropped parameter notice (FWIR-11); nothing matches with three actions (FWIR-14, WIDTH); list failed (FWIR-15); too many (FWIR-16); noRate (FWIR-17); rates old or none (FWIR-18); no curated filters (FWIR-8); area line and Only here (FARE-1..4, WIDTH); approximate price button and lines (APX-1..6, WIDTH); other unit (CNV-1..3, WIDTH); both dates (CNV-4..7, WIDTH on cards and tables); rates table, Set by hand, Remove, the two notes (FXR-1..8, WIDTH); the panel's side at 768 px and the sheets' closing (WIDTH, Cursor).

## build-order

1. Readers, schemas, the deadline row, find-rows, the names census, useFeed and feedPath with a find. No screen changes.
2. The words (the move and the new keys, Amharic pasted), feed.tsx with the bar, every state, the area line, the two pages' search check (entry code, with the pre-send), the manifest rows.
3. first-screen's find parameters.
4. The ad page: approximate price and the other unit.
5. Both dates.
6. The rates section, the job names and their census.
7. filter_rank in the registry; the wider RXE-1.

## questions to be ruled

1. Dates: does the second calendar go into `dateFormatter` (so all 78 dates follow; 55 callers read `.format` only) or into formatDate with the 55 callers moved?
2. The calendar's road to the browser: may `src/i18n/provider.tsx` read `calendar` in its one languages read, and how does format.ts (language code only) learn it without importing the provider?
3. The market's currency and unit system: may `location-data.ts` and the shell context carry them?
4. The reference currency: does `/api/rates` gain it (Cursor), or is it dropped from the approximate line?
5. The other unit's system and the ad page's facts: does Cursor add the system to `other` and a road for an ad's facts, or is item 8 held?
6. Filter names and option labels beyond two languages: Cursor's answer, or accepted for now?
7. The server's first find page and the shared "unknown" allowance: pass the visitor's address headers through `answerOf`, or leave a find's first page to the browser?
8. FindSpec against FIND_PARAMS (cur, per, the amounts, f's length): does parseFind narrow to the server's shapes?
9. Action labels of four words or with an article against Knowledge: "Remove the last filter", "Change the area", "≈ in another currency". Shorter texts proposed: "Remove last filter", "Change area", "≈ other currencies".
10. Too many requests: the brief's own sentence, or the one failure notice's words for `rateLimited` (E3)?
11. The moved words: all 36 into base (every page's first download), or the two sheets' words kept in a layer by a DEC-718 gate inside find-bar?
12. The job names census: it reads the migrations' registered jobs and finds six more unnamed jobs. Name them now (six more English keys), or an allowance per job?
13. CF-DEADLINE-4's exact list in `scripts/conformance/call-deadline.test.ts` needs the new class: the supervisor's line, and the row's name and value.
14. "No rate source is set": is it every currency's `service` being null?
15. The count with no place and `count: null`: the sentences proposed above, and a `FindCount` state for null.
16. A Guide part for the find bar on the list pages: wanted or not?
17. feed.tsx is 445 lines and listing-detail.tsx 1,663 against the 300-line rule: the new parts go into new files; no split of the old ones unless ruled.

## K2, reported and not touched

`dev.style.tsx:1131` (two currency codes as specimen data); the 55 dateFormatter call sites; the six e2e specs holding the links header; `locale.ts:25`, `attribute-display.ts:127`, `pricing-data.ts:220`.
