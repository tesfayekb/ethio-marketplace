# Attributes (C3)

The shared attribute model: one definition per fact a listing can carry, linked
to the categories that ask for it.

## The model

| Table                             | Holds                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.attributes`               | the definition: `attr_key`, `name_en`, `attr_type`, `options`, help text                                                                                                                                                                                                                                                                                                                 |
| `public.category_attribute_links` | one row per (category, attribute): `is_required`, `is_filterable`, `display_order`, `card_rank`, `fact_rank`, `filter_rank` (cursor-s5-a: the property's place in the category's filters, 1 to 99; a link is a filter when it is filterable, holds one, and its property is a pick-one, pick-several, yes-or-no or number; the lint `filter_rank_on_unfilterable_type` counts any other) |

`public.category_attributes` (the C3a denormalized import) stays in place as the
C3c fallback and is not read by this console.

Both tables refuse direct client access; every read and write below is a gated
`SECURITY DEFINER` RPC (law E7). Since F1-7b no read rule names a browser role on
either table or on `category_attributes`, which holds no browser grant either
(INC-1166). The planners and the definitions export answer an unknown category
scope by the code `unknownCategory`.

## Doors

| RPC                                   | Gate                                          |
| ------------------------------------- | --------------------------------------------- |
| `admin_list_attributes`               | `categories:view`                             |
| `admin_list_attribute_categories`     | `categories:view`                             |
| `admin_list_category_attribute_links` | `categories:view`                             |
| `admin_upsert_attribute`              | `categories:update` + step-up                 |
| `admin_link_attribute`                | `categories:update` + step-up                 |
| `admin_unlink_attribute`              | `categories:update` + step-up                 |
| `admin_set_card_attributes`           | `categories:update` + step-up                 |
| `admin_set_attribute_link_order`      | `categories:update` + step-up                 |
| `admin_delete_attribute`              | `categories:restructure` + step-up, typed key |
| `admin_merge_attributes`              | `categories:restructure` + step-up            |

Every write is audited old → new; a refused attempt writes nothing (F5).

## The console

`/admin/attributes` — the LIBRARY. The C7 DataTable primitive with its defaults
(cards below md): attribute · type · option count · used-by count, searchable
by name or key.

- **Create / Edit** a definition. Option lists are authored one per line and
  only exist for the choice types.
- **Delete** refuses while the definition is linked and the copy names how many
  categories still hold it; the operator types the key to confirm.
- **Merge** is the curation door: tick the duplicates, pick the survivor, and
  the confirmation states how many links move and how many definitions go, in
  advance. Sibling links inside one category fold together, keeping the
  stricter `is_required` / `is_filterable`.

Category editor → **Attributes** — the per-category LINK MANAGER. Linked list
with required / filterable toggles, Move up / Move down, Unlink, and a
searchable picker over the library. Every direct link also edits its category-specific
allowed option subset, typed default value, and conditional visibility through the
link doors; the two console readers project those cells so the editor never drops them.

## The two-must-display law

A listing card shows at most three attributes (`card_rank` 1..3). An **active**
category that **accepts listings** with fewer than two ranked attributes renders
bare cards, so both the link manager and the roster flag it in amber
("Needs card attributes"). The manager's caption always states what a card will
actually show.

## The parent cell

The roster's Parent column reads the primary parent with a "Primary" chip and,
below it, "Also in: …" for every other active branch the category hangs under —
the flipped service nodes (auto services, realtor services, fitness centres) sit
under Services first and keep their second home visible.

## The library surface (C3-UX-1)

The library renders ONLY through the C7 DataTable primitive at `cardUntil="lg"`
(cards through the tablet band, table from 1024) — no per-page width hacks.
Columns: Name · Type · Options (count; the full list expands under the row) ·
Used by (category chips) · Actions.

### Tiers, not min-widths (C3-UX-1d, C7 amendment)

A column declares a TIER plus a proportional width; it never declares a
`minWidth`. Min-widths are floors — four of them add up and the sum pushes the
last column off the scroller between 1024 and 1279.

| Column    | Tier      | Width       |
| --------- | --------- | ----------- |
| Attribute | primary   | `w-[32%]`   |
| Type      | secondary | `w-[14%]`   |
| Options   | wide      | `w-16`      |
| Used by   | secondary | (remainder) |

`wide` renders from `xl` only, so 1024–1279 shows Attribute · Type · Used by ·
⋯ with nothing clipped and no sideways scroll, and 1280+ adds Options; the row
expansion carries the option list at every width.

`scripts/check-datatable-minwidth.sh` enforces this for every consumer: a
`minWidth` fails the run unless the SAME line carries a `// C7-dense: <reason>`
justification. `scripts/fixtures/bad-datatable-minwidth-example.tsx.txt` is its
self-test (the guard must flag it); `data-table.tsx` itself and the
`dev.primitives` showcase are exempt by name (E5). Since ACT-023 the guard also
refuses a `minWidth` that is not exactly one `min-w-*` class, the showcase
included (`docs/features/ci-guards.md`).

A **category filter** sits in the toolbar and lives in the URL as
`?category=<slug>`, so a filtered library is shareable and reloadable; it reads
`admin_list_category_attribute_links` for that category and narrows the rows to
the attributes linked to it. One control clears it, and an empty result is a
caption beside the controls (C4), never a replacement for them.

**Assign to category** is a row action: the link manager pre-scoped to that one
attribute. It writes through the same gated `admin_link_attribute` door (a
duplicate link is refused server-side with its own translated line), and the
row's Used by count re-reads from the mutation's invalidation.

## The row menu and the used-by chips (C3-UX-1c)

The actions column carries ONE `⋯` trigger (`attribute-actions-<key>`); every
verb lives in its menu — Edit · Assign to category · Remove from category ·
Delete — so the column stays narrow and the card twin keeps a single 44px
target. The menu renders in a portal and is addressed as
`attribute-actions-menu`.

**Used by** is no longer a bare number. `admin_list_attribute_categories`
(`categories:view`, one read for the whole library) names every category a
definition is linked to; the column renders one chip per category
(`attribute-usedby-<key>-<slug>`) and the COUNT moves into the card twin's
caption (`attribute-usage-<key>`, cards only). Widths are tiered (C3-UX-1d
above), so the chips wrap inside the remainder column and nothing is clipped
between 1024 and 1366.

**Remove from category** picks one of the categories the attribute is currently
linked to, names it in the confirmation, and writes through the existing
`admin_unlink_attribute` door (`categories:restructure` + step-up). The chips
and the delete blast radius both re-read from the mutation's invalidation.

## Tests

`e2e/admin-attributes.spec.ts` — AT-1 gating · AT-2 definitions · AT-3
link/unlink · AT-4 card picker clears the amber flag · AT-5 delete refused then
accepted · AT-6 merge · AT-7 category filter (DB truth) · AT-8 assign from the
library · AT-9 twin rendering with no sideways scroll and no clipped last column at 1024/1194/1280/1366 ·
AT-10 the used-by chip names the assigned category (DB truth) · AT-11
remove-from-category unlinks and the chip disappears (DB truth). `e2e/admin-categories-console.spec.ts` CT-9a/9b assert the
parent cell in both twins against pointer truth.

## Amharic labels (C3-UX-2)

Attribute labels are ENTITY copy, not UI copy: they resolve through
`entity_translations` with `entity_type = 'attribute'`, `field = 'label'`,
under the same overlay law every entity name follows —
DB[lang] ▸ compiled ▸ the English definition name. One resolver,
`useAttributeLabel` (over `entityName`), serves every render site: the library,
the per-category link manager, the card picker, the category editor's
Attributes tab and the attribute dialogs.

Attributes are a first-class row in the translations console's **Data** scope
(`admin_list_entity_translations`, `admin_entity_translation_stats`,
`admin_save_entity_translation`, `admin_machine_entity_translation` all accept
the new type), so the existing machine-translate + approve flow covers them
with no new door.

LIMITATION (C3-UX-3): option VALUES stay English. Only the label is
translatable today.

## Deny behaviour

A `categories:view`-only operator reads the library and sees no write verbs —
no ⋯ menu, no Create. The server refuses independently:
`admin_upsert_attribute` and `admin_link_attribute` need `categories:update`,
`admin_delete_attribute` needs `categories:restructure`; each refuses
`permissionDenied` (`door_context`, F1-4a) and writes nothing (F5).

E2E: AT-12 (approved `am` label renders, EN fallback returns) · AT-13 (a
scratch definition is pending in the Data roster) · AT-14 (the three deny
proofs, live RPC).

