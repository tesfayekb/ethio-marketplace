-- e2e-areas: feed
-- cursor-s5-a part A-2: upkeep of the answers table (brief contracts 1 and 4; ruling 1 decisions 1 and 3).
--   1. find_facets_off and feed_find_repair; feed_index_check counts facets_off and a wrong cmp_price; the daily
--      sweep repairs and says how many (facets_repaired).
--   2. find_refresh_run (job find-refresh, each minute) and facet_sizes_rebuild (job facet-sizes, every 15 minutes).
-- Every redeclared body is its newest declaration with the named change alone (md5 before and after).
-- Chained after the mark 20261222170400; its own mark is the last line. Proofs on scratch rows only, under a
-- sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_bodies text[][] := ARRAY[
    ['feed_index_check_sweep', 'a0bc8809aa25ff0b71bbded89e29c15f'],
    ['feed_index_check', 'a18115418aeb396f7889afb9cb4051c0']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222170400') THEN
    RAISE EXCEPTION 'cursor-s5-a file 6: the mark 20261222170400 (file 5) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222170500') THEN
    RAISE EXCEPTION 'cursor-s5-a file 6: a mark at or past 20261222170500 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job IN ('find-refresh', 'facet-sizes'))
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname IN ('find-refresh', 'facet-sizes'))
     OR to_regprocedure('public.find_facets_off(uuid[])') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-a file 6: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_bodies, 1) LOOP
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = v_bodies[i][1]
           AND md5(replace(p.prosrc, chr(13), '')) = v_bodies[i][2]) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 6: the live % is not the body this file redeclares', v_bodies[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the check and the repair
CREATE FUNCTION public.find_facets_off(p_only uuid[])
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the ads, of p_only or all, whose answer rows differ from the rows they owe
  SELECT x.id
    FROM (SELECT f.listing_id AS id FROM public.feed_index f WHERE p_only IS NULL OR f.listing_id = ANY (p_only)
          UNION
          SELECT g.listing_id FROM public.listing_facets g WHERE p_only IS NULL OR g.listing_id = ANY (p_only)) x
   WHERE EXISTS (
     (SELECT e.facet, e.text_value, e.num_value FROM public.listing_facets_expected(x.id) e
      EXCEPT
      SELECT g.facet, g.text_value, g.num_value FROM public.listing_facets g WHERE g.listing_id = x.id)
     UNION ALL
     (SELECT g.facet, g.text_value, g.num_value FROM public.listing_facets g WHERE g.listing_id = x.id
      EXCEPT
      SELECT e.facet, e.text_value, e.num_value FROM public.listing_facets_expected(x.id) e))
$fn$;

CREATE FUNCTION public.feed_find_repair(p_only uuid[])
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_id uuid;
  v_n  integer := 0;
BEGIN
  FOR v_id IN
    SELECT o.id FROM public.find_facets_off(p_only) AS o(id)
    UNION
    SELECT f.listing_id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE (p_only IS NULL OR f.listing_id = ANY (p_only))
       AND f.cmp_price IS DISTINCT FROM public.find_cmp_price(l.price_mode, l.price_amount, l.price_currency)
  LOOP
    PERFORM public.listing_find_refresh(v_id);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END $fn$;
COMMENT ON FUNCTION public.find_facets_off(uuid[]) IS 'Cursor stage 5 (contract 4): the ads whose listing_facets rows differ from what listing_facets_refresh would write.';
COMMENT ON FUNCTION public.feed_find_repair(uuid[]) IS 'Cursor stage 5 (contract 4): refreshes the ads with wrong answer rows or a stale comparison price; answers how many.';

CREATE OR REPLACE FUNCTION public.feed_index_check(p_listing_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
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
                         AND (f.placement, f.badge) IS DISTINCT FROM (w.p->>'placement', (w.p->>'badge')::boolean))),
    -- Stage 5 (contract 4): ads whose facet rows are not the ones listing_facets_refresh would write
    'facets_off',
      (SELECT count(*) FROM public.find_facets_off(
         CASE WHEN p_listing_id IS NULL THEN NULL ELSE ARRAY[p_listing_id] END))
  );
