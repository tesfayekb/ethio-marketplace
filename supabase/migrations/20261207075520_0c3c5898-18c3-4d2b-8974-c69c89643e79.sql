-- Cursor stage 2, pull request B, part 2 (second half, first task), file 3 of 9 — THE RECORD ACCEPTS PASS APPEAL, THE ROUTE ANSWERS IT (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Part B).
--   screening_record is redeclared whole with one line changed: the pass word the door accepts gains appeal (the job's stage must still equal the
--   pass, so a pass appeal is accepted at stage appeal alone). screening_route is redeclared whole with one branch added: for the pass appeal a
--   severe code holds (the branch that stands first, for any pass), otherwise an answer with no code and a risk under the second judge's pass mark
--   is pass and anything else refuse, with no reading key. The record's next stage for a decision is apply, as it was. A failed call is recorded as
--   it was (queued again with its reason, a retry after the lease): the appeal is never closed by a failure (law 21).
-- Both bodies are byte for byte the live ones apart from those lines; the same signatures, volatility and flags (record volatile, route stable),
-- the revoke and the grant to the service role restated. Chained after 20261207100100; its own mark is the last line. Proofs on scratch rows
-- only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100100') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3: the previous mark 20261207100100 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb)'::regprocedure)
     IS DISTINCT FROM 'ae35cb178cc8e3d5c4a6cc4bd8ac1e3e' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3: the live screening_record body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_route(uuid,text,jsonb,numeric,text)'::regprocedure)
     IS DISTINCT FROM 'e919484815e80d27dece28ad97b39eba' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3: the live screening_route body is not the one this file redeclares';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_jobs'::regclass AND a.attname = 'appeal_id' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3: the job table has no appeal_id (file 1)';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job           public.screening_jobs%ROWTYPE;
  v_key           text;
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
BEGIN
  IF p_answer IS NULL OR jsonb_typeof(p_answer) IS DISTINCT FROM 'object' THEN
    PERFORM public.door_refuse('badShape', 'answer');
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF p_pass IS DISTINCT FROM v_job.stage OR p_pass NOT IN ('rules', 'first', 'second', 'appeal') THEN
    PERFORM public.door_refuse('badValue', 'pass');
  END IF;
  v_country := public.screening_item_country(v_job.item_kind, v_job.item_id);

  IF p_answer ? 'failed' THEN
    -- the gateway's own reasons; no verdict, a try already counted by the claim
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> 'failed' THEN PERFORM public.door_refuse('badShape', left(v_key, 40)); END IF;
    END LOOP;
    IF jsonb_typeof(p_answer -> 'failed') IS DISTINCT FROM 'string'
       OR (p_answer ->> 'failed') NOT IN ('reserved', 'featureOff', 'budget', 'unavailable', 'timeout', 'providerError', 'unusableAnswer') THEN
      PERFORM public.door_refuse('badValue', 'reason');
    END IF;
    UPDATE public.screening_jobs j
       SET state = 'queued', last_failure = p_answer ->> 'failed', run_after = now() + j.tries * interval '1 minute',
           claimed_at = NULL, lease_until = NULL, heartbeat_at = now()
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'next', 'retry');
  END IF;

  IF p_answer ? 'blocked' THEN
    -- the provider blocked the content: held as severe (INC-1270)
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> ALL (ARRAY['blocked', 'model', 'model_version', 'rules_version']) THEN PERFORM public.door_refuse('badShape', left(v_key, 40)); END IF;
    END LOOP;
    IF p_answer -> 'blocked' IS DISTINCT FROM 'true'::jsonb THEN PERFORM public.door_refuse('badValue', 'blocked'); END IF;
    IF p_pass = 'rules' THEN PERFORM public.door_refuse('badValue', 'pass'); END IF;
    v_blocked := true;
    v_codes := '[{"code":"provider_block","box":"all","evidence":""}]'::jsonb;
  ELSE
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> ALL (ARRAY['codes', 'risk', 'language', 'fit', 'forced_second', 'model', 'model_version', 'rules_version']) THEN
        PERFORM public.door_refuse('badShape', left(v_key, 40));
      END IF;
    END LOOP;
    IF p_answer ? 'codes' THEN v_codes := p_answer -> 'codes'; END IF;
    IF NOT public.screening_codes_ok(v_codes) THEN PERFORM public.door_refuse('badShape', 'codes'); END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c
                WHERE NOT EXISTS (SELECT 1 FROM public.screening_policy p
                                   WHERE p.code = c ->> 'code' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country))) THEN
      PERFORM public.door_refuse('badValue', 'code');
    END IF;
    IF p_pass = 'rules' THEN
      IF p_answer ? 'risk' THEN PERFORM public.door_refuse('badShape', 'risk'); END IF;
    ELSE
      IF jsonb_typeof(p_answer -> 'risk') IS DISTINCT FROM 'number' THEN PERFORM public.door_refuse('badValue', 'risk'); END IF;
      v_risk := round((p_answer ->> 'risk')::numeric, 3);
      IF v_risk < 0 OR v_risk > 1 THEN PERFORM public.door_refuse('badValue', 'risk'); END IF;
    END IF;
    IF p_answer ? 'language' THEN
      IF jsonb_typeof(p_answer -> 'language') IS DISTINCT FROM 'string' OR (p_answer ->> 'language') !~ '^[a-z]{2,8}$' THEN
        PERFORM public.door_refuse('badValue', 'language');
      END IF;
      v_lang := p_answer ->> 'language';
    END IF;
    IF p_answer ? 'fit' THEN
      IF jsonb_typeof(p_answer -> 'fit') IS DISTINCT FROM 'object' THEN PERFORM public.door_refuse('badValue', 'fit'); END IF;
      v_fit := p_answer -> 'fit';
    END IF;
    IF p_answer ? 'forced_second' THEN
      IF p_pass <> 'rules' THEN PERFORM public.door_refuse('badShape', 'forced_second'); END IF;
      IF jsonb_typeof(p_answer -> 'forced_second') IS DISTINCT FROM 'boolean' THEN PERFORM public.door_refuse('badValue', 'forced'); END IF;
      v_forced := (p_answer ->> 'forced_second')::boolean;
    END IF;
  END IF;

  IF p_answer ? 'model' THEN
    IF jsonb_typeof(p_answer -> 'model') IS DISTINCT FROM 'string' OR char_length(p_answer ->> 'model') NOT BETWEEN 1 AND 80 THEN
      PERFORM public.door_refuse('badValue', 'model');
    END IF;
    v_model := p_answer ->> 'model';
  END IF;
  IF p_answer ? 'model_version' THEN
    IF jsonb_typeof(p_answer -> 'model_version') IS DISTINCT FROM 'string' OR char_length(p_answer ->> 'model_version') NOT BETWEEN 1 AND 80 THEN
      PERFORM public.door_refuse('badValue', 'modelVersion');
    END IF;
    v_model_version := p_answer ->> 'model_version';
  END IF;
  IF jsonb_typeof(p_answer -> 'rules_version') IS DISTINCT FROM 'string' OR char_length(p_answer ->> 'rules_version') NOT BETWEEN 1 AND 60 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  v_rules := p_answer ->> 'rules_version';

  v_route := public.screening_route(p_job, p_pass, v_codes, v_risk, v_lang);
  INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, language, fit, blocked, decision,
                                         rules_version, model, model_version, created_at)
  VALUES (v_job.item_kind, v_job.item_id, v_job.listing_id, p_job, p_pass, v_job.fingerprint, v_risk, v_codes, v_lang, v_fit, v_blocked,
          v_route ->> 'decision', v_rules, v_model, v_model_version, clock_timestamp())
  RETURNING id INTO v_verdict;
  IF v_route ->> 'reading' IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict, v_route ->> 'reading');
  END IF;
  v_next := CASE WHEN v_route ? 'decision' THEN 'apply' ELSE v_route ->> 'next' END;
  UPDATE public.screening_jobs j
     SET stage = v_next, forced_second = CASE WHEN p_pass = 'rules' THEN v_forced ELSE j.forced_second END,
         lease_until = now() + interval '120 seconds', heartbeat_at = now()
   WHERE j.id = p_job;
  RETURN jsonb_strip_nulls(jsonb_build_object('ok', true, 'next', v_next, 'decision', v_route ->> 'decision', 'verdict', v_verdict));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_record', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_record(uuid, text, text, jsonb) IS
  'Cursor stage 2 A1 and B3: records one pass (rules, first, second or appeal) of a claimed job — the answer''s shape, the route''s decision, the verdict and its reading; a failed call queues the job again. Service role only.';
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_route(p_job uuid, p_pass text, p_codes jsonb, p_risk numeric, p_language text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job     public.screening_jobs%ROWTYPE;
  v_country text;
  v_flagged boolean := jsonb_array_length(p_codes) > 0;
  v_forced  boolean;
BEGIN
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  v_country := public.screening_item_country(v_job.item_kind, v_job.item_id);
  -- a severe code in any pass of this job for this content: held until a person decides
  IF EXISTS (
    SELECT 1 FROM public.screening_policy p
     WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country)
       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(p_codes) c WHERE c ->> 'code' = p.code)
            OR EXISTS (SELECT 1 FROM public.screening_verdicts v, jsonb_array_elements(v.codes) c
                        WHERE v.job_id = p_job AND v.fingerprint = v_job.fingerprint AND c ->> 'code' = p.code))) THEN
    RETURN jsonb_build_object('decision', 'hold');
  END IF;
  IF p_pass = 'rules' THEN
    IF v_flagged THEN RETURN jsonb_build_object('decision', 'refuse'); END IF;
    RETURN jsonb_build_object('next', 'first');
  ELSIF p_pass = 'first' THEN
    -- the second AI always reads: a forced ad, a language not yet proven, (bundle 5) a seller whose standing is restricted
    v_forced := v_job.forced_second OR NOT public.screening_language_proven(p_language);
    IF NOT v_flagged AND NOT v_forced AND p_risk < public.screening_dial('first.pass_mark.new', v_country) THEN
      RETURN jsonb_build_object('decision', 'pass');
    END IF;
    RETURN jsonb_build_object('next', 'second');
  ELSIF p_pass = 'second' THEN
    IF NOT v_flagged AND p_risk < public.screening_dial('second.pass_mark', v_country) THEN
      RETURN jsonb_build_object('decision', 'pass', 'reading', 'disagreement');
    END IF;
    RETURN jsonb_build_object('decision', 'refuse');
  ELSIF p_pass = 'appeal' THEN
    -- a first appeal read by the second judge: a clean answer under its pass mark lifts the refusal, anything else keeps it; no reading (the close
    -- core lists an overturned appeal); a severe code held above already
    IF NOT v_flagged AND p_risk < public.screening_dial('second.pass_mark', v_country) THEN
      RETURN jsonb_build_object('decision', 'pass');
    END IF;
    RETURN jsonb_build_object('decision', 'refuse');
  END IF;
  PERFORM public.door_refuse('badValue', 'pass');
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_route(uuid, text, jsonb, numeric, text) IS
  'Cursor stage 2 A1 and B3: the code-side decision after one pass (rules, first, second or appeal) — a severe code holds, the dials decide the rest, never the model. Service role only.';
