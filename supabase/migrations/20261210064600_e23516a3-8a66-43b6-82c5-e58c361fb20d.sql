-- Cursor stage 2, pull request B, part 2 (second half, fifth task), file 2 of 5 — THE DECISION'S ONE CODE: THE ANSWER'S READING, THE ROUTE AND THE
-- RULEBOOK AND WORD LIST EACH A FUNCTION OF THEIR ARGUMENTS, SO THE AD'S DOORS AND A TEST RUN'S DOORS RUN THE SAME TEXT (brief
-- docs/governance/briefs/cursor-stage2-b7.md, Part A; design docs/governance/briefs/cursor-stage2-b7-design.md, section 4).
--   1. screening_rulebook(country) and screening_wordlist(country) — the two subqueries screening_claim ran inline, moved here byte for byte, so the
--      claim and a test run's claim read the same lines and the same words.
--   2. screening_answer_read(pass, answer, country, photos) — the record door's whole reading of an answer (its shape, its keys, its codes against
--      the rulebook, the photos rule, the risk, the language, the fit, the model fields, the rules version), moved out of screening_record with the
--      job reads as arguments: the country and the material's photos. A failed answer is read to {failed: <reason>}; every refusal is the same
--      door_refuse it was.
--   3. screening_route_core(pass, codes, earlier codes, risk, forced, country) — the route's decision with the job reads as arguments: the codes of
--      the job's earlier passes of the same content, and whether the second AI is forced (the job was, or the answer's language is not proven).
--   4. screening_claim and screening_record are CREATE OR REPLACEd whole, the same signatures, flags, comments and grants (a changed body is the
--      one change a replace may make). screening_claim's new body is the live body byte for byte but for the two subqueries put in functions
--      (the post-check puts them back and gets the live md5 again). screening_record's new body is the live body with the validation replaced by
--      its call of screening_answer_read and the route's call replaced by screening_route_core; the pass of the first AI is forced when the job was
--      forced or the answer's language is not one a recorded run proves (screening_language_proven(language, country, rules version), file 1).
--   5. DROPPED: screening_route(uuid, text, jsonb, numeric, text) (the core replaced it; nothing else calls it) and the one-argument stand-in
--      screening_language_proven(text) (the record door was its only caller).
--   The proofs re-assert, on scratch rows, every case the record door's earlier proofs held (the shape, the stale refusals and the token, the fit,
--   the failed call, the appeal, the passes that stood, the photos rule) through the redeclared door, then the three new cases of this file: the
--   claim's policies and words are the two functions' answers, the cores answer what the door answered, and a first pass of a proven language under
--   its pass mark passes while an unproven one, another rules version and a forced job go to the second AI.
-- K4: the proof's scratch codes (XZ, XY, a scratch language) are the proof's own, recorded here. Chained after file 1 (the mark 20261210100000). Its own
-- mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261210100000') THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2: the mark 20261210100000 (this task, file 1) must be applied first';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_rulebook(text)', 'public.screening_wordlist(text)', 'public.screening_answer_read(text,jsonb,text,jsonb)',
                              'public.screening_route_core(text,jsonb,jsonb,numeric,boolean,text)'] LOOP
    IF to_regprocedure(v_fn) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2: % already exists', v_fn;
    END IF;
  END LOOP;
  IF to_regprocedure('public.screening_route(uuid,text,jsonb,numeric,text)') IS NULL OR to_regprocedure('public.screening_language_proven(text)') IS NULL
     OR to_regprocedure('public.screening_language_proven(text,text,text)') IS NULL OR to_regprocedure('public.screening_claim(integer,text,uuid,uuid)') IS NULL
     OR to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2: the old route, the stand-in, the new proven read, the claim and the record door must exist';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM '70645a6f009055e6155ea79bd5f8f1ef' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2: the live screening_claim is not the body this file replaces';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM 'e0ea7f93eb7367253b7fb074a118c24d' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2: the live screening_record is not the body this file replaces';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the rulebook and the word list
CREATE FUNCTION public.screening_rulebook(p_country text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  RETURN (
        SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'refuses', p.refuses, 'allows', p.allows) ORDER BY p.code COLLATE "C"), '[]'::jsonb)
          FROM public.screening_policy p
         WHERE p.active AND p.refuses <> '' AND (p.country_code IS NULL OR p.country_code = p_country));
END
$function$;
COMMENT ON FUNCTION public.screening_rulebook(text) IS
  'Cursor stage 2 B7: the rulebook a pass reads for a market — its active policy lines that refuse something, those of every market and those of that market, by code. The one text the claim and a test run''s claim share. Service role only.';
REVOKE ALL ON FUNCTION public.screening_rulebook(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_rulebook(text) TO service_role;

CREATE FUNCTION public.screening_wordlist(p_country text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  RETURN (
        SELECT coalesce(jsonb_agg(x.word ORDER BY x.word COLLATE "C"), '[]'::jsonb)
          FROM (SELECT DISTINCT w.word FROM public.screening_words w
                 WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x);
END
$function$;
COMMENT ON FUNCTION public.screening_wordlist(text) IS
  'Cursor stage 2 B7: the forcing words of a market, active, those of every market and those of that market, once each, by word. The one text the claim and a test run''s claim share. Service role only.';
REVOKE ALL ON FUNCTION public.screening_wordlist(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_wordlist(text) TO service_role;

-- ------------------------------------------------------------ 2. the answer's reading
CREATE FUNCTION public.screening_answer_read(p_pass text, p_answer jsonb, p_country text, p_photos jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_key           text;
  v_codes         jsonb := '[]'::jsonb;
  v_risk          numeric;
  v_lang          text;
  v_fit           jsonb;
  v_forced        boolean := false;
  v_model         text;
  v_model_version text;
  v_rules         text;
  v_blocked       boolean := false;
BEGIN
  -- the shape of the answer itself: an object (the record doors keep this check first, before they read their job)
  IF p_answer IS NULL OR jsonb_typeof(p_answer) IS DISTINCT FROM 'object' THEN
    PERFORM public.door_refuse('badShape', 'answer');
  END IF;

  IF p_answer ? 'failed' THEN
    -- the gateway's own reasons; no verdict, a try already counted by the claim
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> 'failed' THEN PERFORM public.door_refuse('badShape', left(v_key, 40)); END IF;
    END LOOP;
    IF jsonb_typeof(p_answer -> 'failed') IS DISTINCT FROM 'string'
       OR (p_answer ->> 'failed') NOT IN ('reserved', 'featureOff', 'budget', 'unavailable', 'timeout', 'providerError', 'unusableAnswer') THEN
      PERFORM public.door_refuse('badValue', 'reason');
    END IF;
    RETURN jsonb_build_object('failed', p_answer ->> 'failed');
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
                                   WHERE p.code = c ->> 'code' AND p.active AND (p.country_code IS NULL OR p.country_code = p_country))) THEN
      PERFORM public.door_refuse('badValue', 'code');
    END IF;
    -- B6: a code of the box photos names, by its label (the text photo and the display order), a photo the upload check doubted, and only the passes
    -- that read photos (second, appeal) take one; any other photos code is refused with nothing written
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c WHERE c ->> 'box' = 'photos')
       AND (p_pass NOT IN ('second', 'appeal')
            OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c
                        WHERE c ->> 'box' = 'photos'
                          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(p_photos, '[]'::jsonb)) ph
                                           WHERE (ph ->> 'doubted')::boolean AND c ->> 'evidence' = 'photo ' || (ph ->> 'order')))) THEN
      PERFORM public.door_refuse('badValue', 'evidence');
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
  RETURN jsonb_build_object('codes', v_codes, 'risk', v_risk, 'language', v_lang, 'fit', v_fit, 'forced_second', v_forced, 'blocked', v_blocked,
                            'model', v_model, 'model_version', v_model_version, 'rules_version', v_rules);
