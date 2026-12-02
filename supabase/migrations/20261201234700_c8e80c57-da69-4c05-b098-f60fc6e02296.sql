-- e2e-areas: admin-roles
-- Cursor bundle C11, item 0 — the role editor's read answers only live permission rows (DEC-538; brief
-- docs/governance/briefs/cursor-bundle-c11.md). admin_get_role(uuid) listed every row of public.permissions for the role, so a row
-- Part B (pull request #156) left planned showed in the editor as a reserved row. A role cannot hold a row that is not live
-- (role_permissions_live_only; the lint permission_held_not_live), so the read now answers only the rows whose status is live.
-- The declaration below is GENERATED from this repository's own text (the newest declaration of admin_get_role,
-- 20261114070800_d66e79e1-b11c-44ab-9310-f43c84d86d67.sql:165) with one line added inside the body, `AND p.status = 'live'`
-- after `WHERE r.id = p_role_id`: the fragment c11-get-role.sql, copied byte for byte and proven by sha256 (its live-md5 pre-check
-- 062dff559107ebdaebaab6d9fe3b6427, its new-md5 post-check cca0aacb9d5d945320205f80e8db63bf, both sides chr(13)-stripped; its grants
-- restated as they stand live). The door, its permission (roles:view), its refusals and its return shape are unchanged.
-- Chained after the mark 20261201160600; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201160600') THEN
    RAISE EXCEPTION 'cursor-bundle-c11 item 0: the mark 20261201160600 (the newest mark of Part C) must be applied first';
  END IF;
END $pre$;

-- C11: the role editor's read draws only live permission rows (a planned row is not grantable, DEC-538).
DO $pre$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_get_role(uuid)'::regprocedure) <> '062dff559107ebdaebaab6d9fe3b6427' THEN
    RAISE EXCEPTION 'pre-check: admin_get_role is not the body this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.admin_get_role(p_role_id uuid)
RETURNS TABLE(
  role_id uuid, name text, display_name text, description text, is_system boolean,
  member_count bigint, permission_id uuid, resource text, action text,
  requires_step_up boolean, granted boolean, is_core boolean,
  assignable boolean, user_baseline boolean)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
#variable_conflict use_column
BEGIN
  PERFORM public.door_context('staff-reader', 'roles', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT r.id, r.name, r.display_name, r.description, r.is_system,
         (SELECT count(*) FROM public.user_roles ur WHERE ur.role_id = r.id),
         p.id, res.name, p.action, p.requires_step_up,
         (rp.id IS NOT NULL),
         COALESCE(rp.is_core, false),
         p.assignable,
         -- Derived LIVE from the base `user` role's grants.
         EXISTS (
           SELECT 1 FROM public.role_permissions brp
             JOIN public.roles br ON br.id = brp.role_id AND br.name = 'user'
            WHERE brp.permission_id = p.id
         )
    FROM public.roles r
    CROSS JOIN public.permissions p
    JOIN public.resources res ON res.id = p.resource_id
    LEFT JOIN public.role_permissions rp
      ON rp.role_id = r.id AND rp.permission_id = p.id
   WHERE r.id = p_role_id
     AND p.status = 'live'
   ORDER BY res.name, p.action;
END $function$;

DO $post$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_get_role(uuid)'::regprocedure) <> 'cca0aacb9d5d945320205f80e8db63bf' THEN
    RAISE EXCEPTION 'post-check: admin_get_role is not the body this file declares';
  END IF;
END $post$;

REVOKE ALL ON FUNCTION public.admin_get_role(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_role(uuid) TO authenticated;

-- ------------------------------------------------------------ THE PROOF
-- A scratch staff caller holding roles:view with a second-factor session reads a scratch role (the caller's own role) whose
-- grants are the one live row it needs. A scratch permission, planned, is inserted inside the sub-block (a permission is never
-- deleted by a statement; the sub-block's rollback removes it). admin_get_role answers no row whose permission is not live, no
-- row for the scratch planned permission, and every live permission; the roles:view row is granted. Every scratch key is drawn once.
DO $proof$
DECLARE
  v_hex      text := replace(gen_random_uuid()::text, '-', '');
  v_tag      text;
  v_act      text;
  v_lang     text := public.language_code('base');
  v_res      uuid;
  v_perm     uuid;
  v_view     uuid;
  v_u        uuid := gen_random_uuid();
  v_sess     uuid := gen_random_uuid();
  v_role     uuid;
  v_claims   text;
  v_msg      text;
  v_live     bigint;
  v_rows     bigint;
  v_notlive  bigint;
  v_planned  bigint;
  v_foreign  bigint;
  v_granted  boolean;
BEGIN
  v_tag := 'e2e-mig-c11-' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_act := 'e2e_c11_' || translate(substr(v_hex, 9, 8), '0123456789', 'ghijklmnop');
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT id INTO v_res FROM public.resources WHERE name = 'roles';
    IF v_res IS NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: the resource roles is not there';
    END IF;
    INSERT INTO public.permissions (resource_id, action) VALUES (v_res, v_act) RETURNING id INTO v_perm;
    IF (SELECT p.status FROM public.permissions p WHERE p.id = v_perm) <> 'planned' THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: the scratch permission was not born planned';
    END IF;
    SELECT p.id INTO v_view FROM public.permissions p WHERE p.resource_id = v_res AND p.action = 'view' AND p.status = 'live';
    IF v_view IS NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: roles:view is not a live row';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role, v_view);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u, v_role, 'global');
    -- a staff caller carries a second-factor session: a verified totp factor, an aal2 session, a totp amr claim
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_u, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_u, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    v_claims := json_build_object('sub', v_u::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
    PERFORM set_config('request.jwt.claims', v_claims, true);
    PERFORM set_config('door.outer', '', true);
    -- the call, as the caller
    SELECT count(*),
           count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM public.permissions p WHERE p.id = g.permission_id AND p.status = 'live')),
           count(*) FILTER (WHERE g.permission_id = v_perm),
           count(*) FILTER (WHERE g.role_id <> v_role),
           coalesce(bool_or(g.permission_id = v_view AND g.granted), false)
      INTO v_rows, v_notlive, v_planned, v_foreign, v_granted
      FROM public.admin_get_role(v_role) g;
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- the checks of its effect
    SELECT count(*) INTO v_live FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE p.status = 'live';
    IF v_notlive <> 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: admin_get_role answered % rows whose permission is not live', v_notlive;
    END IF;
    IF v_planned <> 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: admin_get_role answered the scratch planned permission';
    END IF;
    IF v_foreign <> 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: admin_get_role answered % rows of another role', v_foreign;
    END IF;
    IF v_rows <> v_live OR v_live = 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: admin_get_role answered % rows, the live permissions are %', v_rows, v_live;
    END IF;
    IF NOT v_granted THEN
      RAISE EXCEPTION 'cursor-bundle-c11 proof: the roles:view row is not granted in the answer';
    END IF;
    RAISE EXCEPTION 'c11-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c11-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  RAISE NOTICE 'cursor-bundle-c11 proof: admin_get_role answers only live permission rows';
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261202010000') ON CONFLICT DO NOTHING;