REVOKE ALL ON FUNCTION public.screening_route(uuid, text, jsonb, numeric, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_route(uuid, text, jsonb, numeric, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: closed to the browser roles, definer, volatility, the bodies as declared.
--   (b) the route: pass appeal — a severe code holds; a flagged answer refuses; a clean answer under the second judge's pass mark passes with no
--       reading and no next; at or over it refuses; the pass words that stood answer as they did (rules: flagged refuses, clean goes to first;
--       second: pass with a reading under the mark, refuse over it); an unknown pass is badValue:pass. The pass mark is the scratch market's own,
--       inside the site row's limits (the site row parked inside this block when it is not sealed).
--   (c) the record: a pass appeal at stage appeal is recorded — a verdict with pass appeal, its decision, the job, the job at stage apply, no
--       reading; a pass appeal at another stage and another pass at stage appeal are badValue:pass and write nothing; a failed call at stage appeal
--       queues the job again with its reason, writes no verdict and leaves the appeal open; a blocked answer holds; a severe code holds; a flagged
--       answer refuses; the second pass at stage second still lists its pass for reading; the rules pass at stage rules still goes to first.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_fns     text[] := ARRAY['public.screening_record(uuid,text,text,jsonb)', 'public.screening_route(uuid,text,jsonb,numeric,text)'];
  v_fn      text;
  v_ad      uuid;
  v_ad2     uuid;
  v_vr      uuid;
  v_ap      uuid;
  v_job     uuid;
  v_fp      text;
  v_lo      numeric;
  v_hi      numeric;
  v_sealed  boolean;
  v_ans     jsonb;
  v_n       integer;
  v_before  text;
  v_rule    jsonb := '[{"code":"e2e_mig_rule","box":"all","evidence":""}]'::jsonb;
  v_sev     jsonb := '[{"code":"e2e_mig_sev","box":"all","evidence":""}]'::jsonb;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_route(uuid,text,jsonb,numeric,text)'::regprocedure) <> 's' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (a): a volatility differs';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb)'::regprocedure)
     IS DISTINCT FROM 'b8d03555c9bd8f8d95ee2d066c212a5b'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_route(uuid,text,jsonb,numeric,text)'::regprocedure)
     IS DISTINCT FROM '5247e1fb6133c0d12b16a6ff15fbbd4a' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (a): a body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b33-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b3_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b3%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b3_ad(text, text, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_rules text DEFAULT 'scratch-rules') RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', p_rules, now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.b3_verdict(uuid, text, text, interval, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.b3_appeal(uuid, uuid, smallint) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.b3_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN v_state || ':' || v_text;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b3_try(text) FROM PUBLIC;

    -- the second judge's pass mark: the scratch market's own row, inside the site row's limits (parked inside this block when it is unsealed)
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    IF v_hi <= v_lo THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof: the site''s second.pass_mark limits are one point, so no risk can sit on each side of a market''s mark';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES ('second.pass_mark', v_code, (v_lo + v_hi) / 2, v_lo, v_hi);
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES ('e2e_mig_rule', 'rule', v_code), ('e2e_mig_sev', 'severe', v_code);

    -- the scratch ad's claimed jobs, one per case: a claimed job at the stage named, with the ad's content fingerprint
    CREATE FUNCTION pg_temp.b3_claimed(p_ad uuid, p_stage text, p_appeal uuid) RETURNS uuid LANGUAGE plpgsql AS $cj$
    DECLARE v_id uuid;
    BEGIN
      UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL WHERE item_id = p_ad AND state IN ('queued', 'claimed');
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, fingerprint, tries, claimed_at, lease_until, heartbeat_at)
      VALUES ('listing', p_ad, p_ad, 'claimed', p_stage, p_appeal, public.screening_fingerprint('listing', p_ad), 1, now(), now() + interval '2 minutes', now())
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $cj$;
    REVOKE ALL ON FUNCTION pg_temp.b3_claimed(uuid, text, uuid) FROM PUBLIC;

    v_ad := pg_temp.b3_ad('one', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '1 hour');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_fp := public.screening_fingerprint('listing', v_ad);
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);

    -- (b) the route
    IF (public.screening_route(v_job, 'appeal', v_sev, v_lo, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'hold') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (b): a severe code did not hold an appeal';
    END IF;
    IF (public.screening_route(v_job, 'appeal', v_rule, v_lo, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (b): a flagged answer did not refuse an appeal';
    END IF;
    IF (public.screening_route(v_job, 'appeal', '[]'::jsonb, v_lo, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'pass') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (b): a clean answer under the mark did not pass an appeal (no reading, no next)';
    END IF;
    IF (public.screening_route(v_job, 'appeal', '[]'::jsonb, v_hi, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (b): a clean answer over the mark did not refuse an appeal';
    END IF;
    IF (public.screening_route(v_job, 'rules', v_rule, NULL, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'refuse')
       OR (public.screening_route(v_job, 'rules', '[]'::jsonb, NULL, NULL)) IS DISTINCT FROM jsonb_build_object('next', 'first')
       OR (public.screening_route(v_job, 'second', '[]'::jsonb, v_lo, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'pass', 'reading', 'disagreement')
       OR (public.screening_route(v_job, 'second', '[]'::jsonb, v_hi, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'refuse')
       OR (public.screening_route(v_job, 'second', v_sev, v_lo, NULL)) IS DISTINCT FROM jsonb_build_object('decision', 'hold') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (b): a pass word that stood answers differently';
    END IF;
    IF pg_temp.b3_try(format('SELECT public.screening_route(%L, %L, %L, %L, NULL)', v_job, 'zzz', '[]', v_lo)) IS DISTINCT FROM 'P0D01:badValue:pass'
       OR pg_temp.b3_try(format('SELECT public.screening_route(%L, %L, %L, %L, NULL)', gen_random_uuid(), 'appeal', '[]', v_lo)) IS DISTINCT FROM 'P0D01:staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (b): an unknown pass or an unknown job was not refused';
    END IF;

    -- (c) the record
    v_before := (SELECT count(*) FROM public.screening_verdicts)::text || ':' || (SELECT count(*) FROM public.screening_readings)::text;
    -- the pass word and the stage must be the same word: nothing is written when they differ
    v_ans := public.screening_record(v_job, v_fp, 'second', jsonb_build_object('codes', '[]'::jsonb, 'risk', v_lo, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:pass' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): pass second at stage appeal answered %', v_ans; END IF;
    v_job := pg_temp.b3_claimed(v_ad, 'second', NULL);
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('codes', '[]'::jsonb, 'risk', v_lo, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:pass' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): pass appeal at stage second answered %', v_ans; END IF;
    IF v_before IS DISTINCT FROM (SELECT count(*) FROM public.screening_verdicts)::text || ':' || (SELECT count(*) FROM public.screening_readings)::text THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): a refused record wrote a verdict or a reading';
    END IF;
    -- a clean answer under the mark at stage appeal
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('codes', '[]'::jsonb, 'risk', v_lo, 'rules_version', 'scratch-rules', 'model', 'scratch-model'));
    IF v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb OR v_ans ->> 'next' IS DISTINCT FROM 'apply' OR v_ans ->> 'decision' IS DISTINCT FROM 'pass' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): a pass appeal answered %', v_ans;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = (v_ans ->> 'verdict')::uuid AND v.pass = 'appeal' AND v.decision = 'pass' AND v.job_id = v_job AND v.fingerprint = v_fp)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.stage = 'apply' AND j.state = 'claimed' AND j.appeal_id = v_ap)
       OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = (v_ans ->> 'verdict')::uuid) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): the verdict, the job or the reading of a pass appeal is not as declared';
    END IF;
    -- over the mark: refuse; a flagged answer: refuse; a severe code: hold; a blocked answer: hold
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('codes', '[]'::jsonb, 'risk', v_hi, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'decision' IS DISTINCT FROM 'refuse' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): an answer over the mark answered %', v_ans; END IF;
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('codes', v_rule, 'risk', v_lo, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'decision' IS DISTINCT FROM 'refuse' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): a flagged answer answered %', v_ans; END IF;
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('codes', v_sev, 'risk', v_lo, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'decision' IS DISTINCT FROM 'hold' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): a severe code answered %', v_ans; END IF;
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('blocked', true, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'decision' IS DISTINCT FROM 'hold' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): a blocked answer answered %', v_ans; END IF;
    -- a failed call at stage appeal: the job is queued again with its reason, no verdict, the appeal open
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_before := (SELECT count(*) FROM public.screening_verdicts)::text;
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('failed', 'timeout'));
    IF v_ans ->> 'next' IS DISTINCT FROM 'retry'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'appeal' AND j.appeal_id = v_ap AND j.last_failure = 'timeout' AND j.tries = 1)
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'open')
       OR v_before IS DISTINCT FROM (SELECT count(*) FROM public.screening_verdicts)::text THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): a failed call at stage appeal was not queued again with the appeal open and no verdict: %', v_ans;
    END IF;
    -- the pass words that stood: second lists its pass for reading, rules goes to first
    v_job := pg_temp.b3_claimed(v_ad, 'second', NULL);
    v_ans := public.screening_record(v_job, v_fp, 'second', jsonb_build_object('codes', '[]'::jsonb, 'risk', v_lo, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'decision' IS DISTINCT FROM 'pass' OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = (v_ans ->> 'verdict')::uuid AND r.reason = 'disagreement') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): the second pass no longer lists its pass for reading: %', v_ans;
    END IF;
    v_job := pg_temp.b3_claimed(v_ad, 'rules', NULL);
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('codes', '[]'::jsonb, 'rules_version', 'scratch-rules'));
    IF v_ans ->> 'next' IS DISTINCT FROM 'first' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof (c): the rules pass no longer goes to first: %', v_ans; END IF;

    RAISE EXCEPTION 'stage2-b3-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b33-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-s2b33-%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100200') ON CONFLICT DO NOTHING;