## The export (IE-1)

One toolbar control, `attribute-export`, downloads TWO files — `definitions.csv`
and `links.csv`. Two downloads rather than one archive keeps the bundle free of
a new dependency (G2). The control is disabled ONLY while a download is in
flight: the export is the whole library, never the filtered view, so an empty
filter never greys it out.

`GET /api/admin/attributes/export?file=definitions|links` is the door. It reads
the bearer token off the request, builds a caller-context publishable client
(never the service role) and calls `admin_export_attributes()`, which re-checks
`categories:view` itself — the route surfaces that refusal as 403, a missing or
invalid token as 401, and logs `[ssr-error] /api/admin/attributes/export …`
before every failure answer (I4, F4).

| File              | Columns, in order                                                                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definitions.csv` | `attribute_key`, `label_en`, `label_am`, `type`, `options`, `is_per_variant`, `direct_link_count`                                                                                                         |
| `links.csv`       | `category_path`, `category_slug`, `attribute_key`, `is_required`, `is_filterable`, `card_rank`, `origin`, `allowed_options`, `default_value`, `visible_when`, `display_order`, `fact_rank`, `filter_rank` |

Both files carry a UTF-8 BOM (Excel needs it to read Ge'ez), CRLF rows and
RFC-4180 escaping, and any cell opening with `=`, `+`, `-` or `@` is prefixed
with a single quote so no spreadsheet executes it. The filename is dated:
`ethio-attributes-<file>-<YYYY-MM-DD>.csv`.

`links.csv` is the EFFECTIVE set: a category's own links plus every link
inherited from its ancestors, the nearest link winning, with `origin` naming
the category the link actually lives on (its own slug for a direct link).
`category_path` and `origin` resolve the home through `cat_primary_parent` (DEC-080; INC-306).
`options` is the option list joined by `|`; `label_am` is the APPROVED entity
translation, falling back to `attributes.name_am`.

LIMITATION: the normalized model carries no per-variant flag, so
`is_per_variant` is emitted as an EMPTY cell rather than asserting a `false`
the database never stated.

The registry accepts the two trailing per-link cells after `unit` in its versioned
definition. R-GATE (INC-241) closed the last two gaps in the LINKS file: the
registry declares `visible_when` (text `key=value1|value2`) after `default_value`
and before `display_order` — the planner and `attr_export_payload` had carried
both for days, so no SQL re-declaration was needed — and the CSV export route's
link columns now echo both, in that order. The four trailing links cells are
therefore `allowed_options`, `default_value`, `visible_when`, `display_order` in
the file, the export and the database alike (AT-62 proves the round trip;
docs/features/imports.md holds the cell rules).

PARITY (INC-176): `admin_export_attributes()` reached the connected project
before its migration file existed. `20260907173330_5a9c6351` re-declares it
byte-identically with in-file ACL closers and a read-back, so history and
database agree again.

E2E: AT-15 (both downloads, verbatim headers, BOM, inherited `origin`, the
`'=`-prefixed label) · AT-16 (403 for a bearer without `categories:view`, 401
with no bearer, and no control rendered).

## C3-INH (DEC-044) — inherited rows in the console + subtree-scoped export

A category's **effective** attribute set is its own links plus every link
reachable through its ancestor pointers; the nearest link wins. The one reader
is `admin_list_effective_category_links(p_category_id)` (gated on
`categories:view`, E7): each row carries `inherited` and `origin_id` /
`origin_slug` / `origin_name_en`.

- **Console** — with `?category=<slug>` active the library renders the
  effective set. Inherited rows carry an "Inherited from &lt;origin&gt;" badge
  (`attribute-inherited-<key>`, same badge in the card twin) and are read-only:
  their ⋯ menu offers only "Open origin category"
  (`attribute-open-origin-<key>`). The UI hiding is convenience — the write
  RPCs refuse a write addressed through the inheriting category (totality on
  `admin_set_attribute_link_order`, link-not-found on
  `admin_set_card_attributes`), which is what AT-19 proves.
- **Category editor** — the Attributes tab lists own links as before and the
  inherited ones below them, read-only, under
  `category-attributes-inherited`.
- **Roster flag** — `admin_list_categories.card_attribute_count` is now the
  EFFECTIVE count, so a child inheriting two card attributes no longer carries
  the amber two-must-display flag. `attribute_count` stays the direct count.
- **Export** — `GET /api/admin/attributes/export?file=…&scope=<slug>` narrows
  both files to that category and all its descendants (inherited rows
  included, with `origin`); the subtree is resolved server-side by
  `admin_export_attributes(p_scope_slug)`, and the 0-arg door delegates to it
  with `NULL`. The column laws are unchanged; a scoped download's filename
  carries the slug (`ethio-attributes-<slug>-links-<date>.csv`). An unknown
  slug answers 404 after an `[ssr-error]` line.

Keys: `admin.attributes.inherited.badge`, `admin.attributes.inherited.openOrigin`
(EN + AM). E2E: AT-17 (inherited row + cleared roster flag), AT-18 (scoped
export contents and filename), AT-19 (no write verb, server refusal).

## The import (IE-2)

The mirror of IE-1: the two exported files go back in through
`Import attributes` (beside Export), which is gated on its OWN permission,
`categories:import` — registered step-up-required and granted to `super_admin`
only. Export stays on `categories:view`.

