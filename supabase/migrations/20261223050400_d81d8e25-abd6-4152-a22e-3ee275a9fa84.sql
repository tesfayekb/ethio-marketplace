-- e2e-areas: feed
-- cursor-s5-a file 13, ruling 4's further file (docs/governance/briefs/cursor-s5-a-ruling-4.md decision 2):
--   (a) the measure: find_bench times find_page or find_count inside the database, as feed_bench times feed_page;
--   (b) INC-1916: the one test in a set form. find_passing holds its body for a set of ads, find_passes asks it for
--       one, and find_ids calls it once a walk (and once for an exact set) instead of once a row. W, M and K stay.
-- Chained after the mark 20261222220000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback; inside it find_ids is redeclared with tiny bounds, and the rollback restores it.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_pairs text[][] := ARRAY[
    ['public.find_passes(uuid,jsonb)', 'e22b6c16bbfe860d74ca51da50e1067e'],
    ['public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', '5866e0d5dd8e1c1b735703ac9895cf52']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222220000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 13: the mark 20261222220000 (file 12) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261223070000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 13: a mark at or past 20261223070000 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
              WHERE n.nspname = 'public' AND p.proname IN ('find_passing', 'find_bench')) THEN
    RAISE EXCEPTION 'cursor-s5-a file 13: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_pairs[i][1]::regprocedure)
       IS DISTINCT FROM v_pairs[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-a file 13: the live % is not the body this file redeclares', v_pairs[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the one test, over a set of ads
CREATE FUNCTION public.find_passing(p_ids uuid[], p_f jsonb)
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the ids whose every filter of the normalised list has its row among that ad's answers
  SELECT a.id
    FROM unnest(p_ids) AS a(id)
   WHERE NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(p_f, '[]'::jsonb)) e
     WHERE NOT EXISTS (
       SELECT 1 FROM public.listing_facets f
        WHERE f.listing_id = a.id AND f.facet = e.value ->> 'k'
          AND CASE WHEN e.value ? 'v' THEN f.num_value IS NULL AND f.text_value = e.value ->> 'v'
                   ELSE f.num_value IS NOT NULL
                        AND (NOT e.value ? 'min' OR f.num_value >= (e.value -> 'min')::numeric)
                        AND (NOT e.value ? 'max' OR f.num_value <= (e.value -> 'max')::numeric)
              END))
