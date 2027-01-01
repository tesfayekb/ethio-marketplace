-- e2e-areas: messages, admin-screening, my-listings
-- cursor-stage3-sec1, file 6 (docs/governance/briefs/cursor-stage3-sec1.md, contracts 1, 2, 4, 5, 6 and 11): THE DOORS.
--   1. shop_gate and shop_member_add: the settings and members rights need this session to have passed the second step; refused
--      twoStepRequired (none enrolled) or twoStepRequired:session. A manager's own enrolment is read as before.
--   2. minor_check_record and minor_pause_write: an AI pause stands only on a quote that states the person's own age or school
--      (minor_quote_states); otherwise a person decides. A staff pause is unchanged.
--   3. listing_messaging: reads nothing about the seller's person; message_gate refuses a send with its neutral code.
--   4. listing_questions: shows a pair by its parts' state.
--   5. message_store: the Away reply passes the seller's side of message_gate.
--   6. delete_draft: a draft whose conversation is held stays.
-- shop_member_remove is unchanged: it already ends the member's part in the shop's conversations (the proof holds it).
-- Chained after the mark 20261231130400; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130400') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the mark 20261231130400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130500') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: this file is already applied (mark 20261231130500)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.shop_gate(uuid,uuid,text)'))
     IS DISTINCT FROM '2b31502d91169597c3b41facf46d0188' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: shop_gate';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.shop_member_add(uuid,text,text)'))
     IS DISTINCT FROM '8771205e2c2dfee1d4e5ddc5609c9e1f' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: shop_member_add';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'))
     IS DISTINCT FROM '8f4854882e36a64ef014de06f6140f06' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: minor_check_record';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_pause_write(uuid,text,uuid,text)'))
     IS DISTINCT FROM '1ebfa5f72d15e08d09d857147bf1035b' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: minor_pause_write';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_messaging(text)'))
     IS DISTINCT FROM '5202690ecf361800a16a38e3b86210ca' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: listing_messaging';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_questions(text,timestamptz,uuid,integer)'))
     IS DISTINCT FROM '641784123a84fefb1b52aae7c076e989' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: listing_questions';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_store(uuid,text,uuid,uuid,text,text,uuid)'))
     IS DISTINCT FROM '887c5e645fa30bcc3aeaefab1f6ba14f' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: message_store';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.delete_draft(uuid)'))
     IS DISTINCT FROM 'd4d973d5912f356394e35c0cbaa8da0e' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the live body is not the one this file redeclares: delete_draft';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the shop's doors
