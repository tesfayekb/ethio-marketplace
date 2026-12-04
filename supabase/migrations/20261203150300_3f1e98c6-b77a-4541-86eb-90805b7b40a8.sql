-- Cursor stage 2, pull request A, part 1, file 4 of 6 — THE WORKER'S SECOND AND THIRD DOORS (brief docs/governance/briefs/cursor-stage2-a1.md, Part B,
-- the third part).
--   1. screening_record(job, fingerprint, pass, answer) → jsonb (DOOR 2, service role only): the job is claimed, the fingerprint is its own (else
--      staleJob) and the pass is its stage (else badValue:pass). Three shapes of answer, any other key refused badShape:<key>:
--        {"failed": <reason>}  — one of the gateway's reasons; no verdict; the job returns to queued, run_after later by one minute per try.
--        {"blocked": true, model, model_version, rules_version} — a verdict with blocked, the code provider_block and the decision hold.
--        a judged pass — codes (at most twenty, each an active policy code of the item's market, evidence at most 120 characters), risk (required
--        for first and second, absent for rules), language, fit, forced_second (the rules pass only), model, model_version, rules_version.
--      The verdict is written with the decision screening_route gave (append-only: the decision is part of the row); a second-pass pass also
--      writes its reading (disagreement); the job's stage, lease and heartbeat move with it. Answers next and, when decided, decision.
--   2. screening_apply(job) → jsonb (DOOR 3, service role only): the job is claimed at stage apply. The fingerprint is computed again — a
--      difference returns the job to queued at rules and answers applied false, stale; an ad that no longer waits closes the job stale. With
--      auto_decide.<kind> off for the item's market, the job closes shadow and nothing else changes: staff decide as today. With it on, a listing
--      moves through transition_listing_core as the service role — pass to active, reduce to reduced, refuse to rejected, hold to held (a hold also
--      sets the ad's screening to carry severe true and the verdict's id); one audit row (screening.apply, no actor); the job closes applied. The
--      move, the audit row and the close are one transaction; a refusal the core raises rolls them all back and is answered by the door's handler.
-- Chained after file 3 (the mark 20261203170200); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203170200') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 4: the mark 20261203170200 (cursor-stage2-a1, file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_record(uuid,text,text,jsonb)') IS NOT NULL OR to_regprocedure('public.screening_apply(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 4: the record and apply doors already exist';
  END IF;
  IF to_regprocedure('public.screening_route(uuid,text,jsonb,numeric,text)') IS NULL OR to_regprocedure('public.screening_claim(integer,text)') IS NULL
     OR to_regprocedure('public.transition_listing_core(uuid,text)') IS NULL OR to_regprocedure('public.log_audit(text,text,text,jsonb)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 4: files 1 to 3, the state machine and the audit writer must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. door 2: record
CREATE FUNCTION public.screening_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb)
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
  IF p_pass IS DISTINCT FROM v_job.stage OR p_pass NOT IN ('rules', 'first', 'second') THEN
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
  'Cursor stage 2 A1, door 2 of the screening worker: records one pass of a claimed job; the decision is made here, by code. Service role only.';
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb) TO service_role;

