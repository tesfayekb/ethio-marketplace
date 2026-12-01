-- Cursor bundle C10, Part B (PC1a) — THE LIFE OF A PERMISSION (DEC-538 C5, INC-1419; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-1.md; design v2 §3). Every permission row gets a state — planned, live or
-- retired — and only a live row may be held by a role or offered by the role editor. A row is never deleted or renamed.
--   1. public.permissions gains `status text NOT NULL DEFAULT 'planned'` (a check on the three words) and `assignable`'s default
--      becomes false, so a row a later migration inserts is born planned and locked: it must be set live to be held.
--   2. Every role's grant of the eighteen rows leaves first — on ethio-prod the admin role's listings:create, listings:update and user_roles:view (the
--      last is reserved: INC-1419); a replayed stack also has the moderator role's listings:update — each with the audit row the role editor's own revocation writes (admin_set_role_permission's
--      log_audit('role.permission_change', 'roles', <role id>, {role, permission, granted:false}); no caller in a migration, so
--      its actor is null).
--   3. Every row becomes live except eighteen, which stay planned and become assignable = false (read-only census: no role holds
--      one once step 2 has run; the step refuses to go on if one does).
--   4. Two triggers, born closed: role_permissions_live_only (before insert, and before update of permission_id: a role holds
--      only a live row) and permissions_state_guard (before update or delete: a row is never deleted; keeps its id, resource and
--      action; a retired row never returns to planned; a row a role still holds cannot leave live).
--   5. The check constraint last of the table's changes: status = 'live' OR assignable = false.
--   6. security_lints() redeclared WHOLE from 20261125152000 :121 (live md5 99928a6398666ba86bea2593d1f4607f, volatility s, SECURITY
--      DEFINER, search_path public, pg_catalog), byte for byte but for three new errors after the sixth: permission_held_not_live,
--      custom_role_holds_reserved (DEC-017's rule, which had no check) and member_role_overreach.
-- No door body, manifest line or screen changes: the role editor already shows a row that is not assignable as reserved and
-- admin_set_role_permission refuses to grant it (permissionReserved). Proofs on scratch rows only (a scratch resource, scratch
-- permissions, a scratch role and user) under a sentinel rollback; the real rows are only read. No e2e-areas line: every spec that
-- grants a scratch role reads permissions, so every area is selected. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
DECLARE
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261130180000') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: the mark 20261130180000 (the previous file) must be applied first';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5
    FROM pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure;
  IF v_md5 IS DISTINCT FROM '99928a6398666ba86bea2593d1f4607f' THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: the live public.security_lints() is not the body this file was built from (%)', v_md5;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'permissions' AND column_name = 'status') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: public.permissions already has a status column';
  END IF;
  IF (SELECT pg_get_expr(d.adbin, d.adrelid) FROM pg_attrdef d JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
       WHERE d.adrelid = 'public.permissions'::regclass AND a.attname = 'assignable') IS DISTINCT FROM 'true' THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: public.permissions.assignable does not default to true';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.roles WHERE name = 'admin') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: the role admin is not there';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the state column and the default
ALTER TABLE public.permissions
  ADD COLUMN status text NOT NULL DEFAULT 'planned'
  CONSTRAINT permissions_status_words CHECK (status IN ('planned', 'live', 'retired'));
ALTER TABLE public.permissions ALTER COLUMN assignable SET DEFAULT false;
COMMENT ON COLUMN public.permissions.status IS
  'DEC-538: planned (no door asks it yet), live (a door asks it) or retired (asked once, now gone). Only a live row may be held by a role or offered by the role editor; a row is never deleted or renamed (permissions_state_guard).';
COMMENT ON COLUMN public.permissions.assignable IS
  'DEC-017: false = reserved to system roles (an escalation vector, or a planned row). Defaults to false: a row is born locked. A row that is not live is never assignable (permissions_planned_not_assignable).';

-- ------------------------------------------------------------ 2. every grant of the eighteen rows leaves, each with its audit row
-- The ruling's three (the admin role's listings:create, listings:update and user_roles:view) are what ethio-prod holds; a
-- replayed stack also has the moderator role's listings:update (seeded by 20260809010130 :452, never revoked by a landed
-- file), so the step takes EVERY role's grant of the eighteen rows — nothing asks them, so no authority changes — and
-- names each one in a notice. A grant that is not held is not audited (the door's own rule: nothing to audit).
DO $revoke$
DECLARE
  v_planned text[] := ARRAY[
    'audit_logs:export', 'countries:delete', 'listings:create', 'listings:update', 'listings:delete', 'profiles:create',
    'profiles:delete', 'permissions:create', 'permissions:delete', 'permissions:update', 'permissions:view',
    'user_roles:create', 'user_roles:delete', 'user_roles:update', 'user_roles:view',
    'categories:delete', 'locations:delete', 'countries:create'];
  v_grant   record;
  v_gone    integer;
  v_removed integer := 0;
  v_audit   integer;
  v_named   text := '';
BEGIN
  FOR v_grant IN
    SELECT rp.id, rp.role_id, ro.name AS role_name, res.name || ':' || p.action AS slug
      FROM public.role_permissions rp
      JOIN public.roles ro ON ro.id = rp.role_id
      JOIN public.permissions p ON p.id = rp.permission_id
      JOIN public.resources res ON res.id = p.resource_id
     WHERE res.name || ':' || p.action = ANY (v_planned)
     ORDER BY ro.name, res.name, p.action
  LOOP
    DELETE FROM public.role_permissions WHERE id = v_grant.id;
    GET DIAGNOSTICS v_gone = ROW_COUNT;
    IF v_gone = 1 THEN
      PERFORM public.log_audit('role.permission_change', 'roles', v_grant.role_id::text,
        jsonb_build_object('role', v_grant.role_name, 'permission', v_grant.slug, 'granted', false));
      v_removed := v_removed + 1;
      v_named := v_named || CASE WHEN v_named = '' THEN '' ELSE ', ' END || v_grant.role_name || ' ' || v_grant.slug;
    END IF;
  END LOOP;
  -- read back, each in its own statement: no grant of the eighteen remains, and one audit row per grant removed here
  IF EXISTS (SELECT 1 FROM public.role_permissions rp JOIN public.permissions p ON p.id = rp.permission_id
               JOIN public.resources res ON res.id = p.resource_id
              WHERE res.name || ':' || p.action = ANY (v_planned)) THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: a role still holds one of the eighteen rows';
  END IF;
  SELECT count(*) INTO v_audit FROM public.audit_log a
   WHERE a.action = 'role.permission_change' AND a.entity_type = 'roles' AND a.created_at >= now()
     AND (a.meta ->> 'granted')::boolean IS FALSE AND a.meta ->> 'permission' = ANY (v_planned);
  IF v_audit <> v_removed THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: % grant(s) removed but % audit row(s) written', v_removed, v_audit;
  END IF;
  RAISE NOTICE 'cursor-bundle-c10 part B: % grant(s) removed with their audit rows read back: %', v_removed, v_named;
END $revoke$;

-- ------------------------------------------------------------ 3. every row's state: live, but the eighteen
DO $data$
DECLARE
  v_planned text[] := ARRAY[
    'audit_logs:export', 'countries:delete', 'listings:create', 'listings:update', 'listings:delete', 'profiles:create',
    'profiles:delete', 'permissions:create', 'permissions:delete', 'permissions:update', 'permissions:view',
    'user_roles:create', 'user_roles:delete', 'user_roles:update', 'user_roles:view',
    'categories:delete', 'locations:delete', 'countries:create'];
  v_found   integer;
  v_planned_n integer;
  v_live_n  integer;
  v_total   integer;
  v_held    text;
BEGIN
  SELECT count(*) INTO v_found FROM public.permissions p JOIN public.resources res ON res.id = p.resource_id
   WHERE res.name || ':' || p.action = ANY (v_planned);
  IF v_found <> 18 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: % of the eighteen planned rows are there', v_found;
  END IF;
  UPDATE public.permissions p SET status = 'live'
    FROM public.resources res
   WHERE res.id = p.resource_id AND p.status <> 'live' AND NOT (res.name || ':' || p.action = ANY (v_planned));
  UPDATE public.permissions p SET assignable = false
    FROM public.resources res
   WHERE res.id = p.resource_id AND p.status = 'planned' AND p.assignable AND res.name || ':' || p.action = ANY (v_planned);
  SELECT count(*) INTO v_total FROM public.permissions;
  SELECT count(*) INTO v_planned_n FROM public.permissions p JOIN public.resources res ON res.id = p.resource_id
   WHERE p.status = 'planned' AND NOT p.assignable AND res.name || ':' || p.action = ANY (v_planned);
  SELECT count(*) INTO v_live_n FROM public.permissions p JOIN public.resources res ON res.id = p.resource_id
   WHERE p.status = 'live' AND NOT (res.name || ':' || p.action = ANY (v_planned));
  IF v_planned_n <> 18 OR v_live_n <> v_total - 18 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: % planned of 18, % live of % rows', v_planned_n, v_live_n, v_total - 18;
  END IF;
  -- the census the ruling read on ethio-prod, asserted: no role holds a planned row
  SELECT string_agg(ro.name || ' holds ' || res.name || ':' || p.action, ', ' ORDER BY ro.name, res.name, p.action) INTO v_held
    FROM public.role_permissions rp JOIN public.permissions p ON p.id = rp.permission_id JOIN public.roles ro ON ro.id = rp.role_id
    JOIN public.resources res ON res.id = p.resource_id
   WHERE p.status <> 'live';
  IF v_held IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B: a role holds a planned row (the census read none): %', v_held;
  END IF;
END $data$;

-- ------------------------------------------------------------ 4. the two triggers (born closed)
CREATE FUNCTION public.role_permissions_live_only()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.permissions p WHERE p.id = NEW.permission_id AND p.status = 'live') THEN
    RAISE EXCEPTION 'a role holds only a live permission';
  END IF;
  RETURN NEW;
