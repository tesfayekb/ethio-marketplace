-- e2e-areas: feed

-- Cursor bundle C3a, Part A's one further file (ruling 1 item 2; INC-1408). feed_index_check_sweep() still wrote the visible-ad rule's
-- sold half in reverse (a sold ad past its window: l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))),
-- which CF-FK-INDEX-3 did not see. It is redeclared WHOLE from its last declaration (20261019223105_fee22f72..., its line 141; live md5
-- e7d7b2326601a94bb114cd027d47d783 on both databases), byte for byte but for ONE line:
--   WHERE l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))
-- becomes
--   WHERE l.status = 'sold' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) IS NOT TRUE
-- The same rows: for a sold ad the rule answers sold_at > cut-off, so IS NOT TRUE keeps both the ad past its window and a NULL sold_at.
-- Header, volatility, SECURITY DEFINER, search_path and the REVOKE / GRANT are restated as the last declaration closed them.
-- Proofs: the live md5 before; the header and ACL before and after, equal; the new body's md5 and its one line; and, on scratch rows
-- (rolled back), the set the sweep's statement selects with the old text and with the new text, equal, and equal to the sold ads past
-- the window and the sold ad with no sold_at (never the sold ad inside it, never an active ad).

DO $pre$
DECLARE
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261130070000') THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep: the mark 20261130070000 (cursor-bundle-c3a, part A) must be applied first';
  END IF;
  IF to_regprocedure('public.listing_is_public(text,timestamptz,timestamptz)') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep: the three-argument listing_is_public is missing';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = to_regprocedure('public.feed_index_check_sweep()');
  IF v_md5 IS DISTINCT FROM 'e7d7b2326601a94bb114cd027d47d783' THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep: the live feed_index_check_sweep is not its last declaration''s body (%)', v_md5;
  END IF;
END $pre$;

DO $shape$
BEGIN
  PERFORM set_config('c3a.shape_sweep',
    (SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prolang, p.prosecdef,
            p.provolatile, p.proisstrict, p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
            coalesce(p.proacl::text, '')) FROM pg_proc p WHERE p.oid = 'public.feed_index_check_sweep()'::regprocedure), false);
END $shape$;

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
BEGIN
  -- Bundle 16 turn 3c (D175 1) — a sold ad whose 30 days are over leaves the feed: its rows go (feed_page already
  -- reads only the ads it shows).
  FOR v_id IN
    SELECT DISTINCT f.listing_id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE l.status = 'sold' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) IS NOT TRUE
  LOOP
    PERFORM public.feed_index_refresh(v_id);
    v_gone := v_gone + 1;
  END LOOP;
  v_result := public.feed_index_check(NULL)
              || jsonb_build_object('queued', (SELECT count(*) FROM public.feed_reindex_queue),
                                    'sold_left_feed', v_gone);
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

DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c3a-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_alias   text := 'e2e_mig_c3a_' || substr(v_hex, 1, 10);
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_o       uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_id      uuid;
  v_ids     jsonb := '{}'::jsonb;
  v_lab     jsonb := '{}'::jsonb;
  v_stats   text[] := ARRAY['active','sold-in','sold-out','sold-null'];
  v_status  text;
  v_src     text;
  v_was     text;
  v_now     text;
  v_msg     text;
  v_rows    bigint;
  v_set_old text;
  v_set_new text;
  v_all     uuid[];
