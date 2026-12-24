-- e2e-areas: messages, my-listings, admin-listings
-- cursor-stage3-x2 file 8 (docs/governance/briefs/cursor-stage3-x2.md):
--   contracts 9 and 10, WHO IS BEHIND A PARTY (DEC-497 (7)): one function answers who may act for a conversation's seller side,
--   and every conversation door asks it; a shop's message records its writer, its first answerer takes the conversation, a
--   strike is its writer's and carries the shop; one function answers who is told. A seller with no shop is one person, as before.
-- Chained after the mark 20261224020600; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224020600') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the mark 20261224020600 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224020700') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: a mark at or past 20261224020700 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'e7a944ce1b538fe70ed41ac1513c67e7' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate_refuse(text)'::regprocedure)
     IS DISTINCT FROM '51a56f13f5c67803a9df464c62e53234' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_gate_refuse is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text,uuid)'::regprocedure)
     IS DISTINCT FROM 'f4f5e60876cfb88113540ca5129815b8' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_store is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_notify_received(uuid)'::regprocedure)
     IS DISTINCT FROM '125d8e389ad2c84b08e46efaddaeeff8' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_notify_received is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_mail_returned()'::regprocedure)
     IS DISTINCT FROM '56d9fe72abd94f67faac9437845e1f2b' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_mail_returned is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notice_outbox_pace()'::regprocedure)
     IS DISTINCT FROM 'fd4d83cdf2a941747a94f965a2728a2e' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live notice_outbox_pace is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_remind_core(timestamptz,uuid[])'::regprocedure)
     IS DISTINCT FROM 'a3046741c50543a1791444e8ae19b445' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_remind_core is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_fallback(uuid)'::regprocedure)
     IS DISTINCT FROM '22c8ba52e8ebb07113265e07fb3c832c' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live message_fallback is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.reply_speed_core(timestamptz,uuid[])'::regprocedure)
     IS DISTINCT FROM 'e1a012528ea8859f5a7c5825e50826eb' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live reply_speed_core is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.standing_apply(uuid,text,text,uuid,text,timestamptz)'::regprocedure)
     IS DISTINCT FROM '588cb7208559d9a2a2edb642275c8bee' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live standing_apply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'fbaefe5588b042049d1a36f905bb1621' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live screening_apply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure)
     IS DISTINCT FROM 'b4fef605352f00a61635218098bbc9cd' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live conversation_messages is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_seen(uuid,bigint)'::regprocedure)
     IS DISTINCT FROM '163a4ef10837998673d4e2128efd40f7' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live conversation_seen is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_archive(uuid,boolean)'::regprocedure)
     IS DISTINCT FROM '1625bfd4ba82628300091603f0e2db63' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live conversation_archive is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_end(uuid)'::regprocedure)
     IS DISTINCT FROM '6c2bf051c6da85aa3c875a6e35539dcf' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live conversation_end is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_block(uuid)'::regprocedure)
     IS DISTINCT FROM 'c2b2faf0d1df4ff29e7b07520d43c83c' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live conversation_block is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_report(uuid,bigint,text,text)'::regprocedure)
     IS DISTINCT FROM '4de5a10b0824baaf0ffebccd7a368765' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live conversation_report is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_unseen()'::regprocedure)
     IS DISTINCT FROM '94c4f0f808f4269072eff8d45eb50ee9' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live my_unseen is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_conversations(text,boolean,timestamptz,uuid,integer)'::regprocedure)
     IS DISTINCT FROM 'cddbe942b3114319f2f50077d93423e8' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live my_conversations is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_question_ask(text,text)'::regprocedure)
     IS DISTINCT FROM '348a128937b735ba8976e7c08936b540' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live listing_question_ask is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_question_answer(uuid,text,boolean)'::regprocedure)
     IS DISTINCT FROM 'bac2959fb10bd7a1f9f9bcd33e128aac' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live listing_question_answer is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_listing_questions(timestamptz,uuid,integer)'::regprocedure)
     IS DISTINCT FROM '1452a34124bcb1069563f391ef8ccaa6' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live my_listing_questions is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_messaging(text)'::regprocedure)
     IS DISTINCT FROM '44a4490f1bad9cdc2062c5c26d80a8e5' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8: the live listing_messaging is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the two events, and what a row records of the shop
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('messages.received_shop', 'member', NULL, NULL, 20, 'messages', 'important', 'selling', false),
  ('shop.strike', 'member', NULL, NULL, 20, 'account', 'important', 'selling', false);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled)
SELECT e.event, 'email', true, true FROM public.notice_events e WHERE e.event IN ('messages.received_shop', 'shop.strike');

ALTER TABLE public.messages ADD COLUMN shop_id uuid NULL REFERENCES public.shops (id) ON DELETE SET NULL;
COMMENT ON COLUMN public.messages.shop_id IS
  'cursor-stage3-x2 (contract 9): the shop this message was written for; its sender is the member who wrote it. Null for a person''s own.';
CREATE INDEX messages_shop_idx ON public.messages (shop_id) WHERE shop_id IS NOT NULL;
ALTER TABLE public.listing_questions
  ADD COLUMN answered_by uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  ADD COLUMN shop_id uuid NULL REFERENCES public.shops (id) ON DELETE SET NULL;
COMMENT ON COLUMN public.listing_questions.answered_by IS
  'cursor-stage3-x2 (contract 9): who wrote the answer: the seller, or the member of the seller''s shop who did.';
COMMENT ON COLUMN public.listing_questions.shop_id IS
  'cursor-stage3-x2 (contract 9): the shop the answer was written for; null for a seller''s own.';
CREATE INDEX listing_questions_answered_by_idx ON public.listing_questions (answered_by) WHERE answered_by IS NOT NULL;
CREATE INDEX listing_questions_shop_idx ON public.listing_questions (shop_id) WHERE shop_id IS NOT NULL;
ALTER TABLE public.standing_strikes ADD CONSTRAINT standing_strikes_shop_fkey FOREIGN KEY (shop_id) REFERENCES public.shops (id) ON DELETE SET NULL;
CREATE INDEX standing_strikes_shop_idx ON public.standing_strikes (shop_id) WHERE shop_id IS NOT NULL;
COMMENT ON COLUMN public.standing_strikes.shop_id IS
  'cursor-stage3-x2 (contract 9): the shop the struck words were written for; the strike is its writer''s own.';

