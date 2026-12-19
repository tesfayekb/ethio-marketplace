-- e2e-areas: messages
-- cursor-stage3-x1 file 3 of 5: block, end, report (brief docs/governance/briefs/cursor-stage3-x1.md, contract 4; DEC-682, Decision 2).
--   1. conversation_blocks (new): a block between two people, made in a conversation by one of its parties; live until staff lift it
--      (lifted_at). conversation_parties.ended_at (new column): the party that ended the conversation, on that party's own row (as the
--      seen mark and the archive time); the conversation is closed for both while either row carries it. rate_dials: message_report, 10 a day.
--   2. message_gate, DROP and CREATE with a trailing p_conversation and p_other (DEFAULT NULL): a named conversation is this ad's and the
--      sender's (badValue otherwise), an ended one answers conversationEnded, and a live block between the sender and the other person (the
--      conversation's other party; for a first message p_other, the asker a seller answers privately (ruling 1), or else the ad's seller),
--      either way round, answers blocked. Every other step is the old one. message_gate_answer (new, service-only): the gate's answer as the
--      store's refusal, {ok false, code} with a limit's end cut off into resets_at, the form the send route reads (ruling 1).
--      message_store, whole: both gate calls name the conversation (NULL for a first message) and answer through message_gate_answer.
--      conversation_messages, whole: open is the gate's
--      answer for the conversation; blocked_by_me is the blocker's own mark (the blocked person reads a closed conversation, never "blocked").
--   3. conversation_block, conversation_end (new doors, owner, rate-gated conversation_mark): a party blocks the other person, or ends the
--      conversation for both without a penalty; the same again is nothingChanged. The blocked person keeps the conversation, readable and
--      closed, with Report.
--   4. conversation_report (new door, owner, rate-gated message_report): a party reports the other person's delivered message by its number
--      with a reason from the list (spam, scam, harassment, offensive, other): a case for the second judge (staff_cases, kind report, state
--      review) and the message's screening job, written together; the same message again is nothingChanged; a refused report writes nothing.
--      message_report_settle (new, service-only; src/server/messages/report-review.ts calls it): with p_staff the report becomes a case for
--      staff (the judge late or refusing); otherwise, once the message's job has ended, the case closes as confirmed (the message hidden) or
--      cleared, and the reporter is told (messages.report_closed). conversation_unblock_staff (new, service-only; bundle 2's desk calls it):
--      lifts a block and logs its reason (log_audit).
-- A reported message's re-read through the pipeline (the claim and apply of a delivered message with a case in review, by the second judge)
-- is file 5's, where those functions are redeclared for the question kind.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 2 (the mark 20261219170100); its own mark is
-- the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261219170100') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3: the mark 20261219170100 of file 2 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219170200') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3: a mark at or past 20261219170200 is already recorded';
  END IF;
  IF to_regclass('public.conversation_blocks') IS NOT NULL
     OR EXISTS (SELECT 1 FROM information_schema.columns c
                 WHERE c.table_schema = 'public' AND c.table_name = 'conversation_parties' AND c.column_name = 'ended_at')
     OR EXISTS (SELECT 1 FROM public.rate_dials d WHERE d.action = 'message_report')
     OR to_regprocedure('public.message_gate(uuid,uuid,uuid,uuid)') IS NOT NULL
     OR to_regprocedure('public.message_gate_answer(text)') IS NOT NULL
     OR to_regprocedure('public.conversation_block(uuid)') IS NOT NULL
     OR to_regprocedure('public.conversation_end(uuid)') IS NOT NULL
     OR to_regprocedure('public.conversation_report(uuid,bigint,text)') IS NOT NULL
     OR to_regprocedure('public.message_report_settle(uuid,boolean)') IS NOT NULL
     OR to_regprocedure('public.conversation_unblock_staff(uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3: an object of this file already exists';
  END IF;
  IF to_regclass('public.staff_cases') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3: the cases table of file 2 is missing';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid)'::regprocedure)
       IS DISTINCT FROM '9e331797c9cce640fb7a88ba8eedf995'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text)'::regprocedure)
       IS DISTINCT FROM '30aa50fae1f5f42b245ef9a0f978dad8'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure)
       IS DISTINCT FROM '479925472c8862729ad53d1ef07f3b03' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the block, the end, the report's dial
CREATE TABLE public.conversation_blocks (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id   uuid        NOT NULL REFERENCES public.conversations (id) ON DELETE CASCADE,
  blocker_id        uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  blocked_id        uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  lifted_at         timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT conversation_blocks_two_people CHECK (blocker_id <> blocked_id)
);
COMMENT ON TABLE public.conversation_blocks IS
  'Cursor stage 3 x1 (contract 4, DEC-682): a block between two people, made in a conversation by one of its parties; it refuses either''s new message at message_gate until staff lift it (lifted_at, conversation_unblock_staff). Service-only; written only by conversation_block and conversation_unblock_staff.';
