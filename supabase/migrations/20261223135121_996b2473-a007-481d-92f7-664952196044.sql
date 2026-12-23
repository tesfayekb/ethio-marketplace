-- e2e-areas: feed
-- cursor-s5-a file 14, ruling 6's further file (docs/governance/briefs/cursor-s5-a-ruling-6.md decision 3):
--   INC-1918: find_ids reads how rare a list filter is before it walks. A list filter held by fewer ads than one
--   window answers each phase from its exact set; every other case goes on as before. The same rows, in the same
--   order. W, M and K stay.
-- Chained after the mark 20261223070000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback; inside it find_ids is redeclared with other bounds and with a walk that raises, and the rollback restores it.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261223070000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 14: the mark 20261223070000 (file 13) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261223160000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 14: a mark at or past 20261223160000 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure)
     IS DISTINCT FROM '37a0b8d26078fd691622ce7c13cf4a40' THEN
    RAISE EXCEPTION 'cursor-s5-a file 14: the live find_ids is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ the ids of one place step
CREATE OR REPLACE FUNCTION public.find_ids(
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
    -- INC-1916: `w` is the rows read; their ids are tested in one call
    ' AND ($8 = ''[]''::jsonb OR f.listing_id IN (SELECT p.id'
    ' FROM public.find_passing(ARRAY(SELECT w.listing_id FROM w), $8) AS p(id)))';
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
  v_n      integer;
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
    -- INC-1918: a list filter held by fewer ads than one window answers the phase from its exact set, with no walk
    IF v_f <> '[]'::jsonb THEN
      SELECT e.value, coalesce(s.n, 0) INTO v_filter, v_n
        FROM jsonb_array_elements(v_f) e
        LEFT JOIN public.facet_sizes s ON s.facet = e.value ->> 'k' AND s.text_value = e.value ->> 'v'
       WHERE e.value ? 'v'
       ORDER BY coalesce(s.n, 0)
       LIMIT 1;
      IF FOUND AND v_n < c_window THEN
        SELECT coalesce(array_agg(x.listing_id), '{}') INTO v_set
          FROM (SELECT g.listing_id FROM public.listing_facets g
                 WHERE g.facet = v_filter ->> 'k' AND g.text_value = v_filter ->> 'v' AND g.num_value IS NULL
                 LIMIT c_set + 1) x;
        -- a set past M (the sizes were stale) is left to the walk
        IF cardinality(v_set) <= c_set THEN
          FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || c_cols
                               || ' WHERE f.listing_id = ANY ($11) AND f.category_key = $1 AND f.place_key = $2 AND '
                               || v_range || CASE WHEN v_after THEN ' AND ' || v_past ELSE '' END || ')'
                               || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                               || ' ORDER BY ' || v_order || ' LIMIT $9'
            USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set
          LOOP
            listing_id := v_row.listing_id;
            tier_rank := v_row.tier_rank;
            published_at := v_row.published_at;
            cmp_price := v_row.cmp_price;
            v_left := v_left - 1;
            RETURN NEXT;
          END LOOP;
          CONTINUE;
        END IF;
        v_set := NULL;
      END IF;
    END IF;
    v_walks := 0;
    LOOP
      v_from := c_cols || ' WHERE f.category_key = $1 AND f.place_key = $2 AND ' || v_range
                || CASE WHEN v_after THEN ' AND ' || v_past ELSE '' END || ' ORDER BY ' || v_order;
      -- 1. the ordered walk of at most W rows from the cursor, keeping the rows that pass
      FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || v_from || ' LIMIT $10)'
                           || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                           || ' ORDER BY ' || v_order || ' LIMIT $9'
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
          FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || c_cols
                               || ' WHERE f.listing_id = ANY ($11) AND f.category_key = $1 AND f.place_key = $2 AND '
                               || v_range || ' AND ' || v_past || ')'
                               || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                               || ' ORDER BY ' || v_order || ' LIMIT $9'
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
REVOKE ALL ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) TO service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-14
-- (a) the catalog; (b) every sort, paged one ad at a time (a first page, then a page after each cursor), answers what
-- the per-row test answers: from the exact set (with a walk that raises, so no walk ran), by the walk, and when the
-- sizes are stale and the set is past its bound
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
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
  v_a      jsonb;
  v_b      jsonb;
  v_ar     jsonb;
  v_none   jsonb;
  v_range  jsonb;
  v_f      jsonb;
  v_got    text;
  v_one    text;
  v_state  text;
  v_msg    text;
  v_body   text;
  v_broken text;
  v_narrow text;
  v_sort   text;
  -- the pick 'a', the pick 'b' (one of them with no price), and 'a' with a number range
  v_want   jsonb := '{"best":"1,3,5,6 2,4 3","new":"1,3,5 2,4 3","price_asc":"3,5,1 2,4 3","price_desc":"1,5,3 2,4 3"}'::jsonb;
