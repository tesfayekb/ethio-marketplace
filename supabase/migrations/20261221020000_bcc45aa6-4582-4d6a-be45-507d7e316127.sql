-- Stage 2, lane L1642 (INC-1642; DEC-642 (4)), the supervisor's exact text (DEC-698) — A REFUSAL ALWAYS NAMES ITS RULE.
--   1. screening_route_core is CREATE OR REPLACEd whole, the same signature, flags, comment and grants: the live body byte for byte but for the
--      second pass, where a code refuses as before, a clean answer under the pass mark passes as before, and a clean answer at or above it is
--      held for a person instead of refused. The rules, first and appeal passes and the severe hold are unchanged; the post-check takes the
--      change out and gets the live md5 back.
--   2. screening_apply is CREATE OR REPLACEd whole (the same signature, flags and grants; written out whole so that the static censuses keep
--      reading its last declaration; old md5 d4ec4cccfcbb2db40edf8173860b212b, new md5 fbaefe5588b042049d1a36f905bb1621): a hold
--      writes the severe mark from its reason, read as the routing core reads it — true for a severe code in this verdict or an earlier pass of
--      the same job and content (a decider decides; the seller's posting waits, screening_posting_gate), false for a hold that names no rule (any
--      reviewer decides; the seller posts on), as a hold placed by hand. transition_listing_core still writes true for the service role's move to
--      held; this function's own write, after it in the same transaction, is the one that stands.
--   3. message_frozen is CREATE OR REPLACEd whole (same signature, flags and grants; its comment says the new reading): a hidden message's hold
--      stops its sender when a person placed it or when it names a severe code, read as the routing core reads it; the judges' hold that names
--      no rule hides the message as a refusal did and stops no one (messages and questions reach the same routing core, kind-free).
-- No rules version reads the decision (screening_policy_version, screening_rules_version), so no market's test runs start again.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after the mark 20261220120100. Its own mark is the last line. Proofs
-- on scratch rows only, under a sentinel rollback. Law 11, law 13, law 14, CF-SQL-1.
-- e2e-areas: admin-screening, posting, my-listings, messages

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261220120100') THEN
    RAISE EXCEPTION 'stage2-l1642: the mark 20261220120100 must be applied first';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_route_core(text,jsonb,jsonb,numeric,boolean,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '4ac29ece50aac91dbf5a29bf04271f00' THEN
    RAISE EXCEPTION 'stage2-l1642: the live screening_route_core is not the body this file replaces';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'd4ec4cccfcbb2db40edf8173860b212b' THEN
    RAISE EXCEPTION 'stage2-l1642: the live screening_apply is not the body this file changes';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_frozen(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '1b9435076fe927d687707d90c47dd81b' THEN
    RAISE EXCEPTION 'stage2-l1642: the live message_frozen is not the body this file replaces';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the route's decision
CREATE OR REPLACE FUNCTION public.screening_route_core(p_pass text, p_codes jsonb, p_earlier jsonb, p_risk numeric, p_forced boolean, p_country text)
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
    -- INC-1642 (DEC-642 (4)): a refusal always names a rule; a doubt at or above the pass mark that names none is held for a person
    IF v_flagged THEN
      RETURN jsonb_build_object('decision', 'refuse');
    END IF;
    IF p_risk < public.screening_dial('second.pass_mark', p_country) THEN
      RETURN jsonb_build_object('decision', 'pass', 'reading', 'disagreement');
    END IF;
    RETURN jsonb_build_object('decision', 'hold');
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

DO $post_route$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_route_core(text,jsonb,jsonb,numeric,boolean,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '33d656524a8a12f792109e561eddd1c3' THEN
    RAISE EXCEPTION 'stage2-l1642 post: the live screening_route_core is not the body this file declares';
  END IF;
  -- the change taken out gives the body that was live
  v_src := replace(v_src, '  ELSIF p_pass = ''second'' THEN' || chr(10) || '    -- INC-1642 (DEC-642 (4)): a refusal always names a rule; a doubt at or above the pass mark that names none is held for a person' || chr(10) || '    IF v_flagged THEN' || chr(10) || '      RETURN jsonb_build_object(''decision'', ''refuse'');' || chr(10) || '    END IF;' || chr(10) || '    IF p_risk < public.screening_dial(''second.pass_mark'', p_country) THEN' || chr(10) || '      RETURN jsonb_build_object(''decision'', ''pass'', ''reading'', ''disagreement'');' || chr(10) || '    END IF;' || chr(10) || '    RETURN jsonb_build_object(''decision'', ''hold'');' || chr(10),
                          '  ELSIF p_pass = ''second'' THEN' || chr(10) || '    IF NOT v_flagged AND p_risk < public.screening_dial(''second.pass_mark'', p_country) THEN' || chr(10) || '      RETURN jsonb_build_object(''decision'', ''pass'', ''reading'', ''disagreement'');' || chr(10) || '    END IF;' || chr(10) || '    RETURN jsonb_build_object(''decision'', ''refuse'');' || chr(10));
  IF md5(v_src) IS DISTINCT FROM '4ac29ece50aac91dbf5a29bf04271f00' THEN
    RAISE EXCEPTION 'stage2-l1642 post: screening_route_core differs from the old body by more than the second pass';
  END IF;
END $post_route$;

-- ------------------------------------------------------------ 2. screening_apply (whole: its static readers read its last declaration)
CREATE OR REPLACE FUNCTION public.screening_apply(p_job uuid, p_claim uuid)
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
  v_msg     public.messages%ROWTYPE;
  v_out     jsonb;
  v_strike  text;
  v_q       public.listing_questions%ROWTYPE;
  v_seller  uuid;
  v_pub     text;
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
  IF v_job.item_kind = 'message' THEN
    -- cursor-stage3-b2: a message's conversation row before its job's (the store's order: the conversation, then what hangs on it)
    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;
  END IF;
  IF v_job.item_kind = 'question' THEN
    -- cursor-stage3-x1: a question's ad row before its job's (the ad, then what hangs on it)
    PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_job.item_id) FOR UPDATE;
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
  IF v_job.item_kind = 'message' THEN
    -- cursor-stage3-b2 (contract 2): the verdict on a message, under its conversation's row lock (taken above). A message waits while it
    -- is pending, or delivered by the fallback and not yet judged; anything else closes the job stale
    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;
    IF v_job.appeal_id IS NOT NULL THEN
      -- cursor-stage3-x1 (ruling 1): an appeal of the message's strike, read by the appeal judge: a verdict that delivers the hidden
      -- message overturns the appeal (its strike and limit end by standing_appeal_overturned; the person is told, appeal.result), any
      -- other upholds it. An appeal closed already is stale; a message no longer hidden, or changed, upholds it unread
      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
      IF NOT FOUND OR v_ap.state <> 'open' THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
      IF v_msg.id IS NULL OR v_msg.state <> 'hidden' OR v_fp IS DISTINCT FROM v_job.fingerprint THEN
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', NULL);
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      SELECT * INTO v_verdict FROM public.screening_verdicts v
       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
      IF NOT FOUND THEN
        PERFORM public.door_refuse('noVerdict', 'apply');
      END IF;
      IF v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
      v_target := CASE WHEN v_out ->> 'state' = 'delivered' THEN 'delivered' ELSE 'hidden' END;
      IF v_target = 'delivered' THEN
        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, 'delivered');
        UPDATE public.messages m
           SET state = 'delivered', delivered_at = coalesce(m.delivered_at, now()), hidden_at = NULL, hidden_code = NULL,
               warn = (v_out ->> 'warn')::boolean, judged_at = now()
         WHERE m.id = v_msg.id;
        IF v_msg.delivered_at IS NULL THEN
          PERFORM public.message_notify_received(v_msg.id);
        END IF;
        PERFORM public.screening_appeal_close_core(v_ap.id, 'overturned', v_verdict.id);
      ELSE
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', v_verdict.id);
      END IF;
      PERFORM public.log_audit('screening.apply', 'messages', v_msg.id::text,
                               jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                  'appeal', v_ap.id));
      UPDATE public.screening_jobs j
         SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
    END IF;
    -- cursor-stage3-x1 (DEC-682): and a delivered message a party reported, its case in review, is read again
    IF NOT FOUND OR NOT (v_msg.state = 'pending' OR (v_msg.state = 'delivered' AND (v_msg.judged_at IS NULL
         OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.kind = 'report' AND sc.state = 'review' AND sc.message_id = v_msg.id)))) THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
      -- the material changed after it was judged (its ad's title): judged again from the start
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
    -- a pass: delivered; a warning (a person's reduce, a refusal whose every code is fixable): delivered with the receiver's warning;
    -- any other refusal, and a hold: hidden with its code (a hold is the severe stop message_gate reads). A message the fallback delivered
    -- and the judge hides keeps its delivered_at; the receiver is told only of a message that waited and is now delivered
    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
    v_target := v_out ->> 'state';
    IF v_target IS DISTINCT FROM v_msg.state THEN
      PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);
    END IF;
    UPDATE public.messages m
       SET state = v_target,
           delivered_at = CASE WHEN v_target = 'delivered' THEN coalesce(m.delivered_at, now()) ELSE m.delivered_at END,
           hidden_at = CASE WHEN v_target = 'hidden' THEN now() END,
           hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END,
           warn = (v_out ->> 'warn')::boolean,
           judged_at = now()
     WHERE m.id = v_msg.id;
    -- the ladder (contract 1): a hide of the strike-giving class strikes the sender's messaging track, once per message
    IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
      v_strike := public.standing_apply(v_msg.sender_id, 'messaging', 'message', v_msg.id, v_out ->> 'code');
    END IF;
    IF v_target = 'delivered' AND v_msg.state = 'pending' THEN
      PERFORM public.message_notify_received(v_msg.id);
    END IF;
    PERFORM public.log_audit('screening.apply', 'messages', v_msg.id::text,
                             jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job));
    UPDATE public.screening_jobs j
       SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
  END IF;
  IF v_job.item_kind = 'question' THEN
    -- cursor-stage3-x1 (DEC-672): the verdict on the part of a question that waits (the question, then the seller's answer), under its
    -- ad's row lock (taken above). Anything else closes the job stale. A question passed is told to the seller; an answer passed and
    -- public publishes the pair under the ad and is told to the asker; a hide of the strike-giving class strikes its writer once
    SELECT * INTO v_q FROM public.listing_questions q WHERE q.id = v_job.item_id;
    IF v_job.appeal_id IS NOT NULL THEN
      -- cursor-stage3-x1 (ruling 1): an appeal of the strike a hidden part gave (the asker's for the question, the seller's for the
      -- answer), read by the appeal judge: a pass passes the part (a public answer publishes the pair) and overturns the appeal (its
      -- strike and limit end; the person is told, appeal.result); any other upholds it. An appeal closed already is stale; a part no
      -- longer hidden, or changed, upholds it unread
      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
      IF NOT FOUND OR v_ap.state <> 'open' THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
      IF v_q.id IS NULL OR NOT (v_q.state = 'hidden' OR (v_q.state = 'passed' AND v_q.answer_state = 'hidden'))
         OR v_fp IS DISTINCT FROM v_job.fingerprint THEN
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', NULL);
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      SELECT * INTO v_verdict FROM public.screening_verdicts v
       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
      IF NOT FOUND THEN
        PERFORM public.door_refuse('noVerdict', 'apply');
      END IF;
      IF v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);
      v_target := CASE WHEN v_out ->> 'state' = 'passed' THEN 'passed' ELSE 'hidden' END;
      IF v_target = 'passed' THEN
        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, 'passed');
        SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;
        IF v_q.state = 'hidden' THEN
          UPDATE public.listing_questions q SET state = 'passed', hidden_code = NULL, judged_at = now() WHERE q.id = v_q.id;
          IF v_seller IS NOT NULL THEN
            PERFORM public.notify_emit('questions.to_answer', v_seller, NULL, 'question:' || v_q.id::text,
                                       jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
          END IF;
        ELSE
          UPDATE public.listing_questions q
             SET answer_state = 'passed', answer_hidden_code = NULL, answer_judged_at = now(),
                 published_at = CASE WHEN q.answer_public THEN now() END
           WHERE q.id = v_q.id;
          IF v_q.answer_public THEN
            PERFORM public.notify_emit('questions.published', v_q.asker_id, NULL, 'answer:' || v_q.id::text,
                                       jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
          END IF;
        END IF;
        PERFORM public.screening_appeal_close_core(v_ap.id, 'overturned', v_verdict.id);
      ELSE
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', v_verdict.id);
      END IF;
      PERFORM public.log_audit('screening.apply', 'listing_questions', v_q.id::text,
                               jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                  'appeal', v_ap.id, 'part', CASE WHEN v_q.state = 'hidden' THEN 'question' ELSE 'answer' END));
      UPDATE public.screening_jobs j
         SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
    END IF;
    IF NOT FOUND OR NOT (v_q.state = 'pending' OR (v_q.state = 'passed' AND v_q.answer_state = 'pending')) THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
      -- the material changed after it was judged (its ad's title, or the answer written): judged again from the start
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
    v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);
    v_target := v_out ->> 'state';
    PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);
    SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;
    IF v_q.state = 'pending' THEN
      UPDATE public.listing_questions q
         SET state = v_target, hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END, judged_at = now()
       WHERE q.id = v_q.id;
      IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
        v_strike := public.standing_apply(v_q.asker_id, 'messaging', 'question', v_q.id, v_out ->> 'code');
      ELSIF v_target = 'passed' AND v_seller IS NOT NULL THEN
        PERFORM public.notify_emit('questions.to_answer', v_seller, NULL, 'question:' || v_q.id::text,
                                   jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
      END IF;
    ELSE
      UPDATE public.listing_questions q
         SET answer_state = v_target, answer_hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END,
             answer_judged_at = now(), published_at = CASE WHEN v_target = 'passed' AND q.answer_public THEN now() END
       WHERE q.id = v_q.id;
      IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL AND v_seller IS NOT NULL THEN
        v_strike := public.standing_apply(v_seller, 'messaging', 'question', v_q.id, v_out ->> 'code');
      ELSIF v_target = 'passed' AND v_q.answer_public THEN
        PERFORM public.notify_emit('questions.published', v_q.asker_id, NULL, 'answer:' || v_q.id::text,
                                   jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
      END IF;
    END IF;
    PERFORM public.log_audit('screening.apply', 'listing_questions', v_q.id::text,
                             jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                'part', CASE WHEN v_q.state = 'pending' THEN 'question' ELSE 'answer' END));
    UPDATE public.screening_jobs j
       SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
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
  -- the ladder (contract 1): a first reading's refusal that is not all fixable, or a hold, strikes the seller's posting track, once
  -- per ad; the class is the one mapping message_verdict_outcome holds (its hidden state)
  IF v_job.appeal_id IS NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
    IF v_out ->> 'state' = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
      v_strike := public.standing_apply((SELECT l.seller_id FROM public.listings l WHERE l.id = v_job.item_id), 'posting', 'listing',
                                        v_job.item_id, v_out ->> 'code');
    END IF;
  END IF;
  IF v_verdict.decision = 'hold' THEN
    -- INC-1642 (DEC-642 (4)): the mark says why the ad is held, read as the routing core reads it. A severe code, in this verdict or in an earlier
    -- pass of the same job and content, marks it severe: a decider decides it and its seller posts nothing meanwhile. A doubt that names no rule
    -- holds it with the mark false, as a hold placed by hand: any reviewer decides it and its seller's posting goes on.
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) || jsonb_build_object('severe', EXISTS (
             SELECT 1 FROM public.screening_policy p
              WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country)
                AND (EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> 'code' = p.code)
                     OR EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c
                                 WHERE e.job_id = v_verdict.job_id AND e.fingerprint = v_verdict.fingerprint AND c ->> 'code' = p.code))),
           'verdict_id', v_verdict.id)
     WHERE l.id = v_job.item_id;
  END IF;
  -- B6: a read of the second judge that moves the ad live shows each doubted photo it did not name: the material's own list of doubted photos (the
  -- fingerprint above holds each one's `doubted`, so the list is the one the judge read), less the labels a code of the box photos names; each shown
  -- photo's review is decided by the second AI, and one audit row names the photos. A verdict of any other pass, a refusal, a hold and a verdict
  -- whose fit holds no word about the photos (its judge was not given them) show none.
  IF v_verdict.pass IN ('second', 'appeal') AND v_verdict.decision IN ('pass', 'reduce') AND coalesce(v_verdict.fit ? 'photos', false) THEN
    DECLARE
      v_shown uuid[];
    BEGIN
      SELECT coalesce(array_agg((ph ->> 'id')::uuid ORDER BY (ph ->> 'order')::integer), ARRAY[]::uuid[]) INTO v_shown
        FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> 'judge' -> 'photos', '[]'::jsonb)) ph
       WHERE (ph ->> 'doubted')::boolean
         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> 'box' = 'photos' AND c ->> 'evidence' = 'photo ' || (ph ->> 'order'));
      IF cardinality(v_shown) > 0 THEN
        UPDATE public.listing_photos lp SET unscreened = false WHERE lp.id = ANY (v_shown) AND lp.listing_id = v_job.item_id;
        UPDATE public.listing_photo_reviews r SET decided_at = now(), decided_by = NULL, decision = 'second_ai' WHERE r.photo_id = ANY (v_shown) AND r.decided_at IS NULL;
        PERFORM public.log_audit('screening.photos_shown', 'listings', v_job.item_id::text,
                                 jsonb_build_object('verdict', v_verdict.id, 'job', p_job, 'photos', to_jsonb(v_shown)));
      END IF;
    END;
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

