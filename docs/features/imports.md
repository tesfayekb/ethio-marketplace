# Imports — the one security gate

Every operator-supplied file enters the platform through **one** door:
`src/server/imports/gate.ts`, driven by the family declarations in
`src/server/imports/registry.ts`. A route owns HTTP and the RPC contract; it
owns no judgement about a file.

## Order of judgement

A file never gets past a step it failed.

1. **Ingress** — the route reads raw bytes: a body over 4 MiB and any invalid
   UTF-8 are refused before JSON parsing.
2. **Bearer** — caller-context publishable client, never the service role.
   No bearer, no door (401).
3. **Family** — registry lookup: permission, step-up policy, scope kind, files,
   columns, column classes and caps.
4. **File identity** — the first header names the file. A header belonging to
   another registered family is `wrongFile`; a header belonging to nothing is
   `badHeader`.
5. **Shape** — exact declared column order, no duplicate and no unknown column,
   optional trailing `action` column, ≤ 1 MiB per file, ≤ 5 000 data rows.
6. **Hygiene, per cell** — NFC, strip control/bidi-override/zero-width, trim,
   refuse NUL (whole file), refuse raw formula-leading cells (`= + - @`) while
   letting the export's neutralising apostrophe round-trip.
7. **Format law, per column** — slug, bool, int, date, pipe list, option list
   and enum/action vocabularies, plus length caps.
8. **Duplicate identity** — judged at the gate, or deferred to the planner when
   the family's law is lifecycle- or inheritance-aware (declared per file).
9. **Rate limit** — one preview/commit in flight per operator, 30 previews a
   minute. Tests honour it: a preview answered 429 is sent again every 5 s (`withinPreviewBudget`, e2e/helpers/rate-window.ts); only IG-3 drives the limit (INC-792).
10. **Payload** — the planner RPC receives typed rows, never raw CSV text. The
    RPC remains the only authority on meaning and on permission (F3, E7).