END; $$;
COMMENT ON FUNCTION public.role_permissions_live_only() IS
  'DEC-538: before insert and before update of permission_id on role_permissions — a role holds only a permission whose status is live.';
REVOKE ALL ON FUNCTION public.role_permissions_live_only() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.role_permissions_live_only() TO service_role;
CREATE TRIGGER role_permissions_live_only
BEFORE INSERT OR UPDATE OF permission_id ON public.role_permissions
FOR EACH ROW EXECUTE FUNCTION public.role_permissions_live_only();

CREATE FUNCTION public.permissions_state_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'a permission is never deleted';
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.resource_id IS DISTINCT FROM OLD.resource_id OR NEW.action IS DISTINCT FROM OLD.action THEN
    RAISE EXCEPTION 'a permission keeps its resource and action';
  END IF;
  IF OLD.status = 'retired' AND NEW.status = 'planned' THEN
    RAISE EXCEPTION 'a retired permission never returns to planned';
  END IF;
  IF OLD.status = 'live' AND NEW.status <> 'live'
     AND EXISTS (SELECT 1 FROM public.role_permissions rp WHERE rp.permission_id = OLD.id) THEN
    RAISE EXCEPTION 'a permission a role holds stays live';
  END IF;
  RETURN NEW;
END; $$;
COMMENT ON FUNCTION public.permissions_state_guard() IS
  'DEC-538: before update or delete on permissions — a row is never deleted; keeps its id, resource and action; a retired row never returns to planned; a row a role still holds cannot leave live.';
