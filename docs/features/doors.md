# The door mechanism (DEC-333) — Foundations 1

Every browser-callable database function is a **door**. A door answers its gates in ONE order,
through ONE function, and refuses with a **code** the client maps — never a sentence. This page
names the mechanism F1-1 built; the plan is `docs/governance/briefs/f1-doors.md`, its census
`docs/governance/reports/f1-doors.stop-1.md`, the rulings `f1-doors-ruling-1.md` and
`f1-doors-ruling-2.md`.

## The SQL side (M-F1a, six migration files `20261106051500` → `20261106052000`)

- `door_refuse(code, detail DEFAULT NULL)` — RAISE SQLSTATE `P0D01`, message `code[:detail]`; a
  code is one camelCase word.
- `door_ctx` — `(uid, role, countries, dial_remaining, resets_at)`, what `door_context` answers.
- `door_context(p_class, p_resource, p_action, p_dial, p_country, p_scope_mode DEFAULT 'none')` —
  the one law order: caller class (`owner` | `staff` | `public` | `reader` | `staff-reader`) →
  not deactivated (`accountDeactivated`) → the permission with its scope
  (`has_permission_scoped`, `permissionDenied[:scope]`) → step-up (`require_step_up_if_needed`,
  P0009 kept: the server's 428 and the client's dialog read it; `staff-reader` skips it) → the
  dial (`rate_gate`, `rateLimited`; readers spend none) → the work. A signed-out caller is
  `notSignedIn` for every class but `public`; the service role (a job, not a person) passes
  every gate and spends no dial. New dial: `account_pref` (60 an hour, an estimate) for
  `user_set_preferred_language`.
- `has_permission_scoped(uid, resource, action, country, mode)` — modes `none` (plain
  `has_permission`), `match` (a global grant, or a country grant for the country), `global` (only
  a global grant), `filter` (any grant; `countries` = the scoped set, NULL = all). A super admin
  passes every mode. `has_permission(uuid,text,text)` is unchanged but for INC-409's first
  branch: an authenticated caller asking about another person reads `false` (never a RAISE —
  policies read it); a super admin and the service role still read the truth.