BEGIN
  -- (a) the body is the one this file names, and it holds the rule's call once and the old line never
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.feed_index_check_sweep()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'a0bc8809aa25ff0b71bbded89e29c15f'
     OR (length(v_src) - length(replace(v_src, 'public.listing_is_public(', ''))) / length('public.listing_is_public(') <> 1
     OR position('l.sold_at <= (SELECT public.sold_cutoff())' IN v_src) > 0 THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (a): feed_index_check_sweep is not the body this file names';
  END IF;
  -- (b) its header and ACL are what they were before the change
  v_was := current_setting('c3a.shape_sweep', true);
  SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prolang, p.prosecdef,
            p.provolatile, p.proisstrict, p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
            coalesce(p.proacl::text, '')) INTO v_now FROM pg_proc p WHERE p.oid = 'public.feed_index_check_sweep()'::regprocedure;
  IF v_was IS NULL OR v_now IS DISTINCT FROM v_was THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (b): the header or ACL changed. before: % after: %', v_was, v_now;
  END IF;
  IF has_function_privilege('anon', 'public.feed_index_check_sweep()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.feed_index_check_sweep()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.feed_index_check_sweep()'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (b): a browser role holds or the service role lacks the execute right';
  END IF;
  -- (c) the set the sweep's statement selects, with the old text and with the new text, on scratch rows (rolled back)
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_o, v_tag || '-o@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    UPDATE public.profiles SET seller_alias = v_alias
     WHERE user_id = v_o AND user_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels)
    VALUES (v_code, 100, v_r0, false);

    -- an active ad and three sold ads (each is written sold inside its window, so the index holds its rows; then two move out)
    FOREACH v_status IN ARRAY v_stats LOOP
      v_id := gen_random_uuid();
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, expires_at, sold_at, price_mode, price_amount, price_currency)
      VALUES (v_id, v_o, v_cat, v_city, v_tag || ' ' || v_status, 'scratch description for the sweep proof', v_code,
              CASE WHEN v_status = 'active' THEN 'active' ELSE 'sold' END, now(), now(),
              CASE WHEN v_status = 'active' THEN now() + interval '10 days' ELSE NULL END,
              CASE WHEN v_status = 'active' THEN NULL ELSE now() END,
              'fixed', 100, v_cur);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      IF public.feed_index_refresh(v_id) < 1 THEN
        RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the scratch ad % has no feed_index row', v_status;
      END IF;
      v_ids := v_ids || jsonb_build_object(v_status, v_id);
      v_lab := v_lab || jsonb_build_object(v_id::text, v_status);
    END LOOP;
    UPDATE public.listings SET sold_at = now() - make_interval(days => public.sold_visible_days() + 1)
     WHERE id = (v_ids ->> 'sold-out')::uuid;
    UPDATE public.listings SET sold_at = NULL WHERE id = (v_ids ->> 'sold-null')::uuid;
    -- the update of a sold ad's sold_at lets the index drop its rows at once; the sweep reads the rows a drop has not reached yet, so the
    -- two moved ads get the sold-in ad's rows again (the state the sweep exists to clear)
    INSERT INTO public.feed_index (category_key, place_key, tier_rank, published_at, listing_id)
    SELECT f.category_key, f.place_key, f.tier_rank, f.published_at, (m.value)::uuid
      FROM public.feed_index f
     CROSS JOIN (SELECT v_ids ->> 'sold-out' AS value UNION ALL SELECT v_ids ->> 'sold-null') m
     WHERE f.listing_id = (v_ids ->> 'sold-in')::uuid
    ON CONFLICT DO NOTHING;
    SELECT array_agg(e.value::uuid) INTO v_all FROM jsonb_each_text(v_ids) e;
    SELECT count(*) INTO v_rows FROM public.feed_index f WHERE f.listing_id = ANY (v_all);
    IF v_rows < 4 THEN
      RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the scratch ads hold % feed_index rows, fewer than one each', v_rows;
    END IF;

    -- the sweep's statement, its old WHERE and its new WHERE, over the scratch ads alone
    SELECT coalesce(string_agg(v_lab ->> s.listing_id::text, ',' ORDER BY v_lab ->> s.listing_id::text), '-') INTO v_set_old
      FROM (SELECT DISTINCT f.listing_id
              FROM public.feed_index f
              JOIN public.listings l ON l.id = f.listing_id
             WHERE l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))
               AND f.listing_id = ANY (v_all)) s;
    SELECT coalesce(string_agg(v_lab ->> s.listing_id::text, ',' ORDER BY v_lab ->> s.listing_id::text), '-') INTO v_set_new
      FROM (SELECT DISTINCT f.listing_id
              FROM public.feed_index f
              JOIN public.listings l ON l.id = f.listing_id
             WHERE l.status = 'sold' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) IS NOT TRUE
               AND f.listing_id = ANY (v_all)) s;
    IF v_set_old IS DISTINCT FROM v_set_new THEN
      RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the set changed. old: % new: %', v_set_old, v_set_new;
    END IF;
    IF v_set_new IS DISTINCT FROM 'sold-null,sold-out' THEN
      RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the set is % (want the sold ad past its window and the one with no sold_at)', v_set_new;
    END IF;
    RAISE EXCEPTION 'c3a-sweep-done';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c3a-sweep-done' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c3a sweep proof (c): the rollback left the scratch market';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261130070100') ON CONFLICT DO NOTHING;
