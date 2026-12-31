-- e2e-areas: messages, admin-screening, admin-listings, my-listings
-- cursor-stage3-sec1, file 3 (docs/governance/briefs/cursor-stage3-sec1.md, contracts 5, 7 and 11): THE LADDER AND THE STOP.
--   1. standing_apply: a severe strike of an item is never overturned; a standing decider's lift sets lifted_at and answers
--      'lifted'. A track closed for good opens again only under that session. A code is severe only while its row is active for
--      the person's market. At step 4, and at every later strike while the case is open, the track gets a limit that names the
--      case, and the answer is 'case'.
--   2. standing_state: a limit that names its case holds while the case is open.
--   3. message_frozen: also true for a severe strike neither overturned nor lifted.
--   4. message_gate: a member writing for an owner is stopped by the owner's messaging limit too.
--   5. appeal_judged_kept: reads a limit as standing_state does.
--   6. transition_listing_core: a staff move that makes an ad live again asks the ladder to lift its severe strike.
-- admin_standing_decide is unchanged: closing a case writes its own row, and the limit is read from it (contract 7).
-- Chained after the mark 20261231130100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130100') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the mark 20261231130100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130200') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: this file is already applied (mark 20261231130200)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_apply(uuid,text,text,uuid,text,timestamptz)'))
     IS DISTINCT FROM 'c3cb92429d90cbefbc30c3500eaaf108' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the live body is not the one this file redeclares: standing_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_state(uuid,timestamptz)'))
     IS DISTINCT FROM '4d659803dd850344aa83aeb0b2901e32' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the live body is not the one this file redeclares: standing_state';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_frozen(uuid)'))
     IS DISTINCT FROM '139edbdf4899d7c745ce4676b22a6f4a' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the live body is not the one this file redeclares: message_frozen';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_gate(uuid,uuid,uuid,uuid)'))
     IS DISTINCT FROM '26bc4e5d1b19c1c33efa385b30937bb5' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the live body is not the one this file redeclares: message_gate';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.appeal_judged_kept(uuid,uuid)'))
     IS DISTINCT FROM '7ff7ca962488423e8c637a9582fc9da8' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the live body is not the one this file redeclares: appeal_judged_kept';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '4085e81fa401244cb7162c11734139dd' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the live body is not the one this file redeclares: transition_listing_core';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the ladder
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
BEGIN
  IF p_person IS NULL OR p_track IS NULL OR p_track NOT IN ('posting', 'messaging') OR p_cause_kind IS NULL OR p_cause_item IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- one person's ladder moves one strike at a time
  PERFORM 1 FROM public.profiles pr WHERE pr.user_id = p_person FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'badValue';
  END IF;
  IF p_code IS NULL THEN
    -- the item's hide lifted (its appeal overturned it): its strike ends with its limit; a severe one never does (DEC-447)
    UPDATE public.standing_strikes s SET overturned_at = v_at
     WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item AND s.person_id = p_person AND s.overturned_at IS NULL AND NOT s.severe
    RETURNING * INTO v_strike;
    IF NOT FOUND THEN
      -- cursor-stage3-sec1 (contract 5): a severe strike is never overturned (DEC-447); its stop is lifted only by a staff member's
      -- decision under a session that holds the standing permission, never by a judge
      SELECT s.* INTO v_strike FROM public.standing_strikes s
       WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item AND s.person_id = p_person AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL;
      IF NOT FOUND OR NOT public.standing_decider_session(p_person, v_strike.home_country_code) THEN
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
  INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, shop_id, home_country_code, created_at)
  VALUES (p_person, p_track, p_cause_kind, p_cause_item, p_code, v_severe, v_step, v_shop, v_country, v_at)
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
    -- the freeze is the held item itself, read by message_frozen and the posting gate (DEC-454); a person lifts it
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

