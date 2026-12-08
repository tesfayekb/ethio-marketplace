# Part E — plan (base lovable/next 252b9d244; no file changed)

Branch: lovable/next (sandbox name edit/ast-WYCNWOGH), head 252b9d244, clean tree.

## E1 — a footer row holds a label of any length
- Premise confirmed: `app-footer.tsx` :83 `li className="-my-2"` around `LINK` (:36, `min-h-11`): rows overlap 16 px, so a wrapped label (am-base.ts :794 "ማስታወቂያዎች ለምን ውድቅ ይደረጋሉ") spills onto the next row and the copyright.
- Change: drop `-my-2`; the row's own box is the label's line box with a 28 px floor (`min-h-7`), and the 44 px tap box is kept by an absolutely placed, centred hit area (`before:` pseudo of the link, 44 px tall, no layout height). One-line rows keep today's 28 px rhythm; a two/three-line row grows by its own lines.
- Tests: FTC-2 in `app-footer-links.test.tsx` (three-line label: row box bottom ≤ next row's top; link hit area ≥ 44 px); FT-1 measures at 360 in English, then `switchLanguage(page, "am")` (`e2e/helpers/ui.ts` :1368, the `language-switcher` → `language-option-am` menu a person uses) and measures again; each bar = header 28 + Σ row heights drawn + padding + copyright, never one fixed number. Today's 360 heights: OPEN, measured in the runs turn before the edit.

## E2 — Ask a person
- Parser (`listing-result.ts` :98–104): appeal object requires `appeal_id` string (uuid shape via src/lib/uuid.ts), `level` ∈ {1,2} (unknown level → malformed), state as today; missing/malformed → null → page's failed read.
- `askPerson(appealId)` beside `sendAppeal` (:196): one `rpc("appeal_to_person",{p_appeal})`, ok `{ok:true, level:2}`; family `ASK_PERSON_REFUSALS` (DoorFamily, doors "appeal_to_person"): notYourAppeal, alreadyAsked, appealNotSettled, appealWindowClosed, notRefused, personDecided, badValue, rateLimited (dial `appeal`, with `when`), generic; each with next step readAgain / editAd / none.
- Box (`appeal-box.tsx`, comment :33): when `result.appeal` exists and `mayAskPerson`, under the state line: one-line help + **Ask a person** → confirm (AlertDialog, as the seller's Sell/Delete confirm in `my-listing-page.tsx` :22–27, :215) → send → `refreshAfterWrite` on ok; refusal drawn through `refusalText` with its next step, box kept. Nothing drawn when false.
- Tests: parser LR-A1…A4 (id present, missing, malformed, level 3); box APB-1…APB-9 (hidden when false; shown; confirm cancel; ok → read again + "asked" state; each refusal word + next step; failed send) at 360/768/1280, presses at 360. Browser SAP-1 in `my-listings-screening.spec.ts` (6 → 7): scratch seller, refused ad, `plantUpheldAnswer` (as SRA-1, `e2e/screening-pipeline.spec.ts` :1338), press, level 2 row read, box says so. Manifest rows for the control and each answer.

## E3 — filters only through the mechanism
- Census run (`rg -n "filters=\{" src/features`): 14 filled; 13 FiltersButton (users-list :281, locations :505, admin-screening :794, my-listings :787, safety log :304, admin-listings :693, audit :378, readings :307, strings :495, countries :422, data-scope :270, ai-calls :152, categories :1148); one not: `errors-page.tsx` :242 (NativeSelects :245 window, :263 kind). Premise holds.
- Change: two `useTableFilters` selects (`multiple:false`), window and kind, bound by `addressValue`/`onAddress` (table-filters.ts :40, :42) to today's `onDays`/`onKind`, page reset on change; FiltersButton `errors-filters` + FilterChips `errors-chips`. Old ids `errors-window`/`errors-kind` move to filter ids inside the panel (Q3).
- Tests: errors-page.test.tsx :141/:143 moved to the panel; e2e/admin-errors.spec.ts :122, :142, :143 and ERB-1 :101 moved. Census `src/components/shell/toolbar-filters.test.ts`: every `<TableToolbar` under src/ (tests excluded) whose `filters=` is not `<FiltersButton` fails; planted-file self-test.

## E4 — unread keys census
- Read-only count today (literal `"key"`/`'key'`/`` `key` `` anywhere in src outside locales and tests): 4,369 English keys, 1,106 with no literal reader. Largest families: admin.attributes.import.reason (57), admin.locations.import.reason (41), roles.perm.action (28), legal.fact (24), roles.perm.resource (23), many `*.guide.col.*`, nav (12). Most are dynamic families; the true unread count is OPEN until the census pairs each family with the code that builds it.
- Census at `scripts/conformance/unread-keys.test.ts` (kit.ts form): keys of en-*.ts; a key is read by a literal or by a declared family `prefix | builder file:line`; residue fails; allowlist `key | reason | until` only if residue exceeds what this part removes (G55). Proof on a planted unread key.

## Turns
1. E1 footer + FTC-2 + FT-1 edit. 2. E2 parser + askPerson + family. 3. E2 box + tests + manifest + words. 4. E3 Errors page + census + spec moves. 5. E4 census + its removals/allowlist. 6. Amharic words. 7. Browser runs (the three commands given, plus SAP-1).
Each turn: write-back from base before checks; touched tests, vitest related, whole scripts, i18n:usage diff, prettier, eslint.

## Questions
1. E1 hit area by pseudo element (no layout height) — accepted, or rows of real 44 px with no overlap (footer grows to ~150 px at 360)?
2. E2 confirm through AlertDialog as Sell/Delete, or the Dialog facade?
3. E3 may the test ids `errors-window`/`errors-kind` become the filters' panel ids (C9 contract), keeping their names?
4. E4 census place: scripts/conformance/ (proposed) or src/i18n/?
5. Ceiling and crawl lines: none expected; you supply if growth shows.

## New strings (member layer, English placeholder in am-member)
- myListings.ask.help — "A person reads your appeal again. You can ask once." (appeal box, under state)
- myListings.ask.open — "Ask a person" (button)
- myListings.ask.confirmTitle — "Ask a person to read it" ; myListings.ask.confirmBody — "A person will decide. This cannot be undone." ; myListings.ask.confirm — "Send to person" ; cancel reuses common.cancel
- myListings.ask.done — "A person will read your appeal."
- myListings.ask.refusal.{notYourAppeal, alreadyAsked, appealNotSettled, appealWindowClosed, notRefused, personDecided, badValue, rateLimited, rateLimitedWhen ({when}), failed} — wording proposed in turn 3, yours to rule.
- myListings.appeal.stateOpen etc. unchanged. E1, E3 (reuse admin.errors.window.label / kind.label as filter labels), E4: no new words.

## K2
- Footer-like link columns: only app-footer.tsx (admin rail and menus are not link columns; to confirm in turn 1).
- Toolbar slot own control: only errors-page.tsx :242.
- Unread keys: the 1,106 above pending family attribution.

## First download
Not measured: a build writes output and this plan turn changes nothing. Proposed: measured from my build at the start of turn 1 for /my-listings/$listingId, /admin/errors and /, against scripts/route-budgets.mjs.

Nothing changed.
