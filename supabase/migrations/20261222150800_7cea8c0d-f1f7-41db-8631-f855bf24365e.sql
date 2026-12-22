-- e2e-areas: feed
-- cursor-s5-a part A-3: the card, the panel and the status table (brief
-- docs/governance/briefs/cursor-s5-a.md contracts 7 and 12).
--   1. listing_cards, the one builder of a card.
--   2. find_filters (public), the filter panel of a category.
--   3. door_refusal_status: noRate answers 409.
-- Chained after the mark 20261222180700; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222180700') THEN
    RAISE EXCEPTION 'cursor-s5-a file 9: the mark 20261222180700 (file 8) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222180800') THEN
    RAISE EXCEPTION 'cursor-s5-a file 9: a mark at or past 20261222180800 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
              WHERE n.nspname = 'public' AND p.proname IN ('listing_cards', 'find_filters')) THEN
    RAISE EXCEPTION 'cursor-s5-a file 9: an object of this file already exists';
  END IF;
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname = 'public' AND p.proname = 'door_refusal_status'
         AND md5(replace(p.prosrc, chr(13), '')) = '696524cf8cb7bbc4be40ec8d37afa8d8') <> 1 THEN
    RAISE EXCEPTION 'cursor-s5-a file 9: the live door_refusal_status is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the card
CREATE FUNCTION public.listing_cards(p_ids uuid[], p_steps integer[])
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- in the given order; the level's look is the ad's "all categories, everywhere" feed row's
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'id', l.id,
           'publicId', l.public_id,
           'title', l.title,
           'priceAmount', l.price_amount,
           'priceCurrency', l.price_currency,
           'priceMode', l.price_mode,
           'priceBp', l.price_bp,
           'priceNegotiable', l.price_negotiable,
           'pricePeriod', l.price_period,
           'priceUnit', l.price_unit,
           'priceUnitText', l.price_unit_text,
           'photosSoon', l.photos_soon,
           -- the card's photo: the first stripped photo not held for staff (the cover)
           'coverPhotoId', (SELECT p.id FROM public.listing_photos p
                             WHERE p.listing_id = l.id AND p.exif_stripped AND NOT p.unscreened
                             ORDER BY p.display_order
                             LIMIT 1),
           'soldWord', CASE WHEN l.status = 'sold' THEN coalesce((SELECT CASE WHEN 'rented' = ANY (c.capabilities) THEN 'rented'
                                                  WHEN 'filled' = ANY (c.capabilities) THEN 'filled' END
                                       FROM public.categories c WHERE c.id = l.category_id), 'sold') END,
           'reserved', l.reserved_at IS NOT NULL,
           'priceWas', CASE WHEN l.price_drop_at > now() - interval '14 days' THEN l.price_was END,
           'tier', l.tier,
           'level', jsonb_build_object('key', l.tier, 'placement', f.placement, 'badge', f.badge),
           'publishedAt', f.published_at,
           'categoryId', l.category_id,
           'locationId', l.location_id,
           'locationNameEn', loc.name_en,
           'locationNameAm', loc.name_am,
           'step', u.step) ORDER BY u.o), '[]'::jsonb)
    FROM unnest(p_ids, p_steps) WITH ORDINALITY AS u(id, step, o)
    JOIN public.listings l ON l.id = u.id
    JOIN public.feed_index f ON f.listing_id = u.id
     AND f.category_key = '00000000-0000-0000-0000-000000000000'
     AND f.place_key = '00000000-0000-0000-0000-000000000000'
    LEFT JOIN public.locations loc ON loc.id = l.location_id
$fn$;

