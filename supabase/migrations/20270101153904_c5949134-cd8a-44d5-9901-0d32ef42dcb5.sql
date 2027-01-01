-- cursor-s2f1, file 7 — THE SELLER'S LEVEL (brief docs/governance/briefs/cursor-s2f1.md, contract 9).
--   seller_level answers restricted, new, established or trusted from data alone, service-only; screening_record, redeclared whole, sends a
--   restricted seller's ad to the second judge. No judge, no notice and no answer of any door to a member names the level. The clause about
--   account actions arrives with Part B.
-- e2e-areas: posting

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180500') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 7: the mark 20270101180500 must be applied first';
  END IF;
  IF to_regprocedure('public.seller_level(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 7: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)'))
     IS DISTINCT FROM '8ea88a83009758f96324b55ffc49ff43' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 7: the live screening_record is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the dials (site rows; a market may hold its own)
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('level_new_days', NULL, 30, 1, 365, false, true),
  ('level_established_ads', NULL, 3, 1, 100, false, true),
  ('level_trusted_ads', NULL, 20, 1, 1000, false, true),
  ('level_history_days', NULL, 180, 1, 3650, false, true);

-- ------------------------------------------------------------ 2. the level
CREATE FUNCTION public.seller_level(p_person uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $level$
DECLARE
  v_country  char(2);
  v_since    timestamptz;
  v_approved integer;
  v_history  interval;
BEGIN
  -- cursor-s2f1 (contract 9): from data alone
  IF coalesce((public.standing_state(p_person) -> 'posting' ->> 'strikes')::integer, 0) > 0 THEN
    RETURN 'restricted';
  END IF;
  SELECT d.home_country_code INTO v_country FROM public.user_directory d WHERE d.user_id = p_person;
  SELECT p.created_at INTO v_since FROM public.profiles p WHERE p.user_id = p_person;
  SELECT count(*) INTO v_approved FROM public.listings l WHERE l.seller_id = p_person AND l.published_first_at IS NOT NULL;
  IF v_since IS NULL
     OR v_since > now() - make_interval(days => public.dial_in_market('level_new_days', v_country)::integer)
     OR v_approved < public.dial_in_market('level_established_ads', v_country) THEN
    RETURN 'new';
  END IF;
  v_history := make_interval(days => public.dial_in_market('level_history_days', v_country)::integer);
  IF v_approved >= public.dial_in_market('level_trusted_ads', v_country) AND v_since <= now() - v_history
     AND NOT EXISTS (SELECT 1 FROM public.listing_reports r JOIN public.listings l ON l.id = r.listing_id
                      WHERE l.seller_id = p_person AND r.outcome = 'confirmed' AND r.closed_at > now() - v_history) THEN
    RETURN 'trusted';
  END IF;
  RETURN 'established';
END
$level$;
REVOKE ALL ON FUNCTION public.seller_level(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_level(uuid) TO service_role;

-- ------------------------------------------------------------ 3. a restricted seller's ad goes to the second judge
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
  v_restricted    boolean;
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
  -- cursor-s2f1 (contract 9): a restricted seller's ad is always read by the second judge
  v_restricted := p_pass = 'first' AND v_job.listing_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.listings l WHERE l.id = v_job.listing_id AND public.seller_level(l.seller_id) = 'restricted');
  v_route := public.screening_route_core(
    p_pass, v_codes,
    coalesce((SELECT jsonb_agg(c) FROM public.screening_verdicts v, jsonb_array_elements(v.codes) c
               WHERE v.job_id = p_job AND v.fingerprint = v_job.fingerprint), '[]'::jsonb),
    v_risk,
    CASE WHEN p_pass = 'first' THEN v_job.forced_second OR v_restricted OR NOT public.screening_language_proven(v_lang, v_country, v_rules) ELSE false END,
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
     IS DISTINCT FROM '96a67bda80b2420bbeefaa1c6d77b1bc' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 7: the new screening_record is not the body this file names';
  END IF;
END
$post_record$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the level is the service role's alone.
--   (b) new, established, trusted and restricted, and a confirmed report takes trust away.
--   (c) a clean first answer in a proven language ends a clean seller's ad and sends a restricted seller's to the second judge.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS', 'qzf': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_lang   text := 'qzf';
  v_p      uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_set    uuid;
  v_kind   text;
  v_job    uuid;
  v_ans    jsonb;
  v_tok    uuid;
  v_got    text := '';
  v_n      integer;
BEGIN
  IF has_function_privilege('authenticated', 'public.seller_level(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.seller_level(uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.seller_level(uuid)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 7 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1g-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_lang) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_p) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.user_directory d SET home_country_code = v_code WHERE d.user_id = ANY (v_p)
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET created_at = now() - interval '400 days' WHERE p.user_id = ANY (v_p[2:3])
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('level_established_ads', v_code, 1, 1, 100, false, true), ('level_trusted_ads', v_code, 2, 1, 1000, false, true),
           ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    -- two ended ads each for the second and third person, which no free-slot count holds
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT gen_random_uuid(), v_p[s], v_cat, v_city, v_tag || ' old ' || s || g, 'scratch description', v_code, 'expired', now(), now(),
           now(), 'fixed', 100, v_cur
      FROM generate_series(2, 3) s, generate_series(1, 2) g WHERE s = 3 OR g = 1;

    -- (b)
    v_got := public.seller_level(v_p[1]) || ' ' || public.seller_level(v_p[2]) || ' ' || public.seller_level(v_p[3]);
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status, outcome, closed_at)
    SELECT l.id, v_p[1], v_code, 'scam', 'closed', 'confirmed', now() FROM public.listings l WHERE l.seller_id = v_p[3] LIMIT 1;
    v_got := v_got || ' ' || public.seller_level(v_p[3]);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    VALUES (v_p[4], 'posting', 'listing', gen_random_uuid(), 'e2e_mig_code', false, 1, v_code);
    v_got := v_got || ' ' || public.seller_level(v_p[4]);
    IF v_got IS DISTINCT FROM 'new established trusted established restricted' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 7 proof (b): %', v_got;
    END IF;

    -- (c) the second person's ad and the restricted person's, each read once in a language the scratch market has proven
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag, v_tag, false, false);
    UPDATE public.screening_dials SET value = 0.5, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, d.ceiling, d.floor, d.ceiling, false, true FROM public.screening_dials d
     WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], CASE g WHEN 1 THEN v_p[2] ELSE v_p[4] END, v_cat, v_city, v_tag || ' ad ' || g, 'scratch description', v_code,
           'screening', now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 2) g;
    FOR v_n IN 1..2 LOOP
      v_job := public.screening_enqueue('listing', v_ads[v_n]);
      v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL) -> 'jobs' -> 0;
      v_tok := (v_ans ->> 'claim')::uuid;
      -- a retired set and a passed run of each kind under the version this job is read with
      FOREACH v_kind IN ARRAY ARRAY['test', 'attack'] LOOP
        INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
        VALUES (v_lang, v_code, v_kind, v_p[1], 'retired', now(), now(), 1) RETURNING id INTO v_set;
        INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, total, counts, finished_at)
        VALUES (v_set, v_lang, v_code, v_kind, v_ans ->> 'rules_version', 'passed', 1, '{}'::jsonb, clock_timestamp());
      END LOOP;
      PERFORM public.screening_record(v_job, v_ans ->> 'fingerprint', 'rules',
                jsonb_build_object('codes', '[]'::jsonb, 'rules_version', v_ans ->> 'rules_version'), v_tok);
      v_ans := public.screening_record(v_job, v_ans ->> 'fingerprint', 'first',
                 jsonb_build_object('codes', '[]'::jsonb, 'risk', 0, 'language', v_lang, 'rules_version', v_ans ->> 'rules_version'), v_tok);
      v_got := CASE WHEN v_n = 1 THEN '' ELSE v_got || ' ' END || coalesce(v_ans ->> 'next', v_ans ->> 'message') || ':' || coalesce(v_ans ->> 'decision', '-');
    END LOOP;
    IF v_got IS DISTINCT FROM 'apply:pass second:-' THEN RAISE EXCEPTION 'cursor-s2f1 file 7 proof (c): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 7 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180600') ON CONFLICT DO NOTHING;
