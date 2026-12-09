-- Cursor lane C-1, file 4 of 7 — THE RECORD AND APPLY DOORS TAKE THE CLAIM'S TOKEN, AND THE RECORD DOOR TAKES A FIT IN ITS CLOSED SHAPE ONLY (brief
-- docs/governance/briefs/cursor-c1.md, Part A; INC-1542, INC-1543).
--   screening_record(uuid, text, text, jsonb) and screening_apply(uuid) are DROPPED and created again with one more argument, p_claim uuid (their
--   other arguments, return types, flags, grants and revokes unchanged: a new argument list is a new function, so a DROP, the staging apply being the
--   operator's paste, DEC-384; each dropped function's REVOKE and GRANT are restated on its replacement). Each new body is byte for byte the live one
--   (screening_record md5 b8d03555c9bd8f8d95ee2d066c212a5b, screening_apply md5 0ce8488601ba014c78128b2727028222, read in the proof's pre-check) but for the named changes:
--   screening_record, new md5 ee043849b6c77b67c578ced287dfa520:
--     1. the staleJob refusal also answers for a missing token, a token that is not the job's claim_token and a lease that is not later than now();
--     2. the fit check reads screening_fit_ok (file 1), the rule the CHECK on screening_verdicts holds too;
--     3. the failed-call release clears claim_token where it clears lease_until.
--   screening_apply, new md5 78aa26d4162f36b9d7fbb238c39ded95:
--     1. the staleJob refusal also answers for a missing token, a token that is not the job's claim_token and a lease that is not later than now(),
--        asked on the unlocked read (so a caller without the live claim takes no row's lock) and again on the read under the job's own lock;
--     2. every release (the job done, the job queued again) clears claim_token where it clears lease_until (seven places).
--   The proof shows each difference is exactly those changes: the new bodies with them put back have the md5 of the bodies they replace.
-- The code a job that is not claimed answers is the one both doors already answer, staleJob, read in the census.
-- K4: the proof's scratch codes are the proof's own, recorded here. Chained after file 3 (the mark 20261209070200); its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209070200') THEN
    RAISE EXCEPTION 'cursor-c1 file 4: the mark 20261209070200 must be applied first';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_jobs'::regclass AND a.attname = 'claim_token' AND NOT a.attisdropped)
     OR to_regprocedure('public.screening_fit_ok(jsonb)') IS NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 4: file 1 of this task (the column and the fit rule) must exist';
  END IF;
  IF to_regprocedure('public.screening_record(uuid,text,text,jsonb)') IS NULL OR to_regprocedure('public.screening_apply(uuid)') IS NULL
     OR to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)') IS NOT NULL OR to_regprocedure('public.screening_apply(uuid,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 4: the old doors must stand and the new ones must not exist yet';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb)'::regprocedure)
     IS DISTINCT FROM 'b8d03555c9bd8f8d95ee2d066c212a5b' THEN
    RAISE EXCEPTION 'cursor-c1 file 4: the live body of public.screening_record is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid)'::regprocedure)
     IS DISTINCT FROM '0ce8488601ba014c78128b2727028222' THEN
    RAISE EXCEPTION 'cursor-c1 file 4: the live body of public.screening_apply is not the one this file redeclares';
  END IF;
END $pre$;

DROP FUNCTION public.screening_record(uuid, text, text, jsonb);
DROP FUNCTION public.screening_apply(uuid);

CREATE FUNCTION public.screening_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb, p_claim uuid)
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
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = now()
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
      -- INC-1543: a fit is the closed shape screening_fit_ok judges, the rule the table's CHECK holds too
      IF NOT public.screening_fit_ok(p_answer -> 'fit') THEN PERFORM public.door_refuse('badValue', 'fit'); END IF;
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

COMMENT ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) IS
  'Cursor stage 2 A1 and B3, cursor lane C-1: records one pass (rules, first, second or appeal) of a claimed job for the holder of its live claim alone (its token) — the answer''s shape, the route''s decision, the verdict and its reading; a failed call queues the job again. Service role only.';
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) TO service_role;

