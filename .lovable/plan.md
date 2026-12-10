# Lane LTI (ACT-038) — the term list's file import — plan

Branch `lovable/next` (sandbox name `edit/ast-LR4AXDKN`), head `3c57f0a00`. Nothing changed.

## Premises (read at 3c57f0a00)
- `rg -n "admin_import_translation_terms" src scripts e2e` — hits: `scripts/public-surface-allowlist.txt:277`, `scripts/acceptance-doors-allowlist.txt:28`, `scripts/doors/permission-register.txt:260`, `scripts/doors/manifest.txt:56`, `src/features/permissions/door-permissions.generated.ts:51`, `src/lib/door-codes.generated.ts:193`, `src/integrations/supabase/types.ts:5491`, and `e2e/admin-translations-governance.spec.ts:1459, :1556` (direct staff rpc, no screen). No screen under `src/` calls it. Premise holds; the e2e hits are an addition to THE SYSTEM's list.
- Door (:361–:421) is as stated, with three findings:
  1. `door-permissions.generated.ts:51` says `stepUp: "row"`: the call must go through the panel's `guard` (as `run` does).
  2. `tooManyRows` has two meanings: whole call over 2000 (:386) and, per item, the list's own limit of active entries (core :305, :321). `KIT_REFUSALS.words.tooManyRows` today says the second.
  3. A whole-call `badValue` carries detail `items`; per-item `badValue` details are `item, kind, source, target, note, active, lang` (core :172–:262).
- Manifest line 56 codes: badLanguage, badValue, baseLocked, required, termExists, tooLong, tooManyRows, unknownTerm.

## Mechanisms reused
- Service: `kit-service.ts` — `KIT_LIMITS` :24, `KIT_REFUSALS` :54 (family type names three doors; the import door joins it), `rpc` :151, `readFailed`.
- Permission: `useMayCall` in `kit-panel.tsx` :67.
- Re-read: `refreshAfterWrite` + `kitQueryKey` (`kit-panel.tsx` :81).
- Refusal reader: `refusalCode` / `translationRefusalKey`.
- Failure: `FailureNotice`.
- CSV: `parseCsvGrid` (`io-formats.ts` :60, private).
- Dialog: the `AlertDialog` facade, as `delete-language-dialog.tsx` and `language-ai-confirm.tsx` use it.

