# Countries console (Admin → Locations → Countries)

The markets register: every country on record, whether it is open to shoppers,
what it measures and spends in, how its rail is ordered, and how many places and
scoped role grants hang off it. Landed by LOCATIONS ERA L2b-C1.

Route `/admin/countries` · section id `countries` · gate `countries:view`
(the `/admin` layout owns it) · root testid `admin-section-countries`.

## What it renders

ONE `DataTable` (`cardUntil="lg"`, row testid `country-<CODE>`) over
`admin_list_countries` — one read, sieved in the browser, so a keystroke costs no
request (G2).

| Column                | Priority  | Content                                                                    |
| --------------------- | --------- | -------------------------------------------------------------------------- |
| Country               | primary   | Name and its two-letter code                                               |
| Status                | primary   | `TipBadge` — open (`secondary`) or closed (`outline`)                      |
| Places active / total | secondary | `country-<CODE>-places`                                                    |
| Units · currency      | secondary | Metric or imperial, and the ISO 4217 code                                  |
| Rail order            | detail    | How many roots this market orders for itself; `0` follows the global order |
| Roles scoped          | detail    | Country-scoped role grants                                                 |
| Updated               | wide      | The row's own `updated_at` day                                             |

L2d — the toolbar takes the CATEGORIES SHAPE: its groups are DIRECT children of
the primitive's toolbar row and the legend wraps beneath. The find group
(`country-toolbar-find`: search, status, rows per page) comes first, with no
visible label element — the search shows its hint as a placeholder and each
select names itself through `aria-label` and a first option carrying its field
("Status: open and closed"). The TRANSFER group (`country-toolbar-transfer`) is
the last group: an inline `country-transfer-scope` caption, then
`country-export`, which downloads the markets file, and `country-import`, which
opens the shared import dialog with the markets file alone. A markets file names
its own countries, so it is never scoped.

A renamed UI string gets a NEW key from L2d on — an approved database row for the
old key would otherwise shadow the file forever (D3).

The UNDO of a markets file removes what that file made: a market the batch
created goes away together with the anchor place it was born with (INC-206,
L2b-C2) — the anchor is taken back first, and only when it carries nothing of
its own (no child place, no listing, no profile defaulting there). If anything
else hangs off the market, or a role is scoped to it, the undo still refuses with
`undoBlocked:hasRows`, rendered in words.

## Verbs

There is no **Add a country** control. The ISO seed is the register; a missing
code is created only by a countries-file event. `admin_upsert_country` remains
the existing row editor's profile save. The toolbar's `country-legend` and each
status badge title explain that open markets allow posting and browsing, while
closed markets are not offered until an admin opens them.

One 44px pencil per row (`country-edit-<CODE>`) opens the EDITOR
(`country-editor`) — the row's one surface (CT-8). It holds the profile fields
and `country-editor-save`, a line naming the anchor's state
(`country-verb-anchor`), and the verb bar (`country-verb-bar`):

| Verb                                       | Door                           | Permission           |
| ------------------------------------------ | ------------------------------ | -------------------- |
| `country-verb-open` / `country-verb-close` | `admin_set_country_active`     | `countries:activate` |
| `country-verb-rail-order`                  | `admin_set_country_root_order` | `countries:update`   |
| the editor's save                          | `admin_upsert_country`         | `countries:update`   |

Each door re-checks the permission AND step-up server-side (F3); the gates in the
console are convenience only.

Closing a market with country-scoped role grants is REFUSED with
`scopedRolesExist`. The dialog then names the count and offers one explicit
second confirm, `country-close-force`, which passes `p_force_hide = true`: the
market is hidden and every grant is kept.

The rail-order dialog (`country-rail-dialog`) lists every ACTIVE ROOT category in
this market's order — or the global order, said in words
(`country-rail-global`) — with up/down per row, `country-rail-save`, and
`country-rail-reset`, which saves an EMPTY list and so removes every
`country_root_order` row for the market.

## Refusals (F4)

Rendered by name in `country-verb-error` / `country-dialog-error`, never as a
tooltip or a toast alone: `badCountryCode`, `badUnitSystem`, `badCurrency`,
`nameRequired`, `unknownCountry`, `scopedRolesExist`, `duplicateCategory`,
`notARoot`, permission denied, step-up required. Since F1-4b the doors answer codes
through the door shell and the console reads them through the one reader
(`readRefusal`) with its own words, `COUNTRY_REFUSALS` (`country-refusals.ts`;
`useCountryRefusal()` keeps the state): each id above keeps its
`admin.countries.error.*` line, `permissionDenied` (with or without `:scope`) reads
`denied`, the gate's step-up sentence `stepUp`, and anything without words
(`notSignedIn`, `accountDeactivated`, a sentence, a failed fetch) the generic
`admin.countries.error.unknown`, never the raw text. The services call the doors
through `rpc()`. Since F1-7b the editor, the opening and the root order check the code
as text before it is held in a two-letter variable, so a longer code answers
`badCountryCode` like any other malformed one (INC-1163).