- **The shell** — a door on the mechanism ends `EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN
public.door_refused(<name>, <dial>, SQLERRM)`. `door_refused` counts the refusal against the
  dial (except `notSignedIn`, `accountDeactivated`, `permissionDenied`, `stepUpRequired`),
  upserts `door_refusals(door, code, day, count)`, sets the response status (401 / 403 / 403 /
  428 / 429, else 400) and returns `{ok:false, code:'P0D01', message, refusals:[{reason,
detail}]}` — supabase-js surfaces it as `error.message` = the code. A RAISE that leaves the
  function (P0009 from `require_recent_password`, a reader's `door_refuse`) rolls the count back.
- `door_audit(ctx, action, entity_type, entity_id, old, new)` — one `log_audit` row with
  `jsonb_strip_nulls({old, new})`.
- `base_languages()` — the enabled admin languages beyond the base pair and the hidden tag, for
  the legal editor (INC-850), behind `door_context('staff-reader', 'legal', 'edit', …, 'global')`;
  read by `listBaseLanguages` (`src/features/admin/legal/legal-service.ts`, a shape guard, LBL-1…3)
  through `useBaseLanguages`; the editor keeps no language filter of its own.
- The account doors on the shell whole: `has_password`, `get_my_permissions`,
  `get_my_translator_languages` (readers), `remove_own_password` and
  `user_set_preferred_language` (now `RETURNS jsonb`), `change_home_country` (its envelope
  answers kept). `relist_listing`, `edit_listing` and `set_listing_price` are retired (DEC-335):
  the browser roles' EXECUTE revoked, `edit_my_listing` is the seller's one edit door.

## The guard (DEC-334) — `scripts/doors/`

- `manifest.txt` — one line per browser-callable function of schema public (265 at F1-1: 32
  owner, 91 staff, 1 public door, 22 public readers, 28 signed-in readers, 56 staff readers, 35
  helpers): `name(arg types) | class | roles | permission | step-up | dial | audit | country |
acceptance | codes | reason`. F1-3 corrected one cell's column name: `admin_end_package_price`
  is `row:package_prices.country_code` (held by F1-6b's census: the row's own market is the scope its overlap check touches). `manifest.ts` is the grammar; `catalogue.ts` + `identity.ts` read
  the migrations' last grant state and spell a function's identity as the live catalogue does.
- `check-doors.ts` — the self-test runs FIRST in every mode (twelve planted finding kinds —
  `missing-line`, `line-without-door`, `gate-missing-for-class`, `class-mismatch`,
  `grant-unseen`, `grant-without-caller`, `scope-mode-missing`, `row-column-unknown`,
  `grant-dropped`, `opt-out-over-step-up`, `reader-off-gate`, `helper-reason-unproven` — each must
  fire, a clean pair must fire nothing; `SELF_TEST=1` runs it alone). `reader-off-gate` (F1-7a
  ruling 1, decisions 4 and 9; DEC-408): a reader line whose body takes no `door_context` — a
  `signed-in-reader` or `staff-reader` always, a `public-reader` unless its reason is
  `public-data`, and a `public-data` reader whose body, or any function of schema public it names
  (followed through their bodies), reads its caller (`auth.uid()`, `auth.role()`, `auth.jwt()`, a
  `request.` setting). Both modes judge it. `helper-reason-unproven` (F1-7a ruling 1, decision 7;
  INC-1212): a `helper` line whose reason is `policy <name>, <name>, …` holds only when each named
  policy stands after the migrations and its text calls the function; a bare `policy` fires.
  `policies.ts` reads the migrations statically in apply order (`CREATE POLICY` sets a policy's
  text, `DROP POLICY` removes it, `ALTER POLICY … [TO …] [USING (…)] [WITH CHECK (…)]` replaces
  the clauses it names and keeps the rest, `ALTER POLICY … RENAME TO` renames it — the last statement
  wins, and an `ALTER` the reader cannot take apart or that names no standing policy throws, never
  skips (cursor-bundle-7a Part 3, INC-1300; `scripts/doors/policies.test.ts`); a policy built by
  dynamic SQL is not read), and both modes use that reading. A helper may name `anon` (`sold_cutoff`: the three
  public-read policies run for visitors). `opt-out-over-step-up` (F1-6a ruling 1, Part A; INC-1195's class): a staff line whose
  step-up cell is `none:<DEC>` holds only when the permission it names is declared
  `requires_step_up = false` — `door_context`'s staff form asks the second factor whenever the row
  says so, so an opt-out over a step-up permission is a promise the door cannot keep.
  `step-ups.ts` reads each permission's newest declared flag from the migrations (`INSERT INTO
  public.permissions` rows with the flag before `assignable`, `UPDATE … SET requires_step_up` by
  `r.name = '<resource>'` with `p.action = …` / `IN (…)`, or `(r.name, p.action) IN (…)`); a
  value it cannot read, or a permission never written, fires. Both modes judge it. `grant-dropped` (F1-5a, rulings 1 and 2, static only): `catalogue.ts` records the
  roles a function held just before each `DROP FUNCTION`; when the same file re-creates the
  name, each role it neither GRANTs nor REVOKEs by name is a loss. A file stamped at or above
  `GRANT_DROPPED_FLOOR` (`20261115000000`, the day the per-file law began) is judged by the file:
  the loss fires whatever a later file does. An older file is judged by the result: the loss
  fires only when no later file gives the role back by the catalogue's end state (the two older
  losses still open at F1-5a, the service role on `admin_list_translations` and
  `admin_upsert_language`, were restored by its first file, DEC-392). No allowance. `row-column-unknown`
  (F1-3): a line's `row:<table.column>` cell names a column the migrations declare —
  `columns.ts` reads every `CREATE TABLE` column list, `ADD COLUMN` and `RENAME COLUMN … TO`,
  comments and `DO` blocks blanked; both modes judge it, with no allowance. `filter-off-helper` (cursor-bundle-2, DEC-423; `check-doors.test.ts` DOORS-18): a browser-callable function whose last declaration holds a country, a category or a scope argument that its body does not read through the list rule — `door_filter_countries(text[], text)` and `door_filter_categories(uuid[], text)`, closed to browsers, which answer the filter (NULL or an empty list is no filter, a list that matches nothing answers a list no row carries, more than 20 values, a NULL element or a non-two-letter country is `badValue:<field>`, a category list brings each root's subtree) — fires; an argument that is no list filter (a value the door writes, a download's scope) stands on an allowlist line `key | reason | until`. `permission-join-off-core` (cursor bundle C2a, INC-1298's class; `check-doors.test.ts` DOORS-24): a browser-callable function whose last declaration names both `user_roles` and `role_permissions` and reads them for a person (it walks `get_role_hierarchy`, names a person — `user_id`, `auth.uid()` — or ties one table's `role_id` to the other's) decides a permission by the join itself, which misses a grant a role inherits from a parent; it asks the role cores (`has_permission_core`, `has_permission_scoped_core`, closed to browsers, never judged) instead. A role editor's read of one role's own members and grants (`role_id` matched to the role, no caller: `admin_delete_role`, `admin_get_role`, `admin_list_roles_detailed`) decides no person's permission and does not fire (cursor bundle C4, INC-1387, `check-doors.test.ts` DOORS-25 and DOORS-26); `get_my_permissions()` reads the role cores (it keeps each permission row `has_permission_core` says the caller holds), so no line stands for any of the four. Self-test: twenty-four finding kinds, each planted. `open-rule-undeclared`,
  `open-rule-gone`, `open-rule-computed` and `open-rule-grants` (cursor-bundle-1 item 6, INC-1166's
  second half; `open-rules.ts`, DOORS-16 and DOORS-17): every standing policy whose text holds
  `USING (true)` or `WITH CHECK (true)` is a line of `scripts/doors/open-rules.txt` (`table policy |
  command to roles | grants … | reason`). `policies.ts` `openRulesOf` computes the rules the
  migrations leave standing (a `DROP POLICY` or a `DROP TABLE` removes them) and the open policies
  built by dynamic SQL it cannot name, which need a `(computed)` line naming their table. The static
  run judges the lines against the migrations; the smoke lane's live run also compares each line's
  `grants` with the browser roles' privileges on the table, read from the catalogue by
  `scripts/doors/live-open-rules.sql` (`--live-open-rules-query`, printed verbatim; the answer is the
  second TSV of `--live`): a privilege held by column alone (`SELECT(a,b)`) is not a table-level one.
  Static mode (the guards job of `ci.yml`)
  judges the tree; `--live <tsv> <grants tsv>` (the smoke lane of `local-backend-proof.yml`, the TSV from
  `--live-query` through psql) judges the backend's catalogue. The live query is the file
  `scripts/doors/live-query.sql`, printed verbatim — never a string code assembles (INC-1070: the
  first build joined its clauses without their boundaries and the lane's psql refused it). `judge.ts` holds the kinds; a
  legacy body (no `door_context`) is judged by the old caller-gates rule, a shell body by the
  literals its manifest line promises. Allowances in the folder `scripts/doors/allowances/`, one file
  for each task, read as one list (INC-1754; a line in the old `check-doors-allowlist.txt` fails:
  DOORS-29) (`<kind> <key>
| reason | until`, the kit's grammar). `check-doors.test.ts` DOORS-1…13 (DOORS-13: the planted
  policies of `helper-reason-unproven` — created, dropped, not calling — and the tree's two helper
  lines; DOORS-12: every path of `reader-off-gate`, a caller read two calls deep included; DOORS-11: the planted permission rows of `opt-out-over-step-up` — fires over `listings:review`, not over `listings:reveal` — and the tree's flags; DOORS-10: the planted DROP + CREATE histories of `grant-dropped`; DOORS-8: the column census on a planted
  migration and every `row:` cell of the tree; DOORS-5: the printed query's clauses; DOORS-6: the live mode
  judges the tree census too — INC-1072: a `grant-without-caller` allowance the live mode never
  judged read as stale and killed the smoke lane's first live run; DOORS-7: a body the
  migrations hand over in chunks — `migration_text_parts` INSERTs assembled and EXECUTEd at
  apply, `attr_import_plan` alone at F1-1 — reaches the live catalogue whole but the static one
  as a single chunk, so `treeCallers` reads the chunks as bodies of their `fn` and both censuses
  see the same calls — INC-1072's other half: the smoke lane's second live run read the
  `attr_option_norm_v2` allowance as stale because chunk 2 calls it), named in
  `scripts/conformance/wired.test.ts`.
- **The codes include the callees' (cursor-bundle-7c Part 1, INC-1301).** A line's `codes` cell
  is every code the door can answer besides the shared gate codes: its body's own `door_refuse`
  literals (and the list rule's `badValue`) and those of every function of schema public its body
  names, followed transitively through their bodies (`calleeReach` in `judge.ts`: every overload
  of a called name, the door's own other overloads included, each key once; `door_context`,
  `door_refuse` and `door_refused` are not followed — the gate's refusals are the shared gate
  codes). A live definition's header (`CREATE … AS $tag$`) is no call, so both modes walk the same
  chains. Two kinds judge it: `callee-code-missing` (key `<door key> <code>`, naming the functions
  that refuse it) when the line lacks a callee's code, and `callee-unread` when a body on the chain
  refuses with no literal code or runs dynamic SQL (`EXECUTE`), so the judge cannot read its codes;
  `class-mismatch` keeps a code the body itself refuses that the line lacks, and a listed code
  neither the body nor any callee refuses. The walk reads text, not branches: a callee's code is
  listed even where the door's own arguments keep that branch shut (`admin_export_attributes()`
  passes NULL to the helper whose `unknownCategory` fires only for a named scope). The landing
  widened 39 lines (192 codes; the export doors at `admin_export_attributes()` and
  `admin_export_attributes(text)` among them) and found no unread chain.
  - **Triggers (ruling 1, decision 3).** A body's write (`INSERT INTO`, `UPDATE`, `DELETE FROM` a
    table of schema public) reaches every trigger function bound to that table, walked like a
    callee. The static catalogue binds them from `CREATE TRIGGER … ON t … EXECUTE FUNCTION f(`
    and forgets them at `DROP TRIGGER` (`triggerEventsOf` in `catalogue.ts`; a proof's DO block
    and another schema's table are not read); the live query's seventh column names the tables
    whose triggers run each function (`pg_trigger`, schema public). A write the judge cannot read
    is dynamic SQL, `callee-unread`. The places trigger `locations_ancestry_guard` widened nine
    location doors' lines.
  - **Bodies rebuilt at apply time.** A body a later file rebuilds by `EXECUTE format('CREATE OR
REPLACE FUNCTION …')` (DEC-383's computed insertion; `templateDeclarationsOf`, the migration
    reader's one recogniser) is marked `computed` in the static catalogue and walked as the files
    spell it. Statically, a listed code no body on such a chain refuses is not a `class-mismatch`:
    the smoke lane's live catalogue, which holds the rebuilt body, judges it. The three import
    planners' rebuilds gave `unknownCategory` to `admin_commit_attribute_import` and
    `unknownCountry` to both location import doors, which only the live run could see.

  `check-doors.test.ts` DOORS-22 (DOORS-6 leaves exactly the rebuilt chains' mismatches to the
  live catalogue); the self-test's planted pair: a door, a core, a leaf that refuses `calleeCode`.

- `scripts/check-caller-gates.ts` and its allowlist and fixture are retired (DEC-334's frozen
  rule: the new step gates only after it has failed on its planted fixtures in the same run).

## The client — `src/lib/door-codes.ts`

`DOOR_CODES`, `doorCode(error)` (reads a string, `{message}` or `{refusals}` and answers
`{code, detail}` — a sentence or an unknown word is `null`), and the one generic key
`door.refused`. A screen maps a code to its own key where it has one (`auth.errorLastMethod`
for `lastSignInMethod`) and shows the generic line otherwise.

A family's screens turn may add its doors' codes to `DOOR_CODES` ahead of the family's shell
turn (DEC-349): P-2 (b) added the levels family's thirteen (`listingNotFound`, `notLive`,
`notPaused`, `unknownLevel`, `sameLevel`, `lowerLevel`, `listingNotPlaced`,
`levelNotAvailable`, `seasonEnded`, `notOffered`, `marketNotSet`, `creditsNotAvailable`,
`noFreeSlot`) ahead of F1-5a, so the Promote sheet names `set_listing_level`'s and
`promote_options`'s refusals by code (DRC-6). The reader door `promote_options(uuid)`
(`signed-in-reader`, P-2 (b) M-2a) has its manifest line and its caller,
src/features/my-listings/promote-service.ts.

## The families on the door

- **F1-2 — roles, users, impersonation and the audit log** (`docs/governance/briefs/f1-doors-2.md`;
  six files `20261114070400` → `20261114070900`, marks `20261114090000` → `20261114090400` and
  `20261114100000`): ten doors on `door_context` and the shell (`assign_role`, `revoke_role`,
  `admin_create_role`, `admin_update_role`, `admin_delete_role`, `admin_set_role_permission`,
  `admin_set_account_status`, `admin_update_profile`, `begin_impersonation`,
  `end_impersonation`), nine staff readers and `get_active_impersonation` on its reader forms;
  its client reads the codes through `readRefusal` with each family's words (`ROLE_REFUSALS`,
  `PROFILE_EDIT_REFUSALS`), and a code without words reads as the screen's own generic line.
  `DOOR_CODES` did not grow: the list sits in the entry, so a code on it moves every page's
  first download, and none of this family's screens reads a code the words do not name.
- **The manifest's grammar gained two rules (DEC-380)**: an `arg:` country names the country of
  the row the door writes or creates — an argument that is a new value for an existing row's
  country is not a scope, and such a door is `row:` or `global` (`admin_update_profile` is
  `global`, INC-1151); a door that only closes what another door opened names a dial other than
  its opener's (`end_impersonation` spends `account_pref`, INC-1152).
- **F1-3 — translations, languages and the legal texts** (`docs/governance/briefs/f1-doors-3.md`;
  twelve files `20261114113500` → `20261114114600`, marks `20261114130000` → `20261114131100`,
  and `20261114130400`, mark `20261114150000`, which moves the two translation status doors onto
  `staff_translation`): of the family's forty manifest lines, 24 doors sit on `door_context` and
  the shell and 15 staff readers on its reader form; `translation_scope_ok` keeps its body for
  F1-7. The first doors scoped by their target row's country: `row:legal_documents.country_code`.
  Every void door answers `{ ok: true }`. The client reads the codes through `readRefusal` with
  the family's words: `TRANSLATION_REFUSALS` / `translationRefusalKey` (translations-service.ts;
  `permissionDenied:language` reads the scope line, `badValue:code` the code line; every code the
  doors raise has words, so none is drawn raw; a screen extends the family with its own layer's
  words — the languages page's `catalogEmpty` → the sync-first line) and `LEGAL_REFUSALS` /
  `legalRefusalKey` / `legalRefusalName` (legal-service.ts). The import route's relay answers a
  P0D01 refusal by its code, the shell's status and its detail (IMR-13); the translate route's
  writer reasons read the machine doors' codes (TRR-6). `DOOR_CODES` did not grow. The
  acceptance export passes the gate, spends `legal_export` and writes its audit line on every
  page; the client asks pages of the door's maximum, 5000, so one hour reads at most 60 × 5000 =
  300,000 acceptances, and a larger export is refused `rateLimited`, never cut short.
- **F1-4a — categories and attributes** (`docs/governance/briefs/f1-doors-4a.md`, ruling 1;
  nineteen files `20261115021400` → `20261115023200`, marks `20261115040000` →
  `20261115041800`): the family's 42 manifest lines (28 doors, 14 staff readers) sit on
  `door_context` and the shell or the reader form, the four import doors and
  `catalog_find_rebuild` among them. The doors the category imports call delegate to closed
  SECURITY INVOKER cores, so a core's code raises through the import's own shell and the whole
  file rolls back; a void door answers `{ ok: true }`, a create `{ ok: true, id }`, the picture
  accept `{ ok: true, accepted_at }`. Every sentence and console key the bodies raised is a code
  (`rankInherited` carries its diagnostic in the tail). The client reads them through
  `readRefusal` with the family's words, `CATEGORY_REFUSALS` (category-refusals.ts) and
  `ATTRIBUTE_REFUSALS` (attribute-refusals.ts): each code that replaced a console key reads that
  key's words, and a code that never had words reads as the console's generic line. The
  services call the doors through `rpc()` and read the answer through a shape guard
  (`answeredId`, in `src/lib/answered-id.ts` since F1-5a). `DOOR_CODES` did not grow.
- **F1-5b — the buyer's doors** (`docs/governance/briefs/f1-doors-5b.md`, rulings in
  `f1-doors-5b-ruling-1.md`; six files `20261117040300` → `20261117040800`, marks
  `20261117060000` → `20261117060500`): `save_listing`, `unsave_listing`, `report_listing`,
  `reveal_listing_contact`, `user_set_viewing_location`, `accept_legal` and the public door
  `public_listing` sit on `door_context` and the shell. Every call spends its line's dial in the
  gate, before the row is read (a repeat save, a refused report, every reveal tap and an unsave
  count: DEC-333's status line names it); a refusal after the gate counts once (INC-844). A
  refusal that was a returned `{ ok: false, reason }` is the shell's code (`ownListing`,
  `alreadyReported`, `badReason`, `noteTooLong`, `acceptanceRequired`, `placeNotOpen`); the reveal
  keeps two answers returned at 200 (`sellersCapReached`, whose flag must commit, and the
  new-account five with its reset time). The gate's `rateLimited` carried no reset time until
  F1-7a (INC-1170). The counters, `save_listing`, `report_listing`, `reveal_listing_contact` and
  `register_listing_photo` read their listing `FOR KEY SHARE` before the row keyed to it, so an
  ad deleted in between is the quiet answer, never a 23503 (INC-786, INC-821).
  `listing_reveal_count` holds no browser grant. The client reads the codes through `readRefusal`
  with the families' words: `SAVE_REFUSALS`, `REPORT_REFUSALS` and `CONTACT_REFUSALS`
  (`src/features/ad-page/ad-page-refusals.ts`, with the one reading of the code a screen branches
  on) and `LEGAL_ACCEPT_REFUSALS` (`src/features/legal/legal-accept-refusals.ts`, beside the
  screen: `legal-reader.ts` is on the shell's first download). `DOOR_CODES` did not grow.
- **DEC-380's exit rule is read narrowly (DEC-385)**: it binds a door that ends a live state its
  opener's dial rations (a session, a hold); a door that deletes, retires or unlinks a catalogue
  row is an edit and spends its family's dial (`admin_remove_category_pointer` and
  `admin_unlink_attribute` spend `staff_config`).
- **A door's optional argument (INC-942)**: `DoorArgs<F>` (src/lib/supabase-door.ts), the type
  `rpc()` takes, lets every argument be NULL — the database's declaration answers which NULL it
  accepts (a NULL it refuses is the door's `badValue:<arg>`), and an omitted key takes the
  argument's DEFAULT. CF-DOOR-ARGS (`scripts/conformance/door-args.test.ts`) finds, under src/,
  the literal `null` cast through `unknown` and (F1-4b) a door argument cast through `unknown` —
  a `p_…` property, or an object of them cast whole; its allowlist holds the sites of families
  not yet on the shell (the posting doors, F1-5a; the import gate's audit call) and no line of a
  family already moved. F1-4b closed INC-942's own sites: the locations console calls its doors
  through `rpc()`.
- **The lint `impersonation_reach`** (`public.security_lints()`, ERROR, baseline 0; DEC-381)
  holds `begin_impersonation`'s permission to `super_admin` alone on every push and every night.
- **F1-7a — the shell's rate limit and the readers** (`docs/governance/briefs/f1-doors-7a.md`,
  ruling `f1-doors-7a-ruling-1.md`; ten files `20261119150000` → `20261119150900`, marks
  `20261119170000` → `20261119170900`): `door_context`'s `rateLimited`
  carries the reset instant (`rateLimited:<resets_at>`, INC-1170) and `door_refused` no longer
  counts a `rateLimited` refusal a second time (INC-1196). Fifteen signed-in readers, the two
  impersonation readers and the two legal readers (`legal_in_force`, `legal_scheduled`, on the
  gate's `public` form: a signed-in-only kind refuses `notSignedIn`) take `door_context` first;
  their sentences are codes (`notSignedIn`, `notYourListing`, `notYours`,
  `badValue:group|page|search|mark|cursor`, `badSize`). `get_attribute_options_version`,
  `listing_contact_refusals` and `translation_scope_ok` keep their bodies for their SQL callers
  and close to the browser; the browser reads `<name>_read`, a reader on the gate.
  `listing_viewer_state(text)` answers the caller's own `{saved, owner}` for one ad (INC-1191) and
  `listing_saved` is dropped. Seven readers no person's code calls and thirty-one helpers close to
  the browser roles (DEC-407's form, each file's chain proof: every SQL caller runs as its owner
  or is itself closed). Eleven public readers stay off the gate as `public-data` (DEC-408); the
  helper lines left are `has_permission` and `sold_cutoff`, each by its policies (INC-1212).
- **F1-7b — the queued door corrections** (`docs/governance/briefs/f1-doors-7b.md`; eight files
  `20261120030000` → `20261120030700`, marks `20261120050000` → `20261120050700`): a check the database made
  before the door did answers by the door's own code. The places trigger
  (`locations_ancestry_guard`) refuses through `door_refuse` for every writer — its seven codes
  and `badCoordinates` (a latitude beyond ±90 or a longitude beyond ±180, or not a number) — so a
  door's shell answers them at 400 and meters them. `assign_role` refuses `badCountryCode` (a
  scope that is not two letters) and `unknownUser` (no account holds the person) before its
  insert (INC-1156); the three country doors check the code as text before it is held in a
  two-letter variable (`badCountryCode`, INC-1163). The planners and exports answer an unknown
  scope by `unknownCategory` / `unknownCountry`, `impersonation_target` by `noActiveSession`, and
  the translation core's own permission step by `permissionDenied:translations`. The places
  planner, its commit and the undo write a scope's own `countries` row only for a caller holding
  the right that row's change needs (INC-1164), read by `country_row_right` (a closed helper on
  `has_permission_scoped`, the country doors' rule): `countries:activate` (match) to open or
  close it, `countries:update` (global) for its fields and (match) for its root order. The
  preview names a missing right as the row's `permissionDenied` reason (detail `activate` or
  `update`), so the commit refuses `planHasRefusals`; the undo refuses `permissionDenied[:scope]`
  before it restores anything. `cat_import_plan`, `attr_import_plan` and `loc_import_plan` are
  redeclared by computed insertion (DEC-383), so the migration reader reads them as computed and
  `COMPUTED_BY_HAND` is empty. The read rules `attributes_public_read`, `cal_public_read` and
  `category_attributes_public_read` are dropped, and `category_attributes` loses its browser
  SELECT grants: no browser role reads the three tables directly (INC-1166). The clients read
  the new codes (STEP 3): the exports' `exportRefusal` and `isExpiredSessionError` read a
  family code by its head (neither is on `DOOR_CODES`), the places words and the import
  dialogs gain `badCoordinates` / `permissionDenied`, and the import route's two scope-sentence
  rows are gone.
- **F1-7c — a reader's refusal at its code's status** (`docs/governance/briefs/f1-doors-7c.md`,
  rulings `f1-doors-7c-ruling-1.md` and `-2.md`; four files `20261120100000` → `20261120100300`,
  marks `20261120120000` → `20261120120300`): `door_refusal_status(code)` is the one table from a
  refusal's code to its HTTP status (`notSignedIn` 401, `permissionDenied` 403,
  `accountDeactivated` 403, `stepUpRequired` 428, `rateLimited` 429, otherwise 400), read by
  `door_refused` (a door's shell) and `door_refuse` (a reader's). `door_context` marks the
  outermost call transaction-locally from its own argument and dial (a dial marks `door`, a call
  with none marks `reader` only when unmarked); `door_refuse` raises SQLSTATE `PGRST` under a
  `reader` mark, so PostgREST answers the table's status with the body it always had (`code:
