-- e2e-areas: feed, admin-attributes
-- cursor-s5-a part A-2: the answers table (brief docs/governance/briefs/cursor-s5-a.md contract 4).
--   1. listing_facets (a shown ad's answers a filter reads) and facet_sizes, born closed; feed_index.cmp_price with
--      the newest-first and price indexes.
--   2. listing_facets_expected (the rows an ad owes), listing_facets_refresh (the one writer), listing_find_refresh
--      (feed rows then answers).
--   3. feed_index_refresh writes cmp_price.
--   4. The backfill: every live and sold ad is refreshed in this transaction.
-- Every redeclared body is its newest declaration with the named change alone (md5 before and after).
-- Chained after the mark 20261222170200; its own mark is the last line. Proofs on scratch rows only, under a
-- sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_bodies text[][] := ARRAY[
    ['feed_index_refresh', '20b40a3ee8c25f86df545e93fd270b96']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222170200') THEN
    RAISE EXCEPTION 'cursor-s5-a file 4: the mark 20261222170200 (file 3) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222170300') THEN
    RAISE EXCEPTION 'cursor-s5-a file 4: a mark at or past 20261222170300 is already recorded';
  END IF;
  IF to_regclass('public.listing_facets') IS NOT NULL OR to_regclass('public.facet_sizes') IS NOT NULL
     OR EXISTS (SELECT 1 FROM information_schema.columns c
                 WHERE c.table_schema = 'public' AND c.table_name = 'feed_index' AND c.column_name = 'cmp_price') THEN
    RAISE EXCEPTION 'cursor-s5-a file 4: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_bodies, 1) LOOP
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = v_bodies[i][1]
           AND md5(replace(p.prosrc, chr(13), '')) = v_bodies[i][2]) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 4: the live % is not the body this file redeclares', v_bodies[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the tables and the price column
CREATE TABLE public.listing_facets (
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  facet      text NOT NULL,
  text_value text NOT NULL DEFAULT '',
  num_value  numeric,
  CONSTRAINT listing_facets_pkey PRIMARY KEY (listing_id, facet, text_value)
);
CREATE INDEX listing_facets_text_idx ON public.listing_facets (facet, text_value, listing_id) WHERE num_value IS NULL;
CREATE INDEX listing_facets_num_idx ON public.listing_facets (facet, num_value, listing_id) WHERE num_value IS NOT NULL;

CREATE TABLE public.facet_sizes (
  facet      text NOT NULL,
  text_value text NOT NULL,
  n          integer NOT NULL,
  CONSTRAINT facet_sizes_pkey PRIMARY KEY (facet, text_value)
);

COMMENT ON TABLE public.listing_facets IS 'Cursor stage 5 (contract 4): the answers of a shown ad that a filter reads. Written by listing_facets_refresh alone.';
COMMENT ON TABLE public.facet_sizes IS 'Cursor stage 5 (contract 4): how many ads hold each answer, so a reader starts from the smallest. Written by facet_sizes_rebuild alone.';

REVOKE ALL ON public.listing_facets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.facet_sizes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.listing_facets TO service_role;
GRANT ALL ON public.facet_sizes TO service_role;
ALTER TABLE public.listing_facets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facet_sizes ENABLE ROW LEVEL SECURITY;
CREATE POLICY listing_facets_no_select ON public.listing_facets FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY listing_facets_no_insert ON public.listing_facets FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY listing_facets_no_update ON public.listing_facets FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY listing_facets_no_delete ON public.listing_facets FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY facet_sizes_no_select ON public.facet_sizes FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY facet_sizes_no_insert ON public.facet_sizes FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY facet_sizes_no_update ON public.facet_sizes FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY facet_sizes_no_delete ON public.facet_sizes FOR DELETE TO anon, authenticated USING (false);

ALTER TABLE public.feed_index ADD COLUMN cmp_price numeric;
COMMENT ON COLUMN public.feed_index.cmp_price IS 'Cursor stage 5 (contract 4): find_cmp_price of the ad, the price a list sorts and filters by; NULL when it has none.';
CREATE INDEX feed_index_new_idx ON public.feed_index (category_key, place_key, published_at DESC, listing_id DESC)
  WHERE tier_rank >= 0;
CREATE INDEX feed_index_price_idx ON public.feed_index (category_key, place_key, cmp_price, listing_id)
  WHERE tier_rank >= 0 AND cmp_price IS NOT NULL;

