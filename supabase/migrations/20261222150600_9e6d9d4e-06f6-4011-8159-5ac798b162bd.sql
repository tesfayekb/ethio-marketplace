-- e2e-areas: feed
-- cursor-s5-a part A-3: what a buyer asked for (brief docs/governance/briefs/cursor-s5-a.md contracts 5 and 6).
--   1. find_links (a category's ranked filters) and find_normalise, the one validator.
--   2. find_passes, the one test of an ad against the description.
-- Chained after the mark 20261222180500; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180500') THEN
    RAISE EXCEPTION 'cursor-s5-a file 7: the mark 20261222180500 (file 6) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222180600') THEN
    RAISE EXCEPTION 'cursor-s5-a file 7: a mark at or past 20261222180600 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
              WHERE n.nspname = 'public' AND p.proname IN ('find_links', 'find_normalise', 'find_passes')) THEN
    RAISE EXCEPTION 'cursor-s5-a file 7: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the description
CREATE FUNCTION public.find_links(p_category_id uuid)
RETURNS TABLE (category_id uuid, attribute_id uuid, display_order integer, allowed_options text[], filter_rank smallint)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the filterable links with a filter order: of the category, or of every top category when none is named
  SELECT c.id, e.attribute_id, e.display_order, k.allowed_options, k.filter_rank
    FROM (SELECT p_category_id AS id WHERE p_category_id IS NOT NULL
          UNION ALL
          SELECT t.id FROM public.categories t
           WHERE p_category_id IS NULL AND t.is_active AND public.cat_primary_parent(t.id) IS NULL) c
   CROSS JOIN LATERAL public.effective_category_links(c.id) e
    JOIN public.category_attribute_links k ON k.id = e.link_id
   WHERE e.is_filterable AND k.filter_rank IS NOT NULL
$fn$;

CREATE FUNCTION public.find_normalise(p_category_id uuid, p_find_in jsonb)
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
    SELECT c.default_price_period, c.price_enabled AND (c.default_price_period <> 'once' OR NOT c.price_period_locked)
      INTO v_default, v_periods
      FROM public.categories c WHERE c.id = p_category_id;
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

-- ------------------------------------------------------------ 2. the one test
CREATE FUNCTION public.find_passes(p_listing_id uuid, p_f jsonb)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- every filter of the normalised list has its row among the ad's answers
  SELECT NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(p_f, '[]'::jsonb)) e
     WHERE NOT EXISTS (
       SELECT 1 FROM public.listing_facets f
        WHERE f.listing_id = p_listing_id AND f.facet = e.value ->> 'k'
          AND CASE WHEN e.value ? 'v' THEN f.num_value IS NULL AND f.text_value = e.value ->> 'v'
                   ELSE f.num_value IS NOT NULL
                        AND (NOT e.value ? 'min' OR f.num_value >= (e.value -> 'min')::numeric)
                        AND (NOT e.value ? 'max' OR f.num_value <= (e.value -> 'max')::numeric)
              END))
$fn$;

COMMENT ON FUNCTION public.find_links(uuid) IS 'Cursor stage 5 (contract 5): the filterable links with a filter order, of a category or of every top category.';
COMMENT ON FUNCTION public.find_normalise(uuid, jsonb) IS 'Cursor stage 5 (contract 5): the one validator of what a buyer asked for; answers {sort, here, f}, equal requests equal text.';
COMMENT ON FUNCTION public.find_passes(uuid, jsonb) IS 'Cursor stage 5 (contract 6): whether an ad''s answers pass a normalised filter list.';

