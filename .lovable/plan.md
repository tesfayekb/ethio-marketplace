# L11 — Messages with values, and the logical-directions census

Base read: lovable/next head `df3378f64` (platform write-backs on `a3eee6bcd`; no src/ path differs). Counts re-run: 235 hand-fills in 55 files, as stated. The plan changes nothing; the build follows the ruling.

## Part A — Messages with values

### A1. The one function
- `src/i18n/fill-message.ts` (new, no imports beyond types): `fillMessage(text, values, locale)`.
  - Replaces `{name}` with `String(value)`; a number is drawn by `new Intl.NumberFormat(locale).format(n)`; the result is a plain string drawn by React as text (never markup, no `dangerouslySetInnerHTML`).
  - `locale` is always `formatLocale(language)` (`src/lib/format-locale.ts:9`), passed in by the provider.
- `src/i18n/provider.tsx`: `I18nValue` gains `tv(key, values)` (the "t with values"). For a key with forms it reads `<key>.<rule>` where `rule = new Intl.PluralRules(locale).select(values.count)`, falling back to `<key>.other`; a form missing in the reader's language falls back per D3 (DB ▸ compiled[lang] ▸ compiled.en) for that form, never to raw text. `t` stays as it is.
- Which value picks the form: the value named `count` (messages that today say `{n}` are renamed to `{count}` in their new keys).
- Failure modes (tests, never screens): `src/i18n/fill-message.test.ts` — placeholder without value and value without placeholder throw in tests (dev) and render the English text with the value in prod... decision for ruling: prod draws the text with the unfilled placeholder removed and calls `reportOnDemandFailure`-style log? Proposed: a census test (A4) over every `tv` call site checks keys against values statically, so runtime never meets it; runtime throws only under `import.meta.env.DEV`.
- Note: Amharic's CLDR rule puts 0 and 1 in `one`; the Amharic `.one` text must read right for zero. Tigrinya/Oromo bring their own forms as keys only.
- Tests: `fill-message.test.ts` (en 0/1/2/1000, am 0/1/2, unknown language → en-GB, missing form → `.other`, value as text: `<b>` stays literal); `provider` test for `tv` fallbacks.

### A2. Messages whose words change with the number (English only; Amharic from you)
New keys are `<old key>.v2.one` / `.v2.other` (D5: a new key; old key retired when unread).

base:
- adPage.counts.contacts "{count} contacts" → one "{count} contact" / other "{count} contacts"
- adPage.counts.saves → "{count} save" / "{count} saves"
- adPage.counts.shares → "{count} share" / "{count} shares"
- adPage.counts.seen "Seen {count} times" → "Seen once" / "Seen {count} times"
- adPage.counts.shared → "Shared once" / "Shared {count} times"
- feed.views → "{count} view" / "{count} views"
- post.review.channels → "{count} way to reach you" / "{count} ways to reach you"
- myListings.action.renew "Renew for {days} days" → "Renew for {count} day" / "Renew for {count} days"
- myListings.bulk.renewBody → "…live again for {count} day." / "…for {count} days."
- post.photos.addHint → "Up to {count} photo. The first one is the cover." / "Up to {count} photos. …"
- post…(line 638) "At most {days} days from today." → "At most {count} day from today." / "…{count} days…"

member:
- myListings.bulk.title → "{count} ad selected" / "{count} ads selected"
- myListings.promote.days → "{count} day" / "{count} days"
- post.review.placesCount "{count} place(s)" → "{count} place" / "{count} places"
- post.where.planLine "{used} of {max} cities · {regions} region(s)" → split to a count on regions: "… {count} region" / "… {count} regions" (cities fixed plural: question for ruling, since two counts)
- prim.table.showResults → "Show {count} result" / "Show {count} results"
- post.review.staysUpDays, post.review.lifetimeCapHint, myListings line 109 ({days}) → day/days forms
- post.photos.helper → "Up to {count} photo · …" / "Up to {count} photos · …"
- post.assist.exhausted → "…your {count} writing try…" / "…all {count} writing tries…"; post.assist.triesLeft "{left} of {max} tries left" → count on max: "{left} of {count} try left" / "{left} of {count} tries left"
- post.specs.lengthHint, post.where.detailsTooLong, directionsTooLong → "{count} character" / "{count} characters"