## Decisions on THE SYSTEM's OPEN items
- **CSV reader.** `fromCsv` (:104) cannot read these columns as it stands: it reads `key` plus `translation`. The same module gains `kitFromCsv(text)` beside it, built on the same `parseCsvGrid`, so the feature keeps one set of CSV rules (K1). It needs the exact header `kind,source,target,note` (trimmed, any case) and returns `{ entries, empty, badHeader }`. Each line becomes one entry with its cells as written, with no neutralising (point 7). A line that holds only one empty cell is skipped, as `fromCsv` does; a kind outside term/keep is still sent, and the door judges it.
- **Dialog.** The `AlertDialog` facade, for the confirmation only. The kit's editors are inline forms (`kit-term-editor.tsx`), not dialogs. `ImportDialog` (`import-dialog.tsx` :178) is built around a server preview and a route path, which this door does not have. The result is drawn inline in the panel, under the control.
- **Words in `KIT_REFUSALS` today.**
  - Have words: `badLanguage`, `baseLocked`, `required`, `tooLong`, `badValue` (generic), `termExists`, `unknownTerm`, `tooManyRows` (the list's limit).
  - Need a row-level reason that names the column, because at a field the field gives the context and a row has no field:
    - `required:source` and `required:target`;
    - `tooLong:source`, `tooLong:target` and `tooLong:note` (each with its limit);
    - `badValue:kind`.
  - Every other per-item `badValue` detail gets the generic row words.
  - The whole call's `tooManyRows` and `badValue:items` get their own words.

## The person's steps (each a test, ids LTI-1…LTI-14)
- **LTI-1.** The control "Import file" stands under the kit's lists only when `mayCall("admin_import_translation_terms")` is true. It is absent when that is false, and absent on the base language: the panel hides it when the language is the base. To confirm in the build: the scope's base flag, or the panel's base refusal.
- **LTI-2.** Picking a file reads it once with `file.text()` through a file input whose `accept` is `.csv,text/csv`. The panel then shows "This file holds {count} entries." with Import and Cancel.
- **LTI-3.** Refused before any call, with no rpc made:
  - unreadable or wrong header: "This file is not a term list CSV. Its first line must be kind,source,target,note.";
  - no entry: "This file holds no entries.";
  - more than `KIT_LIMITS.importRows` (2000): "This file holds {count} entries; the limit is {limit}. Split the file."
- **LTI-4.** The confirmation names the language and the count. It says the entries are written at once and that an entry with the same source is changed. It has Import and Cancel; Cancel sends nothing.
- **LTI-5.** Sending: the button is disabled, with a single call in flight; the call goes through `guard` because of step-up.
- **LTI-6.** Result with nothing refused: "Added {added} · changed {changed} · unchanged {unchanged}", and the list is read again.
- **LTI-7.** Result with refused rows: the same numbers, plus "Refused {count}". The list shows "Entry {place}: {reason}" for each row, with the note once: "Entries are counted from the first line after the header." The reason is the kit's word for code and detail. Each cell is drawn as text.
- **LTI-8.** When `refusedCount` is greater than the number of rows listed: "{count} more entries were refused." That covers the door's first fifty and the rest.
- **LTI-9.** A formula-sign cell (`=`, `+`, `-`, `@`) is sent byte for byte and drawn as text.
- **LTI-10.** The door refuses the whole call: `tooManyRows`, `badValue:items`, `badLanguage`, `baseLocked` or `permissionDenied`. Each is shown in words; no number is shown and nothing claims success.
- **LTI-11.** A failed call (network or 500): "Nothing was confirmed. The list has been read again; check it, then import the file again." The same file is offered again ("Try again").
- **LTI-12.** A malformed answer is a typed `readFailed`, treated as LTI-11.
- **LTI-13.** Once the result is shown, the file's text is dropped from state.
- **LTI-14.** States at 360, 768 and 1280: no horizontal overflow, targets at least 44 px.
- **Service tests in `kit-service.test.ts`** (KSV-I1…I3): answer parsing; a wrong shape throws; refused rows are taken in order and `refusedCount` is kept.
- **Reader tests in `io-formats.test.ts`** (KCSV-1…5): header, quoting, line breaks in cells, empty lines, BOM, wrong header.
- **Free ids.** `rg -n "LTI-|KSV-I|KCSV-|kit-import" src e2e scripts` printed nothing, so every id is free.

## Files
- `src/features/admin/translations/io-formats.ts`: `kitFromCsv`. Test: `io-formats.test.ts`.
- `src/features/admin/translations/kit-service.ts`: `KIT_LIMITS.importRows` (2000, citing :385); `importKitEntries(lang, entries)`; `kitImportOf(data)`; the door joins `KIT_REFUSALS`; `kitRowReasonKey(code, detail)`. Test: `kit-service.test.ts`.
- New `src/features/admin/translations/kit-import.tsx`: the control, the confirmation and the result. Tests: new `kit-import.test.tsx` (states, ids `uf:` A14.18–A14.20).
- `src/features/admin/translations/kit-panel.tsx`: mounts `KitImport` by `mayCall` and passes it `guard` and `reread`. Test: `kit-panel-states.test.tsx` (absent without permission).
- `src/i18n/locales/en-admin.ts` and `am-admin.ts`: English in both until the words turn.
- `scripts/conformance/user-facing-manifest.txt`: rows A14.18–A14.20, with your text.
- `docs/features/translations.md`: the term list's import section.
- `scripts/route-budgets.mjs`: only with your measured line.
- Write-back of `src/integrations/supabase/**`, `bun.lock` and `package.json` from 3c57f0a00.

## New strings (admin layer; English placeholders)
| key | shows on | values |
|---|---|---|
| admin.translations.kit.import.open — "Import file" | the control | — |
| admin.translations.kit.import.help — "A CSV file in UTF-8 with the columns kind, source, target, note." | under the control | — |
| admin.translations.kit.import.read — "This file holds {count} entries." | after picking | count |
| admin.translations.kit.import.confirmTitle — "Import into {language}?" | confirmation | language |
| admin.translations.kit.import.confirmBody — "{count} entries are written at once. An entry with the same source is changed." | confirmation | count |
| admin.translations.kit.import.confirm — "Import entries" | confirmation | — |
| admin.translations.kit.import.cancel — "Cancel" | confirmation and read line | — |
| admin.translations.kit.import.sending — "Importing…" | button while sending | — |
| admin.translations.kit.import.result — "Added {added} · changed {changed} · unchanged {unchanged}" | result | added, changed, unchanged |
| admin.translations.kit.import.refused — "Refused {count}" | result | count |
| admin.translations.kit.import.placeNote — "Entries are counted from the first line after the header." | result | — |
| admin.translations.kit.import.row — "Entry {place}: {reason}" | result list | place, reason |
| admin.translations.kit.import.more — "{count} more entries were refused." | result | count |
| admin.translations.kit.import.badFile — "This file is not a term list CSV. Its first line must be kind,source,target,note." | pre-call | — |
| admin.translations.kit.import.empty — "This file holds no entries." | pre-call | — |
| admin.translations.kit.import.tooMany — "This file holds {count} entries; the limit is {limit}. Split the file." | pre-call and door tooManyRows | count, limit |
| admin.translations.kit.import.badItems — "The file could not be sent as entries. Export a fresh file and try again." | door badValue:items | — |
| admin.translations.kit.import.failed — "Nothing was confirmed. The list has been read again; check it, then import the file again." | failed call | — |
| admin.translations.kit.import.retry — "Try again" | failed call | — |
| admin.translations.kit.import.reason.required.source — "the source is empty" | row reason | — |
| admin.translations.kit.import.reason.required.target — "a term needs a target" | row reason | — |
| admin.translations.kit.import.reason.tooLong.source — "the source is over {limit} characters" | row reason | limit |
| admin.translations.kit.import.reason.tooLong.target — "the target is over {limit} characters" | row reason | limit |
| admin.translations.kit.import.reason.tooLong.note — "the note is over {limit} characters" | row reason | limit |
| admin.translations.kit.import.reason.badKind — "the kind must be term or keep" | row reason | — |
| admin.translations.kit.import.reason.badRow — "a value in this row is not valid" | row reason (other badValue) | — |

Row codes `termExists`, `tooManyRows` (the list's limit), `badLanguage` and `baseLocked` reuse the kit's existing words.

## Lists joined
- `user-facing-manifest.txt`: A14 after :547, i.e. A14.18–A14.20; no allowlist line, because tests land with the rows.
- `en-admin.ts` / `am-admin.ts`: the admin layer.
- `docs/generated/i18n-usage.json`: by build.
- `door-codes.generated.ts`: read only.
- `docs/tracking/intentional-deletions.txt`: no deletion.

## First download
`kit-import.tsx` is imported only by `kit-panel.tsx`, which reaches the page through `loadOnce` (`kit-scope.tsx` :16). The control and `kitFromCsv` therefore ride in the kit's on-demand chunk alone. `io-formats.ts` is already in the strings page's transfer bar, so it is shared, not new. The `AlertDialog` code arrives through `overlay-loader.ts` on demand. Nothing is added to the first paint of `/admin/translations_/$lang`.

## K2
- Read a picked file outside the feature's reader:
  - `src/features/admin/import-dialog.tsx:348` (`file.text()`, server-parsed);
  - `src/features/admin/legal/legal-version-view.tsx:413`;
  - `src/features/admin/legal/legal-editor-form.tsx:265`.
- Show an import's result without each refused row's reason: `src/features/admin/translations/transfer-bar.tsx:119–127` gives the counts of skipped and flagged rows, with no row and no reason.

## Questions
1. Base language: hide by the scope's base flag, if the panel receives it, or treat the door's `baseLocked` as the only proof? The panel's props today are `lang, rtl, guard`, and adding a prop changes `kit-scope.tsx`. Is `kit-scope.tsx` in scope?
2. Per-item `tooManyRows` in a result means "the list is full". Say it with the row reason "the list holds its limit of active entries", a new key, rather than the existing key's "Retire one first"?
3. A row with an unknown kind: send it and let the door refuse it (as planned), or refuse the whole file before the call?
4. Should a file with fewer than four columns on a line still be sent, with the missing cells as null? Planned: yes, and the door judges.