11. **Audit** — one `import.preview` / `import.commit` / `import.undo` row per
    door through `import_gate_audit`; every failure logs `[ssr-error] <path>`.
    The function writes the row only for a caller who holds that family's own
    permission (attributes and categories `categories:import`, locations
    `locations:import`, translations `translations:update` — the registry's permission),
    and refuses anyone else with `42501` (bundle 12 turn T10; IG-6).

A refused file is never stored anywhere. Preview writes nothing.

## Database library

Migration `20260909054432_…` ships `import_norm_text`, `import_norm_bool`,
`import_norm_date`, `import_norm_pipe`, `import_is_slug`, `import_sanitize` and
`import_gate_audit`, each with in-file `REVOKE ALL FROM PUBLIC, anon` ·
`GRANT EXECUTE TO authenticated` · `GRANT ALL TO service_role` and an ACL
read-back. NUL rejection lives in the gate because PostgreSQL text cannot hold
a NUL byte.

## Adding a family

1. Declare it in `registry.ts`: permission, step-up, scope kind, and for each
   file its identity header, ordered columns with a class per column
   (`identity` · `editable` · `read-only` · `action`), identity columns and the
   duplicate policy.
2. Add its dial to `src/lib/dials.ts` (`import<Family>`, `import:<family>`)
   and its line to `IMPORT_DIALS` in `src/server/imports/route.ts`; the route
   is `POST: defineImportRoute("<family>", { rpcs, args, refresh })` and
   nothing else (the matching export is a `defineRoute` with
   `auth: { staff: { resource, action: "view" } }` that calls `exportScope`
   and answers `download(toCsv(exportColumns(file), rows))`). A door's new
   RAISE gets its `IMPORT_REFUSALS` line in the same change.
3. Add the family to `e2e/import-security.spec.ts`'s `FAMILIES` list — the
   hostile catalogue is parameterised, so a family gets no private test.
4. `scripts/check-import-gate.sh` fails the build if any import/export route
   authenticates by hand, builds its own client, or skips the gate, and if any
   registered column lacks a class.

## Families today

| Family       | Files                | Permission            | Step-up | Scope         |
| ------------ | -------------------- | --------------------- | ------- | ------------- |
| attributes   | definitions, links   | `categories:import`   | commit  | category slug |
| categories   | categories           | `categories:import`   | commit  | category slug |
| translations | strings              | `translations:update` | write   | language code |
| locations    | countries, locations | `locations:import`    | commit  | country code  |

## The declared vocabulary

A column's `type` names the SHAPE the gate enforces, never the meaning:
`text`, `slug`, `key`, `bool`, `int`, `decimal`, `date`, `pipe`, `options`,
`enum`, `bound`, `preset`. `decimal` is a signed decimal degree — up to three
whole digits and eight decimal places — and refuses with `badNumber`, the same
word `int` speaks, so an operator meets one vocabulary.

A family's `scope` names the KIND of subset a run may be confined to:
`category-slug` (a subtree), `language` (required — a string file always names
its language), `country-code` (two letters, upper-cased by the RPC, and `null`
meaning every country) or `none`. A malformed scope is refused with `badScope`
at both gates; existence remains the RPC's verdict (404).

## The UI-string door (Part C)

`POST /api/admin/translations/import` is the only way a translation file
reaches the database. The browser no longer parses anything: the console reads
the file as text, posts it with the target language, and renders the counts the
server returns.

- **Two dialects, one law.** CSV (`key,source,translation` with `context`
  optional) and XLIFF 1.2 arrive at the same route; the reader is chosen by
  content, and XLIFF units become the family's own columns before a single
  refusal is spoken. A unit with no id or no target yields an EMPTY row rather
  than being dropped, so an operator's row numbers stay the file's own.
- **Keys are identities.** A key must match `[A-Za-z0-9][A-Za-z0-9._:-]*` and
  200 characters; a value is capped at 4000. Duplicate keys in one file are
  refused by name.
- **Formulas.** A `=`/`+`/`-`/`@` cell is a live formula in a spreadsheet, so
  the EXPORT neutralises it with a leading apostrophe and the gate
  un-neutralises on the way in — `+ Add` survives a round trip, while a raw
  formula in a hand-made file is refused in the key column.
  **INC-208 — a number is not a formula.** Every `int` and `decimal` column
  declares `formula: "allow"`, because the column's own shape check already
  proves the cell is a number: a plain negative (`-33.9`, a southern latitude)
  imports as written. The export still neutralises, and `unneutralize` still
  strips the apostrophe, so both spellings round-trip.
- **One step, so the WRITE is metered.** This family has no preview door and no
  digest: the commit itself carries the one-in-flight and per-minute budget.
  `undo` takes the same route, so a taken-back run is audited like the run it
  undoes.
- **Meaning still belongs to the writer.** `admin_import_translations` keeps
  EXECUTE for `authenticated` and remains the sole authority on permission,
  step-up, unknown keys, placeholder validation and revision capture; the gate
  only decides what is allowed to reach it. `scripts/check-import-gate.sh`
  fails the build if a console calls that RPC (or a category/attribute import
  RPC) directly.

## C3-UX-8 — an optional file slot

A file field may be declared `optional: true` (`ImportFileField`). Its picker
carries a caption saying so, and Preview no longer waits for it: the button
enables once at least one file is held, and every REQUIRED slot is filled. The
attributes import declares its links file optional, because
`/api/admin/attributes/import` has always accepted a definitions-only run and
refuses only when both files are absent — so the dialog now reaches the same
verdicts the route does. Nothing else changes: the body still carries only the
fields that hold text, and the route remains the authority (F3). Proofs: AT-40
(the optional caption renders, one file opens Preview), AT-54 (a
definitions-only run previews and discards, writing nothing).

## INC-215 — an action row applies its field edits too

A countries-file row may carry `open` or `close` AND edited cells at the same
time. The planner emits the compound op `open+update` / `close+update` and counts
BOTH halves, so the preview of such a row reads "1 reactivated · 1 changed"
instead of hiding the cells behind the state change. The commit applies the state
and the fields in ONE statement each (name, unit system, currency, display
order, root order) and writes both an `open`/`close` and an `update` revision, so
Undo reverts both halves. Proof P1: a closed scratch market with `open` plus a
new currency previews as 1 reactivated + 1 changed, commits to active with the
new currency, and undoes to closed with the old one.

## The categories file — three more cells (DEC-052 / DEC-067)

`capabilities` (pipe-separated, allowlist `bookable|map_pin|own_place|rented|filled|compare|no_compare`),
`default_price_period` (`once|hour|day|week|month|year`) and
`price_period_locked` (`true|false`) are ordinary editable cells: planned as
field diffs on creates and updates alike, applied on commit, captured in the
revision rows and restored by Undo. An absent cell is SILENCE, never a deletion.
An unknown value is refused BY NAME — `badCapability:<value>`, `badPeriod` with
the offending value as its detail — and the row lands nothing. C2b registered the
three cells in the file spec itself, directly after `price_enabled` and before
`expiry_days`, so a file round-trips through preview, commit, Undo and export in
one header order (the header is exact: a file missing them is `badHeader`).

## The attributes file — the option `facts` cell (D18)

An option record may carry `facts`: an object of attribute keys (the
DEFINITION-KEY charset `^[a-z0-9_][a-z0-9_-]{1,63}$` since INC-236, hyphens
included, so a real key such as `fuel_type-vehicles` is accepted)
to a scalar or a list of strings, at most 20 entries. It is validated by the same
option shape function as every other key (refusal `badFacts:<detail>`). Facts are
a PREFILL for the posting form, never a rule — the listing validator does not
read them.

**`facts` is diffed, written and echoed** (M-FACTS, INC-239). The definition
verdict compares the option cell through `attr_option_norm` (value, labels,
parent) and `attr_option_norm_v2` (plus `active`, `bounds`, `aliases`,
`allowed`) — and `facts` was outside both, so a file whose ONLY change was
`facts` previewed as `unchanged` and landed nothing (phantom success, F4). The
v2 normalisation now carries `facts`: a change in facts alone plans as `changed`
with the diff naming `options`; an ABSENT or EMPTY facts object stays invisible,
so a file that never mentions facts is still silent. The commit writes the whole
options cell, the export echoes every stored option key, and Undo restores the
prior options cell whole — all three already did, which the file's proof
demonstrates end to end (export → add facts → plan → commit → options read →
export → undo). One caveat: the echo follows jsonb's own key order (keys sort by
length, then bytes), so `facts` appears BEFORE `bounds` in the cell, not after;
the round trip is unaffected.

