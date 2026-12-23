-- e2e-areas: feed
-- cursor-s5-a part A-3: the feed's readers on the one card builder (brief docs/governance/briefs/cursor-s5-a.md
-- contract 8): feed_page and seller_feed_page are their newest bodies with the inline card select and build replaced
-- by listing_cards (md5 before and after); every condition, order, cursor and refusal is unchanged. This file stands
-- alone so the bench's judge can leave it out.
-- Chained after the mark 20261222180900; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180900') THEN
    RAISE EXCEPTION 'cursor-s5-a file 11: the mark 20261222180900 (file 10) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222181000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 11: a mark at or past 20261222181000 is already recorded';
  END IF;
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname = 'public'
         AND ((p.proname = 'feed_page' AND md5(replace(p.prosrc, chr(13), '')) = '85759c34c4800fea984a01a67a7e15ce')
           OR (p.proname = 'seller_feed_page' AND md5(replace(p.prosrc, chr(13), '')) = 'e08eb59e81bdc6f767f52721666ef493'))) <> 2 THEN
    RAISE EXCEPTION 'cursor-s5-a file 11: a live feed reader is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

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
  v_ids     uuid[] := '{}';
  v_at      integer[] := '{}';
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
      v_first  := public.json_integer(p_after, 's');
      v_c_tier := (p_after->>'t')::smallint;
      v_c_pub  := (p_after->>'p')::timestamptz;
      v_c_id   := public.json_uuid(p_after, 'i');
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
      SELECT f.tier_rank, f.published_at, f.listing_id
        FROM public.feed_index f
        -- Bundle 16 turn 3c (D175 1) — the live ads and the sold ones for 30 days after they sold.
        JOIN public.listings l ON l.id = f.listing_id
         AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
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
      v_ids := v_ids || v_rec.listing_id;
      v_at := v_at || v_s;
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
    'cards', public.listing_cards(v_ids, v_at),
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
  v_ids      uuid[] := '{}';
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
      v_c_id   := public.json_uuid(p_after, 'i');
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
    SELECT f.tier_rank, f.published_at, f.listing_id
      FROM public.listings l
      JOIN public.feed_index f
        ON f.listing_id = l.id AND f.category_key = c_nil AND f.place_key = c_nil
     WHERE l.seller_id = v_seller
       AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
       AND (NOT v_has_cur OR (f.tier_rank, f.published_at, f.listing_id) < (v_c_tier, v_c_pub, v_c_id))
     ORDER BY f.tier_rank DESC, f.published_at DESC, f.listing_id DESC
     LIMIT p_size
  LOOP
    v_ids := v_ids || v_rec.listing_id;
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
    'cards', public.listing_cards(v_ids, array_fill(1, ARRAY[cardinality(v_ids)])),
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
REVOKE ALL ON FUNCTION public.seller_feed_page(text, jsonb, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_feed_page(text, jsonb, integer) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-11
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
  v_alias  text;
  v_ans    jsonb;
  v_two    jsonb;
  v_after  jsonb;
  v_got    text := '';
  v_state  text;
  v_msg    text;
  v_case   record;
BEGIN
  -- (a) the catalog
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname = 'public' AND p.prosecdef AND p.provolatile = 's'
         AND ((p.proname = 'feed_page' AND md5(replace(p.prosrc, chr(13), '')) = 'df49d6eb0eda073a9f200f21c3b183a4')
           OR (p.proname = 'seller_feed_page' AND md5(replace(p.prosrc, chr(13), '')) = 'eab9ffa1d46ba10ed8e29d5aaab51b1f'))) <> 2
     OR NOT has_function_privilege('anon', 'public.feed_page(uuid,uuid,jsonb,integer)', 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.seller_feed_page(text,jsonb,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s5-a file 11 proof (a): the feed readers'' bodies or grants differ';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5a11-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
    v_alias := 'e2emig' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    UPDATE public.profiles SET seller_alias = v_alias
     WHERE user_id = v_u AND user_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-%');

    -- (b) the feed, page by page, answers as the find with nothing asked: cards, ladder, steps, next and levels
    FOR i IN 1 .. 6 LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := public.feed_page(v_cat, v_city, v_after, 3);
      v_two := public.find_page(v_cat, v_city, NULL, v_after, 3);
      IF v_ans IS DISTINCT FROM v_two - 'find' THEN
        RAISE EXCEPTION 'cursor-s5-a file 11 proof (b): page % is % against %', i, v_ans, v_two;
      END IF;
      v_got := v_got || coalesce((SELECT string_agg(array_position(v_ids, (c.value ->> 'id')::uuid)::text, ',' ORDER BY c.n)
                                    FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)), '-');
      v_after := v_ans -> 'next';
      EXIT WHEN jsonb_typeof(v_after) IS DISTINCT FROM 'object';
      v_got := v_got || '/';
    END LOOP;
    IF v_got IS DISTINCT FROM '1,2,3/4,5,6/7' THEN
      RAISE EXCEPTION 'cursor-s5-a file 11 proof (b): the pages are %', v_got;
    END IF;

    -- (c) the seller's page: its own order, the one card builder, its cursor
    PERFORM set_config('door.outer', '', true);
    v_ans := public.seller_feed_page(v_alias, NULL, 4);
    v_two := public.seller_feed_page(v_alias, v_ans -> 'next', 4);
    SELECT string_agg(array_position(v_ids, (c.value ->> 'id')::uuid)::text, ',' ORDER BY c.o, c.n)
      INTO v_got
      FROM (SELECT 1 AS o, x.value, x.n FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY x(value, n)
            UNION ALL
            SELECT 2, x.value, x.n FROM jsonb_array_elements(v_two -> 'cards') WITH ORDINALITY x(value, n)) c;
    IF v_got IS DISTINCT FROM '1,2,3,4,5,7,6' OR jsonb_typeof(v_two -> 'next') <> 'null'
       OR v_ans -> 'cards' IS DISTINCT FROM public.listing_cards(v_ids[1:4], ARRAY[1, 1, 1, 1]) THEN
      RAISE EXCEPTION 'cursor-s5-a file 11 proof (c): the seller''s ads are %', v_got;
    END IF;
    -- the card's own keys and values, read from the ad and not from the builder
    SELECT string_agg(k.key, ',' ORDER BY k.key COLLATE "C") INTO v_got
      FROM jsonb_object_keys(v_ans -> 'cards' -> 0) AS k(key);
    IF v_got IS DISTINCT FROM 'categoryId,coverPhotoId,id,level,locationId,locationNameAm,locationNameEn,photosSoon,priceAmount,priceBp,priceCurrency,priceMode,priceNegotiable,pricePeriod,priceUnit,priceUnitText,priceWas,publicId,publishedAt,reserved,soldWord,step,tier,title'
       OR NOT EXISTS (SELECT 1 FROM public.listings l
                       WHERE l.id = v_ids[1]
                         AND v_ans -> 'cards' -> 0 ->> 'id' = l.id::text
                         AND v_ans -> 'cards' -> 0 ->> 'title' = l.title
                         AND v_ans -> 'cards' -> 0 ->> 'categoryId' = l.category_id::text
                         AND v_ans -> 'cards' -> 0 -> 'step' = '1'::jsonb) THEN
      RAISE EXCEPTION 'cursor-s5-a file 11 proof (c): the card is %', v_ans -> 'cards' -> 0;
    END IF;

    -- (d) a malformed cursor value still answers badCursor (the SQL readers' refusal is caught)
    v_got := '';
    FOR v_case IN SELECT x.o FROM generate_series(1, 2) AS x(o) ORDER BY x.o LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        IF v_case.o = 1 THEN
          PERFORM public.feed_page(v_cat, v_city, '{"s":1.5,"t":1,"p":"2026-01-01","i":"x"}'::jsonb, 3);
        ELSE
          PERFORM public.seller_feed_page(v_alias, '{"t":1,"p":"2026-01-01","i":"nope"}'::jsonb, 4);
        END IF;
        v_got := v_got || 'none,';
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        v_got := v_got || coalesce(v_msg::jsonb ->> 'message', v_msg) || ',';
      END;
    END LOOP;
    IF v_got IS DISTINCT FROM 'badCursor,badCursor,' THEN
      RAISE EXCEPTION 'cursor-s5-a file 11 proof (d): the refusals are %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-11-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-11-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a11-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a11-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 11 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-11

INSERT INTO public.migration_marks (version) VALUES ('20261222181000') ON CONFLICT DO NOTHING;
