-- e2e-areas: feed, account, ad-page, sage-ad-page, seller-name

-- Cursor bundle C3a, Part A — THE NINE BODIES THAT STILL WROTE THE VISIBLE-AD RULE CALL listing_is_public (INC-1404;
-- docs/governance/briefs/cursor-bundle-c3a.md). C2b's file 6 (20261129145500) added listing_is_public(status, sold_at, cut-off), IMMUTABLE and
-- inlined, and moved the policies and three readers onto it; its census named nine bodies that kept their own copy of the rule
-- and allowlisted them until 2026-12-31 (INC-1404: Part E named the rule's consumers by one pattern). Each is redeclared WHOLE from its
-- last declaration (live md5 read first), byte for byte the old body but for ONE change: the predicate
--   status = 'active' OR (status = 'sold' AND sold_at > (SELECT public.sold_cutoff()))
-- becomes public.listing_is_public(status, sold_at, (SELECT public.sold_cutoff())), over the same row's columns (feed_index_refresh: over
-- its own variables, under the NOT it already had). The text of the rule and the function's body are the same expression, so the
-- three-valued answer is the same for a row with a NULL sold_at too; no body holds an extra condition inside the old predicate (the
-- brief's OPEN item: none does; each one's other conditions stand beside the call as they stood beside the rule).
--   1 feed_index_refresh (20261108070500)   2 feed_index_check (20261108070501)   3 feed_page, 4 seller_feed_page (20261129081300)
--   5 my_saved_listings (20261119150400)    6 count_listing_view, 7 count_listing_share (20261117040300)
--   8 save_listing (20261117040400)         9 report_listing (20261117040500)
-- A callee before its caller: none of the nine calls another of the nine; the index's writer and check come before its readers.
-- Every header attribute is kept (SECURITY DEFINER, SET search_path, volatility, language, argument defaults), and each function's
-- REVOKE / GRANT is restated in its own closers exactly as its last declaration closed it.
-- Proofs: the nine live md5; the nine headers and ACLs read before and after, equal; each new body's md5; and, on scratch rows (a scratch
-- market through seedCountry's SQL form; one ad per status with the sold ad inside and past its window; a seller with an alias, a member),
-- every answer of the nine, before and after, equal, and the set answered is the rule's; the three list readers' statements plan
-- the same with the rule written out and with the rule called: one InitPlan, an index, neither name in the plan.

DO $pre$
DECLARE
  v_fn  text;
  v_was text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261130000000') THEN
    RAISE EXCEPTION 'cursor-bundle-c3a part A: the mark 20261130000000 (cursor-bundle-c2b, its last file) must be applied first';
  END IF;
  IF to_regprocedure('public.listing_is_public(text,timestamptz,timestamptz)') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c3a part A: the three-argument listing_is_public (C2b file 6) is missing';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.feed_index_refresh(uuid)', 'd71a39b4aecdd5a704e8dd5301909c62'),
    ('public.feed_index_check(uuid)', '772605d310a61f5e12cf5f63e44ddfdc'),
    ('public.feed_page(uuid,uuid,jsonb,integer)', 'bc4b807a5b7b7f6f2071e1fbbeefa290'),
    ('public.seller_feed_page(text,jsonb,integer)', 'bfe9bff9b71e099c830d8c8cc6aa812c'),
    ('public.my_saved_listings(jsonb,integer)', '7438ae1a723e2f599ba4affe37607886'),
    ('public.count_listing_view(text,text,uuid)', '432c3665cdf402bfb0edaf348bb2a355'),
    ('public.count_listing_share(text,text,text,uuid)', 'af8a433d180156fb4eb45d02369be566'),
    ('public.save_listing(text)', 'e3b54b0714f2d2f53d33c8265f044b4d'),
    ('public.report_listing(text,text,text)', '1e0a8f1732a9b5c566e4221853a21a0f')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = to_regprocedure(v_fn);
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c3a part A: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ the headers and ACLs before the change (kept in session settings)
DO $shape$
DECLARE
  v_fn text;
