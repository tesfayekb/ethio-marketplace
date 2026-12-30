# Categories

Status: Category Era in progress (spec: /docs/governance/category-era-spec.md, RATIFIED 2026-09-02).

Model: canonical nodes + pointer tree (REQ-017). One canonical node may appear on multiple browse paths (pointer edges); leaf = no child pointers. Roots are browse containers (allow_listings=false); posting is leaf-only, including catch-alls.

Taxonomy of record: /docs/spec/category-era/c1-target-taxonomy.md (113 nodes = 14 roots + 85 leaves + 14 catch-alls), ratified 2026-09-02, produced from the live WordPress export (DEC-003 item, closed) diffed against the apex donor and current prod seed; full per-row fates in c1-dispositions.csv and c1-current-prod-dispositions.csv beside it. The tree is admin-dynamic; counts are advisory.

Visibility: nodes carry is_active, optional visible_from/visible_until window, and a per-market scope; browse paths require full-path visibility; posting is server-gated on visibility; listing detail pages are never gated. Catch-alls ("Other <Root>", is_catchall) sort last, hide from browse while empty, and always show to posters.

Names: entity_translations is the sole runtime source for category names (D3); name_am columns retire at era gate. Transaction type (sale/rent/lease/hire) is the offer_type attribute, never a category (L1). Brand/make is an attribute, never an entity.

Images: every node carries thumbnail / card 512 / large 1200×630; the card image is the display fallback for photo-less listings (REQ-019). Superseded plans: the pre-rebuild "authoritative WooCommerce import" task is closed by the C1 ratified tree.

## Admin console (C2-UI, 2026-09-03)

`/admin/categories` (`src/features/admin-categories/**`) is gated by `categories:view`; each write re-checks its own granular permission and step-up on the server (F3).

- **Roster** — one depth-ordered list of the whole tree from `admin_list_categories`, rendered through the DataTable primitive with `cardUntil="lg"` and per-column min-widths (law C7). Search narrows on name or slug. Loading / empty / error states are translated.
- **Create** — `admin_create_category` (English name, icon, optional parent, accepts-listings,
  and — C5k, inline create — price-enabled, expiry days and the visibility window;
  every new parameter is optional and defaults to the pre-C5k behavior, the slug
  stays server-derived). Its countries are chosen in the same dialog and written once the row
  exists.
  Create and edit render ONE shared field set (`category-form-fields.tsx`); the
  create-side icon is still suggested silently and only names itself behind Change.
- **Edit** — `admin_update_category` (name, icon, display order, listing expiry, accepts-listings, price field).
- **Visibility window** — `admin_set_category_window`; an empty date removes that bound. Times are UTC.
- **Countries** — `admin_set_category_markets` writes the category's whole scope in its one text form (LWM part 2). The roster RPC returns `markets`; the dialog opens on it and submits a full replacement through the one control of a scope, `MarketScopeField` (`src/features/admin/market-scope-field.tsx`): every country, only these (and who lists it after their own), or every one except these.
- **Restructure** — `admin_reorder_categories` (move up/down within siblings) and the **Browse paths** dialog: `admin_list_category_pointers` lists every pointer whose child is this category (parent name/slug, pointer id, order) and `admin_add_category_pointer` / `admin_move_category_pointer` / `admin_remove_category_pointer` write through step-up.
- **Retire** — `admin_retire_category` with a required reassignment target; catch-alls and already-retired nodes are refused.

## C2-UI-FIX (2026-09-03)

- **C2b contract** — `admin_list_categories` gains `excluded_country_codes text[]` (every pre-existing column name and the gate are byte-identical); `admin_list_category_pointers(p_category_id uuid)` is a new `categories:view`-gated SECURITY DEFINER read returning `(pointer_id, parent_id, parent_slug, parent_name_en, display_order)`. The former pointer MOVE/REMOVE limitation is CLOSED.
- **Visibility window** — `datetime-local` controls. The stored instant renders in the operator's zone and serialises back to a zone-correct UTC ISO string; an empty control sends NULL, never a midnight guess.
- **Roster shape** — Slug moved under Name as muted text; a Parent column (roots read "—"); compact flags; a root-subtree filter beside search; `DataTablePagination` at 25 rows per page.
- **Row actions** — ONE button set with two presentations: full text in the 360 card, a compact icon strip from lg with the label in `aria-label`/`title`. DELIBERATE DEVIATION from the requested overflow menu: a second icon-only twin (or a portalled menu) would put two matches for `category-<verb>-<slug>` inside one actions region and break the twin-aware locators (J5), so every verb stays a single element at ≥44px.

E2E: `e2e/admin-categories.spec.ts` (CT-1..CT-9) covers gating, roster + search, create/edit, visibility window, exclusions, retirement, step-up, pointer-move refusal without a proven factor (CT-7b), tablet-band action reachability at 1024 (CT-8) and the Parent column + 25-row page (CT-9). Scratch nodes are slugged `e2e-cat-%` and swept by the global-setup reaper (DEC-031).

## C2c — server-derived slugs, missing assets, and roster controls

- **The slug is no longer typed.** Create takes a name; `admin_create_category`
  derives the slug, collapses non-alphanumerics and appends a numeric suffix on
  collision. The dialog shows a read-only PREVIEW (`deriveSlugPreview`) that
  mirrors the derivation but decides nothing — uniqueness has exactly one
  authority, the server (F3).
- **Missing assets.** `admin_list_categories` now returns `has_image`. A category
  with no icon or no image carries an amber flag with a tooltip, and the roster
  gains a "Missing assets" filter, so the launch gap is visible rather than
  discovered in browse.
- **Badge tooltips.** Every status/flag badge carries `title` plus an
  `aria-label` of the form `<chip>: <description>`. Retired reads exactly:
  it keeps its history and its browse pointers, but no new listing can be posted
  to it and it no longer appears as a destination.
- **Parent pickers offer ACTIVE nodes only**, each rendered with its full path
  (`Vehicles › Cars`). A retired node is not a destination; hanging a live child
  under one would hide it from browse at birth. CT-10 asserts the absence.
- **Roster controls.** Search matches name, slug AND parent name; each filter
  option prints its subtree count; page size is a DEVICE setting (10/25/50/100, default 25)
  persisted in localStorage and read after mount, so SSR and the first client
  frame agree. CT-11 asserts it survives a reload.
- **Column tiers.** Order / Listings / Excluded moved to the `wide` tier and the
  Name column is pinned, so the 1024–1240 band shows identity plus actions.

The category filter is a subtree picker: every category in depth-first roster order, each child indented under its parent as in the attributes console, retired rows marked with a translated suffix; selecting any category scopes the roster — and Export subtree — to that category and its descendants (C3-UX-5; CT-31). One shared option builder serves both consoles.

## C2d — lifecycle (2026-09-04)

- **Expiry is optional.** `categories.expiry_days` is now nullable with default
  NULL and a `(expiry_days IS NULL OR expiry_days > 0)` check; existing values
  were cleared. "No expiry" is the norm, not an unrepresentable state.
