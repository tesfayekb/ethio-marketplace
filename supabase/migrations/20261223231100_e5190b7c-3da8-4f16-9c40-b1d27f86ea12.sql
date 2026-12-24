-- e2e-areas: messages, admin-safety, admin-roles
-- cursor-stage3-x2 file 12 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 11, A PERSON'S DECISION ABOUT A PERSON (DEC-715, DEC-725): the standing cases listed and decided, each through the
--   writer that already does it; the word check's phrases managed as rows; the AI's decisions about people listed and reviewed,
--   and undone where a person disagrees.
-- Chained after the mark 20261224031000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224031000') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 12: the mark 20261224031000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224031100') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 12: a mark at or past 20261224031100 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_account_status(uuid,text,text)'::regprocedure)
     IS DISTINCT FROM 'a0a03ca83a23ae2640bc5749d5f2e49c' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 12: the live admin_set_account_status is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the writers a person's decision goes through
CREATE FUNCTION public.account_status_set(p_person uuid, p_status text, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_shop public.shops%ROWTYPE;
BEGIN
  UPDATE public.profiles
     SET account_status = p_status,
         status_reason = CASE WHEN p_status = 'deactivated' THEN btrim(p_reason) ELSE NULL END,
         updated_at = now()
   WHERE user_id = p_person;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  PERFORM public.log_audit('user.status_change', 'profiles', p_person::text,
    jsonb_build_object('status', p_status, 'reason', btrim(coalesce(p_reason, ''))));
  -- a suspended owner's shop is suspended with them; given back, it is closed, and its owner opens it again
  UPDATE public.shops s SET state = CASE WHEN p_status = 'deactivated' THEN 'suspended' ELSE 'closed' END
   WHERE s.owner_id = p_person AND (s.state = 'suspended') <> (p_status = 'deactivated') RETURNING * INTO v_shop;
  IF FOUND THEN
    PERFORM public.shop_log(v_shop.id, auth.uid(), CASE WHEN p_status = 'deactivated' THEN 'suspended' ELSE 'closed' END);
  END IF;
  RETURN true;
END
$body$;
COMMENT ON FUNCTION public.account_status_set(uuid, text, text) IS
  'cursor-stage3-x2 (contract 11): the one writer of an account''s status, with its audit row and the owner''s shop. Its callers hold the permission.';
REVOKE ALL ON FUNCTION public.account_status_set(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_status_set(uuid, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_set_account_status(
  p_user_id uuid, p_status text, p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff', 'profiles', 'update', 'staff_moderation', NULL, 'global');

  IF p_status NOT IN ('active','deactivated') THEN
    PERFORM public.door_refuse('badValue', 'status');
  END IF;
  IF p_status = 'deactivated' AND COALESCE(btrim(p_reason), '') = '' THEN
    PERFORM public.door_refuse('required', 'reason');
  END IF;

  -- cursor-stage3-x2 (contract 11): the one writer, which admin_standing_decide calls too
  IF NOT public.account_status_set(p_user_id, p_status, p_reason) THEN PERFORM public.door_refuse('unknownUser'); END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_account_status', 'staff_moderation', SQLERRM);
END $$;;
CREATE FUNCTION public.standing_track_close(p_person uuid, p_track text, p_strike uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_strike public.standing_strikes%ROWTYPE;
BEGIN
  PERFORM 1 FROM public.profiles p WHERE p.user_id = p_person FOR UPDATE;
  -- the strike that brought the case, or the newest one that still stands
  SELECT s.* INTO v_strike FROM public.standing_strikes s
   WHERE s.person_id = p_person AND s.track = p_track AND s.overturned_at IS NULL ORDER BY (s.id = p_strike) DESC NULLS LAST, s.created_at DESC, s.id LIMIT 1;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, for_good, home_country_code)
  VALUES (p_person, p_track, v_strike.id, 'infinity', true, v_strike.home_country_code)
  ON CONFLICT ON CONSTRAINT standing_limits_strike_once DO UPDATE SET ends_at = 'infinity', for_good = true, ended_at = NULL;
  PERFORM public.notify_emit('standing.paused', p_person, NULL, 'closed:' || v_strike.id::text, jsonb_build_object('kind', p_track, 'state', 'closed'));
  RETURN true;
END
$body$;
COMMENT ON FUNCTION public.standing_track_close(uuid, text, uuid) IS
  'cursor-stage3-x2 (contract 11): closes a person''s posting or messaging for good, by a person''s decision on their strikes case; it hangs on a strike, and ends if that strike is overturned.';
REVOKE ALL ON FUNCTION public.standing_track_close(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_track_close(uuid, text, uuid) TO service_role;

CREATE FUNCTION public.question_person_hide(p_question uuid, p_code text, p_reviewer uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_q     public.listing_questions%ROWTYPE;
  v_job   uuid;
  v_claim uuid := gen_random_uuid();
BEGIN
  -- the ad, its open appeal, then the question and its job, as screening_apply takes them (DEC-566)
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = p_question) FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.item_kind = 'question' AND a.item_id = p_question AND a.state = 'open' FOR UPDATE;
  SELECT q.* INTO v_q FROM public.listing_questions q WHERE q.id = p_question FOR UPDATE;
  -- the part that shows waits again: the answer where one was judged, else the question while nobody has answered it
  IF v_q.state = 'passed' AND v_q.answer_state = 'passed' THEN
    UPDATE public.listing_questions q SET answer_state = 'pending', answer_judged_at = NULL, published_at = NULL WHERE q.id = p_question;
  ELSIF v_q.state = 'passed' AND v_q.answered_at IS NULL THEN
    UPDATE public.listing_questions q SET state = 'pending', judged_at = NULL WHERE q.id = p_question;
  ELSE
    RETURN false;
  END IF;
  PERFORM public.screening_person_verdict('question', p_question, 'refuse', p_reviewer, jsonb_build_array(jsonb_build_object('code', p_code, 'box', 'description', 'evidence', '')));
  INSERT INTO public.screening_jobs (item_kind, item_id, state, stage, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
  VALUES ('question', p_question, 'claimed', 'apply', public.screening_fingerprint('question', p_question), now(), now() + interval '1 minute', now(), v_claim)
  RETURNING id INTO v_job;
  -- its state and its strike are written there, as for a judge's decision
  PERFORM public.screening_apply(v_job, v_claim);
  RETURN true;
END
$body$;
COMMENT ON FUNCTION public.question_person_hide(uuid, text, uuid) IS
  'cursor-stage3-x2 (contract 11): a person hides the part of a question that shows, applied by screening_apply as a judge''s refusal is. False when the asker''s words were answered already: an answer never stands on a hidden question.';
REVOKE ALL ON FUNCTION public.question_person_hide(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.question_person_hide(uuid, text, uuid) TO service_role;

CREATE FUNCTION public.appeal_decision_undo(p_appeal uuid, p_reviewer uuid)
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
    IF NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = v_a.item_id AND m.state = 'delivered') THEN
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
COMMENT ON FUNCTION public.appeal_decision_undo(uuid, uuid) IS
  'cursor-stage3-x2 (contract 11): undoes the AI''s answer to an appeal a person disagrees with: a kept one is granted at the second level, a granted one is refused again with its strike. A severe one and a person''s own stay.';
REVOKE ALL ON FUNCTION public.appeal_decision_undo(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appeal_decision_undo(uuid, uuid) TO service_role;

CREATE FUNCTION public.minor_pause_resume(p_pause uuid, p_by uuid, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_pause public.minor_pauses%ROWTYPE;
  v_conv  uuid;
BEGIN
  SELECT * INTO v_pause FROM public.minor_pauses p WHERE p.id = p_pause;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_pause.person_id FOR UPDATE;
  -- the words are looked for again: a pause never stands on words that are gone or no longer the person's
  SELECT i.conversation_id INTO v_conv FROM public.age_checks k CROSS JOIN LATERAL public.age_item(k.item_kind, k.item_id) i WHERE k.id = v_pause.check_id;
  UPDATE public.minor_pauses p
     SET ended_at = NULL, ended_by_ai = NULL, ended_by = NULL, ended_reason = NULL, by_ai = false, started_by = p_by, reason = p_reason
   WHERE p.id = p_pause AND p.ended_at IS NOT NULL AND NOT public.minor_paused(p.person_id)
     AND EXISTS (SELECT 1 FROM public.age_checks k WHERE k.id = p.check_id AND public.minor_quote_ok(p.person_id, p.quote, k.item_kind, k.item_id, v_conv));
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  UPDATE public.staff_cases c SET outcome = 'confirmed', decision = 'pause', closed_by = p_by, closed_note = p_reason
   WHERE c.id = (SELECT k.case_id FROM public.age_checks k WHERE k.id = v_pause.check_id) AND c.state = 'closed';
  PERFORM public.notify_emit('standing.paused', v_pause.person_id, NULL, 'pause:' || p_pause::text || ':' || floor(extract(epoch FROM clock_timestamp()))::bigint::text,
                             jsonb_build_object('state', 'paused'));
  RETURN true;
END
$body$;
COMMENT ON FUNCTION public.minor_pause_resume(uuid, uuid, text) IS
  'cursor-stage3-x2 (contract 11): puts back a pause the AI wrongly ended, by a person.';
REVOKE ALL ON FUNCTION public.minor_pause_resume(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_resume(uuid, uuid, text) TO service_role;

CREATE FUNCTION public.report_confirm_code(p_message uuid, p_reason text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $code$
  -- the rule a judge named on these words, else the one of the reason it was reported for
  SELECT coalesce(
    (SELECT e ->> 'code' FROM (SELECT v.codes FROM public.screening_verdicts v WHERE v.item_kind = 'message' AND v.item_id = p_message AND v.pass <> 'person'
                                ORDER BY v.created_at DESC, v.id DESC LIMIT 1) n, jsonb_array_elements(n.codes) e
       JOIN public.screening_policy p ON p.code = e ->> 'code' WHERE p.kind = 'rule' LIMIT 1),
    (SELECT r.code FROM public.report_reasons r WHERE r.reason = p_reason),
    (SELECT r.code FROM public.report_reasons r WHERE r.reason = 'other'))
$code$;
COMMENT ON FUNCTION public.report_confirm_code(uuid, text) IS
  'cursor-stage3-x2 (contract 11): the policy code a message is hidden by when a person confirms a report of it.';
REVOKE ALL ON FUNCTION public.report_confirm_code(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.report_confirm_code(uuid, text) TO service_role;


-- ------------------------------------------------------------ 2. the standing cases: the list, one, and the decision
CREATE FUNCTION public.admin_standing_cases(p_state text DEFAULT NULL, p_kind text DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                            p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'standing', 'view', NULL, NULL, 'filter');
  IF p_state IS NOT NULL AND p_state NOT IN ('review', 'open', 'closed') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF p_kind IS NOT NULL AND p_kind NOT IN ('strikes', 'report', 'minor') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT c.*, CASE WHEN c.reason = 'minor' THEN 'minor' ELSE c.kind END AS about, row_number() OVER (ORDER BY c.created_at DESC, c.id DESC) AS rn
      FROM public.staff_cases c
     WHERE c.desk = 'standing' AND (v_ctx.countries IS NULL OR c.home_country_code = ANY (v_ctx.countries))
       AND (p_state IS NULL OR c.state = p_state) AND (p_kind IS NULL OR CASE WHEN c.reason = 'minor' THEN 'minor' ELSE c.kind END = p_kind)
       AND (p_before IS NULL OR (c.created_at, c.id) < (p_before, p_before_id))
     ORDER BY c.created_at DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.about, 'state', g.state, 'person', g.person_id, 'person_name', public.seller_public_alias(g.person_id),
             'track', g.track, 'reason', g.reason, 'source', k.source, 'conversation', g.conversation_id, 'seq', m.seq, 'country', g.home_country_code,
             'at', g.created_at, 'due_at', g.due_at, 'outcome', g.outcome, 'decision', g.decision,
             'appeal', EXISTS (SELECT 1 FROM public.minor_pauses p JOIN public.minor_appeals a ON a.pause_id = p.id
                                WHERE p.check_id = k.id AND p.ended_at IS NULL AND a.level = 2 AND a.state = 'open')) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g LEFT JOIN public.age_checks k ON k.case_id = g.id LEFT JOIN public.messages m ON m.id = g.message_id;
  RETURN v_out;
END
$body$;
COMMENT ON FUNCTION public.admin_standing_cases(text, text, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 11): the cases about people in the caller''s countries, newest first, by state and by what they are about.';
REVOKE ALL ON FUNCTION public.admin_standing_cases(text, text, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_standing_cases(text, text, timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_standing_case(p_case uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx   public.door_ctx;
  v_case  public.staff_cases%ROWTYPE;
  v_check public.age_checks%ROWTYPE;
  v_pause public.minor_pauses%ROWTYPE;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.desk = 'standing';
  v_ctx := public.door_context('staff-reader', 'standing', 'view', NULL, v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  SELECT k.* INTO v_check FROM public.age_checks k WHERE k.id = public.minor_case_check(v_case.id);
  SELECT p.* INTO v_pause FROM public.minor_pauses p WHERE p.check_id = v_check.id ORDER BY p.created_at DESC LIMIT 1;
  RETURN jsonb_build_object(
    'id', v_case.id, 'kind', CASE WHEN v_case.reason = 'minor' THEN 'minor' ELSE v_case.kind END, 'state', v_case.state,
    'person', v_case.person_id, 'person_name', public.seller_public_alias(v_case.person_id), 'standing', public.standing_state(v_case.person_id),
    'track', v_case.track, 'reason', v_case.reason, 'note', v_case.note, 'country', v_case.home_country_code, 'at', v_case.created_at, 'due_at', v_case.due_at,
    -- the place of the words, never the words: admin_conversation_open answers those, for this case and with its reason
    'conversation', coalesce(v_case.conversation_id, (SELECT m.conversation_id FROM public.standing_strikes s JOIN public.messages m ON m.id = s.item_id WHERE s.id = v_case.strike_id AND s.item_kind = 'message')),
    'seq', (SELECT m.seq FROM public.messages m WHERE m.id = coalesce(v_case.message_id, (SELECT s.item_id FROM public.standing_strikes s WHERE s.id = v_case.strike_id AND s.item_kind = 'message'))),
    'strike', (SELECT jsonb_build_object('id', s.id, 'kind', s.item_kind, 'code', s.code, 'step', s.step, 'severe', s.severe, 'at', s.created_at,
                                         'listing', CASE WHEN s.item_kind = 'listing' THEN s.item_id END) FROM public.standing_strikes s WHERE s.id = v_case.strike_id),
    'outcome', v_case.outcome, 'decision', v_case.decision, 'closed_at', v_case.closed_at, 'closed_note', v_case.closed_note,
    'closed_by_name', (SELECT p.display_name FROM public.profiles p WHERE p.user_id = v_case.closed_by),
    'check', CASE WHEN v_check.id IS NOT NULL THEN jsonb_build_object('source', v_check.source, 'state', v_check.state, 'item_kind', v_check.item_kind,
               'listing', CASE WHEN v_check.item_kind = 'listing' THEN v_check.item_id END,
               'ai', CASE WHEN v_check.ai_at IS NOT NULL THEN jsonb_build_object('outcome', v_check.ai_outcome, 'quote', v_check.ai_quote, 'reason', v_check.ai_reason, 'note', v_check.ai_note,
                       'shadow', v_check.ai_shadow, 'version', v_check.ai_version, 'model', v_check.ai_model, 'at', v_check.ai_at) END) END,
    'pause', CASE WHEN v_pause.id IS NOT NULL THEN jsonb_build_object('quote', v_pause.quote, 'by', CASE WHEN v_pause.by_ai THEN 'ai' ELSE 'person' END, 'reason', v_pause.reason,
               'at', v_pause.created_at, 'ended_at', v_pause.ended_at) END,
    'appeals', coalesce((SELECT jsonb_agg(jsonb_build_object('level', a.level, 'statement', a.statement, 'state', a.state, 'at', a.created_at, 'decided_at', a.decided_at, 'decided_reason', a.decided_reason,
                 'ai', CASE WHEN a.ai_at IS NOT NULL THEN jsonb_build_object('outcome', a.ai_outcome, 'reason', a.ai_reason, 'note', a.ai_note, 'shadow', a.ai_shadow,
                         'version', a.ai_version, 'model', a.ai_model, 'at', a.ai_at) END) ORDER BY a.level) FROM public.minor_appeals a WHERE a.pause_id = v_pause.id), '[]'::jsonb));
END
$body$;
COMMENT ON FUNCTION public.admin_standing_case(uuid) IS
  'cursor-stage3-x2 (contract 11): one case about a person: their standing, the strike or the reported message''s place, the reporter''s reason and note, and, for the under-18 rule, the quote, the statement and both AI answers.';
REVOKE ALL ON FUNCTION public.admin_standing_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_standing_case(uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_standing_decide(p_case uuid, p_decision text, p_reason text, p_evidence text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx    public.door_ctx;
  v_case   public.staff_cases%ROWTYPE;
  v_check  uuid;
  v_pause  public.minor_pauses%ROWTYPE;
  v_reason text;
  v_state  text;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.desk = 'standing';
  v_ctx := public.door_context('staff', 'standing', 'decide', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  v_reason := public.staff_reason(p_reason);
  -- nobody decides about themselves
  IF v_case.person_id = v_ctx.uid THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  -- what every other writer of a case holds before it: the ad, then a report's conversation, any other case's person
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT c.listing_id FROM public.conversations c WHERE c.id = v_case.conversation_id) FOR UPDATE;
  IF v_case.kind = 'report' AND v_case.reason <> 'minor' THEN
    PERFORM 1 FROM public.conversations c WHERE c.id = v_case.conversation_id FOR UPDATE;
  ELSE
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_case.person_id FOR UPDATE;
  END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case FOR UPDATE;
  IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
  IF p_decision IS NULL OR NOT (p_decision = ANY (CASE WHEN v_case.reason = 'minor' THEN ARRAY['pause', 'release', 'clear'] WHEN v_case.kind = 'strikes' THEN ARRAY['ban', 'suspend', 'clear']
                                                       ELSE ARRAY['confirm', 'clear'] END)) THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;

  IF v_case.reason = 'minor' THEN
    v_check := public.minor_case_check(v_case.id);
    IF v_check IS NULL THEN
      -- a report from before the check: its words are gone, or were never read; they are its check now
      v_check := public.minor_case_open('report', 'message', v_case.message_id, v_case.id);
      IF v_check IS NULL THEN PERFORM public.door_refuse('messageNotFound'); END IF;
    END IF;
    SELECT p.* INTO v_pause FROM public.minor_pauses p WHERE p.check_id = v_check AND p.ended_at IS NULL;
    IF FOUND THEN
      -- the pause stands and its appeal is here: upheld or ended, and either is final
      IF p_decision = 'release' THEN
        PERFORM public.minor_pause_end(v_pause.id, v_ctx.uid, v_reason);
      ELSIF p_decision = 'pause' THEN
        UPDATE public.minor_appeals a SET state = 'kept', decided_by = v_ctx.uid, decided_reason = v_reason, decided_at = now(), claim = NULL, lease_until = NULL WHERE a.pause_id = v_pause.id AND a.state = 'open';
        PERFORM public.minor_case_close(v_check, 'pause', v_ctx.uid, v_reason);
        PERFORM public.notify_emit('appeal.result', v_case.person_id, NULL, 'pause:' || v_pause.id::text || ':kept', jsonb_build_object('kind', 'minor', 'state', 'kept'));
      ELSE
        PERFORM public.door_refuse('badValue', 'decision');
      END IF;
    ELSIF p_decision = 'pause' THEN
      IF p_evidence IS NULL OR public.minor_pause_write(v_check, p_evidence, v_ctx.uid, v_reason) IS NULL THEN PERFORM public.door_refuse('evidenceRequired'); END IF;
    ELSIF p_decision = 'clear' THEN
      PERFORM public.minor_case_close(v_check, 'clear', v_ctx.uid, v_reason);
    ELSE
      PERFORM public.door_refuse('badValue', 'decision');
    END IF;
  ELSIF v_case.kind = 'strikes' THEN
    IF p_decision = 'ban' AND NOT public.standing_track_close(v_case.person_id, v_case.track, v_case.strike_id) THEN
      -- every strike of it was overturned meanwhile: there is nothing to close the track for
      PERFORM public.door_refuse('badValue', 'decision');
    END IF;
    IF p_decision = 'suspend' THEN
      IF public.is_super_admin(v_case.person_id) THEN PERFORM public.door_refuse('badValue', 'person'); END IF;
      PERFORM public.account_status_set(v_case.person_id, 'deactivated', v_reason);
    END IF;
    PERFORM public.standing_case_close(v_case.id, CASE WHEN p_decision = 'clear' THEN 'cleared' ELSE 'decided' END, p_decision, v_ctx.uid, v_reason);
  ELSE
    IF p_decision = 'confirm' THEN
      SELECT m.state INTO v_state FROM public.messages m WHERE m.id = v_case.message_id;
      IF v_state IS NULL THEN PERFORM public.door_refuse('messageNotFound'); END IF;
      IF v_state <> 'hidden' THEN
        PERFORM public.message_person_decide(v_case.message_id, 'refuse', public.report_confirm_code(v_case.message_id, v_case.reason), v_ctx.uid);
        -- a strike of these words that an appeal had ended stands again
        PERFORM public.standing_restore('message', v_case.message_id);
      END IF;
    END IF;
    PERFORM public.standing_case_close(v_case.id, CASE WHEN p_decision = 'confirm' THEN 'confirmed' ELSE 'cleared' END, p_decision, v_ctx.uid, v_reason);
  END IF;
  -- the evidence itself is the person's own words and stays on the pause, out of the audit trail
  PERFORM public.log_audit('standing.decide', 'staff_cases', p_case::text, jsonb_build_object('person', v_case.person_id, 'decision', p_decision, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'decision', p_decision);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_standing_decide', 'staff_moderation', SQLERRM);
END
$body$;
COMMENT ON FUNCTION public.admin_standing_decide(uuid, text, text, text) IS
  'cursor-stage3-x2 (contract 11): a person''s decision on a case about a person: ban, suspend or clear; confirm or clear; pause, release or clear. A reason always, and for a pause the person''s own words.';
REVOKE ALL ON FUNCTION public.admin_standing_decide(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_standing_decide(uuid, text, text, text) TO authenticated, service_role;


-- ------------------------------------------------------------ 3. the phrases' console
CREATE FUNCTION public.admin_age_phrases()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff-reader', 'standing', 'decide', NULL, NULL, 'global');
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'language', p.language, 'kind', p.kind, 'form', p.form, 'country', p.country_code, 'on', p.is_on)
                                    ORDER BY p.language, p.kind, p.form, p.country_code NULLS FIRST) FROM public.age_phrases p), '[]'::jsonb);
END
$body$;
COMMENT ON FUNCTION public.admin_age_phrases() IS
  'cursor-stage3-x2 (DEC-726): every phrase of the word check, on or off.';
REVOKE ALL ON FUNCTION public.admin_age_phrases() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_age_phrases() TO authenticated, service_role;

CREATE FUNCTION public.admin_age_phrase_set(p_id uuid, p_language text, p_kind text, p_form text, p_country text, p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx    public.door_ctx;
  v_form text := lower(public.case_text(p_form, 120, false));
  v_old  public.age_phrases%ROWTYPE;
  v_id   uuid;
  v_n    integer;
BEGIN
  v_ctx := public.door_context('staff', 'standing', 'decide', 'staff_config', NULL, 'global');
  IF p_language IS NULL OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_language) THEN PERFORM public.door_refuse('badValue', 'language'); END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('age', 'school') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = p_country) THEN PERFORM public.door_refuse('badValue', 'country'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  v_n := (char_length(v_form) - char_length(replace(v_form, '{n}', ''))) / 3;
  -- a phrase is words, not a number alone, with one place for the number
  IF v_form IS NULL OR char_length(replace(v_form, '{n}', '')) < 3 OR v_n > 1 OR (p_kind = 'age' AND v_n <> 1) THEN PERFORM public.door_refuse('badValue', 'form'); END IF;
  IF p_id IS NOT NULL THEN
    SELECT p.* INTO v_old FROM public.age_phrases p WHERE p.id = p_id FOR UPDATE;
    IF NOT FOUND THEN PERFORM public.door_refuse('phraseNotFound'); END IF;
    IF (v_old.language, v_old.kind, v_old.form, v_old.is_on) = (p_language, p_kind, v_form, p_on) AND v_old.country_code IS NOT DISTINCT FROM p_country::character(2) THEN
      PERFORM public.door_refuse('nothingChanged');
    END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM public.age_phrases p WHERE p.language = p_language AND p.kind = p_kind AND p.form = v_form
                AND p.country_code IS NOT DISTINCT FROM p_country::character(2) AND p.id IS DISTINCT FROM p_id) THEN
    PERFORM public.door_refuse('badValue', 'form');
  END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.age_phrases (language, kind, form, country_code, is_on) VALUES (p_language, p_kind, v_form, p_country, p_on) RETURNING id INTO v_id;
  ELSE
    UPDATE public.age_phrases p SET language = p_language, kind = p_kind, form = v_form, country_code = p_country, is_on = p_on WHERE p.id = p_id RETURNING p.id INTO v_id;
  END IF;
  PERFORM public.log_audit('standing.phrase_set', 'age_phrases', v_id::text, jsonb_strip_nulls(jsonb_build_object(
    'old', CASE WHEN v_old.id IS NOT NULL THEN jsonb_build_object('language', v_old.language, 'kind', v_old.kind, 'form', v_old.form, 'country', v_old.country_code, 'on', v_old.is_on) END,
    'new', jsonb_build_object('language', p_language, 'kind', p_kind, 'form', v_form, 'country', p_country, 'on', p_on))));
  RETURN jsonb_build_object('ok', true, 'id', v_id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_age_phrase_set', 'staff_config', SQLERRM);
END
$body$;
COMMENT ON FUNCTION public.admin_age_phrase_set(uuid, text, text, text, text, boolean) IS
  'cursor-stage3-x2 (DEC-726): one phrase of the word check, added or changed, on or off, for every market or one.';
REVOKE ALL ON FUNCTION public.admin_age_phrase_set(uuid, text, text, text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_age_phrase_set(uuid, text, text, text, text, boolean) TO authenticated, service_role;


-- ------------------------------------------------------------ 4. the AI's decisions about people, and their review
CREATE FUNCTION public.admin_account_decisions(p_against boolean DEFAULT NULL, p_reviewed boolean DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                               p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'standing', 'view', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH every AS (
    -- a limit or a freeze of the ladder: the job that struck names its verdict, and one a person made is not among these
    SELECT CASE WHEN s.severe THEN 'freeze' ELSE 'limit' END AS kind, CASE WHEN s.severe THEN s.id ELSE lm.id END AS id, s.person_id, s.home_country_code AS country,
           CASE WHEN s.severe THEN 'frozen' ELSE 'limited' END AS outcome, true AS against, NULL::text AS quote, s.code AS reason, NULL::text AS note,
           v.rules_version AS version, v.model, s.created_at AS at
      FROM public.standing_strikes s
      JOIN public.screening_jobs j ON j.item_kind = s.item_kind AND j.item_id = s.item_id AND j.applied_at = s.created_at
      JOIN public.screening_verdicts v ON v.id = j.applied_verdict_id AND v.pass <> 'person'
      LEFT JOIN public.standing_limits lm ON lm.strike_id = s.id AND NOT lm.for_good
     WHERE s.severe OR lm.id IS NOT NULL
    UNION ALL
    SELECT 'minor', k.id, k.person_id, k.home_country_code, k.outcome, k.outcome = 'pause', k.ai_quote, k.ai_reason, k.ai_note, k.ai_version, k.ai_model, k.decided_at
      FROM public.age_checks k WHERE k.decided_by_ai
    UNION ALL
    SELECT 'minor_appeal', a.id, p.person_id, p.home_country_code, a.ai_outcome, a.ai_outcome = 'keep', p.quote, a.ai_reason, a.ai_note, a.ai_version, a.ai_model, a.decided_at
      FROM public.minor_appeals a JOIN public.minor_pauses p ON p.id = a.pause_id WHERE a.level = 1 AND a.state IN ('granted', 'kept') AND a.ai_shadow IS FALSE
    UNION ALL
    SELECT 'appeal', a.id, a.appellant_id, a.home_country_code, a.state, a.state = 'upheld', NULL, v.codes #>> '{0,code}', NULL, v.rules_version, v.model, v.created_at
      FROM public.screening_appeals a JOIN public.screening_verdicts v ON v.id = a.answer_verdict_id AND v.pass = 'appeal' WHERE a.level = 1 AND a.state <> 'open'
  ), page AS (
    SELECT e.*, r.item_id IS NOT NULL AS reviewed, r.agree, r.note AS review_note, row_number() OVER (ORDER BY e.at DESC, e.id DESC) AS rn
      FROM every e LEFT JOIN public.ai_decision_reviews r ON r.kind = e.kind AND r.item_id = e.id
     WHERE (v_ctx.countries IS NULL OR e.country = ANY (v_ctx.countries))
       AND (p_against IS NULL OR e.against = p_against) AND (p_reviewed IS NULL OR (r.item_id IS NOT NULL) = p_reviewed)
       AND (p_before IS NULL OR (e.at, e.id) < (p_before, p_before_id))
     ORDER BY e.at DESC, e.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.kind, 'person', g.person_id, 'person_name', public.seller_public_alias(g.person_id), 'country', g.country, 'outcome', g.outcome,
             'against', g.against, 'quote', g.quote, 'reason', g.reason, 'note', g.note, 'version', g.version, 'model', g.model, 'at', g.at,
             'reviewed', g.reviewed, 'agree', g.agree, 'review_note', g.review_note) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$body$;
COMMENT ON FUNCTION public.admin_account_decisions(boolean, boolean, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (DEC-725): every limit, freeze, under-18 pause or clear, and appeal outcome made with no person, in the caller''s countries, newest first, with whether a person has reviewed it.';
REVOKE ALL ON FUNCTION public.admin_account_decisions(boolean, boolean, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_account_decisions(boolean, boolean, timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.ai_review_resource(p_kind text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $resource$
  SELECT CASE WHEN p_kind = 'message' THEN 'screening' ELSE 'standing' END
$resource$;
COMMENT ON FUNCTION public.ai_review_resource(text) IS
  'cursor-stage3-x2 (contract 11): the resource whose decide permission reviews a kind of AI decision: screening for a message, standing for one about a person.';
REVOKE ALL ON FUNCTION public.ai_review_resource(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_review_resource(text) TO service_role;

CREATE FUNCTION public.admin_ai_decision_review(p_kind text, p_item uuid, p_agree boolean, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx    public.door_ctx;
  v_person uuid;
  v_place  character(2);
  v_note   text := public.case_text(p_note, 280, true);
  v_strike public.standing_strikes%ROWTYPE;
  v_state  text;
  v_pause  uuid;
  v_done   boolean := true;
  v_undone text;
BEGIN
  -- the decision's person and country, by its kind; the AI's own ones alone
  IF p_kind = 'message' THEN
    SELECT m.sender_id, m.country_code, m.state INTO v_person, v_place, v_state FROM public.messages m WHERE m.id = p_item AND m.judged_at IS NOT NULL;
  ELSIF p_kind = 'limit' THEN
    SELECT s.* INTO v_strike FROM public.standing_limits lm JOIN public.standing_strikes s ON s.id = lm.strike_id WHERE lm.id = p_item AND NOT lm.for_good;
  ELSIF p_kind = 'freeze' THEN
    SELECT s.* INTO v_strike FROM public.standing_strikes s WHERE s.id = p_item AND s.severe;
  ELSIF p_kind = 'minor' THEN
    SELECT k.person_id, k.home_country_code, k.outcome INTO v_person, v_place, v_state FROM public.age_checks k WHERE k.id = p_item AND k.decided_by_ai;
  ELSIF p_kind = 'minor_appeal' THEN
    SELECT p.person_id, p.home_country_code, a.state, p.id INTO v_person, v_place, v_state, v_pause
      FROM public.minor_appeals a JOIN public.minor_pauses p ON p.id = a.pause_id WHERE a.id = p_item AND a.level = 1 AND a.state IN ('granted', 'kept') AND a.ai_shadow IS FALSE;
  ELSIF p_kind = 'appeal' THEN
    SELECT a.appellant_id, a.home_country_code, a.state INTO v_person, v_place, v_state FROM public.screening_appeals a
      JOIN public.screening_verdicts v ON v.id = a.answer_verdict_id AND v.pass = 'appeal' WHERE a.id = p_item AND a.level = 1 AND a.state <> 'open';
  END IF;
  v_person := coalesce(v_person, v_strike.person_id);
  v_place := coalesce(v_place, v_strike.home_country_code);
  v_ctx := public.door_context('staff', public.ai_review_resource(p_kind), 'decide', 'staff_moderation', v_place, 'match');
  IF v_person IS NULL THEN PERFORM public.door_refuse('badValue', 'item'); END IF;
  IF p_agree IS NULL THEN PERFORM public.door_refuse('badValue', 'agree'); END IF;
  IF p_note IS NOT NULL AND v_note IS NULL THEN PERFORM public.door_refuse('badValue', 'note'); END IF;
  IF NOT p_agree THEN v_note := public.staff_reason(p_note); END IF;
  IF v_person = v_ctx.uid THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  INSERT INTO public.ai_decision_reviews (kind, item_id, agree, note, reviewer_id, home_country_code) VALUES (p_kind, p_item, p_agree, v_note, v_ctx.uid, v_place) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;

  IF NOT p_agree THEN
    -- the person's row first, as every writer of a pause, a limit or their case holds it
    IF p_kind IN ('limit', 'minor', 'minor_appeal') THEN
      PERFORM 1 FROM public.profiles p WHERE p.user_id = v_person FOR UPDATE;
    END IF;
    -- what a person has settled since is theirs: the pause, its appeal or its case; the words a limit stands on
    IF (p_kind = 'limit' AND coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v WHERE v.item_kind = v_strike.item_kind AND v.item_id = v_strike.item_id
                                          AND v.decision IS NOT NULL ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false))
       OR (p_kind IN ('minor', 'minor_appeal') AND EXISTS (
             SELECT 1 FROM public.minor_pauses p
              WHERE ((p_kind = 'minor' AND p.check_id = p_item) OR p.id = v_pause)
                AND ((p_kind = 'minor' AND p.started_by IS NOT NULL) OR (p.ended_at IS NOT NULL AND p.ended_by_ai IS FALSE)
                     OR EXISTS (SELECT 1 FROM public.minor_appeals a WHERE a.pause_id = p.id AND a.decided_by IS NOT NULL))))
       OR (p_kind = 'minor' AND EXISTS (SELECT 1 FROM public.age_checks k JOIN public.staff_cases c ON c.id = k.case_id WHERE k.id = p_item AND c.closed_by IS NOT NULL)) THEN
      PERFORM public.door_refuse('personDecided');
    END IF;
    -- undone through the writer that made it, and its person is told there
    IF p_kind IN ('message', 'appeal') THEN
      v_undone := CASE p_kind WHEN 'message' THEN public.message_decision_undo(p_item, v_ctx.uid, v_note) ELSE public.appeal_decision_undo(p_item, v_ctx.uid) END;
      IF v_undone = 'severe' THEN PERFORM public.door_refuse('severeStays'); END IF;
      IF v_undone = 'person' THEN PERFORM public.door_refuse('personDecided'); END IF;
      v_done := v_undone <> 'unchanged';
    ELSIF p_kind = 'freeze' THEN
      PERFORM public.door_refuse('severeStays');
    ELSIF p_kind = 'limit' THEN
      v_done := public.standing_apply(v_person, v_strike.track, v_strike.item_kind, v_strike.item_id, NULL) = 'overturned';
      PERFORM public.notify_emit('appeal.result', v_person, NULL, 'review:' || p_item::text, jsonb_build_object('kind', 'limit', 'state', 'granted'));
    ELSIF p_kind = 'minor' AND v_state = 'pause' THEN
      SELECT p.id INTO v_pause FROM public.minor_pauses p WHERE p.check_id = p_item AND p.ended_at IS NULL;
      IF v_pause IS NULL AND NOT EXISTS (SELECT 1 FROM public.minor_pauses p WHERE p.check_id = p_item) THEN
        -- the person was paused already by another text, so this answer made no pause of its own: a person decides its case
        PERFORM public.minor_to_person(p_item);
      ELSE
        v_done := coalesce(public.minor_pause_end(v_pause, v_ctx.uid, v_note), false);
      END IF;
    ELSIF p_kind = 'minor' THEN
      -- a wrong clear pauses nobody by itself: a person decides the case, with the words that prove it
      PERFORM public.minor_to_person(p_item);
    ELSIF p_kind = 'minor_appeal' AND v_state = 'granted' THEN
      v_done := public.minor_pause_resume(v_pause, v_ctx.uid, v_note);
    ELSIF p_kind = 'minor_appeal' THEN
      v_done := public.minor_pause_end(v_pause, v_ctx.uid, v_note);
    END IF;
    IF NOT coalesce(v_done, false) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  END IF;
  PERFORM public.log_audit('ai.review', 'ai_decision_reviews', p_kind || ':' || p_item::text, jsonb_strip_nulls(jsonb_build_object('person', v_person, 'agree', p_agree, 'note', v_note)));
  RETURN jsonb_build_object('ok', true, 'agree', p_agree);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_ai_decision_review', 'staff_moderation', SQLERRM);
END
$body$;
COMMENT ON FUNCTION public.admin_ai_decision_review(text, uuid, boolean, text) IS
  'cursor-stage3-x2 (DEC-725): a person''s review of a decision the AI made alone: agreed, it changes nothing but the mark; disagreed, it is undone in the same call and its person is told.';
REVOKE ALL ON FUNCTION public.admin_ai_decision_review(text, uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_decision_review(text, uuid, boolean, text) TO authenticated, service_role;


-- ------------------------------------------------------------ 5. the proof
-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.admin_set_account_status(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_account_status(uuid,text,text) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-12
-- (a) the phrases: refused without the permission, for an unknown language or country, with no number or two, twice the same; added, changed, listed;
-- (b) a report confirmed by a person hides the message, strikes its writer, tells the reporter; cleared leaves the message; (c) a child's report:
-- pause refused with no quote and with one not theirs, taken with theirs; the case closed; released on its appeal with no strike; clear on another;
-- (d) a strikes case: ban closes the track for good; suspend deactivates the account and its shop; a decided case refused; (e) one's own refused, a
-- viewer refused, a short reason refused; (f) the AI's decisions listed; agreeing changes the mark alone, twice refused; disagreeing ends the pause,
-- puts back a wrongly granted one, overturns a limit, sends a wrong clear to a person; a freeze stays; (g) the answer to an appeal undone for a
-- message, a question and an ad: a kept one granted at the second level, a granted one refused again with its strike; what a person settled stays; (h) every report of words wrongly cleared waits again; a
-- shadow answer is no decision; a kept appeal of a pause undone ends it; a message agreed with keeps its state, one disagreed with moves; (i) an answer of pause that made none.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_w      uuid := gen_random_uuid();
  v_f      uuid := gen_random_uuid();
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
  v_conv  uuid;
  v_case  uuid;
  v_check uuid;
  v_id    uuid;
  v_later uuid;
  v_shop  uuid;
  v_row   record;
  v_kind  text;
  v_item  uuid;
  v_ap    uuid;
  v_job   uuid;
  v_n     integer;
  v_kept  boolean;
  v_items uuid[] := '{}';
  v_aps   uuid[] := '{}';
  v_why   text := 'Read with the whole conversation';
  v_mine  text := 'I am a grown man of thirty, the number was a size';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f12-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_w, v_f]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c, v_s, v_w, v_f) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_w, v_f]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_w, v_f]) u, unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'message_report', 'appeal', 'staff_moderation', 'staff_config']) act ON CONFLICT DO NOTHING;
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
     WHERE o.name = v_tag || '-all' AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'), ('screening', 'view'), ('screening', 'decide'), ('listings', 'review'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_w, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_w, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_w, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-see', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-see' AND (r.name, p.action) IN (('standing', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_w, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-see';
    -- one who decides about people here, and about ads in another market alone
    INSERT INTO public.countries (code, name_en, is_active) VALUES ('XY', v_tag || ' other', true);
    INSERT INTO public.markets (country_code, status) VALUES ('XY', 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_f, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_f, v_f, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_f, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-far', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-far' AND (r.name, p.action) IN (('standing', 'decide'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_f, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-far';
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ads', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ads' AND (r.name, p.action) IN (('screening', 'decide'), ('listings', 'review'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_f, o.id, 'country', 'XY' FROM public.roles o WHERE o.name = v_tag || '-ads';
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.minor', v_code, 1, 0, 1, true, true);
    -- e2e-mig- park (DEC-350): switched inside the rolled-back block alone
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = 'age_check' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.shops (owner_id, home_country_code) VALUES (v_b, v_code) RETURNING id INTO v_shop;
    v_conv := (public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Pay me first by wire') ->> 'conversation')::uuid;
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'A harmless line');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 15 years old');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 16 years old');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'My son is 12');
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE state IN ('queued', 'claimed') AND item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
    v_got := (public.admin_age_phrase_set(NULL, public.language_code('base'), 'age', 'i reached {n} ' || v_tag, NULL, true) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_age_phrase_set(NULL, 'zzz', 'age', 'i reached {n}', NULL, true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_age_phrase_set(NULL, public.language_code('base'), 'age', 'i reached {n}', 'ZZ', true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_age_phrase_set(NULL, public.language_code('base'), 'age', 'i reached it', NULL, true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_age_phrase_set(NULL, public.language_code('base'), 'school', '{n} and {n}', NULL, true) ->> 'message');
    v_id := (public.admin_age_phrase_set(NULL, public.language_code('base'), 'age', 'I Reached {n} ' || v_tag, v_code, true) ->> 'id')::uuid;
    v_got := v_got || ' ' || (public.admin_age_phrase_set(NULL, public.language_code('base'), 'age', 'i reached {n} ' || v_tag, v_code, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_age_phrase_set(v_id, public.language_code('base'), 'age', 'i reached {n} ' || v_tag, v_code, true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_age_phrase_set(v_id, public.language_code('base'), 'age', 'i reached {n} ' || v_tag, NULL, false) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_age_phrase_set(gen_random_uuid(), public.language_code('base'), 'age', 'i reached {n} x', NULL, false) ->> 'message');
    v_got := v_got || ' ' || (SELECT (p ->> 'form' = 'i reached {n} ' || v_tag)::text || (p ->> 'on') FROM jsonb_array_elements(public.admin_age_phrases()) p WHERE p ->> 'id' = v_id::text);
    IF v_got IS DISTINCT FROM 'permissionDenied badValue:language badValue:country badValue:form badValue:form badValue:form nothingChanged true phraseNotFound truefalse' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (a): %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, 1, 'scam') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
    v_got := (public.admin_standing_decide(v_case, 'confirm', v_why) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'confirm', 'no') ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'ban', v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'confirm', v_why) ->> 'decision');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'confirm', v_why) ->> 'message');
    v_got := v_got || ' ' || (SELECT m.state || ' ' || m.hidden_code FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 1);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.person_id = v_b);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'messages.report_closed' AND n.user_id = v_a AND n.facts ->> 'decision' = 'confirmed');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, 2, 'other', 'It felt wrong') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := public.admin_standing_case(v_case);
    v_got := v_got || ' ' || (v_ans ->> 'seq');
    v_got := v_got || ' ' || (v_ans ->> 'note');
    v_got := v_got || ' ' || (v_ans ->> 'person_name' IS NOT NULL)::text;
    v_got := v_got || ' ' || (v_ans::text LIKE '%harmless%')::text;
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'clear', v_why) ->> 'decision');
    v_got := v_got || ' ' || (SELECT m.state FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 2);
    IF v_got IS DISTINCT FROM 'permissionDenied reasonRequired badValue:decision confirm caseClosed hidden scam 1 1 2 It felt wrong true false clear delivered' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (b): %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, 3, 'minor') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_standing_decide(v_case, 'pause', v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'pause', v_why, 'I am 17') ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'release', v_why) ->> 'message');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'pause', v_why, 'I am 15') ->> 'decision');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (public.admin_standing_case(v_case) #>> '{pause,by}');
    v_got := v_got || ' ' || (public.admin_standing_case(v_case) ->> 'state');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'appeal');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := v_got || ' ' || public.minor_appeal_failed(v_row.id, v_row.claim, true);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (SELECT string_agg(r ->> 'appeal', ',') FROM jsonb_array_elements(public.admin_standing_cases('open', 'minor') -> 'rows') r WHERE r ->> 'id' = v_case::text);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'clear', v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'release', v_why) ->> 'decision');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.person_id = v_b);
    v_got := v_got || ' ' || (public.admin_standing_case(v_case) #>> '{appeals,1,state}');
    v_got := v_got || ' ' || (public.admin_standing_case(v_case) ->> 'decision');
    IF v_got IS DISTINCT FROM 'evidenceRequired evidenceRequired badValue:decision false pause true person closed reading person true badValue:decision release false 1 granted release' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (c): %', v_got; END IF;
    -- (f)
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 4;
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 16', 'ownAge', 'Says 16', 'v1', 'm1');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := (SELECT r FROM jsonb_array_elements(public.admin_account_decisions(true, false) -> 'rows') r WHERE r ->> 'id' = v_check::text);
    v_got := v_got || ' ' || (v_ans ->> 'kind');
    v_got := v_got || ' ' || (v_ans ->> 'outcome');
    v_got := v_got || ' ' || (v_ans ->> 'quote');
    v_got := v_got || ' ' || (v_ans ->> 'version');
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, 'no') ->> 'message');
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, true, NULL) ->> 'message');
    v_got := v_got || ' ' || jsonb_array_length(public.admin_account_decisions(NULL, true) -> 'rows');
    -- a wrong clear goes to a person, and one that is agreed with stays as it is
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 5;
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'clear', NULL, 'someoneElse', 'A son', 'v1', 'm1');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || (SELECT c.state FROM public.staff_cases c JOIN public.age_checks k ON k.case_id = c.id WHERE k.id = v_check);
    v_case := (SELECT k.case_id FROM public.age_checks k WHERE k.id = v_check);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'pause', v_why, 'I am 15 years') ->> 'decision');
    -- the AI grants its appeal wrongly, and a person puts the pause back
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'appeal');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := v_got || ' ' || public.minor_appeal_record(v_row.id, v_row.claim, 'grant', 'confirmed', 'Thirty', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor_appeal', v_row.id, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'paused minor pause I am 16 v1 reasonRequired true false nothingChanged 1 cleared true open pause reading granted false true true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (f): %', v_got; END IF;
    PERFORM public.minor_pause_end(p.id, v_s, v_why) FROM public.minor_pauses p WHERE p.person_id = v_b AND p.ended_at IS NULL;
    -- a limit and a freeze the ladder made by the AI's own verdicts
    PERFORM set_config('request.jwt.claims', '{}', true);
    FOR v_id IN SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq IN (4, 5) ORDER BY m.seq LOOP
      INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, model) VALUES ('message', v_id, 'second', public.screening_fingerprint('message', v_id), 'refuse', '[]'::jsonb, 'e2e-mig', 'm') RETURNING id INTO v_check;
      INSERT INTO public.screening_jobs (item_kind, item_id, state, stage, outcome, applied_verdict_id, applied_at) VALUES ('message', v_id, 'done', 'apply', 'applied', v_check, now());
      PERFORM public.standing_apply(v_b, 'messaging', 'message', v_id, CASE WHEN v_got = 'limit' THEN (SELECT p.code FROM public.screening_policy p WHERE p.kind = 'severe' LIMIT 1) ELSE 'scam' END);
      v_got := 'limit';
    END LOOP;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := public.admin_account_decisions(NULL, false);
    v_got := (SELECT string_agg(r ->> 'kind', ',' ORDER BY r ->> 'kind' DESC) FROM jsonb_array_elements(v_ans -> 'rows') r WHERE r ->> 'person' = v_b::text);
    SELECT (r ->> 'id')::uuid INTO v_id FROM jsonb_array_elements(v_ans -> 'rows') r WHERE r ->> 'kind' = 'limit' AND r ->> 'person' = v_b::text;
    v_got := v_got || ' ' || (public.admin_ai_decision_review('limit', v_id, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || (SELECT (lm.ended_at IS NOT NULL)::text FROM public.standing_limits lm WHERE lm.id = v_id);
    SELECT (r ->> 'id')::uuid INTO v_id FROM jsonb_array_elements(v_ans -> 'rows') r WHERE r ->> 'kind' = 'freeze' AND r ->> 'person' = v_b::text;
    v_got := v_got || ' ' || (public.admin_ai_decision_review('freeze', v_id, false, v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_ai_decision_review('freeze', v_id, true, NULL) ->> 'ok');
    IF v_got IS DISTINCT FROM 'limit,freeze true true severeStays true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (f, the ladder): %', v_got; END IF;
    -- (d, e)
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.staff_cases (kind, person_id, track, strike_id, state, home_country_code) SELECT 'strikes', v_b, 'messaging', s.id, 'open', v_code FROM public.standing_strikes s WHERE s.person_id = v_b AND s.overturned_at IS NULL AND NOT s.severe LIMIT 1 RETURNING id INTO v_case;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_standing_decide(v_case, 'confirm', v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'ban', v_why) ->> 'decision');
    v_got := v_got || ' ' || (public.standing_state(v_b) #>> '{messaging,closed}');
    v_got := v_got || ' ' || (public.standing_state(v_b) #>> '{posting,closed}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.staff_cases (kind, person_id, track, state, home_country_code) VALUES ('strikes', v_b, 'posting', 'open', v_code) RETURNING id INTO v_case;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'ban', v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'suspend', v_why) ->> 'decision');
    v_got := v_got || ' ' || public.account_is_deactivated(v_b)::text;
    v_got := v_got || ' ' || (SELECT s.state FROM public.shops s WHERE s.id = v_shop);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log g WHERE g.action = 'user.status_change' AND g.entity_id = v_b::text);
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.account_status_set(v_b, 'active', NULL);
    INSERT INTO public.staff_cases (kind, person_id, track, state, home_country_code) VALUES ('strikes', v_s, 'posting', 'open', v_code) RETURNING id INTO v_case;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (SELECT s.state FROM public.shops s WHERE s.id = v_shop);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'clear', v_why) ->> 'message');
    v_got := v_got || ' ' || (public.admin_standing_decide(gen_random_uuid(), 'clear', v_why) ->> 'message');
    IF v_got IS DISTINCT FROM 'badValue:decision ban true false badValue:decision suspend true suspended 1 closed permissionDenied:own caseNotFound' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (d, e): %', v_got; END IF;
    -- (h) two reports of the same words, cleared by the check, wait again when a person finds the clear wrong
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_conv := (public.message_store(v_c, v_pub, NULL, gen_random_uuid(), 'I am 14 now') ->> 'conversation')::uuid;
    FOR v_kind IN SELECT unnest(ARRAY['My niece is 12', 'My niece is 12', 'A plain line', 'Another plain line']) LOOP
      PERFORM public.message_store(v_c, NULL, v_conv, gen_random_uuid(), v_kind);
    END LOOP;
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE state IN ('queued', 'claimed') AND item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    SELECT 'message', m.id, 'second', public.screening_fingerprint('message', m.id), 'pass', '[]'::jsonb, 'e2e-mig', clock_timestamp() FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq IN (4, 5);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, 2, 'minor') ->> 'case')::uuid;
    v_id := (public.conversation_report(v_conv, 3, 'minor') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT k.id INTO v_check FROM public.age_checks k WHERE k.case_id = v_case;
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := public.minor_check_record(v_check, v_row.claim, 'clear', NULL, 'someoneElse', 'A niece', 'v1', 'm1');
    v_got := v_got || ' ' || (SELECT string_agg(c.state || ':' || c.decision, ',') FROM public.staff_cases c WHERE c.id IN (v_case, v_id));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || (SELECT string_agg(c.state || ':' || coalesce(c.decision, 'none'), ',' ORDER BY c.id = v_id) FROM public.staff_cases c WHERE c.id IN (v_case, v_id));
    -- an answer in shadow is none of the AI's decisions; one kept for real is undone by ending the pause
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 1;
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 14', 'ownAge', 'Says 14', 'v1', 'm1');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    PERFORM public.minor_appeal_open(v_mine);
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := v_got || ' ' || public.minor_appeal_record(v_row.id, v_row.claim, 'keep', 'notStated', 'n', 'v1', 'm1');
    UPDATE public.minor_appeals SET ai_shadow = true WHERE id = v_row.id AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor_appeal', v_row.id, false, v_why) ->> 'message') || ' '
          || (SELECT count(*) FROM jsonb_array_elements(public.admin_account_decisions(NULL, NULL) -> 'rows') r WHERE r ->> 'id' = v_row.id::text);
    UPDATE public.minor_appeals SET ai_shadow = false WHERE id = v_row.id AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor_appeal', v_row.id, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || public.minor_paused(v_c)::text;
    IF v_got IS DISTINCT FROM 'cleared closed:clear,closed:clear true open:none,review:none paused person badValue:item 0 true false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (h): %', v_got; END IF;
    v_got := (SELECT string_agg(coalesce(public.admin_ai_decision_review('message', m.id, m.seq = 4, CASE WHEN m.seq = 5 THEN v_why END) ->> 'message', 'done'), ' ' ORDER BY m.seq) FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq IN (4, 5));
    v_got := v_got || ' ' || (SELECT string_agg(m.state, ' ' ORDER BY m.seq) FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq IN (4, 5));
    IF v_got IS DISTINCT FROM 'done done delivered hidden' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (h, messages): %', v_got; END IF;
    -- (i) a second answer of pause about one paused already made no pause of its own: disagreed with, its case goes to a person and the pause stands
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_check := public.minor_case_open('words', 'message', (public.message_store(v_c, NULL, v_conv, gen_random_uuid(), 'I am 12') ->> 'message')::uuid);
    v_id := public.minor_case_open('words', 'message', (public.message_store(v_c, NULL, v_conv, gen_random_uuid(), 'I am 13') ->> 'message')::uuid);
    v_got := '';
    FOR v_row IN SELECT * FROM public.minor_check_claim(20) c WHERE c.id IN (v_check, v_id) ORDER BY c.own LOOP
      v_got := v_got || public.minor_check_record(v_row.id, v_row.claim, 'pause', v_row.own, 'ownAge', 'n', 'v1', 'm1') || ' ';
    END LOOP;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || coalesce(public.admin_ai_decision_review('minor', v_id, false, v_why) ->> 'message', 'done');
    v_got := v_got || ' ' || public.minor_paused(v_c)::text;
    v_got := v_got || ' ' || (SELECT c.state FROM public.staff_cases c JOIN public.age_checks k ON k.case_id = c.id WHERE k.id = v_id);
    v_got := v_got || ' ' || coalesce(public.admin_ai_decision_review('minor', v_check, false, v_why) ->> 'message', 'done');
    v_got := v_got || ' ' || public.minor_paused(v_c)::text;
    IF v_got IS DISTINCT FROM 'paused paused done true open done false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (i): %', v_got; END IF;
    -- (g) seven refusals of v_c appealed, three kept and four granted by the appeal judge's own claimed job
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    v_n := (SELECT max(m.seq) FROM public.messages m WHERE m.conversation_id = v_conv);
    PERFORM public.message_store(v_c, NULL, v_conv, gen_random_uuid(), 'Kept secret words');
    PERFORM public.message_store(v_c, NULL, v_conv, gen_random_uuid(), 'Granted secret words');
    PERFORM public.message_store(v_c, NULL, v_conv, gen_random_uuid(), 'Upheld secret words');
    INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code) VALUES (v_ad, v_c, 'Granted secret question', v_code) RETURNING id INTO v_id;
    INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code) VALUES (v_ad, v_c, 'Another secret question', v_code) RETURNING id INTO v_later;
    UPDATE public.listings SET status = 'rejected' WHERE id = v_ad AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_got := '';
    FOR v_kind, v_item, v_kept IN
      SELECT x.kind, x.item, x.kept FROM (SELECT m.seq AS n, 'message' AS kind, m.id AS item, m.seq <> v_n + 2 AS kept FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq > v_n
        UNION ALL VALUES (104, 'question', v_id, false), (105, 'question', v_later, false), (106, 'listing', v_ad, true), (107, 'listing', v_ad, false)) x ORDER BY x.n LOOP
      UPDATE public.listings SET status = 'rejected' WHERE id = v_item AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
      UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE item_id = v_item AND state IN ('queued', 'claimed') AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version, created_at)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, 'second', public.screening_fingerprint(v_kind, v_item), 'refuse',
              '[{"code": "scam", "box": "description", "evidence": "secret"}]'::jsonb, 'e2e-mig', clock_timestamp()) RETURNING id INTO v_check;
      IF v_kind = 'message' THEN
        UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now(), hidden_code = 'scam' WHERE id = v_item AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
      ELSIF v_kind = 'question' THEN
        UPDATE public.listing_questions SET state = 'hidden', hidden_code = 'scam', judged_at = now() WHERE id = v_item AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
      END IF;
      IF v_kind <> 'listing' THEN
        PERFORM public.standing_apply(v_c, 'messaging', v_kind, v_item, 'scam');
      END IF;
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, v_check, CASE WHEN v_kind = 'listing' THEN v_a ELSE v_c END, v_code, 'It is fine', 1) RETURNING id INTO v_ap;
      UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE item_id = v_item AND state IN ('queued', 'claimed') AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, 'claimed', 'apply', v_ap, public.screening_fingerprint(v_kind, v_item), now(), now() + interval '1 minute', now(), v_ap) RETURNING id INTO v_job;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, decision, codes, rules_version, created_at)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, v_job, 'appeal', public.screening_fingerprint(v_kind, v_item), CASE WHEN v_kept THEN 'refuse' ELSE 'pass' END,
              CASE WHEN v_kept THEN '[{"code": "scam", "box": "description", "evidence": "secret"}]' ELSE '[]' END::jsonb, 'e2e-mig', clock_timestamp());
      v_ans := public.screening_apply(v_job, v_ap);
      IF (v_ans ->> 'applied')::boolean IS NOT TRUE THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (g): the appeal of a % was answered %', v_kind, v_ans; END IF;
      v_items := v_items || v_item;
      v_aps := v_aps || v_ap;
      IF v_kind = 'listing' THEN
        -- undone while it is the ad's newest appeal: a kept one shows it, a granted one refuses it
        PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
        v_got := v_got || (public.admin_ai_decision_review('appeal', v_ap, false, v_why) ->> 'message') || ' ';
        PERFORM set_config('request.jwt.claims', json_build_object('sub', v_f::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_f::text)::text, true);
        v_got := v_got || (public.admin_ai_decision_review('appeal', v_ap, false, v_why) ->> 'message') || ' ';
        PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
        v_got := v_got || coalesce(public.admin_ai_decision_review('appeal', v_ap, false, v_why) ->> 'message', 'done');
        v_got := v_got || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ad) || ' ';
        PERFORM set_config('request.jwt.claims', '{}', true);
      END IF;
    END LOOP;
    -- the seller's notice waits for the transaction's end
    SET CONSTRAINTS ALL IMMEDIATE;
    v_got := v_got || (SELECT count(*) FROM public.notices n WHERE n.user_id = v_a AND n.event = 'listing.person_decision' AND n.facts ->> 'decision' = 'refuse');
    -- the third message's second level is upheld by a person first
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    INSERT INTO public.screening_appeals (item_kind, item_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT a.item_kind, a.item_id, a.verdict_id, a.appellant_id, a.home_country_code, a.sentence, 2 FROM public.screening_appeals a WHERE a.id = v_aps[3] ON CONFLICT DO NOTHING;
    PERFORM public.appeal_person_apply(a.id, 'upheld', v_s) FROM public.screening_appeals a WHERE a.item_id = v_items[3] AND a.level = 2;
    FOR v_i IN 1 .. 4 LOOP
      v_got := v_got || ' ' || coalesce(public.admin_ai_decision_review('appeal', v_aps[v_i], false, v_why) ->> 'message', 'done');
      v_got := v_got || ' ' || coalesce((SELECT m.state FROM public.messages m WHERE m.id = v_items[v_i]), (SELECT q.state FROM public.listing_questions q WHERE q.id = v_items[v_i])) || ' '
            || (SELECT (s.overturned_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_items[v_i]);
    END LOOP;
    v_got := v_got || ' ' || (SELECT string_agg(a.state, ',') FROM public.screening_appeals a WHERE a.item_id = v_items[1] AND a.level = 2);
    IF v_got IS DISTINCT FROM 'permissionDenied permissionDenied done active permissionDenied permissionDenied done rejected 1 done delivered false done hidden true personDecided hidden true done hidden true overturned' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (g): %', v_got;
    END IF;
    -- a question answered since has other words than its appeal judged: the undo touches neither the answer nor the strike
    UPDATE public.listing_questions SET answer = 'A good answer', answer_public = true, answered_by = v_a, answered_at = now(), answer_state = 'passed', answer_judged_at = now(), published_at = now() WHERE id = v_later AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_c AND u.email LIKE 'e2e-mig-%');
    v_got := (public.admin_ai_decision_review('appeal', v_aps[5], false, v_why) ->> 'message');
    v_got := v_got || ' ' || (SELECT q.state || ' ' || q.answer_state FROM public.listing_questions q WHERE q.id = v_later);
    v_got := v_got || ' ' || (SELECT (s.overturned_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_later);
    -- a message a person has given back is reported: a person reads it, no judge; confirmed, it hides and its strike stands again
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, v_n + 1, 'scam') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (SELECT c.state FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_items[1] AND j.state IN ('queued', 'claimed'));
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'confirm', v_why) ->> 'decision');
    v_got := v_got || ' ' || (SELECT m.state FROM public.messages m WHERE m.id = v_items[1]);
    v_got := v_got || ' ' || (SELECT (s.overturned_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_items[1]);
    IF v_got IS DISTINCT FROM 'nothingChanged passed passed false open 0 confirm hidden true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof (g, since): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-12-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-12-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f12-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 12 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-12
INSERT INTO public.migration_marks (version) VALUES ('20261224031100') ON CONFLICT DO NOTHING;
