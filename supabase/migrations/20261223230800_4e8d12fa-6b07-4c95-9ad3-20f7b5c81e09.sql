-- e2e-areas: messages, admin-safety, admin-roles
-- cursor-stage3-x2 file 9 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 6, THE READING DOOR AND THE DECISIONS ON MESSAGES (DEC-684, DEC-690): conversations listed with no word, opened
--   by one door after a reason, with its log; ended and unblocked by staff; the AI's decisions on messages listed, and a
--   wrong hide undone by the writer that made it, through one core for a person's decision.
-- Chained after the mark 20261224030700; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224030700') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 9: the mark 20261224030700 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224030800') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 9: a mark at or past 20261224030800 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_gate(text,uuid,text)'::regprocedure)
     IS DISTINCT FROM '01e754d4f12232aac855afc2b6e28da4' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 9: the live screening_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_person_verdict(text,uuid,text,uuid)'::regprocedure)
     IS DISTINCT FROM '9d45b9801f699938153ba7182b159b98' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 9: the live screening_person_verdict is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '5ef98911aa89dca941e4532c6dccd179' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 9: the live screening_apply is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the openings log, the reviews of the AI's decisions, the reasons of a report
CREATE TABLE public.conversation_openings (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- the conversation's number alone: the log outlives a conversation deleted with its people
  conversation_id   uuid NOT NULL,
  staff_id          uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  case_id           uuid NULL REFERENCES public.staff_cases (id) ON DELETE SET NULL,
  reason            text NOT NULL CHECK (char_length(reason) BETWEEN 10 AND 280),
  home_country_code character(2) NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.conversation_openings IS
  'cursor-stage3-x2 (DEC-684): every time a member of the staff opened a conversation''s text: who, which, why, for which case, when. Written by admin_conversation_open before it answers. Service role only.';
CREATE INDEX conversation_openings_conversation_idx ON public.conversation_openings (conversation_id, created_at DESC);
CREATE INDEX conversation_openings_staff_idx ON public.conversation_openings (staff_id, created_at DESC);
CREATE INDEX conversation_openings_case_idx ON public.conversation_openings (case_id);
CREATE INDEX conversation_openings_created_idx ON public.conversation_openings (created_at DESC);
REVOKE ALL ON public.conversation_openings FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.conversation_openings TO service_role;
ALTER TABLE public.conversation_openings ENABLE ROW LEVEL SECURITY;
CREATE POLICY conversation_openings_deny_select ON public.conversation_openings FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY conversation_openings_deny_insert ON public.conversation_openings FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY conversation_openings_deny_update ON public.conversation_openings FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY conversation_openings_deny_delete ON public.conversation_openings FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER conversation_openings_updated_at BEFORE UPDATE ON public.conversation_openings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- an appeal that goes to a person by itself is due, as a standing case is; one the person asked for has no time of its own
ALTER TABLE public.screening_appeals ADD COLUMN due_at timestamptz NULL;
COMMENT ON COLUMN public.screening_appeals.due_at IS
  'cursor-stage3-x2 (INC-1724): when a person''s decision is due on an appeal that reached them by itself; null for every other.';

CREATE TABLE public.ai_decision_reviews (
  kind              text NOT NULL CHECK (kind ~ '^[a-z][a-z_]{1,31}$'),
  item_id           uuid NOT NULL,
  agree             boolean NOT NULL,
  note              text NULL CHECK (char_length(note) BETWEEN 1 AND 280),
  reviewer_id       uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, item_id)
);
COMMENT ON TABLE public.ai_decision_reviews IS
  'cursor-stage3-x2 (DEC-684, DEC-725): a person''s review of a decision made with no person: which kind, which item, whether they agree, and why. Service role only.';
