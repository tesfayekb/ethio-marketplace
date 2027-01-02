-- cursor-s2f1, file 3 — WHAT A READING OF A REPORTED AD MOVES (brief docs/governance/briefs/cursor-s2f1.md, contract 3).
--   screening_apply and transition_listing_core: a live ad is refused or held by the service role only through screening_gate, only while
--   a report of it is in review; a pass moves nothing and keeps the ad's end; a verdict older than the report is never applied to it; a
--   live ad refused or held keeps the time it had left. Both large bodies are changed by computed insertion.
-- e2e-areas: admin-listings, ad-page, my-listings, posting

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180100') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the mark 20270101180100 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_apply(uuid,uuid)'))
     IS DISTINCT FROM 'cfd7c089e4b816252d9545d55ff50eff' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the live screening_apply is not the body this file changes';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '1230229aa648c816cf9b23fd80d8e78a' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the live transition_listing_core is not the body this file changes';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the apply (computed insertion)
DO $cut_screening_apply$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'  v_refusal text;\nBEGIN\n',
      E'  v_refusal text;\n  -- cursor-s2f1 (contract 3): a live ad a report of which is being read\n  v_report  timestamptz;\n  v_live    boolean := false;\nBEGIN\n'],
    ARRAY[E'  -- an ad waits in review, the ad of an appeal stands refused\n  IF NOT FOUND OR v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN ''screening'' ELSE ''rejected'' END) THEN\n',
      E'  -- cursor-s2f1 (contract 3): or a live ad a report of which is being read\n  IF v_job.appeal_id IS NULL AND v_status IN (''active'', ''reduced'') THEN\n    v_report := public.listing_report_reading(v_job.item_id);\n    v_live := v_report IS NOT NULL;\n  END IF;\n  -- an ad waits in review, the ad of an appeal stands refused\n  IF NOT FOUND OR (NOT v_live AND v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN ''screening'' ELSE ''rejected'' END)) THEN\n'],
    ARRAY[E'  IF public.screening_dial(''auto_decide.'' || v_job.item_kind, v_country) = 0 THEN\n',
      E'  -- cursor-s2f1 (contract 3): a verdict older than the report is never applied to it\n  IF v_live AND v_verdict.created_at <= v_report THEN\n    UPDATE public.screening_jobs j\n       SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),\n           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL\n     WHERE j.id = p_job;\n    RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');\n  END IF;\n  IF public.screening_dial(''auto_decide.'' || v_job.item_kind, v_country) = 0 THEN\n'],
    ARRAY[E'  IF v_verdict.decision IN (''pass'', ''reduce'') AND v_verdict.pass = ''second'' AND public.screening_first_unread(p_job) THEN\n',
      E'  IF NOT v_live AND v_verdict.decision IN (''pass'', ''reduce'') AND v_verdict.pass = ''second'' AND public.screening_first_unread(p_job) THEN\n'],
    ARRAY[E'  v_target := public.screening_decision_status(v_verdict.decision);\n',
      E'  v_target := public.screening_decision_status(v_verdict.decision);\n  -- cursor-s2f1 (contract 3): a passing read of a live ad moves nothing\n  IF v_live AND v_verdict.decision IN (''pass'', ''reduce'') THEN\n    v_target := v_status;\n  END IF;\n'],
    ARRAY[E'  IF v_job.appeal_id IS NULL OR v_verdict.decision <> ''refuse'' THEN\n',
      E'  IF (v_job.appeal_id IS NULL OR v_verdict.decision <> ''refuse'') AND v_target IS DISTINCT FROM v_status THEN\n']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid, uuid)'::regprocedure)
     IS DISTINCT FROM 'cfd7c089e4b816252d9545d55ff50eff' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the live screening_apply is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.screening_apply(uuid, uuid)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 3: the part % of screening_apply to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '2136952439ed977421f881a2abd147dd' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the new screening_apply is not the body this file names';
  END IF;