DO $post_apply$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'fbaefe5588b042049d1a36f905bb1621' THEN
    RAISE EXCEPTION 'stage2-l1642 post: the live screening_apply is not the body this file declares';
  END IF;
  -- the change taken out gives the body that was live
  v_src := replace(v_src, '  IF v_verdict.decision = ''hold'' THEN' || chr(10) || '    -- INC-1642 (DEC-642 (4)): the mark says why the ad is held, read as the routing core reads it. A severe code, in this verdict or in an earlier' || chr(10) || '    -- pass of the same job and content, marks it severe: a decider decides it and its seller posts nothing meanwhile. A doubt that names no rule' || chr(10) || '    -- holds it with the mark false, as a hold placed by hand: any reviewer decides it and its seller''s posting goes on.' || chr(10) || '    UPDATE public.listings l SET screening = coalesce(l.screening, ''{}''::jsonb) || jsonb_build_object(''severe'', EXISTS (' || chr(10) || '             SELECT 1 FROM public.screening_policy p' || chr(10) || '              WHERE p.kind = ''severe'' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country)' || chr(10) || '                AND (EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> ''code'' = p.code)' || chr(10) || '                     OR EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c' || chr(10) || '                                 WHERE e.job_id = v_verdict.job_id AND e.fingerprint = v_verdict.fingerprint AND c ->> ''code'' = p.code))),' || chr(10) || '           ''verdict_id'', v_verdict.id)' || chr(10) || '     WHERE l.id = v_job.item_id;' || chr(10) || '  END IF;' || chr(10),
                          '  IF v_verdict.decision = ''hold'' THEN' || chr(10) || '    UPDATE public.listings l SET screening = coalesce(l.screening, ''{}''::jsonb) || jsonb_build_object(''severe'', true, ''verdict_id'', v_verdict.id)' || chr(10) || '     WHERE l.id = v_job.item_id;' || chr(10) || '  END IF;' || chr(10));
  IF md5(v_src) IS DISTINCT FROM 'd4ec4cccfcbb2db40edf8173860b212b' THEN
    RAISE EXCEPTION 'stage2-l1642 post: screening_apply differs from the old body by more than its hold''s mark';
  END IF;
