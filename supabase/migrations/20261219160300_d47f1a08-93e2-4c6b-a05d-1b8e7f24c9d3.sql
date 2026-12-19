-- e2e-areas: messages
-- cursor-stage3-x1 file 4 of 5: the seller tools (brief docs/governance/briefs/cursor-stage3-x1.md, contract 6; DEC-680, DEC-652, DEC-655).
--   1. screening_dials: reply_speed_days 30 (7 to 90), reply_speed_min 3 (1 to 20), saved_replies_max 20 (1 to 50), away_max_days 60
--      (1 to 365), site rows sealed with their limits. rate_dials: seller_tools, 30 an hour.
--   2. seller_tools (new): a person's Away mode (until, text, the text's judgement) and reply speed (the typical minutes, the answered
--      conversations counted, when it was refreshed). saved_replies (new): a person's saved texts, each with its judgement.
--   3. message_store, DROP and CREATE with a trailing p_kind (DEFAULT 'person'): THE STORE'S NAMED RULE, an automatic message (kind auto,
--      in a conversation that exists) is delivered at once and skips the judge; every other kind waits for it. A buyer's message while the
--      seller is Away (until later than now, the text passed) gets the seller's Away text as one automatic reply per conversation (its own
--      client id), unless the seller carries a live strike or a freeze. conversation_messages, whole: Seen (seen_seq, the other person's
--      last-seen number) only once the reader has written in the conversation.
--   4. Doors: seller_away_set (Away on with an end and a text, or off with NULL), saved_reply_set (new with NULL, or the caller's own),
--      saved_reply_delete; each text judged once when saved (state pending until seller_text_verdict). my_seller_tools, the caller's own
--      tools. seller_reply_speed, the public read door: an ad's seller's typical reply minutes once reply_speed_min conversations are answered.
--   5. Service-only: message_starter_answer (a starter's answer from the ad's own fields, through the store as kind auto, once per starter
--      per conversation); seller_texts_to_judge and seller_text_verdict (the judging of a saved text: a verdict names the text's md5, so an
--      edited text is never judged by an older verdict); reply_speed_core (p_at, p_only) and reply_speed_run (the minute run refreshes it).
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 3 (the mark 20261219170200); its own mark is
-- the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261219170200') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4: the mark 20261219170200 of file 3 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219170300') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4: a mark at or past 20261219170300 is already recorded';
  END IF;
  IF to_regclass('public.seller_tools') IS NOT NULL OR to_regclass('public.saved_replies') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial IN ('reply_speed_days', 'reply_speed_min', 'saved_replies_max', 'away_max_days'))
     OR EXISTS (SELECT 1 FROM public.rate_dials d WHERE d.action = 'seller_tools')
     OR to_regprocedure('public.message_store(uuid,text,uuid,uuid,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text)'::regprocedure)
       IS DISTINCT FROM '4cbe9beff7a0ecb0b72391525d7bb866'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure)
       IS DISTINCT FROM '77bbd9b6de4d99015deb3093143308cc' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dials
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('reply_speed_days', NULL, 30, 7, 90, false, true),
  ('reply_speed_min', NULL, 3, 1, 20, false, true),
  ('saved_replies_max', NULL, 20, 1, 50, false, true),
  ('away_max_days', NULL, 60, 1, 365, false, true);
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('seller_tools', 30, 3600);

-- ------------------------------------------------------------ 2. the tables
CREATE TABLE public.seller_tools (
  user_id           uuid        PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  away_until        timestamptz NULL,
  away_text         text        NULL CONSTRAINT seller_tools_away_text_length CHECK (char_length(away_text) BETWEEN 1 AND 4000),
  away_state        text        NULL CHECK (away_state IN ('pending', 'passed', 'refused')),
  reply_minutes     integer     NULL CHECK (reply_minutes >= 0),
  reply_count       integer     NOT NULL DEFAULT 0 CHECK (reply_count >= 0),
  reply_at          timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT seller_tools_away_judged CHECK ((away_text IS NULL) = (away_state IS NULL)),
  CONSTRAINT seller_tools_away_has_text CHECK (away_until IS NULL OR away_text IS NOT NULL)
);
COMMENT ON TABLE public.seller_tools IS
  'Cursor stage 3 x1 (contract 6): a person''s Away mode (its end, its text and the text''s judgement) and reply speed (the typical minutes over reply_speed_days, the answered conversations counted, when it was refreshed). Service-only; written by seller_away_set, seller_text_verdict and reply_speed_core.';
CREATE INDEX seller_tools_pending_idx ON public.seller_tools (updated_at) WHERE away_state = 'pending';

CREATE TABLE public.saved_replies (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  body              text        NOT NULL CONSTRAINT saved_replies_body_length CHECK (char_length(body) BETWEEN 1 AND 4000),
  state             text        NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'passed', 'refused')),
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.saved_replies IS
  'Cursor stage 3 x1 (contract 6): a person''s saved texts, each judged once when saved (state); the composer inserts one as an ordinary message, which passes the judge again. Service-only; written by saved_reply_set, saved_reply_delete and seller_text_verdict.';
CREATE INDEX saved_replies_user_idx ON public.saved_replies (user_id, created_at);
CREATE INDEX saved_replies_pending_idx ON public.saved_replies (updated_at) WHERE state = 'pending';

