-- e2e-areas: feed
-- cursor-s5-a part A-3: the page and the count (brief docs/governance/briefs/cursor-s5-a.md contracts 7 and 12):
-- find_scope (the category and the place ladder), find_last_step, find_page and find_count, the routes' readers
-- (service only).
-- Chained after the mark 20261222180800; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180800') THEN
    RAISE EXCEPTION 'cursor-s5-a file 10: the mark 20261222180800 (file 9) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222180900') THEN
    RAISE EXCEPTION 'cursor-s5-a file 10: a mark at or past 20261222180900 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
              WHERE n.nspname = 'public' AND p.proname IN ('find_scope', 'find_last_step', 'find_page', 'find_count')) THEN
    RAISE EXCEPTION 'cursor-s5-a file 10: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE FUNCTION public.find_scope(p_category_id uuid, p_location_id uuid, OUT category_key uuid, OUT steps uuid[])
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_nil constant uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
  -- the category: none means all categories; one must be a live category
  IF p_category_id IS NULL THEN
    category_key := c_nil;
  ELSIF EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category_id AND c.is_active) THEN
    category_key := p_category_id;
  ELSE
    PERFORM public.door_refuse('unknownCategory');
  END IF;
  -- the ladder: the chosen place, each parent up to its country, then everywhere (feed_page's)
  IF p_location_id IS NULL THEN
    steps := ARRAY[c_nil];
  ELSIF EXISTS (SELECT 1 FROM public.locations l WHERE l.id = p_location_id AND l.is_active) THEN
    steps := ARRAY(
      WITH RECURSIVE up(id, depth) AS (
        SELECT p_location_id, 0
        UNION ALL
        SELECT l.parent_id, u.depth + 1
          FROM up u
          JOIN public.locations l ON l.id = u.id
         WHERE l.parent_id IS NOT NULL AND u.depth < 8
      )
      SELECT up.id FROM up ORDER BY up.depth) || c_nil;
  ELSE
    PERFORM public.door_refuse('unknownPlace');
  END IF;
END $fn$;

CREATE FUNCTION public.find_last_step(p_category_key uuid, p_steps uuid[], p_f jsonb)
RETURNS integer
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_widen constant integer := 8;
BEGIN
  -- the first step whose own live matches reach 8, else the last
  FOR i IN 1 .. cardinality(p_steps) LOOP
    IF (SELECT count(*) FROM public.find_ids(p_category_key, p_steps[i], NULL, p_f, 'new', NULL, c_widen) r
         WHERE r.tier_rank >= 0) >= c_widen THEN
      RETURN i;
    END IF;
  END LOOP;
  RETURN cardinality(p_steps);
END $fn$;

CREATE FUNCTION public.find_page(p_category_id uuid, p_location_id uuid, p_find jsonb, p_after jsonb, p_size integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_cat     uuid;
  v_steps   uuid[];
  v_find    jsonb;
  v_sort    text;
  v_f       jsonb;
  v_last    integer;
  v_first   integer := 1;
  v_tier    smallint;
  v_pub     timestamptz;
  v_id      uuid;
  v_cmp     numeric;
  v_ids     uuid[] := '{}';
  v_at      integer[] := '{}';
  v_steps_j jsonb := '[]'::jsonb;
  v_next    jsonb;
  v_bounded boolean := false;
  v_n       integer := 0;
  v_got     integer;
  v_rec     record;
BEGIN
  PERFORM public.door_context('public');
  IF p_size IS NULL OR p_size < 1 OR p_size > 50 THEN
    PERFORM public.door_refuse('badSize');
  END IF;
  SELECT s.category_key, s.steps INTO v_cat, v_steps FROM public.find_scope(p_category_id, p_location_id) s;
  v_find := public.find_normalise(p_category_id, p_find);
  v_sort := v_find ->> 'sort';
  v_f := v_find -> 'f';
  -- "here" reads the chosen place alone
  IF v_find -> 'here' = 'true'::jsonb THEN
    v_steps := v_steps[1:1];
  END IF;
  v_last := public.find_last_step(v_cat, v_steps, v_f);

  -- the cursor: the step, and the last card's place in the order
  IF p_after IS NOT NULL THEN
    BEGIN
      v_first := public.json_integer(p_after, 's');
      v_tier := public.json_integer(p_after, 't');
      v_pub := p_after ->> 'p';
      v_id := public.json_uuid(p_after, 'i');
      v_cmp := public.json_numeric(p_after, 'c');
    EXCEPTION WHEN others THEN
      PERFORM public.door_refuse('badCursor');
    END;
    IF v_first IS NULL OR v_first < 1 OR v_first > cardinality(v_steps) OR v_id IS NULL
       OR (v_pub IS NOT NULL AND NOT isfinite(v_pub))
       OR (v_sort = 'best' AND (v_tier IS NULL OR v_pub IS NULL))
       OR (v_sort = 'new' AND v_pub IS NULL)
       OR (v_sort IN ('price_asc', 'price_desc') AND (NOT p_after ? 'c' OR (v_cmp IS NULL AND v_pub IS NULL))) THEN
      PERFORM public.door_refuse('badCursor');
    END IF;
  END IF;

  FOR v_s IN v_first .. v_last LOOP
    EXIT WHEN v_n >= p_size;
    v_got := 0;
    FOR v_rec IN
      SELECT r.listing_id, r.tier_rank, r.published_at, r.cmp_price
        FROM public.find_ids(v_cat, v_steps[v_s], CASE WHEN v_s > 1 THEN v_steps[v_s - 1] END, v_f, v_sort,
                             CASE WHEN v_s = v_first THEN p_after END, p_size - v_n) r
    LOOP
      -- a row marked below every tier says the bounds ran out there: it places the cursor and is no card
      v_bounded := v_rec.tier_rank < -100;
      v_next := jsonb_build_object('s', v_s, 'i', v_rec.listing_id)
        || CASE v_sort
             WHEN 'best' THEN jsonb_build_object('t', v_rec.tier_rank + CASE WHEN v_bounded THEN 10000 ELSE 0 END,
                                                 'p', v_rec.published_at)
             WHEN 'new' THEN jsonb_build_object('p', v_rec.published_at)
             ELSE jsonb_build_object('c', v_rec.cmp_price::text)
                  || CASE WHEN v_rec.cmp_price IS NULL THEN jsonb_build_object('p', v_rec.published_at) ELSE '{}'::jsonb END
           END;
      CONTINUE WHEN v_bounded;
      v_ids := v_ids || v_rec.listing_id;
      v_at := v_at || v_s;
      v_n := v_n + 1;
      v_got := v_got + 1;
    END LOOP;
    IF v_got > 0 THEN
      v_steps_j := v_steps_j || jsonb_build_array(jsonb_build_object('step', v_s, 'placeId', v_steps[v_s], 'shown', v_got));
    END IF;
    EXIT WHEN v_bounded;
  END LOOP;

  RETURN jsonb_build_object(
    'cards', public.listing_cards(v_ids, v_at),
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en,
                                                            'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k
                WHERE k.kind = 'level' AND k.enabled),
    'ladder', to_jsonb(v_steps[1:v_last]),
    'steps', v_steps_j,
    'next', CASE WHEN v_bounded OR v_n >= p_size THEN v_next END,
    'find', v_find);
END $fn$;

CREATE FUNCTION public.find_count(p_category_id uuid, p_location_id uuid, p_find jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_nil     constant uuid := '00000000-0000-0000-0000-000000000000';
  c_cap     constant integer := 1000;
  v_cat     uuid;
  v_steps   uuid[];
  v_find    jsonb;
  v_last    integer;
  v_n       integer;
  v_bounded boolean;
BEGIN
  PERFORM public.door_context('public');
  SELECT s.category_key, s.steps INTO v_cat, v_steps FROM public.find_scope(p_category_id, p_location_id) s;
  v_find := public.find_normalise(p_category_id, p_find);
  IF v_find -> 'here' = 'true'::jsonb THEN
    v_steps := v_steps[1:1];
  END IF;
  v_last := public.find_last_step(v_cat, v_steps, v_find -> 'f');
  SELECT count(*) FILTER (WHERE r.tier_rank >= -100), coalesce(bool_or(r.tier_rank < -100), false)
    INTO v_n, v_bounded
    FROM public.find_ids(v_cat, v_steps[v_last], NULL, v_find -> 'f', 'new', NULL, c_cap) r;
  -- never a guess: past the bounds and short of the cap, the count is unknown
  RETURN jsonb_build_object(
    'count', CASE WHEN v_n >= c_cap THEN c_cap WHEN v_bounded THEN NULL ELSE v_n END,
    'capped', v_n >= c_cap,
    'place', nullif(v_steps[v_last], c_nil));
END $fn$;

COMMENT ON FUNCTION public.find_scope(uuid, uuid) IS 'Cursor stage 5 (contract 7): the category key and the place ladder of a find, with their refusals.';
COMMENT ON FUNCTION public.find_last_step(uuid, uuid[], jsonb) IS 'Cursor stage 5 (contract 7): the first ladder step whose own matches reach 8, else the last.';
COMMENT ON FUNCTION public.find_page(uuid, uuid, jsonb, jsonb, integer) IS 'Cursor stage 5 (contract 7): a page of ads for what a buyer asked for: cards, levels, ladder, steps, next, find.';
COMMENT ON FUNCTION public.find_count(uuid, uuid, jsonb) IS 'Cursor stage 5 (contract 7): how many ads pass, capped at 1000; NULL where the bounds cannot answer.';

REVOKE ALL ON FUNCTION public.find_scope(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_last_step(uuid, uuid[], jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_page(uuid, uuid, jsonb, jsonb, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_count(uuid, uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_scope(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_last_step(uuid, uuid[], jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_page(uuid, uuid, jsonb, jsonb, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_count(uuid, uuid, jsonb) TO service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-10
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
  v_photo  uuid := gen_random_uuid();
  v_ans    jsonb;
  v_two    jsonb;
  v_got    text;
  v_one    text;
  v_state  text;
  v_msg    text;
  v_fn     text;
  v_body   text;
  v_src    text;
  v_case   record;
  v_detail text;
BEGIN
  -- (a) the catalog
  FOREACH v_fn IN ARRAY ARRAY['public.find_scope(uuid,uuid)', 'public.find_last_step(uuid,uuid[],jsonb)', 'public.find_page(uuid,uuid,jsonb,jsonb,integer)', 'public.find_count(uuid,uuid,jsonb)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM false
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM false
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-a file 10 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  SELECT md5(p.prosrc) INTO v_src FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure;

  BEGIN
    v_tag := 'e2e-mig-s5a10-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
    -- (c) the walk up the ladder, page by page, and the price order with its unpriced tail
    CREATE FUNCTION pg_temp.s5_pages(p_cat uuid, p_place uuid, p_find jsonb, p_size integer, p_ads uuid[])
    RETURNS text LANGUAGE plpgsql AS $pages$
    DECLARE v_ans jsonb; v_after jsonb; v_out text := '';
    BEGIN
      FOR i IN 1..8 LOOP
        v_ans := public.find_page(p_cat, p_place, p_find, v_after, p_size);
        v_out := v_out || coalesce((SELECT string_agg(array_position(p_ads, (c.value ->> 'id')::uuid)::text || ':' || (c.value ->> 'step'), ',' ORDER BY c.n)
                                      FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)), '-');
        v_after := v_ans -> 'next';
        EXIT WHEN jsonb_typeof(v_after) IS DISTINCT FROM 'object';
        v_out := v_out || '/';
      END LOOP;
      RETURN v_out;
    END $pages$;
    REVOKE ALL ON FUNCTION pg_temp.s5_pages(uuid, uuid, jsonb, integer, uuid[]) FROM PUBLIC;
    v_got := pg_temp.s5_pages(v_cat, v_city, NULL, 3, v_ids) || ' ' || pg_temp.s5_pages(v_cat, v_city, '{"sort":"price_asc"}', 4, v_ids);
    IF v_got IS DISTINCT FROM '1:1,2:1,3:1/4:1,5:1,6:1/7:2 3:1,5:1,1:1,2:1/4:1,7:2' THEN
      RAISE EXCEPTION 'cursor-s5-a file 10 proof (c): the pages are %', v_got;
    END IF;

    -- (d) the count: live ads of the widest step read, or of the place alone
    v_got := public.find_count(v_cat, NULL, NULL)::text || ' ' || public.find_count(v_cat, v_city, NULL)::text || ' '
             || public.find_count(v_cat, v_city, '{"here":true}')::text || ' '
             || public.find_count(v_cat, v_city, jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a'))))::text;
    IF v_got IS DISTINCT FROM format('{"count": 6, "place": null, "capped": false} {"count": 6, "place": null, "capped": false} {"count": 5, "place": "%s", "capped": false} {"count": 3, "place": null, "capped": false}', v_city) THEN
      RAISE EXCEPTION 'cursor-s5-a file 10 proof (d): the counts are %', v_got;
    END IF;

    -- (e) each refusal in the reader form, at its status
    v_got := '';
    FOR v_case IN
      SELECT x.o FROM generate_series(1, 6) AS x(o) ORDER BY x.o
    LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        CASE v_case.o
          WHEN 1 THEN PERFORM public.find_page(gen_random_uuid(), NULL, NULL, NULL, 10);
          WHEN 2 THEN PERFORM public.find_page(v_cat, gen_random_uuid(), NULL, NULL, 10);
          WHEN 3 THEN PERFORM public.find_page(v_cat, NULL, NULL, '{"s":1,"i":"nope"}'::jsonb, 10);
          WHEN 4 THEN PERFORM public.find_page(v_cat, NULL, NULL, NULL, 0);
          WHEN 5 THEN PERFORM public.find_count(v_cat, NULL, jsonb_build_object('price', jsonb_build_object('min', 1, 'cur', v_bare)));
          WHEN 6 THEN PERFORM public.find_filters(gen_random_uuid());
        END CASE;
        v_one := 'none';
      EXCEPTION WHEN SQLSTATE 'PGRST' THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_detail = PG_EXCEPTION_DETAIL;
        v_one := (v_msg::jsonb ->> 'message') || '@' || (v_detail::jsonb ->> 'status');
      END;
      v_got := v_got || v_one || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 'unknownCategory@404;unknownPlace@400;badCursor@400;badSize@400;noRate:XXA@409;unknownCategory@404;' THEN
      RAISE EXCEPTION 'cursor-s5-a file 10 proof (e): the refusals are %', v_got;
    END IF;

    -- (f) with tiny bounds (undone by the rollback) a count past them is unknown and the page still goes on
    PERFORM set_config('door.outer', '', true);
    PERFORM public.facet_sizes_rebuild(ARRAY[v_keys[1]]);
    SELECT pg_get_functiondef('public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure) INTO v_body;
    EXECUTE replace(replace(replace(v_body, 'c_window constant integer := 2000', 'c_window constant integer := 2'),
                            'c_set    constant integer := 20000', 'c_set    constant integer := 2'),
                    'c_more   constant integer := 5', 'c_more   constant integer := 1');
    v_two := jsonb_build_object('f', jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a')));
    v_ans := public.find_page(v_cat, NULL, v_two, NULL, 10);
    v_got := public.find_count(v_cat, NULL, v_two) ->> 'count';
    IF v_got IS NOT NULL OR jsonb_array_length(v_ans -> 'cards') <> 2 OR jsonb_typeof(v_ans -> 'next') IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'cursor-s5-a file 10 proof (f): past the bounds the count is %, the page %', v_got, v_ans;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-10-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-10-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a10-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a10-%')
     OR (SELECT md5(p.prosrc) FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure)
        IS DISTINCT FROM v_src THEN
    RAISE EXCEPTION 'cursor-s5-a file 10 proof: a scratch row or the tiny bounds survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-10

INSERT INTO public.migration_marks (version) VALUES ('20261222180900') ON CONFLICT DO NOTHING;
