-- e2e-areas: messages, admin-screening, admin-listings, my-listings
-- cursor-stage3-sec1, file 8 (docs/governance/briefs/cursor-stage3-sec1-ruling-2.md, points 1 to 3): THE SEVERE STRIKE HOLDS
-- THE RECORD OF A PERSON'S DECISION; AN AI'S QUOTE IS READ IN THE PERSON'S OWN WORDS.
--   1. standing_apply: standing_strikes.lifted_at is written when the item's newest decided verdict is a person's, on each of
--      its three roads (a lifted hide; a refusal of an item that holds a strike; a new strike, born lifted). The stop is read
--      from the strike alone: a judge's later verdict, a change of the item and its removal write nothing (DEC-454).
--   2. The two roads of a person's refusal that did not reach the ladder: transition_listing_core (an ad refused; one line
--      of its live body) and appeal_person_apply (the appeal of a message or a question upheld). Service-only, as before.
--   3. minor_quote_said(person, quote, reason, country, kind, item): the quote states the age or school (minor_quote_states) and so
--      does one of the person's own texts that holds it, among the item's words and the person's messages of its conversation
--      (DEC-725). The two last arguments, forms and adult age, are for the proof; the callers pass none. Service-only.
--   4. minor_check_record and minor_pause_write: an AI pause asks minor_quote_said; a staff pause is unchanged.
-- Chained after the mark 20261231130600; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130600') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the mark 20261231130600 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231230000') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: this file is already applied (mark 20261231230000)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_apply(uuid,text,text,uuid,text,timestamptz)'))
     IS DISTINCT FROM 'fe154b7fcee9c30795389774d114530c' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: standing_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '0a51b47f58c4328b3b76c59acca1ea87' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: transition_listing_core';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.appeal_person_apply(uuid,text,uuid)'))
     IS DISTINCT FROM 'f072fe68cb634183a1b07c01102923e7' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: appeal_person_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'))
     IS DISTINCT FROM 'ff77ef5798fa76b1666b3021104beeaa' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: minor_check_record';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_pause_write(uuid,text,uuid,text)'))
     IS DISTINCT FROM '30f1f0d0bbd8be8e2c7a5617ca4df0d9' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: minor_pause_write';
  END IF;
  IF to_regprocedure('public.minor_quote_said(uuid,text,text,text,text,uuid,text[],numeric)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: a function this file creates already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the ladder writes a person's decision on the strike
CREATE OR REPLACE FUNCTION public.standing_apply(p_person uuid, p_track text, p_cause_kind text, p_cause_item uuid, p_code text, p_at timestamptz DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $apply$
DECLARE
  v_at      timestamptz := coalesce(p_at, now());
  v_window  numeric;
  v_days2   numeric;
  v_days3   numeric;
  v_country character(2);
  v_strike  public.standing_strikes%ROWTYPE;
  v_severe  boolean;
  v_step    integer;
  v_limit   uuid;
  v_shop    uuid;
  v_case    uuid;
  v_person  boolean;
BEGIN
  IF p_person IS NULL OR p_track IS NULL OR p_track NOT IN ('posting', 'messaging') OR p_cause_kind IS NULL OR p_cause_item IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- one person's ladder moves one strike at a time
  PERFORM 1 FROM public.profiles pr WHERE pr.user_id = p_person FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'badValue';
  END IF;
  -- cursor-stage3-sec1 (ruling 2): the one test of every road below: the item's newest decided verdict is a person's
  v_person := coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v
                         WHERE v.item_kind = p_cause_kind AND v.item_id = p_cause_item AND v.decision IS NOT NULL
                         ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false);
  IF p_code IS NULL THEN
    -- the item's hide lifted (its appeal overturned it): its strike ends with its limit; a severe one never does (DEC-447)
    UPDATE public.standing_strikes s SET overturned_at = v_at
     WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item AND s.person_id = p_person AND s.overturned_at IS NULL AND NOT s.severe
    RETURNING * INTO v_strike;
    IF NOT FOUND THEN
      -- cursor-stage3-sec1 (contract 5, ruling 2): a severe strike is never overturned (DEC-447); a person's decision on its item
      -- is written on it and ends its stop (DEC-454), never a judge's
      SELECT s.* INTO v_strike FROM public.standing_strikes s
       WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item AND s.person_id = p_person AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL;
      IF NOT FOUND OR NOT v_person THEN
        RETURN 'unchanged';
      END IF;
      UPDATE public.standing_strikes s SET lifted_at = v_at WHERE s.id = v_strike.id;
      RETURN 'lifted';
    END IF;
    -- cursor-stage3-sec1 (contract 7): a track a person closed for good opens again only under a staff session that holds the standing permission
    UPDATE public.standing_limits lm SET ended_at = v_at
     WHERE lm.strike_id = v_strike.id AND lm.ended_at IS NULL AND (NOT lm.for_good OR public.standing_decider_session(p_person, v_strike.home_country_code));
    RETURN 'overturned';
  END IF;
  IF EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item) THEN
    -- cursor-stage3-sec1 (ruling 2): a person's refusal of an item that holds a severe strike is written on it
    IF v_person THEN
      UPDATE public.standing_strikes s SET lifted_at = v_at
       WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL;
    END IF;
    RETURN 'unchanged';
  END IF;
  -- cursor-stage3-x3 (contract 10): the ladder of the person's own market
  SELECT d.home_country_code INTO v_country FROM public.user_directory d WHERE d.user_id = p_person;
  v_window := public.dial_in_market('standing_window_days', v_country);
  v_days2 := public.dial_in_market('standing_limit_days_2', v_country);
  v_days3 := public.dial_in_market('standing_limit_days_3', v_country);
  -- cursor-stage3-sec1 (contract 7): a code is severe only while its policy row is active for the person's market
  v_severe := EXISTS (SELECT 1 FROM public.screening_policy p
                       WHERE p.code = p_code AND p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country));
  -- the step: this strike's place among the person's strikes on the track within the window
  v_step := least(4, 1 + (SELECT count(*) FROM public.standing_strikes s
                           WHERE s.person_id = p_person AND s.track = p_track AND s.overturned_at IS NULL
                             AND s.created_at <= v_at AND s.created_at > v_at - make_interval(days => v_window::integer)))::integer;
  -- cursor-stage3-x2 (contract 9): the shop the words were written for; the strike stays the writer's own
  v_shop := CASE p_cause_kind WHEN 'message' THEN (SELECT m.shop_id FROM public.messages m WHERE m.id = p_cause_item)
                              WHEN 'question' THEN (SELECT q.shop_id FROM public.listing_questions q WHERE q.id = p_cause_item AND q.asker_id <> p_person) END;
  -- cursor-stage3-sec1 (ruling 2): a severe strike born of a person's own refusal is born lifted
  INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, shop_id, home_country_code, created_at, lifted_at)
  VALUES (p_person, p_track, p_cause_kind, p_cause_item, p_code, v_severe, v_step, v_shop, v_country, v_at,
          CASE WHEN v_severe AND v_person THEN v_at END)
  RETURNING * INTO v_strike;
  PERFORM public.notify_emit('standing.strike', p_person, NULL, 'strike:' || v_strike.id::text,
                             jsonb_build_object('kind', p_track, 'level', v_step::text));
  -- contract 10: the shop's owner and managers hear too, once each; the writer has the notice above. Their notice carries no step of the writer's
  IF v_shop IS NOT NULL THEN
    PERFORM public.notify_emit('shop.strike', w.id, NULL, 'strike:' || v_strike.id::text, jsonb_build_object('shop', v_shop::text)
              || CASE WHEN p_cause_kind = 'message' THEN jsonb_build_object('conversation', (SELECT m.conversation_id::text FROM public.messages m WHERE m.id = p_cause_item))
                      ELSE jsonb_build_object('question', p_cause_item::text) END)
       FROM public.notice_people('shop.strike', NULL, v_shop) w(id) WHERE w.id <> p_person;
  END IF;
  IF v_severe THEN
    -- the stop is this strike, read by message_frozen and the posting gate (DEC-454), until a person decides its item
    RETURN 'frozen';
  END IF;
  -- cursor-stage3-sec1 (contract 7): at step 4, and at every later strike while the case is open, the track is limited until the case
  -- closes: the limit names its case, and standing_limit_live holds it while that case is open
  SELECT c.id INTO v_case FROM public.staff_cases c WHERE c.kind = 'strikes' AND c.person_id = p_person AND c.track = p_track AND c.state <> 'closed';
  IF v_step = 4 OR v_case IS NOT NULL THEN
    IF v_case IS NULL THEN
      -- a person decides what follows (Decision 1): one open case per person and track
      INSERT INTO public.staff_cases (kind, person_id, track, strike_id, state, home_country_code)
      VALUES ('strikes', p_person, p_track, v_strike.id, 'open', v_country)
      ON CONFLICT DO NOTHING;
      SELECT c.id INTO v_case FROM public.staff_cases c WHERE c.kind = 'strikes' AND c.person_id = p_person AND c.track = p_track AND c.state <> 'closed';
    END IF;
    INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, case_id, home_country_code, created_at)
    VALUES (p_person, p_track, v_strike.id, v_at + make_interval(days => v_days3::integer), v_case, v_country, v_at)
    RETURNING id INTO v_limit;
    PERFORM public.notify_emit('standing.limit', p_person, NULL, 'limit:' || v_limit::text,
                               jsonb_build_object('kind', p_track, 'level', v_step::text));
    RETURN 'case';
  END IF;
  IF v_step IN (2, 3) THEN
    INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, home_country_code, created_at)
    VALUES (p_person, p_track, v_strike.id,
            v_at + make_interval(days => (CASE WHEN v_step = 2 THEN v_days2 ELSE v_days3 END)::integer), v_country, v_at)
    RETURNING id INTO v_limit;
    PERFORM public.notify_emit('standing.limit', p_person, NULL, 'limit:' || v_limit::text,
                               jsonb_build_object('kind', p_track, 'level', v_step::text));
    RETURN 'limited';
  END IF;
  RETURN 'warned';
