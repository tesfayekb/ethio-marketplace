-- e2e-areas: feed, ad-page, seller-page, admin-translations

-- Cursor bundle C2a, Part D, file 4 of 5 — THE FEED FUNCTIONS REFUSE IN THE DOOR'S SHAPE (INC-1224); A TRANSLATOR'S ELIGIBILITY
-- READS THE ROLE HIERARCHY (INC-1298) (brief docs/governance/briefs/cursor-bundle-c2a.md STEP 3 (4); file 3 is applied first).
--   1. feed_page and seller_feed_page raised '<function>: <code>' (P0001). Each is redeclared WHOLE from its last declaration (live md5
--      checked): it opens with door_context('public') — the one shell that marks a reader's refusal — and refuses by
--      door_refuse(<code>), so the answer is 'code[:detail]' at the code's status from the one table (door_refusal_status), never
--      a raw P0001. Their codes (badSize, unknownCategory, unknownPlace, badCursor; badSize, unknownSeller, badCursor) are
--      unchanged. Every other line is byte for byte the old one.
--   2. admin_get_translator_scope's `eligible` joined user_roles to role_permissions to permissions by hand: a role that inherits
--      translations:* from a parent never made a translator. It now asks the role core for each action of the resource
--      (view, update, machine, approve, manage). THE BRIEF NAMES has_permission_core; that core answers false for a person other
--      than the caller unless the caller is a super admin (INC-409's refusal to tell another person's permissions), so a staff
--      member asking about a target would always read "not eligible". The same family's has_permission_scoped_core in its `filter`
--      mode reads exactly the same grants through get_role_hierarchy for ANY person and any scope (global or country), which is
--      the old question ("holds the action somewhere"); the proof shows both answers. The answer's shape is unchanged.
-- Proofs on scratch rows under a sentinel rollback.

DO $pre$
DECLARE
  v_fn  text;
  v_md5 text;
  v_was text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129100200') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 4: the mark 20261129100200 (file 3) must be applied first';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.feed_page(uuid,uuid,jsonb,integer)', 'c2bd59a8d545bd1b4e45964785996c89'),
    ('public.seller_feed_page(text,jsonb,integer)', 'f982846d4bfbaca9e620e9be62988eee'),
    ('public.admin_get_translator_scope(uuid)', '359117388d1182dc2729180bc1bbf2cc')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. the feed functions (whole from their last declarations)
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
         AND (l.status = 'active' OR (l.status = 'sold' AND l.sold_at > (SELECT public.sold_cutoff())))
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
       AND (l.status = 'active' OR (l.status = 'sold' AND l.sold_at > (SELECT public.sold_cutoff())))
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

