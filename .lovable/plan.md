# L5A1 — Filters and Sort, the parts: census and plan

Branch lovable/next, head e0c44b777 (tree clean, equals the base). CI, last completed run on the lane: a4c2358a9 SUCCESS (run 50382863830), no failed job, last E2E passed. Nothing changed in this turn but this plan file.

## Conflicts and rulings asked (before anything is built)

1. FiltersButton cannot be the bar's button as built. `filter-chips.tsx:82-163` draws the button, its badge and its own ToolbarPanel (a popover from 768 px, live changes, Clear all + Done) as one piece. The filter sheet (a draft, Reset, Show n listings, a side Sheet from 768 px) needs the button without that panel. Proposed: move the button and badge (`filter-chips.tsx:103-121`) into an exported `FiltersTrigger` in the same file; FiltersButton and the bar both draw it. No test id changes.
2. Chips have no language. `tableFilterChips(filters)` (`table-filters.ts:271`) takes no words and no language, and `table-filters.ts` imports neither i18n nor format. Proposed: a second argument `words: FilterChipWords` (`range(name, min, max, unit)`, built once by `useFilterChipWords()` in `filter-chips.tsx` from `tv`, `formatNumber`, `moneyText`); `table-filters.ts` gains no import. Callers that change: `filter-chips.tsx:33`, `:93`; `table-filters.test.tsx:51`, `:60`, `:305`, `:306`.
3. "Not ready" has no holder. A TableFilter carries no ready state; `useTableFilters().ready` is the choices' and the view's. Proposed: `tableFiltersValid(filters)` in `table-filters.ts` (false when a range or price holds lowest above highest or a text that is no number); the sheet's Show waits on it.
4. The draft. The sheet must hand rows to FilterPanelBody that write a draft, for every kind. Proposed: `src/components/shell/filter-draft.ts` (new, `useFilterDraft(filters)`: the same declarations with held values, `reset()`, `commit()`), under the kinds guard. It is a file the task does not name.
5. Range and price values are the page's own (as text and loose dates are): `kept: false`, `value: { min: string; max: string }` typed text, `onChange`. The kept view stores closed-list values and dates only (mechanisms row 177), so `useTableFilters` passes them through and never stores them.
6. Usage maps: the task says `bun run i18n:usage` "with its diff committed". Both maps are git-ignored (`.gitignore:58-60`, INC-1295) and the standing rule is never to commit them. I run it and commit nothing unless ruled otherwise.
7. Words' layer: every file that would name a `find.*` key is reached only by `/dev/style` (declares `member`, `dev.style.tsx:128`) and, for the chip words, by table pages that all load `member`. By the layer census's rule (strings-layers.ts:10-27) their home is `en-member.ts` / `am-member.ts` now (as `prim.table.*` is, en-member:175), and they move to base in the wiring lane. The Amharic file should target am-member. CF-SL-1 confirms in the build turn.
8. FSPEC-1: no property-test package is installed (package.json holds none). Proposed: a seeded generator written in the test (fixed seed, 500 finds), no dependency.
9. "Reset" is one word; the label rule asks two or three. Text wanted.
10. The failed count's line "on the Show button's line": DG-12 (dialogs.test.ts) lets a panel footer hold actions only. Proposed: the line and Retry sit as the body's last row, directly above the footer; or a ruling for the footer.
11. REGISTER: `docs/governance/mechanisms.md` has no row naming `table-filters.ts`, FilterRow, the chips or the panel body (rg answers nothing). Nearest: 175 (panel anatomy), 177 (kept view), 48 (on demand). The row is the supervisor's to add.

## Census