END
$function$;
COMMENT ON FUNCTION public.screening_answer_read(text, jsonb, text, jsonb) IS
  'Cursor stage 2 B7: reads one pass''s answer — its shape, keys, codes (against the market''s rulebook and, for the box photos, the doubted photos given), risk, language, fit and model fields — and answers them as {codes, risk, language, fit, forced_second, blocked, model, model_version, rules_version}, or {failed} for a failed call; every refusal is a door_refuse. The one reading both record doors share. Service role only.';
REVOKE ALL ON FUNCTION public.screening_answer_read(text, jsonb, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_answer_read(text, jsonb, text, jsonb) TO service_role;

-- ------------------------------------------------------------ 3. the route's decision
CREATE FUNCTION public.screening_route_core(p_pass text, p_codes jsonb, p_earlier jsonb, p_risk numeric, p_forced boolean, p_country text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_flagged boolean := jsonb_array_length(p_codes) > 0;
BEGIN
  -- a severe code in any pass of this job for this content: held until a person decides
  IF EXISTS (
    SELECT 1 FROM public.screening_policy p
     WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = p_country)
       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(p_codes) c WHERE c ->> 'code' = p.code)
            OR EXISTS (SELECT 1 FROM jsonb_array_elements(p_earlier) c WHERE c ->> 'code' = p.code))) THEN
    RETURN jsonb_build_object('decision', 'hold');
  END IF;
  IF p_pass = 'rules' THEN
    IF v_flagged THEN RETURN jsonb_build_object('decision', 'refuse'); END IF;
    RETURN jsonb_build_object('next', 'first');
  ELSIF p_pass = 'first' THEN
    -- the second AI always reads: a forced ad, a language not yet proven, (bundle 5) a seller whose standing is restricted
    IF NOT v_flagged AND NOT p_forced AND p_risk < public.screening_dial('first.pass_mark.new', p_country) THEN
      RETURN jsonb_build_object('decision', 'pass');
    END IF;
    RETURN jsonb_build_object('next', 'second');
  ELSIF p_pass = 'second' THEN
    IF NOT v_flagged AND p_risk < public.screening_dial('second.pass_mark', p_country) THEN
      RETURN jsonb_build_object('decision', 'pass', 'reading', 'disagreement');
    END IF;
    RETURN jsonb_build_object('decision', 'refuse');
  ELSIF p_pass = 'appeal' THEN
    -- a first appeal read by the second judge: a clean answer under its pass mark lifts the refusal, anything else keeps it; no reading (the close
    -- core lists an overturned appeal); a severe code held above already
    IF NOT v_flagged AND p_risk < public.screening_dial('second.pass_mark', p_country) THEN
      RETURN jsonb_build_object('decision', 'pass');
    END IF;
    RETURN jsonb_build_object('decision', 'refuse');
  END IF;
  PERFORM public.door_refuse('badValue', 'pass');
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_route_core(text, jsonb, jsonb, numeric, boolean, text) IS
  'Cursor stage 2 B7: the code-side decision after one pass (rules, first, second or appeal) as a function of its arguments — a severe code in this pass or an earlier one holds, the dials decide the rest, never the model; the first pass passes only when it is not forced. The one decision both record doors share. Service role only.';
REVOKE ALL ON FUNCTION public.screening_route_core(text, jsonb, jsonb, numeric, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_route_core(text, jsonb, jsonb, numeric, boolean, text) TO service_role;

-- ------------------------------------------------------------ 4. the claim, with the two subqueries in their functions
CREATE OR REPLACE FUNCTION public.screening_claim(p_limit integer, p_rules_version text, p_job uuid DEFAULT NULL, p_item uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job      public.screening_jobs%ROWTYPE;
  v_out      jsonb := '[]'::jsonb;
  v_status   text;
  v_country  text;
  v_material jsonb;
  v_fp       text;
  v_stage    text;
  v_forced   boolean;
  v_rules    text;
  v_policies jsonb := '{}'::jsonb;
  v_words    jsonb := '{}'::jsonb;
  v_alive    boolean;
  v_ap_state text;
  v_ap_fp    text;
  v_sentence text;
  v_token    uuid;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_rules_version IS NULL OR char_length(p_rules_version) NOT BETWEEN 1 AND 40 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  IF p_job IS NOT NULL AND p_item IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'aim');
  END IF;
  FOR v_job IN
    SELECT j.* FROM public.screening_jobs j
     WHERE ((j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now()))
       AND (p_job IS NULL OR j.id = p_job)
       AND (p_item IS NULL OR (j.item_kind = 'listing' AND j.item_id = p_item))
     ORDER BY j.run_after, j.created_at, j.id
     LIMIT p_limit
       FOR UPDATE SKIP LOCKED
  LOOP
    SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
    v_alive := FOUND;
    IF v_alive AND v_job.appeal_id IS NOT NULL THEN
      -- a first appeal's job lives while its appeal is open, the ad stands rejected and the content is the one the appealed verdict judged
      v_ap_state := NULL;
      v_ap_fp := NULL;
      v_sentence := NULL;
      SELECT a.state, av.fingerprint, a.sentence INTO v_ap_state, v_ap_fp, v_sentence
        FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id WHERE a.id = v_job.appeal_id;
      IF v_ap_state IS DISTINCT FROM 'open' THEN
        -- a person decided it meanwhile, or it left with its ad
        v_alive := false;
      ELSIF v_status IS DISTINCT FROM 'rejected'
            OR public.screening_fingerprint_of(public.screening_material(v_job.item_kind, v_job.item_id)) IS DISTINCT FROM v_ap_fp THEN
        -- the appeal is open but nothing is left to read: closed upheld with no answering verdict (DEC-564). Its row is taken first and never waited
        -- for (this claim holds the job's row; the order of every holder is the ad, the appeal, the job, INC-1521): an appeal row someone else holds
        -- leaves the job as it is for the next round
        PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE SKIP LOCKED;
        IF NOT FOUND THEN
          CONTINUE;
        END IF;
        PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
        v_alive := false;
      END IF;
    ELSIF v_alive THEN
      v_alive := v_status IS NOT DISTINCT FROM 'screening';
    END IF;
    IF NOT v_alive THEN
      -- the item is gone or no longer waits: nothing to judge
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    IF v_job.tries >= public.screening_dial('tries.max', v_country) THEN
      -- the staff list of the failure path: hidden work that will not be tried again by itself
      UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    v_material := public.screening_material(v_job.item_kind, v_job.item_id);
    v_fp := public.screening_fingerprint_of(v_material);
    v_stage := v_job.stage;
    v_forced := v_job.forced_second;
    IF v_job.appeal_id IS NOT NULL THEN
      -- a live appeal job is read at stage appeal always: the appealed refusal is itself a standing decision, so none is reused
      v_stage := 'appeal';
    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN
      -- the content changed under a claimed job: judged again from the start
      v_stage := 'rules';
      v_forced := false;
    END IF;
    -- the rules as they stand now for the market of this item: the half of the code, then the policy version of that market
    v_rules := public.screening_rules_version(p_rules_version, v_country);
    IF v_job.appeal_id IS NULL AND EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                  -- DEC-601 (INC-1547): a person's decision stands until a severe rule of the market is made active after it; a verdict of
                  -- the same rules version is reused as before
                  AND (CASE WHEN v.pass = 'person'
                            THEN NOT EXISTS (SELECT 1 FROM public.screening_policy sp
                                              WHERE sp.active AND sp.kind = 'severe' AND sp.severe_since > v.created_at
                                                AND (sp.country_code IS NULL OR sp.country_code = v_country))
                            ELSE v.rules_version = v_rules END)) THEN
      v_stage := 'apply';
    END IF;
    -- INC-1542: the claim's own token, written in the statement that takes the lease and answered beside the job
    v_token := gen_random_uuid();
    UPDATE public.screening_jobs j
       SET state = 'claimed', tries = j.tries + 1, stage = v_stage, forced_second = v_forced, fingerprint = v_fp,
           claim_source = CASE WHEN p_item IS NOT NULL THEN 'start' ELSE 'run' END,
           claimed_at = now(), lease_until = now() + interval '120 seconds', heartbeat_at = now(), claim_token = v_token
     WHERE j.id = v_job.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'claim', v_token, 'kind', v_job.item_kind, 'item', v_job.item_id, 'stage', v_stage, 'fingerprint', v_fp, 'rules_version', v_rules,
      -- the street and the directions go to the rules check alone
      'material', CASE WHEN v_stage = 'rules' THEN v_material
                       -- the seller's sentence: a person's words, quoted material for the judge alone
                       WHEN v_stage = 'appeal' THEN jsonb_build_object('judge', v_material -> 'judge', 'appeal', jsonb_build_object('sentence', v_sentence))
                       ELSE jsonb_build_object('judge', v_material -> 'judge') END));
    -- the rulebook of that rules version, once: the active codes of the market that have a meaning, by code (no kind, no pass mark, no dial)
    IF NOT v_policies ? v_rules THEN
      v_policies := v_policies || jsonb_build_object(v_rules, public.screening_rulebook(v_country));
    END IF;
    -- the forcing words of that rules version, once: the active words of the market and of every market, each once, by byte order (no code, no kind)
    IF NOT v_words ? v_rules THEN
      v_words := v_words || jsonb_build_object(v_rules, public.screening_wordlist(v_country));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out, 'policies', v_policies, 'words', v_words);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_claim(integer, text, uuid, uuid) IS
  'Cursor lane C-1 (INC-1542, INC-1547): claims due screening jobs (FOR UPDATE SKIP LOCKED), one item only with p_item, a job that names an appeal by its own rule; writes the claim token and answers it as claim beside each job; reuses a person''s decision only until a severe rule is made active after it.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 5. the record door, over the two cores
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
       SET state = 'queued', last_failure = v_read ->> 'failed', run_after = now() + j.tries * interval '1 minute',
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
  'Cursor stage 2 A1, B3, B6, B7, cursor lane C-1: records one pass (rules, first, second or appeal) of a claimed job for the holder of its live claim alone (its token) — the answer read by screening_answer_read, the decision made by screening_route_core, the verdict and its reading; a code of the box photos is admitted only at the passes second and appeal and only for a photo the upload check doubted, named by its label; the first pass is forced to the second AI when the job was or the answer''s language is not proven by a recorded run; a failed call queues the job again. Service role only.';
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 6. the two functions the cores replaced
DROP FUNCTION public.screening_route(uuid, text, jsonb, numeric, text);
DROP FUNCTION public.screening_language_proven(text);

