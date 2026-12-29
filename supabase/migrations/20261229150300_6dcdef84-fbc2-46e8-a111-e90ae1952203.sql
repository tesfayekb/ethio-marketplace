-- e2e-areas: admin-categories
-- cursor-wider-market-files, file 4: the writer of a category's scope
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S3):
--   admin_set_category_scope_core, the one writer of the column, beside the old exclusions core (the category import
--   moves onto it in a later file); the door admin_set_category_markets; admin_set_country_exclusions writes an
--   except list on the column.
-- Chained after file 3 (mark 20261229160200).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160200') THEN
    RAISE EXCEPTION 'wider-files file 4: the mark 20261229160200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160300') THEN
    RAISE EXCEPTION 'wider-files file 4: this file is already applied (mark 20261229160300)';
  END IF;
  IF to_regprocedure('public.admin_set_category_scope_core(uuid,jsonb)') IS NOT NULL
     OR to_regprocedure('public.admin_set_category_markets(uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-files file 4: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_set_country_exclusions(uuid,text[])'::regprocedure)
     IS DISTINCT FROM '96de2887a74c5fc4218c37a13daf7d08' THEN
    RAISE EXCEPTION 'wider-files file 4: the live admin_set_country_exclusions is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the one writer of a category's scope
CREATE FUNCTION public.admin_set_category_scope_core(p_id uuid, p_scope jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $fn$
DECLARE
  v_old text;
BEGIN
  IF NOT public.has_permission(auth.uid(), 'categories', 'update') THEN
    PERFORM public.door_refuse('permissionDenied');
  END IF;
  PERFORM public.require_step_up_if_needed('categories', 'update');

  SELECT public.catalog_scope_text(c.market_scope) INTO v_old FROM public.categories c WHERE c.id = p_id;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownCategory');
  END IF;
  IF public.catalog_scope_fault(p_scope, NULL) THEN
    PERFORM public.door_refuse('badValue', 'market_scope');
  END IF;

  IF public.catalog_scope_text(p_scope) IS DISTINCT FROM v_old THEN
    UPDATE public.categories SET market_scope = p_scope, updated_at = now() WHERE id = p_id;
  END IF;

  PERFORM public.log_audit('category.set_exclusions', 'categories', p_id::text,
    jsonb_build_object('old', v_old, 'new', public.catalog_scope_text(p_scope)));
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_set_category_scope_core(uuid, jsonb) FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON FUNCTION public.admin_set_category_scope_core(uuid, jsonb) IS 'The one writer of a category''s scope, behind the staff doors and the category import.';

-- ------------------------------------------------------------ 2. the doors
CREATE FUNCTION public.admin_set_category_markets(p_id uuid, p_markets text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  PERFORM public.door_context('staff', 'categories', 'update', 'staff_config', NULL, 'global');
  PERFORM public.admin_set_category_scope_core(p_id, public.catalog_scope_read(p_markets));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_category_markets', 'staff_config', SQLERRM);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_set_category_markets(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_category_markets(uuid, text) TO authenticated, service_role;
COMMENT ON FUNCTION public.admin_set_category_markets(uuid, text) IS 'Staff door: the scope of a category, given as its text.';

CREATE OR REPLACE FUNCTION public.admin_set_country_exclusions(p_id uuid, p_country_codes text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_scope jsonb;
BEGIN
  PERFORM public.door_context('staff', 'categories', 'update', 'staff_config', NULL, 'global');
  -- this door says except lists only: a stored only list is not its to overwrite
  IF EXISTS (SELECT 1 FROM public.categories c
              WHERE c.id = p_id AND public.catalog_scope_text(c.market_scope) LIKE 'only=%') THEN
    PERFORM public.door_refuse('badValue', 'market_scope');
  END IF;
  IF cardinality(coalesce(p_country_codes, '{}')) > 0 THEN
    v_scope := jsonb_build_object('except',
                 (SELECT jsonb_agg(x.code ORDER BY x.code) FROM (SELECT DISTINCT unnest(p_country_codes) AS code) x));
  END IF;
  PERFORM public.admin_set_category_scope_core(p_id, v_scope);
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_country_exclusions', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_set_country_exclusions(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_country_exclusions(uuid, text[]) TO authenticated;

-- >>> BEGIN PROOF cursor-wider-market-files-file-4
-- (a) headers and grants; (b) the old door writes except, clears and refuses over an only list; (c) the new door
-- writes each form and refuses by name
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_m3     text;
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_n      integer;
  v_fns    text[][];
  v_c      uuid;
  v_case   jsonb;
  v_cases  jsonb;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_fns := ARRAY[
    ['public.admin_set_category_scope_core(uuid,jsonb)', 'false', 'false', 'false', 'false'],
    ['public.admin_set_category_markets(uuid,text)', 'true', 'false', 'true', 'true'],
    ['public.admin_set_country_exclusions(uuid,text[])', 'true', 'false', 'true', 'skip']];
  FOR i IN 1..array_length(v_fns, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = v_fns[i][1]::regprocedure
                      AND p.prosecdef = v_fns[i][2]::boolean)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fns[i][1]::regprocedure)) a
                   WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][3]::boolean
       OR has_function_privilege('authenticated', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][4]::boolean
       OR (v_fns[i][5] <> 'skip'
           AND has_function_privilege('service_role', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][5]::boolean) THEN
      RAISE EXCEPTION 'wider-files file 4 proof (a): the header or grants of % differ', v_fns[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-wf4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    v_m3 := v_free[3];
    IF v_m3 IS NULL THEN
      RAISE EXCEPTION 'wider-files file 4 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'categories' AND p.action IN ('view', 'update'));
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'wider-files file 4 proof: a permission is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_staff, d.action, 1000 FROM public.rate_dials d
     WHERE d.action IN ('staff_config', 'staff_translation', 'import_preview', 'import_commit', 'import_undo');
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_c;

    -- (b) the old door: codes are an except list, none is no scope; an only list is refused and kept
    v_cases := jsonb_build_array(
      jsonb_build_object('codes', jsonb_build_array(v_m2, v_m1, v_m2), 'want', 'ok', 'text', 'except=' || v_m1 || '|' || v_m2),
      jsonb_build_object('codes', jsonb_build_array(v_m3), 'want', 'badValue:market_scope', 'text', 'except=' || v_m1 || '|' || v_m2),
      jsonb_build_object('codes', '[]'::jsonb, 'want', 'ok', 'text', ''),
      jsonb_build_object('new', 'only=' || lower(v_m1) || '&also=' || v_m2, 'want', 'ok', 'text', 'only=' || v_m1 || '&also=' || v_m2),
      jsonb_build_object('codes', jsonb_build_array(v_m2), 'want', 'badValue:market_scope', 'text', 'only=' || v_m1 || '&also=' || v_m2),
      jsonb_build_object('codes', '[]'::jsonb, 'want', 'badValue:market_scope', 'text', 'only=' || v_m1 || '&also=' || v_m2),
      jsonb_build_object('new', 'only=' || v_m3, 'want', 'badValue:market_scope', 'text', 'only=' || v_m1 || '&also=' || v_m2),
      jsonb_build_object('new', 'every', 'want', 'badValue:market_scope', 'text', 'only=' || v_m1 || '&also=' || v_m2),
      jsonb_build_object('new', 'except=' || v_m2, 'want', 'ok', 'text', 'except=' || v_m2),
      jsonb_build_object('new', '  ', 'want', 'ok', 'text', ''));
    FOR v_case IN SELECT e.value FROM jsonb_array_elements(v_cases) e LOOP
      PERFORM set_config('door.outer', '', true);
      IF v_case ? 'codes' THEN
        v_ans := public.admin_set_country_exclusions(v_c, ARRAY(SELECT jsonb_array_elements_text(v_case -> 'codes')));
      ELSE
        v_ans := public.admin_set_category_markets(v_c, v_case ->> 'new');
      END IF;
      v_got := CASE WHEN (v_ans ->> 'ok')::boolean THEN 'ok' ELSE v_ans ->> 'message' END;
      IF v_got IS DISTINCT FROM v_case ->> 'want'
         OR (SELECT public.catalog_scope_text(c.market_scope) FROM public.categories c WHERE c.id = v_c AND c.slug LIKE 'e2e-mig-%')
            IS DISTINCT FROM v_case ->> 'text'
         OR (SELECT c.market_scope IS NULL FROM public.categories c WHERE c.id = v_c AND c.slug LIKE 'e2e-mig-%')
            IS DISTINCT FROM (v_case ->> 'text' = '') THEN
        RAISE EXCEPTION 'wider-files file 4 proof (b): % answered %', v_case, v_ans;
      END IF;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'category.set_exclusions'
                     AND a.entity_id::text = v_c::text AND a.meta ->> 'new' = 'except=' || v_m2
                     AND a.meta ->> 'old' = 'only=' || v_m1 || '&also=' || v_m2) THEN
      RAISE EXCEPTION 'wider-files file 4 proof (c): the audit line does not hold the two texts';
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_set_category_markets(gen_random_uuid(), '');
    IF v_ans ->> 'message' IS DISTINCT FROM 'unknownCategory' THEN
      RAISE EXCEPTION 'wider-files file 4 proof (c): an unknown category answered %', v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid()::text, 'role', 'authenticated')::text, true);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_set_category_markets(v_c, '');
    IF v_ans ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN
      RAISE EXCEPTION 'wider-files file 4 proof (c): a caller with no permission answered %', v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    RAISE EXCEPTION 'wider-files-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-4-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wf4-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf4-%') THEN
    RAISE EXCEPTION 'wider-files file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-4


INSERT INTO public.migration_marks (version) VALUES ('20261229160300') ON CONFLICT DO NOTHING;
