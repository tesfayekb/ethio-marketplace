-- cursor-s2f1, file 2 — WHAT THE JUDGE READS OF A REPORTED AD (brief docs/governance/briefs/cursor-s2f1.md, contracts 3 and 4).
--   listing_report_judged_reason, listing_report_reading and listing_report_codes: the reasons a judge reads, the oldest such report in
--   review, and its codes (never a reporter's note). screening_claim: a live ad with such a report waits, the ad is read at the second
--   stage with the second judge forced and no older verdict reused, and the claim answers the codes; an ad in review keeps its rules
--   check, which alone reads its street and directions, and screening_record then sends it to the second judge. The claim is changed by
--   computed insertion; the record is redeclared whole. The moves a reading makes are file 3's.
-- e2e-areas: admin-listings, ad-page, posting

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180000') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: the mark 20270101180000 must be applied first';
  END IF;
  IF to_regprocedure('public.listing_report_reading(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_claim(integer,text,uuid,uuid)'))
     IS DISTINCT FROM '11803fcf11063a1e7b11a321edc790d3' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: the live screening_claim is not the body this file changes';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)'))
     IS DISTINCT FROM '0e636530cf764cb808a6e9dcc70af389' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: the live screening_record is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. what a judge reads of the reports
CREATE FUNCTION public.listing_report_judged_reason(p_reason text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $judged$
  SELECT p_reason IN ('scam', 'spam', 'prohibited', 'wrongCategory', 'duplicate', 'other')
$judged$;
REVOKE ALL ON FUNCTION public.listing_report_judged_reason(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_report_judged_reason(text) TO service_role;

CREATE FUNCTION public.listing_report_reading(p_listing uuid)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $reading$
  SELECT min(r.created_at) FROM public.listing_reports r
   WHERE r.listing_id = p_listing AND r.status = 'review' AND r.case_id IS NULL AND public.listing_report_judged_reason(r.reason)
$reading$;
REVOKE ALL ON FUNCTION public.listing_report_reading(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_report_reading(uuid) TO service_role;

CREATE FUNCTION public.listing_report_codes(p_listing uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $codes$
  SELECT coalesce(jsonb_agg(x.reason ORDER BY x.reason), '[]'::jsonb)
    FROM (SELECT DISTINCT r.reason FROM public.listing_reports r
           WHERE r.listing_id = p_listing AND r.status = 'review' AND r.case_id IS NULL
             AND public.listing_report_judged_reason(r.reason)) x
$codes$;
REVOKE ALL ON FUNCTION public.listing_report_codes(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_report_codes(uuid) TO service_role;

-- ------------------------------------------------------------ 2. the claim (computed insertion)
DO $cut_screening_claim$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;\n',
      E'      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;\n      -- cursor-s2f1 (contract 3): the oldest report of the ad a judge reads\n      IF v_job.appeal_id IS NULL THEN\n        v_report := public.listing_report_reading(v_job.item_id);\n      END IF;\n'],
    ARRAY[E'      v_alive := v_status IS NOT DISTINCT FROM ''screening'';\n',
      E'      -- cursor-s2f1 (contract 3): a live ad with a report in review waits as an ad in review does\n      v_alive := v_status IS NOT DISTINCT FROM ''screening''\n                 OR (v_job.item_kind = ''listing'' AND v_report IS NOT NULL AND v_status IN (''active'', ''reduced''));\n'],
    ARRAY[E'    IF v_report IS NOT NULL AND v_stage IN (''rules'', ''first'') THEN\n',
      E'    -- cursor-s2f1 (contract 3): an ad in review keeps its rules check, which alone reads its street and directions\n    -- (screening_record then sends it to the second judge)\n    IF v_report IS NOT NULL AND v_stage IN (''rules'', ''first'')\n       AND NOT (v_job.item_kind = ''listing'' AND v_status = ''screening'' AND v_stage = ''rules'') THEN\n'],
    ARRAY[E'                       ELSE jsonb_build_object(''judge'', v_material -> ''judge'') END));\n',
      E'                       ELSE jsonb_build_object(''judge'', v_material -> ''judge'') END)\n      -- cursor-s2f1 (contract 4): the reasons of the reports in review, as codes; never a note\n      || CASE WHEN v_job.item_kind = ''listing'' AND v_report IS NOT NULL\n              THEN jsonb_build_object(''reports'', public.listing_report_codes(v_job.item_id)) ELSE ''{}''::jsonb END);\n']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer, text, uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '11803fcf11063a1e7b11a321edc790d3' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: the live screening_claim is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.screening_claim(integer, text, uuid, uuid)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 2: the part % of screening_claim to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer, text, uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '0bd9a1806ab8bae8f1c873fe62c467d4' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: the new screening_claim is not the body this file names';
  END IF;
END
$cut_screening_claim$;
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the record: a reported ad goes from the rules check to the second judge
CREATE OR REPLACE FUNCTION public.screening_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job           public.screening_jobs%ROWTYPE;
  v_country       text;
  v_codes         jsonb := '[]'::jsonb;
  v_risk          numeric;
  v_lang          text;
  v_fit           jsonb;
  v_forced        boolean := false;
  v_model         text;
  v_model_version text;
  v_rules         text;
  v_blocked       boolean := false;
  v_route         jsonb;
  v_verdict       uuid;
  v_next          text;
  v_read          jsonb;
  v_photos        jsonb;
  v_ad            uuid;
BEGIN
  IF p_answer IS NULL OR jsonb_typeof(p_answer) IS DISTINCT FROM 'object' THEN
    PERFORM public.door_refuse('badShape', 'answer');
  END IF;
  -- INC-1599: the ad's row before the job's (THE LOCK ORDER, scripts/conformance/migration-guards.ts: the ad, its appeal, its job). The job is read
  -- without a lock for the ad it belongs to, the ad is taken, then the job: the verdict this call writes is a row of the ad, and a delete or a
  -- person's move holds the ad and then asks for the job. NO KEY UPDATE keeps out every writer of the ad and its delete and lets a photo's or a
  -- view's insert (a key share) through
  SELECT j.listing_id INTO v_ad FROM public.screening_jobs j WHERE j.id = p_job;
  IF v_ad IS NOT NULL THEN
    PERFORM 1 FROM public.listings l WHERE l.id = v_ad FOR NO KEY UPDATE;
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint
     -- INC-1542: the holder of the live claim alone records: its token, and a lease still running
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim
     OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF p_pass IS DISTINCT FROM v_job.stage OR p_pass NOT IN ('rules', 'first', 'second', 'appeal') THEN
    PERFORM public.door_refuse('badValue', 'pass');
  END IF;
  v_country := public.screening_item_country(v_job.item_kind, v_job.item_id);

  -- the material's photos, read only when the answer holds a code of the box photos (the one check of the answer that needs them)
  IF jsonb_typeof(p_answer -> 'codes') = 'array'
     AND EXISTS (SELECT 1 FROM jsonb_array_elements(p_answer -> 'codes') c WHERE c ->> 'box' = 'photos') THEN
    v_photos := public.screening_material(v_job.item_kind, v_job.item_id) -> 'judge' -> 'photos';
  END IF;
  -- the answer's shape and values: the one reading both record doors (the ad's and a test run's) share
  v_read := public.screening_answer_read(p_pass, p_answer, v_country, v_photos);
  IF v_read ? 'failed' THEN
    -- the gateway's own reasons; no verdict, a try already counted by the claim
    UPDATE public.screening_jobs j
       SET state = 'queued', last_failure = CASE WHEN public.screening_first_unread(p_job) THEN j.last_failure ELSE v_read ->> 'failed' END, run_after = now() + j.tries * interval '1 minute',
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = now()
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'next', 'retry');
  END IF;
  v_codes := v_read -> 'codes';
  v_risk := (v_read ->> 'risk')::numeric;
  v_lang := v_read ->> 'language';
  v_fit := nullif(v_read -> 'fit', 'null'::jsonb);
  v_forced := (v_read ->> 'forced_second')::boolean;
  v_blocked := (v_read ->> 'blocked')::boolean;
  v_model := v_read ->> 'model';
  v_model_version := v_read ->> 'model_version';
  v_rules := v_read ->> 'rules_version';

  -- the decision: the one core both record doors share. The codes of this job's earlier passes of the same content are what a severe code of an
  -- earlier pass holds on; the second AI is forced at the pass first when the job was forced or the answer's language is not one a recorded run proves
  v_route := public.screening_route_core(
    p_pass, v_codes,
    coalesce((SELECT jsonb_agg(c) FROM public.screening_verdicts v, jsonb_array_elements(v.codes) c
               WHERE v.job_id = p_job AND v.fingerprint = v_job.fingerprint), '[]'::jsonb),
    v_risk,
    CASE WHEN p_pass = 'first' THEN v_job.forced_second OR NOT public.screening_language_proven(v_lang, v_country, v_rules) ELSE false END,
    v_country);
  INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, language, fit, blocked, decision,
                                         rules_version, model, model_version, created_at)
  VALUES (v_job.item_kind, v_job.item_id, v_job.listing_id, p_job, p_pass, v_job.fingerprint, v_risk, v_codes, v_lang, v_fit, v_blocked,
          v_route ->> 'decision', v_rules, v_model, v_model_version, clock_timestamp())
  RETURNING id INTO v_verdict;
  IF v_route ->> 'reading' IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict, v_route ->> 'reading');
  END IF;
  v_next := CASE WHEN v_route ? 'decision' THEN 'apply' ELSE v_route ->> 'next' END;
  -- cursor-s2f1 (contract 3): an ad in review a report of which is being read goes from the rules check to the second
  -- judge
  IF v_next = 'first' AND v_job.listing_id IS NOT NULL AND v_job.appeal_id IS NULL
     AND public.listing_report_reading(v_job.item_id) IS NOT NULL THEN
    v_next := 'second';
    v_forced := true;
  END IF;
  UPDATE public.screening_jobs j
     SET stage = v_next, forced_second = CASE WHEN p_pass = 'rules' THEN v_forced ELSE j.forced_second END,
         lease_until = now() + interval '120 seconds', heartbeat_at = now()
   WHERE j.id = p_job;
  RETURN jsonb_strip_nulls(jsonb_build_object('ok', true, 'next', v_next, 'decision', v_route ->> 'decision', 'verdict', v_verdict));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_record', NULL, SQLERRM);
END
$function$;
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) TO service_role;
DO $post_record$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure)
     IS DISTINCT FROM '8ea88a83009758f96324b55ffc49ff43' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2: the new screening_record is not the body this file names';
  END IF;