REVOKE ALL ON FUNCTION public.permissions_state_guard() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.permissions_state_guard() TO service_role;
CREATE TRIGGER permissions_state_guard
BEFORE UPDATE OR DELETE ON public.permissions
FOR EACH ROW EXECUTE FUNCTION public.permissions_state_guard();

-- ------------------------------------------------------------ 5. the check constraint, last of the table's changes
ALTER TABLE public.permissions
  ADD CONSTRAINT permissions_planned_not_assignable CHECK (status = 'live' OR assignable = false);

-- ------------------------------------------------------------ 6. security_lints (whole from 20261125152000 :121, three errors added)
CREATE OR REPLACE FUNCTION public.security_lints()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_catalog'
AS $sl$
  SELECT jsonb_build_array(
    jsonb_build_object('name', 'rls_disabled_in_public', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity)),
    jsonb_build_object('name', 'security_definer_view', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = c.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_class'::regclass
        WHERE n.nspname = 'public' AND c.relkind = 'v' AND dep.objid IS NULL
          AND NOT (lower(COALESCE(c.reloptions::text, '{}'))::text[]
                   && ARRAY['security_invoker=1','security_invoker=true','security_invoker=yes','security_invoker=on']))),
    jsonb_build_object('name', 'function_executable_by_anon', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = p.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_proc'::regclass
        WHERE n.nspname = 'public' AND dep.objid IS NULL
          AND pg_catalog.has_function_privilege('anon', p.oid, 'EXECUTE'))),
    jsonb_build_object('name', 'function_search_path_mutable', 'level', 'WARN', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = p.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_proc'::regclass
        WHERE n.nspname = 'public' AND dep.objid IS NULL
          AND NOT EXISTS (SELECT 1 FROM unnest(COALESCE(p.proconfig, '{}')) cfg WHERE cfg LIKE 'search_path=%'))),
    jsonb_build_object('name', 'table_writable_by_client', 'level', 'WARN', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
          AND EXISTS (SELECT 1 FROM unnest(ARRAY['anon','authenticated']) r(role),
                                    unnest(ARRAY['INSERT','UPDATE','DELETE','TRUNCATE']) v(priv)
                       WHERE pg_catalog.has_table_privilege(r.role, c.oid, v.priv)
                          OR (v.priv IN ('INSERT','UPDATE')
                              AND pg_catalog.has_any_column_privilege(r.role, c.oid, v.priv))))),
    jsonb_build_object('name', 'impersonation_reach', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.roles ro
        WHERE ro.name <> 'super_admin'
          AND EXISTS (SELECT 1 FROM public.role_permissions rp
                        JOIN public.permissions p ON p.id = rp.permission_id
                        JOIN public.resources r ON r.id = p.resource_id
                       WHERE rp.role_id IN (SELECT public.get_role_hierarchy(ro.id))
                         AND r.name = 'impersonation' AND p.action = 'use'))),
    jsonb_build_object('name', 'permission_held_not_live', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.role_permissions rp
         JOIN public.permissions p ON p.id = rp.permission_id
        WHERE p.status <> 'live')),
    jsonb_build_object('name', 'custom_role_holds_reserved', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.role_permissions rp
         JOIN public.roles ro ON ro.id = rp.role_id
         JOIN public.permissions p ON p.id = rp.permission_id
        WHERE NOT ro.is_system AND NOT p.assignable)),
    jsonb_build_object('name', 'member_role_overreach', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.role_permissions rp
         JOIN public.roles ro ON ro.id = rp.role_id
         JOIN public.permissions p ON p.id = rp.permission_id
         JOIN public.resources r ON r.id = p.resource_id
        -- 'user' is the member role's name, the literal every landed body reads (20260809010130 :438, 20260822065530 :119);
        -- the SQL has no constant for it (rule 10 K4: recorded here).
        WHERE ro.name = 'user'
          AND NOT (r.name = 'account_panel' AND p.action = 'access')))
  );
