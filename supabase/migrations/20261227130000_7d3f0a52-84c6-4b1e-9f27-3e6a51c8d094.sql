-- e2e-areas: feed
-- Stage 5, lane L5H, file 1 of 1: THE CURRENCY IS A FILTER (DEC-944, INC-1937; by Lovable under DEC-698, DEC-699: the
-- supervisor's exact text, copied by the ruling's script and proven by the records list).
--   Until now the price's currency was only the unit of a typed amount: chosen alone it asked for nothing, and an amount in a
--   currency with no exchange rate was refused. Three functions are redeclared WHOLE, written out from their last
--   declarations (20261222205000 :178, 20261226100200, 20261224160000 :36; DEC-383) by script; each live md5 is checked first and
--   each new md5 by the proof:
--   1. listing_facets_expected: an ad with a fixed price owes two more answers, `$currency` (its own) and `$amount` (its own
--      amount in it), beside `$price`, the comparison price every currency shares. No rate is read for them.
--   2. find_normalise: a currency asks for the ads priced in it, with or without an amount, exactly; amounts with no currency
--      are the reference currency's over every currency, at the applied rates (`$price`, as before). `noRate` is no longer
--      raised here. A price that names no amount and no currency is refused (badFind), as before.
--   3. find_filters: the price also says `currencies`, the codes a buyer may choose, in the curated display order: those a
--      shown ad is priced in (`facet_sizes`, recounted every 15 minutes) and the open markets' own. Reference data alone.
--   The engine is unchanged: `$currency` is a list answer, so a currency few ads hold is answered from its exact set
--   (INC-1918). No table, grant, dial or refusal code changes. The grants are restated.
--   Every shown ad is queued for its new answers (find_refresh_queue; the job find-refresh drains it each minute).
--   Proof: catalog facts, then scratch ads of two scratch currencies, one with no rate, under a sentinel rollback.

DO $pre$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.listing_facets_expected(uuid)', 'b5dcdbd42a8d0fbba5f7f2758f3e3021'],
    ['public.find_normalise(uuid,jsonb)', 'f4aac940ab4c4215fcfae483adce2426'],
    ['public.find_filters(uuid)', '6a3e50fea5884ab4b2f1c9c7a8115013']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227120100') THEN
    RAISE EXCEPTION 'L5H: the migration marked 20261227120100 (94a6e3d7) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150000') THEN
    RAISE EXCEPTION 'L5H: this file is already applied (mark 20261227150000)';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'L5H: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END $pre$;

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
  -- DEC-944: a fixed price owes its own currency and its own amount in it, with no rate
  SELECT x.facet, x.text_value, x.num_value
    FROM ad
   CROSS JOIN LATERAL (VALUES ('$currency', ad.price_currency::text, NULL::numeric), ('$amount', '', ad.price_amount))
                        AS x(facet, text_value, num_value)
   WHERE ad.price_mode = 'fixed' AND ad.price_amount IS NOT NULL AND ad.price_currency IS NOT NULL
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
 SET search_path TO 'public'