REVOKE ALL ON public.seller_tools FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.saved_replies FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.seller_tools TO service_role;
GRANT ALL ON public.saved_replies TO service_role;
ALTER TABLE public.seller_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_replies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seller_tools_deny_select" ON public.seller_tools FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "seller_tools_deny_insert" ON public.seller_tools FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "seller_tools_deny_update" ON public.seller_tools FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "seller_tools_deny_delete" ON public.seller_tools FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY "saved_replies_deny_select" ON public.saved_replies FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "saved_replies_deny_insert" ON public.saved_replies FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "saved_replies_deny_update" ON public.saved_replies FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "saved_replies_deny_delete" ON public.saved_replies FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER update_seller_tools_updated_at
  BEFORE UPDATE ON public.seller_tools
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_saved_replies_updated_at
  BEFORE UPDATE ON public.saved_replies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. the store and the reader
DROP FUNCTION public.message_store(uuid, text, uuid, uuid, text);
CREATE OR REPLACE FUNCTION public.message_store(
  p_sender uuid, p_listing_public_id text, p_conversation uuid, p_client_id uuid, p_body text, p_kind text DEFAULT 'person'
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
BEGIN
  -- 1. the shape of the call: exactly one way in, a client id, a body of 1 to the working limit once trimmed
  IF p_sender IS NULL OR p_client_id IS NULL OR p_body IS NULL
     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)
     -- cursor-stage3-x1 (contract 6): a person's message, or an automatic one in a conversation that exists
     OR p_kind IS NULL OR p_kind NOT IN ('person', 'auto') OR (p_kind = 'auto' AND p_conversation IS NULL) THEN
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
    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);
    IF v_gate IS NOT NULL THEN
      RETURN jsonb_build_object('ok', false, 'code', v_gate);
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
      RETURN jsonb_build_object('ok', false, 'code', v_gate);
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
  -- THE STORE'S NAMED RULE (contract 6): an automatic message (an answer from the ad's own fields) is delivered at once and skips
  -- the judge; every other message waits for it in state pending
  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)
  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code,
          CASE WHEN p_kind = 'auto' THEN 'delivered' ELSE 'pending' END,
          CASE WHEN p_kind = 'auto' THEN now() END, CASE WHEN p_kind = 'auto' THEN now() END)
  RETURNING * INTO v_msg;
  UPDATE public.conversations
     SET next_seq = v_seq + 1, last_message_at = v_msg.created_at
   WHERE id = v_conv.id;
  UPDATE public.conversation_parties
     SET last_seen_seq = v_seq, archived_at = NULL
   WHERE conversation_id = v_conv.id AND user_id = p_sender;
  -- cursor-stage3-b2 (contract 3, premise (4)): the message's one job, written in the store's own transaction under the conversation's
  -- row lock; a retry under the same client id answers above and writes no second one
  IF p_kind = 'auto' THEN
    PERFORM public.message_notify_received(v_msg.id);
  ELSE
    v_job := public.screening_enqueue('message', v_msg.id);
    -- cursor-stage3-x1 (contract 6): the seller's Away reply, once per conversation (its own client id), to a buyer's message while
    -- Away mode is on, its text passed the judge when it was saved, and the seller carries no live strike and no freeze
    IF p_sender = v_conv.buyer_id THEN
      SELECT t.* INTO v_away FROM public.seller_tools t
       WHERE t.user_id = v_conv.seller_id AND t.away_until > now() AND t.away_state = 'passed';
      v_auto := md5(v_conv.id::text || ':away')::uuid;
      IF v_away.user_id IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)
         AND NOT public.message_frozen(v_conv.seller_id)
         AND (public.standing_state(v_conv.seller_id) ->> 'strikes')::integer = 0 THEN
        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)
        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, 'auto', v_away.away_text, v_auto, v_conv.country_code, 'delivered', now(), now())
        RETURNING id INTO v_auto;
        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;
        PERFORM public.message_notify_received(v_auto);
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false, 'job', v_job);
END
$store$;
COMMENT ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text) IS
  'Cursor stage 3 b1, b2, x1: the one writer of messages and conversations, after message_gate: a person''s message waits for the judge (its screening job written with it); THE STORE''S NAMED RULE: an automatic message (kind auto, in a conversation that exists) is delivered at once and skips the judge; a buyer''s message while the seller is Away gets one automatic reply per conversation. A retry under the same client id answers the stored message. Service role only.';
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text) TO service_role;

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
                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),
                            -- cursor-stage3-x1 (contract 6): Seen, the other person's last-seen number, only once the reader has written here
                            'seen_seq', CASE WHEN EXISTS (SELECT 1 FROM public.messages w
                                                           WHERE w.conversation_id = v_conv.id AND w.sender_id = v_uid AND w.author_kind = 'person')
                                             THEN (SELECT o.last_seen_seq FROM public.conversation_parties o
                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END);