`POST /api/admin/attributes/import` with `mode=preview|commit|undo` is the door.
The browser uploads the files as TEXT and parses nothing: the route reads the
bearer token, builds a caller-context publishable client (never the service
role) and does every byte-level check server-side — 1 MB and 5 000 rows per
file, UTF-8/BOM, RFC-4180, and headers exactly equal to the export's plus an
optional trailing `action` column. A RAW `=`, `+`, `-` or `@` cell is refused
per row; the export's `'`-neutralised cell round-trips unchanged. Failures log
`[ssr-error] /api/admin/attributes/import …` before answering (I4, F4).

| Door                             | Gate                                 |
| -------------------------------- | ------------------------------------ |
| `admin_preview_attribute_import` | `categories:import` (writes nothing) |
| `admin_commit_attribute_import`  | `categories:import` + step-up        |
| `admin_undo_attribute_import`    | `categories:import` + step-up        |
| `attr_import_plan`               | internal — no client EXECUTE         |

**Actions, never absence.** `action` is `upsert` (default), `unlink` or
`delete`; a row missing from the file changes nothing. A delete still obeys the
blast-radius law.

**Refusals are per row**, each with a reason the console translates:
`missingKey`, `duplicateKey`, `badAction`, `unknownType`, `malformedOptions`,
`badParent`, `blastRadius`, `unknownCategory`, `unknownAttribute`,
`outOfScope`, `inheritedRow` (edit at the origin), `badCardRank`, `formula`.

**Preview → Confirm.** The preview writes nothing and returns the diff, the
refusals and a SHA-256 digest of both files; the commit carries that digest and
is refused (`fileChanged`) if the bytes moved. The commit follows the F5 writer
order — permission → step-up → a per-user advisory lock (one commit in flight)
→ capture old→new into `attribute_import_revisions`, batch-tagged → mutate — and
is idempotent: an unchanged row writes nothing, so a round trip of the export is
a no-op. `Undo last import` restores the batch's still-untouched rows and is
audited; rows a later edit has moved on from are counted as conflicted, never
overwritten.

**DEC-045 — option parents.** An option entry may carry `parent`, valid only
when the option list also declares `depends_on: <attribute_key>`; the parent
value must exist on that definition's list, otherwise the row is refused
(`badParent`).

With a category filter active the scope travels with the import and any row
outside that subtree is refused in the preview.

LIMITATIONS: the import reads `attribute_key`, `label_en`, `label_am`, `type`
and `options` from `definitions.csv` — `is_per_variant` (no such column) and
`direct_link_count` (derived) are informational and ignored. Undo covers the
last batch's captured rows only.

E2E: AT-20 round-trip no-op · AT-21 change → commit → undo against DB truth ·
AT-22 bad header, raw formula and unknown slug with nothing written · AT-23 no
control and 403 for a `categories:view`-only operator (401 with no bearer) ·
AT-24 edited bytes refused against the preview digest · AT-25 invalid option
`parent`.

## IE-3 — column classes (attributes)

Every export header states its class. Identity and editable columns are written
bare; derived or foreign columns carry the ` (read-only)` suffix:

| File          | Read-only columns                     |
| ------------- | ------------------------------------- |
| `definitions` | `is_per_variant`, `direct_link_count` |
| `links`       | `category_path`, `origin`             |

## IE-4b — `label_am` through the translation door

`label_am` LEFT the read-only list. A non-empty cell is written through
`admin_save_entity_translation('attribute', id, 'label', 'am', …)`, so it lands
as a HUMAN row awaiting review (`status='edited'`, `machine=false`) — the import
never auto-approves. An identical value writes nothing. An EMPTY cell is
SILENCE: a blank spreadsheet cell never deletes a translation.

Commit captures the prior am state (none, or value + status + machine) beside
the exported row; Undo restores that tuple exactly — an approved row comes back
approved — or removes the pending row the batch itself created. A delete drops
the attribute's am rows with it and the capture brings them back.

A blast-radius refusal now NAMES the categories holding the definition down
(`detail` = comma list, `categories` = array) instead of only counting them.

E2E: AT-29 (definition + link created with an Amharic label → the pending row
asserted through the service client, a blank cell writes nothing, undo removes
both the definition and the row it created) · AT-30 (an unlinked delete applies
and undo restores its APPROVED am row unchanged, while a linked delete is
refused naming the category).

The importer accepts a header **with or without** the suffix, so the round-trip
invariant (AT-20) is unchanged in meaning. A read-only cell is **never**
applied: the preview lists it under "Ignored (read-only)" with its row and
column, and the row's editable changes still apply (AT-27).

**File identity.** The dialog and the route both read the headers before any
row is parsed. A categories file offered to the attributes import is refused
with "This is the categories file — import it from Categories" (AT-28), and the
migration proves the attributes plan can only reach attribute doors — it never
writes a category table or calls a lifecycle door.

**Guided refusals.** An inherited row now names the fix: add a direct row for
this category, or edit it at the origin. A formula cell reads "Cells may not
start with = + - @". Every refusal keeps its row number.

## Dependent options (DEC-045a)

**The law.** A definition may depend on exactly ONE other definition whose type
is `single_select`. `attributes.depends_on` is a nullable self-reference; each
option of a dependent definition carries `parent`, one of the parent
definition's option values. The doors refuse: an unknown key, a parent that is
not `single_select`, a self-reference, a cycle (`attr_dep_cycle`), a `parent`
value outside the parent's list, and a `parent` value with no dependency
declared.

**Blast radius.** Deleting or unlinking a definition that others depend on is
refused NAMING the dependents, and a merge that would cross a dependency is
refused the same way. The console renders the refusal as one translated line.

**The console.** The editor carries a "Depends on" picker (visible only with
the write permission — the RPC refuses regardless, F3), one options editor per
parent value, and a cascade preview: choosing a parent value lists exactly its
children, switching switches them, clearing empties them. The per-category link
manager previews the same cascade for every dependent link whose parent is in
the category's effective set.

**Export.** `definitions.csv` gains a `depends_on` column, emitted READ-ONLY in
045a: the file states the dependency, the importer never applies it. Making it
importable (with parent-before-dependent ordering inside one file) is 045b.

**Proofs.** AT-31 authors the cascade in the editor and asserts the stored
`parent` on every option; AT-33 addresses the RPCs directly with the operator's
bearer and asserts the stray-parent, text-parent, cycle and named-dependents
refusals, with nothing written; AT-34 proves a `categories:view`-only operator
sees no control and is refused by the door.

## Importable dependencies and option labels (DEC-045b)

**`depends_on` is an editable column.** The definitions file carries
`depends_on` (an attribute key, or empty) between `options` and the derived
columns, and its header no longer declares "(read-only)": the importer APPLIES
it. Within one file the planner resolves a parent declared in the SAME file,
orders creates parent-before-dependent, and refuses `unknownParent` (neither in
the library nor in the file), `dependsNotSelect`, `dependsSelf`, `dependsCycle`
and `badParent` (an option `parent` outside the parent's value list — AT-25's
law). Commit resolves the key to the parent's id; Undo breaks the dependency
edges the batch created before deleting, and restores the prior edge on rows it
only changed.

**Options read as labels.** The library's Options expansion renders each
option's `label_en` (the stored value as fallback). A dependent definition is
grouped by the parent value it hangs under —
`byd: Seagull · Dolphin — toyota: Corolla · Vitz`. The Options COUNT in the row
and card twins is unchanged.

**Cascade preview.** In the per-category link manager the preview reads
"<Parent label>: choose a value to preview <Child label>'s options"; the
dropdown is labelled with the parent's name and the result list is captioned
with the child's. Both labels come through the entity-translation overlay, so
an Amharic console speaks Amharic.

**Proofs.** AT-32 (parent + dependent created by one file, the dependent row
written first; round-trip invariant zero; Undo removes both) and AT-35 (the
Options expansion for a plain and for a dependent definition).

## INH-1 — inheritance follows the PRIMARY lineage only (DEC-044 amendment)

A link applies to its own category and to every descendant along the **primary**
lineage. A category that carries another only as a **secondary (browse) pointer**
confers nothing on it: no inherited console row, no export row, no effective
card attribute.

The primary edge is the one the roster's Parent cell already names: the child's
first pointer under `(parent_id IS NOT NULL, display_order, created_at)` whose
parent is active. `public.cat_primary_parent(uuid)` is now the ONE reader for it,
and every effective-set walk goes through it:

- `admin_list_effective_category_links` — the console's inherited rows and the
  read-only inherited block in the per-category link manager;
- `attr_export_payload` — the export, including the `?scope=<slug>` subtree
  (the subtree itself now descends primary edges only) and the `origin` cell;
- `attr_import_plan` — the scope subtree behind `outOfScope`, so the importer
  judges the same set the export wrote, and the `inheritedRow` refusal names an
  origin that is a real primary ancestor;
- `admin_list_categories` — the EFFECTIVE `card_attribute_count`, i.e. the amber
  two-must-display flag.

A child that used to clear its amber flag through a browse pointer alone now
carries it again — correctly: its listing cards never showed those attributes.

Migration `20260908...` (mark `20260908140000`) re-declares the four readers,
restates each definer's `REVOKE`/`GRANT` closers with an in-file ACL read-back,
and carries a behavioural proof: a scratch child under a secondary-only pointer
exports zero inherited rows, and the same child under a primary edge exports
exactly one.

**Proof.** AT-36 — scratch A links two card attributes; scratch B is a root that
carries A only as a secondary parent: B shows no inherited row, is absent from
A's scoped export, and keeps the amber flag. Dropping B's own root pointer makes
A primary and flips all three. AT-20's round-trip invariant is unchanged.

## IE-5 — a delete is judged against the links that survive the same file

An import used to refuse `action=delete` for any definition that still carried a
link, even when the SAME file removed that link. One file is one pass, so the
plan now orders the work:

1. definition upserts (parent before dependent, DEC-045b),
2. link upserts,
3. link unlinks,
4. definition deletes.

The `blastRadius` refusal reads the links that SURVIVE step 3: the planner takes
a pre-pass over the links file, collects every in-scope `unlink` row as
`<category slug>|<attribute key>`, and excludes those pairs from the verdict.
The refusal still NAMES the categories it judged (IE-4b); a link the file leaves
in place still holds the definition down. Preview and commit read the same plan,
so the preview verdict is the commit verdict.

Undo reverses the order: this batch's definition DELETES are restored first (so
a restored link has an attribute to point at), then the links, then the batch's
own definition creations are removed last.

Migration sequence (INC-179): `20260909034642` (mark `20260909040000`) applied
on prod, was refused on staging (its text anchor did not match staging's
planner body), and was superseded by `20260909035515` (mark `20260909041000`)

- `20260909035656` (mark `20260909042000`), which heal its mark — staging
  carries `20260909040000` via the corrective, so parity holds without executing
  the original. The original file is restored byte-identical and stays in the
  tree as applied history. The superseding pair declares `attr_import_plan` in
  full with the IE-5 survivor rule, re-declares `admin_commit_attribute_import`
  in four phases and `admin_undo_attribute_import` with the reversed ordering,
  and restates each definer's `REVOKE`/`GRANT` closers with an in-file ACL
  read-back.

**Migration-file law (E2, amended):** a migration file is never deleted or
edited after it has been applied anywhere; a migration that failed elsewhere
is superseded by a corrective that heals its mark.

**Proof.** AT-37 — a scratch definition with one link: the delete alone previews
0 deleted · 1 refused with the category named; the same delete with the file's
own `unlink` row previews 1 unlinked · 1 deleted · 0 refused, commits (both gone
from the database), and Undo restores the definition and the link with zero
conflicts.

## IE-6 — direct rows over inherited echoes; empty read-only cells are silence

Migration mark `20260909050000` (applied file `20260909045217`) declares
`attr_import_plan` and `import_readonly_ignored` IN FULL (text-independent, so
it applies on every copy), each restating `REVOKE`/`GRANT` closers with an
in-file ACL read-back and a behavioural proof built and removed inside the file.

**(a) INC-180 — nearest wins.** The links file's duplicate-key check considers
only DIRECT rows (`origin` empty or equal to the row's own category slug).
Directness is read BEFORE the duplicate set: an inherited ECHO row (a
descendant's export line whose `origin` names an ancestor) is read-only — it
never enters the seen set and never collides — so a DIRECT row for the same
category and key in the same file is accepted and becomes the NEAREST link.
Unlinking THROUGH an echo is still refused (`inheritedRow`): a category cannot
unlink what it does not hold.

**(b) INC-181 — silence.** An EMPTY read-only cell means "not provided" and is
never reported as an edit. Only a NON-EMPTY read-only cell that differs from
live truth appears in the Ignored panel. Read-only columns are unchanged:
definitions `is_per_variant`, `direct_link_count`; links `category_path`,
`origin`; categories `category_path`, `is_catchall`, `listing_count`.

**Proof.** AT-38 — a links file carrying the inherited echo plus a new direct
row for the same key at the child previews 1 added · 0 refused, commits, the
child holds a direct link with the file's values, and the console shows no
inherited badge. AT-39 — definitions and links rows that leave every derived
column blank, against rows that exist live, produce an empty Ignored panel and
zero refusals. The AT-20 round-trip invariant is unchanged.

## IE-7 — the import dialog's three states

The shared shell (`src/features/admin/import-dialog.tsx`) shows ONE state at a
time.

- **Ready** — every declared file has its own picker: a real touch-sized
  secondary button ("Choose … file…") over a visually hidden native input, with
  the chosen filename beside it. Preview stays disabled until EVERY required
  file is chosen, so a half-chosen pair never reaches the door.
- **Previewed** — the counts, the refusals and the Ignored panel, with exactly
  Discard (tooltip: close without writing anything) and Confirm (step-up).
- **Applied** — a success banner, "Import applied — N changes written", where N
  counts the writes alone (never `unchanged`, never `refusals`); the counts stay
  on screen and the footer holds exactly Undo last import + Close. Confirm and
  Discard are not rendered. After Undo, the take-back line replaces the banner's
  door and Close remains.

Spec: AT-40 (attributes) and CT-28 (categories) drive a scratch file all the way
to Applied and assert DB truth after Undo.

## FIX-SCAN-1 — the link flags are ONE write

`admin_update_attribute_link(p_link_id, p_is_required, p_is_filterable)`
(migration mark `20260909150000`, applied file `20260909142634`; the earlier
`20260909140408` carries the same declaration and is healed in the mark
allowlist) updates the flags in place. The manager used to toggle them as
unlink + relink: two writes, so a failure between them LOST the link and the
relink inserted a fresh row, wiping `card_rank`. The RPC gates on
`categories:update` + `require_step_up_if_needed('categories','update')` — the
same authority the pair it replaces carried, deliberately NOT `categories:manage`,
which would change who may edit a link — then captures the old row, updates, and
audits `attribute.link_update`. `card_rank` and `display_order` are untouched.
Unlink and the picker's link path are unchanged. Proof: AT-42.

## DEC-050 L1 — definition v2 (schema and doors)

Migration `20260911193208_d42d6246` adds nine nullable definition cells to
`public.attributes` — `unit`, `min_bound`, `max_bound`, `decimals`, `format`,
`preset`, `max_length`, `help_text_am` (with the existing `help_text_en`) —
three optional option keys (`active`, `bounds`, `aliases`), and retires the dead
`range` type (censused: zero rows carried it). Everything is additive: the
door's eight new parameters default to NULL, so every 7-argument caller resolves
unchanged, and no file format or screen changes until L2/L3.

One judge, two callers. `attr_cell_check` decides every cell and returns
`cell|reason|value`, so the door raises
`admin.attributes.error.badCell:<cell>|<reason>|<value>` and the planner refuses
with `reason=badCell` naming `cell`, `detail` and `value`. `attr_option_shape`
is the strict option shape: the allowed keys are exactly `value`, `label_en`,
`label_am`, `parent`, `active`, `bounds`, `aliases`; an unknown key, a
non-boolean `active`, a non-string / over-32-character / control-charactered /
case-insensitively duplicated alias, more than five aliases, or a malformed
`bounds` record is a REFUSAL that names the definition, the option and the
reason — never a silent drop. `attr_preset_ok` is an allowlist (`vin`,
`plate-et`, `digits:N` 1–64, `alnum:A-B` with A ≤ B ≤ 64, `free:N` ≤ 1000) and
never a free regex or a contact-data preset. `attr_bound_value` is the single
resolver for a bound: a numeric literal is itself, `year`, `year+N` and `year-N`
resolve against the UTC calendar year. CHECK constraints hold the same law at
the table, so nothing can be written around the doors.

**An option VALUE has no charset rule** (M-SHAPE, INC-254). Nothing in the
database or the app restricts the characters of an option `value`: it is judged
only for length (64) by the import gate, and for uniqueness and parentage by the
shape and planner. Digit-led values are therefore ordinary and legitimate —
`220v`, `128gb`, `4g_lte`, `12mm`, `60x60`, `4x2`, `2wd` and `17+` are all live,
and a charset like `^[a-z0-9][a-z0-9_.-]{0,63}$` would REFUSE the catalog's own
`17+`. `badShape` is never an option-cell refusal: for an attributes file it
comes only from a links row's `visible_when` cell (no `=`, no key, or no values).

Bounds co-linkage (DEC-057b): an option's `bounds` may only name a `number`
definition that is linked — directly or through the primary lineage (INH-1) — in
AT LEAST ONE category where the owner is linked; a target linked in none of them
is refused. The door judges that against the LIVE links; the
planner judges it against the POST-PLAN link set (`attr_postplan_cats` +
`attr_cats_expand`), so a file that links owner and target together is accepted
and a file that links only the owner is refused with `boundsTargetNotColinked`.

Import: an ABSENT cell means no change, a PRESENT and EMPTY cell clears it to
NULL (`min`/`max` are accepted as aliases of `min_bound`/`max_bound`). Every
present cell is judged, diffed (`attr_option_norm_v2` sees the new option keys;
`attr_option_norm` is untouched so the export and the entity bundle keep their
exact shape), applied by the commit and restored by the undo from the captured
`prev`. DEVIATION, stated plainly: the commit still writes the row directly
rather than calling `admin_upsert_attribute` — the door's gate is
`categories:update` while the import gate is `categories:import`, and routing
the commit through the door would silently demand a second permission of every
importer. The cells the commit writes are exactly the cells the door writes.

`admin_attribute_option_coverage()` reports, per select definition, how many
options carry a non-empty `label_am`; it is gated with the same line the upsert
door uses (`categories:update`). Closers for every function in the file: REVOKE
ALL FROM PUBLIC, anon · GRANT EXECUTE TO authenticated · GRANT ALL TO
service_role, read back in-file by PROOF 8.

## DEC-050 L2a — effective card-rank uniqueness

`UNIQUE (category_id, card_rank)` guards direct links only. Since an inherited card (by primary lineage) occupies its rank in every descendant, the import planner and `admin_set_card_attributes` refuse a direct rank equal to an inherited rank in the same category, naming both origins (reason `rankInherited`). Children of a root that supplies rank 2 use ranks 1 and 3.

## DEC-050 L2b — the file format, the gate and the refusal vocabulary

The definitions file carries the nine v2 cells between `depends_on` and the two
read-only cells, in exactly this order:

```text
attribute_key, label_en, label_am, type, options, depends_on,
unit, min, max, decimals, format, preset, max_length, help_text_en, help_text_am,
is_per_variant (read-only), direct_link_count (read-only), unit_am, markets, action
```

Bundle 5 C2/C3 — `unit_am`, the Amharic unit, is the LAST declared column and
OPTIONAL (`optionalFrom`): a file written before it stops early and still imports,
and an absent cell is never a change. The cell has the same 16-character ceiling
as `unit`, holds Amharic script, and is refused on a non-number definition as a
unit is. Empty means "no Amharic yet": the English unit prints under Amharic.

The gate (`src/server/imports/registry.ts` + `src/server/imports/gate.ts`) judges
SHAPE only, never meaning: `unit` at most 16 characters, `min`/`max` a number or a
year token (`year`, `year+5`, `year-10`), `decimals` and `max_length` whole
numbers, `format` one of the declared number formats, `preset` one of the allowed
text formats (`vin`, `plate-et`, `digits:N`, `alnum:A-B`, `free:N`), and the help
sentences at most 240 characters. An option record may carry only `value`,
`label_en`, `label_am`, `parent`, `active`, `bounds`, `aliases`, `allowed`,
`facts`, `swatch` and `markets`; an unknown
field is `optionKey` and a mis-shaped one is `optionShape`. Which type may carry
which cell, every range, `year` arithmetic, alias law and option bounds remain the
planner's verdict (`attr_cell_check`, `attr_option_shape`) — the SQL is the only
authority on meaning (F3, E7).

An option's DEFAULTS are silence: `active: true`, empty `bounds` and empty
`aliases` are dropped on the way in, so a file that spells them out means exactly
what the export writes without them and the round trip stays a no-op. Nothing
else about the cell is rewritten, so an untouched export is byte-identical.

Every refusal renders as its own sentence: the door's detail token resolves
`reason.<id>.<token>` when that key exists (`badCell.minAboveMax`,
`badOption.aliasLength`), the cell, value, option and argument are spent INSIDE
the sentence, and a token with no key of its own falls back to the message that
names the row — no raw token is ever printed at an operator (D1, F4).

Bundle 5 B8 adds two planner refusals to the vocabulary: `rankClash` — the end
state of the file gives two direct links one card position in a category
(“Card position {rank} at “{category}” is also held by “{origin_key}””) — and
`optionInUse` — a definitions row removes or retires an option value that a
link's allowed list, a default or a condition still names
(“The value “{value}” is still named by {detail}; rewrite or unlink those cells
first”).

Proofs: IG-2 drives the shape-hostility catalogue through the gate for the
attributes family; AT-44 commits the nine cells, reads DB truth, echoes them
through the export, re-imports the export as a no-op and undoes to silence;
AT-45 proves the spelled-out defaults are a no-op and that a bad option names its
row and itself. AT-20/AT-21 hold unchanged.

## DEC-050 L3a — the definition editor and the coverage column

The editor mounts ONE group per type and nothing else: a **Number** group
(unit, unit in Amharic, min, max, format, decimals) for `attr_type = 'number'`, a **Text** group
(preset builder, max length) for `text`. A type change unmounts the wrong group
AND clears its values, so a unit can never ride along on a text definition —
`admin_upsert_attribute` refuses it regardless (F3; the console is convenience).

`format = 'year'` pins the decimals control at 0 and disables it, mirroring L1's
CHECK. The preset builder emits the door's token and never a free string:
`digits:N` · `vin` · `plate-et` · `alnum:A-B` · `free:N`. An incomplete builder
serializes to null — a cell is empty or whole, never half. Serialization and its
inverse (`presetToken` / `parsePreset`, used to pre-fill a reopened row) live in
`attributes-service.ts` beside the mapping, because the token shape is a wire
concern.

Help text carries EN AND AM, each capped at 240 with a live counter. The prefill
matters: the door assigns every v2 column directly on UPDATE, so a field the
editor does not send would erase a curated value — L3a-mig's reader exists for
exactly this.

The library gains an Amharic option-coverage column at the `detail` tier
(`admin_attribute_option_coverage`, one read for the whole library): `n/N`,
amber with `data-incomplete="true"` while incomplete. Report-only — nothing
gates on it.

Proofs: AT-47 creates a number definition through the real editor, reads DB
truth for every cell, reopens it pre-filled, switches it to text and proves the
preset token and max length land while the number cells go to null; AT-48 reads
the coverage cell as `1/2`, then `2/2` after the Amharic label lands (desktop
band — a `detail` column lives in the table twin alone).

## DEC-050 L3b — the option row editor (INC-188)

Options are edited as ROWS, one per option, and every field of every option is
edited in place: `value` (identity — locked once the option is stored),
`label_en`, `label_am`, `active` (off renders a muted row and a translated
`inactive` tag), up to five `aliases` of 32 characters, and per-target `bounds`
over the number definitions the library holds. A dependent definition keeps its
rows grouped by the parent value they hang under; a stored option is switched
off, never deleted.

The writer composes the door's strict record — the four identity/label cells,
`active` only when false, `bounds` and `aliases` only when non-empty — which is
exactly what `attr_option_norm_v2` normalises to, so a save with no edits is a
no-op on the row. That is the INC-188 fix: the old values textarea recomposed
options from their values alone and erased labels, aliases and the active flag
on every console save.

Co-linkage is NOT judged in the browser (F3): the picker only offers number
definitions and `admin_upsert_attribute` refuses a bound whose target is not a
number, or is not linked, directly or by inheritance, in at least one category
where the owning definition is linked (the constraint applies wherever both are
present — DEC-057b). The refusal renders through `attribute-dialog-error`,
naming the target.

Proofs: AT-49 (a no-edit save preserves every stored field; the Amharic
coverage meter is unchanged), AT-50 (a label, an alias and a deactivation land
as records and read back, a new option is added), AT-51 (the bounds picker
offers a co-linked number and withholds one linked nowhere).

## DEC-057 — option-conditioned allowed values

An option record may carry `allowed: { "<select attribute_key>": ["value", …] }` (≤5 targets, ≤50 values each): the option constrains which values of a sibling select attribute a poster may choose (a phone model's storage tiers). The target must be a single- or multi-select definition linked in at least one category where the owner is linked (the restriction applies wherever both are present — DEC-057b); never the owner, its `depends_on` parent or a definition that depends on it; every value must exist in the target's list. The rule is `attr_allowed_check`, applied by the door against live definitions and by the planner against the plan (so a file may create the owner and the target together). At posting, selected options' `allowed` sets fold by intersection per target and an empty intersection is refused by name (DEC-051). Written only when non-empty, in jsonb order; the gate checks shape only. Proofs: IG-2 rows per rule, AT-52.

The row editor's "Allowed values" block sets `allowed` per option: a select target from the library (never the definition itself, its parent or its dependents), then the ticked values from that target's list.

C3-UX-9 — the constraint pickers offer CO-LINKED candidates only. Both the
bounds picker and the allowed-values picker filter their candidates through
`coLinkedFilter` (`attributes-service.ts`), which reads the library's link rows
and the category tree and keeps a candidate only when it shares at least one
effective category with the definition being edited — a link at an ancestor
counts for every descendant (DEC-044 inheritance), matching the door's own
`attr_cats_expand`. A definition linked NOWHERE constrains nothing, so every
candidate stays on offer for it (the door is equally permissive), and create
mode has no owner yet and behaves the same way. This is convenience only: the
server judges every save (F3) and its refusals still render through
`attribute-dialog-error`. Proofs: AT-51, AT-53 (a target linked in none of the
owner's categories appears in no picker and nothing changes).

Console (C3-UX-7/8/9): the option rows carry a search box and, for dependents, a parent filter — view-only, every stored record still round-trips on save (AT-55); the bounds and allowed pickers offer only targets that share a linked category with the definition being edited (the server's rule, pre-applied; a definition linked nowhere yet sees every candidate — AT-56); the attributes import dialog previews a definitions file alone, the links file being optional as the route always allowed (AT-54).

## U6-A1 — the shared resolution and the public reads (2026-09-16)

The effective-set resolution now lives in exactly one place:
`effective_category_links(p_category_id)` — the nearest link along the PRIMARY
lineage of `category_tree_pointers` wins. `admin_list_effective_category_links`
was re-declared WHOLE over it (INC-183), same signature, same gate, same
ordering; the migration proves identical row sets for `houses`, `cars` and
`apartments-condos`. The helper itself is `service_role`-only — no client role
holds EXECUTE on it, so the only client doors remain the gated readers.

Two public reads sit on the same resolution:

- `get_posting_schema(category_id)` — the posting form's whole definition set
  with `option_count` and `allow_other`, **never the option lists** (DEC-053).
- `get_attribute_options(attribute_id)` — the ACTIVE options, in stored order,
  with a `version` for the route's ETag; `get_attribute_options_version` answers
  the version alone.

Both are callable by `anon` and `authenticated` and carry no `has_permission`
check: a category and its questions are public knowledge. The console's own
readers are unchanged.

`validate_listing_attributes(category_id, attrs, prior)` is the ONE authority
that judges answers (DEC-051) — the refusal vocabulary, the DEC-050 bound tokens
and option-conditioned folds, and the preset allowlist are documented in
`docs/features/listings.md`. The attribute console keeps writing definitions; it
never re-implements the judgement. Its `allowed` rule, the kept combination
and the entry trim are described under the narrowing below.

## Option `facts` — a prefill, never a rule (D18)

THE LAW: **bounds ENFORCE, facts PREFILL.** A `bounds` entry narrows what the
validator accepts; a `facts` entry only fills a sibling field in for the seller,
who may then edit it.

The DEC-050 option shape allowlist now carries a ninth key, `facts`: an object
whose keys are attribute keys and whose values are scalars
or lists of strings, at most 20 entries. Since INC-236 a facts KEY is judged by
the DEFINITION-KEY charset `^[a-z0-9_][a-z0-9_-]{1,63}$` — the same charset as
`attribute_key`, hyphens included, so a real key such as `fuel_type-vehicles`
prefills instead of refusing. A key outside it still refuses
`badFacts:key:<k>`, unchanged. Anything else is refused as
`badFacts:<detail>` (`notObject`, `tooMany`, `key:<k>`, `listLength:<k>`,
`listNotStrings:<k>`, `value:<k>`) by `attr_option_shape`, which every writer and
the import planner already run — so no other function changes.

`get_attribute_options(attribute_id)` projects `facts` beside `value`,
`label_en`, `label_am`, `parent`, `aliases`, `bounds` and `allowed` for ACTIVE
options; a retired option's facts never leave the database.

`validate_listing_attributes` is deliberately UNCHANGED: facts prefill the
sibling fields the seller can then edit, and the seller's own answers are what
the validator judges. A fact is never an authority over a value.

## Option `swatch` — the colour, said (D28 / M-SWATCH)

The DEC-050 option shape allowlist carries a tenth key, `swatch`: ONE STRING in
exactly three spellings, and nothing else.

| Spelling           | Meaning                                                                  |
| ------------------ | ------------------------------------------------------------------------ |
| `#RRGGBB`          | one ink                                                                  |
| `#RRGGBB\|#RRGGBB` | a two-tone (diagonal half and half)                                      |
| `pattern:<name>`   | `tabby` · `brindle` · `calico` · `tricolour` · `multicolour` · `striped` |