CREATE UNIQUE INDEX conversation_blocks_live_idx ON public.conversation_blocks (conversation_id, blocker_id) WHERE lifted_at IS NULL;
CREATE INDEX conversation_blocks_conversation_idx ON public.conversation_blocks (conversation_id);
CREATE INDEX conversation_blocks_blocker_idx ON public.conversation_blocks (blocker_id, blocked_id);
CREATE INDEX conversation_blocks_blocked_idx ON public.conversation_blocks (blocked_id, blocker_id);

REVOKE ALL ON public.conversation_blocks FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.conversation_blocks TO service_role;
ALTER TABLE public.conversation_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "conversation_blocks_deny_select" ON public.conversation_blocks FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "conversation_blocks_deny_insert" ON public.conversation_blocks FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "conversation_blocks_deny_update" ON public.conversation_blocks FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "conversation_blocks_deny_delete" ON public.conversation_blocks FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER update_conversation_blocks_updated_at
  BEFORE UPDATE ON public.conversation_blocks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.conversation_parties ADD COLUMN ended_at timestamptz NULL;
COMMENT ON COLUMN public.conversation_parties.ended_at IS
  'Cursor stage 3 x1 (contract 4): when this party ended the conversation (conversation_end, the caller''s own row); the conversation is closed for both while either party''s row carries it, without a penalty.';

INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('message_report', 10, 86400);

-- ------------------------------------------------------------ 2. the gate, the store, the reader
DROP FUNCTION public.message_gate(uuid, uuid);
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
  IF public.seller_public_alias(p_sender) IS NULL THEN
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
     WHERE c.id = p_conversation AND c.listing_id = p_listing AND p_sender IN (c.buyer_id, c.seller_id);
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
                AND ((b.blocker_id = p_sender AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id = p_sender))) THEN
    RETURN 'blocked';
  END IF;
  -- 5. the ad's market has messaging off (a market with no row has it off)
  IF NOT coalesce((SELECT m.messaging_open FROM public.markets m WHERE m.country_code = v_country), false) THEN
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
$gate$;
COMMENT ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) IS
  'Cursor stage 3 b1, b2, x1: who may write now, the one gate: a deactivated, frozen or unaccepted sender, one with no public name, an ad gone, a conversation not the sender''s or ended, a block between the two people, a closed market, the messages pause, or a messaging limit (messagingLimited:<its end>) refuses with its code; NULL lets the message in. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) TO service_role;

CREATE FUNCTION public.message_gate_answer(p_gate text)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $answer$
  -- the code is the part before the first colon, as splitRefusal cuts a door's code:detail; what follows (a limit's end) is resets_at,
  -- the key the send route already reads beside a spent dial's code
  SELECT CASE WHEN strpos(p_gate, ':') = 0 THEN jsonb_build_object('ok', false, 'code', p_gate)
              ELSE jsonb_build_object('ok', false, 'code', split_part(p_gate, ':', 1), 'resets_at', substr(p_gate, strpos(p_gate, ':') + 1))
         END
$answer$;
COMMENT ON FUNCTION public.message_gate_answer(text) IS
  'Cursor stage 3 x1 (ruling 1): message_gate''s answer as message_store''s refusal: {ok false, code}, a code:detail cut at its first colon into the bare code and resets_at (a messaging limit''s end), the form src/server/messages/send.ts reads. Reads nothing. Service role only.';
REVOKE ALL ON FUNCTION public.message_gate_answer(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate_answer(text) TO service_role;

CREATE OR REPLACE FUNCTION public.message_store(
  p_sender uuid, p_listing_public_id text, p_conversation uuid, p_client_id uuid, p_body text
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
BEGIN
  -- 1. the shape of the call: exactly one way in, a client id, a body of 1 to the working limit once trimmed
  IF p_sender IS NULL OR p_client_id IS NULL OR p_body IS NULL
     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL) THEN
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
    IF NOT FOUND THEN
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
    IF v_ad.seller_id = p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'ownListing');
    END IF;
    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = p_sender;
    v_have := FOUND;
    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id);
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

  -- 3. the send dial: every call that gets this far is a send, a retry too
  v_dial := public.rate_gate_for(p_sender, 'message_send');
  IF NOT (v_dial ->> 'allowed')::boolean THEN
    RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
  END IF;

  -- 4. a new conversation and its two party rows (written only now, after both dials have answered)
  IF NOT v_have THEN
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code)
    VALUES (v_ad.id, p_sender, v_ad.seller_id, v_country)
    ON CONFLICT (listing_id, buyer_id) DO NOTHING
    RETURNING * INTO v_conv;
    IF NOT FOUND THEN
      -- a first send of the same buyer made it a moment ago
      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = p_sender;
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

  v_seq := v_conv.next_seq;
  INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code)
  VALUES (v_conv.id, v_seq, p_sender, v_body, p_client_id, v_conv.country_code)
  RETURNING * INTO v_msg;
  UPDATE public.conversations
     SET next_seq = v_seq + 1, last_message_at = v_msg.created_at
   WHERE id = v_conv.id;
  UPDATE public.conversation_parties
     SET last_seen_seq = v_seq, archived_at = NULL
   WHERE conversation_id = v_conv.id AND user_id = p_sender;
  -- cursor-stage3-b2 (contract 3, premise (4)): the message's one job, written in the store's own transaction under the conversation's
  -- row lock; a retry under the same client id answers above and writes no second one
  v_job := public.screening_enqueue('message', v_msg.id);
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false, 'job', v_job);
END
$store$;
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.conversation_messages(p_conversation uuid, p_after_seq bigint, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx := public.door_context('reader');
  v_uid   uuid := v_ctx.uid;
  v_conv  public.conversations%ROWTYPE;
  v_items jsonb;
BEGIN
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
             END AS item
        FROM public.messages m
       WHERE m.conversation_id = v_conv.id
         AND m.seq > coalesce(p_after_seq, 0)
         -- INC-1670: the other person's hidden message only when it was delivered before it was hidden
         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = 'delivered' OR (m.state = 'hidden' AND m.delivered_at IS NOT NULL))
       ORDER BY m.seq
       LIMIT p_limit
    ) t;
  -- cursor-stage3-x1 (DEC-682): open is the gate's answer for this conversation; blocked_by_me is the blocker's own mark, so the
  -- blocked person reads a closed conversation as any other, never "blocked"
  RETURN jsonb_build_object('messages', v_items, 'open', public.message_gate(v_uid, v_conv.listing_id, v_conv.id) IS NULL,
                            'blocked_by_me', EXISTS (
                              SELECT 1 FROM public.conversation_blocks b
                               WHERE b.blocker_id = v_uid AND b.lifted_at IS NULL
                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END));