-- ------------------------------------------------------------ 2. the panel
CREATE FUNCTION public.find_filters(p_category_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_tops    integer;
  v_filters jsonb;
  v_price   jsonb;
  v_answer  jsonb;
BEGIN
  PERFORM public.door_context('public');
  IF p_category_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category_id AND c.is_active) THEN
    PERFORM public.door_refuse('unknownCategory');
  END IF;
  -- with no category: the filters every top category shares
  SELECT count(*) INTO v_tops FROM public.categories t
   WHERE p_category_id IS NULL AND t.is_active AND public.cat_primary_parent(t.id) IS NULL;
  SELECT coalesce(jsonb_agg(x.filter ORDER BY x.rank, x.display_order, x.key), '[]'::jsonb) INTO v_filters
    FROM (
      -- the category's filter links, read once
      WITH links AS MATERIALIZED (SELECT * FROM public.find_links(p_category_id))
      SELECT a.attr_key AS key, min(l.filter_rank) AS rank, min(l.display_order) AS display_order,
             jsonb_build_object(
               'key', a.attr_key, 'type', a.attr_type, 'name_en', a.name_en, 'name_am', a.name_am,
               'unit', a.unit, 'unit_am', a.unit_am,
               'other', (SELECT jsonb_build_object('unit', u.other_unit, 'factor', u.factor)
                           FROM public.unit_conversions u WHERE u.unit = a.unit),
               'options', CASE WHEN a.attr_type IN ('single_select', 'multi_select') THEN
                 (SELECT coalesce(jsonb_agg(jsonb_build_object('value', o.value ->> 'value', 'label_en', o.value ->> 'label_en',
                                                               'label_am', o.value ->> 'label_am') ORDER BY o.n), '[]'::jsonb)
                    FROM jsonb_array_elements(coalesce(a.options, '[]'::jsonb)) WITH ORDINALITY AS o(value, n)
                   WHERE o.value -> 'active' IS DISTINCT FROM 'false'::jsonb
                     AND EXISTS (SELECT 1 FROM links k
                                  WHERE k.attribute_id = a.id
                                    AND (k.allowed_options IS NULL OR o.value ->> 'value' = ANY (k.allowed_options)))) END,
               'rank', min(l.filter_rank)) AS filter
        FROM links l
        JOIN public.attributes a ON a.id = l.attribute_id
       WHERE a.attr_type IN ('single_select', 'multi_select', 'boolean', 'number')
       GROUP BY a.id
      HAVING p_category_id IS NOT NULL OR count(DISTINCT l.category_id) = v_tops) x;
  SELECT jsonb_build_object('enabled', c.price_enabled, 'period', c.default_price_period,
                            'periodLocked', c.price_period_locked)
    INTO v_price FROM public.categories c WHERE c.id = p_category_id;
  v_answer := jsonb_build_object('filters', v_filters,
                'price', coalesce(v_price, '{"enabled":true,"period":"once","periodLocked":true}'::jsonb));
  RETURN v_answer || jsonb_build_object('version', md5(v_answer::text));
END $fn$;

-- ------------------------------------------------------------ 3. the one status table
CREATE OR REPLACE FUNCTION public.door_refusal_status(p_code text)
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path = public
AS $fn$
  SELECT CASE p_code
           WHEN 'notSignedIn' THEN '401'
           WHEN 'permissionDenied' THEN '403'
           WHEN 'accountDeactivated' THEN '403'
           WHEN 'stepUpRequired' THEN '428'
           WHEN 'rateLimited' THEN '429'
           WHEN 'attributeNotFound' THEN '404'
           WHEN 'categoryNotFound' THEN '404'
           WHEN 'changeGone' THEN '404'
           WHEN 'listingNotAvailable' THEN '404'
           WHEN 'listingNotFound' THEN '404'
           WHEN 'locationMissing' THEN '404'
           WHEN 'noActiveSession' THEN '404'
           WHEN 'noProfile' THEN '404'
           WHEN 'notYourListing' THEN '404'
           WHEN 'notYours' THEN '404'
           WHEN 'overrideNotFound' THEN '404'
           WHEN 'ownerDeleted' THEN '404'
           WHEN 'parentMissing' THEN '404'
           WHEN 'photoGone' THEN '404'
           WHEN 'photoNotFound' THEN '404'
           WHEN 'priceNotFound' THEN '404'
           WHEN 'reviewGone' THEN '404'
           WHEN 'unknownAttribute' THEN '404'
           WHEN 'unknownBatch' THEN '404'
           WHEN 'unknownCategory' THEN '404'
           WHEN 'unknownCountry' THEN '404'
           WHEN 'unknownEntity' THEN '404'
           WHEN 'unknownFeature' THEN '404'
           WHEN 'unknownKey' THEN '404'
           WHEN 'unknownPackage' THEN '404'
           WHEN 'unknownPermission' THEN '404'
           WHEN 'unknownPointer' THEN '404'
           WHEN 'unknownRole' THEN '404'
           WHEN 'unknownTranslation' THEN '404'
           WHEN 'unknownUser' THEN '404'
           WHEN 'unknownVersion' THEN '404'
           WHEN 'alreadyActive' THEN '409'
           WHEN 'alreadyLinked' THEN '409'
           WHEN 'alreadyReported' THEN '409'
           WHEN 'batchAlreadyUndone' THEN '409'
           WHEN 'categoryInactive' THEN '409'
           WHEN 'draftNotEdited' THEN '409'
           WHEN 'illegalTransition' THEN '409'
           WHEN 'importRunning' THEN '409'
           WHEN 'inReview' THEN '409'
           WHEN 'languagePublished' THEN '409'
           WHEN 'listingChanged' THEN '409'
           WHEN 'listingNotEditable' THEN '409'
           WHEN 'listingRemoved' THEN '409'
           WHEN 'notADraft' THEN '409'
           WHEN 'notCopied' THEN '409'
           WHEN 'notDraft' THEN '409'
           WHEN 'notInForce' THEN '409'
           WHEN 'notLive' THEN '409'
           WHEN 'notPaused' THEN '409'
           WHEN 'notPublished' THEN '409'
           WHEN 'nothingToUndo' THEN '409'
           WHEN 'parentInactive' THEN '409'
           WHEN 'photoRemovalFinal' THEN '409'
           WHEN 'photosSoonNotEditable' THEN '409'
           WHEN 'pinNotEditable' THEN '409'
           WHEN 'priceEnded' THEN '409'
           WHEN 'renewFirst' THEN '409'
           WHEN 'seasonEnded' THEN '409'
           WHEN 'sessionActive' THEN '409'
           WHEN 'noRate' THEN '409'
           ELSE '400'
         END