`attr_option_shape` (re-declared WHOLE) refuses everything else BY NAME —
`badSwatch:notString`, `badSwatch:empty`, `badSwatch:pattern:<name>` and
`badSwatch:<cell>`, so a colour WORD (`red`) and a short hex (`#GGG`) never land.
Every other refusal word in that function is byte-unchanged.

`attr_option_norm_v2` (WHOLE) carries `swatch` into the import comparison on the
`facts` law: an ABSENT or BLANK cell is invisible, so a file that never mentions it
stays silent, while an added or altered swatch is a `changed` verdict naming
`options` — never a file that reads as applied and lands nothing (F4).
`get_attribute_options` (WHOLE) projects `swatch` after `facts` for ACTIVE options.

The import needs no new column: the whole option record travels in the existing
`options` cell, and the export emits each record verbatim, so a swatch round-trips
through export → edit → preview → commit → Undo already.

In-file proofs cover the three passing spellings and the six refusals, the diff on
an added, changed and blank cell, and the public read on a scratch definition built
and deleted in the same file (INC-222).

## Per-link option scope and defaults (D-spec §12, M-MAINT-2 Part A)

A `category_attribute_links` row may narrow the definition it points at:

- `allowed_options text[]` — a subset of the definition's option values. `NULL`
  means every ACTIVE option; an EMPTY array is refused by the table's CHECK, so
  "narrowed to nothing" cannot be stored.