END
$door$;
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. block and end
CREATE FUNCTION public.conversation_block(p_conversation uuid)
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
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  INSERT INTO public.conversation_blocks (conversation_id, blocker_id, blocked_id, home_country_code)
  VALUES (v_conv.id, v_ctx.uid, CASE WHEN v_conv.buyer_id = v_ctx.uid THEN v_conv.seller_id ELSE v_conv.buyer_id END, v_conv.country_code)
  ON CONFLICT (conversation_id, blocker_id) WHERE lifted_at IS NULL DO NOTHING
  RETURNING id INTO v_block;
  IF v_block IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  RETURN jsonb_build_object('ok', true, 'blocked', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_block', 'conversation_mark', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.conversation_block(uuid) IS
  'Cursor stage 3 x1 (contract 4, DEC-682): a party blocks the other person of a conversation: neither may write to the other at message_gate until staff lift it; the blocked person keeps the conversation, readable and closed, with Report. The same block again is nothingChanged. Rate-gated conversation_mark.';
REVOKE ALL ON FUNCTION public.conversation_block(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_block(uuid) TO authenticated, service_role;

CREATE FUNCTION public.conversation_end(p_conversation uuid)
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
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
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
$door$;
COMMENT ON FUNCTION public.conversation_end(uuid) IS
  'Cursor stage 3 x1 (contract 4, DEC-682): a party ends a conversation for both, without a penalty: message_gate answers conversationEnded to either from then; both keep it to read. Ending it again is nothingChanged. Rate-gated conversation_mark.';
REVOKE ALL ON FUNCTION public.conversation_end(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_end(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. the report, its settling, the staff's unblock
CREATE FUNCTION public.conversation_report(p_conversation uuid, p_seq bigint, p_reason text)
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
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_report');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 1
     OR p_reason IS NULL OR p_reason NOT IN ('spam', 'scam', 'harassment', 'offensive', 'other') THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_ctx.uid
   WHERE c.id = p_conversation;
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- the other person's own words, delivered: a person's message, never the caller's, an automatic one or one the judge hid
  SELECT m.* INTO v_msg
    FROM public.messages m
   WHERE m.conversation_id = v_conv.id AND m.seq = p_seq AND m.author_kind = 'person' AND m.state = 'delivered'
     AND m.sender_id IS NOT NULL AND m.sender_id <> v_ctx.uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'seq'); END IF;
  -- the ad's row first, as the store holds it, before the case and the job (the lock order: an ad, then the rows that hang on it)
  PERFORM 1 FROM public.listings l WHERE l.id = v_conv.listing_id FOR KEY SHARE;
  INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, state, home_country_code)
  VALUES ('report', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, 'review', v_conv.country_code)
  ON CONFLICT (reporter_id, message_id) WHERE kind = 'report' DO NOTHING
  RETURNING id INTO v_case;
  IF v_case IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- the second judge re-reads the message through the pipeline (file 5 lets a reported, delivered message be claimed)
  v_job := public.screening_enqueue('message', v_msg.id);
  RETURN jsonb_build_object('ok', true, 'case', v_case);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_report', 'message_report', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.conversation_report(uuid, bigint, text) IS
  'Cursor stage 3 x1 (contract 4, DEC-682): a party reports the other person''s delivered message by its number, with a reason from the list: a case for the second judge (staff_cases, kind report, state review) and the message''s screening job, written together; the same message again is nothingChanged; a refused report writes nothing. A block does not stop a report. Rate-gated message_report.';
REVOKE ALL ON FUNCTION public.conversation_report(uuid, bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid, bigint, text) TO authenticated, service_role;

CREATE FUNCTION public.message_report_settle(p_case uuid, p_staff boolean)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $settle$
DECLARE
  v_case    public.staff_cases%ROWTYPE;
  v_state   text;
  v_outcome text;
BEGIN
  IF p_case IS NULL OR p_staff IS NULL THEN
    RETURN 'badValue';
  END IF;
  SELECT sc.* INTO v_case FROM public.staff_cases sc WHERE sc.id = p_case AND sc.kind = 'report' FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'badValue';
  END IF;
  IF v_case.state <> 'review' THEN
    RETURN 'unchanged';
  END IF;
  -- the judge late or refusing: the report becomes a case for staff, the reporter told when staff close it (bundle 2)
  IF p_staff THEN
    UPDATE public.staff_cases SET state = 'open' WHERE id = v_case.id;
    RETURN 'staff';
  END IF;
  -- the re-read must have ended: no job of the message still waits or runs
  IF EXISTS (SELECT 1 FROM public.screening_jobs j
              WHERE j.item_kind = 'message' AND j.item_id = v_case.message_id AND j.state IN ('queued', 'claimed')) THEN
    RETURN 'pending';
  END IF;
  SELECT m.state INTO v_state FROM public.messages m WHERE m.id = v_case.message_id;
  v_outcome := CASE WHEN v_state = 'hidden' THEN 'confirmed' ELSE 'cleared' END;
  UPDATE public.staff_cases SET state = 'closed', outcome = v_outcome, closed_at = now() WHERE id = v_case.id;
  IF v_case.reporter_id IS NOT NULL THEN
    PERFORM public.notify_emit('messages.report_closed', v_case.reporter_id, NULL, 'report:' || v_case.id::text,
                               jsonb_build_object('case', v_case.id::text, 'decision', v_outcome));
  END IF;
  RETURN v_outcome;
END
$settle$;
COMMENT ON FUNCTION public.message_report_settle(uuid, boolean) IS
  'Cursor stage 3 x1 (contract 4): a report in review settled by src/server/messages/report-review.ts: with p_staff a case for staff (staff); otherwise, once the message''s job has ended (pending before), closed as confirmed (the message hidden) or cleared, the reporter told messages.report_closed. unchanged for a case no longer in review. Service role only.';
REVOKE ALL ON FUNCTION public.message_report_settle(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_report_settle(uuid, boolean) TO service_role;

CREATE FUNCTION public.conversation_unblock_staff(p_block uuid, p_reason text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $unblock$
DECLARE
  v_block public.conversation_blocks%ROWTYPE;
BEGIN
  IF p_block IS NULL OR p_reason IS NULL OR char_length(btrim(p_reason)) NOT BETWEEN 1 AND 500 THEN
    RETURN 'badValue';
  END IF;
  UPDATE public.conversation_blocks SET lifted_at = now() WHERE id = p_block AND lifted_at IS NULL
  RETURNING * INTO v_block;
  IF NOT FOUND THEN
    RETURN 'unchanged';
  END IF;
  PERFORM public.log_audit('conversation.unblock', 'conversation_block', v_block.id::text,
                           jsonb_build_object('reason', btrim(p_reason), 'conversation', v_block.conversation_id));
  RETURN 'lifted';
END
$unblock$;
COMMENT ON FUNCTION public.conversation_unblock_staff(uuid, text) IS
  'Cursor stage 3 x1 (contract 4): staff lift a block (bundle 2''s desk calls it through the service role): lifted, with the reason in the audit log; unchanged for a block already lifted or not there; badValue without a reason of 1 to 500 characters. Service role only.';
REVOKE ALL ON FUNCTION public.conversation_unblock_staff(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.conversation_unblock_staff(uuid, text) TO service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'f61a742d624b1f445f5b442a06a1485c' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: the live body of public.message_gate is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- 4a. cursor-stage3-x1 (DEC-682): the conversation, when one is named, is this ad''s and the sender''s, and no person ended it;' || chr(10) || '  -- the other person is its other party, or for a first message p_other (the asker a seller answers privately, ruling 1) or else' || chr(10) || '  -- the ad''s seller; a block between the two, either way round, refuses either''s new message' || chr(10) || '  IF p_conversation IS NOT NULL THEN' || chr(10) || '    SELECT CASE WHEN c.buyer_id = p_sender THEN c.seller_id ELSE c.buyer_id END INTO v_other' || chr(10) || '      FROM public.conversations c' || chr(10) || '     WHERE c.id = p_conversation AND c.listing_id = p_listing AND p_sender IN (c.buyer_id, c.seller_id);' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      RETURN ''badValue'';' || chr(10) || '    END IF;' || chr(10) || '    SELECT max(p.ended_at) INTO v_closed FROM public.conversation_parties p WHERE p.conversation_id = p_conversation;' || chr(10) || '    IF v_closed IS NOT NULL THEN' || chr(10) || '      RETURN ''conversationEnded'';' || chr(10) || '    END IF;' || chr(10) || '  ELSE' || chr(10) || '    v_other := coalesce(p_other, v_seller);' || chr(10) || '  END IF;' || chr(10) || '  IF EXISTS (SELECT 1 FROM public.conversation_blocks b' || chr(10) || '              WHERE b.lifted_at IS NULL' || chr(10) || '                AND ((b.blocker_id = p_sender AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id = p_sender))) THEN' || chr(10) || '    RETURN ''blocked'';' || chr(10) || '  END IF;' || chr(10) || '  -- 5. the ad''s market has messaging off', ''))) <> length('  -- 4a. cursor-stage3-x1 (DEC-682): the conversation, when one is named, is this ad''s and the sender''s, and no person ended it;' || chr(10) || '  -- the other person is its other party, or for a first message p_other (the asker a seller answers privately, ruling 1) or else' || chr(10) || '  -- the ad''s seller; a block between the two, either way round, refuses either''s new message' || chr(10) || '  IF p_conversation IS NOT NULL THEN' || chr(10) || '    SELECT CASE WHEN c.buyer_id = p_sender THEN c.seller_id ELSE c.buyer_id END INTO v_other' || chr(10) || '      FROM public.conversations c' || chr(10) || '     WHERE c.id = p_conversation AND c.listing_id = p_listing AND p_sender IN (c.buyer_id, c.seller_id);' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      RETURN ''badValue'';' || chr(10) || '    END IF;' || chr(10) || '    SELECT max(p.ended_at) INTO v_closed FROM public.conversation_parties p WHERE p.conversation_id = p_conversation;' || chr(10) || '    IF v_closed IS NOT NULL THEN' || chr(10) || '      RETURN ''conversationEnded'';' || chr(10) || '    END IF;' || chr(10) || '  ELSE' || chr(10) || '    v_other := coalesce(p_other, v_seller);' || chr(10) || '  END IF;' || chr(10) || '  IF EXISTS (SELECT 1 FROM public.conversation_blocks b' || chr(10) || '              WHERE b.lifted_at IS NULL' || chr(10) || '                AND ((b.blocker_id = p_sender AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id = p_sender))) THEN' || chr(10) || '    RETURN ''blocked'';' || chr(10) || '  END IF;' || chr(10) || '  -- 5. the ad''s market has messaging off') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: change 3 of public.message_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- 4a. cursor-stage3-x1 (DEC-682): the conversation, when one is named, is this ad''s and the sender''s, and no person ended it;' || chr(10) || '  -- the other person is its other party, or for a first message p_other (the asker a seller answers privately, ruling 1) or else' || chr(10) || '  -- the ad''s seller; a block between the two, either way round, refuses either''s new message' || chr(10) || '  IF p_conversation IS NOT NULL THEN' || chr(10) || '    SELECT CASE WHEN c.buyer_id = p_sender THEN c.seller_id ELSE c.buyer_id END INTO v_other' || chr(10) || '      FROM public.conversations c' || chr(10) || '     WHERE c.id = p_conversation AND c.listing_id = p_listing AND p_sender IN (c.buyer_id, c.seller_id);' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      RETURN ''badValue'';' || chr(10) || '    END IF;' || chr(10) || '    SELECT max(p.ended_at) INTO v_closed FROM public.conversation_parties p WHERE p.conversation_id = p_conversation;' || chr(10) || '    IF v_closed IS NOT NULL THEN' || chr(10) || '      RETURN ''conversationEnded'';' || chr(10) || '    END IF;' || chr(10) || '  ELSE' || chr(10) || '    v_other := coalesce(p_other, v_seller);' || chr(10) || '  END IF;' || chr(10) || '  IF EXISTS (SELECT 1 FROM public.conversation_blocks b' || chr(10) || '              WHERE b.lifted_at IS NULL' || chr(10) || '                AND ((b.blocker_id = p_sender AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id = p_sender))) THEN' || chr(10) || '    RETURN ''blocked'';' || chr(10) || '  END IF;' || chr(10) || '  -- 5. the ad''s market has messaging off', '  -- 5. the ad''s market has messaging off');
  IF (length(v_src) - length(replace(v_src, '  SELECT l.status, l.sold_at, l.expires_at, l.seller_id INTO v_status, v_sold_at, v_expires, v_seller' || chr(10) || '', ''))) <> length('  SELECT l.status, l.sold_at, l.expires_at, l.seller_id INTO v_status, v_sold_at, v_expires, v_seller' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: change 2 of public.message_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  SELECT l.status, l.sold_at, l.expires_at, l.seller_id INTO v_status, v_sold_at, v_expires, v_seller' || chr(10) || '', '  SELECT l.status, l.sold_at, l.expires_at INTO v_status, v_sold_at, v_expires' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_limit   text;' || chr(10) || '  v_seller  uuid;' || chr(10) || '  v_other   uuid;' || chr(10) || '  v_closed  timestamptz;' || chr(10) || 'BEGIN', ''))) <> length('  v_limit   text;' || chr(10) || '  v_seller  uuid;' || chr(10) || '  v_other   uuid;' || chr(10) || '  v_closed  timestamptz;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: change 1 of public.message_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_limit   text;' || chr(10) || '  v_seller  uuid;' || chr(10) || '  v_other   uuid;' || chr(10) || '  v_closed  timestamptz;' || chr(10) || 'BEGIN', '  v_limit   text;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '9e331797c9cce640fb7a88ba8eedf995' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: public.message_gate differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '10e21a685007bcf72fd6c7844e264df8' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: the live body of public.message_store is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN public.message_gate_answer(v_gate);' || chr(10) || '    END IF;', ''))) <> length('    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN public.message_gate_answer(v_gate);' || chr(10) || '    END IF;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: change 2 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN public.message_gate_answer(v_gate);' || chr(10) || '    END IF;', '    v_gate := public.message_gate(p_sender, v_ad.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', v_gate);' || chr(10) || '    END IF;');
  IF (length(v_src) - length(replace(v_src, '    -- cursor-stage3-x1 (ruling 1): the gate''s answer in the route''s form, a limit''s end in resets_at' || chr(10) || '    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN public.message_gate_answer(v_gate);' || chr(10) || '    END IF;', ''))) <> length('    -- cursor-stage3-x1 (ruling 1): the gate''s answer in the route''s form, a limit''s end in resets_at' || chr(10) || '    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN public.message_gate_answer(v_gate);' || chr(10) || '    END IF;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: change 1 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- cursor-stage3-x1 (ruling 1): the gate''s answer in the route''s form, a limit''s end in resets_at' || chr(10) || '    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN public.message_gate_answer(v_gate);' || chr(10) || '    END IF;', '    v_gate := public.message_gate(p_sender, v_conv.listing_id);' || chr(10) || '    IF v_gate IS NOT NULL THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', v_gate);' || chr(10) || '    END IF;');
  IF md5(v_src) IS DISTINCT FROM '30aa50fae1f5f42b245ef9a0f978dad8' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: public.message_store differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '77bbd9b6de4d99015deb3093143308cc' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: the live body of public.conversation_messages is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark, so the' || chr(10) || '  -- blocked person reads a closed conversation as any other, never "blocked"' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', public.message_gate(v_uid, v_conv.listing_id, v_conv.id) IS NULL,' || chr(10) || '                            ''blocked_by_me'', EXISTS (' || chr(10) || '                              SELECT 1 FROM public.conversation_blocks b' || chr(10) || '                               WHERE b.blocker_id = v_uid AND b.lifted_at IS NULL' || chr(10) || '                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END));', ''))) <> length('  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark, so the' || chr(10) || '  -- blocked person reads a closed conversation as any other, never "blocked"' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', public.message_gate(v_uid, v_conv.listing_id, v_conv.id) IS NULL,' || chr(10) || '                            ''blocked_by_me'', EXISTS (' || chr(10) || '                              SELECT 1 FROM public.conversation_blocks b' || chr(10) || '                               WHERE b.blocker_id = v_uid AND b.lifted_at IS NULL' || chr(10) || '                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END));') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: change 1 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark, so the' || chr(10) || '  -- blocked person reads a closed conversation as any other, never "blocked"' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', public.message_gate(v_uid, v_conv.listing_id, v_conv.id) IS NULL,' || chr(10) || '                            ''blocked_by_me'', EXISTS (' || chr(10) || '                              SELECT 1 FROM public.conversation_blocks b' || chr(10) || '                               WHERE b.blocker_id = v_uid AND b.lifted_at IS NULL' || chr(10) || '                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END));', '  RETURN jsonb_build_object(''messages'', v_items, ''open'', public.message_gate(v_uid, v_conv.listing_id) IS NULL);');
  IF md5(v_src) IS DISTINCT FROM '479925472c8862729ad53d1ef07f3b03' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 post: public.conversation_messages differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the table closed; the column; the dial; the old gate gone; the functions' grants, flags and bodies as declared.