CREATE INDEX ai_decision_reviews_reviewer_idx ON public.ai_decision_reviews (reviewer_id);
REVOKE ALL ON public.ai_decision_reviews FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_decision_reviews TO service_role;
ALTER TABLE public.ai_decision_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY ai_decision_reviews_deny_select ON public.ai_decision_reviews FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY ai_decision_reviews_deny_insert ON public.ai_decision_reviews FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY ai_decision_reviews_deny_update ON public.ai_decision_reviews FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY ai_decision_reviews_deny_delete ON public.ai_decision_reviews FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER ai_decision_reviews_updated_at BEFORE UPDATE ON public.ai_decision_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.report_reasons (
  reason     text PRIMARY KEY CHECK (reason ~ '^[a-z][a-z_]{1,31}$'),
  -- the policy code a message is hidden by when a person confirms the report and no judge named one
  code       text NULL REFERENCES public.screening_policy (code) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.report_reasons IS
  'cursor-stage3-x2 (contract 11): the reasons a message is reported for, each with the policy code its confirmed hide carries; none for minor, which hides nothing. Service role only.';
CREATE INDEX report_reasons_code_idx ON public.report_reasons (code);
REVOKE ALL ON public.report_reasons FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.report_reasons TO service_role;
ALTER TABLE public.report_reasons ENABLE ROW LEVEL SECURITY;
CREATE POLICY report_reasons_deny_select ON public.report_reasons FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY report_reasons_deny_insert ON public.report_reasons FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY report_reasons_deny_update ON public.report_reasons FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY report_reasons_deny_delete ON public.report_reasons FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER report_reasons_updated_at BEFORE UPDATE ON public.report_reasons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.report_reasons (reason, code) VALUES
  ('scam', 'scam'), ('harassment', 'hate_harassment'), ('spam', 'deceptive'), ('other', 'deceptive'), ('minor', NULL);

-- the decisions list reads the judged messages newest first
CREATE INDEX messages_judged_idx ON public.messages (judged_at DESC, id DESC) WHERE judged_at IS NOT NULL;

-- ------------------------------------------------------------ 2. a person's decision on a message goes the judge's own road
DROP FUNCTION public.screening_person_verdict(text, uuid, text, uuid);
CREATE OR REPLACE FUNCTION public.screening_person_verdict(p_kind text, p_item uuid, p_decision text, p_reviewer uuid, p_codes jsonb DEFAULT '[]'::jsonb)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_fp  text;
  v_job uuid;
  v_id  uuid;
BEGIN
  -- cursor-stage3-b2: a person decides a message as an ad (a message's verdict names no ad); cursor-stage3-x1: a question too
  IF p_kind IS NULL OR p_kind NOT IN ('listing', 'message', 'question') THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('pass', 'reduce', 'refuse', 'hold') THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;
  v_fp := public.screening_fingerprint(p_kind, p_item);
  IF v_fp IS NULL THEN
    PERFORM public.door_refuse('badValue', 'item');
  END IF;
  SELECT j.id INTO v_job FROM public.screening_jobs j
   WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state IN ('queued', 'claimed') FOR UPDATE;
  INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, decision, codes, rules_version, reviewer, created_at)
  VALUES (p_kind, p_item, CASE WHEN p_kind = 'listing' THEN p_item END, v_job, 'person', v_fp, p_decision, coalesce(p_codes, '[]'::jsonb), 'person', p_reviewer, clock_timestamp())
  RETURNING id INTO v_id;
  IF v_job IS NOT NULL THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE j.id = v_job;
  END IF;
  RETURN v_id;
END
$function$;;
COMMENT ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid, jsonb) IS
  'Cursor stage 2 A1: a person decided this content; the verdict is written for its fingerprint and the item''s open job closes superseded. A helper of the cores that carry a person''s decision. cursor-stage3-x2: with the codes the decision names, if any.';
REVOKE ALL ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid, jsonb) TO service_role;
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
    SELECT CASE WHEN q.state = 'passed' THEN q.answer_state ELSE q.state END INTO v_from FROM public.listing_questions q WHERE q.id = p_item;
    IF v_fp IS NULL OR v_from IS NULL THEN
      PERFORM public.door_refuse('badValue', 'item');
    END IF;
    IF NOT ((v_from = 'pending' AND p_new_status IN ('passed', 'hidden'))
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
$function$;;
CREATE FUNCTION public.screening_item_refused(p_kind text, p_item uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $refused$
  SELECT CASE p_kind
    WHEN 'listing' THEN EXISTS (SELECT 1 FROM public.listings l WHERE l.id = p_item AND l.status = 'rejected')
    WHEN 'message' THEN EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item AND m.state = 'hidden')
    -- the question itself, or the seller's answer to it
    WHEN 'question' THEN EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = p_item AND (q.state = 'hidden' OR (q.state = 'passed' AND q.answer_state = 'hidden')))
    ELSE false END
$refused$;
COMMENT ON FUNCTION public.screening_item_refused(text, uuid) IS
  'cursor-stage3-x2 (INC-1724): whether an ad is rejected, a message hidden, or a question''s waiting part hidden, now.';
REVOKE ALL ON FUNCTION public.screening_item_refused(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_item_refused(text, uuid) TO service_role;

CREATE FUNCTION public.appeal_judged_kept(p_appeal uuid, p_verdict uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $kept$
DECLARE
  v_next public.screening_appeals%ROWTYPE;
BEGIN
  -- kept by the appeal judge, and its strike limits the person now: the second level opens by itself, written first so that the first one's
  -- notice says a person will decide. A strike with no live limit keeps the one ask that exists (appeal_to_person). The caller holds the ad
  -- and the appeal
  INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, due_at)
  SELECT a.item_kind, a.item_id, a.listing_id, a.verdict_id, a.appellant_id, a.home_country_code, a.sentence, 2,
         now() + make_interval(days => public.screening_dial('standing_person_days', a.home_country_code)::integer)
    FROM public.screening_appeals a
   WHERE a.id = p_appeal AND a.level = 1 AND a.state = 'open'
     AND EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = p_verdict AND v.pass = 'appeal' AND v.decision = 'refuse')
     AND EXISTS (SELECT 1 FROM public.standing_strikes s JOIN public.standing_limits lm ON lm.strike_id = s.id
                  WHERE s.item_kind = a.item_kind AND s.item_id = a.item_id AND s.person_id = a.appellant_id
                    AND s.overturned_at IS NULL AND NOT s.severe AND lm.ended_at IS NULL AND lm.ends_at > now())
     AND public.screening_item_refused(a.item_kind, a.item_id)
  ON CONFLICT (verdict_id, level) DO NOTHING RETURNING * INTO v_next;
  IF v_next.id IS NOT NULL THEN
    PERFORM public.notify_emit('staff.standing_case', NULL, v_next.home_country_code, 'appeal:' || v_next.id::text, jsonb_build_object('appeal', v_next.id::text));
  END IF;
  PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', p_verdict);