$fn$;
REVOKE ALL ON FUNCTION public.door_refusal_status(text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.door_refusal_status(text) TO service_role;

COMMENT ON FUNCTION public.listing_cards(uuid[], integer[]) IS 'Cursor stage 5 (contract 7): the one builder of a listing card, in the given order with each card''s step.';
COMMENT ON FUNCTION public.find_filters(uuid) IS 'Cursor stage 5 (contract 7): a category''s filter panel: its ranked filters, its price and the answer''s version.';

REVOKE ALL ON FUNCTION public.listing_cards(uuid[], integer[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_filters(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_cards(uuid[], integer[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_filters(uuid) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-9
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
  FOREACH v_fn IN ARRAY ARRAY['public.listing_cards(uuid[],integer[])', 'public.find_filters(uuid)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn = 'public.find_filters(uuid)')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn = 'public.find_filters(uuid)')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-a file 9 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF public.door_refusal_status('noRate') <> '409' OR public.door_refusal_status('badFind') <> '400'
     OR public.door_refusal_status('unknownCategory') <> '404'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.door_refusal_status(text)'::regprocedure)
        <> 'e56f8d74850a4a5343230f5d4052ebfa' THEN
    RAISE EXCEPTION 'cursor-s5-a file 9 proof (a): the status table differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s5a9-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
    VALUES (v_photo, v_ids[1], 'e2e-mig-s5a9/' || v_photo::text,
            jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_photo::text || '/card.webp')),
            1, true, false);

    -- (b) the one card is the feed's card, in the given order
    PERFORM set_config('door.outer', '', true);
    v_two := public.feed_page(v_cat, v_city, NULL, 20);
    v_ans := public.listing_cards(ARRAY[v_ids[1], v_ids[6]], ARRAY[1, 1]);
    IF v_ans -> 0 IS DISTINCT FROM v_two -> 'cards' -> 0 OR v_ans -> 1 IS DISTINCT FROM v_two -> 'cards' -> 5
       OR v_ans -> 0 ->> 'coverPhotoId' IS DISTINCT FROM v_photo::text OR jsonb_array_length(v_ans) <> 2 THEN
      RAISE EXCEPTION 'cursor-s5-a file 9 proof (b): the cards % differ from the feed''s %', v_ans, v_two -> 'cards';
    END IF;

    -- (e) the panel
    v_ans := public.find_filters(v_cat);
    SELECT string_agg(replace(replace(f.value ->> 'key', v_keys[1], 'pick'), v_keys[2], 'size') || ':' || (f.value ->> 'rank') || ':'
             || coalesce((SELECT string_agg(o.value ->> 'value', '+') FROM jsonb_array_elements(
                  CASE WHEN jsonb_typeof(f.value -> 'options') = 'array' THEN f.value -> 'options' ELSE '[]'::jsonb END) o), '-')
             || ':' || coalesce(f.value -> 'other' ->> 'unit', '-'), ',' ORDER BY f.n)
      INTO v_got FROM jsonb_array_elements(v_ans -> 'filters') WITH ORDINALITY f(value, n);
    IF v_got IS DISTINCT FROM 'pick:1:a+b:-,size:2:-:mi' OR v_ans -> 'price' IS DISTINCT FROM '{"enabled":true,"period":"month","periodLocked":false}'::jsonb
       OR v_ans ->> 'version' IS DISTINCT FROM md5((v_ans - 'version')::text) THEN
      RAISE EXCEPTION 'cursor-s5-a file 9 proof (e): the panel is %', v_ans;
    END IF;
    -- a second scratch top category holds none of the filters, so none is shared by every top category
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES ('e2e-mig-s5a9 bare', 'e2e-mig-s5a9-bare-' || substr(gen_random_uuid()::text, 1, 8), false, 'once', true, true, true, 9999);
    v_ans := public.find_filters(NULL);
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_ans -> 'filters') f WHERE f.value ->> 'key' = v_keys[1]) THEN
      RAISE EXCEPTION 'cursor-s5-a file 9 proof (e): a filter not every top category holds is shared';
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-9-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-9-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a9-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5a9-%') THEN
    RAISE EXCEPTION 'cursor-s5-a file 9 proof: a scratch row or the tiny bounds survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-9

INSERT INTO public.migration_marks (version) VALUES ('20261222180800') ON CONFLICT DO NOTHING;