admin:
- admin.users.total → "{count} user" / "{count} users"
- admin.roles.members.count → "{count} member holds this role" / "{count} members hold this role"
- admin.audit.chart.bar → "{date}: {count} event" / "{date}: {count} events"
- admin.ai.calls.characters → "{count} character this month" / "… characters …"
- admin.ai.days.empty, admin.ai.days.total, line 425 ({days}) → day/days (days.total: count on days; "{calls} calls" second count — question)
- admin.listings.move.remove.titleMany / restore.titleMany → "Remove {count} listing?" / "Remove {count} listings?" (same for Restore)
- admin.listings.history.more "The latest {shown} of {total} changes." → count on total: "…of {count} change." / "…of {count} changes."
- admin.screening.confirm.titleApproveMany / titleRejectMany → "Approve {count} ad?" / "Approve {count} ads?" (Reject likewise)
- admin.translations.ai.confirmBody (861), approve.confirmBody (918), entity (928) → "{count} string will…"/"{count} strings will…", "{count} reviewed string…", "{count} content name will go live…"
- admin.categories delete/retire (1005, 1007), attributes (1009, 1011, 1014), import.holders, retire.reassignCount → listing/listings, category/categories, "sits/sit"
- admin.categories.import.undone, attributes/locations import.undone → "{count} category was restored." / "…categories were…"; "{count} row was…" / "{count} rows were…"
- *.import.ignoredColumn (3) → "{column} — {count} row not applied" / "… rows …"; *.import.applied (3) → "{count} change written" / "{count} changes written"
- admin.categories.create.positionCount → "{count} subcategory in {parent}" / "{count} subcategories in {parent}"
- admin.attributes.options.blankRows → "{count} option has no value — fill or remove it" / plural
- admin.attributes.coverage.tooltip → "{count} of {total} option has…" — count on total; question
- admin.attributes.usage.count, delete.blastRadius, 1593/1595 → "Used by {count} category" / "…categories"; "{count} category still uses…" / plural
- admin.attributes.merge.confirm (two counts n, m) → question for ruling
- admin.countries 1933 → "{count} role grant is scoped…" / plural
- admin.legal.count, legal.error.tooLong, legal.import.tooBig → character/characters; legal publish (2245) → day/days; facts.shorterThanClaims → month/months
- admin.translations.ai.bulkAction etc. "({count})" and "Changed: {count}." forms need no word change — they stay single texts.

Not changing (the number stands as a label, no noun): Version {n}, Page {n}, Step {step} of {total}, "{count} of {max}", "Reports: {count}", "Days left: {count}", "{count}/240", "{done} of {total}", "Between {min} and {max}". Full table with exact current English is written into the build's commit beside the keys; the en-guide layer (fourth layer, not in your count) holds none.

### A3. Hand-fills that move now
- Every call site of an A2 key moves to `tv` (about 75 sites in ~30 files; exact list from `rg` at build).
- The remaining ~160 hand-fills (names, dates, codes, non-plural numbers) move in this lane too if the ruling allows, file by file — they are mechanical and the census then needs a short allowlist; proposed: move the number-carrying ones now (all 121 messages' sites, so every number is drawn by `Intl.NumberFormat`), leave name/date-only fills (~110) on the allowlist with `until: L11b`.

### A4. The census
- `src/i18n/fill-message.census.test.ts` (new), via scripts/conformance kit conventions: fails on `.replace("{` / `.replace(/\{` / `.replaceAll("{` applied to a `t(...)` result anywhere under `src/` (non-test); and on a `tv` call whose literal values object does not match the key's placeholders (both languages' forms read).
- Allowlist `src/i18n/fill-message-allowlist.txt`, lines `file:key | reason | until`; stale and expired lines fail.
- Planted proofs: a hand-fill outside the function (fails), an allowlisted one (passes), a stale line (fails), a missing/extra value (fails).
- Paired key census: every `.one` has `.other` in en; every new key exists in am.