-- ------------------------------------------------------------ 2. door 3: apply
CREATE FUNCTION public.screening_apply(p_job uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job     public.screening_jobs%ROWTYPE;
  v_status  text;
  v_country text;
  v_fp      text;
  v_verdict public.screening_verdicts%ROWTYPE;
  v_target  text;
BEGIN
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed' THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF v_job.stage <> 'apply' THEN
    PERFORM public.door_refuse('badValue', 'stage');
  END IF;
  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
  IF NOT FOUND OR v_status IS DISTINCT FROM 'screening' THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
  IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
    -- the content changed after it was judged: judged again from the start
    UPDATE public.screening_jobs j
       SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
           claimed_at = NULL, lease_until = NULL, heartbeat_at = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  SELECT * INTO v_verdict FROM public.screening_verdicts v
   WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('noVerdict', 'apply');
  END IF;
  IF public.screening_dial('auto_decide.' || v_job.item_kind, v_country) = 0 THEN
    -- the switch is off for this market: staff decide as today; the verdict stays on record
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow', lease_until = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow');
  END IF;
  v_target := public.screening_decision_status(v_verdict.decision);
  PERFORM public.transition_listing_core(v_job.item_id, v_target);
  IF v_verdict.decision = 'hold' THEN
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) || jsonb_build_object('severe', true, 'verdict_id', v_verdict.id)
     WHERE l.id = v_job.item_id;
  END IF;
  PERFORM public.log_audit('screening.apply', 'listings', v_job.item_id::text,
                           jsonb_build_object('decision', v_verdict.decision, 'status', v_target, 'verdict', v_verdict.id, 'job', p_job));
  UPDATE public.screening_jobs j SET state = 'done', outcome = 'applied', lease_until = NULL WHERE j.id = p_job;
  RETURN jsonb_build_object('ok', true, 'applied', true, 'status', v_target);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_apply', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_apply(uuid) IS
  'Cursor stage 2 A1, door 3 of the screening worker: applies the decision for exactly the content judged, only while the switch is on; else shadow. Service role only.';
