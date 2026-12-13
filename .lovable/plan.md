# Lane LW, part 2 — Dials by market, and each AI and safety page says what it is for

Branch `lovable/next` at 132123065 (equals dev). Last completed CI on the lane: `6cadbe5` SUCCESS (run 49124212726).

## Item 1 — INC-1605, a market filter on Dials

- `src/features/admin-safety/dials-page.tsx`, in `DialsBody`: one `useTableFilters("admin-safety-dials", [...])` select, `id: "safety-dials-filter-market"`, `chipKey: "market"`, `name: t("admin.safety.dials.market")` (existing key, "Market"), `kept: true`, single choice. Options: `{ value: "site", label: t("admin.safety.dials.wholeSite") }` (existing key) then each `overview.data.markets` entry, `label: formatCountryName(country, language)` (the name reader the Market column already uses).
- Rows: `dialRows(entries, markets)` stays; a pure `rowsForMarket(rows, choice)` beside it: none → every row; `"site"` → `country === null` only; a market → `country === null || country === choice`. Pagination's `total` and the table read the filtered rows (client rows, as today; no invented totals).
- Toolbar: `filters={<FiltersButton testid="safety-dials-filters" .../>}` beside the existing `ColumnsButton`; `chips={<FilterChips testid="safety-dials-chips" .../>}`. Its chip clears the choice.
- Choices' readiness and failure: `ready: !overview.isLoading`, `failure: overview.error`, `retry: overview.refetch`, `testid: "safety-dials-filter-markets-error"` (the shared filters' own failure outlet, FailureNotice). The page's existing `safety-dials-markets-error` stays.
- No new read: `admin_screening_dials` and the Overview read the page already makes (E2).

## Item 2 — INC-1606, a purpose line per page

- `safety-tabs.tsx`: each `TABS` entry gains `purpose: "admin.safety.purpose.<id>"`. New exported `SafetyPurpose({ active })` draws `<p data-testid="safety-purpose">` with the open tab's purpose; `SafetyTabs` draws it first, before its permission check and its two-tab return, so a one-page viewer still reads it. Each tab link gets `title={t(tab.purpose)}` (computer tooltip; the phone reads the line; nothing is hover-only).
- No page file changes for the line: every page already draws `<SafetyTabs active=…/>` under its title.
- `languages-page.tsx` and `quality-page.tsx`: a short block `safety-languages-about` / `safety-quality-about` under the tab row, heading "What this page is for" and three lines, drawn with the existing `CARD_SURFACE`.

## New English (all `src/i18n/locales/en-admin.ts`; the layer census decides, and the tab names' en-base home is checked first — if the census puts `TABS` words in base, these move to `en-base.ts`)

- `admin.safety.purpose.overview`: "See at a glance whether automatic screening is set up and working."
- `admin.safety.purpose.features`: "Turn each AI feature on or off."
- `admin.safety.purpose.exceptions`: "Review ads the AI could not decide on, so a person can decide."
- `admin.safety.purpose.log`: "Look up every screening decision and who or what made it."
- `admin.safety.purpose.readings`: "See what the AI read in each ad and how sure it was."
- `admin.safety.purpose.notices`: "Read the alerts screening sent to staff."
- `admin.safety.purpose.dials`: "Set the limits screening uses, for the whole site or one market."
- `admin.safety.purpose.policy`: "Write the rules the AI uses to judge ads in each market."
- `admin.safety.purpose.languages`: "Check that the AI judges ads in each language correctly before it may decide on its own."
- `admin.safety.purpose.quality`: "Compare each language's latest test scores."
- `admin.safety.purpose.stop`: "Stop automatic screening at once if something goes wrong."
- `admin.safety.about.title`: "What this page is for"
- `admin.safety.about.noTraining`: "No AI is trained here: these pages only test how well it judges ads."
- `admin.safety.about.testSet`: "A language's test set is a fixed list of example ads, each with the answer it should get; a run asks the AI to judge them and scores how often it agrees."
- `admin.safety.about.sealed`: "Sealed means the set is locked, so its score can be trusted and compared; a language must be proven before its market's automatic decisions can be turned on."

Both pages share the block's four keys (one block, two places). The guide's `what`/`how`/column help is not repeated.

## Tests (English and Amharic where words change)

- `dials-page-states.test.tsx`: DMF-1 no choice → every row; DMF-2 one market → that market's row of every dial plus the whole-site rows, others gone; DMF-3 Whole site → whole-site rows alone; DMF-4 the chip shows the market's name and clearing it brings every row back; DMF-5 the markets read failing → the filter's failure notice with Retry. `rowsForMarket` by its three branches.
- `safety-tabs.test.tsx`: SPL-1 the purpose line on every `TABS` page; SPL-2 a one-page viewer (no tab row) still reads it; SPL-3 each link's `title` is its purpose (EN and AM).
- `languages-page-states.test.tsx` / `quality-page-states.test.tsx`: SAB-1 / SAB-2 the block's heading and lines by role and name, EN and AM.
- Census `src/features/admin-safety/safety-purpose.census.test.ts` (SPC-1): every `TABS` entry has a purpose key present in every locale layer it belongs to (en and am); SPC-2: every page file that draws a tab's section draws `SafetyTabs` (hence the line); a planted tab without a key and a planted page without it both fail.
- `uf:` rows needed for: the Dials market filter + chip (DMF-1…5); the purpose line and tooltips (SPL-1…3); the two blocks (SAB-1, SAB-2). Rows from you.

## Test ids

New (rg found none in src/e2e/scripts): `safety-purpose`, `safety-dials-filters`, `safety-dials-chips`, `safety-dials-filter-market`, `safety-dials-filter-markets-error`, `safety-languages-about`, `safety-quality-about`. Kept as they are: `safety-tabs`, `safety-tab-<id>`, `safety-dials`, `safety-dials-toolbar`, `safety-dials-columns`, `safety-dials-pagination`, `safety-dials-empty`, `safety-dials-markets-error`, `safety-dial-<dial>-<country|site>` and its value/follows/actions ids, `admin-section-safety*`, each page's `-header`.

## First download

- `dials-page.tsx` adds `@/components/shell/table-filters` and `@/components/shell/filter-chips`: already in the admin chunk (Screening queue); not imported by the entry's header.
- `safety-tabs.tsx` adds nothing (strings only). `languages-page.tsx`/`quality-page.tsx` add `@/components/layout/surface` (already in the area through `start-here.tsx` and the shell).
- Expected growth: strings plus a few hundred bytes per page; measured on your two builds. If a NEAR band refuses, ceiling lines come from you (DEC-390).

## Reads and failure outlets

No new read. The filter's choices draw the Overview read's failure through the shared filters' outlet (`safety-dials-filter-markets-error`); the page's existing notices stay.

## Conflicts and notes

- C1 The tooltip is `title` as asked; the overlay `Tooltip` facade would cost its loader on every page, so it is not used.
- C2 With an empty Overview market list the filter offers Whole site only.
- C3 If the layer census places the purpose keys in base (tab words live in `en-base.ts`), the keys go there; to confirm at build.
- Files: `safety-tabs.tsx`, `safety-tabs.test.tsx`, new `safety-purpose.census.test.ts`, `dials-page.tsx`, `dials-page-states.test.tsx`, `languages-page.tsx`, `languages-page-states.test.tsx`, `quality-page.tsx`, `quality-page-states.test.tsx`, `en-admin.ts`, `am-admin.ts`, `scripts/conformance/user-facing-manifest.txt`, `docs/features/admin-safety.md`.

## Estimate

One build turn, plus one if a ceiling or census refuses.