-- ------------------------------------------------------------ 2. the translator's eligibility (whole from its last declaration)
CREATE OR REPLACE FUNCTION public.admin_get_translator_scope(p_target uuid)
RETURNS TABLE(eligible boolean, languages text[])
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'manage', NULL, NULL, 'global');

  RETURN QUERY
  SELECT
    -- C2a (INC-1298): the role core answers each action, so a role that inherits it from a parent counts; the filter mode reads
    -- the grants of ANY person in any scope (has_permission_core answers false for another person, INC-409).
    EXISTS (
      SELECT 1
      FROM unnest(ARRAY['view', 'update', 'machine', 'approve', 'manage']) AS a(action)
      WHERE (SELECT s.allowed
               FROM public.has_permission_scoped_core(p_target, 'translations', a.action, NULL, 'filter') s)
    ) AS eligible,
    COALESCE(
      (
        SELECT array_agg(tl.lang_code ORDER BY tl.lang_code)
        FROM public.translator_languages tl
        WHERE tl.user_id = p_target
      ),
      ARRAY[]::text[]
    ) AS languages;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_get_translator_scope(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_translator_scope(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, rolled back by the sentinel)
--   (a) the three functions: header, grants as before; no body raises '<function>: <code>' any more.
--   (b) feed_page and seller_feed_page as a visitor (anon): each refusal answers through the shell — the code alone, as PGRST at
--       its code's status — for every code, and a good call still answers its page's keys; a signed-in member alike; a
--       deactivated account answers accountDeactivated (the shell's gate, as every public reader on door_context).
--   (c) admin_get_translator_scope: a member refused; the holder reads {eligible, languages}: a target whose role holds
--       translations:view is eligible, one with no such role is not, a target whose scratch role INHERITS it from a parent role
--       is eligible (the hierarchy), a deactivated holder is not; has_permission_core asked by the same caller about the same
--       target answers false (INC-409) where the filter mode answers true.
DO $proof$
DECLARE
  -- Letters only (law 15): a scratch key never reads as a number.
  v_stem    text := translate(substr(md5(gen_random_uuid()::text), 1, 10), '0123456789', 'ghijkmnopr');
  v_tag     text;
  v_s       uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_deact   uuid := gen_random_uuid();
  v_t1      uuid := gen_random_uuid();
  v_t2      uuid := gen_random_uuid();
  v_t3      uuid := gen_random_uuid();
  v_t4      uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_role    uuid;
  v_view    uuid;
  v_parent  uuid;
  v_child   uuid;
  v_claims  jsonb;
  v_answer  jsonb;
  v_who     text;
  v_call    text;
  v_want    text;
  v_status  text;
  v_got     text;
  v_st      text;
  v_detail  text;
  v_fn      text;
  v_msg     text;
  v_cursor  jsonb := '{"t":"x"}';
  v_alias   text;
  v_elig    boolean;
BEGIN
  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.feed_page(uuid,uuid,jsonb,integer)', 'public.seller_feed_page(text,jsonb,integer)',
                              'public.admin_get_translator_scope(uuid)'] LOOP
    IF (SELECT NOT prosecdef OR proconfig::text <> '{search_path=public}' OR provolatile <> 's' FROM pg_proc WHERE oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') <> (v_fn <> 'public.admin_get_translator_scope(uuid)')
       OR (SELECT prosrc ~ 'RAISE EXCEPTION ''(seller_)?feed_page: ' FROM pg_proc WHERE oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (a): %''s header, grants or old raise differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-c2a4-' || v_stem;
  v_alias := 'e2emig' || v_stem;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_deact, v_tag || '-d@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_t1, v_tag || '-1@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_t2, v_tag || '-2@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_t3, v_tag || '-3@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_t4, v_tag || '-4@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    UPDATE public.profiles SET account_status = 'deactivated'
     WHERE user_id IN (v_deact, v_t4)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = profiles.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles SET seller_alias = v_alias
     WHERE user_id = v_plain
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = profiles.user_id AND u.email LIKE 'e2e-mig-%');

    v_claims := jsonb_build_object(
      'none', '{}',
      'plain', json_build_object('sub', v_plain::text, 'role', 'authenticated')::text,
      'deact', json_build_object('sub', v_deact::text, 'role', 'authenticated')::text);

    -- (b) feed_page and seller_feed_page through the shell
    FOR v_who, v_call, v_want, v_status IN
      SELECT w.who, c.call, c.want, c.status FROM (VALUES ('none'), ('plain')) AS w(who)
      CROSS JOIN (VALUES
        ('feed_page(NULL, NULL, NULL, 0)', 'badSize', '400'),
        ('feed_page(NULL, NULL, NULL, 51)', 'badSize', '400'),
        ('feed_page(NULL, NULL, NULL, NULL)', 'badSize', '400'),
        (format('feed_page(%L)', gen_random_uuid()), 'unknownCategory', '404'),
        (format('feed_page(NULL, %L)', gen_random_uuid()), 'unknownPlace', '400'),
        ('feed_page(NULL, NULL, ''{"t":"x"}''::jsonb)', 'badCursor', '400'),
        ('feed_page(NULL, NULL, ''{}''::jsonb)', 'badCursor', '400'),
        ('seller_feed_page(''e2emignone'', NULL, 0)', 'badSize', '400'),
        ('seller_feed_page(''bad key!'')', 'unknownSeller', '400'),
        ('seller_feed_page(NULL)', 'unknownSeller', '400'),
        ('seller_feed_page(''e2emignone'')', 'unknownSeller', '400')) AS c(call, want, status)
      UNION ALL SELECT 'deact', 'feed_page()', 'accountDeactivated', '403'
      UNION ALL SELECT 'deact', 'seller_feed_page(''e2emignone'')', 'accountDeactivated', '403'
    LOOP
      PERFORM set_config('request.jwt.claims', v_claims ->> v_who, true);
      PERFORM set_config('door.outer', '', true);
      v_answer := NULL; v_got := NULL; v_st := NULL; v_detail := NULL;
      BEGIN
        IF v_who = 'none' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE authenticated; END IF;
        EXECUTE 'SELECT public.' || v_call INTO v_answer;
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT, v_st = RETURNED_SQLSTATE, v_detail = PG_EXCEPTION_DETAIL;
      END;
      RESET ROLE;
      PERFORM set_config('door.outer', '', true);
      IF v_st IS DISTINCT FROM 'PGRST' OR v_answer IS NOT NULL
         OR (v_got::jsonb ->> 'message', v_got::jsonb ->> 'code', v_detail::jsonb ->> 'status')
              IS DISTINCT FROM (v_want, 'P0D01', v_status) THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (b): % as % answered % (%, %), not % (%)', v_call, v_who,
          coalesce(v_answer::text, v_got), v_st, v_detail, v_want, v_status;
      END IF;
    END LOOP;
    -- a good call still answers its page's keys, for a visitor
    PERFORM set_config('request.jwt.claims', '{}', true);
    SET LOCAL ROLE anon;
    v_answer := public.feed_page(NULL, NULL, NULL, 1);
    RESET ROLE;
    PERFORM set_config('door.outer', '', true);
    IF jsonb_typeof(v_answer -> 'cards') <> 'array' OR jsonb_typeof(v_answer -> 'levels') <> 'array'
       OR jsonb_typeof(v_answer -> 'ladder') <> 'array' OR jsonb_typeof(v_answer -> 'steps') <> 'array' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (b): feed_page answered %', left(v_answer::text, 200);
    END IF;
    -- a seller who resolves: the cursor is judged after the seller (a bad cursor, then a good page)
    SET LOCAL ROLE anon;
    BEGIN
      v_answer := public.seller_feed_page(v_alias, v_cursor, 20);
      v_got := 'answered';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
      v_got := v_got::jsonb ->> 'message';
    END;
    RESET ROLE;
    PERFORM set_config('door.outer', '', true);
    IF v_got IS DISTINCT FROM 'badCursor' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (b): seller_feed_page with a bad cursor answered %', v_got;
    END IF;
    SET LOCAL ROLE anon;
    v_answer := public.seller_feed_page(v_alias, NULL, 20);
    RESET ROLE;
    PERFORM set_config('door.outer', '', true);
    IF jsonb_typeof(v_answer -> 'cards') <> 'array' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (b): seller_feed_page answered %', left(v_answer::text, 200);
    END IF;

    -- (c) the translator's eligibility
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) = ('translations', 'manage');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-view', v_tag) RETURNING id INTO v_view;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_view, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) = ('translations', 'view');
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role, v_view)) <> 2 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof: a permission of translations is not declared';
    END IF;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-parent', v_tag) RETURNING id INTO v_parent;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_parent, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) = ('translations', 'update');
    INSERT INTO public.roles (name, description, parent_role_id) VALUES (v_tag || '-child', v_tag, v_parent) RETURNING id INTO v_child;
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_s, v_role, 'global'), (v_t1, v_view, 'global'), (v_t3, v_child, 'global'), (v_t4, v_view, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    v_claims := v_claims || jsonb_build_object(
      's', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text);

    -- a member is refused with the shell's code
    PERFORM set_config('request.jwt.claims', v_claims ->> 'plain', true);
    PERFORM set_config('door.outer', '', true);
    v_got := NULL; v_st := NULL;
    BEGIN
      SET LOCAL ROLE authenticated;
      PERFORM * FROM public.admin_get_translator_scope(v_t1);
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT, v_st = RETURNED_SQLSTATE;
    END;
    RESET ROLE;
    PERFORM set_config('door.outer', '', true);
    IF v_st IS DISTINCT FROM 'PGRST' OR v_got::jsonb ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (c): a member read the translator scope (% %)', v_st, v_got;
    END IF;

    -- the holder
    PERFORM set_config('request.jwt.claims', v_claims ->> 's', true);
    FOR v_who, v_want IN VALUES (v_t1::text, 'true'), (v_t2::text, 'false'), (v_t3::text, 'true'), (v_t4::text, 'false') LOOP
      SET LOCAL ROLE authenticated;
      SELECT t.eligible INTO v_elig FROM public.admin_get_translator_scope(v_who::uuid) t;
      RESET ROLE;
      PERFORM set_config('door.outer', '', true);
      IF v_elig IS DISTINCT FROM v_want::boolean THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (c): target % read eligible = %, not %', v_who, v_elig, v_want;
      END IF;
    END LOOP;
    SET LOCAL ROLE authenticated;
    SELECT jsonb_agg(to_jsonb(t)) INTO v_answer FROM public.admin_get_translator_scope(v_t1) t;
    RESET ROLE;
    PERFORM set_config('door.outer', '', true);
    IF v_answer IS DISTINCT FROM jsonb_build_array(jsonb_build_object('eligible', true, 'languages', '[]'::jsonb)) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (c): the answer''s shape is %', v_answer;
    END IF;
    -- the core the brief named answers false for another person (INC-409); the scoped core's filter mode answers the question
    IF public.has_permission_core(v_t1, 'translations', 'view')
       OR NOT (SELECT s.allowed FROM public.has_permission_scoped_core(v_t1, 'translations', 'view', NULL, 'filter') s) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof (c): the cores do not answer as this file was written';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'c2a-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2a-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('door.outer', '', true);
  IF EXISTS (SELECT 1 FROM public.roles WHERE name LIKE v_tag || '-%') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 4 proof: the rollback left a scratch row';
  END IF;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129100300') ON CONFLICT DO NOTHING;