REVOKE ALL ON FUNCTION public.screening_apply(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the two doors are the service role's alone, definer, search_path public, volatile.
--   (b) every refusal of the record door — the answer's shape, each key, each value, the job, the fingerprint, the pass — answers its message
--       and writes nothing (every job and verdict row as it was).
--   (c) the pipeline through the three doors on scratch ads, the site's pass-mark dials parked inside the block: rules → first → second → pass
--       with its reading; a rules code → refuse; a severe code → hold; a provider block → a blocked verdict held with provider_block; a failed
--       answer returns the job with its failure and a later run; each decided job reaches apply with the verdict's decision.
--   (d) apply in shadow (the switch off for the market): the ad keeps its row, the job closes shadow, the verdicts stay; a pass for content that
--       then changes is not applied (stale: the job restarts at rules); an ad that no longer waits closes stale; the refusals (no job, not
--       claimed, not at apply, no verdict) answer and write nothing.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_rv      text := 'e2e-rules-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  v_a       uuid := gen_random_uuid();
  v_lr      uuid := gen_random_uuid();
  v_lf      uuid := gen_random_uuid();
  v_ls      uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_jr      uuid;
  v_jf      uuid;
  v_js      uuid;
  v_job     uuid;
  v_fpr     text;
  v_fpf     text;
  v_fps     text;
  v_fp      text;
  v_ad      uuid;
  v_ads     uuid[] := ARRAY[]::uuid[];
  v_case    record;
  v_answer  jsonb;
  v_before  text;
  v_after   text;
  v_row     text;
  v_n       bigint;
  v_got     text;
  v_msg     text;
  v_s       text;
BEGIN
  -- (a)
  FOR v_s IN SELECT unnest(ARRAY['public.screening_record(uuid,text,text,jsonb)', 'public.screening_apply(uuid)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_s::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_s::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_s::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_s::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_s::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (a): the grants or flags of % differ', v_s;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-s2a4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    UPDATE public.screening_dials SET value = 0.5, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed;
    UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed;
    IF (SELECT count(*) FROM public.screening_dials WHERE dial IN ('first.pass_mark.new', 'second.pass_mark') AND country_code IS NULL AND ceiling = 1) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof: the site''s pass-mark rows are sealed already, so they cannot be parked';
    END IF;
    -- the jobs of real ads stay out of this block's claims: parked a month ahead, inside the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES ('e2e_mig_rule', 'rule', v_code), ('e2e_mig_off', 'rule', v_code);
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_off';

    -- three ads in review, each with a claimed job at a stage of its own, to refuse against
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT i, v_a, v_cat, v_city, v_tag || ' ' || i::text, 'scratch description', v_code, 'screening', 'fixed', 100, v_cur FROM unnest(ARRAY[v_lr, v_lf, v_ls]) i;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied' WHERE item_id IN (v_lr, v_lf, v_ls);
    v_fpr := public.screening_fingerprint('listing', v_lr);
    v_fpf := public.screening_fingerprint('listing', v_lf);
    v_fps := public.screening_fingerprint('listing', v_ls);
    INSERT INTO public.screening_jobs (item_id, listing_id, state, stage, fingerprint, tries, claimed_at, lease_until, heartbeat_at) VALUES
      (v_lr, v_lr, 'claimed', 'rules', v_fpr, 1, now(), now() + interval '2 minutes', now()) RETURNING id INTO v_jr;
    INSERT INTO public.screening_jobs (item_id, listing_id, state, stage, fingerprint, tries, claimed_at, lease_until, heartbeat_at) VALUES
      (v_lf, v_lf, 'claimed', 'first', v_fpf, 1, now(), now() + interval '2 minutes', now()) RETURNING id INTO v_jf;
    INSERT INTO public.screening_jobs (item_id, listing_id, state, stage, fingerprint, tries, claimed_at, lease_until, heartbeat_at) VALUES
      (v_ls, v_ls, 'claimed', 'apply', v_fps, 1, now(), now() + interval '2 minutes', now()) RETURNING id INTO v_js;

    -- (b) every refusal answers its message and writes nothing. Columns: which job (r, f, s, x = none, q = a queued one), pass, answer, message
    SELECT md5(coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j), '') || '|'
               || coalesce((SELECT string_agg(v::text, ',' ORDER BY v.id) FROM public.screening_verdicts v), '') || '|'
               || (SELECT count(*) FROM public.screening_readings)::text) INTO v_before;
    FOR v_case IN SELECT * FROM (VALUES
      ('r', 'rules',  NULL::jsonb,                                                                                 'badShape:answer'),
      ('r', 'rules',  '[]'::jsonb,                                                                                 'badShape:answer'),
      ('r', 'rules',  '"x"'::jsonb,                                                                                'badShape:answer'),
      ('x', 'rules',  '{"rules_version":"v"}'::jsonb,                                                              'staleJob'),
      ('q', 'rules',  '{"rules_version":"v"}'::jsonb,                                                              'staleJob'),
      ('w', 'rules',  '{"rules_version":"v"}'::jsonb,                                                              'staleJob'),
      ('r', 'first',  '{"codes":[],"risk":0.2,"rules_version":"v"}'::jsonb,                                        'badValue:pass'),
      ('r', 'apply',  '{"rules_version":"v"}'::jsonb,                                                              'badValue:pass'),
      ('s', 'apply',  '{"rules_version":"v"}'::jsonb,                                                              'badValue:pass'),
      ('r', 'rules',  '{"rules_version":"v","extra":1}'::jsonb,                                                    'badShape:extra'),
      ('r', 'rules',  '{"codes":[{"code":"nothing_here","box":"title","evidence":"x"}],"rules_version":"v"}'::jsonb, 'badValue:code'),
      ('r', 'rules',  '{"codes":[{"code":"e2e_mig_off","box":"title","evidence":"x"}],"rules_version":"v"}'::jsonb,  'badValue:code'),
      ('r', 'rules',  '{"codes":"x","rules_version":"v"}'::jsonb,                                                  'badShape:codes'),
      ('r', 'rules',  '{"codes":[{"code":"e2e_mig_rule","box":"title","evidence":"x","more":1}],"rules_version":"v"}'::jsonb, 'badShape:codes'),
      ('r', 'rules',  jsonb_build_object('codes', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_rule', 'box', 'title', 'evidence', repeat('x', 121))), 'rules_version', 'v'), 'badShape:codes'),
      ('r', 'rules',  jsonb_build_object('codes', (SELECT jsonb_agg(jsonb_build_object('code', 'e2e_mig_rule', 'box', 'title', 'evidence', 'x')) FROM generate_series(1, 21)), 'rules_version', 'v'), 'badShape:codes'),
      ('r', 'rules',  '{"risk":0.1,"rules_version":"v"}'::jsonb,                                                   'badShape:risk'),
      ('r', 'rules',  '{"forced_second":"yes","rules_version":"v"}'::jsonb,                                        'badValue:forced'),
      ('r', 'rules',  '{}'::jsonb,                                                                                 'badValue:rulesVersion'),
      ('r', 'rules',  jsonb_build_object('rules_version', repeat('x', 61)),                                        'badValue:rulesVersion'),
      ('r', 'rules',  '{"rules_version":7}'::jsonb,                                                                'badValue:rulesVersion'),
      ('r', 'rules',  '{"rules_version":"v","language":"Bad"}'::jsonb,                                             'badValue:language'),
      ('r', 'rules',  '{"rules_version":"v","fit":[1]}'::jsonb,                                                    'badValue:fit'),
      ('r', 'rules',  jsonb_build_object('rules_version', 'v', 'model', repeat('x', 81)),                          'badValue:model'),
      ('r', 'rules',  '{"rules_version":"v","model_version":5}'::jsonb,                                            'badValue:modelVersion'),
      ('r', 'rules',  '{"failed":"because"}'::jsonb,                                                               'badValue:reason'),
      ('r', 'rules',  '{"failed":"timeout","codes":[]}'::jsonb,                                                    'badShape:codes'),
      ('r', 'rules',  '{"blocked":true,"rules_version":"v"}'::jsonb,                                               'badValue:pass'),
      ('f', 'first',  '{"codes":[],"rules_version":"v"}'::jsonb,                                                   'badValue:risk'),
      ('f', 'first',  '{"codes":[],"risk":1.2,"rules_version":"v"}'::jsonb,                                        'badValue:risk'),
      ('f', 'first',  '{"codes":[],"risk":-0.1,"rules_version":"v"}'::jsonb,                                       'badValue:risk'),
      ('f', 'first',  '{"codes":[],"risk":"0.3","rules_version":"v"}'::jsonb,                                      'badValue:risk'),
      ('f', 'first',  '{"codes":[],"risk":0.3,"forced_second":true,"rules_version":"v"}'::jsonb,                   'badShape:forced_second'),
      ('f', 'first',  '{"blocked":false,"rules_version":"v"}'::jsonb,                                              'badValue:blocked'),
      ('f', 'first',  '{"blocked":true,"rules_version":"v","codes":[]}'::jsonb,                                    'badShape:codes'),
      ('f', 'first',  '{"blocked":true}'::jsonb,                                                                   'badValue:rulesVersion'))
      AS t(which, pass, answer, want)
    LOOP
      v_job := CASE v_case.which WHEN 'r' THEN v_jr WHEN 'f' THEN v_jf WHEN 's' THEN v_js WHEN 'x' THEN gen_random_uuid()
                 WHEN 'q' THEN (SELECT j.id FROM public.screening_jobs j WHERE j.item_id = v_lr AND j.state = 'done' LIMIT 1) ELSE v_jr END;
      v_fp := CASE WHEN v_case.which = 'w' THEN encode(sha256(convert_to('other', 'UTF8')), 'hex')
                   WHEN v_case.which = 'f' THEN v_fpf WHEN v_case.which = 's' THEN v_fps ELSE v_fpr END;
      v_answer := public.screening_record(v_job, v_fp, v_case.pass, v_case.answer);
      IF (v_answer ->> 'ok') IS DISTINCT FROM 'false' OR (v_answer ->> 'message') IS DISTINCT FROM v_case.want
         OR (v_answer ->> 'code') IS DISTINCT FROM 'P0D01' THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (b): % % answered % (wanted %)', v_case.which, v_case.answer, v_answer, v_case.want;
      END IF;
    END LOOP;
    SELECT md5(coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j), '') || '|'
               || coalesce((SELECT string_agg(v::text, ',' ORDER BY v.id) FROM public.screening_verdicts v), '') || '|'
               || (SELECT count(*) FROM public.screening_readings)::text) INTO v_after;
    IF v_after IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (b): a refused record changed a job, a verdict or a reading';
    END IF;
    IF (SELECT sum(count) FROM public.door_refusals WHERE door = 'screening_record' AND day = current_date) < 30 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (b): the refusals were not counted by the door shell';
    END IF;
    -- the same refusals for apply, each leaving everything as it was
    FOR v_case IN SELECT * FROM (VALUES ('x', 'staleJob'), ('q', 'staleJob'), ('r', 'badValue:stage'), ('s', 'noVerdict:apply')) AS t(which, want) LOOP
      v_job := CASE v_case.which WHEN 'r' THEN v_jr WHEN 's' THEN v_js WHEN 'x' THEN gen_random_uuid()
                 ELSE (SELECT j.id FROM public.screening_jobs j WHERE j.item_id = v_lr AND j.state = 'done' LIMIT 1) END;
      v_answer := public.screening_apply(v_job);
      IF (v_answer ->> 'ok') IS DISTINCT FROM 'false' OR (v_answer ->> 'message') IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (d): an apply of % answered % (wanted %)', v_case.which, v_answer, v_case.want;
      END IF;
    END LOOP;
    SELECT md5(coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j), '') || '|'
               || coalesce((SELECT string_agg(v::text, ',' ORDER BY v.id) FROM public.screening_verdicts v), '') || '|'
               || (SELECT count(*) FROM public.screening_readings)::text) INTO v_after;
    IF v_after IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (d): a refused apply changed a job, a verdict or a reading';
    END IF;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied', lease_until = NULL WHERE id IN (v_jr, v_jf, v_js);

    -- (c) the pipeline through the doors, one scratch ad for each path. The ad's job is born by the trigger and claimed by the door.
    FOR v_case IN SELECT * FROM (VALUES
      ('clean',    ARRAY['{"rules_version":"R"}', '{"codes":[],"risk":0.2,"language":"xx","model":"m","model_version":"1","rules_version":"R"}',
                         '{"codes":[],"risk":0.1,"language":"xx","rules_version":"R"}'], 'pass',   true),
      ('over',     ARRAY['{"rules_version":"R"}', '{"codes":[],"risk":0.2,"language":"xx","rules_version":"R"}',
                         '{"codes":[],"risk":0.6,"rules_version":"R"}'], 'refuse', false),
      ('rulecode', ARRAY['{"codes":[{"code":"e2e_mig_rule","box":"title","evidence":"x"}],"rules_version":"R"}'], 'refuse', false),
      ('severe',   ARRAY['{"rules_version":"R"}', '{"codes":[{"code":"trafficking","box":"description","evidence":"x"}],"risk":0.9,"rules_version":"R"}'], 'hold', false),
      ('blocked',  ARRAY['{"rules_version":"R"}', '{"blocked":true,"model":"m","model_version":"1","rules_version":"R"}'], 'hold', false))
      AS t(name, passes, want, reading)
    LOOP
      v_ad := gen_random_uuid();
      v_ads := v_ads || v_ad;
      -- a seller of its own: the market's free slots count each seller's ads
      v_a := gen_random_uuid();
      INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
      VALUES (v_a, v_tag || '-' || v_ad::text || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ' || v_case.name, 'scratch description of ' || v_case.name, v_code, 'screening', 'fixed', 100, v_cur);
      v_answer := public.screening_claim(20, v_rv);
      SELECT (e ->> 'job')::uuid, e ->> 'fingerprint' INTO v_job, v_fp FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE e ->> 'item' = v_ad::text;
      IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): the claim did not answer the job of %', v_case.name; END IF;
      v_n := 0;
      FOREACH v_s IN ARRAY v_case.passes LOOP
        v_n := v_n + 1;
        v_answer := public.screening_record(v_job, v_fp, (SELECT stage FROM public.screening_jobs WHERE id = v_job), replace(v_s, 'R', v_rv)::jsonb);
        IF (v_answer ->> 'ok') IS DISTINCT FROM 'true' THEN
          RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): % pass % answered %', v_case.name, v_n, v_answer;
        END IF;
      END LOOP;
      IF (v_answer ->> 'next') IS DISTINCT FROM 'apply' OR (v_answer ->> 'decision') IS DISTINCT FROM v_case.want
         OR (SELECT stage FROM public.screening_jobs WHERE id = v_job) <> 'apply'
         OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job) <> array_length(v_case.passes, 1)
         OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.decision IS NOT NULL) <> 1
         OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = (v_answer ->> 'verdict')::uuid AND v.decision = v_case.want AND v.fingerprint = v_fp)
         OR (SELECT count(*) FROM public.screening_readings r JOIN public.screening_verdicts v ON v.id = r.verdict_id WHERE v.job_id = v_job AND r.reason = 'disagreement')
              <> (CASE WHEN v_case.reading THEN 1 ELSE 0 END) THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): % ended with %', v_case.name, v_answer;
      END IF;
      IF v_case.name = 'blocked' AND NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.blocked AND v.pass = 'first'
                                                  AND v.codes = '[{"code":"provider_block","box":"all","evidence":""}]'::jsonb AND v.decision = 'hold'
                                                  AND v.model = 'm' AND v.risk IS NULL) THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): the provider block was not recorded as a held, blocked verdict with provider_block';
      END IF;
      IF v_case.name = 'clean' AND NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass = 'first' AND v.risk = 0.2
                                                AND v.language = 'xx' AND v.model = 'm' AND v.model_version = '1' AND v.rules_version = v_rv) THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): the first pass was not recorded with its facts';
      END IF;

      -- (d) apply in shadow: nothing but the job changes
      SELECT l::text INTO v_row FROM public.listings l WHERE l.id = v_ad;
      SELECT count(*) INTO v_n FROM public.audit_log WHERE action = 'screening.apply';
      v_answer := public.screening_apply(v_job);
      IF (v_answer -> 'applied') IS DISTINCT FROM 'false'::jsonb OR (v_answer ->> 'reason') IS DISTINCT FROM 'shadow'
         OR (SELECT l::text FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_row
         OR (SELECT count(*) FROM public.audit_log WHERE action = 'screening.apply') <> v_n
         OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'shadow' AND j.lease_until IS NULL)
         OR (SELECT status FROM public.listings WHERE id = v_ad) <> 'screening' THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (d): the apply of % in shadow answered % or changed more than its job', v_case.name, v_answer;
      END IF;
    END LOOP;

    -- a failed answer: no verdict, the job back in the queue with its failure and a later run, one minute per try
    v_ad := gen_random_uuid();
    v_ads := v_ads || v_ad;
    -- a seller of its own: the market's free slots count each seller's ads
    v_a := gen_random_uuid();
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-' || v_ad::text || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' failing', 'scratch description of the failing ad', v_code, 'screening', 'fixed', 100, v_cur);
    v_answer := public.screening_claim(20, v_rv);
    SELECT (e ->> 'job')::uuid, e ->> 'fingerprint' INTO v_job, v_fp FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE e ->> 'item' = v_ad::text;
    v_answer := public.screening_record(v_job, v_fp, 'rules', '{"failed":"timeout"}'::jsonb);
    IF (v_answer ->> 'next') IS DISTINCT FROM 'retry' OR (v_answer ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.last_failure = 'timeout' AND j.tries = 1
                         AND j.run_after > now() + interval '55 seconds' AND j.run_after <= now() + interval '61 seconds' AND j.lease_until IS NULL AND j.stage = 'rules')
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.job_id = v_job) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): a failed answer returned % ', v_answer;
    END IF;
    v_answer := public.screening_claim(20, v_rv);
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE e ->> 'item' = v_ad::text) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): a failed job was claimed before its run';
    END IF;
    UPDATE public.screening_jobs SET run_after = now() - interval '1 second' WHERE id = v_job;
    v_answer := public.screening_claim(20, v_rv);
    v_answer := public.screening_record(v_job, v_fp, 'rules', '{"failed":"unusableAnswer"}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.last_failure = 'unusableAnswer' AND j.tries = 2
                      AND j.run_after > now() + interval '115 seconds' AND j.run_after <= now() + interval '121 seconds') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (c): the second failure did not wait two minutes';
    END IF;

    -- (d) a pass for content that then changes is not applied; the job restarts at rules with the verdict left on record
    v_ad := gen_random_uuid();
    v_ads := v_ads || v_ad;
    -- a seller of its own: the market's free slots count each seller's ads
    v_a := gen_random_uuid();
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-' || v_ad::text || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' changing', 'scratch description of the changing ad', v_code, 'screening', 'fixed', 100, v_cur);
    v_answer := public.screening_claim(20, v_rv);
    SELECT (e ->> 'job')::uuid, e ->> 'fingerprint' INTO v_job, v_fp FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE e ->> 'item' = v_ad::text;
    v_answer := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('codes', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_rule', 'box', 'title', 'evidence', 'x')), 'rules_version', v_rv));
    UPDATE public.listings SET title = v_tag || ' changed after the verdict' WHERE id = v_ad;
    SELECT l::text INTO v_row FROM public.listings l WHERE l.id = v_ad;
    v_answer := public.screening_apply(v_job);
    IF (v_answer -> 'applied') IS DISTINCT FROM 'false'::jsonb OR (v_answer ->> 'reason') IS DISTINCT FROM 'stale'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'rules' AND j.fingerprint IS NULL AND NOT j.forced_second)
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job) <> 1
       OR (SELECT l::text FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_row THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (d): a verdict for changed content was applied or the job did not restart: %', v_answer;
    END IF;
    -- an ad that no longer waits: the job closes stale
    v_ad := gen_random_uuid();
    v_ads := v_ads || v_ad;
    -- a seller of its own: the market's free slots count each seller's ads
    v_a := gen_random_uuid();
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-' || v_ad::text || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' leaving', 'scratch description of the leaving ad', v_code, 'screening', 'fixed', 100, v_cur);
    v_answer := public.screening_claim(20, v_rv);
    SELECT (e ->> 'job')::uuid, e ->> 'fingerprint' INTO v_job, v_fp FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE e ->> 'item' = v_ad::text;
    v_answer := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('codes', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_rule', 'box', 'title', 'evidence', 'x')), 'rules_version', v_rv));
    UPDATE public.listings SET status = 'draft' WHERE id = v_ad;
    v_answer := public.screening_apply(v_job);
    IF (v_answer -> 'applied') IS DISTINCT FROM 'false'::jsonb OR (v_answer ->> 'reason') IS DISTINCT FROM 'stale'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'stale')
       OR (SELECT status FROM public.listings WHERE id = v_ad) <> 'draft' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof (d): the apply for an ad that no longer waits answered %', v_answer;
    END IF;

    RAISE EXCEPTION 'stage2-a1-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = ANY (v_ads || ARRAY[v_lr, v_lf, v_ls]))
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_ads || ARRAY[v_lr, v_lf, v_ls]))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR (SELECT string_agg(dial || ':' || value || ':' || ceiling || ':' || sealed, ',' ORDER BY dial) FROM public.screening_dials)
        IS DISTINCT FROM 'auto_decide.listing:0:1:true,first.pass_mark.new:0:0:false,second.pass_mark:0:0:false,tries.max:3:5:true' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 4 proof: the rollback left a scratch row or a parked dial';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203170300') ON CONFLICT DO NOTHING;