- definition — `TableFilter` (`table-filters.ts:97-101`): select, switch, text, dates. Declarations `:73-77`.
- consumers (kind switches) — uses: `table-filters.ts:128-129` (offer), `:144`, `:157`, `:178`, dates fall-through `:188-216` (values), `:221` (ready), `:233` (choiceFailures), `:251`, `:255`, `:259` (readers), `:273`, `:291`, `:295`, dates fall-through `:303` (chips), `:263-266` (clear, by `filter.clear`), `:268` (state, by `filter.value`); `filter-panel-body.tsx:35`, `:54`, `:68`, switch fall-through `:77`; `filter-panel-facade.tsx:29` (placeholder height). Test stand-ins that redraw rows by kind: `users-role-filter.test.tsx:27`, `ai-calls.test.tsx:20`, `ai-calls-states.test.tsx:42`, `listings-page-states.test.tsx:112-143`, `listings-page-levels.test.tsx:100-131`, `dials-page-states.test.tsx:39`, `translation-mark-states.test.tsx:322`, `:338`. Bypasses: none found; `scripts/` switches on no kind (`scripts/admin-tables.ts:155` reads tag names only).
- whole-app-calls — FiltersButton + FilterChips, each `testid` + `filters`: notice-kinds-table:232-233, readings-page:312-313, log-page:313-314, listings-page:694/712, dials-page:443-444, locations-page:506/524, ai-calls:152-153, errors-page:287-288, countries-page:423/441, my-listings-page:788/806, categories-page:1153/1171, audit-page:379/397, screening-page:795/809, data-scope:284/302, strings-page:544/562, dev.style:1395-1418; `resultCount` only at users-list:282. FilterPanelBody: `filter-chips.tsx:152` (facade, `filters` + four words); real body in tests only.
- second-readers — `filter-panel-loader.ts:4` (loadOnce of filter-panel-body); `log-page-controls.test.tsx:104` (import of the body); vi.mock of filter-chips in users-role-filter, users-count, translation-mark-states, strings-page-counts, dials-page-states, ai-calls, ai-calls-states, listings-page-states, listings-page-levels tests; of table-filters in my-listings-page-states.test.tsx:41; of the body and loader in filter-panel-facade.test.tsx:9/:16 and filter-panel-loader.test.ts:5.
- mechanisms — declaration: two interfaces beside `:56` joined at `:73` and `:97`; value: a pass-through branch beside `:178`; ready: `tableFiltersValid` (ruling 3); chip: a branch beside `:295` (ruling 2); clear: `clear: () => onChange({min:"",max:""})` (price keeps its currency); state: `:268` unchanged. Rows: `filter-panel-body.tsx:66` gains the range and price branches; `filter-panel-facade.tsx:29` a price height. FilterRange draws one FilterRow with both boxes inside it (FILTER_HOSTS, forms.ts:78, so no Field); numbers read by `parseNumber` (`src/lib/parse-input.ts:35`, min 0). FilterPrice = FilterRange + FilterSelect rows for currency and period. The sheet: `Sheet` with `side` bottom or end by `useIsMobile` (768), PanelHeader/PanelBody/PanelFooter, the facade `FilterPanelBody` over the draft's filters, warmed by `preloadFilterPanel`. The two sheets reach the bar through `resilientLazy` (fallback null: an overlay, INC-1200), so no page's first download carries them.
- chunk-graph — `table-filters.ts`: where it is today (each table page's chunk). filter-range, filter-price: filter-panel-body's on-demand chunk. filter-draft, filter-sheet, sort-sheet: on-demand chunks behind the bar. find-bar: `/dev/style`'s route chunk. filter-param, find-spec: no chunk (tests only). ENTRY_CLOSURE: no name joins.
- first-download — grows: every page carrying `table-filters.ts` and `filter-chips.tsx` (the 16 callers above) by the two kinds, the trigger and the chip words; `/dev/style` (ceiling 276) also by find-bar and the demo. Not measured here; chunk by chunk in the report.
- lists — forms census: passes by FilterRow. dialogs: DG-1, DG-4, DG-9, DG-11 (each sheet has a description), DG-12 (ruling 10), DG-5 (sort choices read LIST_ROW / LIST_CHOICE_ON, as dev.style does). holds-its-box: overlay by kind, no line. overlays: Sheet through its facade, no line. on-demand-failure: resilientLazy answers it. format: only format.ts formats. strings-layers: ruling 7. user-facing: `/dev/style` has its page line (allowlist:9); the parts' rows are the supervisor's. test-ids: families free. `scripts/e2e-select.ts:387` (house-style sources) may want the new shell parts: closed to me, reported. No exact-list assertion names a filter file.
- premises — 1 true (four kinds). 2 true, plus the facade's placeholder is a fifth kind reader. 3 true (`toolbar-panel.tsx:94`; sides start, end, bottom in dialog-look.ts:79). 4 wrong in three places: rulings 6, 7 and the user-facing rows. 5 true: `formatNumber(value, language)`, `moneyText(amount, currency, language)`; but the chips function has no language (ruling 2). Mine: rulings 1, 3, 4, 8, 11.
- checks — I can run: conformance, census, test-ids, related, i18n:usage, prettier, eslint. Cannot: tests that plant a git repository (`git init` is refused here: 11 files under scripts last lane), the build's page measurements, any browser test.
- findings — the facade's placeholder height (`filter-panel-facade.tsx:29`) is unguarded today; `filter-panel-body.tsx:76` treats "not text" as switch, so an unknown kind draws a switch silently (the new guard closes both).

## Files and tests

- `table-filters.ts` (+ `table-filters.test.tsx`: chip, clear, valid for both kinds)
- `filter-kinds.test.ts` (new) FKND-1 every kind is handled by body, facade, chips, badge, Clear all, draft; FKND-2 a planted kind fails each by name
- `filter-range.tsx` (new) + test: FRNG-1 lowest alone, FRNG-2 highest alone, FRNG-3 both, FRNG-4 lowest above highest (line, not valid), FRNG-5 no number (line, not valid), FRNG-6 other unit (switch, hint, stored value), FRNG-7 chips in en and am
- `filter-price.tsx` (new) + test: FPRC-1 default currency, FPRC-2 currency chosen, FPRC-3 period chosen, FPRC-4 no period options draws none, FPRC-5 money chips
- `filter-panel-body.tsx`, `filter-panel-facade.tsx`, `filter-chips.tsx` (+ their tests), `filter-draft.ts` (new) + test FDRF-1 commit, FDRF-2 reset, FDRF-3 untouched until commit
- `src/lib/filter-param.ts` (new) + test: FPAR-1 round trip, FPAR-2 bad part dropped and named, FPAR-3 repeated key (first kept), FPAR-4 nine items (eight kept), FPAR-5 bad characters, negative, not finite
- `src/features/feed/find-spec.ts` (new) + test: FSPEC-1 property, FSPEC-2 unknown sort, FSPEC-3 q trimmed and cut at 80, FSPEC-4 bad price or flags, FSPEC-5 canonical order, FSPEC-6 isPlain, FSPEC-7 never throws on non-text values
- `find-bar.tsx` (new) + test: FBAR-1 badge, FBAR-2 sort named, FBAR-3 chip removed, FBAR-4 Clear all, FBAR-5 count one/many/over, FBAR-6 openers
- `filter-sheet.tsx` (new) + test: FSHT-1 open and row order, FSHT-2 close without Show, FSHT-3 Reset, FSHT-4 Show hands over, FSHT-5 loading, FSHT-6 failed with Retry and Show works, FSHT-7 zero, FSHT-8 over the cap, FSHT-9 Show waits on a bad range, FSHT-10 keyboard and focus return, FSHT-11 one value a select
- `sort-sheet.tsx` (new) + test: FSRT-1 four choices and lines, FSRT-2 a choice hands over and closes, FSRT-3 the line under an explicit order, FSRT-4 keyboard
- `en-member.ts`, `am-member.ts` (the supervisor's bytes); `src/routes/dev.style.tsx`
- NONE: which side the sheet opens from (the wiring lane's tests).

## Words (English)

- find.sort.button "Sort: {order}"; find.sort.title "Sort"; find.sort.description "Choose the order of the listings."
- find.sort.best "Recommended"; find.sort.bestHint "Premium and Featured ads first, then the closest match."
- find.sort.new "Newest"; find.sort.newHint "The most recently posted first."
- find.sort.priceAsc "Price: low to high"; find.sort.priceAscHint "The lowest price first."
- find.sort.priceDesc "Price: high to low"; find.sort.priceDescHint "The highest price first."
- find.sort.noTiers "This order does not put Premium and Featured ads first."
- find.count.one "{count} listing"; find.count.other "{count} listings"; find.count.over "{count}+ listings"
- find.show.one "Show {count} listing"; find.show.other "Show {count} listings"; find.show.over "Show {count}+ listings"; find.show.plain "Show listings"
- find.countFailed "We couldn't count the listings." (Retry: `common.retry`)
- find.reset "Reset"; find.photosOnly "With photos only"; find.price "Price"; find.currency "Currency"; find.period "Period"
- find.range.min "Lowest"; find.range.max "Highest"; find.range.minOf "{name}: lowest"; find.range.maxOf "{name}: highest"
- find.range.order "The lowest is above the highest."; find.range.notNumber "Enter a number."
- find.range.typeIn "Type in {unit}"; find.range.stored "= {value} {unit}"
- find.chip.between "{name}: {min}–{max} {unit}"; find.chip.from "{name}: from {min} {unit}"; find.chip.upTo "{name}: up to {max} {unit}"
- Reused: prim.table.filters, prim.table.filtersDescription, prim.table.clearAll, prim.table.removeFilter.