$fn$;
REVOKE ALL ON FUNCTION public.find_passing(uuid[],jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_passing(uuid[],jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.find_passes(p_listing_id uuid, p_f jsonb)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT EXISTS (SELECT 1 FROM public.find_passing(ARRAY[p_listing_id], p_f))
$fn$;
REVOKE ALL ON FUNCTION public.find_passes(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_passes(uuid,jsonb) TO service_role;

-- ------------------------------------------------------------ 2. the ids of one place step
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

-- ------------------------------------------------------------ 3. the measure
CREATE FUNCTION public.find_bench(
  p_category_id uuid, p_location_id uuid, p_find jsonb, p_count boolean, p_runs integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY INVOKER
SET search_path = public
AS $fn$
DECLARE
  v_ms     double precision[] := ARRAY[]::double precision[];
  v_answer jsonb;
  v_t0     timestamptz;
  i        integer;
BEGIN
  IF p_runs IS NULL OR p_runs < 1 OR p_runs > 200 THEN
    RAISE EXCEPTION 'find_bench: badRuns';
  END IF;
  FOR i IN 1..p_runs LOOP
    v_t0 := clock_timestamp();
    IF p_count THEN
      v_answer := public.find_count(p_category_id, p_location_id, p_find);
    ELSE
      v_answer := public.find_page(p_category_id, p_location_id, p_find, NULL, 20);
    END IF;
    v_ms := v_ms || (extract(epoch FROM clock_timestamp() - v_t0) * 1000)::double precision;
  END LOOP;
  -- the last answer: the page's number of cards, or the count (-1 when it is not answered)
  RETURN jsonb_build_object(
    'ms', to_jsonb(v_ms),
    'cards', CASE WHEN p_count THEN coalesce((v_answer ->> 'count')::integer, -1)
                  ELSE jsonb_array_length(v_answer -> 'cards') END);
END $fn$;
REVOKE ALL ON FUNCTION public.find_bench(uuid,uuid,jsonb,boolean,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_bench(uuid,uuid,jsonb,boolean,integer) TO service_role;

COMMENT ON FUNCTION public.find_passing(uuid[], jsonb) IS 'Cursor stage 5 (INC-1916): the one test of ads against a normalised filter list; answers the ids of those that pass.';
COMMENT ON FUNCTION public.find_passes(uuid, jsonb) IS 'Cursor stage 5 (contract 6): whether an ad''s answers pass a normalised filter list (find_passing over the one ad).';
COMMENT ON FUNCTION public.find_bench(uuid, uuid, jsonb, boolean, integer) IS 'The find engine''s speed judge (cursor stage 5, contract 10): times p_runs calls of find_page (20 cards) or find_count inside the database and answers their milliseconds and the last answer''s cards or count. Service role only; called by scripts/feed-bench.ts on ethio-staging.';

-- >>> BEGIN PROOF cursor-s5-a-file-13
-- (a) the catalog; (b) every sort and filter kind answers what the per-row test as it stood answers, by the walk and by
-- the exact set; (c) find_passes and find_passing answer as that test; (d) the measure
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
  v_pick   jsonb;
  v_range  jsonb;
  v_price  jsonb;
  v_both   jsonb;
  v_got    text;
  v_one    text;
  v_two    text;
  v_state  text;
  v_msg    text;
  v_body   text;
  v_ans    jsonb;
  v_sort   text;
  v_f      jsonb;
  v_want   jsonb := '{"best":"1,3,5,6 2,3,4 1,2,5","new":"1,3,5 2,3,4 1,2,5","price_asc":"3,5,1 3,2,4 5,1,2","price_desc":"1,5,3 2,3,4 2,1,5"}'::jsonb;
  v_case   record;
  i        integer;
BEGIN
  -- (a)
  FOR v_case IN
    SELECT x.fn, x.md, x.definer, x.lang FROM (VALUES
      ('public.find_passing(uuid[],jsonb)', '56d00d8d4a0bdb5026598eb2288da179', true, 'sql'),
      ('public.find_passes(uuid,jsonb)', 'a820a6bc4e26cd96146fd737ffffb948', true, 'sql'),
      ('public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', '37a0b8d26078fd691622ce7c13cf4a40', true, 'plpgsql'),
      ('public.find_bench(uuid,uuid,jsonb,boolean,integer)', 'cac1bc7a6af2470219c1bf4a5b47d2bd', false, 'plpgsql')) AS x(fn, md, definer, lang)
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_case.fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_case.fn::regprocedure, 'EXECUTE') IS DISTINCT FROM false
       OR has_function_privilege('authenticated', v_case.fn::regprocedure, 'EXECUTE') IS DISTINCT FROM false
       OR has_function_privilege('service_role', v_case.fn::regprocedure, 'EXECUTE') IS DISTINCT FROM true
       OR NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_language g ON g.oid = p.prolang
                       WHERE p.oid = v_case.fn::regprocedure AND p.prosecdef = v_case.definer AND g.lanname = v_case.lang
                         AND p.proconfig::text = '{search_path=public}'
                         AND md5(replace(p.prosrc, chr(13), '')) = v_case.md) THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof (a): the body, header or grants of % differ', v_case.fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5a13-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_size_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 13 proof: the scratch market has no anchor'; END IF;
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
           'month', jsonb_build_object(v_keys[1], x.pick, v_keys[2], x.n * 10)
      FROM (VALUES (1, 'fixed', 1600, 'a'), (2, 'fixed', 3200, 'b'), (3, 'free', NULL::numeric, 'a'),
                   (4, 'contact', NULL, 'b'), (5, 'fixed', 800, 'a'), (6, 'fixed', 4800, 'a'),
                   (7, 'fixed', 6400, 'b')) AS x(n, mode, amount, pick);
    PERFORM public.facet_sizes_rebuild(v_keys);

    -- the three filter kinds, as the one validator writes them
    v_pick := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a'));
    v_range := jsonb_build_array(jsonb_build_object('k', v_keys[2], 'min', 20, 'max', 40));
    PERFORM set_config('door.outer', '', true);
    v_price := public.find_normalise(v_cat, jsonb_build_object('price',
                 jsonb_build_object('min', 800, 'max', 3200, 'cur', v_cur))) -> 'f';
    v_both := v_pick || v_range;

    -- the test as it stood (find_passes before this file), one ad at a time
    CREATE FUNCTION pg_temp.s5_old(p_listing_id uuid, p_f jsonb)
    RETURNS boolean LANGUAGE sql STABLE AS $old$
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
$old$;
    REVOKE ALL ON FUNCTION pg_temp.s5_old(uuid, jsonb) FROM PUBLIC;
    -- the ads of find_ids' answer by their numbers; with p_old, the unfiltered answer the old test then filters
    CREATE FUNCTION pg_temp.s5_ids(p_cat uuid, p_place uuid, p_f jsonb, p_sort text, p_old jsonb, p_ads uuid[])
    RETURNS text LANGUAGE sql AS $ids$
      SELECT coalesce(string_agg(array_position(p_ads, r.listing_id)::text, ',' ORDER BY r.o), '-')
        FROM public.find_ids(p_cat, p_place, NULL, p_f, p_sort, NULL, 20) WITH ORDINALITY
             AS r(listing_id, tier_rank, published_at, cmp_price, o)
       WHERE r.tier_rank >= -100 AND (p_old IS NULL OR pg_temp.s5_old(r.listing_id, p_old))
    $ids$;
    REVOKE ALL ON FUNCTION pg_temp.s5_ids(uuid, uuid, jsonb, text, jsonb, uuid[]) FROM PUBLIC;

    -- (b) i = 1 the file's bounds; i = 2 tiny (W 2, M 4: the exact set of a filter); i = 3 tiny (W 2, M 0: walks only)
    SELECT pg_get_functiondef('public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure) INTO v_body;
    FOR i IN 1..3 LOOP
      IF i > 1 THEN
        EXECUTE replace(replace(v_body, 'c_window constant integer := 2000', 'c_window constant integer := 2'),
                        'c_set    constant integer := 20000',
                        'c_set    constant integer := ' || CASE i WHEN 2 THEN '4' ELSE '0' END);
      END IF;
      FOREACH v_sort IN ARRAY ARRAY['best', 'new', 'price_asc', 'price_desc'] LOOP
        v_got := '';
        FOREACH v_f IN ARRAY ARRAY[v_pick, v_range, v_price] LOOP
          v_one := pg_temp.s5_ids(v_cat, v_city, v_f, v_sort, NULL, v_ids);
          v_two := pg_temp.s5_ids(v_cat, v_city, '[]', v_sort, v_f, v_ids);
          IF v_one IS DISTINCT FROM v_two THEN
            RAISE EXCEPTION 'cursor-s5-a file 13 proof (b): run %, % under %: % and the per-row test %', i, v_sort, v_f, v_one, v_two;
          END IF;
          v_got := concat_ws(' ', nullif(v_got, ''), v_one);
        END LOOP;
        IF v_got IS DISTINCT FROM v_want ->> v_sort THEN
          RAISE EXCEPTION 'cursor-s5-a file 13 proof (b): run %, % answers %', i, v_sort, v_got;
        END IF;
      END LOOP;
    END LOOP;
    EXECUTE v_body;

    -- (c) one ad at a time and as a set, the answers of the test as it stood; no ad and no filter as before
    SELECT string_agg(x.n::text || ':' || y.f::text, ';') INTO v_got
      FROM unnest(array_append(v_ids, NULL)) WITH ORDINALITY x(id, n)
     CROSS JOIN unnest(ARRAY[v_pick, v_range, v_price, v_both, '[]'::jsonb, NULL]) y(f)
     WHERE public.find_passes(x.id, y.f) IS DISTINCT FROM pg_temp.s5_old(x.id, y.f);
    IF v_got IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof (c): find_passes differs for %', v_got;
    END IF;
    SELECT string_agg(array_position(v_ids, p.id)::text, ',' ORDER BY array_position(v_ids, p.id)) INTO v_got
      FROM public.find_passing(v_ids, v_both) AS p(id);
    IF v_got IS DISTINCT FROM '3' OR (SELECT count(*) FROM public.find_passing(v_ids, '[]')) <> 7
       OR (SELECT count(*) FROM public.find_passing(NULL, v_both)) <> 0 THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof (c): the set answers %', v_got;
    END IF;

    -- (d) the measure: one time a run, the last page's cards or the count; the runs are bounded
    PERFORM set_config('door.outer', '', true);
    v_ans := public.find_bench(v_cat, v_city, jsonb_build_object('f', v_pick), false, 3);
    PERFORM set_config('door.outer', '', true);
    v_one := jsonb_array_length(public.find_page(v_cat, v_city, jsonb_build_object('f', v_pick), NULL, 20) -> 'cards')::text;
    IF jsonb_array_length(v_ans -> 'ms') <> 3 OR v_ans ->> 'cards' IS DISTINCT FROM v_one OR v_one = '0' THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof (d): the page measure answers % (%)', v_ans, v_one;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.find_bench(v_cat, v_city, jsonb_build_object('f', v_pick), true, 2);
    PERFORM set_config('door.outer', '', true);
    v_one := public.find_count(v_cat, v_city, jsonb_build_object('f', v_pick)) ->> 'count';
    IF jsonb_array_length(v_ans -> 'ms') <> 2 OR v_ans ->> 'cards' IS DISTINCT FROM v_one OR coalesce(v_one, '0') = '0' THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof (d): the count measure answers % (%)', v_ans, v_one;
    END IF;
    v_got := '';
    FOREACH i IN ARRAY ARRAY[0, 201] LOOP
      v_one := 'none';
      BEGIN
        PERFORM public.find_bench(NULL, NULL, NULL, false, i);
      EXCEPTION WHEN raise_exception THEN
        v_one := SQLERRM;
      END;
      v_got := v_got || v_one || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 'find_bench: badRuns;find_bench: badRuns;' THEN
      RAISE EXCEPTION 'cursor-s5-a file 13 proof (d): the bounds answer %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-13-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-13-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a13-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a13-%')
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure)
        IS DISTINCT FROM '37a0b8d26078fd691622ce7c13cf4a40' THEN
    RAISE EXCEPTION 'cursor-s5-a file 13 proof: a scratch row or the tiny bounds survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-13

INSERT INTO public.migration_marks (version) VALUES ('20261223070000') ON CONFLICT DO NOTHING;
