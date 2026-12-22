-- e2e-areas: feed, my-listings, posting
-- cursor-s5-a part A-2: the answers table follows its ads (brief contract 4; ruling 1 decisions 1 and 2).
--   1. Every caller of feed_index_refresh calls listing_find_refresh.
--   2. A price or answer edit that leaves the six feed columns is refreshed by a row trigger on listings; a photo
--      change by three statement triggers on listing_photos.
-- Every redeclared body is its newest declaration with the named change alone (md5 before and after).
-- Chained after the mark 20261222170300; its own mark is the last line. Proofs on scratch rows only, under a
-- sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_bodies text[][] := ARRAY[
    ['feed_index_on_listing_insert', '43184f599e49db90f191e23adf41d446'],
    ['feed_index_on_listing_update', 'f3c47c62acda88445645717aea936dcb'],
    ['feed_index_on_place_insert', 'aab693ca9b6d19ef06b26a2beccbb8f5'],
    ['feed_index_on_place_delete', 'bb05d9c33d602370c474e5adca5cd91f'],
    ['feed_index_on_place_update', '5eb21471d7de19099ff694eac03acdba'],
    ['feed_reindex_sweep', '24e5f47b90fa917d0b10b0c9b04b7374']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222170300') THEN
    RAISE EXCEPTION 'cursor-s5-a file 5: the mark 20261222170300 (file 4) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222170400') THEN
    RAISE EXCEPTION 'cursor-s5-a file 5: a mark at or past 20261222170400 is already recorded';
  END IF;
  IF to_regprocedure('public.listing_facets_on_edit()') IS NOT NULL
     OR to_regprocedure('public.listing_facets_on_photo_insert()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-a file 5: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_bodies, 1) LOOP
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = v_bodies[i][1]
           AND md5(replace(p.prosrc, chr(13), '')) = v_bodies[i][2]) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 5: the live % is not the body this file redeclares', v_bodies[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the callers of the feed's writer
CREATE OR REPLACE FUNCTION public.feed_index_on_listing_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
BEGIN
  -- Bundle 16 turn 3c (D175 1) — a sold ad too: the refresh decides whether it is shown.
  PERFORM public.listing_find_refresh(n.id) FROM new_rows n WHERE n.status IN ('active', 'sold');
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_on_listing_insert() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.feed_index_on_listing_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
BEGIN
  PERFORM public.listing_find_refresh(n.id)
     FROM new_rows n
     JOIN old_rows o ON o.id = n.id
    -- Bundle 16 turn 3c (D175 1) — a sold ad too: a sale, a relist or a deletion rewrites its rows.
    WHERE (o.status IN ('active', 'sold') OR n.status IN ('active', 'sold'))
      AND (o.status, o.published_at, o.category_id, o.location_id, o.tier, o.sold_at)
          IS DISTINCT FROM (n.status, n.published_at, n.category_id, n.location_id, n.tier, n.sold_at);
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_on_listing_update() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.feed_index_on_place_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
BEGIN
  PERFORM public.listing_find_refresh(x.listing_id)
     FROM (SELECT DISTINCT n.listing_id FROM new_rows n) x
     JOIN public.listings l ON l.id = x.listing_id
    WHERE l.status = 'active';
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_on_place_insert() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.feed_index_on_place_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
BEGIN
  PERFORM public.listing_find_refresh(x.listing_id)
     FROM (SELECT DISTINCT o.listing_id FROM old_rows o) x
     JOIN public.listings l ON l.id = x.listing_id
    WHERE l.status = 'active';
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_on_place_delete() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.feed_index_on_place_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
BEGIN
  PERFORM public.listing_find_refresh(x.listing_id)
     FROM (SELECT n.listing_id FROM new_rows n UNION SELECT o.listing_id FROM old_rows o) x
     JOIN public.listings l ON l.id = x.listing_id
    WHERE l.status = 'active';
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_on_place_update() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.feed_reindex_sweep(p_limit integer DEFAULT 500)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_ids  uuid[];
  v_id   uuid;
  v_left integer;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 THEN
    RAISE EXCEPTION 'feed_reindex_sweep: the limit must be a positive number';
  END IF;
  v_ids := ARRAY(
    SELECT q.listing_id
      FROM public.feed_reindex_queue q
     ORDER BY q.queued_at, q.listing_id
     LIMIT p_limit
       FOR UPDATE SKIP LOCKED);
  FOREACH v_id IN ARRAY v_ids LOOP
    PERFORM public.listing_find_refresh(v_id);
  END LOOP;
  DELETE FROM public.feed_reindex_queue WHERE listing_id = ANY (v_ids);
  PERFORM pg_advisory_xact_lock(hashtext('public.feed_reindex_queue'));
  SELECT count(*) INTO v_left FROM public.feed_reindex_queue;
  INSERT INTO public.feed_reindex_runs (refreshed, remaining) VALUES (cardinality(v_ids), v_left);
  DELETE FROM public.feed_reindex_runs WHERE ran_at < now() - interval '14 days';
  IF v_left = 0 AND EXISTS (SELECT 1 FROM cron.job j WHERE j.jobname = 'feed-reindex-drain') THEN
    PERFORM cron.unschedule('feed-reindex-drain');
  END IF;
  RETURN cardinality(v_ids);