- `default_value jsonb` — a scalar or array matching the definition's type,
  prefilled by the posting form and never enforced.

The definition still owns the option records (labels, `active`, `bounds`,
`aliases`, `facts`); the link only says which of them this category offers.
`get_posting_schema` projects both cells per attribute and counts
`option_count`/`allow_other` THROUGH the narrowing.
`validate_listing_attributes` refuses a select or multi value outside a
non-`NULL` `allowed_options` with `optionNotAllowed:<value>`, after
`unknownOption` and `inactiveOption`; a value the listing ALREADY carried
(`p_prior`) is not refused, so a later narrowing never blocks an edit to an
unrelated field.

Since bundle 8 (Part B, INC-477) an option's own `allowed` list is enforced too:
when a parent question's chosen value carries `allowed` {child: [values]}, a
child answer outside that list is refused with `optionNotAllowed:<value>`; when
several parents speak for one child the lists are intersected. A KEPT
COMBINATION is not refused: a child value the listing already carried stays,
as long as every parent that names it still holds the value it held. Step B7:
the door trims every answer ONCE at its start (a string answer, an object
answer's `value`, each element of a list), so the bounds fold, the `allowed`
fold and the show-when test read the same values the door judges and stores.

Since M-MAINT-2 **Part B** both cells also travel in the ATTRIBUTES FILE, per
link: `allowed_options` pipe-separated and `default_value` as value text,
planned as field diffs, applied on commit, captured in the batch revisions,
restored by Undo and echoed by the export. Refusals name themselves —
`badAllowedOption:<value>` (including `typeNotSelect`) and `badDefault:<detail>`
(`notANumber`, `notABoolean`, `notADate`, `notInOptions`). See
`docs/features/imports.md`.

U6-C1-R3b-1 added both cells to the import REGISTRY and the export's link
columns, so the console's own file round trips them (AT-78).

Since M-MAINT-3 the two LINK DOORS accept them as well —
`admin_link_attribute(…, p_allowed_options text[], p_default_value jsonb,
p_visible_when jsonb)` and `admin_update_attribute_link(p_link_id,
p_is_required, p_is_filterable, p_allowed_options, p_default_value,
p_visible_when, p_clear_cells text[])`. A NULL parameter means NO CHANGE;
clearing a cell is deliberate, through `p_clear_cells`
(`allowed_options` · `default_value` · `visible_when`; anything else refuses
`badClearCell:<name>`). Both doors judge the three cells through ONE reader,
`attr_link_cells_refusal`, BEFORE writing anything (F5) — a refused attempt
leaves no trace — and the audit row carries the full before and after of every
cell. The per-row CONSOLE cells ride the consumers landing (R3b-2).

## D24 — CONDITIONAL ATTRIBUTES (`visible_when`), M-MAINT-3

A link may carry a CONDITION: `category_attribute_links.visible_when` is either
`NULL` or

```json
{
  "key": "<sibling definition key linked to the SAME category>",
  "in": ["electric", "plug_in_hybrid"]
}
```

The `key` accepts the DEFINITION-KEY charset `^[a-z0-9_][a-z0-9_-]{1,63}$` since
INC-238 (R-CLEAN) — hyphens included, so a real sibling such as
`fuel_type-vehicles` can be named; the refusal names are unchanged, and every
condition that validated before still validates. At most 64 values (M-SHAPE
addendum, INC-254 — the cap was 8 and a real condition needs 20:
`authentic-original` on the international fashion brands); no other keys are
allowed. The shape is guarded twice: the
IMMUTABLE checker `public.attr_visible_when_ok(jsonb)` and the CHECK constraint
`category_attribute_links_visible_when_shape` that calls it, so an illegal shape
cannot exist in the table whatever writes it. The doors add the SEMANTICS:

| Refusal                   | Meaning                                              |
| ------------------------- | ---------------------------------------------------- |
| `badVisibleWhen:badShape` | not the two-key object above, or more than 64 values |

| `badVisibleWhen:self` | a link cannot be conditioned on its own key |
| `badVisibleWhen:unknownSibling:<k>` | `<k>` is not linked to this category (direct or inherited) |
| `badVisibleWhen:notInOptions:<v>` | `<v>` is not one of that sibling's option values |

### THE VALIDATOR LAW

`validate_listing_attributes` reads the condition through the IMMUTABLE
`attr_visible_when_met(attrs, prior, visible_when)` (the sent answers first, the
listing's prior answers as the fallback) and, when the condition is NOT met:

1. the link is treated as ABSENT — it is NEVER refused as `required`; and
2. any value sent for it is DROPPED from the normalised attrs — a hidden answer
   is NEVER stored, so `submit_listing` cannot persist it.

`get_posting_schema` projects `visible_when` per attribute, so the wizard hides
exactly what the door will ignore (`docs/features/posting.md`).

Proof P1 (in the M-MAINT-3 migration, on scratch rows): `fuel` with
`charging_type` conditioned on `electric|plug_in_hybrid` — `fuel=petrol` with no
charging type PASSES, `fuel=electric` without it refuses `required`,
`fuel=petrol` WITH a charging type passes and stores no charging type, and a
condition naming a key outside the category refuses `badVisibleWhen`.

**Closed (M-MAINT-3b)** — the ATTRIBUTES FILE now carries a `visible_when` cell
(`key=value1|value2`, after `default_value`): the planner, commit, Undo and
export were re-declared WHOLE to carry it, a BLANK cell changes nothing and a
missing column is ignored, so a console-set condition survives every import
(`docs/features/imports.md`).

**Closed (U6-C1-R3b-3a)** — the LINK EDITOR'S THREE CELLS (`allowed_options`,
`default_value`, `visible_when`) each report their own state: Save is disabled
while the cell matches what is stored, enabled the moment it differs, and after
the door answers the cell carries a translated `Saved` caption or, on a refusal,
its failure caption — never a silent no-op (C4/F4). AT-59 asserts the three
states and DB truth after the refusal (AT-23 was already taken).

## The links file carries `display_order` (M-ORDER)

The links import/export now carries the link's own `display_order` — the same
column Move up / Move down writes. A blank or missing cell changes nothing, a
non-negative integer is applied on commit (an add with no cell still appends
last), Undo restores the prior order, and the door refuses a value it cannot read
as `badDisplayOrder:<value>`.

**Closed (U6-C1-R3b-3b)** — the REGISTRY CELL and the ORDER THE OPERATOR SEES.
The links registry now declares `display_order` as its last editable cell, after
`default_value` (the links file has no `visible_when` column — that cell stays the
console's alone), so a file may reorder a category's questions; the gate judges
the cell's shape first, refusing a non-integer as `badNumber` naming
`display_order`, and the door's own `badDisplayOrder` covers a shape-legal value
it still rejects. In the category attributes dialog each link row now SHOWS its
order number beside Move up / Move down, read-only there — the buttons remain the
way to reorder, and the number is what the file and the posting read agree on.
AT-60 reorders three scratch links by file and asserts the posting read follows,
with the blank-cell no-op and the refusal in the same walk.

**Deferred, named:** the CSV export route's link columns still stop at
`default_value`, so an exported links file does not echo `display_order` (or
`visible_when`); the order survives a round trip only through the blank rule.
Extending the export route rides a named follow-up turn.

## Bundle 4 Part G — conditions, settled ranges, tokens (M6 e44f20e5, 2026-10-05)

- **Two-pair condition.** `visible_when` may carry one `and` pair: `{"key":"a","in":["x"],"and":{"key":"b","in":["y"]}}`; both pairs must be met (`attr_visible_when_met`; the form mirrors it in `visible-when.ts`). The inner pair holds `key` and `in` only. The import/export cell carries the same JSON text. The editor's "And when" empty choice is `admin.attributes.link.andNone`. Tests: AT-65, AT-66, PW-152.
- **Settled range.** An option's `bounds.<key>` may add `"settled": true` beside a numeric `min` and `max`; anything else is refused `boundsSettledNeedsRange`. The range is settled when any contributing option says so (PW-153).
- **Tokens.** `{country}` is accepted anywhere; `{category:<slug>}` only in help text — `attr_cell_check` refuses an unknown slug with `unknownCategoryToken` (AT-68). Rendering: see posting.md.
- **Price-page keys.** The deal key families and the `term_` prefix are those of M5 (`deal_keys`, `deal_group`); `price_basis_key` left `get_posting_schema` in M6.

- INC-452 (2026-10-06, Bundle 6 Y3): the console's two reads (`admin_list_attributes`, `admin_attribute_option_coverage`) go through `readAllPages` ordered by `attr_key` (unique), each page asked for after the last key it has — never by position, which repeats or drops rows while another writer moves the list.

## Retired labels (Bundle 7 D1)

`/api/attributes/:id/options` returns `retired` options beside the offered list (cache tag `attr-options-2-<stamp>`), so a held answer whose option was switched off prints its label. Holders counts, the merge refusal and the order rule land with M11 (Part E).

## Bundle 7 Part E — holders and the order rule (M11)

- **Holders.** `admin_attribute_holders(attribute, link?, value?)` counts the listings that hold an answer. "Remove from a category" reads it for the chosen link before the confirm (button disabled until known; a failed read shows the error line); a count above zero shows one line, zero shows none. Removal is never blocked — the seller is never blocked.
- **Merge.** `admin_merge_attributes` refuses while any source definition is held (`mergeHasHolders:<count>`); with no holder it merges as before.
- **Import preview.** The preview answers `holders` (an unlinked held question, a removed held answer value); the dialog lists each with its row and count. Confirm is not blocked by it.
- **Order rule (E3).** A child is never asked before its parent. Five clauses make an edge: `depends_on`; an option's `facts`, `bounds` and `allowed` keys; `visible_when.key`; `visible_when.and.key`. The order is the posting order: details step first, then the price-page groups (basis, size, quantity, terms), inside each `display_order` then key. A deferred trigger judges the end state of each transaction a signed-in caller writes, raising `parentAfterChild:<slug>: <parent> → <child>`; service writes with no caller are exempt. Since the tidy-up round's turn T7 it also judges a category's paths: a new path, a moved one, or a path made home (a category inherits through its home path) judges the category and everything under it; a display order alone is not judged (CT-45). The console's order buttons, link editor and definition saves show it in words; the import preview does **not** judge it — the commit refuses the whole file (AT-77) and nothing is written.
- One shared helper (`src/lib/refusal-tail.ts`) reads a refusal's tail after its first colon for both consoles and the import dialog.

## Reading the list (INC-459)

The list is read whole, page by page, by key (`readAllPages`), and names are ordered by the one pinned collator (src/lib/name-collator.ts).

## On the agreed blocks (bundle 11, turn B3; D118, D128; DEC-170)

This section is the later word on "C3-UX-1c — ONE `⋯` trigger, every verb in its menu" above and on the create card.

- **The header's actions** (`TableActions`, `attribute-header`): Merge (`attribute-merge-open`, `categories:restructure`), the transfer pair (`attribute-transfer`: Export, Import — scoped by the toolbar's category), then the one primary action, New attribute (`attribute-create-open`, `categories:update`). An export failure is said under them (`attribute-header-status`).
- **The toolbar** (`TableToolbar`, `attribute-toolbar`): the category (`attribute-category-filter`, with Clear filter when one is chosen) as the table's SCOPE — it decides what the library reads (the effective set, inherited rows included) and what Export and Import carry — then search (`attribute-search`) and Columns (`attribute-columns`; the name locked; remembered in this browser under `ethio:table-columns:admin-attributes`). The library has no filter, so no Filters button.
- **The row's actions** (`RowActions`, `attribute-actions-<key>`), DEC-170: Edit (`-edit`, `categories:update`) opens the editor; Delete in red (`-delete`, `categories:restructure`) is always offered — the dialog states the blast radius and the door refuses while a category still links the attribute (C3e); the three-dots menu (`-more`, `-menu`) holds Assign to category (`-more-assign`) and, in red, Remove from category (`-more-remove`). An inherited row has no Edit and no Delete; its menu holds only Open origin category (`-more-origin`).
- **The merge confirmation is red** (`attribute-merge-submit`; a merge removes the duplicates' definitions — G29), like Delete's and Remove from category's.
- **The footer**: the range, rows per page (`attribute-pagination-size`: 10, 25, 50, 100, kept in this browser) and the page numbers.
- **Cut names keep their first five characters** (D104, `CutText`): the attribute's name, its key, the inherited badge and the Used by chips; the merge dialog's duplicate lines and the category editor's attribute names likewise.
- **The option editor's inline removes** (Remove, Remove bound, Remove allowed values) stay outline: they edit the form, and nothing is removed until Save — the destructive-red rule is for a button that performs or confirms a destruction.
- Tests: AT-79 (new — the header's and the toolbar's order, the locked name in Columns, the row's Edit and red Delete, the menu's two items with Remove in red, the cut name's floor, the page size kept across a reload); AT-6 (the red merge button); AT-9 (the three-dots reachable at every width); AT-14 (no row action at all for a reader); AT-19 (an inherited row: no Edit, no Delete, one menu item); the helpers `openAttributeMenu`, `attributeEdit`, `attributeDelete` (e2e/helpers/admin-attributes.ts).
- **The agreed look (bundle 11 V2, D132)**: the page's heading ("Attributes") leads the header; Merge, Export, Import and New attribute are icon tiles on a phone, icon and words from md. Below lg each attribute is one card: the name (with its key and the inherited pill) and the three-dots in the corner, the type under it, Used by as a labelled fact, Edit and Delete in the footer; a tags tile leads the card. The category is the tinted pill above the search on a phone.
- **The options line in its box (bundle 11 V2c, the operator's walk)**: an attribute's options (`attribute-optionlist-<key>`) sit inside its own card on a phone, under Used by, and join its row on a computer; small text, at most three lines (a model list runs to hundreds of names) — the whole list stays in the page, and Edit shows every option.

- Bundle 11 G3c (INC-558's class, G29 — an admin control that sends values computed from a read (a whole record, an ordered list, a set), or opens a form seeded from it, waits while that read is re-reading or a write keyed to it is in flight (`useSettling`, src/lib/use-settling.ts)): Edit opens only on a settled read (the editor sends the whole definition); in a category's attributes dialog the card boxes and Up/Down wait for the links read (AT-80). Required, Filterable and a link's own cells send one change each and are unaffected.

## INC-582 — an option named Other carries the value `other` (the tidy-up round, turn T2)

The posting form opens its "say what it is" box only for an option whose value is exactly `other`, in single and multi choice lists; the door refuses a bare `other` (`otherNeedsText`). An option labelled Other or Others under any other value is an ordinary answer that asks nothing (the operator's walk of 2026-10-13: Tablets › Alcatel › Series). The import gate (`src/server/imports/gate.ts`, the options cell) now refuses such an option as `optionOtherValue` — "An option named Other on this row must have the value other" («በዚህ መስመር Other የሚል ስም ያለው አማራጭ ዋጋው other መሆን አለበት») — so no file brings one in again; the rows already in the catalogue are corrected by the curator's import (D147). A label that only begins with the letters (Otherwise, Otterbox) passes.

## The tidy-up round, turn T3 — the editor's holders count, and a switched-off Other

- **The editor's holders count** (bundle 7's named item, block S56). A stored option row is locked in the definition editor: it can be switched off ("Offered when posting" unticked), which keeps it and its words on the listings that hold it, but not removed. A save therefore removes answers when the type changes to one without options, which drops every stored value. The editor reads `admin_attribute_holders(attribute, null, value)` for each value the save would remove (`useRemovedAnswerHolders`). Once every read has answered and the total is above zero, it shows one line: "{count} listings hold an answer this change removes. To keep its words on those listings, untick “Offered when posting” instead of removing the option." («{count} ዝርዝሮች ይህ ለውጥ የሚያስወግደውን መልስ ይዘዋል። ቃሉ በእነዚያ ዝርዝሮች ላይ እንዲቆይ፣ አማራጩን ከማስወገድ ይልቅ «በማስታወቂያ ጊዜ ይቀርባል» የሚለውን ምልክት ያንሱ።», `attribute-edit-removed-holders`). A failed read shows the error line. The save is never blocked. Test: AT-81.
- **INC-582's rule spares a switched-off option.** An option with `"active": false` is never offered, so it asks nothing either way. The import gate no longer judges it, so the old per-parent Others can be switched off — kept for the listings that hold them — while the one `other` takes their place. Unit cases in gate.test.ts.

## Bundle 13, turn 3 — the shared Other under every parent (INC-609)

- A dependent list's one shared Other (value `other`, no parent — the shape the importer keeps) is offered under every parent: in the seller's form, in the editor's cascade preview and in the category's cascade preview (`optionBelongsToParent`, src/features/posting/reset-scope.ts — one rule for all three). The two previews also leave out a switched-off option, as the form does.
- The definition editor shows a dependent list's rows with no parent in their own group, last: "Options for every answer" (`admin.attributes.dependsOn.optionsForEvery`, «የሁሉም መልሶች አማራጮች»; `option-group-flat`). Before, no group matched them and they were hidden from the editor. The door (`admin_upsert_attribute`) already accepted a row with no parent.
- Tests: AT-31 (the shared Other authored in its group, shown under both parents in the preview, stored with no parent), PW-188, reset-scope (xiv), (xv).

## Bundle 16 turn E1 — a single-pick question made multi-pick keeps every ad's answer (INC-632)

A multi-pick answer is a list (`validate_listing_attributes`, the select branch), and the posting form ticks only the answers a list holds. A question changed from single-pick to multi-pick — by the catalogue import, the attribute editor or a migration — would leave every ad that answered it with one plain answer: refused at its next save, nothing ticked in the form. The trigger `attributes_type_lists` (AFTER UPDATE OF `attr_type` on `attributes`, only from `single_select` to `multi_select`) rewrites those answers in the same statement as the type change: on every ad not deleted, a pick `"a"` becomes `["a"]`, an "Other" with its words becomes a one-item list holding it, an empty answer becomes `[]`; a list already held, and an ad without the question, are left as they are. One audit row, `attribute.type_to_multi`, names the question and how many ads changed. Other type changes are unchanged: the editor names the holders an option removal affects and does not block the save (bundle 7). A change from multi-pick to single-pick is refused by the supervisor's audit of every catalogue batch while any ad holds the question. Test: AT-82.

## D201 §4 — the key-facts rank (`fact_rank`, bundle 19 turn 9)

M2 adds `category_attribute_links.fact_rank`: smallint, nullable, 1–4, unique per category with a deferrable constraint like the card rank. There is no inherited-rank rule: the reader sorts by rank, then form order, and takes four.

The trailing links cell has three states: absent column means unchanged; blank clears; 1–4 sets. Anything else is `badFactRank`. An end-state collision is `factRankClash`.

Nine doors are redeclared whole: `effective_category_links`, `attr_export_payload`, `attr_import_plan`, `admin_commit_attribute_import`, `admin_undo_attribute_import`, `get_posting_schema`, `public_listing_json`, `admin_list_category_attribute_links`, and `admin_list_effective_category_links`. The new `admin_set_fact_attributes` accepts at most four, requires categories.update and step-up, and audits `attribute.set_facts`; its link-manager tick lands in turn 10.

The single reader rule `keyFacts` takes up to four answered ranked facts in rank/form order, else the first four filterable choice or number facts in form order that are not card facts; every actor gets the same strip under the price.

Tests: KF-1…KF-5 (ranking and fallback), LD-7 (shared strip and complete Details), AV-8 (definition mapping), the links-header gate case (old/new/order), AT-83 (route preview/commit/undo/refusals/export), AP-18 (ranked/fallback/card exclusion).

Turn 10 adds the own-link Key fact checkbox beside the card tick. Picks append in tick order, unticking renumbers the remaining ranks, and at four the unranked boxes are disabled. The caption names the ranked labels (or the fallback when none is picked). `useSetFactAttributes` calls M2’s permission- and step-up-gated `admin_set_fact_attributes` door and invalidates the existing attribute queries; inherited rows are unchanged. AT-84 proves stored ranks, the caption, renumbering, the cap and untouched card ranks with scratch rows.

Foundations turn 7 (INC-862 T3): the feed/seller/options boundary, cursor, cache and explicit answer changes are recorded in [routes.md](routes.md).

## A question and an option by market (cursor wider-market core)

A question (`attributes.market_scope`), a category's link to it (`category_attribute_links.market_scope`) and one option (the cell `markets`) take the catalogue's one scope ([categories.md](categories.md), "The catalogue by market"). `effective_category_links_for(category, market)` is the sibling of `effective_category_links` that keeps the questions whose own scope and whose link's scope both rank; the readers of what an ad holds keep the unchanged function. `get_attribute_options(attribute, market)` answers the options ranked for the market, the market's own first; the cell is never served. The options route takes `?market=` and holds and tags each market's list apart; a bad value is 400 `badShape`, a bad id 404 as before. A price-page question is asked in every market: a market chooses its answers, never whether it is asked.

A child question (`depends_on`) linked on a category is not asked in a market that leaves out its parent's question there.

**Entering a scope.** The definitions file's `markets` cell scopes the question; the links file's `markets` and `example_use` cells scope the category's link and steer its line of examples; an option record's `markets` object scopes one answer ([imports.md](imports.md), "The market scope cells"). A console save keeps the `facts`, `swatch` and `markets` its screen does not name (INC-1965).

**The one control (LWM part 2).** Staff choose a scope with `MarketScopeField` (`src/features/admin/market-scope-field.tsx`) in four places: a category, a question (`p_markets` of `admin_upsert_attribute`), one answer (its record's `markets`; `null` clears a stored one) and a category's link (`p_markets` of `admin_update_attribute_link`, beside `p_example_use`). `src/lib/market-scope.ts` is the one reader and writer of the text and of the answer's object; a text of no known form is a failed read, never "every country". A choice that names no country is refused in the form.
