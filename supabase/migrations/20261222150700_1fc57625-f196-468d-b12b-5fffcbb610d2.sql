-- e2e-areas: feed
-- cursor-s5-a part A-3: the ids of one place step (brief contract 6): the ordered walk, then the smallest filter
-- first, within fixed bounds.
-- Chained after the mark 20261222180600; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback; inside it find_ids is redeclared with tiny bounds to run every path, and the rollback restores it.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180600') THEN
    RAISE EXCEPTION 'cursor-s5-a file 8: the mark 20261222180600 (file 7) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222180700') THEN
    RAISE EXCEPTION 'cursor-s5-a file 8: a mark at or past 20261222180700 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
              WHERE n.nspname = 'public' AND p.proname IN ('find_ids')) THEN
    RAISE EXCEPTION 'cursor-s5-a file 8: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 3. the ids of one place step
CREATE FUNCTION public.find_ids(
  p_category_key uuid, p_place_key uuid, p_prev_place_key uuid, p_f jsonb, p_sort text, p_after jsonb, p_limit integer)
RETURNS TABLE (listing_id uuid, tier_rank smallint, published_at timestamptz, cmp_price numeric)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
#variable_conflict use_column
DECLARE
  -- W rows a walk, M ads a filter's set, K further walks (the bench sets them: contract 10)
  c_window constant integer := 2000;
  c_set    constant integer := 20000;
  c_more   constant integer := 5;
  -- a row this far below any tier says the bounds ran out: it is the last row examined, never an ad of the page
  c_mark   constant integer := 10000;
  c_pass   constant text := ' JOIN public.listings l ON l.id = f.listing_id'
    ' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))'
    ' WHERE ($7 IS NULL OR NOT EXISTS (SELECT 1 FROM public.feed_index g WHERE g.category_key = $1'
    ' AND g.place_key = $7 AND g.tier_rank = f.tier_rank AND g.published_at = f.published_at'
    ' AND g.listing_id = f.listing_id))'
    ' AND ($8 = ''[]''::jsonb OR public.find_passes(f.listing_id, $8))';
  c_cols   constant text := 'SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM public.feed_index f';
  v_f      jsonb := coalesce(p_f, '[]'::jsonb);
  v_phases text[];
  v_phase  text;
  v_range  text;
  v_order  text;
  v_past   text;
  v_from   text;
  v_left   integer := p_limit;
  v_walks  integer;
  v_after  boolean;
  v_tier   smallint;
  v_pub    timestamptz;
  v_id     uuid;
  v_cmp    numeric;
  v_row    record;
  v_end    record;
  v_filter jsonb;
  v_set    uuid[];
  v_rows   bigint;
