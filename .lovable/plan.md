# L4 — touch size, the form kit's states, names and structure (plan only)

Branch `lovable/next`. The workspace is at `f450a9ed0`. CI's last completed run is 46251683127 on `f450a9e`: SUCCESS (lanes skipped; the code tree was proven by 46250054274 on `5d1128a`).

## Decisions for the ruling (each blocks a part)

1. **Existing test edits (Part B).** Two existing tests read the old roles:
   - `src/features/admin-listings/tier-dialog.test.tsx` :95 and :189 read `aria-pressed`. On a radio they become `aria-checked`.
   - `src/components/shell/filter-select.test.tsx` :204 and :210 use `getByRole("button")` to find the list trigger. That becomes `getByRole("combobox")`.
   Neither assertion is weakened. Do I edit these four lines, or STOP?
2. **Touch-size conflicts with measured geometry (Part A).** These three need an allowance, or the browser test must change (Cursor's):
   - The place notice's Switch and Keep buttons: `location-selector.tsx` :354 and :363 are `h-8` inside an `h-8 overflow-hidden` strip. `e2e/shell.spec.ts` :3104 holds the notice to ≤ 34 px.
   - The location track segments (`BAND_SEGMENT`, `location-selector.tsx` :88): `e2e/sage-bands.spec.ts` :243, :244, :267, :354, :383 and :434 fix the row at 40, the track at 34 and the segment at 28 (D260).
   - The panel switcher: `panel-header.tsx` :67 is `h-8` in the 40 px band (`e2e/sage-bands.spec.ts` :100 to :111).
   My recommendation: three allowance lines naming D260 and PN-1, until 2027-04-24. Otherwise this is a STOP for Cursor.
3. **Radix radio group on staff pages (Part B).** Form (a) for the two groups uses the project's `@radix-ui/react-radio-group` for arrow keys and roving focus, so I don't hand-build focus. It joins the downloads of the move, photo-removal, reject and level dialogs. You measure them.

## Part A — touch size at the primitives

Primitive classes:
- `button-variants.ts`:
  - `default`: `h-11 md:pointer-fine:h-9 px-4 py-2`
  - `sm`: `h-11 md:pointer-fine:h-8 rounded-md px-3 text-xs`
  - `lg`: `h-11 md:pointer-fine:h-10 …` (also under 11 today)
  - `icon`: `size-11 md:pointer-fine:size-9` (as `icon-button.tsx` :29)
- `input.tsx` :12: `h-11 md:pointer-fine:h-9`.
- `checkbox.tsx` (a 16 px box) and `radio-group.tsx` item (16 px): today they **fail** unless a label wraps them. Fix: Switch's own form, a pressable `after:` area of 44 px (`relative after:absolute after:-inset-3.5 after:content-[''] md:pointer-fine:after:-inset-1`). The visible box and the layout stay the same.
- `switch.tsx`: **meets** the rule (`after:-inset-x-1 -inset-y-3` gives 44 × 44).
- `textarea.tsx`: **meets** it (min 60 px).

Self-drawn (`bare`) buttons, 120 in total. 103 already hold `min-h-11` or `h-11`, directly or through a named class (`CONTROL_LOOK`, `ITEM_CORE`, `LIST_ROW`, `navButtonClass`, `primary/secondary/danger*ButtonClass`, `tile*`, `move*`, `add*`, `small*`, `toolButtonClass`, `rowClass`, `crumbClass`, `arrowClass`, `ITEM`). Verdict: control, meets. The rest, with their verdicts:
- Fix: `app-header.tsx` :71, the search close (`h-10 w-9`) → `size-11 md:pointer-fine:h-10 md:pointer-fine:w-9`.
- Fix: `app-header.tsx` :199, `ICON_BUTTON` `w-9` (icon-only, 36 px wide) → `w-11 md:pointer-fine:w-9`.
- Fix: `date-field.tsx` :121 (`h-10`) and :141 (`size-10`) → 11, each with its `md:pointer-fine:` partner.
- Fix: `filter-choices.tsx` :50, the chips (`h-10`) → `h-11 md:pointer-fine:h-10`.
- Fix: `location-form-fields.tsx` :229, the alias remove inside a Badge, icon-only with no size → a 44 px `after:` hit area, so the badge's layout is unchanged.
- Fix: `wizard.tsx` :1210, the category chip's Change (`text-xs`, standalone) → `min-h-11`.
- Exempt: `step-specifications.tsx` :1813, help "more" inside running text (WCAG 2.5.8 inline). Allowance line.
- Measure in the build: `app-rail.tsx` :958, the strip item (`h-full min-h-0`). It meets the rule if the strip is ≥ 44 px; otherwise it gets an allowance line, named in the report.
- Decision 2: `location-selector.tsx` :354 and :363, and `panel-header.tsx` :67.

Other overrides under 11 without a partner are the ticks and radios at `size-5` / `h-5 w-5`:
- `report-ad-dialog.tsx` :123, `ai-feature-form.tsx` :134, `monetisation-dialogs.tsx` :178, `legal-publish-dialog.tsx` :92 and :120, `step-photos.tsx` :961, `step-pricing.tsx` :673, `step-where.tsx` :391 and :2016: each sits in a `Field layout="choice"` whose label is `min-h-11` (field.tsx :147).
- `step-specifications.tsx` :1486 and :1665: inside a `min-h-11` label.
Verdict: the pressable area is the label, so these meet the rule. The census exempts them by kind (a checkbox or radio input inside a choice Field or a `min-h-11` label).

Phone rows the taller controls change (36 → 44): the DataTable toolbars (`data-table.tsx`, `columns-button.tsx`, `filter-chips.tsx`, `filter-text.tsx`); row-card actions at `sm` (`listings-page.tsx` :736 and :746, `screening-page.tsx` :475, :807 and :815, `my-listings-page.tsx` :823, `saved-page.tsx` :135); the calendar's month arrows (`calendar.tsx` :157); the translations bars (ai-bulk, approve, transfer, pseudo, data-scope); the legal version, editor and facts rows; `map-pin-dropper.tsx`, `photo-editor.tsx` and `background-dialog.tsx` tool rows; `listing-detail.tsx` (3, public ad page); `account-overview.tsx`; `user-detail.tsx`, `role-detail.tsx` and `roles-list.tsx`; every `<Input>` form (96 sites in 44 files). Each row that holds several controls is checked at 360 px in the build, and every wrap is reported.

Browser tests that measure a size this part touches:
- `house-style.spec.ts` :121 to :130 already expects 44 / 36: unchanged.
- `phone-frame.spec.ts` :142 expects ≥ 44 in the top and bottom bars: helped by the header fixes.
- `shell.spec.ts` :622 (footer ≤ 130 at 360): the footer draws no primitive Button, so it is unchanged.
- `post-wizard-bundle2.spec.ts` :81, `my-listings-ad.spec.ts` :120 and `post-wizard-place.spec.ts` :85 measure widths only: unchanged.
- The row tests at ≤ 41 / 48 px (`shell.spec.ts` :1072, :1344, :1556, :1567; `submenu*.spec.ts`; `menu-rows.spec.ts`) measure menu rows, not primitives: unchanged.
- The STOP candidates are Decision 2 only.

Census `src/components/ui/touch-size.census.test.ts` (TSZ):
- It reads the cva sizes in `button-variants.ts` and, in every non-test `src/**/*.tsx`, each opening tag of a pressable kind: `Button`/`button` (bare included), `input` (not hidden), `select`, `NativeSelect`, `IconButton`, `Checkbox`, `RadioGroupItem`, `PickerOption`.
- It reads class text from literals, `cn(...)` and template strings, plus same-file and imported string constants, one level deep.
- It refuses `h-`, `size-` or `min-h-` under 11, and `w-` under 11 on an icon-only control, when there is no `md:pointer-fine:` partner and no `min-h-11`.
- Allowlist lines: `file#<text> | reason | until`.
- TSZ-1: the primitives. TSZ-2: the tree is clean. TSZ-3: a planted short control under `node_modules/.cache/TSZ/`, removed in `finally`.
- Tests beside the primitives: `button.test.tsx` gains TSZ-4 (default, `sm`, `lg` and `icon` classes). `input`, `checkbox` and `radio-group` tests gain TSZ-5 to TSZ-7.

## Part B — a state only where the role takes it

Every `{...control}` site (199, read by script) and its role:
- textbox: Input 73, `Input` date / datetime 5, Textarea 11, PasswordInput 8, `input` email / text 6.
- combobox: NativeSelect 42.
- checkbox: Checkbox 12, `input` checkbox 2.
- switch: Switch 5.
- radio: `input` radio 2, RadioGroupItem 1 (axe 4.13 allows `aria-required` on radio).
- **Wrong role:**
  - `reason-note.tsx` :50 (`div role="group"`)
  - `tier-dialog.tsx` :126 (`div role="group"`)
  - `select-list.tsx` :148 (a `Button`, role button)
  - `location-dialogs.tsx` :203 (a `<p>`, the fixed parent)
- `reason-note.tsx` :82 and `tier-dialog.tsx` :185 are Textarea and Input: correct.

The fix at the mechanism:
- `FilterChoices` gains an optional `control: FieldControl`. When it is given, the choices are a radio group (Radix `RadioGroup`), which takes `aria-required`, `aria-invalid` and `aria-describedby`; each chip is a radio, so `aria-checked` replaces `aria-pressed`. The chip test ids and looks stay. The two sites drop their wrapper and pass `control` (their problem-state `aria-invalid` and `aria-describedby` move onto it).
- `select-list.tsx` trigger: `role="combobox"`, with `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls` kept (the ARIA 1.2 select-only combobox).
- `location-dialogs.tsx` :203 spreads `id` only.

Why at the mechanism: Field stays one shape, every control kind declares its role, and the census refuses a kind it cannot resolve.

Census `src/components/forms/control-role.census.test.ts` (CRC):
- It resolves each `{...control}` site's tag: an explicit `role=` wins; otherwise the kind table above.
- It refuses a role that does not take `aria-required` (the table is axe 4.13's `allowedAttrs`, copied).
- CRC-1: the tree. CRC-2: a planted `div role="group"` at run time.
- `field.test.tsx` gains CRC-3 to CRC-7: each kind (textbox, combobox, checkbox, radio group, select-list combobox) rendered in Field, asserting that its role takes every state it carries. These are red first for the radio group and the combobox.

## Part C — names and structure

- **Review list**, `step-review.tsx` :629 to :666: each row becomes one `<div>` holding the `<dt>` and `<dd>`s directly. The Edit button moves into a last `<dd>`, placed by grid (`grid grid-cols-[minmax(0,1fr)_auto]`, Edit `col-start-2 row-start-1 row-span-full`), so the layout stays the same. RVL-1 (red first): `getAllByRole("term")` and `getAllByRole("definition")` are the row's direct children; there is no `div > div > dt`.
- **Still map**, `map-preview.tsx` :130: `role="img"` with the same `aria-label`. It has no dragging, zoom or keyboard and no focusable child. MPR-1.
- **Large map**, `map-large.tsx` :101: `role="group"` with the same label, so its zoom controls and pin stay reachable. MPR-2.
- **Empty list**, `select-list-body.tsx` :181: the "None" line moves out of the listbox into a `<p>` right after it, linked by the listbox's `aria-describedby`. The words stay the same. ELB-1 (red first): no non-option child inside the listbox, and the caption is shown.

## Files by part

- **A:** `button-variants.ts`, `input.tsx`, `checkbox.tsx`, `radio-group.tsx`, `app-header.tsx`, `date-field.tsx`, `filter-choices.tsx` (chip height only), `location-form-fields.tsx`, `wizard.tsx`; the census and the four primitive tests.
- **B:** `filter-choices.tsx`, `reason-note.tsx`, `tier-dialog.tsx`, `select-list.tsx`, `location-dialogs.tsx`, `field.test.tsx`, the census, and (Decision 1) `tier-dialog.test.tsx` and `filter-select.test.tsx`.
- **C:** `step-review.tsx`, `map-preview.tsx`, `map-large.tsx`, `select-list-body.tsx`, and their tests (`step-review.test.tsx`, `map-preview.test.tsx`, `map-large.test.tsx`, `select-list.test.tsx`).

## First downloads

- Every page grows by class text: `button-variants.ts` and `input.tsx` are on every page's first download, so every public page, a few dozen bytes of JS plus new CSS utilities (`md:pointer-fine:h-8`, `-h-10`, `after:-inset-3.5`).
- The `/` ad page also carries `listing-detail`.
- Staff pages that draw the four dialogs gain the Radix radio chunk: `/admin/listings`, `/admin/listings/$listingId`, `/admin/screening` and `/my-listings` (the level sheet).
- You measure; I write no ceiling.

## Test ids (checked free in src, e2e and scripts)

TSZ-1 to TSZ-7, CRC-1 to CRC-7, RVL-1, MPR-1 and MPR-2, ELB-1. `SLE` was taken by `e2e/i18n-layers.spec.ts`, so I use ELB.

## Strings

None.

## Findings (not built)

- Leaflet's zoom buttons in the large map are 30 px (outside CSS).
- The ARIA 1.2 spec puts `aria-required` on radiogroup, not radio. axe allows it on radio, so the three radio sites stay.
