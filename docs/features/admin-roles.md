# Feature: Roles & Permissions console (Phase U2)

The staff surface over the RBAC core built in Phase R. Nothing here is an
authorization decision: every read and write is a definer RPC that re-checks
`has_permission(auth.uid(), 'roles', …)` and, for mutations,
`require_step_up_if_needed('roles', …)` (INC-081's two-condition law).

## Migration

`supabase/migrations/20260822050500_29f67c37-19c5-4d52-a69e-a0fdfd6ef608.sql`
(self-marking, version `20260822050500`).

**Seeds**

- `roles:view` → `admin` (the U1 handed-forward item).
- `requires_step_up = true` on `roles:create` (assign/update/delete already true).
- DEC-016 registration, granted to NO role: `profiles:create`, `profiles:delete`,
  and the new resource `impersonation` with action `use` — all three
  `requires_step_up = true`. Flows ship at Ops/U3; the super-admin short-circuit
  applies.

**RPCs** (all `SECURITY DEFINER`, `REVOKE ALL FROM PUBLIC, anon`,
`GRANT EXECUTE TO authenticated`)

| Function                       | Gate                     | Audit                    |
| ------------------------------ | ------------------------ | ------------------------ |
| `admin_list_roles_detailed()`  | `roles:view`             | —                        |
| `admin_get_role(id)`           | `roles:view`             | —                        |
| `admin_create_role(…)`         | `roles:create` + step-up | `role.create`            |
| `admin_update_role(…)`         | `roles:update` + step-up | `role.update` (old→new)  |
| `admin_delete_role(id)`        | `roles:delete` + step-up | `role.delete`            |
| `admin_set_role_permission(…)` | `roles:update` + step-up | `role.permission_change` |

The RPCs refuse BEFORE the R1 triggers (`roles_system_lock`,
`role_permissions_core_lock`) would raise their own — since F1-2 with codes
(`systemRole`, `hasDependents`, `corePermission`; below). The triggers remain
the authority — the doors' refusals never weaken them.

**Proofs P1–P8** ran inside the migration with dynamically looked-up principals
(INC-064) and a scratch role that is cleaned up: base user denied; admin lists;
create at aal1 refused; create at simulated aal2 succeeds + audits; system role
update refused; system role permission change refused; delete-with-members
refused then delete-after-revoke succeeds; the three DEC-016 permissions exist
with `requires_step_up = true` and zero role grants.

## Client

| File                                             | Role                                               |
| ------------------------------------------------ | -------------------------------------------------- |
| `src/features/admin/roles/roles-service.ts`      | RPC seam + `ROLE_REFUSALS` words for `readRefusal` |
| `src/features/admin/roles/use-admin-roles.ts`    | Query/mutation hooks under `AUTH_DERIVED_ROOT`     |
| `src/features/admin/roles/roles-list.tsx`        | DataTable list + create-role FormSection           |
| `src/features/admin/roles/role-detail.tsx`       | Meta, members, danger zone                         |
| `src/features/admin/roles/permission-matrix.tsx` | Matrix grouped by resource with the locks          |
| `src/routes/admin.roles.tsx`                     | Section index                                      |
| `src/routes/admin.roles_.$roleId.tsx`            | Detail route (flat `_` convention)                 |
| `src/components/shell/breadcrumbs.tsx`           | `Roles & Permissions > <display name>` 4th segment |

Locks in the UI mirror the server: a system role replaces every control with a
locked state; a granted `is_core` row is locked individually. Deletion is
double-guarded — disabled while `member_count > 0`, and otherwise armed only by
typing the role key (a destructive structural action; the U0k one-click ruling
covered non-destructive sign-out).

Mutation principals today: only `super_admin` holds `roles:create/update/delete`
(the U2 seed granted `admin` `roles:view` alone), so an `admin` sees a read-only
console until an operator grants more.

## E2E

`e2e/admin-roles.spec.ts` — RP-1 gating (moderator refused, admin reads,
signed-out deep link redirects); RP-2 create through step-up; RP-3 grant/revoke
persisted across reload; RP-4 system lock in UI and RPC; RP-5 delete guards +
typed confirm; RP-6 revocation path (factor unenrolled → the RPC refuses);
RP-7 DEC-016 rows render as grantable when live and not when planned; RP-8 Amharic sweep + no horizontal
overflow at every viewport.

## Members link and filter state (U2a)

The Members card links to `/admin/users?role=<role key>` and the users list's
role filter is URL-derived (INC-073 law: the URL is the single source of truth),
so a deep link and an in-page change are the same state. The users list's SEARCH
and STATUS filters remain component state — moving them to search params is
queued as a follow-up.

## Open product question (operator-raised, U2a)

Should the matrix restrict WHICH permissions are grantable to a custom role (an
assignable-scope flag on `permissions`)? Today every registered permission is
offered to a custom role, gated only by step-up and the `is_core` / system locks.
Future hardening; not decided.

## Assignable scope (U2b, DEC-017)

The open question above is answered: `public.permissions` now carries
`assignable boolean NOT NULL DEFAULT true`. `false` means the permission is an
escalation vector reserved for system roles, and
`admin_set_role_permission` refuses to GRANT it to a non-system role
(`permissionReserved` since F1-2). REVOKING an existing
non-assignable grant stays allowed — the cleanup path.

Reserved set (18 rows, read-back asserted in the migration):
`roles:create/update/delete/assign/manage`, all `user_roles:*`, all
`permissions:*`, `impersonation:use`, `profiles:create`, `profiles:delete`.
`roles:view` stays assignable — a read-only console is a legitimate grant.

`admin_get_role` was re-declared (return type change ⇒ DROP + CREATE, grants
restated) and each matrix row now carries `assignable` plus `user_baseline`,
the latter derived LIVE from the base `user` role's grants (today:
`account_panel:access` alone) rather than from a stored copy.