BEGIN
  IF p_after IS NOT NULL THEN
    v_tier := p_after ->> 't';
    v_pub  := p_after ->> 'p';
    v_id   := p_after ->> 'i';
    v_cmp  := p_after ->> 'c';
  END IF;
  -- a price sort reads the priced ads, then the ads with no comparison price, newest first
  IF p_sort IN ('price_asc', 'price_desc') THEN
    v_phases := CASE WHEN p_after IS NOT NULL AND v_cmp IS NULL THEN ARRAY['unpriced'] ELSE ARRAY[p_sort, 'unpriced'] END;
  ELSE
    v_phases := ARRAY[p_sort];
  END IF;

  FOREACH v_phase IN ARRAY v_phases LOOP
    EXIT WHEN v_left <= 0;
    v_after := p_after IS NOT NULL AND v_phase = v_phases[1];
    v_range := CASE v_phase
                 WHEN 'best' THEN 'true'
                 WHEN 'new' THEN 'f.tier_rank >= 0'
                 WHEN 'unpriced' THEN 'f.tier_rank >= 0 AND f.cmp_price IS NULL'
                 ELSE 'f.tier_rank >= 0 AND f.cmp_price IS NOT NULL' END;
    v_order := CASE v_phase
                 WHEN 'best' THEN 'f.tier_rank DESC, f.published_at DESC, f.listing_id DESC'
                 WHEN 'price_asc' THEN 'f.cmp_price, f.listing_id'
                 WHEN 'price_desc' THEN 'f.cmp_price DESC, f.listing_id DESC'
                 ELSE 'f.published_at DESC, f.listing_id DESC' END;
    v_past := CASE v_phase
                WHEN 'best' THEN '(f.tier_rank, f.published_at, f.listing_id) < ($3, $4, $5)'
                WHEN 'price_asc' THEN '(f.cmp_price, f.listing_id) > ($6, $5)'
                WHEN 'price_desc' THEN '(f.cmp_price, f.listing_id) < ($6, $5)'
                ELSE '(f.published_at, f.listing_id) < ($4, $5)' END;
    v_walks := 0;
    LOOP
      v_from := c_cols || ' WHERE f.category_key = $1 AND f.place_key = $2 AND ' || v_range
                || CASE WHEN v_after THEN ' AND ' || v_past ELSE '' END || ' ORDER BY ' || v_order;
      -- 1. the ordered walk of at most W rows from the cursor, keeping the rows that pass
      FOR v_row IN EXECUTE 'SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM (' || v_from
                           || ' LIMIT $10) f' || c_pass || ' ORDER BY ' || v_order || ' LIMIT $9'
        USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set
      LOOP
        listing_id := v_row.listing_id;
        tier_rank := v_row.tier_rank;
        published_at := v_row.published_at;
        cmp_price := v_row.cmp_price;
        v_left := v_left - 1;
        RETURN NEXT;
      END LOOP;
      EXIT WHEN v_left <= 0;
      -- the walk's last row, when the range goes on past it
      EXECUTE v_from || ' OFFSET $10 - 1 LIMIT 1' INTO v_end
        USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set;
      GET DIAGNOSTICS v_rows = ROW_COUNT;
      EXIT WHEN v_rows = 0;
      v_after := true;
      v_tier := v_end.tier_rank;
      v_pub := v_end.published_at;
      v_id := v_end.listing_id;
      v_cmp := v_end.cmp_price;

      -- 2. the smallest filter first, when its ads number at most M: exact from the walk's end
      IF v_walks = 0 AND v_f <> '[]'::jsonb THEN
        v_set := NULL;
        FOR v_filter IN
          SELECT e.value
            FROM jsonb_array_elements(v_f) e
            LEFT JOIN public.facet_sizes s ON s.facet = e.value ->> 'k' AND s.text_value = coalesce(e.value ->> 'v', '')
           WHERE NOT e.value ? 'v' OR coalesce(s.n, 0) <= c_set
           ORDER BY coalesce(s.n, 0)
        LOOP
          IF v_filter ? 'v' THEN
            SELECT coalesce(array_agg(x.listing_id), '{}') INTO v_set
              FROM (SELECT g.listing_id FROM public.listing_facets g
                     WHERE g.facet = v_filter ->> 'k' AND g.text_value = v_filter ->> 'v' AND g.num_value IS NULL
                     LIMIT c_set + 1) x;
          ELSE
            SELECT coalesce(array_agg(x.listing_id), '{}') INTO v_set
              FROM (SELECT g.listing_id FROM public.listing_facets g
                     WHERE g.facet = v_filter ->> 'k' AND g.num_value IS NOT NULL
                       AND g.num_value >= coalesce((v_filter -> 'min')::numeric, g.num_value)
                       AND g.num_value <= coalesce((v_filter -> 'max')::numeric, g.num_value)
                     LIMIT c_set + 1) x;
          END IF;
          EXIT WHEN cardinality(v_set) <= c_set;
          v_set := NULL;
        END LOOP;
        IF v_set IS NOT NULL THEN
          FOR v_row IN EXECUTE 'SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM (' || c_cols
                               || ' WHERE f.listing_id = ANY ($11) AND f.category_key = $1 AND f.place_key = $2 AND '
                               || v_range || ' AND ' || v_past || ') f' || c_pass || ' ORDER BY ' || v_order || ' LIMIT $9'
            USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set
          LOOP
            listing_id := v_row.listing_id;
            tier_rank := v_row.tier_rank;
            published_at := v_row.published_at;
            cmp_price := v_row.cmp_price;
            v_left := v_left - 1;
            RETURN NEXT;
          END LOOP;
          EXIT;
        END IF;
      END IF;

      -- 3. at most K further walks; past them the page says where it stopped
      v_walks := v_walks + 1;
      IF v_walks > c_more THEN
        listing_id := v_id;
        tier_rank := v_tier - c_mark;
        published_at := v_pub;
        cmp_price := v_cmp;
        RETURN NEXT;
        RETURN;
      END IF;
    END LOOP;
  END LOOP;