--   (b) a report: the buyer reports the seller's delivered message; refused reports (the caller's own message, a reason off the list, a
--       number with no message) write no case and no job; the same message again is nothingChanged.
--   (c) settling: a report sent to staff is open and settles no more; one whose job still waits is pending; once the job ended and the
--       message was hidden it closes as confirmed and the reporter is told.
--   (d) a block refuses both parties at the gate, in the conversation and for a first message; the blocked person still reads the
--       conversation, closed and never marked blocked; the blocker reads their own mark; blocking again is nothingChanged.
--   (e) staff lift the block with a reason, logged; the buyer writes again; lifting again is unchanged.
--   (f) end: either party ends it, both are refused conversationEnded, neither takes a strike; ending again is nothingChanged.
-- >>> BEGIN PROOF cursor-stage3-x1-file-3
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_lang   text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_conv   uuid;
  v_ans    jsonb;
  v_got    text;
  v_case1  uuid;
  v_case2  uuid;
  v_m3     uuid;
  v_block  uuid;
  v_fn     text;
  v_rule   text;
  v_limit  timestamptz;
  v_fns    text[] := ARRAY['public.message_gate(uuid,uuid,uuid,uuid)', 'public.message_store(uuid,text,uuid,uuid,text)', 'public.message_gate_answer(text)',
                           'public.message_report_settle(uuid,boolean)', 'public.conversation_unblock_staff(uuid,text)'];
  v_doors  text[] := ARRAY['public.conversation_block(uuid)', 'public.conversation_end(uuid)', 'public.conversation_report(uuid,bigint,text)',
                           'public.conversation_messages(uuid,bigint,integer)'];
