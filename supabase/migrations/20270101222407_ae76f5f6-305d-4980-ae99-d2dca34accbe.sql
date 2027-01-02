-- cursor-s2f1, file 15 — A BANNED CONTACT IS REFUSED AT PUBLISH AND AT EDIT (brief docs/governance/briefs/cursor-s2f1.md,
-- contract 17 (c); DEC-457).
--   publish_listing and edit_my_listing refuse an ad whose contact is on the ban list, as { field: contact,
--   reason: contactNotAccepted }, write nothing of the ad, and open one ban_return case for the person. No account is stopped
--   by the machine.
-- e2e-areas: posting, my-listings, admin-standing

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102030600') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15: the mark 20270102030600 must be applied first';
  END IF;
  IF to_regprocedure('public.listing_contact_banned(uuid,jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15: already applied';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the one question both doors ask
CREATE FUNCTION public.listing_contact_banned(p_person uuid, p_pref jsonb)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $banned$
DECLARE
  v_key text;
  v_hit uuid;
BEGIN
  FOREACH v_key IN ARRAY ARRAY['phone', 'phone2', 'telegram', 'whatsapp'] LOOP
    v_hit := public.ban_mark_hit('contact', p_pref -> v_key ->> 'value');
    IF v_hit IS NOT NULL THEN
      -- staff judge the person; the ad is refused either way
      PERFORM public.account_case_open(p_person, 'ban_return', 'contact', NULL, jsonb_build_object('ban', v_hit));
      RETURN true;
    END IF;
  END LOOP;
  RETURN false;
END
$banned$;
REVOKE ALL ON FUNCTION public.listing_contact_banned(uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_contact_banned(uuid, jsonb) TO service_role;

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
     IS DISTINCT FROM '1df35d709e13f010185a1b6c5e5fdc5b' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15: the new publish_listing is not the body this file names';
  END IF;
END
$cut_publish$;

-- ------------------------------------------------------------ 3. edit
DO $cut_edit_my_listing$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'  v_attrs := coalesce(v_val->''attrs'', ''{}''::jsonb);\n',
      E'  -- cursor-s2f1 (contract 17 (c)): a banned contact is refused, writes nothing of the ad, and opens a case\n  IF public.listing_contact_banned(v_uid, v_contact) THEN\n    RETURN jsonb_build_object(''ok'', false, ''refusals'', jsonb_build_array(\n      jsonb_build_object(''field'', ''contact'', ''reason'', ''contactNotAccepted'')));\n  END IF;\n  v_attrs := coalesce(v_val->''attrs'', ''{}''::jsonb);\n']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure)
     IS DISTINCT FROM '9efc097abcb1ecbdb115d2dae0ecec5a' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15: the live edit_my_listing is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 15: the part % of edit_my_listing to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure)
     IS DISTINCT FROM '5e34b4f369d2846245eeed74658e5f68' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15: the new edit_my_listing is not the body this file names';
  END IF;
END
$cut_edit_my_listing$;
REVOKE ALL ON FUNCTION public.edit_my_listing(uuid, jsonb, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.edit_my_listing(uuid, jsonb, uuid[], text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the helper is the service's alone.
--   (b) a draft with a banned phone is refused at publish, stays a draft, and one case stands; sent again, still one.
--   (c) an edit that puts the banned phone on a live ad is refused and writes nothing.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_p      uuid := gen_random_uuid();
  v_q      uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_live   uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_phone  text;
  v_pref   jsonb;
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.listing_contact_banned(uuid,jsonb)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.publish_listing(uuid,uuid[],text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1q-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_phone := '+999' || lpad((('x' || substr(v_hex, 1, 7))::bit(28)::integer)::text, 9, '0');
    v_pref := jsonb_build_object('messages', true, 'phone', jsonb_build_object('show', true, 'value', v_phone));
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 15 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, phone, raw_user_meta_data, aud, role, email_confirmed_at, created_at, updated_at)
    VALUES (v_p, v_tag || '-p@example.invalid', substr(v_phone, 2), '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now()),
           (v_q, v_tag || '-q@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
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
    UPDATE public.user_directory d SET home_country_code = v_code, country_source = 'user_confirmed' WHERE d.user_id = v_q
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_alias = 'e2e' || substr(v_hex, 1, 12), first_name = 'Scratch', last_name = 'Person' WHERE p.user_id = v_q
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 price_mode, price_amount, price_currency, contact_pref)
    VALUES (v_draft, v_q, v_cat, v_city, v_tag || ' draft ad', 'scratch description of the draft ad', v_code, 'draft', 'fixed', 100, v_cur, v_pref);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency, contact_pref)
    VALUES (v_live, v_q, v_cat, v_city, v_tag || ' live ad', 'scratch description of the live ad', v_code, 'active', now(), now(),
            now() + interval '10 days', 'fixed', 100, v_cur, jsonb_build_object('messages', true));
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_draft, v_city, 1), (v_live, v_city, 1);
    PERFORM public.account_action_apply(v_p, 'ban', NULL, 'scratch reason of a ban', NULL, NULL);

    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_q::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_ans := public.publish_listing(v_draft, NULL, NULL);
    v_got := (v_ans ->> 'ok') || ':' || coalesce(v_ans -> 'refusals' -> 0 ->> 'field', v_ans ->> 'message') || ':' || coalesce(v_ans -> 'refusals' -> 0 ->> 'reason', '-');
    v_ans := public.publish_listing(v_draft, NULL, NULL);
    v_got := v_got || ' ' || coalesce(v_ans -> 'refusals' -> 0 ->> 'reason', v_ans ->> 'message');
    v_ans := public.edit_my_listing(v_live, jsonb_build_object('contact_pref', v_pref));
    v_got := v_got || ' ' || coalesce(v_ans -> 'refusals' -> 0 ->> 'reason', v_ans ->> 'message', v_ans ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(l.status || ':' || (l.contact_pref ? 'phone')::text, ',' ORDER BY l.status) FROM public.listings l WHERE l.seller_id = v_q)
             || ' ' || (SELECT count(*)::text FROM public.staff_cases c WHERE c.person_id = v_q AND c.kind = 'ban_return');
    IF v_got IS DISTINCT FROM 'false:contact:contactNotAccepted contactNotAccepted contactNotAccepted active:false,draft:true 1' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 15 proof (b, c): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 15 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102030700') ON CONFLICT DO NOTHING;
