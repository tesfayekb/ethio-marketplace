-- (no e2e-areas line: get_my_permissions is the menus' one permission read on every staff page, so every spec area is selected)

-- Cursor bundle C4, Part A — THE MENUS' PERMISSION LIST READS THE ROLE CORES (INC-1387; brief
-- docs/governance/briefs/cursor-bundle-c4.md). Whether a person holds a permission is decided in one place, the role
-- cores (has_permission_core, closed to browsers). get_my_permissions() walked the role hierarchy itself (a join of
-- user_roles to role_permissions through get_role_hierarchy), the cores' walk written a second time. It is redeclared
-- WHOLE from its live declaration (20261106051800 part 2; live md5 d0566a3cbb2d1a173c48bcff3078ec53 on ethio-prod, read
-- 30 Nov), byte for byte but for its grant walk: the two SELECTs (a super admin's every permission; the caller's roles'
-- grants through the hierarchy) become ONE SELECT over the permission rows that keeps each row the core says the caller
-- holds. A super admin holds every permission by the core's own super-admin branch; a deactivated account never reaches
-- the walk (door_context('reader') refuses it first, as before). Header (plpgsql, STABLE, SECURITY DEFINER, search_path
-- public), return shape (TABLE(permission text)) and grants are restated as they were. The answer's keys and every
-- caller's reading are unchanged. The new body's md5 (carriage returns stripped): 47106379a778b25e5893a1a742647c6d.
-- Proofs: the live md5 before and the new md5 after; the header, the shape and the ACL equal before and after; the new
-- body names the core and no role table and no hierarchy walk; on scratch rows (rolled back) a user whose role inherits a
-- grant from a parent role is answered both roles' grants and no grant of a role it does not hold, and the answer equals
-- the old walk's for each scratch user (both directions); a deactivated caller and no caller are refused as before.
-- Law 11, law 12, law 14, CF-SQL-1.

DO $pre$
DECLARE
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261130070100') THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A: the mark 20261130070100 (cursor-bundle-c3a) must be applied first';
  END IF;
  IF to_regprocedure('public.has_permission_core(uuid,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A: has_permission_core is missing';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = to_regprocedure('public.get_my_permissions()');
  IF v_md5 IS DISTINCT FROM 'd0566a3cbb2d1a173c48bcff3078ec53' THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A: the live get_my_permissions is not its last declaration''s body (%)', v_md5;
  END IF;
END $pre$;

DO $shape$
BEGIN
  PERFORM set_config('c4.shape_gmp',
    (SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prolang, p.prosecdef,
            p.provolatile, p.proisstrict, p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
            coalesce(p.proacl::text, '')) FROM pg_proc p WHERE p.oid = 'public.get_my_permissions()'::regprocedure), false);
END $shape$;

-- ------------------------------------------------------------ 1. get_my_permissions (whole from 20261106051800 part 2)
CREATE OR REPLACE FUNCTION public.get_my_permissions()
 RETURNS TABLE(permission text)
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('reader');
  RETURN QUERY
  SELECT DISTINCT res.name || ':' || p.action
  FROM public.permissions p
  JOIN public.resources res ON res.id = p.resource_id
  WHERE public.has_permission_core(v_ctx.uid, res.name, p.action);
END;
$function$;
REVOKE ALL ON FUNCTION public.get_my_permissions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_permissions() TO authenticated;
GRANT ALL ON FUNCTION public.get_my_permissions() TO service_role;