$sl$;

REVOKE ALL ON FUNCTION public.security_lints() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.security_lints() TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, rolled back by the sentinel)
--   (a) catalog facts: the column, its default, the two constraints, the two triggers and their functions (header, closed to
--       browser roles, body md5), security_lints' header and body md5 (the new one), and the real rows' state (read only);
--   (b) a row is born planned and locked; a planned row cannot be granted by a direct insert, and the role editor's door
--       refuses it (permissionReserved); a planned row cannot be made assignable, a status outside the three words is refused;
--   (c) a row cannot be deleted or renamed (its resource, its action); a grant cannot be moved onto a planned row;
--   (d) planned to live, then it grants — by a direct insert and through the door (audited);
--   (e) a held row cannot leave live; once its grant is revoked through the door it can be retired; a retired row cannot
--       return to planned;
--   (f) the nine lints in order, the three new ones errors; each counts 1 on a planted fault and 0 after it is removed.
DO $proof$
DECLARE
  v_tag      text := 'e2e-mig-c10b-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_res_name text := 'e2e_mig_res_' || substr(v_tag, 14);
  v_res2_name text := 'e2e_mig_rs2_' || substr(v_tag, 14);
  v_staff    uuid := gen_random_uuid();
  v_sess     uuid := gen_random_uuid();
  v_role_s   uuid;
  v_role_c   uuid;
  v_member   uuid;
  v_res      uuid;
  v_res2     uuid;
  v_p_a      uuid;
  v_p_b      uuid;
  v_p_c      uuid;
  v_p_d      uuid;
  v_answer   jsonb;
  v_msg      text;
  v_cons     text;
  v_status   text;
  v_flag     boolean;
  v_count    integer;
  v_lint     text;
  v_lints    jsonb;
  v_names    text[] := ARRAY[
    'rls_disabled_in_public', 'security_definer_view', 'function_executable_by_anon', 'function_search_path_mutable',
    'table_writable_by_client', 'impersonation_reach', 'permission_held_not_live', 'custom_role_holds_reserved',
    'member_role_overreach'];
  v_pairs    text[][];
  v_fn       regprocedure;
  i          integer;