**An UNCHANGED option cell is not re-validated** (M-SHAPE, INC-254). The strict
DEC-050 option shape runs only on an option cell whose parsed form DIFFERS from
the stored one. A cell identical to the stored options is the catalog's own
state — judged when it was written — so re-importing a byte-identical export can
never refuse; the row simply falls through to the ordinary diff and plans as
`unchanged`. Every altered cell, and every cell of a brand-new definition, is
judged in full exactly as before: one added key still refuses `badOption` with
`unknownOptionKey:<key>`. The file's proof walks EVERY live definition through a
byte-identical re-import and requires zero refusals.

## The attributes file — the option `swatch` cell (D28 / M-SWATCH)

An option record may carry `swatch`: one hex (`#RRGGBB`), two hexes separated by a
pipe (`#RRGGBB|#RRGGBB`, a two-tone) or `pattern:` plus one of `tabby`, `brindle`,
`calico`, `tricolour`, `multicolour`, `striped`. It is validated by the SAME option
shape function as every other key (`attr_option_shape`), which refuses anything
else by name: `badSwatch:red`, `badSwatch:#GGG`, `badSwatch:pattern:plaid`,
`badSwatch:empty`, `badSwatch:notString`.

It needs NO new column: the cell travels inside the existing `options` cell, and the
export emits each option record verbatim — so a swatch round-trips through export,
preview, commit and Undo the moment it is written.

It DID need a gate change, and the M-SWATCH landing was wrong to say otherwise
(INC-264). The importer's gate keeps its OWN copy of the option-key allowlist in
`src/server/imports/gate.ts` and refuses BEFORE the door is asked, so a definitions
file whose only edit was a colour came back "Option 'white' carries a field this
import does not know" (`badOption.unknownOptionKey`) even though
`attr_option_shape` allowed it — the same mistake `facts` made in INC-234. The gate
now spells the same ten keys the door spells, judges `swatch` as TEXT only
(`swatchNotString`) and treats a BLANK swatch as silence when normalising, leaving
every spelling verdict to the door. AT-63 previews an operator's swatch-only file as
1 change · 0 refusals, and still refuses an invented key by name and `badSwatch` for
an illegal spelling.