DO $post$
DECLARE v_src text;
BEGIN
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_rulebook(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '4e93f9e4f598929fbbc90f4903baa379'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_wordlist(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'ce04a52e335d32fde7352bd78145f199'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_answer_read(text,jsonb,text,jsonb)'::regprocedure), chr(13), '')) IS DISTINCT FROM '8357d4dedbdbbf753be1be5b7d7734fd'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_route_core(text,jsonb,jsonb,numeric,boolean,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '4ac29ece50aac91dbf5a29bf04271f00' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 post: a new body is not the one this file declares';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '3ec6f828c083c246312cc9eddd3a7cb8' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 post: the live screening_record is not the body this file declares';
  END IF;
  -- screening_claim: the new body with the two calls put back as the subqueries they replaced is the body that was live
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '57deffbec78da29f66c34763497fd927' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 post: the live screening_claim is not the body this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '      v_policies := v_policies || jsonb_build_object(v_rules, public.screening_rulebook(v_country));' || chr(10), ''))) <> length('      v_policies := v_policies || jsonb_build_object(v_rules, public.screening_rulebook(v_country));' || chr(10))
     OR (length(v_src) - length(replace(v_src, '      v_words := v_words || jsonb_build_object(v_rules, public.screening_wordlist(v_country));' || chr(10), ''))) <> length('      v_words := v_words || jsonb_build_object(v_rules, public.screening_wordlist(v_country));' || chr(10)) THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 post: a change of screening_claim is not present once';
  END IF;
  v_src := replace(v_src, '      v_policies := v_policies || jsonb_build_object(v_rules, public.screening_rulebook(v_country));' || chr(10), '      v_policies := v_policies || jsonb_build_object(v_rules, (' || chr(10) || '        SELECT coalesce(jsonb_agg(jsonb_build_object(''code'', p.code, ''refuses'', p.refuses, ''allows'', p.allows) ORDER BY p.code COLLATE "C"), ''[]''::jsonb)' || chr(10) || '          FROM public.screening_policy p' || chr(10) || '         WHERE p.active AND p.refuses <> '''' AND (p.country_code IS NULL OR p.country_code = v_country)));' || chr(10));
  v_src := replace(v_src, '      v_words := v_words || jsonb_build_object(v_rules, public.screening_wordlist(v_country));' || chr(10),
    -- the old claim's text, as a string: it reads no row (the lint's scratch mark e2e-mig- is named here for that reason)
    '      v_words := v_words || jsonb_build_object(v_rules, (' || chr(10) || '        SELECT coalesce(jsonb_agg(x.word ORDER BY x.word COLLATE "C"), ''[]''::jsonb)' || chr(10) || '          FROM (SELECT DISTINCT w.word FROM public.screening_words w' || chr(10) || '                 WHERE w.active AND (w.country_code IS NULL OR w.country_code = v_country)) x));' || chr(10));
  IF md5(v_src) IS DISTINCT FROM '70645a6f009055e6155ea79bd5f8f1ef' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 post: screening_claim differs from the old body by more than the two subqueries';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the four new functions and the two replaced ones are closed to the browser roles, definer, the search path pinned, the
--       volatility declared (the cores stable, the claim and the record volatile), each body the one declared; the old route and the stand-in are gone.
--   (b) the claim: the policies and the words it answers for a scratch market are screening_rulebook's and screening_wordlist's answers and the
--       lines and words the inline subqueries read (an inactive line and an inactive word out, a line that refuses nothing out, a line of another
--       market out).
--   (c) the reading: a non-object, a failed call, a blocked answer, an unknown key, a code off the rulebook and a good answer, read directly.
--   (d) the route core: a severe code in this pass or an earlier one holds at every pass; each pass's words as they stood (rules, first, second,
--       appeal); a forced first pass goes to the second AI; an unknown pass is badValue:pass.
--   (e) the record door, each refusal leaving the job's row as it was: the shape, the stale refusals and the token, a second claim, the fit, a
--       failed call; the appeal's flows (a pass appeal recorded, another pass at stage appeal and a pass appeal at another stage refused, an answer
--       over the mark, a flagged one, a severe one, a blocked one, a failed one); the second pass listing its pass for reading; the rules pass
--       going to first; then the photos rule of the box photos (admitted and refused).
--   (f) the proven language: a first pass of a clean answer under its pass mark goes to the second AI when no run proves its language, passes when
--       a closed passed run of the same rules version does, goes to the second AI again for another rules version, a forced job and an answer that
--       names no language.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_pol     text := 'e2e_mig_s2b7_ph';
  v_c       jsonb;
  v_job     uuid;
  v_tok     uuid;
  v_fp      text;
  v_ans     jsonb;
  v_before  text;
  v_ev      text;
  v_pair    text[];
  v_lang     text;
  v_pol_rule text := 'e2e_mig_s2b7_rule';
  v_pol_off  text := 'e2e_mig_s2b7_off';
  v_pol_sev  text := 'e2e_mig_s2b7_sev';
  v_w0       text;
  v_w1       text;
  v_w2       text;
  v_w3       text;
  v_fns      text[] := ARRAY['public.screening_rulebook(text)', 'public.screening_wordlist(text)', 'public.screening_answer_read(text,jsonb,text,jsonb)',
                             'public.screening_route_core(text,jsonb,jsonb,numeric,boolean,text)', 'public.screening_claim(integer,text,uuid,uuid)',
                             'public.screening_record(uuid,text,text,jsonb,uuid)'];
  v_md5s     text[] := ARRAY['4e93f9e4f598929fbbc90f4903baa379', 'ce04a52e335d32fde7352bd78145f199', '8357d4dedbdbbf753be1be5b7d7734fd', '4ac29ece50aac91dbf5a29bf04271f00',
                             '57deffbec78da29f66c34763497fd927', '3ec6f828c083c246312cc9eddd3a7cb8'];
  v_fn       text;
  v_i        integer;
  v_lo       numeric;
  v_hi       numeric;
  v_flo      numeric;
  v_fhi      numeric;
  v_sealed   boolean;
  v_t1       uuid;
  v_t2       uuid;
  v_ad       uuid;
  v_ad5      uuid;
  v_job5     uuid;
  v_vr       uuid;
  v_ap       uuid;
  v_a        jsonb;
  v_rv       text;
  v_rules    text := 'e2e-rules';
  v_rule     jsonb;
  v_sev      jsonb;
  v_run      uuid;
  v_set      uuid;
BEGIN
  -- (a) the objects
  IF to_regprocedure('public.screening_route(uuid,text,jsonb,numeric,text)') IS NOT NULL OR to_regprocedure('public.screening_language_proven(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (a): a dropped function stands';
  END IF;
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (a): the grants or flags of % differ', v_fn;
    END IF;
    IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM (CASE WHEN v_i <= 4 THEN 's' ELSE 'v' END) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (a): the volatility of % differs', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b7f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the one rulebook line the proof's codes name, the scratch market's own
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (v_pol, 'fixable', v_code, true);

    -- the proof's own rulebook lines (one refuses, one is off, one is severe), forcing words, a language and the two pass marks
    v_lang := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public) VALUES (v_lang, v_tag, v_tag, false, false);
    INSERT INTO public.screening_policy (code, kind, country_code, refuses, allows) VALUES (v_pol_rule, 'rule', v_code, 'scratch refusal', 'scratch allowance');
    INSERT INTO public.screening_policy (code, kind, country_code, active, refuses) VALUES (v_pol_off, 'rule', v_code, false, 'scratch refusal off');
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES (v_pol_sev, 'severe', v_code);
    v_w0 := 'e2e-mig-w0' || substr(v_hex, 1, 10);
    v_w1 := 'e2e-mig-w1' || substr(v_hex, 11, 10);
    v_w2 := 'e2e-mig-w2' || substr(v_hex, 21, 10);
    v_w3 := 'e2e-mig-w3' || substr(v_hex, 1, 5) || substr(v_hex, 27, 5);
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w0, NULL), (v_w1, v_code), (v_w2, v_code);
    INSERT INTO public.screening_words (word, country_code, active, retired_at) VALUES (v_w3, v_code, false, now());
    v_rule := jsonb_build_array(jsonb_build_object('code', v_pol_rule, 'box', 'title', 'evidence', 'scratch'));
    v_sev := jsonb_build_array(jsonb_build_object('code', v_pol_sev, 'box', 'title', 'evidence', 'scratch'));
    -- the second judge's pass mark and the first's: the scratch market's own rows, inside the site rows' limits (a site row parked inside this
    -- block when it is unsealed)
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    IF v_hi <= v_lo THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the second.pass_mark limits are one point, so no risk can sit on each side of a mark';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES ('second.pass_mark', v_code, (v_lo + v_hi) / 2, v_lo, v_hi);
    SELECT d.floor, d.ceiling, d.sealed INTO v_flo, v_fhi, v_sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the site''s first.pass_mark.new row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.3, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_flo := 0;
      v_fhi := 1;
    END IF;
    IF v_fhi <= v_flo THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the first.pass_mark.new limits are one point, so no risk can sit on each side of a mark';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES ('first.pass_mark.new', v_code, (v_flo + v_fhi) / 2, v_flo, v_fhi);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s7_ad(p_name text) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b7f2-%'),
              (SELECT c.id FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b7f2-%' AND c.name_en LIKE '% leaf'),
              (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'),
              'e2e-mig-s2b7f2 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', 'screening', 'fixed', 100, 'XTS');
      INSERT INTO public.listing_locations (listing_id, location_id, position)
      VALUES (v_id, (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'), 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.s7_ad(text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s7_photo(p_ad uuid, p_order integer, p_label text DEFAULT NULL, p_decided boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql AS $ph$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
      VALUES (v_id, p_ad, 'e2e-mig-s2b7/' || v_id::text,
              jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_id::text || '/card.webp')), p_order, true, true);
      IF p_label IS NOT NULL THEN
        INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label, code, evidence, decided_at, decision)
        VALUES (v_id, p_ad, p_label, CASE WHEN p_label = 'fail' THEN 'violence' END, NULL,
                CASE WHEN p_decided THEN now() END, CASE WHEN p_decided THEN 'allowed' END);
      END IF;
      RETURN v_id;
    END
    $ph$;
    REVOKE ALL ON FUNCTION pg_temp.s7_photo(uuid, integer, text, boolean) FROM PUBLIC;
    -- one scratch ad with the five photos, its job claimed and set at the stage asked: {ad, job, token, fp}
    CREATE FUNCTION pg_temp.s7_claimed(p_name text, p_stage text) RETURNS jsonb LANGUAGE plpgsql AS $cl$
    DECLARE v_ad uuid; v_job uuid; v_ans jsonb;
    BEGIN
      v_ad := pg_temp.s7_ad(p_name);
      PERFORM pg_temp.s7_photo(v_ad, 1, 'unsure');
      PERFORM pg_temp.s7_photo(v_ad, 2, 'held');
      PERFORM pg_temp.s7_photo(v_ad, 3);
      PERFORM pg_temp.s7_photo(v_ad, 4, 'fail');
      PERFORM pg_temp.s7_photo(v_ad, 5, 'unsure', true);
      SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
      v_ans := public.screening_claim(1, 'scratch-code', v_job);
      IF (v_ans -> 'jobs' -> 0 ->> 'job') IS DISTINCT FROM v_job::text OR (v_ans -> 'jobs' -> 0 ->> 'claim') IS NULL THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the scratch job was not claimed: %', v_ans;
      END IF;
      UPDATE public.screening_jobs SET stage = p_stage WHERE id = v_job;
      RETURN jsonb_build_object('ad', v_ad, 'job', v_job, 'token', v_ans -> 'jobs' -> 0 ->> 'claim', 'fp', v_ans -> 'jobs' -> 0 ->> 'fingerprint');
    END
    $cl$;
    REVOKE ALL ON FUNCTION pg_temp.s7_claimed(text, text) FROM PUBLIC;
    -- a job's row and its verdicts as one text (a refusal leaves both as they were)
    CREATE FUNCTION pg_temp.s7_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), '')
                 || ':' || (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = p_job)::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s7_snap(uuid) FROM PUBLIC;
    -- one code of the scratch rulebook line
    CREATE FUNCTION pg_temp.s7_code(p_box text, p_evidence text) RETURNS jsonb LANGUAGE sql AS $code$
      SELECT jsonb_build_object('code', 'e2e_mig_s2b7_ph', 'box', p_box, 'evidence', p_evidence)
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s7_code(text, text) FROM PUBLIC;
    -- the answer a pass records: the codes, the fit asked (null: none), and a risk but at the pass rules
    CREATE FUNCTION pg_temp.s7_answer(p_pass text, p_codes jsonb, p_fit jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE sql AS $an$
      SELECT jsonb_build_object('rules_version', 'e2e-rules', 'codes', p_codes)
             || CASE WHEN p_pass = 'rules' THEN '{}'::jsonb ELSE jsonb_build_object('risk', 0.5) END
             || CASE WHEN p_fit IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('fit', p_fit) END
    $an$;
    REVOKE ALL ON FUNCTION pg_temp.s7_answer(text, jsonb, jsonb) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.s7_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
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
    REVOKE ALL ON FUNCTION pg_temp.s7_try(text) FROM PUBLIC;
    -- a scratch ad of the status asked (a rejected one for an appeal)
    CREATE FUNCTION pg_temp.s7_ad_status(p_name text, p_status text) RETURNS uuid LANGUAGE plpgsql AS $ac$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b7f2-%'),
              (SELECT c.id FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b7f2-%' AND c.name_en LIKE '% leaf'),
              (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'),
              'e2e-mig-s2b7f2 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS');
      INSERT INTO public.listing_locations (listing_id, location_id, position)
      VALUES (v_id, (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'), 1);
      RETURN v_id;
    END
    $ac$;
    REVOKE ALL ON FUNCTION pg_temp.s7_ad_status(text, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s7_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval) RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', 'scratch-rules', now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.s7_verdict(uuid, text, text, interval) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s7_appeal(p_ad uuid, p_verdict uuid) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', 1, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.s7_appeal(uuid, uuid) FROM PUBLIC;
    -- a claimed job at the stage named, with the ad's content fingerprint and a live claim token: {job, token, fp}
    CREATE FUNCTION pg_temp.s7_job_at(p_ad uuid, p_stage text, p_appeal uuid) RETURNS jsonb LANGUAGE plpgsql AS $aj$
    DECLARE v_id uuid; v_tok uuid := gen_random_uuid(); v_fp text := public.screening_fingerprint('listing', p_ad);
    BEGIN
      UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE item_id = p_ad AND state IN ('queued', 'claimed');
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, fingerprint, tries, claimed_at, lease_until, heartbeat_at, claim_token)
      VALUES ('listing', p_ad, p_ad, 'claimed', p_stage, p_appeal, v_fp, 1, now(), now() + interval '2 minutes', now(), v_tok)
      RETURNING id INTO v_id;
      RETURN jsonb_build_object('job', v_id, 'token', v_tok, 'fp', v_fp);
    END
    $aj$;
    REVOKE ALL ON FUNCTION pg_temp.s7_job_at(uuid, text, uuid) FROM PUBLIC;
    -- the answer of a pass: the codes, the risk (null: none), the language (null: none)
    CREATE FUNCTION pg_temp.s7_ans(p_codes jsonb, p_risk numeric, p_language text DEFAULT NULL) RETURNS jsonb LANGUAGE sql AS $a2$
      SELECT jsonb_build_object('rules_version', 'e2e-rules', 'codes', p_codes)
             || CASE WHEN p_risk IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('risk', p_risk) END
             || CASE WHEN p_language IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('language', p_language) END
    $a2$;
    REVOKE ALL ON FUNCTION pg_temp.s7_ans(jsonb, numeric, text) FROM PUBLIC;

    -- (b) the claim: its policies and words for the scratch market are the two functions' answers, and the lines and words the inline subqueries read
    v_ad := pg_temp.s7_ad('claim cmp');
    v_a := public.screening_claim(1, 'scratch-code', (SELECT j.id FROM public.screening_jobs j WHERE j.item_id = v_ad));
    v_rv := v_a -> 'jobs' -> 0 ->> 'rules_version';
    IF v_rv IS NULL OR jsonb_array_length(v_a -> 'jobs') IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): the scratch job was not claimed: %', v_a;
    END IF;
    IF v_a -> 'policies' -> v_rv IS DISTINCT FROM public.screening_rulebook(v_code)
       OR v_a -> 'words' -> v_rv IS DISTINCT FROM public.screening_wordlist(v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): the claim''s policies or words are not the functions'' answers';
    END IF;
    IF public.screening_rulebook(v_code) IS DISTINCT FROM (
         SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'refuses', p.refuses, 'allows', p.allows) ORDER BY p.code COLLATE "C"), '[]'::jsonb)
           FROM public.screening_policy p
          WHERE p.active AND p.refuses <> '' AND (p.country_code IS NULL OR p.country_code = v_code))
       -- the words: the scratch ones only (a real word is never read by a proof), each side the same way
       OR (SELECT coalesce(jsonb_agg(e ORDER BY e COLLATE "C"), '[]'::jsonb) FROM jsonb_array_elements_text(public.screening_wordlist(v_code)) e WHERE e LIKE 'e2e-mig-%')
          IS DISTINCT FROM (
         SELECT coalesce(jsonb_agg(x.word ORDER BY x.word COLLATE "C"), '[]'::jsonb)
           FROM (SELECT DISTINCT w.word FROM public.screening_words w
                  WHERE w.word LIKE 'e2e-mig-%' AND w.active AND (w.country_code IS NULL OR w.country_code = v_code)) x) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): a function differs from the subquery it replaced';
    END IF;
    IF NOT (public.screening_rulebook(v_code) @> jsonb_build_array(jsonb_build_object('code', v_pol_rule, 'refuses', 'scratch refusal', 'allows', 'scratch allowance')))
       OR public.screening_rulebook(v_code) @> jsonb_build_array(jsonb_build_object('code', v_pol_off))
       OR public.screening_rulebook(v_code)::text LIKE '%' || v_pol || '%'
       OR public.screening_rulebook('XY')::text LIKE '%' || v_pol_rule || '%' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): the rulebook holds an inactive line, a line that refuses nothing or another market''s line, or lacks its own';
    END IF;
    IF NOT (public.screening_wordlist(v_code) @> to_jsonb(ARRAY[v_w0, v_w1, v_w2]))
       OR public.screening_wordlist(v_code) @> to_jsonb(ARRAY[v_w3])
       OR public.screening_wordlist('XY') @> to_jsonb(ARRAY[v_w1]) OR NOT (public.screening_wordlist('XY') @> to_jsonb(ARRAY[v_w0])) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): the word list holds an inactive word or another market''s word, or lacks its own or an every-market one';
    END IF;

    -- (c) the reading, directly
    IF pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second', '[]', v_code)) IS DISTINCT FROM 'P0D01:badShape:answer'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, NULL, %L, NULL)', 'second', v_code)) IS DISTINCT FROM 'P0D01:badShape:answer'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second', '{"failed": "timeout", "risk": 0.1}', v_code)) IS DISTINCT FROM 'P0D01:badShape:risk'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second', '{"failed": "sulking"}', v_code)) IS DISTINCT FROM 'P0D01:badValue:reason'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second', '{"rules_version": "e2e-rules", "risk": 0.2, "zzz": 1}', v_code)) IS DISTINCT FROM 'P0D01:badShape:zzz'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'rules', '{"blocked": true, "rules_version": "e2e-rules"}', v_code)) IS DISTINCT FROM 'P0D01:badValue:pass'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second', '{"rules_version": "e2e-rules"}', v_code)) IS DISTINCT FROM 'P0D01:badValue:risk'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second', '{"risk": 0.2}', v_code)) IS DISTINCT FROM 'P0D01:badValue:rulesVersion'
       OR pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'first', '{"rules_version": "e2e-rules", "risk": 1.5}', v_code)) IS DISTINCT FROM 'P0D01:badValue:risk' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a malformed answer was not refused as the record door refused it';
    END IF;
    -- a code off the market's rulebook is refused for another market and read for the scratch market
    IF pg_temp.s7_try(format('SELECT public.screening_answer_read(%L, %L, %L, NULL)', 'second',
                             jsonb_build_object('rules_version', 'e2e-rules', 'risk', 0.2, 'codes', v_rule), 'XY')) IS DISTINCT FROM 'P0D01:badValue:code' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a code of another market was read';
    END IF;
    v_a := public.screening_answer_read('second', jsonb_build_object('rules_version', 'e2e-rules', 'risk', 0.2, 'codes', v_rule, 'language', v_lang,
                                                                     'model', 'scratch-model', 'model_version', 'scratch-1'), v_code, NULL);
    IF v_a -> 'codes' IS DISTINCT FROM v_rule OR (v_a ->> 'risk')::numeric IS DISTINCT FROM 0.2 OR v_a ->> 'language' IS DISTINCT FROM v_lang
       OR v_a ->> 'rules_version' IS DISTINCT FROM 'e2e-rules' OR v_a ->> 'model' IS DISTINCT FROM 'scratch-model' OR v_a ->> 'model_version' IS DISTINCT FROM 'scratch-1'
       OR (v_a ->> 'blocked')::boolean OR (v_a ->> 'forced_second')::boolean OR jsonb_typeof(v_a -> 'fit') IS DISTINCT FROM 'null' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a good answer was not read as sent: %', v_a;
    END IF;
    v_a := public.screening_answer_read('rules', jsonb_build_object('rules_version', 'e2e-rules', 'forced_second', true), v_code, NULL);
    IF NOT (v_a ->> 'forced_second')::boolean OR v_a -> 'codes' IS DISTINCT FROM '[]'::jsonb OR v_a ->> 'risk' IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a rules answer that forces the second AI was not read as sent: %', v_a;
    END IF;
    v_a := public.screening_answer_read('first', '{"blocked": true, "rules_version": "e2e-rules"}'::jsonb, v_code, NULL);
    IF NOT (v_a ->> 'blocked')::boolean OR (v_a -> 'codes' -> 0 ->> 'code') IS DISTINCT FROM 'provider_block' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a blocked answer was not read as the provider''s block: %', v_a;
    END IF;
    v_a := public.screening_answer_read('first', '{"failed": "budget"}'::jsonb, v_code, NULL);
    IF v_a IS DISTINCT FROM '{"failed": "budget"}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a failed call was not read as its reason: %', v_a;
    END IF;

    -- (d) the route core
    FOREACH v_fn IN ARRAY ARRAY['rules', 'first', 'second', 'appeal'] LOOP
      IF public.screening_route_core(v_fn, v_sev, '[]'::jsonb, v_lo, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'hold')
         OR public.screening_route_core(v_fn, '[]'::jsonb, v_sev, v_lo, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'hold') THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (d): a severe code in this pass or an earlier one did not hold at %', v_fn;
      END IF;
      -- a code that is not severe, in an earlier pass, holds nothing
      IF public.screening_route_core(v_fn, '[]'::jsonb, v_rule, v_lo, false, v_code) ->> 'decision' IS NOT DISTINCT FROM 'hold' THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (d): a rule code of an earlier pass held at %', v_fn;
      END IF;
    END LOOP;
    IF public.screening_route_core('rules', v_rule, '[]'::jsonb, NULL, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'refuse')
       OR public.screening_route_core('rules', '[]'::jsonb, '[]'::jsonb, NULL, false, v_code) IS DISTINCT FROM jsonb_build_object('next', 'first')
       OR public.screening_route_core('first', '[]'::jsonb, '[]'::jsonb, v_flo, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'pass')
       OR public.screening_route_core('first', '[]'::jsonb, '[]'::jsonb, v_fhi, false, v_code) IS DISTINCT FROM jsonb_build_object('next', 'second')
       OR public.screening_route_core('first', '[]'::jsonb, '[]'::jsonb, v_flo, true, v_code) IS DISTINCT FROM jsonb_build_object('next', 'second')
       OR public.screening_route_core('first', v_rule, '[]'::jsonb, v_flo, false, v_code) IS DISTINCT FROM jsonb_build_object('next', 'second')
       OR public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_lo, true, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'pass', 'reading', 'disagreement')
       OR public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_hi, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'refuse')
       OR public.screening_route_core('second', v_rule, '[]'::jsonb, v_lo, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'refuse')
       OR public.screening_route_core('appeal', '[]'::jsonb, '[]'::jsonb, v_lo, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'pass')
       OR public.screening_route_core('appeal', '[]'::jsonb, '[]'::jsonb, v_hi, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'refuse')
       OR public.screening_route_core('appeal', v_rule, '[]'::jsonb, v_lo, false, v_code) IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (d): a pass word answers differently from the route it replaced';
    END IF;
    IF pg_temp.s7_try(format('SELECT public.screening_route_core(%L, %L, %L, %L, false, %L)', 'zzz', '[]', '[]', v_lo, v_code)) IS DISTINCT FROM 'P0D01:badValue:pass' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (d): an unknown pass was not refused';
    END IF;

    -- (e) the record door, the cases the earlier proofs held, through the redeclared body
    v_ad := pg_temp.s7_ad('one');
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the scratch ad holds no job'; END IF;
    v_a := public.screening_claim(1, 'scratch-code', v_job);
    v_t1 := (v_a -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_a -> 'jobs' -> 0 ->> 'fingerprint';
    IF v_t1 IS NULL OR v_fp IS NULL OR (v_a -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the scratch job was not claimed at stage rules: %', v_a;
    END IF;
    v_before := pg_temp.s7_snap(v_job);
    -- an answer that is not an object is refused before the job is read
    v_ans := public.screening_record(v_job, v_fp, 'rules', '[]'::jsonb, v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badShape:answer' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): an answer that is not an object answered %', v_ans;
    END IF;
    -- every stale refusal, past the shape check, with a good answer
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_record(gen_random_uuid(), v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1)),
        (public.screening_record(v_job, repeat('0', 64), 'rules', jsonb_build_object('rules_version', v_rules), v_t1)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), NULL)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), gen_random_uuid()))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a stale record answered % or changed the job', v_ans;
      END IF;
    END LOOP;
    -- the lease past, the right token: refused
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job;
    v_before := pg_temp.s7_snap(v_job);
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a record on a lease that is past answered % or changed the job', v_ans;
    END IF;
    -- a second claim of the same job: the first worker's token is refused, the second's is accepted
    v_a := public.screening_claim(1, 'scratch-code', v_job);
    v_t2 := (v_a -> 'jobs' -> 0 ->> 'claim')::uuid;
    IF v_t2 IS NULL OR v_t2 = v_t1 THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the second claim did not make another token'; END IF;
    v_before := pg_temp.s7_snap(v_job);
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the first worker''s token after a second claim answered % or changed the job', v_ans;
    END IF;
    -- the fit: past the stale checks, each refusal leaves the job as it was
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_object('category', 'maybe')), v_t2)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_object('category', 'yes', 'extra', 1)), v_t2)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_array('yes')), v_t2)),
        (public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', 'null'::jsonb), v_t2))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:fit' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a fit out of shape answered % or changed the job', v_ans;
      END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a refused fit wrote a verdict';
    END IF;
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', v_rules, 'fit', jsonb_build_object('category', 'yes')), v_t2);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT v.fit::text FROM public.screening_verdicts v WHERE v.item_id = v_ad) IS DISTINCT FROM '{"category": "yes"}'
       OR (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM v_t2 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the right token with a good fit answered % (the verdict''s fit or the job''s token is not as declared)', v_ans;
    END IF;
    -- a failed call: the wrong token refused and the job as it was; the right token releases the job and clears its token; a job that is queued
    -- again is not claimed, so its old token is refused
    v_ad5 := pg_temp.s7_ad('five');
    SELECT j.id INTO v_job5 FROM public.screening_jobs j WHERE j.item_id = v_ad5;
    v_a := public.screening_claim(1, 'scratch-code', v_job5);
    v_t1 := (v_a -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_a -> 'jobs' -> 0 ->> 'fingerprint';
    v_before := pg_temp.s7_snap(v_job5);
    v_ans := public.screening_record(v_job5, v_fp, 'rules', jsonb_build_object('failed', 'timeout'), gen_random_uuid());
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.s7_snap(v_job5) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a failed call with the wrong token answered % or changed the job', v_ans;
    END IF;
    v_ans := public.screening_record(v_job5, v_fp, 'rules', jsonb_build_object('failed', 'timeout'), v_t1);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'retry'
       OR (SELECT j.state || ':' || coalesce(j.claim_token::text, 'none') || ':' || coalesce(j.lease_until::text, 'none') || ':' || coalesce(j.last_failure, 'none')
             FROM public.screening_jobs j WHERE j.id = v_job5) IS DISTINCT FROM 'queued:none:none:timeout' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a failed call with the right token did not release the job, its token and its reason: %', v_ans;
    END IF;
    v_before := pg_temp.s7_snap(v_job5);
    v_ans := public.screening_record(v_job5, v_fp, 'rules', jsonb_build_object('rules_version', v_rules), v_t1);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' OR pg_temp.s7_snap(v_job5) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a record onto a job that is not claimed answered % or changed the job', v_ans;
    END IF;

    -- the appeal: a rejected scratch ad with a refusing second verdict and its open appeal
    v_ad := pg_temp.s7_ad_status('appeal', 'rejected');
    v_vr := pg_temp.s7_verdict(v_ad, 'second', 'refuse', interval '1 hour');
    v_ap := pg_temp.s7_appeal(v_ad, v_vr);
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_before := (SELECT count(*) FROM public.screening_verdicts)::text || ':' || (SELECT count(*) FROM public.screening_readings)::text;
    -- the pass word and the stage must be the same word: nothing is written when they differ
    v_ans := public.screening_record(v_job, v_fp, 'second', pg_temp.s7_ans('[]'::jsonb, v_lo), v_tok);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:pass' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): pass second at stage appeal answered %', v_ans; END IF;
    v_c := pg_temp.s7_job_at(v_ad, 'second', NULL);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal', pg_temp.s7_ans('[]'::jsonb, v_lo), v_tok);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:pass' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): pass appeal at stage second answered %', v_ans; END IF;
    IF v_before IS DISTINCT FROM (SELECT count(*) FROM public.screening_verdicts)::text || ':' || (SELECT count(*) FROM public.screening_readings)::text THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a refused record wrote a verdict or a reading';
    END IF;
    -- a clean answer under the mark at stage appeal
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal', pg_temp.s7_ans('[]'::jsonb, v_lo) || jsonb_build_object('model', 'scratch-model'), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' OR v_ans ->> 'decision' IS DISTINCT FROM 'pass' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a pass appeal answered %', v_ans;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = (v_ans ->> 'verdict')::uuid AND v.pass = 'appeal' AND v.decision = 'pass' AND v.job_id = v_job AND v.fingerprint = v_fp)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.stage = 'apply' AND j.state = 'claimed' AND j.appeal_id = v_ap)
       OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = (v_ans ->> 'verdict')::uuid) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the verdict, the job or the reading of a pass appeal is not as declared';
    END IF;
    -- over the mark: refuse; a flagged answer: refuse; a severe code: hold; a blocked answer: hold
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal', pg_temp.s7_ans('[]'::jsonb, v_hi), v_tok);
    IF v_ans ->> 'decision' IS DISTINCT FROM 'refuse' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): an answer over the mark answered %', v_ans; END IF;
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal', pg_temp.s7_ans(v_rule, v_lo), v_tok);
    IF v_ans ->> 'decision' IS DISTINCT FROM 'refuse' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a flagged answer answered %', v_ans; END IF;
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal', pg_temp.s7_ans(v_sev, v_lo), v_tok);
    IF v_ans ->> 'decision' IS DISTINCT FROM 'hold' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a severe code answered %', v_ans; END IF;
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('blocked', true, 'rules_version', 'e2e-rules'), v_tok);
    IF v_ans ->> 'decision' IS DISTINCT FROM 'hold' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a blocked answer answered %', v_ans; END IF;
    -- a failed call at stage appeal: the job is queued again with its reason, no verdict, the appeal open
    v_c := pg_temp.s7_job_at(v_ad, 'appeal', v_ap);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_before := (SELECT count(*) FROM public.screening_verdicts)::text;
    v_ans := public.screening_record(v_job, v_fp, 'appeal', jsonb_build_object('failed', 'timeout'), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'retry'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'appeal' AND j.appeal_id = v_ap AND j.last_failure = 'timeout' AND j.tries = 1)
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'open')
       OR v_before IS DISTINCT FROM (SELECT count(*) FROM public.screening_verdicts)::text THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): a failed call at stage appeal was not queued again with the appeal open and no verdict: %', v_ans;
    END IF;
    -- the pass words that stood: second lists its pass for reading, rules goes to first
    v_c := pg_temp.s7_job_at(v_ad, 'second', NULL);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'second', pg_temp.s7_ans('[]'::jsonb, v_lo), v_tok);
    IF v_ans ->> 'decision' IS DISTINCT FROM 'pass' OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = (v_ans ->> 'verdict')::uuid AND r.reason = 'disagreement') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the second pass no longer lists its pass for reading: %', v_ans;
    END IF;
    v_c := pg_temp.s7_job_at(v_ad, 'rules', NULL);
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('codes', '[]'::jsonb, 'rules_version', 'e2e-rules'), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'first' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (e): the rules pass no longer goes to first: %', v_ans; END IF;

    -- the photos rule of the box photos: admitted, refused
    -- (b) admitted: the pass second, two doubted labels named, fit.photos recorded as sent
    v_c := pg_temp.s7_claimed('second', 'second');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'second',
               pg_temp.s7_answer('second', jsonb_build_array(pg_temp.s7_code('photos', 'photo 1'), pg_temp.s7_code('photos', 'photo 4')),
                                 '{"category": "yes", "photos": "no"}'::jsonb), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'apply'
       OR (SELECT v.codes FROM public.screening_verdicts v WHERE v.job_id = v_job)
          IS DISTINCT FROM jsonb_build_array(pg_temp.s7_code('photos', 'photo 1'), pg_temp.s7_code('photos', 'photo 4'))
       OR (SELECT v.fit FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM '{"category": "yes", "photos": "no"}'::jsonb
       OR (SELECT v.pass FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): the doubted labels were not recorded at the pass second: %', v_ans;
    END IF;
    -- the pass appeal takes the same
    v_c := pg_temp.s7_claimed('appeal', 'appeal');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal',
               pg_temp.s7_answer('appeal', jsonb_build_array(pg_temp.s7_code('photos', 'photo 1'))), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT v.codes FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM jsonb_build_array(pg_temp.s7_code('photos', 'photo 1'))
       OR (SELECT v.pass FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM 'appeal' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): a doubted label was not recorded at the pass appeal: %', v_ans;
    END IF;
    -- a code of another box is judged as before: its evidence may be any text, a photo's label too
    v_c := pg_temp.s7_claimed('other box', 'second');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'second',
               pg_temp.s7_answer('second', jsonb_build_array(pg_temp.s7_code('title', 'photo 2'), pg_temp.s7_code('description', 'anything'))), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT jsonb_array_length(v.codes) FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): a code of another box was judged by the photos rule: %', v_ans;
    END IF;
    -- fit.photos: each of the three words recorded with no code; a word outside them, and photos with no category, are the fit's own refusal
    FOREACH v_ev IN ARRAY ARRAY['yes', 'no', 'unsure'] LOOP
      v_c := pg_temp.s7_claimed('fit ' || v_ev, 'second');
      v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
      v_ans := public.screening_record(v_job, v_fp, 'second',
                 pg_temp.s7_answer('second', '[]'::jsonb, jsonb_build_object('category', 'yes', 'photos', v_ev)), v_tok);
      IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
         OR (SELECT v.fit FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM jsonb_build_object('category', 'yes', 'photos', v_ev) THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): fit.photos % was not recorded as sent: %', v_ev, v_ans;
      END IF;
    END LOOP;
    v_c := pg_temp.s7_claimed('fit refused', 'second');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_before := pg_temp.s7_snap(v_job);
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_record(v_job, v_fp, 'second', pg_temp.s7_answer('second', '[]'::jsonb, '{"category": "yes", "photos": "maybe"}'::jsonb), v_tok)),
        (public.screening_record(v_job, v_fp, 'second', pg_temp.s7_answer('second', '[]'::jsonb, '{"photos": "yes"}'::jsonb), v_tok)),
        (public.screening_record(v_job, v_fp, 'second', pg_temp.s7_answer('second', '[]'::jsonb, '{"category": "yes", "photos": null}'::jsonb), v_tok)),
        (public.screening_record(v_job, v_fp, 'second', pg_temp.s7_answer('second', '[]'::jsonb, '{"category": "yes", "photos": "yes", "more": "yes"}'::jsonb), v_tok))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:fit' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (b): a fit out of shape answered % or changed the job', v_ans;
      END IF;
    END LOOP;

    -- (c) refused, at the passes second and appeal, one claimed job each: nothing else changes with a refusal
    FOREACH v_ev IN ARRAY ARRAY['second', 'appeal'] LOOP
      v_c := pg_temp.s7_claimed('refuse ' || v_ev, v_ev);
      v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
      v_before := pg_temp.s7_snap(v_job);
      FOR v_pair IN
        SELECT ARRAY[t.w] FROM (VALUES ('photo 2'), ('photo 3'), ('photo 5'), ('photo 9'), ('Photo 1'), ('photo  1'), ('photo 1 '), (' photo 1'),
                                       ('photo 01'), ('photo 1' || chr(10)), ('photo1'), ('1'), (''), ('photo 1, photo 4')) AS t(w)
      LOOP
        v_ans := public.screening_record(v_job, v_fp, v_ev, pg_temp.s7_answer(v_ev, jsonb_build_array(pg_temp.s7_code('photos', v_pair[1]))), v_tok);
        IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
          RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): the photos code "%" at % answered % or changed the job', v_pair[1], v_ev, v_ans;
        END IF;
      END LOOP;
      -- one good code beside one bad code refuses the whole answer
      v_ans := public.screening_record(v_job, v_fp, v_ev,
                 pg_temp.s7_answer(v_ev, jsonb_build_array(pg_temp.s7_code('photos', 'photo 1'), pg_temp.s7_code('photos', 'photo 2'))), v_tok);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a good photos code beside a bad one answered % or changed the job (pass %)', v_ans, v_ev;
      END IF;
      -- a code of the rulebook the job was not given answers the earlier check, whatever its evidence
      v_ans := public.screening_record(v_job, v_fp, v_ev,
                 pg_temp.s7_answer(v_ev, jsonb_build_array(jsonb_build_object('code', 'e2e_mig_s2b7_none', 'box', 'photos', 'evidence', 'photo 1'))), v_tok);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:code' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a code off the rulebook answered % or changed the job (pass %)', v_ans, v_ev;
      END IF;
    END LOOP;
    -- the passes rules and first read no photo: the doubted label itself is refused there
    FOREACH v_ev IN ARRAY ARRAY['rules', 'first'] LOOP
      v_c := pg_temp.s7_claimed('refuse ' || v_ev, v_ev);
      v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
      v_before := pg_temp.s7_snap(v_job);
      v_ans := public.screening_record(v_job, v_fp, v_ev, pg_temp.s7_answer(v_ev, jsonb_build_array(pg_temp.s7_code('photos', 'photo 1'))), v_tok);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' OR pg_temp.s7_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a photos code at the pass % answered % or changed the job', v_ev, v_ans;
      END IF;
      -- the same pass takes a code of another box
      v_ans := public.screening_record(v_job, v_fp, v_ev, pg_temp.s7_answer(v_ev, jsonb_build_array(pg_temp.s7_code('title', 'photo 1'))), v_tok);
      IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (c): a code of another box was refused at the pass %: %', v_ev, v_ans;
      END IF;
    END LOOP;

    -- (f) the proven language: a first pass of a clean answer under the first pass mark
    v_c := pg_temp.s7_claimed('first one', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'first', pg_temp.s7_ans('[]'::jsonb, v_flo, v_lang), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'second' OR v_ans ->> 'decision' IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): a language no run proves did not go to the second AI: %', v_ans;
    END IF;
    -- a closed passed run of the same rules version proves the language: the same answer passes
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at) VALUES (v_lang, v_code, 'test', v_seller, 'active', now()) RETURNING id INTO v_set;
    INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set, v_lang, v_code, 'test', v_rules, 1) RETURNING id INTO v_run;
    v_c := pg_temp.s7_claimed('first two', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'first', pg_temp.s7_ans('[]'::jsonb, v_flo, v_lang), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): a language with only a running run was proven: %', v_ans;
    END IF;
    UPDATE public.screening_test_runs SET state = 'passed', finished_at = now() - interval '3 hours', counts = '{}'::jsonb WHERE id = v_run;
    v_c := pg_temp.s7_claimed('first three', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'first', pg_temp.s7_ans('[]'::jsonb, v_flo, v_lang), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'decision' IS DISTINCT FROM 'pass' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): a clean answer of a proven language under its pass mark did not pass: %', v_ans;
    END IF;
    -- over the first pass mark: the second AI; a flagged answer: the second AI
    v_c := pg_temp.s7_claimed('first four', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'first', pg_temp.s7_ans('[]'::jsonb, v_fhi, v_lang), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'second' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): an answer over the first pass mark answered %', v_ans; END IF;
    -- another rules version, a forced job and an answer that names no language each send it to the second AI
    v_c := pg_temp.s7_claimed('first five', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'first', jsonb_set(pg_temp.s7_ans('[]'::jsonb, v_flo, v_lang), '{rules_version}', '"e2e-rules-moved"'), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'second' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): another rules version was proven by a run of the first: %', v_ans; END IF;
    v_c := pg_temp.s7_claimed('first six', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    UPDATE public.screening_jobs SET forced_second = true WHERE id = v_job;
    v_ans := public.screening_record(v_job, v_fp, 'first', pg_temp.s7_ans('[]'::jsonb, v_flo, v_lang), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'second' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): a forced job passed at the first pass: %', v_ans; END IF;
    v_c := pg_temp.s7_claimed('first seven', 'first');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'first', pg_temp.s7_ans('[]'::jsonb, v_flo), v_tok);
    IF v_ans ->> 'next' IS DISTINCT FROM 'second' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof (f): an answer that names no language passed at the first pass: %', v_ans; END IF;

    RAISE EXCEPTION 'stage2-b7-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b7-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b7f2-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b7f2-%')
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-s2b7/%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_s2b7_%')
     OR EXISTS (SELECT 1 FROM public.screening_words WHERE word LIKE 'e2e-mig-w_%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE name_en LIKE 'e2e-mig-s2b7f2-%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.s7_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261210100100') ON CONFLICT DO NOTHING;
