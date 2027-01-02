-- cursor-s2f1, file 6 — NO AD IS LEFT BEHIND (brief docs/governance/briefs/cursor-s2f1.md, contract 8; INC-1976).
--   screening_unread_core queues every ad in screening whose market decides by itself and which has no waiting or running job and no
--   failed newest job; screening_unread_enqueue is the door of it: the minute run calls it for every market before it claims, and an ad it
--   finds this way is told to staff once as staff.item_unread, as staff.item_failed is. admin_open_screening_market, redeclared whole,
--   calls it for its market in the same transaction.
-- e2e-areas: admin-listings, posting

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180400') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 6: the mark 20270101180400 must be applied first';
  END IF;
  IF to_regprocedure('public.screening_unread_enqueue(character,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 6: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_open_screening_market(character,text)'))
     IS DISTINCT FROM 'fcb7a006e837d5365696df566e2cef7e' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 6: the live admin_open_screening_market is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the notice, in the form of staff.item_failed (no mail words yet)
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked)
SELECT 'staff.item_unread', e.audience, e.resource, e.action, e.hourly_cap, e.grp, e.priority, e.panel, e.locked
  FROM public.notice_events e WHERE e.event = 'staff.item_failed';
-- INC-1675: an event ahead of its lists has its e-mail row, switched off until its words land
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES ('staff.item_unread', 'email', false, false);

-- ------------------------------------------------------------ 2. the core and its door
CREATE FUNCTION public.screening_unread_core(p_country character, p_limit integer, p_tell boolean)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $unreadcore$
DECLARE
  v_ad record;
  v_n  integer := 0;