- **Reactivate.** `admin_reactivate_category(p_id)` is the exact inverse of
  retire: `categories:restructure` + step-up, refused on an already-active row
  (`admin.categories.error.already_active`), audited as `category.reactivate`.
  The console swaps Retire → Reactivate on a retired row (CT-12).
- **Delete.** `admin_delete_category(p_id, p_confirm_slug)` is the console's one
  destructive verb: `categories:restructure` + step-up, refused unless the row
  is retired, the typed slug matches exactly, and no listing references it (the
  refusal carries the count). It removes pointers (both directions),
  attributes and entity translations before the row, and audits the
  full old row. The console shows it on retired rows only, behind a typed-slug
  dialog (CT-13).
- **Cards until xl.** The roster runs at `cardUntil="xl"`: below a wide desktop
  there is no table at all, so nothing scrolls sideways in the laptop band. The
  card carries every column — parent, flags, order, missing-assets — plus a
  wrapping 44px icon action strip. A retired row hides the Accepts-listings and
  Price flags: only Retired and Missing-assets read there. CT-8 asserts cards at
  1024/1240 with no horizontal scroll anywhere and the table at 1440.
- **INC-136.** The pinned first column drifted 40px on the first scroll tick
  because only the header was sticky and the 40px selection column was not. The
  primitive now pins the selection cell at `start-0` and the first data column
  at `start-10` for header AND body cells (unit tests + law L11).

## C2e + UI-FIX-4 — one row verb, one editor (2026-09-04)

- **INC-137.** `admin_create_category` was last replaced by C2c with
  `CREATE OR REPLACE`, which keeps the privileges but leaves that file without
  its own REVOKE/GRANT pair. C2e restates the ACL for
  `admin_create_category(text, text, text, uuid, boolean)` in one file —
  revoked from PUBLIC and `anon`, executable by `authenticated` and
  `service_role` — with an in-file privilege proof. No behaviour change.
- **The Roles interaction model.** The roster row carries exactly ONE button:
  Edit. Every other verb — Visibility, Countries, Browse paths, Move up, Move
  down, Retire (active only) / Reactivate (retired only) and Delete (retired
  only, danger) — is a full-text ≥44px button in a wrapping verb bar at the top
  of the editor. Testids (`category-<verb>-<slug>`), permission gates and
  step-up flows are unchanged; only the door moved. The actions column now
  needs room for a single button, so the roster fits at every width by
  construction while `cardUntil="xl"` stays.
- **E2E.** `action()` resolves `edit` in the row's actions region and every
  other verb inside the open editor, so each verb still has exactly one match
  (J5). CT-8 is the reachability law: at 360/768/1024/1240 the editor exposes
  every verb, visible, clickable and ≥44px, with no horizontal scroll on the
  page or the dialog; at 1440 the table renders wide columns with an inert
  scroller. CT-6, CT-12 and CT-13 drive their verbs from the bar.

## C2-UI-FIX-5 + C2f + TR-29 — the roster conforms; the tree tells the truth (2026-09-04)

- **The roster conforms to the audit table (INC-139).** Every per-column
  `minWidth`, the `cardUntil` override and the sticky/wide leftovers are gone
  from the categories consumer: the primitive's defaults decide everything, and
  priorities alone place a column — Name (+slug line) and Status and Flags are
  primary, Parent is secondary, Order/Listings/Excluded are detail, Actions
  holds the single Edit button. The Name cell truncates with a `title`. The
  priority map lives in `categories-service.ts` as `ROSTER_COLUMN_PRIORITIES`
  and a unit test machine-checks the conformance (no `minWidth`, no
  `cardUntil`, no `stickyFirstColumn` in the page) without rendering it.
- **C2f (mark 20260904030000, INC-138).** Pointer edges whose parent is a
  retired category are deleted, and `admin_list_categories` now resolves a
  category's parent deterministically: the NULL-parent (root) pointer when one
  exists, else the lowest-`display_order` pointer whose parent is ACTIVE. The
  17-column contract, including the trailing `has_image`, is byte-identical and
  the definer ACL is restated in the same file.
- **TR-29 / INC-141 — the export is total.** The export LOOP was already
  total-complete (it pages until a short page or the server's own
  `total_count`); its SCOPE was not. The reader filtered `orphaned = false`, so
  a language whose catalog holds orphaned keys exported fewer rows than it
  owns. `listTranslations` now accepts `orphaned: null` — no orphan predicate
  at all — and the export reader uses it, so "every page until exhausted" and
  "every row the language owns" finally mean the same thing.