### The record boundary is `}|{`, never a bare pipe (INC-265)

A two-tone swatch separates its two hexes with a pipe, and the options cell
separates its RECORDS with a pipe — so every parser that split on a bare pipe cut a
two-tone record in half, the fragment was not valid JSON, and the import answered
`malformedOptions` ("The options could not be read") for a cell the door itself
allows. The same cut hit any label carrying a pipe.

There is now ONE boundary reader, in the gate (`splitOptionSegments`,
`src/server/imports/gate.ts`) and in SQL (`public.attr_split_option_cell`, read by
the whole re-declaration of `attr_import_plan`): walk the cell tracking JSON string
state (backslash escapes) and brace depth, and separate only at a pipe that sits
OUTSIDE every record. A legacy `value=label` segment still separates exactly as
before, because it sits at depth 0. The EXPORT is unchanged — it writes whole JSON
records joined with `|`, which is precisely what this reader separates — so a
two-tone swatch round-trips byte-identically.

INC-272 — the SQL reader walks the cell ONCE (`FOREACH` over
`string_to_array(cell, NULL)`), never `substr(cell, i, 1)`: on multibyte text each
`substr` rescans from the start, which made a 363-option cell (r21 model-phones,
155,937 chars) time out in the reader alone. Measured on prod after the fix: the
reader 0.49–0.80 s, the whole plan for that file 1.18–1.59 s round trip. No
statement-timeout override is set.

`swatch` is DIFFED like `facts` (INC-239): `attr_option_norm_v2` carries it, so a
file whose only change is a swatch plans as `changed` with the diff naming
`options`, while an ABSENT or BLANK cell stays invisible and a file that never
mentions it is silent. `pattern:` values are matched case-insensitively and the cell
is trimmed; `#RRGGBB` is stored as written. The wizard shows the declared swatch and
falls back to the value's own colour word only when the cell is absent (INC-259).

## The links file — `allowed_options` and `default_value` (D-spec §12)

The two per-link cells travel in the links file, after the existing cells:

- `allowed_options` — pipe-separated subset of the DEFINITION's own option
  values (`piece|set`). An ABSENT cell changes nothing; a PRESENT and EMPTY cell
  clears the narrowing (`NULL` = every option). A value outside the definition's
  options refuses `badAllowedOption:<value>`; a non-select definition refuses
  `badAllowedOption:typeNotSelect`. The definition is read POST-PLAN, so a file
  that adds the definition and narrows the link in one pass is legal.
- `default_value` — value text judged against the definition's TYPE, and against
  the shortlist in force (this row's when it carries one, otherwise the stored
  one). A bad value refuses `badDefault:<detail>` —
  `notANumber:`, `notABoolean:`, `notADate:`, `notInOptions:`. A multi-select
  default is pipe-separated and stored as an array.

Both cells are PLANNED as field diffs (`change = change` when either differs),
APPLIED on commit only when the file carried them, CAPTURED in the batch
revisions (`prev`/`post`), RESTORED by Undo, and ECHOED by the export
(`piece|set`, the default as value text, `''` when `NULL`) — so an export round
trips silently. M-MAINT-2 **Part B**, proof P1b.

Since U6-C1-R3b-1 both cells are DECLARED IN THE REGISTRY too, so the file the
console exports carries them and the file an operator uploads may set them:
`allowed_options` is an editable `pipe` cell and `default_value` an editable text
cell (120 characters, a leading `-` is a NUMBER and not a formula, INC-208), both
after `card_rank` and before `origin`. The links header is therefore
`category_path (read-only),category_slug,attribute_key,is_required,is_filterable,card_rank,allowed_options,default_value,origin (read-only)`.
Shape only lives at the gate; every semantic verdict stays the planner's
(`badAllowedOption:` / `badDefault:`). AT-78 sets both from a file and reads the
export's echo. Since M-MAINT-3 both cells also have a DOOR
(`admin_link_attribute` / `admin_update_attribute_link`), so the console's own
per-row cells no longer wait on a migration.

