# Lane LRT — plan: a name carries its context; one press translates a language again

CI read first: lovable/next `b7df262` SUCCESS (run 51560562547); dev `a52431a` SUCCESS (run 51583449317). Head `a52431a2c`, tree clean. Nothing changed in this turn.

## Item 1 — context for names (first build turn, needs nothing from CTA)

**Builder** — `src/features/admin/translations/name-context.ts`, pure, no import of a service:

```text
nameCatalogueOf(parts: { attributes?, links?, categories?, places? }): NameCatalogue   // indexes by id, once
nameNote(address: { type: EntityType; id: string; field: string }, catalogue: NameCatalogue): string
entityItemOf(row: EntityTranslationRow, catalogue: NameCatalogue): AiEntityItem        // the ONE maker of a name item
```

- `nameNote` joins whole facts with "; ", most useful first, adds a fact only while the note stays inside 500 characters (limit restated beside `USED_ON_*` in bulk-collect.ts, proven equal to `TRANSLATE_CONTEXT_MAX` by test); a fact that does not fit is dropped whole, never cut. Lists: five names, then "and N more". English only (`nameEn`, `labelEn`, `helpTextEn`, `unit`); a place's kind is the row's own `level` value, no word of mine (K4).
- A field that is neither the name nor `option:<value>` (the question's other fields) says which field of which question; the fields the reader lists are confirmed at build.
- `entityItemOf` gives the key its field through the existing `entityRowKey` (`type:id:field`, translations-service.ts:1047) and the note as `context`.

**Readers** (existing, unchanged, each read once a run and kept in the query cache): `listAttributes` (attributes-service.ts:181), `listAttributeCategories` (:583), `listCategories` (categories-service.ts:67), `listLocations("")` (locations-service.ts:108). New `name-catalogue.ts`: `readNameCatalogue(types)` reads only what the types need (a place row reads places alone), behind `loadOnce` + `reportOnDemandFailure`; switched by `useMayCall` on each reader's door.

**Callers changed**: `collectEntities` (bulk-collect.ts:84) and the row's button (data-scope.tsx:568) both call `entityItemOf`; `AiEntityItem` becomes a type only the builder can make.

**Readers of the key** (now `type:id:field`): the route only echoes it (translate.ts:196–252; line 140 reads keys for the interface scope alone); ai-bulk-bar.tsx failed list; press-outcomes.ts `held`; press-outcomes-summary.tsx `data-key`; data-scope.tsx `result.failed[0]`; tests bulk-collect.test.ts:104, ai-bulk-bar.test.tsx:467, translations-service.test.ts:195 and :622, press-outcomes.test.tsx. No e2e file reads it.

**States**: catalogue loading (bar says so, button waits); failed → the one FailureNotice with Retry, run not started; refused (role lacks a view) → its own sentence, run not started. Row button: the same, in the row's place.

**Guard** — `src/features/admin/translations/name-context.census.test.ts`: a syntax-tree census over `src/` — every argument reaching `aiTranslateEntities` / `useAiTranslateEntities().mutateAsync` comes from `entityItemOf`, and no other file writes an object with `type`, `id`, `field`, `source`; a planted hand-built item fails.

**Tests**: `name-context.test.ts` (each kind; order; the 500 limit at a whole fact; "and N more"; two answers of one question get two keys; a second market's and language's rows give the same English shape), `name-catalogue.test.ts` (reads by type, once; failed; refused), bulk-collect.test.ts, ai-bulk-bar.test.tsx, a row-press case in a data-scope test. Ids checked free at build (K7).

## Item 2 — translate again (after CTA lands)

Files, all in `src/features/admin/translations/`:
- `bulk-collect.ts`: `pageUi` / `pageEntities` (one page after a key; the old collectors use them).
- `translations-service.ts`: `postTranslate` takes `again: { person }`, `TRANSLATE_AGAIN_CALL_MS = 200_000`, reads `left` and a 429's `resetsAt`.
- `press-outcomes.ts` + `press-outcomes-summary.tsx`: the tally gains replaced, and left by `why`; held drawn as today.
- `again-run.ts` (pure runner: read a page → skip approved while approval is off → press → tally → next key; stop rules for `approvalOff` and all-`catalogue`; wait until `resetsAt`; stop on request).
- `again-run-store.ts`: one subscribed store per tab (not per mount), so the run goes on while the person opens another console page; the bar reads it with `useSyncExternalStore`.
- `again-place.ts`: the kept place (language, scope, filter, last key, the person choice) per account, through the guarded read/write that table-view-store.ts already uses (shared, not copied — K1).
- `again-dialog.tsx`, `again-status.tsx`; `ai-bulk-bar.tsx` gains the second button and a `filters` prop; strings-page.tsx and data-scope.tsx pass filters and the language's `aiApproval` (`useLanguages`, already read).
- Tests beside each; `docs/features/` translations doc; user-facing rows (yours).

Count before start: total minus approved, two one-row reads of the door the run walks.

## Controls a person meets (360 / 768 / 1280)

| Control or response | 360 | 768, 1280 |
|---|---|---|
| "Translate again" button beside the fill button | own line, full touch height | same row |
| Confirm dialog: count, the "only a better text replaces" line, approval-off line, person tick (Field), whole language / shown rows choice | narrow sheet, footer at the bottom | narrow dialog |
| Offer: Go on / Start over | two buttons, wrap | one row |
| Running line: asked, replaced, kept, held, left, failed; Stop | lines wrap, keys break | one block |
| Waiting line with the time (`formatDate`) | wraps | one line |
| Stopped: approval switched off / names come from the catalogue's files / catalogue unreadable / role cannot read | notice under the bar | same |
| End summary with held reasons | as today's summary | same |

## New English strings (admin layer, `en-admin.ts`; Amharic from you)

Item 1:
- `admin.translations.ai.context.loading` — "Reading the names' context…"
- `admin.translations.ai.context.failed` — "The names' context could not be read, so nothing was sent."
- `admin.translations.ai.context.refused` — "Your role cannot read the categories, questions or places, so names cannot be sent with their context."

Item 2:
- `…again.action` "Translate again" · `…again.title` "Translate this language again?"
- `…again.count` (.one/.other) "{count} texts will be asked about."
- `…again.rule` "A text is replaced only by a better one."
- `…again.scope.all` "Everything in this language" · `…again.scope.shown` "Only the rows shown now"
- `…again.person` "Include texts a person wrote"
- `…again.approvalOff` "AI approval is off for this language: approved texts are left out."
- `…again.start` "Start run" · `…again.stop` "Stop run" · `…again.resume` "Go on" · `…again.restart` "Start over"
- `…again.offer` "An earlier run stopped part-way."
- `…again.running` "{asked} of {total} asked…"
- `…again.waiting` "The hour's limit is reached. The run goes on at {time}."
- `…again.stopped` "Stopped. Nothing written is lost."
- `…again.stoppedApproval` "Stopped: AI approval was switched off for this language."
- `…again.stoppedCatalogue` "Stopped: these names are written in the catalogue's own files."
- `…again.signIn` "Sign in again to go on."
- `…again.elsewhere` "A run is going on in another tab."
- `…again.outcome.replaced|kept|held|person|approvalOff|changed|catalogue|failed` — "{count} replaced." / "{count} kept: the old text is as good." / "{count} held:" / "{count} left: a person wrote them." / "{count} left: approved, and AI approval is off." / "{count} left: changed meanwhile." / "{count} left: written in the catalogue's files." / "{count} failed."

## First paint and first download

- `/admin/translations_/$lang`: at first paint newly imports, item 1: nothing (builder, catalogue reader and the three feature services arrive on demand); item 2: `again-run-store.ts`, `again-place.ts`, the bar's button and status. `again-run.ts` and `again-dialog.tsx` on demand.
- `/admin/translations`: nothing new.
- Every `/admin/*` page: the admin layer's words grow by the keys above (about 35). I change no ceiling line.
- Entry and visitor pages: nothing.

## Mechanism rows used

5 (permission, step-up), 19 (strings layers), 22 (`readAllPages`), 28 (guard kit), 52 (on-demand failure), 161 (refusal reader), 183 (failure notice), 194 (`useMayCall`), 232–237 (kit, mark, tasks, checks, verdict).

## Censuses I expect to meet

on-demand-failure, on-demand-imports, import-cycles, strings-layers, user-facing, read-numbers, refusal-readers, door-permissions, type-casts, non-null, markets, hardcoded strings, kit-scope.census, test-id uniqueness; the new census runs under `bunx vitest run census`.

## Conflicts with my Knowledge, and what returns to you

1. E2: the translations feature would import three other features' services (no new database call), and item 2 sends a new argument (`again`). Both need your word.
2. Second sign-in: a run that waits past the hour may outlive the second sign-in's window. If the route then refuses, "goes on by itself" cannot hold; I would pause with "Sign in again to go on". Does `translations:machine` ask for it?
3. A role lacking one of the three views: I propose the whole names run does not start. Or should the types it can read still run?
4. Two tabs: I propose a stamp in the kept place, refreshed at each press; another tab then says a run is going on. Agreed?
5. `listLocations("")` reads every market's places once a run (over 1,000 rows). A door that answers one place with what it lies in would be lighter; that is yours.
6. e2e rows (the run across pages, the 429 wait) are Cursor's (J3).

## Places that send a text without its context (K2, not touched unless ruled)

- bulk-collect.ts:63–74 — the interface bulk run sends no `context`, though the row holds it and the row's button sends it (strings-page.tsx:1037).
- strings-page.tsx:1037 — the row's button sends no `usedOn`, though the page holds the map (:584).
- bulk-collect.ts:95–103 and data-scope.tsx:568–576 — names with no context: this lane.
- `POST /api/translate-test` and the ad translation jobs are server paths I did not read.

## Not done in this turn

No file but this plan; no check run.
