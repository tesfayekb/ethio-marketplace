# LWM part 3 — the language menu follows the market; the site's text names no country

CI: last completed run on lovable/next is `38dffca5f` — SUCCESS (run 51176005555), no failed guard or browser job. Branch `lovable/next` (sandbox `edit/ast-CG3R5GPK`), head `de4b60884`, no diff against the base. Nothing is changed by this plan.

## Returns to you first (server, not mine)

1. `admin_list_languages` does not answer `country_codes` (types.ts :7148–7164; the reader's body in 20261206020400). The roster cannot show a language's countries, and the editor cannot open on them. It matters more than display: `admin_upsert_language` REPLACES `country_codes` with what it is sent (20261209050600 :393–397), so an editor that cannot read the stored list would wipe it on save, against "a console save never drops a field it does not show". A direct read of the `languages` table from the page would be a new database call (E2). Item 1.4 waits for Cursor's reader to carry the column; items 1.1–1.3 and item 2 do not.
2. `ensurePseudoLanguage` (translations-service.ts :1493) upserts the pseudo language without countries on every run, so it resets them to none. Harmless today; reported (K2), not touched.
3. e2e/page-head.spec.ts reads `en["head.home.title"]` and `am["head.home.title"]` on ten lines. Retiring the key breaks that file's typecheck; e2e is Cursor's. It must move in the same pull request, or the key stays until it does.

## Item 1 — the menu

The one function, new module `src/i18n/menu-languages.ts`:

```text
menuLanguages(
  languages: readonly PublicLanguage[],
  country: string | null,
  inUse: string,
): PublicLanguage[]
```

- Keeps a row when its `country_codes` is empty or absent, or holds `country`, or its code is `inUse`; `country === null` keeps all. Returns a new list in (sort, code) order by `compareCodes`; the sort leaves language-switcher.tsx. Codes compared exactly: the door stores them upper-case and the markets carry them upper-case.
- A row whose `country_codes` is not a list (an old answer, a test's stand-in) counts as no country, never a throw.
- Imports: the `PublicLanguage` type and `compareCodes` only.

Files:
- `src/i18n/provider.tsx`: the select gains `country_codes`; `PublicLanguage` gains `country_codes: string[]`; the seed row gets `[]`. `isPublic` and every other reader untouched. `src/routes/__root.tsx` :211's own read (`code,rtl`) is not touched.
- `src/components/language-switcher.tsx`: reads `locationCountry` from `useShell()` (the header draws it inside the shell; app-header.tsx unchanged) and maps `menuLanguages(publicLanguages, locationCountry, language)`. Test ids unchanged.
- `src/i18n/menu-languages.test.ts` (new): ML-1 no country on record → offered; ML-2 country matches; ML-3 other country → not offered; ML-4 `country` null → all; ML-5 the language in use stays whatever its countries; ML-6 order (sort, code), input not mutated; ML-7 a missing or non-list field counts as none; ML-8 today's data (all empty) returns today's rows in today's order.
- `src/i18n/menu-languages.census.test.ts` (new, K3): the switcher's rows come only from `menuLanguages(` (no `.map`/`.filter`/`.sort` on `publicLanguages` there); no other non-test file under src reads `country_codes` of a public language or filters `publicLanguages`; planted bad cases fail.
- The three switcher tests: fixtures gain the field and a shell stand-in; new cases: a country narrows the rows, the checked language stays, no country shows all. Row S6a.3 widens, or new rows by your ruling.

A fact to rule: the shell's `locationCountry` is `locationCountry ?? initialCountry` (app-shell.tsx :245, :955). After "every area" it falls back to the edge's guess, so with a guess it is not null. The menu would follow the guess. Say if "no country decided" must mean the cleared pick instead; that needs a value the context does not carry today.

Readers of `publicLanguages`, all unchanged (they read the whole list): provider `isPublic` and the rtl read; `src/i18n/language-name.ts` :19; `src/routes/settings.tsx` :472; `src/features/admin-countries/country-market-part.tsx` :63 (a market's language options: whole list, right); the `__ethioPublicLanguages` codes read by e2e/helpers/ui.ts :1609. Unit stand-ins with `publicLanguages: []` (about 40 files) draw no menu.

Browser tests that read the menu's rows: e2e/shell.spec.ts (:305–371, :2489, :3299–3476), sage-cards :307, one-line-slots :39, one-line-slots-admin :42, admin-translations-governance :91 and :817, press :171, choice-lists, overlays, helpers/ui.ts :1436 and :1584, helpers/account-language.ts. Every language they meet has no country (the live four, and scratch languages added with an empty list), so each reads the same rows as today.

### Item 1.4 — the staff control (after point 1 above)

Files: `languages-page.tsx` (1199 lines; the editor goes in a new file `language-countries-dialog.tsx`), `translations-service.ts` (`LanguageRow.countryCodes`, mapped in `listLanguages`), `use-translations.ts` only if the save needs its own invalidation, their tests, `en-admin.ts`, `en-guide.ts`.

What a person meets, for your rows:
1. Roster column "Countries" (`key: "countries"`, hideable in Columns): country names in the reader's language joined by the list formatter, a code with no country row shown as its code; "All countries" when none.
2. Three-dots item "Change countries" on each row, drawn only where `mayCall({ door: "admin_upsert_language", act: "update" })`. The edit icon stays Open strings (C8). The base row has no actions today: rule whether the base language may take countries (I propose not: it is every market's fallback).
3. Dialog (Dialog anatomy, `lang-countries-dialog`): title with the language's name; the same multi-select `FieldSelect` as Add, with its loading, failed-read and Retry states; the hint; Save and Cancel in the footer.
4. Save sends the row's own code, names and direction with the new list. Answers: saved (dialog closes, section notice, roster re-read); step-up, then its result; cancelled step-up says nothing; refusals through `translationRefusalKey` — `permissionDenied`, `notSignedIn`, `badValue`, `nameRequired`, a failed call with Retry.
5. Guide: one column line.

New English (Amharic from you):

| key | layer file | English |
| --- | --- | --- |
| admin.translations.col.countries | en-admin.ts | Countries |
| admin.translations.countries.all | en-admin.ts | All countries |
| admin.translations.countries.change | en-admin.ts | Change countries |
| admin.translations.countries.title | en-admin.ts | Countries of {language} |
| admin.translations.countries.hint | en-admin.ts | Where a visitor's language menu offers this language. None means everywhere. |
| admin.translations.countries.saved | en-admin.ts | Countries saved. |
| admin.translations.languages.guide.col.countries | en-guide.ts | The countries whose visitors are offered the language in the menu. All countries when none is set. |

Save and Cancel reuse existing keys. Retired: `admin.translations.add.countriesHint` ("Optional. Used to target the language by country."), read only at languages-page.tsx :1175; Add takes the new hint.

## Item 2 — the sentences

1. Home title, two ways, yours to pick:
   - A, no new key: `pageHead("head.site.pattern.title", "head.home.description", "app.tagline")` → "Buy and sell — ethio.com" / the Amharic tagline in the same pattern. The site's name comes second.
   - B, one new base key `head.home.heading` = "ethio.com — Buy and sell", its Amharic assembled by you from the two existing values.
   Site description: `__root.tsx` :379 reads `head.home.description`; no new key.
   Retired: `head.home.title` (readers: src/routes/index.tsx :12, src/lib/page-head.test.ts :14–97, src/i18n/provider-title-mark.test.tsx :29–53, e2e/page-head.spec.ts :56–116) and `head.site.description` (reader: __root.tsx :379). The two src tests move to the new title.
2. `post.refusal.businessEthio` and `admin.countries.field.currencyHint`: your words. Conflict with D5: a changed sentence is a new key, and an approved English row in the database outranks the file. I propose new keys `post.refusal.businessSiteName` (reader: src/features/posting/refusal-text.ts :90) and `admin.countries.field.currencyCodeHint` (reader: country-dialogs.tsx :158, country-dialogs.test.tsx :58), the old ones retired; or rule that the value changes in place.
3. Outside the English test but the same rule, yours: am-base.ts `head.home.title` and `head.site.description` name Ethiopia, am-admin.ts :2065 gives ETB, am-base.ts :625 is unchanged by your word.

`src/i18n/locales/en-script.test.ts` (new), over every `en-*.ts` layer found by reading the folder (five files, 5,000 values):
- (a) no letter outside Latin. Listed: `language.amharic`, `language.amShort`. A listed key with no finding fails.
- (b) names from the runtime, no typed list: countries from `Intl.DisplayNames` (region) over every two-letter code it answers (280), matched at a word's start so "Ethiopian" is caught; currency codes from `Intl.supportedValuesOf("currency")` (307), whole word; currency names from `Intl.DisplayNames` (currency).

Measured today on the base (a read-only run, no file written): (a) finds those two and `post.refusal.businessEthio`; (b) finds `head.home.title`, `head.site.description`, `admin.attributes.preset.plateEt` by name and `admin.countries.field.currencyHint` by code. So it fails on each of the four sentences; the build turn pastes that red run before they change.

Limits and two more findings, each needing your word:
- `admin.users.legal.consent` and `myLegal.consent` say "storage in the United States": a second and third list line with the reason (where the data is kept), or a token.
- Two-letter country codes as words give 94 hits, almost all "AI", then "US dollars" (the AI budget fields), "GB", "QA", "MM". I propose the test does not match two-letter codes.
- Capitals: Node and the repository hold no list. The nearest source is the time-zone cities of `Intl.supportedValuesOf("timeZone")` (445; it has Addis Ababa, Nairobi, Asmara; it lacks Abuja, Pretoria, Washington); zero hits today. Accept that with its limit said in the test, or name a data file.

## Item 3 — confirmed (K2), none changed

- Currency: src/features/posting/pricing-data.ts :220. Also `"USD"` at src/features/admin-ai/ai-service.ts :311, :317 (the provider's billing).
- The Amharic code written out: src/i18n/entity.ts :62; src/features/posting/attribute-display.ts :127; src/lib/locale.ts :25; src/features/admin-attributes/components/attribute-v2-fields.tsx :96; src/features/legal/legal-reader.ts :91; src/features/admin/legal/legal-version-view.tsx :68, :172, :244; src/features/admin/legal/legal-editor-form.tsx :72, :109, :113, :212; src/i18n/compiled-catalog.ts :89; src/i18n/types.ts :8; and src/components/language-switcher.tsx :18–26 (the two label maps).
- A country code written out: src/features/notices/notice-fixture.ts :43; the dev pages src/routes/dev.primitives.tsx :106, :134 and dev.style.tsx :1131.

## Technical details

- Register: uses rows 19 (strings), 31 (one language per device), 34 (declared language), 18 (DataTable), 104 (Guide), 160 (Field), 161 (refusal reader), 194 (`useMayCall`), 197 (user-facing), 205 (markets). Adds two: "which languages the menu offers" → `menuLanguages` → the census; "the English text is Latin and names no market" → en-script.test.ts.
- First download: `menu-languages.ts` joins the shell's chunk (a few hundred bytes) and the read gains one column; no new chunk or request. Ceiling lines by your text.
- No new dependency, door, argument or test id rename. New test ids: `lang-countries-<code>`, `lang-countries-dialog`, `lang-countries-field`, `lang-countries-save`, `lang-countries-error`.
- Docs: docs/features/user-facing-list.md, and the translations feature file for the roster column.
- Build order: item 2 and items 1.1–1.3 first; item 1.4 when the reader answers the column.
