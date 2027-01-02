-- cursor-s2f1, file 17 — A NEW SELLER'S DAY (brief docs/governance/briefs/cursor-s2f1.md, contract 19).
--   A seller whose level is new publishes at most posts_per_day.new ads in 24 hours, counted by an ad's first publish; the
--   next answers { field: slots, reason: dailyCap, detail: when one frees }. The number is a dial with a row for the site
--   and, where a market wants another, a row of its own, read by the ad's market. No other level has a cap here.
-- e2e-areas: posting, my-listings

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040800') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 17: the mark 20270102040800 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_dials WHERE dial = 'posts_per_day.new') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 17: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.publish_listing(uuid,uuid[],text)'))
     IS DISTINCT FROM '1df35d709e13f010185a1b6c5e5fdc5b' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 17: the live publish_listing is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the dial
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
VALUES ('posts_per_day.new', NULL, 10, 1, 100, false, true);

-- ------------------------------------------------------------ 2. publish
CREATE OR REPLACE FUNCTION public.publish_listing(p_listing_id uuid, p_certified uuid[] DEFAULT NULL,
                                       p_language text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.listings%ROWTYPE;
  v_cov uuid[];
  v_val jsonb;
  v_country char(2);
  v_market  public.market_settings%ROWTYPE;
  v_frees   timestamptz;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'post');
  -- C2a (Part C): a staff pause on posting closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);

  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
  IF NOT FOUND OR v_row.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_row.status NOT IN ('draft','rejected') THEN
    PERFORM public.door_refuse('illegalTransition', v_row.status || '-screening');
  END IF;
  -- Stage 2 (A4) — a refused ad is not sent again without limit: in a market that decides automatically, the day's refusals by the
  -- machine's passes stop it at the dial. A person's refusal is not counted: a person is not probed.
  IF v_row.status = 'rejected' AND public.screening_dial('auto_decide.listing', v_row.home_country_code) <> 0 THEN
    IF (SELECT count(*) FROM public.screening_verdicts sv
         WHERE sv.item_kind = 'listing' AND sv.item_id = p_listing_id AND sv.decision = 'refuse' AND sv.pass <> 'person'
           AND sv.created_at > now() - interval '24 hours')
       >= public.screening_dial('refused_tries.per_day', v_row.home_country_code) THEN
      PERFORM public.door_refuse('tooManyTries');
    END IF;
  END IF;

  -- M5 step 20 — the home-country check (bundle 3 step 12) and the naming
  -- check (step 22) live in the judge at step 8, so their refusals arrive
  -- with any others.
  SELECT array_agg(ll.location_id) INTO v_cov
    FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id;

  v_val := public.validate_listing_draft(v_uid, 8::smallint, v_row.category_id, v_row.title,
             v_row.description, v_row.video_url, v_row.attributes, v_row.price_mode,
             v_row.price_amount, v_row.price_currency, v_row.price_period,
             v_row.poster_expires_at, v_cov, v_row.contact_pref, v_row.attributes,
             v_row.price_bp, v_row.price_negotiable, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;

  -- cursor-s2f1 (contract 17 (c)): a banned contact is refused, writes nothing of the ad, and opens a case
  IF public.listing_contact_banned(v_uid, v_row.contact_pref) THEN
    RETURN jsonb_build_object('ok', false, 'refusals', jsonb_build_array(
      jsonb_build_object('field', 'contact', 'reason', 'contactNotAccepted')));
  END IF;

  -- P-2 (a) M-1b (D305) — the free baseline: an ad at the baseline level publishes only while the seller's
  -- committed baseline ads in the ad's country (its primary place) are under the market's free_regular_ads.
  IF v_row.tier = public.baseline_level_key() THEN
    SELECT loc.country_code INTO v_country FROM public.locations loc WHERE loc.id = coalesce(v_row.location_id, v_cov[1]);
    IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotPlaced'); END IF;
    v_market := public.market_settings_for(v_country);
    IF public.seller_regular_live(v_uid, v_country) >= v_market.free_regular_ads THEN
      RETURN jsonb_build_object('ok', false, 'refusals', jsonb_build_array(
        jsonb_build_object('field', 'slots', 'reason', 'noFreeSlot', 'detail', v_market.free_regular_ads)));
    END IF;
  END IF;

  -- cursor-s2f1 (contract 19): a new seller's day. An ad's first publish counts; one already sent is not counted again.
  -- Two publishes of one person wait for each other on the post dial's row (door_context), so one count is read at a time.
  IF v_row.published_first_at IS NULL AND public.seller_level(v_uid) = 'new' THEN
    SELECT l.published_first_at + interval '24 hours' INTO v_frees FROM public.listings l
     WHERE l.seller_id = v_uid AND l.published_first_at > now() - interval '24 hours'
     ORDER BY l.published_first_at DESC
    OFFSET public.dial_in_market('posts_per_day.new', v_row.home_country_code)::integer - 1 LIMIT 1;
    IF FOUND THEN
      RETURN jsonb_build_object('ok', false, 'refusals', jsonb_build_array(
        jsonb_build_object('field', 'slots', 'reason', 'dailyCap', 'detail', v_frees)));
    END IF;
  END IF;

  -- Bundle 22 turn 4 (L1 v2 item 4) — the acceptance and the publishing certification, before anything is written.
  PERFORM public.legal_certify(v_uid, p_listing_id, 'publish', p_certified, p_language);

  UPDATE public.listings SET
    status = 'screening',
    published_first_at = coalesce(published_first_at, now()),
    draft_step = 8,
    attested_at = now(),  -- M5 step 19 — the seller's statement, stamped on every publish
    updated_at = now()
  WHERE id = p_listing_id;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_uid, 'state',
            jsonb_build_object('status', v_row.status),
            jsonb_build_object('status', 'screening'), v_uid);

  -- Stage 2 (A4) — a refused ad its seller sends again leaves its appeal behind: the trigger screening_appeal_left closes each open appeal of
  -- the ad, in this same transaction; this door holds no loop of its own.

  RETURN jsonb_build_object('ok', true, 'status', 'screening');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('publish_listing', 'post', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.publish_listing(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_listing(uuid, uuid[], text) TO authenticated, service_role;
DO $cut_publish$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.publish_listing(uuid,uuid[],text)'::regprocedure)
     IS DISTINCT FROM '11462206b72f8b41043008e579ce2208' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 17: the new publish_listing is not the body this file names';
  END IF;
END
$cut_publish$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the grants stand as before.
--   (b) at a scratch market's own dial of 2, a new seller with two first publishes in the day is answered dailyCap with the
--       time the older one frees; the draft stays a draft.
--   (c) with one of the two older than the day, the cap does not answer; nor for a refused ad sent again; nor for a
--       seller who is established. Past the cap the door goes on to the certification, whose own refusal is another word.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_q      uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_again  uuid := gen_random_uuid();
  v_one    uuid := gen_random_uuid();
  v_two    uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_claims text;
  v_ans    jsonb;
  v_why    text;
  v_got    text := '';
BEGIN
  IF NOT has_function_privilege('authenticated', 'public.publish_listing(uuid,uuid[],text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.publish_listing(uuid,uuid[],text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 17 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1d-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 17 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, email_confirmed_at, created_at, updated_at)
    VALUES (v_q, v_tag || '-q@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('posts_per_day.new', v_code, 2, 1, 100, false, true);
    UPDATE public.user_directory d SET home_country_code = v_code, country_source = 'user_confirmed' WHERE d.user_id = v_q
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_alias = 'e2e' || substr(v_hex, 1, 12), first_name = 'Scratch', last_name = 'Person' WHERE p.user_id = v_q
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 price_mode, price_amount, price_currency, contact_pref)
    VALUES (v_draft, v_q, v_cat, v_city, v_tag || ' draft ad', 'scratch description of the draft ad', v_code, 'draft', 'fixed', 100,
            v_cur, jsonb_build_object('messages', true));
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_first_at, price_mode, price_amount, price_currency, contact_pref)
    SELECT x.id, v_q, v_cat, v_city, v_tag || ' ' || x.name || ' ad', 'scratch description of an ad', v_code, x.status,
           now() - x.age, 'fixed', 100, v_cur, jsonb_build_object('messages', true)
      FROM (VALUES (v_one, 'first', 'sold', interval '5 hours'), (v_two, 'second', 'sold', interval '1 hour'),
                   (v_again, 'refused', 'rejected', interval '3 days')) AS x(id, name, status, age);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_draft, v_city, 1), (v_again, v_city, 1);
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_q, 'post', 1000) ON CONFLICT DO NOTHING;
    v_claims := json_build_object('sub', v_q::text, 'role', 'authenticated', 'aal', 'aal1')::text;

    -- (b)
    PERFORM set_config('request.jwt.claims', v_claims, true);
    v_ans := public.publish_listing(v_draft, NULL, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (v_ans ->> 'ok') || ':' || coalesce(v_ans -> 'refusals' -> 0 ->> 'field', v_ans ->> 'message')
             || ':' || coalesce(v_ans -> 'refusals' -> 0 ->> 'reason', '-')
             || ':' || coalesce(((v_ans -> 'refusals' -> 0 ->> 'detail')::timestamptz = now() + interval '19 hours')::text, '-')
             || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_draft);
    IF v_got IS DISTINCT FROM 'false:slots:dailyCap:true draft' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 17 proof (b): %', v_got;
    END IF;

    -- (c) a refused ad sent again; one of the two now older than the day; an established seller
    PERFORM set_config('request.jwt.claims', v_claims, true);
    BEGIN
      v_why := coalesce(public.publish_listing(v_again, NULL, NULL) -> 'refusals' -> 0 ->> 'reason', '-');
    EXCEPTION WHEN raise_exception THEN
      v_why := SQLERRM;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (v_why <> 'dailyCap')::text;
    UPDATE public.listings SET status = 'draft', published_first_at = NULL WHERE id = v_again AND seller_id = v_q;
    UPDATE public.listings SET published_first_at = now() - interval '25 hours' WHERE id = v_one AND seller_id = v_q;
    PERFORM set_config('request.jwt.claims', v_claims, true);
    BEGIN
      v_why := coalesce(public.publish_listing(v_again, NULL, NULL) -> 'refusals' -> 0 ->> 'reason', '-');
    EXCEPTION WHEN raise_exception THEN
      v_why := SQLERRM;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (v_why <> 'dailyCap')::text;
    UPDATE public.profiles p SET created_at = now() - interval '100 days' WHERE p.user_id = v_q
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.listings SET status = 'sold', published_first_at = now() - interval '2 hours', published_at = now() - interval '2 hours'
     WHERE id IN (v_one, v_two, v_again) AND seller_id = v_q;
    UPDATE public.listings SET status = 'draft', published_first_at = NULL, published_at = NULL WHERE id = v_draft AND seller_id = v_q;
    v_got := v_got || ' ' || public.seller_level(v_q);
    PERFORM set_config('request.jwt.claims', v_claims, true);
    BEGIN
      v_why := coalesce(public.publish_listing(v_draft, NULL, NULL) -> 'refusals' -> 0 ->> 'reason', '-');
    EXCEPTION WHEN raise_exception THEN
      v_why := SQLERRM;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (v_why <> 'dailyCap')::text;
    IF v_got IS DISTINCT FROM 'true true established true' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 17 proof (c): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 17 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040900') ON CONFLICT DO NOTHING;