P0D01`, `message: code[:detail]`), and `P0D01` otherwise, so a door's shell handler is
  untouched. `check-doors` judges the dial against the shell (`dial-shell-mismatch`, DOORS-15).
  `assign_role` stores its scope upper-cased (INC-1217). The seven retired functions no caller
  uses are dropped (`edit_listing`, `relist_listing`, `set_listing_price`, `get_browse_tree`,
  `get_category_attributes`, `get_ui_bundle`, `package_price_for`) with their RETIRED lines. The
  client: `reader-failure.ts` reads a refusal by its code first and checks the status agrees with
  `refusalStatus(code)` (the table's client side; CF-REFUSAL-2 since F1-7d), and a refusal that
  arrives at 500 classes `server`; `doorCall` logs only a
  `doorError` (INC-1214, DC-4); `serverError` writes the error's text through `errorText`
  (INC-1215, ANS-12); `isDeactivatedRefusal` is removed with its test (INC-1188). F1-7d owns the
  one refusal reader and the session's end.
- **F1-7d — the server reads every refusal one way** (`docs/governance/briefs/f1-doors-7d.md`,
  rulings `f1-doors-7d-ruling-1.md` and `-2.md`): a refusal's text is cut only by `splitRefusal`
  (`src/lib/refusal-split.ts`, re-exported by `src/lib/refusal.ts`; in `SHARED_SHELL_MODULES`
  because the session's end and the legal reader read it on every page). `readFailure` answers a
  reader's gate refusal at its code's status (`gateRefusal`, reader-failure.ts: 428 as
  `stepUpRequired`, any other gate code as `clientError(code, status)` with a short detail;
  INC-1221, ANS-13). The feed's and the seller page's functions refuse in the door's shape
  (cursor bundle C2a, INC-1224: `door_context('public')` then `door_refuse`, so the answer is
  `code[:detail]` at the code's status under P0D01) and `src/routes/api/feed.ts`,
  `src/routes/api/seller.ts` and `src/server/seller-page.ts` read it through `refusalCode`
  (src/lib/refusal.ts); `src/server/function-refusal.ts` is gone. The options, translate, jobs
  and import routes read their refusals through `splitRefusal`, and the import route's
  `CODE_STATUS` table is gone (`refusalStatus`).
  CF-REFUSAL-1 (`scripts/conformance/refusal-readers.test.ts`) names every other hand reading
  of a refusal's text in `src/` (a whole-text compare, a code or sentence matched inside it, a
  colon split, a code-shaped regex), its lines in `refusal-readers-allowlist.txt`; CF-REFUSAL-2
  holds `refusalStatus`'s rows to `door_refusal_status`'s last declaration in both directions.
- **cursor-bundle-4 — the database holds the list of refusal codes; the client reads its mark**
  (`docs/governance/briefs/cursor-bundle-4.md`, `cursor-bundle-4-ruling-1.md`; DEC-429):
  `door_refuse` writes the code `P0D01` on every refusal (the body's `code` under a reader, the
  SQLSTATE otherwise). `readerFailure` reads a failure as MARKED when its `code` is that mark and
  its message's head has the shape `door_refuse` enforces; a marked failure is `auth` (the two
  session codes) or `refused` (every other) at the status its code carries, and `server` at 500.
  `gateRefusal` answers the same failures. The named sets (`GATE_AUTH_CODES`,
  `GATE_REFUSED_CODES`, `FALLBACK_REFUSED_CODES`) serve only an answer with no code (one of our
  own routes' answers; `stepUpRequired`, which keeps its own SQLSTATE). `src/lib/door-codes.ts` is
  unchanged and the reader does not import it, so no page gains the list's chunk. CF-REFUSAL-4
  (CFRR-7, CFRR-8) reads the mark and every literal code from the migrations' last declarations
  and fails when the mark, a code's class or a name in the sets differs. `readFailed(error,
status?)` is the one factory: a `ReaderError` passes through, any other error is
  `readerFailure`'s reading with the given status taken as its own. CF-REFUSAL-3 (CFRR-5,
  CFRR-6) fails a client file that throws a bare `Error` built from a failed call's message or
  builds a typed failure by hand (its one held line: the session read of `requireSignedIn`,
  until INC-1256).
- **cursor-bundle-4 — the staff's reads behind doors; a role rule on a table is a door bypass**
  (`cursor-bundle-4-ruling-1.md` decisions 14-22, `cursor-bundle-4-ruling-2.md` decisions 1-3, 6; INC-1242,
  DEC-430): the staff screens' five photo reads are the `staff-reader` doors `admin_listing_photos`
  (`listings:view`), `admin_photo_changes`, `admin_photo_reviews` (`listings:review`),
  `admin_warned_listings` and `admin_photo_link_rows` (`listings:view`), each answering for the ads in
  the caller's reach (`door_context`'s countries; NULL is global). A photo's review is read by a holder
  of `listings:review` FOR THE AD'S COUNTRY (`has_permission_scoped`, `match`), so the door's reach and
  the review's are one. The links route asks the caller's own read first and, for a signed-in caller
  with photos left unanswered, the door `admin_photo_link_rows`; a gate refusal reads as no rows. Once
  the readers moved, the migration that follows drops the eighteen public-table rules that called
  `has_permission` and revokes SELECT on the eight tables no rule reads for a browser role any more
  (`audit_log`, `listing_photo_changes`, `permissions`, `resources`, `reveal_flags`,
  `role_permissions`, `roles`, `user_roles`). `has_permission`'s `policy` reason now names the four
  storage-bucket rules that still call it (DOORS-13). THE STANDING CHECK (`staff-rules.ts`, DOORS-19
  and DOORS-20; kinds `staff-rule-on-table`, `staff-rule-undeclared`, `staff-rule-gone`): a role rule
  is a standing policy whose text calls `has_permission(`, `has_permission_scoped(` or
  `is_super_admin(`; one on a table of schema `public` fails with no line able to declare it (the
  allowlist cannot clear it), and one elsewhere stands only as a line of
  `scripts/doors/staff-rules.txt` (`schema.table policy | command to roles | reader <file>#<text> |
reason`; the reader is a place key the kit's `placeOf` resolves to one line, never a line number —
  INC-1293, cursor bundle 8b). The live half (cursor-bundle-5, ACT-032, DOORS-21): the smoke lane reads `pg_policies` by
  `scripts/doors/live-staff-rules.sql` (`--live-staff-rules-query`, printed verbatim; the answer is
  the third TSV of `--live <tsv> <grants tsv> <staff rules tsv>`, which refuses to run without it),
  and `liveRoleRules` hands the same judge the rules really standing — a rule created by computed
  text, which the migrations' census cannot name, is judged too. `FilterRow` is a list filter's host in the forms census (CF-FORM-7, INC-1259).

- **cursor stage 2 A4 — the doors for the screening screens** (`docs/governance/briefs/cursor-stage2-a4.md`;
  ten files `20261204060000` → `20261204060900`; the feature is `docs/features/screening-pipeline.md`): the
  permission `screening` (`view`, `decide`, `switch`, `dials`, `policy`, `stop`) with its staff readers and
  writers on the shell, the seller's `appeal_listing`, `appeal_to_person` and `my_listing_result`, the public
  `screening_reasons`, and the posting gate's codes `postingHeld` and `unknownDial` on the doors that ask it
  and `tooManyTries` on the publish door. Every line has its codes cell from the judge; a code a door cannot
  answer (`staleAppeal` of the listings trigger's path) takes an allowance line, and a door no file under
  `src/` or `e2e/` called by name took a `grant-without-caller` line until Part E's SCD-1…SCD-14 called it
  (the sixteen lines are gone). The refusal classes gain `notYourAppeal`; the hook list gains the posting gate.

## The permission register (cursor bundle C9, DEC-538, INC-1424)

A staff door's write asks a permission of the resource that owns the table; a staff read asks `view` of the resource whose rows it answers; a door's name and its permission say the same act. `scripts/doors/permission-register.txt` is the register: one line per table of schema `public` (`table | owner | note`, the owner a seeded resource, `shared` or `none`), then the exception lines, each with its reason: `effect` (a door's write to another resource's table), `reader` (a reader that asks an action but `view`), `reference` (a reader that names another resource's rows), `also` (a further permission on the door's chain, kind `gate`, `enrich` or `step`) and `verb` (a name that says an act its permission does not). `permission-register.ts` judges it through `check-doors.ts` in its static mode on every push (the live mode does not judge it: the live catalogue holds production's assembled bodies, where a chunked or patched function reads whole). Its kinds are in `FINDING_KINDS` and each is planted by `register-plants.ts` (DOORS-1): `register-table-missing`, `register-table-gone`, `register-owner-unknown`, `register-malformed`, `door-writes-unowned`, `reader-asks-not-view`, `reader-names-other`, `reference-not-held`, `chain-asks-further`, `door-verb-off-act`, `register-line-stale`, `chain-writes-unread`.

The chain is read by the one walk, `walkChain` (`chain.ts`), which `calleeReach` also uses: the functions a body names and, unless a caller turns it off, the triggers on the tables it writes, to any depth. The register reads the functions a body names only (`triggers: false`): a table a trigger fills in turn is derived, not the door's own write (the register's text, DEC-538, was made so). A body rebuilt or patched when the migrations apply (`computed`) or built as text at run time (`EXECUTE`) is read only in part: it is named `chain-writes-unread` and its static text is not counted as its writes. A literal permission ask is read by its arguments' top-level split (`has_permission(auth.uid(), 'r', 'a')`, `has_permission_scoped(v_staff, 'r', 'a', …)`, `require_step_up_if_needed('r', 'a')`), so a first argument with parentheses is read. A reader's subject is the first word of its name that `WORDS` lists; its act word is `VERBS`. Today's findings stand as allowance lines of `scripts/doors/allowances/`, each `until INC-1424`; the lane that moves the doors empties them (CF-REGISTER-1…5 prove the reader; `scripts/doors/permission-register.ts` carries the grammar).

## The add-or-edit cell (cursor bundle C10, Part C; DEC-538 C2)

A door that adds a row and changes a row asks two permissions of one resource. Its manifest permission cell reads `<resource>:create+update` (exactly that form, one resource); the register's permission stays `<resource>:create`. `scripts/doors/judge.ts` reads every staff `door_context` of the body (`doorContextCalls`, comment-blind): the first names `create`, every other `update` (`class-mismatch` otherwise), a line without `+update` whose body has a second staff `door_context` is a `class-mismatch`, and so is a `+update` line whose body has only one. `door-types.ts` writes `update: "<resource>:update"` beside `permission` for such a door, and `mayCall({ door, act: "update" })` (`use-may-call.ts`) answers that permission where the map has one and the door's one permission otherwise. The four doors on it: `admin_upsert_location`, `admin_upsert_attribute`, `admin_upsert_language`, `admin_upsert_country`. Tests: DOORS-27 (`scripts/doors/check-doors.test.ts`), MAYC-6 (`use-may-call.test.ts`).

`catalog_find_rebuild()` is no longer a door: no browser role executes it (the scheduled job calls it as the service role), so its manifest line is gone; the static reader's limit lines (INC-1430: a body a later file rebuilds when the migrations apply is read as its file declares it) stay on the allowlist with their reason.

## A family's words, typed over its doors (cursor-bundle-7c Part 2, INC-1280)

`scripts/doors/door-types.ts` generates `src/lib/door-codes.generated.ts` (`DoorCodeMap`: each
manifest door's `codes` cell as a union, `never` for none) and the permissions module; both are
types or data only and carry no byte into a page that does not import them. A family is written
`{ … } as const satisfies DoorFamily<{ doors; also?; generic?; unreachable?; owed? }>`
(`src/lib/door-family.ts`, types only):

- `doors` — the doors whose answers the family reads (`never` for a family that calls no door:
  a form's own checks, the shared rate words). Every code those doors answer, the gate codes
  (`notSignedIn`, `accountDeactivated`, `permissionDenied`, `stepUpRequired`, `rateLimited`)
  aside, has words, or the type fails with the missing code's name.
- `also` — a code no listed door's `door_refuse` answers, with its source: `raise` (a plain
  `RAISE EXCEPTION`), `returned` (`{ ok: false, refusals: [{ reason }] }`), `trigger` (a table's
  trigger, as `listings_free_slot_guard`'s `noFreeSlot`), `route` (a route's `clientError`),
  `formGate` (the form gate or a screen's own check before the call) or `parser`. A word whose code
  is neither a door's, a gate code nor an `also` fails; an `also` code a listed door answers fails.
- `generic` (class c, the family's generic by design), `unreachable` (class a, handled elsewhere,
  and class b, never produced from the calling screen) and `owed` (class d, `"INC-1307"`: a person
  can meet and mend it and its words are owed; it draws the generic until then) — each code with
  its reason. An excused code no listed door answers fails.

The type checks the literal; `scripts/conformance/door-words.test.ts` (DW-1…7, `door-words.ts`)
reads the program with the checker, so a word that arrives by a spread is judged too: DW-1 the
generated files match the manifest; DW-2 every door a string under `src/` names is listed by a
family, answers only gate codes, or holds a line of `scripts/conformance/door-words-allowlist.txt`
saying why no refusal of its own reaches a person (a reader that only fails, a background call, a
code read by name); DW-3 a family's words and excuses against its doors' codes; DW-4 each owed code
by door, `| words owed | INC-1307`; DW-5 each family no `DoorFamily` types (the provider families
`AUTH_REFUSALS`, `MFA_REFUSALS`, `MFA_ENROLL_REFUSALS`: `| provider family, no door | permanent`);
DW-6 and DW-7 a planted file's bypasses are found, and its wrong families do not compile.

The import dialog (`src/features/admin/import-dialog.tsx`) reads a refused answer through the route
client's typed failure (`routeFailure`): a code the console's, the import's (`IMPORT_REFUSALS`, the
places import's doors) or the shared words name draws its reason line, its sentence filled from
the route's own detail (the failure keeps only a short-code detail, and a commit's detail names its
rows); any other code draws only the general failure line, never the code (IRW-6, IRW-9).

## A refusal's status names its kind (cursor-bundle-7a Part 2, INC-1287)

`door_refusal_status` (and its client mirror `REFUSAL_STATUS`, `src/lib/reader-failure.ts`) gives
every refusal code one class, so a screen tells "gone" and "changed" apart from any other refusal
by status, never by a list of codes:

- **GONE — 404.** The row the caller named is not there, or not theirs to see, and the next step
  is to go back (31 codes: `listingNotFound`, `notYourListing`, `unknownCategory`, …).
- **CHANGED — 409.** The row is there, but its state now forbids the action, and the next step is
  to reload (29 codes: `listingChanged`, `illegalTransition`, `importRunning`, …).
- **400.** The caller's input must change: every other code, the 17 borderline codes (a value from
  a short list, a conflict with another row, a rule over related rows) included.
- The gate's four keep their statuses: `notSignedIn` 401, `permissionDenied` and
  `accountDeactivated` 403, `stepUpRequired` 428, `rateLimited` 429.

The 400 codes are a CLASS REGISTER, not an allowlist: `scripts/conformance/refusal-classes.txt`,
one line per code or per family prefix (`bad*`, `delete*`), `code | reason`, no `until` because a
class is not an exception. CF-REFUSAL-6 (`scripts/conformance/refusal-readers.test.ts` CFRR-10 → 12) reads every code raised in a last declaration and every manifest code, and fails on a code in
no class, a code in two classes (a table row and a register line, or two register lines), a
register line that matches no raised code, and a family line that covers a 404 or 409 code;
CF-REFUSAL-2 keeps the table and the mirror equal in both directions. The server's reader answers
(`refusalAnswerStatus`, `codeStatus` of the import route) pass 404 and 409. A client that reads a
code at a status its class does not carry does not treat it as a refusal the database answered
(`classify`), so between the migration's apply and the client's publish a moved code reads as a
failure with Retry (the operator applies the migration and publishes the client in the same
sitting). The routes' own statuses stay — `notYourListing` 403 and `photoGone` 409
on the photo and background routes — until bundle 7b aligns them.

## A personal door names the rule that limits its rows (cursor-bundle-7a Part 4, INC-1282's class, DEC-471)

An `owner`, `signed-in-reader` or `helper` line of the manifest is a door a person calls for
themselves, so it decides whose rows it reads or writes. CF-DOOR-ROWS-1
(`scripts/conformance/door-rows.ts`, `door-rows.test.ts` CFDR-1 → 7) reads each one's last
declaration (`lastDeclarations`) and passes it when it compares a column of a row it selects,
updates or deletes with the caller: `auth.uid()` (wrapped or not, cast or not), the gate's
`v_ctx.uid`, or a variable assigned directly from either, against `=`, `<>`, `!=` or `IS [NOT]
DISTINCT FROM`. The column is a qualified column of a table or alias the body names, a bare column
beside such a table, or a variable the body loaded from one (`SELECT … INTO v_seller FROM …`, a
`%ROWTYPE` row, a `FOR` row); a literal, a function argument (`p_*`, or any name in the header) and a
variable filled from anywhere else do not count. A body the check cannot read (built at run time, or
no declaration) fails. The rest carry a line of `door-rows-allowlist.txt`, `door | <class>: <reason> |
until`: `public` (the door reads no person's row: catalogue data, a pure check, a computed date) and
`delegates` (a helper whose callee compares: `has_permission`, whose core compares `p_user_id` with
`auth.uid()`) are permanent and carry `DEC-471`; `held` (a row the caller holds by a grant) carries a
date or an `INC-n`. A line for a door that does compare is idle, and a line for a door that is not
personal is stale (the kit's allowlist grammar), and both fail. Staff, public and staff-reader
lines stay with their own judges.

## The staff-session rule (cursor-bundle-6 Part 3, DEC-461)

A staff authority holds only for a session that used its second factor. THE RULE
(`staff_session_holds(uuid,text,text)`, service role only): when the caller asks about its OWN
authority (`p_user_id = auth.uid()`) for a permission the default member role does not hold (read
from that role's grants and hierarchy, each grant read exactly (DEC-466) — never a literal list), the answer is
true only when the session is `aal2` (`auth.jwt() ->> 'aal'`) AND the account has a verified totp
factor. The service role, a session with no role, a question about another person and
`admin_panel:access` (it only tells the app the account is staff) answer as before; a super admin
is held to the rule too. THE FORM is cores first (G74 law 6, DEC-383): `has_permission_core` is
the old `has_permission` body byte for byte, `has_permission_scoped_core` the old scoped body but
for the one line that asked `has_permission`; `has_permission` and `has_permission_scoped` are
redeclared whole as the core AND the rule; `door_context` asks the scoped core (a member still
reads `permissionDenied` first), then for the `staff` and `staff-reader` classes refuses with
SQLSTATE `P0009` — `step-up required: no verified factor` or `step-up required` — before the
step-up check; the staff server routes answer it as `stepUpRequired` (428). Two migration files
(a very large one is split by concern): the cores, the rule and the two wrappers, then
`door_context`. The proofs (rolled back) cover every aal/factor combination, the unchanged
answers, the catalog's grants and bodies, and that the policies naming `has_permission` are the
four storage-bucket rules and none reads authority another way.

### The cores read a grant exactly (cursor-bundle-7a Part 1, DEC-466, DEC-473)

The server allows an action only when a role the person holds is granted THAT action: the role
matrix the Roles console edits is the whole truth. Until bundle 7a three readers —
`has_permission_core` (a second `EXISTS`), `staff_session_holds` and `has_permission_scoped_core`
(`IN (p_action, 'manage')`) — also took a grant of `manage` as a grant of any action of its
resource, which the console and `get_my_permissions` never showed. Migration A redeclares the three
whole (signatures and grants as they were) so a grant of `manage` answers only when `manage` is
asked: the doors that ask `translations:manage` and `services:manage` by name. A super admin still
holds every permission by `is_super_admin`. The same file deletes, by name, the `manage`
permissions nothing asks (`categories`, `countries`, `listings`, `locations`, `permissions`,
`profiles`, `roles`, `user_roles`; their grants first). DEC-473: importing categories stays super
admin only; no grant is expanded. Guard CF-GRANT-1
(`scripts/conformance/permission-grants.ts`, test CFPG-1 → 4): no last declaration that reads
`role_permissions` matches `manage` in place of the asked action; planted in both forms.

## A save that changes nothing writes nothing (cursor-bundle-7a Part 5)

`user_set_preferred_language` still gates, spends `account_pref` and locks the
caller's profile row `FOR UPDATE`; when the stored value already equals the asked
one it writes no update and no audit row and answers `{ok, language}`. A changed
value updates the row and writes `profile.preferred_language` (old to new).
CT-23 keeps its meter exclusion and loses its audit exclusion.

## The client trusts the status that arrived (cursor-bundle-7b Part 2, INC-1296)

`GONE_CODES`, the interim list of codes that read as gone, is deleted. `reader-failure.ts`
reads a refusal at the status it arrived at: a marked refusal below 500 is a refusal at that
status whatever `refusalStatus` holds for its code (the table's row answers only when no status
came), a marked failure at 500 or above stays `server`, and a status outside 400–499 carries no
refusal. A code whose status moves on the server therefore reads right before and after the
Publish, and `failureKind` reads gone from a 404, never from a code. `refusalStatus` and its
mirror stay equal (CF-REFUSAL-2). RF-4, RF-6, RF-8, RF-14 and FR-U9 pin it.

### A refusal that does not reveal an ad exists (INC-1297)

The photo upload, the photo removal and the cover's background route answer `notYourListing` and
`photoGone` at the table's 404, so a stranger's ad id looks the way an absent one does (they were
403 and 409). Three strings read it so (`post.photo.refusal.notYourListing`,
`post.refusal.notYourListing`, `post.error.notYours`: "could not be found"). CF-ROUTE-STATUS-1
(`scripts/conformance/route-status.test.ts`) fails when a route answers a table code at another
status; PHT-3, BGR-6, BGR-7, PP-6, PP-26, PP-34, PR-49 and the background case in photo-pipeline
pin the 404s.

## Tests

`e2e/door-refusals.spec.ts` DRF-1…6 (INC-409 ×2, a reader's refusal by code with no dial spent,
count-on-refusal through the shell, scope `match`, scope `global` / `filter`);
`e2e/auth-caller-gates.spec.ts` CG-2 (three retired doors; the other three dropped by F1-7c), CG-4 (the code);
`e2e/legal-admin.spec.ts` LGA-22 (`base_languages`); the twelve tests of the retired doors
moved onto `edit_my_listing` (PR-27; ML-2, ML-4, ML-5, ML-6, ML-7; MLP-1, MLP-5; AL-5, AL-29;
LG-28) or withdrawn with their doors (PR-32, PR-46).