BEGIN
  -- (a) catalog facts
  IF (SELECT a.atttypid <> 'text'::regtype OR NOT a.attnotnull FROM pg_attribute a
       WHERE a.attrelid = 'public.permissions'::regclass AND a.attname = 'status')
     OR (SELECT pg_get_expr(d.adbin, d.adrelid) FROM pg_attrdef d JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
          WHERE d.adrelid = 'public.permissions'::regclass AND a.attname = 'status') IS DISTINCT FROM '''planned''::text'
     OR (SELECT pg_get_expr(d.adbin, d.adrelid) FROM pg_attrdef d JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
          WHERE d.adrelid = 'public.permissions'::regclass AND a.attname = 'assignable') IS DISTINCT FROM 'false' THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B proof (a): the status column or the assignable default differs';
  END IF;
  IF (SELECT count(*) FROM pg_constraint WHERE conrelid = 'public.permissions'::regclass AND contype = 'c'
         AND conname IN ('permissions_status_words', 'permissions_planned_not_assignable')) <> 2 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B proof (a): a check constraint of the table is missing';
  END IF;
  v_pairs := ARRAY[
    ['public.role_permissions_live_only()', '64127bc8e2317cec0c1e27cfcac76ad8', 'v', 't', '{search_path=public}'],
    ['public.permissions_state_guard()', '7f45c9d4dde8f70c1ea3e465fcf762a6', 'v', 't', '{search_path=public}'],
    ['public.security_lints()', 'f0e94187c34303e7a846775f129a42ab', 's', 't', '{"search_path=public, pg_catalog"}']];
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    v_fn := v_pairs[i][1]::regprocedure;
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) IS DISTINCT FROM v_pairs[i][2] OR p.provolatile::text <> v_pairs[i][3]
               OR p.prosecdef::text <> v_pairs[i][4]::boolean::text OR p.proconfig::text <> v_pairs[i][5]
          FROM pg_proc p WHERE p.oid = v_fn)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (a): %''s body, header or grants differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_trigger WHERE NOT tgisinternal AND tgname IN ('role_permissions_live_only', 'permissions_state_guard')) <> 2 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B proof (a): a trigger is missing';
  END IF;
  -- the real rows, read only: the eighteen are planned and locked, every other row is live
  SELECT count(*) INTO v_count FROM public.permissions WHERE status = 'planned' AND NOT assignable;
  IF v_count <> 18 OR EXISTS (SELECT 1 FROM public.permissions WHERE status NOT IN ('planned', 'live')) THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part B proof (a): % planned rows, or a retired row, on the real table', v_count;
  END IF;
  BEGIN
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    -- the staff role is a system role: its reserved role-definition rows are DEC-017's own, so lint 2 counts only the plant
    INSERT INTO public.roles (name, description, is_system) VALUES (v_tag || '-staff', v_tag, true) RETURNING id INTO v_role_s;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_s, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'roles' AND p.action IN ('create', 'update', 'delete');
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role_s) <> 3 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof: the three role-definition permissions are not all live';
    END IF;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-custom', v_tag) RETURNING id INTO v_role_c;
    INSERT INTO public.resources (name, description) VALUES (v_res_name, v_tag) RETURNING id INTO v_res;
    INSERT INTO public.resources (name, description) VALUES (v_res2_name, v_tag) RETURNING id INTO v_res2;
    -- four scratch permissions, each born by the defaults alone
    INSERT INTO public.permissions (resource_id, action) VALUES (v_res, 'view') RETURNING id INTO v_p_a;
    INSERT INTO public.permissions (resource_id, action) VALUES (v_res, 'edit') RETURNING id INTO v_p_b;
    INSERT INTO public.permissions (resource_id, action) VALUES (v_res, 'update') RETURNING id INTO v_p_c;
    INSERT INTO public.permissions (resource_id, action) VALUES (v_res, 'delete') RETURNING id INTO v_p_d;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role_s, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');

    -- (b) born planned and locked
    SELECT status, assignable INTO v_status, v_flag FROM public.permissions WHERE id = v_p_a;
    IF v_status IS DISTINCT FROM 'planned' OR v_flag IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): a row inserted by the defaults is % / %', v_status, v_flag;
    END IF;
    -- a direct grant of a planned row
    v_msg := NULL;
    BEGIN
      INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role_c, v_p_a);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a role holds only a live permission' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): the direct grant of a planned row answered %', v_msg;
    END IF;
    IF EXISTS (SELECT 1 FROM public.role_permissions WHERE role_id = v_role_c) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): the refused grant left a row';
    END IF;
    -- the role editor's door
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text, true);
    v_answer := public.admin_set_role_permission(v_role_c, v_p_a, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionReserved' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): the door answered % for a planned row', v_answer;
    END IF;
    IF EXISTS (SELECT 1 FROM public.role_permissions WHERE role_id = v_role_c) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): the refused door call left a row';
    END IF;
    -- a planned row cannot be made assignable; a status outside the three words is refused
    v_cons := NULL;
    BEGIN
      UPDATE public.permissions SET assignable = true WHERE id = v_p_a;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS v_cons = CONSTRAINT_NAME;
    END;
    IF v_cons IS DISTINCT FROM 'permissions_planned_not_assignable' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): a planned row made assignable answered %', v_cons;
    END IF;
    v_cons := NULL;
    BEGIN
      UPDATE public.permissions SET status = v_tag WHERE id = v_p_a;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS v_cons = CONSTRAINT_NAME;
    END;
    IF v_cons IS DISTINCT FROM 'permissions_status_words' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (b): a status outside the three words answered %', v_cons;
    END IF;

    -- (c) never deleted, never renamed
    v_msg := NULL;
    BEGIN
      DELETE FROM public.permissions WHERE id = v_p_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a permission is never deleted' OR NOT EXISTS (SELECT 1 FROM public.permissions WHERE id = v_p_a) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (c): the delete of a permission answered %', v_msg;
    END IF;
    v_msg := NULL;
    BEGIN
      UPDATE public.permissions SET action = 'create' WHERE id = v_p_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a permission keeps its resource and action' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (c): the rename of an action answered %', v_msg;
    END IF;
    v_msg := NULL;
    BEGIN
      UPDATE public.permissions SET resource_id = v_res2 WHERE id = v_p_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a permission keeps its resource and action' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (c): the move to another resource answered %', v_msg;
    END IF;
    IF (SELECT action || '/' || (resource_id = v_res)::text FROM public.permissions WHERE id = v_p_a) IS DISTINCT FROM 'view/true' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (c): a refused rename changed the row';
    END IF;

    -- (d) planned to live, then it grants: a direct insert (v_p_a) and the door (v_p_b)
    UPDATE public.permissions SET status = 'live', assignable = true WHERE id IN (v_p_a, v_p_b);
    SELECT count(*) INTO v_count FROM public.permissions WHERE id IN (v_p_a, v_p_b) AND status = 'live' AND assignable;
    IF v_count <> 2 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (d): % of the two rows became live and assignable', v_count;
    END IF;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role_c, v_p_a);
    IF NOT EXISTS (SELECT 1 FROM public.role_permissions WHERE role_id = v_role_c AND permission_id = v_p_a) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (d): the grant of a live row left no row';
    END IF;
    v_answer := public.admin_set_role_permission(v_role_c, v_p_b, true);
    IF (v_answer ->> 'ok')::boolean IS NOT TRUE THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (d): the door answered % for a live row', v_answer;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.role_permissions WHERE role_id = v_role_c AND permission_id = v_p_b AND NOT is_core)
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.actor_id = v_staff AND a.action = 'role.permission_change'
                        AND a.entity_id = v_role_c::text AND (a.meta ->> 'granted')::boolean) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (d): the door''s grant left no row or no audit row';
    END IF;

    -- (e) a held row cannot leave live; a grant cannot move onto a planned row
    v_msg := NULL;
    BEGIN
      UPDATE public.permissions SET status = 'retired', assignable = false WHERE id = v_p_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a permission a role holds stays live' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (e): retiring a held row answered %', v_msg;
    END IF;
    v_msg := NULL;
    BEGIN
      UPDATE public.role_permissions SET permission_id = v_p_c WHERE role_id = v_role_c AND permission_id = v_p_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a role holds only a live permission'
       OR NOT EXISTS (SELECT 1 FROM public.role_permissions WHERE role_id = v_role_c AND permission_id = v_p_a) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (e): moving a grant onto a planned row answered %', v_msg;
    END IF;
    -- the revoke through the door, then the row can be retired, then it cannot return to planned
    v_answer := public.admin_set_role_permission(v_role_c, v_p_a, false);
    IF (v_answer ->> 'ok')::boolean IS NOT TRUE
       OR EXISTS (SELECT 1 FROM public.role_permissions WHERE role_id = v_role_c AND permission_id = v_p_a) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (e): the door''s revoke answered %', v_answer;
    END IF;
    UPDATE public.permissions SET status = 'retired', assignable = false WHERE id = v_p_a;
    IF (SELECT status FROM public.permissions WHERE id = v_p_a) IS DISTINCT FROM 'retired' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (e): an unheld live row could not be retired';
    END IF;
    v_msg := NULL;
    BEGIN
      UPDATE public.permissions SET status = 'planned' WHERE id = v_p_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS DISTINCT FROM 'a retired permission never returns to planned' THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (e): a retired row back to planned answered %', v_msg;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (f) the lints: nine, in order, the three new ones errors; the real data counts 0 on each
    v_lints := public.security_lints();
    IF jsonb_array_length(v_lints) <> 9
       OR (SELECT array_agg(e ->> 'name' ORDER BY o) FROM jsonb_array_elements(v_lints) WITH ORDINALITY AS t(e, o)) IS DISTINCT FROM v_names
       OR (SELECT count(*) FROM jsonb_array_elements(v_lints) e WHERE e ->> 'level' = 'ERROR'
             AND e ->> 'name' IN ('permission_held_not_live', 'custom_role_holds_reserved', 'member_role_overreach')) <> 3 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): security_lints answered %', v_lints;
    END IF;
    FOREACH v_lint IN ARRAY v_names[7:9] LOOP
      SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = v_lint;
      IF v_count IS DISTINCT FROM 0 THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): the lint % counts % on the real data', v_lint, v_count;
      END IF;
    END LOOP;
    -- permission_held_not_live: a planned row held (the trigger is switched off for the plant, on in the same block)
    ALTER TABLE public.role_permissions DISABLE TRIGGER role_permissions_live_only;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role_c, v_p_c);
    ALTER TABLE public.role_permissions ENABLE TRIGGER role_permissions_live_only;
    SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'permission_held_not_live';
    IF v_count IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): permission_held_not_live counts % on a planted fault', v_count;
    END IF;
    DELETE FROM public.role_permissions WHERE role_id = v_role_c AND permission_id = v_p_c;
    SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'permission_held_not_live';
    IF v_count IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): permission_held_not_live counts % after the fault is removed', v_count;
    END IF;
    -- custom_role_holds_reserved: a live row that is not assignable, held by a custom role
    UPDATE public.permissions SET status = 'live' WHERE id = v_p_d;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role_c, v_p_d);
    SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'custom_role_holds_reserved';
    IF v_count IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): custom_role_holds_reserved counts % on a planted fault', v_count;
    END IF;
    DELETE FROM public.role_permissions WHERE role_id = v_role_c AND permission_id = v_p_d;
    SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'custom_role_holds_reserved';
    IF v_count IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): custom_role_holds_reserved counts % after the fault is removed', v_count;
    END IF;
    -- member_role_overreach: the scratch live row granted to the member role (one scratch grant row; no real row is written)
    SELECT id INTO v_member FROM public.roles WHERE name = 'user';
    IF v_member IS NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): the member role is not there';
    END IF;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_member, v_p_d);
    SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'member_role_overreach';
    IF v_count IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): member_role_overreach counts % on a planted fault', v_count;
    END IF;
    DELETE FROM public.role_permissions WHERE role_id = v_member AND permission_id = v_p_d;
    SELECT (e ->> 'count')::integer INTO v_count FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'member_role_overreach';
    IF v_count IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part B proof (f): member_role_overreach counts % after the fault is removed', v_count;
    END IF;

    RAISE EXCEPTION 'c10b-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c10b-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261201120000') ON CONFLICT DO NOTHING;