CREATE FUNCTION public.screening_apply(p_job uuid, p_claim uuid)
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
  v_ap      public.screening_appeals%ROWTYPE;
  v_reason  text;
BEGIN
  -- the job's item and appeal, read with no lock: the rows are then taken in the one order every holder takes, the ad's, the appeal's, the job's
  -- (DEC-566, INC-1521), and the job is read again under its own lock
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job;
  IF NOT FOUND
     -- INC-1542: a caller without the live claim takes no row's lock
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;
  IF v_job.appeal_id IS NOT NULL THEN
    PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE;
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed'
     -- INC-1542: the claim's token and a lease still running, read again under the job's own lock
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF v_job.stage <> 'apply' THEN
    PERFORM public.door_refuse('badValue', 'stage');
  END IF;
  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
  -- an ad waits in review, the ad of an appeal stands refused
  IF NOT FOUND OR v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN 'screening' ELSE 'rejected' END) THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_job.appeal_id IS NOT NULL THEN
    -- the appeal must still be open: a person may have decided it meanwhile (the job then closes with no move)
    SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
    IF NOT FOUND OR v_ap.state <> 'open' THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
  END IF;
  v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
  IF v_fp IS DISTINCT FROM v_job.fingerprint AND v_job.appeal_id IS NOT NULL THEN
    -- the content of a refused ad changed under its appeal: nothing is left to read (DEC-564)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
    -- the content changed after it was judged: judged again from the start
    UPDATE public.screening_jobs j
       SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  SELECT * INTO v_verdict FROM public.screening_verdicts v
   WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('noVerdict', 'apply');
  END IF;
  IF v_job.appeal_id IS NOT NULL AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
    -- the newest decision for this content is not this appeal's read (a person decided since): no move, the appeal stays as it is
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF public.screening_dial('auto_decide.' || v_job.item_kind, v_country) = 0 THEN
    -- the switch is off for this market: staff decide as today; the verdict stays on record
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow');
  END IF;
  v_target := public.screening_decision_status(v_verdict.decision);
  IF v_job.appeal_id IS NOT NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    -- the refusal stands, or a severe code was found: the appeal is closed upheld with this verdict, before the ad moves (a pass is closed
    -- overturned by the state law's own move)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', v_verdict.id);
  END IF;
  -- a refusal on appeal moves nothing: the ad stays refused
  IF v_job.appeal_id IS NULL OR v_verdict.decision <> 'refuse' THEN
    PERFORM public.transition_listing_core(v_job.item_id, v_target);
  END IF;
  IF v_verdict.decision = 'hold' THEN
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) || jsonb_build_object('severe', true, 'verdict_id', v_verdict.id)
     WHERE l.id = v_job.item_id;
  END IF;
  PERFORM public.log_audit('screening.apply', 'listings', v_job.item_id::text,
                           jsonb_build_object('decision', v_verdict.decision, 'status', v_target, 'verdict', v_verdict.id, 'job', p_job)
                           || CASE WHEN v_job.appeal_id IS NOT NULL THEN jsonb_build_object('appeal', v_job.appeal_id) ELSE '{}'::jsonb END);
  -- the list a person reads afterwards, by the spec's rule, after the move and before this job's own row closes (its counts exclude this job)
  v_reason := public.screening_reading_reason(v_verdict.id);
  IF v_reason IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict.id, v_reason) ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
   WHERE j.id = p_job;
  RETURN jsonb_build_object('ok', true, 'applied', true, 'status', v_target);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_apply', NULL, SQLERRM);
END
$function$;