END
$door$;
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. the doors
CREATE FUNCTION public.seller_away_set(p_until timestamptz, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_text text;
  v_row  public.seller_tools%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  -- the Away text reaches buyers: a person who owes an acceptance sets none until it is given
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  IF p_until IS NULL THEN
    -- Away off; the text stays for next time
    UPDATE public.seller_tools SET away_until = NULL WHERE user_id = v_ctx.uid AND away_until IS NOT NULL;
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    RETURN jsonb_build_object('ok', true, 'away', false);
  END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit()
     OR p_until <= now() OR p_until > now() + make_interval(days => public.screening_dial('away_max_days')::integer) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- judged once when saved: a changed text waits for the judge again, the same text keeps its judgement
  INSERT INTO public.seller_tools (user_id, away_until, away_text, away_state, home_country_code)
  VALUES (v_ctx.uid, p_until, v_text, 'pending', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
  ON CONFLICT (user_id) DO UPDATE
     SET away_until = EXCLUDED.away_until,
         away_state = CASE WHEN seller_tools.away_text IS NOT DISTINCT FROM EXCLUDED.away_text THEN seller_tools.away_state ELSE 'pending' END,
         away_text  = EXCLUDED.away_text
  RETURNING * INTO v_row;
  RETURN jsonb_build_object('ok', true, 'away', true, 'until', v_row.away_until, 'state', v_row.away_state);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('seller_away_set', 'seller_tools', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.seller_away_set(timestamptz, text) IS
  'Cursor stage 3 x1 (contract 6, DEC-680): the caller''s Away mode on, with an end (later than now, at most away_max_days ahead) and a text (1 to the message limit), or off with a NULL end (the text kept). A changed text waits for the judge; only a passed text answers buyers. Rate-gated seller_tools.';
REVOKE ALL ON FUNCTION public.seller_away_set(timestamptz, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.seller_away_set(timestamptz, text) TO authenticated, service_role;

CREATE FUNCTION public.saved_reply_set(p_reply uuid, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_text text;
  v_row  public.saved_replies%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_reply IS NULL THEN
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_ctx.uid FOR KEY SHARE;
    IF (SELECT count(*) FROM public.saved_replies r WHERE r.user_id = v_ctx.uid) >= public.screening_dial('saved_replies_max') THEN
      PERFORM public.door_refuse('savedReplyLimit');
    END IF;
    INSERT INTO public.saved_replies (user_id, body, home_country_code)
    VALUES (v_ctx.uid, v_text, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
    RETURNING * INTO v_row;
  ELSE
    -- judged once when saved: a changed text waits for the judge again, the same text keeps its judgement
    UPDATE public.saved_replies r
       SET state = CASE WHEN r.body = v_text THEN r.state ELSE 'pending' END,
           body  = v_text
     WHERE r.id = p_reply AND r.user_id = v_ctx.uid
    RETURNING * INTO v_row;
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'reply'); END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'reply', v_row.id, 'state', v_row.state);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_reply_set', 'seller_tools', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.saved_reply_set(uuid, text) IS
  'Cursor stage 3 x1 (contract 6, DEC-655): a new saved text (p_reply NULL, at most saved_replies_max, savedReplyLimit past it) or a change to the caller''s own; a changed text waits for the judge. The composer sends one as an ordinary message, judged again. Rate-gated seller_tools.';
REVOKE ALL ON FUNCTION public.saved_reply_set(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saved_reply_set(uuid, text) TO authenticated, service_role;

CREATE FUNCTION public.saved_reply_delete(p_reply uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_reply IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  DELETE FROM public.saved_replies r WHERE r.id = p_reply AND r.user_id = v_ctx.uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_reply_delete', 'seller_tools', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.saved_reply_delete(uuid) IS
  'Cursor stage 3 x1 (contract 6): the caller deletes one of their own saved texts; one not theirs or not there is nothingChanged. Rate-gated seller_tools.';
REVOKE ALL ON FUNCTION public.saved_reply_delete(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saved_reply_delete(uuid) TO authenticated, service_role;

CREATE FUNCTION public.my_seller_tools()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx public.door_ctx := public.door_context('reader');
  v_uid uuid := v_ctx.uid;
  v_row public.seller_tools%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT t.* INTO v_row FROM public.seller_tools t WHERE t.user_id = v_uid;
  RETURN jsonb_build_object(
    'away', jsonb_build_object('on', coalesce(v_row.away_until > now(), false), 'until', v_row.away_until,
                               'text', v_row.away_text, 'state', v_row.away_state),
    'replies', coalesce((SELECT jsonb_agg(jsonb_build_object('reply', r.id, 'text', r.body, 'state', r.state) ORDER BY r.created_at, r.id)
                           FROM public.saved_replies r WHERE r.user_id = v_uid), '[]'::jsonb),
    'reply_speed', jsonb_build_object('minutes', v_row.reply_minutes, 'answered', coalesce(v_row.reply_count, 0)));
END
$door$;
COMMENT ON FUNCTION public.my_seller_tools() IS
  'Cursor stage 3 x1 (contract 6): the caller''s own seller tools: Away mode (on, its end, its text and judgement), the saved texts with theirs, and the stored reply speed. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_seller_tools() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_seller_tools() TO authenticated, service_role;

CREATE FUNCTION public.seller_reply_speed(p_listing text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_seller uuid;
  v_row    public.seller_tools%ROWTYPE;
BEGIN
  IF p_listing IS NULL OR p_listing !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    RETURN NULL;
  END IF;
  SELECT l.seller_id INTO v_seller FROM public.listings l WHERE l.public_id = p_listing AND l.status IN ('active', 'reduced');
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT t.* INTO v_row FROM public.seller_tools t WHERE t.user_id = v_seller;
  -- shown only from reply_speed_min answered conversations: fewer says nothing true
  RETURN jsonb_build_object('minutes', CASE WHEN coalesce(v_row.reply_count, 0) >= public.screening_dial('reply_speed_min')
                                            THEN v_row.reply_minutes END);
END
$door$;
COMMENT ON FUNCTION public.seller_reply_speed(text) IS
  'Cursor stage 3 x1 (contract 6, DEC-652): the public read of an ad''s seller''s typical reply time, the stored figure reply_speed_core refreshes: minutes, or NULL minutes under reply_speed_min answered conversations; NULL for an ad not live. Reads only; no dial.';
REVOKE ALL ON FUNCTION public.seller_reply_speed(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seller_reply_speed(text) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 5. the service side
CREATE FUNCTION public.message_starter_answer(p_conversation uuid, p_starter text, p_answer text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $starter$
DECLARE
  v_seller uuid;
BEGIN
  IF p_conversation IS NULL OR p_starter IS NULL OR p_starter !~ '^[a-z][a-z_]{1,31}$' OR p_answer IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;
  SELECT c.seller_id INTO v_seller FROM public.conversations c WHERE c.id = p_conversation;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'code', 'conversationNotFound');
  END IF;
  -- once per starter per conversation: its own client id, so a second answer is the store's replay of the first
  RETURN public.message_store(v_seller, NULL, p_conversation, md5(p_conversation::text || ':starter:' || p_starter)::uuid, p_answer, 'auto');
END
$starter$;
COMMENT ON FUNCTION public.message_starter_answer(uuid, text, text) IS
  'Cursor stage 3 x1 (contract 6): a starter''s answer from the ad''s own fields (src/server/messages/auto-answer.ts composes it), stored by message_store as the seller''s automatic message, once per starter per conversation (a second is the store''s replay). The store''s gate answers for the seller. Service role only.';
REVOKE ALL ON FUNCTION public.message_starter_answer(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_starter_answer(uuid, text, text) TO service_role;

CREATE FUNCTION public.seller_texts_to_judge(p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $judge$
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
    RETURN NULL;
  END IF;
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('kind', t.kind, 'item', t.item, 'text', t.body, 'md5', md5(t.body)) ORDER BY t.at, t.item)
      FROM (SELECT 'away' AS kind, s.user_id AS item, s.away_text AS body, s.updated_at AS at
              FROM public.seller_tools s WHERE s.away_state = 'pending'
            UNION ALL
            SELECT 'saved_reply', r.id, r.body, r.updated_at
              FROM public.saved_replies r WHERE r.state = 'pending'
             ORDER BY 4, 2
             LIMIT p_limit) t), '[]'::jsonb);
END
$judge$;
COMMENT ON FUNCTION public.seller_texts_to_judge(integer) IS
  'Cursor stage 3 x1 (contract 6): the saved texts waiting for the judge, oldest first, at most p_limit (1 to 100): kind (away, saved_reply), item, text and the text''s md5 the verdict must name. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.seller_texts_to_judge(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_texts_to_judge(integer) TO service_role;

CREATE FUNCTION public.seller_text_verdict(p_kind text, p_item uuid, p_text_md5 text, p_passed boolean)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $verdict$
BEGIN
  IF p_kind IS NULL OR p_kind NOT IN ('away', 'saved_reply') OR p_item IS NULL OR p_text_md5 IS NULL OR p_passed IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- the verdict of the text it judged: a text edited since is still pending and waits for its own
  IF p_kind = 'away' THEN
    UPDATE public.seller_tools s SET away_state = CASE WHEN p_passed THEN 'passed' ELSE 'refused' END
     WHERE s.user_id = p_item AND s.away_state = 'pending' AND md5(s.away_text) = p_text_md5;
  ELSE
    UPDATE public.saved_replies r SET state = CASE WHEN p_passed THEN 'passed' ELSE 'refused' END
     WHERE r.id = p_item AND r.state = 'pending' AND md5(r.body) = p_text_md5;
  END IF;
  RETURN CASE WHEN FOUND THEN 'applied' ELSE 'stale' END;
END
$verdict$;
COMMENT ON FUNCTION public.seller_text_verdict(text, uuid, text, boolean) IS
  'Cursor stage 3 x1 (contract 6): the judge''s verdict on a saved text (away or saved_reply), applied only while the text is still the one it judged (its md5) and pending: applied, or stale. Service role only.';
REVOKE ALL ON FUNCTION public.seller_text_verdict(text, uuid, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_text_verdict(text, uuid, text, boolean) TO service_role;

CREATE FUNCTION public.reply_speed_core(p_at timestamptz, p_only uuid[])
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
    SELECT c.id, c.seller_id,
           (SELECT min(m.created_at) FROM public.messages m
             WHERE m.conversation_id = c.id AND m.sender_id = c.buyer_id AND m.author_kind = 'person' AND m.state = 'delivered') AS asked_at
      FROM public.conversations c
     WHERE p_only IS NULL OR c.seller_id = ANY (p_only)
  ), answered AS (
    SELECT a.seller_id,
           (SELECT min(m.created_at) FROM public.messages m
             WHERE m.conversation_id = a.id AND m.sender_id = a.seller_id AND m.author_kind = 'person' AND m.created_at > a.asked_at)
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
$speed$;
COMMENT ON FUNCTION public.reply_speed_core(timestamptz, uuid[]) IS
  'Cursor stage 3 x1 (contract 6, DEC-652): refreshes the stored reply speed of the sellers in p_only (all when NULL) at p_at: over the conversations buyers opened in the last reply_speed_days, the median time from the buyer''s first delivered message to the seller''s first own reply, and the answered count; a seller with none in the window is cleared. Answers the rows written. Service role only.';
REVOKE ALL ON FUNCTION public.reply_speed_core(timestamptz, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_core(timestamptz, uuid[]) TO service_role;

CREATE FUNCTION public.reply_speed_run()
RETURNS integer
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $run$
  SELECT public.reply_speed_core(now(), NULL);
$run$;
COMMENT ON FUNCTION public.reply_speed_run() IS
  'Cursor stage 3 x1 (contract 6): the minute run''s refresh of every seller''s reply speed (reply_speed_core at now). Service role only.';
REVOKE ALL ON FUNCTION public.reply_speed_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_run() TO service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '5fb02e623a94d6becc2c931029f17cf6' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: the live body of public.message_store is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF p_kind = ''auto'' THEN' || chr(10) || '    PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '  ELSE' || chr(10) || '    v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '    -- cursor-stage3-x1 (contract 6): the seller''s Away reply, once per conversation (its own client id), to a buyer''s message while' || chr(10) || '    -- Away mode is on, its text passed the judge when it was saved, and the seller carries no live strike and no freeze' || chr(10) || '    IF p_sender = v_conv.buyer_id THEN' || chr(10) || '      SELECT t.* INTO v_away FROM public.seller_tools t' || chr(10) || '       WHERE t.user_id = v_conv.seller_id AND t.away_until > now() AND t.away_state = ''passed'';' || chr(10) || '      v_auto := md5(v_conv.id::text || '':away'')::uuid;' || chr(10) || '      IF v_away.user_id IS NOT NULL' || chr(10) || '         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)' || chr(10) || '         AND NOT public.message_frozen(v_conv.seller_id)' || chr(10) || '         AND (public.standing_state(v_conv.seller_id) ->> ''strikes'')::integer = 0 THEN' || chr(10) || '        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)' || chr(10) || '        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, ''auto'', v_away.away_text, v_auto, v_conv.country_code, ''delivered'', now(), now())' || chr(10) || '        RETURNING id INTO v_auto;' || chr(10) || '        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;' || chr(10) || '        PERFORM public.message_notify_received(v_auto);' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('  IF p_kind = ''auto'' THEN' || chr(10) || '    PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '  ELSE' || chr(10) || '    v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '    -- cursor-stage3-x1 (contract 6): the seller''s Away reply, once per conversation (its own client id), to a buyer''s message while' || chr(10) || '    -- Away mode is on, its text passed the judge when it was saved, and the seller carries no live strike and no freeze' || chr(10) || '    IF p_sender = v_conv.buyer_id THEN' || chr(10) || '      SELECT t.* INTO v_away FROM public.seller_tools t' || chr(10) || '       WHERE t.user_id = v_conv.seller_id AND t.away_until > now() AND t.away_state = ''passed'';' || chr(10) || '      v_auto := md5(v_conv.id::text || '':away'')::uuid;' || chr(10) || '      IF v_away.user_id IS NOT NULL' || chr(10) || '         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)' || chr(10) || '         AND NOT public.message_frozen(v_conv.seller_id)' || chr(10) || '         AND (public.standing_state(v_conv.seller_id) ->> ''strikes'')::integer = 0 THEN' || chr(10) || '        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)' || chr(10) || '        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, ''auto'', v_away.away_text, v_auto, v_conv.country_code, ''delivered'', now(), now())' || chr(10) || '        RETURNING id INTO v_auto;' || chr(10) || '        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;' || chr(10) || '        PERFORM public.message_notify_received(v_auto);' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: change 4 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF p_kind = ''auto'' THEN' || chr(10) || '    PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '  ELSE' || chr(10) || '    v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '    -- cursor-stage3-x1 (contract 6): the seller''s Away reply, once per conversation (its own client id), to a buyer''s message while' || chr(10) || '    -- Away mode is on, its text passed the judge when it was saved, and the seller carries no live strike and no freeze' || chr(10) || '    IF p_sender = v_conv.buyer_id THEN' || chr(10) || '      SELECT t.* INTO v_away FROM public.seller_tools t' || chr(10) || '       WHERE t.user_id = v_conv.seller_id AND t.away_until > now() AND t.away_state = ''passed'';' || chr(10) || '      v_auto := md5(v_conv.id::text || '':away'')::uuid;' || chr(10) || '      IF v_away.user_id IS NOT NULL' || chr(10) || '         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)' || chr(10) || '         AND NOT public.message_frozen(v_conv.seller_id)' || chr(10) || '         AND (public.standing_state(v_conv.seller_id) ->> ''strikes'')::integer = 0 THEN' || chr(10) || '        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)' || chr(10) || '        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, ''auto'', v_away.away_text, v_auto, v_conv.country_code, ''delivered'', now(), now())' || chr(10) || '        RETURNING id INTO v_auto;' || chr(10) || '        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;' || chr(10) || '        PERFORM public.message_notify_received(v_auto);' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '', '  v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  -- THE STORE''S NAMED RULE (contract 6): an automatic message (an answer from the ad''s own fields) is delivered at once and skips' || chr(10) || '  -- the judge; every other message waits for it in state pending' || chr(10) || '  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)' || chr(10) || '  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code,' || chr(10) || '          CASE WHEN p_kind = ''auto'' THEN ''delivered'' ELSE ''pending'' END,' || chr(10) || '          CASE WHEN p_kind = ''auto'' THEN now() END, CASE WHEN p_kind = ''auto'' THEN now() END)' || chr(10) || '', ''))) <> length('  -- THE STORE''S NAMED RULE (contract 6): an automatic message (an answer from the ad''s own fields) is delivered at once and skips' || chr(10) || '  -- the judge; every other message waits for it in state pending' || chr(10) || '  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)' || chr(10) || '  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code,' || chr(10) || '          CASE WHEN p_kind = ''auto'' THEN ''delivered'' ELSE ''pending'' END,' || chr(10) || '          CASE WHEN p_kind = ''auto'' THEN now() END, CASE WHEN p_kind = ''auto'' THEN now() END)' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: change 3 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- THE STORE''S NAMED RULE (contract 6): an automatic message (an answer from the ad''s own fields) is delivered at once and skips' || chr(10) || '  -- the judge; every other message waits for it in state pending' || chr(10) || '  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)' || chr(10) || '  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code,' || chr(10) || '          CASE WHEN p_kind = ''auto'' THEN ''delivered'' ELSE ''pending'' END,' || chr(10) || '          CASE WHEN p_kind = ''auto'' THEN now() END, CASE WHEN p_kind = ''auto'' THEN now() END)' || chr(10) || '', '  INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code)' || chr(10) || '  VALUES (v_conv.id, v_seq, p_sender, v_body, p_client_id, v_conv.country_code)' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)' || chr(10) || '     -- cursor-stage3-x1 (contract 6): a person''s message, or an automatic one in a conversation that exists' || chr(10) || '     OR p_kind IS NULL OR p_kind NOT IN (''person'', ''auto'') OR (p_kind = ''auto'' AND p_conversation IS NULL) THEN', ''))) <> length('     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)' || chr(10) || '     -- cursor-stage3-x1 (contract 6): a person''s message, or an automatic one in a conversation that exists' || chr(10) || '     OR p_kind IS NULL OR p_kind NOT IN (''person'', ''auto'') OR (p_kind = ''auto'' AND p_conversation IS NULL) THEN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: change 2 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)' || chr(10) || '     -- cursor-stage3-x1 (contract 6): a person''s message, or an automatic one in a conversation that exists' || chr(10) || '     OR p_kind IS NULL OR p_kind NOT IN (''person'', ''auto'') OR (p_kind = ''auto'' AND p_conversation IS NULL) THEN', '     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL) THEN');
  IF (length(v_src) - length(replace(v_src, '  v_job     uuid;' || chr(10) || '  v_away    public.seller_tools%ROWTYPE;' || chr(10) || '  v_auto    uuid;' || chr(10) || 'BEGIN', ''))) <> length('  v_job     uuid;' || chr(10) || '  v_away    public.seller_tools%ROWTYPE;' || chr(10) || '  v_auto    uuid;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: change 1 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_job     uuid;' || chr(10) || '  v_away    public.seller_tools%ROWTYPE;' || chr(10) || '  v_auto    uuid;' || chr(10) || 'BEGIN', '  v_job     uuid;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '4cbe9beff7a0ecb0b72391525d7bb866' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: public.message_store differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '7805bacf53f70ee1b6bc2aa99876f2bc' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: the live body of public.conversation_messages is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),' || chr(10) || '                            -- cursor-stage3-x1 (contract 6): Seen, the other person''s last-seen number, only once the reader has written here' || chr(10) || '                            ''seen_seq'', CASE WHEN EXISTS (SELECT 1 FROM public.messages w' || chr(10) || '                                                           WHERE w.conversation_id = v_conv.id AND w.sender_id = v_uid AND w.author_kind = ''person'')' || chr(10) || '                                             THEN (SELECT o.last_seen_seq FROM public.conversation_parties o' || chr(10) || '                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END);', ''))) <> length('                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),' || chr(10) || '                            -- cursor-stage3-x1 (contract 6): Seen, the other person''s last-seen number, only once the reader has written here' || chr(10) || '                            ''seen_seq'', CASE WHEN EXISTS (SELECT 1 FROM public.messages w' || chr(10) || '                                                           WHERE w.conversation_id = v_conv.id AND w.sender_id = v_uid AND w.author_kind = ''person'')' || chr(10) || '                                             THEN (SELECT o.last_seen_seq FROM public.conversation_parties o' || chr(10) || '                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END);') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: change 1 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),' || chr(10) || '                            -- cursor-stage3-x1 (contract 6): Seen, the other person''s last-seen number, only once the reader has written here' || chr(10) || '                            ''seen_seq'', CASE WHEN EXISTS (SELECT 1 FROM public.messages w' || chr(10) || '                                                           WHERE w.conversation_id = v_conv.id AND w.sender_id = v_uid AND w.author_kind = ''person'')' || chr(10) || '                                             THEN (SELECT o.last_seen_seq FROM public.conversation_parties o' || chr(10) || '                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END);', '                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END));');
  IF md5(v_src) IS DISTINCT FROM '77bbd9b6de4d99015deb3093143308cc' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 post: public.conversation_messages differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the dials; the two tables closed; the old store gone; the functions' grants, flags and bodies as declared.