END $post_apply$;

-- ------------------------------------------------------------ 3. the message stop
CREATE OR REPLACE FUNCTION public.message_frozen(p_sender uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $frozen$
  -- DEC-454: the state the posting gate reads (screening_posting_gate's own test: an ad of the person held with the severe mark, in a market
  -- whose switch is on), or a message of the person hidden by a hold that no later decision on it has replaced
  -- INC-1642 (DEC-642 (4)): a hold stops its sender when a person placed it or when it names a severe code, read as the routing core reads it
  -- (this verdict or an earlier pass of the same job and content); the judges' hold that names no rule hides the message and stops no one
  SELECT EXISTS (SELECT 1 FROM public.listings l
                  WHERE l.seller_id = p_sender AND l.status = 'held'
                    AND coalesce(l.screening->>'severe','false') = 'true'
                    AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0)
      OR EXISTS (SELECT 1 FROM public.messages m
                  CROSS JOIN LATERAL (SELECT v.decision, v.pass, v.codes, v.job_id, v.fingerprint FROM public.screening_verdicts v
                                       WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                                       ORDER BY v.created_at DESC, v.id DESC LIMIT 1) nv
                  WHERE m.sender_id = p_sender AND m.state = 'hidden' AND nv.decision = 'hold'
                    AND (nv.pass = 'person'
                         OR EXISTS (SELECT 1 FROM public.screening_policy p
                                     WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = m.country_code)
                                       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(nv.codes) c WHERE c ->> 'code' = p.code)
                                            OR EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c
                                                        WHERE e.job_id = nv.job_id AND e.fingerprint = nv.fingerprint AND c ->> 'code' = p.code)))))