COMMENT ON FUNCTION public.screening_apply(uuid, uuid) IS
  'Cursor stage 2 A1 and B3, cursor lane C-1: applies the decision for a claimed job at stage apply for the holder of its live claim alone (its token), through the state law (an appeal job by its own branches), records the applied verdict and joins it to the list read afterwards. Service role only.';
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'ee043849b6c77b67c578ced287dfa520' THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF NOT FOUND OR v_job.state <> ''claimed'' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint' || chr(10) || '     -- INC-1542: the holder of the live claim alone records: its token, and a lease still running' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim' || chr(10) || '     OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');', ''))) <> 1 * length('  IF NOT FOUND OR v_job.state <> ''claimed'' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint' || chr(10) || '     -- INC-1542: the holder of the live claim alone records: its token, and a lease still running' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim' || chr(10) || '     OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');') THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '      -- INC-1543: a fit is the closed shape screening_fit_ok judges, the rule the table''s CHECK holds too' || chr(10) || '      IF NOT public.screening_fit_ok(p_answer -> ''fit'') THEN PERFORM public.door_refuse(''badValue'', ''fit''); END IF;', ''))) <> 1 * length('      -- INC-1543: a fit is the closed shape screening_fit_ok judges, the rule the table''s CHECK holds too' || chr(10) || '      IF NOT public.screening_fit_ok(p_answer -> ''fit'') THEN PERFORM public.door_refuse(''badValue'', ''fit''); END IF;') THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: change 2 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'lease_until = NULL, claim_token = NULL', ''))) <> 1 * length('lease_until = NULL, claim_token = NULL') THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: change 3 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'lease_until = NULL, claim_token = NULL', 'lease_until = NULL');
  v_src := replace(v_src, '      -- INC-1543: a fit is the closed shape screening_fit_ok judges, the rule the table''s CHECK holds too' || chr(10) || '      IF NOT public.screening_fit_ok(p_answer -> ''fit'') THEN PERFORM public.door_refuse(''badValue'', ''fit''); END IF;', '      IF jsonb_typeof(p_answer -> ''fit'') IS DISTINCT FROM ''object'' THEN PERFORM public.door_refuse(''badValue'', ''fit''); END IF;');
  v_src := replace(v_src, '  IF NOT FOUND OR v_job.state <> ''claimed'' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint' || chr(10) || '     -- INC-1542: the holder of the live claim alone records: its token, and a lease still running' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim' || chr(10) || '     OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');', '  IF NOT FOUND OR v_job.state <> ''claimed'' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');');
  IF md5(v_src) IS DISTINCT FROM 'b8d03555c9bd8f8d95ee2d066c212a5b' THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '78aa26d4162f36b9d7fbb238c39ded95' THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF NOT FOUND' || chr(10) || '     -- INC-1542: a caller without the live claim takes no row''s lock' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');' || chr(10) || '  END IF;' || chr(10) || '  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;', ''))) <> 1 * length('  IF NOT FOUND' || chr(10) || '     -- INC-1542: a caller without the live claim takes no row''s lock' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');' || chr(10) || '  END IF;' || chr(10) || '  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;') THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF NOT FOUND OR v_job.state <> ''claimed''' || chr(10) || '     -- INC-1542: the claim''s token and a lease still running, read again under the job''s own lock' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');', ''))) <> 1 * length('  IF NOT FOUND OR v_job.state <> ''claimed''' || chr(10) || '     -- INC-1542: the claim''s token and a lease still running, read again under the job''s own lock' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');') THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: change 2 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'lease_until = NULL, claim_token = NULL', ''))) <> 7 * length('lease_until = NULL, claim_token = NULL') THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: change 3 is not present 7 time(s)';
  END IF;
  v_src := replace(v_src, 'lease_until = NULL, claim_token = NULL', 'lease_until = NULL');
  v_src := replace(v_src, '  IF NOT FOUND OR v_job.state <> ''claimed''' || chr(10) || '     -- INC-1542: the claim''s token and a lease still running, read again under the job''s own lock' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');', '  IF NOT FOUND OR v_job.state <> ''claimed'' THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');');
  v_src := replace(v_src, '  IF NOT FOUND' || chr(10) || '     -- INC-1542: a caller without the live claim takes no row''s lock' || chr(10) || '     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');' || chr(10) || '  END IF;' || chr(10) || '  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;', '  IF NOT FOUND THEN' || chr(10) || '    PERFORM public.door_refuse(''staleJob'');' || chr(10) || '  END IF;' || chr(10) || '  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;');
  IF md5(v_src) IS DISTINCT FROM '0ce8488601ba014c78128b2727028222' THEN
    RAISE EXCEPTION 'cursor-c1 file 4 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the two old signatures are gone and the two new ones stand, each definer, volatile, the search path pinned, the service role's
