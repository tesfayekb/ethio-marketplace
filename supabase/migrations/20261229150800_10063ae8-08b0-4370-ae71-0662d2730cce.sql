-- e2e-areas: admin-attributes, admin-imports
-- cursor-wider-market-files, file 9: the attribute files' export and plan carry the scope and the examples
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S4 F1):
--   attr_export_payload writes definitions.markets and links.markets, links.example_use, last;
--   attr_import_plan (by computed insertion) reads them as filter_rank is read, and refuses an answer's code with
--   no market row (badOption <key>|<value>|badMarkets).
-- Chained after file 8 (mark 20261229160700).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160700') THEN
    RAISE EXCEPTION 'wider-files file 9: the mark 20261229160700 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160800') THEN
    RAISE EXCEPTION 'wider-files file 9: this file is already applied (mark 20261229160800)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.attr_export_payload(text)'::regprocedure)
     IS DISTINCT FROM 'b5055ed0f321c16d56606d9b7136f995' THEN
    RAISE EXCEPTION 'wider-files file 9: the live attr_export_payload is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the export
CREATE OR REPLACE FUNCTION public.attr_export_payload(p_scope_slug text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $function$
DECLARE
  v_defs  jsonb;
  v_links jsonb;
  v_scope uuid;
  v_keys  text[];
BEGIN
  IF p_scope_slug IS NOT NULL THEN
    SELECT c.id INTO v_scope FROM public.categories c WHERE c.slug = p_scope_slug;
    IF v_scope IS NULL THEN
      PERFORM public.door_refuse('unknownCategory');
    END IF;
  END IF;

  -- INH-1: both walks follow the PRIMARY lineage only.
  WITH RECURSIVE scope AS (
    SELECT v_scope AS id, 0 AS d
    UNION ALL
    SELECT c.id, s.d + 1
      FROM scope s
      JOIN public.categories c ON public.cat_primary_parent(c.id) = s.id
     WHERE s.d < 10
  ),
  anc AS (
    SELECT c.id AS cat_id, c.id AS src_id, 0 AS depth
      FROM public.categories c
    UNION ALL
    SELECT a.cat_id, public.cat_primary_parent(a.src_id), a.depth + 1
      FROM anc a
     WHERE a.depth < 10
       AND public.cat_primary_parent(a.src_id) IS NOT NULL
  ),
  pathq AS (
    SELECT c.id, c.id AS cur, c.name_en::text AS path, 0 AS d
      FROM public.categories c
    UNION ALL
    -- INC-306 / DEC-080 — the home is the one home reader's verdict; the walk
    -- stops where it answers NULL (a root).
    SELECT q.id, pp.parent_id, cp.name_en || ' / ' || q.path, q.d + 1
      FROM pathq q
      JOIN LATERAL (
             SELECT public.cat_primary_parent(q.cur) AS parent_id
           ) pp ON pp.parent_id IS NOT NULL
      JOIN public.categories cp ON cp.id = pp.parent_id
     WHERE q.d < 10
  ),
  best_path AS (
    SELECT DISTINCT ON (id) id, path FROM pathq ORDER BY id, d DESC
  ),
  eff AS (
    SELECT DISTINCT ON (anc.cat_id, l.attribute_id)
           anc.cat_id,
           l.attribute_id,
           l.is_required,
           l.is_filterable,
           l.card_rank,
           l.filter_rank,
           l.fact_rank,
           -- M-MAINT-2 Part B — the two per-link cells travel with the link.
           l.allowed_options,
           l.default_value,
           -- M-MAINT-3b — and the D24 condition.
           l.visible_when,
           -- M-ORDER — the link's own display_order travels with it.
           l.display_order,
           public.catalog_scope_text(l.market_scope) AS scope_text,
           l.example_use,
           src.slug AS origin
      FROM anc
      JOIN public.category_attribute_links l ON l.category_id = anc.src_id
      JOIN public.categories src ON src.id = anc.src_id
     WHERE p_scope_slug IS NULL OR anc.cat_id IN (SELECT s.id FROM scope s)
     ORDER BY anc.cat_id, l.attribute_id, anc.depth ASC, src.slug
  )
  SELECT COALESCE(jsonb_agg(r.row ORDER BY r.path, r.attr_key), '[]'::jsonb)
    INTO v_links
    FROM (
      SELECT bp.path,
             a.attr_key,
             jsonb_build_object(
               'category_path', bp.path,
               'category_slug', c.slug,
               'attribute_key', a.attr_key,
               'is_required', CASE WHEN eff.is_required THEN 'true' ELSE 'false' END,
               'is_filterable', CASE WHEN eff.is_filterable THEN 'true' ELSE 'false' END,
               'card_rank', COALESCE(eff.card_rank::text, ''),
               -- Stage 5 (contract 3): the filter order, after card_rank.
               'filter_rank', COALESCE(eff.filter_rank::text, ''),
               'origin', COALESCE(eff.origin, ''),
               -- the two new cells, AFTER the existing ones (round-trip shape)
               'allowed_options', COALESCE(array_to_string(eff.allowed_options, '|'), ''),
               'default_value', COALESCE(
                 CASE WHEN eff.default_value IS NULL THEN NULL
                      WHEN jsonb_typeof(eff.default_value) = 'array'
                        THEN (SELECT string_agg(t.v, '|')
                                FROM jsonb_array_elements_text(eff.default_value) AS t(v))
                      ELSE eff.default_value #>> '{}' END,
                 ''),
               -- M-MAINT-3b — the condition, AFTER default_value, as
               -- '<sibling key>=<value>|<value>…'. NULL → '' (a blank cell
               -- changes nothing on re-import, so the export round-trips).
               'visible_when', COALESCE(
                 CASE WHEN eff.visible_when IS NULL
                        OR jsonb_typeof(eff.visible_when) = 'null' THEN NULL
                      ELSE (eff.visible_when->>'key') || '='
                           || (SELECT string_agg(t.v, '|')
                                 FROM jsonb_array_elements_text(eff.visible_when->'in') AS t(v))
                           -- M6 / INC-381 — the second pair as '&<key>=<value>|…'.
                           || CASE WHEN jsonb_typeof(eff.visible_when->'and') = 'object'
                                   THEN '&' || (eff.visible_when->'and'->>'key') || '='
                                        || (SELECT string_agg(t.v, '|')
                                              FROM jsonb_array_elements_text(eff.visible_when->'and'->'in') AS t(v))
                                   ELSE '' END
                 END,
                 ''),
               -- M-ORDER — display_order, AFTER visible_when, plain text.
               'display_order', COALESCE(eff.display_order::text, ''),
               -- B19 M2 (D201 §4) — the key-facts rank 1–4, LAST, plain text; NULL → ''.
               'fact_rank', COALESCE(eff.fact_rank::text, ''),
               'markets', eff.scope_text,
               'example_use', COALESCE(eff.example_use, '')
             ) AS row
        FROM eff
        JOIN public.categories c ON c.id = eff.cat_id
        JOIN public.attributes a ON a.id = eff.attribute_id
        JOIN best_path bp ON bp.id = eff.cat_id
    ) r;

  SELECT array_agg(DISTINCT x->>'attribute_key')
    INTO v_keys
    FROM jsonb_array_elements(v_links) x;

  SELECT COALESCE(jsonb_agg(d.row ORDER BY d.attr_key), '[]'::jsonb)
    INTO v_defs
    FROM (
      SELECT a.attr_key,
             jsonb_build_object(
               'attribute_key', a.attr_key,
               'label_en', COALESCE(a.name_en, ''),
               'label_am', COALESCE(t.value, a.name_am, ''),
               'type', COALESCE(a.attr_type, ''),
               'options', COALESCE(
                 (SELECT string_agg(o.x, '|' ORDER BY o.ord)
                    FROM jsonb_array_elements_text(
                           CASE WHEN jsonb_typeof(a.options) = 'array'
                                THEN a.options ELSE '[]'::jsonb END
                         ) WITH ORDINALITY AS o(x, ord)),
                 ''),
               'depends_on', COALESCE(
                 (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on), ''),
               -- DEC-050 L2b-mig — the nine v2 cells, plain text, NULL → ''.
               'unit', COALESCE(a.unit, ''),
               -- M8c / C5 — the Amharic unit, after unit.
               'unit_am', COALESCE(a.unit_am, ''),
               'min', COALESCE(a.min_bound, ''),
               'max', COALESCE(a.max_bound, ''),
               'decimals', COALESCE(a.decimals::text, ''),
               'format', COALESCE(a.format, ''),
               'preset', COALESCE(a.preset, ''),
               'max_length', COALESCE(a.max_length::text, ''),
               'help_text_en', COALESCE(a.help_text_en, ''),
               'help_text_am', COALESCE(a.help_text_am, ''),
               'is_per_variant', '',
               'direct_link_count',
                 (SELECT count(*)::text FROM public.category_attribute_links l
                   WHERE l.attribute_id = a.id),
               'markets', public.catalog_scope_text(a.market_scope)
             ) AS row
        FROM public.attributes a
        LEFT JOIN public.entity_translations t
               ON t.entity_type = 'attribute'
              AND t.entity_id = a.id
              AND t.field = 'label'
              AND t.lang_code = public.language_code('pair')
              AND t.status = 'approved'
       WHERE p_scope_slug IS NULL
          OR a.attr_key = ANY(COALESCE(v_keys, ARRAY[]::text[]))
    ) d;

  RETURN jsonb_build_object('definitions', v_defs, 'links', v_links);
END $function$;
REVOKE ALL ON FUNCTION public.attr_export_payload(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.attr_export_payload(text) TO service_role;

-- ------------------------------------------------------------ 2. the plan (computed insertion)
DO $wf9plan$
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
      ['  v_clash      text;' || chr(10) || 'BEGIN',
       '  v_clash      text;' || chr(10) || '  -- the scope and examples cells of the two files' || chr(10) || '  v_scope_set  boolean;' || chr(10) || '  v_scope      jsonb;' || chr(10) || '  v_use_set    boolean;' || chr(10) || '  v_use        text;' || chr(10) || '  v_code_value text;' || chr(10) || 'BEGIN'],
      ['        ''file'',''definitions'',''row'',v_row,''key'',v_key,''reason'',''badOption'',''detail'',v_optmsg);' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;' || chr(10) || '',
       '        ''file'',''definitions'',''row'',v_row,''key'',v_key,''reason'',''badOption'',''detail'',v_optmsg);' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;' || chr(10) || '' || chr(10) || '    -- an answer''s markets name market rows only' || chr(10) || '    IF NOT v_opt_same THEN' || chr(10) || '      SELECT o.value ->> ''value'' INTO v_code_value' || chr(10) || '        FROM jsonb_array_elements(v_options) WITH ORDINALITY o(value, n)' || chr(10) || '       WHERE jsonb_typeof(o.value -> ''markets'') = ''object''' || chr(10) || '         AND public.catalog_scope_fault(o.value -> ''markets'', NULL)' || chr(10) || '       ORDER BY o.n LIMIT 1;' || chr(10) || '      IF FOUND THEN' || chr(10) || '        v_refusals := v_refusals || jsonb_build_object(' || chr(10) || '          ''file'',''definitions'',''row'',v_row,''key'',v_key,''reason'',''badOption'',' || chr(10) || '          ''detail'', v_key || ''|'' || v_code_value || ''|badMarkets'');' || chr(10) || '        CONTINUE;' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || ''],
      ['    IF v_att.id IS NULL THEN' || chr(10) || '      v_cell_change := (v_cells <> ''{}''::jsonb);',
       '    -- the question''s own scope: absent, the stored one stands; blank, it is cleared; a good one sets it' || chr(10) || '    v_scope_set := e ? ''markets'';' || chr(10) || '    v_scope := CASE WHEN v_scope_set THEN public.catalog_scope_read(e ->> ''markets'') END;' || chr(10) || '    IF v_scope_set AND public.catalog_scope_fault(v_scope, v_key) THEN' || chr(10) || '      v_refusals := v_refusals || jsonb_build_object(' || chr(10) || '        ''file'',''definitions'',''row'',v_row,''key'',v_key,''reason'',''badValue'',''detail'',''markets'',''value'', e ->> ''markets'');' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;' || chr(10) || '' || chr(10) || '    IF v_att.id IS NULL THEN' || chr(10) || '      v_cell_change := (v_cells <> ''{}''::jsonb);'],
      ['      ''cells'', v_cells, ''cell_change'', v_cell_change);',
       '      ''cells'', v_cells, ''cell_change'', v_cell_change,' || chr(10) || '      ''scope_set'', v_scope_set, ''scope'', v_scope,' || chr(10) || '      ''scope_change'', v_scope_set AND public.catalog_scope_text(v_scope)' || chr(10) || '                                      IS DISTINCT FROM public.catalog_scope_text(v_att.market_scope));'],
      ['       OR COALESCE((v_entry->>''cell_change'')::boolean, false)' || chr(10) || '       OR v_dep_change THEN',
       '       OR COALESCE((v_entry->>''cell_change'')::boolean, false)' || chr(10) || '       OR COALESCE((v_entry->>''scope_change'')::boolean, false)' || chr(10) || '       OR v_dep_change THEN'],
      ['    v_link := NULL;' || chr(10) || '    IF v_attr_id IS NOT NULL THEN',
       '    -- the link''s scope and examples: absent, the stored values stand; blank, cleared; a good value sets them' || chr(10) || '    v_scope_set := e ? ''markets'';' || chr(10) || '    v_scope := CASE WHEN v_scope_set THEN public.catalog_scope_read(e ->> ''markets'') END;' || chr(10) || '    IF v_scope_set AND public.catalog_scope_fault(v_scope, v_key) THEN' || chr(10) || '      v_refusals := v_refusals || jsonb_build_object(' || chr(10) || '        ''file'',''links'',''row'',v_row,''key'',v_key,''reason'',''badValue'',' || chr(10) || '        ''category'', v_cat.slug, ''detail'', ''markets'', ''value'', e ->> ''markets'');' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;' || chr(10) || '    v_use_set := e ? ''example_use'';' || chr(10) || '    v_use := NULLIF(btrim(COALESCE(e ->> ''example_use'', '''')), '''');' || chr(10) || '    IF v_use NOT IN (''lead'', ''never'') THEN' || chr(10) || '      v_refusals := v_refusals || jsonb_build_object(' || chr(10) || '        ''file'',''links'',''row'',v_row,''key'',v_key,''reason'',''badValue'',' || chr(10) || '        ''category'', v_cat.slug, ''detail'', ''example_use'', ''value'', v_use);' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;' || chr(10) || '' || chr(10) || '    v_link := NULL;' || chr(10) || '    IF v_attr_id IS NOT NULL THEN'],
      ['       OR (v_filter_set AND v_link.filter_rank IS DISTINCT FROM v_filter) THEN',
       '       OR (v_filter_set AND v_link.filter_rank IS DISTINCT FROM v_filter)' || chr(10) || '       OR (v_scope_set AND public.catalog_scope_text(v_link.market_scope)' || chr(10) || '                           IS DISTINCT FROM public.catalog_scope_text(v_scope))' || chr(10) || '       OR (v_use_set AND v_link.example_use IS DISTINCT FROM v_use) THEN'],
      ['      ''filter_rank'', CASE WHEN v_filter IS NULL THEN '''' ELSE v_filter::text END);',
       '      ''filter_rank'', CASE WHEN v_filter IS NULL THEN '''' ELSE v_filter::text END,' || chr(10) || '      ''scope_set'', v_scope_set, ''scope'', v_scope,' || chr(10) || '      ''use_set'', v_use_set, ''use'', v_use);']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), l.lanname, p.prosecdef,
         p.provolatile, coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_lang, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
   WHERE p.oid = 'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '10f663c0c9109c5cba45daec68c40c10' THEN
    RAISE EXCEPTION 'wider-files file 9: attr_import_plan is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> 1 THEN
      RAISE EXCEPTION 'wider-files file 9: attr_import_plan: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM 'ccbeb68b5c39de264868c56e2f3a4bb5' THEN
    RAISE EXCEPTION 'wider-files file 9: attr_import_plan: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.attr_import_plan(%s) RETURNS %s LANGUAGE %s %s SECURITY %s SET search_path = public AS $wf9planb$%s$wf9planb$',
    v_args, v_result, v_lang,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'ccbeb68b5c39de264868c56e2f3a4bb5') THEN
    RAISE EXCEPTION 'wider-files file 9: attr_import_plan drifted in its header, grants or body after the redeclaration';
  END IF;
END $wf9plan$;
REVOKE ALL ON FUNCTION public.attr_import_plan(jsonb, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.attr_import_plan(jsonb, jsonb, text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-9
-- (a) grants; (b) an export planned again changes nothing; (c) each cell of both files in the plan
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
  v_cat    uuid;
  v_q      text;
  v_q1     uuid;
  v_q2     uuid;
  v_opts   jsonb;
  v_pay    jsonb;
  v_defs   jsonb;
  v_lnks   jsonb;
  v_d      jsonb;
  v_l      jsonb;
  v_plan   jsonb;
  v_case   jsonb;
  v_got    text;
BEGIN
  IF has_function_privilege('authenticated', 'public.attr_export_payload(text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.attr_import_plan(jsonb,jsonb,text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.attr_import_plan(jsonb,jsonb,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 9 proof (a): a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf9-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 9 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cat', v_tag || '-cat', true, true, 9998) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9998);
    v_opts := jsonb_build_array(jsonb_build_object('value', 'a', 'label_en', 'A'),
                jsonb_build_object('value', 'b', 'label_en', 'B', 'markets', jsonb_build_object('only', jsonb_build_array(v_m1))));
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, market_scope)
    VALUES (v_q || '_one', 'One', 'single_select', v_opts, jsonb_build_object('except', jsonb_build_array(v_m2)))
    RETURNING id INTO v_q1;
    INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_q || '_two', 'Two', 'text') RETURNING id INTO v_q2;
    INSERT INTO public.category_attribute_links
      (category_id, attribute_id, is_required, is_filterable, display_order, market_scope, example_use)
    VALUES (v_cat, v_q1, false, false, 1, jsonb_build_object('only', jsonb_build_array(v_m1)), 'lead'),
           (v_cat, v_q2, false, false, 2, NULL, NULL);

    -- (b)
    v_pay := public.attr_export_payload(v_tag || '-cat');
    SELECT jsonb_agg(x.value || jsonb_build_object('row', (x.n + 1)::text) ORDER BY x.n) INTO v_defs
      FROM jsonb_array_elements(v_pay -> 'definitions') WITH ORDINALITY x(value, n);
    SELECT jsonb_agg(x.value || jsonb_build_object('row', (x.n + 1)::text) ORDER BY x.n) INTO v_lnks
      FROM jsonb_array_elements(v_pay -> 'links') WITH ORDINALITY x(value, n);
    v_d := v_defs -> 0;
    v_l := v_lnks -> 0;
    IF v_d ->> 'markets' IS DISTINCT FROM 'except=' || v_m2 OR v_d ->> 'options' NOT LIKE '%"markets"%'
       OR v_l ->> 'markets' IS DISTINCT FROM 'only=' || v_m1 OR v_l ->> 'example_use' IS DISTINCT FROM 'lead'
       OR v_lnks -> 1 ->> 'markets' IS DISTINCT FROM '' OR v_lnks -> 1 ->> 'example_use' IS DISTINCT FROM '' THEN
      RAISE EXCEPTION 'wider-files file 9 proof (b): the export answered %', v_pay;
    END IF;
    v_plan := public.attr_import_plan(v_defs, v_lnks, v_tag || '-cat');
    IF v_plan -> 'refusals' <> '[]'::jsonb
       OR EXISTS (SELECT 1 FROM jsonb_array_elements((v_plan -> 'definitions') || (v_plan -> 'links')) x
                   WHERE x.value ->> 'change' <> 'none') THEN
      RAISE EXCEPTION 'wider-files file 9 proof (b): the export planned again answered %', v_plan;
    END IF;

    -- (c)
    FOR v_case IN SELECT e.value FROM jsonb_array_elements(jsonb_build_array(
        jsonb_build_object('d', v_d - 'markets', 'want', 'none:-'),
        jsonb_build_object('d', v_d || jsonb_build_object('markets', ''), 'want', 'change:'),
        jsonb_build_object('d', v_d || jsonb_build_object('markets', 'only=' || v_m2), 'want', 'change:only=' || v_m2),
        jsonb_build_object('d', v_d || jsonb_build_object('markets', 'only=' || v_m3), 'want', 'badValue:markets'),
        jsonb_build_object('d', v_d || jsonb_build_object('options', replace(v_d ->> 'options', v_m1, v_m3)),
                           'want', 'badOption:' || v_q || '_one|b|badMarkets'),
        jsonb_build_object('l', (v_l - 'markets') - 'example_use', 'want', 'none:-'),
        jsonb_build_object('l', v_l || jsonb_build_object('markets', ''), 'want', 'change:'),
        jsonb_build_object('l', v_l || jsonb_build_object('markets', 'except=' || v_m2), 'want', 'change:except=' || v_m2),
        jsonb_build_object('l', v_l || jsonb_build_object('markets', 'every'), 'want', 'badValue:markets'),
        jsonb_build_object('l', v_l || jsonb_build_object('example_use', ''), 'want', 'change:only=' || v_m1),
        jsonb_build_object('l', v_l || jsonb_build_object('example_use', 'never'), 'want', 'change:only=' || v_m1),
        jsonb_build_object('l', v_l || jsonb_build_object('example_use', 'maybe'), 'want', 'badValue:example_use'),
        jsonb_build_object('l', v_l || jsonb_build_object('origin', 'another', 'markets', ''), 'want', 'none:-'))) e LOOP
      v_plan := CASE WHEN v_case ? 'd'
                     THEN public.attr_import_plan(jsonb_build_array(v_case -> 'd'), '[]'::jsonb, v_tag || '-cat')
                     ELSE public.attr_import_plan('[]'::jsonb, jsonb_build_array(v_case -> 'l'), v_tag || '-cat') END;
      v_got := coalesce(
        (SELECT (x.value ->> 'reason') || ':' || coalesce(x.value ->> 'detail', '') FROM jsonb_array_elements(v_plan -> 'refusals') x),
        (SELECT (x.value ->> 'change') || ':'
                || CASE WHEN x.value ->> 'change' = 'none' THEN '-' ELSE public.catalog_scope_text(x.value -> 'scope') END
           FROM jsonb_array_elements((v_plan -> 'definitions') || (v_plan -> 'links')) x));
      IF v_got IS DISTINCT FROM v_case ->> 'want' THEN
        RAISE EXCEPTION 'wider-files file 9 proof (c): % answered %', v_case, v_plan;
      END IF;
    END LOOP;

    RAISE EXCEPTION 'wider-files-file-9-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-9-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf9-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf9_%') THEN
    RAISE EXCEPTION 'wider-files file 9 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-9

INSERT INTO public.migration_marks (version) VALUES ('20261229160800') ON CONFLICT DO NOTHING;