BEGIN
  FOREACH v_fn IN ARRAY ARRAY['public.feed_index_refresh(uuid)', 'public.feed_index_check(uuid)', 'public.feed_page(uuid,uuid,jsonb,integer)', 'public.seller_feed_page(text,jsonb,integer)', 'public.my_saved_listings(jsonb,integer)', 'public.count_listing_view(text,text,uuid)', 'public.count_listing_share(text,text,text,uuid)', 'public.save_listing(text)', 'public.report_listing(text,text,text)'] LOOP
    PERFORM set_config('c3a.shape_' || split_part(substr(v_fn, 8), '(', 1),
      (SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prolang, p.prosecdef,
              p.provolatile, p.proisstrict, p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
              coalesce(p.proacl::text, '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure), false);
  END LOOP;
END $shape$;

-- ------------------------------------------------------------ the census BEFORE the change (rolled back; its answers kept in a session setting)
DO $census$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c3a-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_alias   text := 'e2e_mig_c3a_' || substr(v_hex, 1, 10);
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_o       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_id      uuid;
  v_pub     text;
  v_ids     jsonb := '{}'::jsonb;
  v_pubs    jsonb := '{}'::jsonb;
  v_lab     jsonb := '{}'::jsonb;
  v_stats   text[] := ARRAY['active','sold-new','sold-old','reduced','held','draft','screening','rejected','expired','removed','closed','paused'];
  v_status  text;
  v_sig     text := '';
  v_msg     text;
  v_old     text;
  v_ans     jsonb;
  v_n       integer;
  v_rows    bigint;
  v_who     text;
  v_nil     uuid := repeat('0', 32)::uuid;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (before): the scratch code % already exists', v_code;
    END IF;
    -- a scratch market through seedCountry's SQL form (C2b file 6's census)
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c3a census (before): the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_o, v_tag || '-o@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    UPDATE public.profiles SET seller_alias = v_alias
     WHERE user_id = v_o AND user_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (before): the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels)
    VALUES (v_code, 100, v_r0, false);

    -- one ad per status (the sold ad twice: inside and past its shown days), each with a place
    FOREACH v_status IN ARRAY v_stats LOOP
      v_id := gen_random_uuid();
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, expires_at, sold_at, price_mode, price_amount, price_currency)
      VALUES (v_id, v_o, v_cat, v_city, v_tag || ' ' || v_status, 'scratch description for the census', v_code,
              CASE WHEN v_status LIKE 'sold-%' THEN 'sold' ELSE v_status END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('active', 'reduced') THEN now() + interval '10 days' ELSE NULL END,
              CASE WHEN v_status = 'sold-new' THEN now()
                   WHEN v_status = 'sold-old' THEN now() - make_interval(days => public.sold_visible_days() + 1)
                   ELSE NULL END,
              'fixed', 100, v_cur)
      RETURNING public_id INTO v_pub;
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      v_ids := v_ids || jsonb_build_object(v_status, v_id);
      v_pubs := v_pubs || jsonb_build_object(v_status, v_pub);
      v_lab := v_lab || jsonb_build_object(v_id::text, v_status);
    END LOOP;

    -- 1. the feed index's writer and its check, per ad: the rows written and the check's whole answer
    FOREACH v_status IN ARRAY v_stats LOOP
      v_id := (v_ids ->> v_status)::uuid;
      v_n := public.feed_index_refresh(v_id);
      SELECT count(*) INTO v_rows FROM public.feed_index f WHERE f.listing_id = v_id;
      v_sig := v_sig || 'refresh ' || v_status || ': ' || v_n || ' written, ' || v_rows || E' rows\n';
      v_sig := v_sig || 'check ' || v_status || ': ' || public.feed_index_check(v_id)::text || E'\n';
    END LOOP;

    -- 2. the page readers: the cards each caller reads, by label, sorted
    FOREACH v_who IN ARRAY ARRAY['anon', 'member'] LOOP
      IF v_who = 'anon' THEN PERFORM set_config('request.jwt.claims', '{}', true);
      ELSE PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
      END IF;
      v_ans := public.feed_page(v_cat, v_city, NULL, 50);
      v_sig := v_sig || v_who || ' feed: '
        || coalesce((SELECT string_agg(v_lab ->> (c ->> 'id'), ',' ORDER BY v_lab ->> (c ->> 'id'))
                       FROM jsonb_array_elements(v_ans -> 'cards') c), '-') || E'\n';
      v_ans := public.seller_feed_page(v_alias, NULL, 50);
      v_sig := v_sig || v_who || ' seller: '
        || coalesce((SELECT string_agg(v_lab ->> (c ->> 'id'), ',' ORDER BY v_lab ->> (c ->> 'id'))
                       FROM jsonb_array_elements(v_ans -> 'cards') c), '-') || ' of ' || (v_ans -> 'seller' ->> 'alias' = v_alias) || E'\n';
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- 3. the counters (service-only bodies, no caller): per ad, the first call, the repeat in the same hour,
    --    and the owner's own view
    FOREACH v_status IN ARRAY v_stats LOOP
      v_pub := v_pubs ->> v_status;
      v_sig := v_sig || 'view ' || v_status || ': '
        || public.count_listing_view(v_pub, v_tag || v_status, NULL) || ' '
        || public.count_listing_view(v_pub, v_tag || v_status, NULL) || ' '
        || public.count_listing_view(v_pub, v_tag || v_status || 'o', v_o) || E'\n';
      v_sig := v_sig || 'share ' || v_status || ': '
        || public.count_listing_share(v_pub, 'copy', v_tag || v_status, NULL) || ' '
        || public.count_listing_share(v_pub, 'copy', v_tag || v_status, NULL) || E'\n';
      SELECT coalesce(sum(c.views), 0) || '/' || coalesce(sum(c.shares_copy), 0) INTO v_msg
        FROM public.listing_counters c WHERE c.listing_id = (v_ids ->> v_status)::uuid;
      v_sig := v_sig || 'counters ' || v_status || ': ' || v_msg || E'\n';
    END LOOP;

    -- 4. the member's doors: save and report each ad, the owner's own save, a second report
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
    FOREACH v_status IN ARRAY v_stats LOOP
      v_pub := v_pubs ->> v_status;
      v_sig := v_sig || 'save ' || v_status || ': ' || public.save_listing(v_pub)::text || E'\n';
      v_sig := v_sig || 'report ' || v_status || ': ' || public.report_listing(v_pub, 'spam', NULL)::text || E'\n';
    END LOOP;
    v_sig := v_sig || 'report again: ' || public.report_listing(v_pubs ->> 'active', 'spam', NULL)::text || E'\n';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated')::text, true);
    v_sig := v_sig || 'save own: ' || public.save_listing(v_pubs ->> 'active')::text || E'\n';
    v_sig := v_sig || 'report own: ' || public.report_listing(v_pubs ->> 'active', 'spam', NULL)::text || E'\n';

    -- 5. the member's saved list: every ad saved (the doors saved the visible ones), each card by label and its flag
    INSERT INTO public.saved_listings (user_id, listing_id, home_country_code)
    SELECT v_m, (e.value)::uuid, v_code FROM jsonb_each_text(v_ids) e
    ON CONFLICT DO NOTHING;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
    v_ans := public.my_saved_listings(NULL, 50);
    v_sig := v_sig || 'saved: '
      || coalesce((SELECT string_agg((v_lab ->> (c ->> 'id')) || '=' || (c ->> 'available'), ',' ORDER BY v_lab ->> (c ->> 'id'))
                     FROM jsonb_array_elements(v_ans -> 'cards') c), '-') || E'\n';
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'c3a-census:%', v_sig;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c3a-census%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('c3a.census_before', substr(v_msg, 12), false);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c3a census (before): the rollback left the scratch market';
  END IF;
END
$census$;

-- ------------------------------------------------------------ 1. feed_index_refresh (whole from 20261108070500_f539701…; the rule called)
CREATE OR REPLACE FUNCTION public.feed_index_refresh(p_listing_id uuid)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_status      text;
  v_published   timestamptz;
  v_category_id uuid;
  v_location_id uuid;
  v_tier        text;
  v_sold_at     timestamptz;
  v_rank        smallint;
  v_country     character(2);
  v_perks       jsonb;
  v_n           integer := 0;
BEGIN
  -- The listing's row lock serialises two refreshes of the same listing.
  -- P-2 (a), DEC-341 — the level's feed rank is a row of level_ranks, read here with the status.
  -- P-2 (c) M-3c-a (DEC-352) — and the location's country (the row set_listing_level reads), for the look.
  SELECT l.status, l.published_at, l.category_id, l.location_id, l.tier, l.sold_at, r.feed_rank, loc.country_code
    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country
    FROM public.listings l
    LEFT JOIN public.level_ranks r ON r.key = l.tier
    LEFT JOIN public.locations loc ON loc.id = l.location_id
   WHERE l.id = p_listing_id
     FOR UPDATE OF l;
  DELETE FROM public.feed_index WHERE listing_id = p_listing_id;
  -- Bundle 16 turn 3c (D175 1) — a sold ad stays in the feed for 30 days after it sold, read after the live ones.
  IF v_published IS NULL
     OR NOT public.listing_is_public(v_status, v_sold_at, (SELECT public.sold_cutoff())) THEN
    RETURN 0;
  END IF;
  IF v_rank IS NULL THEN
    RAISE EXCEPTION 'feed_index_refresh: no rank for level %', v_tier;
  END IF;
  -- P-2 (c) M-3c-a (DEC-352): the card's look, one level_perks_for call a refresh, for the ad's category and its
  -- location's country; NULL perks write NULL axes.
  v_perks := public.level_perks_for(v_tier, v_category_id, v_country);
  INSERT INTO public.feed_index (category_key, place_key, tier_rank, published_at, listing_id, placement, badge)
  SELECT k.category_key, k.place_key,
         CASE WHEN v_status = 'sold' THEN -1 ELSE v_rank END, v_published, p_listing_id,
         v_perks->>'placement', (v_perks->>'badge')::boolean
    FROM public.feed_keys(
           v_category_id,
           ARRAY[v_location_id] || ARRAY(
             SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id)) k;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_refresh(uuid) TO service_role;