END
$cut_screening_apply$;
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the state machine (computed insertion)
DO $cut_transition_listing_core$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'      WHEN ''screening'' THEN p_new_status IN (''active'',''reduced'',''rejected'',''held'')\n',
      E'      -- cursor-s2f1 (contract 3): a live ad a report of which is being read is refused or held by the service role\n      -- alone, through screening_gate below\n      WHEN ''active''    THEN v_service AND p_new_status IN (''rejected'',''held'')\n                            AND public.listing_report_reading(p_listing_id) IS NOT NULL\n      WHEN ''reduced''   THEN v_service AND p_new_status IN (''rejected'',''held'')\n                            AND public.listing_report_reading(p_listing_id) IS NOT NULL\n      WHEN ''screening'' THEN p_new_status IN (''active'',''reduced'',''rejected'',''held'')\n'],
    ARRAY[E'    UPDATE public.listings SET status = p_new_status, tier = CASE WHEN p_new_status = ''removed''',
      E'    UPDATE public.listings SET status = p_new_status,\n      -- cursor-s2f1 (contract 3): a live ad refused or held keeps the time it had left\n      clock_kept = clock_kept OR (v_row.status IN (''active'',''reduced'') AND p_new_status IN (''rejected'',''held'')),\n      kept_remaining = CASE WHEN v_row.status IN (''active'',''reduced'') AND p_new_status IN (''rejected'',''held'')\n                            THEN CASE WHEN v_row.expires_at IS NULL THEN NULL\n                                      ELSE greatest(v_row.expires_at - now(), interval ''0'') END\n                            ELSE kept_remaining END,\n      tier = CASE WHEN p_new_status = ''removed''']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid, text)'::regprocedure)
     IS DISTINCT FROM '1230229aa648c816cf9b23fd80d8e78a' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the live transition_listing_core is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.transition_listing_core(uuid, text)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 3: the part % of transition_listing_core to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid, text)'::regprocedure)
     IS DISTINCT FROM 'f15b9cb089e27a3fa32ccfa44dab6a9f' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3: the new transition_listing_core is not the body this file names';
  END IF;