END $fn$;
REVOKE ALL ON FUNCTION public.feed_reindex_sweep(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_reindex_sweep(integer) TO service_role;

-- ------------------------------------------------------------ 2. edits and photos
CREATE FUNCTION public.listing_facets_on_edit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  -- a price the feed's comparison reads rewrites the feed rows too; an answer or period rewrites the answers alone
  IF (OLD.price_mode, OLD.price_amount, OLD.price_currency) IS DISTINCT FROM (NEW.price_mode, NEW.price_amount, NEW.price_currency) THEN
    PERFORM public.listing_find_refresh(NEW.id);
  ELSE
    PERFORM public.listing_facets_refresh(NEW.id);
  END IF;
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.listing_facets_on_edit() FROM PUBLIC, anon, authenticated;
-- the feed trigger owns a change of the six feed columns; this one the columns the answers or the comparison price
-- read when those six are unchanged
CREATE TRIGGER listing_facets_on_edit
  AFTER UPDATE OF attributes, price_amount, price_currency, price_mode, price_period ON public.listings
  FOR EACH ROW
  WHEN ((OLD.status, OLD.published_at, OLD.category_id, OLD.location_id, OLD.tier, OLD.sold_at)
          IS NOT DISTINCT FROM (NEW.status, NEW.published_at, NEW.category_id, NEW.location_id, NEW.tier, NEW.sold_at)
        AND (OLD.attributes, OLD.price_amount, OLD.price_currency, OLD.price_mode, OLD.price_period)
          IS DISTINCT FROM (NEW.attributes, NEW.price_amount, NEW.price_currency, NEW.price_mode, NEW.price_period))
  EXECUTE FUNCTION public.listing_facets_on_edit();

CREATE FUNCTION public.listing_facets_on_photo_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  PERFORM public.listing_facets_refresh(x.listing_id) FROM (SELECT DISTINCT n.listing_id FROM new_rows n) x;
  RETURN NULL;
END $fn$;
CREATE FUNCTION public.listing_facets_on_photo_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  -- only a change of what makes a photo shown, or of its ad
  PERFORM public.listing_facets_refresh(x.listing_id)
     FROM (SELECT unnest(ARRAY[o.listing_id, n.listing_id]) AS listing_id
             FROM old_rows o
             JOIN new_rows n ON n.id = o.id
            WHERE (o.listing_id, o.exif_stripped, o.unscreened) IS DISTINCT FROM (n.listing_id, n.exif_stripped, n.unscreened)
            GROUP BY 1) x;
  RETURN NULL;
END $fn$;
CREATE FUNCTION public.listing_facets_on_photo_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  PERFORM public.listing_facets_refresh(x.listing_id) FROM (SELECT DISTINCT o.listing_id FROM old_rows o) x;
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.listing_facets_on_photo_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.listing_facets_on_photo_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.listing_facets_on_photo_delete() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER listing_facets_on_photo_insert
  AFTER INSERT ON public.listing_photos
  REFERENCING NEW TABLE AS new_rows
  FOR EACH STATEMENT EXECUTE FUNCTION public.listing_facets_on_photo_insert();
CREATE TRIGGER listing_facets_on_photo_update
  AFTER UPDATE ON public.listing_photos
  REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
  FOR EACH STATEMENT EXECUTE FUNCTION public.listing_facets_on_photo_update();
CREATE TRIGGER listing_facets_on_photo_delete
  AFTER DELETE ON public.listing_photos
  REFERENCING OLD TABLE AS old_rows
  FOR EACH STATEMENT EXECUTE FUNCTION public.listing_facets_on_photo_delete();

-- >>> BEGIN PROOF cursor-s5-a-file-5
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
    ['feed_index_on_listing_insert', '97512a6dd1cfe15a2058cd2b87544e08'],
    ['feed_index_on_listing_update', '61c2a548fe78f067dc1fd5d4723c6fe1'],
    ['feed_index_on_place_insert', '6e2816ec1fdc9b91d8c68c0e0e3840ab'],
    ['feed_index_on_place_delete', 'c3569cb3aff4f5ab91ee80a12a9515af'],
    ['feed_index_on_place_update', 'f432245eac16d2be853c17230275f3dd'],
    ['feed_reindex_sweep', '13b852477820c9550f2250a130ea7d11']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = v_cases[i][1] AND p.prosecdef
           AND md5(replace(p.prosrc, chr(13), '')) = v_cases[i][2]) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (a): the body of % differs', v_cases[i][1];
    END IF;
  END LOOP;
  FOR v_fn IN
    SELECT p.oid::regprocedure::text FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname IN ('listing_facets_on_edit', 'listing_facets_on_photo_insert', 'listing_facets_on_photo_update', 'listing_facets_on_photo_delete', 'feed_reindex_sweep')
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (a): % is open to a browser role', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5a5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_many_' || v_tail, 'e2e_mig_flag_' || v_tail,
                    'e2e_mig_size_' || v_tail, 'e2e_mig_other_' || v_tail, 'e2e_mig_plain_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 5 proof: the scratch market has no anchor'; END IF;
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

    -- (b) each kind writes its rows, "other" and the unfiltered one none; the price at the applied rate
    SELECT coalesce(string_agg(DISTINCT f.cmp_price::text, '+'), '-') INTO v_feed FROM public.feed_index f WHERE f.listing_id = v_ad;
    SELECT string_agg(x.k || '=' || x.v, ',' ORDER BY x.k COLLATE "C", x.v COLLATE "C") INTO v_got FROM (
      SELECT coalesce(array_position(v_keys, f.facet)::text, f.facet) AS k, coalesce(f.num_value::text, f.text_value) AS v
        FROM public.listing_facets f WHERE f.listing_id = v_ad) x;
    IF v_got IS DISTINCT FROM '$period=month,$price=10.0000,1=a,2=a,2=b,3=yes,4=42.5' OR v_feed IS DISTINCT FROM '10.0000' THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (b): the live ad''s rows are %, its price %', v_got, v_feed;
    END IF;
    -- (c) a draft, a removed and a screening ad hold none; a second active ad holds them until its seller hides it
    IF EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id IN (v_draft, v_gone, v_scr))
       OR NOT EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id = v_hid) THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (c): the hidden ads hold rows, or the second live ad none';
    END IF;
    INSERT INTO public.seller_tools (user_id, away_until, away_text, away_hides, home_country_code)
    VALUES (v_hider, now() + interval '1 day', v_tag, true, v_code);
    PERFORM public.listing_find_refresh(v_hid);
    IF EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id = v_hid) THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (c): a hidden seller''s ad holds rows';
    END IF;

    -- (d) an answer edit alone rewrites the rows and leaves the feed rows as they were
    SELECT string_agg(f.ctid::text, ',' ORDER BY f.ctid) INTO v_feed FROM public.feed_index f WHERE f.listing_id = v_ad;
    UPDATE public.listings SET attributes = attributes || jsonb_build_object(v_keys[1], 'b') WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    SELECT string_agg(f.ctid::text, ',' ORDER BY f.ctid) INTO v_got FROM public.feed_index f WHERE f.listing_id = v_ad;
    IF NOT EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id = v_ad AND f.facet = v_keys[1] AND f.text_value = 'b')
       OR v_got IS DISTINCT FROM v_feed THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (d): an answer edit left the rows, or rewrote the feed';
    END IF;
    -- (e) a price edit alone rewrites the feed's comparison price and the price row
    UPDATE public.listings SET price_amount = 3200 WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    SELECT coalesce(string_agg(DISTINCT f.cmp_price::text, '+'), '-') INTO v_feed FROM public.feed_index f WHERE f.listing_id = v_ad;
    IF v_feed IS DISTINCT FROM '20.0000'
       OR NOT EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id = v_ad AND f.facet = '$price' AND f.num_value = 20) THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (e): a price edit left the price %', v_feed;
    END IF;
    -- (f) a photo held, then released, then deleted
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
    VALUES (v_photo, v_ad, 'e2e-mig-s5a5/' || v_photo::text,
            jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_photo::text || '/card.webp')),
            1, true, true);
    v_got := (SELECT count(*) FROM public.listing_facets f WHERE f.listing_id = v_ad AND f.facet = '$photo')::text;
    UPDATE public.listing_photos SET unscreened = false WHERE id = v_photo AND listing_id = v_ad AND storage_path LIKE 'e2e-mig-%';
    v_got := v_got || (SELECT count(*) FROM public.listing_facets f WHERE f.listing_id = v_ad AND f.facet = '$photo')::text;
    DELETE FROM public.listing_photos WHERE id = v_photo AND storage_path LIKE 'e2e-mig-%';
    v_got := v_got || (SELECT count(*) FROM public.listing_facets f WHERE f.listing_id = v_ad AND f.facet = '$photo')::text;
    IF v_got IS DISTINCT FROM '010' THEN
      RAISE EXCEPTION 'cursor-s5-a file 5 proof (f): the photo row went %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a5-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id IN (v_ad, v_hid))
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a5-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-5

INSERT INTO public.migration_marks (version) VALUES ('20261222170400') ON CONFLICT DO NOTHING;
