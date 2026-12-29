-- e2e-areas: admin-categories, admin-imports
-- cursor-wider-market-files, file 6: the category file's export and plan carry the scope
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S4 F2):
--   cat_export_rows writes the last column `markets`; cat_import_plan (by computed insertion) reads it (badValue
--   markets) and reads the read-only excluded_country_codes no more; import_readonly_ignored names an edit of it.
-- Chained after file 5 (mark 20261229160400).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160400') THEN
    RAISE EXCEPTION 'wider-files file 6: the mark 20261229160400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160500') THEN
    RAISE EXCEPTION 'wider-files file 6: this file is already applied (mark 20261229160500)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.cat_export_rows(uuid)'::regprocedure)
     IS DISTINCT FROM '445e03b1cd2b37ec832b37d5c5258a28' THEN
    RAISE EXCEPTION 'wider-files file 6: the live cat_export_rows is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.import_readonly_ignored(text,jsonb)'::regprocedure)
     IS DISTINCT FROM 'c8f6aba452cb9bc629cdb072e2c6821a' THEN
    RAISE EXCEPTION 'wider-files file 6: the live import_readonly_ignored is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the export and the read-only column
CREATE OR REPLACE FUNCTION public.cat_export_rows(p_scope uuid)
RETURNS jsonb
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH scoped AS (
    SELECT c.* FROM public.categories c
     WHERE p_scope IS NULL
        OR c.id IN (SELECT d.id FROM public.cat_descendants(p_scope) d)
  ),
  edge AS (
    SELECT s.id AS cat_id, e.parent_id, e.display_order
      FROM scoped s
      LEFT JOIN LATERAL public.cat_primary_pointer(s.id) e ON TRUE
  ),
  path AS (
    WITH RECURSIVE up AS (
      SELECT c.id AS cat_id, c.id AS node, c.slug::text AS acc, 0 AS depth
        FROM scoped c
      UNION ALL
      SELECT u.cat_id, e.parent_id, pc.slug || '/' || u.acc, u.depth + 1
        FROM up u
        JOIN LATERAL public.cat_primary_pointer(u.node) e ON TRUE
        JOIN public.categories pc ON pc.id = e.parent_id
       WHERE u.depth < 20
    )
    SELECT DISTINCT ON (cat_id) cat_id, acc FROM up ORDER BY cat_id, depth DESC
  ),
  sec AS (
    SELECT p.child_id AS cat_id,
           array_agg(pc.slug ORDER BY pc.slug) AS slugs
      FROM public.category_tree_pointers p
      JOIN public.categories pc ON pc.id = p.parent_id
      JOIN edge e ON e.cat_id = p.child_id
     WHERE e.parent_id IS NULL OR p.parent_id <> e.parent_id
     GROUP BY p.child_id
  ),
  -- the codes of an except list, a read-only column; the whole scope is the markets cell
  excl AS (
    SELECT s.id AS category_id, substr(public.catalog_scope_text(s.market_scope), 8) AS codes
      FROM scoped s
     WHERE public.catalog_scope_text(s.market_scope) LIKE 'except=%'
  ),
  lst AS (
    SELECT l.category_id, count(*)::int AS n
      FROM public.listings l WHERE l.status = 'active' GROUP BY l.category_id
  )
  SELECT COALESCE(jsonb_agg(obj ORDER BY obj->>'category_path'), '[]'::jsonb)
    FROM (
      SELECT jsonb_build_object(
               'category_path', COALESCE(pa.acc, s.slug),
               'category_slug', s.slug,
               'parent_slug', COALESCE(pp.slug, ''),
               'name_en', s.name_en,
               'name_am', COALESCE(tr.value, ''),
               'display_order', COALESCE(e.display_order, s.display_order)::text,
               'is_active', CASE WHEN s.is_active THEN 'true' ELSE 'false' END,
               'allow_listings', CASE WHEN s.allow_listings THEN 'true' ELSE 'false' END,
               'is_catchall', CASE WHEN s.is_catchall THEN 'true' ELSE 'false' END,
               'price_enabled', CASE WHEN s.price_enabled THEN 'true' ELSE 'false' END,
               'expiry_days', COALESCE(s.expiry_days::text, ''),
               -- DEC-052 / DEC-067 — the three editable cells, after expiry_days.
               'capabilities', array_to_string(COALESCE(s.capabilities, '{}'), '|'),
               'default_price_period', COALESCE(s.default_price_period, ''),
               'price_period_locked', CASE WHEN s.price_period_locked THEN 'true' ELSE 'false' END,
               'icon', COALESCE(s.icon, ''),
               'visible_from', COALESCE(to_char(s.visible_from AT TIME ZONE 'UTC',
                                                'YYYY-MM-DD"T"HH24:MI:SS"Z"'), ''),
               'visible_until', COALESCE(to_char(s.visible_until AT TIME ZONE 'UTC',
                                                 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), ''),
               'excluded_country_codes', COALESCE(x.codes, ''),
               'markets', public.catalog_scope_text(s.market_scope),
               'secondary_parents', array_to_string(COALESCE(sc.slugs, '{}'), '|'),
               'listing_count', COALESCE(li.n, 0)::text,
               'origin_scope', COALESCE((SELECT c2.slug FROM public.categories c2
                                          WHERE c2.id = p_scope), '')
             ) AS obj
        FROM scoped s
        LEFT JOIN edge e ON e.cat_id = s.id
        LEFT JOIN public.categories pp ON pp.id = e.parent_id
        LEFT JOIN path pa ON pa.cat_id = s.id
        LEFT JOIN sec sc ON sc.cat_id = s.id
        LEFT JOIN excl x ON x.category_id = s.id
        LEFT JOIN lst li ON li.category_id = s.id
        LEFT JOIN public.entity_translations tr
               ON tr.entity_type = 'category' AND tr.entity_id = s.id
              AND tr.field = 'name' AND tr.lang_code = public.language_code('pair')
    ) q