-- ------------------------------------------------------------ 2. PROOFS (scratch rows only, rolled back by the sentinel)
-- (a) catalog facts: the shape (arguments, result, language, definer, volatility, search_path, owner, ACL) is the one read
--     before the redeclaration; the body's md5 is this file's; it asks has_permission_core and names no role table and no
--     hierarchy walk; no PUBLIC or anon grant; authenticated and service_role execute.
-- (b) a scratch user holding a child role whose parent role holds another grant is answered both grants, never the
--     grant of a role it does not hold, and the answer equals the old walk's (both directions); a second scratch user
--     holding a role of one other grant is answered it and not the first user's.
-- (c) a deactivated caller → accountDeactivated (P0D01) and no caller → notSignedIn (P0D01), no rate_limits row.
DO $proof$
DECLARE
  v_tag      text := 'e2e-mig-c4a-' || substr(gen_random_uuid()::text, 1, 8);
  v_u1       uuid := gen_random_uuid();
  v_u2       uuid := gen_random_uuid();
  v_deact    uuid := gen_random_uuid();
  v_parent   uuid;
  v_child    uuid;
  v_other    uuid;
  v_res      uuid;
  v_perm_v   uuid;
  v_perm_u   uuid;
  v_perm_m   uuid;
  v_res_name text := 'e2e_mig_res_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  v_fn       regprocedure := 'public.get_my_permissions()'::regprocedure;
  v_src      text;
  v_shape    text;
  v_new      text[];
  v_old      text[];
  v_count    integer;
  v_msg      text;
  v_state    text;
