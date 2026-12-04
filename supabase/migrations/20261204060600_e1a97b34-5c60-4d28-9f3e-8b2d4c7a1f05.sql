-- Cursor stage 2, pull request A, part 4, file 7 of 8 — A PERSON'S DECISION OF AN EXCEPTION AND OF AN APPEAL (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part C; docs/governance/stage2-spec.md §Reports and appeals).
--   1. admin_decide_exception(listing, decision, reason) — screening:decide, dial staff_moderation, audit screening.exception_decide, country
--      row:listings.home_country_code: `release` or `refuse` for an ad in `held` (notHeld otherwise), through transition_listing_core to
--      `active` or `rejected` — the state machine writes the person's verdict. A release removes the hold's two keys from listings.screening in
--      the same transaction. Suspend, ban and lift are bundle 5's.
--   2. admin_decide_appeal(appeal, outcome, reason) — screening:decide, dial staff_moderation, audit screening.appeal_decide, country
--      row:screening_appeals.home_country_code: `upheld` or `overturned` for an open appeal that a person decides (a second appeal, or a first
--      appeal whose market's switch is off — screening_appeal_person_decides; any other: appealNotForPerson). `overturned` calls
--      transition_listing_core to `active` and nothing else (the core closes the appeal with the person's verdict); `upheld` writes a person's
--      refusal through screening_person_verdict and closes the appeal through screening_appeal_close_core. Either is refused staleAppeal when
--      the ad is no longer `rejected` with the content the appealed verdict judged (a decision on content nobody read is never written).
--   No door asks two resources: both ask screening:decide, whether the caller holds listings:review or not.
-- Chained after the mark 20261204070500; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070500') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 7: the mark 20261204070500 (file 6 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL
     OR to_regprocedure('public.screening_appeal_person_decides(smallint,text)') IS NULL
     OR to_regprocedure('public.screening_person_verdict(text,uuid,text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 7: the close core, the person-decides helper and the person verdict must exist';
  END IF;
  IF to_regprocedure('public.admin_decide_exception(uuid,text,text)') IS NOT NULL
     OR to_regprocedure('public.admin_decide_appeal(uuid,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 7: a function of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. admin_decide_exception
CREATE FUNCTION public.admin_decide_exception(p_listing uuid, p_decision text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_scope  character(2);
  v_reason text := btrim(coalesce(p_reason, ''));
  v_status text;
  v_to     text;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part C: a person releases or refuses an ad held for a person. screening:decide with its second factor, the dial
  -- staff_moderation, the authority over the ad's home country (matched, as the reviewer's door matches it).
  SELECT l.home_country_code INTO v_scope FROM public.listings l WHERE l.id = p_listing;
  PERFORM public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_scope, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('release', 'refuse') THEN PERFORM public.door_refuse('badValue', 'decision'); END IF;
  SELECT l.status INTO v_status FROM public.listings l WHERE l.id = p_listing FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('listingNotFound'); END IF;
  IF v_status <> 'held' THEN PERFORM public.door_refuse('notHeld'); END IF;
  v_to := CASE p_decision WHEN 'release' THEN 'active' ELSE 'rejected' END;
  -- the one state machine moves the ad and writes the person's verdict
  v_answer := public.transition_listing_core(p_listing, v_to);
  IF p_decision = 'release' THEN
    -- the hold ends with its two keys (a refusal keeps them: the ad stays kept as evidence)
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) - 'severe' - 'verdict_id' WHERE l.id = p_listing;
  END IF;
  PERFORM public.log_audit('screening.exception_decide', 'listings', p_listing::text,
    jsonb_build_object('decision', p_decision, 'from', 'held', 'to', v_to, 'reason', v_reason));
  RETURN v_answer;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_decide_exception', 'staff_moderation', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_decide_exception(uuid, text, text) IS
  'Cursor stage 2 A4, Part C: a person releases or refuses an ad held for a person, for screening:decide, through transition_listing_core; a release removes the hold''s keys from listings.screening.';
REVOKE ALL ON FUNCTION public.admin_decide_exception(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_exception(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. admin_decide_appeal
CREATE FUNCTION public.admin_decide_appeal(p_appeal uuid, p_outcome text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_scope   character(2);
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_appeal  public.screening_appeals%ROWTYPE;
  v_judged  text;
  v_status  text;
  v_seller  uuid;
  v_verdict uuid;
BEGIN
  -- Stage 2 (A4), Part C: a person decides an open appeal that a person decides. screening:decide with its second factor, the dial
  -- staff_moderation, the authority over the appeal's market (matched).
  SELECT a.home_country_code INTO v_scope FROM public.screening_appeals a WHERE a.id = p_appeal;
  PERFORM public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_scope, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_outcome IS NULL OR p_outcome NOT IN ('upheld', 'overturned') THEN PERFORM public.door_refuse('badValue', 'outcome'); END IF;
  SELECT * INTO v_appeal FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal that is not there, or no longer open, was settled while the person read it
  IF NOT FOUND OR v_appeal.state <> 'open' THEN PERFORM public.door_refuse('staleAppeal'); END IF;
  IF NOT public.screening_appeal_person_decides(v_appeal.level, v_appeal.home_country_code) THEN
    PERFORM public.door_refuse('appealNotForPerson');
  END IF;
  SELECT l.status, l.seller_id INTO v_status, v_seller FROM public.listings l WHERE l.id = v_appeal.listing_id FOR UPDATE;
  SELECT v.fingerprint INTO v_judged FROM public.screening_verdicts v WHERE v.id = v_appeal.verdict_id;
  -- the ad is still refused, with the content the appealed verdict judged
  IF NOT FOUND OR v_status IS DISTINCT FROM 'rejected'
     OR v_judged IS DISTINCT FROM public.screening_fingerprint('listing', v_appeal.listing_id) THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  -- DEC-403: a person never decides the appeal of their own ad
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF p_outcome = 'overturned' THEN
    -- the state machine moves the ad, writes the person's verdict and closes the appeal through the close core
    PERFORM public.transition_listing_core(v_appeal.listing_id, 'active');
  ELSE
    v_verdict := public.screening_person_verdict('listing', v_appeal.listing_id, 'refuse', v_uid);
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', v_verdict);
  END IF;
  PERFORM public.log_audit('screening.appeal_decide', 'listings', v_appeal.listing_id::text,
    jsonb_build_object('appeal', p_appeal, 'level', v_appeal.level, 'outcome', p_outcome, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'outcome', p_outcome);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_decide_appeal', 'staff_moderation', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_decide_appeal(uuid, text, text) IS
  'Cursor stage 2 A4, Part C: a person upholds or overturns an open appeal a person decides, for screening:decide; an overturn is transition_listing_core to active (the core closes the appeal), an upheld is a person''s refusal and the close core.';
REVOKE ALL ON FUNCTION public.admin_decide_appeal(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_appeal(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the two doors are definer, VOLATILE, search_path public, executable by authenticated and the service role and by no one else.
--   (b) every refusal answers its code and writes nothing (the ad, its verdicts, jobs, revisions, audit rows, appeals and readings as they were):
--       a member, a viewer and a holder of listings:review who holds no screening:decide (permissionDenied), a stale second factor (P0009),
--       noteRequired, noteTooLong, badValue (decision, outcome), listingNotFound, notHeld, ownListing, staleAppeal (an unknown appeal, a closed
--       one, changed content, an ad that is not refused), appealNotForPerson (a first appeal while its market's switch is on).
--   (c) a role that holds screening:decide and not listings:review releases a held ad (the hold's keys removed, one person's verdict, one state
--       revision, one audit row) and refuses another (its keys stay); it overturns an appeal (the ad active, one person's verdict, the appeal
--       overturned with it, one disagreement reading) and upholds another (a person's refusal, the appeal closed with it, the ad as it was).
--   (d) the holder of listings:review who holds no screening:decide is refused by both doors; the decider who holds no listings permission is
--       refused reviewerOnly by the reviewer's state machine on an ad in review (the doors' own limit, one resource each).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ', 'XY': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_a       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_v       uuid := gen_random_uuid();
  v_dl      uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_sw      uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_r       uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_users   uuid[];
  v_role_v  uuid;
  v_role_dl uuid;
  v_role_w  uuid;
  v_role_sw uuid;
  v_role_r  uuid;
  v_role_sa uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_n       integer;
  v_r0      text;
  v_fn      text;
  v_held1   uuid := gen_random_uuid();
  v_held2   uuid := gen_random_uuid();
  v_held3   uuid := gen_random_uuid();
  v_heldw   uuid := gen_random_uuid();
  v_scr     uuid := gen_random_uuid();
  v_act     uuid := gen_random_uuid();
  v_rej1    uuid := gen_random_uuid();
  v_rej2    uuid := gen_random_uuid();
  v_rej3    uuid := gen_random_uuid();
  v_rej4    uuid := gen_random_uuid();
  v_rej5    uuid := gen_random_uuid();
  v_rejw    uuid := gen_random_uuid();
  v_all     uuid[];
  v_vh1     uuid;
  v_vr      uuid;
  v_ap1     uuid;
  v_ap2     uuid;
  v_ap3     uuid;
  v_ap4     uuid;
  v_ap5     uuid;
  v_apw     uuid;
  v_apc     uuid;
  v_json    jsonb;
  v_case    record;
  v_got     text;
  v_before  text;
  v_pv      public.screening_verdicts%ROWTYPE;
BEGIN
  -- (a)
  FOR v_fn IN SELECT unnest(ARRAY['public.admin_decide_exception(uuid,text,text)', 'public.admin_decide_appeal(uuid,text,text)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2a4' || '7' || '-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_users := ARRAY[v_a, v_m, v_v, v_dl, v_w, v_sw, v_s, v_r];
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
    -- the staff: a viewer; a viewer who also holds the dials; a holder of all six; a viewer who holds the switch; a holder of listings:review
    -- (not screening); the super admin; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-dl', v_tag) RETURNING id INTO v_role_dl;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_role_w;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sw', v_tag) RETURNING id INTO v_role_sw;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_role_r;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_v, 'screening', 'view'), (v_role_dl, 'screening', 'view'), (v_role_dl, 'screening', 'dials'),
                   (v_role_w, 'screening', 'view'), (v_role_w, 'screening', 'decide'), (v_role_w, 'screening', 'dials'),
                   (v_role_w, 'screening', 'policy'), (v_role_w, 'screening', 'stop'), (v_role_w, 'screening', 'switch'),
                   (v_role_sw, 'screening', 'view'), (v_role_sw, 'screening', 'switch'), (v_role_r, 'listings', 'review'))
           AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_v, v_role_dl, v_role_w, v_role_sw, v_role_r)) <> 12 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof: a permission of the scratch roles is not declared';
    END IF;
    SELECT r.id INTO v_role_sa FROM public.roles r WHERE r.name = 'super_admin';
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_v, v_role_v, 'global'), (v_dl, v_role_dl, 'global'), (v_w, v_role_w, 'global'), (v_sw, v_role_sw, 'global'),
           (v_r, v_role_r, 'global'), (v_s, v_role_sa, 'global');
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id); the holder of all six
    -- has a second session whose factor is thirty minutes old
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_old, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(v_users) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_old, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s2a4_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_as(uuid, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_service() FROM PUBLIC;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.s2a4_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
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
    REVOKE ALL ON FUNCTION pg_temp.s2a4_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.s2a4_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_code(jsonb) FROM PUBLIC;
    v_all := ARRAY[v_held1, v_held2, v_held3, v_heldw, v_scr, v_act, v_rej1, v_rej2, v_rej3, v_rej4, v_rej5, v_rejw];
    -- one ad's whole state, for the refusals: the ad, its verdicts, jobs, revisions, audit rows, appeals and readings
    CREATE FUNCTION pg_temp.s2a4_snap(p_ad uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = p_ad)::text || '|'
                 || coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j WHERE j.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text)::text || '|'
                 || coalesce((SELECT string_agg(to_jsonb(x)::text, ',' ORDER BY x.id) FROM public.screening_appeals x WHERE x.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = p_ad)::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_snap(uuid) FROM PUBLIC;

    -- the ads: four held (one of them the decider's own), one in review, one live, five refused (one the decider's own) with their appeals
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT t.id, t.seller, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of ' || t.name, v_code, t.status, 'fixed', 100, v_cur
      FROM (VALUES (v_held1, v_a, 'held1', 'held'), (v_held2, v_a, 'held2', 'held'), (v_held3, v_a, 'held3', 'held'), (v_heldw, v_w, 'heldw', 'held'),
                   (v_scr, v_a, 'scr', 'screening'),
                   (v_rej1, v_a, 'rej1', 'rejected'), (v_rej2, v_a, 'rej2', 'rejected'), (v_rej3, v_a, 'rej3', 'rejected'),
                   (v_rej4, v_a, 'rej4', 'rejected'), (v_rej5, v_a, 'rej5', 'rejected'), (v_rejw, v_w, 'rejw', 'rejected')) AS t(id, seller, name, status);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_act, v_a, v_cat, v_city, v_tag || ' act', 'scratch description of act', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    -- the holds: the verdict that held each ad, and the two keys
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('listing', v_held1, v_held1, 'second', public.screening_fingerprint('listing', v_held1), 'hold',
            '[{"code":"trafficking","box":"title","evidence":"scratch"}]'::jsonb, 'e2e-rules', now() - interval '1 hour')
    RETURNING id INTO v_vh1;
    UPDATE public.listings SET screening = jsonb_build_object('severe', true, 'verdict_id', v_vh1, 'note', 'scratch') WHERE id IN (v_held1, v_held2, v_held3, v_heldw);
    -- the refusals each appeal stands on, for the content as it is now
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version, created_at)
    SELECT 'listing', t.id, t.id, 'first', public.screening_fingerprint('listing', t.id), 'refuse', 'e2e-rules', now() - interval '1 hour'
      FROM (VALUES (v_rej1), (v_rej2), (v_rej3), (v_rej4), (v_rej5), (v_rejw), (v_act)) AS t(id);
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'listing', v.item_id, v.item_id, v.id, (SELECT l.seller_id FROM public.listings l WHERE l.id = v.item_id), v_code, 'scratch sentence',
           CASE WHEN v.item_id = v_rej1 THEN 2 ELSE 1 END
      FROM public.screening_verdicts v WHERE v.item_id IN (v_rej1, v_rej2, v_rej3, v_rej4, v_rej5, v_rejw, v_act);
    SELECT a.id INTO v_ap1 FROM public.screening_appeals a WHERE a.item_id = v_rej1;
    SELECT a.id INTO v_ap2 FROM public.screening_appeals a WHERE a.item_id = v_rej2;
    SELECT a.id INTO v_ap3 FROM public.screening_appeals a WHERE a.item_id = v_rej3;
    SELECT a.id INTO v_ap4 FROM public.screening_appeals a WHERE a.item_id = v_rej4;
    SELECT a.id INTO v_ap5 FROM public.screening_appeals a WHERE a.item_id = v_rej5;
    SELECT a.id INTO v_apw FROM public.screening_appeals a WHERE a.item_id = v_rejw;
    -- a closed appeal, for the stale case (its own ad's refusal)
    SELECT v.id INTO v_vr FROM public.screening_verdicts v WHERE v.item_id = v_act;
    UPDATE public.screening_appeals SET state = 'upheld' WHERE item_id = v_act RETURNING id INTO v_apc;
    -- the content of rej4 changes after its verdict (the appeal is stale); rej5 is refused no more
    UPDATE public.listings SET title = v_tag || ' rej4 changed' WHERE id = v_rej4;
    UPDATE public.listings SET status = 'sold' WHERE id = v_rej5;

    -- (b) the refusals, one by one (who: m member, v viewer, r holder of listings:review, o holder of all six with a stale second factor, w holder
    -- of all six); each leaves the ad's whole state as it was. The switch is off: every first appeal is a person's.
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'm', v_held2, 'public.admin_decide_exception(%L, ''release'', ''why'')', 'permissionDenied'),
      (2, 'v', v_held2, 'public.admin_decide_exception(%L, ''release'', ''why'')', 'permissionDenied'),
      (3, 'r', v_held2, 'public.admin_decide_exception(%L, ''release'', ''why'')', 'permissionDenied'),
      (4, 'o', v_held2, 'public.admin_decide_exception(%L, ''release'', ''why'')', 'P0009'),
      (5, 'w', v_held2, 'public.admin_decide_exception(%L, ''release'', '' '')', 'noteRequired'),
      (6, 'w', v_held2, 'public.admin_decide_exception(%L, ''release'', repeat(''x'', 501))', 'noteTooLong'),
      (7, 'w', v_held2, 'public.admin_decide_exception(%L, ''maybe'', ''why'')', 'badValue:decision'),
      (8, 'w', v_held2, 'public.admin_decide_exception(%L, NULL, ''why'')', 'badValue:decision'),
      (9, 'w', v_scr, 'public.admin_decide_exception(%L, ''release'', ''why'')', 'notHeld'),
      (10, 'w', v_act, 'public.admin_decide_exception(%L, ''refuse'', ''why'')', 'notHeld'),
      (11, 'w', v_heldw, 'public.admin_decide_exception(%L, ''release'', ''why'')', 'ownListing'),
      (13, 'm', v_rej2, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'permissionDenied'),
      (14, 'v', v_rej2, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'permissionDenied'),
      (15, 'r', v_rej2, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'permissionDenied'),
      (16, 'o', v_rej2, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'P0009'),
      (17, 'w', v_rej2, 'public.admin_decide_appeal(%L, ''overturned'', '' '')', 'noteRequired'),
      (18, 'w', v_rej2, 'public.admin_decide_appeal(%L, ''overturned'', repeat(''x'', 501))', 'noteTooLong'),
      (19, 'w', v_rej2, 'public.admin_decide_appeal(%L, ''maybe'', ''why'')', 'badValue:outcome'),
      (20, 'w', v_rej2, 'public.admin_decide_appeal(%L, NULL, ''why'')', 'badValue:outcome'),
      (21, 'w', v_act, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'staleAppeal'),
      (22, 'w', v_rej4, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'staleAppeal'),
      (23, 'w', v_rej4, 'public.admin_decide_appeal(%L, ''upheld'', ''why'')', 'staleAppeal'),
      (24, 'w', v_rej5, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'staleAppeal'),
      (25, 'w', v_rejw, 'public.admin_decide_appeal(%L, ''overturned'', ''why'')', 'ownListing'),
      (26, 'w', v_rejw, 'public.admin_decide_appeal(%L, ''upheld'', ''why'')', 'ownListing'))
      AS t(n, who, ad, call, want)
    LOOP
      IF v_case.who = 'o' THEN PERFORM pg_temp.s2a4_as(v_w, v_old);
      ELSE
        PERFORM pg_temp.s2a4_as(CASE v_case.who WHEN 'm' THEN v_m WHEN 'v' THEN v_v WHEN 'r' THEN v_r ELSE v_w END);
      END IF;
      v_before := pg_temp.s2a4_snap(v_case.ad);
      -- the exception doors name the ad, the appeal doors the ad's appeal
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(format(v_case.call,
                 CASE WHEN v_case.n >= 13 THEN (SELECT a.id FROM public.screening_appeals a WHERE a.item_id = v_case.ad ORDER BY a.level, a.id LIMIT 1) ELSE v_case.ad END)));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap(v_case.ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (b): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;
    -- a thing that is not there: an ad or an appeal no row names
    PERFORM pg_temp.s2a4_as(v_w);
    v_got := pg_temp.s2a4_code(pg_temp.s2a4_call('public.admin_decide_exception(gen_random_uuid(), ''release'', ''why'')'));
    IF v_got IS DISTINCT FROM 'listingNotFound' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (b): an unknown ad answered %', v_got;
    END IF;
    v_got := pg_temp.s2a4_code(pg_temp.s2a4_call('public.admin_decide_appeal(gen_random_uuid(), ''overturned'', ''why'')'));
    IF v_got IS DISTINCT FROM 'staleAppeal' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (b): an unknown appeal answered %', v_got;
    END IF;
    -- a closed appeal is stale too (case 21 names the closed one through its ad; here it is named itself)
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.admin_decide_appeal(%L, ''upheld'', ''why'')', v_apc))) IS DISTINCT FROM 'staleAppeal' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (b): a closed appeal was decided';
    END IF;
    -- a first appeal while its market's switch is on is the second AI's, not a person's
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.s2a4_as(v_w);
    v_before := pg_temp.s2a4_snap(v_rej2);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.admin_decide_appeal(%L, ''upheld'', ''why'')', v_ap2))) IS DISTINCT FROM 'appealNotForPerson'
       OR pg_temp.s2a4_snap(v_rej2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (b): a first appeal of a market that decides automatically was decided by a person';
    END IF;
    -- a second appeal is a person's whatever the switch says
    v_json := public.admin_decide_appeal(v_ap1, 'upheld', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (b): a second appeal was not decided with the switch on: %', v_json;
    END IF;
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.s2a4_as(v_w);

    -- (c) the decider who is not a reviewer
    v_json := public.admin_decide_exception(v_held1, 'release', 'scratch reason');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_held1 AND v.pass = 'person';
    IF (v_json ->> 'status') IS DISTINCT FROM 'active' OR (SELECT l.status FROM public.listings l WHERE l.id = v_held1) <> 'active'
       OR (SELECT l.screening ? 'severe' OR l.screening ? 'verdict_id' FROM public.listings l WHERE l.id = v_held1)
       OR (SELECT l.screening ->> 'note' FROM public.listings l WHERE l.id = v_held1) IS DISTINCT FROM 'scratch'
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_held1 AND v.pass = 'person') <> 1
       OR v_pv.decision IS DISTINCT FROM 'pass' OR v_pv.reviewer IS DISTINCT FROM v_w
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.exception_decide' AND a.entity_id = v_held1::text AND a.actor_id = v_w
                                                      AND a.meta ->> 'decision' = 'release' AND a.meta ->> 'reason' = 'scratch reason') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (c): the release is wrong: %', v_json;
    END IF;
    v_json := public.admin_decide_exception(v_held2, 'refuse', 'scratch reason');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_held2 AND v.pass = 'person';
    IF (v_json ->> 'status') IS DISTINCT FROM 'rejected' OR (SELECT l.status FROM public.listings l WHERE l.id = v_held2) <> 'rejected'
       OR NOT (SELECT l.screening ? 'severe' AND l.screening ? 'verdict_id' FROM public.listings l WHERE l.id = v_held2)
       OR v_pv.decision IS DISTINCT FROM 'refuse' OR v_pv.reviewer IS DISTINCT FROM v_w THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (c): the refusal is wrong: %', v_json;
    END IF;
    -- the overturn of a first appeal (the switch is off): the ad active, one person's verdict, the appeal closed with it, one reading
    v_json := public.admin_decide_appeal(v_ap2, 'overturned', 'scratch reason');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_rej2 AND v.pass = 'person';
    IF (v_json ->> 'outcome') IS DISTINCT FROM 'overturned' OR (SELECT l.status FROM public.listings l WHERE l.id = v_rej2) <> 'active'
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_rej2 AND v.pass = 'person') <> 1 OR v_pv.decision IS DISTINCT FROM 'pass'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap2 AND a.state = 'overturned' AND a.answer_verdict_id = v_pv.id)
       OR (SELECT count(*) FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = v_rej2 AND rd.reason = 'disagreement') <> 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.appeal_decide' AND a.entity_id = v_rej2::text AND a.actor_id = v_w
                         AND a.meta ->> 'outcome' = 'overturned' AND a.meta ->> 'appeal' = v_ap2::text) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (c): the overturn is wrong: %', v_json;
    END IF;
    -- the upheld appeal: a person's refusal, the appeal closed with it, the ad as it was
    v_json := public.admin_decide_appeal(v_ap3, 'upheld', 'scratch reason');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_rej3 AND v.pass = 'person';
    IF (v_json ->> 'outcome') IS DISTINCT FROM 'upheld' OR (SELECT l.status FROM public.listings l WHERE l.id = v_rej3) <> 'rejected'
       OR v_pv.decision IS DISTINCT FROM 'refuse' OR v_pv.reviewer IS DISTINCT FROM v_w
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap3 AND a.state = 'upheld' AND a.answer_verdict_id = v_pv.id)
       OR EXISTS (SELECT 1 FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = v_rej3) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (c): the upheld appeal is wrong: %', v_json;
    END IF;
    -- the same appeal decided again is stale
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.admin_decide_appeal(%L, ''overturned'', ''why'')', v_ap3))) IS DISTINCT FROM 'staleAppeal' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (c): an appeal was decided twice';
    END IF;

    -- (d) the state machine's own limit for a decider who holds no listings permission: an ad in review stays the reviewer's
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.transition_listing_core(%L, ''active'')', v_scr))) IS DISTINCT FROM 'reviewerOnly:screening-active'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_scr) <> 'screening' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof (d): a decider moved an ad out of ordinary review';
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-7-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-7-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2a47-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR to_regprocedure('pg_temp.s2a4_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 7 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070600') ON CONFLICT DO NOTHING;