--   (b) Away: a text waiting for the judge answers no buyer; once passed, a buyer's message gets one automatic reply and the next none;
--       a verdict on an older text is stale; Away off, and off again is nothingChanged.
--   (c) saved replies: a new one waits for the judge; the same text keeps its judgement, a changed one waits again; delete, and delete
--       again is nothingChanged; past saved_replies_max, savedReplyLimit.
--   (d) a starter's answer: an automatic message of the seller, delivered, with no job; the same starter again is the store's replay; a
--       starter code off its form is badValue.
--   (e) Seen: the reader who never wrote reads no seen number; once written, the other person's.
--   (f) reply speed: two answered conversations show no figure; a third shows the median, in minutes.
-- >>> BEGIN PROOF cursor-stage3-x1-file-4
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
  v_c      uuid := gen_random_uuid();
  v_d      uuid := gen_random_uuid();
  v_ad2    uuid := gen_random_uuid();
  v_pub2   text;
  v_conv   uuid;
  v_convs  uuid[] := ARRAY[]::uuid[];
  v_ans    jsonb;
  v_got    text;
  v_md5    text;
  v_reply  uuid;
  v_i      integer;
  v_fn     text;
  v_fns    text[] := ARRAY['public.message_store(uuid,text,uuid,uuid,text,text)', 'public.message_starter_answer(uuid,text,text)',
                           'public.seller_texts_to_judge(integer)', 'public.seller_text_verdict(text,uuid,text,boolean)',
                           'public.reply_speed_core(timestamptz,uuid[])', 'public.reply_speed_run()'];
  v_doors  text[] := ARRAY['public.seller_away_set(timestamptz,text)', 'public.saved_reply_set(uuid,text)', 'public.saved_reply_delete(uuid)',
                           'public.my_seller_tools()', 'public.conversation_messages(uuid,bigint,integer)'];