Matrix UI:

| Row state                           | Control                                                     |
| ----------------------------------- | ----------------------------------------------------------- |
| `assignable = false`                | locked + `admin.roles.perm.notAssignable`                   |
| `user_baseline` and not granted     | locked + badge `admin.roles.perm.baselineBadge`             |
| `user_baseline` and ALREADY granted | badge, but the Revoke control stays (no un-cleanable grant) |
| system role                         | unchanged — fully locked                                    |

Law: any migration registering a new resource or action ships its `admin.roles.perm.*`
keys (EN+AM) in the same landing — the i18n coverage guard enforces this.

Migration `supabase/migrations/20260822065530_de8f85bd-e66b-4231-8c76-e7c2e7cfc40f.sql`
(self-marking, version `20260822065530`). Proofs P1 (reserved grant refused),
P2 (assignable grant succeeds), P3 (system-role refusal unchanged and still
trigger-authoritative), P4 (`user_baseline` true for the base grant, false for
`admin_panel:access`), P5 (revoke of a pre-existing non-assignable grant
permitted), plus read-backs on the reserved count and both functions' grants.

E2E: `RP-11` (locked row + RPC refusal + Amharic note) and `RP-12` (baseline
badge without a toggle; an ordinary row still toggles).

## Bundle 11, group 2, turn G2a — the Roles list on the agreed blocks (D118, D128, D132)

- **The header** (`TableActions`, `role-header`): the page's heading, "Roles & Permissions", and Create role (`role-create-open`, `roles:create`) as its one action — it opens the create form under the header and closes it again (the old card that held only the button is gone); the page's line (`role-subtitle`) under it.
- **The toolbar** (`role-toolbar`): Columns only (`role-columns`; the key locked) — a short roster, so no search and no filter.
- **One card per role below lg**: the key, the display name under it, Members and Permissions as facts, the kind pill (System or Custom) at the end.
- **The row's three-dots** (`role-actions-<name>`): View members (`-more-members`) opens the Users list with the role chosen (INC-073). The whole row opens the role's page, where its permissions are changed and a custom role is deleted (RP-9).
- Tests: RP-16 (new — the heading and the line, Create role opening and closing the form, the locked key, View members); RP-10 reads the chosen role from the Users list's pill and chip, and the count from the footer's range.
- **G2b:** the cards give way to the table at md (768 px), like the Users list (the twin helpers `roleRow` and `userRow` read the cards below 768 px); "below lg" above reads "below md".
- **G3a (the operator's walk):** the footer — the range, rows per page (kept under `ethio.admin.roles.pageSize`) and the pages (`role-pagination`). RP-16 reads it.
- **G3b (G3a's red, G28):** the toolbar holds a search before Columns (`role-search`: the role's key or display name; a search that matches nothing says so, `admin.roles.noMatch`). The roster is paged since G3a and other tests' scratch roles crowd its first page, so the tests find a role by the search, never by its position (RP-2, RP-16, and the absence checks of RP-5 and RP-9, which first show "No role matches this search.").

## The row's menu opens the role (bundle 11 turn C4; D142, the operator's walk of C2, 2026-10-12)

The roles table's three-dots menu holds Open first (`role-actions-<name>-more-open`, the role's page — as the row itself opens it), then View members. The agreed tables' check gains T9: a row that opens its own page and carries a three-dots menu offers Open in it (scripts/admin-tables.ts; TBL-1). RP-16 reads the menu's order and opens the role through it.