CREATE OR REPLACE FUNCTION public.shop_gate(p_person uuid, p_shop uuid, p_right text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $gate$
DECLARE
  v_second text;
BEGIN
  -- a shop the caller is not in answers as one that is not there
  IF NOT EXISTS (SELECT 1 FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = p_person) THEN
    PERFORM public.door_refuse('shopNotFound');
  END IF;
  -- a null right asks for membership alone
  IF p_right IS NULL THEN
    RETURN;
  END IF;
  IF NOT public.shop_right(p_person, p_shop, p_right) THEN PERFORM public.door_refuse('permissionDenied', p_right); END IF;
  -- cursor-stage3-sec1 (contract 1): settings and members need this session to have passed the second step
  IF p_right IN ('settings', 'members') THEN
    v_second := public.second_factor_session();
    IF v_second = 'none' THEN PERFORM public.door_refuse('twoStepRequired'); END IF;
    IF v_second = 'session' THEN PERFORM public.door_refuse('twoStepRequired', 'session'); END IF;
  END IF;
END
$gate$;
REVOKE ALL ON FUNCTION public.shop_gate(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_gate(uuid, uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.shop_member_add(p_shop uuid, p_code text, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_who   uuid;
  v_owner uuid;
  v_place character(2);
  v_second text;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_member_try');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_role IS NULL OR p_role NOT IN ('manager', 'agent') THEN PERFORM public.door_refuse('badValue', 'role'); END IF;
  -- one addition at a time in a shop, so the count below is the count
  SELECT s.owner_id, s.home_country_code INTO v_owner, v_place FROM public.shops s WHERE s.id = p_shop FOR NO KEY UPDATE;
  -- cursor-stage3-sec1 (contract 1): the owner who adds has passed the second step in this session
  v_second := public.second_factor_session();
  IF v_second = 'none' THEN PERFORM public.door_refuse('twoStepRequired'); END IF;
  IF v_second = 'session' THEN PERFORM public.door_refuse('twoStepRequired', 'session'); END IF;
  -- the code ends with its use; a refusal below gives it back with everything else
  DELETE FROM public.join_codes j WHERE j.user_id = public.join_code_holder(p_code) AND j.code_hash = public.join_code_hash(p_code) RETURNING j.user_id INTO v_who;
  IF v_who IS NULL THEN PERFORM public.door_refuse('codeUnknown'); END IF;
  IF EXISTS (SELECT 1 FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = v_who) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_role = 'manager' AND NOT public.second_factor_ready(v_who) THEN PERFORM public.door_refuse('twoStepRequired', 'member'); END IF;
  IF (SELECT count(*) FROM public.shop_people m WHERE m.shop_id = p_shop) >= public.screening_dial('shop_members_max', v_place) THEN
    PERFORM public.door_refuse('membersFull');
  END IF;
  INSERT INTO public.shop_people (shop_id, user_id, role, home_country_code) VALUES (p_shop, v_who, p_role, v_place);
  -- their own marks in the shop's conversations, read up to now: what came before them is not new to them. One who was here before keeps
  -- the marks they left: what was written since is new to them, and what the buyer reads as seen never goes back
  INSERT INTO public.conversation_parties (conversation_id, user_id, role, last_seen_seq, marks_from, country_code)
  SELECT c.id, v_who, 'seller', c.next_seq - 1, c.next_seq - 1, c.country_code FROM public.conversations c WHERE c.seller_id = v_owner AND c.buyer_id <> v_who
  ON CONFLICT (conversation_id, user_id) DO UPDATE SET archived_at = NULL;
  PERFORM public.shop_log(p_shop, v_ctx.uid, 'member_added', v_who, p_role);
  RETURN jsonb_build_object('ok', true, 'member', v_who, 'role', p_role);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_member_add', 'shop_member_try', SQLERRM);
END
$door$;
REVOKE ALL ON FUNCTION public.shop_member_add(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_member_add(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. the under-18 pause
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
  -- cursor-stage3-sec1 (contract 2): a quote that states no age of the person's own pauses nobody: a person decides
  IF v_off OR p_outcome = 'unsure' OR (p_outcome = 'pause' AND NOT public.minor_quote_states(p_quote, p_reason, v_check.home_country_code)) THEN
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
  -- cursor-stage3-sec1 (contract 2): the AI's quote must state the age or the school of the person's own, or a person decides
  IF p_by IS NULL AND NOT public.minor_quote_states(p_quote, v_check.ai_reason, v_check.home_country_code) THEN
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

-- ------------------------------------------------------------ 3. and 4. the two public reads
CREATE OR REPLACE FUNCTION public.listing_messaging(p_listing text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx    public.door_ctx;
  v_id     uuid;
  v_seller uuid;
  v_status text;
  v_open   boolean := false;
  v_away   timestamptz;
  v_shut   text;
BEGIN
  v_ctx := public.door_context('public');
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id, l.seller_id, l.status INTO v_id, v_seller, v_status FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  -- open: the ad takes a first message (message_store's rule for a new conversation) and its market has messaging on (message_gate's);
  -- an ad that is not there and one a visitor may not see answer alike
  IF v_status IN ('active', 'reduced') THEN
    v_open := public.market_feature_on(public.listing_place_country(v_id), 'messages')
              -- contract 9: and the seller's shop, when there is one, is open
              AND NOT EXISTS (SELECT 1 FROM public.shops s WHERE s.owner_id = v_seller AND s.state <> 'open');
    -- cursor-stage3-sec1 (contract 4): nothing about the seller is read here: a send that may not be taken is refused by
    -- message_gate with its neutral code
    v_shut := CASE WHEN NOT v_open THEN 'blocked' END;
    -- contract 3: the seller's away end, while the seller is away and the ad is live
    SELECT t.away_until INTO v_away FROM public.seller_tools t WHERE t.user_id = v_seller AND t.away_until > now();
  END IF;
  IF v_ctx.uid IS NULL THEN
    RETURN jsonb_build_object('open', v_open, 'away_until', v_away, 'closed', v_shut);
  END IF;
  RETURN jsonb_build_object('open', v_open, 'away_until', v_away, 'closed', v_shut, 'own', coalesce(v_seller IN (SELECT public.acts_for(v_ctx.uid)), false),
                            'conversation', (SELECT c.id FROM public.conversations c WHERE c.listing_id = v_id AND c.buyer_id = v_ctx.uid));
END
$door$;
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.listing_questions(p_listing text, p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_out     jsonb;
  v_listing uuid;
BEGIN
  IF p_listing IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the pairs are the ad's content: shown only while the ad is live (DEC-690); the ad by its public id (INC-1714)
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing AND l.status IN ('active', 'reduced');
  END IF;
  IF v_listing IS NULL THEN
    RETURN NULL;
  END IF;
  WITH page AS (
    SELECT q.id, q.body, q.answer, q.published_at, q.asker_id,
           row_number() OVER (ORDER BY q.published_at DESC, q.id DESC) AS rn
      FROM public.listing_questions q
     -- cursor-stage3-sec1 (contract 6): a pair is shown by its parts' state, not by its publish time alone
     WHERE q.listing_id = v_listing AND q.published_at IS NOT NULL AND q.state = 'passed' AND q.answer_state = 'passed' AND q.answer_public
       AND (p_before IS NULL OR q.published_at < p_before OR (q.published_at = p_before AND q.id < p_before_id))
     ORDER BY q.published_at DESC, q.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'question', g.id, 'text', g.body,
                     -- cursor-stage3-x3 (contract 13): the asker's public name, as every screen shows a person
                     'asker_name', public.seller_public_alias(g.asker_id), 'answer', g.answer, 'published_at', g.published_at)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g;
  RETURN v_out;
END
$door$;
REVOKE ALL ON FUNCTION public.listing_questions(text, timestamptz, uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_questions(text, timestamptz, uuid, integer) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 5. the store
CREATE OR REPLACE FUNCTION public.message_store(
  p_sender uuid, p_listing_public_id text, p_conversation uuid, p_client_id uuid, p_body text, p_kind text DEFAULT 'person',
  p_question uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $store$
DECLARE
  v_body    text;
  v_ad      public.listings%ROWTYPE;
  v_conv    public.conversations%ROWTYPE;
  v_msg     public.messages%ROWTYPE;
  v_have    boolean;
  v_gate    text;
  v_dial    jsonb;
  v_country character(2);
  v_seq     bigint;
  v_job     uuid;
  v_away    public.seller_tools%ROWTYPE;
  v_auto    uuid;
  v_buyer   uuid;
  v_other   uuid;
  v_shop    uuid;
BEGIN
  -- 1. the shape of the call: exactly one way in, a client id, a body of 1 to the working limit once trimmed
  IF p_sender IS NULL OR p_client_id IS NULL OR p_body IS NULL
     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)
     -- cursor-stage3-x1 (contract 6): a person's message, or a starter's answer (kind auto) in a conversation that exists
     OR p_kind IS NULL OR p_kind NOT IN ('person', 'auto') OR (p_kind = 'auto' AND p_conversation IS NULL)
     -- cursor-stage3-x1 (ruling 1, DEC-707): a question's private answer is a person's message by its ad
     OR (p_question IS NOT NULL AND (p_kind <> 'person' OR p_listing_public_id IS NULL)) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;
  v_body := regexp_replace(p_body, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_body) < 1 OR char_length(v_body) > public.message_body_limit() THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;

  -- 2. the conversation, and the gate for its ad
  IF p_conversation IS NOT NULL THEN
    SELECT c.* INTO v_conv
      FROM public.conversations c
      JOIN public.conversation_parties pp ON pp.conversation_id = c.id AND pp.user_id = p_sender
     WHERE c.id = p_conversation;
    -- cursor-stage3-x2 (contract 9): on a side of it now, as a person or for the shop
    IF NOT FOUND OR public.conversation_side(p_conversation, p_sender) IS NULL THEN
      RETURN jsonb_build_object('ok', false, 'code', 'conversationNotFound');
    END IF;
    v_have := true;
    -- cursor-stage3-x1 (ruling 1): the gate's answer in the route's form, a limit's end in resets_at
    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);
    IF v_gate IS NOT NULL THEN
      RETURN public.message_gate_answer(v_gate);
    END IF;
  ELSE
    -- held against a delete until this call's rows are written, as reveal_listing_contact holds it
    SELECT * INTO v_ad FROM public.listings WHERE public_id = p_listing_public_id FOR KEY SHARE;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
    END IF;
    -- cursor-stage3-x1 (ruling 1, DEC-707): THE STORE'S SECOND NAMED CASE. A first message by an ad is a buyer's, but for one: the
    -- seller writes to the asker of a question on the seller's own ad, its private answer, into the ad's conversation with the asker as
    -- buyer, opened if none exists. listing_question_answer's call alone names p_question; a person's call never reaches this
    v_buyer := p_sender;
    v_other := NULL;
    IF p_question IS NOT NULL THEN
      SELECT q.asker_id INTO v_buyer FROM public.listing_questions q
       WHERE q.id = p_question AND q.listing_id = v_ad.id AND q.state = 'passed' AND q.answered_at IS NOT NULL
         AND q.answer_public IS FALSE AND q.answer IS NULL;
      IF NOT FOUND OR (v_ad.seller_id IN (SELECT public.acts_for(p_sender))) IS NOT TRUE THEN
        RETURN jsonb_build_object('ok', false, 'code', 'badValue');
      END IF;
      v_other := v_buyer;
    ELSIF v_ad.seller_id IN (SELECT public.acts_for(p_sender)) THEN
      RETURN jsonb_build_object('ok', false, 'code', 'ownListing');
    END IF;
    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;
    v_have := FOUND;
    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id, v_other);
    IF v_gate IS NOT NULL THEN
      RETURN public.message_gate_answer(v_gate);
    END IF;
    IF NOT v_have THEN
      -- a NEW conversation needs a live ad: one sold, closed, expired or paused takes messages only where one exists
      IF v_ad.status NOT IN ('active', 'reduced') THEN
        RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
      END IF;
      v_country := public.listing_place_country(v_ad.id);
      IF v_country IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
      END IF;
      v_dial := public.rate_gate_for(p_sender, 'conversation_open');
      IF NOT (v_dial ->> 'allowed')::boolean THEN
        RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
      END IF;
    END IF;
  END IF;

  -- 3. the send dial: every call that gets this far is a send, a retry too (a private answer's door spent it, ruling 1)
  IF p_question IS NULL THEN
    v_dial := public.rate_gate_for(p_sender, 'message_send');
    IF NOT (v_dial ->> 'allowed')::boolean THEN
      RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
    END IF;
  END IF;

  -- cursor-stage3-x2 (contract 9): the seller's shop is held through the send, in the order a change of its members takes it: one removed a
  -- moment ago is refused here, one added a moment ago has their marks below
  PERFORM 1 FROM public.shops s WHERE s.owner_id = coalesce(v_conv.seller_id, v_ad.seller_id) FOR SHARE;
  IF FOUND AND p_sender <> coalesce(v_conv.buyer_id, v_buyer) AND NOT (coalesce(v_conv.seller_id, v_ad.seller_id) IN (SELECT public.acts_for(p_sender))) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'conversationNotFound');
  END IF;

  -- 4. a new conversation and its two party rows (written only now, after both dials have answered)
  IF NOT v_have THEN
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code)
    VALUES (v_ad.id, v_buyer, v_ad.seller_id, v_country)
    ON CONFLICT (listing_id, buyer_id) DO NOTHING
    RETURNING * INTO v_conv;
    IF NOT FOUND THEN
      -- a first send of the same buyer made it a moment ago
      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;
    END IF;
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code)
    VALUES (v_conv.id, v_conv.buyer_id, 'buyer', v_conv.country_code),
           (v_conv.id, v_conv.seller_id, 'seller', v_conv.country_code)
    ON CONFLICT (conversation_id, user_id) DO NOTHING;
  END IF;

  -- 5. the conversation's row lock orders the numbers; a message already stored under this client id is the answer
  SELECT * INTO v_conv FROM public.conversations WHERE id = v_conv.id FOR UPDATE;
  SELECT * INTO v_msg FROM public.messages WHERE conversation_id = v_conv.id AND client_id = p_client_id;
  IF FOUND THEN
    IF v_msg.sender_id IS DISTINCT FROM p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'badValue');
    END IF;
    RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_msg.seq,
                              'state', v_msg.state, 'replay', true);
  END IF;

  -- cursor-stage3-x2 (contract 9): the seller's open shop: each member who answers for it has marks of their own here, read up to now
  v_shop := public.seller_shop(v_conv.seller_id);
  IF v_shop IS NOT NULL THEN
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, last_seen_seq, marks_from, country_code)
    SELECT v_conv.id, m.user_id, 'seller', v_conv.next_seq - 1, v_conv.next_seq - 1, v_conv.country_code FROM public.shop_people m WHERE m.shop_id = v_shop
    ON CONFLICT (conversation_id, user_id) DO NOTHING;
  END IF;
  v_seq := v_conv.next_seq;
  -- THE STORE'S NAMED RULE (contract 6, ruling 1): a starter's answer (kind auto, message_starter_answer's alone, built from the ad's
  -- own published fields) is delivered at once and skips the judge; every other message, the Away reply too, waits for it pending
  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, shop_id, state, delivered_at, judged_at)
  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code, CASE WHEN p_sender <> v_conv.buyer_id THEN v_shop END,
          CASE WHEN p_kind = 'auto' THEN 'delivered' ELSE 'pending' END,
          CASE WHEN p_kind = 'auto' THEN now() END, CASE WHEN p_kind = 'auto' THEN now() END)
  RETURNING * INTO v_msg;
  UPDATE public.conversations
     SET next_seq = v_seq + 1, last_message_at = v_msg.created_at
   WHERE id = v_conv.id;
  -- the first member to reply takes a shop's conversation that nobody has, or whose member may answer no more
  IF v_shop IS NOT NULL AND p_kind = 'person' AND p_sender <> v_conv.buyer_id AND NOT public.shop_right(v_conv.assignee_id, v_shop, 'messages') THEN
    PERFORM public.shop_assign(v_shop, v_conv.id, p_sender, p_sender);
  END IF;
  -- cursor-stage3-x2 (INC-1710): an automatic message is not the person's act: the marks of the person it speaks for stay as they are
  IF p_kind <> 'auto' THEN
    UPDATE public.conversation_parties
       SET last_seen_seq = v_seq, archived_at = NULL
     WHERE conversation_id = v_conv.id AND user_id = p_sender;
  END IF;
  -- cursor-stage3-b2 (contract 3, premise (4)): the message's one job, written in the store's own transaction under the conversation's
  -- row lock; a retry under the same client id answers above and writes no second one
  IF p_kind = 'auto' THEN
    PERFORM public.message_notify_received(v_msg.id);
  ELSE
    v_job := public.screening_enqueue('message', v_msg.id);
    -- cursor-stage3-x1 (contract 6, ruling 1): the seller's Away reply, once per conversation (its own client id), to a buyer's message
    -- while Away mode is on and the seller carries no live strike on the messaging track (DEC-711: a posting strike alone sends
    -- it) and no freeze: an automatic message that waits for the judge in
    -- state pending with its own job, delivered or hidden by screening_apply as any message (DEC-706)
    IF p_sender = v_conv.buyer_id THEN
      SELECT t.* INTO v_away FROM public.seller_tools t
       WHERE t.user_id = v_conv.seller_id AND t.away_until > now();
      v_auto := md5(v_conv.id::text || ':away')::uuid;
      IF v_away.user_id IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)
         AND NOT public.message_frozen(v_conv.seller_id)
         -- cursor-stage3-sec1 (contract 11): the away reply passes the seller's side of the gate
         AND public.message_gate(v_conv.seller_id, v_conv.listing_id, v_conv.id) IS NULL
         AND (public.standing_state(v_conv.seller_id) #>> '{messaging,strikes}')::integer = 0 THEN
        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, shop_id, state)
        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, 'auto', v_away.away_text, v_auto, v_conv.country_code, v_shop, 'pending')
        RETURNING id INTO v_auto;
        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;
        PERFORM public.screening_enqueue('message', v_auto);
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false, 'job', v_job);
END
$store$;
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) TO service_role;