### A5. Entry chunk growth (G3)
Not measured this turn (plan mode: no build). Expected: `fill-message.ts` + `tv` in provider, ~0.6 KB min / ~0.3 KB gzip in the entry chunk; no package; the new plural keys land in their own layer chunks (base keys in the entry's base strings chunk, ~+2 KB raw for base's 11 pairs). The build turn reports chunk-by-chunk from `bun run build` + `scripts/check-bundle-size.mjs`; any ceiling change is your line to supply.

### A6. Conflicts and untouchable files
- D2: Amharic for every new key is yours; until it arrives the am files have no forms and the census for paired am keys would fail — the build lands only once you return them (or with an allowlist line per key, your call).
- D5 vs A2: old keys stay until unread, then retire with deletion-free locale edits; the i18n usage maps are regenerated, not committed (INC-1295).
- `src/i18n/provider.tsx` holds `t`; it is inside my scope (not NEVER-listed). The census allowlist path under `src/` is fine; under `scripts/conformance/` it needs your ruling.
- `scripts/route-budgets.mjs` / `check-bundle-size.mjs` lines only by your text.
- Messages with two counts (planLine, merge.confirm, days.total, coverage.tooltip): need a ruling — split into two messages, or count only one.

## Part B — Logical-directions census

- `src/test/logical-directions.census.test.ts` (new): walks `src/**/*.{ts,tsx}` (not tests, not `src/integrations/**`), extracts string literals in `className`, `cn(...)`, `cva(...)` and `Record<…, string>` class maps (the kit's `visitTs`), splits on whitespace, strips variant prefixes (`md:`, `first:`, `[&>x]:`, `!`, `-`), and refuses a token matching:
  `^(m|p|scroll-m|scroll-p)[lr]-|^(left|right)-|^text-(left|right)$|^border-[lr](-|$)|^rounded-([lr]|[tb][lr])(-|$)|^float-(left|right)$|^clear-(left|right)$|^space-x-reverse$`
  Reading only class strings keeps ids like `"ml-dashboard"` (`src/config/panels.ts:85-94`) and comments ("right-aligned", `table-actions.tsx:16`) out.
- Allowlist inside the test (`file | reason | until`):
  - `src/features/posting/photo-editor.tsx` corner map lines 57–60 (my search finds 59 and 60 too: the bottom corners) — a crop corner is a place on the picture, which no language mirrors; until: never (permanent).
  - `src/components/ui/input-otp.tsx:42` — `border-r`, and also `first:border-l`, `first:rounded-l-md`, `last:rounded-r-md` on the same line; unused piece, removal needs a package change (Cursor C-lane); until: that lane.
- Found beyond your search: `src/components/ui/accordion.tsx:25` `text-left` — fix in this lane to `text-start` (one class, C5) if ruled; else an allowlist line.
- Planted proofs: `ml-2`, `md:pr-4`, `first:rounded-l-md`, `-left-1` fail; `ms-2`, `text-start`, an id `"ml-x"` outside a class context pass; a stale allowlist line fails.

## Technical details — files
New: `src/i18n/fill-message.ts`, `src/i18n/fill-message.test.ts`, `src/i18n/fill-message.census.test.ts`, `src/i18n/fill-message-allowlist.txt`, `src/test/logical-directions.census.test.ts`.
Changed: `src/i18n/provider.tsx` (+ its test), en/am base/member/admin locale files, the A3 call-site files, `src/components/ui/accordion.tsx` (if ruled), `docs/features/i18n.md` (H1). Generated maps regenerated, not committed.