-- ------------------------------------------------------------ 2. feed_index_check (whole from 20261108070501_6da335d…; the rule called)
CREATE OR REPLACE FUNCTION public.feed_index_check(p_listing_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  WITH scope AS (
    SELECT l.id, l.status, l.published_at, l.category_id, l.location_id, l.tier, l.sold_at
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
            (SELECT f.category_key, f.place_key, f.tier_rank, f.published_at
               FROM public.feed_index f WHERE f.listing_id = v.id
             EXCEPT
             SELECT k.category_key, k.place_key, CASE WHEN v.status = 'sold' THEN -1 ELSE v.feed_rank END, v.published_at
               FROM public.feed_keys(v.category_id, ARRAY[v.location_id] || ARRAY(
                      SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = v.id)) k)
            UNION ALL
            (SELECT k.category_key, k.place_key, CASE WHEN v.status = 'sold' THEN -1 ELSE v.feed_rank END, v.published_at
               FROM public.feed_keys(v.category_id, ARRAY[v.location_id] || ARRAY(
                      SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = v.id)) k
             EXCEPT
             SELECT f.category_key, f.place_key, f.tier_rank, f.published_at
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
$fn$;
REVOKE ALL ON FUNCTION public.feed_index_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check(uuid) TO service_role;

-- ------------------------------------------------------------ 3. feed_page (whole from 20261129081300_dbd6ac0…; the rule called)
CREATE OR REPLACE FUNCTION public.feed_page(
  p_category_id uuid DEFAULT NULL,
  p_location_id uuid DEFAULT NULL,
  p_after jsonb DEFAULT NULL,
  p_size integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  c_nil     constant uuid := '00000000-0000-0000-0000-000000000000';
  c_widen   constant integer := 8;
  v_cat     uuid;
  v_steps   uuid[];
  v_last    integer;
  v_first   integer := 1;
  v_has_cur boolean := false;
  v_c_tier  smallint;
  v_c_pub   timestamptz;
  v_c_id    uuid;
  v_s       integer;
  v_left    integer;
  v_got     integer;
  v_cards   jsonb := '[]'::jsonb;
  v_n       integer := 0;
  v_rec     record;
  v_end_s   integer;
  v_end_t   smallint;
  v_end_p   timestamptz;
  v_end_i   uuid;
  v_steps_j jsonb := '[]'::jsonb;
BEGIN
  -- C2a (INC-1224): the door's shell marks a reader, and every refusal below is door_refuse's code[:detail].
  PERFORM public.door_context('public');
  IF p_size IS NULL OR p_size < 1 OR p_size > 50 THEN
    PERFORM public.door_refuse('badSize');
  END IF;

  -- The category: none means all categories (the named all key); one must be a live category.
  IF p_category_id IS NULL THEN
    v_cat := c_nil;
  ELSIF EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category_id AND c.is_active) THEN
    v_cat := p_category_id;
  ELSE
    PERFORM public.door_refuse('unknownCategory');
  END IF;

  -- The ladder: the chosen place, each parent up to its country, then everywhere.
  IF p_location_id IS NULL THEN
    v_steps := ARRAY[c_nil];
  ELSIF EXISTS (SELECT 1 FROM public.locations l WHERE l.id = p_location_id AND l.is_active) THEN
    v_steps := ARRAY(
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

  -- The widest step read: the first step that holds at least 8 listings, else everywhere. Bundle 16 turn 3c — only live
  -- listings count: a sold ad (rank -1) never stops the widening.
  v_last := cardinality(v_steps);
  FOR v_s IN 1 .. cardinality(v_steps) LOOP
    IF (SELECT count(*) FROM (
          SELECT 1 FROM public.feed_index f
           WHERE f.category_key = v_cat AND f.place_key = v_steps[v_s]
             AND f.tier_rank >= 0
           LIMIT c_widen) x) >= c_widen THEN
      v_last := v_s;
      EXIT;
    END IF;
  END LOOP;

  -- The cursor: the step and the last card's (tier, publish time, id) of the previous page.
  IF p_after IS NOT NULL THEN
    BEGIN
      v_first  := (p_after->>'s')::integer;
      v_c_tier := (p_after->>'t')::smallint;
      v_c_pub  := (p_after->>'p')::timestamptz;
      v_c_id   := (p_after->>'i')::uuid;
    EXCEPTION WHEN others THEN
      PERFORM public.door_refuse('badCursor');
    END;
    IF v_first IS NULL OR v_c_tier IS NULL OR v_c_pub IS NULL OR v_c_id IS NULL
       OR v_first < 1 OR v_first > cardinality(v_steps) THEN
      PERFORM public.door_refuse('badCursor');
    END IF;
    v_has_cur := true;
  END IF;

  FOR v_s IN v_first .. v_last LOOP
    v_left := p_size - v_n;
    EXIT WHEN v_left = 0;
    v_got := 0;
    FOR v_rec IN
      SELECT f.tier_rank, f.published_at, f.listing_id, f.placement, f.badge,
             l.public_id, l.title, l.price_amount, l.price_currency, l.price_mode, l.price_bp,
             l.price_negotiable, l.price_period, l.price_unit, l.price_unit_text,
             l.photos_soon, l.tier, l.category_id, l.location_id,
             -- Bundle 16 turn 3c (D173, D175 1) — the card's marks: the sold word, Reserved, the old price.
             CASE WHEN l.status = 'sold' THEN coalesce((SELECT CASE WHEN 'rented' = ANY (c.capabilities) THEN 'rented'
                                                  WHEN 'filled' = ANY (c.capabilities) THEN 'filled' END
                                       FROM public.categories c WHERE c.id = l.category_id), 'sold') END AS sold_word,
             l.reserved_at IS NOT NULL AS reserved,
             CASE WHEN l.price_drop_at > now() - interval '14 days' THEN l.price_was END AS price_was,
             loc.name_en AS location_name_en, loc.name_am AS location_name_am,
             -- INC-606 — the card's photo: the listing's first stripped photo (the cover, D154).
             -- D158 (bundle 13 turn 6) — a photo held for staff is never a buyer's cover.
             (SELECT p.id FROM public.listing_photos p
               WHERE p.listing_id = f.listing_id AND p.exif_stripped AND NOT p.unscreened
               ORDER BY p.display_order
               LIMIT 1) AS cover_photo_id
        FROM public.feed_index f
        -- Bundle 16 turn 3c (D175 1) — the live ads and the sold ones for 30 days after they sold.
        JOIN public.listings l ON l.id = f.listing_id
         AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
        LEFT JOIN public.locations loc ON loc.id = l.location_id
       WHERE f.category_key = v_cat
         AND f.place_key = v_steps[v_s]
         AND (NOT v_has_cur OR v_s <> v_first
              OR (f.tier_rank, f.published_at, f.listing_id) < (v_c_tier, v_c_pub, v_c_id))
         AND (v_s = 1 OR NOT EXISTS (
               SELECT 1 FROM public.feed_index g
                WHERE g.category_key = v_cat AND g.place_key = v_steps[v_s - 1]
                  AND g.tier_rank = f.tier_rank AND g.published_at = f.published_at
                  AND g.listing_id = f.listing_id))
       ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC
       LIMIT v_left
    LOOP
      v_cards := v_cards || jsonb_build_array(jsonb_build_object(
        'id', v_rec.listing_id,
        'publicId', v_rec.public_id,
        'title', v_rec.title,
        'priceAmount', v_rec.price_amount,
        'priceCurrency', v_rec.price_currency,
        'priceMode', v_rec.price_mode,
        'priceBp', v_rec.price_bp,
        'priceNegotiable', v_rec.price_negotiable,
        'pricePeriod', v_rec.price_period,
        'priceUnit', v_rec.price_unit,
        'priceUnitText', v_rec.price_unit_text,
        'photosSoon', v_rec.photos_soon,
        'coverPhotoId', v_rec.cover_photo_id,
        'soldWord', v_rec.sold_word,
        'reserved', v_rec.reserved,
        'priceWas', v_rec.price_was,
        'tier', v_rec.tier,
        -- P-2 (c) M-3c-a (DEC-352): the level's look — its key and the two axes the index row carries (written by
        -- feed_index_refresh from level_perks_for); NULL axes for a level unknown or switched off.
        'level', jsonb_build_object('key', v_rec.tier, 'placement', v_rec.placement, 'badge', v_rec.badge),
        'publishedAt', v_rec.published_at,
        'categoryId', v_rec.category_id,
        'locationId', v_rec.location_id,
        'locationNameEn', v_rec.location_name_en,
        'locationNameAm', v_rec.location_name_am,
        'step', v_s));
      v_n := v_n + 1;
      v_got := v_got + 1;
      v_end_s := v_s;
      v_end_t := v_rec.tier_rank;
      v_end_p := v_rec.published_at;
      v_end_i := v_rec.listing_id;
    END LOOP;
    IF v_got > 0 THEN
      v_steps_j := v_steps_j || jsonb_build_array(jsonb_build_object('step', v_s, 'placeId', v_steps[v_s], 'shown', v_got));
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'cards', v_cards,
    -- P-2 (c) M-3c-a (DEC-351 §8): the dictionary the cards' level keys read — every enabled level row.
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en,
                                                            'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k
                WHERE k.kind = 'level' AND k.enabled),
    'ladder', to_jsonb(v_steps[1:v_last]),
    'steps', v_steps_j,
    'next', CASE WHEN v_n = p_size
                 THEN jsonb_build_object('s', v_end_s, 't', v_end_t, 'p', v_end_p, 'i', v_end_i)
            END);
END $fn$;
REVOKE ALL ON FUNCTION public.feed_page(uuid, uuid, jsonb, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_page(uuid, uuid, jsonb, integer) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 4. seller_feed_page (whole from 20261129081300_dbd6ac0…; the rule called)
CREATE OR REPLACE FUNCTION public.seller_feed_page(p_seller_key text, p_after jsonb DEFAULT NULL::jsonb, p_size integer DEFAULT 20)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  c_nil      constant uuid := '00000000-0000-0000-0000-000000000000';
  v_key      text := lower(btrim(coalesce(p_seller_key, '')));
  v_seller   uuid;
  v_alias    text;
  v_business text;
  v_type     text;
  v_since    timestamptz;
  v_has_cur  boolean := false;
  v_c_tier   smallint;
  v_c_pub    timestamptz;
  v_c_id     uuid;
  v_cards    jsonb := '[]'::jsonb;
  v_n        integer := 0;
  v_rec      record;
  v_end_t    smallint;
  v_end_p    timestamptz;
  v_end_i    uuid;
BEGIN
  -- C2a (INC-1224): the door's shell marks a reader, and every refusal below is door_refuse's code[:detail].
  PERFORM public.door_context('public');
  IF p_size IS NULL OR p_size < 1 OR p_size > 50 THEN
    PERFORM public.door_refuse('badSize');
  END IF;
  -- D201 §12 — the public seller key is the seller's alias, lower-cased (the alias is unique on lower(); never an id).
  IF v_key !~ '^[a-z0-9_]{1,60}$' THEN
    PERFORM public.door_refuse('unknownSeller');
  END IF;
  SELECT p.user_id, p.business_name, p.seller_type, p.created_at
    INTO v_seller, v_business, v_type, v_since
    FROM public.profiles p
   WHERE lower(p.seller_alias) = v_key
     AND p.account_status = 'active';
  IF v_seller IS NULL THEN
    PERFORM public.door_refuse('unknownSeller');
  END IF;
  -- N1b-2c (INC-977, R5): the shown name comes from the one helper; a held name ('imitates') answers
  -- exactly as an unknown name does, for every caller, the owner included.
  v_alias := public.seller_public_alias(v_seller);
  IF v_alias IS NULL THEN
    PERFORM public.door_refuse('unknownSeller');
  END IF;

  -- The cursor: the last card's (tier, publish time, id) of the previous page — feed_page's shape, one step.
  IF p_after IS NOT NULL THEN
    BEGIN
      v_c_tier := (p_after->>'t')::smallint;
      v_c_pub  := (p_after->>'p')::timestamptz;
      v_c_id   := (p_after->>'i')::uuid;
    EXCEPTION WHEN others THEN
      PERFORM public.door_refuse('badCursor');
    END;
    IF v_c_tier IS NULL OR v_c_pub IS NULL OR v_c_id IS NULL THEN
      PERFORM public.door_refuse('badCursor');
    END IF;
    v_has_cur := true;
  END IF;

  -- The seller's ads in the feed's own order and public predicate: the feed index's "all categories, everywhere"
  -- row of each listing (one per ad), live or sold within 30 days, by the listings' seller index.
  FOR v_rec IN
    SELECT f.tier_rank, f.published_at, f.listing_id, f.placement, f.badge,
           l.public_id, l.title, l.price_amount, l.price_currency, l.price_mode, l.price_bp,
           l.price_negotiable, l.price_period, l.price_unit, l.price_unit_text,
           l.photos_soon, l.tier, l.category_id, l.location_id,
           CASE WHEN l.status = 'sold' THEN coalesce((SELECT CASE WHEN 'rented' = ANY (c.capabilities) THEN 'rented'
                                               WHEN 'filled' = ANY (c.capabilities) THEN 'filled' END
                                     FROM public.categories c WHERE c.id = l.category_id), 'sold') END AS sold_word,
           l.reserved_at IS NOT NULL AS reserved,
           CASE WHEN l.price_drop_at > now() - interval '14 days' THEN l.price_was END AS price_was,
           loc.name_en AS location_name_en, loc.name_am AS location_name_am,
           (SELECT p.id FROM public.listing_photos p
             WHERE p.listing_id = l.id AND p.exif_stripped AND NOT p.unscreened
             ORDER BY p.display_order
             LIMIT 1) AS cover_photo_id
      FROM public.listings l
      JOIN public.feed_index f
        ON f.listing_id = l.id AND f.category_key = c_nil AND f.place_key = c_nil
      LEFT JOIN public.locations loc ON loc.id = l.location_id
     WHERE l.seller_id = v_seller
       AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
       AND (NOT v_has_cur OR (f.tier_rank, f.published_at, f.listing_id) < (v_c_tier, v_c_pub, v_c_id))
     ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC
     LIMIT p_size
  LOOP
    v_cards := v_cards || jsonb_build_array(jsonb_build_object(
      'id', v_rec.listing_id,
      'publicId', v_rec.public_id,
      'title', v_rec.title,
      'priceAmount', v_rec.price_amount,
      'priceCurrency', v_rec.price_currency,
      'priceMode', v_rec.price_mode,
      'priceBp', v_rec.price_bp,
      'priceNegotiable', v_rec.price_negotiable,
      'pricePeriod', v_rec.price_period,
      'priceUnit', v_rec.price_unit,
      'priceUnitText', v_rec.price_unit_text,
      'photosSoon', v_rec.photos_soon,
      'coverPhotoId', v_rec.cover_photo_id,
      'soldWord', v_rec.sold_word,
      'reserved', v_rec.reserved,
      'priceWas', v_rec.price_was,
      'tier', v_rec.tier,
      -- P-2 (c) M-3c-a (DEC-352): the level's look — its key and the two axes the index row carries (written by
      -- feed_index_refresh from level_perks_for); NULL axes for a level unknown or switched off.
      'level', jsonb_build_object('key', v_rec.tier, 'placement', v_rec.placement, 'badge', v_rec.badge),
      'publishedAt', v_rec.published_at,
      'categoryId', v_rec.category_id,
      'locationId', v_rec.location_id,
      'locationNameEn', v_rec.location_name_en,
      'locationNameAm', v_rec.location_name_am,
      'step', 1));
    v_n := v_n + 1;
    v_end_t := v_rec.tier_rank;
    v_end_p := v_rec.published_at;
    v_end_i := v_rec.listing_id;
  END LOOP;

  RETURN jsonb_build_object(
    'seller', jsonb_build_object(
      'alias', v_alias,
      'businessName', CASE WHEN v_type = 'business' THEN v_business END,
      'memberSince', v_since),
    'cards', v_cards,
    -- P-2 (c) M-3c-a (DEC-351 §8): the dictionary the cards' level keys read — every enabled level row.
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en,
                                                            'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k
                WHERE k.kind = 'level' AND k.enabled),
    'ladder', '[]'::jsonb,
    'steps', '[]'::jsonb,
    'next', CASE WHEN v_n = p_size
                 THEN jsonb_build_object('s', 1, 't', v_end_t, 'p', v_end_p, 'i', v_end_i)
            END);
