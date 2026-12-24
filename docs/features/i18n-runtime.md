# Feature: i18n runtime (Phase 1 P1-b)

## Purpose

Translation-key system every screen depends on. Law D1: no user-visible literal
strings in components — everything resolves through `t(key)`.

## Files

- `src/i18n/types.ts` — `Messages` type, `Language` union, `SUPPORTED_LANGUAGES`.
- `src/i18n/locales/en.ts` — source of truth for the key set (English values).
- `src/i18n/locales/am.ts` — Amharic values, typed `Messages`.
- `src/i18n/provider.tsx` — `I18nProvider` + `useI18n()`.
- `src/i18n/index.ts` — public entry point.
- `src/components/language-switcher.tsx` — accessible EN / አማርኛ control.
- `src/components/app-header.tsx` — minimal header hosting the switcher.
- `src/routes/__root.tsx` — provider wrap + header on every page.

## Key-parity type trick

`en.ts` is `as const`. `types.ts` derives:

```ts
export type Messages = { [K in keyof typeof en]: string };
```

`am.ts` is annotated `const am: Messages`. A missing key is a compile error; an
unknown extra key is a compile error. Key parity is therefore enforced by
`bun run typecheck` in CI, not by review.

## Lazy loading

`en` is statically imported (default language, no round trip). Any other locale
is fetched through `import()` only when selected, so a browser downloads exactly
one locale file. English users never pay for Amharic bytes.

Selection persists in `localStorage` under `ethio.lang` and is restored after
hydration (SSR always renders `en` first to avoid a hydration mismatch).

