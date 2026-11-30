MIGRATION — cursor-bundle-c4 part A: the menus' permission list reads the role cores (INC-1387)
DONE: part A (steps 0 and 2)
LEFT: parts C, B, D, E (steps 3 to 9)
CI: base dev 49e97980e — `Conclusion: SUCCESS` (run 46386220122; lanes skipped, the code tree proven by run 46383099754); read from `origin/ci-evidence` `docs/tracking/ci-status.md` at the start of the turn. The pull request's own run has not started (this push opens it as a draft).
FILES:
docs/features/ci-guards.md
docs/features/doors.md
docs/governance/briefs/cursor-bundle-c4.md
roadmap.md
scripts/conformance/door-rows-allowlist.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/judge.ts
supabase/migrations/20261130095700_b1f63b3d-c700-4c4b-9131-a74ab7870380.sql

The brief: `docs/governance/briefs/cursor-bundle-c4.md`, sha256 7e32123eecdbc47c6238fc2fef7f981bda23679e796ddf40d2d5b0170b19fccb (equal to `expected.txt` and to the carrier's line). Roadmap line 3 names it.

## The migration

File: `supabase/migrations/20261130095700_b1f63b3d-c700-4c4b-9131-a74ab7870380.sql`
sha256: 3122ab768befd9c1942c41174f37805bd46b1fa67426e875110d2edafcd3405d
Declared mark: `20261130120000` (the commit hour 10 UTC rounded up to 11, plus one hour; the ledger's newest mark in the repository is `20261130070100`).
Redeclares WHOLE: `public.get_my_permissions()` (from its live declaration, `20261106051800_f3b8d2a1…` part 2).
Creates nothing; the header (plpgsql, STABLE, SECURITY DEFINER, `search_path=public`), the result `TABLE(permission text)` and the grants (REVOKE FROM PUBLIC, anon; EXECUTE to authenticated; ALL to service_role) are restated.

The change, and only it: the two SELECTs of the old grant walk (a super admin's every permission; the caller's roles' grants through `get_role_hierarchy`) become one SELECT over `permissions` joined to `resources` that keeps each row for which `has_permission_core(v_ctx.uid, res.name, p.action)` is true. The `door_context('reader')` line and the declaration are byte for byte as before.

md5 (`md5(replace(prosrc, chr(13), ''))`): before `d0566a3cbb2d1a173c48bcff3078ec53` (the supervisor's value on ethio-prod; I recomputed the same value from the landed file's body — equal); after `47106379a778b25e5893a1a742647c6d`. The file pre-checks the first and its proof checks the second.

Proofs it carries (one `DO` block on scratch rows under a sentinel rollback, `e2e-mig-c4a-` keyed; two `DO` blocks before it: the pre-check and the shape capture):
- pre-check: mark `20261130070100` applied, `has_permission_core` present, the live md5 equal to the value above;
- (a) the header, shape and ACL equal to the ones captured before the redeclaration; SECURITY DEFINER, STABLE, `search_path=public`; result `TABLE(permission text)`; no PUBLIC or anon grant; authenticated and service_role execute; the new md5; the body names `has_permission_core` and none of `user_roles`, `role_permissions`, `get_role_hierarchy`;
- (b) a scratch user holding a child role (its own grant `update`) whose parent role holds `view` is answered both and not `delete` (a grant of a third role); the answer equals the old walk's result for that user (an inline copy of the old join, scratch-keyed); a second scratch user holding only the third role is answered `delete` and neither of the first user's; again equal to the old walk;
- (c) a deactivated caller → `accountDeactivated`, no caller → `notSignedIn` (both through `door_context`'s refusal; SQLSTATE `P0D01` or `PGRST` as 7a's proofs read it), and no `rate_limits` row for any scratch user.

Guard lines (`bash scripts/check-migrations.sh`, exit 0): "Self-marking guard OK (floor 20260817054246)." "Real-row proof guard OK (floor 20261007000000)." "Spanning-literal guard OK (floor 20261109000000)." "Migration guard OK."

pre-stop scan: 7 of 7, b1f63b3d (1: the redeclaration reads no seed; 2: every scratch key matches its column — `resources.name`, `roles.name` as in the F1-1 proof; 3: no typed literal into a typed parameter; 4: no expectation from a real row — the old-walk comparison is scratch-keyed to the scratch users; 5: one random draw per name, derived; 6: the pre-check reads the live md5 and the previous mark; 7: the carrier law — md5 compares only, no compared literal spans a line break).

`bun run db:proof --fresh` on the final tree: `db:proof PASS — applied 579/579, CLI 2.120.0, cold, 59 s` and `db:proof PASS (production-shaped) — applied 579/579, the turn's 1 file(s) applied after the reference rows were planted, CLI 2.120.0, cold, 60 s`.

Apply pairing line:
apply b1f63b3d → expect mark 20261130120000

## The rest of Part A

- Judge: `scripts/doors/judge.ts` `joinsGrantsItself` now fires on a body that names both `user_roles` and `role_permissions` AND reads them for a person (it names `get_role_hierarchy`, `user_id` or `auth.uid()`, or ties one table's `role_id` to the other's). A role editor's read of one role's own rows (a `role_id` match, no caller) does not fire.
- Tests: DOORS-25 (a role editor's two reads: the member and grant counts of one role; the delete's member check and own-grant delete — no finding) and DOORS-26 (the old `get_my_permissions` walk, a hierarchy walk alone, a person named on the role table — each fires; the role core call — no finding). DOORS-24 is unchanged and green. Red-first: with the judge restored to `HEAD`'s text, DOORS-25 FAILS (`expected [ 'e2e_planted_owner(uuid)' ] to deeply equal []`) and green after. DOORS-26 passes on both the old and the new judge: it is a positive control for the narrowing, not a red-first test (the brief says both are red on today's judge; only DOORS-25 can be).
- Allowlist: the four `permission-join-off-core` lines (50 to 53) left `scripts/doors/check-doors-allowlist.txt`; its two comment lines (48, 49) are untouched, as the brief says.
- Door tree: `bunx vitest run scripts/doors` green (DOORS-4 reconciles the tree with the new file in it).
- Docs: `docs/features/doors.md` (the rule's paragraph) and `docs/features/ci-guards.md` (DOORS-25, DOORS-26).

## Census items (Part A) the brief asks for

- consumers — `get_my_permissions` callers (`rg -n "get_my_permissions" src e2e scripts`, non-SQL): `src/features/permissions/service.ts:15` (the one reader, `rpc("get_my_permissions")`), `src/lib/supabase-door.test.ts` (reads the call's shape), `e2e/rbac.spec.ts:21` and `e2e/admin-audit.spec.ts:422` (count/observe the request), `src/test/failure-crawl.test.ts` and `scripts/conformance/failure-crawl-allowlist.txt:34,61` (the shell's read in the failure crawl), `scripts/doors/manifest.txt:183` (signed-in-reader, no permission cell — unchanged), `scripts/public-surface-allowlist.txt:180` (restated grant, unchanged), `src/lib/door-codes.generated.ts:587` and `src/integrations/supabase/types.ts:6221` (generated; the function's name, arguments and return shape are unchanged, so neither moves). Bodies the narrowed rule reads: every browser-callable body naming both role tables — `admin_delete_role`, `admin_get_role`, `admin_list_roles_detailed` (clean now) and the old `get_my_permissions` (gone from the last declaration).
- OPEN, the role core: `has_permission_core(uuid,text,text)` (`20261125151400_ecbd4912…`) is the one core whose answer is a person's granted permission: it is a boolean per (person, resource, action), so the list is the set of permission rows it answers true for. `has_permission_scoped_core` answers a scope, not the list; `staff_session_holds` is the staff-session rule, not a grant. Decided: `has_permission_core`.
- callee-codes — `has_permission_core` is `LANGUAGE sql` and raises nothing: it answers true or false (false for a deactivated person, for another person asked by a non-super-admin authenticated caller — not the case here, the argument is the caller's own uid — and true for a super admin). `get_my_permissions` therefore adds no refusal; the two it has (`notSignedIn`, `accountDeactivated`) still come from `door_context('reader')` and are proven in (c).
- answer keys — unchanged (`permission` text, one row per `resource:action`), so no reader changes.
- gate-reach — `get_my_permissions()` stays a signed-in reader with no permission cell; no gate changes.

## Decide-and-name, and one mechanical edit a standing guard demanded (S618)

- `scripts/conformance/door-rows-allowlist.txt`: one line, `get_my_permissions | delegates: has_permission_core compares p_user_id with auth.uid(); the door asks it for the gate's v_ctx.uid (cursor bundle C4, INC-1387) | DEC-471`. CF-DOOR-ROWS-1 (CFDR-1) refused the new declaration: the old body compared `ur.user_id` with the caller, the new one hands the caller's id to the core, which does the comparison (the class `has_permission` already stands under). Red before the line, green after.
- The role core named above; the mark's value as above.

## Limits

- The proofs ran only on the local stack so far; the staging apply is their first run on a shared database (the brief's limit).
- No scratch proof reads the super-admin branch: making a scratch super admin needs the real `super_admin` role row, which a proof never edits or assigns. The branch is the core's own (`is_super_admin` first, then true), the same call the old body made as `is_super_admin(v_ctx.uid)`.
- The new body calls the core once per permission row (the old one ran one join). On the throwaway stack it is not measured; the permission table is small and `has_permission_core` is STABLE, but the cost on ethio-prod's row count is unread. If the supervisor reads it slow on staging, the walk can be restricted to the rows the caller's roles name without leaving the core — I did not do it, to keep the body one SELECT.
- Part A's pull request is a draft; the preflight job will say "STAGING BEHIND: apply b1f63b3d" until the supervisor applies the file (expected).
- Parts C, B, D and E are not started, as the brief orders (step 3 follows the supervisor's `continue`). Step 1's census for those parts, the browser check, `bun run checks`, `check-go` and the self-review are not yet run; they belong to the end of the turn.
