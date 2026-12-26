-- e2e-areas: feed
-- Stage 5, lane C5C part 1, file 2: THE FIND ENGINE'S SMALL REPAIRS (brief docs/governance/briefs/cursor-s5-c.md, contract 2).
--   1. seller_regular_live, both forms (INC-1948): the seller's own ads first; it read every place of the country.
--   2. The daily check (INC-1910): feed_find_off (new) names the ads whose answers, search record or price are off;
--      feed_find_repair repairs them, and the sweep reads again only what it repaired. feed_index_rows_check (new) is the
--      check's part on the feed's rows. feed_index_check answers as before.
--   3. fx_table names its reference currency; admin_fx_rates answers each rate as text beside the number (INC-1930).
--   The redeclared functions are written whole from their live bodies (DEC-383), each md5 checked before and after; no
--   signature, grant, dial or refusal changes, and no answer loses a member.
-- Chained after the mark 20261227120000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.seller_regular_live(uuid,character)', '634b8918c043c67dfa9545f09b333417'],
    ['public.seller_regular_live(uuid,character,uuid)', '38a0e1c140db0ce2cebc051ef9b2252c'],
    ['public.feed_find_repair(uuid[])', '8c3346467da8a3469b613372e0d751e9'],
    ['public.feed_index_check(uuid)', 'b762bb48eccd3c6c4bbfc5547f5f3a40'],
    ['public.feed_index_check_sweep()', '3f62cb057d62b0e15c1766138193ee50'],
    ['public.fx_table()', '0975111ee162c3bd77b8d558ae7e995c'],
    ['public.admin_fx_rates()', '682667cac193166578fad62648613fb4']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227120000') THEN
    RAISE EXCEPTION 'cursor-s5-c file 2: the mark 20261227120000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227120100') THEN
    RAISE EXCEPTION 'cursor-s5-c file 2: this file is already applied (mark 20261227120100)';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-c file 2: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE OR REPLACE FUNCTION public.seller_regular_live(p_seller uuid, p_country_code character)
 RETURNS integer
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  -- INC-1948: the seller's own ads first, so the count follows the seller and never the size of the market
  WITH own AS MATERIALIZED (
    SELECT l.location_id FROM public.listings l
     WHERE l.seller_id = p_seller AND l.status IN ('screening', 'held', 'active', 'reduced') AND l.tier = public.baseline_level_key())
  SELECT count(*)::integer FROM own o JOIN public.locations loc ON loc.id = o.location_id AND loc.country_code = p_country_code;
$function$;