END $function$;
REVOKE ALL ON FUNCTION public.seller_feed_page(text, jsonb, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seller_feed_page(text, jsonb, integer) TO anon, authenticated;
GRANT ALL ON FUNCTION public.seller_feed_page(text, jsonb, integer) TO service_role;

-- ------------------------------------------------------------ 5. my_saved_listings (whole from 20261119150400_3f213ee…; the rule called)
CREATE OR REPLACE FUNCTION public.my_saved_listings(p_after jsonb DEFAULT NULL::jsonb, p_size integer DEFAULT 20)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx   public.door_ctx := public.door_context('reader');
  v_uid   uuid := v_ctx.uid;
  v_c_at  timestamptz;
  v_c_id  uuid;
  v_cards jsonb := '[]'::jsonb;
  v_rec   record;
  v_n     integer := 0;
  v_next  jsonb := NULL;
  v_last_at timestamptz;
  v_last_id uuid;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_size IS NULL OR p_size < 1 OR p_size > 50 THEN PERFORM public.door_refuse('badSize'); END IF;
  IF p_after IS NOT NULL THEN
    BEGIN
      v_c_at := (p_after->>'a')::timestamptz;
      v_c_id := (p_after->>'i')::uuid;
    EXCEPTION WHEN others THEN
      PERFORM public.door_refuse('badValue', 'cursor');
    END;
    IF v_c_at IS NULL OR v_c_id IS NULL THEN PERFORM public.door_refuse('badValue', 'cursor'); END IF;
  END IF;
  FOR v_rec IN
    SELECT s.created_at AS saved_at, s.listing_id,
           l.public_id, l.title, l.price_amount, l.price_currency, l.price_mode, l.price_bp,
           l.price_negotiable, l.price_period, l.price_unit, l.price_unit_text,
           l.photos_soon, l.tier, l.category_id, l.location_id, l.published_at,
           public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) AS available,
           CASE WHEN l.status = 'sold' THEN coalesce((SELECT CASE WHEN 'rented' = ANY (c.capabilities) THEN 'rented'
                                               WHEN 'filled' = ANY (c.capabilities) THEN 'filled' END
                                     FROM public.categories c WHERE c.id = l.category_id), 'sold') END AS sold_word,
           l.reserved_at IS NOT NULL AS reserved,
           CASE WHEN l.price_drop_at > now() - interval '14 days' THEN l.price_was END AS price_was,
           loc.name_en AS location_name_en, loc.name_am AS location_name_am,
           f.placement, f.badge,
           (SELECT p.id FROM public.listing_photos p
             WHERE p.listing_id = l.id AND p.exif_stripped AND NOT p.unscreened
             ORDER BY p.display_order
             LIMIT 1) AS cover_photo_id
      FROM public.saved_listings s
      JOIN public.listings l ON l.id = s.listing_id
      LEFT JOIN public.locations loc ON loc.id = l.location_id
      -- P-2 (c) M-3c-a (DEC-352): the ad's all-categories, everywhere feed row carries its look.
      LEFT JOIN public.feed_index f
        ON f.listing_id = l.id AND f.category_key = '00000000-0000-0000-0000-000000000000'::uuid AND f.place_key = '00000000-0000-0000-0000-000000000000'::uuid
     WHERE s.user_id = v_uid
       AND (v_c_at IS NULL OR (s.created_at, s.listing_id) < (v_c_at, v_c_id))
     ORDER BY s.created_at DESC, s.listing_id DESC
     LIMIT p_size + 1
  LOOP
    -- INC-701 — the cursor names the LAST card of this page (the next page reads the rows below it); the extra row
    -- fetched only says that a next page exists.
    IF v_n = p_size THEN
      v_next := jsonb_build_object('a', v_last_at, 'i', v_last_id);
      EXIT;
    END IF;
    v_last_at := v_rec.saved_at;
    v_last_id := v_rec.listing_id;
    -- An ad no longer public travels as a grey card only: its ids (for Remove), when it was saved, and available false —
    -- no title, price, place, mark or photo, so nothing written after it left the public (an edit under review, an ad
    -- removed by staff) reaches a buyer through his list.
    IF NOT v_rec.available THEN
      v_cards := v_cards || jsonb_build_array(jsonb_build_object(
        'id', v_rec.listing_id,
        'publicId', v_rec.public_id,
        'savedAt', v_rec.saved_at,
        'available', false));
      v_n := v_n + 1;
      CONTINUE;
    END IF;
    v_cards := v_cards || jsonb_build_array(jsonb_build_object(
      'id', v_rec.listing_id,
      'publicId', v_rec.public_id,
      'title', v_rec.title,
      'priceAmount', v_rec.price_amount,
      'priceCurrency', v_rec.price_currency,
      'priceMode', v_rec.price_mode,
      'priceBp', v_rec.price_bp,
      'priceNegotiable', v_rec.price_negotiable,
      'pricePeriod', v_rec.price_period,
      'priceUnit', v_rec.price_unit,
      'priceUnitText', v_rec.price_unit_text,
      'photosSoon', v_rec.photos_soon,
      'coverPhotoId', v_rec.cover_photo_id,
      'soldWord', v_rec.sold_word,
      'reserved', v_rec.reserved,
      'priceWas', v_rec.price_was,
      'tier', v_rec.tier,
      -- P-2 (c) M-3c-a (DEC-352): the level's look — its key and the two axes the index row carries (written by
      -- feed_index_refresh from level_perks_for); NULL axes for a level unknown or switched off, or an ad with no such row.
      'level', jsonb_build_object('key', v_rec.tier, 'placement', v_rec.placement, 'badge', v_rec.badge),
      'publishedAt', v_rec.published_at,
      'categoryId', v_rec.category_id,
      'locationId', v_rec.location_id,
      'locationNameEn', v_rec.location_name_en,
      'locationNameAm', v_rec.location_name_am,
      'step', 1,
      'savedAt', v_rec.saved_at,
      'available', v_rec.available));
    v_n := v_n + 1;
  END LOOP;
  RETURN jsonb_build_object(
    'cards', v_cards,
    -- P-2 (c) M-3c-a (DEC-351 §8): the dictionary the cards' level keys read — every enabled level row.
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en,
                                                            'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k
                WHERE k.kind = 'level' AND k.enabled),
    'next', v_next);
