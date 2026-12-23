-- e2e-areas: feed, admin-attributes, admin-categories, admin-imports
-- cursor-s5-a, ruling 2's further file (brief docs/governance/briefs/cursor-s5-a.md, ruling
-- docs/governance/briefs/cursor-s5-a-ruling-2.md decision 3):
--   (a) INC-1912: the two import undo doors put back every column of a category's link (computed insertion, both
--       bodies over 10 KB);
--   (b) INC-1913, DEC-929: every ad of a price-enabled category owes its $period row, and a scope takes periods when
--       the browsed category or any category below it does (find_takes_periods, one rule);
--   (c) INC-1914: fx_store judges a new rate against the rate in force;
--   (d) fx_table answers the applied rates and reads no ad.
-- Chained after the mark 20261222181000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_pairs text[][] := ARRAY[
    ['public.listing_facets_expected(uuid)', '490ba4ae6a781c719051bf5308f758df'],
    ['public.find_normalise(uuid,jsonb)', '0fe1e2ad7926a2186953fb21fc4a07a2'],
    ['public.find_filters(uuid)', 'ad187d7ddf47f06102d374845f352422'],
    ['public.fx_store(date,jsonb)', 'a59ea9c7ef0a9c8cd39053a501c7c2f2'],
    ['public.fx_table()', '38ba91b892e24af5d74f2986e16aba88']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222181000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: the mark 20261222181000 (file 11) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222220000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: a mark at or past 20261222220000 is already recorded';
  END IF;
  IF to_regprocedure('public.find_takes_periods(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: find_takes_periods is already there';
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_pairs[i][1]::regprocedure)
       IS DISTINCT FROM v_pairs[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-a file 12: the live % is not the body this file redeclares', v_pairs[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. admin_undo_attribute_import (computed insertion)
DO $s5f_attr$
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
      [E'           fact_rank, allowed_options, default_value, visible_when)\n',
       E'           fact_rank, filter_rank, is_searchable, allowed_options, default_value, visible_when)\n',
       '1'],
      [E'                NULLIF(v_rev.prev->>''fact_rank'','''')::smallint,\n',
       E'                NULLIF(v_rev.prev->>''fact_rank'','''')::smallint,\n                -- Stage 5 (INC-1912): the filter order comes back as the revision holds it. The importer never\n                -- moves is_searchable, so no revision holds it and a relinked row takes the column''s default.\n                NULLIF(v_rev.prev->>''filter_rank'','''')::smallint,\n                COALESCE((v_rev.prev->>''is_searchable'')::boolean, false),\n',
       '1'],
      [E'              fact_rank = EXCLUDED.fact_rank,\n',
       E'              fact_rank = EXCLUDED.fact_rank,\n              filter_rank = CASE WHEN v_rev.prev ? ''filter_rank'' THEN EXCLUDED.filter_rank\n                                 ELSE category_attribute_links.filter_rank END,\n              is_searchable = CASE WHEN v_rev.prev ? ''is_searchable'' THEN EXCLUDED.is_searchable\n                                   ELSE category_attribute_links.is_searchable END,\n',
       '1']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '2b2288f5d6a692ea651412de3575208f' THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: the live admin_undo_attribute_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_pairs[i][3]::integer THEN
      RAISE EXCEPTION 'cursor-s5-a file 12: change % of admin_undo_attribute_import does not find its anchors', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM '124eacd05919570e14d89e15a8fdfba6' THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: the new admin_undo_attribute_import is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_undo_attribute_import(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $s5a$%s$s5a$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '124eacd05919570e14d89e15a8fdfba6') THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: admin_undo_attribute_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $s5f_attr$;
REVOKE ALL ON FUNCTION public.admin_undo_attribute_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_attribute_import(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_undo_attribute_import(uuid) TO service_role;

-- ------------------------------------------------------------ 2. admin_undo_category_import (computed insertion)
DO $s5f_cat$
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
      [E'             display_order, card_rank, allowed_options, default_value, visible_when)\n',
       E'             display_order, card_rank, fact_rank, filter_rank, allowed_options, default_value, visible_when)\n',
       '1'],
      [E'             (v_link->>''card_rank'')::int,\n',
       E'             (v_link->>''card_rank'')::int,\n             -- Stage 5 (INC-1912): every column the snapshot holds comes back\n             (v_link->>''fact_rank'')::smallint,\n             (v_link->>''filter_rank'')::smallint,\n',
       '1']];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM 'bb0ba487a8021cd357622a9ff7325246' THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: the live admin_undo_category_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_pairs[i][3]::integer THEN
      RAISE EXCEPTION 'cursor-s5-a file 12: change % of admin_undo_category_import does not find its anchors', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM 'c1ad38c6cdf1cd49af13e83bd05cba45' THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: the new admin_undo_category_import is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_undo_category_import(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $s5a$%s$s5a$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'c1ad38c6cdf1cd49af13e83bd05cba45') THEN
    RAISE EXCEPTION 'cursor-s5-a file 12: admin_undo_category_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $s5f_cat$;
REVOKE ALL ON FUNCTION public.admin_undo_category_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_category_import(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_undo_category_import(uuid) TO service_role;

-- ------------------------------------------------------------ 3. the period, over the browsed scope
CREATE FUNCTION public.find_takes_periods(p_category_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the category or any category below it takes a price period other than a locked 'once'
  WITH RECURSIVE scope(id) AS (
    SELECT p_category_id
    UNION
    SELECT t.child_id FROM public.category_tree_pointers t JOIN scope s ON t.parent_id = s.id
  )
  SELECT EXISTS (SELECT 1 FROM scope s JOIN public.categories c ON c.id = s.id
                  WHERE c.price_enabled AND (c.default_price_period <> 'once' OR NOT c.price_period_locked))
$fn$;
REVOKE ALL ON FUNCTION public.find_takes_periods(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_takes_periods(uuid) TO service_role;
COMMENT ON FUNCTION public.find_takes_periods(uuid) IS 'Cursor stage 5 (DEC-929): whether a category or one below it takes a price period.';

CREATE OR REPLACE FUNCTION public.listing_facets_expected(p_listing_id uuid)
RETURNS TABLE (facet text, text_value text, num_value numeric)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- Only an ad the feed shows owes rows (feed_index_refresh's one visibility rule).
  WITH ad AS (
    SELECT l.id, l.category_id, l.attributes, l.price_mode, l.price_amount, l.price_currency, l.price_period
      FROM public.listings l
     WHERE l.id = p_listing_id
       AND EXISTS (SELECT 1 FROM public.feed_index f WHERE f.listing_id = l.id)
  ),
  answers AS (
    SELECT a.attr_key, a.attr_type, ad.attributes -> a.attr_key AS v
      FROM ad
     CROSS JOIN LATERAL public.effective_category_links(ad.category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
     WHERE e.is_filterable AND ad.attributes ? a.attr_key
  )
  SELECT s.attr_key, s.v #>> '{}', NULL::numeric FROM answers s
   WHERE s.attr_type = 'single_select' AND jsonb_typeof(s.v) = 'string'
  UNION
  SELECT s.attr_key, x.value #>> '{}', NULL::numeric
    FROM answers s
   CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.v) = 'array' THEN s.v ELSE '[]'::jsonb END) x
   WHERE s.attr_type = 'multi_select' AND jsonb_typeof(x.value) = 'string'
  UNION
  SELECT s.attr_key, CASE WHEN s.v = 'true'::jsonb THEN 'yes' ELSE 'no' END, NULL::numeric FROM answers s
   WHERE s.attr_type = 'boolean' AND jsonb_typeof(s.v) = 'boolean'
  UNION
  SELECT s.attr_key, '', (s.v #>> '{}')::numeric FROM answers s
   WHERE s.attr_type = 'number' AND jsonb_typeof(s.v) = 'number'
  UNION
  SELECT '$price', '', p.cmp
    FROM (SELECT public.find_cmp_price(ad.price_mode, ad.price_amount, ad.price_currency) AS cmp FROM ad) p
   WHERE p.cmp IS NOT NULL
  UNION
  -- DEC-929 (INC-1913): every ad of a price-enabled category owes its period, its own or its category's default
  SELECT '$period', coalesce(ad.price_period, c.default_price_period), NULL::numeric
    FROM ad
    JOIN public.categories c ON c.id = ad.category_id
   WHERE c.price_enabled
  UNION
  SELECT '$photo', 'yes', NULL::numeric
    FROM ad
   WHERE EXISTS (SELECT 1 FROM public.listing_photos p
                  WHERE p.listing_id = ad.id AND p.exif_stripped AND NOT p.unscreened)
$fn$;
REVOKE ALL ON FUNCTION public.listing_facets_expected(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_facets_expected(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.find_normalise(p_category_id uuid, p_find_in jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_max     constant integer := 8;
  v_in      jsonb := coalesce(p_find_in, '{}'::jsonb);
  v_sort    text := 'best';
  v_here    boolean := false;
  v_f       jsonb := '[]'::jsonb;
  v_price   jsonb;
  v_cur     text;
  v_min     numeric;
  v_max     numeric;
  v_per     text;
  v_default text;
  v_periods boolean := false;
  v_item    jsonb;
  v_key     text;
  v_type    text;
  v_options jsonb;
  v_attr    uuid;
  v_seen    text[] := '{}';
BEGIN
  IF jsonb_typeof(v_in) <> 'object' THEN
    PERFORM public.door_refuse('badFind');
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_in) k WHERE k NOT IN ('sort', 'here', 'photos', 'price', 'f'))
     OR (v_in ? 'here' AND jsonb_typeof(v_in -> 'here') <> 'boolean')
     OR (v_in ? 'photos' AND jsonb_typeof(v_in -> 'photos') <> 'boolean') THEN
    PERFORM public.door_refuse('badFind');
  END IF;
  IF v_in ? 'sort' THEN
    v_sort := v_in ->> 'sort';
    IF v_sort IS NULL OR v_sort NOT IN ('best', 'new', 'price_asc', 'price_desc') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
  END IF;
  v_here := coalesce(v_in -> 'here' = 'true'::jsonb, false);
  IF v_in -> 'photos' = 'true'::jsonb THEN
    v_f := v_f || '{"k":"$photo","v":"yes"}'::jsonb;
  END IF;

  IF v_in ? 'price' THEN
    v_price := v_in -> 'price';
    IF jsonb_typeof(v_price) <> 'object' THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_price) k WHERE k NOT IN ('min', 'max', 'cur', 'per'))
       OR coalesce(jsonb_typeof(v_price -> 'cur'), '') <> 'string'
       OR (v_price ? 'min' AND jsonb_typeof(v_price -> 'min') <> 'number')
       OR (v_price ? 'max' AND jsonb_typeof(v_price -> 'max') <> 'number')
       OR (v_price ? 'per' AND jsonb_typeof(v_price -> 'per') <> 'string') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    v_cur := v_price ->> 'cur';
    IF NOT EXISTS (SELECT 1 FROM public.currencies c WHERE c.code::text = v_cur) THEN
      PERFORM public.door_refuse('unknownCurrency');
    END IF;
    v_min := (v_price -> 'min')::numeric;
    v_max := (v_price -> 'max')::numeric;
    IF v_min < 0 OR v_max < 0 OR v_min > v_max THEN
      PERFORM public.door_refuse('badFilterValue', '$price');
    END IF;
    v_per := v_price ->> 'per';
    IF v_per NOT IN ('once', 'hour', 'day', 'week', 'month', 'year') THEN
      PERFORM public.door_refuse('badFilterValue', '$period');
    END IF;
    IF v_min IS NOT NULL OR v_max IS NOT NULL THEN
      -- in the reference currency at the applied rate, as the stored comparison price is
      IF public.find_cmp_price('fixed', 1, v_cur) IS NULL THEN
        PERFORM public.door_refuse('noRate', v_cur);
      END IF;
      v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$price',
               'min', trim_scale(public.find_cmp_price('fixed', v_min, v_cur)),
               'max', trim_scale(public.find_cmp_price('fixed', v_max, v_cur))));
    END IF;
    -- DEC-929 (INC-1913): periods are read over the browsed category and every category below it; the period
    -- asked by default is the browsed category's
    SELECT c.default_price_period INTO v_default FROM public.categories c WHERE c.id = p_category_id;
    v_periods := public.find_takes_periods(p_category_id);
    IF v_periods AND (v_min IS NOT NULL OR v_max IS NOT NULL OR v_per IS NOT NULL) THEN
      v_f := v_f || jsonb_build_object('k', '$period', 'v', coalesce(v_per, v_default));
    END IF;
  END IF;

  IF v_in ? 'f' THEN
    IF jsonb_typeof(v_in -> 'f') <> 'array' THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    IF jsonb_array_length(v_in -> 'f') > c_max THEN
      PERFORM public.door_refuse('tooManyFilters');
    END IF;
    FOR v_item IN SELECT e.value FROM jsonb_array_elements(v_in -> 'f') e LOOP
      IF jsonb_typeof(v_item) <> 'object' THEN
        PERFORM public.door_refuse('badFind');
      END IF;
      v_key := v_item ->> 'k';
      IF coalesce(jsonb_typeof(v_item -> 'k'), '') <> 'string' OR char_length(v_key) > 80 OR v_key !~ '^[A-Za-z0-9_$-]+$'
         OR EXISTS (SELECT 1 FROM jsonb_object_keys(v_item) k WHERE k NOT IN ('k', 'v', 'min', 'max')) THEN
        PERFORM public.door_refuse('badFind');
      END IF;
      IF v_key = ANY (v_seen) THEN
        PERFORM public.door_refuse('tooManyFilters');
      END IF;
      v_seen := v_seen || v_key;
      SELECT a.id, a.attr_type, a.options INTO v_attr, v_type, v_options
        FROM public.attributes a
       WHERE a.attr_key = v_key AND a.attr_type IN ('single_select', 'multi_select', 'boolean', 'number')
         AND EXISTS (SELECT 1 FROM public.find_links(p_category_id) l WHERE l.attribute_id = a.id);
      IF NOT FOUND THEN
        PERFORM public.door_refuse('unknownFilter', v_key);
      END IF;
      IF v_type = 'number' THEN
        IF v_item ? 'v' OR NOT (v_item ? 'min' OR v_item ? 'max')
           OR (v_item ? 'min' AND jsonb_typeof(v_item -> 'min') <> 'number')
           OR (v_item ? 'max' AND jsonb_typeof(v_item -> 'max') <> 'number') THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        v_min := (v_item -> 'min')::numeric;
        v_max := (v_item -> 'max')::numeric;
        IF v_min > v_max THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', v_key, 'min', trim_scale(v_min), 'max', trim_scale(v_max)));
      ELSE
        IF v_item ? 'min' OR v_item ? 'max' OR coalesce(jsonb_typeof(v_item -> 'v'), '') <> 'string' THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        IF v_type = 'boolean' THEN
          IF v_item ->> 'v' NOT IN ('yes', 'no') THEN
            PERFORM public.door_refuse('badFilterValue', v_key);
          END IF;
        ELSIF NOT EXISTS (
          SELECT 1 FROM jsonb_array_elements(coalesce(v_options, '[]'::jsonb)) o
           WHERE o.value ->> 'value' = v_item ->> 'v' AND o.value -> 'active' IS DISTINCT FROM 'false'::jsonb
             AND EXISTS (SELECT 1 FROM public.find_links(p_category_id) l
                          WHERE l.attribute_id = v_attr
                            AND (l.allowed_options IS NULL OR o.value ->> 'value' = ANY (l.allowed_options)))) THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        v_f := v_f || jsonb_build_object('k', v_key, 'v', v_item ->> 'v');
      END IF;
    END LOOP;
  END IF;

  -- equal requests give equal text
  RETURN jsonb_build_object('sort', v_sort, 'here', v_here, 'f',
    (SELECT coalesce(jsonb_agg(e.value ORDER BY (e.value ->> 'k') COLLATE "C", (e.value ->> 'v') COLLATE "C"), '[]'::jsonb)
       FROM jsonb_array_elements(v_f) e));
END $fn$;
REVOKE ALL ON FUNCTION public.find_normalise(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_normalise(uuid,jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.find_filters(p_category_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_tops    integer;
  v_filters jsonb;
  v_price   jsonb;
  v_answer  jsonb;
BEGIN
  PERFORM public.door_context('public');
  IF p_category_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category_id AND c.is_active) THEN
    PERFORM public.door_refuse('unknownCategory');
  END IF;
  -- with no category: the filters every top category shares
  SELECT count(*) INTO v_tops FROM public.categories t
   WHERE p_category_id IS NULL AND t.is_active AND public.cat_primary_parent(t.id) IS NULL;
  SELECT coalesce(jsonb_agg(x.filter ORDER BY x.rank, x.display_order, x.key), '[]'::jsonb) INTO v_filters
    FROM (
      -- the category's filter links, read once
      WITH links AS MATERIALIZED (SELECT * FROM public.find_links(p_category_id))
      SELECT a.attr_key AS key, min(l.filter_rank) AS rank, min(l.display_order) AS display_order,
             jsonb_build_object(
               'key', a.attr_key, 'type', a.attr_type, 'name_en', a.name_en, 'name_am', a.name_am,
               'unit', a.unit, 'unit_am', a.unit_am,
               'other', (SELECT jsonb_build_object('unit', u.other_unit, 'factor', u.factor)
                           FROM public.unit_conversions u WHERE u.unit = a.unit),
               'options', CASE WHEN a.attr_type IN ('single_select', 'multi_select') THEN
                 (SELECT coalesce(jsonb_agg(jsonb_build_object('value', o.value ->> 'value', 'label_en', o.value ->> 'label_en',
                                                               'label_am', o.value ->> 'label_am') ORDER BY o.n), '[]'::jsonb)
                    FROM jsonb_array_elements(coalesce(a.options, '[]'::jsonb)) WITH ORDINALITY AS o(value, n)
                   WHERE o.value -> 'active' IS DISTINCT FROM 'false'::jsonb
                     AND EXISTS (SELECT 1 FROM links k
                                  WHERE k.attribute_id = a.id
                                    AND (k.allowed_options IS NULL OR o.value ->> 'value' = ANY (k.allowed_options)))) END,
               'rank', min(l.filter_rank)) AS filter
        FROM links l
        JOIN public.attributes a ON a.id = l.attribute_id
       WHERE a.attr_type IN ('single_select', 'multi_select', 'boolean', 'number')
       GROUP BY a.id
      HAVING p_category_id IS NOT NULL OR count(DISTINCT l.category_id) = v_tops) x;
  SELECT jsonb_build_object('enabled', c.price_enabled, 'period', c.default_price_period,
                            -- DEC-929: the panel offers the period where the category or one below it takes one
                            'periodLocked', c.price_period_locked AND NOT public.find_takes_periods(c.id))
    INTO v_price FROM public.categories c WHERE c.id = p_category_id;
  v_answer := jsonb_build_object('filters', v_filters,
                'price', coalesce(v_price, '{"enabled":true,"period":"once","periodLocked":true}'::jsonb));
  RETURN v_answer || jsonb_build_object('version', md5(v_answer::text));
END $fn$;
REVOKE ALL ON FUNCTION public.find_filters(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_filters(uuid) TO anon, authenticated, service_role;

-- every visible ad of a price-enabled category is queued, so the job writes its $period row
INSERT INTO public.find_refresh_queue (listing_id)
SELECT l.id
  FROM public.feed_index f
  JOIN public.listings l ON l.id = f.listing_id
  JOIN public.categories c ON c.id = l.category_id
 WHERE f.category_key = '00000000-0000-0000-0000-000000000000'::uuid
   AND f.place_key = '00000000-0000-0000-0000-000000000000'::uuid
   AND c.price_enabled
ON CONFLICT (listing_id) DO UPDATE SET queued_at = clock_timestamp();

-- ------------------------------------------------------------ 4. the rates
CREATE OR REPLACE FUNCTION public.fx_store(p_day date, p_rates jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_jump    constant numeric := 0.30;
  v_item    record;
  v_rate    numeric;
  v_old     numeric;
  v_stored  integer := 0;
  v_suspect text[] := '{}';
BEGIN
  IF p_day IS NULL OR p_rates IS NULL OR jsonb_typeof(p_rates) <> 'object' THEN
    RAISE EXCEPTION 'fx_store: a day and an object of code to rate are required';
  END IF;
  -- only the codes that are rows of currencies, in code order
  FOR v_item IN
    SELECT c.code, e.value
      FROM jsonb_each(p_rates) e
      JOIN public.currencies c ON c.code::text = e.key
     ORDER BY c.code
  LOOP
    v_rate := NULL;
    IF jsonb_typeof(v_item.value) = 'number' THEN
      v_rate := (v_item.value)::numeric;
    END IF;
    IF v_rate IS NULL OR v_rate <= 0 OR v_rate >= 1000000000000 THEN
      v_suspect := v_suspect || v_item.code::text;
      CONTINUE;
    END IF;
    -- INC-1914: against the rate in force, so a hand rate at a new level lets the service rate in
    v_old := public.fx_rate(v_item.code);
    IF v_old IS NOT NULL AND abs(v_rate - v_old) / v_old > c_jump THEN
      v_suspect := v_suspect || v_item.code::text;
      CONTINUE;
    END IF;
    INSERT INTO public.fx_rates (day, currency, per_usd, read_at)
    VALUES (p_day, v_item.code, v_rate, now())
    ON CONFLICT (day, currency) DO UPDATE SET per_usd = EXCLUDED.per_usd, read_at = EXCLUDED.read_at;
    v_stored := v_stored + 1;
  END LOOP;
  RETURN jsonb_build_object('stored', v_stored, 'suspect', to_jsonb(v_suspect));
END
$fn$;
REVOKE ALL ON FUNCTION public.fx_store(date, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fx_store(date, jsonb) TO service_role;
COMMENT ON FUNCTION public.fx_store(date, jsonb) IS 'Cursor stage 5 (contract 1): stores a day''s service rates of known currencies; answers {stored, suspect}: a rate of 0 or less, or more than 30% from the rate in force, is refused and named.';

CREATE OR REPLACE FUNCTION public.fx_table()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  PERFORM public.door_context('public');
  RETURN jsonb_build_object(
    'day', public.fx_day(),
    -- the applied rate of each currency in use (DEC-929): a call reads no ad
    'rates', (SELECT coalesce(jsonb_object_agg(a.currency, a.per_usd), '{}'::jsonb) FROM public.fx_applied a));
END
$fn$;
REVOKE ALL ON FUNCTION public.fx_table() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fx_table() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.fx_table() IS 'Cursor stage 5 (contract 1): {day, rates} of the applied rates; public.';

-- >>> BEGIN PROOF cursor-s5-a-file-12
-- (a) catalog; (b) INC-1912: the undone imports give back every order; (c) INC-1913: the period over the scope;
-- (d) INC-1914 and the table: a jump is refused until a hand rate stands, and the table answers the applied rows
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  v_cases  text[][];
  v_staff  uuid := gen_random_uuid();
  v_sess   uuid := gen_random_uuid();
  v_u      uuid := gen_random_uuid();
  v_role   uuid;
  v_root   uuid;
  v_cat    uuid;
  v_p1     uuid;
  v_c1     uuid;
  v_p2     uuid;
  v_c2     uuid;
  v_sel    uuid;
  v_sel2   uuid;
  v_key    text;
  v_key2   text;
  v_batch  uuid;
  v_code   text := 'XZ';
  v_cur    text := 'XTS';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_r0     text;
  v_ids    uuid[];
  v_f      jsonb;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_cases := ARRAY[
    ['public.admin_undo_attribute_import(uuid)', '124eacd05919570e14d89e15a8fdfba6', 'false', 'true'],
    ['public.admin_undo_category_import(uuid)', 'c1ad38c6cdf1cd49af13e83bd05cba45', 'false', 'true'],
    ['public.listing_facets_expected(uuid)', 'b5dcdbd42a8d0fbba5f7f2758f3e3021', 'false', 'false'],
    ['public.find_normalise(uuid,jsonb)', 'a17d557e2c8f744f98980a1f5cdd3ef6', 'false', 'false'],
    ['public.find_filters(uuid)', '0f9bd45bea01f66b34c2a06324202540', 'true', 'true'],
    ['public.fx_store(date,jsonb)', 'cd713e421ad0f1b1505716a9a621efee', 'false', 'false'],
    ['public.fx_table()', '0975111ee162c3bd77b8d558ae7e995c', 'true', 'true']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_cases[i][1]::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_cases[i][3]::boolean
       OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_cases[i][4]::boolean
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (a): the body or grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;
  IF has_function_privilege('anon', 'public.find_takes_periods(uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.find_takes_periods(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s5-a file 12 proof (a): find_takes_periods is open to a browser role';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5af-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_undo_' || v_tail;
    v_key2 := 'e2e_mig_gone_' || v_tail;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '-staff@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'attributes' AND p.action IN ('view', 'import'))
        OR (r.name = 'categories' AND p.action IN ('view', 'update', 'create', 'restructure', 'assets', 'import', 'delete'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_root;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_root, 9999);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' d', v_tag || '-d', false, true, 1) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (v_root, v_cat, 1);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_key, v_tag || ' one', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_sel;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_key2, v_tag || ' two', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_sel2;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_root, v_sel, true, 3, 1), (v_root, v_sel2, true, 5, 2);
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, card_rank, fact_rank,
                                                 filter_rank, display_order)
    VALUES (v_cat, v_sel, true, 1, 1, 2, 1);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2',
                       'session_id', v_sess::text)::text, true);

    -- (b) an import that moves one filter order and unlinks another, undone
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_attribute_import('[]'::jsonb, jsonb_build_array(
               jsonb_build_object('category_slug', v_tag, 'attribute_key', v_key, 'is_required', 'false',
                                  'is_filterable', 'true', 'card_rank', '', 'filter_rank', '7'),
               jsonb_build_object('category_slug', v_tag, 'attribute_key', v_key2, 'action', 'unlink')), v_tag, v_tag);
    v_batch := (v_ans ->> 'batch_id')::uuid;
    SELECT string_agg(a.attr_key || '=' || coalesce(l.filter_rank::text, '-'), ',' ORDER BY l.display_order) INTO v_got
      FROM public.category_attribute_links l JOIN public.attributes a ON a.id = l.attribute_id
     WHERE l.category_id = v_root AND a.attr_key IN (v_key, v_key2);
    IF v_batch IS NULL OR v_got IS DISTINCT FROM v_key || '=7' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (b): the attribute import left % (%)', v_got, v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_attribute_import(v_batch);
    SELECT string_agg(a.attr_key || '=' || coalesce(l.filter_rank::text, '-'), ',' ORDER BY l.display_order) INTO v_got
      FROM public.category_attribute_links l JOIN public.attributes a ON a.id = l.attribute_id
     WHERE l.category_id = v_root AND a.attr_key IN (v_key, v_key2);
    IF v_got IS DISTINCT FROM v_key || '=3,' || v_key2 || '=5' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (b): the undone attribute import left % (%)', v_got, v_ans;
    END IF;
    -- an import that deletes a category, undone: its link comes back with its card, fact and filter orders
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(p_rows => jsonb_build_array(jsonb_build_object('row', 1,
               'category_slug', v_tag || '-d', 'name_en', v_tag || ' d', 'parent_slug', v_tag, 'action', 'delete')),
             p_scope => NULL, p_digest => v_tag || '-d');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    IF v_batch IS NULL OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-%' AND slug = v_tag || '-d') THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (b): the category was not deleted (%)', v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_category_import(v_batch);
    SELECT concat_ws(',', l.card_rank, l.fact_rank, l.filter_rank) INTO v_got
      FROM public.category_attribute_links l
      JOIN public.categories c ON c.id = l.category_id
     WHERE c.slug LIKE 'e2e-mig-%' AND c.slug = v_tag || '-d' AND l.attribute_id = v_sel;
    IF v_got IS DISTINCT FROM '1,1,2' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (b): the undone category import left % (%)', v_got, v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (c) P1 takes periods, its child C1 is locked to once; P2 is locked to once, its child C2 takes months
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 12 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' p1', v_tag || '-p1', true, 'once', false, true, true, 9999) RETURNING id INTO v_p1;
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c1', v_tag || '-c1', true, 'once', true, true, true, 9999) RETURNING id INTO v_c1;
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' p2', v_tag || '-p2', true, 'once', true, true, true, 9999) RETURNING id INTO v_p2;
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c2', v_tag || '-c2', true, 'month', false, true, true, 9999) RETURNING id INTO v_c2;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_p1, 9999), (v_p1, v_c1, 1), (NULL, v_p2, 9999), (v_p2, v_c2, 1);
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount,
                                 price_currency, price_period)
    SELECT v_ids[x.n], v_u, x.cat, v_city, v_tag || ' ad ' || x.n::text, 'scratch description', v_code, 'active',
           now(), now(), now() + interval '10 days', 'fixed', 100, public.fx_reference(), x.period
      FROM (VALUES (1, v_c1, 'once'), (2, v_p2, 'once'), (3, v_c2, 'month')) AS x(n, cat, period);
    SELECT string_agg(f.text_value, ',' ORDER BY array_position(v_ids, f.listing_id)) INTO v_got
      FROM public.listing_facets f WHERE f.listing_id = ANY (v_ids) AND f.facet = '$period';
    IF v_got IS DISTINCT FROM 'once,once,month' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (c): the period rows are %', v_got;
    END IF;
    v_f := jsonb_build_object('price', jsonb_build_object('max', 200, 'cur', public.fx_reference()::text));
    IF NOT public.find_passes(v_ids[1], public.find_normalise(v_p1, v_f) -> 'f') THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (c): browsing p1, the bound dropped the child''s ad';
    END IF;
    v_got := concat_ws(',', public.find_passes(v_ids[2], public.find_normalise(v_p2, v_f) -> 'f'),
                            public.find_passes(v_ids[3], public.find_normalise(v_p2, v_f) -> 'f'));
    v_f := jsonb_set(v_f, '{price,per}', '"month"'::jsonb);
    v_got := concat_ws(',', v_got, public.find_passes(v_ids[2], public.find_normalise(v_p2, v_f) -> 'f'),
                            public.find_passes(v_ids[3], public.find_normalise(v_p2, v_f) -> 'f'));
    IF v_got IS DISTINCT FROM 't,f,f,t' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (c): browsing p2 the bound kept %', v_got;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_got := public.find_filters(v_p2) #>> '{price,periodLocked}';
    PERFORM set_config('door.outer', '', true);
    v_got := concat_ws(',', v_got, public.find_filters(v_c1) #>> '{price,periodLocked}');
    IF v_got IS DISTINCT FROM 'false,true' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (c): the panels of p2 and c1 lock %', v_got;
    END IF;

    -- (d) a jump of 40% is refused, and taken once a hand rate stands at the new level
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_ans := public.fx_store(current_date - 1, jsonb_build_object(v_cur, 10));
    v_got := v_ans ->> 'stored';
    v_ans := public.fx_store(current_date, jsonb_build_object(v_cur, 14));
    v_got := concat_ws(',', v_got, v_ans ->> 'stored', v_ans -> 'suspect' ->> 0);
    INSERT INTO public.fx_hand_rates (currency, per_usd) VALUES (v_cur, 14);
    v_ans := public.fx_store(current_date, jsonb_build_object(v_cur, 14));
    v_got := concat_ws(',', v_got, v_ans ->> 'stored', jsonb_array_length(v_ans -> 'suspect'));
    IF v_got IS DISTINCT FROM '1,0,XTS,1,0' THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (d): the stores answered %', v_got;
    END IF;
    PERFORM public.fx_apply(ARRAY[v_cur]);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.fx_table();
    IF v_ans -> 'rates' IS DISTINCT FROM (SELECT coalesce(jsonb_object_agg(a.currency, a.per_usd), '{}'::jsonb) FROM public.fx_applied a)
       OR (v_ans #>> ARRAY['rates', v_cur])::numeric IS DISTINCT FROM 14
       OR v_ans ->> 'day' IS DISTINCT FROM public.fx_day()::text THEN
      RAISE EXCEPTION 'cursor-s5-a file 12 proof (d): the table answered %', v_ans;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-12-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-12-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5af-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5af-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 12 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-12

INSERT INTO public.migration_marks (version) VALUES ('20261222220000') ON CONFLICT DO NOTHING;