BEGIN
  -- (a)
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = v_fn;
  SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prolang, p.prosecdef,
            p.provolatile, p.proisstrict, p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
            coalesce(p.proacl::text, ''))
    INTO v_shape FROM pg_proc p WHERE p.oid = v_fn;
  IF v_shape IS DISTINCT FROM current_setting('c4.shape_gmp', true) THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A proof (a): the header, the shape or the ACL of get_my_permissions changed (% / %)',
      current_setting('c4.shape_gmp', true), v_shape;
  END IF;
  IF (SELECT NOT prosecdef OR provolatile <> 's' OR proconfig::text <> '{search_path=public}' FROM pg_proc WHERE oid = v_fn)
     OR (SELECT pg_get_function_result(oid) FROM pg_proc WHERE oid = v_fn) IS DISTINCT FROM 'TABLE(permission text)'
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', v_fn, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A proof (a): get_my_permissions has a header or a grant that differs';
  END IF;
  IF md5(replace(v_src, chr(13), '')) IS DISTINCT FROM '47106379a778b25e5893a1a742647c6d' THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A proof (a): the body of get_my_permissions differs from this file (%)', md5(replace(v_src, chr(13), ''));
  END IF;
  IF position('has_permission_core' IN v_src) = 0 OR position('get_role_hierarchy' IN v_src) > 0
     OR position('user_roles' IN v_src) > 0 OR position('role_permissions' IN v_src) > 0 THEN
    RAISE EXCEPTION 'cursor-bundle-c4 part A proof (a): get_my_permissions does not read the role core alone';
  END IF;

  BEGIN
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_u1,    v_tag || '-u1@example.invalid',    'e2e-mig-hash', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u2,    v_tag || '-u2@example.invalid',    'e2e-mig-hash', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_deact, v_tag || '-deact@example.invalid', NULL,           '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    UPDATE public.profiles SET account_status = 'deactivated'
     WHERE user_id = v_deact
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_deact AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.resources (name, description) VALUES (v_res_name, v_tag) RETURNING id INTO v_res;
    INSERT INTO public.permissions (resource_id, action, requires_step_up) VALUES (v_res, 'view', false) RETURNING id INTO v_perm_v;
    INSERT INTO public.permissions (resource_id, action, requires_step_up) VALUES (v_res, 'update', false) RETURNING id INTO v_perm_u;
    INSERT INTO public.permissions (resource_id, action, requires_step_up) VALUES (v_res, 'delete', false) RETURNING id INTO v_perm_m;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-parent', v_tag) RETURNING id INTO v_parent;
    INSERT INTO public.roles (name, description, parent_role_id) VALUES (v_tag || '-child', v_tag, v_parent) RETURNING id INTO v_child;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-other', v_tag) RETURNING id INTO v_other;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_parent, v_perm_v), (v_child, v_perm_u), (v_other, v_perm_m);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u1, v_child, 'global'), (v_u2, v_other, 'global');

    -- (b) u1 holds the child role: its own grant (update) and the one it inherits from the parent (view), not the other role's
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u1::text, 'role', 'authenticated')::text, true);
    SELECT array_agg(g.permission ORDER BY g.permission) INTO v_new FROM public.get_my_permissions() g;
    IF NOT (v_new @> ARRAY[v_res_name || ':update', v_res_name || ':view']) THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (b): the child role holder lost its own or its inherited grant (%)', v_new;
    END IF;
    IF v_new && ARRAY[v_res_name || ':delete'] THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (b): the child role holder was answered a grant of a role it does not hold';
    END IF;
    SELECT array_agg(x ORDER BY x) INTO v_old FROM (
      SELECT res.name || ':' || p.action AS x
        FROM public.user_roles ur
        JOIN public.role_permissions rp ON rp.role_id IN (SELECT public.get_role_hierarchy(ur.role_id))
        JOIN public.permissions p ON p.id = rp.permission_id
        JOIN public.resources res ON res.id = p.resource_id
       WHERE ur.user_id = v_u1 AND v_tag LIKE 'e2e-mig-c4a-%'
      GROUP BY 1) old_walk;
    IF v_new IS DISTINCT FROM v_old THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (b): the answer for the child role holder differs from the old walk (% / %)', v_new, v_old;
    END IF;

    -- u2 holds the other role: its one grant, never u1's
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u2::text, 'role', 'authenticated')::text, true);
    SELECT array_agg(g.permission ORDER BY g.permission) INTO v_new FROM public.get_my_permissions() g;
    IF NOT (v_new @> ARRAY[v_res_name || ':delete']) OR v_new && ARRAY[v_res_name || ':view', v_res_name || ':update'] THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (b): the other role holder was not answered exactly its own grant (%)', v_new;
    END IF;
    SELECT array_agg(x ORDER BY x) INTO v_old FROM (
      SELECT res.name || ':' || p.action AS x
        FROM public.user_roles ur
        JOIN public.role_permissions rp ON rp.role_id IN (SELECT public.get_role_hierarchy(ur.role_id))
        JOIN public.permissions p ON p.id = rp.permission_id
        JOIN public.resources res ON res.id = p.resource_id
       WHERE ur.user_id = v_u2 AND v_tag LIKE 'e2e-mig-c4a-%'
      GROUP BY 1) old_walk;
    IF v_new IS DISTINCT FROM v_old THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (b): the answer for the other role holder differs from the old walk (% / %)', v_new, v_old;
    END IF;

    -- (c) a deactivated caller and no caller are refused as before, and no dial is counted
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_deact::text, 'role', 'authenticated')::text, true);
    v_msg := NULL; v_state := NULL;
    BEGIN
      SELECT count(*) INTO v_count FROM public.get_my_permissions();
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
    END;
    IF v_msg IS NULL OR v_msg !~ 'accountDeactivated' OR v_state NOT IN ('P0D01', 'PGRST') THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (c): a deactivated caller was answered % (%)', coalesce(v_msg, 'rows'), v_state;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_msg := NULL; v_state := NULL;
    BEGIN
      SELECT count(*) INTO v_count FROM public.get_my_permissions();
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
    END;
    IF v_msg IS NULL OR v_msg !~ 'notSignedIn' OR v_state NOT IN ('P0D01', 'PGRST') THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (c): no caller was answered % (%)', coalesce(v_msg, 'rows'), v_state;
    END IF;
    IF EXISTS (SELECT 1 FROM public.rate_limits WHERE key IN (v_u1::text, v_u2::text, v_deact::text)) THEN
      RAISE EXCEPTION 'cursor-bundle-c4 part A proof (c): a reader counted a dial';
    END IF;

    RAISE EXCEPTION 'c4a-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c4a-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261130120000') ON CONFLICT DO NOTHING;