END
$cut_transition_listing_core$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) no live ad moves without a report, and none without a verdict on its content.
--   (b) a refusing read applies: the ad is refused, keeps its clock, is struck once, and its report ends confirmed.
--   (c) a passing read moves nothing and keeps the ad's end; the report stays for the settling.
--   (d) a verdict older than the report is never applied to it: the job is queued again.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_rule   text;
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_job    uuid;
  v_ans    jsonb;
  v_tok    uuid;
  v_end    timestamptz;
  v_got    text := '';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s2f1c-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_rule := 'e2e_mig_' || substr(v_hex, 11, 10);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || ARRAY[v_b, v_c]) u;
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
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (v_rule, 'rule', v_code, true);
    -- the second judge's pass mark of the scratch market, at the site's own ceiling; an unsealed site row is parked first (DEC-350)
    UPDATE public.screening_dials SET value = 0.5, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, d.ceiling, d.floor, d.ceiling, false, true FROM public.screening_dials d
     WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], v_sl[g], v_cat, v_city, v_tag || ' ad ' || g, 'scratch description', v_code, 'active', now(), now(),
           now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 3) g;

    -- (a)
    BEGIN
      PERFORM public.transition_listing_core(v_ads[3], 'rejected');
      v_got := 'moved';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[3], v_b, v_code, 'wrongCategory', 'review');
    BEGIN
      PERFORM public.transition_listing_core(v_ads[3], 'rejected');
      v_got := v_got || ' moved';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := v_got || ' ' || SQLERRM;
    END;
    UPDATE public.listing_reports SET reason = 'copyright' WHERE listing_id = v_ads[3] AND reporter_id = v_b;
    BEGIN
      PERFORM public.transition_listing_core(v_ads[3], 'held');
      v_got := v_got || ' moved';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := v_got || ' ' || SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'illegalTransition:active-rejected noVerdict:rejected illegalTransition:active-held' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 3 proof (a): %', v_got;
    END IF;

    -- (b)
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[1], v_b, v_code, 'scam', 'review'), (v_ads[2], v_b, v_code, 'spam', 'review');
    v_job := public.screening_enqueue('listing', v_ads[1]);
    v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL) -> 'jobs' -> 0;
    v_tok := (v_ans ->> 'claim')::uuid;
    v_ans := public.screening_record(v_job, v_ans ->> 'fingerprint', 'second',
               jsonb_build_object('codes', jsonb_build_array(jsonb_build_object('code', v_rule, 'box', 'description', 'evidence', '')),
                                  'risk', 0.9, 'rules_version', v_ans ->> 'rules_version'), v_tok);
    v_got := (v_ans ->> 'next') || ':' || (v_ans ->> 'decision');
    v_ans := public.screening_apply(v_job, v_tok);
    v_got := v_got || ' ' || coalesce(v_ans ->> 'status', v_ans::text)
             || ' ' || (SELECT l.status || ':' || l.clock_kept::text || ':' || (l.kept_remaining > interval '9 days')::text FROM public.listings l WHERE l.id = v_ads[1])
             || ' ' || (SELECT r.status || ':' || r.outcome FROM public.listing_reports r WHERE r.listing_id = v_ads[1])
             || ' ' || (SELECT count(*)::text FROM public.standing_strikes s WHERE s.item_kind = 'listing' AND s.item_id = v_ads[1]);
    IF v_got IS DISTINCT FROM 'apply:refuse rejected rejected:true:true closed:confirmed 1' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 3 proof (b): %', v_got;
    END IF;

    -- (c)
    SELECT l.expires_at INTO v_end FROM public.listings l WHERE l.id = v_ads[2];
    v_job := public.screening_enqueue('listing', v_ads[2]);
    v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL) -> 'jobs' -> 0;
    v_tok := (v_ans ->> 'claim')::uuid;
    v_got := v_ans ->> 'stage';
    v_ans := public.screening_record(v_job, v_ans ->> 'fingerprint', 'second',
               jsonb_build_object('codes', '[]'::jsonb, 'risk', 0, 'rules_version', v_ans ->> 'rules_version'), v_tok);
    v_got := v_got || ' ' || (v_ans ->> 'decision');
    v_ans := public.screening_apply(v_job, v_tok);
    v_got := v_got || ' ' || coalesce(v_ans ->> 'status', v_ans::text)
             || ' ' || (SELECT l.status || ':' || (l.expires_at = v_end)::text FROM public.listings l WHERE l.id = v_ads[2])
             || ' ' || (SELECT r.status FROM public.listing_reports r WHERE r.listing_id = v_ads[2])
             || ' ' || (SELECT j.state || ':' || j.outcome FROM public.screening_jobs j WHERE j.id = v_job);
    IF v_got IS DISTINCT FROM 'second pass active active:true review done:applied' THEN RAISE EXCEPTION 'cursor-s2f1 file 3 proof (c): %', v_got; END IF;

    -- (d) a newer report makes the older verdict stale
    UPDATE public.listing_reports SET status = 'closed', outcome = 'cleared' WHERE listing_id = v_ads[2] AND status = 'review';
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status, created_at)
    VALUES (v_ads[2], v_c, v_code, 'duplicate', 'review', clock_timestamp());
    v_job := public.screening_enqueue('listing', v_ads[2]);
    v_tok := gen_random_uuid();
    UPDATE public.screening_jobs j
       SET state = 'claimed', stage = 'apply', claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '60 seconds',
           fingerprint = public.screening_fingerprint('listing', v_ads[2])
     WHERE j.id = v_job;
    v_ans := public.screening_apply(v_job, v_tok);
    v_got := coalesce(v_ans ->> 'reason', v_ans::text)
             || ' ' || (SELECT j.state || ':' || j.stage FROM public.screening_jobs j WHERE j.id = v_job)
             || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ads[2]);
    IF v_got IS DISTINCT FROM 'stale queued:rules active' THEN RAISE EXCEPTION 'cursor-s2f1 file 3 proof (d): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 3 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180200') ON CONFLICT DO NOTHING;
