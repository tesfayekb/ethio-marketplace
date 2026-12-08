-- Cursor stage 2, pull request B, part 2 (second half, second task), file 4 of 4 — THE SELLER'S RESULT ANSWERS ITS APPEAL'S ID (brief
-- docs/governance/briefs/cursor-stage2-b4.md, Part A, INC-1520).
--   my_listing_result(uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the live body (md5
--   110c58c265da93ce526c6dbd25c1a2b9; the redeclared body's is 636ad836fc28e557c13a277f5289ec1d, checked in the proof) but for one key:
--   1. the appeal object gains `appeal_id`: the id of the appeal row whose `level` and `state` the object answers today (the newest appeal of the
--      ad's present content, its highest level). The seller's screen names the appeal it asks a person on by this id (appeal_to_person takes an
--      appeal id), never by a guess. An ad with no appeal answers `appeal: null` as before. Nothing else of the body changes.
-- Chained after the AI call log's file of this task; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11,
-- law 12, law 13, CF-SQL-1.
-- e2e-areas: my-listings, admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208050200') THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 4: the previous mark 20261208050200 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_listing_result(uuid)'::regprocedure)
     IS DISTINCT FROM '110c58c265da93ce526c6dbd25c1a2b9' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 4: the live my_listing_result body is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.my_listing_result(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx := public.door_context('reader');
  v_uid    uuid := v_ctx.uid;
  v_l      public.listings%ROWTYPE;
  v_v      public.screening_verdicts%ROWTYPE;
  v_fp     text;
  v_chk    jsonb;
  v_out    jsonb;
  v_appeal record;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT * INTO v_l FROM public.listings l WHERE l.id = p_listing;
  -- One answer for "not yours" and "not there", so the door tells nobody which ads exist.
  IF NOT FOUND OR v_l.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  v_fp := public.screening_fingerprint('listing', p_listing);
  SELECT * INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = 'listing' AND v.item_id = p_listing AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  -- a decision is told only once it was applied: the ad is in the state it maps to (a shadow verdict's ad still waits in review)
  IF NOT FOUND OR v_l.status IS DISTINCT FROM public.screening_decision_status(v_v.decision) THEN
    RETURN jsonb_build_object('decision', NULL);
  END IF;
  v_out := jsonb_build_object('decision', v_v.decision, 'by', CASE WHEN v_v.pass = 'person' THEN 'person' ELSE 'automatic' END);
  IF v_v.decision IN ('refuse', 'reduce') THEN
    v_out := v_out || jsonb_build_object('codes', coalesce((
      SELECT jsonb_agg(jsonb_build_object('code', e ->> 'code', 'kind', p.kind, 'box', e ->> 'box') ORDER BY o)
        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> 'code'), '[]'::jsonb));
  END IF;
  IF v_v.decision = 'refuse' THEN
    SELECT a.id, a.level, a.state INTO v_appeal
      FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
     WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND av.fingerprint = v_fp
     ORDER BY a.level DESC LIMIT 1;
    v_chk := public.screening_appeal_check(p_listing);
    v_out := v_out || jsonb_build_object(
      'appeal', CASE WHEN v_appeal.level IS NULL THEN NULL ELSE jsonb_build_object('appeal_id', v_appeal.id, 'level', v_appeal.level, 'state', v_appeal.state) END,
      'may_appeal', (v_chk ->> 'refusal') IS NULL,
      'appeal_last_day', CASE WHEN (v_chk ->> 'refusal') IS NULL THEN v_chk -> 'last_day' END,
      'may_ask_person', EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
                                 WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND a.level = 1 AND av.fingerprint = v_fp
                                   AND public.screening_ask_check(a.id, v_uid) IS NULL));
  END IF;
  RETURN v_out;
END $function$;
COMMENT ON FUNCTION public.my_listing_result(uuid) IS
  'Cursor stage 2 A4 Part C and B4: the owner''s read of the decision applied to an ad — the decision, who made it, the codes of a refusal or a reduction, the appeal (its id, level and state) and whether one may be opened or a person asked. Never a number, a model, a rules version or an evidence piece.';
REVOKE ALL ON FUNCTION public.my_listing_result(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_result(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to anon and PUBLIC, open to authenticated and the service role, definer, stable, search_path public, the body as declared.
--   (b) a refused ad whose first appeal the second AI upheld: the appeal object holds exactly appeal_id, level and state, `appeal_id` is the appeal's
--       own id, `may_ask_person` is true, and appeal_to_person called with that id as the seller answers ok and writes the level 2 appeal (the round
--       trip the seller's screen makes); read again, the object names the level 2 row (its id, level 2) and may_ask_person is false.
--   (c) the rest of the answer as it was: the same keys for a refusal with an appeal, `appeal: null` for a refusal with none, no appeal keys for an
--       approval, and `{decision: null}` for an ad in review.
--   (d) the refusals as they were: a stranger and an ad no row holds are refused notYourListing, a caller with no session notSignedIn.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_a       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_users   uuid[];
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_ad      uuid;
  v_ap      uuid;
  v_ap2     uuid;
  v_json    jsonb;
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.my_listing_result(uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.my_listing_result(uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.my_listing_result(uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.my_listing_result(uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.my_listing_result(uuid)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (a): the grants or flags of my_listing_result differ';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_listing_result(uuid)'::regprocedure)
     IS DISTINCT FROM '636ad836fc28e557c13a277f5289ec1d' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (a): the body of my_listing_result is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b44-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_users := ARRAY[v_a, v_m];
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(v_users) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(v_users) u;

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b4_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', p_user::text)::text, true)
    $as$;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.b4_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    -- the code of an answer: 'ok', the envelope's message, or a reader's raised code
    CREATE FUNCTION pg_temp.b4_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' AND left(p_json ->> 'refused', 1) = '{'
          THEN (p_json ->> 'refused')::jsonb ->> 'message'
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN p_json ->> 'refused'
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b4_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b4_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b4_code(jsonb) FROM PUBLIC;
    -- the seller's own prerequisites for the owner doors (as the doors of file 3 of cursor-stage2-a4 are proved): acceptances, the dials, the country, the names
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_a, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_a, d, 1000 FROM unnest(ARRAY['post', 'revise', 'draft', 'appeal']) d;
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller', seller_alias = 'Scratch Beta ' || substr(v_hex, 1, 6)
     WHERE p.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    -- the scratch market's own rows: its switch, off, and the appeal window (the site's rows are never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('appeal.window_days', v_code, 14, 7, 30, false, true);
    -- an ad, a verdict for its present content, an appeal (the shapes of cursor-stage2-a4 file 10's proof)
    CREATE FUNCTION pg_temp.b4_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b44%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b44 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    CREATE FUNCTION pg_temp.b4_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval) RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', 'scratch-rules', now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    CREATE FUNCTION pg_temp.b4_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    -- a refused ad whose first appeal the second AI upheld (the answering verdict is the AI's): the ask for a person may be made; returns the appeal
    CREATE FUNCTION pg_temp.b4_settled(p_name text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $st$
    DECLARE
      v_id uuid := pg_temp.b4_ad(p_name, 'rejected', p_seller);
      v_vd uuid := pg_temp.b4_verdict(v_id, 'first', 'refuse', interval '3 hours');
      v_ap uuid := pg_temp.b4_appeal(v_id, v_vd, 1::smallint);
      v_av uuid := pg_temp.b4_verdict(v_id, 'appeal', 'refuse', interval '1 hour');
    BEGIN
      PERFORM public.screening_appeal_close_core(v_ap, 'upheld', v_av);
      RETURN v_ap;
    END
    $st$;
    REVOKE ALL ON FUNCTION pg_temp.b4_ad(text, text, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b4_verdict(uuid, text, text, interval) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b4_appeal(uuid, uuid, smallint) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b4_settled(text, uuid) FROM PUBLIC;

    -- (b) the appeal's id, and the round trip the seller's screen makes
    v_ap := pg_temp.b4_settled('own1', v_a);
    SELECT a.listing_id INTO v_ad FROM public.screening_appeals a WHERE a.id = v_ap;
    PERFORM pg_temp.b4_as(v_a);
    v_json := public.my_listing_result(v_ad);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'appeal') k) IS DISTINCT FROM ARRAY['appeal_id', 'level', 'state']
       OR (v_json -> 'appeal' ->> 'appeal_id') IS DISTINCT FROM v_ap::text
       OR (v_json -> 'appeal' ->> 'level') IS DISTINCT FROM '1' OR (v_json -> 'appeal' ->> 'state') IS DISTINCT FROM 'upheld'
       OR (v_json ->> 'may_ask_person') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (b): the appeal object of a settled first appeal is not its id, level and state with the ask open: %', v_json;
    END IF;
    v_json := public.appeal_to_person((v_json -> 'appeal' ->> 'appeal_id')::uuid);
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (v_json ->> 'level') IS DISTINCT FROM '2'
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_ad) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals b WHERE b.item_id = v_ad AND b.level = 2 AND b.state = 'open' AND b.appellant_id = v_a) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (b): the ask by the result''s appeal id did not write the level 2 appeal: %', v_json;
    END IF;
    SELECT b.id INTO v_ap2 FROM public.screening_appeals b WHERE b.item_id = v_ad AND b.level = 2;
    v_json := public.my_listing_result(v_ad);
    IF (v_json -> 'appeal' ->> 'appeal_id') IS DISTINCT FROM v_ap2::text OR (v_json -> 'appeal' ->> 'level') IS DISTINCT FROM '2'
       OR (v_json ->> 'may_ask_person') IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (b): the result after the ask does not name the level 2 appeal with the ask closed: %', v_json;
    END IF;

    -- (c) the rest of the answer as it was
    v_ad := pg_temp.b4_ad('own2', 'rejected', v_a);
    PERFORM pg_temp.b4_verdict(v_ad, 'first', 'refuse', interval '2 hours');
    v_json := public.my_listing_result(v_ad);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k)
         IS DISTINCT FROM ARRAY['appeal', 'appeal_last_day', 'by', 'codes', 'decision', 'may_appeal', 'may_ask_person']
       OR v_json -> 'appeal' IS DISTINCT FROM 'null'::jsonb OR (v_json ->> 'decision') IS DISTINCT FROM 'refuse'
       OR (v_json ->> 'may_ask_person') IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (c): a refusal with no appeal did not answer appeal null with its keys as before: %', v_json;
    END IF;
    v_ad := pg_temp.b4_ad('own3', 'active', v_a);
    PERFORM pg_temp.b4_verdict(v_ad, 'second', 'pass', interval '2 hours');
    v_json := public.my_listing_result(v_ad);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['by', 'decision'] OR (v_json ->> 'decision') IS DISTINCT FROM 'pass' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (c): an approval did not answer its decision and its author alone: %', v_json;
    END IF;
    v_ad := pg_temp.b4_ad('own4', 'screening', v_a);
    v_json := public.my_listing_result(v_ad);
    IF v_json IS DISTINCT FROM '{"decision": null}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (c): an ad in review did not answer no decision: %', v_json;
    END IF;

    -- (d) the refusals as they were
    v_ap := pg_temp.b4_settled('own5', v_a);
    SELECT a.listing_id INTO v_ad FROM public.screening_appeals a WHERE a.id = v_ap;
    PERFORM pg_temp.b4_as(v_m);
    IF pg_temp.b4_code(pg_temp.b4_call(format('public.my_listing_result(%L)', v_ad))) IS DISTINCT FROM 'notYourListing'
       OR pg_temp.b4_code(pg_temp.b4_call('public.my_listing_result(gen_random_uuid())')) IS DISTINCT FROM 'notYourListing' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (d): a stranger or an unknown ad was not refused notYourListing';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.b4_code(pg_temp.b4_call(format('public.my_listing_result(%L)', v_ad))) IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof (d): a caller with no session was not refused notSignedIn';
    END IF;

    RAISE EXCEPTION 'stage2-b4-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b4-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b44-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users) OR email LIKE 'e2e-mig-s2b44-%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR to_regprocedure('pg_temp.b4_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208050300') ON CONFLICT DO NOTHING;