CREATE OR REPLACE FUNCTION public.seller_regular_live(p_seller uuid, p_country_code character, p_exclude uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  WITH own AS MATERIALIZED (
    SELECT l.location_id FROM public.listings l
     WHERE l.seller_id = p_seller AND l.status IN ('screening', 'held', 'active', 'reduced') AND l.tier = public.baseline_level_key()
       AND (p_exclude IS NULL OR l.id <> p_exclude))
  SELECT count(*)::integer FROM own o JOIN public.locations loc ON loc.id = o.location_id AND loc.country_code = p_country_code;
$function$;

CREATE FUNCTION public.feed_find_off(p_only uuid[])
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the ads, of p_only or all, whose answers, search record or comparison price are not what they owe
    SELECT o.id FROM public.find_facets_off(p_only) AS o(id)
    UNION
    SELECT s.id FROM public.find_search_off(p_only) AS s(id)
    UNION
    SELECT f.listing_id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE (p_only IS NULL OR f.listing_id = ANY (p_only))
       AND f.cmp_price IS DISTINCT FROM public.find_cmp_price(l.price_mode, l.price_amount, l.price_currency)
$fn$;

CREATE OR REPLACE FUNCTION public.feed_find_repair(p_only uuid[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid;
  v_n  integer := 0;
BEGIN
  FOR v_id IN
    SELECT o.id FROM public.feed_find_off(p_only) AS o(id)
  LOOP
    PERFORM public.listing_find_refresh(v_id);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END $function$;

CREATE FUNCTION public.feed_index_rows_check(p_listing_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH scope AS (
    SELECT l.id, l.status, l.published_at, l.category_id, l.location_id, l.tier, l.sold_at, l.seller_id,
           l.price_mode, l.price_amount, l.price_currency
      FROM public.listings l
     WHERE p_listing_id IS NULL OR l.id = p_listing_id
  ),
  live AS (
    -- Bundle 16 turn 3c (D175 1) — a sold ad stays in the feed for 30 days after it sold, read after the live ones.
    SELECT s.*, r.feed_rank
      FROM scope s
      LEFT JOIN public.level_ranks r ON r.key = s.tier
     WHERE s.published_at IS NOT NULL
       AND public.listing_is_public(s.status, s.sold_at, (SELECT public.sold_cutoff()))
       -- cursor-stage3-x1b (DEC-713): an ad its seller's Away hides owes no row, as feed_index_refresh writes none
       AND NOT EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = s.seller_id AND st.away_hides)
  ),
  indexed AS (
    SELECT DISTINCT f.listing_id
      FROM public.feed_index f
     WHERE p_listing_id IS NULL OR f.listing_id = p_listing_id
  )
  SELECT jsonb_build_object(
    'active_listings',
      (SELECT count(*) FROM scope WHERE status = 'active'),
    'active_without_published_at',
      (SELECT count(*) FROM scope WHERE status = 'active' AND published_at IS NULL),
    'sold_shown',
      (SELECT count(*) FROM live WHERE status = 'sold'),
    'active_without_rows',
      (SELECT count(*) FROM live v WHERE NOT EXISTS (SELECT 1 FROM indexed i WHERE i.listing_id = v.id)),
    'rows_for_inactive',
      (SELECT count(*) FROM public.feed_index f JOIN scope s ON s.id = f.listing_id
        WHERE NOT EXISTS (SELECT 1 FROM live v WHERE v.id = s.id)),
    'listings_with_wrong_rows',
      (SELECT count(*) FROM live v
        WHERE EXISTS (SELECT 1 FROM indexed i WHERE i.listing_id = v.id)
          AND EXISTS (
            (SELECT f.category_key, f.place_key, f.tier_rank, f.published_at, f.cmp_price
               FROM public.feed_index f WHERE f.listing_id = v.id
             EXCEPT
             SELECT k.category_key, k.place_key, CASE WHEN v.status = 'sold' THEN -1 ELSE v.feed_rank END, v.published_at,
                    public.find_cmp_price(v.price_mode, v.price_amount, v.price_currency)
               FROM public.feed_keys(v.category_id, ARRAY[v.location_id] || ARRAY(
                      SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = v.id)) k)
            UNION ALL
            (SELECT k.category_key, k.place_key, CASE WHEN v.status = 'sold' THEN -1 ELSE v.feed_rank END, v.published_at,
                    public.find_cmp_price(v.price_mode, v.price_amount, v.price_currency)
               FROM public.feed_keys(v.category_id, ARRAY[v.location_id] || ARRAY(
                      SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = v.id)) k
             EXCEPT
             SELECT f.category_key, f.place_key, f.tier_rank, f.published_at, f.cmp_price
               FROM public.feed_index f WHERE f.listing_id = v.id))),
    -- P-2 (c) M-3c-a (DEC-352): the look the index caches — a live ad with a row whose placement or badge is
    -- not level_perks_for's current answer for its level, category and location's country (the refresh's read).
    'listings_with_wrong_look',
      (SELECT count(*) FROM live v
         LEFT JOIN public.locations loc ON loc.id = v.location_id
        CROSS JOIN LATERAL (SELECT public.level_perks_for(v.tier, v.category_id, loc.country_code) AS p) w
        WHERE EXISTS (SELECT 1 FROM public.feed_index f
                       WHERE f.listing_id = v.id
                         AND (f.placement, f.badge) IS DISTINCT FROM (w.p->>'placement', (w.p->>'badge')::boolean)))
  );
$function$;

CREATE OR REPLACE FUNCTION public.feed_index_check(p_listing_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- the feed's rows, and (Stage 5, contract 4) the ads whose facet rows are not the ones listing_facets_refresh would write
  SELECT public.feed_index_rows_check(p_listing_id) || jsonb_build_object('facets_off',
    (SELECT count(*) FROM public.find_facets_off(CASE WHEN p_listing_id IS NULL THEN NULL ELSE ARRAY[p_listing_id] END)));
$function$;

CREATE OR REPLACE FUNCTION public.feed_index_check_sweep()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_result jsonb;
  v_id     uuid;
  v_gone   integer := 0;
  v_off    uuid[];
BEGIN
  -- Bundle 16 turn 3c (D175 1) — a sold ad whose 30 days are over leaves the feed: its rows go (feed_page already
  -- reads only the ads it shows).
  FOR v_id IN
    SELECT DISTINCT f.listing_id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE l.status = 'sold' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) IS NOT TRUE
  LOOP
    PERFORM public.listing_find_refresh(v_id);
    v_gone := v_gone + 1;
  END LOOP;
  -- Stage 5 (contract 4): ads whose facet rows or comparison price differ are repaired before the check. INC-1910: what every
  -- ad owes is computed once; after the repair only the repaired ads are read again
  v_off := ARRAY(SELECT o.id FROM public.feed_find_off(NULL) AS o(id));
  FOREACH v_id IN ARRAY v_off LOOP
    PERFORM public.listing_find_refresh(v_id);
  END LOOP;
  v_result := public.feed_index_rows_check(NULL)
              || jsonb_build_object('facets_off', (SELECT count(*) FROM public.find_facets_off(v_off)),
                                    'queued', (SELECT count(*) FROM public.feed_reindex_queue),
                                    'sold_left_feed', v_gone, 'facets_repaired', cardinality(v_off));
  INSERT INTO public.feed_index_check_runs (result) VALUES (v_result);
  DELETE FROM public.feed_index_check_runs WHERE ran_at < now() - interval '60 days';
  -- A queue that still holds rows is woken again (its drain stops only when the queue is empty).
  IF (v_result->>'queued')::int > 0 THEN
    PERFORM public.feed_reindex_wake();
  END IF;
  RETURN v_result;
END $function$;

CREATE OR REPLACE FUNCTION public.fx_table()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('public');
  RETURN jsonb_build_object(
    'day', public.fx_day(),
    -- INC-1923: the currency every rate is counted in, so no reader writes one
    'reference', public.fx_reference(),
    -- the applied rate of each currency in use (DEC-929): a call reads no ad
    'rates', (SELECT coalesce(jsonb_object_agg(a.currency, a.per_usd), '{}'::jsonb) FROM public.fx_applied a));
END
$function$;

CREATE OR REPLACE FUNCTION public.admin_fx_rates()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'packages', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object(
    'day', public.fx_day(),
    'currencies', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
               'currency', u.code,
               'service', CASE WHEN s.per_usd IS NOT NULL THEN jsonb_build_object('perUsd', s.per_usd, 'text', s.per_usd::text, 'day', s.day) END,
               'hand', CASE WHEN h.per_usd IS NOT NULL
                            THEN jsonb_build_object('perUsd', h.per_usd, 'text', h.per_usd::text, 'note', h.note, 'setAt', h.set_at) END,
               'applied', CASE WHEN a.per_usd IS NOT NULL
                               THEN jsonb_build_object('perUsd', a.per_usd, 'text', a.per_usd::text, 'appliedAt', a.applied_at) END)
             ORDER BY u.code), '[]'::jsonb)
        FROM public.fx_used_currencies() u
        LEFT JOIN LATERAL (SELECT r.per_usd, r.day FROM public.fx_rates r
                            WHERE r.currency = u.code ORDER BY r.day DESC LIMIT 1) s ON true
        LEFT JOIN public.fx_hand_rates h ON h.currency = u.code
        LEFT JOIN public.fx_applied a ON a.currency = u.code));