END $fn$;

COMMENT ON FUNCTION public.find_ids(uuid, uuid, uuid, jsonb, text, jsonb, integer) IS 'Cursor stage 5 (contract 6): the ids of one place step in the asked order, within W, M and K; a row with tier_rank below -100 marks where the bounds ran out.';

REVOKE ALL ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) TO service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-8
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
  FOREACH v_fn IN ARRAY ARRAY['public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-a file 8 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  SELECT md5(p.prosrc) INTO v_src FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure;

  BEGIN
    v_tag := 'e2e-mig-s5a8-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
    -- (e) each order of the city step; the other step's rows are not repeated; a cursor goes on
    CREATE FUNCTION pg_temp.s5_ids(p_cat uuid, p_place uuid, p_prev uuid, p_f jsonb, p_sort text, p_after jsonb, p_limit integer, p_ads uuid[])
    RETURNS text LANGUAGE sql AS $ids$
      SELECT coalesce(string_agg(CASE WHEN r.tier_rank < -100 THEN '*' ELSE array_position(p_ads, r.listing_id)::text END, ','
                                 ORDER BY r.o), '-')
        FROM public.find_ids(p_cat, p_place, p_prev, p_f, p_sort, p_after, p_limit) WITH ORDINALITY
             AS r(listing_id, tier_rank, published_at, cmp_price, o)
    $ids$;
    REVOKE ALL ON FUNCTION pg_temp.s5_ids(uuid, uuid, uuid, jsonb, text, jsonb, integer, uuid[]) FROM PUBLIC;
    v_got := pg_temp.s5_ids(v_cat, v_city, NULL, '[]', 'best', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, '[]', 'new', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, '[]', 'price_asc', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, '[]', 'price_desc', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_region, v_city, '[]', 'new', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, '[]', 'new',
                  (SELECT jsonb_build_object('p', f.published_at, 'i', f.listing_id) FROM public.feed_index f
                    WHERE f.listing_id = v_ids[2] AND f.category_key = v_cat AND f.place_key = v_city), 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, '[]', 'price_asc',
                  jsonb_build_object('c', '10.0000', 'i', v_ids[1]), 20, v_ids);
    IF v_got IS DISTINCT FROM '1,2,3,4,5,6 1,2,3,4,5 3,5,1,2,4 2,1,5,3,4 7 3,4,5 2,4' THEN
      RAISE EXCEPTION 'cursor-s5-a file 8 proof (e): the orders are %', v_got;
    END IF;

    -- (f) tiny bounds (W 2, M 2, K 1), undone by the rollback: a small filter set answers exactly; a large one stops
    --     after the further walk and says where
    PERFORM public.facet_sizes_rebuild(ARRAY[v_keys[1]]);
    SELECT pg_get_functiondef('public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure) INTO v_body;
    EXECUTE replace(replace(replace(v_body, 'c_window constant integer := 2000', 'c_window constant integer := 2'),
                            'c_set    constant integer := 20000', 'c_set    constant integer := 2'),
                    'c_more   constant integer := 5', 'c_more   constant integer := 1');
    v_got := pg_temp.s5_ids(v_cat, v_city, NULL, jsonb_build_array(jsonb_build_object('k', v_keys[2], 'min', 40, 'max', 40)), 'new', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a')), 'new', NULL, 20, v_ids) || ' '
             || pg_temp.s5_ids(v_cat, v_city, NULL, jsonb_build_array(jsonb_build_object('k', v_keys[2], 'min', 40, 'max', 50)), 'price_desc', NULL, 20, v_ids);
    IF v_got IS DISTINCT FROM '4 1,3,* 5,4' THEN
      RAISE EXCEPTION 'cursor-s5-a file 8 proof (f): the bounded walks are %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-8-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-8-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a8-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a8-%')
     OR (SELECT md5(p.prosrc) FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure)
        IS DISTINCT FROM v_src THEN
    RAISE EXCEPTION 'cursor-s5-a file 8 proof: a scratch row or the tiny bounds survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-8

INSERT INTO public.migration_marks (version) VALUES ('20261222180700') ON CONFLICT DO NOTHING;