REVOKE ALL ON FUNCTION public.find_links(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_normalise(uuid,jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_passes(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_links(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_normalise(uuid,jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_passes(uuid,jsonb) TO service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-7
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  -- 'XZ', 'XTS', 'XXA': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_bare   character(3) := 'XXA';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_town   uuid;
  v_cat    uuid;
  v_attr   uuid;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_keys   text[];
  v_ids    uuid[];
  v_find   jsonb;
  v_two    jsonb;
  v_got    text;
  v_one    text;
  v_state  text;
  v_msg    text;
  v_fn     text;
  v_src    text;
  v_body   text;
  v_case   record;
BEGIN
  -- (a) the catalog
  FOREACH v_fn IN ARRAY ARRAY['public.find_links(uuid)', 'public.find_normalise(uuid,jsonb)', 'public.find_passes(uuid,jsonb)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-a file 7 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  BEGIN
    v_tag := 'e2e-mig-s5a7-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_size_' || v_tail, 'e2e_mig_plain_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_bare)) THEN
      RAISE EXCEPTION 'cursor-s5-a proof: a scratch code already exists';
    END IF;
    -- XTS has an applied rate of 160, XXA none
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2), (v_bare, v_tag || ' bare', 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' town', v_tag || '-t', true, v_region, 9.53, 39.24) RETURNING id INTO v_town;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, 'month', false, true, true, 9999) RETURNING id INTO v_cat;
    -- a filtered pick-one (option c inactive, d not allowed by the link), a filtered number, an unranked pick-one
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_keys[1], v_tag || ' pick', 'single_select',
            '[{"value":"a","label_en":"A"},{"value":"b","label_en":"B"},{"value":"c","label_en":"C","active":false},{"value":"d","label_en":"D"}]'::jsonb)
    RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, allowed_options, display_order)
    VALUES (v_cat, v_attr, true, 1, ARRAY['a', 'b', 'c'], 1);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, unit) VALUES (v_keys[2], v_tag || ' size', 'number', 'km') RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_cat, v_attr, true, 2, 2);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_keys[3], v_tag || ' plain', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, display_order)
    VALUES (v_cat, v_attr, true, 3);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- ads 1 to 5 live and 6 sold in the city, 7 live in the town; newest first in number order. Prices in the
    -- reference: 1 → 10, 2 → 20, 3 free, 4 none (contact), 5 → 5, 6 → 30, 7 → 40
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
                   gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, sold_at, price_mode, price_amount,
                                 price_currency, price_period, attributes)
    SELECT v_ids[x.n], v_u, v_cat, CASE WHEN x.n = 7 THEN v_town ELSE v_city END, v_tag || ' ad ' || x.n::text,
           'scratch description', v_code, CASE WHEN x.n = 6 THEN 'sold' ELSE 'active' END,
           now() - make_interval(mins => x.n), now() - make_interval(mins => x.n), now() + interval '10 days',
           CASE WHEN x.n = 6 THEN now() END, x.mode, x.amount, CASE WHEN x.amount IS NULL THEN NULL ELSE v_cur END,
           'month', jsonb_build_object(v_keys[1], x.pick, v_keys[2], x.n * 10, v_keys[3], 'a')
      FROM (VALUES (1, 'fixed', 1600, 'a'), (2, 'fixed', 3200, 'b'), (3, 'free', NULL::numeric, 'a'),
                   (4, 'contact', NULL, 'b'), (5, 'fixed', 800, 'a'), (6, 'fixed', 4800, 'a'),
                   (7, 'fixed', 6400, 'b')) AS x(n, mode, amount, pick);
    -- (b) one description, whatever the order it was asked in
    v_find := public.find_normalise(v_cat, jsonb_build_object('sort', 'price_asc', 'here', true, 'photos', true,
      'price', jsonb_build_object('min', 1600, 'cur', v_cur, 'per', 'day'),
      'f', jsonb_build_array(jsonb_build_object('k', v_keys[2], 'max', 50.0), jsonb_build_object('k', v_keys[1], 'v', 'a'))));
    v_two := public.find_normalise(v_cat, jsonb_build_object('f',
      jsonb_build_array(jsonb_build_object('v', 'a', 'k', v_keys[1]), jsonb_build_object('k', v_keys[2], 'max', 50)),
      'price', jsonb_build_object('per', 'day', 'cur', v_cur, 'min', 1600.00), 'photos', true, 'here', true, 'sort', 'price_asc'));
    IF v_find::text IS DISTINCT FROM v_two::text OR v_find IS DISTINCT FROM jsonb_build_object('sort', 'price_asc', 'here', true,
         'f', jsonb_build_array(jsonb_build_object('k', '$period', 'v', 'day'), jsonb_build_object('k', '$photo', 'v', 'yes'),
                                jsonb_build_object('k', '$price', 'min', 10), jsonb_build_object('k', v_keys[1], 'v', 'a'),
                                jsonb_build_object('k', v_keys[2], 'max', 50))) THEN
      RAISE EXCEPTION 'cursor-s5-a file 7 proof (b): the descriptions are % and %', v_find, v_two;
    END IF;
    IF public.find_normalise(v_cat, NULL) IS DISTINCT FROM '{"sort":"best","here":false,"f":[]}'::jsonb
       OR public.find_normalise(v_cat, jsonb_build_object('price', jsonb_build_object('max', 320, 'cur', v_cur))) -> 'f'
          IS DISTINCT FROM '[{"k":"$period","v":"month"},{"k":"$price","max":2}]'::jsonb THEN
      RAISE EXCEPTION 'cursor-s5-a file 7 proof (b): the defaults differ';
    END IF;

    -- (c) each refusal, by its code
    v_got := '';
    FOR v_case IN
      SELECT x.o, x.ask FROM (VALUES
        (1, jsonb_build_object('bogus', 1)),
        (2, jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[3], 'v', 'a')))),
        (3, jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'c')))),
        (4, jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'd')))),
        (5, jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[2], 'v', '1')))),
        (6, jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a'),
                                                      jsonb_build_object('k', v_keys[1], 'v', 'b')))),
        (7, jsonb_build_object('price', jsonb_build_object('min', 1, 'cur', 'QQQ'))),
        (8, jsonb_build_object('price', jsonb_build_object('min', 1, 'cur', v_bare)))) AS x(o, ask)
      ORDER BY x.o
    LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM public.find_normalise(v_cat, v_case.ask);
        v_one := 'none';
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_one := replace(replace(SQLERRM, v_keys[1], 'pick'), v_keys[2], 'size');
        v_one := replace(v_one, v_keys[3], 'plain');
      END;
      v_got := v_got || v_one || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 'badFind;unknownFilter:plain;badFilterValue:pick;badFilterValue:pick;badFilterValue:size;tooManyFilters;unknownCurrency;noRate:XXA;' THEN
      RAISE EXCEPTION 'cursor-s5-a file 7 proof (c): the refusals are %', v_got;
    END IF;

    -- (d) the one test
    v_find := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a'), jsonb_build_object('k', v_keys[2], 'min', 10, 'max', 30));
    SELECT string_agg(array_position(v_ids, x.id)::text, ',' ORDER BY array_position(v_ids, x.id)) INTO v_got
      FROM unnest(v_ids) x(id) WHERE public.find_passes(x.id, v_find);
    IF v_got IS DISTINCT FROM '1,3' THEN
      RAISE EXCEPTION 'cursor-s5-a file 7 proof (d): the passing ads are %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-7-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-7-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a7-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a7-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 7 proof: a scratch row or the tiny bounds survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-7

INSERT INTO public.migration_marks (version) VALUES ('20261222180600') ON CONFLICT DO NOTHING;