- **Self-diagnosing specs.** CT-8 and CT-9a carry a geometry dump (scroller,
  table, last cell and each ancestor's overflow/max-width), CT-12 polls with a
  lifecycle dump (mounted dialogs, step-up state, the row's `is_active` via the
  service client, the last client errors), and L10 scrolls the last cell into
  the vertical viewport before asserting horizontal reachability, dumping the
  whole wrapper chain on failure. No assertion changed meaning.

## C2g + UI-FIX-6 — fresh rows, honest expiry, the catch-all parent law (2026-09-04)

- **INC-142 — the editor reads the LIVE row.** The dialog state carries only
  the category id; the rendered row is looked up in the roster query data on
  every render, so Retire → Reactivate swaps the moment the query settles, and
  the editor closes gracefully when its row vanishes (delete).
- **INC-143 — expiry is honest.** A NULL `expiry_days` renders an EMPTY input
  with a translated "No expiry" placeholder; saving an empty field sends NULL.
  No coalesce to a numeric literal survives in the form or the service mapping.
- **C2g (mark 20260904040000) — the catch-all parent law.** A catch-all is a
  terminal posting bucket, never a branch. `assert_parent_not_catchall(uuid)`
  is the single authority and refuses `catchallParent` (a code since F1-4a);
  `admin_create_category`, `admin_add_category_pointer` and
  `admin_move_category_pointer` delegate to it, and
  `admin_reorder_categories` drops catch-alls from an operator-supplied order
  and always pins them last. Every touched definer restates its REVOKE/GRANT
  pair in the same file.
- **Console.** Parent pickers (create + browse paths) offer active,
  non-catch-all nodes only; a catch-all row shows no Move verbs; a server
  refusal that names a key is rendered through `t`, never as a raw key (F4).
- **E2E.** CT-14 asserts the refusal read-back through the service client, the
  absent picker option and the absent Move verbs; CT-12 is unchanged and now
  passes against the live-row editor.

## C2h + CT-12-TRUTH — reorder is a plain update; the roster reads the tree's order (2026-09-04)

- **Census verdicts.** `admin_reorder_categories` writes
  `category_tree_pointers.display_order` (the POINTER EDGE) and already gated on
  `('categories','update')` — but it also called
  `require_step_up_if_needed('categories','update')`. `get_browse_tree` orders by
  that same pointer edge; `admin_list_categories` returned `c.display_order`, the
  ROW COLUMN. So the write target matched the TREE but not the ADMIN READ: a
  reorder landed in the database and never moved the console's roster.
- **C2h (mark 20260904050000).** The reorder gate is restated as
  `categories:update` with NO step-up call, and `admin_list_categories` now
  reports the `display_order` of the very parent edge it already resolves
  (falling back to the row column when a category has no pointer). The 17-column
  contract, its names and types, are byte-identical; catch-alls are still pinned
  last. Both definers restate their REVOKE/GRANT pair in the same file, and the
  in-file proofs reorder as a plain-update principal (aal1 claims, no step-up),
  read the flipped order back and assert the catch-all stayed last.
- **Retire dialog clarity.** The dialog reads the row's active listing count.
  At zero the reassign picker is hidden and the body reads "No listings to move
  — the category will simply be hidden from browse and posting."; the RPC
  already accepts a NULL target in exactly that case. With listings, the picker
  keeps its behaviour and its label carries the count ("Move N listings to").
- **E2E.** CT-12's closing check is corrected to the product's truth: the
  reactivated row IS on the roster, carries the Active badge and offers Retire
  while Reactivate is absent (dump machinery unchanged). CT-15 seeds two scratch
  siblings plus a scratch catch-all under a scratch parent, drives Move up on the
  second, and asserts the flip in DB truth, the ABSENCE of the step-up modal and
  the catch-all still last — twin helpers, viewport guard and failure dumps per
  standing law.

## C2-CLOSE — the console's four finals (2026-09-04)

- **Display order is live, never typed.** The editor's Display-order field is
  read-only and bound to the LIVE roster row (INC-142's lookup), so a Move
  up/down updates it the moment the roster query settles. It no longer enters
  the update payload; the caption reads "Managed by Move up/down."
- **The dialog return path (INC-150).** The state machine is
  `{ kind: 'edit', id, sub }`: Visibility, Countries, Browse paths, Retire and
  Delete are axes OF the open editor, not replacements for it. Closing a
  secondary dialog restores the editor; only closing the editor returns to the
  table. Step-up keeps its top-layer behaviour unchanged.
- **E2E.** CT-12's closing check is search-anchored (`findRow`) and asserts the
  Active badge plus Retire-present / Reactivate-absent. CT-6 seeds one active
  listing with every required column before navigating (J7) and asserts the
  reassign picker's count, the reassignment and the listing's new home. CT-16
  is the return-path law: editor → Countries → close → editor still open →
  close → table.

## C5a — AI asset foundation (2026-09-03)

- **Keys and models.** `GEMINI_API_KEY` is a server-env secret, read inside the
  handler only (F1). `GEMINI_IMAGE_MODEL` (default `gemini-3.1-flash-image`) and
  `GEMINI_TEXT_MODEL` (default `gemini-2.5-flash-lite`) are overridable;
  `GEMINI_FAKE=1` short-circuits the model call with a deterministic in-repo
  fixture so CI proves the whole pipeline with no key and no spend.
- **Storage.** Bucket `category-assets`, one folder per category id
  and VERSIONED object names (C5e): `<id>/card-<genTs>.png`, `thumb-<genTs>.png`,
  `og-<genTs>.png`, where `genTs` is the generation's epoch-ms. A regenerate
  therefore changes the three persisted URLs (no CDN or browser can serve a
  stale asset) and the previous objects under the id prefix are pruned
  best-effort AFTER the row points at the new set — a failed prune is logged as
  `[ssr-error] … image_prune_failed`, never fails the generation. Read is open to
  `anon`/`authenticated`; INSERT/UPDATE/DELETE are service-role only, with
  in-file proofs. LIMITATION: the workspace blocks public buckets, so the bucket
  is PRIVATE — an operator must flip it public before the stored
  `/storage/v1/object/public/...` URLs render in a browser.
- **Pipeline** (`src/server/category-images/**`, pure JS on `pngjs`): master
  prompt verbatim in code (palette #1E5A43 primary / #C98A2B accent, white
  background, flat vector, no text, ~85% fill); decode → white-to-transparent →
  content-bounds crop → scale to 85% fill → three diagonal "ethio.com" watermarks
  at −30° / 10% opacity drawn BEHIND the icon (C5c) → 512 card → 128 thumb
  derived from the card → 1200×630 OG composed programmatically (no second AI
  call), its icon at 75% of the SHORTER dimension (≈470px) so the canvas reads
  as one composition rather than empty flanks.
  Every stage is timed and returned as `{genMs, processMs, totalMs}`. C5e: the
  four stages record themselves and the pipeline refuses to report fewer than
  four; because the Worker clock is frozen across pure CPU work, `processMs` is
  floored at 1ms once the stages completed — a `done` stage with 0ms processing
  (the regression's tell) can no longer be reported, and CI-2/CI-4 assert it.
- **Routes (Foundations turn 18).** POST accepts only `{categoryId}`; GET accepts only `probe=1&categoryId`. Both use defineRoute, categories:assets and strict schemas/category-image.ts shapes. The category and home parent are read as the caller before aiCall(category_image). POST answers `{stage: "generated", prompt, genMs, image}`; GET answers raw image bytes with their magic-read type, X-Gen-Ms and no-store. Unknown categories are 404; switched off is 409/unreadable 503; provider 4xx carries fixed codes, other model failures are generic 502. Provider text never reaches the probe. customPrompt is removed and its persistence argument is always NULL. Browser processing/uploads/persistence/pruning remain the existing pipeline. Suggest-icon uses the same staff boundary.
- **E2E.** `e2e/category-image-routes.spec.ts` (CI-1..CI-3) in fake mode:
  unauthenticated refusal, a fake generate proved against DB truth, and an
  allowlisted icon. Scratch category and bucket objects are deleted in `finally`.

## Category imagery (C5b)

**DEC-082 (INC-308) — division of labour.** Bulk "Generate image" died with a hosting-layer 500 (no JSON body): the Worker decoded and re-encoded PNGs in plain JavaScript (130–180 ms CPU per image). The Worker now does I/O only; no image library is loaded on it.

- **Route** `POST /api/admin/categories/generate-image`: gate (`categories:assets`), body checks, category read (unknown → 404), house prompt, provider call (fake mode → captured fixture bytes beside category_image in `src/server/ai/tasks.ts`). Answers `{ stage: "generated", prompt, genMs, image: <base64> }` with `Cache-Control: no-store`. Failures are JSON with `stage: "model-call"`. The `GET ?probe=1` walk surface returns the raw generated image.
- **Browser** (`category-image-variants.ts`): the C5a pipeline ported to canvas with the same constants and order — white→transparent (≥244), content-bounds crop (alpha >16), 512 card at 0.85 fill with three `ethio.com` marks (0.1 opacity, −30°) behind the icon, 128 thumb from the card, 1200×630 OG at 0.88 of the height.
- **Service** (`category-images-service.ts`): callRoute (required session, 30-second timeout, narrowed payload) → variants → three versioned uploads (`card|thumb|og-<ts>.png` under `<categoryId>/`) under the admin's session → `admin_set_category_images` → best-effort prune (logged, never fatal). Stages: `model-call · process · upload · persist · client-timeout`. No service role on this path.
- Retired: `src/server/category-images/{pipeline,raster,raster.test,font}.ts`. `pngjs`/`jpeg-js` stay in `package.json` only because `scripts/fixtures/photos/make.ts` still imports them.

The Image tab of the category editor is the review surface for AI-generated
artwork. Generation is not a draft: since DEC-082 the route only returns the
generated image; the service cuts the three variants (card 512, thumbnail 128,
social 1200x630) in the browser and writes them and the category row under the
admin's session, and the operator reviews the result here and regenerates until it is right. A
The prompt is
CREATE FLOW (C5g, supersedes C5e's Generate-now step): the create dialog shows
NO icon machinery — no suggested value, no Change control, no picker. The
suggestion runs silently on name blur and a failure silently keeps `Package`;
the icon stays editable in the EDIT dialog only. On success the create dialog
closes, an inline "Category created." status appears, and the FULL editor opens
on the new row with the Image surface in front — Visibility, Countries, Browse
paths, Move and Image are all one Escape away from second one. The create
action still refuses to swallow its own error, so a step-up refusal reaches the
shared guard and the create replays.

ACCEPT (C5g): `categories.image_accepted_at` records that an operator agreed
the CURRENT artwork is good. `admin_accept_category_image(p_id)` is a gated
(`categories:assets`), step-up-aware, audited definer RPC that stamps `now()`
and refuses an imageless category with `admin.categories.error.acceptNoImage`.
Acceptance is per-GENERATION: `admin_set_category_images` clears the stamp on
every persist, so a regeneration un-accepts and Accept returns.

STORED TRUTH (C5h): the roster's 17-column contract stays frozen, so the Image
surface reads the row directly. `admin_get_category_images(p_id)` is a gated
(`categories:assets`), STABLE, read-only definer returning the three URLs plus
`image_accepted_at` — one row for a known id, the empty set for an unknown one.
The dialog fetches it on open behind a translated loading state, renders stored
assets exactly like fresh ones, and shows the Accepted badge with its date on
reopen. BUTTON LAW: no imagery → no Accept button at all; imagery present and
unaccepted → Accept enabled; accept succeeds → translated confirmation and the
dialog CLOSES; accepted → badge only; Regenerate (which server-clears the
stamp) brings Accept back with the fresh assets. The `reaccept` key is retired.

GEOMETRY (C5g): the OG icon is scaled to 0.88 of the 630px canvas HEIGHT
(554.4px, up from C5c's 0.75 → 472.5px); the card stays at 0.85 of 512 and the
128 thumb is still derived from the card. The house prompt additionally carries
the colour-role law: deep green dominant, warm gold as ONE small accent (≤~15%
of the inked area), never alternating and never splitting one object.

UNIFORM (C5c): the console offers no prompt field, every generation uses the
house prompt, and `image_generation_prompt` is written only when a genuinely
custom prompt is supplied by a future caller — today it persists NULL. A draft-asset state
(generate, hold, publish) arrives when listings consume category imagery — the
ruling logged with C5b keeps today's model deliberately simple.

## Create flow (C5m — ONE DIALOG, TWO MODES)

The console has ONE write surface: `CategoryEditorDialog`, rendered with
`mode="create"` or `mode="edit"` (testid `category-edit-dialog` in both, so a
transition is observable as the same surface). Create-mode shows the shared
Details fields (name, slug preview, icon, parent, expiry, accepts-listings,
price, visibility window) plus the inline Countries choice and the
Position select; lifecycle verbs (Retire/Reactivate/Delete/Move/Add
pointer/Browse paths) and the Image surface are hidden until the row exists.
Save creates via `admin_create_category`, then CHAINS
`admin_set_category_markets` (when it is not for every country) and
`admin_reorder_categories` (when a position was chosen — the create RPC always
appends, so placement is a post-create reorder; no RPC change), and the SAME
open dialog transitions in place to edit-mode bound to the new id with the
shared `CategoryImagePanel` in front (`category-editor-image`). No close, no
reopen, no second component — the standalone create dialog and its step
machinery are deleted, its keys retired. A chained step failing never loses the
created row: the translated refusal renders on the image surface.

POSITION (C5m PART B): the options are the ACTIVE, non-catch-all CHILDREN OF
THE CURRENTLY SELECTED PARENT (root parent ⇒ root-level siblings), reactive to
a parent change, rendered as "Before <name>" entries beside the default "At the
end (position N+1)", under a caption "N subcategories in <parent>". DB-truth
semantics are unchanged.

ICON (C5l PART B): the icon field is EMPTY until the category is named — a
translated hint, not a prefilled value. The silent name-blur suggestion fills
it (a suggestion failure leaves it empty, never announces itself); "Package"
is applied at SAVE time only if no suggestion ever landed. Change reveals the
manual input as before.

COUNTS (C5l PART C): the Position options and the root-filter counts enumerate
ACTIVE rows only — retired rows no longer inflate either number.

Beside the missing-assets filter, "Generate missing (max 25)" runs a serial
client-driven fill over the filtered rows lacking imagery: a live n/N caption,
per-row failures reported with their pipeline stage without stopping the run,
and a closing summary that says when another pass is needed.

## C3c — attributes reach the console (2026-09-06)

The category editor gains an **Attributes** verb (`categories:update`) opening
the per-category link manager described in `docs/features/attributes.md`: linked
attributes with required/filterable toggles, Move up / Move down, Unlink, a
searchable picker over the library, and the card picker that ranks up to three
attributes onto listing cards.

The roster widens with three server-supplied facts (`admin_list_categories`,
parity-proven — the previous 17 columns and their ordering are byte-identical):

- `attribute_count` and `card_attribute_count`. An active category that accepts
  listings with fewer than two card attributes carries the amber
  **Needs card attributes** flag (`category-needs-card-<slug>`), beside the
  existing missing-assets flag.
- `secondary_parent_names`. The **Parent** cell now reads the primary parent
  with a "Primary" chip and, when the node hangs under more branches, a second
  line naming them ("Also in: …"). Both twins, logical properties only.

## CAT-IE — category export + import (2026-09-07)

The roster carries two controls beside its verbs: **Export categories**
(`categories:view`) and **Import categories** (`categories:import`, the
step-up permission IE-2 registered). Both obey the roster's root filter: with
a root selected, the scope is that subtree (the server resolves descendants
from the slug) and the download's filename carries the slug.

**The file.** `GET /api/admin/categories/export[?scope=<slug>]` answers a
UTF-8-BOM, RFC-4180, formula-safe CSV whose columns are exactly:
`category_path, category_slug, parent_slug, name_en, name_am, display_order,
is_active, allow_listings, is_catchall, price_enabled, expiry_days, icon,
visible_from, visible_until, excluded_country_codes (read-only),
secondary_parents (pipe of slugs), listing_count (informational),
origin_scope, markets`. `markets` is the category's scope in the one text form
("The catalogue by market"); a file that stops before it changes no scope, a
blank cell clears it, and `excluded_country_codes` only shows the codes of an
`except` scope. An optional trailing `action` column is accepted on import
only: `upsert` (default) · `create-root` · `retire` · `reactivate` ·
`delete`. Deletion is never inferred from absence.

**The doors.** `POST /api/admin/categories/import` with
`mode=preview|commit|undo` parses server-side only (1 MiB / 5 000 rows,
strict header, every raw `= + - @` cell refused per row) and calls the gated
RPCs. The plan is keyed by `category_slug` (slugs are identity: a rename of
the slug itself is refused), parents are planned before children, and every
mutation travels through an existing lifecycle door — `admin_update_category`,
the pointer/reorder RPCs, `admin_set_category_window`,
`admin_retire_category`,
`admin_reactivate_category`, the scope's writer `admin_set_category_scope_core`, `admin_delete_category` — so the cycle law, the
catch-all-is-never-a-parent law, the typed-slug delete law and the blast
radius all keep exactly one authority (F3). `name_am` rides the Data-scope
entity-translation writer.

`display_order` is applied once per primary parent after every row of the batch
has landed: siblings are sorted by the file's value for rows in the batch and by
their current position otherwise, then `admin_reorder_categories` renumbers
them, so a file's sequence lands as written and a created row takes its stated
place. Undo restores each row's previous order the same way. A catch-all is
pinned last by the reorder door, and its `display_order` cell never counts as a
change (INC-187).

Preview writes nothing. Commit requires `categories:import` + step-up + the
preview's digest (409 `fileChanged` when the bytes moved), takes a per-user
advisory lock, captures old → new into `category_import_revisions` batch-tagged
and then mutates; comparison is semantic (INC-177's normalisers for pipes,
booleans and dates), so a re-imported export changes nothing. **Undo** replays
the batch through the same doors in reverse order.

**Refusal vocabulary** (per row, rendered as a key): `missingSlug`,
`duplicateSlug`, `badAction`, `missingName`, `unknownSlug`, `unknownParent`,
`catchallParent`, `cycle`, `slugRename`, `hasChildren`, `hasListings`,
`deleteActive`, `unknownCountry`, `badDate`, `badValue` (a `markets` cell the
door refuses), `outOfScope`, `formula`.

**Coverage.** CT-18 round-trip invariant through the dialog's file picker
(Discard writes no capture row); CT-19 create + rename → DB truth → undo;
CT-20 retire/reactivate with both audit rows; CT-21 the refusals; CT-22 a
`categories:view`-only operator (no control, 403, 401 without a bearer);
CT-23 a commit without step-up (428 / P0009, nothing written) · CT-30 order
lands as the file's sequence, a created row takes its place, a catch-all stays
pinned, undo restores it. · CT-31 the filter groups children under their parent, marks retired rows and scopes the roster to a subtree

## IE-3 — column classes (categories)

Read-only columns in `categories.csv`: `category_path`, `is_catchall`,
`listing_count`, `origin_scope`. They are written with the
` (read-only)` suffix and never applied; an edited one is reported in the
preview under "Ignored (read-only)" with its row and column. `origin_scope`
names the download's scope rather than the row, so it is never compared —
only never applied.

## IE-4a — Amharic names through the translation door

`name_am` is an EDITABLE column (it left the read-only list, suffix and all).
A non-empty cell is written through `admin_save_entity_translation`, so it
lands as a HUMAN row awaiting review (`status = 'edited'`, `machine = false`):
the import never approves a name — the translation console still does. An
identical value writes nothing, and an EMPTY cell is SILENCE: the existing
translation is left exactly as it stands and is never deleted, which is what
keeps the round-trip invariant at zero changes for a roster whose Amharic
names are only partly filled in.

Commit captures the prior am state (none, or value + status + machine) beside
the exported row, so **Undo** restores that state exactly — including an
approved row demoted by nobody — or removes the pending row the batch itself
created. A delete refusal now NAMES the child slugs it judged (`detail` as a
comma list, `children` as an array) rather than only counting them.

Proofs: the migration previews the live roster against its own export shape
(zero changes) and again with every am cell blanked (still zero changes);
CT-26 creates a root, child and grandchild in one file with Amharic names,
asserts the pending rows and the blank cell's silence, re-previews as a no-op
and undoes to nothing; CT-27 proves a retired leaf deletes and undoes with its
approved Amharic name intact, and that deleting its parent is refused naming
the child.

The importer accepts headers with or without the suffix, so CT-18's round-trip
invariant is unchanged in meaning.

**File identity.** An attributes file offered to the categories import is
refused by its headers before any row is parsed (CT-25).

**Guided refusals.** A row that keeps a name but changes the address is a
rename attempt: the message names the address to restore and asks for a name
edit instead (CT-24). Catch-all parents, cycles, and deletes blocked by
children or listings each name the rule and the fix.

## IE-7 — the import dialog's three states

The categories console uses the shared import shell, so it speaks the same three
states: **Ready** (a real "Choose …" button per file with the chosen filename
beside it; Preview disabled until every required file is chosen), **Previewed**
(counts, refusals, Ignored panel, Discard + Confirm through step-up) and
**Applied** (the success banner "Import applied — N changes written", the counts
kept, and exactly Undo last import + Close — Confirm and Discard gone). Spec:
CT-28. The full description lives in `docs/features/attributes.md`.

## FIX-SCAN-1 — one icon allowlist, one glyph map

Category icons resolved against THREE separate lists (the rail's 63 glyphs, the
server suggester's allowlist, the editor's picker), so a ratified name stored
outside a given list rendered the generic box. `src/lib/category-icon-names.ts`
is now the single allowlist (115 names: the old server list unioned with every
name the live taxonomy stores), and `src/components/shell/category-glyphs.ts`
holds the one TOTAL `Record<CategoryIconName, LucideIcon>` map — total, so a name
without a glyph is a type error, not a silent fallback. The rail, the roster, the
editor preview and the server suggester all read them. The roster's glyph carries
`data-icon` naming what actually rendered (the stored name, or `Package` when it
fell back), which CT-29 reads for every ratified root.

## FIX-SCAN-1 — the PNG claim, tested

The scanner reported that image generation always fails on PNG processing. The
census found the opposite: `src/server/category-images/raster.ts` sniffs magic
bytes and decodes PNG through `pngjs`. `raster.test.ts` is the standing proof —
the pipeline's own PNG, a foreign-encoder PNG with no alpha channel
(`scripts/fixtures/category-image-provider.png`), and the full card/thumb/og
pipeline over PNG bytes. Verified working; no code change.

## UX-2 — the roster's status and flags never repeat a word

`Scheduled` is a STATUS: an active row whose `visible_from` has not arrived is
not live in browse, so both twins read Scheduled instead of Active
(`isScheduled()` is the single predicate; CT-4 asserts the badge). The FLAG that
marks a date window is rendered only for the other window shapes — a scheduled
row would otherwise carry the same word twice, and the runtime catalog (D3: the
DB is truth for UI strings) can give the two keys the same value, so the roster
suppresses the duplicate at the source rather than depending on the wording.

## The three capability cells in the file (DEC-052 / DEC-067)

`categories.capabilities`, `categories.default_price_period` and
`categories.price_period_locked` are now part of the import/export file, in that
order directly after `expiry_days`. The export writes capabilities
pipe-separated (`map_pin|bookable`), the period as its stored word and the lock
as `true`/`false`; the planner refuses an unknown capability as
`badCapability:<value>` and an unknown period as `badPeriod`, naming the value,
and applies valid cells on commit with Undo restoring the previous ones. The
console editors remain the other way in (C2 lands their cells); the file and the
console write the same columns through the same validation.

## C2-HOME — the home of a category is an explicit flag (DEC-080)

- **The home is the `is_primary` pointer.** `category_tree_pointers.is_primary` marks exactly one pointer per child as its home; the partial unique index `category_tree_pointers_one_home (child_id) WHERE is_primary` enforces one. The two home readers, `cat_primary_pointer` and `cat_primary_parent`, rank `(NOT is_primary)` first — the flagged pointer wins while its parent is active or NULL; the legacy keys (root first, `display_order`, `created_at`) remain only the fallback. `admin_list_categories`' edge CTE uses the same first key. No other copy of the rule exists.
- **A first pointer is the home.** The BEFORE INSERT trigger `cat_pointer_default_home` flags a new pointer when its child has no home yet, so fixtures and doors that insert pointers need no flag.
- **Deleting a home promotes.** The AFTER DELETE trigger `cat_pointer_promote_home` flags the child's next pointer by the legacy order. `admin_remove_category_pointer` audits `was_home`.
- **Moving onto an existing pointer merges.** `admin_move_category_pointer` onto a parent that already holds the child deletes the moved pointer and, when it was the home, hands the flag to the surviving pointer first (audit `merged`: true|false). No pointer is deleted and re-inserted to "move" it — `created_at` is evidence.
- **Setting the home.** `admin_set_primary_pointer(p_pointer_id)` — `categories.restructure` + step-up where required; the parent must be NULL or active; audited as `category.pointer_home`.
- **The file.** A row's `parent_slug` IS its home and `secondary_parents` are its guests. The import's ordering pass (commit and undo) ranks each pointer by the file's order for that (child, parent) pair only, own children first, and never moves a home.
- **The public tree** serves `is_primary` on every pointer and sorts roots by their parent-NULL pointer and every level by pointer order (catch-all last, guests after the host's own children); a missing pointer order falls back to the row's `display_order`. `get_category_tree_version` covers every pointer's parent, child, order and flag, so a reorder reaches the marketplace.
- **Incidents.** INC-303 (the ordering pass ranked a guest by its home rank; four homes flipped on 2026-09-27 and were repaired by slug: bicycles → vehicles, personal-care-services → services, industrial-equipment → commercial-equipment, nursery-furniture → babies-kids); INC-304 (undo could not move a home onto a parent holding a guest pointer — UNIQUE (parent_id, child_id)); INC-305 (the public tree sorted by the row column no reorder writes, and the version ignored pointer order).
- **Tests.** CT-33 (flag, reorder, promote), C-5 (rail follows root pointers; a swap reaches it), PW-62 (pointer order, guest after own, flagged home in the chip path), category-tree unit tests (DEC-080 i–iv).

## Category icons (INC-316)

- `src/lib/category-icon-names.ts` is the one allowlist; `category-glyphs.ts` carries a glyph for every name (Record type = totality). W1 added 21 names: Armchair, Brush, Church, CircleDot, Cookie, CupSoda, Flame, Gauge, Grid3x3, Leaf, Milk, PaintBucket, Plug, Power, Puzzle, ShieldCheck, Snowflake, SprayCan, Sun, Warehouse, Wifi.
- The import door judges the `icon` column (type `icon`, case-sensitive): a name off the list is refused `unknownIcon`; a blank cell passes (no change).
- A new category gets its icon from a file cell naming a listed icon, or blank and then the console's picker / Suggest icon.
- INC-310: the image prompt's parent is the home pointer (`is_primary` first, then `display_order`).

## Lifetime field (bundle 4 step 16)

`expiry_days` caps an ad's life in the category; with none, the seller's own end date stands. The door applies the LEAST rule on transition and renew.

## Bundle 5 — create-row guests and the delete's links (2026-10-05, M8a)

- **Create-row guests (A2, A3).** A create row's `secondary_parents` are judged as an update row's are: each slug must be an existing non-catch-all category or a create row earlier in the same file, else the row is refused `unknownParent` with the slug as detail. The commit then adds each guest pointer (`admin_add_category_pointer`) unless it already exists, so the revision's post carries the guests.
- **The delete's links (A4, A5).** A deleted category's revision `prev` carries `links` — its attribute links with each attribute's `attr_key`. Undo recreates the row, then re-inserts each link whose attribute still exists and skips the rest; it returns `{ restored, links_restored, links_skipped }`, where `links_skipped` names the skipped `attr_key`s. Tests: CT-36, CT-37.

## Recent categories (Bundle 7 C4/D2)

`my_recent_categories` returns the caller's own published, active leaves (count, latest date, then id). The category step shows the first two as chips. The delete door's fourth refusal and "Make primary" land with Part E.

## Bundle 7 Part E — delete refusals and the home path (M11)

- `admin_delete_category` has four refusals, each shown in words: `delete_active`, `delete_slug_mismatch`, `delete_has_listings:<count>`, and (new) `delete_has_children:<count>` while any pointer names the row as parent.
- The pointer dialog draws the Primary badge on the edge the door marks `is_primary` (the home path, listed first), no longer the lowest order. Every other edge has "Make primary", which calls `admin_set_primary_pointer` through the same step-up guard as move/remove and refreshes the list (CT-39).
- The admin's own client can no longer write `categories`, `category_tree_pointers`, `category_attributes`, `locations`, `resources`, `permissions`, `roles` or `role_permissions`; the doors are the only writers (CT-41).

## Import undo order (M12, INC-481)

`admin_undo_category_import` walks its batch in the order `public.cat_import_undo_order(batch)` returns (service-only helper, never granted to a browser role): every row that is not a creation first; then creations ascending by how many categories `cat_descendants` counts under the row's slug (0 when it no longer stands), so a created child always goes before each created parent, home or guest; ties by `entity_key`, then `id`. A batch's revision ids are random uuids, so the earlier `ORDER BY id DESC` was a random walk that the delete door (refusing a category with a child, M11) could stop. Proven by CT-26 and CT-42 through the route.

## Reading the list (INC-459)

The list is read whole, page by page, by key (`readAllPages`), and names are ordered by the one pinned collator (src/lib/name-collator.ts).

## D122 — the card picture at 4:3 and one angle (2026-10-10)

The card variant is cut at 640×480 (4:3) and its thumb at 160×120, so a category picture fills the listing card's 4:3 picture frame in width as in height; the icon sits at 85% of the height, centred, with the three `ethio.com` marks behind it. The OG stays 1200×630. One angle: the watermark and the ribbon are both drawn at −30°, `WATERMARK_ANGLE` (src/lib/brand-mark.ts); the ribbon's corner inset follows the angle. These values supersede the 512 / 128 lines above. Pictures already stored keep their old shape until they are generated again (Admin › Categories › Image › Regenerate); the operator regenerates one first and judges it (2026-10-10). Tests: the variant unit tests and CI-4.

## On the agreed blocks — the pattern console (bundle 11, turn B2; D84, D118, D128; DEC-170)

This section is the later word on "C2e + UI-FIX-4 — one row verb, one editor", on UX-2's toolbar groups and on the page-size select above.

- **The header's actions** (`TableActions`, `category-header`): Generate missing (`category-bulk-generate`, `categories:assets`), the transfer group (`category-transfer`: Export, Import — scoped by the toolbar's category), then the one primary action, Create category (`category-create-open`). The bulk run's progress, its summary and its failure list, an export failure and a refusal of a verb run from the row (`category-verb-error`) are said under the header (`category-header-status`).
- **The toolbar** (`TableToolbar`, `category-toolbar`): the category subtree (`category-root-filter`) as the table's SCOPE — it also decides what Export and Import carry — then the search box; Filters (`category-filters`) with Missing assets (`category-missing-filter`, a pressed button) and its chip (`category-chips`) with "Clear all"; Columns (`category-columns`; the name locked; remembered in this browser under `ethio:table-columns:admin-categories`).
- **The row's actions** (`RowActions`, `category-actions-<slug>`), DEC-170: Edit (`-edit`) opens the editor; Delete in red (`-delete`, `categories:restructure`) is on only for a retired category, as the verb bar offers it, and opens the typed-slug dialog; the three-dots menu (`-more`) holds Visibility, Countries and Attributes (`categories:update`), Image (`categories:assets`), Add pointer, Move up and Move down (not for a catch-all), and Retire (off for a catch-all) or Reactivate (`categories:restructure`). Each opens the same dialog or runs the same mutation as the editor's verb bar, which keeps every verb. A dialog opened from the row closes back to the table; one opened from the editor closes back to the editor (INC-150 kept).
- **The delete confirmation is red** (`category-delete-submit`; DialogActions' `danger`; G29).
- **The footer**: the range, rows per page (`category-pagination-size`: 10, 25, 50, 100, kept in this browser as before) and the page numbers.
- Tests: CT-11 (Missing assets in Filters with its chip; the footer's page size kept across a reload), CT-13 (the red confirmation), CT-29 (the footer's page size), CT-43 (the row's Edit, Delete off then on, the menu's verbs, a dialog that closes back to the table and a page that still takes a click — INC-539); the images test reaches Missing assets through Filters.

## Bundle 11, turn B3 — cut names and Remove path (D104; G29)

- The roster's category name and slug are cut with `CutText`, so a cut name keeps its first five characters (D104) — turn B2 moved the page onto the blocks and left these two (the cut-names census, docs/governance/briefs/bundle-9-cut-names-census.md, lines for categories-page.tsx).
- Add pointer's "Remove path" (`category-path-remove-<pointer>`) removes the path at once, so it is drawn red (the destructive-red rule; CT-39 reads its fill).

## Bundle 11 V2 — the agreed phone card (D132)

- The page's heading ("Categories") leads the header row; Generate missing (an image-plus icon), Export, Import and Create category (a plus) are icon tiles on a phone, icon and word from md.
- The phone card: the name (with its glyph and slug) on top with the three-dots in its corner; the parent line under it (a root reads "—"); Listings as a labelled fact; the state and the flags as pills at the end; Order in the footer beside Edit and Delete. The tree's dots are the table's alone.
- Missing assets, inside the Filters panel (a bottom sheet on a phone), is a one-tap pill; the panel's footer clears it and closes with the count of rows shown.

- Bundle 11 V2b (the operator's walk): on a phone the parent is a fact on the card's facts line ("Parent —" for a root, "Parent Vehicles · Primary" for a child), beside Listings, instead of a line of its own; Generate missing states its spend cap (DEC-032) in the house tooltip instead of the browser's.

- Bundle 11 G3c (INC-558's class, G29 — an admin control that sends values computed from a read (a whole record, an ordered list, a set), or opens a form seeded from it, waits while that read is re-reading or a write keyed to it is in flight (`useSettling`, src/lib/use-settling.ts)): Move up and Move down (the row's menu and the editor's verb bar) send the siblings' whole order, so they are greyed out while a move or the roster's re-read is in flight; a second press lands from the new order (CT-44). Edit waits the same way, and the editor's Save waits while the roster settles (it sends the order it holds). In the category's attributes dialog the card boxes and Up/Down send whole lists computed from the links read, and wait the same way (AT-80).

## INC-579 — a just-created category missing from the roster's search (bundle 11 turn C14, 2026-10-12)

In run 38261739605 (turn C12) AT-6 failed on both attempts, and AT-59, CT-41, CI-4 and CT-7 passed only on retry, all at the same step: `createViaUi` created a category in the console, closed the dialog, searched the roster for the new slug, and did not find its row in 20 s. CT-12 failed the same way on turn C11's run, and one test a run has done so since 2026-10-07 (thirteen runs). No error reached the page. The roster is one whole read (`admin_list_categories`, paged by id through `readAllPages`), re-read after every write; the search narrows what that read holds, so the row appears only when the re-read after the create has landed.

- **The evidence (this turn):** the search box carries `data-reading` (a re-read is in flight), `data-roster` (the rows the read holds) and `data-results` (the rows the search shows); nothing on screen changes. When `findRow` (e2e/helpers/categories.ts) misses a row it adds a `[roster-dump]` line: the database's truth (the row, active or not, its tree pointers), what the page holds, and the seconds since the create returned.
- **The measurement (this turn, read-only, in the report):** the categories, scratch categories and tree pointers counted on ethio-staging; the roster read's own query timed on ethio-prod (`EXPLAIN ANALYZE`, the real catalogue).
- **The measurement's result (turn C14's report, 2026-10-12):** ethio-staging held 160 categories, 7 of them scratch and none older than a day, 161 tree pointers and 225 attribute links; ethio-prod 169 categories, 214 pointers and 1,321 links. The roster is small, so a catalogue grown by leftover scratch rows is ruled out. The query's own time on ethio-prod was not read: the executor's role may not execute `cat_primary_parent`, which the query calls.
- **The fix** waits for the first `[roster-dump]` line: whether the re-read was still in flight (`reading=1`) or landed without the row decides it. Turn C14's run had no miss.
- **The dumps (2026-10-14):** run 38497146343 (AT-3's retried pass — INC-494 — 02:17Z) and run 38537394409 (AT-59's, 09:41Z): `reading=0 roster=157 shown=0` and `reading=0 roster=159 shown=0`; the row active with one tree pointer in the database; 20.8 s and 21.5 s after the create. No read was in flight and the read the page held did not have the row.
- **The cause (bundle 13 turn 13):** `createViaUi` opens the console and creates at once, while the roster's FIRST read is still on its way. TanStack Query hands a refetch the read already in flight when the query has no data yet ("If a fetch is already in flight, returns its promise instead of starting a new one, unless `fetchOptions.cancelRefetch` is set and the query already has data" — @tanstack/query-core 5.104.1, `query.js`). The create's invalidation therefore kept the first read, whose answer was taken before the create; nothing asked again until the 30-second staleTime. A person who opens the console and creates at once sees the same. Under six equal shards the first read is slow enough for the test to beat it now and then (one test in several runs).
- **The fix, for the class (G29):** src/lib/refresh-after-write.ts — `refreshAfterWrite(queryClient, filters)` cancels the reads in flight, then invalidates, so a new read starts after the write whether the query had data or not. All 31 invalidations in the app (21 files: every admin console, the screening queue, the listings pages, impersonation, users, roles, translations, the AI page) call it; RAW-3 fails on any other `invalidateQueries(` under src/. RAW-1 shows the library's behaviour (an invalidation during a first read asks nothing new and the written row stays missing); RAW-2 shows the fix (a new read, the row shown; the same with data on screen).
- **The judge (frozen with the fix):** over the ten CI runs after it lands, no `[roster-dump]` line in any run → INC-579 and INC-494 (AT-3, the first dump's test) are closed, and AT-6, AT-59, CT-6, CT-7, CT-12, CT-41 and CI-4 lose this cause; one line → the cause is not the whole story, and the dump is read again. INC-586 (CO-2, the countries console, which calls the same kind of first read), is read against its own ledger lines over the same ten runs.

## The catalogue by market (cursor wider-market core)

A category, a question, a category's link to a question and one option each carry one scope (`market_scope` on the three tables, the cell `markets` on an option): `{"only": […], "also": […]}` or `{"except": […]}`; no scope is every market. `catalog_scope_ok` is its one shape and `catalog_scope_rank(scope, market)` its one resolver: nothing for a market it leaves out, 0 for the market's own, 1 for "also listed". The write trigger `catalog_scope_write` refuses (`badValue`) a bad shape, a code no market row holds, and a scope on a price-page question or its link. A category's scope is its column alone (`category_scope`); the staff door `admin_set_category_markets` sets it from the one text form (`only=…&also=…` or `except=…`), and the category file carries it in its `markets` column. The older door `admin_set_country_exclusions` writes an `except` list. A category is offered in a market when its own scope ranks and it is a root or a chain of parents in the market reaches a root (`category_in_market`).

The tree route (`/api/categories/tree?market=`) asks `category_market_view` (hidden ids, also-listed ids, the market's root order) and serves that market's list: hidden categories and every pointer naming one are left out; the root order comes first and an "also" category after the market's own under the same parent. `buildTree` places a surfaced child after every child at home under that host, so an "also" child at home still comes before a surfaced one. With no market the body is every market's.

**Which categories offer Compare** (DEC-949, lane C5W2). A node of the tree says `compare: true` where its category offers it; the others say nothing. `category_compares()` answers which, in one read of the catalogue, asked only when the tree is built anew. The category's own word decides: `compare` in its `capabilities` cell offers it, `no_compare` keeps it off and goes before the other. With neither word a category offers Compare when it is asked three filters or more (`is_filterable` with a `filter_rank`, inherited ones counted, whichever markets are asked them). The tree's version follows the questions' links too, so a changed filter order is served at the next request. Tests: TREE-9, FND-15, and the proofs of the migration.

**The held answer.** `category_market_view` and `category_examples_view` answer from `catalogue_market_answers`: one row per kind and market, and one each for no market and for a code no market holds. `catalogue_answer_version` names the answer's form, the tree version and every row of categories, questions and links; an unchanged version answers the held row without walking the catalogue. After a change one caller rebuilds (`category_market_view_build`, `category_examples_view_build`) while the others get the last held answer, and a failed rebuild keeps it. The first caller after a change pays one rebuild for the market asked.

**The line of examples** under a category's name: `GET /api/categories/examples?market=` answers `{version, lines}`: for each category that has a line, two to four shown answers of its leading question; a category without one is absent from `lines`. The question is the one `category_example_question` names (steered by `category_attribute_links.example_use`: `lead`, `never` or empty); a catch-all has no line. The examples builder resolves the whole catalogue in one pass and was proven equal to the walk of one category at a time (INC-1966). No screen draws the line yet.

The screens pass the market on screen ("Which tree a screen takes", below); no screen holds a scope control yet: a scope is entered by the three import files or the staff doors. Guards: `scripts/conformance/catalogue-readers.test.ts` — every function reading a catalogue table is classed in `catalogue-readers.txt`, a market reader that does not resolve a scope fails (CF-SCOPE-1, CF-SCOPE-2), and no public reader asks a one-category rule over the whole catalogue (CF-SCOPE-3).

### Which tree a screen takes (lane LWM, part 1)

The browser holds one tree for each market asked and one for every market together (`src/features/categories/category-tree.ts`). The shell names the page's market (`marketOfLists`, `src/components/shell/location-data.ts`): the country on screen, or none. `useCategoryTree` has three kinds of reader, and CTC-1 (`category-tree-readers.census.test.ts`) lists each one:

- a menu (the rail, the phone menu, the search box's matches, the posting form's picker) calls it with nothing, or with the form's `market`, and offers that market's categories;
- a name (crumbs, a card's picture, a category's own page, a saved search, my ads) passes the ids or slugs already chosen as `named`. When the market's tree lacks one, every market's tree is asked for, and only then: an ad and a category's page exist whatever a market lists;
- a staff page passes `market: null` and takes every market's.

A page downloads one tree when nothing is missing from it. The page's head preloads the address the shell asks first (`firstReadLinks`, `src/lib/first-reads.ts`): the saved area's market, or every market's when nothing names one. A guessed country waits for the open markets' answer, since it may be a market that is not open. The names in the server's first HTML (`src/server/first-screen.ts`) are still every market's; the market's own read takes their place in the browser. The server's own choice of the market is a later step, and it lands before a scope is entered on a top category.

Tests: CTR-U2 to CTR-U6, CTC-1 to CTC-3, FRL-8.

## Parent first on a move (the tidy-up round, turn T7; DEC-144 rule 2)

A category asks its own questions and those it inherits through its home path (`effective_category_links` follows the primary parent). The parent-first guard (bundle 7, M11) watched the links and the definitions only, so a move could put a question before the question it depends on. From turn T7 the guard (`catalog_order_guard`) also runs on `category_tree_pointers`: two deferred constraint triggers judge a new path, a moved path and a path made home (`catalog_order_guard_pointers_insert`, `catalog_order_guard_pointers_update`). The pointer's child and everything under it are judged on the end state of the transaction. A display order alone changes nothing a category inherits and is not judged. A signed-in caller's move that breaks the rule is refused whole with `admin.attributes.error.parentAfterChild:<leaf>: <parent> → <child>`. The paths dialog shows it in words: the console reads every door key, of any family, through `readRefusal`'s key branch (`CATEGORY_REFUSALS`, src/features/admin-categories/category-refusals.ts), as the import dialog does. Proofs in the migration (five cases on scratch rows); CT-45 calls the move door as the super admin: a move under a parent that asks the leaf's question's parent later is refused and leaves the leaf where it was, and another move passes.