END
$post_record$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the helpers are the service role's alone and read the judged reasons only.
--   (b) a live ad with a report in review is claimed at the second stage with its reasons and no street; one with a copyright report only
--       is closed stale.
--   (c) an edited ad in review is read by the rules check, then by the second judge, forced.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_b      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_job    uuid;
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.listing_report_reading(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.listing_report_codes(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.listing_report_judged_reason(text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.listing_report_codes(uuid)'::regprocedure, 'EXECUTE')
     OR NOT public.listing_report_judged_reason('wrongCategory')
     OR public.listing_report_judged_reason('under18')
     OR public.listing_report_judged_reason('alreadySold')
     OR public.listing_report_judged_reason('copyright') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2 proof (a): the helpers differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1b-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || ARRAY[v_b]) u;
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
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, street_address, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], v_sl[g], v_cat, v_city, v_tag || ' ad ' || g, 'scratch description', 'scratch street', v_code,
           CASE WHEN g = 3 THEN 'screening' ELSE 'active' END, now(), now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 3) g;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[1], v_b, v_code, 'scam', 'review'), (v_ads[2], v_b, v_code, 'copyright', 'open'),
           (v_ads[3], v_b, v_code, 'other', 'review');

    -- (b)
    v_job := public.screening_enqueue('listing', v_ads[2]);
    v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL);
    v_got := jsonb_array_length(v_ans -> 'jobs')::text || ':' || (SELECT j.state || ':' || j.outcome FROM public.screening_jobs j WHERE j.id = v_job);
    v_job := public.screening_enqueue('listing', v_ads[1]);
    v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL) -> 'jobs' -> 0;
    v_got := v_got || ' ' || (v_ans ->> 'stage') || ':' || (v_ans -> 'reports')::text || ':' || ((v_ans -> 'material') ? 'rules_only')::text;
    IF v_got IS DISTINCT FROM '0:done:stale second:["scam"]:false' THEN RAISE EXCEPTION 'cursor-s2f1 file 2 proof (b): %', v_got; END IF;

    -- (c)
    v_job := public.screening_enqueue('listing', v_ads[3]);
    v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL) -> 'jobs' -> 0;
    v_got := (v_ans ->> 'stage') || ':' || ((v_ans -> 'material') ? 'rules_only')::text;
    v_ans := public.screening_record(v_job, v_ans ->> 'fingerprint', 'rules',
               jsonb_build_object('codes', '[]'::jsonb, 'rules_version', v_ans ->> 'rules_version'), (v_ans ->> 'claim')::uuid);
    v_got := v_got || ' ' || (v_ans ->> 'next') || ' ' || (SELECT j.stage || ':' || j.forced_second::text FROM public.screening_jobs j WHERE j.id = v_job);
    IF v_got IS DISTINCT FROM 'rules:true second second:true' THEN RAISE EXCEPTION 'cursor-s2f1 file 2 proof (c): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 2 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180100') ON CONFLICT DO NOTHING;