-- ------------------------------------------------------------ 2. the standing a person has
CREATE OR REPLACE FUNCTION public.standing_state(p_person uuid, p_at timestamptz DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $state$
DECLARE
  v_at    timestamptz := coalesce(p_at, now());
  v_clean numeric;
  v_track text;
  v_live  integer;
  v_total integer := 0;
  v_ends  timestamptz;
  v_shut  boolean;
  v_out   jsonb := '{}'::jsonb;
  v_list  jsonb := '[]'::jsonb;
BEGIN
  -- cursor-stage3-x3 (contract 10): the clean days of the person's own market
  v_clean := public.dial_in_market('standing_clean_days', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = p_person));
  FOREACH v_track IN ARRAY ARRAY['posting', 'messaging'] LOOP
    -- a track's strikes live while its newest strike is younger than the clean days
    SELECT count(*) INTO v_live
      FROM public.standing_strikes s
     WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at
       AND EXISTS (SELECT 1 FROM public.standing_strikes t
                    WHERE t.person_id = p_person AND t.track = v_track AND t.overturned_at IS NULL AND t.created_at <= v_at
                      AND t.created_at > v_at - make_interval(days => v_clean::integer));
    -- cursor-stage3-x2 (contract 11): a track closed for good has no end to name
    -- cursor-stage3-sec1 (contract 7): a limit that names its case lives while the case is open; the end it shows never lies in the past
    SELECT max(CASE WHEN lm.case_id IS NULL THEN lm.ends_at ELSE greatest(lm.ends_at, v_at + interval '1 day') END) FILTER (WHERE NOT lm.for_good),
           coalesce(bool_or(lm.for_good), false)
      INTO v_ends, v_shut
      FROM public.standing_limits lm
     WHERE lm.person_id = p_person AND lm.track = v_track AND lm.ended_at IS NULL AND lm.created_at <= v_at
       AND public.standing_limit_live(lm.case_id, lm.for_good, lm.ends_at, v_at);
    v_total := v_total + v_live;
    v_out := v_out || jsonb_build_object(v_track, jsonb_build_object('strikes', v_live, 'limit_ends', v_ends, 'closed', v_shut));
    IF v_live > 0 THEN
      v_list := v_list || coalesce((
        SELECT jsonb_agg(jsonb_build_object('id', s.id, 'track', s.track, 'code', s.code, 'step', s.step, 'severe', s.severe, 'at', s.created_at,
                                            -- cursor-stage3-x1b (INC-1704): what it was for, a Posting strike's ad (its
                                            -- internal id, INC-1715: the owner's own, a refused ad has no public page), and the
                                            -- person's own newest appeal of that item
                                            'kind', s.item_kind,
                                            'listing', CASE WHEN s.item_kind = 'listing'
                                                            THEN (SELECT l.id FROM public.listings l WHERE l.id = s.item_id) END,
                                            'appeal', (SELECT a.state FROM public.screening_appeals a
                                                        WHERE a.item_kind = s.item_kind AND a.item_id = s.item_id AND a.appellant_id = p_person
                                                        ORDER BY a.created_at DESC, a.level DESC LIMIT 1))
                         ORDER BY s.created_at DESC, s.id)
          FROM public.standing_strikes s
         WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at), '[]'::jsonb);
    END IF;
  END LOOP;
  RETURN v_out || jsonb_build_object('strikes', v_total, 'frozen', public.message_frozen(p_person), 'list', v_list,
                                     -- cursor-stage3-x2 (contract 11): the pause of the under-18 rule, as its person may read it
                                     'minor', public.minor_state(p_person));
END
$state$;
REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;

-- ------------------------------------------------------------ 3. the stop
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
      -- cursor-stage3-sec1 (contract 5): or a severe strike no staff decision has lifted, whatever became of its item
      OR EXISTS (SELECT 1 FROM public.standing_strikes s
                  WHERE s.person_id = p_sender AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL)
      -- cursor-stage3-x2 (contract 11): or a pause by the under-18 rule
      OR public.minor_paused(p_sender)