## Opening a country — the checklist

1. Find its seeded row, or add a missing code through a countries file: it
   starts closed with an inactive anchor.
2. Curate its places in Admin → Locations → Places; a closed market's anchor is
   already a valid parent, so the tree can be prepared before anyone sees it.
3. Order its rail if it should differ from the global order.
4. Open it from the editor's verb bar (step-up). `GET /api/locations/<CODE>`
   answers 200 from that moment; closing it again returns 404.

## Tests

`e2e/admin-countries.spec.ts` — CO-1 gating · CO-2 roster, tone, search and the
status filter · CO-3 no header create control and file-only creation · CO-4 open → published
tree → close → 404 · CO-5 profile round trip · CO-6 rail order and reset ·
CO-7 the markets file round trip and undo inside this toolbar · CO-8 geometry
and verb reachability in both twins.

Fixtures use ISO 3166-1 USER-ASSIGNED codes (QM–QZ, XA–XZ) and the
`E2E-Scratch-` name prefix (J1), destroyed in `finally` (J3);
`e2e/global-setup.ts` reaps stale ones after their places and rail rows
(DEC-062 extension, L2b-C1). No real ISO code is user-assigned, so a real market
can never match.

R-LT13 — THE ROSTER ORDERS OPEN MARKETS FIRST (`is_active DESC, display_order,
name_en`), so a single leaked OPEN scratch market displaces a real row from page

1. Two laws follow:

- **Destruction fails loudly.** `destroyCountry` CLOSES the market first, then
  deletes its places deepest-first (the anchor last), its rail-order rows and the
  roles scoped to it, then the country row, verifying the row is gone; every step
  throws with the failing step named. A silent catch is the defect class. The
  reaper's country pass does the same, closing before deleting and reading the
  error of every handle. Tests that seed markets destroy them in a hook, not only
  in a `finally` the test's own timeout can abandon.
- **A real row is located through the SEARCH BOX, never by page-1 presence**, and
  a "every market renders" claim is a COUNT against the service client's own
  total (J4/J6) read before any needle narrows the roster.

## Related

- `docs/features/locations-console.md` — the Places roster in the same rail group.
- `docs/features/countries-reference.md` — the reference table behind it.
- `docs/features/imports.md` — the shared import shell and its laws.

## On the agreed blocks (bundle 11, turn B1; D118, D128)

This section is the later word on the toolbar and the row's pencil above.

- **The header's actions** (`TableActions`, `country-header`): the markets file's group (`country-transfer`: the scope line, Export, Import) above the table, at its end. Countries has no "New" button — the markets file is the only creation path (CO-3).
- **The toolbar** (`TableToolbar`, `country-toolbar`): the search box; Filters (`country-filters`) with the status select (`country-status-filter`, labelled) and its count; Columns (`country-columns`; the name locked; the hidden columns remembered in this browser under `ethio:table-columns:admin-countries`); the status as a chip (`country-chips`) with "Clear all". The legend sits under the toolbar.
- **The row's actions** (`RowActions`, `country-actions-<CODE>`): Edit (`-edit`) opens the editor; the three-dots menu (`-more`) holds Open or Close market (`-more-open` / `-more-close`, `countries:activate`) and Rail order (`-more-rail-order`, `countries:update`), opening the same dialogs as the editor's verb bar, which keeps them.
- **The footer**: the range (`country-pagination-range`), rows per page (`country-pagination-size`: 10, 25, 50, 100, kept in this browser as before) and the page numbers.
- Tests: CO-1 (the toolbar and the header's group), CO-2 (the status filter and its chip, the toolbar's order, the footer's size), CO-7 (Import from the header), CO-9 (the row's menu; a hidden column remembered after a reload).

## Bundle 11 V2 — the agreed phone card (D132)

The page's heading ("Countries") leads the header row, whose actions are icon tiles on a phone (their words show while a finger holds the tile) and icon and word from md. Below the table's breakpoint each row is its own card: the name and code with the three-dots in the corner, units and currency under it, the places count as a labelled fact, the open/closed pill at the end, the rail order in the footer beside Edit; a globe tile leads the card. Status in the Filters panel is a row of pills (`country-status-filter-<state>`, "" is `-all`) — never a dropdown (INC-543). From the breakpoint up, the toolbar, the table and the footer are one card. The blocks: docs/features/display-primitives.md, "The agreed tables".

