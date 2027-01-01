-- e2e-areas: messages, admin-screening
-- cursor-stage3-sec1, file 4 (docs/governance/briefs/cursor-stage3-sec1.md, contracts 6 and 8): THE JUDGE'S GATE AND THE CLAIMS.
--   1. screening_gate, for a question: a passed part may go to hidden by a verdict on exactly its content. A passed question not yet
--      answered is read as passed, not as having no state.
--   2. screening_claim: a passed part judged again waits like a pending one (a job out of tries goes on as before).
--   3. screening_record: a job the first reader never read in a usable shape keeps that reason through a later transport failure.
-- screening_test_claim is unchanged.
-- Chained after the mark 20261231130200; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130200') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the mark 20261231130200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130300') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: this file is already applied (mark 20261231130300)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_gate(text,uuid,text)'))
     IS DISTINCT FROM '7e302d8911a2c93d2a58430b4b9200ea' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the live body is not the one this file redeclares: screening_gate';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_claim(integer,text,uuid,uuid)'))
     IS DISTINCT FROM 'd62ee0467c5ca98d79215c50d91bc6c0' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the live body is not the one this file redeclares: screening_claim';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)'))
     IS DISTINCT FROM 'ac92758a4858855486de882abe6740e1' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the live body is not the one this file redeclares: screening_record';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the gate
CREATE OR REPLACE FUNCTION public.screening_gate(p_kind text, p_item uuid, p_new_status text)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country  text;
  v_fp       text;
  v_decision text;
  v_from     text;
  v_outcome  jsonb;
