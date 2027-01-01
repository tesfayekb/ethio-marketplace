-- e2e-areas: messages, admin-screening, admin-listings, my-listings
-- cursor-stage3-sec1, file 5 (docs/governance/briefs/cursor-stage3-sec1.md, contracts 6, 8 and 9): THE APPLY.
--   1. A hidden message may carry the code releasedUndelivered beside a policy code (its column's check widened).
--   2. listing_questions: a question answered privately keeps its answer's time when a later judgement hides it.
--   3. message_release_refusal(message): ends the message's strike, then reads message_gate for its sender and conversation as they
--      stand now (contract 9). Service-only.
--   4. screening_apply: a passed question or answer judged again is applied (contract 6); a part, message or ad the first reader never
--      read is not shown on the second reader's pass alone and joins the failed list (contract 8); a release of a hidden message is
--      delivered only while its sender may write here, else it stays hidden under releasedUndelivered (contract 9).
--   5. screening_appeal_close_core: such a message's appeal may be overturned.
--   6. message_decision_undo answers the message's state as it stands.
--   7. appeal_decision_undo: a grant left undelivered is undone like a delivered one.
-- message_fallback is unchanged: with screening_apply it is the only writer of a message's state (CF-MSG-5).
-- Chained after the mark 20261231130300; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130300') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the mark 20261231130300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130400') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: this file is already applied (mark 20261231130400)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_apply(uuid,uuid)'))
     IS DISTINCT FROM '1f7c0441ac0dce25a7424da66e1ce9eb' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the live body is not the one this file redeclares: screening_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)'))
     IS DISTINCT FROM '6dbdce758d111df62b09ce7fec64f79c' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the live body is not the one this file redeclares: screening_appeal_close_core';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_decision_undo(uuid,uuid,text)'))
     IS DISTINCT FROM '765092c0612f19e9f2d2e10ade49a86f' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the live body is not the one this file redeclares: message_decision_undo';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.appeal_decision_undo(uuid,uuid)'))
     IS DISTINCT FROM '07616c846327bc41d841f39c43f8586e' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the live body is not the one this file redeclares: appeal_decision_undo';
  END IF;
  IF to_regprocedure('public.message_release_refusal(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: a function this file creates already exists';
  END IF;
  IF (SELECT count(*) FROM pg_constraint k WHERE k.conname IN ('messages_hidden_code_check', 'listing_questions_answer_after')) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: a constraint this file changes is not there';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. and 2. the two checks
ALTER TABLE public.messages
  DROP CONSTRAINT messages_hidden_code_check,
  ADD CONSTRAINT messages_hidden_code_check CHECK (hidden_code ~ '^[a-z][a-z0-9_]{1,40}$' OR hidden_code = 'releasedUndelivered');
ALTER TABLE public.listing_questions
  DROP CONSTRAINT listing_questions_answer_after,
  ADD CONSTRAINT listing_questions_answer_after CHECK (answered_at IS NULL OR state IN ('passed', 'hidden'));

-- ------------------------------------------------------------ 3. what stands against a release
CREATE FUNCTION public.message_release_refusal(p_message uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $release$
DECLARE
  v_sender  uuid;
  v_listing uuid;
  v_conv    uuid;
BEGIN
  -- cursor-stage3-sec1 (contract 9): under the conversation's row lock of the caller. The message's own strike ends first (the
  -- release overturns it), then the gate is read for its sender as they stand now
  SELECT m.sender_id, c.listing_id, c.id INTO v_sender, v_listing, v_conv
    FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = p_message;
  IF v_sender IS NOT NULL THEN
    PERFORM public.standing_apply(v_sender, 'messaging', 'message', p_message, NULL);
  END IF;
  RETURN public.message_gate(v_sender, v_listing, v_conv);
END
$release$;
COMMENT ON FUNCTION public.message_release_refusal(uuid) IS
  'cursor-stage3-sec1 (contract 9): ends the message''s strike and answers what stands against its delivery now (NULL: nothing).';
REVOKE ALL ON FUNCTION public.message_release_refusal(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_release_refusal(uuid) TO service_role;

-- ------------------------------------------------------------ 4. the apply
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
  v_refusal text;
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
      -- cursor-stage3-x2 (INC-1724): or a person's own decision on it (appeal_person_apply)
      IF v_verdict.pass IS DISTINCT FROM 'person' AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
      v_target := CASE WHEN v_out ->> 'state' = 'delivered' THEN 'delivered' ELSE 'hidden' END;
      -- cursor-stage3-sec1 (contract 9): a release ends its strike, then asks whether its sender may write here now
      IF v_target = 'delivered' THEN
        v_refusal := public.message_release_refusal(v_msg.id);
      END IF;
      IF v_refusal IS NOT NULL THEN
        -- the words stay hidden, the appeal is granted, its strike and limit end, and the receiver gets neither message nor notice
        UPDATE public.messages m SET hidden_code = 'releasedUndelivered', warn = false, judged_at = now() WHERE m.id = v_msg.id;
        PERFORM public.screening_appeal_close_core(v_ap.id, 'overturned', v_verdict.id);
        v_target := 'hidden';
      ELSIF v_target = 'delivered' THEN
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
        PERFORM public.appeal_judged_kept(v_ap.id, v_verdict.id);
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
    -- cursor-stage3-x2 (contract 6): and any message whose newest decision on these words is a person's (message_person_decide)
    IF v_msg.id IS NULL OR NOT (v_msg.state = 'pending' OR coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v
         WHERE v.item_kind = 'message' AND v.item_id = v_msg.id AND v.fingerprint = v_job.fingerprint AND v.decision IS NOT NULL
         ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false) OR (v_msg.state = 'delivered' AND (v_msg.judged_at IS NULL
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
    -- cursor-stage3-sec1 (contract 8): words the first reader never read are not delivered on the second's word alone
    IF v_target = 'delivered' AND v_verdict.pass = 'second' AND public.screening_first_unread(p_job) THEN
      UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'failed');
    END IF;
    -- cursor-stage3-sec1 (contract 9): a hidden message a person releases is delivered only while its sender may write here
    IF v_msg.state = 'hidden' AND v_target = 'delivered' THEN
      v_refusal := public.message_release_refusal(v_msg.id);
    END IF;
    IF v_refusal IS NOT NULL THEN
      UPDATE public.messages m SET hidden_code = 'releasedUndelivered', warn = false, judged_at = now() WHERE m.id = v_msg.id;
      PERFORM public.log_audit('screening.apply', 'messages', v_msg.id::text,
                               jsonb_build_object('decision', v_verdict.decision, 'state', 'hidden', 'verdict', v_verdict.id, 'job', p_job));
      UPDATE public.screening_jobs j
         SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', true, 'state', 'hidden');
    END IF;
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
    -- cursor-stage3-x2: its receiver hears once, when it is first delivered, a hidden one a person delivers too
    IF v_target = 'delivered' AND v_msg.delivered_at IS NULL THEN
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
      -- cursor-stage3-x2 (INC-1724): or a person's own decision on it (appeal_person_apply)
      IF v_verdict.pass IS DISTINCT FROM 'person' AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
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
            -- cursor-stage3-x2 (contract 10): the seller, or the shop's people who may answer
            PERFORM public.notify_emit('questions.to_answer', w.id, NULL, 'question:' || v_q.id::text,
                                       jsonb_build_object('question', v_q.id::text, 'listing', v_pub))
               FROM public.notice_people('questions.to_answer', v_seller, public.seller_shop(v_seller)) w(id);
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
        PERFORM public.appeal_judged_kept(v_ap.id, v_verdict.id);
      END IF;
      PERFORM public.log_audit('screening.apply', 'listing_questions', v_q.id::text,
                               jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                  'appeal', v_ap.id, 'part', CASE WHEN v_q.state = 'hidden' THEN 'question' ELSE 'answer' END));
      UPDATE public.screening_jobs j
         SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
    END IF;
    -- cursor-stage3-sec1 (contract 6): a passed part judged again waits here too
    IF NOT FOUND OR NOT (v_q.state = 'pending' OR (v_q.state = 'passed' AND coalesce(v_q.answer_state, 'passed') IN ('pending', 'passed'))) THEN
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
    -- cursor-stage3-sec1 (contract 8): a part the first reader never read is not passed on the second's word alone
    IF v_target = 'passed' AND v_verdict.pass = 'second' AND public.screening_first_unread(p_job) THEN
      UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'failed');
    END IF;
    -- cursor-stage3-sec1 (contract 6): a passed part that passes again stays as it is
    IF NOT (v_q.state = 'passed' AND v_q.answer_state IS DISTINCT FROM 'pending' AND v_target = 'passed') THEN
      PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);
    END IF;
    SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;
    IF v_q.state = 'passed' AND v_q.answer_state IS DISTINCT FROM 'pending' AND v_target = 'passed' THEN
      NULL;
    ELSIF v_q.state = 'pending' OR v_q.answer_state IS NULL THEN
      UPDATE public.listing_questions q
         SET state = v_target, hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END, judged_at = now()
       WHERE q.id = v_q.id;
      IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
        v_strike := public.standing_apply(v_q.asker_id, 'messaging', 'question', v_q.id, v_out ->> 'code');
      ELSIF v_target = 'passed' AND v_q.state = 'pending' AND v_seller IS NOT NULL THEN
        PERFORM public.notify_emit('questions.to_answer', w.id, NULL, 'question:' || v_q.id::text,
                                   jsonb_build_object('question', v_q.id::text, 'listing', v_pub))
           FROM public.notice_people('questions.to_answer', v_seller, public.seller_shop(v_seller)) w(id);
      END IF;
    ELSE
      UPDATE public.listing_questions q
         SET answer_state = v_target, answer_hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END,
             answer_judged_at = now(), published_at = CASE WHEN v_target = 'passed' AND q.answer_public THEN now() END
       WHERE q.id = v_q.id;
      IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL AND v_seller IS NOT NULL THEN
        -- cursor-stage3-x2 (contract 9): the answer's writer, who for a shop is the member
        v_strike := public.standing_apply(coalesce(v_q.answered_by, v_seller), 'messaging', 'question', v_q.id, v_out ->> 'code');
      ELSIF v_target = 'passed' AND v_q.answer_public THEN
        PERFORM public.notify_emit('questions.published', v_q.asker_id, NULL, 'answer:' || v_q.id::text,
                                   jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
      END IF;
    END IF;
    PERFORM public.log_audit('screening.apply', 'listing_questions', v_q.id::text,
                             jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                'part', CASE WHEN v_q.state = 'pending' OR v_q.answer_state IS NULL THEN 'question' ELSE 'answer' END));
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
  -- cursor-stage3-sec1 (contract 8): an ad the first reader never read is not shown on the second's word alone
  IF v_verdict.decision IN ('pass', 'reduce') AND v_verdict.pass = 'second' AND public.screening_first_unread(p_job) THEN
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'failed');
  END IF;
  v_target := public.screening_decision_status(v_verdict.decision);
  IF v_job.appeal_id IS NOT NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    -- the refusal stands, or a severe code was found: the appeal is closed upheld with this verdict, before the ad moves (a pass is closed
    -- overturned by the state law's own move)
    PERFORM public.appeal_judged_kept(v_job.appeal_id, v_verdict.id);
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
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 5. the appeal's close
CREATE OR REPLACE FUNCTION public.screening_appeal_close_core(p_appeal uuid, p_state text, p_answer_verdict uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_a      public.screening_appeals%ROWTYPE;
  v_status text;
BEGIN
  IF p_state IS NULL OR p_state NOT IN ('upheld', 'overturned') THEN
    PERFORM public.door_refuse('badValue', 'state');
  END IF;
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal no row holds left with its ad: nothing is there to close
  IF NOT FOUND OR v_a.state <> 'open' THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  IF p_answer_verdict IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = p_answer_verdict AND v.item_kind = v_a.item_kind AND v.item_id = v_a.item_id) THEN
    PERFORM public.door_refuse('badValue', 'verdict');
  END IF;
  IF p_state = 'overturned' THEN
    IF p_answer_verdict IS NULL THEN
      PERFORM public.door_refuse('badValue', 'verdict');
    END IF;
    -- cursor-stage3-x1 (ruling 1): an overturn stands on its item shown again: the ad live, the message delivered, the question's
    -- part passed
    IF v_a.item_kind = 'message' THEN
      -- cursor-stage3-sec1 (contract 9): or granted while its sender may not write: hidden, under releasedUndelivered
      SELECT CASE WHEN m.state = 'delivered' OR (m.state = 'hidden' AND m.hidden_code = 'releasedUndelivered') THEN 'delivered' END
        INTO v_status FROM public.messages m WHERE m.id = v_a.item_id;
      IF v_status IS DISTINCT FROM 'delivered' THEN
        PERFORM public.door_refuse('staleAppeal');
      END IF;
    ELSIF v_a.item_kind = 'question' THEN
      SELECT CASE WHEN q.state = 'passed' AND (q.answer_state IS NULL OR q.answer_state = 'passed') THEN 'passed' END INTO v_status
        FROM public.listing_questions q WHERE q.id = v_a.item_id;
      IF v_status IS NULL THEN
        PERFORM public.door_refuse('staleAppeal');
      END IF;
    ELSE
      SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;
      IF v_status IS NULL OR v_status NOT IN ('active', 'reduced') THEN
        PERFORM public.door_refuse('staleAppeal');
      END IF;
    END IF;
  END IF;
  UPDATE public.screening_appeals a SET state = p_state, answer_verdict_id = p_answer_verdict WHERE a.id = p_appeal;
  IF p_state = 'overturned' THEN
    -- every overturned appeal is read afterwards (the spec): the refused verdict joins the list if it is not there
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_a.verdict_id, 'disagreement') ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) TO service_role;