## The role doors on the door mechanism (Foundations 1, turn F1-2; DEC-333)

The four role doors (`admin_create_role`, `admin_update_role`, `admin_delete_role`, `admin_set_role_permission`) and the two assignment doors (`assign_role`, `revoke_role`) call `door_context('staff', roles:<action>, …)` first — the permission, then step-up, then the dial `staff_config` — and take the shell: a refusal is `door_refuse(code[, detail])`, answered as `{ ok:false, code:'P0D01', message:'code[:detail]' }` with its 4xx, and counted (the dial and `door_refusals`). Each returns jsonb: `{ ok:true }`, and `admin_create_role` `{ ok:true, id }`. `assign_role` is scoped by its country argument (match); the rest are global. Migrations `20261114070400_7102c888` (assignment, mark `20261114090000`) and `20261114070500_49f4b94e` (definition, mark `20261114090100`); the readers `admin_list_roles_detailed` and `admin_get_role` take `door_context`'s staff-reader form in `20261114070800_d66e79e1` (mark `20261114090400`).

The codes, by door: create — `nameRequired`, `badSlug`, `duplicateKey:name`; update — `unknownRole`, `systemRole`; delete — `unknownRole`, `systemRole`, `hasDependents`; permission — `unknownRole`, `systemRole`, `unknownPermission`, `permissionReserved`, `corePermission`; assign and revoke — `unknownRole`, `roleReserved:<role>`; assign also, since F1-7b, `badCountryCode` (a scope that is not two letters) and `unknownUser` (no account holds the person), both before its insert (INC-1156).