-- ------------------------------------------------------------ 2. the one answer to "who may act for a conversation's seller side now"
CREATE FUNCTION public.acts_for(p_person uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $acts$
  -- themselves, always; and the owner of every open shop in which they hold messages now
  SELECT p_person
  UNION
  SELECT s.owner_id FROM public.shop_people m JOIN public.shops s ON s.id = m.shop_id
   WHERE m.user_id = p_person AND public.shop_right(p_person, s.id, 'messages')
$acts$;
COMMENT ON FUNCTION public.acts_for(uuid) IS
  'cursor-stage3-x2 (contract 9, CF-MSG-15): the sellers a person may act for now: the person, and the owner of each shop where shop_right gives them messages. Every conversation door asks it, never the caller''s own comparison with the seller.';
REVOKE ALL ON FUNCTION public.acts_for(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.acts_for(uuid) TO service_role;

CREATE FUNCTION public.conversation_side(p_conversation uuid, p_person uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $side$
  SELECT CASE WHEN c.buyer_id = p_person THEN 'buyer' WHEN c.seller_id IN (SELECT public.acts_for(p_person)) THEN 'seller' END
    FROM public.conversations c WHERE c.id = p_conversation
$side$;
COMMENT ON FUNCTION public.conversation_side(uuid, uuid) IS
  'cursor-stage3-x2 (contract 9): the side of a conversation a person is on now: buyer, seller (by acts_for), or none.';
REVOKE ALL ON FUNCTION public.conversation_side(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.conversation_side(uuid, uuid) TO service_role;

CREATE FUNCTION public.seller_shop(p_seller uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $shop$
  SELECT s.id FROM public.shops s WHERE s.owner_id = p_seller AND s.state = 'open'
$shop$;
COMMENT ON FUNCTION public.seller_shop(uuid) IS
  'cursor-stage3-x2 (contract 9): a seller''s open shop, or null: with none the seller is one person.';
REVOKE ALL ON FUNCTION public.seller_shop(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_shop(uuid) TO service_role;

CREATE FUNCTION public.shop_member_name(p_person uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $name$
  SELECT coalesce(nullif(btrim(p.first_name), ''), public.seller_public_alias(p.user_id)) FROM public.profiles p WHERE p.user_id = p_person
$name$;
COMMENT ON FUNCTION public.shop_member_name(uuid) IS
  'cursor-stage3-x2 (contract 9): a member''s first name, for the shop''s own reads alone; a buyer reads the shop''s name.';
REVOKE ALL ON FUNCTION public.shop_member_name(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_member_name(uuid) TO service_role;


-- ------------------------------------------------------------ 3. the gate and the store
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
  v_limit   text;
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
  v_limit := public.standing_state(p_sender) #>> '{messaging,limit_ends}';
  IF v_limit IS NOT NULL THEN
    RETURN 'messagingLimited:' || v_limit;
  END IF;
  RETURN NULL;
END
$gate$;;
CREATE OR REPLACE FUNCTION public.message_gate_refuse(p_gate text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $refuse$
BEGIN
  -- each of message_gate's answers as a literal refusal, so the door's line names every code it can answer
  CASE split_part(p_gate, ':', 1)
    WHEN 'accountDeactivated' THEN PERFORM public.door_refuse('accountDeactivated');
    WHEN 'frozen' THEN PERFORM public.door_refuse('frozen');
    WHEN 'acceptanceRequired' THEN PERFORM public.door_refuse('acceptanceRequired');
    WHEN 'noPublicName' THEN PERFORM public.door_refuse('noPublicName');
    WHEN 'listingNotAvailable' THEN PERFORM public.door_refuse('listingNotAvailable');
    WHEN 'conversationEnded' THEN PERFORM public.door_refuse('conversationEnded');
    WHEN 'blocked' THEN PERFORM public.door_refuse('blocked');
    WHEN 'messagingClosed' THEN PERFORM public.door_refuse('messagingClosed');
    WHEN 'paused' THEN PERFORM public.door_refuse('paused');
    WHEN 'shopClosed' THEN PERFORM public.door_refuse('shopClosed');
    WHEN 'messagingLimited' THEN PERFORM public.door_refuse('messagingLimited', nullif(substr(p_gate, char_length('messagingLimited') + 2), ''));
    ELSE PERFORM public.door_refuse('badValue');
  END CASE;
END
$refuse$;;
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
$store$;;

-- ------------------------------------------------------------ 4. who is told: one person, or the shop's people the event is for
CREATE OR REPLACE FUNCTION public.message_notify_received(p_message uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $notify$
DECLARE
  v_msg   public.messages%ROWTYPE;
  v_conv  public.conversations%ROWTYPE;
  v_to    uuid;
  v_panel text;
  v_seen  timestamptz;
  v_pub   text;
  v_event text;
  v_party uuid;
  v_shop  uuid;
  v_out   uuid;
BEGIN
  SELECT * INTO v_msg FROM public.messages m WHERE m.id = p_message;
  IF NOT FOUND OR v_msg.state <> 'delivered' OR v_msg.sender_id IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT * INTO v_conv FROM public.conversations c WHERE c.id = v_msg.conversation_id;
  -- the receiver: the party who did not write it
  v_party := CASE WHEN v_msg.sender_id = v_conv.buyer_id THEN v_conv.seller_id ELSE v_conv.buyer_id END;
  IF v_party IS NULL THEN
    RETURN NULL;
  END IF;
  -- one notice per conversation while it is unseen: unseen after the later of the receiver's marks of the event's panel and of the member
  -- audience, as notice_panel_unseen reads it
  -- the receiver's side names the event: a seller hears from a buyer (the Selling panel), a buyer from a seller (Account)
  -- cursor-stage3-x2 (contract 10): a seller with an open shop is the shop: notice_people says which of its people hear
  v_shop := CASE WHEN v_party = v_conv.seller_id THEN public.seller_shop(v_party) END;
  v_event := CASE WHEN v_shop IS NOT NULL THEN 'messages.received_shop'
                  WHEN v_party = v_conv.seller_id THEN 'messages.received_selling' ELSE 'messages.received_buying' END;
  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = v_event;
  FOR v_to IN SELECT public.notice_people(v_event, v_party, v_shop, v_conv.id) LOOP
  SELECT max(s.seen_at) INTO v_seen FROM public.notice_seen s WHERE s.user_id = v_to AND s.audience IN (v_panel, 'member');
  IF EXISTS (SELECT 1 FROM public.notices n
              WHERE n.user_id = v_to AND n.event = v_event AND n.facts ->> 'conversation' = v_conv.id::text
                AND (v_seen IS NULL OR n.created_at > v_seen)) THEN
    CONTINUE;
  END IF;
  -- the seller's notice names the seller's own ad by its id (the notice words' ad link); the buyer's names none
  v_pub := CASE WHEN v_event = 'messages.received_selling' THEN v_conv.listing_id::text END;
  -- a member event names no country (notify_emit's own law); the facts never carry the text
  v_out := public.notify_emit(v_event, v_to, NULL, v_conv.id::text || ':' || v_msg.seq::text,
                            jsonb_build_object('conversation', v_conv.id::text)
                            || CASE WHEN v_pub IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('listing', v_pub) END
                            || CASE WHEN v_shop IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('shop', v_shop::text) END);
  END LOOP;
  RETURN v_out;
END
$notify$;;
CREATE OR REPLACE FUNCTION public.message_mail_returned()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $returned$
BEGIN
  IF NEW.last_seen_seq <= OLD.last_seen_seq THEN
    RETURN NULL;
  END IF;
  UPDATE public.message_mail_pace p SET returned_at = now() WHERE p.user_id = NEW.user_id;
  -- back before the e-mail went: it is not sent
  UPDATE public.notice_outbox o
     SET state = 'skipped', last_failure = 'returned'
   WHERE o.user_id = NEW.user_id AND o.channel = 'email' AND o.state = 'queued'
     AND o.notice_id IN (SELECT n.id FROM public.notices n
                          WHERE n.user_id = NEW.user_id AND n.event IN ('messages.received_buying', 'messages.received_selling', 'messages.received_shop')
                            AND n.facts ->> 'kind' IS DISTINCT FROM 'reminder');
  RETURN NULL;
END
$returned$;;
CREATE OR REPLACE FUNCTION public.notice_outbox_pace()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $pace$
DECLARE
  v_event text;
  v_kind  text;
  v_pace  public.message_mail_pace%ROWTYPE;
  v_mins  numeric;
BEGIN
  IF NEW.channel <> 'email' THEN
    RETURN NEW;
  END IF;
  SELECT n.event, n.facts ->> 'kind' INTO v_event, v_kind FROM public.notices n WHERE n.id = NEW.notice_id;
  IF v_event IS NULL OR v_event NOT IN ('messages.received_buying', 'messages.received_selling', 'messages.received_shop') THEN
    RETURN NEW;
  END IF;
  -- the reminder of a conversation still unopened is its own e-mail, outside the pace (DEC-676)
  IF v_kind IS NOT DISTINCT FROM 'reminder' THEN
    RETURN NEW;
  END IF;
  INSERT INTO public.message_mail_pace (user_id, home_country_code)
  VALUES (NEW.user_id, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = NEW.user_id))
  ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO v_pace FROM public.message_mail_pace p WHERE p.user_id = NEW.user_id FOR UPDATE;
  -- told once and not back since: no second e-mail until the person returns (DEC-675)
  IF v_pace.mailed_at IS NOT NULL AND (v_pace.returned_at IS NULL OR v_pace.returned_at < v_pace.mailed_at) THEN
    RETURN NULL;
  END IF;
  -- the site row read directly: every door that writes a notice reaches this trigger, and screening_dial's refusal would reach them all
  SELECT d.value INTO v_mins FROM public.screening_dials d WHERE d.dial = 'message_mail_pace_minutes' AND d.country_code IS NULL;
  IF v_mins IS NULL THEN
    RAISE EXCEPTION 'notice_outbox_pace: the site row of message_mail_pace_minutes is missing';
  END IF;
  UPDATE public.message_mail_pace p SET mailed_at = now() WHERE p.user_id = NEW.user_id;
  NEW.run_after := greatest(NEW.run_after, now() + make_interval(mins => v_mins::integer));
  RETURN NEW;
END
$pace$;;
CREATE OR REPLACE FUNCTION public.message_remind_core(p_at timestamptz, p_only uuid[])
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $remind$
DECLARE
  v_at   timestamptz := coalesce(p_at, now());
  v_days integer;
  v_row  record;
  v_n    integer := 0;
BEGIN
  v_days := public.screening_dial('message_remind_days', NULL)::integer;
  -- a party whose read mark is below a message the other party sent, delivered in the day after the reminder's age: each minute's run
  -- meets every conversation once on its way past; the fold of notify_emit (the cause remind:<conversation>) keeps it to one
  FOR v_row IN
    SELECT DISTINCT pt.conversation_id, pt.user_id, pt.role, c.listing_id, CASE WHEN pt.role = 'seller' THEN public.seller_shop(c.seller_id) END AS shop
      FROM public.messages m
      JOIN public.conversations c ON c.id = m.conversation_id
      -- cursor-stage3-x2 (contract 10): the other side's message, to the buyer or to the seller side's people it is for
      JOIN public.conversation_parties pt ON pt.conversation_id = m.conversation_id AND (m.sender_id IS NOT DISTINCT FROM c.buyer_id) = (pt.role = 'seller')
     WHERE m.state = 'delivered'
       AND m.delivered_at <= v_at - make_interval(days => v_days)
       AND m.delivered_at > v_at - make_interval(days => v_days + 1)
       AND m.seq > pt.last_seen_seq
       AND (pt.role = 'buyer' OR pt.user_id IN (SELECT public.notice_people('messages.received_shop', c.seller_id, public.seller_shop(c.seller_id), c.id)))
       AND (p_only IS NULL OR m.conversation_id = ANY (p_only))
       AND NOT EXISTS (SELECT 1 FROM public.notices n
                        WHERE n.user_id = pt.user_id AND n.cause = 'remind:' || pt.conversation_id::text
                          AND n.event IN ('messages.received_buying', 'messages.received_selling', 'messages.received_shop'))
  LOOP
    PERFORM public.notify_emit(CASE WHEN v_row.shop IS NOT NULL THEN 'messages.received_shop' WHEN v_row.role = 'seller' THEN 'messages.received_selling' ELSE 'messages.received_buying' END,
                               v_row.user_id, NULL, 'remind:' || v_row.conversation_id::text,
                               jsonb_build_object('conversation', v_row.conversation_id::text, 'kind', 'reminder')
                               || CASE WHEN v_row.shop IS NOT NULL THEN jsonb_build_object('shop', v_row.shop::text)
                                       WHEN v_row.role = 'seller' THEN jsonb_build_object('listing', v_row.listing_id::text) ELSE '{}'::jsonb END);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END
$remind$;;

-- ------------------------------------------------------------ 5. a reply is the seller side's whoever wrote it; its strike is its writer's and carries the shop
CREATE OR REPLACE FUNCTION public.message_fallback(p_message uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $fallback$
DECLARE
  v_conv  public.conversations%ROWTYPE;
  v_msg   public.messages%ROWTYPE;
  v_days  integer;
  v_count integer;
  v_lang  text;
  v_rules text;
BEGIN
  -- the conversation's row lock first, as the store and the apply door take it; then the message as it stands under the lock
  SELECT c.* INTO v_conv FROM public.conversations c
   WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_message)
     FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT m.* INTO v_msg FROM public.messages m WHERE m.id = p_message;
  -- a message the judge, or an earlier call, has moved answers its state as it stands
  IF v_msg.state <> 'pending' THEN
    RETURN v_msg.state;
  END IF;
  -- both people have written: each party has a delivered message in this conversation before this one
  IF v_conv.buyer_id IS NULL OR v_conv.seller_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.messages o WHERE o.conversation_id = v_conv.id AND o.sender_id = v_conv.buyer_id
                       AND o.state = 'delivered' AND o.seq < v_msg.seq)
     OR NOT EXISTS (SELECT 1 FROM public.messages o WHERE o.conversation_id = v_conv.id AND o.sender_id IS DISTINCT FROM v_conv.buyer_id
                       AND o.state = 'delivered' AND o.seq < v_msg.seq) THEN
    RETURN 'pending';
  END IF;
  -- HELD, in the contract's order. 1. the sender's account is younger than the market's trust days, or has fewer delivered messages than
  -- its trust count; a sender whose account is gone is held
  v_days := public.screening_dial('message_trust_days', v_conv.country_code)::integer;
  v_count := public.screening_dial('message_trust_count', v_conv.country_code)::integer;
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr
                  WHERE pr.user_id = v_msg.sender_id AND pr.created_at <= now() - make_interval(days => v_days))
     OR (SELECT count(*) FROM (SELECT 1 FROM public.messages o
                                WHERE o.sender_id = v_msg.sender_id AND o.state = 'delivered' LIMIT v_count) s) < v_count THEN
    RETURN 'pending';
  END IF;
  -- 2. the message's language: the newest verdict that read one on this message, else on the sender's newest judged message of this
  -- conversation, proven for the conversation's market under that verdict's rules version; none read is not proven
  SELECT v.language, v.rules_version INTO v_lang, v_rules
    FROM public.screening_verdicts v
    JOIN public.messages o ON o.id = v.item_id
   WHERE v.item_kind = 'message' AND v.language IS NOT NULL
     AND o.conversation_id = v_conv.id AND o.sender_id = v_msg.sender_id
   ORDER BY (o.id = v_msg.id) DESC, v.created_at DESC, v.id DESC
   LIMIT 1;
  IF v_lang IS NULL OR NOT public.screening_language_proven(v_lang, v_conv.country_code::text, v_rules) THEN
    RETURN 'pending';
  END IF;
  -- 3. a live strike on the messaging track (the ladder, DEC-663, DEC-711): the AI reads the person's every message first; a
  -- posting strike alone holds nothing here
  IF (public.standing_state(v_msg.sender_id) #>> '{messaging,strikes}')::integer > 0 THEN
    RETURN 'pending';
  END IF;
  UPDATE public.messages m
     SET state = 'delivered', delivered_at = now(), judged_at = NULL
   WHERE m.id = v_msg.id;
  PERFORM public.message_notify_received(v_msg.id);
  RETURN 'delivered';
END
$fallback$;;
CREATE OR REPLACE FUNCTION public.reply_speed_core(p_at timestamptz, p_only uuid[])
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $speed$
DECLARE
  v_days integer;
  v_n    integer;
BEGIN
  IF p_at IS NULL THEN
    RETURN NULL;
  END IF;
  v_days := public.screening_dial('reply_speed_days')::integer;
  -- each conversation a buyer opened in the window: the buyer's first delivered message, and the seller's first own reply after it;
  -- the typical time is the median of the answered ones
  WITH asked AS (
    SELECT c.id, c.seller_id, c.buyer_id,
           (SELECT min(m.created_at) FROM public.messages m
             WHERE m.conversation_id = c.id AND m.sender_id = c.buyer_id AND m.author_kind = 'person' AND m.state = 'delivered') AS asked_at
      FROM public.conversations c
     WHERE p_only IS NULL OR c.seller_id = ANY (p_only)
  ), answered AS (
    SELECT a.seller_id,
           (SELECT min(m.created_at) FROM public.messages m
             WHERE m.conversation_id = a.id AND m.sender_id IS DISTINCT FROM a.buyer_id AND m.author_kind = 'person' AND m.created_at > a.asked_at)
             - a.asked_at AS took
      FROM asked a
     WHERE a.asked_at > p_at - make_interval(days => v_days) AND a.asked_at <= p_at
  ), per AS (
    SELECT s.seller_id, count(s.took)::integer AS n,
           percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM s.took)) AS secs
      FROM answered s
     GROUP BY s.seller_id
  ), cleared AS (
    UPDATE public.seller_tools t
       SET reply_minutes = NULL, reply_count = 0, reply_at = p_at
     WHERE (p_only IS NULL OR t.user_id = ANY (p_only)) AND t.reply_at IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM per WHERE per.seller_id = t.user_id)
    RETURNING t.user_id
  )
  INSERT INTO public.seller_tools (user_id, reply_minutes, reply_count, reply_at, home_country_code)
  SELECT per.seller_id, CASE WHEN per.n > 0 THEN ceil(per.secs / 60)::integer END, per.n, p_at,
         (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = per.seller_id)
    FROM per
  ON CONFLICT (user_id) DO UPDATE
     SET reply_minutes = EXCLUDED.reply_minutes, reply_count = EXCLUDED.reply_count, reply_at = EXCLUDED.reply_at;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$speed$;;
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
      RETURN 'unchanged';
    END IF;
    UPDATE public.standing_limits lm SET ended_at = v_at WHERE lm.strike_id = v_strike.id AND lm.ended_at IS NULL;
    RETURN 'overturned';
  END IF;
  IF EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item) THEN
    RETURN 'unchanged';
  END IF;
  SELECT d.value INTO v_window FROM public.screening_dials d WHERE d.dial = 'standing_window_days' AND d.country_code IS NULL;
  SELECT d.value INTO v_days2 FROM public.screening_dials d WHERE d.dial = 'standing_limit_days_2' AND d.country_code IS NULL;
  SELECT d.value INTO v_days3 FROM public.screening_dials d WHERE d.dial = 'standing_limit_days_3' AND d.country_code IS NULL;
  IF v_window IS NULL OR v_days2 IS NULL OR v_days3 IS NULL THEN
    RAISE EXCEPTION 'standing_apply: a site row of the ladder''s dials is missing';
  END IF;
  v_severe := EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = p_code AND p.kind = 'severe');
  SELECT d.home_country_code INTO v_country FROM public.user_directory d WHERE d.user_id = p_person;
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
  IF v_step IN (2, 3) THEN
    INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, home_country_code, created_at)
    VALUES (p_person, p_track, v_strike.id,
            v_at + make_interval(days => (CASE WHEN v_step = 2 THEN v_days2 ELSE v_days3 END)::integer), v_country, v_at)
    RETURNING id INTO v_limit;
    PERFORM public.notify_emit('standing.limit', p_person, NULL, 'limit:' || v_limit::text,
                               jsonb_build_object('kind', p_track, 'level', v_step::text));
    RETURN 'limited';
  END IF;
  IF v_step = 4 THEN
    -- a person decides what follows (Decision 1): one open case per person and track
    INSERT INTO public.staff_cases (kind, person_id, track, strike_id, state, home_country_code)
    VALUES ('strikes', p_person, p_track, v_strike.id, 'open', v_country)
    ON CONFLICT DO NOTHING;
    RETURN 'case';
  END IF;
  RETURN 'warned';
END
$apply$;;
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
$function$;;

-- ------------------------------------------------------------ 6. the conversation doors
CREATE OR REPLACE FUNCTION public.conversation_messages(p_conversation uuid, p_after_seq bigint, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_uid   uuid;
  v_conv  public.conversations%ROWTYPE;
  v_items jsonb;
  v_gate  text;
  v_side  text;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 100
     OR (p_after_seq IS NOT NULL AND p_after_seq < 0) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_uid
   WHERE c.id = p_conversation;
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  v_side := public.conversation_side(v_conv.id, v_uid);
  IF v_side IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  SELECT coalesce(jsonb_agg(t.item ORDER BY t.seq), '[]'::jsonb) INTO v_items
    FROM (
      SELECT m.seq,
             CASE
               WHEN m.sender_id IS NOT DISTINCT FROM v_uid THEN
                 jsonb_build_object('seq', m.seq, 'mine', true, 'body', m.body, 'state', m.state, 'at', m.created_at)
               WHEN m.state = 'delivered' THEN
                 jsonb_build_object('seq', m.seq, 'mine', false, 'body', m.body, 'state', m.state, 'at', m.created_at, 'warn', m.warn)
               ELSE
                 jsonb_build_object('seq', m.seq, 'state', m.state)
             END
             -- the seller side's own words by another hand: ours, with the first name of the member who wrote them; a buyer reads the shop's name alone
             || CASE WHEN v_side = 'seller' AND m.sender_id IS DISTINCT FROM v_uid AND m.sender_id IS DISTINCT FROM v_conv.buyer_id THEN
                  jsonb_build_object('ours', true, 'member', CASE WHEN m.author_kind = 'person' THEN public.shop_member_name(m.sender_id) END)
                ELSE '{}'::jsonb END AS item
        FROM public.messages m
       WHERE m.conversation_id = v_conv.id
         AND m.seq > coalesce(p_after_seq, 0)
         -- INC-1670: the other person's hidden message only when it was delivered before it was hidden
         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = 'delivered' OR (m.state = 'hidden' AND m.delivered_at IS NOT NULL))
       ORDER BY m.seq
       LIMIT p_limit
    ) t;
  -- cursor-stage3-x1 (DEC-682): open is the gate's answer for this conversation; blocked_by_me is the blocker's own mark
  -- cursor-stage3-x1b (INC-1693): closed, only while open is false, is that answer's bare code for the caller, the one the send
  -- route answers a message with (the screen's sentence for blocked names nobody); head is what the thread's top shows
  v_gate := public.message_gate(v_uid, v_conv.listing_id, v_conv.id);
  RETURN jsonb_build_object('messages', v_items, 'open', v_gate IS NULL,
                            'head', (SELECT jsonb_build_object('listing', l.public_id, 'title', l.title, 'other_name',
                                              public.seller_public_alias(CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END))
                                       FROM public.listings l WHERE l.id = v_conv.listing_id),
                            'blocked_by_me', EXISTS (
                              SELECT 1 FROM public.conversation_blocks b
                               WHERE b.blocker_id = CASE v_side WHEN 'buyer' THEN v_uid ELSE v_conv.seller_id END AND b.lifted_at IS NULL
                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),
                            -- cursor-stage3-x1 (contract 6): Seen, the other person's last-seen number, only once the reader has written here
                            'seen_seq', CASE WHEN EXISTS (SELECT 1 FROM public.messages w
                                                           WHERE w.conversation_id = v_conv.id AND w.author_kind = 'person'
                                                             AND (w.sender_id IS NOT DISTINCT FROM v_conv.buyer_id) = (v_side = 'buyer'))
                                             -- of a shop, the furthest any member has read: a mark that has not moved since they joined has read nothing
                                             THEN (SELECT coalesce(max(o.last_seen_seq) FILTER (WHERE o.last_seen_seq > o.marks_from), 0) FROM public.conversation_parties o
                                                    WHERE o.conversation_id = v_conv.id AND o.role <> v_side) END)
         || CASE WHEN v_gate IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('closed', public.message_gate_answer(v_gate) -> 'code') END;
END
$door$;;
CREATE OR REPLACE FUNCTION public.conversation_seen(p_conversation uuid, p_seq bigint)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_party public.conversation_parties%ROWTYPE;
  v_last  bigint;
  v_new   bigint;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 0 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the caller's own party row only: a conversation of other people and one that is not there are one answer
  SELECT p.* INTO v_party
    FROM public.conversation_parties p
   WHERE p.conversation_id = p_conversation AND p.user_id = v_ctx.uid
   FOR UPDATE;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  SELECT c.next_seq - 1 INTO v_last FROM public.conversations c WHERE c.id = p_conversation;
  -- never lowered, never past the last message there is
  v_new := greatest(v_party.last_seen_seq, least(p_seq, v_last));
  IF v_new > v_party.last_seen_seq THEN
    UPDATE public.conversation_parties
       SET last_seen_seq = v_new
     WHERE conversation_id = v_party.conversation_id AND user_id = v_party.user_id;
  ELSIF v_new > 0 AND v_party.marks_from >= v_new AND p_seq >= v_new THEN
    -- cursor-stage3-x2 (contract 9): a shop's member whose mark began here has now read up to it
    UPDATE public.conversation_parties SET marks_from = v_new - 1 WHERE conversation_id = v_party.conversation_id AND user_id = v_party.user_id;
  END IF;
  RETURN jsonb_build_object('ok', true, 'last_seen_seq', v_new);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_seen', 'conversation_mark', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.conversation_archive(p_conversation uuid, p_archived boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_party public.conversation_parties%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_archived IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT p.* INTO v_party
    FROM public.conversation_parties p
   WHERE p.conversation_id = p_conversation AND p.user_id = v_ctx.uid
   FOR UPDATE;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  IF (v_party.archived_at IS NOT NULL) = p_archived THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.conversation_parties
     SET archived_at = CASE WHEN p_archived THEN now() ELSE NULL END
   WHERE conversation_id = v_party.conversation_id AND user_id = v_party.user_id;
  RETURN jsonb_build_object('ok', true, 'archived', p_archived);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_archive', 'conversation_mark', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.conversation_end(p_conversation uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_party public.conversation_parties%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT p.* INTO v_party
    FROM public.conversation_parties p
   WHERE p.conversation_id = p_conversation AND p.user_id = v_ctx.uid
   FOR UPDATE;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- ended by either party is ended for both
  IF EXISTS (SELECT 1 FROM public.conversation_parties o WHERE o.conversation_id = v_party.conversation_id AND o.ended_at IS NOT NULL) THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  UPDATE public.conversation_parties
     SET ended_at = now()
   WHERE conversation_id = v_party.conversation_id AND user_id = v_party.user_id;
  RETURN jsonb_build_object('ok', true, 'ended', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_end', 'conversation_mark', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.conversation_block(p_conversation uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_conv  public.conversations%ROWTYPE;
  v_block uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_ctx.uid
   WHERE c.id = p_conversation;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  INSERT INTO public.conversation_blocks (conversation_id, blocker_id, blocked_id, home_country_code)
  -- a block stands between the two parties: made for a shop, it is the seller's, whichever member made it
  VALUES (v_conv.id, CASE WHEN v_conv.buyer_id = v_ctx.uid THEN v_ctx.uid ELSE v_conv.seller_id END,
          CASE WHEN v_conv.buyer_id = v_ctx.uid THEN v_conv.seller_id ELSE v_conv.buyer_id END, v_conv.country_code)
  ON CONFLICT (conversation_id, blocker_id) WHERE lifted_at IS NULL DO NOTHING
  RETURNING id INTO v_block;
  IF v_block IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  RETURN jsonb_build_object('ok', true, 'blocked', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_block', 'conversation_mark', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.conversation_report(p_conversation uuid, p_seq bigint, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_conv public.conversations%ROWTYPE;
  v_msg  public.messages%ROWTYPE;
  v_case uuid;
  v_job  uuid;
  v_note text;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_report');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 1
     OR p_reason IS NULL OR p_reason NOT IN ('scam', 'harassment', 'spam', 'minor', 'other') THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- cursor-stage3-x1b (DEC-715): the reporter's words go with other alone, 1 to 280 characters of plain text (no control character but
  -- a line's end); staff read them, no judge does
  IF p_note IS NOT NULL THEN
    v_note := regexp_replace(p_note, '^[[:space:]]+|[[:space:]]+$', '', 'g');
    IF p_reason <> 'other' OR char_length(v_note) NOT BETWEEN 1 AND 280
       OR translate(v_note, chr(10) || chr(13), '') ~ '[[:cntrl:]]' THEN
      PERFORM public.door_refuse('badValue', 'note');
    END IF;
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_ctx.uid
   WHERE c.id = p_conversation;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- the other person's own words, delivered: a person's message, never the caller's, an automatic one or one the judge hid
  SELECT m.* INTO v_msg
    FROM public.messages m
   WHERE m.conversation_id = v_conv.id AND m.seq = p_seq AND m.author_kind = 'person' AND m.state = 'delivered'
     -- the other side's message, never the caller's own or their shop's
     AND m.sender_id IS NOT NULL AND (m.sender_id = v_conv.buyer_id) <> (v_ctx.uid = v_conv.buyer_id);
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'seq'); END IF;
  -- the ad's row first, as the store holds it, before the case and the job (the lock order: an ad, then the rows that hang on it)
  PERFORM 1 FROM public.listings l WHERE l.id = v_conv.listing_id FOR KEY SHARE;
  INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, note, state, home_country_code)
  VALUES ('report', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,
          -- DEC-715: a person of the staff looks at a report about a child first, at once; no judge stands before them
          CASE WHEN p_reason = 'minor' THEN 'open' ELSE 'review' END, v_conv.country_code)
  ON CONFLICT (reporter_id, message_id) WHERE kind = 'report' DO NOTHING
  RETURNING id INTO v_case;
  IF v_case IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- the second judge re-reads the message through the pipeline (file 5 lets a reported, delivered message be claimed)
  IF p_reason <> 'minor' THEN
    v_job := public.screening_enqueue('message', v_msg.id);
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_report', 'message_report', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.my_unseen()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx   public.door_ctx;
  v_uid   uuid;
  v_admin bigint;
  v_role  text;
  v_count bigint;
  v_msgs  jsonb := '{}'::jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_admin := public.notice_panel_unseen(v_uid, 'admin');
  -- cursor-stage3-x1b (INC-1693): the unread messages of the conversations each panel's list shows (my_conversations' rule: not
  -- archived, delivered, the other person's, past the caller's seen number), at most 100 as the notices
  FOREACH v_role IN ARRAY ARRAY['buyer', 'seller'] LOOP
    SELECT count(*) INTO v_count FROM (
      SELECT 1 FROM public.conversation_parties p
        JOIN public.conversations c ON c.id = p.conversation_id
        JOIN public.messages m ON m.conversation_id = p.conversation_id AND m.seq > p.last_seen_seq
       WHERE p.user_id = v_uid AND p.role = v_role AND p.archived_at IS NULL
         -- cursor-stage3-x2 (contract 9): the other side's messages, in the seller's conversations the caller may act in now
         AND (v_role = 'buyer' OR c.seller_id IN (SELECT public.acts_for(v_uid)))
         AND m.state = 'delivered' AND (m.sender_id IS NOT DISTINCT FROM c.buyer_id) = (v_role = 'seller') LIMIT 100) u;
    v_msgs := v_msgs || jsonb_build_object(v_role, v_count);
  END LOOP;
  RETURN jsonb_build_object('panels', jsonb_build_object(
    'account', jsonb_build_object('notices', public.notice_panel_unseen(v_uid, 'account'), 'messages', v_msgs -> 'buyer'),
    'selling', jsonb_build_object('notices', public.notice_panel_unseen(v_uid, 'selling'), 'messages', v_msgs -> 'seller'),
    'admin', CASE WHEN v_admin IS NOT NULL THEN jsonb_build_object('notices', v_admin) END));
END
$function$;;
CREATE OR REPLACE FUNCTION public.my_conversations(p_role text, p_archived boolean, p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_uid  uuid;
  v_out  jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_role IS NULL OR p_role NOT IN ('buyer', 'seller') OR p_archived IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- INC-1669: a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT c.id AS conversation, c.buyer_id, c.listing_id, c.last_message_at, p.last_seen_seq, p.archived_at,
           CASE p.role WHEN 'buyer' THEN c.seller_id ELSE c.buyer_id END AS other_id,
           row_number() OVER (ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC) AS rn
      FROM public.conversation_parties p
      JOIN public.conversations c ON c.id = p.conversation_id
     WHERE p.user_id = v_uid
       AND p.role = p_role
       -- cursor-stage3-x2 (contract 9): the caller's own; another's shop is read through shop_conversations
       AND (p_role = 'buyer' OR c.seller_id = v_uid)
       AND ((p_archived AND p.archived_at IS NOT NULL) OR (NOT p_archived AND p.archived_at IS NULL))
       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))
     ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'conversation', g.conversation,
                     'listing', l.public_id,
                     'title', l.title,
                     'other_name', public.seller_public_alias(g.other_id),
                     'last_message_at', g.last_message_at,
                     'unread', (SELECT count(*) FROM public.messages m
                                 WHERE m.conversation_id = g.conversation AND m.state = 'delivered'
                                   AND (m.sender_id IS NOT DISTINCT FROM g.buyer_id) = (p_role = 'seller') AND m.seq > g.last_seen_seq),
                     'archived', g.archived_at IS NOT NULL,
                     -- cursor-stage3-x1b (INC-1693): ended by either party is ended for both
                     'ended', EXISTS (SELECT 1 FROM public.conversation_parties e
                                       WHERE e.conversation_id = g.conversation AND e.ended_at IS NOT NULL)) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g
    JOIN public.listings l ON l.id = g.listing_id;
  RETURN v_out;
END
$door$;;
CREATE OR REPLACE FUNCTION public.listing_question_ask(p_listing text, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_ad      public.listings%ROWTYPE;
  v_country character(2);
  v_id      uuid;
  v_listing uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_listing IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  -- cursor-stage3-x2 (INC-1714): the ad by its public id, as listing_messaging takes it; an id of no ad is an ad that is not there
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  IF v_listing IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- the one gate of person-to-person text, first: the messages pause, the account, the acceptance, the ladder, a block with the seller
  v_gate := public.message_gate(v_ctx.uid, v_listing, NULL);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, v_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  -- held against a delete until the question and its job are written
  SELECT l.* INTO v_ad FROM public.listings l WHERE l.id = v_listing FOR KEY SHARE;
  IF NOT FOUND OR v_ad.status NOT IN ('active', 'reduced') THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_ad.seller_id IN (SELECT public.acts_for(v_ctx.uid)) THEN PERFORM public.door_refuse('ownListing'); END IF;
  v_country := public.listing_place_country(v_ad.id);
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code)
  VALUES (v_ad.id, v_ctx.uid, v_text, v_country)
  RETURNING id INTO v_id;
  PERFORM public.screening_enqueue('question', v_id);
  RETURN jsonb_build_object('ok', true, 'question', v_id, 'state', 'pending');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_ask', 'message_send', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.listing_question_answer(p_question uuid, p_text text, p_public boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_listing uuid;
  v_asker   uuid;
  v_conv    uuid;
  v_seller  uuid;
  v_pub     text;
  v_res     jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_question IS NULL OR p_public IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT q.listing_id, q.asker_id INTO v_listing, v_asker FROM public.listing_questions q WHERE q.id = p_question;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'question'); END IF;
  -- cursor-stage3-x2 (contract 9): whose ad it is comes before what stands between its people: a stranger learns neither
  SELECT l.seller_id INTO v_seller FROM public.listings l WHERE l.id = v_listing;
  IF (v_seller IN (SELECT public.acts_for(v_ctx.uid))) IS NOT TRUE THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- the one gate of person-to-person text, first, as for the question: the seller to the asker (a block either way round refuses), in
  -- the ad's conversation with the asker when one exists
  SELECT c.id INTO v_conv FROM public.conversations c WHERE c.listing_id = v_listing AND c.buyer_id = v_asker
     AND c.seller_id IN (SELECT public.acts_for(v_ctx.uid));
  v_gate := public.message_gate(v_ctx.uid, v_listing, v_conv, v_asker);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, v_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the ad's row before the question's (the ad, then what hangs on it)
  SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_listing FOR KEY SHARE;
  -- cursor-stage3-x2 (contract 9): the seller, or a member who answers for the seller's shop, asked again with the shop held
  PERFORM 1 FROM public.shops s WHERE s.owner_id = v_seller FOR SHARE;
  IF (v_seller IN (SELECT public.acts_for(v_ctx.uid))) IS NOT TRUE THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF p_public THEN
    -- a public answer: a question that passed, not answered yet or its public answer hidden (and no appeal of that open); the answer
    -- waits for the judge, and a pass publishes the pair
    UPDATE public.listing_questions q
       SET answer = v_text, answer_state = 'pending', answer_public = true, answered_at = now(),
           answer_hidden_code = NULL, answer_judged_at = NULL, published_at = NULL,
           answered_by = v_ctx.uid, shop_id = public.seller_shop(v_seller)
     WHERE q.id = p_question AND q.state = 'passed'
       AND (q.answered_at IS NULL OR (q.answer_public AND q.answer_state = 'hidden'
            -- cursor-stage3-x2 (contract 9): a hidden answer is its writer's to write again, and another's once its writer answers no more
            AND (q.answered_by IS NULL OR q.answered_by = v_ctx.uid OR NOT EXISTS (SELECT 1 FROM public.acts_for(q.answered_by) a(id) WHERE a.id = v_seller))))
       AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = 'question' AND a.item_id = q.id AND a.state = 'open');
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    PERFORM public.screening_enqueue('question', p_question);
    RETURN jsonb_build_object('ok', true, 'question', p_question, 'state', 'pending');
  END IF;
  -- ruling 1 (DEC-707): a private answer is a message to the asker in the ad's conversation with them (opened if none exists), judged
  -- as a message; the question keeps no text of it, only that it was answered privately, and gets no job
  UPDATE public.listing_questions q SET answer_public = false, answered_at = now(), answered_by = v_ctx.uid, shop_id = public.seller_shop(v_seller)
   WHERE q.id = p_question AND q.state = 'passed' AND q.answered_at IS NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  v_res := public.message_store(v_ctx.uid, v_pub, NULL, md5(p_question::text || ':answer')::uuid, v_text, 'person', p_question);
  IF (v_res ->> 'ok')::boolean IS NOT TRUE THEN
    IF v_res ->> 'code' = 'rateLimited' THEN
      PERFORM public.door_refuse('rateLimited', v_res ->> 'resets_at');
    END IF;
    PERFORM public.message_gate_refuse(concat_ws(':', v_res ->> 'code', v_res ->> 'resets_at'));
  END IF;
  RETURN jsonb_build_object('ok', true, 'question', p_question, 'conversation', v_res -> 'conversation', 'message', v_res -> 'message',
                            'state', v_res ->> 'state');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_answer', 'message_send', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.my_listing_questions(p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_uid uuid;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT q.id, q.body, q.asker_id, q.created_at, l.public_id, l.title,
           row_number() OVER (ORDER BY q.created_at DESC, q.id DESC) AS rn
      FROM public.listings l
      JOIN public.listing_questions q ON q.listing_id = l.id
     WHERE l.seller_id IN (SELECT public.acts_for(v_uid)) AND l.status IN ('active', 'reduced', 'paused')
       AND q.state = 'passed' AND q.published_at IS NULL
       -- what listing_question_answer takes an answer to: none yet, or a public one hidden with no appeal of it open
       AND (q.answered_at IS NULL
            OR (q.answer_public AND q.answer_state = 'hidden'
                AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a
                                 WHERE a.item_kind = 'question' AND a.item_id = q.id AND a.state = 'open')))
       AND (p_before IS NULL OR q.created_at < p_before OR (q.created_at = p_before AND q.id < p_before_id))
     ORDER BY q.created_at DESC, q.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'question', g.id, 'listing', g.public_id, 'title', g.title, 'text', g.body,
                     'asker_name', public.seller_public_alias(g.asker_id), 'asked_at', g.created_at)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g;
  RETURN v_out;
