# Feature: Translations (Phase U4a — foundation)

Tier A surface. Schema, permissions and definer RPCs for the translation
dashboard. The console UI ships in U4b with its E2E suite; U4a's proofs are
in-migration (G15 phase-internal sequencing).

Migration: `supabase/migrations/20260829050332_d4f5cd34-655c-4781-9a7b-e70bbc268142.sql`

## Architecture — the DB is the runtime truth (D3, ratified 2026-08-29)

- `src/i18n/locales/en.ts` and `am.ts` remain the **developer seed** and the
  **offline fallback**. They are never the live source once a bundle exists.
- The shipped bundle for a language is its **approved rows only**, served by
  `get_ui_bundle(p_lang)` — anon-callable, because the marketplace is public.
- A language that is neither `enabled_public` nor `is_base` returns `{}`, and
  an empty base table returns `{}`: the client falls back to the compiled
  catalog (D3 fallback law). A missing bundle can never blank the UI.
- Sync flow: a `manage` holder calls `admin_sync_ui_keys(p_en, p_am)` with the
  compiled catalogs. `en` rows are upserted `approved` (en is **sync-owned** —
  the console refuses direct base-language edits); every `enabled_admin`
  non-base language gains the missing keys as `untranslated`; where `p_am`
  carries a value and the `am` row is still empty it is seeded `approved`
  (the shipped human catalog, not machine output).

## Status machine

```text
untranslated ──save──► edited ──approve──► approved
     ▲          ──machine──► machine ──approve──► approved
     └────────────────── clear ◄──────────────────┘
```

`clear` returns a row to `untranslated`, nulls the value, and drops the
machine/flag/approval provenance. `approve` stamps `approved_by/approved_at`.

## Scope model — roles are VERBS, `translator_languages` is SCOPE

| Layer                  | Answers                                      |
| ---------------------- | -------------------------------------------- |
| `translations:*` perms | _may this person edit/approve/manage at all_ |
| `translator_languages` | _which languages may they touch_             |

Every mutation runs `door_context` (permission → step-up → its dial) and then
the language scope, in that order (DEC-333, F1-3). Holders of
`translations:manage` are **exempt** from the scope check (they administer the
roster). Everyone else is refused `permissionDenied:language`, which the console
reads as the scope line (`translationRefusalKey`); the translate route still
answers its own `translation_scope_ok` read as the code `languageNotAssigned`.

Permissions (DEC-017 pattern): `view`, `update`, `machine`, `approve`,
`manage` — all five `assignable = true`, all but `view` `requires_step_up`,
granted to **no role**. Superadmin short-circuits the verb (never the step-up
gate); Translator custom roles are the intended consumption path.

## Provenance

`status`, `machine`, `flagged`, `flag_note`, `updated_by/at`,
`approved_by/at` on every `ui_translations` and `entity_translations` row.
Every mutation writes `log_audit` with `{key/entity, lang, action, machine}`.

## Placeholder-validator law

`translation_placeholders(text)` extracts the `{token}` set. On save and on
machine write, the candidate's token set is compared with the **en source
row's** set. A mismatch does not refuse the write — it stores it with
`flagged = true` and `flag_note = 'placeholder mismatch: expected {…}'`, so
the console can surface it and an approver can decide. Values are **DATA**:
stored and rendered as text, never HTML.

### Placeholder protection in machine translation (U4g-24 / INC-115)

`/api/translate` never sends a raw `{token}` to a model. Each token is masked as a bare
`⟦i⟧` marker and restored by index in the answer (stage 2 part 3: the Google Translate html
form `<span translate="no">⟦i⟧</span>` is gone). The restore is total-or-nothing: if any marker
is missing or duplicated, the model's text is passed through untouched and the validator above
flags the row — the endpoint never guesses a token back into place. Fake mode
(`E2E_FAKE_TRANSLATE=1`) runs the identical mask/restore path, so CI exercises the mechanism
without a provider key.

On a flagged row the editor offers **Restore placeholders**: a positional
rewrite (token _i_ of the draft becomes token _i_ of the English source),
disabled until the two counts match and stating both counts when it refuses.
It only fills the editor; the subsequent Save re-runs the server validator, so
the flag clears only when the value is genuinely correct.

Provenance is the text's ORIGIN, not its review state: an approved machine row
still reads "Machine", with "Approved by …" appended.

## Coverage-gated publication (S10)