BEGIN
  -- (a) the catalog
  IF has_table_privilege('anon', 'public.conversation_blocks', 'SELECT') OR has_table_privilege('authenticated', 'public.conversation_blocks', 'SELECT')
     OR has_table_privilege('authenticated', 'public.conversation_blocks', 'INSERT') OR has_table_privilege('authenticated', 'public.conversation_blocks', 'UPDATE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.conversation_blocks'::regclass) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (a): the blocks table is not closed';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c
                  WHERE c.table_schema = 'public' AND c.table_name = 'conversation_parties' AND c.column_name = 'ended_at' AND c.is_nullable = 'YES')
     OR NOT EXISTS (SELECT 1 FROM public.rate_dials d WHERE d.action = 'message_report' AND d.max_count = 10 AND d.window_seconds = 86400)
     OR to_regprocedure('public.message_gate(uuid,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (a): the column, the dial or the gate''s argument list differs';
  END IF;
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY v_doors LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid,uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'f61a742d624b1f445f5b442a06a1485c'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '10e21a685007bcf72fd6c7844e264df8'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_gate_answer(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'aaa2ea9ff729c5cdf4ef16825a4751f9'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM '77bbd9b6de4d99015deb3093143308cc'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_block(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'c2b2faf0d1df4ff29e7b07520d43c83c'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_end(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '6c2bf051c6da85aa3c875a6e35539dcf'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_report(uuid,bigint,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '62ea4f4af255867bf87f95fb4d27d664'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_report_settle(uuid,boolean)'::regprocedure), chr(13), '')) IS DISTINCT FROM '862bb28185218f47ba94b7f50e98bd5d'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_unblock_staff(uuid,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '64c2a71dc1087323afabc64d67d5be92' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x1f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 's3x1f3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 's3x1f3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark']) act;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'message_report', 1000 FROM unnest(ARRAY[v_a, v_b]) u ON CONFLICT DO NOTHING;
    -- the buyer writes first (seq 1); the seller answers twice (seq 2 and 3), both delivered as a judge would
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'yes it is');
    v_ans := public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'come tomorrow');
    v_m3 := (v_ans ->> 'message')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now()
     WHERE conversation_id = v_conv AND sender_id = v_b AND state = 'pending';
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied'
     WHERE item_kind = 'message' AND item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv) AND state IN ('queued', 'claimed');
    -- (b) the refused reports first: nothing of them may be left
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := (public.conversation_report(v_conv, 1, 'spam')) ->> 'message';
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'e2e-mig')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 99, 'spam')) ->> 'message');
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'badValue:seq,badValue,badValue:seq' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (b): the refused reports answered %', v_got;
    END IF;
    IF EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.conversation_id = v_conv)
       OR EXISTS (SELECT 1 FROM public.screening_jobs j
                   WHERE j.item_kind = 'message' AND j.state = 'queued'
                     AND j.item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (b): a refused report left a case or a job';
    END IF;
    v_ans := public.conversation_report(v_conv, 2, 'spam');
    v_case1 := (v_ans ->> 'case')::uuid;
    v_got := (public.conversation_report(v_conv, 2, 'scam')) ->> 'message';
    v_ans := public.conversation_report(v_conv, 3, 'scam');
    v_case2 := (v_ans ->> 'case')::uuid;
  END;
  BEGIN
    IF v_case1 IS NULL OR v_case2 IS NULL OR v_got IS DISTINCT FROM 'nothingChanged'
       OR (SELECT count(*) FROM public.staff_cases sc
            WHERE sc.conversation_id = v_conv AND sc.kind = 'report' AND sc.state = 'review' AND sc.reporter_id = v_a AND sc.person_id = v_b) <> 2
       OR (SELECT count(*) FROM public.screening_jobs j
            WHERE j.item_kind = 'message' AND j.state = 'queued'
              AND j.item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (b): the reports wrote % and %, again answered %', v_case1, v_case2, v_got;
    END IF;
    -- (c) settling
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := public.message_report_settle(v_case1, true);
    v_got := v_got || ',' || public.message_report_settle(v_case1, false);
    v_got := v_got || ',' || public.message_report_settle(v_case2, false);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'staff,unchanged,pending'
       OR NOT EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.id = v_case1 AND sc.state = 'open' AND sc.outcome IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (c): the settling answered %', v_got;
    END IF;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied' WHERE item_kind = 'message' AND item_id = v_m3 AND state = 'queued';
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_m3;
    v_got := public.message_report_settle(v_case2, false);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'confirmed'
       OR NOT EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.id = v_case2 AND sc.state = 'closed' AND sc.outcome = 'confirmed' AND sc.closed_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_a AND n.event = 'messages.report_closed' AND n.facts ->> 'case' = v_case2::text
                         AND n.facts ->> 'decision' = 'confirmed') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (c): the confirmed report answered %', v_got;
    END IF;
    -- (d) the seller blocks the buyer
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.conversation_block(v_conv);
    v_got := (public.conversation_block(v_conv)) ->> 'message';
    v_ans := v_ans || jsonb_build_object('seller_reads', public.conversation_messages(v_conv, NULL, 50) - 'messages');
  END;
  BEGIN
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_got IS DISTINCT FROM 'nothingChanged'
       OR v_ans #>> '{seller_reads,open}' IS DISTINCT FROM 'false' OR v_ans #>> '{seller_reads,blocked_by_me}' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (d): the block answered %, again %', v_ans, v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'hello?')) ->> 'code';
    v_got := v_got || ',' || ((public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'hello')) ->> 'code');
    v_got := v_got || ',' || public.message_gate(v_a, v_ad, NULL);
    -- the seller's first message to the person a block stands with (a private answer's opening, ruling 1)
    v_got := v_got || ',' || public.message_gate(v_b, v_ad, NULL, v_a);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.conversation_messages(v_conv, NULL, 50);
  END;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'blocked,blocked,blocked,blocked' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (d): the gate under a block answered %', v_got;
    END IF;
    -- the buyer's own first message, the seller's delivered one and the seller's hidden one as a stub: all three, as before the block
    IF jsonb_array_length(v_ans -> 'messages') <> 3 OR (v_ans ->> 'open')::boolean
       OR (v_ans ->> 'blocked_by_me')::boolean OR (SELECT count(*) FROM public.messages m WHERE m.conversation_id = v_conv) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (d): the blocked buyer reads %', v_ans - 'messages';
    END IF;
    -- (e) staff lift the block
    SELECT b.id INTO v_block FROM public.conversation_blocks b WHERE b.conversation_id = v_conv AND b.blocker_id = v_b AND b.blocked_id = v_a;
    v_got := public.conversation_unblock_staff(v_block, NULL);
    v_got := v_got || ',' || public.conversation_unblock_staff(v_block, 'e2e-mig: lifted after review');
    v_got := v_got || ',' || public.conversation_unblock_staff(v_block, 'e2e-mig: again');
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'thank you');
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'badValue,lifted,unchanged' OR (v_ans ->> 'ok')::boolean IS NOT TRUE
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'conversation.unblock' AND a.entity_id = v_block::text
                         AND a.meta ->> 'reason' = 'e2e-mig: lifted after review') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (e): the unblock answered %, the buyer then %', v_got, v_ans;
    END IF;
    -- (f) the buyer ends the conversation
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.conversation_end(v_conv);
    v_got := (public.conversation_end(v_conv)) ->> 'message';
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ',' || ((public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'one more')) ->> 'code');
    v_got := v_got || ',' || ((public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'one more')) ->> 'code');
    v_got := v_got || ',' || ((public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'one more')) ->> 'code');
  END;
  BEGIN
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_got IS DISTINCT FROM 'nothingChanged,conversationEnded,conversationEnded,conversationEnded'
       OR EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id IN (v_a, v_b)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (f): the end answered %, then %', v_ans, v_got;
    END IF;
    -- (g) a messaging limit answers in the route's form: the code bare, its end in resets_at (ruling 1). The proof's own conversation is
    -- opened again on its scratch rows, and the buyer gets two strikes in the window (the ladder's second step, a limit)
    UPDATE public.conversation_parties p SET ended_at = NULL WHERE p.conversation_id = v_conv;
    SELECT p.code INTO v_rule FROM public.screening_policy p WHERE p.kind = 'rule' ORDER BY p.code LIMIT 1;
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), v_rule, now() - interval '1 day');
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), v_rule, NULL);
    SELECT max(l.ends_at) INTO v_limit FROM public.standing_limits l WHERE l.person_id = v_a AND l.track = 'messaging' AND l.ended_at IS NULL;
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'still there?');
  END;
  BEGIN
    IF v_rule IS NULL OR v_limit IS NULL OR v_ans ->> 'code' IS DISTINCT FROM 'messagingLimited' OR (v_ans ->> 'ok')::boolean IS NOT FALSE
       OR (v_ans ->> 'resets_at')::timestamptz IS DISTINCT FROM v_limit
       OR public.message_gate_answer('paused') IS DISTINCT FROM '{"ok": false, "code": "paused"}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof (g): the limited buyer''s send answered % (the limit ends %)', v_ans, v_limit;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1f3-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.conversation_blocks b WHERE b.blocker_id IN (v_a, v_b))
     OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.reporter_id IN (v_a, v_b))
     OR EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id IN (v_a, v_b)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1-file-3

REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.message_gate_answer(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate_answer(text) TO service_role;
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_block(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_block(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_end(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_end(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_report(uuid, bigint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid, bigint, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.message_report_settle(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_report_settle(uuid, boolean) TO service_role;
REVOKE ALL ON FUNCTION public.conversation_unblock_staff(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.conversation_unblock_staff(uuid, text) TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261219170200') ON CONFLICT DO NOTHING;