BEGIN
  -- (a) the catalog
  SELECT string_agg(d.dial || ':' || d.value || ':' || d.floor || ':' || d.ceiling || ':' || d.sealed, ',' ORDER BY d.dial) INTO v_got
    FROM public.screening_dials d
   WHERE d.country_code IS NULL AND d.dial IN ('reply_speed_days', 'reply_speed_min', 'saved_replies_max', 'away_max_days');
  IF v_got IS DISTINCT FROM 'away_max_days:60:1:365:true,reply_speed_days:30:7:90:true,reply_speed_min:3:1:20:true,saved_replies_max:20:1:50:true'
     OR NOT EXISTS (SELECT 1 FROM public.rate_dials d WHERE d.action = 'seller_tools' AND d.max_count = 30 AND d.window_seconds = 3600) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (a): the dials are %', v_got;
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(ARRAY['public.seller_tools', 'public.saved_replies']) t
              WHERE has_table_privilege('anon', t, 'SELECT') OR has_table_privilege('authenticated', t, 'SELECT')
                 OR has_table_privilege('authenticated', t, 'INSERT') OR has_table_privilege('authenticated', t, 'UPDATE')
                 OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = t::regclass))
     OR to_regprocedure('public.message_store(uuid,text,uuid,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (a): a new table is not closed, or the old store stands';
  END IF;
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY v_doors LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF NOT has_function_privilege('anon', 'public.seller_reply_speed(text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.seller_reply_speed(text)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.seller_reply_speed(text)'::regprocedure)) a WHERE a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (a): the grants of the public read door differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '5fb02e623a94d6becc2c931029f17cf6'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM '7805bacf53f70ee1b6bc2aa99876f2bc'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_away_set(timestamptz,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '54a964b5cd3bc8a3cd861d5add1ee9d4'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.saved_reply_set(uuid,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '6920ffcf69d7c100d620b048b29b813f'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.saved_reply_delete(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '91dc2ce68ef3bf70e6cf24067eab29d3'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_seller_tools()'::regprocedure), chr(13), '')) IS DISTINCT FROM '3f541e523b00b5676ccffeed1f8ebb6e'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_reply_speed(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'c9afc560cee1cbae2f452282fc727650'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_starter_answer(uuid,text,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '31cb8fc7b24cae6d764524aa39b0d37a'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_texts_to_judge(integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'a0f244da746d3458219b81df450649f7'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_text_verdict(text,uuid,text,boolean)'::regprocedure), chr(13), '')) IS DISTINCT FROM '0f52fdef0dfc45a2facdf01b434a66b9'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.reply_speed_core(timestamptz,uuid[])'::regprocedure), chr(13), '')) IS DISTINCT FROM 'e1a012528ea8859f5a7c5825e50826eb'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure), chr(13), '')) IS DISTINCT FROM 'f2b4782cd309369cd09e7325e4dc6b47' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x1f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 's3x1f4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 's3x1f4 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, 'seller_tools', 1000 FROM unnest(ARRAY[v_a, v_b]) u ON CONFLICT DO NOTHING;
    -- (b) the seller sets Away; the text waits for the judge, so the buyer's first message gets no reply
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.seller_away_set(now() + interval '1 day', '  back on monday  ');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_conv := (public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?') ->> 'conversation')::uuid;
  END;
  BEGIN
    IF v_ans ->> 'state' IS DISTINCT FROM 'pending'
       OR EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv AND m.author_kind = 'auto') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (b): a text waiting for the judge answered a buyer (%)', v_ans;
    END IF;
    SELECT j ->> 'md5' INTO v_md5 FROM jsonb_array_elements(public.seller_texts_to_judge(100)) j
     WHERE j ->> 'kind' = 'away' AND j ->> 'item' = v_b::text AND j ->> 'text' = 'back on monday';
    v_got := public.seller_text_verdict('away', v_b, md5('an older text'), true);
    v_got := v_got || ',' || public.seller_text_verdict('away', v_b, v_md5, true);
    PERFORM public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'I can come today');
    PERFORM public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'or tomorrow');
  END;
  BEGIN
    IF v_md5 IS NULL OR v_got IS DISTINCT FROM 'stale,applied'
       OR (SELECT count(*) FROM public.messages m
            WHERE m.conversation_id = v_conv AND m.author_kind = 'auto' AND m.sender_id = v_b AND m.state = 'delivered'
              AND m.body = 'back on monday' AND m.seq = 3) <> 1
       OR (SELECT count(*) FROM public.messages m WHERE m.conversation_id = v_conv) <> 4
       OR EXISTS (SELECT 1 FROM public.screening_jobs j
                   WHERE j.item_kind = 'message' AND j.item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv AND m.author_kind = 'auto')) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (b): the Away reply was not written once (verdicts %)', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := (public.seller_away_set(NULL, NULL)) ->> 'away';
    v_got := v_got || ',' || ((public.seller_away_set(NULL, NULL)) ->> 'message');
    v_got := v_got || ',' || ((public.seller_away_set(now() + interval '400 days', 'too far')) ->> 'message');
    -- (c) saved replies
    v_ans := public.saved_reply_set(NULL, 'yes, still available');
    v_reply := (v_ans ->> 'reply')::uuid;
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'false,nothingChanged,badValue' OR v_ans ->> 'state' IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (b, c): Away off answered %, a new reply %', v_got, v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := public.seller_text_verdict('saved_reply', v_reply, md5('yes, still available'), true);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ',' || ((public.saved_reply_set(v_reply, 'yes, still available')) ->> 'state');
    v_got := v_got || ',' || ((public.saved_reply_set(v_reply, 'sorry, it is sold')) ->> 'state');
    v_got := v_got || ',' || ((public.saved_reply_delete(v_reply)) ->> 'ok');
    v_got := v_got || ',' || ((public.saved_reply_delete(v_reply)) ->> 'message');
    FOR v_i IN 1 .. public.screening_dial('saved_replies_max')::integer LOOP
      PERFORM public.saved_reply_set(NULL, 'reply ' || v_i);
    END LOOP;
    v_got := v_got || ',' || ((public.saved_reply_set(NULL, 'one too many')) ->> 'message');
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'applied,passed,pending,true,nothingChanged,savedReplyLimit'
       OR (SELECT count(*) FROM public.saved_replies r WHERE r.user_id = v_b) <> public.screening_dial('saved_replies_max') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (c): the saved replies answered %', v_got;
    END IF;
    -- (d) a starter's answer
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_starter_answer(v_conv, 'price', 'The price is 100.');
    v_got := (public.message_starter_answer(v_conv, 'price', 'The price is 100.')) ->> 'replay';
    v_got := v_got || ',' || ((public.message_starter_answer(v_conv, 'Price!', 'x')) ->> 'code');
  END;
  BEGIN
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_ans ->> 'state' IS DISTINCT FROM 'delivered' OR v_ans ->> 'job' IS NOT NULL
       OR v_got IS DISTINCT FROM 'true,badValue'
       OR NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = (v_ans ->> 'message')::uuid AND m.author_kind = 'auto' AND m.sender_id = v_b)
       OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = (v_ans ->> 'message')::uuid) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (d): the starter''s answer was %, again %', v_ans, v_got;
    END IF;
    -- (e) Seen: the seller has written only automatic messages here
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := coalesce((public.conversation_messages(v_conv, NULL, 50)) ->> 'seen_seq', 'none');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'yes, come today');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ',' || coalesce((public.conversation_messages(v_conv, NULL, 50)) ->> 'seen_seq', 'none');
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'none,' || (SELECT p.last_seen_seq::text FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_a) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (e): Seen answered %', v_got;
    END IF;
    -- (f) reply speed: three buyers of a second ad, answered after 10, 20 and 30 minutes, two days ago
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_c, v_d]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_c, v_d)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_c, v_d]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_c, v_d]) u, unnest(ARRAY['message_send', 'conversation_open']) act;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad2, v_b, v_cat, v_city, v_tag || ' ad two', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad2, v_city, 1);
    SELECT l.public_id INTO v_pub2 FROM public.listings l WHERE l.id = v_ad2;
    FOR v_i IN 1 .. 3 LOOP
      v_conv := (public.message_store((ARRAY[v_a, v_c, v_d])[v_i], v_pub2, NULL, gen_random_uuid(), 'hello') ->> 'conversation')::uuid;
      PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'hi');
      UPDATE public.messages m
         SET state = 'delivered', delivered_at = now(), judged_at = now(),
             created_at = now() - interval '2 days' + CASE WHEN m.sender_id = v_b THEN make_interval(mins => 10 * v_i) ELSE interval '0' END
       WHERE m.conversation_id = v_conv;
      v_convs := v_convs || v_conv;
      IF v_i = 2 THEN
        PERFORM public.reply_speed_core(now(), ARRAY[v_b]);
        v_got := coalesce(public.seller_reply_speed(v_pub2) ->> 'minutes', 'none');
      END IF;
    END LOOP;
    PERFORM public.reply_speed_core(now(), ARRAY[v_b]);
    v_got := v_got || ',' || coalesce(public.seller_reply_speed(v_pub2) ->> 'minutes', 'none');
    v_got := v_got || ',' || coalesce(public.seller_reply_speed('zzzzzzzzzz') ->> 'minutes', 'not there');
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'none,20,not there'
       OR NOT EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id = v_b AND t.reply_count = 3 AND t.reply_minutes = 20) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof (f): reply speed answered %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1f4-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id IN (v_a, v_b, v_c, v_d))
     OR EXISTS (SELECT 1 FROM public.saved_replies r WHERE r.user_id IN (v_a, v_b, v_c, v_d)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1-file-4

REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.seller_away_set(timestamptz, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.seller_away_set(timestamptz, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_reply_set(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saved_reply_set(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_reply_delete(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saved_reply_delete(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_seller_tools() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_seller_tools() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.seller_reply_speed(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seller_reply_speed(text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.message_starter_answer(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_starter_answer(uuid, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.seller_texts_to_judge(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_texts_to_judge(integer) TO service_role;
REVOKE ALL ON FUNCTION public.seller_text_verdict(text, uuid, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_text_verdict(text, uuid, text, boolean) TO service_role;
REVOKE ALL ON FUNCTION public.reply_speed_core(timestamptz, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_core(timestamptz, uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.reply_speed_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_run() TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261219170300') ON CONFLICT DO NOTHING;
