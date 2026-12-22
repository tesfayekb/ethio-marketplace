-- e2e-areas: admin-attributes, admin-categories, admin-imports
-- cursor-s5-a part A-2: the importer reads and writes the filter order (brief docs/governance/briefs/cursor-s5-a.md
-- contract 3). A link's filter_rank key: absent, the stored rank is unchanged; blank, it is cleared; 1 to 99 on a
-- pick-one, pick-several, yes-or-no or number property sets it; anything else refuses the row badValue. A changed rank
-- is a 'change' in the preview. attr_import_plan and admin_commit_attribute_import (both over 10 KB) are redeclared by
-- computed insertion from their live bodies, md5-guarded before and after; admin_preview_attribute_import answers the
-- plan and needs no change of its own.
-- Chained after the mark 20261222180100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180100') THEN
    RAISE EXCEPTION 'cursor-s5-a file 3: the mark 20261222180100 (file 2) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222180200') THEN
    RAISE EXCEPTION 'cursor-s5-a file 3: a mark at or past 20261222180200 is already recorded';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. attr_import_plan (computed insertion)
DO $s5a_plan$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_acl      text;
  v_pairs    text[][] := ARRAY[
      [E'  v_dflt_set   boolean;\n',
       E'  v_dflt_set   boolean;\n  v_ftype      text;\n  v_filter_txt text;\n  v_filter     smallint;\n  v_filter_set boolean;\n  v_atype      text;\n',
       '1'],
      [E'SELECT id INTO v_attr_id',
       E'SELECT id, attr_type INTO v_attr_id, v_atype',
       '1'],
      [E'    v_link := NULL;\n    IF v_attr_id IS NOT NULL THEN\n',
       E'    -- Stage 5 (contract 3): the filter_rank cell. A file without it changes\n    -- nothing; a blank one clears the rank; 1 to 99 sets it, on a property\n    -- whose type after this file can be a filter; anything else is badValue.\n    v_filter_set := false;\n    v_filter := NULL;\n    IF e ? ''filter_rank'' THEN\n      v_filter_set := true;\n      v_filter_txt := btrim(COALESCE(e->>''filter_rank'',''''));\n      IF v_filter_txt <> '''' THEN\n        v_ftype := NULL;\n        SELECT x.value->>''attr_type'' INTO v_ftype\n          FROM jsonb_array_elements(v_defs) x\n         WHERE x.value->>''key'' = v_key AND x.value->>''action'' = ''upsert''\n         LIMIT 1;\n        IF v_ftype IS NULL THEN\n          v_ftype := v_atype;\n        END IF;\n        IF v_filter_txt !~ ''^[1-9][0-9]?$''\n           OR COALESCE(v_ftype,'''') NOT IN (''single_select'',''multi_select'',''boolean'',''number'') THEN\n          v_refusals := v_refusals || jsonb_build_object(\n            ''file'',''links'',''row'',v_row,''key'',v_key,''reason'',''badValue'',\n            ''category'', v_cat.slug, ''detail'', ''filter_rank'', ''value'', v_filter_txt);\n          CONTINUE;\n        END IF;\n        v_filter := v_filter_txt::smallint;\n      END IF;\n    END IF;\n\n    v_link := NULL;\n    IF v_attr_id IS NOT NULL THEN\n',
       '1'],
      [E'       OR (v_fact_set AND v_link.fact_rank IS DISTINCT FROM v_fact) THEN\n',
       E'       OR (v_fact_set AND v_link.fact_rank IS DISTINCT FROM v_fact)\n       OR (v_filter_set AND v_link.filter_rank IS DISTINCT FROM v_filter) THEN\n',
       '1'],
      [E'      ''fact_rank'', CASE WHEN v_fact IS NULL THEN '''' ELSE v_fact::text END);\n',
       E'      ''fact_rank'', CASE WHEN v_fact IS NULL THEN '''' ELSE v_fact::text END,\n      ''filter_set'',v_filter_set,\n      ''filter_rank'', CASE WHEN v_filter IS NULL THEN '''' ELSE v_filter::text END);\n',
       '1']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = 'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '95cbe0def3578cbd9e8a979d9f2087cd' THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: the live attr_import_plan is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_pairs[i][3]::integer THEN
      RAISE EXCEPTION 'cursor-s5-a file 2: change % of attr_import_plan does not find its anchors', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM '10f663c0c9109c5cba45daec68c40c10' THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: the new attr_import_plan is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.attr_import_plan(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $s5a$%s$s5a$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '10f663c0c9109c5cba45daec68c40c10') THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: attr_import_plan drifted in its header, grants or body after the redeclaration';
  END IF;
END $s5a_plan$;

REVOKE ALL ON FUNCTION public.attr_import_plan(jsonb, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.attr_import_plan(jsonb, jsonb, text) TO service_role;

-- ------------------------------------------------------------ 2. admin_commit_attribute_import (computed insertion)
DO $s5a_commit$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_acl      text;
  v_pairs    text[][] := ARRAY[
      [E'''card_rank'',l.card_rank,''fact_rank'',l.fact_rank,',
       E'''card_rank'',l.card_rank,''fact_rank'',l.fact_rank,''filter_rank'',l.filter_rank,',
       '4'],
      [E'         fact_rank, allowed_options, default_value, visible_when)\n',
       E'         fact_rank, filter_rank, allowed_options, default_value, visible_when)\n',
       '1'],
      [E'NULLIF(v_item->>''fact_rank'','''')::smallint, v_alw, v_dflt, v_vw)',
       E'NULLIF(v_item->>''fact_rank'','''')::smallint, NULLIF(v_item->>''filter_rank'','''')::smallint,\n              v_alw, v_dflt, v_vw)',
       '1'],
      [E'                              THEN NULLIF(v_item->>''fact_rank'','''')::smallint ELSE l.fact_rank END,\n',
       E'                              THEN NULLIF(v_item->>''fact_rank'','''')::smallint ELSE l.fact_rank END,\n             -- Stage 5 (contract 3): the filter rank moves only when the file carries the cell.\n             filter_rank = CASE WHEN COALESCE((v_item->>''filter_set'')::boolean, false)\n                                THEN NULLIF(v_item->>''filter_rank'','''')::smallint ELSE l.filter_rank END,\n',
       '1']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = 'public.admin_commit_attribute_import(jsonb,jsonb,text,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '86bc4fe21cbee926f167fa8fc650c17f' THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: the live admin_commit_attribute_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_pairs[i][3]::integer THEN
      RAISE EXCEPTION 'cursor-s5-a file 2: change % of admin_commit_attribute_import does not find its anchors', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM 'ada7f6c2df53aac853e52dac9ef53654' THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: the new admin_commit_attribute_import is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_commit_attribute_import(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $s5a$%s$s5a$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_commit_attribute_import(jsonb,jsonb,text,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'ada7f6c2df53aac853e52dac9ef53654') THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: admin_commit_attribute_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $s5a_commit$;

REVOKE ALL ON FUNCTION public.admin_commit_attribute_import(jsonb, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_commit_attribute_import(jsonb, jsonb, text, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_commit_attribute_import(jsonb, jsonb, text, text) TO service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-3
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_staff  uuid := gen_random_uuid();
  v_sess   uuid := gen_random_uuid();
  v_cat    uuid;
  v_sel    uuid;
  v_key    text;
  v_tkey   text;
  v_role   uuid;
  v_link   jsonb;
  v_row    jsonb;
  v_plan   jsonb;
  v_ans    jsonb;
  v_got    text := '';
  v_state  text;
  v_msg    text;
  v_bad    text[];
  v_cases  text[][];
  i        integer;
BEGIN
  -- (a) the catalog
  v_cases := ARRAY[
    ['public.attr_import_plan(jsonb,jsonb,text)', '10f663c0c9109c5cba45daec68c40c10', 'false'],
    ['public.admin_commit_attribute_import(jsonb,jsonb,text,text)', 'ada7f6c2df53aac853e52dac9ef53654', 'true']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_cases[i][1]::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_cases[i][3]::boolean
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 3 proof (a): the body or grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5a3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_sel_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tkey := 'e2e_mig_txt_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_key, v_tag || ' pick', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_sel;
    INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_tkey, v_tag || ' text', 'text');
    v_link := jsonb_build_object('category_slug', v_tag, 'attribute_key', v_key, 'is_required', 'false',
                                 'is_filterable', 'true', 'card_rank', '');

    -- (b) a rank outside 1 to 99, or on a type that cannot be a filter, is refused badValue
    v_bad := ARRAY[[v_key, '0'], [v_key, '100'], [v_key, 'a'], [v_tkey, '1']];
    FOR i IN 1..array_length(v_bad, 1) LOOP
      v_plan := public.attr_import_plan('[]'::jsonb,
                  jsonb_build_array(v_link || jsonb_build_object('attribute_key', v_bad[i][1], 'filter_rank', v_bad[i][2])), v_tag);
      IF v_plan #>> '{refusals,0,reason}' IS DISTINCT FROM 'badValue' OR v_plan #>> '{refusals,0,detail}' IS DISTINCT FROM 'filter_rank'
         OR jsonb_array_length(v_plan -> 'links') <> 0 THEN
        RAISE EXCEPTION 'cursor-s5-a file 3 proof (b): % answered %', v_bad[i][2], v_plan -> 'refusals';
      END IF;
    END LOOP;

    -- (c) a scratch staff with attributes:import commits an add, a re-import without the key, a clear and a set
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '-staff@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-importer', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'attributes' AND p.action IN ('view', 'import');
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2',
                       'session_id', v_sess::text)::text, true);

    v_cases := ARRAY[['3', 'add'], ['-', 'none'], ['', 'change'], ['7', 'change']];
    FOR i IN 1..array_length(v_cases, 1) LOOP
      v_row := CASE WHEN v_cases[i][1] = '-' THEN v_link ELSE v_link || jsonb_build_object('filter_rank', v_cases[i][1]) END;
      PERFORM set_config('door.outer', '', true);
      v_plan := public.attr_import_plan('[]'::jsonb, jsonb_build_array(v_row), v_tag);
      IF v_plan #>> '{links,0,change}' IS DISTINCT FROM v_cases[i][2] THEN
        RAISE EXCEPTION 'cursor-s5-a file 3 proof (c): step % plans %', i, v_plan -> 'links';
      END IF;
      v_ans := public.admin_commit_attribute_import('[]'::jsonb, jsonb_build_array(v_row), v_tag, v_tag);
      IF v_ans ->> 'applied' IS DISTINCT FROM (CASE v_cases[i][2] WHEN 'none' THEN '0' ELSE '1' END) THEN
        RAISE EXCEPTION 'cursor-s5-a file 3 proof (c): step % committed %', i, v_ans;
      END IF;
      v_got := v_got || coalesce((SELECT l.filter_rank::text FROM public.category_attribute_links l
                                   WHERE l.category_id = v_cat AND l.attribute_id = v_sel), '-') || ',';
    END LOOP;
    IF v_got IS DISTINCT FROM '3,3,-,7,' THEN
      RAISE EXCEPTION 'cursor-s5-a file 3 proof (c): the stored ranks went %', v_got;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.attribute_import_revisions r
                    WHERE r.created_by = v_staff AND r.kind = 'link' AND r.post ->> 'filter_rank' = '7'
                      AND r.prev ? 'filter_rank' AND r.prev ->> 'filter_rank' IS NULL) THEN
      RAISE EXCEPTION 'cursor-s5-a file 3 proof (c): the revision does not hold the filter rank';
    END IF;

    -- (d) the export reads it back
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.attr_export_payload(v_tag);
    IF (SELECT x.value ->> 'filter_rank' FROM jsonb_array_elements(v_ans -> 'links') x WHERE x.value ->> 'attribute_key' = v_key)
       IS DISTINCT FROM '7' THEN
      RAISE EXCEPTION 'cursor-s5-a file 3 proof (d): the export answered %', v_ans -> 'links';
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a3-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a3-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261222180200') ON CONFLICT DO NOTHING;
