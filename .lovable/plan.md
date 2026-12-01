# PL1 — screens and tests name the door; the permission register and its censuses

CI (dev, last completed): `0efc304` SUCCESS, run 46570474301 (lanes skipped; tree proven by 46562595790). Dev's dependency-audit red (cross-spawn) is Cursor's C8; named, not touched. Branch lovable/next = eb259e08f.

## consumers
- `src/features/admin/sections.ts` — `permission: string` becomes `door: PermissionedDoor` (16 lines: listings, screening, packages, profiles, roles, audit, errors, locations, countries, categories×3, translations, legal, services×2). Each door is the page's read door, chosen from the manifest so `DOOR_PERMISSIONS[door].permission` equals today's slug (proved by a test, so the menu is unchanged).
- Readers switch to `permissionOf({ door })`: `src/routes/admin.tsx:108`, `use-admin-sections.ts:15`, `guide-next.ts:60`, `nav-layer.ts:19`, `rail-items.ts:88`; `admin-overview/locations-overview.tsx:15,22,113` (same pattern, own LINKS list).
- Tests: `sections.test.ts:26`, `guide-next.test.ts:12`, `nav-alerts.test.tsx`, `admin.test.tsx`, `locations-overview*.test.tsx`, and every "means a door" test listed under definition.
- New: the register file, its parser, five census files + tests, wiring lines in `wired.test.ts`; `door-permissions.ts` extended (point 5) with its test.

## definition (rg '"[a-z_]+:[a-z_]+"', i18n excluded)
- Means a door (moves to `DOOR_PERMISSIONS.<door>.permission` or a `mayCall({door})` mock): sections.ts (16), locations-overview.tsx, and the screen tests seeding `usePermissions` — admin-operations (pauses-block, jobs-table), admin-monetisation (2), admin-locations, admin-countries, admin-attributes (2), admin-ai (2), admin-listings (3), admin-screening (2), staff-form-gates, legal-form-gates, legal-editor-acts, translations (strings ×2, languages, consoles-fields), jobs-health-shared, block-guide, nav-alerts, guide-next, sections, admin.test.
- Proves the permission system (stays): `door-permissions.generated.ts` (generated), `use-permissions.test.tsx`, `use-may-call.test.ts`, `route-acts.test.ts` (already derive), role-detail(-states) tests (the role editor's own rows), `perm-vocabulary.test.ts`, `permission-grants*`, `door-permissions.test.ts`, `switch-doors.test.ts`, `scripts/doors/check-doors.test.ts` (planted manifest/SQL).
- Other: server route tests (`src/routes/api/translate.route.test.ts`, `src/server/**`, `src/server/imports/registry.ts`) — server authority, NEVER-listed, not touched (reported K2); `src/lib/dials.ts` and most `scripts/**` hits are not permissions (`og:title`, `a:b` keys, git refs, dial ids). Exact per-line marking is pasted in the build census.

## mechanisms
- `use-may-call.ts`: `permissionOf`/`useMayCall` from the generated map — the one reader the sections will use.
- `door-permissions.generated.ts` + `scripts/doors/door-types.ts`: generated from manifest.txt (DW-1 drift guard). 14.8 kB raw.
- `scripts/doors/manifest.ts`: parses each door's permission/step-up/class/audit/scope; `judge.ts` already reads each function's LAST definition across migrations (including `migration_text_parts` assembly) and follows schema-public callees transitively. It does not yet extract written tables; the new censuses add a statement reader (INSERT/UPDATE/DELETE/UPSERT targets) over those same last bodies, plus `has_permission*('res','act')` literals per callee.
- `door-permissions.ts`: fails browser code comparing a permission literal; DEC-530 exempts section gates by kind. Tests are not read.
- `perm-vocabulary.ts`, `permission-grants.ts`, `permission-readers.test.ts`: vocabulary and grant censuses over migrations; unchanged, reused for the resource list.
- `kit.ts`: `walkFiles`, `visitTs`, `readAllowlist`/`allowanceLines` (`key | reason | until`), `report`.
Yes: the new censuses read last declarations through judge.ts's body reader.

## lists
- Register at `scripts/doors/table-owners.txt` (beside manifest.txt; `table | owner | note`), exceptions in `scripts/doors/table-owner-exceptions.txt` (`<kind> <door> <table|permission> | reason | until`, kind ∈ effect/reader/reference/also/verb). Parsed by a new `scripts/doors/table-owners.ts` using kit's `allowanceLines` grammar.
- Expected list: the 57 findings as a kit allowlist `scripts/conformance/permission-owners-allowlist.txt`, each `until PC1` (INC form), stale-fails so PC1 empties it.
- `door-permissions-allowlist.txt`: the DEC-530 section-gate exemption is retired (sections type no slug); lines only removed.

## old-file-readers
`rg -n "\.permission\b" src`: admin.tsx:108, use-admin-sections.ts:15, guide-next.ts:60, nav-layer.ts:19, rail-items.ts:88, locations-overview.tsx:113, sections.test.ts:26, guide-next.test.ts:12. `useNavAlerts` reads `alert`, not permission — unchanged. Page gates: admin.tsx deep-link guard; route-acts (`mayOpenPage`) already doors.

## second-readers
`src/config/panels.ts` derives panel items from sections (via nav-layer/rail-items requiredPermission) for app-rail, breadcrumbs, panel-tabs, panel-header, use-switch-panel. They receive the derived slug; unchanged shape.

## chunk-graph
Risk: sections.ts is reached from `src/config/panels.ts` → shell → entry. Importing the 14.8 kB map there would grow every page. Plan: sections.ts holds only the door name (a type-only import); the slug is resolved where it is read (`use-admin-sections`, admin.tsx, rail-items/nav-layer through `permissionOf`). If rail-items/nav-layer sit in the entry, the build adds a generated slim map of the 16 section doors (`section-door-permissions.generated.ts`, from the same generator) instead. Budget measured after build; any NEAR named.

## environments
Admin menu at 360/768/1280 for super admin, admin role, a one-section custom role, member: by unit tests on `use-admin-sections` with each permission set; menu identical by construction (equal slugs). Browser walk is Cursor's/CI's.

## premises
- "Generator from manifest.txt": correct.
- Point 5: `door-permissions.ts` does not read tests; extended to tests and drops the DEC-530 kind exemption.
- OPEN answered: yes for written tables, from the migrations' last bodies, except dynamic SQL (`EXECUTE format(...)`) — named as findings needing an effect line.
- `sections.ts:21` and 16 typed sections: confirmed.

## callee-codes
not applicable — no door changes.
## whole-app-calls
none new.
## findings
- Server code types permissions (`src/server/imports/registry.ts`, `route.ts:172`) — the same concern on the server side; NEVER-listed, reported K2.
- Three sections share `categories:view` and two `services:view`; each must pick a distinct read door or share one — named in the build.
## gate-reach
Menu and every page's visibility per role: unchanged (slug equality test per section).
## user-cases
Each of 16 sections shown/hidden for super admin, admin, one-section role, member → `sections.test.ts` / `use-admin-sections` test rows (ids grep-checked free at build).
## queued
Hits only in `cursor-bundle-c2a.report.md` (INC-1387, permission-join bodies) and roadmap.md:657 ("borrowed-profile"); none queues this work.

## Strings / conflicts / questions
- No new string key.
- Conflict: Knowledge ROLE forbids `scripts/**` outside `scripts/conformance/**`; the register and its parser placed in `scripts/doors/` would need ruling — alternative: both under `scripts/conformance/`. Which?
- Question: which read door per section (supervisor supplies, or I propose from the manifest)?
