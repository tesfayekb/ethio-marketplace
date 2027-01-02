-- cursor-s2f1, file 4 — THE ROAD IS CHOSEN BY THE REASON (brief docs/governance/briefs/cursor-s2f1.md, contracts 2 and 6).
--   report_listing, redeclared whole with the same arguments and refusals: under18 opens the check that exists, with reporter_limit's
--   limits, and its report ends with that check; alreadySold asks the seller (one notice for an ad in report_sold_days), and closes at
--   once on an ad already sold; a judged reason is read by the second judge when the ad's market decides by itself, the ad is live, its
--   newest decision is not a person's and the reporter's reports were not lately cleared report_unfounded_count times — settled at once by
--   a report's reading of the same content within report_reading_hours; anything else waits for a person. The ad's row is held while the
--   report is written, so two reporters queue one job. minor_case_check, redeclared whole, also finds the check of an ad's under-18
--   report. Four dials and the notice listing.sold_question.
-- e2e-areas: admin-listings, ad-page

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180200') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4: the mark 20270101180200 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.notice_events e WHERE e.event = 'listing.sold_question') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.report_listing(text,text,text)'))
     IS DISTINCT FROM '0c1adc0bfe0f274cc3bd042e0fe8952b' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4: the live report_listing is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_case_check(uuid)'))
     IS DISTINCT FROM '30f80eca89ed100efd0a9bf5acb68db5' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4: the live minor_case_check is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the dials and the seller's notice
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('report_unfounded_count', NULL, 3, 1, 20, false, true),
  ('report_unfounded_days', NULL, 30, 1, 365, false, true),
  ('report_sold_days', NULL, 3, 1, 30, false, true),
  ('report_reading_hours', NULL, 24, 1, 168, false, true);

INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('listing.sold_question', 'member', NULL, NULL, 20, 'ads', 'important', 'selling', false);
-- INC-1675: an event ahead of its lists has its e-mail row, switched off until its words land
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES ('listing.sold_question', 'email', true, false);