The client: `roles-service.ts` hands `ROLE_REFUSALS` (the codes' words, and the step-up sentence — step-up stays P0009) to `readRefusal` through `roleRefusalKey(error, fallback)`; a code without words (`unknownRole`, `unknownPermission`, `roleReserved`, `rateLimited`) reads as the screen's generic; a cancelled step-up says nothing. `roleErrorKey` and its CF-FORM-3 allowlist line are gone. `createRole` reads `{ ok, id }` through a shape guard (`createdRoleId`). Unit tests: `roles-service.test.ts`. E2E: RP-4 (`systemRole`), RP-5 (`hasDependents`), RP-11 (`permissionReserved`) read the code.

## The life of a permission (cursor bundle C10, Part B; DEC-538 C5, INC-1419)

Every row of `public.permissions` has a `status`: `planned` (no door asks it yet), `live` (a door asks it) or `retired` (asked once, now gone). Only a live row may be held by a role or offered by the role editor. A row is never deleted or renamed. Migration `supabase/migrations/20261201104800_bc5b236c-be5a-4c71-80de-4a477010b589.sql` (mark `20261201120000`).

**The states.** `status text NOT NULL DEFAULT 'planned'`, check `permissions_status_words` (the three words). `assignable`'s default is now `false`: a row a later migration inserts is born planned and locked, and must be set `live` (and, if offered to custom roles, `assignable = true`) in the same migration that grants it. The check `permissions_planned_not_assignable` holds `status = 'live' OR assignable = false`: a row that is not live is never assignable.

**The triggers** (born closed: `REVOKE ALL … FROM PUBLIC, anon, authenticated`, `SET search_path = public`).

- `role_permissions_live_only` (before insert, and before update of `permission_id` on `role_permissions`): a role holds only a live row — `a role holds only a live permission`.
- `permissions_state_guard` (before update or delete on `permissions`): a row is never deleted (`a permission is never deleted`; a resource with permissions cannot be deleted either, the cascade is refused); it keeps its id, resource and action; a retired row never returns to planned; a row a role still holds cannot leave live (`a permission a role holds stays live` — revoke the grants first).

**The lints.** `security_lints()` answers nine counts: the six before, then three errors — `permission_held_not_live` (a role holds a row whose status is not live), `custom_role_holds_reserved` (a role whose `is_system` is false holds a row that is not assignable: DEC-017's rule, which had no check) and `member_role_overreach` (the member role, named `user`, holds anything but `account_panel:access`). Each must stay 0.

**The eighteen planned rows** (read on ethio-prod: 61 rows, every other one live): `audit_logs:export`, `countries:delete`, `listings:create`, `listings:update`, `listings:delete`, `profiles:create`, `profiles:delete`, `permissions:create`, `permissions:delete`, `permissions:update`, `permissions:view`, `user_roles:create`, `user_roles:delete`, `user_roles:update`, `user_roles:view`, and the three rows the door moves wire next: `categories:delete`, `locations:delete`, `countries:create`. All eighteen are `assignable = false`; the role editor shows each as the reserved lock (`role-permission-reserved-<slug>`), never a switch. The migration first removed every role's grant of them, each with the `role.permission_change` audit row the role editor's own revocation writes (`granted: false`; no caller, so a null actor): on ethio-prod the admin role's `listings:create`, `listings:update` and `user_roles:view` (the last was reserved: INC-1419).

**Moving a row's state.** `planned → live` when a door asks it (the same migration seeds the grants); `live → retired` once no role holds it (revoke through `admin_set_role_permission`, then update the row); never back to planned from retired. A new permission's migration inserts the row (`resource_id, action`, born planned), then sets `status = 'live'`, `assignable` and `requires_step_up`, then grants.

## Every staff door asks its own resource's permission (cursor bundle C10, Part C; DEC-538 C1 to C4, C7 to C9; INC-1418, INC-1431)

Six migrations, `20261201144200_401f8781-11f4-4b42-8cb6-b3b19ed7cc74.sql` (file A, mark `20261201160000`) to `20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql` (file F, mark `20261201160500`), move every staff door that borrowed a neighbour's permission onto the permission of the resource that owns what it writes or answers. The rows follow Part B's life of a permission: each is inserted born planned, then set live, assignable and with its step in the same file that seeds the grants.

**The five resources.** `operations` (the scheduled jobs and the pause switches: `view`, `pause`, `resume`), `markets` (`update`), `languages` (`create`, `update`, `delete`), `attributes` (`view`, `create`, `update`, `delete`, `restructure`, `import`) and `name_checks` (`view`, `review`): fifteen new rows, each with its `admin.roles.perm.*` words in `en-admin.ts` and `am-admin.ts`.

**The three rows made live.** `categories:delete`, `locations:delete` and `countries:create` were left planned by Part B; a door now asks each, so file A sets them live, assignable, with their steps.

**The copies.** Every role that held a row's source permission receives the new row (`operations:view` from `services:view`, `operations:pause` and `operations:resume` from `services:manage`, `markets:update` and `countries:create` from `countries:update`, `languages:*` from `translations:manage`, the attributes rows from the categories rows they used to ride on, `name_checks:view` from `listings:view`, `name_checks:review` from `profiles:update`, `categories:delete` from `categories:restructure`, `locations:delete` from `locations:restructure`). Each copy writes the role editor's own audit row (`role.permission_change`, `granted: true`, with `copied_from`), and the file reads the rows back. No role loses a permission here; the old rows stay held where they were.

**The add-or-edit form.** A door that adds a row and changes a row (`admin_upsert_location`, `admin_upsert_attribute`, `admin_upsert_language`, `admin_upsert_country`) asks `create` for a new row and `update` for an existing one: two staff `door_context` calls in its body, the first `create`, every other `update`, and one manifest cell `<resource>:create+update`. A holder of `update` alone passes for the existing row and is refused for a new one; a holder of `create` alone, the reverse. The browser reads the second permission with `mayCall({ door, act: "update" })`.

**The category delete core.** `admin_delete_category_core` asks `categories:delete` (INC-1431), so the category imports that share it no longer lean on `categories:restructure` for a delete.

**The proof.** File F's last block calls every moved staff door as a scratch caller whose role holds only the old permission (refused with `permissionDenied`) and as one whose role holds only the new one (passes the gate), and compares the step: a staff door's new row asks at least the step its old row asked. A reader's step is not compared (`base_languages` asked `legal:edit` and now asks `legal:view`, the cheaper read). The attributes export route asks `attributes:view`, and the attributes import family `attributes:import`. `catalog_find_rebuild()` is closed to browser roles (see catalog-finder.md).

Tests: PM-1, PM-2, PM-3 (`e2e/permissions-move.spec.ts`); AT-14, AT-16, AT-23, AT-34 (the attributes screens' scratch roles hold `attributes:view`); LGA-22; SC-15.
