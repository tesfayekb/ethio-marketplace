# L11c — count forms: plan (base lovable/next ed3b2c110)

Branch `lovable/next`, head `ed3b2c110`, no difference from the base. CI: dev `ed3b2c1` CANCELLED (lanes skipped; its code tree was already proven by run 47192997051's predecessor 47159254082, `fad4a7c` SUCCESS). The lovable/next lane's last completed run is `fad4a7c` SUCCESS. Nothing is red.

## Conformance guard
MVC-3 (`formFaults`) proves every `.one` has its `.other` and Amharic holds both, with the same placeholders. It does NOT prove that a form names `{count}`, or that the plain stem left both catalogues. Proposed: **MVC-11** (grep-checked free: only MVC-1..10 exist). A form key's text names `{count}`, and no `<stem>` sits beside `<stem>.one` in either language. Planted proofs: a form without `{count}`, and a stem left beside its forms, both fail. The right shape passes.

## 1. Readers of list A under src/ (tests left out)
Command: `rg -n -g '!*.test.*' -g '!src/i18n/locales/**' -e "\"(<51 stems>)\"" src`. 38 hits. Classes: N = `tv`, the number is always a number; S = `tv`, the number is passed as **text** (it throws in dev on a form key, and production then always draws `.other`); X = the number may be absent; M = the key is built or picked from a map.

| hit | class | note |
|---|---|---|
| category-dialogs.tsx:189 positionCount `n: siblings.length` | N | rename to count |
| category-dialogs.tsx:717 reassignCount | N | |
| attribute-option-rows.tsx:221 blankRows | N | |
| attribute-dialogs.tsx:593 removedHolders | N | |
| attribute-dialogs.tsx:700 blastRadius | N | |
| attribute-dialogs.tsx:1146 remove.holders `holders.data ?? 0` | N | drawn only when > 0 (line 1144), so the `?? 0` is never reached |
| attributes-page.tsx:398 usage.count | N | |
| country-verb-dialogs.tsx:113 scopedHint | N | |
| ai-spend-days.tsx:50 days.hint, :92 days.empty `days: SPEND_DAYS` | N | rename |
| ai-calls.tsx:147 days.empty `days: "90"` | **S** | becomes the number 90 (a quantity) |
| step-specifications.tsx:1850 lengthHint | N | guarded by `maxLength !== null` |
| my-listings-page.tsx:668 bulk.title | N | |
| my-listing.ts:531 ACTION_KEY.renew, :615 BULK_BODY_KEY.renew | M | item 2 |
| step-review.tsx:802 staysUpDays, :835 lifetimeCapHint | N | guarded by `expiryDays === null` |
| my-listing-page.tsx:628 soldSeenDays `soldDays ?? 0` | N/X | `soldSeen` arises only from `visibilityOf(…, soldDays ?? SOLD_SHOWN_DAYS)`, and a null soldDays on a sold ad yields `seen = null` (lines 410–413). The `?? 0` is reachable only for a non-sold row. Proposal: pass `soldDays ?? SOLD_SHOWN_DAYS`, the same number the line was chosen with, never a zero |
| ai-page.tsx:191 calls.characters `countText(row.monthUnits)` | **S** | pass `row.monthUnits` (a number). `tv` formats it with `formatNumber`; `countText` uses its own `Intl` formatter (question 4) |
| promote-sheet.tsx:231 promote.days `formatNumber(row.days, …)` | **S** | pass `row.days`; null is already branched |
| step-photos.tsx:1048 photos.helper `max: MAX_PHOTOS` | N | rename |
| step-details.tsx:470 assist.exhausted `max: ASSIST_TRIES` | N | rename |
| audit-page.tsx:187 chart.bar | N | |
| legal-version-view.tsx:538 export.done | N | drawn when `exported !== null` |
| role-detail.tsx:224 members.count `n:` | N | rename |
| listing-detail.tsx:750, 775, 781, 789, 797, 997, 1003 | N | the seven ad counts |
| legal-publish-dialog.tsx:79 materialHelp `days: noticeDays` | N | rename |
| legal-page.tsx:435 review.help `months: review_months ?? ""` | **X** | an empty value while the settings load. Proposed branch: draw the existing first sentence alone until the number is known. That needs a new key, `admin.legal.review.helpNoDue`, "Record that you read this document and it needs no change." (question 3) |
| approve-bar.tsx:157/158 two bodies, picked by `isEntity`, `offered({count})` | M | both become forms; the pick is typed `FormKey` |
| ai-bulk-bar.tsx:345 ai.confirmBody | N | |
| filter-chips.tsx:147 showResults `n: resultCount` | N | guarded by `undefined`; rename |
| import-dialog.tsx:633/650/679/685 `key("holders"/"ignoredColumn"/"applied"/"undone")` | M | see item 3 |
| legal-facts-card.tsx:103 `` `admin.legal.facts.${type}` `` offered `{min, max}` | M | see item 3 |

Sites that change from text to a number: ai-calls.tsx:147, ai-page.tsx:191, promote-sheet.tsx:231.

## 2. The renew design
- **Typing.** `ACTION_KEY: Record<ListingAction, MessageKey | FormKey>` would let a form key reach `t`. Proposal: one map, typed by the action, `ACTION_KEY = {…, renew: "myListings.action.renew"} as const satisfies { [A in ListingAction]: A extends "renew" ? FormKey : MessageKey }`. `actionKey` gets two overloads: `actionKey("renew", word): FormKey`, and `actionKey(Exclude<ListingAction,"renew">, word): MessageKey`. `bulkLabelKey` and `BULK_BODY_KEY` take the same shape (`renew` → `FormKey`). `t` takes only `MessageKey`, so a form key reaching `t` is a type error. The five callers already branch on `action === "renew"` before `tv` (my-listing-page.tsx:531–533; my-listings-page.tsx:392–394, 675–681, 689–691, 837–838), so the narrowing follows their existing branch.
- **Absent days, today.** `renewDays` is null when the read carries no days (`my-listings.ts:95/224`; `ad.renewDays` likewise). All four sites pass `""`, so the button reads "Renew for  days" (two spaces), and the bulk body reads "Each one is live again for  days.".
- **Branch.** When the days are null: the button draws `t("myListings.action.renewNoDays")` = **"Renew"**, and the bulk confirm draws `t("myListings.bulk.renewBodyNoDays")` = **"Each one is live again."** (question 2: one key or two). Both are new keys in en-member, and Amharic comes from you.

## 3. List A stems with no literal reader
Command: each stem checked against the item-1 hits. 14 stems:
- Built by `key(suffix)` from the `keyPrefix` prop (import-dialog.tsx:206): `admin.{attributes,categories,locations}.import.{applied,ignoredColumn,undone}`, `admin.attributes.import.holders`. The prefix callers are location-import-dialog.tsx:103, attributes import-dialog.tsx:155, category-import-dialog.tsx:75 and country-import-dialog.tsx:67. `key()` returns `MessageKey`. Proposal: a second builder, `formKey(suffix: "applied"|"undone"|"ignoredColumn"|"holders"): FormKey`, used at :633/:650/:679/:685. Each prefix must then hold all four forms. `admin.locations.import.holders` and `admin.categories.import.holders` do not exist (holders are attributes only). That needs the type `keyPrefix` to be a union with holders limited to attributes, or the two forms added (question 5).
- Built by `` `admin.legal.facts.${fieldError.type}` `` (legal-facts-card.tsx:106): `admin.legal.facts.shorterThanClaims`, with `min` from facts-validation.ts:66. It is a family with `required/badEmail/badPhone/range/tooLong`, offered `{min, max}`. Proposal: branch `shorterThanClaims` out of the template to `tv("admin.legal.facts.shorterThanClaims", { count: fieldError.min })`; the others stay on the family.
- **Unread anywhere** (rg over src, e2e and scripts: no hit): `admin.users.total`, `post.photos.addHint`, `post.price.expiryHint`. These are removed from en/am with their Amharic, not given forms (question 1).

## 4. The five refusals of list B
All are filled by `refusalText` (refusal.ts:312) → `fillRefusal` (refusal.ts:90), from the tail `…:<n>`.
- `admin.categories.error.delete_has_listings`, `delete_has_children`: category-refusals.ts:56–57 (`deleteHasListings`, `deleteHasChildren`).
- `admin.attributes.error.deleteHasLinks`: attribute-refusals.ts:28. A tail of digits is caught first by attribute-dialogs.tsx:644, which draws `blastRadius` (list A) instead.
- `admin.attributes.error.mergeHasHolders`: attribute-refusals.ts:38.
- `admin.attributes.error.inUse`: **no reader** in src, e2e, scripts or supabase, and not in door-codes.generated.ts. Proposed: removed rather than reworded (question 1).

## 5. Tests that read a key of list A or B
Command: `rg -n -g '*.test.*' -e "(<64 keys>)\b" src scripts` → 23 hits; `rg -n -e "(…)" e2e` → 13 hits; none under `e2e/helpers/`.

Unit:
- refusal.test.ts:33/42/102/105, refusal-tail.test.ts:18–19 and category-refusals.test.tsx:36–54 use their own stand-in text and the key as data. They are unchanged. Their own catalogue line is a stand-in, not the catalogue.
- attribute-refusals.test.tsx:37/47 map the code to the key: unchanged.
- my-listing.test.ts:313 bulk.title as a key: it reads the stem, a `FormKey`, so the type is updated.
- attributes-page-states.test.tsx:198 coverage.tooltip `.replace` chain → `fill(en[...], {count:1,total:2})` of the new neutral line.
- ai-spend-days.test.tsx:50/75 key echo via stand-in: days.total unchanged; days.empty reads the stem (stand-in answers the key).
- ai-spend-days-states.test.tsx:70 days.total → new line; :93 days.empty → `fill(en["admin.ai.days.empty.other"], {count:"30"})`.
- ai-calls-states.test.tsx:140 → `.other` with 90.
- strings-page-states.test.tsx:147 ai.confirmBody count 2 → `.other`.
- ai-page.test.tsx:130 characters: a key echo; it now reads a number value.
- filter-chips.test.tsx:69 showResults key echo: unchanged text, values renamed.
- legal-page-states.test.tsx:139 shorterThanClaims min 24 → `.other` `{count}`.
- Each of the `.replace(` lines above is a test hand-fill, which the census skips. They move to `fill(en[...], {...})`, the form chosen by the number.

e2e (spec files, in scope):
- admin-attributes-safety.spec.ts:185/215/357 count 1 → `.one`; :316 mergeHasHolders → the neutral line.
- ad-page.spec.ts:278 views 2 → `.other`, shares 0 → `.other` (English plural for 0), saves → by its number; :718 shared 2, :724 shares 2 → `.other`.
- admin-categories-home.spec.ts:110/225 `fill(en[…], 1)` (a bare number as values — written as today; the neutral line still holds `{count}`).
- admin-categories-console.spec.ts:400 reassignCount "1" → `.one`.
- my-listings-ad.spec.ts:541 renew `{days}` → `.one`/`.other` by `days`, `{count}`; :810 soldSeenDays → by its days, `{count}`.
- my-listings-page.spec.ts:807 bulk.title 2 → `.other`.

## 6. The words (written by script from the catalogue; placeholders checked: no fault)
| # | key | English today | `.one` | `.other` |
|---|---|---|---|---|
| A1 | `adPage.counts.contacts` | {count} contacts | {count} contact | {count} contacts |
| A2 | `adPage.counts.saves` | {count} saves | {count} save | {count} saves |
| A3 | `adPage.counts.seen` | Seen {count} times | Seen {count} time | Seen {count} times |
| A4 | `adPage.counts.shared` | Shared {count} times | Shared {count} time | Shared {count} times |
| A5 | `adPage.counts.shares` | {count} shares | {count} share | {count} shares |
| A6 | `admin.ai.calls.characters` | {count} characters this month | {count} character this month | {count} characters this month |
| A7 | `admin.ai.days.empty` | No AI calls in the last {days} days. | No AI calls in the last {count} day. | No AI calls in the last {count} days. |
| A8 | `admin.ai.days.hint` | The last {days} days (UTC), counted by our server: each call at its feature's price, the same count the month's spend and the budgets use. The provider's own bill is the final figure. | The last {count} day (UTC), counted by our server: each call at its feature's price, the same count the month's spend and the budgets use. The provider's own bill is the final figure. | The last {count} days (UTC), counted by our server: each call at its feature's price, the same count the month's spend and the budgets use. The provider's own bill is the final figure. |
| A9 | `admin.attributes.delete.blastRadius` | {count} categories still use this attribute. | {count} category still uses this attribute. | {count} categories still use this attribute. |
| A10 | `admin.attributes.edit.removedHolders` | {count} listings hold an answer this change removes. To keep its words on those listings, untick “Offered when posting” instead of removing the option. | {count} listing holds an answer this change removes. To keep its words on that listing, untick “Offered when posting” instead of removing the option. | {count} listings hold an answer this change removes. To keep its words on those listings, untick “Offered when posting” instead of removing the option. |
| A11 | `admin.attributes.import.applied` | Import applied — {count} changes written | Import applied — {count} change written | Import applied — {count} changes written |
| A12 | `admin.attributes.import.holders` | Held by {count} listings | Held by {count} listing | Held by {count} listings |
| A13 | `admin.attributes.import.ignoredColumn` | {column} — {count} rows not applied | {column} — {count} row not applied | {column} — {count} rows not applied |
| A14 | `admin.attributes.import.undone` | {count} rows were restored. | {count} row was restored. | {count} rows were restored. |
| A15 | `admin.attributes.options.blankRows` | {count} options have no value — fill or remove them | {count} option has no value — fill or remove it | {count} options have no value — fill or remove them |
| A16 | `admin.attributes.remove.holders` | {count} listings there hold an answer to it. They will stop showing it; no seller is blocked. | {count} listing there holds an answer to it. It will stop showing it; no seller is blocked. | {count} listings there hold an answer to it. They will stop showing it; no seller is blocked. |
| A17 | `admin.attributes.usage.count` | Used by {count} categories | Used by {count} category | Used by {count} categories |
| A18 | `admin.audit.chart.bar` | {date}: {count} events | {date}: {count} event | {date}: {count} events |
| A19 | `admin.categories.create.positionCount` | {n} subcategories in {parent} | {count} subcategory in {parent} | {count} subcategories in {parent} |
| A20 | `admin.categories.import.applied` | Import applied — {count} changes written | Import applied — {count} change written | Import applied — {count} changes written |
| A21 | `admin.categories.import.ignoredColumn` | {column} — {count} rows not applied | {column} — {count} row not applied | {column} — {count} rows not applied |
| A22 | `admin.categories.import.undone` | {count} categories were restored. | {count} category was restored. | {count} categories were restored. |
| A23 | `admin.categories.retire.reassignCount` | Move {count} listings to | Move {count} listing to | Move {count} listings to |
| A24 | `admin.countries.close.scopedHint` | {count} role grants are scoped to this market. Closing it hides the market and keeps every grant. | {count} role grant is scoped to this market. Closing it hides the market and keeps the grant. | {count} role grants are scoped to this market. Closing it hides the market and keeps every grant. |
| A25 | `admin.legal.export.done` | Exported {count} acceptances. | Exported {count} acceptance. | Exported {count} acceptances. |
| A26 | `admin.legal.facts.shorterThanClaims` | At least the claims limit: {min} months. | At least the claims limit: {count} month. | At least the claims limit: {count} months. |
| A27 | `admin.legal.publish.materialHelp` | It changes a right or a duty. Everyone is asked to accept it again; it takes effect no sooner than {days} days from now. | It changes a right or a duty. Everyone is asked to accept it again; it takes effect no sooner than {count} day from now. | It changes a right or a duty. Everyone is asked to accept it again; it takes effect no sooner than {count} days from now. |
| A28 | `admin.legal.review.help` | Record that you read this document and it needs no change. The next review falls due {months} months from today. | Record that you read this document and it needs no change. The next review falls due {count} month from today. | Record that you read this document and it needs no change. The next review falls due {count} months from today. |
| A29 | `admin.locations.import.applied` | Import applied — {count} changes written | Import applied — {count} change written | Import applied — {count} changes written |
| A30 | `admin.locations.import.ignoredColumn` | {column} — {count} rows not applied | {column} — {count} row not applied | {column} — {count} rows not applied |
| A31 | `admin.locations.import.undone` | {count} rows were restored. | {count} row was restored. | {count} rows were restored. |
| A32 | `admin.roles.members.count` | {n} members hold this role | {count} member holds this role | {count} members hold this role |
| A33 | `admin.translations.ai.confirmBody` | {count} strings will be sent for machine translation. Results land as provisional machine translations and still need approval before they ship. | {count} string will be sent for machine translation. The result lands as a provisional machine translation and still needs approval before it ships. | {count} strings will be sent for machine translation. Results land as provisional machine translations and still need approval before they ship. |
| A34 | `admin.translations.approve.confirmBody` | {count} reviewed strings will be approved. Unreviewed machine text will become live for this language. Flagged strings are skipped. | {count} reviewed string will be approved. Unreviewed machine text will become live for this language. Flagged strings are skipped. | {count} reviewed strings will be approved. Unreviewed machine text will become live for this language. Flagged strings are skipped. |
| A35 | `admin.translations.approve.entityConfirmBody` | {count} content names will go live for this language. | {count} content name will go live for this language. | {count} content names will go live for this language. |
| A36 | `admin.users.total` | {n} users | {count} user | {count} users |
| A37 | `feed.views` | {count} views | {count} view | {count} views |
| A38 | `myListings.action.renew` | Renew for {days} days | Renew for {count} day | Renew for {count} days |
| A39 | `myListings.ad.soldSeenDays` | Buyers see it marked {word} for {days} days, and can't contact you. | Buyers see it marked {word} for {count} day, and can't contact you. | Buyers see it marked {word} for {count} days, and can't contact you. |
| A40 | `myListings.bulk.renewBody` | Each one is live again for {days} days. | Each one is live again for {count} day. | Each one is live again for {count} days. |
| A41 | `myListings.bulk.title` | {count} ads selected | {count} ad selected | {count} ads selected |
| A42 | `myListings.promote.days` | {count} days | {count} day | {count} days |
| A43 | `post.assist.exhausted` | You have used all {max} writing tries for this listing. | You have used your {count} writing try for this listing. | You have used all {count} writing tries for this listing. |
| A44 | `post.photos.addHint` | Up to {max} photos. The first one is the cover. | Up to {count} photo. It is the cover. | Up to {count} photos. The first one is the cover. |
| A45 | `post.photos.helper` | Up to {max} photos · JPG, PNG or WebP · at least 480 px wide | Up to {count} photo · JPG, PNG or WebP · at least 480 px wide | Up to {count} photos · JPG, PNG or WebP · at least 480 px wide |
| A46 | `post.price.expiryHint` | Leave it empty to use the normal window. At most {days} days from today. | Leave it empty to use the normal window. At most {count} day from today. | Leave it empty to use the normal window. At most {count} days from today. |
| A47 | `post.review.channels` | {count} ways to reach you | {count} way to reach you | {count} ways to reach you |
| A48 | `post.review.lifetimeCapHint` | Ads in this category run for at most {days} days. | Ads in this category run for at most {count} day. | Ads in this category run for at most {count} days. |
| A49 | `post.review.staysUpDays` | Stays up for {days} days. You can renew it. | Stays up for {count} day. You can renew it. | Stays up for {count} days. You can renew it. |
| A50 | `post.specs.lengthHint` | Up to {max} characters. | Up to {count} character. | Up to {count} characters. |
| A51 | `prim.table.showResults` | Show {n} results | Show {count} result | Show {count} results |

| # | key | English today | one neutral line |
|---|---|---|---|
| B1 | `admin.ai.days.total` | Last {days} days: {spend} for {calls} calls | Days: {days} · Calls: {calls} · Spend: {spend} |
| B2 | `admin.listings.history.more` | The latest {shown} of {total} changes. | Changes shown: {shown} of {total}, newest first. |
| B3 | `admin.translations.publicGate` | {remaining} of {total} keys still need approval | Awaiting approval: {remaining} of {total} keys |
| B4 | `admin.translations.data.coverage` | {approved} of {total} content names approved. | Content names approved: {approved} of {total}. |
| B5 | `admin.attributes.coverage.tooltip` | {count} of {total} options have an Amharic label | Options with an Amharic label: {count} of {total} |
| B6 | `admin.attributes.merge.confirm` | {n} links move to {target}; {m} definitions removed. | Links moving to {target}: {n}. Definitions removed: {m}. |
| B7 | `admin.legal.count` | {count} of {max} characters | Characters: {count} of {max} |
| B8 | `post.assist.triesLeft` | {left} of {max} tries left | Tries left: {left} of {max} |
| B9 | `admin.categories.error.delete_has_listings` | {count} listings are in this category. Move them before deleting it. | Listings in this category: {count}. Move them before deleting it. |
| B10 | `admin.categories.error.delete_has_children` | {count} categories sit under this one. Move or delete them first. | Categories under this one: {count}. Move or delete them first. |
| B11 | `admin.attributes.error.mergeHasHolders` | {count} listings hold an answer to an attribute being merged away. Merging is refused while they do. | Listings holding an answer to an attribute being merged away: {count}. Merging is refused while any do. |
| B12 | `admin.attributes.error.deleteHasLinks` | {count} categories still use this attribute. Unlink it everywhere first. | Categories still using this attribute: {count}. Unlink it everywhere first. |
| B13 | `admin.attributes.error.inUse` | {count} categories still use this attribute. Unlink it everywhere first. | Categories still using this attribute: {count}. Unlink it everywhere first. |



## 7. Pages at the base (own build, `node scripts/check-bundle-size.mjs`)
Bundle budget OK; entry JS 210.2/211 KiB, CSS 22.2/24. Every page is within 1.6 KiB of its ceiling (e.g. `/` 229.7/231, `/admin/categories` 368.1/369, `/my-listings` 317.3/318, `/post` 410.6/413). Only the words grow: each new form is a catalogue line in its layer (base: adPage, feed, post, prim; member: myListings; admin: admin.*). The first download grows by the base layer's added lines on every public page, and by the member and admin lines on their routes. Pages within 1 KiB (`/`, `/$name`, `/c/$slug`, `/admin/categories`, `/my-listings`, entry 0.8 KiB) are at risk; the end-of-turn measurement decides.

## Questions
1. Remove the four unread keys (`admin.users.total`, `post.photos.addHint`, `post.price.expiryHint`, `admin.attributes.error.inUse`) with their Amharic, instead of adding forms or rewording?
2. Renew with no days: two new keys (`myListings.action.renewNoDays` "Renew", `myListings.bulk.renewBodyNoDays` "Each one is live again."), or one?
3. Legal review help with no months: the new key `admin.legal.review.helpNoDue`, or draw nothing until the settings load?
4. `admin.ai.calls.characters`: is `formatNumber` acceptable in place of `countText`'s formatter (the digits may differ in grouping)?
5. Import `holders` exists only under attributes: type the prefix so `holders` is attributes-only, or add forms for categories and locations as well?
6. The `.one` wording where the English sentence changes beyond the noun (A16 remove.holders "It will stop showing it", A24 scopedHint "keeps the grant", A33 ai.confirmBody, A43 assist.exhausted "your {count} writing try", A44 addHint): these are subject to your words.
