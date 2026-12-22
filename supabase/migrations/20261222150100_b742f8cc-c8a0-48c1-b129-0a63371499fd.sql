-- e2e-areas: admin-attributes, admin-categories, admin-imports
-- cursor-s5-a part A-2: the filter order, its export and its lint (brief docs/governance/briefs/cursor-s5-a.md
-- contract 3; the importer follows in the next file).
--   1. category_attribute_links.filter_rank: a link is a filter when it is filterable, holds a filter order and its
--      property is a pick-one, pick-several, yes-or-no or number.
--   2. attr_export_payload redeclared whole: the column after card_rank. Both admin_export_attributes answer the
--      payload and need no change of their own.
--   3. security_lints gains filter_rank_on_unfilterable_type.
-- Chained after the mark 20261222180000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: the mark 20261222180000 (file 1) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222180100') THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: a mark at or past 20261222180100 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c
              WHERE c.table_schema = 'public' AND c.table_name = 'category_attribute_links' AND c.column_name = 'filter_rank') THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: filter_rank already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.attr_export_payload(text)'::regprocedure)
       IS DISTINCT FROM 'a14fc95ce97eb134c649b4d78fda5b7e'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure)
       IS DISTINCT FROM 'c27f2d3efcd2c9ac7d907e75c0fc72e3' THEN
    RAISE EXCEPTION 'cursor-s5-a file 2: a live body is not the one this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the column
ALTER TABLE public.category_attribute_links
  ADD COLUMN filter_rank smallint CONSTRAINT category_attribute_links_filter_rank_check
    CHECK (filter_rank IS NULL OR filter_rank BETWEEN 1 AND 99);
COMMENT ON COLUMN public.category_attribute_links.filter_rank IS 'Cursor stage 5 (contract 3): the place of the property in the category''s filters, 1 to 99; NULL: not a filter.';

-- ------------------------------------------------------------ 2. attr_export_payload (whole from 20261129145200)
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
               'fact_rank', COALESCE(eff.fact_rank::text, '')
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
                   WHERE l.attribute_id = a.id)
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

-- ------------------------------------------------------------ 3. security_lints (whole from 20261209050600)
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
          AND NOT (r.name = 'account_panel' AND p.action = 'access'))),
    -- Stage 2 (DEC-575): a function other than the two verdicts and the table trigger that names the column which makes a
    -- text "AI approved" is a second writer of it (the pattern is split so this body does not name itself).
    jsonb_build_object('name', 'translation_ai_mark_writers', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = p.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_proc'::regclass
        WHERE n.nspname = 'public' AND dep.objid IS NULL
          -- INC-1550: the note column that carries the verdict's reading is named by the same writers, and by the two readers that list it
          AND (strpos(p.prosrc, 'ai_approved' || '_value') > 0 OR strpos(p.prosrc, 'ai' || '_note') > 0)
          AND p.proname NOT IN ('ui_translation_verdict', 'entity_translation_verdict', 'translation_ai_mark',
                                'admin_list_translations', 'admin_list_entity_translations'))),
    -- Stage 5 (contract 3): a link with a filter order whose property's type cannot be a filter.
    jsonb_build_object('name', 'filter_rank_on_unfilterable_type', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.category_attribute_links l
         JOIN public.attributes a ON a.id = l.attribute_id
        WHERE l.filter_rank IS NOT NULL
          AND a.attr_type NOT IN ('single_select', 'multi_select', 'boolean', 'number')))
  );
$sl$;
COMMENT ON FUNCTION public.security_lints() IS
  'Cursor lane C-1: the security lints; stage 5 adds filter_rank_on_unfilterable_type.';
REVOKE ALL ON FUNCTION public.security_lints() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.security_lints() TO service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-2
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_cat    uuid;
  v_sel    uuid;
  v_txt    uuid;
  v_key    text;
  v_doc    jsonb;
  v_before integer;
  v_state  text;
  v_msg    text;
  v_cases  text[][];
  i        integer;
BEGIN
  -- (a) the catalog
  v_cases := ARRAY[
    ['public.attr_export_payload(text)', 'b5055ed0f321c16d56606d9b7136f995'],
    ['public.security_lints()', '13ba9a63064fa4ceed6af4fb4ea03bb8']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_cases[i][1]::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 2 proof (a): the body or grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5a2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_sel_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_key, v_tag || ' pick', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_sel;
    INSERT INTO public.attributes (attr_key, name_en, attr_type)
    VALUES (v_key || '_txt', v_tag || ' text', 'text') RETURNING id INTO v_txt;

    -- (b) the export writes the rank of a link, and none for an unranked one
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank) VALUES (v_cat, v_sel, true, 7);
    v_doc := public.attr_export_payload(v_tag);
    IF (SELECT x.value ->> 'filter_rank' FROM jsonb_array_elements(v_doc -> 'links') x WHERE x.value ->> 'attribute_key' = v_key)
       IS DISTINCT FROM '7' THEN
      RAISE EXCEPTION 'cursor-s5-a file 2 proof (b): the export answered %', v_doc -> 'links';
    END IF;

    -- (c) the lint counts a ranked link whose property's type cannot be a filter, and no other
    SELECT (x.value ->> 'count')::integer INTO v_before FROM jsonb_array_elements(public.security_lints()) x
     WHERE x.value ->> 'name' = 'filter_rank_on_unfilterable_type';
    INSERT INTO public.category_attribute_links (category_id, attribute_id, filter_rank) VALUES (v_cat, v_txt, 2);
    IF v_before IS NULL OR (SELECT (x.value ->> 'count')::integer FROM jsonb_array_elements(public.security_lints()) x
                             WHERE x.value ->> 'name' = 'filter_rank_on_unfilterable_type') IS DISTINCT FROM v_before + 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 2 proof (c): the lint does not count the link';
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a2-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261222180100') ON CONFLICT DO NOTHING;