-- ------------------------------------------------------------ 2. the report's door
CREATE OR REPLACE FUNCTION public.report_listing(p_public_id text, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $report$
DECLARE
  v_uid    uuid := auth.uid();
  v_id     uuid;
  v_seller uuid;
  v_status text;
  v_market character(2);
  v_note   text;
  v_home   character(2);
  v_stop   text;
  v_case   uuid;
  v_report uuid;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'report');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  IF p_reason IS NULL OR p_reason NOT IN ('spam', 'scam', 'prohibited', 'wrongCategory', 'duplicate', 'alreadySold', 'under18', 'copyright', 'other') THEN
    PERFORM public.door_refuse('badReason');
  END IF;
  v_note := nullif(btrim(coalesce(p_note, '')), '');
  IF v_note IS NOT NULL AND char_length(v_note) > 500 THEN
    PERFORM public.door_refuse('noteTooLong');
  END IF;
  IF public.text_has_foreign_link(v_note) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  -- The public predicate (listings_public_read): a live ad, or a sold one within its 30 days.
  -- INC-786, cursor-s2f1: held while the report is written (a delete waits; two reporters take turns); an ad gone first is not there.
  SELECT l.id, l.seller_id, l.status, l.home_country_code INTO v_id, v_seller, v_status, v_market FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR NO KEY UPDATE;
  IF v_id IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF EXISTS (SELECT 1 FROM public.listing_reports r
              WHERE r.listing_id = v_id AND r.reporter_id = v_uid AND r.status IN ('review', 'open')) THEN
    PERFORM public.door_refuse('alreadyReported');
  END IF;
  SELECT d.home_country_code INTO v_home FROM public.user_directory d WHERE d.user_id = v_uid;

  -- (b) an under-age seller: the check that exists, with the reporter's limits; the report ends with that check
  IF p_reason = 'under18' THEN
    v_stop := public.reporter_limit(v_uid, v_market);
    IF v_stop = 'reportingPaused' THEN PERFORM public.door_refuse('reportingPaused'); END IF;
    IF v_stop = 'reasonUnavailable' THEN PERFORM public.door_refuse('reasonUnavailable'); END IF;
    INSERT INTO public.staff_cases (kind, person_id, reporter_id, reason, state, home_country_code)
    VALUES ('minor', v_seller, v_uid, 'minor', 'review', v_market) RETURNING id INTO v_case;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note, status, case_id)
    VALUES (v_id, v_uid, v_home, p_reason, v_note, 'review', v_case);
    PERFORM public.minor_case_open('report', 'listing', v_id, v_case);
    RETURN jsonb_build_object('ok', true);
  END IF;

  -- (c) already sold: a question to the seller, once for an ad in report_sold_days
  IF p_reason = 'alreadySold' THEN
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note, status)
    VALUES (v_id, v_uid, v_home, p_reason, v_note, 'review') RETURNING id INTO v_report;
    IF v_status = 'sold' THEN
      PERFORM public.listing_report_close(v_report, 'confirmed', NULL);
    ELSIF NOT EXISTS (SELECT 1 FROM public.notices n
                       WHERE n.event = 'listing.sold_question' AND n.user_id = v_seller AND n.facts ->> 'listing' = v_id::text
                         AND n.created_at > now() - make_interval(days => public.screening_dial('report_sold_days', v_market)::integer)) THEN
      PERFORM public.notify_emit('listing.sold_question', v_seller, NULL, 'sold:' || v_report::text,
                                 jsonb_build_object('listing', v_id::text));
    END IF;
    RETURN jsonb_build_object('ok', true);
  END IF;

  -- (a) a judged reason: the second judge reads the live ad
  IF public.listing_report_judged_reason(p_reason) AND v_status IN ('active', 'reduced')
     AND public.dial_in_market('auto_decide.listing', v_market) = 1
     AND coalesce((SELECT v.pass <> 'person' FROM public.screening_verdicts v
                    WHERE v.item_kind = 'listing' AND v.item_id = v_id AND v.decision IS NOT NULL
                    ORDER BY v.created_at DESC, v.id DESC LIMIT 1), true)
     AND (SELECT count(*) FROM public.listing_reports r
           WHERE r.reporter_id = v_uid AND r.status = 'closed' AND r.outcome = 'cleared'
             AND r.closed_at > now() - make_interval(days => public.screening_dial('report_unfounded_days', v_market)::integer))
         < public.screening_dial('report_unfounded_count', v_market) THEN
    -- a report's reading of the same content, lately, settles this one at once
    IF EXISTS (SELECT 1 FROM public.screening_jobs j
                 JOIN public.screening_verdicts v ON v.id = j.applied_verdict_id
                WHERE j.item_kind = 'listing' AND j.item_id = v_id AND j.appeal_id IS NULL AND j.state = 'done' AND j.outcome = 'applied'
                  AND j.applied_at > now() - make_interval(hours => public.screening_dial('report_reading_hours', v_market)::integer)
                  AND j.fingerprint = public.screening_fingerprint('listing', v_id)
                  AND v.decision IN ('pass', 'reduce')
                  AND EXISTS (SELECT 1 FROM public.listing_reports e
                               WHERE e.listing_id = v_id AND e.case_id IS NULL AND public.listing_report_judged_reason(e.reason)
                                 AND e.created_at <= j.applied_at)) THEN
      INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note, status)
      VALUES (v_id, v_uid, v_home, p_reason, v_note, 'review') RETURNING id INTO v_report;
      PERFORM public.listing_report_close(v_report, 'cleared', NULL);
      RETURN jsonb_build_object('ok', true);
    END IF;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note, status)
    VALUES (v_id, v_uid, v_home, p_reason, v_note, 'review');
    -- a report while the job waits joins it
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j
                    WHERE j.item_kind = 'listing' AND j.item_id = v_id AND j.state IN ('queued', 'claimed')) THEN
      PERFORM public.screening_enqueue('listing', v_id);
    END IF;
    RETURN jsonb_build_object('ok', true);
  END IF;

  -- (d) anything else waits for a person
  INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note)
  VALUES (v_id, v_uid, v_home, p_reason, v_note);
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('report_listing', 'report', SQLERRM);
END
$report$;
REVOKE ALL ON FUNCTION public.report_listing(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_listing(text, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the check of a case of an ad's report
CREATE OR REPLACE FUNCTION public.minor_case_check(p_case uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $check$
  SELECT k.id FROM public.staff_cases c
    LEFT JOIN LATERAL public.age_item('message', c.message_id) i ON c.reason = 'minor'
    -- cursor-s2f1: the ad of an under-18 report of the case
    LEFT JOIN public.listing_reports r ON c.reason = 'minor' AND r.case_id = c.id
    LEFT JOIN LATERAL public.age_item('listing', r.listing_id) a ON true
    JOIN public.age_checks k ON k.case_id = c.id
      OR (c.reason = 'minor' AND k.person_id = c.person_id
          AND ((k.item_kind = 'message' AND k.item_id = c.message_id) OR k.text_hash = encode(sha256(convert_to(i.words, 'UTF8')), 'hex')
               OR (k.item_kind = 'listing' AND k.item_id = r.listing_id) OR k.text_hash = encode(sha256(convert_to(a.words, 'UTF8')), 'hex')))
   WHERE c.id = p_case ORDER BY (k.case_id = c.id) DESC NULLS LAST, k.created_at DESC LIMIT 1
$check$;
REVOKE ALL ON FUNCTION public.minor_case_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_case_check(uuid) TO service_role;

DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.proname = 'report_listing' AND p.pronamespace = 'public'::regnamespace)
     IS DISTINCT FROM '2b4d4e7d31c01d043cc2966331a474a8' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4: the new report_listing is not the body this file names';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.proname = 'minor_case_check' AND p.pronamespace = 'public'::regnamespace)
     IS DISTINCT FROM '64cc31f9ad512a7ee394be81bb945e03' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4: the new minor_case_check is not the body this file names';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the grants; (b) a judged reason queues one job, a second reporter joins it, a reporter reports once.
--   (c) copyright, a person's decision, a switched-off market and a reporter lately cleared wait for a person.
--   (d) a report's reading of the same content lately settles a new report at once, cleared.
--   (e) already sold asks the seller once, and closes at once on a sold ad.
--   (f) under18 opens the check of the ad, found from its case; a reporter past the limit is refused.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_rp     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_pub    text[];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_job    uuid;
  v_case   uuid;
  v_n      integer;
  v_got    text := '';
BEGIN
  IF has_function_privilege('anon', 'public.report_listing(text,text,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.report_listing(text,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.minor_case_check(uuid)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1d-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || v_rp) u;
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
    VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], v_sl[g], v_cat, v_city, v_tag || ' ad ' || g, 'scratch description ' || g, v_code, 'active', now(), now(),
           now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 5) g;
    SELECT array_agg(l.public_id ORDER BY array_position(v_ads, l.id)) INTO v_pub FROM public.listings l WHERE l.id = ANY (v_ads);
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'report', 1000 FROM unnest(v_rp) u ON CONFLICT DO NOTHING;

    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    v_got := (public.report_listing(v_pub[1], 'scam', NULL) ->> 'ok');
    v_got := v_got || ' ' || split_part(public.report_listing(v_pub[1], 'spam', NULL) ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[2]::text, 'role', 'authenticated')::text, true);
    v_got := v_got || ' ' || (public.report_listing(v_pub[1], 'duplicate', NULL) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(DISTINCT r.status, ',') FROM public.listing_reports r WHERE r.listing_id = v_ads[1])
             || ' ' || (SELECT count(*)::text || ':' || min(j.state) FROM public.screening_jobs j WHERE j.item_id = v_ads[1]);
    IF v_got IS DISTINCT FROM 'true alreadyReported true review 1:queued' THEN RAISE EXCEPTION 'cursor-s2f1 file 4 proof (b): %', v_got; END IF;

    -- (c) copyright; a person's decision; the switch off; the reporter lately cleared
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[2], 'copyright', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version, reviewer)
    VALUES ('listing', v_ads[3], v_ads[3], 'person', public.screening_fingerprint('listing', v_ads[3]), 'pass', '[]'::jsonb, 'person', v_rp[3]);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[3], 'scam', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[4], 'scam', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_got := (SELECT string_agg(r.status, ',' ORDER BY array_position(v_ads, r.listing_id))
                FROM public.listing_reports r WHERE r.listing_id = ANY (v_ads[2:4]) AND r.reporter_id = v_rp[1]);
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status, outcome, closed_at)
    SELECT v_ads[2], v_rp[3], v_code, 'spam', 'closed', 'cleared', now() FROM generate_series(1, 20) g
     WHERE g <= (SELECT d.value FROM public.screening_dials d WHERE d.dial = 'report_unfounded_count' AND d.country_code IS NULL);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[3]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[4], 'spam', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT r.status FROM public.listing_reports r WHERE r.listing_id = v_ads[4] AND r.reporter_id = v_rp[3])
             || ' ' || (SELECT count(*)::text FROM public.screening_jobs j WHERE j.item_id = ANY (v_ads[2:4]));
    IF v_got IS DISTINCT FROM 'open,open,open open 0' THEN RAISE EXCEPTION 'cursor-s2f1 file 4 proof (c): %', v_got; END IF;

    -- (d) the job of the first ad applied a passing read after its reports
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ads[1];
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('listing', v_ads[1], v_ads[1], v_job, 'second', public.screening_fingerprint('listing', v_ads[1]), 'pass', '[]'::jsonb, 'e2e-mig');
    UPDATE public.screening_jobs j
       SET state = 'done', stage = 'apply', outcome = 'applied', fingerprint = public.screening_fingerprint('listing', v_ads[1]), applied_at = now(),
           applied_verdict_id = (SELECT v.id FROM public.screening_verdicts v WHERE v.job_id = v_job)
     WHERE j.id = v_job;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[4]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[1], 'spam', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (SELECT r.status || ':' || r.outcome FROM public.listing_reports r WHERE r.listing_id = v_ads[1] AND r.reporter_id = v_rp[4])
             || ' ' || (SELECT count(*)::text FROM public.screening_jobs j WHERE j.item_id = v_ads[1]);
    IF v_got IS DISTINCT FROM 'closed:cleared 1' THEN RAISE EXCEPTION 'cursor-s2f1 file 4 proof (d): %', v_got; END IF;

    -- (e)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[5], 'alreadySold', NULL);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[2]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[5], 'alreadySold', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (SELECT count(*)::text || ':' || (max(n.facts ->> 'listing') = v_ads[5]::text)::text FROM public.notices n
               WHERE n.event = 'listing.sold_question' AND n.user_id = v_sl[5]);
    UPDATE public.listings SET status = 'sold', sold_at = now() WHERE id = v_ads[5] AND seller_id = v_sl[5];
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[3]::text, 'role', 'authenticated')::text, true);
    PERFORM public.report_listing(v_pub[5], 'alreadySold', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(r.status || ':' || r.outcome, ',') FROM public.listing_reports r WHERE r.listing_id = v_ads[5]);
    IF v_got IS DISTINCT FROM '1:true closed:confirmed,closed:confirmed,closed:confirmed' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 4 proof (e): %', v_got;
    END IF;

    -- (f) under18: the check of the ad; then a reporter past the limit of the reason, at the market's own scratch dials
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    v_got := public.report_listing(v_pub[2], 'under18', NULL) ->> 'message';
    v_got := coalesce(v_got, 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- the reporter's open copyright report of the second ad is closed first, so the under-18 one is taken
    UPDATE public.listing_reports SET status = 'closed', outcome = 'gone' WHERE listing_id = v_ads[2] AND reporter_id = v_rp[1] AND reason = 'copyright';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[1]::text, 'role', 'authenticated')::text, true);
    v_got := v_got || ' ' || coalesce(public.report_listing(v_pub[2], 'under18', NULL) ->> 'message', 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT r.case_id INTO v_case FROM public.listing_reports r WHERE r.listing_id = v_ads[2] AND r.reporter_id = v_rp[1] AND r.reason = 'under18';
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.age_checks k WHERE k.item_kind = 'listing' AND k.item_id = v_ads[2] AND k.case_id = v_case)
             || ':' || (public.minor_case_check(v_case) IS NOT NULL)::text;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, CASE WHEN d.dial = 'minor_unfounded_reason' THEN greatest(d.floor, 1) ELSE d.ceiling END, d.floor, d.ceiling, false, true
      FROM public.screening_dials d WHERE d.dial IN ('minor_unfounded_reason', 'minor_unfounded_report') AND d.country_code IS NULL;
    INSERT INTO public.staff_cases (kind, person_id, reporter_id, reason, state, decision, outcome, closed_at, home_country_code)
    SELECT 'minor', v_sl[4], v_rp[2], 'minor', 'closed', 'clear', 'cleared', now(), v_code
      FROM generate_series(1, (SELECT d.value::integer FROM public.screening_dials d WHERE d.dial = 'minor_unfounded_reason' AND d.country_code = v_code));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_rp[2]::text, 'role', 'authenticated')::text, true);
    v_got := v_got || ' ' || coalesce(public.report_listing(v_pub[3], 'under18', NULL) ->> 'message', 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'alreadyReported ok 1:true reasonUnavailable' THEN RAISE EXCEPTION 'cursor-s2f1 file 4 proof (f): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 4 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180300') ON CONFLICT DO NOTHING;