AS $function$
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
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_in) k WHERE k NOT IN ('sort', 'here', 'photos', 'price', 'f', 'q'))
     OR (v_in ? 'here' AND jsonb_typeof(v_in -> 'here') <> 'boolean')
     OR (v_in ? 'photos' AND jsonb_typeof(v_in -> 'photos') <> 'boolean')
     OR (v_in ? 'q' AND (jsonb_typeof(v_in -> 'q') <> 'string' OR char_length(btrim(v_in ->> 'q')) NOT BETWEEN 1 AND 80)) THEN
    PERFORM public.door_refuse('badFind');
  END IF;
  IF v_in ? 'sort' THEN
    v_sort := v_in ->> 'sort';
    IF v_sort IS NULL OR v_sort NOT IN ('best', 'new', 'price_asc', 'price_desc') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
  END IF;
  v_here := coalesce(v_in -> 'here' = 'true'::jsonb, false);
  -- the words are one filter more; a search with a word nothing holds asks for a query nothing answers
  IF v_in ? 'q' THEN
    v_item := public.search_query(v_in ->> 'q');
    v_f := v_f || jsonb_build_object('k', '$words', 'v', v_item ->> 'tsq', 'n', coalesce((v_item -> 'rarest')::integer, 0));
  END IF;
  IF v_in -> 'photos' = 'true'::jsonb THEN
    v_f := v_f || '{"k":"$photo","v":"yes"}'::jsonb;
  END IF;

  IF v_in ? 'price' THEN
    v_price := v_in -> 'price';
    IF jsonb_typeof(v_price) <> 'object' THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_price) k WHERE k NOT IN ('min', 'max', 'cur', 'per'))
       OR NOT v_price ?| ARRAY['min', 'max', 'cur']
       OR (v_price ? 'cur' AND jsonb_typeof(v_price -> 'cur') <> 'string')
       OR (v_price ? 'min' AND jsonb_typeof(v_price -> 'min') <> 'number')
       OR (v_price ? 'max' AND jsonb_typeof(v_price -> 'max') <> 'number')
       OR (v_price ? 'per' AND jsonb_typeof(v_price -> 'per') <> 'string') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    v_cur := v_price ->> 'cur';
    IF v_cur IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.currencies c WHERE c.code::text = v_cur) THEN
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
    IF v_cur IS NOT NULL THEN
      -- DEC-944: a currency asks for the ads priced in it; an amount beside it is read in it, as the seller typed it
      v_f := v_f || jsonb_build_object('k', '$currency', 'v', v_cur);
      IF v_min IS NOT NULL OR v_max IS NOT NULL THEN
        v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$amount', 'min', trim_scale(v_min), 'max', trim_scale(v_max)));
      END IF;
    ELSE
      -- no currency is every currency: the amounts are the reference currency's, as the stored comparison price is
      v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$price', 'min', trim_scale(v_min), 'max', trim_scale(v_max)));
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
END $function$;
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
  v_curs    jsonb;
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
      WITH links AS MATERIALIZED (SELECT * FROM public.find_links(p_category_id)),
           -- INC-1938: when the posting form asks each question of the category
           asked AS MATERIALIZED (SELECT e.attribute_id, k.visible_when FROM public.effective_category_links(p_category_id) e
                                    JOIN public.category_attribute_links k ON k.id = e.link_id)
      SELECT a.attr_key AS key, min(l.filter_rank) AS rank, min(l.display_order) AS display_order,
             jsonb_build_object(
               'key', a.attr_key, 'type', a.attr_type, 'name_en', a.name_en, 'name_am', a.name_am,
               'unit', a.unit, 'unit_am', a.unit_am,
               -- INC-1938: the filter this list hangs under, and the form's condition for the question
               'depends_on', (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on
                                 AND EXISTS (SELECT 1 FROM links k WHERE k.attribute_id = p.id)),
               'when', (SELECT q.visible_when FROM asked q WHERE q.attribute_id = a.id),
               'other', (SELECT jsonb_build_object('unit', u.other_unit, 'factor', u.factor)
                           FROM public.unit_conversions u WHERE u.unit = a.unit),
               'options', CASE WHEN a.attr_type IN ('single_select', 'multi_select') THEN
                 (SELECT coalesce(jsonb_agg(jsonb_build_object('value', o.value ->> 'value', 'label_en', o.value ->> 'label_en',
                                                               'label_am', o.value ->> 'label_am')
                                          || CASE WHEN a.depends_on IS NULL THEN '{}'::jsonb
                                                  ELSE jsonb_build_object('parent', o.value ->> 'parent') END ORDER BY o.n), '[]'::jsonb)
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
  -- DEC-944: the currencies a buyer may choose, in the curated order: those a shown ad is priced in (the counted
  -- answers) and the open markets' own
  SELECT coalesce(jsonb_agg(c.code::text ORDER BY c.display_order, c.code), '[]'::jsonb) INTO v_curs
    FROM public.currencies c
   WHERE EXISTS (SELECT 1 FROM public.facet_sizes s WHERE s.facet = '$currency' AND s.text_value = c.code::text AND s.n > 0)
      OR EXISTS (SELECT 1 FROM public.markets m JOIN public.countries k ON k.code = m.country_code
                  WHERE m.status = 'open' AND k.currency_code = c.code);
  v_answer := jsonb_build_object('filters', v_filters,
                'price', coalesce(v_price, '{"enabled":true,"period":"once","periodLocked":true}'::jsonb)
                         || jsonb_build_object('currencies', v_curs));
  RETURN v_answer || jsonb_build_object('version', md5(v_answer::text));
END $fn$;
REVOKE ALL ON FUNCTION public.find_filters(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_filters(uuid) TO anon, authenticated, service_role;

-- every ad the feed shows owes its new answers; a queued one is queued anew
INSERT INTO public.find_refresh_queue (listing_id)
SELECT DISTINCT f.listing_id FROM public.feed_index f
ON CONFLICT (listing_id) DO UPDATE SET queued_at = clock_timestamp();

DO $proof$
DECLARE
  v_cases  text[][] := ARRAY[
    ['public.listing_facets_expected(uuid)', 'f8b257214a882f5df63553b68f919575', 'false'],
    ['public.find_normalise(uuid,jsonb)', '2647613f50b998e308b9b4dbcf6fbd3b', 'false'],
    ['public.find_filters(uuid)', '7a086b6b6107be0805825db573ee67b0', 'true']];
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_u      uuid := gen_random_uuid();
  v_code   text := 'XZ';
  v_one    text := 'XTS';
  v_two    text := 'XXX';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_reach  text;
  v_cat    uuid;
  v_ids    uuid[];
  v_ref    text := public.fx_reference()::text;
  v_find   jsonb;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a) the bodies, the grants and the flags
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_cases[i][1]::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_cases[i][3]::boolean
       OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_cases[i][3]::boolean
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}'
                 FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) THEN
      RAISE EXCEPTION 'L5H proof (a): the body, the grants or the flags of % differ', v_cases[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-l5h-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_one, v_two)) THEN
      RAISE EXCEPTION 'L5H proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    -- the first has a rate of 100 a reference unit; the second has none and is the scratch market's own
    INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES (v_one, v_tag, 2, 901), (v_two, v_tag, 2, 902);
    INSERT INTO public.fx_hand_rates (currency, per_usd) VALUES (v_one, 100);
    PERFORM public.fx_apply(ARRAY[v_one]);
    INSERT INTO public.countries (code, name_en, is_active, currency_code) VALUES (v_code, v_tag, true, v_two);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'L5H proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_reach := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_reach, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_reach);
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, 'once', true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency, price_period)
    SELECT v_ids[x.n], v_u, v_cat, v_city, v_tag || ' ad ' || x.n::text, 'scratch description', v_code, 'active',
           now(), now(), now() + interval '10 days', 'fixed', x.amount, x.cur, 'once'
      FROM (VALUES (1, 5000, v_one), (2, 50, v_two), (3, 700, v_two), (4, 50, v_ref)) AS x(n, amount, cur);

    -- (b) each ad owes its own currency and amount; the comparison price is only where a rate is
    SELECT string_agg(array_position(v_ids, f.listing_id)::text || f.facet || '=' || coalesce(nullif(f.text_value, ''), trim_scale(f.num_value)::text),
                      ',' ORDER BY array_position(v_ids, f.listing_id), f.facet COLLATE "C") INTO v_got
      FROM public.listing_facets f WHERE f.listing_id = ANY (v_ids) AND f.facet IN ('$currency', '$amount', '$price');
    IF v_got IS DISTINCT FROM '1$amount=5000,1$currency=XTS,1$price=50,2$amount=50,2$currency=XXX,3$amount=700,3$currency=XXX,4$amount=50,4$currency=' || v_ref || ',4$price=50' THEN
      RAISE EXCEPTION 'L5H proof (b): the price rows are %', v_got;
    END IF;
    IF EXISTS (SELECT 1 FROM public.find_facets_off(v_ids)) THEN
      RAISE EXCEPTION 'L5H proof (b): an ad''s rows are not the ones it owes';
    END IF;

    -- (c) which ads each price keeps: a currency alone, a currency with no rate and a range, amounts over every currency
    v_got := '';
    FOREACH v_find IN ARRAY ARRAY[
      jsonb_build_object('cur', v_two), jsonb_build_object('cur', v_two, 'max', 100), jsonb_build_object('cur', v_one, 'min', 4000),
      jsonb_build_object('cur', v_one, 'max', 100), jsonb_build_object('min', 40, 'max', 60)] LOOP
      v_ans := public.find_normalise(v_cat, jsonb_build_object('price', v_find)) -> 'f';
      v_got := v_got || '|' || coalesce((SELECT string_agg(u.n::text, '' ORDER BY u.n) FROM unnest(v_ids) WITH ORDINALITY u(id, n)
                                          WHERE public.find_passes(u.id, v_ans)), '');
    END LOOP;
    IF v_got IS DISTINCT FROM '|23|2|1||14' THEN
      RAISE EXCEPTION 'L5H proof (c): the prices kept %', v_got;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.find_count(v_cat, v_city, jsonb_build_object('price', jsonb_build_object('cur', v_two)));
    IF v_ans ->> 'count' IS DISTINCT FROM '2' THEN
      RAISE EXCEPTION 'L5H proof (c): the count answered %', v_ans;
    END IF;

    -- (d) a price that asks nothing, a currency that is no text and an unknown one are refused
    v_got := '';
    FOREACH v_find IN ARRAY ARRAY['{}'::jsonb, '{"per":"once"}'::jsonb, '{"cur":null}'::jsonb, '{"cur":7}'::jsonb, '{"cur":"X0X"}'::jsonb] LOOP
      BEGIN
        PERFORM public.find_normalise(v_cat, jsonb_build_object('price', v_find));
        v_got := v_got || '|taken';
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        v_got := v_got || '|' || (v_msg::jsonb ->> 'message');
      END;
    END LOOP;
    IF v_got IS DISTINCT FROM '|badFind|badFind|badFind|badFind|unknownCurrency' THEN
      RAISE EXCEPTION 'L5H proof (d): the refusals are %', v_got;
    END IF;

    -- (e) the panel offers the open market's currency at once, and a counted one once it is counted, in the curated order
    PERFORM set_config('door.outer', '', true);
    v_ans := public.find_filters(v_cat) #> '{price,currencies}';
    v_got := concat_ws(',', v_ans ? v_one, v_ans ? v_two);
    PERFORM public.facet_sizes_rebuild(ARRAY['$currency']);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.find_filters(v_cat) #> '{price,currencies}';
    v_got := concat_ws(',', v_got, v_ans ->> -2, v_ans ->> -1);
    PERFORM set_config('door.outer', '', true);
    v_got := concat_ws(',', v_got, public.find_filters(NULL) #> '{price,currencies}' = v_ans);
    IF v_got IS DISTINCT FROM 'f,t,XTS,XXX,t' THEN
      RAISE EXCEPTION 'L5H proof (e): the currencies offered are % (%)', v_got, v_ans;
    END IF;

    RAISE EXCEPTION 'l5h-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'l5h-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-l5h-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-l5h-%') THEN
    RAISE EXCEPTION 'L5H proof: a scratch row survived the rollback';
  END IF;
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261227150000') ON CONFLICT DO NOTHING;
