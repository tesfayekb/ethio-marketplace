# Admin › Countries — the market part (Lovable L5, part 3)

The countries console (see `countries-console.md`) also shows each country's market readiness.

- **Read:** `admin_markets()` (`countries:view`, global), one read under the console's cache
  namespace (`useAdminMarkets`, `src/features/admin-countries/use-countries.ts`), parsed by
  `parseMarkets` (`market-readiness.ts`); an answer out of shape is a typed malformed failure.
  Keyed by country code and read through `ownValue`.
- **Column:** "Market open · 9 of 9", "Market planned · 6 of 9", "Market paused · …", "No market".
  Drawn only when `mayCall` allows `admin_markets`; a failed read draws the failure notice
  (`country-markets-failed`) above the table, and the countries still draw.
- **Editor market part** (`country-market-part.tsx`): the status, the reader's nine checks
  (Ready / Missing), legal entity, default language (enabled public languages from
  `listLanguages`) and time zone (`Intl.supportedValuesOf("timeZone")`, the stored value kept).
  Save market sends only changed keys (cleared → null); Open market, Pause market and Plan
  market send only `status`. Open confirms naming the missing checks; Pause confirms in red.
  An inactive country with no market is read-only. Verbs and Save need `admin_set_market`.
- **Refusals:** through `useCountryRefusal`; `badValue:<key>` names its field
  (`MARKET_VALUE_WORDS`, `country-refusals.ts`).
