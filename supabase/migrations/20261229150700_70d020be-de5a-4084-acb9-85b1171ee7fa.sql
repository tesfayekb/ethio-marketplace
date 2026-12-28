-- e2e-areas: admin-categories, admin-imports
-- cursor-wider-market-files, file 8: the category undo restores the scope; the old home leaves
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contracts S3 and S4 F2):
--   admin_undo_category_import writes the revision's markets back through admin_set_category_scope_core, a batch
--   written before the cell from its codes; category_country_exclusions, empty, and
--   admin_set_country_exclusions_core are dropped, their last readers redeclared by files 4 to 8.
-- Chained after file 7 (mark 20261229160600).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160600') THEN
    RAISE EXCEPTION 'wider-files file 8: the mark 20261229160600 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160700') THEN
    RAISE EXCEPTION 'wider-files file 8: this file is already applied (mark 20261229160700)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure)
     IS DISTINCT FROM 'a62216f73537d230763dbf46dcc09f98' THEN
    RAISE EXCEPTION 'wider-files file 8: the live admin_undo_category_import is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- >>> BEGIN PRE-CHECK
DO $rows$
BEGIN
  IF EXISTS (SELECT 1 FROM public.category_country_exclusions) THEN
    RAISE EXCEPTION 'wider-files file 8: category_country_exclusions holds rows';
  END IF;
END
$rows$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the undo (computed insertion)
DO $wf8undo$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_lang     text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_acl      text;
  v_counts   integer[] := ARRAY[1];
  v_pairs    text[][] := ARRAY[
      ['      PERFORM public.admin_set_country_exclusions_core(v_id,' || chr(10) || '        ARRAY(SELECT upper(x) FROM unnest(public.cat_pipe(v_prev->>''excluded_country_codes'')) x));' || chr(10) || '',
       '      -- the scope comes back from the revision''s markets; a batch written before that cell, from its codes' || chr(10) || '      PERFORM public.admin_set_category_scope_core(v_id,' || chr(10) || '        CASE WHEN v_prev ? ''markets'' THEN public.catalog_scope_read(v_prev->>''markets'')' || chr(10) || '             ELSE (SELECT CASE WHEN count(*) > 0' || chr(10) || '                               THEN jsonb_build_object(''except'', jsonb_agg(upper(x) ORDER BY upper(x))) END' || chr(10) || '                     FROM unnest(public.cat_pipe(v_prev->>''excluded_country_codes'')) x)' || chr(10) || '        END);' || chr(10) || '']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), l.lanname, p.prosecdef,
         p.provolatile, coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_lang, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
   WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM 'a62216f73537d230763dbf46dcc09f98' THEN
    RAISE EXCEPTION 'wider-files file 8: admin_undo_category_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_counts[i] THEN
      RAISE EXCEPTION 'wider-files file 8: admin_undo_category_import: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM 'fd81703b68984474fa168bbded56192d' THEN
    RAISE EXCEPTION 'wider-files file 8: admin_undo_category_import: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_undo_category_import(%s) RETURNS %s LANGUAGE %s %s SECURITY %s SET search_path = public AS $wf8undob$%s$wf8undob$',
    v_args, v_result, v_lang,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'fd81703b68984474fa168bbded56192d') THEN
    RAISE EXCEPTION 'wider-files file 8: admin_undo_category_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $wf8undo$;
REVOKE ALL ON FUNCTION public.admin_undo_category_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_category_import(uuid) TO authenticated;

-- ------------------------------------------------------------ 2. what leaves
DROP FUNCTION public.admin_set_country_exclusions_core(uuid, text[]);
DROP TABLE public.category_country_exclusions;

-- >>> BEGIN PROOF cursor-wider-market-files-file-8
-- (a) the old table and core are gone, grants; (b) undo restores a changed, a created and a removed category;
-- (c) a batch written before the cell, from its codes; (d) a gone market refuses the whole undo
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
  v_r1     uuid;
  v_r2     uuid;
  v_rows   jsonb;
  v_one    jsonb;
  v_two    jsonb;
  v_plan   jsonb;
  v_case   jsonb;
  v_ans    jsonb;
  v_batch  uuid;
  v_got    text;
  v_state  text;
  v_msg    text;