END
$kept$;
COMMENT ON FUNCTION public.appeal_judged_kept(uuid, uuid) IS
  'cursor-stage3-x2 (INC-1724): the appeal judge keeps an appeal: its close, and with a live limit the person''s own level opened by itself, for an ad, a message and a question.';
REVOKE ALL ON FUNCTION public.appeal_judged_kept(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appeal_judged_kept(uuid, uuid) TO service_role;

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
      -- cursor-stage3-x2 (INC-1724): or a person's own decision on it (appeal_person_apply)
      IF v_verdict.pass IS DISTINCT FROM 'person' AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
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
$function$;;
CREATE FUNCTION public.message_person_decide(p_message uuid, p_decision text, p_code text, p_reviewer uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $decide$
DECLARE
  v_verdict uuid;
  v_job     uuid;
  v_claim   uuid := gen_random_uuid();
BEGIN
  -- the rows in the one order every holder takes them (DEC-566), as screening_apply does: the ad's the message is about, its open
  -- appeal's, the conversation's, and only then the job's, which the verdict closes
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT c.listing_id FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = p_message) FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.item_kind = 'message' AND a.item_id = p_message AND a.state = 'open' FOR UPDATE;
  PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_message) FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  v_verdict := public.screening_person_verdict('message', p_message, p_decision, p_reviewer,
    CASE WHEN p_code IS NULL THEN '[]'::jsonb ELSE jsonb_build_array(jsonb_build_object('code', p_code, 'box', 'description', 'evidence', '')) END);
  INSERT INTO public.screening_jobs (item_kind, item_id, state, stage, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
  VALUES ('message', p_message, 'claimed', 'apply', public.screening_fingerprint('message', p_message), now(), now() + interval '1 minute', now(), v_claim)
  RETURNING id INTO v_job;
  -- the message's state, its strike and its receiver's notice are written there, as for a judge's decision
  PERFORM public.screening_apply(v_job, v_claim);
  RETURN v_verdict;
END
$decide$;
COMMENT ON FUNCTION public.message_person_decide(uuid, text, text, uuid) IS
  'cursor-stage3-x2 (contracts 6, 11): a person''s decision on a message, applied by screening_apply as a judge''s is: pass delivers it, refuse with a code hides it and gives its writer the strike. Answers the verdict.';
REVOKE ALL ON FUNCTION public.message_person_decide(uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_person_decide(uuid, text, text, uuid) TO service_role;

CREATE FUNCTION public.screening_severe_stop(p_kind text, p_item uuid, p_country character)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $severe$
  SELECT EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.item_kind = p_kind AND s.item_id = p_item AND s.severe)
      OR coalesce((SELECT n.decision = 'hold' AND (n.pass = 'person' OR EXISTS (
             SELECT 1 FROM public.screening_policy p
              WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = p_country)
                AND EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c
                             WHERE (e.id = n.id OR (e.job_id = n.job_id AND e.fingerprint = n.fingerprint)) AND c ->> 'code' = p.code)))
           FROM (SELECT v.* FROM public.screening_verdicts v WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.decision IS NOT NULL
                  ORDER BY v.created_at DESC, v.id DESC LIMIT 1) n), false)
$severe$;
COMMENT ON FUNCTION public.screening_severe_stop(text, uuid, character) IS
  'cursor-stage3-x2 (contracts 6, 11): whether an item stands on a severe stop, by a severe strike or by a newest decision that holds it for a severe code or by a person''s hand (message_frozen''s own test).';