END
$apply$;
REVOKE ALL ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) TO service_role;

-- ------------------------------------------------------------ 2. the two roads that did not reach the ladder
-- A person's refusal of an ad: the state machine's body is over 10 KB, so its one line is changed in the live definition
-- (rule 30), pinned by md5 before and after.
DO $insert$
DECLARE
  v_old constant text := 'IF NOT v_service AND p_new_status IN (''active'', ''reduced'')';
  v_new constant text := 'IF NOT v_service AND p_new_status IN (''active'', ''reduced'', ''rejected'')';
  v_def text := pg_get_functiondef('public.transition_listing_core(uuid,text)'::regprocedure);
BEGIN
  IF length(v_def) - length(replace(v_def, v_old, '')) <> length(v_old) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the line to change is not there once';
  END IF;
  EXECUTE replace(v_def, v_old, v_new);
END
$insert$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- A person's refusal of the appeal of a message or a question
CREATE OR REPLACE FUNCTION public.appeal_person_apply(p_appeal uuid, p_outcome text, p_reviewer uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $person$
DECLARE
  v_a       public.screening_appeals%ROWTYPE;
  v_verdict uuid;
  v_job     uuid;
  v_claim   uuid := gen_random_uuid();
BEGIN
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal AND a.item_kind IN ('message', 'question');
  IF NOT FOUND OR p_outcome NOT IN ('upheld', 'overturned') THEN
    RAISE EXCEPTION 'appeal_person_apply: an open appeal of a message or a question, and an outcome';
  END IF;
  -- the rows in the one order every holder takes them (DEC-566): a question's ad, the appeal, a message's conversation, then the job
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE v_a.item_kind = 'question' AND q.id = v_a.item_id) FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE v_a.item_kind = 'message' AND m.id = v_a.item_id) FOR UPDATE;
  v_verdict := public.screening_person_verdict(v_a.item_kind, v_a.item_id, CASE WHEN p_outcome = 'overturned' THEN 'pass' ELSE 'refuse' END, p_reviewer);
  INSERT INTO public.screening_jobs (item_kind, item_id, state, stage, appeal_id, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
  VALUES (v_a.item_kind, v_a.item_id, 'claimed', 'apply', v_a.id, public.screening_fingerprint(v_a.item_kind, v_a.item_id), now(), now() + interval '1 minute', now(), v_claim)
  RETURNING id INTO v_job;
  -- the item's state, the appeal's close, the strike and limit it ends and the notices are written there, as for the appeal judge's answer
  PERFORM public.screening_apply(v_job, v_claim);
  -- cursor-stage3-sec1 (ruling 2, DEC-454): a person's refusal is written on the item's severe strike, as a release is
  IF p_outcome = 'upheld' THEN
    PERFORM public.standing_apply(s.person_id, s.track, s.item_kind, s.item_id, NULL)
       FROM public.standing_strikes s
      WHERE s.item_kind = v_a.item_kind AND s.item_id = v_a.item_id AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL;
  END IF;
  RETURN v_verdict;
END
$person$;
REVOKE ALL ON FUNCTION public.appeal_person_apply(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appeal_person_apply(uuid, text, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the quote, in the person's own words
CREATE FUNCTION public.minor_quote_said(p_person uuid, p_quote text, p_reason text, p_country text, p_kind text, p_item uuid,
                                        p_forms text[] DEFAULT NULL, p_min numeric DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $said$
  -- DEC-725: the person's own statement. A quote cut from a longer sentence states what the sentence does not, so the quote is judged
  -- and so is each of the person's own texts that holds it, found as minor_quote_ok finds it
  WITH held AS (
    SELECT i.words FROM public.age_item(p_kind, p_item) i
     WHERE i.person_id = p_person AND public.minor_quote_ok(p_person, p_quote, p_kind, p_item)
    UNION ALL
    SELECT m.body FROM public.age_item(p_kind, p_item) i
      JOIN public.messages m ON m.conversation_id = i.conversation_id AND m.sender_id = p_person AND m.author_kind = 'person'
     WHERE i.person_id = p_person AND public.minor_quote_ok(p_person, p_quote, 'message', m.id)
  ), judged AS (
    SELECT w.quoted, CASE WHEN p_forms IS NULL THEN public.minor_quote_states(w.words, p_reason, p_country)
                          ELSE public.minor_quote_states_core(w.words, p_reason, p_forms, p_min) END AS states
      FROM (SELECT true AS quoted, p_quote AS words UNION ALL SELECT false, h.words FROM held h) w
  )
  SELECT coalesce(bool_or(j.quoted AND j.states) AND bool_or(NOT j.quoted AND j.states), false) FROM judged j
$said$;
COMMENT ON FUNCTION public.minor_quote_said(uuid, text, text, text, text, uuid, text[], numeric) IS
  'cursor-stage3-sec1 (ruling 1, DEC-725): the quote states an age under the adult age, or a school, and so do the person''s own words that hold it.';
REVOKE ALL ON FUNCTION public.minor_quote_said(uuid, text, text, text, text, uuid, text[], numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_quote_said(uuid, text, text, text, text, uuid, text[], numeric) TO service_role;

-- ------------------------------------------------------------ 4. the two writers of a pause
CREATE OR REPLACE FUNCTION public.minor_check_record(p_check uuid, p_claim uuid, p_outcome text, p_quote text, p_reason text, p_note text, p_version text, p_model text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_off   boolean;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check AND k.state = 'waiting' AND k.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  -- an answer after its lease, or with the feature switched off meanwhile, decides nothing: a person does
  IF v_check.lease_until IS NULL OR v_check.lease_until <= now() OR NOT public.age_check_on(v_check.home_country_code) THEN
    RETURN public.minor_check_failed(p_check, p_claim, true);
  END IF;
  -- the rule is held here: a pause stands only on the person's own statement about themselves, quoted word for word
  IF p_outcome IS NULL OR p_outcome NOT IN ('pause', 'clear', 'unsure') OR p_reason IS NULL OR p_reason NOT IN ('ownAge', 'ownGrade', 'someoneElse', 'notStated')
     OR (p_outcome = 'pause' AND (p_reason NOT IN ('ownAge', 'ownGrade') OR NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id))) THEN
    RETURN public.minor_check_failed(p_check, p_claim);
  END IF;
  v_off := public.screening_dial('auto_decide.minor', v_check.home_country_code) = 0;
  UPDATE public.age_checks k
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_quote = nullif(left(btrim(p_quote), 280), ''), ai_remark = nullif(left(btrim(p_note), 280), ''),
         ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
   WHERE k.id = p_check;
  -- cursor-stage3-sec1 (contract 2, ruling 1): a quote that states no age of the person's own, or does so only out of its
  -- sentence, pauses nobody: a person decides
  IF v_off OR p_outcome = 'unsure' OR (p_outcome = 'pause' AND NOT public.minor_quote_said(v_check.person_id, p_quote, p_reason, v_check.home_country_code, v_check.item_kind, v_check.item_id)) THEN
    PERFORM public.minor_to_person(p_check);
    RETURN CASE WHEN v_off THEN 'shadow' ELSE 'person' END;
  END IF;
  IF p_outcome = 'pause' THEN
    PERFORM public.minor_pause_write(p_check, p_quote, NULL, NULL);
    RETURN 'paused';
  END IF;
  PERFORM public.minor_case_close(p_check, 'clear', NULL, NULL);
  RETURN 'cleared';
END
$core$;
REVOKE ALL ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.minor_pause_write(p_check uuid, p_quote text, p_by uuid, p_reason text)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_conv  uuid;
  v_id    uuid;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  -- a person of the staff reads the whole conversation, so their evidence may stand in another of the person's own messages there
  IF p_by IS NOT NULL THEN
    SELECT i.conversation_id INTO v_conv FROM public.age_item(v_check.item_kind, v_check.item_id) i;
  END IF;
  IF NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id, v_conv) THEN
    RETURN NULL;
  END IF;
  -- cursor-stage3-sec1 (contract 2, ruling 1): the AI's quote must state the age or the school of the person's own, as their
  -- own words that hold it do, or a person decides
  IF p_by IS NULL AND NOT public.minor_quote_said(v_check.person_id, p_quote, v_check.ai_reason, v_check.home_country_code, v_check.item_kind, v_check.item_id) THEN
    PERFORM public.minor_to_person(p_check);
    RETURN NULL;
  END IF;
  INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, started_by, reason, home_country_code)
  VALUES (v_check.person_id, p_check, btrim(p_quote), p_by IS NULL, p_by, p_reason, v_check.home_country_code)
  ON CONFLICT (person_id) WHERE ended_at IS NULL DO NOTHING RETURNING id INTO v_id;
  IF v_id IS NOT NULL THEN
    PERFORM public.notify_emit('standing.paused', v_check.person_id, NULL, 'pause:' || v_id::text, jsonb_build_object('state', 'paused'));
  ELSE
    SELECT p.id INTO v_id FROM public.minor_pauses p WHERE p.person_id = v_check.person_id AND p.ended_at IS NULL;
  END IF;
  PERFORM public.minor_case_close(p_check, 'pause', p_by, p_reason);
  RETURN v_id;
END
$core$;
REVOKE ALL ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) TO service_role;

-- ------------------------------------------------------------ 5. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_apply(uuid,text,text,uuid,text,timestamptz)'))
     IS DISTINCT FROM '0d617c25166c6b44fd7864193399f8b1' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: standing_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '47b1d4fbd8e95dfe07721044da4c62a2' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: transition_listing_core';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.appeal_person_apply(uuid,text,uuid)'))
     IS DISTINCT FROM '2938250d564ba31fb319d79ea58c7df2' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: appeal_person_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'))
     IS DISTINCT FROM '1e87d60327200ce1dc9baae576355ac1' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: minor_check_record';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_pause_write(uuid,text,uuid,text)'))
     IS DISTINCT FROM '71cfc9e43b3d900b3e03a6175ad6ccff' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: minor_pause_write';
  END IF;
  IF has_function_privilege('anon', 'public.standing_apply(uuid,text,text,uuid,text,timestamptz)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.standing_apply(uuid,text,text,uuid,text,timestamptz)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.transition_listing_core(uuid,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.transition_listing_core(uuid,text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.appeal_person_apply(uuid,text,uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.appeal_person_apply(uuid,text,uuid)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.minor_quote_said(uuid,text,text,text,text,uuid,text[],numeric)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.minor_quote_said(uuid,text,text,text,text,uuid,text[],numeric)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: a service function is open to a browser role';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ 6. proofs of the stop (scratch rows only, under a sentinel rollback)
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
  v_h1     uuid := gen_random_uuid();
  v_h2     uuid := gen_random_uuid();
  v_h3     uuid := gen_random_uuid();
  v_q1     uuid := gen_random_uuid();
  v_q2     uuid := gen_random_uuid();
  v_q3     uuid := gen_random_uuid();
  v_q4     uuid := gen_random_uuid();
  v_r1     uuid := gen_random_uuid();
  v_r2     uuid := gen_random_uuid();
  v_r3     uuid := gen_random_uuid();
  v_r4     uuid := gen_random_uuid();
  v_conv   uuid;
  v_m1     uuid;
  v_m2     uuid;
  v_m3     uuid;
  v_m4     uuid;
  v_ap1    uuid;
  v_ap2    uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: the scratch market has no anchor'; END IF;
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
    -- the ad branch of message_frozen off for the scratch market, so the strike branch alone answers below
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 0, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 0;
    -- the reviewer holds no standing permission: a stop ends by the person's decision alone
    DELETE FROM public.role_permissions rp USING public.roles o, public.permissions p, public.resources r
     WHERE rp.role_id = o.id AND rp.permission_id = p.id AND p.resource_id = r.id AND r.name = 'standing' AND p.action = 'decide'
       AND o.name = v_tag || '-all' AND o.name LIKE 'e2e-mig-%';
    -- (a) held by a judge with a severe code and undecided, an ad, a message and a question each: stopped
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    SELECT x.id, v_a, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{"severe": true}'::jsonb, 'fixed', 100, v_cur
      FROM unnest(ARRAY[v_h1, v_h2]) x (id);
    INSERT INTO public.listing_locations (listing_id, location_id, position) SELECT x.id, v_city, 1 FROM unnest(ARRAY[v_h1, v_h2]) x (id);
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words one');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_m1 := (v_ans ->> 'message')::uuid;
    v_m2 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch words two') ->> 'message')::uuid;
    v_m3 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch words three') ->> 'message')::uuid;
    v_m4 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch words four') ->> 'message')::uuid;
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, country_code)
    SELECT x.id, v_ad, v_m, 'Scratch question', 'passed', now(), v_code FROM unnest(ARRAY[v_q1, v_q2, v_q3, v_q4]) x (id);
    UPDATE public.listing_questions SET state = 'hidden'
     WHERE id IN (v_q1, v_q2, v_q3) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = 'child_safety', judged_at = now()
     WHERE id IN (v_m1, v_m2) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    SELECT x.kind, x.id, 'second', public.screening_fingerprint(x.kind, x.id), 'hold', '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig', now() - interval '1 minute'
      FROM (VALUES ('message', v_m1), ('message', v_m2), ('question', v_q1), ('question', v_q2), ('question', v_q3)) x (kind, id);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    SELECT x.person, x.track, x.kind, x.id, 'child_safety', true, 1, v_code
      FROM (VALUES (v_a, 'posting', 'listing', v_h1), (v_a, 'posting', 'listing', v_h2), (v_b, 'messaging', 'message', v_m1),
                   (v_b, 'messaging', 'message', v_m2), (v_m, 'messaging', 'question', v_q1), (v_m, 'messaging', 'question', v_q2)) x (person, track, kind, id);
    v_got := public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'true true true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (undecided): %', v_got; END IF;
    -- (b) a judge's pass of an appeal on it: still stopped, and the ladder answers unchanged
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version)
    SELECT x.kind, x.id, x.ad, 'appeal', public.screening_fingerprint(x.kind, x.id), 'pass', '[]'::jsonb, 'e2e-mig'
      FROM (VALUES ('listing', v_h2, v_h2), ('message', v_m2, NULL), ('question', v_q2, NULL)) x (kind, id, ad);
    v_got := public.standing_apply(v_a, 'posting', 'listing', v_h2, NULL) || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_m2, NULL)
             || ' ' || public.standing_apply(v_m, 'messaging', 'question', v_q2, NULL);
    v_got := v_got || ' ' || (SELECT bool_and(s.lifted_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id IN (v_h2, v_m2, v_q2));
    v_got := v_got || ' ' || public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'unchanged unchanged unchanged true true true true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (judge pass): %', v_got; END IF;
    -- (c) released by a person, and refused by a person, each by the road that carries it
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_decide_exception(v_h1, 'release', 'The proof releases');
    v_got := coalesce(v_ans ->> 'status', v_ans::text);
    v_ans := public.admin_decide_exception(v_h2, 'refuse', 'The proof refuses');
    v_got := v_got || ' ' || coalesce(v_ans ->> 'status', v_ans::text);
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_appeals (item_kind, item_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'question', v.item_id, v.id, v_m, v_code, 'Scratch sentence', 2 FROM public.screening_verdicts v
     WHERE v.item_kind = 'question' AND v.item_id IN (v_q1, v_q2) AND v.decision = 'hold';
    SELECT a.id INTO v_ap1 FROM public.screening_appeals a WHERE a.item_id = v_q1;
    SELECT a.id INTO v_ap2 FROM public.screening_appeals a WHERE a.item_id = v_q2;
    PERFORM public.message_person_decide(v_m1, 'pass', NULL, v_s);
    PERFORM public.message_person_decide(v_m2, 'refuse', 'child_safety', v_s);
    PERFORM public.appeal_person_apply(v_ap1, 'overturned', v_s);
    PERFORM public.appeal_person_apply(v_ap2, 'upheld', v_s);
    v_got := v_got || ' ' || (SELECT string_agg((s.lifted_at IS NOT NULL)::text, ',' ORDER BY x.at)
                                FROM unnest(ARRAY[v_h1, v_h2, v_m1, v_m2, v_q1, v_q2]) WITH ORDINALITY x (id, at)
                                JOIN public.standing_strikes s ON s.item_id = x.id);
    v_got := v_got || ' ' || public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'active rejected true,true,true,true,true,true false false false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (decided): %', v_got; END IF;
    -- (d) a decided item's row removed: the stop stays ended. The appeals' jobs go first: in one transaction a job changed twice
    -- has its keys checked again while the row's own cascade is removing its appeal
    DELETE FROM public.screening_jobs WHERE item_id IN (v_m1, v_m2, v_q1, v_q2) AND item_id <> v_ad;
    DELETE FROM public.listings WHERE id IN (v_h1, v_h2) AND title LIKE 'e2e-mig-%';
    DELETE FROM public.messages WHERE id IN (v_m1, v_m2) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    DELETE FROM public.listing_questions WHERE id IN (v_q1, v_q2) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    v_got := public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'false false false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (decided, gone): %', v_got; END IF;
    -- (e) undecided again, the third ad now that the market's free places allow it. On the question a judge's later pass on its
    -- other part decides nothing
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    VALUES (v_h3, v_a, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{"severe": true}'::jsonb, 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_h3, v_city, 1);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    VALUES (v_a, 'posting', 'listing', v_h3, 'child_safety', true, 1, v_code), (v_b, 'messaging', 'message', v_m3, 'child_safety', true, 1, v_code),
           (v_m, 'messaging', 'question', v_q3, 'child_safety', true, 1, v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('question', v_q3, 'second', public.screening_fingerprint('question', v_q3), 'pass', '[]'::jsonb, 'e2e-mig');
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = 'child_safety', judged_at = now()
     WHERE id = v_m3 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('message', v_m3, 'second', public.screening_fingerprint('message', v_m3), 'hold', '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    v_got := public.standing_apply(v_m, 'messaging', 'question', v_q3, NULL);
    v_got := v_got || ' ' || (SELECT bool_and(s.lifted_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id IN (v_h3, v_m3, v_q3));
    v_got := v_got || ' ' || public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    -- the rows removed while undecided, by the proof's own delete: still stopped
    DELETE FROM public.listings WHERE id = v_h3 AND title LIKE 'e2e-mig-%';
    DELETE FROM public.messages WHERE id = v_m3 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    DELETE FROM public.listing_questions WHERE id = v_q3 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'unchanged true true true true true true true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (undecided, gone): %', v_got; END IF;
    -- (f) a severe strike born of a person's own refusal is born lifted, by the message's and the question's writers
    PERFORM public.message_person_decide(v_m4, 'refuse', 'child_safety', v_s);
    v_got := public.question_person_hide(v_q4, 'child_safety', v_s)::text;
    v_got := v_got || ' ' || (SELECT string_agg(s.severe::text || ':' || (s.lifted_at IS NOT NULL)::text, ',' ORDER BY x.at)
                                FROM unnest(ARRAY[v_m4, v_q4]) WITH ORDINALITY x (id, at) JOIN public.standing_strikes s ON s.item_id = x.id);
    IF v_got IS DISTINCT FROM 'true true:true,true:true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (born of a refusal): %', v_got; END IF;
    -- (g) the ladder's three roads, each by itself, on items of its own
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    VALUES (v_b, 'messaging', 'message', v_r1, 'child_safety', true, 1, v_code), (v_b, 'messaging', 'message', v_r3, 'child_safety', true, 1, v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('message', v_r1, 'second', repeat('a', 64), 'hold', '[]'::jsonb, 'e2e-mig');
    v_got := public.standing_apply(v_b, 'messaging', 'message', v_r1, 'child_safety');
    v_got := v_got || ' ' || (SELECT (s.lifted_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_r1);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, reviewer, created_at)
    SELECT 'message', x.id, 'person', repeat('a', 64), 'refuse', '[]'::jsonb, 'person', v_s, clock_timestamp() FROM unnest(ARRAY[v_r1, v_r2, v_r3]) x (id);
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_r1, 'child_safety');
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_r2, 'child_safety');
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_r3, NULL);
    v_got := v_got || ' ' || (SELECT bool_and(s.lifted_at IS NOT NULL)::text || ' ' || count(*)::text
                                FROM public.standing_strikes s WHERE s.item_id IN (v_r1, v_r2, v_r3));
    -- a strike that is not severe: overturned by a lifted hide as before, whoever decided the item
    v_got := v_got || ' ' || public.standing_apply(v_s, 'messaging', 'message', v_r4, 'spam');
    v_got := v_got || ' ' || public.standing_apply(v_s, 'messaging', 'message', v_r4, NULL);
    v_got := v_got || ' ' || (SELECT (s.overturned_at IS NOT NULL)::text || ' ' || (s.lifted_at IS NULL)::text
                                FROM public.standing_strikes s WHERE s.item_id = v_r4);
    IF v_got IS DISTINCT FROM 'unchanged false unchanged frozen lifted true 3 warned overturned true true' THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (roads): %', v_got;
    END IF;
    -- an ad's severe strike born of a person's own refusal is born lifted
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version, reviewer, created_at)
    VALUES ('listing', v_ad, v_ad, 'person', repeat('a', 64), 'refuse', '[]'::jsonb, 'person', v_s, clock_timestamp());
    v_got := public.standing_apply(v_a, 'posting', 'listing', v_ad, 'child_safety');
    v_got := v_got || ' ' || (SELECT s.severe::text || ':' || (s.lifted_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_ad);
    IF v_got IS DISTINCT FROM 'frozen true:true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (ad born of a refusal): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch row survived';
  END IF;
END
$proof$;

-- ------------------------------------------------------------ 7. proofs of the quote (scratch rows only, under a sentinel rollback)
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
  -- contract 2's fixture, src/server/age/age-quote-fixture.json, which the word check's own test reads; its rows with words
  v_fix    jsonb := $fixture${"note":"Contract 2 (cursor-stage3-sec1): quotes both the word check (age-words.ts) and the database\u0027s minor_quote_states are asked, with the same expected answers. The phrases are copied from the seed migrations.","min_age":18,"phrases":[{"kind":"age","form":"i am {n}"},{"kind":"age","form":"i\u0027m {n}"},{"kind":"age","form":"im {n}"},{"kind":"age","form":"i am only {n}"},{"kind":"age","form":"i\u0027m only {n}"},{"kind":"age","form":"my age is {n}"},{"kind":"age","form":"i just turned {n}"},{"kind":"school","form":"i am in grade {n}"},{"kind":"school","form":"i\u0027m in grade {n}"},{"kind":"school","form":"im in grade {n}"},{"kind":"school","form":"i am in {n}th grade"},{"kind":"school","form":"i\u0027m in {n}th grade"},{"kind":"school","form":"i am a grade {n} student"},{"kind":"school","form":"i\u0027m a grade {n} student"},{"kind":"school","form":"i am in high school"},{"kind":"school","form":"i\u0027m in high school"},{"kind":"age","form":"{n} ዓመቴ ነው"},{"kind":"age","form":"{n} አመቴ ነው"},{"kind":"age","form":"ዕድሜዬ {n} ነው"},{"kind":"age","form":"እድሜዬ {n} ነው"},{"kind":"age","form":"{n} ዓመት ልጅ ነኝ"},{"kind":"age","form":"{n} አመት ልጅ ነኝ"},{"kind":"age","form":"{n} ዓመት ሆነኝ"},{"kind":"age","form":"{n} አመት ሆነኝ"},{"kind":"school","form":"{n}ኛ ክፍል ነኝ"},{"kind":"school","form":"{n}ኛ ክፍል ተማሪ ነኝ"},{"kind":"school","form":"{n}ኛ ክፍል እማራለሁ"},{"kind":"age","form":"i am {n} years old"},{"kind":"age","form":"i\u0027m {n} years old"},{"kind":"age","form":"im {n} years old"},{"kind":"age","form":"i am only {n} years old"},{"kind":"age","form":"i\u0027m only {n} years old"},{"kind":"age","form":"i am {n} yo"},{"kind":"age","form":"i\u0027m {n} yo"},{"kind":"age","form":"im {n} yo"}],"cases":[{"quote":"I\u0027m 15.","reason":"ownAge","holds":true},{"quote":"I’m 15.","reason":"ownAge","holds":true},{"quote":"im 15 yo","reason":"ownAge","holds":true},{"quote":"i am 15, can i buy it?","reason":"ownAge","holds":true},{"quote":"I\u0027m 15 years old","reason":"ownAge","holds":true},{"quote":"I  AM   15!","reason":"ownAge","holds":true},{"quote":"Hello, I am 15\nThank you","reason":"ownAge","holds":true},{"quote":"(I am 15)","reason":"ownAge","holds":true},{"quote":"i am 15 🙂","reason":"ownAge","holds":true},{"quote":"I am 15\"","reason":"ownAge","holds":true},{"quote":"I am 17…","reason":"ownAge","holds":true},{"quote":"I\u0027m 10 minutes away","reason":"ownAge","holds":false},{"quote":"I\u0027m 5.5 km from you","reason":"ownAge","holds":false},{"quote":"I\u0027m 10-15 min late","reason":"ownAge","holds":false},{"quote":"I\u0027m 90% sure","reason":"ownAge","holds":false},{"quote":"I\u0027m 15 years in this trade","reason":"ownAge","holds":false},{"quote":"I\u0027m 35","reason":"ownAge","holds":false},{"quote":"I am 18.","reason":"ownAge","holds":false},{"quote":"my son is 15","reason":"ownAge","holds":false},{"quote":"ages 12 to 15","reason":"ownAge","holds":false},{"quote":"I am 15,000 birr short","reason":"ownAge","holds":false},{"quote":"I am 15 - 20 minutes out","reason":"ownAge","holds":false},{"quote":"size 12, price 1500, year 2015","reason":"ownAge","holds":false},{"quote":"Swim 15.","reason":"ownAge","holds":false},{"quote":"I am 50 years old","reason":"ownAge","holds":false},{"quote":"I am in grade 9","reason":"ownAge","holds":false},{"quote":"I\u0027m in grade 9","reason":"ownGrade","holds":true},{"quote":"I am in high school.","reason":"ownGrade","holds":true},{"quote":"i am in 9th grade","reason":"ownGrade","holds":true},{"quote":"grade 9 textbook","reason":"ownGrade","holds":false},{"quote":"I am 15","reason":"ownGrade","holds":false},{"quote":"I am in high schools","reason":"ownGrade","holds":false},{"quote":"15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"30 ዓመቴ ነው","reason":"ownAge","holds":false},{"quote":"የ15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"15 አመቴ ነው","reason":"ownAge","holds":true},{"quote":"30 አመቴ ነው","reason":"ownAge","holds":false},{"quote":"የ15 አመቴ ነው","reason":"ownAge","holds":true},{"quote":"ዕድሜዬ 15 ነው","reason":"ownAge","holds":true},{"quote":"ዕድሜዬ 30 ነው","reason":"ownAge","holds":false},{"quote":"እድሜዬ 15 ነው","reason":"ownAge","holds":true},{"quote":"እድሜዬ 30 ነው","reason":"ownAge","holds":false},{"quote":"15 ዓመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"30 ዓመት ልጅ ነኝ","reason":"ownAge","holds":false},{"quote":"የ15 ዓመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"15 አመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"30 አመት ልጅ ነኝ","reason":"ownAge","holds":false},{"quote":"የ15 አመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"15 ዓመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"30 ዓመት ሆነኝ","reason":"ownAge","holds":false},{"quote":"የ15 ዓመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"15 አመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"30 አመት ሆነኝ","reason":"ownAge","holds":false},{"quote":"የ15 አመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"9ኛ ክፍል ነኝ","reason":"ownGrade","holds":true},{"quote":"9ኛ ክፍል ተማሪ ነኝ","reason":"ownGrade","holds":true},{"quote":"9ኛ ክፍል እማራለሁ","reason":"ownGrade","holds":true},{"quote":"I am 15","words":"I am 15 minutes away","reason":"ownAge","holds":false},{"quote":"I am 15","words":"I am 15.","reason":"ownAge","holds":true},{"quote":"I am 15","words":"Hello. I am 15 minutes away, wait for me","reason":"ownAge","holds":false},{"quote":"15 ዓመቴ ነው","words":"12-15 ዓመቴ ነው","reason":"ownAge","holds":false},{"quote":"15 ዓመቴ ነው","words":"15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"9ኛ ክፍል ነኝ","words":"1-9ኛ ክፍል ነኝ","reason":"ownGrade","holds":false},{"quote":"9ኛ ክፍል ነኝ","words":"9ኛ ክፍል ነኝ","reason":"ownGrade","holds":true}]}$fixture$::jsonb;
  v_row    record;
  v_said   boolean;
  v_bad    text := '';
  v_n      integer := 0;
  v_conv   uuid;
  v_msg    uuid;
  v_msg2   uuid;
  v_quote  text;
  v_check  uuid;
  v_claim  uuid := gen_random_uuid();
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: the scratch market has no anchor'; END IF;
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
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg := (v_ans ->> 'message')::uuid;
    -- (a) each row of the fixture that carries the words beside the quote, over the fixture's own forms and age
    FOR v_row IN SELECT x.value ->> 'quote' AS quote, x.value ->> 'words' AS words, x.value ->> 'reason' AS reason, (x.value ->> 'holds')::boolean AS holds
                   FROM jsonb_array_elements(v_fix -> 'cases') x WHERE x.value ? 'words' LOOP
      v_n := v_n + 1;
      UPDATE public.messages SET body = v_row.words
       WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      v_said := public.minor_quote_said(v_b, v_row.quote, v_row.reason, v_code, 'message', v_msg,
        ARRAY(SELECT p.value ->> 'form' FROM jsonb_array_elements(v_fix -> 'phrases') p
               WHERE p.value ->> 'kind' = CASE v_row.reason WHEN 'ownAge' THEN 'age' ELSE 'school' END),
        (v_fix ->> 'min_age')::numeric);
      IF v_said IS DISTINCT FROM v_row.holds THEN v_bad := v_bad || ' [' || v_row.words || ']=' || coalesce(v_said::text, 'null'); END IF;
    END LOOP;
    IF v_n < 5 OR v_bad <> '' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (fixture words): % rows, wrong:%', v_n, v_bad; END IF;
    -- the person's other message of the conversation that holds the quote counts, as minor_quote_ok reads it; so do an ad's words
    v_msg2 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch other words') ->> 'message')::uuid;
    UPDATE public.messages SET body = 'I am 15 minutes away'
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := public.minor_quote_said(v_b, 'I am 15', 'ownAge', v_code, 'message', v_msg, ARRAY['i am {n}'], 18)::text;
    UPDATE public.messages SET body = 'I am 15.'
     WHERE id = v_msg2 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.minor_quote_said(v_b, 'I am 15', 'ownAge', v_code, 'message', v_msg, ARRAY['i am {n}'], 18)::text;
    UPDATE public.listings SET description = 'I am 15 minutes away' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_got := v_got || ' ' || public.minor_quote_said(v_a, 'I am 15', 'ownAge', v_code, 'listing', v_ad, ARRAY['i am {n}'], 18)::text;
    UPDATE public.listings SET description = 'I am 15.' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_got := v_got || ' ' || public.minor_quote_said(v_a, 'I am 15', 'ownAge', v_code, 'listing', v_ad, ARRAY['i am {n}'], 18)::text;
    IF v_got IS DISTINCT FROM 'false true false true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (where the words are): %', v_got; END IF;
    UPDATE public.messages SET body = 'Scratch other words'
     WHERE id = v_msg2 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    -- (b) the two writers: the scratch market's own switches of the age check and of the AI's under-18 decision
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('age_check', v_code, true);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 1, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'auto_decide.minor' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 1;
    -- a phrase no seeded row holds, ending at its number, and the scratch market's own adult age: no answer below is a real row's
    INSERT INTO public.age_phrases (language, kind, form, country_code) VALUES (public.language_code('base'), 'age', v_tag || ' age {n}', v_code);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 18, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'standing_min_age' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 18;
    v_quote := v_tag || ' age 15';
    UPDATE public.messages SET body = v_quote || ' minutes away'
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, claim, lease_until)
    VALUES ('words', v_b, 'message', v_msg, repeat('a', 64), v_code, 'waiting', v_claim, now() + interval '1 minute') RETURNING id INTO v_check;
    -- each write and each read in its own statement: a read inside the writing statement sees the rows as they stood before it
    v_got := public.minor_check_record(v_check, v_claim, 'pause', v_quote, 'ownAge', 'Says 15', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, ai_reason, ai_quote)
    VALUES ('words', v_b, 'message', v_msg, repeat('b', 64), v_code, 'waiting', 'ownAge', v_quote) RETURNING id INTO v_check;
    v_got := v_got || ' ' || coalesce(public.minor_pause_write(v_check, v_quote, NULL, NULL)::text, 'none');
    v_got := v_got || ' ' || (SELECT k.state FROM public.age_checks k WHERE k.id = v_check) || ' ' || public.minor_paused(v_b)::text;
    -- a staff member's pause keeps today's rule
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state)
    VALUES ('words', v_b, 'message', v_msg, repeat('c', 64), v_code, 'waiting') RETURNING id INTO v_check;
    v_got := v_got || ' ' || (public.minor_pause_write(v_check, v_quote, v_s, 'The proof pauses') IS NOT NULL)::text;
    DELETE FROM public.minor_pauses WHERE person_id = v_b
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages SET body = v_quote || '.'
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, claim, lease_until)
    VALUES ('words', v_b, 'message', v_msg, repeat('d', 64), v_code, 'waiting', v_claim, now() + interval '1 minute') RETURNING id INTO v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_claim, 'pause', v_quote, 'ownAge', 'Says 15', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'person false none person false true paused true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (writers): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231230000') ON CONFLICT DO NOTHING;