$fn$;
REVOKE ALL ON FUNCTION public.feed_index_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.feed_index_check_sweep()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_result jsonb;
  v_id     uuid;
  v_gone   integer := 0;
  v_repaired integer;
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
  -- Stage 5 (contract 4): ads whose facet rows or comparison price differ are repaired before the check
  v_repaired := public.feed_find_repair(NULL);
  v_result := public.feed_index_check(NULL)
              || jsonb_build_object('queued', (SELECT count(*) FROM public.feed_reindex_queue),
                                    'sold_left_feed', v_gone, 'facets_repaired', v_repaired);
  INSERT INTO public.feed_index_check_runs (result) VALUES (v_result);
  DELETE FROM public.feed_index_check_runs WHERE ran_at < now() - interval '60 days';
  -- A queue that still holds rows is woken again (its drain stops only when the queue is empty).
  IF (v_result->>'queued')::int > 0 THEN
    PERFORM public.feed_reindex_wake();
  END IF;
  RETURN v_result;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_check_sweep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check_sweep() TO service_role;

-- ------------------------------------------------------------ 2. the two jobs
CREATE FUNCTION public.find_refresh_run(p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_batch constant integer := 2000;
  v_item  record;
  v_id    uuid;
  v_done  uuid[] := '{}';
  v_seen  timestamptz[] := '{}';
BEGIN
  -- the queue is read without locking it: the ad's row is taken first (the lock order)
  FOR v_item IN
    SELECT q.listing_id, q.queued_at
      FROM public.find_refresh_queue q
     WHERE p_only IS NULL OR q.listing_id = ANY (p_only)
     ORDER BY q.queued_at, q.listing_id
     LIMIT c_batch
  LOOP
    v_id := v_item.listing_id;
    PERFORM 1 FROM public.listings l WHERE l.id = v_id FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    PERFORM public.listing_find_refresh(v_id);
    v_done := v_done || v_id;
    v_seen := v_seen || v_item.queued_at;
  END LOOP;
  -- the queue rows go after every ad's row is held (the lock order); an entry queued again since it was read stays
  DELETE FROM public.find_refresh_queue q USING unnest(v_done, v_seen) AS d(id, seen)
   WHERE q.listing_id = d.id AND q.queued_at <= d.seen;
  RETURN cardinality(v_done);
END $fn$;

CREATE FUNCTION public.facet_sizes_rebuild(p_only text[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_n integer;
BEGIN
  DELETE FROM public.facet_sizes s WHERE p_only IS NULL OR s.facet = ANY (p_only);
  -- one row an answer; one row a number, text_value ''
  INSERT INTO public.facet_sizes (facet, text_value, n)
  SELECT f.facet, CASE WHEN f.num_value IS NULL THEN f.text_value ELSE '' END, count(*)::integer
    FROM public.listing_facets f
   WHERE p_only IS NULL OR f.facet = ANY (p_only)
   GROUP BY 1, 2;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;
COMMENT ON FUNCTION public.find_refresh_run(uuid[]) IS 'Cursor stage 5 (contract 1), core of job find-refresh: refreshes up to 2000 queued ads; answers how many.';
COMMENT ON FUNCTION public.facet_sizes_rebuild(text[]) IS 'Cursor stage 5 (contract 4), core of job facet-sizes: recounts facet_sizes; answers its rows.';

REVOKE ALL ON FUNCTION public.find_facets_off(uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.feed_find_repair(uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_refresh_run(uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.facet_sizes_rebuild(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_facets_off(uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.feed_find_repair(uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_refresh_run(uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.facet_sizes_rebuild(text[]) TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES
  ('find-refresh', 'sql', 'find_refresh_run', 60),
  ('facet-sizes', 'sql', 'facet_sizes_rebuild', 900);
DO $cron$
BEGIN
  PERFORM cron.schedule('find-refresh', '*/1 * * * *', 'SELECT public.job_run(''find-refresh'')');
  PERFORM cron.schedule('facet-sizes', '*/15 * * * *', 'SELECT public.job_run(''facet-sizes'')');
END $cron$;

-- >>> BEGIN PROOF cursor-s5-a-file-6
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
  v_cat    uuid;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_hider  uuid := gen_random_uuid();
  v_keys   text[];
  v_types  text[] := ARRAY['single_select', 'multi_select', 'boolean', 'number', 'single_select', 'single_select'];
  v_attr   uuid;
  v_ad     uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_gone   uuid := gen_random_uuid();
  v_scr    uuid := gen_random_uuid();
  v_hid    uuid := gen_random_uuid();
  v_photo  uuid := gen_random_uuid();
  v_feed   text;
  v_got    text;
  v_ans    jsonb;
  v_state  text;
  v_msg    text;
  v_fn     text;
  v_cases  text[][];
  i        integer;
BEGIN
  v_cases := ARRAY[
    ['feed_index_check', 'b762bb48eccd3c6c4bbfc5547f5f3a40'],
    ['feed_index_check_sweep', '3f62cb057d62b0e15c1766138193ee50']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = v_cases[i][1] AND p.prosecdef
           AND md5(replace(p.prosrc, chr(13), '')) = v_cases[i][2]) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 6 proof (a): the body of % differs', v_cases[i][1];
    END IF;
  END LOOP;
  FOR v_fn IN
    SELECT p.oid::regprocedure::text FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname IN ('find_facets_off', 'feed_find_repair', 'find_refresh_run', 'facet_sizes_rebuild', 'feed_index_check', 'feed_index_check_sweep')
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 6 proof (a): % is open to a browser role', v_fn;
    END IF;
  END LOOP;

  SELECT string_agg(s.job || ':' || s.core || ':' || s.every_seconds::text || ':' || j.schedule || ':' || j.command, ';' ORDER BY s.job)
    INTO v_got FROM public.scheduled_jobs s JOIN cron.job j ON j.jobname = s.job WHERE s.job IN ('find-refresh', 'facet-sizes');
  IF v_got IS DISTINCT FROM 'facet-sizes:facet_sizes_rebuild:900:*/15 * * * *:SELECT public.job_run(''facet-sizes'');find-refresh:find_refresh_run:60:*/1 * * * *:SELECT public.job_run(''find-refresh'')' THEN
    RAISE EXCEPTION 'cursor-s5-a file 6 proof (a): the jobs are %', v_got;
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5a6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_many_' || v_tail, 'e2e_mig_flag_' || v_tail,
                    'e2e_mig_size_' || v_tail, 'e2e_mig_other_' || v_tail, 'e2e_mig_plain_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 6 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_u, v_hider]) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, 'month', false, true, true, 9999) RETURNING id INTO v_cat;
    -- four filterable kinds, one filterable pick-one answered "other", one unfiltered pick-one
    FOR i IN 1..6 LOOP
      INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
      VALUES (v_keys[i], v_tag || ' ' || i::text, v_types[i],
              CASE WHEN v_types[i] IN ('single_select', 'multi_select')
                   THEN '[{"value":"a","label_en":"A"},{"value":"b","label_en":"B"}]'::jsonb END)
      RETURNING id INTO v_attr;
      INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, display_order)
      VALUES (v_cat, v_attr, i < 6, i);
    END LOOP;
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency,
                                 price_period, attributes)
    SELECT x.id, x.seller, v_cat, v_city, v_tag || ' ' || x.label, 'scratch description', v_code, x.status,
           CASE WHEN x.status = 'draft' THEN NULL ELSE now() END, CASE WHEN x.status = 'draft' THEN NULL ELSE now() END,
           CASE WHEN x.status = 'draft' THEN NULL ELSE now() + interval '10 days' END, 'fixed', 1600, v_cur, 'month',
           jsonb_build_object(v_keys[1], 'a', v_keys[2], jsonb_build_array('a', 'b'), v_keys[3], true, v_keys[4], 42.5,
                              v_keys[5], jsonb_build_object('value', 'other', 'text', 'scratch'), v_keys[6], 'b')
      FROM (VALUES (v_ad, v_u, 'live', 'active'), (v_draft, v_u, 'draft', 'draft'), (v_gone, v_u, 'gone', 'removed'),
                   (v_scr, v_u, 'screen', 'screening'), (v_hid, v_hider, 'hidden', 'active')) AS x(id, seller, label, status);

    INSERT INTO public.seller_tools (user_id, away_until, away_text, away_hides, home_country_code)
    VALUES (v_hider, now() + interval '1 day', v_tag, true, v_code);
    PERFORM public.listing_find_refresh(v_hid);
    UPDATE public.listings SET price_amount = 3200 WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    -- (g) the check names a missing answer and a stale price; the repair heals both; nothing else is counted
    v_ans := public.feed_index_check(v_ad);
    v_got := (v_ans ->> 'facets_off') || (v_ans ->> 'listings_with_wrong_rows');
    DELETE FROM public.listing_facets f WHERE f.listing_id = v_ad AND f.facet = v_keys[3];
    UPDATE public.fx_applied SET per_usd = 80 WHERE currency = v_cur;
    v_ans := public.feed_index_check(v_ad);
    v_got := v_got || ',' || (v_ans ->> 'facets_off') || (v_ans ->> 'listings_with_wrong_rows');
    v_got := v_got || ',' || public.feed_find_repair(ARRAY[v_ad])::text;
    v_ans := public.feed_index_check(v_ad);
    v_got := v_got || ',' || (v_ans ->> 'facets_off') || (v_ans ->> 'listings_with_wrong_rows');
    SELECT v_got || ',' || coalesce(string_agg(DISTINCT f.cmp_price::text, '+'), '-') INTO v_got FROM public.feed_index f WHERE f.listing_id = v_ad;
    IF v_got IS DISTINCT FROM '00,11,1,00,40.0000' THEN
      RAISE EXCEPTION 'cursor-s5-a file 6 proof (g): the check and the repair answered %', v_got;
    END IF;
    -- (h) a queued ad is refreshed at the new rate and leaves the queue
    UPDATE public.fx_applied SET per_usd = 160 WHERE currency = v_cur;
    INSERT INTO public.find_refresh_queue (listing_id) VALUES (v_ad);
    v_got := public.find_refresh_run(ARRAY[v_ad])::text;
    SELECT v_got || ',' || coalesce(string_agg(DISTINCT f.cmp_price::text, '+'), '-') INTO v_got FROM public.feed_index f WHERE f.listing_id = v_ad;
    IF v_got IS DISTINCT FROM '1,20.0000' OR EXISTS (SELECT 1 FROM public.find_refresh_queue q WHERE q.listing_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-s5-a file 6 proof (h): the queue run answered %', v_got;
    END IF;
    -- (i) the sizes of the scratch answers
    PERFORM public.facet_sizes_rebuild(ARRAY[v_keys[2], v_keys[4]]);
    SELECT string_agg(array_position(v_keys, s.facet)::text || s.text_value || ':' || s.n::text, ',' ORDER BY s.facet, s.text_value)
      INTO v_got FROM public.facet_sizes s WHERE s.facet = ANY (v_keys);
    IF v_got IS DISTINCT FROM '2a:1,2b:1,4:1' THEN
      RAISE EXCEPTION 'cursor-s5-a file 6 proof (i): the sizes are %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-6-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-6-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a6-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id IN (v_ad, v_hid))
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a6-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 6 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-6

INSERT INTO public.migration_marks (version) VALUES ('20261222170500') ON CONFLICT DO NOTHING;