REVOKE ALL ON FUNCTION public.screening_severe_stop(text, uuid, character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_severe_stop(text, uuid, character) TO service_role;

CREATE FUNCTION public.standing_restore(p_kind text, p_item uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $restore$
DECLARE
  v_strike public.standing_strikes%ROWTYPE;
BEGIN
  UPDATE public.standing_strikes s SET overturned_at = NULL WHERE s.item_kind = p_kind AND s.item_id = p_item AND s.overturned_at IS NOT NULL RETURNING * INTO v_strike;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  UPDATE public.standing_limits lm SET ended_at = NULL WHERE lm.strike_id = v_strike.id;
  PERFORM public.notify_emit('standing.strike', v_strike.person_id, NULL, 'strike-back:' || v_strike.id::text, jsonb_build_object('kind', v_strike.track, 'level', v_strike.step::text));
  RETURN true;
END
$restore$;
COMMENT ON FUNCTION public.standing_restore(text, uuid) IS
  'cursor-stage3-x2 (contract 11): puts back a strike, with what is left of its limit, that was overturned, when a person refuses its words again.';
REVOKE ALL ON FUNCTION public.standing_restore(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_restore(text, uuid) TO service_role;

CREATE FUNCTION public.message_decision_undo(p_message uuid, p_reviewer uuid, p_note text)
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
    v_to := 'delivered';
  END IF;
  INSERT INTO public.ai_decision_reviews (kind, item_id, agree, note, reviewer_id, home_country_code)
  VALUES ('message', p_message, false, p_note, p_reviewer, v_msg.country_code)
  ON CONFLICT (kind, item_id) DO UPDATE SET agree = false, note = EXCLUDED.note, reviewer_id = EXCLUDED.reviewer_id;
  RETURN v_to;
END
$undo$;
COMMENT ON FUNCTION public.message_decision_undo(uuid, uuid, text) IS
  'cursor-stage3-x2 (contracts 6, 11): undoes the AI''s decision on a message a person disagrees with, through the writer that made it; a severe one and a person''s own stay.';
REVOKE ALL ON FUNCTION public.message_decision_undo(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_decision_undo(uuid, uuid, text) TO service_role;

CREATE FUNCTION public.staff_reason(p_text text)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $reason$
DECLARE
  v_text text := public.case_text(p_text, 280, true);
BEGIN
  IF v_text IS NULL OR char_length(v_text) < 10 THEN PERFORM public.door_refuse('reasonRequired'); END IF;
  RETURN v_text;
END
$reason$;
COMMENT ON FUNCTION public.staff_reason(text) IS
  'cursor-stage3-x2 (contracts 6, 11): the reason a staff member must give, 10 to 280 characters, trimmed; refused reasonRequired otherwise.';
REVOKE ALL ON FUNCTION public.staff_reason(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_reason(text) TO service_role;


-- ------------------------------------------------------------ 3. the conversations: a list with no text, the one door that answers it, and its log
CREATE FUNCTION public.admin_conversations(p_person uuid DEFAULT NULL, p_listing text DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                           p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx     public.door_ctx;
  v_listing uuid;
  v_out     jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'conversations', 'view', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_listing IS NOT NULL THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing;
    IF NOT FOUND THEN RETURN jsonb_build_object('rows', '[]'::jsonb, 'more', false); END IF;
  END IF;
  WITH page AS (
    SELECT c.*, coalesce(c.last_message_at, c.created_at) AS at,
           row_number() OVER (ORDER BY coalesce(c.last_message_at, c.created_at) DESC, c.id DESC) AS rn
      FROM public.conversations c
     WHERE (v_ctx.countries IS NULL OR c.country_code = ANY (v_ctx.countries))
       AND (v_listing IS NULL OR c.listing_id = v_listing)
       -- a person's: on either side, or as a member of the seller's shop
       AND (p_person IS NULL OR EXISTS (SELECT 1 FROM public.conversation_parties p WHERE p.conversation_id = c.id AND p.user_id = p_person))
       AND (p_before IS NULL OR (coalesce(c.last_message_at, c.created_at), c.id) < (p_before, p_before_id))
     ORDER BY coalesce(c.last_message_at, c.created_at) DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'buyer', g.buyer_id, 'buyer_name', public.seller_public_alias(g.buyer_id),
             'seller', g.seller_id, 'seller_name', public.seller_public_alias(g.seller_id),
             'listing', l.public_id, 'title', l.title, 'country', g.country_code, 'at', g.created_at, 'last_message_at', g.last_message_at,
             'messages', (SELECT count(*) FROM public.messages m WHERE m.conversation_id = g.id),
             'hidden', (SELECT count(*) FROM public.messages m WHERE m.conversation_id = g.id AND m.state = 'hidden'),
             'ended', EXISTS (SELECT 1 FROM public.conversation_parties e WHERE e.conversation_id = g.id AND e.ended_at IS NOT NULL),
             'block', (SELECT b.id FROM public.conversation_blocks b WHERE b.conversation_id = g.id AND b.lifted_at IS NULL ORDER BY b.created_at LIMIT 1)) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g JOIN public.listings l ON l.id = g.listing_id;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_conversations(uuid, text, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 6): conversations in the caller''s countries, by person or ad, newest first: who, which ad, counts, times, ended, blocked. Never a word of one.';
REVOKE ALL ON FUNCTION public.admin_conversations(uuid, text, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversations(uuid, text, timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_conversation_open(p_conversation uuid, p_reason text, p_case uuid DEFAULT NULL, p_after bigint DEFAULT 0, p_limit integer DEFAULT 50)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $open$
DECLARE
  v_ctx    public.door_ctx;
  v_conv   public.conversations%ROWTYPE;
  v_reason text;
  v_rows   jsonb;
  v_more   boolean;
BEGIN
  SELECT c.* INTO v_conv FROM public.conversations c WHERE c.id = p_conversation;
  v_ctx := public.door_context('staff', 'conversations', 'read', 'staff_moderation', v_conv.country_code, 'match');
  IF v_conv.id IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  v_reason := public.staff_reason(p_reason);
  IF p_after IS NULL OR p_after < 0 OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 100 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a case named is one about this conversation or a person in it
  IF p_case IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM public.staff_cases s WHERE s.id = p_case
          AND (s.conversation_id = v_conv.id
               OR EXISTS (SELECT 1 FROM public.conversation_parties p WHERE p.conversation_id = v_conv.id AND p.user_id = s.person_id))) THEN
    PERFORM public.door_refuse('badValue', 'case');
  END IF;
  -- written before a word is read, in the same transaction as the answer: no text leaves without its row
  INSERT INTO public.conversation_openings (conversation_id, staff_id, case_id, reason, home_country_code)
  VALUES (v_conv.id, v_ctx.uid, p_case, v_reason, v_conv.country_code);
  PERFORM public.log_audit('conversation.open', 'conversations', v_conv.id::text, jsonb_build_object('reason', v_reason, 'case', p_case, 'after', p_after));
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'seq', m.seq, 'id', m.id, 'side', CASE WHEN m.sender_id = v_conv.buyer_id THEN 'buyer' ELSE 'seller' END,
           'author', m.sender_id, 'author_name', public.seller_public_alias(m.sender_id), 'kind', m.author_kind, 'text', m.body,
           'state', m.state, 'hidden', m.state = 'hidden', 'code', m.hidden_code, 'warn', m.warn, 'at', m.created_at, 'delivered_at', m.delivered_at)
           ORDER BY m.seq) FILTER (WHERE m.rn <= p_limit), '[]'::jsonb), coalesce(bool_or(m.rn > p_limit), false)
    INTO v_rows, v_more
    FROM (SELECT x.*, row_number() OVER (ORDER BY x.seq) AS rn FROM public.messages x
           WHERE x.conversation_id = v_conv.id AND x.seq > p_after ORDER BY x.seq LIMIT p_limit + 1) m;
  RETURN jsonb_build_object('ok', true, 'messages', v_rows, 'more', v_more,
    'head', (SELECT jsonb_build_object('listing', l.public_id, 'title', l.title, 'buyer', v_conv.buyer_id, 'buyer_name', public.seller_public_alias(v_conv.buyer_id),
                                       'seller', v_conv.seller_id, 'seller_name', public.seller_public_alias(v_conv.seller_id))
               FROM public.listings l WHERE l.id = v_conv.listing_id));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_conversation_open', 'staff_moderation', SQLERRM);
END
$open$;
COMMENT ON FUNCTION public.admin_conversation_open(uuid, text, uuid, bigint, integer) IS
  'cursor-stage3-x2 (DEC-684, CF-MSG-14): the one door through which a staff member reads a conversation''s words, hidden ones marked: a reason first, its log row and audit row before the text, and nothing marked seen.';
REVOKE ALL ON FUNCTION public.admin_conversation_open(uuid, text, uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversation_open(uuid, text, uuid, bigint, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_conversation_openings(p_conversation uuid DEFAULT NULL, p_staff uuid DEFAULT NULL, p_before timestamptz DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $log$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'audit_logs', 'view', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT o.*, row_number() OVER (ORDER BY o.created_at DESC, o.id DESC) AS rn
      FROM public.conversation_openings o
     WHERE (v_ctx.countries IS NULL OR o.home_country_code = ANY (v_ctx.countries))
       AND (p_conversation IS NULL OR o.conversation_id = p_conversation) AND (p_staff IS NULL OR o.staff_id = p_staff)
       AND (p_before IS NULL OR o.created_at < p_before)
     ORDER BY o.created_at DESC, o.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'conversation', g.conversation_id, 'staff', g.staff_id, 'staff_name', p.display_name, 'reason', g.reason,
             'case', g.case_id, 'country', g.home_country_code, 'at', g.created_at) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g LEFT JOIN public.profiles p ON p.user_id = g.staff_id;
  RETURN v_out;
END
$log$;
COMMENT ON FUNCTION public.admin_conversation_openings(uuid, uuid, timestamp with time zone, integer) IS
  'cursor-stage3-x2 (contract 6): the openings of conversations, newest first, by conversation or by staff member.';
REVOKE ALL ON FUNCTION public.admin_conversation_openings(uuid, uuid, timestamp with time zone, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversation_openings(uuid, uuid, timestamp with time zone, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_conversation_end(p_conversation uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $end$
DECLARE
  v_ctx    public.door_ctx;
  v_conv   public.conversations%ROWTYPE;
  v_reason text;
BEGIN
  SELECT c.* INTO v_conv FROM public.conversations c WHERE c.id = p_conversation FOR UPDATE;
  v_ctx := public.door_context('staff', 'conversations', 'act', 'staff_moderation', v_conv.country_code, 'match');
  IF v_conv.id IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  v_reason := public.staff_reason(p_reason);
  IF EXISTS (SELECT 1 FROM public.conversation_parties p WHERE p.conversation_id = v_conv.id AND p.ended_at IS NOT NULL) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- ended for both, which conversation_end by one of them never is: the two sides' own rows
  UPDATE public.conversation_parties p SET ended_at = now() WHERE p.conversation_id = v_conv.id AND p.user_id IN (v_conv.buyer_id, v_conv.seller_id);
  PERFORM public.log_audit('conversation.end', 'conversations', v_conv.id::text, jsonb_build_object('reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'ended', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_conversation_end', 'staff_moderation', SQLERRM);
END
$end$;
COMMENT ON FUNCTION public.admin_conversation_end(uuid, text) IS
  'cursor-stage3-x2 (contract 6): a staff member ends a conversation, with a reason.';
REVOKE ALL ON FUNCTION public.admin_conversation_end(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversation_end(uuid, text) TO authenticated, service_role;

CREATE FUNCTION public.admin_conversation_unblock(p_block uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $unblock$
DECLARE
  v_ctx    public.door_ctx;
  v_block  uuid;
  v_place  character(2);
  v_own    uuid[];
BEGIN
  SELECT b.id, c.country_code, ARRAY[b.blocker_id, b.blocked_id, c.seller_id] INTO v_block, v_place, v_own FROM public.conversation_blocks b JOIN public.conversations c ON c.id = b.conversation_id WHERE b.id = p_block;
  v_ctx := public.door_context('staff', 'conversations', 'act', 'staff_moderation', v_place, 'match');
  IF v_block IS NULL THEN PERFORM public.door_refuse('badValue', 'block'); END IF;
  -- nobody decides about themselves, on either side of the block
  IF v_ctx.uid = ANY (v_own) THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  -- conversation_unblock_staff writes the audit row, with the reason
  IF public.conversation_unblock_staff(v_block, public.staff_reason(p_reason)) <> 'lifted' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  RETURN jsonb_build_object('ok', true, 'blocked', false);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_conversation_unblock', 'staff_moderation', SQLERRM);
END
$unblock$;
COMMENT ON FUNCTION public.admin_conversation_unblock(uuid, text) IS
  'cursor-stage3-x2 (contract 6): a staff member lifts a block between two people, with a reason.';
REVOKE ALL ON FUNCTION public.admin_conversation_unblock(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversation_unblock(uuid, text) TO authenticated, service_role;


-- ------------------------------------------------------------ 4. the AI's decisions on messages
CREATE FUNCTION public.admin_message_decisions(p_state text DEFAULT NULL, p_against boolean DEFAULT NULL, p_reviewed boolean DEFAULT NULL,
                                               p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_state IS NOT NULL AND p_state NOT IN ('delivered', 'hidden') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT m.id, m.conversation_id, m.seq, m.state, m.hidden_code, m.judged_at, m.country_code,
           row_number() OVER (ORDER BY m.judged_at DESC, m.id DESC) AS rn
      FROM public.messages m
     WHERE m.judged_at IS NOT NULL AND m.author_kind = 'person'
       AND (v_ctx.countries IS NULL OR m.country_code = ANY (v_ctx.countries))
       AND (p_state IS NULL OR m.state = p_state)
       -- against its writer: it was hidden
       AND (p_against IS NULL OR (m.state = 'hidden') = p_against)
       AND (p_reviewed IS NULL OR EXISTS (SELECT 1 FROM public.ai_decision_reviews r WHERE r.kind = 'message' AND r.item_id = m.id) = p_reviewed)
       AND (p_before IS NULL OR (m.judged_at, m.id) < (p_before, p_before_id))
     ORDER BY m.judged_at DESC, m.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'conversation', g.conversation_id, 'seq', g.seq, 'state', g.state, 'country', g.country_code, 'at', g.judged_at,
             -- the codes alone: a verdict's evidence is the person's own words, which the reading door answers
             'code', coalesce(g.hidden_code, v.codes #>> '{0,code}'), 'decision', v.decision, 'pass', v.pass, 'language', v.language,
             'version', v.rules_version, 'model', v.model, 'against', g.state = 'hidden',
             'reviewed', r.item_id IS NOT NULL, 'agree', r.agree, 'note', r.note) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g
    LEFT JOIN LATERAL (SELECT x.* FROM public.screening_verdicts x WHERE x.item_kind = 'message' AND x.item_id = g.id AND x.decision IS NOT NULL
                        ORDER BY x.created_at DESC, x.id DESC LIMIT 1) v ON true
    LEFT JOIN public.ai_decision_reviews r ON r.kind = 'message' AND r.item_id = g.id;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_message_decisions(text, boolean, boolean, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 6): the decisions on messages in the caller''s countries, newest first: state, code, which reading decided, its version and model, whether a person reviewed it. Never a word of the message.';
REVOKE ALL ON FUNCTION public.admin_message_decisions(text, boolean, boolean, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_message_decisions(text, boolean, boolean, timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_message_decision_reverse(p_message uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $reverse$
DECLARE
  v_ctx    public.door_ctx;
  v_state  text;
  v_place  character(2);
  v_reason text;
  v_out    text;
  v_sender uuid;
BEGIN
  SELECT m.state, m.country_code, m.sender_id INTO v_state, v_place, v_sender FROM public.messages m WHERE m.id = p_message;
  v_ctx := public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_place, 'match');
  IF v_state IS NULL THEN PERFORM public.door_refuse('messageNotFound'); END IF;
  -- nobody decides about their own words
  IF v_sender = v_ctx.uid THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  v_reason := public.staff_reason(p_reason);
  IF v_state <> 'hidden' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  v_out := public.message_decision_undo(p_message, v_ctx.uid, v_reason);
  IF v_out = 'severe' THEN PERFORM public.door_refuse('severeStays'); END IF;
  IF v_out = 'person' THEN PERFORM public.door_refuse('personDecided'); END IF;
  IF v_out = 'unchanged' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  PERFORM public.log_audit('screening.message_reverse', 'messages', p_message::text, jsonb_build_object('from', 'hidden', 'to', v_out, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'state', v_out);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_message_decision_reverse', 'staff_moderation', SQLERRM);
END
$reverse$;
COMMENT ON FUNCTION public.admin_message_decision_reverse(uuid, text) IS
  'cursor-stage3-x2 (contract 6): delivers a message the AI wrongly hid, ends its strike and that strike''s limit, and tells its sender; a severe hold and a person''s own decision stay.';
REVOKE ALL ON FUNCTION public.admin_message_decision_reverse(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_message_decision_reverse(uuid, text) TO authenticated, service_role;


-- ------------------------------------------------------------ 5. the proof
-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.screening_gate(text,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_gate(text,uuid,text) TO service_role;
REVOKE ALL ON FUNCTION public.screening_apply(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid,uuid) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-9
-- (a) the list names who and how many, and no word; (b) the text is refused without a reason, a case of someone else's, or a fresh second sign-in, and
-- leaves no log row; opened, it is whole, hidden marked, nothing seen, with one log row and one audit row; a member who may view alone is refused it;
-- (c) the log is read by its own permission; (d) end and unblock, once each, with a reason; (e) the decisions list carries no word; a wrongly hidden
-- message is delivered, its strike and limit ended, its sender told, the review recorded; a second reverse, a severe one refused; (f) a person's
-- refusal through message_person_decide hides a delivered message and gives the strike.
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
  v_w      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_conv   uuid;
  v_one    uuid;
  v_two    uuid;
  v_three  uuid;
  v_four   uuid;
  v_five  uuid;
  v_block  uuid;
  v_case   uuid := gen_random_uuid();
  v_why    text := 'A report about this conversation';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f9-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_w]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_w) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_w]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_w]) u, unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'staff_moderation']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all' AND (r.name, p.action) IN (('conversations', 'view'), ('conversations', 'read'), ('conversations', 'act'), ('screening', 'view'), ('screening', 'decide'), ('audit_logs', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_w, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_w, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_w, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-see', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-see' AND (r.name, p.action) IN (('conversations', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_w, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-see';
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'First secret words');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_one := (v_ans ->> 'message')::uuid;
    v_two := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Second secret words') ->> 'message')::uuid;
    v_three := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Third secret words') ->> 'message')::uuid;
    -- the judge's own rows for the first: refused by a rule at the second reading, and applied
    UPDATE public.screening_jobs SET state = 'claimed', stage = 'apply', fingerprint = public.screening_fingerprint('message', item_id), claimed_at = now(), heartbeat_at = now(),
           lease_until = now() + interval '1 minute', claim_token = item_id
     WHERE item_id IN (v_one, v_two) AND state = 'queued' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, decision, codes, rules_version)
    SELECT 'message', j.item_id, j.id, 'second', j.fingerprint, CASE WHEN j.item_id = v_one THEN 'refuse' ELSE 'pass' END,
           CASE WHEN j.item_id = v_one THEN '[{"code": "scam", "box": "description", "evidence": "secret"}]'::jsonb ELSE '[]'::jsonb END, 'e2e-mig'
      FROM public.screening_jobs j WHERE j.item_id IN (v_one, v_two) AND j.state = 'claimed';
    PERFORM public.screening_apply(j.id, j.claim_token) FROM public.screening_jobs j WHERE j.item_id IN (v_one, v_two) AND j.state = 'claimed';
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := public.admin_conversations(v_b);
    v_got := jsonb_array_length(v_ans -> 'rows');
    v_got := v_got || ' ' || (v_ans #>> '{rows,0,messages}');
    v_got := v_got || ' ' || (v_ans #>> '{rows,0,hidden}');
    v_got := v_got || ' ' || (v_ans #>> '{rows,0,ended}');
    v_got := v_got || ' ' || (v_ans::text ~ 'secret')::text;
    v_got := v_got || ' ' || jsonb_array_length(public.admin_conversations(v_s) -> 'rows');
    v_got := v_got || ' ' || jsonb_array_length(public.admin_conversations(NULL, v_pub) -> 'rows');
    IF v_got IS DISTINCT FROM '1 3 1 false false 0 1' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (a): %', v_got; END IF;
    -- (b)
    v_got := (public.admin_conversation_open(v_conv, 'short') ->> 'message');
    v_got := v_got || ' ' || (public.admin_conversation_open(v_conv, v_why, gen_random_uuid()) ->> 'message');
    v_got := v_got || ' ' || (public.admin_conversation_open(gen_random_uuid(), v_why) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
    v_got := v_got || ' ' || (public.admin_conversation_open(v_conv, v_why) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    BEGIN
      PERFORM public.admin_conversation_open(v_conv, v_why);
      v_got := v_got || ' opened';
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_got := v_got || ' stepUp';
    END;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.conversation_openings o WHERE o.conversation_id = v_conv);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := public.admin_conversation_open(v_conv, v_why, NULL, 0, 2);
    v_got := v_got || ' ' || jsonb_array_length(v_ans -> 'messages');
    v_got := v_got || ' ' || (v_ans ->> 'more');
    v_got := v_got || ' ' || (v_ans #>> '{messages,0,text}');
    v_got := v_got || ' ' || (v_ans #>> '{messages,0,hidden}');
    v_got := v_got || ' ' || (v_ans #>> '{messages,1,hidden}');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.conversation_openings o WHERE o.conversation_id = v_conv AND o.staff_id = v_s AND o.reason = v_why);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log g WHERE g.action = 'conversation.open' AND g.entity_id = v_conv::text);
    v_got := v_got || ' ' || (SELECT p.last_seen_seq FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_a);
    IF v_got IS DISTINCT FROM 'reasonRequired badValue:case conversationNotFound permissionDenied stepUp 0 2 true First secret words true false 1 1 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (b): %', v_got;
    END IF;
    -- (c)
    v_ans := public.admin_conversation_openings(v_conv);
    v_got := jsonb_array_length(v_ans -> 'rows');
    v_got := v_got || ' ' || (v_ans #>> '{rows,0,reason}');
    v_got := v_got || ' ' || jsonb_array_length(public.admin_conversation_openings(NULL, v_w) -> 'rows');
    IF v_got IS DISTINCT FROM '1 ' || v_why || ' 0' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (c): %', v_got; END IF;
    -- (e)
    v_ans := public.admin_message_decisions();
    v_got := (SELECT count(*) || ' ' || count(*) FILTER (WHERE (d ->> 'against')::boolean) || ' ' || max(d ->> 'code') FROM jsonb_array_elements(v_ans -> 'rows') d WHERE d ->> 'conversation' = v_conv::text);
    v_got := v_got || ' ' || (v_ans::text ~ 'secret')::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.item_id = v_one AND s.overturned_at IS NULL);
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_one, 'no') ->> 'message');
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_two, v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(gen_random_uuid(), v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_one, v_why) ->> 'state');
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_one, v_why) ->> 'message');
    v_got := v_got || ' ' || (SELECT m.state || ' ' || (m.delivered_at IS NOT NULL)::text || ' ' || coalesce(m.hidden_code, 'none') FROM public.messages m WHERE m.id = v_one);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.item_id = v_one AND s.overturned_at IS NULL);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'appeal.result' AND n.user_id = v_b AND n.facts ->> 'state' = 'overturned');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'messages.received_selling' AND n.user_id = v_a);
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.admin_message_decisions(NULL, NULL, true) -> 'rows') d WHERE d ->> 'id' = v_one::text AND d ->> 'agree' = 'false');
    IF v_got IS DISTINCT FROM '2 1 scam false 1 reasonRequired nothingChanged messageNotFound delivered nothingChanged delivered true none 0 1 1 1' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (e): %', v_got;
    END IF;
    -- (g) a judge's hold that names no rule is undone as a refusal is; a person's own hold stays
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_four := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Fourth secret words') ->> 'message')::uuid;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE item_id = v_four AND state = 'queued' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('message', v_four, 'second', public.screening_fingerprint('message', v_four), 'hold', '[]'::jsonb, 'e2e-mig', clock_timestamp());
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now() WHERE id = v_four AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_message_decision_reverse(v_four, v_why) ->> 'state');
    -- the words of one whose account is gone are given back too, and nobody is told
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_five := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Fifth secret words') ->> 'message')::uuid;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE item_id = v_five AND state = 'queued' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('message', v_five, 'second', public.screening_fingerprint('message', v_five), 'refuse', '[{"code": "scam", "box": "description", "evidence": "secret"}]'::jsonb, 'e2e-mig', clock_timestamp());
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now(), hidden_code = 'scam', sender_id = NULL WHERE id = v_five AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || coalesce(public.admin_message_decision_reverse(v_five, v_why) ->> 'state', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.screening_person_verdict('message', v_four, 'hold', v_s);
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_four AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_four, v_why) ->> 'message');
    IF v_got IS DISTINCT FROM 'delivered delivered severeStays' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (g): %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.screening_person_verdict('message', v_four, 'refuse', v_s);
    -- (f)
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_person_decide(v_two, 'refuse', 'scam', v_s);
    v_got := (SELECT m.state || ' ' || m.hidden_code FROM public.messages m WHERE m.id = v_two);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.item_id = v_two AND s.person_id = v_b);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_two, v_why) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step) VALUES (v_b, 'messaging', 'message', v_three, 'trafficking', true, 1);
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now(), hidden_code = 'trafficking' WHERE id = v_three AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_message_decision_reverse(v_three, v_why) ->> 'message');
    IF v_got IS DISTINCT FROM 'hidden scam 1 personDecided severeStays' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (f): %', v_got; END IF;
    -- (d)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    PERFORM public.conversation_block(v_conv);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_block := (public.admin_conversations(v_b) #>> '{rows,0,block}')::uuid;
    v_got := (public.admin_conversation_unblock(v_block, 'no') ->> 'message');
    v_got := v_got || ' ' || (public.admin_conversation_unblock(v_block, v_why) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_conversation_unblock(v_block, v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_conversation_unblock(v_case, v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_conversation_end(v_conv, v_why) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_conversation_end(v_conv, v_why) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
    v_got := v_got || ' ' || (public.admin_conversation_end(v_conv, v_why) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.message_gate(v_a, v_ad, v_conv);
    IF v_got IS DISTINCT FROM 'reasonRequired true nothingChanged badValue:block true nothingChanged permissionDenied conversationEnded' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (d): %', v_got; END IF;
    -- (h) a member of the staff decides nothing about their own words or a block they stand in
    v_ans := public.message_store(v_s, v_pub, NULL, gen_random_uuid(), 'Staff secret words');
    v_four := (v_ans ->> 'message')::uuid;
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now(), hidden_code = 'scam' WHERE id = v_four AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_s AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    PERFORM public.conversation_block((v_ans ->> 'conversation')::uuid);
    SELECT b.id INTO v_block FROM public.conversation_blocks b WHERE b.conversation_id = (v_ans ->> 'conversation')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_message_decision_reverse(v_four, v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_conversation_unblock(v_block, v_why) ->> 'message');
    IF v_got IS DISTINCT FROM 'permissionDenied:own permissionDenied:own' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof (h): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-9-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-9-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f9-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 9 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-9
INSERT INTO public.migration_marks (version) VALUES ('20261224030800') ON CONFLICT DO NOTHING;