END
$door$;;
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
    -- contract 3: the seller's away end, while the seller is away and the ad is live
    SELECT t.away_until INTO v_away FROM public.seller_tools t WHERE t.user_id = v_seller AND t.away_until > now();
  END IF;
  IF v_ctx.uid IS NULL THEN
    RETURN jsonb_build_object('open', v_open, 'away_until', v_away);
  END IF;
  RETURN jsonb_build_object('open', v_open, 'away_until', v_away, 'own', coalesce(v_seller IN (SELECT public.acts_for(v_ctx.uid)), false),
                            'conversation', (SELECT c.id FROM public.conversations c WHERE c.listing_id = v_id AND c.buyer_id = v_ctx.uid));
END
$door$;;

-- ------------------------------------------------------------ 7. a shop's inbox and its hand-over
CREATE FUNCTION public.shop_conversations(p_shop uuid, p_filter text DEFAULT 'all', p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_uid uuid;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_uid, p_shop, 'messages');
  IF p_filter IS NULL OR p_filter NOT IN ('unassigned', 'mine', 'all') OR p_limit IS NULL OR p_limit < 1 OR p_limit > 50
     OR (p_before IS NULL) <> (p_before_id IS NULL) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- my_conversations' page and shape; one the caller archived is in all alone
  WITH page AS (
    SELECT c.id AS conversation, c.listing_id, c.last_message_at, c.buyer_id, c.assignee_id, p.last_seen_seq, p.archived_at,
           row_number() OVER (ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC) AS rn
      FROM public.shops s
      JOIN public.conversations c ON c.seller_id = s.owner_id
      JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_uid AND p.role = 'seller'
     WHERE s.id = p_shop
       -- a conversation whose member may answer no more is nobody's
       AND CASE p_filter WHEN 'unassigned' THEN (c.assignee_id IN (SELECT m.user_id FROM public.shop_people m WHERE m.shop_id = p_shop AND public.shop_right(m.user_id, p_shop, 'messages'))) IS NOT TRUE
                                            AND p.archived_at IS NULL
                         WHEN 'mine' THEN c.assignee_id = v_uid AND p.archived_at IS NULL ELSE true END
       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))
     ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'conversation', g.conversation, 'listing', l.public_id, 'title', l.title,
                     'other_name', public.seller_public_alias(g.buyer_id), 'last_message_at', g.last_message_at,
                     'unread', (SELECT count(*) FROM public.messages m
                                 WHERE m.conversation_id = g.conversation AND m.state = 'delivered' AND m.sender_id = g.buyer_id AND m.seq > g.last_seen_seq),
                     'archived', g.archived_at IS NOT NULL,
                     'ended', EXISTS (SELECT 1 FROM public.conversation_parties e WHERE e.conversation_id = g.conversation AND e.ended_at IS NOT NULL),
                     'assignee', CASE WHEN public.shop_right(g.assignee_id, p_shop, 'messages') THEN public.shop_member_name(g.assignee_id) END) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g JOIN public.listings l ON l.id = g.listing_id;
  RETURN v_out;