BEGIN
  -- (a)
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', 'EXECUTE') IS DISTINCT FROM false
     OR has_function_privilege('authenticated', 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', 'EXECUTE') IS DISTINCT FROM false
     OR has_function_privilege('service_role', 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', 'EXECUTE') IS DISTINCT FROM true
     OR NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_language g ON g.oid = p.prolang
                     WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure AND p.prosecdef AND p.provolatile = 's' AND g.lanname = 'plpgsql'
                       AND p.proconfig::text = '{search_path=public}'
                       AND md5(replace(p.prosrc, chr(13), '')) = 'f65901ca9f6a8140aee687a4423c9f04') THEN
    RAISE EXCEPTION 'cursor-s5-a file 14 proof (a): the body, header or grants of find_ids differ';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5a14-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_size_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 14 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 14 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_keys[1], v_tag || ' pick', 'single_select', '[{"value":"a","label_en":"A"},{"value":"b","label_en":"B"}]'::jsonb)
    RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_cat, v_attr, true, 1, 1);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, unit) VALUES (v_keys[2], v_tag || ' size', 'number', 'km') RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_cat, v_attr, true, 2, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- ads 1 to 5 live and 6 sold in the city, 7 live in the town; newest first in number order. Prices: 1 → 10,
    -- 2 → 20, 3 free, 4 none (contact), 5 → 5, 6 → 30, 7 → 40
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
                   gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, sold_at, price_mode, price_amount,
                                 price_currency, price_period, attributes)
    SELECT v_ids[x.n], v_u, v_cat, CASE WHEN x.n = 7 THEN v_town ELSE v_city END, v_tag || ' ad ' || x.n::text,
           'scratch description', v_code, CASE WHEN x.n = 6 THEN 'sold' ELSE 'active' END,
           now() - make_interval(mins => x.n), now() - make_interval(mins => x.n), now() + interval '10 days',
           CASE WHEN x.n = 6 THEN now() END, x.mode, x.amount, CASE WHEN x.amount IS NULL THEN NULL ELSE v_cur END,
           'month', jsonb_build_object(v_keys[1], x.pick, v_keys[2], x.n * 10)
      FROM (VALUES (1, 'fixed', 1600, 'a'), (2, 'fixed', 3200, 'b'), (3, 'free', NULL::numeric, 'a'),
                   (4, 'contact', NULL, 'b'), (5, 'fixed', 800, 'a'), (6, 'fixed', 4800, 'a'),
                   (7, 'fixed', 6400, 'b')) AS x(n, mode, amount, pick);
    PERFORM public.facet_sizes_rebuild(v_keys);
    v_got := (SELECT string_agg(s.text_value || ':' || s.n::text, ',' ORDER BY s.text_value) FROM public.facet_sizes s WHERE s.facet = v_keys[1]);
    IF v_got IS DISTINCT FROM 'a:4,b:3' THEN
      RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): the sizes are %', v_got;
    END IF;

    v_a := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a'));
    v_b := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'b'));
    v_range := jsonb_build_array(jsonb_build_object('k', v_keys[2], 'min', 20, 'max', 40));
    v_ar := v_a || v_range;
    v_none := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'zz'));

    -- a replacement that takes no effect fails the proof
    CREATE FUNCTION pg_temp.s5_sub(p_text text, p_from text, p_to text)
    RETURNS text LANGUAGE plpgsql AS $sub$
    BEGIN
      IF replace(p_text, p_from, p_to) = p_text THEN
        RAISE EXCEPTION 'cursor-s5-a file 14 proof: the replacement of % took no effect', p_from;
      END IF;
      RETURN replace(p_text, p_from, p_to);
    END $sub$;
    REVOKE ALL ON FUNCTION pg_temp.s5_sub(text, text, text) FROM PUBLIC;
    -- the per-row test: the unfiltered answer, kept where find_passes says so
    CREATE FUNCTION pg_temp.s5_rows(p_cat uuid, p_place uuid, p_f jsonb, p_sort text, p_ads uuid[])
    RETURNS text LANGUAGE sql AS $rows$
      SELECT coalesce(string_agg(array_position(p_ads, r.listing_id)::text, ',' ORDER BY r.o), '-')
        FROM public.find_ids(p_cat, p_place, NULL, '[]'::jsonb, p_sort, NULL, 20) WITH ORDINALITY
             AS r(listing_id, tier_rank, published_at, cmp_price, o)
       WHERE r.tier_rank >= -100 AND public.find_passes(r.listing_id, p_f)
    $rows$;
    REVOKE ALL ON FUNCTION pg_temp.s5_rows(uuid, uuid, jsonb, text, uuid[]) FROM PUBLIC;
    -- the filtered answer one ad a page: the first page, then the page after each cursor
    CREATE FUNCTION pg_temp.s5_pages(p_cat uuid, p_place uuid, p_f jsonb, p_sort text, p_ads uuid[])
    RETURNS text LANGUAGE plpgsql AS $pages$
    DECLARE
      v_after jsonb;
      v_out   text := '';
      v_row   record;
      i       integer;
    BEGIN
      FOR i IN 1..12 LOOP
        SELECT r.listing_id, r.tier_rank, r.published_at, r.cmp_price INTO v_row
          FROM public.find_ids(p_cat, p_place, NULL, p_f, p_sort, v_after, 1) AS r
         WHERE r.tier_rank >= -100;
        EXIT WHEN NOT FOUND;
        v_out := concat_ws(',', nullif(v_out, ''), array_position(p_ads, v_row.listing_id)::text);
        v_after := jsonb_build_object('t', v_row.tier_rank, 'p', v_row.published_at, 'i', v_row.listing_id,
                                      'c', v_row.cmp_price);
      END LOOP;
      RETURN coalesce(nullif(v_out, ''), '-');
    END $pages$;
    REVOKE ALL ON FUNCTION pg_temp.s5_pages(uuid, uuid, jsonb, text, uuid[]) FROM PUBLIC;

    -- the per-row answers, read at the file's bounds, are the expected ones
    FOREACH v_sort IN ARRAY ARRAY['best', 'new', 'price_asc', 'price_desc'] LOOP
      v_got := pg_temp.s5_rows(v_cat, v_city, v_a, v_sort, v_ids) || ' ' || pg_temp.s5_rows(v_cat, v_city, v_b, v_sort, v_ids)
               || ' ' || pg_temp.s5_rows(v_cat, v_city, v_ar, v_sort, v_ids);
      IF v_got IS DISTINCT FROM v_want ->> v_sort THEN
        RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): the per-row test under % answers %', v_sort, v_got;
      END IF;
    END LOOP;

    SELECT pg_get_functiondef('public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure) INTO v_body;
    -- the walk raises; the exact set's query does not change
    v_broken := pg_temp.s5_sub(v_body, '|| v_from || '' LIMIT $10)''', '|| v_from || '' LIMIT 1/0)''');
    -- a window of two ads: the picks (4 and 3 ads) are no longer rarer than it, so they are walked
    v_narrow := pg_temp.s5_sub(v_body, 'c_window constant integer := 2000', 'c_window constant integer := 2');

    -- i = 1 the file's bounds; 2 a walk that raises (the exact set answers alone); 3 the narrow window (the walk, then
    -- the set); 4 the narrow window and no set (walks only)
    FOR i IN 1..4 LOOP
      EXECUTE CASE i
        WHEN 1 THEN v_body
        WHEN 2 THEN v_broken
        WHEN 3 THEN v_narrow
        ELSE pg_temp.s5_sub(v_narrow, 'c_set    constant integer := 20000', 'c_set    constant integer := 0') END;
      FOREACH v_sort IN ARRAY ARRAY['best', 'new', 'price_asc', 'price_desc'] LOOP
        v_got := pg_temp.s5_pages(v_cat, v_city, v_a, v_sort, v_ids) || ' ' || pg_temp.s5_pages(v_cat, v_city, v_b, v_sort, v_ids)
                 || ' ' || pg_temp.s5_pages(v_cat, v_city, v_ar, v_sort, v_ids);
        IF v_got IS DISTINCT FROM v_want ->> v_sort THEN
          RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): run %, % answers %', i, v_sort, v_got;
        END IF;
        v_got := pg_temp.s5_pages(v_cat, v_city, v_none, v_sort, v_ids);
        IF v_got IS DISTINCT FROM '-' THEN
          RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): run %, a filter no ad holds answers % under %', i, v_got, v_sort;
        END IF;
      END LOOP;
    END LOOP;

    -- the walk that raises does raise where a walk is due: a number range, and a pick under the narrow window
    v_got := '';
    FOR i IN 1..2 LOOP
      EXECUTE CASE i WHEN 1 THEN v_broken
              ELSE pg_temp.s5_sub(v_narrow, '|| v_from || '' LIMIT $10)''', '|| v_from || '' LIMIT 1/0)''') END;
      v_f := CASE i WHEN 1 THEN v_range ELSE v_a END;
      v_one := 'walked no';
      BEGIN
        PERFORM pg_temp.s5_pages(v_cat, v_city, v_f, 'new', v_ids);
      EXCEPTION WHEN division_by_zero THEN
        v_one := 'walked';
      END;
      v_got := v_got || v_one || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 'walked;walked;' THEN
      RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): the walk that raises answers %', v_got;
    END IF;

    -- stale sizes: 'a' says one ad and holds four, the set bound is two: the set is refused and the walk answers
    UPDATE public.facet_sizes s SET n = 1 WHERE s.facet = v_keys[1] AND s.text_value = 'a';
    v_narrow := pg_temp.s5_sub(pg_temp.s5_sub(v_body, 'c_window constant integer := 2000', 'c_window constant integer := 4'),
                               'c_set    constant integer := 20000', 'c_set    constant integer := 2');
    EXECUTE v_narrow;
    FOREACH v_sort IN ARRAY ARRAY['best', 'new', 'price_asc', 'price_desc'] LOOP
      v_got := pg_temp.s5_pages(v_cat, v_city, v_a, v_sort, v_ids) || ' ' || pg_temp.s5_pages(v_cat, v_city, v_ar, v_sort, v_ids);
      IF v_got IS DISTINCT FROM split_part(v_want ->> v_sort, ' ', 1) || ' ' || split_part(v_want ->> v_sort, ' ', 3) THEN
        RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): stale sizes, % answers %', v_sort, v_got;
      END IF;
    END LOOP;
    EXECUTE pg_temp.s5_sub(v_narrow, '|| v_from || '' LIMIT $10)''', '|| v_from || '' LIMIT 1/0)''');
    v_one := 'walked no';
    BEGIN
      PERFORM pg_temp.s5_pages(v_cat, v_city, v_a, 'new', v_ids);
    EXCEPTION WHEN division_by_zero THEN
      v_one := 'walked';
    END;
    IF v_one <> 'walked' THEN
      RAISE EXCEPTION 'cursor-s5-a file 14 proof (b): stale sizes past the set bound did not walk';
    END IF;
    EXECUTE v_body;

    RAISE EXCEPTION 'cursor-s5-a-file-14-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-14-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a14-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a14-%')
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure)
        IS DISTINCT FROM 'f65901ca9f6a8140aee687a4423c9f04' THEN
    RAISE EXCEPTION 'cursor-s5-a file 14 proof: a scratch row or a redeclaration survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-14

INSERT INTO public.migration_marks (version) VALUES ('20261223160000') ON CONFLICT DO NOTHING;