- Bundle 11 G3c (INC-558's class, G29 — an admin control that sends values computed from a read (a whole record, an ordered list, a set), or opens a form seeded from it, waits while that read is re-reading or a write keyed to it is in flight (`useSettling`, src/lib/use-settling.ts)): Edit and Rail order (the row's menu and the editor's verb bar) wait while the countries read settles — the editor sends the whole record, the rail order opens on the market's stored order.
  The rail-order dialog reads the root categories fresh each time it opens and again when a save is refused notARoot, so a root removed meanwhile drops out of the list (INC-814).
  Closing a market that role grants still point at is refused scopedRolesExist and the dialog offers the force-close choice; it reads the refusal with errorText, so the choice appears for the door's own answer (INC-815).

## The market part (Lovable L5, part 3)

Each country's market readiness, on the same console.

- **Read:** `admin_markets()` (`countries:view`, global), one read under the console's cache
  namespace (`useAdminMarkets`, `src/features/admin-countries/use-countries.ts`), parsed by
  `parseMarkets` (`market-readiness.ts`); an answer out of shape is a typed malformed failure.
  Keyed by country code and read through `ownValue`.
- **Column:** "Market open · 9 of 9", "Market planned · 6 of 9", "Market paused · …", "No market".
  Drawn only when `mayCall` allows `admin_markets`; a failed read draws the failure notice
  (`country-markets-failed`) above the table, and the countries still draw.
- **Editor market part** (`country-market-part.tsx`): the status, the reader's nine checks
  (Ready / Missing), legal entity, default language (the page-wide public-language store,
  `publicLanguages` from `useI18n`) and time zone (`Intl.supportedValuesOf("timeZone")`, the stored value kept).
  Save market sends only changed keys (cleared → null); Open market, Pause market and Plan
  market send only `status`. Open confirms naming the missing checks; Pause confirms in red.
  An inactive country with no market is read-only. Verbs and Save need `admin_set_market`.
- **Refusals:** through `useCountryRefusal`; `badValue:<key>` names its field
  (`MARKET_VALUE_WORDS`, `country-refusals.ts`).

## A market's features (lovable-lx2 part 1, DEC-720)

`admin_markets` answers each market's `features` (`feature`, `state`: `not_ready`, `off` or `on`, `charges`); `parseMarkets` reads them in the door's order, and an unknown state or a missing list is a malformed answer. A country with no market has none.

- **The list "Features"** (`market-features.tsx`) stands under the market's checks: each feature's name, one line of what it does, and its state. Names and lines are keys (`market-feature-words.ts`); a feature the site has no name for draws its key's plain form. A feature that charges says "It charges people."
- **`not_ready`**: "Checks not passed" and no switch. Staff who may call `admin_market_feature_ready` see "Mark checks passed": a confirm in place asks for a note (1 to 280 characters, kept in the audit log) and says "This doesn't switch it on. It only lets it be switched on."
- **`off` and `on`**: the console's switch, named by the feature. Pressing it opens the confirm in place (`market-feature-confirm.tsx`) with the note and what will happen ("{feature} starts now in {country}.", with "It charges people." when it does; "{feature} stops now in {country}. Nothing is deleted.") and Turn on or Turn off (`admin_market_feature_set`). Nothing changes until the door answers; the markets are read again after it (`useMarketFeature`), through the page's step-up guard.
- **Refusals**, each beside its feature, through COUNTRY_REFUSALS and `countryRefusalWords`: `launchRequired` (with a link to the monetisation page), `notReady`, `nothingChanged` (the confirm closes: the list has read itself again), `unknownFeature`, the console's denied and step-up lines; `badValue:note` under the note. The two `grant-without-caller` lines of the feature doors left `scripts/doors/check-doors-allowlist.txt`.
- **A reader** without the right to write sees the states in words (On, Off, Checks not passed) and no control: each control is switched by the door it calls (`useMayCall`, read inside `market-features.tsx`).
- **Open market's confirm** (`market-open-features.tsx`, `featuresOnOpen`) says "These start with the market: {list}." (every feature that is off and does not charge) and "These stay off: {list}." with the reason of each (checks not passed; it charges people).
- **Features in many markets** (`market-features-many-dialog.tsx`, `market-features-many.ts`; INC-1820), a button of the page's header for staff who may call both feature doors: one feature, Turn on or Turn off, the open markets the change would touch (one by one or All of them) and one note. The doors change one market at a time, so the markets are asked in turn: the checks are marked as passed where they are not (the dialog says so), then the switch. `nothingChanged` is done, not a failure; a refused market is named with its reason and stays ticked; an owed second step is asked for once and the change begins again. A feature that charges people is not offered: it starts market by market.

Tests: `market-features-many.test.tsx` MFM-1 to MFM-5; `countries-page-states.test.tsx` MFM-6; `market-features.test.tsx` MFT-1 to MFT-13; `market-readiness.test.ts` MKR-6 to MKR-8; `country-market-part.test.tsx` MKP-8 to MKP-10; `country-refusals.test.tsx` KRF-4; `countries-service.test.ts` KSV-3. Rows A23.16 to A23.20.