`admin_set_language_flags(code, enabled_admin, enabled_public)` refuses
`enabled_public = true` unless every key in the base catalog has an approved,
non-null row for that language: the door refuses `notFullyApproved:<n>`, `n` the keys
still to approve (F1-3; the console's coverage line). `enabled_admin` has no gate —
that is how a language is worked on before it is published.

EMPTY-SET LAW (U4b-4, INC-095h): every completeness/totality gate defines its
behavior on the empty set explicitly. An empty source catalog is NOT vacuously
complete — when the base catalog holds zero keys the server refuses first with
`catalogEmpty` (F1-3; the languages page reads it as the sync-first line), and
the console's public switch is disabled with the sync-first tooltip. While the coverage count is still being read, a language's public switch that is off is disabled and says Loading… (INC-1610); the pseudo generator writes six rows at a time through `runLimited` (src/lib/run-limited.ts, INC-1612), each refused key still named.

INC-790 (2026-10-20): the console judges a language exactly as the door does — against the base catalogue's live keys, never against the language's own rows (`coverageAgainstBase`, translations-service.ts). A language holding no rows reads 0 of N, not 0 of 0, and its switch stays closed with the gate's line; the base language keeps its own counts.

INC-1143 (the app-fixes turn): the base catalogue's size is read by one helper, `baseTotalOf` (translations-service.ts) — the total of the roster's one `isBase` language. It replaces two reads in `languages-page.tsx`: the stat card's literal `"en"` and the publication gate's `?? "en"` fallback. No single base row reads 0, an empty catalogue; the stat card stays loading until both the roster and the stats are read, so a roster still arriving never shows as 0 keys. Proof: BTO-1, whose decoy `en` row with another total is its positive control, and BTO-2.

## Machine translation (U4c)

Provider decision: **Google Cloud Translation v3**, wrapped in an edge
function; the API key lives in Supabase secrets and never reaches the browser.
The DB path exists first: the function calls `admin_machine_translation`,
which re-checks `translations:machine`, step-up and scope exactly like a human
edit and marks the row `machine`.

## Seed languages

| Code | Native       | Admin | Public | Note                      |
| ---- | ------------ | ----- | ------ | ------------------------- |
| en   | English      | yes   | yes    | base, sync-owned          |
| am   | አማርኛ         | yes   | yes    | live                      |
| om   | Afaan Oromoo | yes   | no     | admin-only until approved |
| ti   | ትግርኛ         | yes   | no     | admin-only until approved |

`rtl` exists on the row for the day an RTL language lands; the UI is already
logical-property-only (law C5).

## entity_translations + the U4d adoption plan

Content copy (place names, category names, later listing fields) keyed by
`(entity_type, entity_id, field, lang_code)`. U4a backfilled one
`('location', id, 'name', 'am', name_am, 'approved')` row per non-null
`locations.name_am` — **17 rows**, matching the censused source count. The
`name_am` columns are RETAINED: nothing reads the new table yet. U4d switches
readers to `entity_translations` with a `name_am` fallback, and only a later,
explicitly-instructed migration may drop the columns (law E2, additive-first).
`categories.name_am` (97 non-null) is deliberately **not** backfilled here;
it joins in U4d with the category reader change.

## Future consumer

REQ-004 (translation dashboard) is this schema's product surface: U4b builds
the console on `admin_list_translations` / `admin_translation_stats` and the
mutation RPCs; nothing in the runtime changes shape when it lands, because
components only ever call `t(key)`.

## Console read seams (U4b prerequisite, 2026-08-29)

U4a registered the mutation RPCs and the restrictive `languages` policy
(`USING (enabled_public OR is_base)`) but no matching READ, so the browser could
see only `en` and `am` — the console had no way to render the roster, the
`enabled_admin` / `enabled_public` switches, or the coverage-gate state for
`om` / `ti`. Resolved with two definer reads (never a widened table policy,
which would leak the roster row shape to the client and mix policy styles).

Migration: `supabase/migrations/20260829060103_e9f7988f-e584-4944-9c5e-f3e7fa32b07d.sql`

| Function                        | Caller              | Returns                                                                                                                                              |
| ------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin_list_languages()`        | `translations:view` | Every language row: `code, name_en, name_native, rtl, is_base, enabled_admin, enabled_public, sort, created_at, updated_at`, ordered by `sort, code` |
| `get_my_translator_languages()` | any signed-in user  | The caller's OWN assigned `lang_code` set, ordered                                                                                                   |

Neither requires step-up: reads never do (DEC-017 registered `view` as the only
non-step-up verb), and the self-read discloses only what the caller may always
know. Both are `REVOKE`d from `anon`.

`get_my_translator_languages()` upgrades the strings page from
attempt-and-toast to informed controls: the UI can state "not assigned to this
language" honestly instead of firing a write the server will refuse. Law F3 is
unchanged — every mutation still re-checks `has_permission` →
`require_step_up_if_needed` → `translation_scope_ok` server-side. Note the
manage exemption: `translations:manage` holders are scope-EXEMPT, and this list
returns their explicit rows only, so the console must consult the PERMISSION,
not this list, before concluding a manage holder is unassigned.

Proofs (in-migration, dynamic principals, scratch rows cleaned up):

- **P1** deny-case — a permissionless principal is refused `admin_list_languages`.
- **P2** a superadmin sees the WHOLE roster, `om` included with
  `enabled_admin AND NOT enabled_public`, row count equal to `languages`.
- **P3** self-read correctness — the caller gets exactly their own codes and
  never another user's.
- **P4** the self-read is per-principal, not global.

## The console (U4b, 2026-08-29)

| Surface                        | File                                                  | Gate                                        |
| ------------------------------ | ----------------------------------------------------- | ------------------------------------------- |
| `/admin/translations`          | `src/features/admin/translations/languages-page.tsx`  | `translations:view`; controls need `manage` |
| `/admin/translations/$lang`    | `src/features/admin/translations/strings-page.tsx`    | `translations:view`; save/approve per verb  |
| Translator scope (user detail) | `src/features/admin/translations/translator-card.tsx` | `translations:manage`                       |
| RPC seam / hooks               | `translations-service.ts`, `use-translations.ts`      | —                                           |

Routes: `src/routes/admin.translations.tsx` and
`src/routes/admin.translations_.$lang.tsx` (flat detail nesting; `/admin` owns
the permission gate and `AdminShellProvider`). The section is registered once
in `src/features/admin/sections.ts`, so nav, breadcrumbs, the landing grid and
the deep-link guard all derive from it.

### Laws honoured

- **F3** — every control is convenience only; each definer RPC re-checks
  `has_permission` → `require_step_up_if_needed` → `translation_scope_ok`.
  Mutations run inside `StepUpGate`.
- **F4** — refusals surface: a translated message plus the server's own text
  (`serverMessage`), never a silent no-op.
- **INC-073** — the strings list's `status`, `flagged` and `q` filters live in
  the URL (`validateSearch` is the single parse point), so a filtered view is
  shareable.
- **INC-084c** — `e2e/admin-translations.spec.ts` routes every row locator
  through one `translationsSurface(page)` twin helper.
- **C5/C1** — logical properties only; the roster and the strings list use the
  responsive `DataTable`, editor opens inline via `expandedRow`.

### D3 runtime flip — fallback-chain law (INC-095)

**The DB bundle is an OVERLAY on the compiled active catalog, never a
replacement; chain = DB[lang] ▸ compiled[lang] ▸ compiled.en.**

`src/i18n/bundle.ts` reads `get_ui_bundle(lang)`; `I18nProvider` builds the base
layer as `{ ...compiled.en, ...compiled[lang] }` and merges the approved DB rows
over it. An empty or failing bundle logs one line — `[i18n] bundle fallback for
<lang>: <reason>` — and is otherwise INVISIBLE: the compiled active catalog
still answers every key, so an empty staging catalog can never regress a
language to English, and a bundle can never blank the UI.

**Honest limitation (SSR):** the active language is still restored from
`localStorage` after hydration and the root route has no server-side bundle
loader, so the server renders the compiled English catalog and the DB bundle is
merged client-side. Public-page SSR of a non-English bundle is a separate
change (root loader + language in the URL or a cookie) and is NOT in U4b.

**Honest limitation (translator card):** U4a exposes a SELF read only, so the
card cannot display another user's current assignment. It is a REPLACE control
and its copy says so.

### SCRATCH-KEY LAW (INC-095e)

**Specs never mutate a real catalog key.** The `ui_translations` catalog is
SHARED RUNTIME: an edit, flag, approve or clear performed by a test changes
what every other spec — and every operator on that environment — then renders.

Every mutating case (TR-3 / TR-5 / TR-8) therefore works on a key of its own,
namespaced `e2e.scratch.<PROCESS_ID>-<worker>`: seeded before the assertion,
edited/approved/cleared, and reaped in a `finally`. Real chrome keys are
READ-ONLY to specs.

Seeding writes the exact rows `admin_sync_ui_keys` would write (base `en`
row `approved`, target-language row `untranslated`). It uses the service-role
client rather than the RPC because the RPC is
`has_permission(auth.uid(), 'translations', 'manage')` + step-up gated and the
service-role connection carries no `auth.uid()`.

### Expansion scoping (INC-095d)

The inline editor ids (`string-editor-*`, `string-input-*`, `string-save-*`,
`string-approve-*`, `string-saved-*`) exist in BOTH DataTable twins — the
desktop expansion is a full-width `<tr>`, the mobile one renders inside the
card. `expansionOf(slug)` / `expansionControl(slug, prefix)` in
`e2e/admin-translations.spec.ts` scope them to the visible twin; no expansion
locator is written inline or with `.first()`.

## AI translation (U4c, 2026-08-30)

Transport ruling (INC-096): the executor rejects NEW Supabase Edge Functions, so
the provider wrapper is a **TanStack server route** —
`src/routes/api/translate.ts` (`POST /api/translate`). The contract is exactly
the one U4c specified for the edge function; only the host moved.

| Concern  | Decision                                                                                                                                                         |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth     | Caller-context Supabase client: publishable key + the request's own `Authorization` bearer. **No service-role anywhere on this path.**                           |
| Gate     | Before ANY provider call: `translations:machine` AND (`translations:manage` OR target ∈ `get_my_translator_languages()`); refusal is a structured `403 {error}`. |
| Provider | (U4c record, superseded by stage 2 part 3) Google Cloud Translation v2. Now two Gemini text tasks on `aiCall`; see "Stage 2 part 3" below.                       |
| Writer   | `admin_machine_translation` ONLY — it re-gates, placeholder-validates (flags on mismatch), sets `machine` status, provenance and audit.                          |
| Batching | (superseded) Now 25 texts per model call; a press is at most 100 items from the console; hard cap 600 items/request (`413` beyond).                              |
| Failures | Per item: `{key, ok:false, reason}` and **nothing is written for that key**. Response `{done, flagged, failed[]}`.                                               |

**Language census (2026-08-30, cloud.google.com/translate/docs/languages):** `am`
Amharic (listed, marked experimental), `om` Oromo, `ti` Tigrinya — all three are
supported by v2, so no provider switch was needed. A target absent from the
cached list is refused per item with a clear reason rather than sent.

### Secret access pattern

`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `E2E_FAKE_TRANSLATE` (and, under
`src/server/ai/` only, the Gemini key) are read through one `serverEnv(name)` helper that reads
`process.env` **inside the handler**:

- **node serve** (DEC-019 Nitro node-server, used by CI): real `process.env`.
- **cloudflare serve** (workerd + `nodejs_compat`): bindings are injected into
  `process.env` per request — a module-scope read returns `undefined`, which is
  why every read is in the handler.

No `VITE_`-prefixed name is read on this path; `VITE_*` compiles into the client
bundle and would ship the key to the browser.

### FAKE MODE (CI spends nothing)

`E2E_FAKE_TRANSLATE=1` skips the models and returns a deterministic
`⟪<target>⟫ <source>` per item. The rest of the pipeline — gates, chunking,
writer RPC, validator, provenance, revisions — runs unchanged. A source
containing the literal `E2EBREAK` yields output with all `{tokens}` dropped, so
the validator's flag path is exercised (TR-13). The flag is set on the three
E2E-serving CI jobs and on nightly; **a normal build never sets it.**

### UI

`strings-page.tsx` gains a per-row **AI translate** control (inside
`StepUpGate`, hidden for the base language and without `translations:machine`)
and `ai-bulk-bar.tsx` — count-labelled bulk fill with a confirmation dialog,
live progress and an inline summary (`done / flagged / failed`, failed keys
listed). **Deviation, stated:** no `<Toaster />` is mounted and `__root.tsx` is
out of this task's scope, so the summary is an inline `role="status"` live
region rather than a toast — same information, no silent success (F4).

Machine output is **provisional**: it lands as `machine`, and the coverage gate
counts approved rows only, so a human still approves before a language ships.

### On the route boundary and the AI gateway (Foundations turn 19, INC-861, INC-876)

The table above is the U4c record; since turn 19 the route reads as follows.

- **Boundary.** `POST /api/translate` is a `defineRoute` with staff `translations:machine` (defineRoute's own 401/403/503 for no bearer, no session, no permission or auth down), a 1 MiB body ceiling (`payloadTooLarge`), JSON only (415), strict UTF-8, and `TranslateBody` (`src/lib/schemas/translate.ts`): optional `scope` `ui | entity`, `target_lang` trimmed and lower-cased then `^[a-z]{2,8}(-[a-z]{2,8})?$`, 1…600 strict items `{ key, source, context? ≤ 500 }` and, for the entity scope, `type ∈ category | location | attribute`, a uuid `id` and a non-empty `field`. Its badShape keeps today's order and statuses and answers a code per fault (INC-1354, `issueWord`): `badShape` (was `invalid json body`), `badScope`, `badLanguage` (the `target_lang`), `noItems`, `tooManyItems` at 413, `badContext`, `contextTooLong`, `badItem`, `badEntityItem`; an unknown top-level key is `badShape`, an unknown item key `badItem`. The console draws the words it drew for the sentences (`TRANSLATION_REFUSALS`). `GET /api/translate` is a `defineRoute` with staff `translations:manage`.
- **The scope door.** `translation_scope_ok(target)` as the caller, before any provider call or spend (false → 403 `languageNotAssigned`); the door already ORs `translations:manage`, so the route reads no permission itself.
- **The provider.** `translationLanguages()` (gateway) checks the target unless the stand-in (unsupported → 422; no key → 503, any other failure → 502, `{ error: "internal error" }`), then 100 texts per `aiCall("translation")` — gate, key, audit row, the meter (characters sent, per chunk) and the stand-in inside the gateway (docs/features/ai-gateway.md). The FIRST chunk's gate answer (`gate: true`) is today's 409/503 `machine translation is switched off (<staff|budget|unavailable>)` before anything is written; any other failed call, on any chunk, marks that chunk's keys and writes nothing for them. GET answers `{ languages }` from the same list.
- **Fixed per-item reasons** (INC-447): `failed[].reason` is a code, never a provider's or Postgres's text — `providerUnavailable` (the chunk's call failed), `providerNoText` (no text for that item), and the writer's refusal by its message: `permission denied` → `permission`, `step-up required…` (bare, `: no verified factor`, `: verification expired`) → `stepUp`, `not assigned to this language` → `scope`, `base language rows are sync-owned` → `baseLocked`, `unknown translation key` / `unknown entity` / `unknown entity field` → `unknownTarget`, `empty machine value` → `emptyValue`, anything else → `writerFailed`. The writer's own text is logged with its key.
- **The client.** `postTranslate` / `listProviderLanguages` (translations-service.ts) call `callRoute("/api/translate")` with `auth: "required"`: a refusal throws the route's words (fallback `translation request failed (<status>)` / `language list failed (<status>)`), signed out throws `not signed in`, unreachable throws `… failed (0)`, and a 2xx payload is narrowed by shape guards. `translationRefusalKey` reads them through `readRefusal` with `TRANSLATION_REFUSALS` (`permission`, `stepUp`, `scope`, `baseLocked` → their keys; every other reason → `admin.translations.error.generic`), and `serverMessage` gives anything the reader knows — a reason, a door code, a route word — no detail line (ruling R4; F1-3), so the row screens show the translated message alone. The writer's refusals reach the route as the machine doors' codes (`permissionDenied` → `permission`, `permissionDenied:language` → `scope`, `baseLocked`, `unknownKey` / `unknownEntity` / `badValue:field` → `unknownTarget`, `required:value` → `emptyValue`, anything else → `writerFailed`; TRR-6).
- **Key handling.** The key is read inside the adapter and travels only in the `x-goog-api-key` header (INC-829); both provider calls have deadlines.

### Stage 2 part 3 — the route in ten steps, the two models, the checks and the verdict (ACT-037, DEC-575, DEC-580, DEC-581)

`POST /api/translate` after this part: (1) `defineRoute` as above, the body gaining the optional item key `usedOn` (up to 12 screen names of up to 80 characters; anything else is `badItem`); (2) the scope door, then **the kit as the caller** — `admin_translation_pipeline_kit(lang, keys)` answers the language's names, guide, terms, keep list and examples (`badLanguage` → 422, `permissionDenied:language` → 403 `languageNotAssigned`, `baseLocked` → every item fails `baseLocked` and no model is asked; the interface scope reads it with the request's keys up to 100 items, the Data scope and a larger request with none); (3) the press dial, after the kit, so a refused target spends no press; (4–6) `src/server/translation-pipeline.ts`: each text's white space is set aside and put back and its placeholders travel as markers, an item over 5000 characters is not sent (`providerNoText`), an empty one fails `emptyValue`; chunks of `TRANSLATION_BATCH` = 25, at most four asked together, through `aiCall("site_translation")`; code's level-one checks (`checkSiteText`, `src/server/translation-checks.ts`) against the kit's whole term and keep lists; then ONE `aiCall("translation_review")` per chunk for the items no check holds, never when the two stamps name one model; a failed translator chunk writes nothing for its items (the first chunk's gate answer is today's 409/503), a failed review fails nothing (the items carry `reviewUnavailable`); (7) the caller's own writer per item, as before; (8) for each text the door wrote, and no other, the verdict through `recordTranslationVerdict` (`src/server/translation-verdict.ts`, the one hand that holds the server's key; `ui_translation_verdict` / `entity_translation_verdict`) with the exact text written, the request's English text as `p_source` (the database answers `stale` unless it is its own, DEC-581), the codes, the review word, the task stamps and the caller as actor; a failed verdict call is logged and the item's outcome is `unrecorded`; (9) the flag read-back; (10) `{ done, flagged, [flagRead], failed, outcomes: [{ key, outcome, codes, review }] }`, `outcome` one of `gone | stale | approved | passed | held | unrecorded`.

**What a press tells the translator (lane LRT, item 1).** Every item reaches the route through one of two makers, and `src/features/admin/translations/name-context.census.test.ts` (NCG-1, NCG-2) refuses an item built anywhere else. `uiItemOf` (`bulk-collect.ts`) makes an interface item: the key's note as `context` when it is not empty, and the screens it is used on as `usedOn`; the bulk run and the row's button both use it. `entityItemOf` (`name-context.ts`) makes a name item: its key is `entityRowKey` (`type:id:field`, so two answers of one question are two keys) and its `context` is the name's place in the catalogue, written by the pure builder `nameNote` in English from the catalogue's English names — for a question (field `label`) the categories that ask it, its help text, its answers and its unit; for an answer (field `option:<value>`) its question, that question's categories and the answers beside it; for a category (field `name`) its parent, its other parents, the names under it, the questions it asks and the names beside it; for a place (field `name`) its kind (the row's own value) and what it lies in. Facts are whole, joined by `; `, the most useful first; a list names five and then counts the rest; a fact that would take the note past 500 characters (`NOTE_CHARS_MAX`, proven equal to the route's `TRANSLATE_CONTEXT_MAX`) is left out whole. The lists come from the features' own readers as they stand (`listAttributes`, `listAttributeCategories`, `listCategories`, `listLocations("")`) through `name-catalogue.ts`, which arrives on demand (`loadOnce`), reads only the lists the kinds in hand need (a place needs the places alone), reads them after the confirm's press, and keeps each in the query cache for five minutes. Three states are drawn at the bar and in a name row's place: being read (the button waits), not read (the one failure notice with Retry) and not readable by the role (`useMayCall` over the readers' doors; its own sentence); in the last two nothing is sent.

**The count of flagged rows (INC-1561, cursor-stage2-b6).** `admin_machine_translation` answers `{ ok: true, flagged }` — the row's `flagged` after the core wrote it, read by key and language in the same call — and the route counts `flagged` from each write's own answer (the table's "Response `{done, flagged, failed[]}`"); its read-back of `admin_list_translations` is gone. A write whose answer lacks `flagged` makes the response's `flagged` null with `flagRead: "failed"` (a typed absence, never 0). The entity writer carries no placeholder flag and is unchanged. Tests: RFL-2, RFL-4, RFL-5 (`translate.route.test.ts`).

`GET /api/translate` answers `{ languages: [{ code, name }] }` from the runtime (`translation-languages.ts`: two-letter codes that are their own canonical form, named by `Intl.DisplayNames` in the fallback language, ordered by name, once per process) — no provider, no key, no stand-in branch; a language that has only a three-letter code cannot be added through the picker until it is reworked.

The console's call (`postTranslate`) carries its own 150-second deadline (`TRANSLATE_CALL_MS`): one press is up to four translator calls together under 60 seconds, one review round under 30, then up to 100 writes each followed by a verdict. Tests: TRR-12…20 (route), TXC-1…15 (checks), TXV-1…4 (verdict module), TXL-1…2 (list), TRS-12 (deadline), GWC-11…13, AIG-50…55; browser TR-48 (verdicts through the app) beside TR-47.

### Translate again — a text that stands is replaced only by a better one (lane CTA, DEC-978, DEC-979)

A body with `again: { person: boolean }` (strict; at most `TRANSLATE_AGAIN_MAX_ITEMS` = 100 items, `tooManyItems` beyond)
asks for texts that may already have a translation. A body without it answers exactly as above. The ten steps stand and
four are added:

- **What stands** (after the kit, before the dial). `readStanding` (`src/server/translation-standing.ts`, the one hand that
  reads it with the server's key, after the caller's permission and language scope have answered; GWC-17) reads each item's
  English, text, status, change mark and whether a person wrote it, and the language's AI approval with its stamps. An item
  is left, with one word: `catalogue` (a name in the catalogue's own second language, which the catalogue's files write),
  `changed` (the request's English is not the database's), `person` (a person wrote it and `again.person` is false; an
  interface text is a person's when no machine wrote it since and its status is `edited`, or its origin is `manual`, or its
  history holds a `save` — a first save made before cursor-stage2-scr wrote no revision, so the history alone misses it;
  a text a sync shipped and nobody touched is not a person's; one old case leaves no mark and reads as not a person's: such a
  first save, approved and then re-marked by a sync, never saved again), `approvalOff` (it is approved and the approval is off or was opened
  under other stamps than the pair in use: a new text would leave the site). The history is read by keyset to its end. A
  press with nothing to take spends nothing and asks no model.
- **Its own dial**, `machineTranslateAgain` (120 presses an hour): 120 × 100 is the writers' hourly 12,000 (DMT-4).
- **No old wording reaches the translator.** The kit is read with no keys, so it carries no examples. After the checks and
  the review, `compare` (`src/server/translation-again.ts`) asks `translation_versus` for the texts that passed and have one
  standing, 25 a call, the new text first for an odd place and second for an even one. Only the better new text is written:
  otherwise the item is left as `kept`; a new text the checks or the review hold is left as `held` with its codes and review
  word; a comparison that does not answer fails the item as `providerUnavailable`. Where nothing stands the text is written
  as an ordinary press writes it, held or not.
- **Still standing.** What stands is read again before the first write; an item whose English, text, status or change mark
  moved is left as `changed`. A failed reading answers 500 and nothing is written. A person's save between that reading and
  the item's own write (seconds) is still overwritten, as in an ordinary press; the history keeps an interface text's old words.
- **The stop.** A verdict over an approved text that did not arrive is asked once more. When a write over an approved text is
  not approved again, the press writes over no further approved text (they are left as `approvalOff`), and the log names the key.

The answer adds `left: [{ key, why, codes, review }]`, `why` one of `TRANSLATE_LEFT_WHYS` (`src/lib/schemas/translate.ts`).
Tests: TAR-1…10 (route), TSTD-1…6 (reading), DMT-4, GWC-17; browser TR-50.

**The console's run (lane LRT, item 2).** `AgainBar` (`src/features/admin/translations/again-bar.tsx`) stands under the bulk
fill in both scopes, never in the view of texts no longer used. The page's filters are its scope, fixed when it starts; the
confirmation reads the count from the list's own door, says that approved texts stay while the language's AI approval is off,
and asks whether a person's texts are included. `runAgain` (`again-run.ts`) reads a page after the last key, sends it as one
press and moves its place only when the press has answered. At the hour's limit it waits until the route's `resetsAt`. It stops
with its reason, and Go on starts at the texts still to be asked: the person's Stop, a second sign-in that ended (those texts are
asked again after it), a press the AI answered for none of, a failed read or press; names written in the catalogue's own files
end it. It lives with the page: leaving ends it after the press in flight, and a run over the whole language is offered again
where it stood (`again-place.ts`, per account in this browser; a filtered run holds typed text and is not kept). One run at a
time in a browser, by the browser's own lock (`navigator.locks`). Tests: AGN-1…9 (run), AGN-10…11 (place), AGN-20…27 (screen),
TRS-13, TCD-6, NCG-1; browser TR-52.

**The term check reads word forms.** Before `checkSiteText` the pipeline asks `termsLeftToJudge`
(`src/server/translation-word-forms.ts`) which agreed words already stand in the translation in a form their script writes:
in the Ethiopic syllabary an ending changes the word's last letter to another vowel order, so the last letter of each word
of the entry is read as its whole row of eight (U+1358 to U+135A, three consonants in one row, are read letter for letter).
The letter check judges the others. Any other script is read letter for
letter, case folded. It is a rule of a script, never of a language, and it stands apart from the checks module, whose text
is one of the screening rules' own (CF-SCW-2). Tests: TWF-1…3.

### Stage 2 part 4 — a language's test and its switch (ACT-037, DEC-575, DEC-577, DEC-582)

A language's `ai_approval` switch is opened only under a passed test. `languages.ai_approval_tasks` holds the stamps
(`task`, `version`, `model`) of the translator and the reviewer of the run it was opened under (null while it is off),
and `ai_approval_shut_at` the time evidence last closed it (a manager's own off is not evidence). A verdict approves a
text with no person only when its note's stamps hold every stamp the switch was opened under (`translation_ai_approval_take`);
any other stamps close the switch through the one closer, `translation_ai_approval_shut`, and the verdict answers `passed`.
`admin_set_language_ai_approval` is the one door that writes the switch: on reads the language's newest run and answers
`testNotPassed` with the detail `none`, `running`, `failed`, `abandoned` or `outdated`, otherwise opens it under that run's
stamps; off clears the switch and its stamps.

The test (`translation_test_runs`, `translation_test_items`, both born closed to the browser roles): `admin_start_translation_test`
draws 200 base texts (the first 50 with a placeholder and the first 150 without, in the order of `md5(key)`) and refuses a
backend that holds fewer (`sampleTooSmall`). `POST /api/translate-test` (staff `translations:manage`, strict body `{ lang, run? }`,
2048 bytes) runs one chunk of 25 texts a call: no `run` starts one through the caller's own door; every call after sends the run
back until the state is not `running`. Its order — the boundary, the start door, the chunk, the kit, the press dial, the step,
the record — is in the route's header. The step (`src/server/translation-test-step.ts`) sends the chunk's items through
`translateItems` as a press does, then asks `translation_back` for each clean translation (masked by its English text's table)
beside `translation_versus` for the items that have a person's approved text, then `translation_same` for the round trip; every
answer is a code of a closed list, compared and never kept. The hand (`src/server/translation-test-hand.ts`, the only holder of the
server's key for the test, GWC-15) reads a chunk, the kit's core and records what the step found for the run of the staff member who
started it. The database counts and judges: it closes the run by its own count through `translation_test_bar`, the one place the
bar's numbers stand, writes the audit rows, and closes the switch when a newer test fails. A step that fails (a gate, an unavailable
model, one model for both stamps) records nothing and may be sent again; a refusal carries the run.

Tests: AIG-56…59, GWC-14…16 (the tasks, their pair and their version record `scripts/conformance/ai-task-versions.txt`), TTS-1…5
(step), TTH-1…5 (hand), TLR-1…6 (route); browser TR-49 (a manager's test of a scratch language to its end, the switch, a press with
no approver, and the first press under other stamps) beside TR-47 and TR-48, which open their scratch languages under stamps.

## Revisions (U4c)

Migration: `supabase/migrations/20260830045700_f5a61050-8b29-4773-befc-d8200d364596.sql`
(declared mark `20260830060000`).

`ui_translation_revisions` captures the PRIOR `value`/`status`/`machine` before
every mutating write, from all three writers (`admin_save_translation`,
`admin_machine_translation`, `admin_set_translation_status`). RLS is deny-all
with no `anon`/`authenticated` SELECT grant: history is read by service-role
tooling and by the audit trail, never by the browser.

A save or a machine text into a key with no row for the language is captured too
(cursor-stage2-scr, INC-1954): `prev_value` null, `prev_status` `untranslated`,
`prev_machine` false. So `ui_text_written` knows that a person wrote a first
save, and a first import can be undone, back to an empty text. Nothing is filled
back: a first write made before that migration has no revision, and the latest
`admin_set_translation_status` (`20261114130400`) captures nothing, so a key's
history is still not proof that nobody wrote its text.

### Runbook

1. The Gemini key is the one deploy secret machine translation needs (stage 2 part 3;
   `GOOGLE_TRANSLATE_API_KEY` is no longer read and may be removed after the bundle's
   production apply). Never in code, never `VITE_`-prefixed.
2. Sync keys from the languages page, then open a language.
3. Bulk-fill or per-row translate; review flagged rows first (placeholder
   mismatches), then approve.
4. Publish the language only after coverage reaches 100% approved.
5. Provider outage: failures are per item and listed in the summary; nothing is
   written for a failed key, so re-running is safe and idempotent.

## Entity translations — U4d adoption (2026-08-30)

Migration: `supabase/migrations/20260830080548_da0dfee5-6066-4087-b96b-dacfbac5c2a2.sql`
(declared mark `20260830090000`).

| Surface                                    | Caller                 | Notes                                                                                              |
| ------------------------------------------ | ---------------------- | -------------------------------------------------------------------------------------------------- |
| `get_entity_bundle(p_lang)`                | anon + authenticated   | Approved rows only, `{type:{id:{field:value}}}`; `{}` for a non-public language                    |
| `admin_save_entity_translation(...)`       | `translations:update`  | step-up + scope, audited (`entity_translation.save`)                                               |
| `admin_set_entity_translation_status(...)` | `translations:approve` | `approve` \| `clear`, step-up + scope, audited                                                     |
| `admin_list_entity_translations(...)`      | `translations:view`    | Category+location universe LEFT JOINed onto the language, so untranslated names have a denominator |

**Machine translation for entities is DEFERRED** — no `admin_machine_entity_*`
writer exists; entity machine fill rides the REQ-004 engine. The console says
so in helper text rather than hiding the absence.

### Fallback chain (the overlay law, entity flavour)

**DB[lang] ▸ the row's own `name_am` column ▸ `name_en`.** One resolver,
`entityName(type, row, bundle)` in `src/i18n/entity.ts`, is called by EVERY
read site (law B2); `src/i18n/bundle.ts` fetches the bundle and
`I18nProvider` exposes it as `entities`. A failing or empty bundle logs
`[i18n] entity bundle fallback for <lang>: <reason>` and is otherwise
invisible.

Read sites adopted (census): `src/components/marketplace/listing-card.tsx`
(listing location), `src/components/shell/app-rail.tsx` (category label),
`src/components/shell/breadcrumbs.tsx` (category crumb),
`src/components/shell/location-selector.tsx` (cascade picker).
`src/features/feed/use-feed.ts` is the data layer: it now selects
`locations(id,…)` so the bundle can be keyed. `name_am` columns are RETAINED —
they are the middle tier of the chain; dropping them is a later, explicitly
instructed migration (law E2).

**Honest limitation (SSR):** unchanged from U4b — the bundle merges
client-side, so the server still renders the base/column names.

### Backfill

97 `('category', id, 'name', 'am', name_am, 'approved')` rows, asserted equal
to the censused non-null `categories.name_am` count inside the migration
(PROOF P5). The 17 location rows from U4a are untouched.

### Console — the Data scope

`/admin/translations/$lang?scope=data` (URL-derived per INC-073; the route's
`validateSearch` parses `scope`). `src/features/admin/translations/data-scope.tsx`
renders the entity rows through the responsive `DataTable` with the same
inline editor contract as the Interface scope (`entity-*` testids keyed by the
entity UUID), and no AI control.

**THE S10 PUBLIC GATE REMAINS UI-KEYS-ONLY.** Content completeness is a METER,
not a publish blocker, until the REQ-004 era — stated in the console itself
(`admin.translations.data.gateNote`).

### Proofs (in-migration)

P1 gating denies (list/save/status) · P2 scope gate denies an unassigned
principal · P3 a non-approved row never reaches the bundle · P4 `ti` (not
public) returns `{}` · P5 backfill = 97 = census · P6 the `am` bundle carries
the category names · P7 grants read back (anon: bundle only).

### E2E

TR-14 edits and approves the real "Addis Ababa" Amharic name through the Data
scope, asserting DB truth at each step, and TR-15 (inside TR-14, after the
approve) reads `get_entity_bundle` from the browser: `am` carries the new
value, `om` answers `{}`. The prior row is restored verbatim in a `finally`.

## U4e — History drawer and one-click restore

`admin_list_translation_revisions(p_key, p_lang, p_limit)` (migration
`20260830113828_8cf6ff4a-74a2-4294-a8d9-497b76f7ef28.sql`, declared mark
`20260830120000`) is a gated `SECURITY DEFINER` read over the append-only
`ui_translation_revisions` table, which stays deny-all to client roles. It is
gated on `translations:view`, revoked from PUBLIC/anon, granted to
`authenticated`, and returns each revision's action, prior value/status/machine
flag, actor id, a joined actor display name (profile name falling back to the
auth email) and timestamp — newest first.

A string row's expansion carries a **History** control opening the drawer.
Each revision shows relative time, actor, an action chip, the prior
status/provenance chips, and the prior value (wrapped, dir-aware).

**RESTORE IS A SAVE — there is no new writer.** "Restore this value"
(`translations:update`, behind `StepUpGate`, with the line _"Restores this text
as an EDITED value — history keeps everything"_) calls the existing
`admin_save_translation`, so the server re-checks permission, step-up, scope
and placeholders, the value lands as **edited**, and the restore itself is
captured as a revision. A revision whose prior value is NULL cannot be saved —
that row offers **Clear instead**, routing to the existing clear action
(`translations:approve`).

States: loading, error, and the empty state _"No history yet — changes will
appear here."_ The drawer refetches (and the row invalidates) after any
mutation.

TR-16 seeds a scratch key, machine-translates it, edits it by hand, opens
History, asserts both rows and their actors, restores the machine value, and
proves the row is `edited` with the `⟪am⟫` marker while the revision count
reaches **three** — the restore is history too.

## U4f — the publication gate governs CHOICE (2026-08-31, INC-098)

Publication used to gate DATA only: the console could unpublish a language while
the header still offered it, because the switcher carried a static list born in
U0 (before the `languages` table existed).

Now:

- **Switcher options come from the gate's own source** — `languages` under its
  public RLS SELECT (`enabled_public OR is_base`, anon-readable by design),
  ordered by `sort`, labelled with the native name. English and Amharic keep
  their compiled labels; any further published language shows `name_native`.
- **Activation is validated** against that same list, whatever the source
  (switcher click, persisted `ethio.lang`, `?lang=` override). A non-public code
  falls back to the base language with exactly one `console.warn` — an unblessed
  catalog is never rendered. Compiled catalogs remain the fallback layer INSIDE
  a public language (law D3: `compiled.en ▸ compiled[lang] ▸ DB[lang]`).
- **Approve refuses flagged rows.** `admin_set_translation_status(..., 'approve')`
  raises `flagged rows cannot be approved — fix the placeholder first`; `clear`
  is unchanged (clearing is how a flagged row is retired).

CLASS RULE: every consumer of a gated list reads the gate's source.

## U4g — bulk approval, roster order, orphaned keys

- **Approve all reviewed** (`admin_approve_all_translations(p_lang)`) — gated
  `translations:approve` + step-up + language scope. It walks the rows whose
  status is `machine` or `edited`, unflagged and not orphaned, captures one
  `approve` revision per row before writing, then stamps
  `approved/approved_by/approved_at`. Flagged rows are SKIPPED (U4f law) and the
  base language is refused. One audit entry records `{lang, approved,
skipped_flagged}`; the RPC returns those same counts, which the console shows
  verbatim as its summary. The bar's count is the server's own `reviewable`
  statistic, never a client tally.
- **Roster order** (`admin_set_language_order(p_codes)`) — gated
  `translations:manage`, audited old→new. It rewrites `languages.sort` by array
  position; codes outside the array keep their relative order after it. The
  public language switcher reads the same column, so the console's move-up /
  move-down controls ARE the visitor-facing order. The base language stays
  first.
- **Orphaned keys** — `ui_translations.orphaned` is set by
  `admin_sync_ui_keys` for every SYNC-ORIGIN key absent from the ingested
  catalog, and cleared when the key returns. Orphaned rows are excluded from
  `admin_translation_stats`, from the coverage/publication gate and from
  `get_ui_bundle`: a key the code no longer ships can neither block publication
  nor reach a visitor. `admin_list_translations` gains `p_orphaned`, which the
  strings page exposes as an "Orphaned · N" chip.
- **Key ownership (U4g-12, INC-105)** — `ui_translations.origin` is
  `'sync' | 'manual'`, NOT NULL, defaulting to `manual`. Every row
  `admin_sync_ui_keys` inserts or upserts is stamped `sync`; orphan marking
  applies ONLY to `origin = 'sync'` rows. Rows written directly (fixtures,
  manual authoring) are invisible to the catalog payload and are never swept.
  Existing non-scratch keys (`key NOT LIKE 'e2e.%'`) were backfilled to `sync`.
  Migration proofs: a direct-inserted `manual` key survives a shrunken sync
  un-orphaned, a `sync` key absent from the payload is orphaned, and a re-sync
  clears it.

E2E: TR-19 (approve-all counts, statuses, revisions, flagged skip), TR-20
(order moves and is restored in `finally`), TR-21 (sync orphans an absent key,
stats exclude it, the chip lists it). All three work inside the `zxx` fence
language (INC-097d).

## DB-only languages (INC-107)

A published language NEVER requires a compiled file. `src/i18n/locales/*.ts`
is a SEED and a fallback, not the language registry: the operator creates and
publishes languages in the console, so a code may exist in the database alone.
The compiled loader registry is therefore a PARTIAL map — a lookup miss means
"the compiled layer for this language is `{}`", and the chain collapses to

    compiled.en  ▸  {}  ▸  DB[lang]

with exactly one `console.warn("[i18n] no compiled catalog for <lang>; DB-only")`
per language. A missing compiled layer is EMPTY, NOT FATAL. The persisted
preference and the `?lang=` override are validated by code SHAPE only; whether
a code may activate is the publication gate's call (`enabled_public OR
is_base`), never the compiled registry's.

E2E: TR-22 publishes the `zxx` fence, selects it from the switcher and asserts
the page renders (`data-app-ready="1"`, no `pageerror`), that seeded keys show
their fence values and that an unseeded key still shows English. The fence is
returned to admin-only in `finally`.

## U4j — data-layer AI and guided language creation

**Data-layer AI.** The Data scope is no longer AI-less. Per-row and bulk
machine fill run through the SAME `/api/translate` route as the interface
scope (`scope: 'entity'`, items carrying `type/id/field`) and land through ONE
writer, `admin_machine_entity_translation`: same gates (`translations:machine`
→ step-up → language scope), same status machine (`untranslated|machine →
machine`, an `edited`/`approved` row is never overwritten), same audit
old→new. The placeholder validator does not apply — content names carry no
tokens. Everything the provider returns is PROVISIONAL: it lands `machine` and
still needs a human approval.

The bulk bar is one component with a `scope` prop (law B3), so the confirm,
chunking, progress and summary are identical in both scopes; only the collector
and the writer differ.

**Two meters, one gate.** The roster shows an INTERFACE coverage meter and a
CONTENT coverage meter per language (`admin_entity_translation_stats` over
category and location names). Publication stays gated on interface coverage
alone — the page says so under the table (`translations-meter-note`); the
content meter is a meter, never a blocker.

**Guided language creation.** `GET /api/translate` (manage-gated, caller
context, fake list in CI) returns the provider's supported target languages, so
a language the console offers is one the AI can actually fill. Picking an entry
fills the code and English name, derives the native name with
`Intl.DisplayNames` and the RTL flag from the script list — both editable.
Countries come from the `countries` reference table into
`languages.country_codes`, validated against `public.countries` by trigger; the row's three dots
change them later (`language-countries-dialog.tsx`, LWM part 2), and a save that names no
countries leaves the stored ones alone.
Fence codes (`zx*`) are never offered. "Not listed — enter manually" reveals
the original free-text form: the guide is help, never a wall. A failed provider
list is SAID (F4), with the manual form as the way through.

E2E: TR-24 (fence language, two axes-namespaced scratch locations) asserts a
per-row machine write and a bulk sweep reaching the second row, plus the data
meter's presence; TR-25 (desktop-only, `@global-state`) creates through the
picker a language the roster does not hold, drawn from the picker's own list
(`drawPickerLanguage`, INC-1588; it was `sw`), with a derived native name and
one country, and deletes it in an `afterEach` hook.

## U4j-3 — the Data scope enumerates the entity UNIVERSE

**Walk finding.** A language with no `entity_translations` rows showed an empty
Data scope: nothing to translate, so nothing could ever be translated. The law
is now explicit and proved in-migration:

- `admin_list_entity_translations(p_lang, …)` returns the UNIVERSE — every
  active category and every active location, field `name`, with the English
  source — LEFT JOINed to `entity_translations` for `p_lang`. A missing row is
  `status = 'untranslated'`, `value = NULL`. `p_status`, `p_search`, `p_limit`
  and `p_offset` all apply to the JOINED result, so filters and pagination see
  the same universe the meter counts.
- Ordering is `etype, elabel, eid`. The entity id is a UNIQUE tiebreak: two
  locations may share a name, and without it LIMIT/OFFSET paging — which the
  bulk collector walks page by page — could skip or repeat a row.
- `admin_entity_translation_stats(p_lang)` counts the same universe:
  `total = active categories + active locations`, and `untranslated = total −
the existing rows whose status is not 'untranslated'`.
- The writers (`admin_save_entity_translation`,
  `admin_machine_entity_translation`) are UPSERTs, so the FIRST write on a
  universe row CREATES it. Bodies unchanged; grants restated (INC-074),
  including `service_role`.

**UI unchanged.** `data-scope.tsx` and `ai-bulk-bar.tsx` already render from
these RPCs; the empty state now appears only when the universe itself is empty.

**Proofs (in-migration).** The gated RPCs cannot be CALLED during a migration
(`auth.uid()` is NULL, so `has_permission` refuses), so the proof runs the
universe SQL against a fresh scratch language (`zxx-pf`, reaped in the same
block) and asserts `total = untranslated = count(active categories) +
count(active locations)`; one machine row then moves `untranslated` to
`total − 1`. It then asserts the SHIPPED bodies contain that same universe join
and the unique `ORDER BY` tiebreak, so the counted SQL is the deployed SQL, and
reads the grants back (anon: none; authenticated + service_role: EXECUTE).

**E2E.** TR-24 asserts the scratch location has NO row in the fence language,
that the Data scope nonetheless lists it as `untranslated`, that the bulk bar's
work count is non-zero before any write, and that the count drops after the
sweep. Both scratch locations are reaped in `finally`.

## U4k — Data-scope approval, status chips and dual meters

Walk findings (om/ti): content names could be machine-filled but never approved
in bulk, so the entity bundle stayed empty for a language whose Data scope was
full of `machine` rows.

- Writer: `admin_approve_all_entity_translations(p_lang)` — gates
  `translations:approve` → step-up → language scope, then moves every
  `machine`/`edited` row of that language to `approved` with `approved_by/at`,
  writes ONE audit entry `{lang, approved}` and returns `{approved}`. The base
  language is refused. The entity layer has no flag or revision machinery, so
  there is no skipped-flagged count and no per-row revision capture (the UI
  layer keeps both). Law E6: zero rows approves zero and SAYS so.
- UI: `ApproveAllBar` takes `scope: 'ui' | 'entity'`; the entity confirmation
  states that content names will go live for the language. The Data scope also
  renders the Interface scope's status chips (All / Untranslated / Machine /
  Edited / Approved) with counts from `admin_entity_translation_stats`, wired to
  the existing `p_status` filter.
- The language page header shows BOTH meters side by side
  ("Interface X/Y · Content A/B"), so untranslated content work is visible the
  moment a language is opened.
- TR-26 walks it in the approval fence: bulk AI → approve-all through step-up →
  DB truth per key is `approved`, chips move, summary carries the count.

## U4h — the device ★ (default language) and dynamic hreflang

### The star is a DEVICE choice

A visitor's default language belongs to the DEVICE, not the session: it must
survive sign-out, session expiry and a cleared auth cookie. It is therefore
stored twice:

- `localStorage["ethio.lang.star"]` — the durable client record, read first;
- cookie `ethio_lang_star` — the only channel SSR can read (`SameSite=Lax`,
  one year, path `/`). It carries a language CODE and nothing else.

D237 (Foundations turn 1): the pick IS the star. The menu is one radio group —
picking a language stars it (both records written, SSR reads the cookie) and
syncs the account preference; the item's own indicator (`aria-checked`) marks
the choice. The separate ★ control is gone, and with it the `language.star` /
`language.starred` strings (retired; read by nothing). The setter REPLACES
rather than appends, so the one-favourite invariant is structural rather than
policed.

### Precedence at boot

```text
URL ?lang= override  ▸  device ★  ▸  last used language  ▸  base (en)
```

The ACCOUNT's `profiles.preferred_language` is not in that chain. It is a
CARRY, applied at most once per load and only onto a device that has never
starred anything: it then writes the device star, which is what makes it
outlive the session. A device that already starred a language is never
overwritten by an account.

Starring while signed in syncs UP fire-and-forget through
`user_set_preferred_language(p_code)` — a `SECURITY DEFINER`, own-row-only,
audited RPC that refuses any code that is neither the base nor
`enabled_public`. Direct column UPDATE is revoked for `authenticated`, so the
RPC is the only entry point. Signed out is the ordinary case, not a failure.

The publication gate still has the last word: a starred language that is later
unpublished falls back to the base with exactly one warning, and the star is
cleared so the next load cannot resurrect it.

### SSR: `lang`, `dir` and hreflang

Head-composition census: `<html lang|dir>` is composed in exactly one place —
`RootShell` in `src/routes/__root.tsx`. Every `<meta>`/`<link>` is composed by
a route's `head()` and printed by `<HeadContent />` in that same shell; there
is no other head surface. Per-page titles/descriptions stay in their leaf
routes; the root owns the app-wide tags and the hreflang alternates.

The root loader reads the star cookie (validated by SHAPE only — the client
reconciles against the gate) and the anon publication list, so the first byte
already carries the right `lang` and `dir`. Public pages emit one
`rel="alternate"` per published language plus `x-default`, with absolute URLs
(law G1); admin/settings/auth/dev paths emit none. Publishing a language in the
console changes the emitted set with no code change.

### Coverage

- Unit (`src/components/language-switcher-star.test.tsx`): pressed state, the
  one-favourite invariant, and a DB-only language being starrable.
- E2E (`e2e/shell.spec.ts`): TR-27 (a signed-out star survives reload, sign-in
  and sign-out), TR-37 (the account carries onto a starless device and writes
  the star; a device star beats the account), and TR-28, the hreflang set equalling
  the anon gate list.

## U4i (Tier B) — context, used-on map, length advisories, cacheable bundles, transfer, pseudo

Seven seams landed together on migration `20260901234603`; nothing here is a new
read path for the public site — the marketplace still reads exactly `get_ui_bundle`.

### ① Context notes

`ui_translations.context` holds a translator note on the BASE row, so a key
carries one note across every language. `admin_set_key_context` is the only
writer (gated `translations:update` + step-up), the note renders in the row
expansion, and it is what the editor reads before choosing a wording.

The note travels to the AI route as `items[].context`, is validated there
(string, ≤500 chars) — and stops at the provider boundary. **Stated limitation
(law A3):** Cloud Translation **v2** accepts only `q`, `source`, `target`,
`format`; it has no context/hint/domain/glossary field (those are v3 glossaries
and adaptive datasets). Appending the note to `q` would translate the note into
the output, so the route deliberately does not. The field is carried, not
dropped: a future v3 adaptive call reads it with no client change.

### ② Used-on map

`scripts/i18n-usage-map.ts` scans `src/` for literal `t("key")` call sites.
Dynamic call sites are COUNTED, never guessed — the console shows the literal
sites it knows and the map states how many it cannot resolve.

The map is generated by the build and never committed (INC-1295, cursor
bundle 8b): `usageMapPlugin` (wired in `vite.config.ts`) makes the client build
emit `/i18n-usage.json` into its output, which the server serves, and write the
reviewable copy `docs/generated/i18n-usage.json`; the dev server answers
`/i18n-usage.json` from the tree on each request. Both paths are git-ignored.
An empty map fails the build. Proven on `bun run build`, on a build with no bun
on the path (the published site is built by the hosting platform's own
builder; the repository's build script is `vite build`), and on the dev server. `bun run i18n:usage` writes the docs copy for a reader. CI job
`i18n-usage-map` builds and runs `scripts/i18n-map-guard.ts` over the build's
two copies, each of which must equal a fresh generation. The console reads the
static asset at the same address as before — no new RPC.

### ③ Length advisories

`isOverlong` compares a translation against its base value by grapheme count and
warns past the threshold. ADVISORY ONLY: it renders as a Badge next to the row
and never blocks a save. Truncation is a design fact, not a data error.

### ④ Cacheable bundles

`GET /api/i18n/:lang` serves the approved bundle with
`ETag: "<lang>.<get_ui_bundle_version>"` and `max-age=300`, answering `304` on a
match. `fetchUiBundle` tries the GET and falls back to the `get_ui_bundle` RPC
on any failure, so the D3 overlay chain is unchanged: DB ▸ compiled[lang] ▸
compiled.en. The version is `md5` over the approved rows' count and newest
`updated_at`, and an unpublished language yields the constant `"empty"` version
beside `get_ui_bundle`'s `{}`.

### ⑤ Transfer (CSV / XLIFF)

`io-formats.ts` writes and reads RFC 4180 CSV (`key,source,translation`) and
XLIFF 1.2 (CDATA-wrapped). Import goes through `admin_import_translations`,
which runs the gates once up front (F5) and then writes each row through
`admin_save_translation` — same validator, same revision capture, no bypass.
Unknown or orphaned keys are SKIPPED and counted; an empty file is a refusal.
The summary states imported / flagged / skipped.

### ⑦ Pseudo-localization

`pseudoize` accents Latin letters, pads to +40%, and wraps in `⟪…⟫` so a clipped
string visibly loses its closing bracket. Placeholders are masked out first, so
every `{token}` survives verbatim and the server validator cannot flag the
generator's own output. Rows land in the reserved `zxa` language through
`admin_machine_translation`, i.e. `machine`, unapproved, and revertible through
History. `admin_set_language_flags` REFUSES `enabled_public` for `zxa` by rule:
the pseudo catalog can never reach a real user.

INC-1137 (the app-fixes turn, part F) — the generator fills from the BASE
language's keys, never from the target's rows. `admin_list_translations` lists
only the rows the target already owns, so a `zxa` just created had none and the
run wrote nothing while reporting 0 written, 0 failed. `usePseudoGenerate`
(`use-translations.ts`) now takes the languages roster the page already holds
(`PseudoBar`'s `roster`; Generate stays disabled until it is read): its one
`isBase` row names the base (zero or several refuse with `noSingleBase: <n>`
before anything is written, spoken by `translationRefusalKey`). The base's live
keys (`orphaned === false`) are read ONCE through `fetchAllTranslationRows` —
`readAllPages` over `admin_export_translations`, keyset by key (`WHERE
t.lang_code = p_lang AND (p_after IS NULL OR t.key > p_after) ORDER BY t.key`,
migration 20261012101642 :43–45), a list the run's own writes never change —
and each is written by `admin_machine_translation`, which creates the target's
row. The summary is `{written, failed, total, failedKeys}`, `total` being the
keys read; a refused write and an empty source are named, the first twenty under
`admin.translations.ai.failedList` (`strings-pseudo-failed`). Proof: PSG-1…5
(`pseudo-generate.test.tsx`), each red on the old generator; TR-30.

## U4i-3 — walk findings (INC-122)

- **Context note renders.** The saved note is its own paragraph under the
  English source (`string-context-value-<id>`) for EVERY reader; the
  manage-only input sits beneath it. Previously a manage holder saw the input
  ALONE, so a saved note produced no visible text. The just-written value shows
  immediately and stands down (equality-guarded) once the refetch carries it.
- **Used-on = pages.** `scripts/i18n-usage-map.ts` walks the static import
  graph from every file under `src/routes/**` and reports the ROUTE PATHS that
  reach a call site (e.g. `/admin/translations/$lang`). A file no route reaches
  reports `component: <name>` — the honest answer, never an invented page.
  Routes sort before components. The CI freshness guard is unchanged.
- **Length chip.** The advisory is dressed as an amber (`--gold`) outline chip
  labelled `Long ×4.8`, with the full sentence as its title. Behaviour is
  identical: advisory only, never a flag, never a block.
- **Import no-op law.** The importer normalises both sides identically (CRLF →
  LF, trailing whitespace dropped) and SKIPS rows whose value did not truly
  change; only real diffs reach `admin_import_translations`. An untouched
  export re-imported writes nothing, so an approved row can no longer be
  demoted to `edited` by round-trip noise. The summary gained an `unchanged`
  bucket.
- **Pseudo button.** It now lives on the Languages roster
  (`pseudo-generate`, manage-gated) behind a confirm dialog naming `zxa`. It
  used to render only inside the BASE language's strings page below the export
  bar, where an operator had no reason to look.

### Coverage (U4i)

- Unit: `pseudo.test.ts` (placeholder survival, expansion, threshold),
  `io-formats.test.ts` (CSV/XLIFF round trips, malformed rows counted),
  `bundle.test.ts` (ETag derivation).
- E2E (`e2e/admin-translations.spec.ts`): TR-29 exports real CSV bytes from the
  browser and imports an edited file, asserting per-key DB truth and that an
  unknown key is never invented; TR-30 fills `zxa` and proves the publication
  refusal (`@global-state`, one project; it runs, and gates, in the per-push
  serial lane — INC-1148).
- U4i-3: `io-formats.test.ts` adds the no-op law (untouched export re-import =
  `{changed: [], unchanged: N}`); TR-29's addendum approves the scratch row,
  re-imports the SAME file and asserts the approval survives with no new
  revision; TR-30 drives the roster button and its confirm dialog.

## U4i-4 — export-all, language deletion, switcher density (INC-123)

**Export is catalog-scoped.** `fetchAllTranslationRows()` reads the whole
language until it is exhausted. The console's search/status chips are NOT
applied to an export; the button's tooltip says so. Files are named
`<lang>-<scope>-<yyyymmdd>.csv|.xlf`.

**The export reads by key (bundle 11 turn C6, INC-568 — INC-452's class).** It
used to page the console's list RPC by offset, 200 rows at a time, so another
writer adding or removing a row in the language between two pages repeated or
dropped a row of the file (CI on 2fb73b85: 2,252 rows exported where 2,251
stood; TR-29's flakes, INC-345). It now reads `admin_export_translations(p_lang,
p_after, p_limit)` through `readAllPages` (src/lib/read-all-pages.ts): each
next page is asked for after the last key it already has, at most 1,000 rows
(`EXPORT_PAGE_SIZE` = `PAGE_ROWS`), ending on a short page; a failed page fails
the export; a page that makes no progress throws. The door is
`translations:view`, read only, every status and orphaned or not, with the base
language's value and context — the same rows the list returned for the export.

**TR-29 judges the export by rows it owns (bundle 11 turn C15, INC-580).** Turn
C6 had TR-29 require that the fence language hold at least one non-scratch row
both before the click and after the download. Those rows are not the test's:
each run's setup reaps fence rows older than an hour (e2e/global-setup.ts), so
after a quiet hour the language holds none, and TR-29 failed on both attempts
in run 38307275746. The "nothing dropped" check still reads whatever the
language held at both readings; its positive control is now the test's own
three keys, seeded before the click and each in the file exactly once.

**Deleting a language** (`translations:manage` + step-up) runs entirely
server-side in `admin_delete_language(p_code)`:

- refuses the base language, and refuses any `enabled_public` language with
  "unpublish it first" — the message names the remedy;
- deletes, in order, `translator_languages`, `ui_translations`,
  `entity_translations`, `ui_translation_revisions`, then the `languages` row;
- writes ONE audit entry (`language.delete`) carrying the per-table counts and
  returns them to the caller.

`admin_language_delete_preview(p_code)` is the read-only twin the dialog uses
for LIVE counts before anything happens. The dialog names what disappears,
keeps its action disabled until the operator TYPES the code, and only then
enters `StepUpGate`. Success is an inline `role="status"` line with the server's
counts (this app mounts no `<Toaster />`). UI disabling of base/published rows
is convenience; the RPC is the authority (F3).

**Switcher density.** The public menu is ~12rem wide with `py-1.5` rows and one
flex line per language (check · label · star). The star keeps a ≥44px touch
target below `md` and shrinks to 36px above it (C2).

### Coverage (U4i-4)

- `export-all.test.ts` — the pages asked for by key (three pages, in order), a
  write between two pages that repeats and drops nothing (INC-568), the
  short-page stop, the exact multiple (one more, empty page), a failed page, and
  the filename stamp.
- `language-switcher-compact.test.tsx` — N gated languages render N single-line
  items, each carrying its own star.
- TR-29 addendum — read with the app's own CSV reader and judged by key against
  the fence's stable keys read before the click and after the download (turn
  C6): no key twice, every key present throughout in the file, nothing the
  language held at neither reading, its own key once. (It used to compare a line
  count with a count read after the download, while other tests and other jobs'
  setup changed the shared fence: INC-345, INC-568.)
- TR-31 — a per-axes scratch language is created and seeded, deleted through the
  operator's typed-confirm + step-up flow, and proven gone from the roster and
  from all four tables.

## U4i-6 — import writer semantics, modal stacking, density (INC-124)

**Server-side no-op law.** `admin_import_translations` re-runs the gates
(`translations:update` → step-up → language scope) once up front and per row via
`admin_save_translation`, then, for each row, compares the incoming value with
the stored one after trimming TRAILING whitespace/newlines only (a leading space
can be meaningful in a UI string). Equal ⇒ nothing is written: the row keeps its
status (an `approved` row stays approved), no revision is captured, and the row
is counted `unchanged` in the returned
`{ imported, flagged, unchanged, skipped }`. Different ⇒ the existing `edited`
path with placeholder validation, revision capture and audit. Unknown or
orphaned keys are `skipped`, never invented. `TransferBar`'s client comparator
is an advisory fast path that shrinks the payload; the summary renders the
server's counts plus the rows the fast path withheld.

Proof (staging, run inside a rolled-back transaction):
full re-import of identical values ⇒ `{imported:0, unchanged:2}`, 0 revisions
added, the approved row still `approved`; one changed value + one unknown key ⇒
`{imported:1, unchanged:1, skipped:1}` and that row `edited`.

**Stacking.** `DialogContent` accepts `overlayClassName`; `StepUpGate` renders
through the dialog portal at `z-[100]`/`z-[101]` — above every other dialog —
and moves focus into the code input while the arming dialog stays visible
beneath.

**Density.** Switcher rows: `py-0.5 leading-tight`, menu width unchanged (12rem).

### Coverage (U4i-6)

- `language-switcher-compact.test.tsx` asserts the row class (`py-0.5`,
  `leading-tight`, never `py-1.5`).
- TR-29 addendum: a re-import differing only by a trailing newline defeats the
  client comparator, reaches the writer, and still leaves the row `approved`
  with no new revision.
- TR-31 addendum: after arming Delete, the step-up code input is visible and
  focused with the delete dialog still open beneath.

## U4i-7 — undoable imports (INC-125)

**An import is a transaction you can take back.** `admin_import_translations`
generates ONE batch uuid per call, stamps it on every revision it captures,
records alongside it the exact text it wrote (`post_value`), returns the id in
`{ imported, flagged, unchanged, skipped, batch_id }` and carries it into the
audit entry. Rows the no-op law skipped capture no revision, so there is
nothing to take back for them.

**`admin_undo_import(p_batch)`** — `translations:manage` + step-up. For every
revision in the batch it compares the row's CURRENT value with `post_value`:
equal ⇒ the row is untouched since the import, so `prev_value`, `prev_status`
and `prev_machine` are restored (a row approved before the import is approved
again) and the restore is captured as an `undo-import` revision carrying the
same batch id; otherwise the row is COUNTED conflicted and left exactly as it
stands. One audit entry; returns `{ restored, conflicted }`.

**Why not "is this still the latest revision?"** The first cut asked exactly
that, ordering revisions by `(changed_at, id)`. `changed_at` defaults to
`now()` — the TRANSACTION clock — so two writes inside one transaction tie and
the order is arbitrary; the proof returned `{restored:1, conflicted:0}` where
`{restored:2, conflicted:1}` was true. The correction removes ordering from the
decision entirely: identity by id-set difference, untouched-ness by value.

Applied proofs (scratch fence language, cleaned up): 3-row import ⇒
`{imported:3}` with 3 batch-tagged revisions; an identical re-import (trailing
newline) ⇒ `{imported:0, unchanged:1}` with no new revision; undo ⇒
`{restored:3, conflicted:0}` and all three rows back to their prior value AND
status (`approved` restored as `approved`), trail `save×3 → undo-import×3`; a
second import with one row hand-edited afterwards ⇒ `{restored:2,
conflicted:1}` with the later edit intact; a permissionless caller ⇒
`permission denied`. Grants restated in the migration.

**UI.** The import summary carries the batch id (`data-batch`) and an "Undo
this import" button appears while a run wrote something; it goes through
`StepUpGate` and renders the SERVER's restored/conflicted counts. A batch
HISTORY list is **ACT-U4-8**, not built here.

**Density (final).** Switcher rows are `py-px` with `leading-tight`; the 12rem
menu width is unchanged and the star keeps its own >=44px target.

### Coverage (U4i-7)

- TR-32 (`e2e/admin-translations.spec.ts`): export/import round trip inside the
  bulk fence, batch id read from the summary, undo restores value AND status
  per key via service-client reads, and a post-import hand edit yields one
  restored + one conflicted with the later work untouched.
- `language-switcher-compact.test.tsx` asserts the `py-px` row class.

### Bundle caching (STAB-I18N · INC-164)

`/api/i18n/:lang` (`src/routes/api/i18n.$lang.ts`) keeps an **in-process cache,
one entry per language, keyed by the publication version** returned by
`get_ui_bundle_version(lang)`.

- **Per-request cost.** Inside a 15s version TTL a request costs **zero** DB
  round trips (the entry is served straight from memory). After the TTL a
  request costs **one** version read; only a CHANGED version re-runs
  `get_ui_bundle`. Before this landing every request ran both RPCs — the bundle
  query alone measured ~19ms / 19 shared buffer hits for `am` on prod.
- **Invalidation is the data's own version.** Approving, editing, syncing,
  publishing or unpublishing all move `max(updated_at) + count` (or flip the
  language between the `|empty` hash and the real one), so no publish path has
  to remember to bust a cache. The ETag IS the version (`"<lang>.<version>"`,
  strong validator); `If-None-Match` short-circuits to `304` both from the cache
  and on a freshly read version.
- **Index.** The bundle query is served by `ui_translations_lang_status_idx`
  `(lang_code, status)` — present already, so this landing added no migration.

Coverage: `e2e/i18n-bundle.spec.ts` — IB-1 (two identical GETs share a strong
ETag and byte-equal bodies; `If-None-Match` ⇒ 304) and IB-2 (publishing a
scratch fence language moves both the version and the bundle within the TTL).

### UX-2 item 7 — the Data roster names each row's identity

Six attribute definitions may all be labelled **Make**; six categories may all
be called **Other**. The Data scope rendered the LABEL alone, so those rows were
one indistinguishable block. Each row now carries its stable machine identity as
secondary text under the name — the attribute library's own pattern:

| Entity type | Identifier              |
| ----------- | ----------------------- |
| category    | `categories.slug`       |
| attribute   | `attributes.attr_key`   |
| location    | none — nothing rendered |

An absent identifier is SILENCE, never a placeholder (the IE-6 empty-cell law).

Migration `20260910064921_d0a7a0af` re-declares
`admin_list_entity_translations` WHOLE (INC-183: never an anchored patch; the
return shape changes, so the old signature is dropped and the whole declaration
lands in-file) with one added projected column, `identifier`. The gate
(`translations:view`), the universe, the status/search filters, the ordering,
the paging and the `total_count` window are unchanged; `REVOKE … FROM PUBLIC,
anon` + `GRANT EXECUTE TO authenticated` + `GRANT ALL TO service_role` are
restated and both the definition and the ACL are read back in-file. Apply
pairing: apply `d0a7a0af` → expect mark `20260910080000`.

Coverage: TR-34 (`e2e/admin-translations-data.spec.ts`) seeds two attributes
sharing ONE label plus a scratch category, asserts each row renders its own key
and the category renders its slug, and holds the ROUND-TRIP INVARIANT in the
same session — `get_entity_bundle` and both attribute export files are captured
before the roster read and are byte-identical afterwards (transient `e2e_attr_`
/ `e2e-cat-` records excluded, J6, as AT-20's invariant excludes them). Entity
rows resolve through the shared `entityRow(page, stem)` twin helper; TR-14,
TR-24 and TR-26 keep their exact structural anchors.

## Bulk AI fill — the roster's filter scopes the sweep (INC-219)

An admin FILTERS, then FILLS. The interface-scope bulk bar takes the roster's
active search filter and, when one is set, collects only the untranslated keys
that MATCH it: the button reads "AI-fill untranslated among filtered (n)" and
the count comes from a filtered read of the same list the roster shows. With no
filter it behaves exactly as before and sweeps the whole language.

INC-119 still governs the number: the filtered count is believed only when its
read SUCCEEDED. A pending read renders as pending and a failed one as an error —
never as a quiet "(0)" — and the button stays disabled unless the count is known
and non-zero. The Data (entity) scope has no roster search and ignores the prop.

This closed INC-219: TR-12's mobile timeout was not a slow provider but a
FULL-CATALOG run — the instrumentation caught it at `progress=600/1685` after
90 s in the fence language. TR-12 now types its scratch prefix into the roster
search first and fills its three keys inside the same 90 s budget, with the same
summary assertions.

## Bulk AI fill — a failed chunk (INC-207)

The bulk bar sweeps the untranslated rows in chunks. A chunk whose call THROWS is
retried ONCE; if it throws again, every key of that chunk lands in the summary's
failed list with the server's own words as the reason, progress advances and the
sweep continues. The summary therefore ALWAYS renders at the end of a run — a
transient failure can never leave it null (F4). A permission or step-up refusal
raised before the sweep keeps its own error path in `ai-bulk-error`, and TR-12
waits on either the summary or that error, failing with its text.

## INC-287 — the Data sweep honours the search

The Data tab passes its search to the bulk bar, so the entity sweep's count and its collection both read `admin_list_entity_translations` with the same `p_search` (F4: the number on the button is the work it queues). With a search set the button reads `bulkActionFiltered` and carries `data-scope="filtered"`. TR-24 now sweeps only its own scratch stem and proves a third scratch location outside the filter stays untouched; the TR-24 universe sweep no longer runs in CI.

INC-287 also covers TR-26: its fill is filtered to its own stem (two rows, a third outside stays missing) and the approved-chip aggregate step is gone; the cold-fence universe measured 1,094 rows, warm 18–20.

## A changed seed text

- A text changed in en.ts reaches the live site after the console's "Sync keys".
- A changed text of another language reaches it after an import or an edit, and its approval.
- Why: the store's approved rows lie over the compiled catalogs, so a seed change alone is hidden by the row above it.
- INC-488.
- Since bundle 13 turn 2 (INC-603, the class's second occurrence): "Sync keys" also sets an Amharic text the code changed when no person wrote it — no 'save' or 'machine' revision for its key (the console, an import and machine translation each write one). A text a person wrote is kept. After any Publish that changes a text in en.ts or am.ts, the operator presses "Sync keys" (Admin › Translations); every brief that changes a text names that step.
- INC-607: the sync's message reads the door's own answer — `keys_added` (keys this sync added), `languages` (the staff languages it reached), `am_seeded` (the Amharic texts it set from the code). It used to read names the door never returned and always said 0.
- Test: TR-40 (two scratch keys; the text no person wrote follows, the one a person wrote is kept).

## The delete confirmation is red (bundle 11, turn A3)

The "Delete language" confirmation is drawn red (`destructive`), as every button that confirms a destruction is (G29, the Reject-red class of Admin › Screening's walk). TR-31 reads its colour as a person sees it.

## Bundle 11, group 3, turn G3a — the roster's header, Columns and footer (D128, D132)

- The page's heading ("Translations") in the header (`lang-header`), its line under it.
- Columns (`lang-columns`; the language locked; remembered under `ethio:table-columns:admin-languages`), named by each column's plain word (the headers carry tooltips).
- The footer (`lang-pagination`): the range, rows per page — 100 by default, so the hand-made order stays on one page (`ethio.admin.languages.pageSize`) — and the pages.
- The row's move controls, Open and Delete, the switches and the cards are unchanged in this turn; the roster's full house-style turn (with Strings and Data scope) follows. Test: TR-38.

- Bundle 11 G3c (INC-558's class, G29 — an admin control that sends values computed from a read (a whole record, an ordered list, a set), or opens a form seeded from it, waits while that read is re-reading or a write keyed to it is in flight (`useSettling`, src/lib/use-settling.ts)): in Strings and in the Data scope the editor's box follows the stored text until the admin types in it (`useFollowingDraft`, src/lib/use-following-draft.ts) — after the AI writes a translation or History restores one, the box shows the new text; before, it kept the old text and Save wrote it back. Save waits while a row's text is being written or re-read (TR-16, TR-24). The languages' order and switches already waited for their re-read, and Add language starts empty: unaffected.
- Bundle 11 G3c2 — INC-560: a test that reads the strings table on a computer closes the History drawer first; the drawer is modal and hides the page from role-based locators while it is open (TR-16).

### The roster on the agreed blocks (bundle 11, group 3, turn G3d; DEC-170)

- The row's actions (RowActions `lang-actions-<code>`): Open strings (`-edit`, the language's strings page), the red Delete (`-delete`; off for a published language — turn Public off first; it opens the typed-confirm dialog `lang-delete-dialog-<code>`, whose result line `lang-delete-summary` now sits under the roster, because the deleted row leaves it) and the three-dots (`-more`) with Move up and Move down (`-more-up`, `-more-down`; off under the base language, for the last row, and while a move is in flight). The base language keeps its note (`lang-source-en`) and no actions.
- The phone card: a languages tile, the language and its code (with Base and RTL), the English name, the Interface and Content meters as short facts (`lang-coverage-<code>`, `lang-data-coverage-<code>`), Staff and Public with their names and the gate's line under Public; Open and Delete in the footer, the three-dots in the corner. Cards are two to a row from md until xl: the seven columns and the actions need about 56 rem, so the roster never becomes a table that scrolls sideways inside its frame. The Public column is wide enough for the gate's line.
- Tests: TR-38 (the row's controls; Open leads to the strings page), TR-20 and TR-20m (the moves through the menu, `langMenuItem` in e2e/helpers/translations.ts), TR-31 (the row's Delete).

### Strings and Data scope on the agreed blocks (bundle 11, group 3, turn G3e; D118, D128, D132, DEC-170)

- The header: the page's heading (`strings-header`, "Strings — {language}") with the coverage line (`strings-coverage`) and the two meters (`strings-meters`) under it; the breadcrumb leads back to the roster (the old "All languages" link is gone).
- The scope: Interface and Data are pills (`strings-scope-interface`, `strings-scope-data`; FilterChoices) — the scope decides what the page reads, so it is never a filter inside the panel.
- Strings' toolbar (`strings-toolbar`): the search (`strings-search`), Filters (`strings-filters`) with the status pills and their counts (`strings-status-filter-<status>`: all, untranslated, machine, edited, approved, flagged, and orphaned — the orphaned set is a view, chosen like a status and clearing it), Columns (`strings-columns`, the key locked) and the chosen filter as a chip (`strings-chips`, with Clear all). The status stays in the URL (INC-073); the orphaned view stays page state.
- The Data scope's toolbar (`data-toolbar`): the same search box (`data-search`), Filters (`data-filters`, `data-status-filter-<status>` with counts), Columns (`data-columns`, the name locked) and its chip (`data-chips`).
- The row's actions: Edit (`string-actions-<key>-edit`, `entity-actions-<row>-edit`) opens the editor in the row's own box (V2c) and, pressed again, closes it ("Close"); the editor keeps every other verb.
- A phone shows one card per row: the key (or the content name) on top, the source under it, the translation as a fact, the status pills at the end of the facts, the provenance in the footer beside Edit.
- The footer: the range, the page size (kept per browser: `ethio.admin.strings.pageSize`, `ethio.admin.data.pageSize`) and the pages.
- Unchanged: the approve-all, AI and transfer bars, the editors, the history drawer.
- Tests: TR-5 (the status through the panel, kept after a reload as a chip), TR-26 (the counts read on the panel's pills), TR-21 (the orphaned pill), and every editor test opens the editor by the row's Edit (`chooseFilter` in e2e/helpers/filters.ts).

## Answer options (DEC-233, bundle 22 turn 25)

An answer option's words in any language other than English and Amharic are the attribute's entity translation with field `option:<value>`: listed in Admin › Translations' Data scope as 'Answer option' with the option's English as the source, filled by AI or by hand and approved like category names; get_entity_bundle carries them, and optionLabel reads the reader's language first, then the catalogue's English or Amharic. The curator's files and the importer keep only English and Amharic. A switched-off option is not listed; its translation stays and answers again if the option comes back.

Amharic is not one of those languages (INC-820, M19): an option's Amharic is the catalogue's label_am, from the curator's files through the importer. The Amharic Data view lists no option row, its totals count none, and the save and AI doors refuse an option field in Amharic with 'unknown entity field'.

## The two list doors read "after this key" (cursor-bundle-5 part 2, INC-1141)

A collector that walks a list page by page with an OFFSET skips or repeats a row when the list changes between two pages.
Both list doors take a trailing optional argument that names the last row already read; with none they answer what they
answered. `admin_list_translations(…, p_after text DEFAULT NULL)`: the page is the language's rows whose `key` sorts after
`p_after` (order `key`, unique within a language). `admin_list_entity_translations(…, p_after jsonb DEFAULT NULL)`:
`p_after` is `{etype, elabel, eid, efield}` of the last row read (a string `etype`, `eid` (a uuid) and `efield`, a string or
null `elabel`, no other field; anything else answers `badValue:after` after the gate has answered) and the page is the rows
after it by `(etype, elabel, eid, efield)`. `efield` is the order's last tie-breaker (an attribute and one of its options
can share a label and an id), and a NULL label reads as `''` in the order and in the comparison. `total_count` counts the
rows the page is cut from, so with an `after` it counts the rows after that key. The migration proves, on scratch rows, that
a row inserted before the cursor and one after it between two pages is neither skipped nor repeated (and that an OFFSET
page over the same list repeats a row), and that rows tied on `(etype, elabel, eid)` are read across a page edge. The plan
of the keyset read serves the language by an index and filters the key (a page still reads the language's rows for its
`total_count`, as the OFFSET read did).

The bulk translate's collectors (`src/features/admin/translations/bulk-collect.ts`, `collectUi` and `collectEntities`)
read the untranslated work by that key (cursor-bundle-5 part 3): each next page asks for the rows after the last key read
(`listTranslations({ after })`, `listEntityTranslations({ after: entityAfterOf(lastRow) })`), a page shorter than
`AI_CHUNK_SIZE` is the last, and a page that fails stops the collection with its own failure (the bar's guard reports it).
BT-U1 (`ai-bulk-bar.test.tsx`) walks a fake door whose list changes between two pages.

## Stage 2 (T2) — the kit and the mark, as data (ACT-037; DEC-565, DEC-575, DEC-577, DEC-579)

The database half of the AI translation pipeline. Migrations `20261205090000` (the kit), `20261205090100` (the mark) and
`20261205090200` (the lint); the console's readers and the pipeline's callers arrive in the last part of the stage.

### The kit (file 1)

A language's kit is configuration (plan §3.3): `translation_terms` holds a language's entries — a `term` (an agreed
translation, 1–200 characters) or a `keep` entry (a word never translated; with no language it holds for every language)
— one active entry per language-or-every-language and source, case folded, at most 2,000 active entries a language.
`translation_style` holds a language's style guide (1–4,000 characters; an empty guide is no row). Both tables are closed
to browser roles; the doors below are their only readers and writers.

| Door                                          | Permission                                                 | Does                                                                                                                                                                 |
| --------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin_set_translation_term(lang, item)`      | `translations:manage`                                      | adds, changes, retires or restores one entry; an Add over an active source is `termExists`                                                                           |
| `admin_import_translation_terms(lang, items)` | `translations:manage`                                      | a file of entries, one act; an item the core refuses is listed (`refused[].place, code, detail`) and the rest is written, so a file imports twice                    |
| `admin_set_translation_style(lang, guide)`    | `translations:manage`                                      | writes or empties the guide                                                                                                                                          |
| `admin_translation_kit(lang)`                 | `translations:view`                                        | the guide and every entry of the language and of every language, active and retired                                                                                  |
| `admin_translation_pipeline_kit(lang, keys)`  | `translations:machine`, inside the caller's language scope | the pipeline's kit: names, guide, active terms, keep entries and at most eight examples (`permissionDenied:language` outside the scope, as the machine core asks it) |

One language rule (`translation_kit_language`) serves the writers and the pipeline reader: no such language is
`badLanguage`, the base language is `baseLocked`. One core (`translation_term_put_core`) writes an entry for the screen's
Add and the file import. The glossary import asks `manage`, not a translator's edit (the register's `verb` line).

### The mark (file 2)

Every text of `ui_translations` and `entity_translations` says who approved it. `approved_kind` is a generated stored
column: null unless the row is approved; `ai` for a machine row with no approver whose value is the text the checks
approved (`ai_approved_value`); otherwise `person`. The trigger `translation_ai_mark()` keeps it true after every writer,
with none of the twenty-two writers redeclared:

1. only the service side writes `ai_approved_value` and `ai_note`;
2. a note is about the present text: an update that changes the value without setting the note clears it;
3. a person's approval retires the checks' mark (`ai_approved_value` cleared; the row reads `person`);
4. a restore of the text the checks approved restores their mark (no approver).

`ui_translation_verdict` and `entity_translation_verdict` are the service role's alone; no browser role runs them. They
answer `gone`, `stale` (the text changed since the checks ran), `approved` (the language's `ai_approval` switch is on),
`passed` (the checks passed and the switch is off) or `held`. A verdict never flags a row (DEC-577). A flagged row whose
checks passed with the switch on answers `passed`, stays a machine row, keeps `flagged` and `flag_note` and gets its note;
the person's flag stands until a person lifts it through the status door (DEC-579). The note is made by
`translation_verdict_note`.

Known exception (INC-1491, recorded and not fixed here): a catalogue undo that re-creates a row an import deleted writes
it without `ai_approved_value`, so a name the checks approved reads `person` after that undo. The lane that next
redeclares the catalogue imports fixes it.

### The lint (file 3)

`security_lints()` gains `translation_ai_mark_writers` (ERROR): the count of functions of schema `public`, not an
extension's, whose body names `ai_approved_value` and which are not the two verdict functions or the trigger function (baseline 0, `scripts/security-lints-baseline.json`). Its
pre-check and proof compare the body's md5 without the carriage return a paste in the SQL editor adds; the raw-md5 guard
(`scripts/check-migrations.sh`, the migration reader's `--raw-md5`, MGR-20 and MGR-20b; floor `20261205090000`)
holds every later migration to it.

### Coverage

TR-46 (`e2e/admin-translations-governance.spec.ts`): the five kit doors through the app's connection — a manager adds,
changes, retires, restores, imports a file with one bad item, writes and empties the guide; a viewer reads the kit; a
machine holder reads the pipeline's kit in its language and is refused outside it; staff with none of it are refused by
every door and nothing is written. TR-47: the verdict through PostgREST — approved where a scratch language's switch is
on, held where it is off, stale after a change, a person's approval reads `person`, an import and its undo restore the
mark, and a signed-in staff member cannot run the function (its switch is opened under the stamps it hands the verdicts).
TR-48 presses the switch-off language first and opens the other under the stamps its first press wrote in its note. TR-49:
a language's test and its switch through the app (stage 2 part 4, above).

## The term list's file import (lane LTI, ACT-038)

Staff who may call `admin_import_translation_terms` see **Import file** in the term list panel
(`src/features/admin/translations/kit-import.tsx`, mounted by `kit-panel.tsx` by `mayCall` of that door; the panel itself
is never offered on the base language). The file is CSV in UTF-8 whose first line is `kind,source,target,note`
(trimmed, any case), read once in the browser by `readKitFile` (`kit-file.ts`) over the feature's one grid reader
`parseCsvGrid` (`io-formats.ts`). A byte-order mark and lines that hold nothing are dropped; the kind cell is trimmed and
lowered; every other cell is sent as the file holds it (a formula sign included), a missing cell as an empty text.

Before any call the page refuses a file that is not that CSV, a file with no entry, a file over `KIT_LIMITS.importRows`
(the door's 2000) and a file with a line of more than four cells (named by its entry's number). Otherwise it says the
number of entries, asks one confirmation (the `AlertDialog` facade) naming the language and the number, and makes one
call through the panel's step-up guard (`importKitEntries`, `kit-service.ts`). The result says the added, changed and
unchanged numbers and lists every refused entry by its place (counted from one after the header) with its reason
(`kitRowReason`: one phrase per code and detail, the general phrase otherwise); entries the door counted but did not list
are counted. The whole call's `tooManyRows` and `badValue:items` have their own words; the other refusals are the kit's
(`KIT_REFUSALS`, which names the door). A failed call says nothing was confirmed, reads the list again and offers the
same file again. The list is read again after every result; the file's text is dropped once the result is shown. The
control rides in the kit panel's on-demand chunk alone. Tests: `kit-file.test.ts` (KCSV-1..6), `kit-service.test.ts`
(KSV-I1..4), `kit-import.test.tsx` (LTI-1..14 at 360/768/1280), `kit-panel-states.test.tsx` (KIT-I1); rows A14.24–A14.27.