--       alone; each body is the one declared.
--   (b) the record door, each refusal past every earlier one and each leaving the job's row as it was: an answer that is not an object (badShape);
--       a job nobody made, a job not claimed, a fingerprint that is not the job's, a missing token, a token that is not the claim's and a lease that
--       is past (each staleJob); a second claim of the same job makes the first worker's token refused and the second's accepted; a fit with another
--       value, another key or a non-object (badValue:fit), a good fit stored; a failed call with the wrong token refused, with the right one it
--       releases the job and clears its token.
--   (c) the apply door, the same refusals (no token, a wrong token, a lease past, a first worker's token after a second claim), each leaving the job
--       and the ad as they were; the right token applies (the scratch market's switch is off: a shadow, the job done with no token); a release by the
--       door (the content changed, the ad out of review) clears the token.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_ad5     uuid;
  v_job5    uuid;
  v_job     uuid;
  v_job2    uuid;
  v_job3    uuid;
  v_ans     jsonb;
  v_t1      uuid;
  v_t2      uuid;
  v_fp      text;
  v_rules   text;
  v_before  text;
  v_status  text;
  v_t0      timestamptz;
  v_body    text;
BEGIN
  -- (a) the objects
  IF to_regprocedure('public.screening_record(uuid,text,text,jsonb)') IS NOT NULL OR to_regprocedure('public.screening_apply(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 4 proof (a): an old signature stands';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure)
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_apply(uuid,uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-c1 file 4 proof (a): the grants or flags of a new door differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'ee043849b6c77b67c578ced287dfa520'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '78aa26d4162f36b9d7fbb238c39ded95' THEN
    RAISE EXCEPTION 'cursor-c1 file 4 proof (a): a body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-c1f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 4 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch markets' free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false), (v_code2, 50, v_r0, false);
    -- each scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.c1_ad(p_name text, p_code text, p_seller uuid, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = p_code AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-c1f4-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-c1f4 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, p_code, p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status = 'active' THEN now() END, CASE WHEN p_status = 'active' THEN now() END,
              CASE WHEN p_status = 'active' THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.c1_ad(text, text, uuid, text) FROM PUBLIC;
    -- a job's row as one text (a refusal leaves it as it was)
    CREATE FUNCTION pg_temp.c1_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.c1_snap(uuid) FROM PUBLIC;

    v_ad := pg_temp.c1_ad('one', v_code, v_seller);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 4 proof: the scratch ad holds no job'; END IF;
    v_rules := 'e2e-rules';

    -- (b) the record door
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    v_t1 := (v_ans -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_ans -> 'jobs' -> 0 ->> 'fingerprint';
    IF v_t1 IS NULL OR v_fp IS NULL OR (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): the scratch job was not claimed at stage rules: %', v_ans;
    END IF;
    v_before := pg_temp.c1_snap(v_job);
    -- an answer that is not an object is refused before the job is read
    v_ans := public.screening_record(v_job, v_fp, 'rules', '[]'::jsonb, v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badShape:answer' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): an answer that is not an object answered %', v_ans;
    END IF;
    -- every stale refusal, past the shape check, with a good answer
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_record(gen_random_uuid(), v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1)),
        (public.screening_record(v_job, repeat('0', 64), 'rules', jsonb_build_object('rules_version', v_rules), v_t1)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), NULL)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), gen_random_uuid()))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a stale record answered % or changed the job', v_ans;
      END IF;
    END LOOP;
    -- the lease past, the right token: refused
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job;
    v_before := pg_temp.c1_snap(v_job);
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a record on a lease that is past answered % or changed the job', v_ans;
    END IF;
    -- a second claim of the same job: the first worker's token is refused, the second's is accepted
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    v_t2 := (v_ans -> 'jobs' -> 0 ->> 'claim')::uuid;
    IF v_t2 IS NULL OR v_t2 = v_t1 THEN RAISE EXCEPTION 'cursor-c1 file 4 proof (b): the second claim did not make another token'; END IF;
    v_before := pg_temp.c1_snap(v_job);
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): the first worker''s token after a second claim answered % or changed the job', v_ans;
    END IF;
    -- the fit: past the stale checks, each refusal leaves the job as it was
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_object('category', 'maybe')), v_t2)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_object('category', 'yes', 'extra', 1)), v_t2)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_array('yes')), v_t2)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', 'null'::jsonb), v_t2))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:fit' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a fit out of shape answered % or changed the job', v_ans;
      END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a refused fit wrote a verdict';
    END IF;
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_object('category', 'yes')), v_t2);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT v.fit::text FROM public.screening_verdicts v WHERE v.item_id = v_ad) IS DISTINCT FROM '{"category": "yes"}'
       OR (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM v_t2 THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): the right token with a good fit answered % (the verdict''s fit or the job''s token is not as declared)', v_ans;
    END IF;
    -- a failed call, on a job claimed at stage rules of its own: the wrong token refused and the job as it was; the right token releases
    -- the job and clears its token; a job that is queued again is not claimed, so its old token is refused
    v_ad5 := pg_temp.c1_ad('five', v_code, v_other);
    SELECT j.id INTO v_job5 FROM public.screening_jobs j WHERE j.item_id = v_ad5;
    v_ans := public.screening_claim(1, 'scratch-code', v_job5);
    v_t1 := (v_ans -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_ans -> 'jobs' -> 0 ->> 'fingerprint';
    v_before := pg_temp.c1_snap(v_job5);
    v_ans := public.screening_record(v_job5, v_fp, 'rules', jsonb_build_object('failed', 'timeout'), gen_random_uuid());
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job5) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a failed call with the wrong token answered % or changed the job', v_ans;
    END IF;
    v_ans := public.screening_record(v_job5, v_fp, 'rules', jsonb_build_object('failed', 'timeout'), v_t1);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'retry'
       OR (SELECT j.state || ':' || coalesce(j.claim_token::text, 'none') || ':' || coalesce(j.lease_until::text, 'none') FROM public.screening_jobs j WHERE j.id = v_job5)
          IS DISTINCT FROM 'queued:none:none' THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a failed call with the right token did not release the job and its token: %', v_ans;
    END IF;
    v_before := pg_temp.c1_snap(v_job5);
    v_ans := public.screening_record(v_job5, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job5) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (b): a record onto a job that is not claimed answered % or changed the job', v_ans;
    END IF;

    -- (c) the apply door: a second scratch ad whose job reuses a person's decision (stage apply)
    v_ad2 := pg_temp.c1_ad('two', v_code, v_other);
    SELECT j.id INTO v_job2 FROM public.screening_jobs j WHERE j.item_id = v_ad2;
    v_fp := public.screening_fingerprint('listing', v_ad2);
    SELECT greatest(coalesce(max(sp.severe_since), now() - interval '1 hour'), now() - interval '1 hour') + interval '1 millisecond' INTO v_t0
      FROM public.screening_policy sp WHERE sp.active AND sp.kind = 'severe';
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version, created_at)
    VALUES ('listing', v_ad2, v_ad2, 'person', v_fp, 'pass', 'person', v_t0);
    v_ans := public.screening_claim(1, 'scratch-code', v_job2);
    v_t1 := (v_ans -> 'jobs' -> 0 ->> 'claim')::uuid;
    IF v_t1 IS NULL OR (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (c): the second scratch job was not claimed at stage apply: %', v_ans;
    END IF;
    v_before := pg_temp.c1_snap(v_job2);
    SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_ad2;
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_apply(gen_random_uuid(), v_t1)),
        (public.screening_apply(v_job2, NULL)),
        (public.screening_apply(v_job2, gen_random_uuid()))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job2) IS DISTINCT FROM v_before
         OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad2) IS DISTINCT FROM v_status THEN
        RAISE EXCEPTION 'cursor-c1 file 4 proof (c): a stale apply answered % or changed the job or the ad', v_ans;
      END IF;
    END LOOP;
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job2;
    v_before := pg_temp.c1_snap(v_job2);
    v_ans := public.screening_apply(v_job2, v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (c): an apply on a lease that is past answered % or changed the job', v_ans;
    END IF;
    v_ans := public.screening_claim(1, 'scratch-code', v_job2);
    v_t2 := (v_ans -> 'jobs' -> 0 ->> 'claim')::uuid;
    IF v_t2 IS NULL OR v_t2 = v_t1 THEN RAISE EXCEPTION 'cursor-c1 file 4 proof (c): the second claim did not make another token'; END IF;
    v_before := pg_temp.c1_snap(v_job2);
    v_ans := public.screening_apply(v_job2, v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.c1_snap(v_job2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (c): the first worker''s token after a second claim applied: %', v_ans;
    END IF;
    v_ans := public.screening_apply(v_job2, v_t2);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'reason' IS DISTINCT FROM 'shadow'
       OR (SELECT j.state || ':' || j.outcome || ':' || coalesce(j.claim_token::text, 'none') FROM public.screening_jobs j WHERE j.id = v_job2) IS DISTINCT FROM 'done:shadow:none' THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (c): the right token did not apply (a shadow, the job done with no token): %', v_ans;
    END IF;
    -- a release by the door: the ad is not in review, and the content changed under the claim
    v_ad3 := pg_temp.c1_ad('three', v_code, v_seller, 'active');
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, claim_token, claimed_at, lease_until)
    VALUES ('listing', v_ad3, v_ad3, 'claimed', 'apply', gen_random_uuid(), now(), now() + interval '120 seconds')
    RETURNING id INTO v_job3;
    v_t1 := (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job3);
    v_ans := public.screening_apply(v_job3, v_t1);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale'
       OR (SELECT j.state || ':' || j.outcome || ':' || coalesce(j.claim_token::text, 'none') FROM public.screening_jobs j WHERE j.id = v_job3) IS DISTINCT FROM 'done:stale:none' THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (c): a release as stale did not drop the token: %', v_ans;
    END IF;
    -- the content changed after the claim: the job is queued again with no token
    v_ad3 := pg_temp.c1_ad('four', v_code, v_seller);
    SELECT j.id INTO v_job3 FROM public.screening_jobs j WHERE j.item_id = v_ad3;
    v_ans := public.screening_claim(1, 'scratch-code', v_job3);
    v_t1 := (v_ans -> 'jobs' -> 0 ->> 'claim')::uuid;
    UPDATE public.screening_jobs SET stage = 'apply' WHERE id = v_job3;
    UPDATE public.listings SET title = title || ' changed' WHERE id = v_ad3;
    v_ans := public.screening_apply(v_job3, v_t1);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale'
       OR (SELECT j.state || ':' || coalesce(j.claim_token::text, 'none') || ':' || coalesce(j.lease_until::text, 'none') FROM public.screening_jobs j WHERE j.id = v_job3)
          IS DISTINCT FROM 'queued:none:none' THEN
      RAISE EXCEPTION 'cursor-c1 file 4 proof (c): a release for changed content did not drop the token: %', v_ans;
    END IF;

    RAISE EXCEPTION 'cursor-c1-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-c1-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-c1f4-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-c1f4-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     OR to_regprocedure('pg_temp.c1_ad(text,text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209070300') ON CONFLICT DO NOTHING;