cursor-s5-a: the export writes a `filter_rank` cell after `card_rank`, and the
planner reads it: a file without the column changes nothing, a blank cell clears
the rank, 1 to 99 sets it on a property whose type can be a filter, and anything
else is `badValue` with the detail `filter_rank`.

## The links file — `visible_when` (D24, M-MAINT-3b)

The D24 condition is a links-file cell too, placed AFTER `default_value`, in the
text form `key=value1|value2` (for example `fuel_type-vehicles=electric|plugin_hybrid`):
the sibling definition key, `=`, then the pipe-separated values that reveal this
question.

- It is PLANNED as a field diff, APPLIED on commit through the SAME validation
  the link doors use, CAPTURED in the batch revision, RESTORED by Undo and
  ECHOED by the export after `default_value` — so an export round trips.
- THE BLANK RULE (the `name_am` rule): a BLANK cell CHANGES NOTHING, and a
  MISSING column is ignored. A condition set in the console therefore SURVIVES
  every import; there is deliberately no file syntax for clearing one (the
  console clears it).
- Refusals name the cause: `badVisibleWhen` with detail `badShape` (no `=`, no
  key or no values, or a shape the checker rejects), `self` (the row's own key),
  `unknownSibling:<key>` (not linked to that category, directly, by inheritance
  or by this same file) and `notInOptions:<value>` (a value the sibling does not
  offer; the sibling's option list is read POST-PLAN).

The sibling key must match the condition checker's charset
(`attr_visible_when_ok`), which since INC-238 is the DEFINITION-KEY charset
`^[a-z0-9_][a-z0-9_-]{1,63}$` — hyphens included, so a hyphenated sibling such as
`fuel_type-vehicles` is accepted. Anything outside it refuses
`badVisibleWhen:badShape`.

**The registry declares it (R-GATE, INC-241).** The planner has judged
`visible_when` since M-MAINT-3b and `attr_export_payload` has echoed it since the
same day, but the REGISTRY did not declare the column — so the gate, doing
exactly its job, refused an operator's own exported file with
`unknownColumn:visible_when`. The cell is declared now, in the database's order
(after `default_value`, before `display_order`), as an editable text cell capped
at 480 characters. The gate checks SHAPE only; every semantic rule above stays the
planner's verdict.

Proof: M-MAINT-3b P2 (planner diff, commit, schema read, export echo, blank
cell, missing column, refusals, Undo) and AT-62 (a scratch link with a condition
and an order exported through the real route and previewed back as unchanged).

## The links file — `display_order` (M-ORDER)

The order a category shows its questions in is a links-file cell too, as a plain
NON-NEGATIVE INTEGER (`0` included). It is the SAME column the console's Move up /
Move down writes, so the two paths never disagree.

**Where it sits.** The registry offers `display_order` as the last editable links
cell, AFTER `visible_when` — the same order the SQL export emits, so the four
trailing cells read `allowed_options`, `default_value`, `visible_when`,
`display_order` in both directions and the CSV export route now echoes all four
(R-GATE closed the round-trip gap named by U6-C1-R3b-3b).

## Unknown columns are refused BY NAME

The gate compares every header cell against the family's declared columns and
answers `unknownColumn` with the offending NAME in `detail`, before it judges
column ORDER and before any row is parsed. It never ignores a column it does not
know: a cell quietly dropped is a file that reads as applied and changed nothing
(F4). The two halves of that law are proved together — IG-5 asserts that a
made-up links column is refused by name AND that the four declared trailing cells
are admitted, so the door can be neither silent nor shut on a real file.

**Links-only runs.** A links file needs no definitions file: both slots in the
import dialog are optional and Preview opens with either one, while the route
still refuses a run with neither (AT-61). Reordering a category's questions is
therefore one small file, not a re-upload of the whole library.

- It is PLANNED as a field diff (a row whose ONLY difference is its order is a
  `change`, never `unchanged`), APPLIED on commit — an ADD takes the file's
  value and, with no cell, still appends last (`max + 1`) — CAPTURED in the
  batch revision (`prev`/`post` both carry `display_order`), RESTORED by Undo
  with the rest of the prior link row, and ECHOED by the export after
  `visible_when`, so an export round trips as unchanged.
- THE BLANK RULE (the `name_am` rule): a BLANK cell CHANGES NOTHING and a
  MISSING column is ignored, so a console reorder SURVIVES every import.
- A cell that is not a non-negative integer refuses `badDisplayOrder:<value>`
  (reason `badDisplayOrder`, with the offending text in both `detail` and
  `value`), and the refused row leaves NO link entry in the plan.
- TIES are untouched: the posting read (`get_posting_schema`) already orders by
  `display_order` with `attr_key` as the tie-break, so two links sharing an
  order stay alphabetical.

Proof: M-ORDER P1 (absent, blank, identical, changed, zero, and the three
refusals) and P2 (a scratch leaf with three links reordered by file → the plan
counts three changes → the commit writes them → the posting read lists the new
order → the export echoes it → an untouched re-export is silent → Undo restores
the prior order).

## Planner cost law (INC-275)

A planner reads the live catalog ONCE per plan (for categories: one `cat_export_rows(NULL)`, keyed by slug) and judges every row against in-memory sets. No per-row export, tree walk or version function inside the row loop; the migration read-back refuses a planner definition that calls `cat_export_row(`, `catalog_find_version` or `get_category_tree_version`.

## D31-C note

- Import-side basis rules are unchanged from D31-M (`priceBasisDuplicate`, `periodLockedWithBasis`); D31-C only teaches the posting doors to read the basis.

## Bundle 4 — what the importer carries (2026-10-05)

- The `visible_when` cell may hold the two-pair condition and option `bounds` may hold `settled` (attributes.md). Tokens are stored byte for byte (AT-67); `/api/translate` masks and restores them (TR-35).
- The deal key families and the `term_` prefix import as ordinary keys.
- After a commit or an undo, each import route rebuilds the catalogue finder and the name-fold table, outside the transaction; a failed rebuild is logged `[ssr-error]` and never fails the import (INC-432).

## The market scope cells (cursor wider-market files)

A scope cell is text: `only=XX|YY`, `only=XX|YY&also=ZZ` or `except=XX|YY`,
where `XX`, `YY` and `ZZ` stand for market codes. Spaces around `=`, `|` and
`&` are ignored. The gate judges the shape alone (`SCOPE_RE`, at most
`MAX_SCOPE` characters; anything else is `badValue`); whether a code is a market
is the planner's verdict. A file that stops before the column changes nothing,
a blank cell clears the scope, and the export writes it back.

| File        | Column                      | Scopes                                        |
| ----------- | --------------------------- | --------------------------------------------- |
| categories  | `markets` (last)            | the category                                  |
| definitions | `markets` (after `unit_am`) | the question                                  |
| links       | `markets`, `example_use`    | the category's link, and its line of examples |

One answer is scoped by its record in the `options` cell: `markets` is an
object such as `{"only":["XX"]}`; any other value is `optionShape`. The cell
replaces the whole list, so a record without `markets` clears that answer's
scope, and the preview shows it.

## Bundle 5 — the attributes file's `unit_am` cell (2026-10-05)

The definitions file's column `unit_am`, the Amharic unit (only `markets`
follows it), is
optional (`optionalFrom` at its index): a file written before the column
existed stops early and imports unchanged, because an absent cell is never a
change. A filled cell is held to the same 16-character ceiling as `unit`, carries
Amharic script, and is refused on a non-number definition exactly as `unit` is
(`attr_cell_check`). An empty cell means "no Amharic yet": the English unit
prints under Amharic. The export writes the column last, so a curator's file
built on an export carries the header:

```text
attribute_key,label_en,label_am,type,options,depends_on,unit,min,max,decimals,format,preset,max_length,help_text_en,help_text_am,is_per_variant (read-only),direct_link_count (read-only),unit_am,markets
```

- Bundle 6 (C2): the idle prune of rate buckets (`bucketFor`) never deletes a bucket that is in flight, however long it has been idle. (Retired in Foundations turn 12 with the process-local meter.)

## The import door (Foundations turn 11, INC-860 part 1)

`authorizeImport` (gate.ts) answers who the caller is and whether they hold
the family's permission BEFORE a byte of the body is read, buffered, decoded,
parsed or metered, in this order: an unknown family (400 `unknownFamily`); a
declared `Content-Length` over 4 MiB (413 `fileTooLarge`, nothing read); the
shared caller (`userClientFromRequest` + `refuseUserClient`: 401, 403
deactivated, 503, 500); `callerHasPermission` with the registry's permission
(false → 403 `forbidden`; an error throws, never a pass). `openImportGate`
takes the verified caller and never re-authenticates (one `getUser` per
import). The after-the-read 4 MiB check stays for a missing or lying header.

Changes: (1) a caller without the permission is refused 403 `{error:"forbidden"}`
before the body is read (CT-22's view-only commit answers 403, not 409);
(2) a deactivated caller answers the shared 403 `{error:"account is deactivated"}`
instead of 401; (3) an over-ceiling `Content-Length` is 413 before the caller
check; (4) the translations family's permission is `translations:update`, the
permission `admin_import_translations` checks (undo's RPC checks
`translations:manage` itself). Guard: `scripts/conformance/import-doors.test.ts`
(IMD-1…4) and `scripts/check-import-gate.sh`.

Exports write through the one CSV writer (`src/server/imports/csv.ts`: the
registry's columns without `action`, " (read-only)" for read-only columns, BOM,
CRLF, RFC 4180, formula neutralisation mirroring `isFormulaCell`/`unneutralize`)
and the one download answer (`download` in answer.ts).

## The import route factory (Foundations turn 12, INC-860 closed)

`defineImportRoute(familyId, config)` (src/server/imports/route.ts) builds
each staff import route on `defineRoute` from the registry: `auth: { staff }`
(the family's permission), `limits: { bodyBytes: 4 MiB, tooLarge:
"fileTooLarge" }`, the body `importBody(...)` (src/lib/schemas/imports.ts,
`.strict()`: `mode` from the family's list and default, `scope` or `lang`,
every file key — absent → "", `digest`, `batchId`). In order: the boundary
(ceiling → caller → permission → content type → bounded read → strict UTF-8
→ schema; a bad `mode` answers `badMode`, any other shape fault `badShape`);
undo without `batchId` → `badShape`; no file → `noFile` (INC-1354: each a code, the sentences retired); the gate's file law (refusal DATA, answered
through `clientError`); the family's dial for its `budgetModes`
(429 `rateLimited`; a dial-store failure is 503); then the door RPC, ONE
relay, the refresh (only after the RPC succeeded), the audit, and the
unchanged 200 bodies (preview `{...plan, refusals, counts, digest}`, commit
`{...result, refusals}`, undo the RPC's data, the one-step family's
`emptyFile` 400 and its all-refused 200 with `skipped`).

THE VOCABULARY (`IMPORT_REFUSALS`, `IMPORT_WORDS`; IMD-6 checks every answered
word against them and that no `.message`/`.details`/`.hint` reaches an
answer): `step-up required[: …]` →
`stepUpRequired()` (428 `{error:"step-up required", code:"P0009"}`);
a planner's unknown scope is the code `unknownCategory` / `unknownCountry` (F1-7b), answered
by `codedRefusal` at 400 with the code; a gate's
`permissionDenied` code answers 403 and the export reader's `forbidden` is its own
word (`exportRefusal`, `csv.ts`);
`p_items must be a json array` → 400; `too many rows
(max 5000)` → 400 `tooManyRows`; `not assigned to this language`, `base
language rows are sync-owned` → 403; a nested door's own translation key
(`admin.<family>.error.<name>[:tail]`, e.g. `parentAfterChild`) → 409 with
the key and its tail; anything else → `serverError` (an incident, no text).
Since F1-4a the categories and attributes doors answer codes through the
shell, which the relay reads as it reads F1-3's (`importRunning`,
`unknownParent:<slug>` and every core's code at the shell's 400, a gate's
code at its own status); a detail that is not a plain value (the
`rankInherited` diagnostic) arrives as the bare code. Since F1-4b the location
imports answer the same way (`importRunning`, `planHasRefusals`, `unknownBatch`,
`batchAlreadyUndone`, `undoBlocked:hasRows`, `permissionDenied[:scope]`), and the
sentence rows for them, the `unknownParent: <slug>` key row and the export reader's
`permission denied` branch are gone — a grep over the last declarations found no
function the routes call that still raises them. The one row that stays is the
gate's step-up sentence: the planners' `unknown category scope` /
`unknown country scope` rows left in F1-7b with the sentences (the same grep found no
function that raises them). The import dialog reads a coded refusal
through the console family's words (`refusals`: `CATEGORY_REFUSALS`,
`ATTRIBUTE_REFUSALS`), and `importRunning` draws its busy line.

Since F1-7b the planners and the exports answer an unknown scope by the
codes `unknownCategory` / `unknownCountry` (a scope longer than two letters
included). The three exports read the code by its head (`exportRefusal`, `csv.ts`: the
family's codes are not on `DOOR_CODES`) and answer it 404 `{error:"unknownCategory"}` /
`{error:"unknownCountry"}`; the old sentences are a 500 with no text (EXR-7, CSV-8). The
places planner reads a scope's own `countries` row as the
country doors do (INC-1164, `country_row_right`): opening or closing it
needs `countries:activate` in that country, a field `countries:update`
(global), its root order `countries:update` in that country; a row without
the right is a `permissionDenied` reason row (detail `activate` or
`update`), so the commit refuses `planHasRefusals` and writes nothing. A
place whose latitude lies beyond ±90 or longitude beyond ±180 is a
`badCoordinates` reason row. A `name_am` cell reaches the translation core,
which refuses `permissionDenied:translations` to a caller without
`translations:update` (the dialog's 403 draws its denied line). The undo refuses
`permissionDenied[:scope]` before it restores a country row its caller holds no right
over. The places and countries dialogs name `badCoordinates` (places file only) and
`permissionDenied` as row reasons (`admin.locations.import.reason.*`; the reason's detail,
`activate` or `update`, rides in parentheses as any detail without its own words does).

CHANGES: (1) every `defineRoute` JSON body is decoded strictly — invalid
UTF-8 is 400 `invalidEncoding`; (2) the meter is the registry dial per
family (30 / 60 s, clock-aligned, shared by every server) and a spent dial
answers `rateLimited` (was `tooManyRequests`); (3) the process-local
"one import in flight" lock is gone — the commit RPCs lock in the database;
(4) door refusals are the declared codes above (clients read `error` and
`detail`, never `message`); (5) both 413 paths answer `fileTooLarge`;
(6) bodies are strict — a preview carries no `digest`; (7) tab- and CR-led
cells are neutralised on export and refused raw on import (`isFormulaCell`,
`unneutralize`, csv.ts's neutraliser; CSV-3, CSV-6). Guards: IMD-1…6,
DIAL-1…8, CF-RT-1…7, `scripts/check-import-gate.sh`.

## Audit map parity (Foundations turn 13, INC-874 closed)

The whole live `import_gate_audit` definition was redeclared in migration
`20261024220534_7aba0b1c-b2a2-455c-9aec-7c711a41034e.sql`: only the translations
map row changes from manage to update. Security-definer status, volatility,
search path and ACLs remain unchanged. Mark `20261025120000` is on production
and staging. IMD-7 reads the newest migration's function-local VALUES map and
requires exact equality with every registry family's permission, with no extra
families. The red first named translations:manage versus translations:update.
Browser imports now use `callRoute` (route-client.md); server gates still alone
authorize.

## A refused commit or undo names its reason (L1 import-reason-words)

The shared dialog (`src/features/admin/import-dialog.tsx`) owns one set of
words, `IMPORT_REFUSAL_WORDS`, for the codes any import route answers on a
refused commit or undo (`planHasRefusals`, `batchAlreadyUndone`, `undoBlocked`,
`unknownBatch`). They are read through `readRefusal` after the consoles' shared
words; a dialog's own `refusals` still wins for its codes. A code or status
whose error line already says why (denied, step-up, wrong file, file changed,
busy, too large, too many rows, bad header, empty file) draws no reason line;
any other code draws as data (`code — detail`). Tests: IRW-1…7.