BEGIN
  IF p_kind = 'question' THEN
    -- cursor-stage3-x1 (DEC-672): the part of a question that waits (the question, then the seller's answer) moves from pending to
    -- passed or hidden only by a verdict on exactly its content whose outcome (question_verdict_outcome) is that state; no auto_decide
    -- dial is read, as for a message
    v_fp := public.screening_fingerprint(p_kind, p_item);
    SELECT CASE WHEN q.state = 'passed' AND q.answer_state IS NOT NULL THEN q.answer_state ELSE q.state END INTO v_from FROM public.listing_questions q WHERE q.id = p_item;
    IF v_fp IS NULL OR v_from IS NULL THEN
      PERFORM public.door_refuse('badValue', 'item');
    END IF;
    IF NOT ((v_from = 'pending' AND p_new_status IN ('passed', 'hidden'))
            -- cursor-stage3-sec1 (contract 6): a passed part is judged again and hidden by a verdict on exactly its content
            OR (v_from = 'passed' AND p_new_status = 'hidden')
            -- ruling 1: an open appeal of the part's strike passes the hidden part
            OR (v_from = 'hidden' AND p_new_status = 'passed'
                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = 'open'))) THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    SELECT public.question_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v
     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    IF v_outcome IS NULL OR v_outcome ->> 'state' IS DISTINCT FROM p_new_status THEN
      PERFORM public.door_refuse('noVerdict', p_new_status);
    END IF;
    RETURN;
  END IF;
  IF p_kind = 'message' THEN
    -- cursor-stage3-b2 (contract 1): a message moves from pending to delivered or hidden, and from delivered to hidden, only by a verdict
    -- on exactly its content whose outcome (message_verdict_outcome) is that state. A message has no shadow switch: whether its market
    -- takes messages is the store's gate (DEC-685), so no auto_decide dial is read. A kind not built refuses badValue:kind in the material
    v_fp := public.screening_fingerprint(p_kind, p_item);
    SELECT m.state INTO v_from FROM public.messages m WHERE m.id = p_item;
    IF v_fp IS NULL OR v_from IS NULL THEN
      PERFORM public.door_refuse('badValue', 'item');
    END IF;
    IF NOT ((v_from = 'pending' AND p_new_status IN ('delivered', 'hidden')) OR (v_from = 'delivered' AND p_new_status = 'hidden')
            -- cursor-stage3-x1 (ruling 1): an open appeal of the message's strike delivers the hidden message
            OR (v_from = 'hidden' AND p_new_status = 'delivered'
                AND (EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = 'open')
                     -- cursor-stage3-x2 (contract 6): or a person's own decision, the newest on these words
                     OR coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v
                                   WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                                   ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false)))) THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    SELECT public.message_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v
     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    IF v_outcome IS NULL OR v_outcome ->> 'state' IS DISTINCT FROM p_new_status THEN
      PERFORM public.door_refuse('noVerdict', p_new_status);
    END IF;
    RETURN;
  END IF;
  -- a kind not built refuses badValue:kind here, as the material does
  v_country := public.screening_item_country(p_kind, p_item);
  IF public.screening_dial('auto_decide.' || p_kind, v_country) = 0 THEN
    PERFORM public.door_refuse('autoOff');
  END IF;
  v_fp := public.screening_fingerprint(p_kind, p_item);
  SELECT v.decision INTO v_decision FROM public.screening_verdicts v
   WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF v_decision IS NULL OR v_decision IS DISTINCT FROM public.screening_status_decision(p_new_status) THEN
    PERFORM public.door_refuse('noVerdict', p_new_status);
  END IF;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_gate(text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_gate(text, uuid, text) TO service_role;

-- ------------------------------------------------------------ 2. the claim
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
  v_spent    text;
  v_report   timestamptz;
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
    v_report := NULL;
    IF v_job.item_kind = 'message' THEN
      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad
      -- in review
      -- cursor-stage3-x1 (DEC-682): a delivered message a party reported (its case in review) waits too, for the second judge
      SELECT min(sc.created_at) INTO v_report FROM public.staff_cases sc
       WHERE sc.kind = 'report' AND sc.state = 'review' AND sc.message_id = v_job.item_id;
      -- cursor-stage3-x1 (ruling 1): an appeal of its strike reads the hidden message as an ad's appeal reads the rejected ad
      SELECT m.country_code,
             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN m.state = 'hidden' THEN 'rejected' END
                  WHEN m.state = 'pending' OR (m.state = 'delivered' AND (m.judged_at IS NULL OR v_report IS NOT NULL)) THEN 'screening' END
        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;
    ELSIF v_job.item_kind = 'question' THEN
      -- cursor-stage3-x1 (DEC-672): a question waits while the question, or once it passed the seller's answer, is pending
      -- and an appeal of a part's strike reads the hidden part as rejected (ruling 1)
      SELECT q.country_code,
             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN q.state = 'hidden' OR (q.state = 'passed' AND q.answer_state = 'hidden') THEN 'rejected' END
                  WHEN q.state = 'pending' OR (q.state = 'passed' AND coalesce(q.answer_state, 'passed') IN ('pending', 'passed')) THEN 'screening' END
        INTO v_country, v_status FROM public.listing_questions q WHERE q.id = v_job.item_id;
    ELSE
      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
    END IF;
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
      -- INC-1629: a job out of tries at the first judge goes to the second judge (screening_spent_stage names the stage; every other stage ends as before):
      -- queued at that stage with its tries at zero and the second judge forced, its last failure kept, its claim cleared; the next claim takes it
      v_spent := public.screening_spent_stage(v_job.stage);
      IF v_spent IS NOT NULL THEN
        UPDATE public.screening_jobs j
           SET state = 'queued', stage = v_spent, tries = 0, forced_second = true, claimed_at = NULL, lease_until = NULL, claim_token = NULL
         WHERE j.id = v_job.id;
      ELSE
        -- the staff list of the failure path: hidden work that will not be tried again by itself
        UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      END IF;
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
    IF v_report IS NOT NULL AND v_stage IN ('rules', 'first') THEN
      -- cursor-stage3-x1 (DEC-682): a reported message is read by the second judge, as a job spent at the first (INC-1629)
      v_stage := 'second';
      v_forced := true;
    END IF;
    -- the rules as they stand now for the market of this item: the half of the code, then the policy version of that market
    v_rules := public.screening_rules_version(p_rules_version, v_country);
    IF v_job.appeal_id IS NULL AND EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                  -- cursor-stage3-x1 (DEC-682): no verdict older than a report is reused for it
                  AND (v_report IS NULL OR v.created_at > v_report)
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
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the record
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

-- ------------------------------------------------------------ 4. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_gate(text,uuid,text)'))
     IS DISTINCT FROM 'b039ae297d8adccc31ddd0f48f076aa2' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the new body is not the one written: screening_gate';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_claim(integer,text,uuid,uuid)'))
     IS DISTINCT FROM '11803fcf11063a1e7b11a321edc790d3' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the new body is not the one written: screening_claim';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)'))
     IS DISTINCT FROM '0e636530cf764cb808a6e9dcc70af389' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4: the new body is not the one written: screening_record';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ 5. proofs (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_staff  text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_got    text;
  v_ans    jsonb;
  v_q      uuid := gen_random_uuid();
  v_job    uuid;
  v_tok    uuid;
  v_fp     text;
  v_msg    uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u,
           unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'staff_moderation', 'shop_change', 'shop_member_try']) act
    ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the staff member: a verified authenticator, an aal2 session, and a role holding the permissions the proof uses
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all'
       AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'), ('screening', 'view'), ('screening', 'decide'),
                                  ('listings', 'review'), ('listings', 'enforce'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    -- (a) a published pair: hidden only by a refusing verdict on exactly its content
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, answer, answer_state, answer_public, answered_at,
                                          answer_judged_at, published_at, country_code)
    VALUES (v_q, v_ad, v_b, 'Scratch question', 'passed', now(), 'Scratch answer', 'passed', true, now(), now(), now(), v_code);
    BEGIN
      PERFORM public.screening_gate('question', v_q, 'hidden');
      v_got := 'open';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := split_part(SQLERRM, ':', 1);
    END;
    v_fp := public.screening_fingerprint('question', v_q);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('question', v_q, 'second', v_fp, 'refuse', '[{"code": "spam", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    BEGIN
      PERFORM public.screening_gate('question', v_q, 'hidden');
      v_got := v_got || ' open';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := v_got || ' ' || split_part(SQLERRM, ':', 1);
    END;
    -- (b) the passed pair is claimed, not closed as stale
    v_job := public.screening_enqueue('question', v_q);
    v_ans := public.screening_claim(1, 'e2e-mig', v_job, NULL);
    v_got := v_got || ' ' || coalesce(v_ans #>> '{jobs,0,item}', 'none');
    IF v_got IS DISTINCT FROM 'noVerdict open ' || v_q::text THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 4 proof (gate and claim): %', v_got; END IF;
    -- (c) a job the first reader never read keeps its reason through a timeout of the second
    v_msg := (public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words') ->> 'message')::uuid;
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = v_msg;
    v_tok := gen_random_uuid();
    UPDATE public.screening_jobs
       SET state = 'claimed', stage = 'second', forced_second = true, last_failure = 'unusableAnswer',
           fingerprint = public.screening_fingerprint('message', v_msg), claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '1 minute'
     WHERE id = v_job AND item_id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := public.screening_record(v_job, public.screening_fingerprint('message', v_msg), 'second', '{"failed": "timeout"}'::jsonb, v_tok) ->> 'next';
    v_got := v_got || ' ' || (SELECT j.last_failure FROM public.screening_jobs j WHERE j.id = v_job);
    -- and one the first reader did read takes the newer reason
    INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, codes, rules_version)
    VALUES ('message', v_msg, v_job, 'first', public.screening_fingerprint('message', v_msg), '[]'::jsonb, 'e2e-mig');
    UPDATE public.screening_jobs SET state = 'claimed', claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '1 minute'
     WHERE id = v_job AND item_id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (public.screening_record(v_job, public.screening_fingerprint('message', v_msg), 'second', '{"failed": "timeout"}'::jsonb, v_tok) ->> 'next');
    v_got := v_got || ' ' || (SELECT j.last_failure FROM public.screening_jobs j WHERE j.id = v_job);
    IF v_got IS DISTINCT FROM 'retry unusableAnswer retry timeout' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 4 proof (record): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 4 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231130300') ON CONFLICT DO NOTHING;