-- ------------------------------------------------------------ 6. a draft deleted
CREATE OR REPLACE FUNCTION public.delete_draft(p_listing_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE v_uid uuid := auth.uid(); v_row public.listings%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'listing not found'; END IF;
  IF v_row.seller_id <> v_uid THEN RAISE EXCEPTION 'not your listing'; END IF;
  IF v_row.status <> 'draft' THEN RAISE EXCEPTION 'only a draft is deleted here'; END IF;
  -- cursor-stage3-sec1 (contract 5): a draft whose conversations are held stays
  IF EXISTS (SELECT 1 FROM public.conversations c WHERE c.listing_id = p_listing_id AND public.record_held('conversation', c.id)) THEN
    RAISE EXCEPTION 'record held';
  END IF;
  UPDATE public.listings SET cover_photo_id = NULL WHERE id = p_listing_id;
  DELETE FROM public.listing_photos WHERE listing_id = p_listing_id;
  DELETE FROM public.listing_locations WHERE listing_id = p_listing_id;
  DELETE FROM public.listing_revisions WHERE listing_id = p_listing_id;
  DELETE FROM public.listings WHERE id = p_listing_id;
  RETURN jsonb_build_object('ok', true, 'deleted', p_listing_id);
END $$;
REVOKE ALL ON FUNCTION public.delete_draft(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_draft(uuid) TO service_role;

-- ------------------------------------------------------------ 7. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.shop_gate(uuid,uuid,text)'))
     IS DISTINCT FROM '5aec93826f769172ce92f0c45e1ad913' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: shop_gate';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.shop_member_add(uuid,text,text)'))
     IS DISTINCT FROM 'cc7457faa136bef3291f2d0e4b4549e3' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: shop_member_add';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'))
     IS DISTINCT FROM 'ff77ef5798fa76b1666b3021104beeaa' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: minor_check_record';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_pause_write(uuid,text,uuid,text)'))
     IS DISTINCT FROM '30f1f0d0bbd8be8e2c7a5617ca4df0d9' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: minor_pause_write';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_messaging(text)'))
     IS DISTINCT FROM '50d2e0a019d8b72749df0989d863fbea' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: listing_messaging';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_questions(text,timestamptz,uuid,integer)'))
     IS DISTINCT FROM '73b6ffaa3d004eff930030b0835b2ccf' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: listing_questions';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_store(uuid,text,uuid,uuid,text,text,uuid)'))
     IS DISTINCT FROM 'cd54e65106193a9e4f69efc4f9ad7522' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: message_store';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.delete_draft(uuid)'))
     IS DISTINCT FROM '00b7fc2dd75a90472266a1b351e32a76' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: the new body is not the one written: delete_draft';
  END IF;
  IF NOT has_function_privilege('anon', 'public.listing_messaging(text)', 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.listing_questions(text,timestamptz,uuid,integer)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.shop_member_add(uuid,text,text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.shop_member_add(uuid,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6: a door''s grants moved';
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
  v_shop   uuid;
  v_code_j text;
  v_as     text;
  v_b1     text;
  v_conv   uuid;
  v_msg    uuid;
  v_msg2   uuid;
  v_check  uuid;
  v_claim  uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_dpub   text;
  v_read   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof: the scratch market has no anchor'; END IF;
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
    -- (a) the shop's doors at each level of the owner's second step
    v_as := json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text;
    PERFORM set_config('request.jwt.claims', v_as, true);
    v_shop := (public.shop_open() ->> 'shop')::uuid;
    v_got := coalesce(public.shop_state_set(v_shop, false) ->> 'message', 'done');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_a, v_tag || '-a', 'totp', 'verified', now(), now());
    v_got := v_got || ' ' || coalesce(public.shop_state_set(v_shop, false) ->> 'message', 'done');
    v_got := v_got || ' ' || (SELECT s.state FROM public.shops s WHERE s.id = v_shop);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_code_j := public.join_code_make() ->> 'code';
    PERFORM set_config('request.jwt.claims', v_as, true);
    v_got := v_got || ' ' || coalesce(public.shop_member_add(v_shop, v_code_j, 'agent') ->> 'message', 'done');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.shop_people p WHERE p.shop_id = v_shop AND p.user_id = v_m);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || coalesce(public.shop_member_add(v_shop, v_code_j, 'agent') ->> 'message', 'done');
    IF v_got IS DISTINCT FROM 'twoStepRequired twoStepRequired:session open twoStepRequired:session 0 done' THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof (shop): %', v_got;
    END IF;
    -- (b) a removed member no longer stands in the shop's conversations
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Is it there?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_got := (public.conversation_side(v_conv, v_m) IS NOT NULL)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || coalesce(public.shop_member_remove(v_shop, v_m) ->> 'message', 'done');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.conversation_side(v_conv, v_m) IS NOT NULL)::text || ' ' || coalesce(public.message_gate(v_m, v_ad, v_conv), 'open');
    IF v_got IS DISTINCT FROM 'true done false badValue' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof (removed member): %', v_got; END IF;
    -- (c) a quote that states no age of the person's own goes to a person; one that does pauses
    -- the scratch market's own switch of the age check; the site's own stays as this database has it (G27)
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('age_check', v_code, true);
    -- the scratch market's own switch of the AI's under-18 decision, on
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 1, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'auto_decide.minor' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 1;
    v_msg := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'My son is 12') ->> 'message')::uuid;
    v_msg2 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 15') ->> 'message')::uuid;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, ai_reason, ai_quote)
    VALUES ('words', v_b, 'message', v_msg, repeat('a', 64), v_code, 'waiting', 'ownAge', 'My son is 12') RETURNING id INTO v_check;
    v_got := coalesce(public.minor_pause_write(v_check, 'My son is 12', NULL, NULL)::text, 'none');
    v_got := v_got || ' ' || (SELECT k.state FROM public.age_checks k WHERE k.id = v_check);
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, claim, lease_until)
    VALUES ('words', v_b, 'message', v_msg, repeat('b', 64), v_code, 'waiting', v_claim, now() + interval '1 minute') RETURNING id INTO v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_claim, 'pause', 'My son is 12', 'ownAge', 'Says 12', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, claim, lease_until)
    VALUES ('words', v_b, 'message', v_msg2, repeat('c', 64), v_code, 'waiting', v_claim, now() + interval '1 minute') RETURNING id INTO v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_claim, 'pause', 'I am 15', 'ownAge', 'Says 15', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'none person person false paused true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof (quote): %', v_got; END IF;
    -- (d) a paused seller reads as any other, to a visitor and to a stranger
    v_read := public.listing_messaging(v_pub)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_b1 := public.listing_messaging(v_pub)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, outcome, decided_at)
    VALUES ('words', v_a, 'listing', v_ad, repeat('d', 64), v_code, 'closed', 'pause', now()) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code) VALUES (v_a, v_check, 'I am 15', true, v_code);
    v_got := (public.listing_messaging(v_pub)::text = v_read)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_got := v_got || ' ' || (public.listing_messaging(v_pub)::text = v_b1)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || coalesce(public.message_gate(v_m, v_ad, NULL), 'open');
    IF v_got IS DISTINCT FROM 'true true blocked' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof (paused seller): %', v_got; END IF;
    DELETE FROM public.minor_pauses WHERE person_id = v_a
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    -- (e) the Away reply is sent while the seller may write, and not while they may not
    INSERT INTO public.seller_tools (user_id, away_until, away_text, home_country_code)
    VALUES (v_a, now() + interval '1 day', 'Back tomorrow', v_code);
    v_ans := public.message_store(v_m, v_pub, NULL, gen_random_uuid(), 'Is it there?');
    v_got := (SELECT count(*) FROM public.messages m WHERE m.conversation_id = (v_ans ->> 'conversation')::uuid AND m.author_kind = 'auto')::text;
    UPDATE public.profiles SET account_status = 'deactivated' WHERE user_id = v_a
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_ans := public.message_store(v_s, v_pub, NULL, gen_random_uuid(), 'Is it there?');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.messages m WHERE m.conversation_id = (v_ans ->> 'conversation')::uuid AND m.author_kind = 'auto')::text;
    IF v_got IS DISTINCT FROM '1 0' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof (away): %', v_got; END IF;
    -- (f) a draft whose conversation is held stays
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_draft, v_s, v_cat, v_city, v_tag || ' draft', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_draft, v_city, 1);
    SELECT l.public_id INTO v_dpub FROM public.listings l WHERE l.id = v_draft;
    v_ans := public.message_store(v_m, v_dpub, NULL, gen_random_uuid(), 'Scratch words');
    v_msg := (v_ans ->> 'message')::uuid;
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now() WHERE id = v_msg
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('message', v_msg, 'second', public.screening_fingerprint('message', v_msg), 'hold', '[]'::jsonb, 'e2e-mig');
    UPDATE public.listings SET status = 'draft' WHERE id = v_draft AND title LIKE 'e2e-mig-%';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    BEGIN
      PERFORM public.delete_draft(v_draft);
      v_got := 'deleted';
    EXCEPTION WHEN raise_exception THEN
      v_got := SQLERRM;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.listings l WHERE l.id = v_draft);
    IF v_got IS DISTINCT FROM 'record held 1' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof (draft): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 6 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231130500') ON CONFLICT DO NOTHING;