END
$door$;
COMMENT ON FUNCTION public.shop_conversations(uuid, text, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 9): a shop''s conversations to a member who answers for it: unassigned, the member''s own, or all, each with the first name of who has it.';
REVOKE ALL ON FUNCTION public.shop_conversations(uuid, text, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_conversations(uuid, text, timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.conversation_assign(p_conversation uuid, p_member uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_shop uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT s.id INTO v_shop FROM public.conversations c JOIN public.shops s ON s.owner_id = c.seller_id
   WHERE c.id = p_conversation AND public.conversation_side(c.id, v_ctx.uid) = 'seller';
  IF v_shop IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, v_shop, 'messages');
  IF p_member IS NOT NULL AND NOT public.shop_right(p_member, v_shop, 'messages') THEN PERFORM public.door_refuse('memberNotFound'); END IF;
  IF NOT public.shop_assign(v_shop, p_conversation, p_member, v_ctx.uid) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  RETURN jsonb_build_object('ok', true, 'assignee', public.shop_member_name(p_member));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_assign', 'conversation_mark', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.conversation_assign(uuid, uuid) IS
  'cursor-stage3-x2 (contract 9): hands a shop''s conversation to a member who answers for it, or with none puts it back to nobody.';
REVOKE ALL ON FUNCTION public.conversation_assign(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_assign(uuid, uuid) TO authenticated, service_role;


-- ------------------------------------------------------------ 8. the proof
-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.message_gate(uuid,uuid,uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid,uuid,uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_gate_refuse(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate_refuse(text) TO service_role;
REVOKE ALL ON FUNCTION public.message_store(uuid,text,uuid,uuid,text,text,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid,text,uuid,uuid,text,text,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_notify_received(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_notify_received(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_mail_returned() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_mail_returned() TO service_role;
REVOKE ALL ON FUNCTION public.notice_outbox_pace() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_pace() TO service_role;
REVOKE ALL ON FUNCTION public.message_remind_core(timestamptz,uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_remind_core(timestamptz,uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.message_fallback(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_fallback(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.reply_speed_core(timestamptz,uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_core(timestamptz,uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.standing_apply(uuid,text,text,uuid,text,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_apply(uuid,text,text,uuid,text,timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.screening_apply(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.conversation_messages(uuid,bigint,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid,bigint,integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_seen(uuid,bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_seen(uuid,bigint) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_archive(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_archive(uuid,boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_end(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_end(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_block(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_block(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_report(uuid,bigint,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid,bigint,text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_unseen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_unseen() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_conversations(text,boolean,timestamptz,uuid,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_conversations(text,boolean,timestamptz,uuid,integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_question_ask(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_ask(text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_question_answer(uuid,text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_answer(uuid,text,boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_listing_questions(timestamptz,uuid,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_questions(timestamptz,uuid,integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-8
-- (a) a buyer writes to a shop: every member hears by messages.received_shop, once each, the seller's own event not at all; (b) an agent answers:
-- the message is theirs, for the shop, and the conversation theirs; the buyer reads the shop's name and no member, the owner reads the member's first
-- name; the next message tells that member alone; each has their own marks and count; (c) the buyer's Seen follows a member who read, never one who
-- only joined; (d) hand-over, to nobody, to a stranger; the three filters; (e) a member's block is the seller's; a member cannot report the shop's own
-- words nor open a conversation on its ad; (f) a strike on the member's words is the member's, carries the shop, and tells the owner; (g) a member answers
-- a question, publicly; (h) a removed member reads and writes nothing; a closed shop refuses both sides and reads closed; (i) a seller with no shop hears
-- by the seller's own event as before.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_o      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_n      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_x      uuid := gen_random_uuid();
  v_y      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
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
  v_shop   uuid;
  v_conv   uuid;
  v_mine   uuid;
  v_q      uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f8-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_o, v_m, v_n, v_b, v_x, v_y, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_o, v_m, v_n, v_b, v_x, v_y, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_o, v_m, v_n, v_b, v_x, v_y, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_o, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_o, v_m, v_n, v_b, v_x, v_y, v_s]) u, unnest(ARRAY['shop_change', 'shop_member_try', 'conversation_open', 'message_send', 'conversation_mark', 'message_report']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code WHERE user_id = v_o AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles SET first_name = 'Hanna' WHERE user_id = v_m AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at) VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_shop := (public.shop_open() ->> 'shop')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_msg := public.join_code_make() ->> 'code';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    PERFORM public.shop_member_add(v_shop, v_msg, 'agent');
    -- (a)
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_conv := (public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Is it there?') ->> 'conversation')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM public.message_notify_received(m.id) FROM public.messages m WHERE m.conversation_id = v_conv;
    PERFORM public.message_notify_received(m.id) FROM public.messages m WHERE m.conversation_id = v_conv;
    v_got := (SELECT count(*) || ' ' || count(DISTINCT n.user_id) || ' ' || count(*) FILTER (WHERE n.event = 'messages.received_shop' AND n.facts ->> 'shop' = v_shop::text)
                FROM public.notices n WHERE n.facts ->> 'conversation' = v_conv::text);
    -- the member who joined later has read nothing, and the buyer sees nobody has
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_msg := public.join_code_make() ->> 'code';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    PERFORM public.shop_member_add(v_shop, v_msg, 'agent');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.conversation_messages(v_conv, 0, 50) ->> 'seen_seq');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_got := v_got || ' ' || (public.my_shops() #>> '{rows,0,unread}');
    v_got := v_got || ' ' || (public.my_unseen() #>> '{panels,selling,messages}');
    v_got := v_got || ' ' || jsonb_array_length(public.my_conversations('seller', false, NULL, NULL, 25) -> 'rows');
    IF v_got IS DISTINCT FROM '2 2 2 0 1 1 0' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (a, c): %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_m, NULL, v_conv, gen_random_uuid(), 'Yes it is');
    v_mine := (v_ans ->> 'message')::uuid;
    v_got := (SELECT (m.sender_id = v_m)::text || ' ' || (m.shop_id = v_shop)::text || ' ' || (c.assignee_id = v_m)::text FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = v_mine);
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE id = v_mine AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    PERFORM public.message_notify_received(v_mine);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'messages.received_buying' AND n.user_id = v_b AND n.facts ->> 'conversation' = v_conv::text);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_ans := public.conversation_messages(v_conv, 0, 50);
    v_got := v_got || ' ' || (v_ans #>> '{head,other_name}' = public.seller_public_alias(v_o))::text;
    v_got := v_got || ' ' || (v_ans::text LIKE '%Hanna%')::text;
    v_got := v_got || ' ' || coalesce(v_ans #>> '{messages,1,member}', 'none');
    v_got := v_got || ' ' || (v_ans ->> 'seen_seq');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_ans := public.conversation_messages(v_conv, 0, 50);
    v_got := v_got || ' ' || (v_ans #>> '{messages,1,member}');
    v_got := v_got || ' ' || (v_ans #>> '{messages,1,mine}');
    v_got := v_got || ' ' || (public.my_conversations('seller', false, NULL, NULL, 25) #>> '{rows,0,unread}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I come at five');
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE id = (v_ans ->> 'message')::uuid AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (SELECT string_agg((p = v_m)::text, ',') FROM public.notice_people('messages.received_shop', v_o, v_shop, v_conv) p);
    IF v_got IS DISTINCT FROM 'true true true 1 true false none 2 Hanna false 1 true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (b): %', v_got; END IF;
    -- (d)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := jsonb_array_length(public.shop_conversations(v_shop, 'unassigned') -> 'rows')::text;
    v_got := v_got || ' ' || jsonb_array_length(public.shop_conversations(v_shop, 'mine') -> 'rows');
    v_got := v_got || ' ' || (public.shop_conversations(v_shop, 'all') #>> '{rows,0,assignee}');
    v_got := v_got || ' ' || (public.conversation_assign(v_conv, v_x) ->> 'message');
    v_got := v_got || ' ' || (public.conversation_assign(v_conv, v_m) ->> 'message');
    v_got := v_got || ' ' || (public.conversation_assign(v_conv, v_n) ->> 'ok');
    v_got := v_got || ' ' || jsonb_array_length(public.shop_conversations(v_shop, 'mine') -> 'rows');
    v_got := v_got || ' ' || (public.conversation_assign(v_conv) ->> 'ok');
    v_got := v_got || ' ' || jsonb_array_length(public.shop_conversations(v_shop, 'unassigned') -> 'rows');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.conversation_assign(v_conv, v_m) ->> 'message');
    IF v_got IS DISTINCT FROM '0 0 Hanna memberNotFound nothingChanged true 1 true 1 conversationNotFound' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (d): %', v_got; END IF;
    -- (e)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := (public.conversation_report(v_conv, 2, 'spam') ->> 'message');
    v_got := v_got || ' ' || (public.conversation_archive(v_conv, true) ->> 'ok');
    v_got := v_got || ' ' || (public.conversation_seen(v_conv, 3) ->> 'last_seen_seq');
    v_got := v_got || ' ' || (public.conversation_block(v_conv) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.message_store(v_n, v_pub, NULL, gen_random_uuid(), 'x') ->> 'code');
    v_got := v_got || ' ' || (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    v_got := v_got || ' ' || (public.message_store(v_m, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    v_got := v_got || ' ' || (SELECT (b.blocker_id = v_o)::text || ' ' || public.conversation_unblock_staff(b.id, 'the proof lifts it') FROM public.conversation_blocks b WHERE b.conversation_id = v_conv);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.archived_at IS NOT NULL);
    IF v_got IS DISTINCT FROM 'badValue:seq true 3 true ownListing blocked blocked true lifted 1' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (e): %', v_got; END IF;
    -- (f)
    v_got := public.standing_apply(v_m, 'messaging', 'message', v_mine, 'spam');
    v_got := v_got || ' ' || (SELECT (s.shop_id = v_shop)::text || ' ' || (s.person_id = v_m)::text FROM public.standing_strikes s WHERE s.item_id = v_mine);
    v_got := v_got || ' ' || (SELECT count(*) || ' ' || bool_and(n.user_id = v_o)::text || ' ' || bool_and(n.facts ? 'level')::text FROM public.notices n WHERE n.event = 'shop.strike' AND n.user_id IN (v_o, v_m, v_n));
    IF v_got IS DISTINCT FROM 'warned true true 1 true false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (f): %', v_got; END IF;
    -- (g)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_x::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_x::text)::text, true);
    v_q := (public.listing_question_ask(v_pub, 'Does it run?') ->> 'question')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.listing_questions SET state = 'passed', judged_at = now() WHERE id = v_q AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_x AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_x::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_x::text)::text, true);
    v_got := public.listing_question_answer(v_q, 'It does', true) ->> 'message';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := v_got || ' ' || (public.listing_question_ask(v_pub, 'Is it good?') ->> 'message');
    v_got := v_got || ' ' || jsonb_array_length(public.my_listing_questions(NULL, NULL, 25) -> 'rows');
    v_got := v_got || ' ' || (public.listing_question_answer(v_q, 'It does', true) ->> 'ok');
    v_got := v_got || ' ' || (public.listing_messaging(v_pub) ->> 'own');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT (q.answered_by = v_n)::text || ' ' || (q.shop_id = v_shop)::text FROM public.listing_questions q WHERE q.id = v_q);
    IF v_got IS DISTINCT FROM 'notYourListing ownListing 1 true true true true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (g): %', v_got; END IF;
    -- a hidden answer is its writer's to write again, and another member's once its writer may answer no more
    UPDATE public.listing_questions SET answer_state = 'hidden', answer_hidden_code = 'spam', answer_judged_at = now() WHERE id = v_q AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_x AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_got := public.listing_question_answer(v_q, 'It does indeed', true) ->> 'message';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := v_got || ' ' || (public.listing_question_answer(v_q, 'It runs', true) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.listing_questions SET answer_state = 'hidden', answer_hidden_code = 'spam', answer_judged_at = now() WHERE id = v_q AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_x AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles SET account_status = 'deactivated' WHERE user_id = v_n AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_n AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_got := v_got || ' ' || (public.listing_question_answer(v_q, 'It does indeed', true) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.profiles SET account_status = 'active' WHERE user_id = v_n AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_n AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (SELECT (q.answered_by = v_m)::text FROM public.listing_questions q WHERE q.id = v_q);
    IF v_got IS DISTINCT FROM 'nothingChanged true true true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (g, hidden): %', v_got; END IF;
    -- the first to reply takes it and the next does not; one whose member may answer no more is nobody's, and the next to reply takes it
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (public.message_store(v_m, NULL, v_conv, gen_random_uuid(), 'I have it here') ->> 'ok');
    v_got := v_got || ' ' || (public.message_store(v_n, NULL, v_conv, gen_random_uuid(), 'So do I') ->> 'ok');
    v_got := v_got || ' ' || (SELECT (c.assignee_id = v_m)::text FROM public.conversations c WHERE c.id = v_conv);
    UPDATE public.profiles SET account_status = 'deactivated' WHERE user_id = v_m AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    UPDATE public.conversation_parties SET archived_at = NULL WHERE conversation_id = v_conv AND user_id = v_n;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := v_got || ' ' || jsonb_array_length(public.shop_conversations(v_shop, 'unassigned') -> 'rows');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_store(v_n, NULL, v_conv, gen_random_uuid(), 'Still here');
    v_got := v_got || ' ' || (SELECT (c.assignee_id = v_n)::text FROM public.conversations c WHERE c.id = v_conv);
    UPDATE public.profiles SET account_status = 'active' WHERE user_id = v_m AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    -- a member the buyer blocked as a person does not write to them for the shop; another member does
    INSERT INTO public.conversation_blocks (conversation_id, blocker_id, blocked_id, home_country_code) VALUES (v_conv, v_b, v_m, v_code);
    v_got := v_got || ' ' || (public.message_store(v_m, NULL, v_conv, gen_random_uuid(), 'Hello') ->> 'code');
    v_got := v_got || ' ' || (public.message_store(v_n, NULL, v_conv, gen_random_uuid(), 'Hello') ->> 'ok');
    DELETE FROM public.conversation_blocks WHERE conversation_id = v_conv AND blocked_id = v_m;
    IF v_got IS DISTINCT FROM 'true true true 1 true blocked true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (b, e): %', v_got; END IF;
    -- (j) another shop's owner is a stranger here, a shop's role opens no staff door, and a staff permission opens no shop
    UPDATE public.profiles SET home_country_code = v_code WHERE user_id = v_y AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_y AND u.email LIKE 'e2e-mig-%');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sup', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-sup' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'), ('conversations', 'view'), ('conversations', 'read'), ('conversations', 'act'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-sup';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_q := (public.case_open('help', 'A question', 'How do I renew?', gen_random_uuid()) ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_y::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_y::text)::text, true);
    v_got := (public.shop_open() ->> 'ok');
    FOR v_state IN SELECT unnest(ARRAY['v_y', 'v_s']) LOOP
      PERFORM set_config('request.jwt.claims', json_build_object('sub', CASE v_state WHEN 'v_y' THEN v_y ELSE v_s END::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
      v_got := v_got || ' ' || (public.conversation_seen(v_conv, 1) ->> 'message');
      v_got := v_got || ' ' || (public.conversation_assign(v_conv, NULL) ->> 'message');
      v_got := v_got || ' ' || (public.shop_member_remove(v_shop, v_m) ->> 'message');
      v_got := v_got || ' ' || (public.message_store(CASE v_state WHEN 'v_y' THEN v_y ELSE v_s END, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
      BEGIN
        PERFORM public.conversation_messages(v_conv, 0, 50);
        v_got := v_got || ' read';
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
      END;
      BEGIN
        PERFORM public.shop_conversations(v_shop, 'all');
        v_got := v_got || ' read';
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
      END;
    END LOOP;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_take(v_q) ->> 'message');
    v_got := v_got || ' ' || (public.admin_case_reply(v_q, 'x', gen_random_uuid()) ->> 'message');
    IF v_got IS DISTINCT FROM 'true' || repeat(' conversationNotFound conversationNotFound shopNotFound conversationNotFound conversationNotFound shopNotFound', 2) || ' permissionDenied permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (j): %', v_got;
    END IF;
    -- a member whose mark began at the last message reads it: the buyer sees that somebody has
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.conversation_parties SET last_seen_seq = 3, marks_from = 3 WHERE conversation_id = v_conv AND role = 'seller' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := public.conversation_messages(v_conv, 0, 50) ->> 'seen_seq';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    PERFORM public.conversation_seen(v_conv, 3);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.conversation_messages(v_conv, 0, 50) ->> 'seen_seq');
    IF v_got IS DISTINCT FROM '0 3' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (c): seen went %', v_got; END IF;
    -- (h)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    PERFORM public.shop_member_remove(v_shop, v_n);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    BEGIN
      PERFORM public.conversation_messages(v_conv, 0, 50);
      v_got := 'read';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    v_got := v_got || ' ' || (public.conversation_seen(v_conv, 9) ->> 'message');
    v_got := v_got || ' ' || (public.my_unseen() #>> '{panels,selling,messages}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.message_store(v_n, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    PERFORM public.shop_state_set(v_shop, false);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    v_got := v_got || ' ' || (public.message_store(v_x, v_pub, NULL, gen_random_uuid(), 'x') ->> 'code');
    v_got := v_got || ' ' || (public.message_store(v_o, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    v_got := v_got || ' ' || (public.message_store(v_m, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_ans := public.conversation_messages(v_conv, 0, 50);
    v_got := v_got || ' ' || (v_ans ->> 'open');
    v_got := v_got || ' ' || (v_ans ->> 'closed');
    v_got := v_got || ' ' || (public.listing_messaging(v_pub) ->> 'open');
    IF v_got IS DISTINCT FROM 'conversationNotFound conversationNotFound 0 conversationNotFound shopClosed shopClosed shopClosed conversationNotFound false shopClosed false' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (h): %', v_got;
    END IF;
    -- (i)
    PERFORM set_config('request.jwt.claims', '{}', true);
    DELETE FROM public.shops WHERE id = v_shop AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    v_ans := public.message_store(v_x, v_pub, NULL, gen_random_uuid(), 'And now?');
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE id = (v_ans ->> 'message')::uuid AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_x AND u.email LIKE 'e2e-mig-%');
    PERFORM public.message_notify_received((v_ans ->> 'message')::uuid);
    v_got := (SELECT count(*) || ' ' || bool_and(n.event = 'messages.received_selling' AND n.user_id = v_o AND NOT n.facts ? 'shop')::text FROM public.notices n WHERE n.facts ->> 'conversation' = v_ans ->> 'conversation');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.conversation_parties p WHERE p.conversation_id = (v_ans ->> 'conversation')::uuid);
    IF v_got IS DISTINCT FROM '1 true 2' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof (i): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-8-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-8-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f8-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 8 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-8
INSERT INTO public.migration_marks (version) VALUES ('20261224020700') ON CONFLICT DO NOTHING;