$frozen$;
COMMENT ON FUNCTION public.message_frozen(uuid) IS
  'Cursor stage 3 b2 (contract 2, DEC-454); lane L1642 (INC-1642): true while the person holds an ad held with the severe mark in a market whose switch is on (the posting gate''s state), or a hidden message whose newest decided verdict is a hold a person placed or a hold that names a severe code (the judges'' hold that names no rule stops no one); a person''s later decision on that message ends it. Read by message_gate. Reads only. Service role only.';

DO $post_frozen$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_frozen(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'd3f4b7f804f72f78f9547eb096e48773' THEN
    RAISE EXCEPTION 'stage2-l1642 post: the live message_frozen is not the body this file declares';
  END IF;
  -- the change taken out gives the body that was live
  v_src := replace(v_src, '  -- whose switch is on), or a message of the person hidden by a hold that no later decision on it has replaced' || chr(10) || '  -- INC-1642 (DEC-642 (4)): a hold stops its sender when a person placed it or when it names a severe code, read as the routing core reads it' || chr(10) || '  -- (this verdict or an earlier pass of the same job and content); the judges'' hold that names no rule hides the message and stops no one' || chr(10) || '  SELECT EXISTS (SELECT 1 FROM public.listings l' || chr(10) || '                  WHERE l.seller_id = p_sender AND l.status = ''held''' || chr(10) || '                    AND coalesce(l.screening->>''severe'',''false'') = ''true''' || chr(10) || '                    AND public.screening_dial(''auto_decide.listing'', l.home_country_code) <> 0)' || chr(10) || '      OR EXISTS (SELECT 1 FROM public.messages m' || chr(10) || '                  CROSS JOIN LATERAL (SELECT v.decision, v.pass, v.codes, v.job_id, v.fingerprint FROM public.screening_verdicts v' || chr(10) || '                                       WHERE v.item_kind = ''message'' AND v.item_id = m.id AND v.decision IS NOT NULL' || chr(10) || '                                       ORDER BY v.created_at DESC, v.id DESC LIMIT 1) nv' || chr(10) || '                  WHERE m.sender_id = p_sender AND m.state = ''hidden'' AND nv.decision = ''hold''' || chr(10) || '                    AND (nv.pass = ''person''' || chr(10) || '                         OR EXISTS (SELECT 1 FROM public.screening_policy p' || chr(10) || '                                     WHERE p.kind = ''severe'' AND p.active AND (p.country_code IS NULL OR p.country_code = m.country_code)' || chr(10) || '                                       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(nv.codes) c WHERE c ->> ''code'' = p.code)' || chr(10) || '                                            OR EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c' || chr(10) || '                                                        WHERE e.job_id = nv.job_id AND e.fingerprint = nv.fingerprint AND c ->> ''code'' = p.code)))))' || chr(10),
                          '  -- whose switch is on), or a message of the person hidden by a hold that no later decision on it has replaced' || chr(10) || '  SELECT EXISTS (SELECT 1 FROM public.listings l' || chr(10) || '                  WHERE l.seller_id = p_sender AND l.status = ''held''' || chr(10) || '                    AND coalesce(l.screening->>''severe'',''false'') = ''true''' || chr(10) || '                    AND public.screening_dial(''auto_decide.listing'', l.home_country_code) <> 0)' || chr(10) || '      OR EXISTS (SELECT 1 FROM public.messages m' || chr(10) || '                  WHERE m.sender_id = p_sender AND m.state = ''hidden''' || chr(10) || '                    AND (SELECT v.decision FROM public.screening_verdicts v' || chr(10) || '                          WHERE v.item_kind = ''message'' AND v.item_id = m.id AND v.decision IS NOT NULL' || chr(10) || '                          ORDER BY v.created_at DESC, v.id DESC LIMIT 1) = ''hold'')' || chr(10));
  IF md5(v_src) IS DISTINCT FROM '1b9435076fe927d687707d90c47dd81b' THEN
    RAISE EXCEPTION 'stage2-l1642 post: message_frozen differs from the old body by more than its hold';
  END IF;
END $post_frozen$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the route core at the second pass, in a scratch market with its own pass mark inside the site row's limits: a code refuses; no code and a
--       risk under the mark passes with the reading disagreement; no code and a risk at the mark and above it holds.
--   (b) unchanged: the appeal pass refuses no code at or above the mark and a code; the rules pass refuses a code; a forced first pass goes on to
--       the second; a severe scratch code holds at the second pass.
--   (c) through the doors, in the scratch market with its switch on: a job at the second judge claimed, recorded and applied. A clean answer
--       above the mark: the verdict holds with no code, the ad is held with the mark false and the verdict's id, the seller gets no strike, and
--       screening_posting_gate lets that seller post. A severe scratch code: the ad is held with the mark true and the gate refuses its seller
--       postingHeld (the severe hold as before).
--   (d) the message stop, on a scratch conversation: a hidden message whose newest verdict is the judges' hold with no code stops no one; a
--       person's hold on it stops its sender (as before); a person's pass ends that; a judges' hold that names a severe code stops its sender (as
--       before).
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_lang   text := public.language_code('base');
  v_ua     uuid := gen_random_uuid();
  v_ub     uuid := gen_random_uuid();
  v_r0     text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_lo     numeric;
  v_hi     numeric;
  v_mark   numeric;
  v_risk   numeric;
  v_sealed boolean;
  v_rule   jsonb := jsonb_build_array(jsonb_build_object('code', 'e2e_mig_s2l1642_rule', 'box', 'title', 'evidence', 'scratch'));
  v_sev    jsonb := jsonb_build_array(jsonb_build_object('code', 'e2e_mig_s2l1642_sev', 'box', 'title', 'evidence', 'scratch'));
  v_ans    jsonb;
  v_ad     uuid;
  v_job    uuid;
  v_claim  jsonb;
  v_tok    uuid;
  v_fp     text;
  v_vd     public.screening_verdicts%ROWTYPE;
  v_got    text;
  v_uc     uuid := gen_random_uuid();
  v_conv   uuid;
  v_m1     uuid;
  v_m2     uuid;
  v_msg    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s2l1642-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'stage2-l1642 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'stage2-l1642 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_ua, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_ub, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_uc, v_tag || '-c@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u.id, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, (VALUES (v_ua), (v_ub)) AS u(id)
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES ('e2e_mig_s2l1642_sev', 'severe', v_code), ('e2e_mig_s2l1642_rule', 'rule', v_code);

    -- the second judge's pass mark: the scratch market's own row, inside the site row's limits (a site row parked inside this block when unsealed)
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'stage2-l1642 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    IF v_hi <= v_lo THEN
      RAISE EXCEPTION 'stage2-l1642 proof: the second.pass_mark limits are one point, so no risk can sit on each side of a mark';
    END IF;
    v_mark := (v_lo + v_hi) / 2;
    -- the doubt's risk: the top of the limits as the answer reader keeps it (three places, at most 1), at or above the mark
    v_risk := least(round(v_hi, 3), 1);
    IF v_risk < v_mark THEN
      RAISE EXCEPTION 'stage2-l1642 proof: no risk the answer reader keeps sits at or above the scratch mark';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('second.pass_mark', v_code, v_mark, v_lo, v_hi, true);
    -- the switch of the scratch market on, whatever the backend holds: an apply moves the scratch ad
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    IF public.screening_dial('auto_decide.listing', v_code) IS DISTINCT FROM 1 OR public.screening_dial('second.pass_mark', v_code) IS DISTINCT FROM v_mark THEN
      RAISE EXCEPTION 'stage2-l1642 proof: the scratch market''s dials do not read as written';
    END IF;

    -- (a) the second pass
    v_ans := public.screening_route_core('second', v_rule, '[]'::jsonb, v_lo, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN RAISE EXCEPTION 'stage2-l1642 proof (a): a code did not refuse: %', v_ans; END IF;
    v_ans := public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_lo, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'pass', 'reading', 'disagreement') THEN RAISE EXCEPTION 'stage2-l1642 proof (a): a clean answer under the mark did not pass: %', v_ans; END IF;
    v_ans := public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_mark, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'hold') THEN RAISE EXCEPTION 'stage2-l1642 proof (a): a clean answer at the mark was not held: %', v_ans; END IF;
    v_ans := public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_hi, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'hold') THEN RAISE EXCEPTION 'stage2-l1642 proof (a): a clean answer above the mark was not held: %', v_ans; END IF;

    -- (b) unchanged
    v_ans := public.screening_route_core('appeal', '[]'::jsonb, '[]'::jsonb, v_hi, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN RAISE EXCEPTION 'stage2-l1642 proof (b): the appeal pass changed: %', v_ans; END IF;
    v_ans := public.screening_route_core('appeal', v_rule, '[]'::jsonb, v_lo, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN RAISE EXCEPTION 'stage2-l1642 proof (b): the appeal pass changed for a code: %', v_ans; END IF;
    v_ans := public.screening_route_core('rules', v_rule, '[]'::jsonb, NULL, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'refuse') THEN RAISE EXCEPTION 'stage2-l1642 proof (b): the rules pass changed: %', v_ans; END IF;
    v_ans := public.screening_route_core('first', '[]'::jsonb, '[]'::jsonb, v_lo, true, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('next', 'second') THEN RAISE EXCEPTION 'stage2-l1642 proof (b): a forced first pass changed: %', v_ans; END IF;
    v_ans := public.screening_route_core('second', v_sev, '[]'::jsonb, v_lo, false, v_code);
    IF v_ans IS DISTINCT FROM jsonb_build_object('decision', 'hold') THEN RAISE EXCEPTION 'stage2-l1642 proof (b): a severe code was not held: %', v_ans; END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- a scratch ad in review (entering screening makes its job)
    CREATE FUNCTION pg_temp.l_ad(p_seller uuid, p_cat uuid, p_city uuid, p_title text, p_country text, p_cur text) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, p_seller, p_cat, p_city, p_title || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'), 'scratch description', p_country, 'screening', 'fixed', 100, p_cur);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, p_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.l_ad(uuid, uuid, uuid, text, text, text) FROM PUBLIC;
    -- the ad's own job (made when it entered screening) closed, and a queued job of the ad at the second judge, due now
    CREATE FUNCTION pg_temp.l_job(p_ad uuid) RETURNS uuid LANGUAGE plpgsql AS $jj$
    DECLARE v_id uuid;
    BEGIN
      UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE item_id = p_ad AND state IN ('queued', 'claimed');
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, tries, run_after)
      VALUES ('listing', p_ad, p_ad, 'queued', 'second', 0, now() - interval '1 minute')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $jj$;
    REVOKE ALL ON FUNCTION pg_temp.l_job(uuid) FROM PUBLIC;
    -- the posting gate's answer for a seller: 'ok', or the message it refused with
    CREATE FUNCTION pg_temp.l_gate(p_seller uuid) RETURNS text LANGUAGE plpgsql AS $gate$
    DECLARE v_m text;
    BEGIN
      PERFORM public.screening_posting_gate(p_seller);
      RETURN 'ok';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      GET STACKED DIAGNOSTICS v_m = MESSAGE_TEXT;
      RETURN v_m;
    END
    $gate$;
    REVOKE ALL ON FUNCTION pg_temp.l_gate(uuid) FROM PUBLIC;
    IF pg_temp.l_gate(v_ua) IS DISTINCT FROM 'ok' OR pg_temp.l_gate(v_ub) IS DISTINCT FROM 'ok' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): a scratch seller may not post before any hold (%, %)', pg_temp.l_gate(v_ua), pg_temp.l_gate(v_ub);
    END IF;

    -- (c) a clean answer above the mark: held for a reviewer, the mark false
    v_ad := pg_temp.l_ad(v_ua, v_cat, v_city, v_tag || ' doubt', v_code, v_cur);
    v_job := pg_temp.l_job(v_ad);
    v_claim := public.screening_claim(1, 'scratch-code', v_job);
    IF jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 1 OR (v_claim -> 'jobs' -> 0 ->> 'job')::uuid IS DISTINCT FROM v_job
       OR (v_claim -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the doubt''s job was not claimed at stage second: %', v_claim;
    END IF;
    v_tok := (v_claim -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_claim -> 'jobs' -> 0 ->> 'fingerprint';
    v_ans := public.screening_record(v_job, v_fp, 'second', jsonb_build_object('rules_version', 'e2e-rules', 'codes', '[]'::jsonb, 'risk', v_risk), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' OR v_ans ->> 'decision' IS DISTINCT FROM 'hold' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the doubt''s second pass answered %', v_ans;
    END IF;
    SELECT * INTO v_vd FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass = 'second';
    IF NOT FOUND OR v_vd.decision IS DISTINCT FROM 'hold' OR v_vd.codes IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the doubt''s verdict is not a hold with no code';
    END IF;
    v_ans := public.screening_apply(v_job, v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'applied' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the doubt''s apply answered %', v_ans;
    END IF;
    SELECT l.status || ':' || coalesce(l.screening ->> 'severe', 'none') || ':' || coalesce(l.screening ->> 'verdict_id', 'none') INTO v_got
      FROM public.listings l WHERE l.id = v_ad;
    IF v_got IS DISTINCT FROM 'held:false:' || v_vd.id::text THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the doubt''s ad is not held with the mark false and its verdict (%)', v_got;
    END IF;
    IF EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id = v_ua) THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): a hold that names no rule struck its seller';
    END IF;
    v_got := pg_temp.l_gate(v_ua);
    IF v_got IS DISTINCT FROM 'ok' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the posting gate refuses the seller of a hold that names no rule (%)', v_got;
    END IF;

    -- (c) a severe code: held for a decider, the mark true, its seller's posting stopped (as before)
    v_ad := pg_temp.l_ad(v_ub, v_cat, v_city, v_tag || ' severe', v_code, v_cur);
    v_job := pg_temp.l_job(v_ad);
    v_claim := public.screening_claim(1, 'scratch-code', v_job);
    IF jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 1 OR (v_claim -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the severe ad''s job was not claimed at stage second: %', v_claim;
    END IF;
    v_tok := (v_claim -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_claim -> 'jobs' -> 0 ->> 'fingerprint';
    v_ans := public.screening_record(v_job, v_fp, 'second', jsonb_build_object('rules_version', 'e2e-rules', 'codes', v_sev, 'risk', v_lo), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'apply' OR v_ans ->> 'decision' IS DISTINCT FROM 'hold' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the severe ad''s second pass answered %', v_ans;
    END IF;
    v_ans := public.screening_apply(v_job, v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'applied' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the severe ad''s apply answered %', v_ans;
    END IF;
    SELECT l.status || ':' || coalesce(l.screening ->> 'severe', 'none') INTO v_got FROM public.listings l WHERE l.id = v_ad;
    IF v_got IS DISTINCT FROM 'held:true' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the severe ad is not held with the mark true (%)', v_got;
    END IF;
    v_got := pg_temp.l_gate(v_ub);
    IF v_got IS DISTINCT FROM 'postingHeld' THEN
      RAISE EXCEPTION 'stage2-l1642 proof (c): the posting gate does not stop the seller of a severe hold (%)', v_got;
    END IF;

    -- (d) the message stop: a buyer (c) writes to the doubt's seller (a) about the doubt's ad
    v_ad := (SELECT l.id FROM public.listings l WHERE l.seller_id = v_ua AND l.title LIKE v_tag || ' doubt %');
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code) VALUES (v_ad, v_uc, v_ua, v_code) RETURNING id INTO v_conv;
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, state, country_code, hidden_at)
    VALUES (v_conv, 1, v_uc, 'scratch message one', gen_random_uuid(), 'hidden', v_code, now()) RETURNING id INTO v_m1;
    IF public.message_frozen(v_uc) OR public.message_frozen(v_ua) THEN
      RAISE EXCEPTION 'stage2-l1642 proof (d): a person is stopped before any hold';
    END IF;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, decision, model, rules_version, created_at)
    VALUES ('message', v_m1, NULL, NULL, 'second', public.screening_fingerprint('message', v_m1), v_risk, '[]'::jsonb, 'hold', 'scratch-model', 'e2e-rules', clock_timestamp());
    IF public.message_frozen(v_uc) THEN
      RAISE EXCEPTION 'stage2-l1642 proof (d): the judges'' hold that names no rule stops its sender';
    END IF;
    PERFORM public.screening_person_verdict('message', v_m1, 'hold', v_ua);
    IF NOT public.message_frozen(v_uc) THEN
      RAISE EXCEPTION 'stage2-l1642 proof (d): a person''s hold does not stop its sender';
    END IF;
    PERFORM public.screening_person_verdict('message', v_m1, 'pass', v_ua);
    IF public.message_frozen(v_uc) THEN
      RAISE EXCEPTION 'stage2-l1642 proof (d): a person''s pass did not end the stop';
    END IF;
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, state, country_code, hidden_at)
    VALUES (v_conv, 2, v_uc, 'scratch message two', gen_random_uuid(), 'hidden', v_code, now()) RETURNING id INTO v_m2;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, decision, model, rules_version, created_at)
    VALUES ('message', v_m2, NULL, NULL, 'second', public.screening_fingerprint('message', v_m2), v_lo, v_sev, 'hold', 'scratch-model', 'e2e-rules', clock_timestamp());
    IF NOT public.message_frozen(v_uc) THEN
      RAISE EXCEPTION 'stage2-l1642 proof (d): a judges'' hold that names a severe code does not stop its sender';
    END IF;

    RAISE EXCEPTION 'stage2-l1642-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-l1642-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2l1642-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_ua, v_ub, v_uc) OR email LIKE 'e2e-mig-s2l1642-%')
     OR EXISTS (SELECT 1 FROM public.messages WHERE body LIKE 'scratch message %' AND sender_id IN (v_ua, v_ub, v_uc))
     OR EXISTS (SELECT 1 FROM public.listings WHERE title LIKE 'e2e-mig-s2l1642-%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_s2l1642_%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.listing_packages WHERE name_en LIKE 'e2e-mig-s2l1642-%')
     OR to_regprocedure('pg_temp.l_gate(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'stage2-l1642 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

-- ------------------------------------------------------------ CLOSERS
REVOKE ALL ON FUNCTION public.screening_route_core(text, jsonb, jsonb, numeric, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_route_core(text, jsonb, jsonb, numeric, boolean, text) TO service_role;
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_frozen(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_frozen(uuid) TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261221060000') ON CONFLICT DO NOTHING;