-- ------------------------------------------------------------ 6. a reviewer's undo
CREATE OR REPLACE FUNCTION public.message_decision_undo(p_message uuid, p_reviewer uuid, p_note text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $undo$
DECLARE
  v_msg     public.messages%ROWTYPE;
  v_last    public.screening_verdicts%ROWTYPE;
  v_verdict uuid;
  v_appeal  uuid;
  v_to      text;
BEGIN
  -- held before anything is read, in the one order (DEC-566), so that two reviewers of one message never both decide it
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT c.listing_id FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = p_message) FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.item_kind = 'message' AND a.item_id = p_message AND a.state = 'open' FOR UPDATE;
  PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_message) FOR UPDATE;
  SELECT m.* INTO v_msg FROM public.messages m WHERE m.id = p_message AND m.state IN ('delivered', 'hidden') AND m.judged_at IS NOT NULL;
  IF NOT FOUND THEN
    RETURN 'unchanged';
  END IF;
  SELECT v.* INTO v_last FROM public.screening_verdicts v
   WHERE v.item_kind = 'message' AND v.item_id = p_message AND v.decision IS NOT NULL ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  -- a hold stops its sender when a person placed it or when it names a severe code (message_frozen's own test); a judge's doubt that names no
  -- rule is a decision like another
  IF public.screening_severe_stop('message', p_message, v_msg.country_code) THEN
    RETURN 'severe';
  END IF;
  IF v_last.pass = 'person' THEN
    RETURN 'person';
  END IF;
  IF v_msg.state = 'delivered' THEN
    -- wrongly delivered: hidden by the code the judge saw and passed over, or the one of a report with no reason named
    PERFORM public.message_person_decide(p_message, 'refuse', coalesce(
      (SELECT e ->> 'code' FROM jsonb_array_elements(v_last.codes) e JOIN public.screening_policy p ON p.code = e ->> 'code' WHERE p.kind = 'rule' LIMIT 1),
      (SELECT r.code FROM public.report_reasons r WHERE r.reason = 'other')), p_reviewer);
    -- a strike of these words that an appeal had ended stands again
    PERFORM public.standing_restore('message', p_message);
    v_to := 'hidden';
  ELSE
    v_verdict := public.message_person_decide(p_message, 'pass', NULL, p_reviewer);
    SELECT a.id INTO v_appeal FROM public.screening_appeals a WHERE a.item_kind = 'message' AND a.item_id = p_message AND a.state = 'open';
    IF FOUND THEN
      -- its close ends the strike and tells the sender, by the triggers that stand on it
      PERFORM public.screening_appeal_close_core(v_appeal, 'overturned', v_verdict);
    ELSIF v_msg.sender_id IS NOT NULL THEN
      -- a sender whose account is gone has no strike and hears nothing
      PERFORM public.standing_apply(v_msg.sender_id, 'messaging', 'message', p_message, NULL);
      PERFORM public.notify_emit('appeal.result', v_msg.sender_id, NULL, 'reverse:' || p_message::text,
                                 jsonb_build_object('appeal', p_message::text, 'level', '2', 'state', 'overturned'));
    END IF;
    -- cursor-stage3-sec1 (contract 9): the message's own state: it stays hidden while its sender may not write
    SELECT m.state INTO v_to FROM public.messages m WHERE m.id = p_message;
  END IF;
  INSERT INTO public.ai_decision_reviews (kind, item_id, agree, note, reviewer_id, home_country_code)
  VALUES ('message', p_message, false, p_note, p_reviewer, v_msg.country_code)
  ON CONFLICT (kind, item_id) DO UPDATE SET agree = false, note = EXCLUDED.note, reviewer_id = EXCLUDED.reviewer_id;
  RETURN v_to;
END
$undo$;
REVOKE ALL ON FUNCTION public.message_decision_undo(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_decision_undo(uuid, uuid, text) TO service_role;
CREATE OR REPLACE FUNCTION public.appeal_decision_undo(p_appeal uuid, p_reviewer uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_a      public.screening_appeals%ROWTYPE;
  v_code   text;
  v_done   boolean := true;
  v_status text;
BEGIN
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal AND a.level = 1 AND a.state <> 'open';
  IF NOT FOUND THEN
    RETURN 'unchanged';
  END IF;
  -- the rows in the one order every holder takes them (DEC-566): the ad, then its appeals
  PERFORM 1 FROM public.listings l
    WHERE l.id = CASE v_a.item_kind WHEN 'listing' THEN v_a.item_id
                   WHEN 'question' THEN (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_a.item_id)
                   ELSE (SELECT c.listing_id FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = v_a.item_id) END FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.verdict_id = v_a.verdict_id ORDER BY a.level FOR UPDATE;
  IF public.screening_severe_stop(v_a.item_kind, v_a.item_id, v_a.home_country_code) THEN
    RETURN 'severe';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.verdict_id = v_a.verdict_id AND a.level = 2 AND a.state <> 'open')
     OR coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v WHERE v.item_kind = v_a.item_kind AND v.item_id = v_a.item_id AND v.decision IS NOT NULL
                   ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false) THEN
    RETURN 'person';
  END IF;
  -- the ad or the question has other words now than the ones the appeal was about: its answer says nothing of them (a message's words never change)
  IF v_a.item_kind <> 'message'
     AND (SELECT v.fingerprint FROM public.screening_verdicts v WHERE v.id = v_a.verdict_id) IS DISTINCT FROM public.screening_fingerprint(v_a.item_kind, v_a.item_id) THEN
    RETURN 'unchanged';
  END IF;
  SELECT l.status INTO v_status FROM public.listings l WHERE v_a.item_kind = 'listing' AND l.id = v_a.item_id;

  IF v_a.state = 'upheld' THEN
    -- wrongly kept: the second level, opened if it was not, is granted; its own triggers end the strike and tell the person
    IF NOT public.screening_item_refused(v_a.item_kind, v_a.item_id) THEN
      RETURN 'unchanged';
    END IF;
    IF v_a.item_kind = 'listing' AND NOT (SELECT s.allowed FROM public.has_permission_scoped(p_reviewer, 'screening', 'decide', v_a.home_country_code, 'match') s) THEN
      PERFORM public.door_refuse('permissionDenied');
    END IF;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    VALUES (v_a.item_kind, v_a.item_id, v_a.listing_id, v_a.verdict_id, v_a.appellant_id, v_a.home_country_code, v_a.sentence, 2)
    ON CONFLICT (verdict_id, level) DO NOTHING;
    IF v_a.item_kind = 'listing' THEN
      PERFORM public.transition_listing_core(v_a.item_id, 'active');
    ELSE
      PERFORM public.appeal_person_apply((SELECT a.id FROM public.screening_appeals a WHERE a.verdict_id = v_a.verdict_id AND a.level = 2), 'overturned', p_reviewer);
    END IF;
    RETURN 'granted';
  END IF;

  -- wrongly granted: refused again by the rule it was struck for, else the one its refusal named, and its strike put back
  v_code := coalesce(
    (SELECT s.code FROM public.standing_strikes s WHERE s.item_kind = v_a.item_kind AND s.item_id = v_a.item_id),
    (SELECT e ->> 'code' FROM public.screening_verdicts v, jsonb_array_elements(v.codes) e JOIN public.screening_policy p ON p.code = e ->> 'code'
      WHERE v.id = v_a.verdict_id AND p.kind = 'rule' LIMIT 1),
    (SELECT r.code FROM public.report_reasons r WHERE r.reason = 'other'));
  IF v_a.item_kind = 'listing' THEN
    IF v_status IS NULL OR v_status NOT IN ('active', 'reduced') THEN
      RETURN 'unchanged';
    END IF;
    IF NOT (SELECT s.allowed FROM public.has_permission_scoped(p_reviewer, 'listings', 'review', v_a.home_country_code, 'match') s) THEN
      PERFORM public.door_refuse('permissionDenied');
    END IF;
    -- by the state law's own two moves; the person's verdict and the seller's notice are written there
    PERFORM public.transition_listing_core(v_a.item_id, 'screening');
    PERFORM public.transition_listing_core(v_a.item_id, 'rejected');
  ELSIF v_a.item_kind = 'message' THEN
    -- cursor-stage3-sec1 (contract 9): a grant whose release the gate stopped is undone too: the rule hides the message again
    IF NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = v_a.item_id
                    AND (m.state = 'delivered' OR (m.state = 'hidden' AND m.hidden_code = 'releasedUndelivered'))) THEN
      RETURN 'unchanged';
    END IF;
    PERFORM public.message_person_decide(v_a.item_id, 'refuse', v_code, p_reviewer);
  ELSE
    v_done := public.question_person_hide(v_a.item_id, v_code, p_reviewer);
  END IF;
  IF NOT v_done THEN
    RETURN 'unchanged';
  END IF;
  PERFORM public.standing_restore(v_a.item_kind, v_a.item_id);
  RETURN 'refused';
END
$body$;
REVOKE ALL ON FUNCTION public.appeal_decision_undo(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appeal_decision_undo(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 7. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_apply(uuid,uuid)'))
     IS DISTINCT FROM '6f0232e8f4906d8050dc8a81f0ebdce3' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the new body is not the one written: screening_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)'))
     IS DISTINCT FROM '739a17bcc6fc821c137ab7c5540f8a60' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the new body is not the one written: screening_appeal_close_core';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_decision_undo(uuid,uuid,text)'))
     IS DISTINCT FROM 'cb5896308c4f9820fcd4d07ef2f7e8b8' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the new body is not the one written: message_decision_undo';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.appeal_decision_undo(uuid,uuid)'))
     IS DISTINCT FROM 'aa9ded2e233362b0a430f48c1f521947' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the new body is not the one written: appeal_decision_undo';
  END IF;
  IF has_function_privilege('authenticated', 'public.message_release_refusal(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5: the release reader is open to a browser role';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ 8. proofs (scratch rows only, under a sentinel rollback)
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
  v_conv   uuid;
  v_msgs   uuid[] := ARRAY[]::uuid[];
  v_i      integer;
  v_ap     uuid;
  v_ap1    uuid;
  v_vid    uuid;
  v_n      bigint;
  v_case   record;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof: the scratch market has no anchor'; END IF;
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
    -- seven messages of the buyer, each with its job
    FOR v_i IN 1 .. 7 LOOP
      v_ans := public.message_store(v_b, CASE WHEN v_conv IS NULL THEN v_pub END, v_conv, gen_random_uuid(), 'Scratch words ' || v_i);
      v_conv := (v_ans ->> 'conversation')::uuid;
      v_msgs := v_msgs || (v_ans ->> 'message')::uuid;
      IF v_i = 1 THEN
        UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now()
         WHERE id = v_msgs[1] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
        INSERT INTO public.conversation_parties (conversation_id, user_id, role, last_seen_seq, marks_from, country_code)
        VALUES (v_conv, v_a, 'seller', 0, 0, v_code) ON CONFLICT DO NOTHING;
      END IF;
    END LOOP;
    IF cardinality(v_msgs) <> 7 OR array_position(v_msgs, NULL) IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (messages): %', v_ans; END IF;
    -- (a) contract 8: (unusable, pass) held on the failed list; (unusable, refuse) hidden; (timeout, pass) delivered
    FOR v_case IN SELECT * FROM (VALUES (2, 'unusableAnswer', 'pass', '[]'), (3, 'unusableAnswer', 'refuse', '[{"code": "spam", "box": "description", "evidence": ""}]'),
                                        (4, 'timeout', 'pass', '[]')) x (n, failure, decision, codes) LOOP
      v_tok := gen_random_uuid();
      UPDATE public.screening_jobs SET state = 'claimed', stage = 'apply', forced_second = true, last_failure = v_case.failure,
             fingerprint = public.screening_fingerprint('message', v_msgs[v_case.n]), claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '1 minute'
       WHERE item_kind = 'message' AND item_id = v_msgs[v_case.n] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%')
      RETURNING id INTO v_job;
      INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, decision, codes, rules_version)
      VALUES ('message', v_msgs[v_case.n], v_job, 'second', public.screening_fingerprint('message', v_msgs[v_case.n]), v_case.decision, v_case.codes::jsonb, 'e2e-mig');
      v_ans := public.screening_apply(v_job, v_tok);
      v_got := coalesce(v_got || ' ', '') || coalesce(v_ans ->> 'reason', v_ans ->> 'state') || '/'
               || (SELECT m.state || '/' || j.state FROM public.messages m, public.screening_jobs j WHERE m.id = v_msgs[v_case.n] AND j.id = v_job);
    END LOOP;
    IF v_got IS DISTINCT FROM 'failed/pending/failed hidden/hidden/done delivered/delivered/done' THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (first unread): %', v_got;
    END IF;
    -- (b) contract 6: a published pair judged again and refused leaves the visitor's read, with a hide's strike for the answer's writer
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, answer, answer_state, answer_public, answered_at,
                                          answer_judged_at, published_at, country_code)
    VALUES (v_q, v_ad, v_b, 'Scratch question', 'passed', now(), 'Scratch answer', 'passed', true, now(), now(), now(), v_code);
    v_got := jsonb_array_length(public.listing_questions(v_pub, NULL, NULL, 10) -> 'rows')::text;
    v_job := public.screening_enqueue('question', v_q);
    v_tok := gen_random_uuid();
    UPDATE public.screening_jobs SET state = 'claimed', stage = 'apply', fingerprint = public.screening_fingerprint('question', v_q),
           claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '1 minute'
     WHERE id = v_job AND item_id = v_q AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('question', v_q, v_job, 'second', public.screening_fingerprint('question', v_q), 'refuse', '[{"code": "spam", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    v_ans := public.screening_apply(v_job, v_tok);
    v_got := v_got || ' ' || coalesce(v_ans ->> 'state', v_ans ->> 'reason', 'refused') || ' ' || jsonb_array_length(public.listing_questions(v_pub, NULL, NULL, 10) -> 'rows');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.person_id = v_a AND s.item_kind = 'question' AND s.item_id = v_q);
    IF v_got IS DISTINCT FROM '1 hidden 0 1' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (published pair): %', v_got; END IF;
    -- (c) a privately answered question, passed, is hidden by a later refusal and keeps its answer's time
    v_i := 0;
    v_q := gen_random_uuid();
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, answer_public, answered_at, country_code)
    VALUES (v_q, v_ad, v_m, 'Scratch private question', 'passed', now(), false, now(), v_code);
    v_job := public.screening_enqueue('question', v_q);
    v_tok := gen_random_uuid();
    UPDATE public.screening_jobs SET state = 'claimed', stage = 'apply', fingerprint = public.screening_fingerprint('question', v_q),
           claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '1 minute'
     WHERE id = v_job AND item_id = v_q AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('question', v_q, v_job, 'second', public.screening_fingerprint('question', v_q), 'refuse', '[{"code": "spam", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    PERFORM public.screening_apply(v_job, v_tok);
    v_got := (SELECT q.state || ' ' || (q.answered_at IS NOT NULL)::text FROM public.listing_questions q WHERE q.id = v_q);
    IF v_got IS DISTINCT FROM 'hidden true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (private answer): %', v_got; END IF;
    -- (d) contract 9, messages paused: each road that would deliver a hidden message keeps it hidden under releasedUndelivered
    FOR v_i IN 5 .. 7 LOOP
      UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = 'spam', judged_at = now()
       WHERE id = v_msgs[v_i] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
      VALUES ('message', v_msgs[v_i], 'second', public.screening_fingerprint('message', v_msgs[v_i]), 'refuse', '[{"code": "spam", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
      PERFORM public.standing_apply(v_b, 'messaging', 'message', v_msgs[v_i], 'spam');
    END LOOP;
    UPDATE public.pause_switches SET paused = true
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    SELECT count(*) INTO v_n FROM public.notices n WHERE n.user_id = v_a;
    -- road 1: the appeal judge
    SELECT v.id INTO v_vid FROM public.screening_verdicts v WHERE v.item_kind = 'message' AND v.item_id = v_msgs[5] AND v.decision = 'refuse';
    INSERT INTO public.screening_appeals (item_kind, item_id, verdict_id, appellant_id, home_country_code, sentence, level)
    VALUES ('message', v_msgs[5], v_vid, v_b, v_code, 'Please read it again', 1) RETURNING id INTO v_ap;
    v_job := public.screening_enqueue('message', v_msgs[5], v_ap);
    v_tok := gen_random_uuid();
    UPDATE public.screening_jobs SET state = 'claimed', stage = 'apply', fingerprint = public.screening_fingerprint('message', v_msgs[5]),
           claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '1 minute'
     WHERE id = v_job AND item_id = v_msgs[5] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('message', v_msgs[5], v_job, 'appeal', public.screening_fingerprint('message', v_msgs[5]), 'pass', '[]'::jsonb, 'e2e-mig', clock_timestamp());
    PERFORM public.screening_apply(v_job, v_tok);
    v_ap1 := v_ap;
    v_got := (SELECT m.state || '/' || m.hidden_code FROM public.messages m WHERE m.id = v_msgs[5])
             || ' ' || (SELECT a.state FROM public.screening_appeals a WHERE a.id = v_ap)
             || ' ' || (SELECT (s.overturned_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_msgs[5]);
    -- road 2: a person's decision on the appeal
    SELECT v.id INTO v_vid FROM public.screening_verdicts v WHERE v.item_kind = 'message' AND v.item_id = v_msgs[6] AND v.decision = 'refuse';
    INSERT INTO public.screening_appeals (item_kind, item_id, verdict_id, appellant_id, home_country_code, sentence, level)
    VALUES ('message', v_msgs[6], v_vid, v_b, v_code, 'Please read it again', 2) RETURNING id INTO v_ap;
    PERFORM public.appeal_person_apply(v_ap, 'overturned', v_s);
    v_got := v_got || ' ' || (SELECT m.state || '/' || m.hidden_code FROM public.messages m WHERE m.id = v_msgs[6])
             || ' ' || (SELECT a.state FROM public.screening_appeals a WHERE a.id = v_ap)
             || ' ' || (SELECT (s.overturned_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_msgs[6]);
    -- road 3: a person's decision on the message
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || public.message_decision_undo(v_msgs[7], v_s, 'The proof releases it');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT m.hidden_code FROM public.messages m WHERE m.id = v_msgs[7])
             || ' ' || (SELECT (s.overturned_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_msgs[7]);
    v_got := v_got || ' ' || ((SELECT count(*) FROM public.notices n WHERE n.user_id = v_a) - v_n)::text;
    v_got := v_got || ' ' || (EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_b AND n.event = 'appeal.result'))::text;
    IF v_got IS DISTINCT FROM 'hidden/releasedUndelivered overturned true hidden/releasedUndelivered overturned true hidden releasedUndelivered true 0 true' THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (release refused): %', v_got;
    END IF;
    -- (e) with nothing against it, the same road delivers
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    PERFORM public.message_person_decide(v_msgs[3], 'pass', NULL, v_s);
    v_got := (SELECT m.state || ' ' || coalesce(m.hidden_code, 'none') FROM public.messages m WHERE m.id = v_msgs[3]);
    IF v_got IS DISTINCT FROM 'delivered none' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (release): %', v_got; END IF;
    -- the AI's grant that delivered nothing is undone: the rule hides the message again and its strike stands
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := public.appeal_decision_undo(v_ap1, v_s);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT m.state || '/' || m.hidden_code FROM public.messages m WHERE m.id = v_msgs[5])
             || ' ' || (SELECT (s.overturned_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_msgs[5]);
    IF v_got IS DISTINCT FROM 'refused hidden/spam true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof (undelivered grant undone): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 5 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231130400') ON CONFLICT DO NOTHING;