END
$function$;

-- ------------------------------------------------------------ the closers
REVOKE ALL ON FUNCTION public.feed_find_off(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_find_off(uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.feed_index_rows_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_rows_check(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.seller_regular_live(uuid,character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_regular_live(uuid,character) TO service_role;
REVOKE ALL ON FUNCTION public.seller_regular_live(uuid,character,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_regular_live(uuid,character,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.feed_find_repair(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_find_repair(uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.feed_index_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.feed_index_check_sweep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check_sweep() TO service_role;
REVOKE ALL ON FUNCTION public.fx_table() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fx_table() TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_fx_rates() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_fx_rates() TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-c-file-2
-- (a) the bodies, headers and grants; (b) a seller's live ads are counted in the market asked for alone; (c) an ad whose
-- answers and price are off is found, repaired and found no more, and the check keeps its members; (d) the rates name their
-- reference and a rate is answered whole as text
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.feed_find_off(uuid[])', '1a884489211ddb81a6140c350cdac4ff:true:s:true:false:false:true'],
    ['public.feed_index_rows_check(uuid)', 'e236c7ebd9693bfaf589a74b74b8d837:true:s:true:false:false:true'],
    ['public.seller_regular_live(uuid,character)', 'def95c5ad3a5de37ac156299e9f06bd7:false:s:true:false:false:true'],
    ['public.seller_regular_live(uuid,character,uuid)', '08d73628dddb12672316e5256049ab4f:false:s:true:false:false:true'],
    ['public.feed_find_repair(uuid[])', 'f6eee99ac15ca699d984ce0db59388c5:true:v:true:false:false:true'],
    ['public.feed_index_check(uuid)', '66e5e542dec1c700ec48361e56ed1e8b:true:s:true:false:false:true'],
    ['public.feed_index_check_sweep()', 'c1289079aec946d0ba797b284577f03d:true:v:true:false:false:true'],
    ['public.fx_table()', '40ae51a16c12d34609e22c59a5ae384c:true:s:true:true:true:true'],
    ['public.admin_fx_rates()', 'a4f00d2673081b4063075d245e4cb4b8:true:s:true:false:true:true']];
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XY', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_codes  character(2)[] := ARRAY['XZ', 'XY'];
  v_code   character(2);
  v_cur    character(3) := 'XTS';
  v_long   numeric := 1.234567890123456789012;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid[] := '{}';
  v_place  uuid;
  v_cat    uuid;
  v_attr   uuid;
  v_key    text;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_ids    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a)
  FOR i IN 1..array_length(v_cases, 1) LOOP
    v_got := (SELECT md5(replace(p.prosrc, chr(13), '')) || ':' || p.prosecdef::text || ':' || p.provolatile::text || ':' || (p.proconfig::text = '{search_path=public}')::text
                     || ':' || has_function_privilege('anon', p.oid, 'EXECUTE')::text || ':' || has_function_privilege('authenticated', p.oid, 'EXECUTE')::text
                     || ':' || has_function_privilege('service_role', p.oid, 'EXECUTE')::text
                FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure);
    IF v_got IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-c file 2 proof (a): % stands as %', v_cases[i][1], v_got;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5r2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_size_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = ANY (v_codes)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-c file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, v_long);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    FOREACH v_code IN ARRAY v_codes LOOP
      INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag || ' ' || v_code, true);
      INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
      SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag || ' ' || v_code AND a.name_en LIKE 'e2e-mig-%';
      IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-c file 2 proof: a scratch market has no anchor'; END IF;
      UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag || ' ' || v_code AND name_en LIKE 'e2e-mig-%';
      INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
      VALUES ('region', v_code, v_tag || ' region', v_tag || '-r' || lower(v_code), true, v_anc) RETURNING id INTO v_region;
      INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
      VALUES ('city', v_code, v_tag || ' city', v_tag || '-c' || lower(v_code), true, v_region, 9.03, 38.74) RETURNING id INTO v_place;
      v_city := v_city || v_place;
      INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_r0);
    END LOOP;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, unit) VALUES (v_key, v_tag || ' size', 'number', 'km') RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order) VALUES (v_cat, v_attr, true, 1, 1);
    -- ads 1 and 2 live and 3 a draft in the first market, 4 live in the second
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency, attributes)
    SELECT v_ids[x.n], v_u, v_cat, v_city[x.c], v_tag || ' ad ' || x.n::text, 'scratch description', v_codes[x.c], x.s,
           CASE WHEN x.s = 'active' THEN now() END, CASE WHEN x.s = 'active' THEN now() END, CASE WHEN x.s = 'active' THEN now() + interval '10 days' END,
           'fixed', 1000, v_cur, jsonb_build_object(v_key, x.n * 10)
      FROM (VALUES (1, 1, 'active'), (2, 1, 'active'), (3, 1, 'draft'), (4, 2, 'active')) AS x(n, c, s);

    -- (b)
    v_got := concat_ws(',', public.seller_regular_live(v_u, v_codes[1]), public.seller_regular_live(v_u, v_codes[2]), public.seller_regular_live(v_u, v_codes[1], v_ids[1]),
                       public.seller_regular_live(v_u, v_codes[1], NULL), public.seller_regular_live(gen_random_uuid(), v_codes[1]));
    IF v_got IS DISTINCT FROM '2,1,1,2,0' THEN
      RAISE EXCEPTION 'cursor-s5-c file 2 proof (b): the seller''s ads count %', v_got;
    END IF;

    -- (c)
    v_got := (SELECT count(*)::text FROM public.feed_find_off(v_ids)) || ',' || (public.feed_index_check(v_ids[1]) ->> 'facets_off');
    UPDATE public.listing_facets SET num_value = 11 WHERE listing_id = v_ids[1] AND facet = v_key;
    UPDATE public.feed_index SET cmp_price = 1 WHERE listing_id = v_ids[2];
    v_got := v_got || ' ' || (SELECT string_agg(array_position(v_ids, o.id)::text, '' ORDER BY array_position(v_ids, o.id)) FROM public.feed_find_off(v_ids) AS o(id))
             || ',' || (public.feed_index_check(v_ids[1]) ->> 'facets_off') || ',' || (public.feed_index_check(v_ids[2]) ->> 'listings_with_wrong_rows');
    v_got := v_got || ' ' || public.feed_find_repair(v_ids)::text;
    v_got := v_got || ',' || (SELECT count(*)::text FROM public.feed_find_off(v_ids)) || ',' || (public.feed_index_check(v_ids[1]) ->> 'facets_off')
             || ',' || (public.feed_index_check(v_ids[2]) ->> 'listings_with_wrong_rows') || ',' || public.feed_find_repair('{}')::text;
    v_ans := public.feed_index_check(v_ids[1]);
    v_got := v_got || ' ' || (SELECT string_agg(k, '+' ORDER BY k) FROM jsonb_object_keys(v_ans) k)
             || ' ' || ((v_ans - 'facets_off') = public.feed_index_rows_check(v_ids[1]))::text;
    IF v_got IS DISTINCT FROM '0,0 12,1,1 2,0,0,0,0 active_listings+active_without_published_at+active_without_rows+facets_off+listings_with_wrong_look+listings_with_wrong_rows+rows_for_inactive+sold_shown true' THEN
      RAISE EXCEPTION 'cursor-s5-c file 2 proof (c): the daily check answers %', v_got;
    END IF;

    -- (d)
    v_ans := public.fx_table();
    v_got := (v_ans ->> 'reference' = public.fx_reference()::text)::text;
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_got := v_got || ',' || (SELECT (x.value #>> '{applied,text}' = v_long::text)::text FROM jsonb_array_elements(public.admin_fx_rates() -> 'currencies') x WHERE x.value ->> 'currency' = v_cur);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'true,true' THEN
      RAISE EXCEPTION 'cursor-s5-c file 2 proof (d): the rates answer %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-c-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-c-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5r2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = ANY (v_codes))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5r2-%') THEN
    RAISE EXCEPTION 'cursor-s5-c file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-c-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261227120100') ON CONFLICT DO NOTHING;