$function$;
REVOKE ALL ON FUNCTION public.cat_export_rows(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cat_export_rows(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.import_readonly_ignored(p_kind text, p_rows jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_out   jsonb := '[]'::jsonb;
  v_map   jsonb := '{}'::jsonb;
  v_cols  text[];
  v_row   jsonb;
  v_num   int;
  v_id    text;
  v_truth jsonb;
  v_col   text;
BEGIN
  IF p_kind = 'definitions' THEN
    -- IE-4b — label_am has LEFT this list: it is an editable column now.
    v_cols := ARRAY['is_per_variant','direct_link_count'];
    SELECT COALESCE(jsonb_object_agg(d->>'attribute_key', d), '{}'::jsonb) INTO v_map
      FROM jsonb_array_elements(public.attr_export_payload(NULL)->'definitions') d;

  ELSIF p_kind = 'links' THEN
    v_cols := ARRAY['category_path','origin'];
    SELECT COALESCE(jsonb_object_agg((l->>'category_slug') || '/' || (l->>'attribute_key'), l),
                    '{}'::jsonb) INTO v_map
      FROM jsonb_array_elements(public.attr_export_payload(NULL)->'links') l;

  ELSIF p_kind = 'categories' THEN
    -- origin_scope names the download, not the row: never compared, never applied.
    -- IE-4a — name_am has LEFT this list: it is an editable column now.
    v_cols := ARRAY['category_path','is_catchall','listing_count','excluded_country_codes'];
    SELECT COALESCE(jsonb_object_agg(c->>'category_slug', c), '{}'::jsonb) INTO v_map
      FROM jsonb_array_elements(public.cat_export_rows(NULL)) c;

  ELSE
    RAISE EXCEPTION 'unknown import kind';
  END IF;

  FOR v_row IN SELECT value FROM jsonb_array_elements(COALESCE(p_rows, '[]'::jsonb))
  LOOP
    v_num := COALESCE(public.cat_int(v_row->>'row'), 0);

    IF p_kind = 'definitions' THEN
      v_id := btrim(COALESCE(v_row->>'attribute_key',''));
    ELSIF p_kind = 'links' THEN
      v_id := btrim(COALESCE(v_row->>'category_slug','')) || '/'
              || btrim(COALESCE(v_row->>'attribute_key',''));
    ELSE
      v_id := lower(btrim(COALESCE(v_row->>'category_slug','')));
    END IF;

    v_truth := v_map -> v_id;
    CONTINUE WHEN v_truth IS NULL OR jsonb_typeof(v_truth) <> 'object';

    FOREACH v_col IN ARRAY v_cols LOOP
      CONTINUE WHEN NOT (v_row ? v_col);
      -- IE-6 (INC-181) — AN EMPTY CELL IS "NOT PROVIDED", never an edit. Only a
      -- NON-EMPTY read-only cell that differs from the truth is reported.
      CONTINUE WHEN btrim(COALESCE(v_row->>v_col, '')) = '';
      IF public.import_norm(v_col, v_row->>v_col)
         IS DISTINCT FROM public.import_norm(v_col, v_truth->>v_col) THEN
        v_out := v_out || jsonb_build_object(
          'file', p_kind, 'row', v_num, 'column', v_col,
          'key', COALESCE(NULLIF(btrim(COALESCE(v_row->>'attribute_key','')), ''),
                          btrim(COALESCE(v_row->>'category_slug',''))));
      END IF;
    END LOOP;
  END LOOP;

  RETURN v_out;
END $function$;
REVOKE ALL ON FUNCTION public.import_readonly_ignored(text, jsonb) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------ 2. the plan (computed insertion)
DO $wf6plan$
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
  v_pairs    text[][] := ARRAY[
      ['  v_bkey text;' || chr(10) || 'BEGIN',
       '  v_bkey text;' || chr(10) || '  -- the scope cell in its text form, or NULL when the file does not carry the column' || chr(10) || '  v_markets text;' || chr(10) || '  v_cell jsonb;' || chr(10) || 'BEGIN'],
      ['    v_lock := public.cat_text(v_row->>''price_period_locked'');' || chr(10) || '',
       '    v_lock := public.cat_text(v_row->>''price_period_locked'');' || chr(10) || '' || chr(10) || '    -- the scope cell: absent, the stored scope stands; blank, it is cleared; the one text form sets it' || chr(10) || '    v_markets := NULL;' || chr(10) || '    IF v_row ? ''markets'' THEN' || chr(10) || '      v_cell := public.catalog_scope_read(v_row->>''markets'');' || chr(10) || '      IF public.catalog_scope_fault(v_cell, NULL) THEN' || chr(10) || '        v_ref := v_ref || jsonb_build_object(''file'',''categories'',''row'',v_num,''key'',v_slug,' || chr(10) || '                                             ''reason'',''badValue'',''detail'',''markets'');' || chr(10) || '        CONTINUE;' || chr(10) || '      END IF;' || chr(10) || '      v_markets := public.catalog_scope_text(v_cell);' || chr(10) || '    END IF;' || chr(10) || ''],
      ['          ''excluded_country_codes'', to_jsonb(public.cat_pipe(v_row->>''excluded_country_codes'')),' || chr(10) || '',
       ''],
      ['        || CASE WHEN v_row ? ''capabilities''' || chr(10) || '                THEN jsonb_build_object(''capabilities'', to_jsonb(v_caps))' || chr(10) || '                ELSE ''{}''::jsonb END',
       '        || CASE WHEN v_markets <> ''''' || chr(10) || '                THEN jsonb_build_object(''markets'', v_markets)' || chr(10) || '                ELSE ''{}''::jsonb END' || chr(10) || '        || CASE WHEN v_row ? ''capabilities''' || chr(10) || '                THEN jsonb_build_object(''capabilities'', to_jsonb(v_caps))' || chr(10) || '                ELSE ''{}''::jsonb END'],
      ['    IF public.cat_pipe(v_row->>''excluded_country_codes'')' || chr(10) || '       IS DISTINCT FROM public.cat_pipe(v_cur->>''excluded_country_codes'') THEN' || chr(10) || '      IF EXISTS (SELECT 1 FROM unnest(public.cat_pipe(v_row->>''excluded_country_codes'')) code' || chr(10) || '                  WHERE NOT EXISTS (SELECT 1 FROM public.countries c' || chr(10) || '                                    WHERE lower(c.code) = code)) THEN' || chr(10) || '        v_ref := v_ref || jsonb_build_object(''file'',''categories'',''row'',v_num,''key'',v_slug,' || chr(10) || '                                             ''reason'',''unknownCountry'');' || chr(10) || '        CONTINUE;' || chr(10) || '      END IF;' || chr(10) || '      v_delta := v_delta || jsonb_build_object(''excluded_country_codes'',' || chr(10) || '                    to_jsonb(public.cat_pipe(v_row->>''excluded_country_codes'')));' || chr(10) || '    END IF;' || chr(10) || '' || chr(10) || '',
       '    IF v_markets IS NOT NULL AND v_markets IS DISTINCT FROM COALESCE(v_cur->>''markets'', '''') THEN' || chr(10) || '      v_delta := v_delta || jsonb_build_object(''markets'', v_markets);' || chr(10) || '    END IF;' || chr(10) || '' || chr(10) || '']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), l.lanname, p.prosecdef,
         p.provolatile, coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_lang, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
   WHERE p.oid = 'public.cat_import_plan(jsonb,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM 'e3d3f9e586a9b2a809a1ee3aa2c1cd47' THEN
    RAISE EXCEPTION 'wider-files file 6: cat_import_plan is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> 1 THEN
      RAISE EXCEPTION 'wider-files file 6: cat_import_plan: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM '67fc5da2f1f2b1ef9d2ba33032f4c453' THEN
    RAISE EXCEPTION 'wider-files file 6: cat_import_plan: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.cat_import_plan(%s) RETURNS %s LANGUAGE %s %s SECURITY %s SET search_path = public AS $wf6planb$%s$wf6planb$',
    v_args, v_result, v_lang,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.cat_import_plan(jsonb,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '67fc5da2f1f2b1ef9d2ba33032f4c453') THEN
    RAISE EXCEPTION 'wider-files file 6: cat_import_plan drifted in its header, grants or body after the redeclaration';
  END IF;
END $wf6plan$;
REVOKE ALL ON FUNCTION public.cat_import_plan(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cat_import_plan(jsonb, text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-6
-- (a) grants; (b) an export planned again changes nothing; (c) each cell in the plan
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
  IF has_function_privilege('authenticated', 'public.cat_export_rows(uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.cat_import_plan(jsonb,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.import_readonly_ignored(text,jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 6 proof (a): a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 6 proof: no free scratch codes';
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

    -- (b)
    v_one := public.cat_export_row(v_r1) || jsonb_build_object('row', '2');
    v_two := public.cat_export_row(v_r2) || jsonb_build_object('row', '3');
    IF v_one ->> 'markets' IS DISTINCT FROM 'except=' || v_m1 OR v_one ->> 'excluded_country_codes' IS DISTINCT FROM v_m1
       OR v_two ->> 'markets' IS DISTINCT FROM '' OR v_two ->> 'excluded_country_codes' IS DISTINCT FROM '' THEN
      RAISE EXCEPTION 'wider-files file 6 proof (b): the export answered % and %', v_one, v_two;
    END IF;
    v_plan := public.cat_import_plan(jsonb_build_array(v_one, v_two), NULL);
    IF (v_plan -> 'counts' ->> 'unchanged')::int <> 2 OR v_plan -> 'refusals' <> '[]'::jsonb THEN
      RAISE EXCEPTION 'wider-files file 6 proof (b): the export planned again answered %', v_plan;
    END IF;

    -- (c) absent and blank leave or clear, a good cell sets, a bad one refuses by the column's name; the read-only
    -- codes change nothing and are named as ignored
    FOR v_case IN SELECT e.value FROM jsonb_array_elements(jsonb_build_array(
        jsonb_build_object('row', v_one - 'markets', 'want', '-'),
        jsonb_build_object('row', v_one || jsonb_build_object('markets', ''), 'want', 'markets='),
        jsonb_build_object('row', v_two || jsonb_build_object('markets', '  '), 'want', '-'),
        jsonb_build_object('row', v_two || jsonb_build_object('markets', ' only = ' || lower(v_m2)), 'want', 'markets=only=' || v_m2),
        jsonb_build_object('row', v_two || jsonb_build_object('markets', 'only=' || v_m3), 'want', 'badValue:markets'),
        jsonb_build_object('row', v_two || jsonb_build_object('markets', 'every'), 'want', 'badValue:markets'),
        jsonb_build_object('row', v_one || jsonb_build_object('excluded_country_codes', v_m2), 'want', '-'))) e LOOP
      v_plan := public.cat_import_plan(jsonb_build_array(v_case -> 'row'), NULL);
      v_got := coalesce(
        (SELECT (x.value ->> 'reason') || ':' || (x.value ->> 'detail') FROM jsonb_array_elements(v_plan -> 'refusals') x),
        (SELECT 'markets=' || (x.value -> 'fields' ->> 'markets') FROM jsonb_array_elements(v_plan -> 'items') x
          WHERE x.value ->> 'detail' = 'markets'),
        '-');
      IF v_got IS DISTINCT FROM v_case ->> 'want' THEN
        RAISE EXCEPTION 'wider-files file 6 proof (c): % answered %', v_case, v_plan;
      END IF;
    END LOOP;
    v_got := public.import_readonly_ignored('categories',
               jsonb_build_array(v_one || jsonb_build_object('excluded_country_codes', v_m2)))::text;
    IF v_got NOT LIKE '%"column": "excluded_country_codes"%' THEN
      RAISE EXCEPTION 'wider-files file 6 proof (c): the read-only edit was not named: %', v_got;
    END IF;

    RAISE EXCEPTION 'wider-files-file-6-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-6-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wf6-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf6-%') THEN
    RAISE EXCEPTION 'wider-files file 6 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-6

INSERT INTO public.migration_marks (version) VALUES ('20261229160500') ON CONFLICT DO NOTHING;