END $function$;
REVOKE ALL ON FUNCTION public.my_saved_listings(jsonb, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_saved_listings(jsonb, integer) TO authenticated;
GRANT ALL ON FUNCTION public.my_saved_listings(jsonb, integer) TO service_role;

-- ------------------------------------------------------------ 6. count_listing_view (whole from 20261117040300_e79b19f…; the rule called)
CREATE OR REPLACE FUNCTION public.count_listing_view(p_public_id text, p_rate_key text, p_viewer uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id     uuid;
  v_seller uuid;
  v_gate   jsonb;
BEGIN
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN RETURN false; END IF;
  IF p_rate_key IS NULL OR btrim(p_rate_key) = '' THEN RAISE EXCEPTION 'rate key required'; END IF;
  -- INC-786: held against a DELETE until the insert below; an ad gone first is not found.
  SELECT l.id, l.seller_id INTO v_id, v_seller FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR KEY SHARE;
  IF NOT FOUND THEN RETURN false; END IF;
  -- The owner's own view is not a view.
  IF p_viewer IS NOT NULL AND p_viewer = v_seller THEN RETURN false; END IF;
  -- One count per address and ad per hour: the first call in the window counts, the rest do not.
  v_gate := public.consume_rate_limit('listing_view', p_rate_key || ':' || p_public_id, 1, interval '1 hour');
  IF NOT coalesce((v_gate->>'allowed')::boolean, false) THEN RETURN false; END IF;
  INSERT INTO public.listing_counters (listing_id, day, views) VALUES (v_id, current_date, 1)
  ON CONFLICT (listing_id, day) DO UPDATE SET views = public.listing_counters.views + 1;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.count_listing_view(text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.count_listing_view(text, text, uuid) TO service_role;

-- ------------------------------------------------------------ 7. count_listing_share (whole from 20261117040300_e79b19f…; the rule called)
CREATE OR REPLACE FUNCTION public.count_listing_share(p_public_id text, p_channel text, p_rate_key text, p_viewer uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id   uuid;
  v_gate jsonb;
BEGIN
  IF p_channel IS NULL OR p_channel NOT IN ('telegram', 'whatsapp', 'facebook', 'copy', 'qr') THEN
    RAISE EXCEPTION 'unknown share channel';
  END IF;
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN RETURN false; END IF;
  IF p_rate_key IS NULL OR btrim(p_rate_key) = '' THEN RAISE EXCEPTION 'rate key required'; END IF;
  -- INC-821: held against a DELETE until the insert below; an ad gone first is not found.
  SELECT l.id INTO v_id FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR KEY SHARE;
  IF NOT FOUND THEN RETURN false; END IF;
  v_gate := public.consume_rate_limit('listing_share', p_rate_key || ':' || p_public_id || ':' || p_channel, 1, interval '1 hour');
  IF NOT coalesce((v_gate->>'allowed')::boolean, false) THEN RETURN false; END IF;
  INSERT INTO public.listing_counters (listing_id, day, shares_telegram, shares_whatsapp, shares_facebook, shares_copy, shares_qr)
  VALUES (v_id, current_date,
          (p_channel = 'telegram')::integer, (p_channel = 'whatsapp')::integer, (p_channel = 'facebook')::integer,
          (p_channel = 'copy')::integer, (p_channel = 'qr')::integer)
  ON CONFLICT (listing_id, day) DO UPDATE SET
    shares_telegram = public.listing_counters.shares_telegram + EXCLUDED.shares_telegram,
    shares_whatsapp = public.listing_counters.shares_whatsapp + EXCLUDED.shares_whatsapp,
    shares_facebook = public.listing_counters.shares_facebook + EXCLUDED.shares_facebook,
    shares_copy     = public.listing_counters.shares_copy     + EXCLUDED.shares_copy,
    shares_qr       = public.listing_counters.shares_qr       + EXCLUDED.shares_qr;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.count_listing_share(text, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.count_listing_share(text, text, text, uuid) TO service_role;

-- ------------------------------------------------------------ 8. save_listing (whole from 20261117040400_afb3c69…; the rule called)
CREATE OR REPLACE FUNCTION public.save_listing(p_public_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid   uuid := auth.uid();
  v_id    uuid;
  v_count bigint;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'save');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  -- The public predicate (listings_public_read): a live ad, or a sold one within its 30 days. Anything else is not there.
  -- INC-786: held against a DELETE until the saved row is written; an ad gone first is not there.
  SELECT l.id INTO v_id FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR KEY SHARE;
  IF v_id IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- The owner does not save his own ad (D201 §5: no Save for the owner), so "Saved by N" counts buyers only.
  IF EXISTS (SELECT 1 FROM public.listings l WHERE l.id = v_id AND l.seller_id = v_uid) THEN
    PERFORM public.door_refuse('ownListing');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.saved_listings s WHERE s.user_id = v_uid AND s.listing_id = v_id) THEN
    -- INC-694 — personal data carries the saver's home country (Knowledge E3), from user_directory.
    INSERT INTO public.saved_listings (user_id, listing_id, home_country_code)
    VALUES (v_uid, v_id, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid))
    ON CONFLICT DO NOTHING;
  END IF;
  SELECT count(*) INTO v_count FROM public.saved_listings s WHERE s.listing_id = v_id;
  RETURN jsonb_build_object('ok', true, 'saved', true, 'count', v_count);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('save_listing', 'save', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.save_listing(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_listing(text) TO authenticated, service_role;

-- ------------------------------------------------------------ 9. report_listing (whole from 20261117040500_b9545ea…; the rule called)
CREATE OR REPLACE FUNCTION public.report_listing(p_public_id text, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid    uuid := auth.uid();
  v_id     uuid;
  v_seller uuid;
  v_note   text;
  v_home   character(2);
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'report');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  IF p_reason IS NULL OR p_reason NOT IN ('spam', 'scam', 'prohibited', 'wrongCategory', 'duplicate', 'alreadySold', 'under18', 'copyright', 'other') THEN
    PERFORM public.door_refuse('badReason');
  END IF;
  v_note := nullif(btrim(coalesce(p_note, '')), '');
  IF v_note IS NOT NULL AND char_length(v_note) > 500 THEN
    PERFORM public.door_refuse('noteTooLong');
  END IF;
  -- The public predicate (listings_public_read): a live ad, or a sold one within its 30 days.
  -- INC-786: held against a DELETE until the report is written; an ad gone first is not there.
  SELECT l.id, l.seller_id INTO v_id, v_seller FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR KEY SHARE;
  IF v_id IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF EXISTS (SELECT 1 FROM public.listing_reports r
              WHERE r.listing_id = v_id AND r.reporter_id = v_uid AND r.status = 'open') THEN
    PERFORM public.door_refuse('alreadyReported');
  END IF;
  SELECT d.home_country_code INTO v_home FROM public.user_directory d WHERE d.user_id = v_uid;
  INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note)
  VALUES (v_id, v_uid, v_home, p_reason, v_note);
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('report_listing', 'report', SQLERRM);
END $$;
REVOKE ALL ON FUNCTION public.report_listing(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_listing(text, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ the census AFTER the change: the same scratch rows, the same calls, the same answers
DO $census$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c3a-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_alias   text := 'e2e_mig_c3a_' || substr(v_hex, 1, 10);
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_o       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_id      uuid;
  v_pub     text;
  v_ids     jsonb := '{}'::jsonb;
  v_pubs    jsonb := '{}'::jsonb;
  v_lab     jsonb := '{}'::jsonb;
  v_stats   text[] := ARRAY['active','sold-new','sold-old','reduced','held','draft','screening','rejected','expired','removed','closed','paused'];
  v_status  text;
  v_sig     text := '';
  v_msg     text;
  v_old     text;
  v_ans     jsonb;
  v_n       integer;
  v_rows    bigint;
  v_who     text;
  v_nil     uuid := repeat('0', 32)::uuid;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (after): the scratch code % already exists', v_code;
    END IF;
    -- a scratch market through seedCountry's SQL form (C2b file 6's census)
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c3a census (after): the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_o, v_tag || '-o@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    UPDATE public.profiles SET seller_alias = v_alias
     WHERE user_id = v_o AND user_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (after): the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels)
    VALUES (v_code, 100, v_r0, false);

    -- one ad per status (the sold ad twice: inside and past its shown days), each with a place
    FOREACH v_status IN ARRAY v_stats LOOP
      v_id := gen_random_uuid();
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, expires_at, sold_at, price_mode, price_amount, price_currency)
      VALUES (v_id, v_o, v_cat, v_city, v_tag || ' ' || v_status, 'scratch description for the census', v_code,
              CASE WHEN v_status LIKE 'sold-%' THEN 'sold' ELSE v_status END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('active', 'reduced') THEN now() + interval '10 days' ELSE NULL END,
              CASE WHEN v_status = 'sold-new' THEN now()
                   WHEN v_status = 'sold-old' THEN now() - make_interval(days => public.sold_visible_days() + 1)
                   ELSE NULL END,
              'fixed', 100, v_cur)
      RETURNING public_id INTO v_pub;
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      v_ids := v_ids || jsonb_build_object(v_status, v_id);
      v_pubs := v_pubs || jsonb_build_object(v_status, v_pub);
      v_lab := v_lab || jsonb_build_object(v_id::text, v_status);
    END LOOP;

    -- 1. the feed index's writer and its check, per ad: the rows written and the check's whole answer
    FOREACH v_status IN ARRAY v_stats LOOP
      v_id := (v_ids ->> v_status)::uuid;
      v_n := public.feed_index_refresh(v_id);
      SELECT count(*) INTO v_rows FROM public.feed_index f WHERE f.listing_id = v_id;
      v_sig := v_sig || 'refresh ' || v_status || ': ' || v_n || ' written, ' || v_rows || E' rows\n';
      v_sig := v_sig || 'check ' || v_status || ': ' || public.feed_index_check(v_id)::text || E'\n';
    END LOOP;

    -- 2. the page readers: the cards each caller reads, by label, sorted
    FOREACH v_who IN ARRAY ARRAY['anon', 'member'] LOOP
      IF v_who = 'anon' THEN PERFORM set_config('request.jwt.claims', '{}', true);
      ELSE PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
      END IF;
      v_ans := public.feed_page(v_cat, v_city, NULL, 50);
      v_sig := v_sig || v_who || ' feed: '
        || coalesce((SELECT string_agg(v_lab ->> (c ->> 'id'), ',' ORDER BY v_lab ->> (c ->> 'id'))
                       FROM jsonb_array_elements(v_ans -> 'cards') c), '-') || E'\n';
      v_ans := public.seller_feed_page(v_alias, NULL, 50);
      v_sig := v_sig || v_who || ' seller: '
        || coalesce((SELECT string_agg(v_lab ->> (c ->> 'id'), ',' ORDER BY v_lab ->> (c ->> 'id'))
                       FROM jsonb_array_elements(v_ans -> 'cards') c), '-') || ' of ' || (v_ans -> 'seller' ->> 'alias' = v_alias) || E'\n';
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- 3. the counters (service-only bodies, no caller): per ad, the first call, the repeat in the same hour,
    --    and the owner's own view
    FOREACH v_status IN ARRAY v_stats LOOP
      v_pub := v_pubs ->> v_status;
      v_sig := v_sig || 'view ' || v_status || ': '
        || public.count_listing_view(v_pub, v_tag || v_status, NULL) || ' '
        || public.count_listing_view(v_pub, v_tag || v_status, NULL) || ' '
        || public.count_listing_view(v_pub, v_tag || v_status || 'o', v_o) || E'\n';
      v_sig := v_sig || 'share ' || v_status || ': '
        || public.count_listing_share(v_pub, 'copy', v_tag || v_status, NULL) || ' '
        || public.count_listing_share(v_pub, 'copy', v_tag || v_status, NULL) || E'\n';
      SELECT coalesce(sum(c.views), 0) || '/' || coalesce(sum(c.shares_copy), 0) INTO v_msg
        FROM public.listing_counters c WHERE c.listing_id = (v_ids ->> v_status)::uuid;
      v_sig := v_sig || 'counters ' || v_status || ': ' || v_msg || E'\n';
    END LOOP;

    -- 4. the member's doors: save and report each ad, the owner's own save, a second report
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
    FOREACH v_status IN ARRAY v_stats LOOP
      v_pub := v_pubs ->> v_status;
      v_sig := v_sig || 'save ' || v_status || ': ' || public.save_listing(v_pub)::text || E'\n';
      v_sig := v_sig || 'report ' || v_status || ': ' || public.report_listing(v_pub, 'spam', NULL)::text || E'\n';
    END LOOP;
    v_sig := v_sig || 'report again: ' || public.report_listing(v_pubs ->> 'active', 'spam', NULL)::text || E'\n';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated')::text, true);
    v_sig := v_sig || 'save own: ' || public.save_listing(v_pubs ->> 'active')::text || E'\n';
    v_sig := v_sig || 'report own: ' || public.report_listing(v_pubs ->> 'active', 'spam', NULL)::text || E'\n';

    -- 5. the member's saved list: every ad saved (the doors saved the visible ones), each card by label and its flag
    INSERT INTO public.saved_listings (user_id, listing_id, home_country_code)
    SELECT v_m, (e.value)::uuid, v_code FROM jsonb_each_text(v_ids) e
    ON CONFLICT DO NOTHING;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
    v_ans := public.my_saved_listings(NULL, 50);
    v_sig := v_sig || 'saved: '
      || coalesce((SELECT string_agg((v_lab ->> (c ->> 'id')) || '=' || (c ->> 'available'), ',' ORDER BY v_lab ->> (c ->> 'id'))
                     FROM jsonb_array_elements(v_ans -> 'cards') c), '-') || E'\n';
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the answers equal the census BEFORE the change, and the set answered is the rule's
    v_old := current_setting('c3a.census_before', true);
    IF v_old IS NULL OR v_old = '' THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (after): the census before the change was not kept';
    END IF;
    -- the scratch rows' labels are the same on both sides; the random parts (tag, alias, ids) never enter the signature
    IF v_sig IS DISTINCT FROM v_old THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (after): an answer changed. before: % after: %', v_old, v_sig;
    END IF;
    IF position(E'anon feed: active,sold-new\n' IN v_sig) = 0
       OR position(E'member feed: active,sold-new\n' IN v_sig) = 0
       OR position(E'anon seller: active,sold-new of true\n' IN v_sig) = 0
       OR position(E'view active: true false false\n' IN v_sig) = 0
       OR position(E'view sold-new: true false false\n' IN v_sig) = 0
       OR position(E'view sold-old: false false false\n' IN v_sig) = 0
       OR position(E'view held: false false false\n' IN v_sig) = 0
       OR position(E'share active: true false\n' IN v_sig) = 0
       OR position(E'share sold-old: false false\n' IN v_sig) = 0
       OR position(E'refresh sold-old: 0 written, 0 rows\n' IN v_sig) = 0
       OR position('save active: {"ok": true' IN v_sig) = 0
       OR position('report active: {"ok": true}' IN v_sig) = 0
       OR position('report again: {"ok": false' IN v_sig) = 0
       OR position('save held: {"ok": false' IN v_sig) = 0
       OR position('report sold-old: {"ok": false' IN v_sig) = 0
       OR position('save own: {"ok": false' IN v_sig) = 0
       OR position('active=true' IN v_sig) = 0
       OR position('sold-new=true' IN v_sig) = 0
       OR position('sold-old=false' IN v_sig) = 0
       OR position('held=false' IN v_sig) = 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c3a census (after): the set answered is not the rule''s: %', v_sig;
    END IF;

    -- the three list readers' statements: the rule written out (what the bodies held) and the rule called (what they hold)
    PERFORM set_config('enable_seqscan', 'off', true);
    DECLARE
      v_kind  text;
      v_was   text;
      v_now   text;
      v_line  text;
      v_inits integer;
    BEGIN
      FOREACH v_kind IN ARRAY ARRAY['feed', 'seller', 'saved'] LOOP
        v_was := '';
        v_now := '';
        FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) ' || CASE v_kind
            WHEN 'feed' THEN 'SELECT f.listing_id, l.public_id FROM public.feed_index f JOIN public.listings l ON l.id = f.listing_id AND (l.status = ''active'' OR (l.status = ''sold'' AND l.sold_at > (SELECT public.sold_cutoff()))) LEFT JOIN public.locations loc ON loc.id = l.location_id WHERE f.category_key = ''' || v_cat || ''' AND f.place_key = ''' || v_city || ''' ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC LIMIT 20'
            WHEN 'seller' THEN 'SELECT f.listing_id, l.public_id FROM public.listings l JOIN public.feed_index f ON f.listing_id = l.id AND f.category_key = ''' || v_nil || ''' AND f.place_key = ''' || v_nil || ''' LEFT JOIN public.locations loc ON loc.id = l.location_id WHERE l.seller_id = ''' || v_o || ''' AND (l.status = ''active'' OR (l.status = ''sold'' AND l.sold_at > (SELECT public.sold_cutoff()))) ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC LIMIT 20'
            ELSE 'SELECT s.created_at, s.listing_id, (l.status = ''active'' OR (l.status = ''sold'' AND l.sold_at > (SELECT public.sold_cutoff()))) AS available FROM public.saved_listings s JOIN public.listings l ON l.id = s.listing_id LEFT JOIN public.locations loc ON loc.id = l.location_id LEFT JOIN public.feed_index f ON f.listing_id = l.id AND f.category_key = ''' || v_nil || ''' AND f.place_key = ''' || v_nil || ''' WHERE s.user_id = ''' || v_m || ''' ORDER BY s.created_at DESC, s.listing_id DESC LIMIT 21' END LOOP
          v_was := v_was || v_line || E'\n';
        END LOOP;
        FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) ' || CASE v_kind
            WHEN 'feed' THEN 'SELECT f.listing_id, l.public_id FROM public.feed_index f JOIN public.listings l ON l.id = f.listing_id AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) LEFT JOIN public.locations loc ON loc.id = l.location_id WHERE f.category_key = ''' || v_cat || ''' AND f.place_key = ''' || v_city || ''' ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC LIMIT 20'
            WHEN 'seller' THEN 'SELECT f.listing_id, l.public_id FROM public.listings l JOIN public.feed_index f ON f.listing_id = l.id AND f.category_key = ''' || v_nil || ''' AND f.place_key = ''' || v_nil || ''' LEFT JOIN public.locations loc ON loc.id = l.location_id WHERE l.seller_id = ''' || v_o || ''' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC LIMIT 20'
            ELSE 'SELECT s.created_at, s.listing_id, public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) AS available FROM public.saved_listings s JOIN public.listings l ON l.id = s.listing_id LEFT JOIN public.locations loc ON loc.id = l.location_id LEFT JOIN public.feed_index f ON f.listing_id = l.id AND f.category_key = ''' || v_nil || ''' AND f.place_key = ''' || v_nil || ''' WHERE s.user_id = ''' || v_m || ''' ORDER BY s.created_at DESC, s.listing_id DESC LIMIT 21' END LOOP
          v_now := v_now || v_line || E'\n';
        END LOOP;
        SELECT count(DISTINCT t.m[1]) INTO v_inits FROM regexp_matches(v_now, 'InitPlan ([0-9]+)', 'g') AS t(m);
        IF v_was IS DISTINCT FROM v_now THEN
          RAISE EXCEPTION 'cursor-bundle-c3a plan (%): the plan changed. written out: % called: %', v_kind, v_was, v_now;
        END IF;
        IF v_inits <> 1 OR v_now !~ 'Index' OR position('listing_is_public' IN v_now) > 0 OR position('sold_cutoff' IN v_now) > 0 THEN
          RAISE EXCEPTION 'cursor-bundle-c3a plan (%): not one InitPlan with an index, the rule inlined: %', v_kind, v_now;
        END IF;
        RAISE NOTICE 'cursor-bundle-c3a plan (%), the rule called, equal to the rule written out: %', v_kind, replace(v_now, E'\n', ' | ');
      END LOOP;
    END;
    PERFORM set_config('enable_seqscan', 'on', true);

    RAISE EXCEPTION 'c3a-census:%', v_sig;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c3a-census%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('c3a.census_after', substr(v_msg, 12), false);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c3a census (after): the rollback left the scratch market';
  END IF;
END
$census$;

-- ------------------------------------------------------------ PROOFS (bodies, headers, grants)
DO $proof$
DECLARE
  v_fn    text;
  v_want  text;
  v_name  text;
  v_src   text;
  v_was   text;
  v_now   text;
BEGIN
  FOR v_fn, v_want, v_name IN VALUES
    ('public.feed_index_refresh(uuid)', 'b70f0e8364240efc2df88efada7f7386', 'feed_index_refresh'),
    ('public.feed_index_check(uuid)', '083810e97630d5fa4e23253f1c1fac1f', 'feed_index_check'),
    ('public.feed_page(uuid,uuid,jsonb,integer)', '85759c34c4800fea984a01a67a7e15ce', 'feed_page'),
    ('public.seller_feed_page(text,jsonb,integer)', 'e08eb59e81bdc6f767f52721666ef493', 'seller_feed_page'),
    ('public.my_saved_listings(jsonb,integer)', '5f5b0cf06f7c15bd1b45914f742e9461', 'my_saved_listings'),
    ('public.count_listing_view(text,text,uuid)', '16b602e88df44ef64ab349701328d17c', 'count_listing_view'),
    ('public.count_listing_share(text,text,text,uuid)', 'd3feae5bec40a941e42f55dc772431e7', 'count_listing_share'),
    ('public.save_listing(text)', 'fb509af15364eca60fd33790c9842b5b', 'save_listing'),
    ('public.report_listing(text,text,text)', 'ea80f5424bf8a6fb511723ece53f54bb', 'report_listing')
  LOOP
    SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    -- (a) the body is the one this file names, and it calls the rule once
    IF md5(v_src) IS DISTINCT FROM v_want
       OR (length(v_src) - length(replace(v_src, 'public.listing_is_public(', ''))) / length('public.listing_is_public(') <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c3a proof (a): % is not the body this file names, or does not call the rule once', v_fn;
    END IF;
    -- (b) its header and ACL are what they were before the change
    v_was := current_setting('c3a.shape_' || v_name, true);
    SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prolang, p.prosecdef,
              p.provolatile, p.proisstrict, p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
              coalesce(p.proacl::text, '')) INTO v_now FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_was IS NULL OR v_now IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c3a proof (b): the header or ACL of % changed. before: % after: %', v_fn, v_was, v_now;
    END IF;
    -- (c) no browser role gained or lost an execute right the closers do not state
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a proof (c): % is executable by PUBLIC', v_fn;
    END IF;
  END LOOP;
  IF has_function_privilege('anon', 'public.feed_index_refresh(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.feed_index_refresh(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.feed_index_check(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.feed_index_check(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.count_listing_view(text,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.count_listing_view(text,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.count_listing_share(text,text,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.count_listing_share(text,text,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.my_saved_listings(jsonb,integer)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.save_listing(text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.report_listing(text,text,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.my_saved_listings(jsonb,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.save_listing(text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.report_listing(text,text,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.feed_page(uuid,uuid,jsonb,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.seller_feed_page(text,jsonb,integer)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c3a proof (c): a browser role holds or lacks an execute right its closers do not state';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261130070000') ON CONFLICT DO NOTHING;