$frozen$;
REVOKE ALL ON FUNCTION public.message_frozen(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_frozen(uuid) TO service_role;

-- ------------------------------------------------------------ 4. who may write
CREATE OR REPLACE FUNCTION public.message_gate(p_sender uuid, p_listing uuid, p_conversation uuid DEFAULT NULL, p_other uuid DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $gate$
DECLARE
  -- DEC-652: an ad sold, closed or expired within this many days still takes messages in a conversation that exists.
  v_tail    constant integer := 30;
  v_status  text;
  v_sold_at timestamptz;
  v_expires timestamptz;
  v_ended   timestamptz;
  v_country character(2);
  v_limit   jsonb;
  v_seller  uuid;
  v_other   uuid;
  v_closed  timestamptz;
  v_party   uuid;
BEGIN
  IF p_sender IS NULL OR p_listing IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- 1. a deactivated account writes nothing
  IF public.account_is_deactivated(p_sender) THEN
    RETURN 'accountDeactivated';
  END IF;
  -- 1a. cursor-stage3-b2 (DEC-454): a sender a severe code stopped writes nothing until a person decides (message_frozen)
  IF public.message_frozen(p_sender) THEN
    RETURN 'frozen';
  END IF;
  -- 2. a person who owes a Terms or Privacy acceptance writes nothing until it is given (as reveal_listing_contact asks)
  IF public.legal_acceptance_pending(p_sender, p_listing) THEN
    RETURN 'acceptanceRequired';
  END IF;
  -- 3. no message without a public name (DEC-669, DEC-690)
  -- cursor-stage3-x2 (contract 9): the name the other person reads: the seller's own when a member writes for the shop
  SELECT c.seller_id INTO v_party FROM public.conversations c WHERE c.id = p_conversation AND c.buyer_id <> p_sender;
  IF v_party IS NULL AND p_conversation IS NULL AND p_other IS NOT NULL THEN
    SELECT l.seller_id INTO v_party FROM public.listings l WHERE l.id = p_listing;
  END IF;
  v_party := coalesce(v_party, p_sender);
  IF public.seller_public_alias(v_party) IS NULL THEN
    RETURN 'noPublicName';
  END IF;
  -- 4. the ad: live ones, and ended ones for DEC-652's days
  SELECT l.status, l.sold_at, l.expires_at, l.seller_id INTO v_status, v_sold_at, v_expires, v_seller
    FROM public.listings l WHERE l.id = p_listing;
  IF NOT FOUND THEN
    RETURN 'listingNotAvailable';
  END IF;
  IF v_status IN ('active', 'reduced', 'paused') THEN
    NULL;
  ELSIF v_status IN ('sold', 'closed', 'expired') THEN
    -- sold: its own column; closed and expired: the newest state row that moved the ad to that status
    -- (an expired ad with no such row falls back to its deadline; a closed one with none is read as long ago)
    IF v_status = 'sold' THEN
      v_ended := v_sold_at;
    ELSE
      SELECT max(r.created_at) INTO v_ended
        FROM public.listing_revisions r
       WHERE r.listing_id = p_listing AND r.kind = 'state' AND r.after ->> 'status' = v_status;
      IF v_ended IS NULL AND v_status = 'expired' THEN
        v_ended := v_expires;
      END IF;
    END IF;
    IF v_ended IS NULL OR v_ended < now() - make_interval(days => v_tail) THEN
      RETURN 'listingNotAvailable';
    END IF;
  ELSE
    RETURN 'listingNotAvailable';
  END IF;
  v_country := public.listing_place_country(p_listing);
  IF v_country IS NULL THEN
    RETURN 'listingNotAvailable';
  END IF;
  -- 4a. cursor-stage3-x1 (DEC-682): the conversation, when one is named, is this ad's and the sender's, and no person ended it;
  -- the other person is its other party, or for a first message p_other (the asker a seller answers privately, ruling 1) or else
  -- the ad's seller; a block between the two, either way round, refuses either's new message
  IF p_conversation IS NOT NULL THEN
    SELECT CASE WHEN c.buyer_id = p_sender THEN c.seller_id ELSE c.buyer_id END INTO v_other
      FROM public.conversations c
     WHERE c.id = p_conversation AND c.listing_id = p_listing AND public.conversation_side(c.id, p_sender) IS NOT NULL;
    IF NOT FOUND THEN
      RETURN 'badValue';
    END IF;
    SELECT max(p.ended_at) INTO v_closed FROM public.conversation_parties p WHERE p.conversation_id = p_conversation;
    IF v_closed IS NOT NULL THEN
      RETURN 'conversationEnded';
    END IF;
  ELSE
    v_other := coalesce(p_other, v_seller);
  END IF;
  IF EXISTS (SELECT 1 FROM public.conversation_blocks b
              WHERE b.lifted_at IS NULL
                AND ((b.blocker_id IN (v_party, p_sender) AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id IN (v_party, p_sender)))) THEN
    RETURN 'blocked';
  END IF;
  -- 4a'. cursor-stage3-x2 (contract 11): the other person is paused: the same neutral answer as a block's, which names no reason
  IF public.minor_paused(v_other) THEN
    RETURN 'blocked';
  END IF;
  -- 4b. cursor-stage3-x2 (contract 9): the seller's shop is closed or suspended: nothing new, from either side
  IF EXISTS (SELECT 1 FROM public.shops s WHERE s.owner_id = v_seller AND s.state <> 'open') THEN
    RETURN 'shopClosed';
  END IF;
  -- 5. the ad's market has messaging off (a market with no row has it off)
  IF NOT public.market_feature_on(v_country, 'messages') THEN
    RETURN 'messagingClosed';
  END IF;
  -- 6. staff paused messages
  IF (public.pause_state() ->> 'messages')::boolean THEN
    RETURN 'paused';
  END IF;
  -- 7. a messaging limit (the ladder, DEC-663): the person still reads; the limit's end is the detail, as a door's code:detail
  v_limit := public.standing_state(p_sender) -> 'messaging';
  -- cursor-stage3-x2 (contract 11): closed for good, by a person's decision
  IF (v_limit ->> 'closed')::boolean THEN
    RETURN 'frozen';
  END IF;
  IF v_limit ->> 'limit_ends' IS NOT NULL THEN
    RETURN 'messagingLimited:' || (v_limit ->> 'limit_ends');
  END IF;
  -- cursor-stage3-sec1 (contract 11): a member writing for the owner is stopped by the owner's messaging limit too
  IF p_sender <> v_seller AND v_other IS DISTINCT FROM v_seller THEN
    v_limit := public.standing_state(v_seller) -> 'messaging';
    IF (v_limit ->> 'closed')::boolean THEN
      RETURN 'frozen';
    END IF;
    IF v_limit ->> 'limit_ends' IS NOT NULL THEN
      RETURN 'messagingLimited:' || (v_limit ->> 'limit_ends');
    END IF;
  END IF;
  RETURN NULL;
END
$gate$;
REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 5. an appeal the judge kept
CREATE OR REPLACE FUNCTION public.appeal_judged_kept(p_appeal uuid, p_verdict uuid)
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
                    AND s.overturned_at IS NULL AND NOT s.severe AND lm.ended_at IS NULL AND public.standing_limit_live(lm.case_id, lm.for_good, lm.ends_at, now()))
     AND public.screening_item_refused(a.item_kind, a.item_id)
  ON CONFLICT (verdict_id, level) DO NOTHING RETURNING * INTO v_next;
  IF v_next.id IS NOT NULL THEN
    PERFORM public.notify_emit('staff.standing_case', NULL, v_next.home_country_code, 'appeal:' || v_next.id::text, jsonb_build_object('appeal', v_next.id::text));
  END IF;
  PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', p_verdict);
END
$kept$;
REVOKE ALL ON FUNCTION public.appeal_judged_kept(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appeal_judged_kept(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 6. an ad made live again
CREATE OR REPLACE FUNCTION public.transition_listing_core(p_listing_id uuid, p_new_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid      uuid := auth.uid();
  v_row      public.listings%ROWTYPE;
  v_service  boolean := (v_uid IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_reviewer boolean := false;
  v_enforcer boolean := false;
  v_owner    boolean := false;
  v_ok       boolean := false;
  v_decider  boolean := false;
  v_answer   uuid;
  v_appeal   uuid;
BEGIN
  IF p_new_status NOT IN ('draft','screening','active','reduced','rejected','held','expired','sold','removed','closed','paused') THEN
    PERFORM public.door_refuse('badValue', 'status');
  END IF;

  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — a signed-in caller learns nothing of an id no row holds: it is not his.
  IF NOT FOUND THEN
    IF v_service THEN PERFORM public.door_refuse('listingNotFound'); END IF;
    PERFORM public.door_refuse('notYourListing');
  END IF;

  IF v_uid IS NOT NULL THEN
    -- F1-5a — the caller's account and dial are gated before this core: the door's door_context, the staff
    -- move's own checks; the core spends no dial.
    v_owner    := (v_row.seller_id = v_uid);
    v_reviewer := public.has_permission(v_uid, 'listings', 'review');
    v_enforcer := public.has_permission(v_uid, 'listings', 'enforce');
    -- Stage 2 (A4) — a DECIDER holds screening:decide: the person who rules on a held ad, an exception or an appeal.
    v_decider  := public.has_permission(v_uid, 'screening', 'decide');
    IF NOT (v_owner OR v_reviewer OR v_enforcer OR v_decider) THEN
      PERFORM public.door_refuse('notYourListing');
    END IF;
  END IF;

  -- D174 2 (bundle 16 turn 1) — the owner reopens his own closed ad, to the live status it was closed from and
  -- with the time it had left. Nothing about it changed while it was closed (edit_listing sends a closed ad to
  -- screening), so it needs no new review. Staff never reopen a seller's closed ad.
  -- P-2 (a), DEC-328 — a paused ad (its level ended with no free slot at the baseline) resumes the same way.
  IF v_row.status IN ('closed','paused') AND p_new_status IN ('active','reduced') THEN
    IF NOT v_owner THEN
      PERFORM public.door_refuse('ownerOnly', v_row.status || '-' || p_new_status);
    END IF;
    v_ok := (p_new_status = v_row.resume_status);
  -- The gateway/reviewer branch: only these roles may put a listing in front of
  -- a visitor. No owner door reaches 'active' (the reopen above returns an ad to the place it already held).
  ELSIF p_new_status IN ('active','reduced','rejected','held') THEN
    IF NOT (v_service OR v_reviewer OR v_decider) THEN
      PERFORM public.door_refuse('reviewerOnly', v_row.status || '-' || p_new_status);
    END IF;
    -- Stage 2 (A4) — a decider who is not a reviewer moves only a held ad and overturns a refusal; review's own moves stay with review.
    IF NOT (v_service OR v_reviewer) AND v_row.status NOT IN ('held','rejected') THEN
      PERFORM public.door_refuse('reviewerOnly', v_row.status || '-' || p_new_status);
    END IF;
    -- DEC-403 (F1-6a ruling 2) — a reviewer never decides their own ad; after the staff refusal, so a seller who
    -- holds no staff permission keeps reviewerOnly.
    IF v_owner AND NOT v_service THEN
      PERFORM public.door_refuse('ownListing');
    END IF;
    IF NOT v_service THEN
      -- Stage 2 (A4) — the second factor of the caller's own permission: a reviewer's, else the decider's.
      IF v_reviewer THEN
        PERFORM public.require_step_up_if_needed('listings', 'review');
      ELSE
        PERFORM public.require_step_up_if_needed('screening', 'decide');
      END IF;
    END IF;
    v_ok := CASE v_row.status
      WHEN 'screening' THEN p_new_status IN ('active','reduced','rejected','held')
      -- Stage 2 (T1) — an ad held with the severe mark moves by a decider alone; a hold placed by hand carries no mark.
      WHEN 'held'      THEN p_new_status IN ('active','reduced','rejected')
                            AND (v_decider OR coalesce(v_row.screening->>'severe','false') <> 'true')
      -- Stage 2 (A4) — THE OVERTURN: a refused ad whose appeal is open returns to active, and only then.
      -- Stage 2 (T1) — by the service role (through screening_gate below) or by a decider.
      WHEN 'rejected'  THEN (p_new_status = 'active'
                             AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open')
                             AND (v_service OR v_decider))
                            -- Stage 2 (B3) — a severe code found on an appeal's read: the service role alone, through screening_gate below
                            OR (p_new_status = 'held' AND v_service)
      ELSE false
    END;
    -- Stage 2 (the state law) — a held ad is released by a person alone (DEC-446, DEC-455); out of review the service role moves an ad
    -- only with a verdict for exactly this content, while the market's switch is on (screening_gate refuses autoOff and noVerdict).
    IF v_service AND v_row.status = 'held' THEN
      PERFORM public.door_refuse('personOnly', v_row.status || '-' || p_new_status);
    END IF;
    IF v_ok AND v_service THEN
      PERFORM public.screening_gate('listing', p_listing_id, p_new_status);
    END IF;
  ELSIF p_new_status = 'screening' THEN
    IF v_row.status = 'removed' THEN
      -- Bundle 16 turn 3b (call F) — an ad its owner deleted is not brought back.
      IF v_row.deleted_at IS NOT NULL THEN
        PERFORM public.door_refuse('ownerDeleted');
      END IF;
      -- D137 (REQ-022 amended, the operator, 2026-10-11): a removed listing comes
      -- back only to screening, never straight to live; by enforcement with a
      -- fresh second factor; one removed for a severe screening reason by a
      -- super admin only.
      IF NOT (v_service OR v_enforcer) THEN
        PERFORM public.door_refuse('enforcementOnly', 'removed-screening');
      END IF;
      -- DEC-403 — an enforcer never restores their own removed ad; after the staff refusal.
      IF v_owner AND NOT v_service THEN
        PERFORM public.door_refuse('ownListing');
      END IF;
      IF coalesce(v_row.screening->>'severe','false') = 'true'
         AND NOT (v_service OR public.is_super_admin(v_uid)) THEN
        PERFORM public.door_refuse('severeRestore');
      END IF;
      IF NOT v_service THEN
        PERFORM public.require_step_up_if_needed('listings', 'enforce');
      END IF;
      v_ok := true;
    ELSE
      v_ok := v_row.status IN ('draft','active','reduced','rejected','expired','sold');
      -- C2b (INC-1397): a seller's ad enters review only through publish_listing and edit_my_listing, which judge its
      -- content; this move is staff's and the service role's, in the review branch's form and order.
      IF v_ok AND NOT v_service THEN
        IF NOT (v_reviewer OR v_enforcer) THEN
          PERFORM public.door_refuse('reviewerOnly', v_row.status || '-screening');
        END IF;
        IF v_owner THEN
          PERFORM public.door_refuse('ownListing');
        END IF;
      END IF;
    END IF;
  ELSIF p_new_status IN ('sold','expired') THEN
    v_ok := v_row.status IN ('active','reduced') OR (p_new_status = 'sold' AND v_row.status IN ('closed','paused'));
  ELSIF p_new_status = 'closed' THEN
    -- D174 2 — "No longer available": only the owner closes his live ad; the time it had left is kept.
    IF NOT v_owner THEN
      PERFORM public.door_refuse('ownerOnly', v_row.status || '-closed');
    END IF;
    v_ok := v_row.status IN ('active','reduced');
  ELSIF p_new_status = 'paused' THEN
    -- P-2 (a), D306 / DEC-328 — the sweep pauses a live ad whose level ended with no free slot at the baseline;
    -- the time it had left is kept, as a close keeps it. Service only: no owner's or staff hand pauses an ad.
    IF NOT v_service THEN
      PERFORM public.door_refuse('serviceOnly', v_row.status || '-paused');
    END IF;
    v_ok := v_row.status IN ('active','reduced');
  ELSIF p_new_status = 'removed' THEN
    -- Bundle 16 turn 3b (call F) — the owner deletes his own ad as its owner, whatever staff role he also holds.
    IF v_owner AND NOT v_service THEN
      -- Stage 2 — a held ad is kept as evidence, out of its seller's hands (DEC-455), as a refused severe ad is.
      IF v_row.status = 'held' OR (v_row.status = 'rejected' AND coalesce(v_row.screening->>'severe','false') = 'true') THEN
        PERFORM public.door_refuse('severeRemove');
      END IF;
      v_ok := true;
    ELSE
      v_ok := (v_service OR v_enforcer);
      IF NOT v_ok THEN
        PERFORM public.door_refuse('enforcementOnly', v_row.status || '-removed');
      END IF;
      IF NOT v_service THEN
        PERFORM public.require_step_up_if_needed('listings', 'enforce');
      END IF;
    END IF;
  ELSE
    v_ok := false;
  END IF;

  IF NOT v_ok THEN
    PERFORM public.door_refuse('illegalTransition', v_row.status || '-' || p_new_status);
  END IF;

  IF p_new_status IN ('active','reduced') AND v_row.status IN ('closed','paused') THEN
    -- D174 2 — reopened: the time it had left when it was closed.
    UPDATE public.listings SET
      status = p_new_status,
      expires_at = CASE WHEN v_row.kept_remaining IS NULL THEN NULL ELSE now() + v_row.kept_remaining END,
      clock_kept = false, kept_remaining = NULL, resume_status = NULL,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status IN ('active','reduced') AND v_row.clock_kept THEN
    -- Bundle 16 call A — after the review of an edit, the ad gets back the time it had when it was edited; an edit
    -- never renews an ad.
    UPDATE public.listings SET
      status = p_new_status,
      published_at = coalesce(published_at, now()),
      published_first_at = coalesce(published_first_at, now()),
      expires_at = CASE WHEN v_row.kept_remaining IS NULL THEN NULL ELSE now() + v_row.kept_remaining END,
      clock_kept = false, kept_remaining = NULL, resume_status = NULL,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status IN ('active','reduced') THEN
    UPDATE public.listings SET
      status = p_new_status,
      published_at = coalesce(published_at, now()),
      published_first_at = coalesce(published_first_at, now()),
      -- M5 / DEC-117 — LEAST(the seller's date, now() + the category's days);
      -- each side is left out when absent (LEAST skips NULL); NULL when both are.
      expires_at = LEAST(v_row.poster_expires_at,
        now() + make_interval(days => (SELECT c.expiry_days FROM public.categories c WHERE c.id = v_row.category_id))),
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status = 'closed' THEN
    UPDATE public.listings SET
      status = 'closed',
      clock_kept = true,
      kept_remaining = CASE WHEN v_row.expires_at IS NULL THEN NULL
                            ELSE greatest(v_row.expires_at - now(), interval '0') END,
      resume_status = v_row.status,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status = 'paused' THEN
    -- P-2 (a), DEC-328 — paused by the sweep: the time it had left and the live status it resumes to are kept.
    UPDATE public.listings SET
      status = 'paused',
      clock_kept = true,
      kept_remaining = CASE WHEN v_row.expires_at IS NULL THEN NULL
                            ELSE greatest(v_row.expires_at - now(), interval '0') END,
      resume_status = v_row.status,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status = 'expired' THEN
    -- Bundle 16 — the live status a renewal returns it to.
    UPDATE public.listings SET status = 'expired', resume_status = v_row.status, updated_at = now()
     WHERE id = p_listing_id;
  ELSIF p_new_status = 'removed' AND v_owner THEN
    -- Bundle 16 turn 3b (call F) — deleted by its owner: it leaves My listings (deleted_at); the record stays.
    UPDATE public.listings SET status = 'removed', tier = public.baseline_level_key(), tier_until = NULL, tier_source = NULL, reach = NULL, reach_until = NULL, reach_source = NULL, deleted_at = now(), updated_at = now()
     WHERE id = p_listing_id;
  ELSE
    -- INC-1551 (DEC-600 and its mark): a hold writes the severe mark itself: true for the service role's hold (a severe finding, the only hold the
    -- service role makes), false for a hold placed by hand, whatever mark the row held before
    UPDATE public.listings SET status = p_new_status, tier = CASE WHEN p_new_status = 'removed' THEN public.baseline_level_key() ELSE tier END, tier_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_until END, tier_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_source END, reach = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach END, reach_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_until END, reach_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_source END, screening = CASE WHEN p_new_status = 'held' THEN coalesce(screening, '{}'::jsonb) || jsonb_build_object('severe', v_service) ELSE screening END, updated_at = now()
     WHERE id = p_listing_id;
  END IF;

  -- Stage 2 — a reviewer's move out of review is a person's verdict on this content; it closes the ad's open job.
  -- Stage 2 (A4) — the overturn by a person is a person's verdict too; it answers the appeal.
  IF NOT v_service AND ((v_row.status IN ('screening','held') AND p_new_status IN ('active','reduced','rejected','held'))
                        OR (v_row.status = 'rejected' AND p_new_status = 'active')) THEN
    v_answer := public.screening_person_verdict('listing', p_listing_id, public.screening_status_decision(p_new_status), v_uid);
  END IF;
  -- cursor-stage3-sec1 (contract 5): a staff move that makes the ad live again lifts its severe strike's stop, when the caller
  -- holds the standing permission (standing_apply judges that)
  IF NOT v_service AND p_new_status IN ('active', 'reduced')
     AND EXISTS (SELECT 1 FROM public.standing_strikes s
                  WHERE s.item_kind = 'listing' AND s.item_id = p_listing_id AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL) THEN
    PERFORM public.standing_apply(v_row.seller_id, 'posting', 'listing', p_listing_id, NULL);
  END IF;
  -- Stage 2 (A4) — the overturn closes every open appeal of the ad, through the one writer of an appeal's state; for the service role the
  -- answer is the verdict the gate just read.
  IF v_row.status = 'rejected' AND p_new_status = 'active' THEN
    IF v_service THEN
      SELECT v.id INTO v_answer FROM public.screening_verdicts v
       WHERE v.item_kind = 'listing' AND v.item_id = p_listing_id AND v.fingerprint = public.screening_fingerprint('listing', p_listing_id)
         AND v.decision = 'pass'
       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    END IF;
    FOR v_appeal IN SELECT a.id FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open' ORDER BY a.level, a.id LOOP
      PERFORM public.screening_appeal_close_core(v_appeal, 'overturned', v_answer);
    END LOOP;
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_row.seller_id, 'state',
            jsonb_build_object('status', v_row.status),
            jsonb_build_object('status', p_new_status), v_uid);
  -- INC-1443: a move of an ad's status by a person who is neither its owner nor the service role leaves its audit row (from, to);
  -- a door's own decision row stays as it is.
  IF NOT v_service AND NOT v_owner THEN
    PERFORM public.log_audit('listing.status', 'listing', p_listing_id::text,
      jsonb_build_object('from', v_row.status, 'to', p_new_status));
  END IF;
  RETURN jsonb_build_object('ok', true, 'status', p_new_status);
END $function$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ 7. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_apply(uuid,text,text,uuid,text,timestamptz)'))
     IS DISTINCT FROM 'fe154b7fcee9c30795389774d114530c' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the new body is not the one written: standing_apply';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_state(uuid,timestamptz)'))
     IS DISTINCT FROM 'd6b30c0653e47348ff24a83c3bdc9ffd' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the new body is not the one written: standing_state';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_frozen(uuid)'))
     IS DISTINCT FROM 'a41c8375be577ec0bae917916c45f76e' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the new body is not the one written: message_frozen';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_gate(uuid,uuid,uuid,uuid)'))
     IS DISTINCT FROM '751d14a3977ff151a94f21af2ac40274' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the new body is not the one written: message_gate';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.appeal_judged_kept(uuid,uuid)'))
     IS DISTINCT FROM 'b849362669467d9f2a2057aad2577101' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the new body is not the one written: appeal_judged_kept';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '27c3056bcdf695dbbfa8b7636151f386' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3: the new body is not the one written: transition_listing_core';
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
  v_case   uuid;
  v_first  uuid := gen_random_uuid();
  v_item   uuid;
  v_i      integer;
  v_severe uuid := gen_random_uuid();
  v_held   uuid := gen_random_uuid();
  v_heldm  uuid := gen_random_uuid();
  v_off    text;
  v_far    text;
  v_shop   uuid;
  v_conv   uuid;
  v_at     timestamptz := now() - interval '40 days';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof: the scratch market has no anchor'; END IF;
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
    v_off := 'e2e_sec1_off_' || substr(v_hex, 1, 8);
    v_far := 'e2e_sec1_far_' || substr(v_hex, 1, 8);
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (v_off, 'severe', NULL, false), (v_far, 'severe', v_code, true);
    -- (a) steps 1, 1, 2, 3, 4, 4: a limit in force at each of the last two, and the case closing ends it
    v_got := public.standing_apply(v_a, 'messaging', 'message', v_first, 'spam', v_at);
    v_got := v_got || ' ' || public.standing_apply(v_a, 'messaging', 'message', v_first, NULL, v_at + interval '1 minute');
    FOR v_i IN 2 .. 4 LOOP
      v_got := v_got || ' ' || public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), 'spam', v_at + make_interval(mins => v_i));
    END LOOP;
    v_item := gen_random_uuid();
    v_got := v_got || ' ' || public.standing_apply(v_a, 'messaging', 'message', v_item, 'spam', v_at + interval '5 minutes');
    v_got := v_got || ' ' || (public.standing_state(v_a) #>> '{messaging,limit_ends}' IS NOT NULL)::text;
    v_got := v_got || ' ' || public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), 'spam', v_at + interval '6 minutes');
    v_got := v_got || ' ' || (public.standing_state(v_a) #>> '{messaging,limit_ends}' IS NOT NULL)::text;
    v_got := v_got || ' ' || (SELECT string_agg(s.step::text, '' ORDER BY s.created_at) FROM public.standing_strikes s WHERE s.person_id = v_a);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_limits lm WHERE lm.person_id = v_a AND lm.case_id IS NOT NULL);
    SELECT c.id INTO v_case FROM public.staff_cases c WHERE c.kind = 'strikes' AND c.person_id = v_a AND c.track = 'messaging';
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || coalesce(public.admin_standing_decide(v_case, 'clear', 'The proof closes the case') ->> 'decision', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || coalesce(public.standing_state(v_a) #>> '{messaging,limit_ends}', 'none');
    IF v_got IS DISTINCT FROM 'warned overturned warned limited limited case true case true 112344 2 clear none' THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof (ladder): %', v_got;
    END IF;
    -- (b) a code is severe only while active for the person's market; a severe stop outlives its thread until a staff decision
    v_got := public.standing_apply(v_b, 'messaging', 'message', gen_random_uuid(), v_off);
    v_got := v_got || ' ' || public.message_frozen(v_b)::text;
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_severe, v_far);
    v_got := v_got || ' ' || public.message_frozen(v_b)::text;
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_severe, NULL);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_severe, NULL);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_severe, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.message_frozen(v_b)::text;
    v_got := v_got || ' ' || (SELECT (s.overturned_at IS NULL AND s.lifted_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_severe);
    IF v_got IS DISTINCT FROM 'warned false frozen true unchanged unchanged lifted false true' THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof (severe): %', v_got;
    END IF;
    -- (c) a track closed for good opens again only under the standing decider's session
    v_item := gen_random_uuid();
    PERFORM public.standing_apply(v_b, 'posting', 'listing', v_item, 'spam');
    PERFORM public.standing_track_close(v_b, 'posting', NULL);
    v_got := public.standing_apply(v_b, 'posting', 'listing', v_item, NULL);
    v_got := v_got || ' ' || (public.standing_state(v_b) #>> '{posting,closed}');
    v_item := gen_random_uuid();
    PERFORM public.standing_apply(v_m, 'posting', 'listing', v_item, 'spam');
    PERFORM public.standing_track_close(v_m, 'posting', NULL);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || public.standing_apply(v_m, 'posting', 'listing', v_item, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.standing_state(v_m) #>> '{posting,closed}');
    IF v_got IS DISTINCT FROM 'overturned true overturned false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof (for good): %', v_got; END IF;
    -- (d) a member writing for the owner is stopped by the owner's messaging limit
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_shop := (public.shop_open() ->> 'shop')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Is it there?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    INSERT INTO public.shop_people (shop_id, user_id, role, home_country_code) VALUES (v_shop, v_m, 'agent', v_code);
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, last_seen_seq, marks_from, country_code)
    VALUES (v_conv, v_m, 'seller', 0, 0, v_code);
    v_got := coalesce(public.message_gate(v_m, v_ad, v_conv), 'open');
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), 'spam');
    v_got := v_got || ' ' || split_part(coalesce(public.message_gate(v_m, v_ad, v_conv), 'open'), ':', 1);
    v_got := v_got || ' ' || split_part(coalesce(public.message_gate(v_a, v_ad, v_conv), 'open'), ':', 1);
    v_got := v_got || ' ' || coalesce(public.message_gate(v_b, v_ad, v_conv), 'open');
    IF v_got IS DISTINCT FROM 'open messagingLimited messagingLimited open' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof (member): %', v_got; END IF;
    -- (e) a standing decider's approval of a severe-held ad lifts the stop
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    VALUES (v_held, v_m, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{"severe": true}'::jsonb, 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_held, v_city, 1);
    PERFORM public.standing_apply(v_m, 'posting', 'listing', v_held, 'child_safety');
    v_got := public.message_frozen(v_m)::text;
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || coalesce(public.transition_listing_core(v_held, 'active') ->> 'status', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.message_frozen(v_m)::text;
    v_got := v_got || ' ' || (SELECT (s.lifted_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_held);
    IF v_got IS DISTINCT FROM 'true active false true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof (approval): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 3 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231130200') ON CONFLICT DO NOTHING;