BEGIN
  IF to_regclass('public.category_country_exclusions') IS NOT NULL
     OR to_regprocedure('public.admin_set_country_exclusions_core(uuid,text[])') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-files file 8 proof (a): the old table or core stands';
  END IF;
  IF has_function_privilege('anon', 'public.admin_undo_category_import(uuid)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_undo_category_import(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 8 proof (a): a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf8-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 8 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'categories';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_staff, d.action, 1000 FROM public.rate_dials d
     WHERE d.action IN ('staff_config', 'import_commit', 'import_undo');
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' one', v_tag || '-one', true, true, 9998, jsonb_build_object('except', jsonb_build_array(v_m1)))
    RETURNING id INTO v_r1;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' two', v_tag || '-two', true, true, 9999) RETURNING id INTO v_r2;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_r1, 9998), (NULL, v_r2, 9999);
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    v_one := public.cat_export_row(v_r1) || jsonb_build_object('row', '2');
    v_two := public.cat_export_row(v_r2) || jsonb_build_object('row', '3');
    v_rows := jsonb_build_array(
      v_one || jsonb_build_object('markets', ''),
      v_two || jsonb_build_object('markets', 'only=' || v_m2),
      jsonb_build_object('row', '4', 'category_slug', v_tag || '-new', 'name_en', v_tag || ' new', 'action', 'create-root',
                         'markets', 'only=' || v_m1 || '&also=' || v_m2));
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(v_rows, NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    IF v_batch IS NULL THEN
      RAISE EXCEPTION 'wider-files file 8 proof (b): the commit answered %', v_ans;
    END IF;

    -- (b)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_category_import(v_batch);
    SELECT string_agg(c.slug || ':' || public.catalog_scope_text(c.market_scope), ',' ORDER BY c.slug) INTO v_got
      FROM public.categories c WHERE c.slug LIKE 'e2e-mig-wf8-%';
    IF v_got IS DISTINCT FROM v_tag || '-one:except=' || v_m1 || ',' || v_tag || '-two:' THEN
      RAISE EXCEPTION 'wider-files file 8 proof (b): the undo left % from %', v_got, v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.categories SET is_active = false WHERE id = v_r1 AND name_en LIKE 'e2e-mig-%';
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(
      jsonb_build_array(public.cat_export_row(v_r1) || jsonb_build_object('row', '2', 'action', 'delete')), NULL, 'proof');
    IF EXISTS (SELECT 1 FROM public.categories c WHERE c.slug = v_tag || '-one' AND c.slug LIKE 'e2e-mig-%') THEN
      RAISE EXCEPTION 'wider-files file 8 proof (b): the delete answered %', v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_category_import((v_ans ->> 'batch_id')::uuid);
    SELECT public.catalog_scope_text(c.market_scope) INTO v_got FROM public.categories c WHERE c.slug = v_tag || '-one' AND c.slug LIKE 'e2e-mig-%';
    IF v_got IS DISTINCT FROM 'except=' || v_m1 THEN
      RAISE EXCEPTION 'wider-files file 8 proof (b): the recreated category holds % (%)', v_got, v_ans;
    END IF;

    -- (c)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(
      jsonb_build_array(public.cat_export_row(v_r2) || jsonb_build_object('row', '3', 'markets', 'only=' || v_m1)), NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    UPDATE public.category_import_revisions r
       SET prev = (r.prev - 'markets') || jsonb_build_object('excluded_country_codes', v_m2)
     WHERE r.batch_id = v_batch;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_category_import(v_batch);
    SELECT public.catalog_scope_text(c.market_scope) INTO v_got FROM public.categories c WHERE c.id = v_r2 AND c.slug LIKE 'e2e-mig-%';
    IF v_got IS DISTINCT FROM 'except=' || v_m2 THEN
      RAISE EXCEPTION 'wider-files file 8 proof (c): an old batch restored % (%)', v_got, v_ans;
    END IF;

    -- (d)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(
      jsonb_build_array(public.cat_export_row(v_r2) || jsonb_build_object('row', '3', 'markets', '')), NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    DELETE FROM public.markets WHERE country_code = v_m2 AND country_code IN (v_m1, v_m2);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_category_import(v_batch);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:market_scope'
       OR (SELECT c.market_scope FROM public.categories c WHERE c.id = v_r2 AND c.slug LIKE 'e2e-mig-%') IS NOT NULL
       OR EXISTS (SELECT 1 FROM public.category_import_revisions r WHERE r.batch_id = v_batch AND r.undone_at IS NOT NULL) THEN
      RAISE EXCEPTION 'wider-files file 8 proof (d): the undo answered %', v_ans;
    END IF;

    RAISE EXCEPTION 'wider-files-file-8-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-8-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wf8-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf8-%') THEN
    RAISE EXCEPTION 'wider-files file 8 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-8

INSERT INTO public.migration_marks (version) VALUES ('20261229160700') ON CONFLICT DO NOTHING;