BEGIN
  -- the ads' rows are taken first and never waited for: one another hand holds is the next run's
  FOR v_ad IN
    SELECT l.id, l.home_country_code FROM public.listings l
     WHERE l.status = 'screening' AND (p_country IS NULL OR l.home_country_code = p_country)
       AND public.dial_in_market('auto_decide.listing', l.home_country_code) = 1
       AND NOT EXISTS (SELECT 1 FROM public.screening_jobs j
                        WHERE j.item_kind = 'listing' AND j.item_id = l.id AND j.state IN ('queued', 'claimed'))
       AND coalesce((SELECT j.state <> 'failed' FROM public.screening_jobs j
                      WHERE j.item_kind = 'listing' AND j.item_id = l.id AND j.appeal_id IS NULL
                      ORDER BY j.created_at DESC, j.id DESC LIMIT 1), true)
     ORDER BY l.updated_at, l.id
     LIMIT p_limit
       FOR NO KEY UPDATE OF l SKIP LOCKED
  LOOP
    PERFORM public.screening_enqueue('listing', v_ad.id);
    IF p_tell THEN
      PERFORM public.notify_emit('staff.item_unread', NULL, v_ad.home_country_code, v_ad.id::text,
                                 jsonb_build_object('listing', v_ad.id::text, 'kind', 'listing'));
    END IF;
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END
$unreadcore$;
REVOKE ALL ON FUNCTION public.screening_unread_core(character, integer, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_unread_core(character, integer, boolean) TO service_role;

CREATE FUNCTION public.screening_unread_enqueue(p_country character DEFAULT NULL, p_limit integer DEFAULT NULL)
RETURNS integer
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $unread$
  -- the minute run names no market and tells staff what it found; opening a market queues its own and tells nobody
  SELECT public.screening_unread_core(p_country, p_limit, p_country IS NULL)
$unread$;
REVOKE ALL ON FUNCTION public.screening_unread_enqueue(character, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_unread_enqueue(character, integer) TO service_role;

-- ------------------------------------------------------------ 3. the door that opens a market queues what waits in it
CREATE OR REPLACE FUNCTION public.admin_open_screening_market(p_country character, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_site   public.screening_dials%ROWTYPE;
  v_id     uuid;
  v_value  numeric;
BEGIN
  -- Stage 2 (A4), Part B: a market's switch goes on by this door alone, and only the super admin's hand opens it (DEC-561), whatever a role
  -- is later given; never while a dial row is unsealed (a pass mark nobody has set would let a number of zero decide). The site's own row
  -- is never set to 1 by any door.
  PERFORM public.door_context('staff', 'screening', 'switch', 'staff_config', NULL, 'global');
  IF NOT public.is_super_admin(auth.uid()) THEN PERFORM public.door_refuse('superAdminOnly'); END IF;
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_country IS NULL THEN PERFORM public.door_refuse('badValue', 'country'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN PERFORM public.door_refuse('unknownMarket'); END IF;
  SELECT * INTO v_site FROM public.screening_dials d WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownDial'); END IF;
  IF EXISTS (SELECT 1 FROM public.screening_dials d WHERE NOT d.sealed) THEN PERFORM public.door_refuse('passMarkUnsealed'); END IF;
  SELECT d.id, d.value INTO v_id, v_value FROM public.screening_dials d WHERE d.dial = 'auto_decide.listing' AND d.country_code = p_country FOR UPDATE;
  IF coalesce(v_value, v_site.value) = 1 THEN PERFORM public.door_refuse('alreadyOn'); END IF;
  IF v_id IS NOT NULL THEN
    UPDATE public.screening_dials d SET value = 1 WHERE d.id = v_id;
  ELSE
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', p_country, 1, v_site.floor, v_site.ceiling, true, true) RETURNING id INTO v_id;
  END IF;
  PERFORM public.log_audit('screening.market_open', 'screening_dials', v_id::text, jsonb_build_object('country', p_country, 'reason', v_reason));
  -- cursor-s2f1 (contract 8): the ads of the market that waited for a person are read by the judge now
  PERFORM public.screening_unread_enqueue(p_country, NULL);
  RETURN jsonb_build_object('ok', true, 'country', p_country);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_open_screening_market', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_open_screening_market(character, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_open_screening_market(character, text) TO authenticated, service_role;

DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.proname = 'admin_open_screening_market' AND p.pronamespace = 'public'::regnamespace)
     IS DISTINCT FROM 'f334e16d0f5e2b9e0748675d04ea93d4' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 6: the new admin_open_screening_market is not the body this file names';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the grants and the event's form.
--   (b) while the market's switch is off nothing is queued; opening it queues the ads with no job and no failed newest job, no other, and
--       tells nobody.
--   (c) the run that names no market tells staff once what it finds, and takes no more than its limit.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_s      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_job    uuid;
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.screening_unread_core(character,integer,boolean)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_unread_enqueue(character,integer)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_open_screening_market(character,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_open_screening_market(character,text)'::regprocedure, 'EXECUTE')
     OR (SELECT count(DISTINCT format('%s|%s|%s|%s|%s|%s', e.audience, e.resource, e.action, e.grp, e.priority, e.panel))
           FROM public.notice_events e WHERE e.event IN ('staff.item_failed', 'staff.item_unread')) <> 1
     OR (SELECT count(*) FROM public.notice_events e WHERE e.event = 'staff.item_unread') <> 1 THEN
    RAISE EXCEPTION 'cursor-s2f1 file 6 proof (a): the grants or the event differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1f-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || ARRAY[v_s]) u;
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
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], v_sl[g], v_cat, v_city, v_tag || ' ad ' || g, 'scratch description ' || g, v_code,
           CASE WHEN g = 5 THEN 'active' ELSE 'screening' END, now(), now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 7) g;
    DELETE FROM public.screening_jobs j WHERE j.item_id = ANY (v_ads) AND j.item_kind = 'listing' AND EXISTS (
      SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%');
    PERFORM public.screening_enqueue('listing', v_ads[2]);
    v_job := public.screening_enqueue('listing', v_ads[3]);
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed' WHERE j.id = v_job;
    v_job := public.screening_enqueue('listing', v_ads[4]);
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow' WHERE j.id = v_job;

    -- (b)
    v_got := public.screening_unread_core(v_code, NULL, true)::text;
    -- the door refuses while a dial is unsealed: the site's two pass marks are parked sealed inside this rolled-back block (DEC-350)
    UPDATE public.screening_dials SET value = 0.5, floor = 0, ceiling = 1, sealed = true WHERE dial IN ('first.pass_mark.new', 'second.pass_mark') AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
    INSERT INTO public.user_roles (user_id, role_id, scope_type) SELECT v_s, r.id, 'global' FROM public.roles r WHERE r.name = 'super_admin';
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_s, 'staff_config', 1000) ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := public.admin_open_screening_market(v_code, 'scratch reason');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || coalesce(v_ans ->> 'message', v_ans ->> 'ok')
             || ' ' || (SELECT string_agg(coalesce(x.states, '-'), ',' ORDER BY x.g)
                          FROM (SELECT g, (SELECT string_agg(j.state, '+' ORDER BY j.state) FROM public.screening_jobs j WHERE j.item_id = v_ads[g]) AS states
                                  FROM generate_series(1, 7) g) x)
             || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'staff.item_unread' AND n.cause = ANY (ARRAY(SELECT u::text FROM unnest(v_ads) u)));
    IF v_got IS DISTINCT FROM '0 true queued,queued,failed,done+queued,-,queued,queued 0' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 6 proof (b): %', v_got;
    END IF;

    -- (c) the telling form over the scratch market alone, so no other row is taken: two waiting, a limit of one
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow' WHERE j.item_id = ANY (v_ads[6:7]) AND j.state = 'queued';
    v_got := public.screening_unread_core(v_code, 1, true)::text;
    v_got := v_got || ' ' || public.screening_unread_core(v_code, NULL, true)::text;
    v_got := v_got || ' ' || public.screening_unread_core(v_code, NULL, true)::text;
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n
                               WHERE n.event = 'staff.item_unread' AND n.country_code = v_code AND n.cause = ANY (ARRAY(SELECT u::text FROM unnest(v_ads) u)));
    IF v_got IS DISTINCT FROM '1 1 0 2' THEN RAISE EXCEPTION 'cursor-s2f1 file 6 proof (c): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 6 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180500') ON CONFLICT DO NOTHING;