**The declared language (INC-872, Foundations turn 10).** `<html lang|dir>`
follows the APPLIED catalog, never the selection: the provider's
`appliedLanguage` is set in the same update as the messages it describes, and
the one lang/dir effect keys on it (ILA-1…4). The server renders the base
catalog for every visitor, so the first byte declares the base language and its
direction from the gate rows (`serverShellLanguage`, ILA-5) — CHANGE (1); the
client switches both once the star language's catalog is applied. A failed
catalog load leaves both the text and the declaration in the base language.
Rendering the star language on the server is a roadmap study (Foundations #6).

## Adding a language later

1. Add the code to `SUPPORTED_LANGUAGES` in `src/i18n/types.ts`.
2. Add `src/i18n/locales/<code>.ts` typed `Messages` (typecheck enforces parity).
3. Register a loader entry in `provider.tsx`.
4. Add `language.<code>` label keys to every locale file.

Long term this is superseded by REQ-002 (translation dashboard): locale content
moves to an admin-managed surface, and these files become the fallback bundle.
No component change is required when that lands, because components only ever
call `t(key)`.

## Plural rules

Amharic, Afaan Oromo and Tigrinya do not share English plural categories. Since L11a a message
whose words change with a number has `.one` and `.other` keys, read by `tv` (see "Messages with
values" below); the flat key structure stays.

## RTL

The header uses logical properties only (`ps-*`, `pe-*`), per law C5.

## The compiled-catalog lookup reads own keys only (Bundle 7 Part H1)

`compiledCatalogLoader(code)` (src/i18n/compiled-catalog.ts) answers a loader only for a code that is one of the registry's own keys; a code naming an inherited member (`toString`, `valueOf`) answers undefined, so the provider takes the "no compiled catalog" branch and the gate falls back to the base language. Lookups by an outside key elsewhere read through `ownValue` (src/lib/own-key.ts). Proven by src/test/own-key-sites.test.ts and IB-3 (e2e/i18n-bundle.spec.ts).

## The admin strings layer (DEC-231, bundle 22 turn 22)

The English and Amharic catalogues are each two files. en-base.ts / am-base.ts hold every key a visitor's page can show and ride in the first paint; en-admin.ts / am-admin.ts hold the admin.\* keys that only admin-only files use, and load when the admin gate asks (useAdminStrings) — the gate shows its waiting line until they are in, and an error line with Try again if they fail. en.ts / am.ts join both for tests, scripts and the strings console's sync. src/i18n/locales/admin-layer.test.ts decides which keys may live in the admin layer; the marketplace weight guard keeps the joins and the admin parts off the first paint. Measured at the split: the first paint 320.0 → 296.8 KiB.

## One language rule (DEC-229, bundle 22 turn 24)

Dates and numbers format with formatLocale(language) (src/lib/format-locale.ts): am-ET for Amharic, en-GB for English, the language's own code where the runtime knows it, else English. Names stored in English and Amharic columns go through catalogText, or entityName when the row is a category or place with its id, so a translation added in Admin › Translations shows in any language. An acceptance's or certification's language is named for any language from the public language list. The admin strings layer keeps its English part under a failed language part (INC-816).

## The strings layers (DEC-258, Foundations turn 30)

DEC-231's admin layer is now one of the named `STRINGS_LAYERS`: admin and member, each with English and Amharic files. The base part alone rides on every page's first download. A route declares the layers its screens show with `staticData: { strings: [...] }`; a layout's declaration covers the routes under it.

The root's `StringsLayerGate` asks through `useStringsLayers` and draws the route once every declared layer is ready. An ask for a layer that is loading or ready is no new request (DEC-628 A). It shows a spinner while loading, or an error line with the shared Button's Try again action on failure. Each English part is kept under a failed language part (INC-816), so translated-layer failure leaves English text, never blank text. `useAdminStrings` is retired; the admin permission gate remains the authority for its screens.

`scripts/conformance/strings-layers.ts` decides each key's file from the pages that reach its readers and those pages' declarations. Keys no page shows stay where they are (INC-903). `en.ts` and `am.ts` join every part for tests and scripts; the first paint reads only the base part.

## No screen imports a locale module (turn P-1c (d), CF-LOC-1)

Three admin screens used to import `en.ts` or `am.ts` whole — one to ask whether a reason's key exists, one for the matrix's labels, one to hand the strings console's Sync every shipped text — so every layer rode their first download (roadmap line 7's debt). The mechanism now answers both questions, and no file outside `src/i18n/` imports a locale module:

- `useI18n().has(key)` — whether the text in hand knows the key: the loaded chain (`messages`, the DB overlay's written rows included) or the first paint, read through `ownValue` so an inherited name ("constructor") is never a key. It never throws; a key of a layer no route has asked for answers `false`, exactly as `t` would fall back. `provider-layers.test.tsx` PSL-5 / PSL-6; `history.ts`'s `reasonLabel` takes it as a predicate, `permission-matrix.tsx` asks it before `t`.
- `shippedCatalogues()` (`src/i18n/compiled-catalog.ts`, exported from `src/i18n`) — the two whole joins `{ en, am }` on demand, behind `loadOnce`, built from the very layer loaders (the first paint, the language's base, each `STRINGS_LAYERS` part in order — equal to `en.ts` / `am.ts`, `compiled-layer-loader.test.ts` CLL-4) so no new chunk exists and no page carries a byte before the click. The strings console's Sync asks it inside its step-up guard; a failed download reports through `reportOnDemandFailure` and the section's own error line.
- **CF-LOC-1** (`scripts/conformance/locale-imports.ts`, `locale-imports.test.ts` CFLI-1…4, `locale-imports-allowlist.txt`, empty): a census of `src/**` outside `src/i18n/` and tests for any static import, re-export or dynamic `import()` landing in `src/i18n/locales/` (`@/` and relative paths resolved; type-only imports are weightless and pass). Its one standing exemption, named in the rule itself: `en-base` — `src/lib/page-head.ts` reads the first paint's text, which every page carries anyway. Proven on a planted static import and a planted dynamic import.

The three pages' ceilings came down by the measured drop (DEC-296's ratchet form): `/admin/listings_/$listingId` 400.2 → 351.6 KiB, `/admin/roles_/$roleId` 326.8 → 278.2, `/admin/translations` 431.7 → 308.7 (local). The bytes a visitor actually saves there are the guide layer and the join: the admin and member layers are fetched by the admin layout's gate before the page draws.

## The language menu follows the market (LWM part 3)

A market is data, so which languages the header's menu offers is decided from rows, by one function: `menuLanguages(languages, country, inUse)` (`src/i18n/menu-languages.ts`). A public language is offered when it has no country on record (`languages.country_codes` empty), or when its countries include the country being looked at (the shell's `locationCountry`: the picked market, or the edge's guess on a first visit; null once every area is chosen); with no country decided every public language is offered. The language in use is always listed and checked, whatever its countries: a change of place never removes or switches a person's language. The order stays (sort, code). Only the menu's rows are narrowed: the publication gate (`isPublic`), a language's activation, the saved choice, the account's preference and the page head's language links read the whole public list. The provider's one read of the public languages carries the column (`country_codes`, optional on `PublicLanguage`; absent or not a list reads as none), and a failed read falls back to the base language as before. Until staff enter a country for a language, every visitor sees the whole menu. Guards: `src/i18n/menu-languages.test.ts` (MNL-1…8), the census `src/i18n/menu-languages.census.test.ts` (MNC-1, MNC-2: the menu's rows come only from the function, and no other file narrows the public list or reads a language's countries) and the menu's own cases LSM-1…3 (row S6a.12). The English catalogue itself names no country, currency or time-zone city and holds Latin letters only, but for its listed keys: `src/i18n/locales/en-script.test.ts` (ENS-1…4).

## Formatter intents (INC-985, Foundations turn L-1)

Every date, time, relative time and number a reader sees is formatted by `src/lib/format.ts`
(`dateFormatter`/`formatDate`, `numberFormatter`/`formatNumber`, `formatRelative`), on
`formatLocale`, one cached instance per (intent, resolved locale, time zone). Date intents: `day`,
`dayFull`, `dayNumeric`, `dayMonth`, `dayTime`, `dayTimeNumeric`, `moment`, `dayTimeZone`,
`monthYear`, `weekdayNarrow`; number intents: `count`, `exact`. In a `LONG_MONTH_LANGUAGES`
language (Amharic) a month is always written in full and `dateStyle` medium/short is never used.
Locale tags, the fallback and the country/currency code shapes live only in `src/lib/locale.ts`.
CF-FMT-1 (`scripts/conformance/format.test.ts`) refuses a bypass; its allowlist holds only the
named exceptions (AI USD formatters, UI kit calendar/chart, `supportedLocalesOf`, e2e oracles).
Never-ending allowlist lines carry the review date 2027-04-30 (renewed with their reason or
removed then). The formatter rides a page's first download only where that page draws a date or a
number; `legalDate`/`legalMoment` live in `src/features/legal/legal-dates.ts`, apart from the
gate rules every page loads. LF-E1 (`e2e/locale-format.spec.ts`) proves an Amharic account's
full month on My listings.

## Reader and fixed ordering (Foundations L-2 Part A)

`reader-locale.ts` holds `collatorFor` (base sensitivity, numeric order), `formatCountryName`
(unknown or malformed region codes stay codes), and `compareCodes` (code-point order).
The reader helpers resolve their locale through `formatLocale`. This single shared module avoids
per-chunk overhead on the shell. Fixed server-name order uses `name-collator.ts` on
`FIXED_ORDER_LOCALE`; non-Latin database parity remains a roadmap follow-up. The shell market
name tie-break uses `compareCodes` as specifically ruled in L-2b. CF-FMT-1 guards the homes;
CF-FMT-2 plants DisplayNames, Collator and localeCompare bypasses. Only the language autonym
and locale-independent CutText grapheme counting have the added reviewed exceptions.

## INC-990 — base-first page heads (L-2d-2)

`pageHead` resolves first-byte English keys from en-base; member/admin fallbacks remain in their own route chunks, never imported into the base. The provider loads `page-head-client` through `loadOnce` only when the applied catalogue is non-base (or it was already loaded); its one observer re-titles committed head changes without invalidating loaders. Failed download reports through the shell notice. Data attributes carry keys and loader-owned names, never a request; user ad descriptions stay unchanged. The server, hydration and body remain base-first (INC-872); applied catalogue messages alone update title, description and their Open Graph counterparts.

## The build's own text beats a copy (INC-1023, turns D1 and D2)

The database bundle arrives in two parts, `get_ui_bundle_parts(lang)` → `{ written, copied }`: a row is written when a person or machine translation wrote it (a 'save' or 'machine' revision, `ui_text_written`), otherwise copied (a sync or an approval alone). The provider merges them through `overlayBundle(base, parts, shipped)` (src/i18n/bundle.ts) only: a written row always wins; a copied row applies only where the build ships no text for that key; a language the build does not ship shows its copied rows. A flat or malformed answer keeps the compiled text (D3). The route `/api/i18n/:lang` serves the parts; its ETag carries the shape (`"parts1.<lang>.<version>"`), so a cached flat answer from before is never read as the new shape. The console's read joins the two parts (written over copied).

The console's **Sync keys** is still needed to create keys for translators and for the approval count; it is no longer needed for the live site to show a new build's text. Its texts arrive on the click through `shippedCatalogues()` (turn P-1c (d)), never in the page's first download.

## Messages with values (L11a)

- **`fill`** (src/lib/fill.ts, no imports) is the one filler: it replaces every occurrence of each `{name}` by its value as written (`String(value)`); it returns plain text, never markup. src/lib/refusal.ts re-exports it for its present callers.
- **`tv(key, values)`** sits beside `t` on the provider's value. A key has forms when `<key>.one` exists in English; `Intl.PluralRules(locale).select(values.count)` names the form, read from the reader's own text, else its own `.other`, English only when the reader's text lacks both. `locale` is `formatLocale(language)`. Each number value is formatted in the reader's language by `formatNumber` (src/lib/format.ts, the one number formatter, CF-FMT-1) before `fill` fills the text. A key with forms and no number `count`, a placeholder with no value, or a value the text does not name throws in tests and development; in production the placeholder is drawn as written.
- **The forms rule.** A message whose words change with a number is written as `<key>.one` and `<key>.other` (a new language brings its forms as keys, never code); never a bracketed plural (`place(s)`). A message that carries several counts names them as labels (`Cities: {used} · Regions: {regions}`) under a `.counts` key.
- **The census of filled messages** (src/i18n/message-values.census.test.ts): a hand-fill (`.replace` / `.replaceAll` / `.split` of a `{name}` placeholder, or `fill(t(…))`) outside `fill` and `fillRefusal` must sit in a file listed in src/i18n/message-values-allowlist.txt (stale and expired lines fail); no bracketed plural in English or Amharic; every `.one` has its `.other`, Amharic holds every English form key, and a key's forms hold the same placeholders.
- **Every message with a value goes through `tv` (L11b).** No hand-fill is allowed: message-values-allowlist.txt holds no allowance but the server's page head (src/lib/page-head.ts), which rides the shared shell and moves onto the filler in its own lane. A number that is a quantity is passed as a number, so `tv` draws it in the reader's language; a number that is a label (a version, a page or step number, a year, an id or a code) is passed as text; a value already drawn by a formatter (money, a date) stays its text. A regular expression's Unicode property or code point (`\p{M}`, `\u{…}`) is no placeholder. A module that is not a component takes the words whole as `Translate` (src/i18n/read-with-values.ts: `t` and `tv`; `useI18n()` satisfies it), never two loose functions; the browser's re-title (src/lib/page-head-client.ts) takes `Translate`.
- **The one stand-in for the hook in tests** (src/test/i18n-stand-in.ts, `i18nStandIn(catalogue?, language?)`): a test spreads it into its `useI18n` stand-in and adds the fields its screen reads. With a catalogue (a locale object or a reader), `t` reads it and `tv` goes through the real `readWithValues`; with none, both answer the key itself (a key holds no placeholder, so the reader is not called). A **mark** is an answer that holds its own key (the key itself, `T(<key>)`, `<key>:{name}`): it proves a word was read and is no catalogue text, so it is never a form and never judged, and `tv` fills it as written. Its census, src/test/i18n-stand-in.census.test.ts (ISC-1 to ISC-3), refuses a hand-made `tv` in any test file.
- **A family's values (`offered`).** Where the key is chosen at run time (a status, a refusal's code, one of two texts), the caller passes `offered({…})`, the whole set the family's messages name; the reader fills what the text names and an unnamed offered value is no error, while a placeholder with no value still throws. A literal key never takes `offered`. Rule (f) of the census (MVC-9, MVC-10) judges every `tv` call from the syntax tree.
- **A count message's shape (L11c).** Every form of a message with forms names `{count}`, the number that picks the form, and the plain key leaves both catalogues once its forms land; rule (g) of the census (MVC-11) judges both languages, with its planted proofs.
- **`around(tv, key, name, values?)`** gives the text before and after `{name}`, read and filled by `tv`, so a screen draws an element (a key shown as code) between the halves and never splits a message by hand.
- **The logical-directions census** (src/test/logical-directions.census.test.ts): every class string under src/ is read, variant prefixes stripped, and a physical-direction utility (one-sided margin, padding, border or radius, left/right inset or text alignment, float, clear) is refused unless src/test/logical-directions-allowlist.txt names its file and class.
