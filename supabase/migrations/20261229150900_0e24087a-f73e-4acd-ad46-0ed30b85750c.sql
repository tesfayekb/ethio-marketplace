-- e2e-areas: admin-attributes, admin-imports
-- cursor-wider-market-files, file 10: the attribute commit writes the scope and the examples; the undo restores
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S4 F1):
--   admin_commit_attribute_import (by computed insertion) writes them and holds market_scope in every definition
--   revision, market_scope and example_use in every link revision; admin_undo_attribute_import (by computed
--   insertion) puts a definition's scope back from the revision when it holds the key.
-- Chained after file 9 (mark 20261229160800).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160800') THEN
    RAISE EXCEPTION 'wider-files file 10: the mark 20261229160800 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160900') THEN
    RAISE EXCEPTION 'wider-files file 10: this file is already applied (mark 20261229160900)';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the commit (computed insertion)
DO $wf10commit$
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
  v_counts   integer[] := ARRAY[3, 4, 1, 1, 1, 1, 1];
  v_pairs    text[][] := ARRAY[
      ['''help_text_am'',a.help_text_am,',
       '''help_text_am'',a.help_text_am,''market_scope'',a.market_scope,'],
      ['''visible_when'',l.visible_when)',
       '''visible_when'',l.visible_when,''market_scope'',l.market_scope,''example_use'',l.example_use)'],
      ['      INSERT INTO public.attributes (attr_key, name_en, attr_type, options)' || chr(10) || '      VALUES (v_item->>''key'', v_item->>''name_en'', v_item->>''attr_type'',' || chr(10) || '              CASE WHEN v_item->''options'' = ''null''::jsonb THEN NULL ELSE v_item->''options'' END)',
       '      INSERT INTO public.attributes (attr_key, name_en, attr_type, options, market_scope)' || chr(10) || '      VALUES (v_item->>''key'', v_item->>''name_en'', v_item->>''attr_type'',' || chr(10) || '              CASE WHEN v_item->''options'' = ''null''::jsonb THEN NULL ELSE v_item->''options'' END,' || chr(10) || '              NULLIF(v_item->''scope'', ''null''::jsonb))'],
      ['' || chr(10) || '             help_text_am = CASE WHEN v_cells ? ''help_text_am'' THEN NULLIF(v_cells->>''help_text_am'','''') ELSE a.help_text_am END,' || chr(10) || '',
       '' || chr(10) || '             help_text_am = CASE WHEN v_cells ? ''help_text_am'' THEN NULLIF(v_cells->>''help_text_am'','''') ELSE a.help_text_am END,' || chr(10) || '             market_scope = CASE WHEN COALESCE((v_item->>''scope_set'')::boolean, false)' || chr(10) || '                                 THEN NULLIF(v_item->''scope'', ''null''::jsonb) ELSE a.market_scope END,' || chr(10) || ''],
      ['      INSERT INTO public.category_attribute_links' || chr(10) || '        (category_id, attribute_id, is_required, is_filterable, display_order, card_rank,' || chr(10) || '         fact_rank, filter_rank, allowed_options, default_value, visible_when)',
       '      INSERT INTO public.category_attribute_links' || chr(10) || '        (category_id, attribute_id, is_required, is_filterable, display_order, card_rank,' || chr(10) || '         fact_rank, filter_rank, allowed_options, default_value, visible_when, market_scope, example_use)'],
      ['              v_alw, v_dflt, v_vw)',
       '              v_alw, v_dflt, v_vw, NULLIF(v_item->''scope'', ''null''::jsonb), v_item->>''use'')'],
      ['                                 THEN v_vw ELSE l.visible_when END,' || chr(10) || '',
       '                                 THEN v_vw ELSE l.visible_when END,' || chr(10) || '             market_scope = CASE WHEN COALESCE((v_item->>''scope_set'')::boolean, false)' || chr(10) || '                                 THEN NULLIF(v_item->''scope'', ''null''::jsonb) ELSE l.market_scope END,' || chr(10) || '             example_use = CASE WHEN COALESCE((v_item->>''use_set'')::boolean, false)' || chr(10) || '                                THEN v_item->>''use'' ELSE l.example_use END,' || chr(10) || '']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), l.lanname, p.prosecdef,
         p.provolatile, coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_lang, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
   WHERE p.oid = 'public.admin_commit_attribute_import(jsonb,jsonb,text,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM 'ada7f6c2df53aac853e52dac9ef53654' THEN
    RAISE EXCEPTION 'wider-files file 10: admin_commit_attribute_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_counts[i] THEN
      RAISE EXCEPTION 'wider-files file 10: admin_commit_attribute_import: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM 'e7790282018d9f9e4e7a58c8c1460676' THEN
    RAISE EXCEPTION 'wider-files file 10: admin_commit_attribute_import: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_commit_attribute_import(%s) RETURNS %s LANGUAGE %s %s SECURITY %s SET search_path = public AS $wf10commitb$%s$wf10commitb$',
    v_args, v_result, v_lang,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_commit_attribute_import(jsonb,jsonb,text,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'e7790282018d9f9e4e7a58c8c1460676') THEN
    RAISE EXCEPTION 'wider-files file 10: admin_commit_attribute_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $wf10commit$;
REVOKE ALL ON FUNCTION public.admin_commit_attribute_import(jsonb, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_commit_attribute_import(jsonb, jsonb, text, text) TO authenticated;

-- ------------------------------------------------------------ 2. the undo (computed insertion)
DO $wf10undo$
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
  v_counts   integer[] := ARRAY[1, 1, 1];
  v_pairs    text[][] := ARRAY[
      ['                 help_text_am = CASE WHEN v_rev.prev ? ''help_text_am'' THEN v_rev.prev->>''help_text_am'' ELSE help_text_am END,' || chr(10) || '',
       '                 help_text_am = CASE WHEN v_rev.prev ? ''help_text_am'' THEN v_rev.prev->>''help_text_am'' ELSE help_text_am END,' || chr(10) || '                 market_scope = CASE WHEN v_rev.prev ? ''market_scope''' || chr(10) || '                                     THEN NULLIF(v_rev.prev->''market_scope'', ''null''::jsonb) ELSE market_scope END,' || chr(10) || ''],
      ['          INSERT INTO public.attributes (attr_key, name_en, attr_type, options, help_text_en, depends_on,' || chr(10) || '                                         unit, min_bound, max_bound, decimals, format, preset,' || chr(10) || '                                         max_length, help_text_am, unit_am)',
       '          INSERT INTO public.attributes (attr_key, name_en, attr_type, options, help_text_en, depends_on,' || chr(10) || '                                         unit, min_bound, max_bound, decimals, format, preset,' || chr(10) || '                                         max_length, help_text_am, unit_am, market_scope)'],
      ['                  v_rev.prev->>''unit_am'');',
       '                  v_rev.prev->>''unit_am'', NULLIF(v_rev.prev->''market_scope'', ''null''::jsonb));']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), l.lanname, p.prosecdef,
         p.provolatile, coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_lang, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
   WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '1ae2eb112bf7f751907fc75b05d7c772' THEN
    RAISE EXCEPTION 'wider-files file 10: admin_undo_attribute_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_counts[i] THEN
      RAISE EXCEPTION 'wider-files file 10: admin_undo_attribute_import: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM '4f1de89f7b111a8f197ba57efa7f987e' THEN
    RAISE EXCEPTION 'wider-files file 10: admin_undo_attribute_import: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_undo_attribute_import(%s) RETURNS %s LANGUAGE %s %s SECURITY %s SET search_path = public AS $wf10undob$%s$wf10undob$',
    v_args, v_result, v_lang,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '4f1de89f7b111a8f197ba57efa7f987e') THEN
    RAISE EXCEPTION 'wider-files file 10: admin_undo_attribute_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $wf10undo$;
REVOKE ALL ON FUNCTION public.admin_undo_attribute_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_attribute_import(uuid) TO authenticated;

-- >>> BEGIN PROOF cursor-wider-market-files-file-10
-- (a) grants; (b) the commit writes the plan, every revision holds the scope; (c) undo restores a changed,
-- a removed and an added row; (d) a revision without the key leaves the stored scope; (e) a gone market refuses
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_state  text;
  v_msg    text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_m3     text;
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_n      int;
  v_cat    uuid;
  v_q      text;
  v_q1     uuid;
  v_q2     uuid;
  v_pay    jsonb;
  v_d      jsonb;
  v_l      jsonb;
  v_ans    jsonb;
  v_batch  uuid;
  v_before text;
  v_got    text;
BEGIN
  IF has_function_privilege('anon', 'public.admin_commit_attribute_import(jsonb,jsonb,text,text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_commit_attribute_import(jsonb,jsonb,text,text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_undo_attribute_import(uuid)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_undo_attribute_import(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 10 proof (a): a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf10-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_q := replace(v_tag, '-', '_');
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
      RAISE EXCEPTION 'wider-files file 10 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cat', v_tag || '-cat', true, true, 9998) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9998);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, market_scope)
    VALUES (v_q || '_one', 'One', 'text', jsonb_build_object('except', jsonb_build_array(v_m2))) RETURNING id INTO v_q1;
    INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_q || '_two', 'Two', 'text') RETURNING id INTO v_q2;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, market_scope)
    VALUES (v_q || '_four', 'Four', 'text', jsonb_build_object('only', jsonb_build_array(v_m1)));
    INSERT INTO public.category_attribute_links
      (category_id, attribute_id, is_required, is_filterable, display_order, market_scope, example_use)
    VALUES (v_cat, v_q1, false, false, 1, jsonb_build_object('only', jsonb_build_array(v_m1)), 'lead'),
           (v_cat, v_q2, false, false, 2, NULL, 'never');
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'attributes' AND p.action IN ('view', 'import'));
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'wider-files file 10 proof: a permission is not declared';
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

    v_pay := public.attr_export_payload(v_tag || '-cat');
    SELECT x.value INTO v_d FROM jsonb_array_elements(v_pay -> 'definitions') x WHERE x.value ->> 'attribute_key' = v_q || '_one';
    SELECT x.value INTO v_l FROM jsonb_array_elements(v_pay -> 'links') x WHERE x.value ->> 'attribute_key' = v_q || '_one';
    SELECT string_agg(x.line, ',' ORDER BY x.line COLLATE "C") INTO v_got FROM (
      SELECT replace(a.attr_key, v_q, '') || ':' || public.catalog_scope_text(a.market_scope) AS line
        FROM public.attributes a WHERE replace(a.attr_key, '_', '-') LIKE 'e2e-mig-wf10-%'
      UNION ALL
      SELECT '@' || replace(a.attr_key, v_q, '') || ':' || public.catalog_scope_text(l.market_scope) || ':'
             || coalesce(l.example_use, '')
        FROM public.category_attribute_links l JOIN public.attributes a ON a.id = l.attribute_id
       WHERE l.category_id = v_cat) x;
    v_before := v_got;

    -- (b) a definition changed, added and removed; a link changed, unlinked and added
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_attribute_import(
      jsonb_build_array(
        v_d || jsonb_build_object('row', '2', 'markets', 'only=' || v_m1),
        jsonb_build_object('row', '3', 'attribute_key', v_q || '_three', 'label_en', 'Three', 'type', 'text', 'markets', 'only=' || v_m2),
        jsonb_build_object('row', '4', 'attribute_key', v_q || '_four', 'action', 'delete')),
      jsonb_build_array(
        v_l || jsonb_build_object('row', '2', 'markets', 'only=' || v_m2, 'example_use', ''),
        jsonb_build_object('row', '3', 'category_slug', v_tag || '-cat', 'attribute_key', v_q || '_two', 'action', 'unlink'),
        jsonb_build_object('row', '4', 'category_slug', v_tag || '-cat', 'attribute_key', v_q || '_three',
                           'markets', 'except=' || v_m2, 'example_use', 'never')),
      NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    IF v_batch IS NULL OR v_ans -> 'refusals' <> '[]'::jsonb THEN
      RAISE EXCEPTION 'wider-files file 10 proof (b): the commit answered %', v_ans;
    END IF;
    SELECT string_agg(x.line, ',' ORDER BY x.line COLLATE "C") INTO v_got FROM (
      SELECT replace(a.attr_key, v_q, '') || ':' || public.catalog_scope_text(a.market_scope) AS line
        FROM public.attributes a WHERE replace(a.attr_key, '_', '-') LIKE 'e2e-mig-wf10-%'
      UNION ALL
      SELECT '@' || replace(a.attr_key, v_q, '') || ':' || public.catalog_scope_text(l.market_scope) || ':'
             || coalesce(l.example_use, '')
        FROM public.category_attribute_links l JOIN public.attributes a ON a.id = l.attribute_id
       WHERE l.category_id = v_cat) x;
    IF v_got IS DISTINCT FROM '@_one:only=' || v_m2 || ':,@_three:except=' || v_m2 || ':never,_one:only=' || v_m1
         || ',_three:only=' || v_m2 || ',_two:' THEN
      RAISE EXCEPTION 'wider-files file 10 proof (b): the commit wrote %', v_got;
    END IF;
    IF (SELECT count(*) FROM public.attribute_import_revisions r WHERE r.batch_id = v_batch) <> 6
       OR EXISTS (SELECT 1 FROM public.attribute_import_revisions r
                   CROSS JOIN LATERAL (VALUES (r.prev), (r.post)) s(side)
                   WHERE r.batch_id = v_batch AND s.side IS NOT NULL
                     AND (NOT s.side ? 'market_scope' OR (r.kind = 'link' AND NOT s.side ? 'example_use'))) THEN
      RAISE EXCEPTION 'wider-files file 10 proof (b): a revision holds no scope: %',
        (SELECT jsonb_agg(to_jsonb(r)) FROM public.attribute_import_revisions r WHERE r.batch_id = v_batch);
    END IF;

    -- (c)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_attribute_import(v_batch);
    SELECT string_agg(x.line, ',' ORDER BY x.line COLLATE "C") INTO v_got FROM (
      SELECT replace(a.attr_key, v_q, '') || ':' || public.catalog_scope_text(a.market_scope) AS line
        FROM public.attributes a WHERE replace(a.attr_key, '_', '-') LIKE 'e2e-mig-wf10-%'
      UNION ALL
      SELECT '@' || replace(a.attr_key, v_q, '') || ':' || public.catalog_scope_text(l.market_scope) || ':'
             || coalesce(l.example_use, '')
        FROM public.category_attribute_links l JOIN public.attributes a ON a.id = l.attribute_id
       WHERE l.category_id = v_cat) x;
    IF v_got IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'wider-files file 10 proof (c): the undo left % not % (%)', v_got, v_before, v_ans;
    END IF;

    -- (d)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_attribute_import(
      jsonb_build_array(v_d || jsonb_build_object('row', '2', 'markets', '')), '[]'::jsonb, NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    UPDATE public.attribute_import_revisions r SET prev = r.prev - 'market_scope' WHERE r.batch_id = v_batch;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_attribute_import(v_batch);
    SELECT public.catalog_scope_text(a.market_scope) INTO v_got FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%';
    IF v_got IS DISTINCT FROM '' THEN
      RAISE EXCEPTION 'wider-files file 10 proof (d): an old revision wrote % (%)', v_got, v_ans;
    END IF;

    -- (e)
    UPDATE public.attributes SET market_scope = jsonb_build_object('except', jsonb_build_array(v_m2)) WHERE id = v_q1 AND replace(attr_key, '_', '-') LIKE 'e2e-mig-%';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_attribute_import(
      jsonb_build_array(v_d || jsonb_build_object('row', '2', 'markets', '')), '[]'::jsonb, NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    DELETE FROM public.markets WHERE country_code = v_m2 AND country_code IN (v_m1, v_m2);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_attribute_import(v_batch);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:market_scope'
       OR (SELECT a.market_scope FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%') IS NOT NULL
       OR EXISTS (SELECT 1 FROM public.attribute_import_revisions r WHERE r.batch_id = v_batch AND r.undone_at IS NOT NULL) THEN
      RAISE EXCEPTION 'wider-files file 10 proof (e): the undo answered %', v_ans;
    END IF;

    RAISE EXCEPTION 'wider-files-file-10-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-10-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf10-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf10_%') THEN
    RAISE EXCEPTION 'wider-files file 10 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-10

INSERT INTO public.migration_marks (version) VALUES ('20261229160900') ON CONFLICT DO NOTHING;