-- ------------------------------------------------------------ 2. the rows an ad owes and their one writer
CREATE FUNCTION public.listing_facets_expected(p_listing_id uuid)
RETURNS TABLE (facet text, text_value text, num_value numeric)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- Only an ad the feed shows owes rows (feed_index_refresh's one visibility rule).
  WITH ad AS (
    SELECT l.id, l.category_id, l.attributes, l.price_mode, l.price_amount, l.price_currency, l.price_period
      FROM public.listings l
     WHERE l.id = p_listing_id
       AND EXISTS (SELECT 1 FROM public.feed_index f WHERE f.listing_id = l.id)
  ),
  answers AS (
    SELECT a.attr_key, a.attr_type, ad.attributes -> a.attr_key AS v
      FROM ad
     CROSS JOIN LATERAL public.effective_category_links(ad.category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
     WHERE e.is_filterable AND ad.attributes ? a.attr_key
  )
  SELECT s.attr_key, s.v #>> '{}', NULL::numeric FROM answers s
   WHERE s.attr_type = 'single_select' AND jsonb_typeof(s.v) = 'string'
  UNION
  SELECT s.attr_key, x.value #>> '{}', NULL::numeric
    FROM answers s
   CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(s.v) = 'array' THEN s.v ELSE '[]'::jsonb END) x
   WHERE s.attr_type = 'multi_select' AND jsonb_typeof(x.value) = 'string'
  UNION
  SELECT s.attr_key, CASE WHEN s.v = 'true'::jsonb THEN 'yes' ELSE 'no' END, NULL::numeric FROM answers s
   WHERE s.attr_type = 'boolean' AND jsonb_typeof(s.v) = 'boolean'
  UNION
  SELECT s.attr_key, '', (s.v #>> '{}')::numeric FROM answers s
   WHERE s.attr_type = 'number' AND jsonb_typeof(s.v) = 'number'
  UNION
  SELECT '$price', '', p.cmp
    FROM (SELECT public.find_cmp_price(ad.price_mode, ad.price_amount, ad.price_currency) AS cmp FROM ad) p
   WHERE p.cmp IS NOT NULL
  UNION
  -- a category has periods when its price takes one that may differ from 'once'
  SELECT '$period', ad.price_period, NULL::numeric
    FROM ad
    JOIN public.categories c ON c.id = ad.category_id
   WHERE ad.price_period IS NOT NULL AND c.price_enabled
     AND (c.default_price_period <> 'once' OR NOT c.price_period_locked)
  UNION
  SELECT '$photo', 'yes', NULL::numeric
    FROM ad
   WHERE EXISTS (SELECT 1 FROM public.listing_photos p
                  WHERE p.listing_id = ad.id AND p.exif_stripped AND NOT p.unscreened)
$fn$;

CREATE FUNCTION public.listing_facets_refresh(p_listing_id uuid)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_n integer;
BEGIN
  -- the ad's row first (the lock order): two refreshes of one ad take turns
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing_id FOR NO KEY UPDATE;
  DELETE FROM public.listing_facets f WHERE f.listing_id = p_listing_id;
  INSERT INTO public.listing_facets (listing_id, facet, text_value, num_value)
  SELECT p_listing_id, e.facet, e.text_value, e.num_value FROM public.listing_facets_expected(p_listing_id) e;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;

CREATE FUNCTION public.listing_find_refresh(p_listing_id uuid)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_n integer;
BEGIN
  -- the feed rows first: the answers are written only for an ad that holds one
  v_n := public.feed_index_refresh(p_listing_id);
  PERFORM public.listing_facets_refresh(p_listing_id);
  RETURN v_n;
END $fn$;

COMMENT ON FUNCTION public.listing_facets_expected(uuid) IS 'Cursor stage 5 (contract 4): the listing_facets rows an ad owes now; none for an ad with no feed row.';
COMMENT ON FUNCTION public.listing_facets_refresh(uuid) IS 'Cursor stage 5 (contract 4): rewrites one ad''s listing_facets rows; answers the rows written.';
COMMENT ON FUNCTION public.listing_find_refresh(uuid) IS 'Cursor stage 5 (contract 4): feed_index_refresh then listing_facets_refresh; answers the feed rows written.';

-- ------------------------------------------------------------ 3. the feed's writer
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
  v_hidden      boolean;
  v_n           integer := 0;
BEGIN
  -- The listing's row lock serialises two refreshes of the same listing.
  -- P-2 (a), DEC-341 — the level's feed rank is a row of level_ranks, read here with the status.
  -- P-2 (c) M-3c-a (DEC-352) — and the location's country (the row set_listing_level reads), for the look.
  SELECT l.status, l.published_at, l.category_id, l.location_id, l.tier, l.sold_at, r.feed_rank, loc.country_code,
         -- cursor-stage3-x1b (DEC-713): the seller is away with the ads hidden (one read a refresh, none a card)
         EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = l.seller_id AND st.away_hides)
    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country, v_hidden
    FROM public.listings l
    LEFT JOIN public.level_ranks r ON r.key = l.tier
    LEFT JOIN public.locations loc ON loc.id = l.location_id
   WHERE l.id = p_listing_id
     FOR UPDATE OF l;
  DELETE FROM public.feed_index WHERE listing_id = p_listing_id;
  -- Bundle 16 turn 3c (D175 1) — a sold ad stays in the feed for 30 days after it sold, read after the live ones.
  IF v_published IS NULL OR v_hidden
     OR NOT public.listing_is_public(v_status, v_sold_at, (SELECT public.sold_cutoff())) THEN
    RETURN 0;
  END IF;
  IF v_rank IS NULL THEN
    RAISE EXCEPTION 'feed_index_refresh: no rank for level %', v_tier;
  END IF;
  -- P-2 (c) M-3c-a (DEC-352): the card's look, one level_perks_for call a refresh, for the ad's category and its
  -- location's country; NULL perks write NULL axes.
  v_perks := public.level_perks_for(v_tier, v_category_id, v_country);
  INSERT INTO public.feed_index (category_key, place_key, tier_rank, published_at, listing_id, placement, badge, cmp_price)
  SELECT k.category_key, k.place_key,
         CASE WHEN v_status = 'sold' THEN -1 ELSE v_rank END, v_published, p_listing_id,
         v_perks->>'placement', (v_perks->>'badge')::boolean,
         -- Stage 5 (contract 4): the price the list sorts and filters by
         (SELECT public.find_cmp_price(l.price_mode, l.price_amount, l.price_currency)
            FROM public.listings l WHERE l.id = p_listing_id)
    FROM public.feed_keys(
           v_category_id,
           ARRAY[v_location_id] || ARRAY(
             SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id)) k;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_refresh(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.listing_facets_expected(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.listing_facets_refresh(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.listing_find_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_facets_expected(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.listing_facets_refresh(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.listing_find_refresh(uuid) TO service_role;

-- ------------------------------------------------------------ 4. the backfill (the ads a visitor may see)
DO $backfill$
BEGIN
  PERFORM public.listing_find_refresh(l.id) FROM public.listings l WHERE l.status IN ('active', 'sold');
END $backfill$;

-- >>> BEGIN PROOF cursor-s5-a-file-4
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
  -- (a) the catalog
  FOREACH v_fn IN ARRAY ARRAY['listing_facets', 'facet_sizes'] LOOP
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = ('public.' || v_fn)::regclass)
       OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = v_fn) <> 4
       OR has_table_privilege('anon', 'public.' || v_fn, 'SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('authenticated', 'public.' || v_fn, 'SELECT,INSERT,UPDATE,DELETE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof (a): % is not born closed', v_fn;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_index x JOIN pg_class c ON c.oid = x.indexrelid
       WHERE c.relname IN ('listing_facets_text_idx', 'listing_facets_num_idx', 'feed_index_new_idx', 'feed_index_price_idx')
         AND x.indisvalid) <> 4 THEN
    RAISE EXCEPTION 'cursor-s5-a file 4 proof (a): an index is missing';
  END IF;
  v_cases := ARRAY[
    ['feed_index_refresh', '7ea60550ba7de5af0a4409399ca8feb5']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = v_cases[i][1] AND p.prosecdef
           AND md5(replace(p.prosrc, chr(13), '')) = v_cases[i][2]) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof (a): the body of % differs', v_cases[i][1];
    END IF;
  END LOOP;
  FOR v_fn IN
    SELECT p.oid::regprocedure::text FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname IN ('listing_facets_expected', 'listing_facets_refresh', 'listing_find_refresh', 'feed_index_refresh')
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof (a): % is open to a browser role', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5a4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_many_' || v_tail, 'e2e_mig_flag_' || v_tail,
                    'e2e_mig_size_' || v_tail, 'e2e_mig_other_' || v_tail, 'e2e_mig_plain_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 4 proof: the scratch market has no anchor'; END IF;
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

    PERFORM public.listing_find_refresh(x.id) FROM unnest(ARRAY[v_ad, v_draft, v_gone, v_scr, v_hid]) AS x(id);

    -- (b) each kind writes its rows, "other" and the unfiltered one none; the price at the applied rate
    SELECT coalesce(string_agg(DISTINCT f.cmp_price::text, '+'), '-') INTO v_feed FROM public.feed_index f WHERE f.listing_id = v_ad;
    SELECT string_agg(x.k || '=' || x.v, ',' ORDER BY x.k COLLATE "C", x.v COLLATE "C") INTO v_got FROM (
      SELECT coalesce(array_position(v_keys, f.facet)::text, f.facet) AS k, coalesce(f.num_value::text, f.text_value) AS v
        FROM public.listing_facets f WHERE f.listing_id = v_ad) x;
    IF v_got IS DISTINCT FROM '$period=month,$price=10.0000,1=a,2=a,2=b,3=yes,4=42.5' OR v_feed IS DISTINCT FROM '10.0000' THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof (b): the live ad''s rows are %, its price %', v_got, v_feed;
    END IF;
    -- (c) a draft, a removed and a screening ad hold none; a second active ad holds them until its seller hides it
    IF EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id IN (v_draft, v_gone, v_scr))
       OR NOT EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id = v_hid) THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof (c): the hidden ads hold rows, or the second live ad none';
    END IF;
    INSERT INTO public.seller_tools (user_id, away_until, away_text, away_hides, home_country_code)
    VALUES (v_hider, now() + interval '1 day', v_tag, true, v_code);
    PERFORM public.listing_find_refresh(v_hid);
    IF EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id = v_hid) THEN
      RAISE EXCEPTION 'cursor-s5-a file 4 proof (c): a hidden seller''s ad holds rows';
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a4-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listing_facets f WHERE f.listing_id IN (v_ad, v_hid))
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a4-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-4

INSERT INTO public.migration_marks (version) VALUES ('20261222170300') ON CONFLICT DO NOTHING;
