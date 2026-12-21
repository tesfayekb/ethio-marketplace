-- e2e-areas: messages
-- cursor-stage3-x1b file 1 of 5: the message reads (contract 1; INC-1693) (brief docs/governance/briefs/cursor-stage3-x1b.md).
--   1. my_unseen, whole: beside notices, a messages count in panels.account (the conversations the caller is the buyer of) and in
--      panels.selling (the seller of): the unread messages of the conversations that panel's list shows, those the caller has not
--      archived, by my_conversations' own rule (delivered, the other person's, past the caller's seen number), at most 100 as notices are.
--   2. my_conversations, whole: each row gains ended, true when either party ended the conversation.
--   3. conversation_messages, whole: head (the ad's public id and title, the other person's public name) and, only while open is false,
--      closed: the bare code message_gate answers for the caller (message_gate_answer cuts a limit's end off, as the send route reads it).
--   4. listing_messaging (new), the public reader of one ad's messaging by its public id: open for a visitor; own and conversation beside
--      it for a signed-in caller. It reads markets as its owner; no browser role gets a select on that table.
-- PARK (DEC-350): the proof opens the messages pause for its scene in one statement, its value never read; the sentinel's rollback restores it.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after the mark 20261221140000; its own mark is the last
-- line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221140000') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1: the mark 20261221140000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222010000') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1: a mark at or past 20261222010000 is already recorded';
  END IF;
  IF to_regprocedure('public.listing_messaging(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.my_unseen()'))
       IS DISTINCT FROM '5f0d4caa26890424a6a9449219bc311f'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.my_conversations(text,boolean,timestamptz,uuid,integer)'))
       IS DISTINCT FROM '4fa01857edd95059a6ec22651d21e5c7'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.conversation_messages(uuid,bigint,integer)'))
       IS DISTINCT FROM '7805bacf53f70ee1b6bc2aa99876f2bc' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE OR REPLACE FUNCTION public.my_unseen()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx   public.door_ctx := public.door_context('reader');
  v_uid   uuid := v_ctx.uid;
  v_admin bigint;
  v_role  text;
  v_count bigint;
  v_msgs  jsonb := '{}'::jsonb;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_admin := public.notice_panel_unseen(v_uid, 'admin');
  -- cursor-stage3-x1b (INC-1693): the unread messages of the conversations each panel's list shows (my_conversations' rule: not
  -- archived, delivered, the other person's, past the caller's seen number), at most 100 as the notices
  FOREACH v_role IN ARRAY ARRAY['buyer', 'seller'] LOOP
    SELECT count(*) INTO v_count FROM (
      SELECT 1 FROM public.conversation_parties p
        JOIN public.messages m ON m.conversation_id = p.conversation_id AND m.seq > p.last_seen_seq
       WHERE p.user_id = v_uid AND p.role = v_role AND p.archived_at IS NULL
         AND m.state = 'delivered' AND m.sender_id IS DISTINCT FROM v_uid LIMIT 100) c;
    v_msgs := v_msgs || jsonb_build_object(v_role, v_count);
  END LOOP;
  RETURN jsonb_build_object('panels', jsonb_build_object(
    'account', jsonb_build_object('notices', public.notice_panel_unseen(v_uid, 'account'), 'messages', v_msgs -> 'buyer'),
    'selling', jsonb_build_object('notices', public.notice_panel_unseen(v_uid, 'selling'), 'messages', v_msgs -> 'seller'),
    'admin', CASE WHEN v_admin IS NOT NULL THEN jsonb_build_object('notices', v_admin) END));
END
$function$;
COMMENT ON FUNCTION public.my_unseen() IS
  'Cursor stage 3 a1 (contract 4), x1b (INC-1693): how many notices the caller has not seen in each panel, and beside them the unread messages of the conversations that panel''s list shows: account those the caller is the buyer of, selling the seller of, archived ones aside; at most 100 each. The admin count is null for a caller whom notices_staff_scope reaches no staff notice for. Reads only.';
REVOKE ALL ON FUNCTION public.my_unseen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_unseen() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.my_conversations(p_role text, p_archived boolean, p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx := public.door_context('reader');
  v_uid  uuid := v_ctx.uid;
  v_out  jsonb;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_role IS NULL OR p_role NOT IN ('buyer', 'seller') OR p_archived IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- INC-1669: a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT c.id AS conversation, c.listing_id, c.last_message_at, p.last_seen_seq, p.archived_at,
           CASE p.role WHEN 'buyer' THEN c.seller_id ELSE c.buyer_id END AS other_id,
           row_number() OVER (ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC) AS rn
      FROM public.conversation_parties p
      JOIN public.conversations c ON c.id = p.conversation_id
     WHERE p.user_id = v_uid
       AND p.role = p_role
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
                                   AND m.sender_id IS DISTINCT FROM v_uid AND m.seq > g.last_seen_seq),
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
$door$;
COMMENT ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) IS
  'Cursor stage 3 b1 (contract 6), b2 (INC-1669), x1b (INC-1693): the caller''s conversations of one role, kept or archived, newest message first, a page of at most 50 with a further-page flag; a further page starts after the last row''s pair (last_message_at, conversation id), both given or neither; each row names the ad, the other person''s public name, the unread count of their delivered messages and whether either party ended it. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) TO authenticated, service_role;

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
  v_gate  text;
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
                               WHERE b.blocker_id = v_uid AND b.lifted_at IS NULL
                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),
                            -- cursor-stage3-x1 (contract 6): Seen, the other person's last-seen number, only once the reader has written here
                            'seen_seq', CASE WHEN EXISTS (SELECT 1 FROM public.messages w
                                                           WHERE w.conversation_id = v_conv.id AND w.sender_id = v_uid AND w.author_kind = 'person')
                                             THEN (SELECT o.last_seen_seq FROM public.conversation_parties o
                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END)
         || CASE WHEN v_gate IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('closed', public.message_gate_answer(v_gate) -> 'code') END;
END
$door$;
COMMENT ON FUNCTION public.conversation_messages(uuid, bigint, integer) IS
  'Cursor stage 3 b1 (contract 6), b2 (INC-1670), x1, x1b (INC-1693): the messages of one conversation after a sequence number, at most 100: the caller''s own in every state; the other person''s once delivered, with its warning; their hidden ones as a stub without a body only when delivered before they were hidden; whether a message would be accepted now (open) and, when not, the code message_gate answers the caller (closed); the ad and the other person''s public name (head); the caller''s own block (blocked_by_me); Seen, once the caller has written. A non-party gets conversationNotFound, as for a missing conversation. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ the ad page's reader
CREATE FUNCTION public.listing_messaging(p_listing text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx    public.door_ctx := public.door_context('public');
  v_id     uuid;
  v_seller uuid;
  v_status text;
  v_open   boolean := false;
BEGIN
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id, l.seller_id, l.status INTO v_id, v_seller, v_status FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  -- open: the ad takes a first message (message_store's rule for a new conversation) and its market has messaging on (message_gate's);
  -- an ad that is not there and one a visitor may not see answer alike
  IF v_status IN ('active', 'reduced') THEN
    v_open := coalesce((SELECT m.messaging_open FROM public.markets m WHERE m.country_code = public.listing_place_country(v_id)), false);
  END IF;
  IF v_ctx.uid IS NULL THEN
    RETURN jsonb_build_object('open', v_open);
  END IF;
  RETURN jsonb_build_object('open', v_open, 'own', coalesce(v_seller = v_ctx.uid, false),
                            'conversation', (SELECT c.id FROM public.conversations c WHERE c.listing_id = v_id AND c.buyer_id = v_ctx.uid));
END
$door$;
COMMENT ON FUNCTION public.listing_messaging(text) IS
  'Cursor stage 3 x1b (contract 1, INC-1693): what the ad page asks before it offers a message, by the ad''s public id: open (the ad''s market has messaging on and the ad takes a first message) and, for a signed-in caller, own (the ad is the caller''s) and conversation (the caller''s conversation about it as its buyer, or null). An ad not there answers open false. The messages pause is not in open: a send answers paused with its own sentence. Reads only; no dial.';
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.my_unseen()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '94c4f0f808f4269072eff8d45eb50ee9' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: the live body of public.my_unseen is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'public.notice_panel_unseen(v_uid, ''selling''), ''messages'', v_msgs -> ''seller''),', ''))) <> length('public.notice_panel_unseen(v_uid, ''selling''), ''messages'', v_msgs -> ''seller''),') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 4 of public.my_unseen is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'public.notice_panel_unseen(v_uid, ''selling''), ''messages'', v_msgs -> ''seller''),', 'public.notice_panel_unseen(v_uid, ''selling'')),');
  IF (length(v_src) - length(replace(v_src, 'public.notice_panel_unseen(v_uid, ''account''), ''messages'', v_msgs -> ''buyer''),', ''))) <> length('public.notice_panel_unseen(v_uid, ''account''), ''messages'', v_msgs -> ''buyer''),') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 3 of public.my_unseen is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'public.notice_panel_unseen(v_uid, ''account''), ''messages'', v_msgs -> ''buyer''),', 'public.notice_panel_unseen(v_uid, ''account'')),');
  IF (length(v_src) - length(replace(v_src, '  v_admin := public.notice_panel_unseen(v_uid, ''admin'');' || chr(10) || '  -- cursor-stage3-x1b (INC-1693): the unread messages of the conversations each panel''s list shows (my_conversations'' rule: not' || chr(10) || '  -- archived, delivered, the other person''s, past the caller''s seen number), at most 100 as the notices' || chr(10) || '  FOREACH v_role IN ARRAY ARRAY[''buyer'', ''seller''] LOOP' || chr(10) || '    SELECT count(*) INTO v_count FROM (' || chr(10) || '      SELECT 1 FROM public.conversation_parties p' || chr(10) || '        JOIN public.messages m ON m.conversation_id = p.conversation_id AND m.seq > p.last_seen_seq' || chr(10) || '       WHERE p.user_id = v_uid AND p.role = v_role AND p.archived_at IS NULL' || chr(10) || '         AND m.state = ''delivered'' AND m.sender_id IS DISTINCT FROM v_uid LIMIT 100) c;' || chr(10) || '    v_msgs := v_msgs || jsonb_build_object(v_role, v_count);' || chr(10) || '  END LOOP;' || chr(10) || '', ''))) <> length('  v_admin := public.notice_panel_unseen(v_uid, ''admin'');' || chr(10) || '  -- cursor-stage3-x1b (INC-1693): the unread messages of the conversations each panel''s list shows (my_conversations'' rule: not' || chr(10) || '  -- archived, delivered, the other person''s, past the caller''s seen number), at most 100 as the notices' || chr(10) || '  FOREACH v_role IN ARRAY ARRAY[''buyer'', ''seller''] LOOP' || chr(10) || '    SELECT count(*) INTO v_count FROM (' || chr(10) || '      SELECT 1 FROM public.conversation_parties p' || chr(10) || '        JOIN public.messages m ON m.conversation_id = p.conversation_id AND m.seq > p.last_seen_seq' || chr(10) || '       WHERE p.user_id = v_uid AND p.role = v_role AND p.archived_at IS NULL' || chr(10) || '         AND m.state = ''delivered'' AND m.sender_id IS DISTINCT FROM v_uid LIMIT 100) c;' || chr(10) || '    v_msgs := v_msgs || jsonb_build_object(v_role, v_count);' || chr(10) || '  END LOOP;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 2 of public.my_unseen is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_admin := public.notice_panel_unseen(v_uid, ''admin'');' || chr(10) || '  -- cursor-stage3-x1b (INC-1693): the unread messages of the conversations each panel''s list shows (my_conversations'' rule: not' || chr(10) || '  -- archived, delivered, the other person''s, past the caller''s seen number), at most 100 as the notices' || chr(10) || '  FOREACH v_role IN ARRAY ARRAY[''buyer'', ''seller''] LOOP' || chr(10) || '    SELECT count(*) INTO v_count FROM (' || chr(10) || '      SELECT 1 FROM public.conversation_parties p' || chr(10) || '        JOIN public.messages m ON m.conversation_id = p.conversation_id AND m.seq > p.last_seen_seq' || chr(10) || '       WHERE p.user_id = v_uid AND p.role = v_role AND p.archived_at IS NULL' || chr(10) || '         AND m.state = ''delivered'' AND m.sender_id IS DISTINCT FROM v_uid LIMIT 100) c;' || chr(10) || '    v_msgs := v_msgs || jsonb_build_object(v_role, v_count);' || chr(10) || '  END LOOP;' || chr(10) || '', '  v_admin := public.notice_panel_unseen(v_uid, ''admin'');' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_admin bigint;' || chr(10) || '  v_role  text;' || chr(10) || '  v_count bigint;' || chr(10) || '  v_msgs  jsonb := ''{}''::jsonb;' || chr(10) || 'BEGIN', ''))) <> length('  v_admin bigint;' || chr(10) || '  v_role  text;' || chr(10) || '  v_count bigint;' || chr(10) || '  v_msgs  jsonb := ''{}''::jsonb;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 1 of public.my_unseen is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_admin bigint;' || chr(10) || '  v_role  text;' || chr(10) || '  v_count bigint;' || chr(10) || '  v_msgs  jsonb := ''{}''::jsonb;' || chr(10) || 'BEGIN', '  v_admin bigint;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '5f0d4caa26890424a6a9449219bc311f' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: public.my_unseen differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.my_conversations(text,boolean,timestamptz,uuid,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'cddbe942b3114319f2f50077d93423e8' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: the live body of public.my_conversations is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                     ''archived'', g.archived_at IS NOT NULL,' || chr(10) || '                     -- cursor-stage3-x1b (INC-1693): ended by either party is ended for both' || chr(10) || '                     ''ended'', EXISTS (SELECT 1 FROM public.conversation_parties e' || chr(10) || '                                       WHERE e.conversation_id = g.conversation AND e.ended_at IS NOT NULL)) ORDER BY', ''))) <> length('                     ''archived'', g.archived_at IS NOT NULL,' || chr(10) || '                     -- cursor-stage3-x1b (INC-1693): ended by either party is ended for both' || chr(10) || '                     ''ended'', EXISTS (SELECT 1 FROM public.conversation_parties e' || chr(10) || '                                       WHERE e.conversation_id = g.conversation AND e.ended_at IS NOT NULL)) ORDER BY') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 1 of public.my_conversations is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '                     ''archived'', g.archived_at IS NOT NULL,' || chr(10) || '                     -- cursor-stage3-x1b (INC-1693): ended by either party is ended for both' || chr(10) || '                     ''ended'', EXISTS (SELECT 1 FROM public.conversation_parties e' || chr(10) || '                                       WHERE e.conversation_id = g.conversation AND e.ended_at IS NOT NULL)) ORDER BY', '                     ''archived'', g.archived_at IS NOT NULL) ORDER BY');
  IF md5(v_src) IS DISTINCT FROM '4fa01857edd95059a6ec22651d21e5c7' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: public.my_conversations differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'b4fef605352f00a61635218098bbc9cd' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: the live body of public.conversation_messages is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END)' || chr(10) || '         || CASE WHEN v_gate IS NULL THEN ''{}''::jsonb ELSE jsonb_build_object(''closed'', public.message_gate_answer(v_gate) -> ''code'') END;', ''))) <> length('                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END)' || chr(10) || '         || CASE WHEN v_gate IS NULL THEN ''{}''::jsonb ELSE jsonb_build_object(''closed'', public.message_gate_answer(v_gate) -> ''code'') END;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 3 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END)' || chr(10) || '         || CASE WHEN v_gate IS NULL THEN ''{}''::jsonb ELSE jsonb_build_object(''closed'', public.message_gate_answer(v_gate) -> ''code'') END;', '                                                    WHERE o.conversation_id = v_conv.id AND o.user_id <> v_uid) END);');
  IF (length(v_src) - length(replace(v_src, '  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark' || chr(10) || '  -- cursor-stage3-x1b (INC-1693): closed, only while open is false, is that answer''s bare code for the caller, the one the send' || chr(10) || '  -- route answers a message with (the screen''s sentence for blocked names nobody); head is what the thread''s top shows' || chr(10) || '  v_gate := public.message_gate(v_uid, v_conv.listing_id, v_conv.id);' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', v_gate IS NULL,' || chr(10) || '                            ''head'', (SELECT jsonb_build_object(''listing'', l.public_id, ''title'', l.title, ''other_name'',' || chr(10) || '                                              public.seller_public_alias(CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END))' || chr(10) || '                                       FROM public.listings l WHERE l.id = v_conv.listing_id),', ''))) <> length('  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark' || chr(10) || '  -- cursor-stage3-x1b (INC-1693): closed, only while open is false, is that answer''s bare code for the caller, the one the send' || chr(10) || '  -- route answers a message with (the screen''s sentence for blocked names nobody); head is what the thread''s top shows' || chr(10) || '  v_gate := public.message_gate(v_uid, v_conv.listing_id, v_conv.id);' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', v_gate IS NULL,' || chr(10) || '                            ''head'', (SELECT jsonb_build_object(''listing'', l.public_id, ''title'', l.title, ''other_name'',' || chr(10) || '                                              public.seller_public_alias(CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END))' || chr(10) || '                                       FROM public.listings l WHERE l.id = v_conv.listing_id),') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 2 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark' || chr(10) || '  -- cursor-stage3-x1b (INC-1693): closed, only while open is false, is that answer''s bare code for the caller, the one the send' || chr(10) || '  -- route answers a message with (the screen''s sentence for blocked names nobody); head is what the thread''s top shows' || chr(10) || '  v_gate := public.message_gate(v_uid, v_conv.listing_id, v_conv.id);' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', v_gate IS NULL,' || chr(10) || '                            ''head'', (SELECT jsonb_build_object(''listing'', l.public_id, ''title'', l.title, ''other_name'',' || chr(10) || '                                              public.seller_public_alias(CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END))' || chr(10) || '                                       FROM public.listings l WHERE l.id = v_conv.listing_id),', '  -- cursor-stage3-x1 (DEC-682): open is the gate''s answer for this conversation; blocked_by_me is the blocker''s own mark, so the' || chr(10) || '  -- blocked person reads a closed conversation as any other, never "blocked"' || chr(10) || '  RETURN jsonb_build_object(''messages'', v_items, ''open'', public.message_gate(v_uid, v_conv.listing_id, v_conv.id) IS NULL,');
  IF (length(v_src) - length(replace(v_src, '  v_items jsonb;' || chr(10) || '  v_gate  text;' || chr(10) || 'BEGIN', ''))) <> length('  v_items jsonb;' || chr(10) || '  v_gate  text;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: change 1 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_items jsonb;' || chr(10) || '  v_gate  text;' || chr(10) || 'BEGIN', '  v_items jsonb;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '7805bacf53f70ee1b6bc2aa99876f2bc' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 post: public.conversation_messages differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: each reader's grants and flags, the four bodies; no browser role has a select on markets.
--   (b) listing_messaging before any conversation: a visitor reads open alone, the owner own, the buyer no conversation; an id that is no ad's
--       and one of no ad's form answer alike.
--   (c) my_unseen: a buyer's message counts once under the seller's selling; the seller's two answers count under the buyer's account, a
--       pending one never; an archived conversation is not counted; a stranger has none.
--   (d) the head, ended false, no closed key while open; a stranger is refused the conversation and lists none.
--   (e) after a block and after an end: closed is the gate's code for both people; ended is true for both; a limit's code comes bare.
--   (f) an ad that is paused, and a market switched off: open is false.
-- >>> BEGIN PROOF cursor-stage3-x1b-file-1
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
  v_c      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_conv   uuid;
  v_ans    jsonb;
  v_two    jsonb;
  v_got    text;
  v_rule   text;
  v_block  uuid;
  v_fn     text;
BEGIN
  -- (a) the catalog
  FOREACH v_fn IN ARRAY ARRAY['public.my_unseen()', 'public.my_conversations(text,boolean,timestamptz,uuid,integer)',
                              'public.conversation_messages(uuid,bigint,integer)', 'public.listing_messaging(text)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn = 'public.listing_messaging(text)')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_unseen()'::regprocedure), chr(13), '')) IS DISTINCT FROM '94c4f0f808f4269072eff8d45eb50ee9'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_conversations(text,boolean,timestamptz,uuid,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'cddbe942b3114319f2f50077d93423e8'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'b4fef605352f00a61635218098bbc9cd'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.listing_messaging(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'e9ca273c03d84c666a217ebf96401277' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (a): a body differs from the one this file declares';
  END IF;
  IF has_any_column_privilege('anon', 'public.markets', 'SELECT') OR has_any_column_privilege('authenticated', 'public.markets', 'SELECT') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (a): a browser role has a select on markets';
  END IF;

  BEGIN
    -- the scratch scene: the buyer v_a, the seller v_b with the live ad v_ad, the stranger v_c; a scratch market with messaging on
    v_tag := 'e2e-mig-s3x1bf1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000
      FROM unnest(ARRAY[v_a, v_b, v_c]) u,
           unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark', 'message_report', 'seller_tools']) act
    ON CONFLICT DO NOTHING;
    -- the gate reads the switch itself, so no scratch row can stand for it: opened for the scene's people inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- (b) before any conversation
    v_two := jsonb_build_object('visitor', public.listing_messaging(v_pub), 'visitor_none', public.listing_messaging('2222222222'));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_two := v_two || jsonb_build_object('owner', public.listing_messaging(v_pub));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_two := v_two || jsonb_build_object('buyer', public.listing_messaging(v_pub), 'none', public.listing_messaging('2222222222'),
                                         'form', public.listing_messaging('NOT-AN-ID'), 'null', public.listing_messaging(NULL));
  END;
  BEGIN
    IF v_two IS DISTINCT FROM jsonb_build_object(
         'visitor', '{"open": true}'::jsonb, 'visitor_none', '{"open": false}'::jsonb,
         'owner', '{"open": true, "own": true, "conversation": null}'::jsonb,
         'buyer', '{"open": true, "own": false, "conversation": null}'::jsonb,
         'none', '{"open": false, "own": false, "conversation": null}'::jsonb,
         'form', '{"open": false, "own": false, "conversation": null}'::jsonb,
         'null', '{"open": false, "own": false, "conversation": null}'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (b): before a conversation listing_messaging answered %', v_two;
    END IF;
    -- (c) the buyer writes (seq 1), delivered as a judge would
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_conv AND seq = 1;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_two := jsonb_build_object('seller', public.my_unseen() -> 'panels');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_two := v_two || jsonb_build_object('buyer', public.my_unseen() -> 'panels', 'page', public.listing_messaging(v_pub));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_two := v_two || jsonb_build_object('stranger', public.my_unseen() -> 'panels', 'stranger_page', public.listing_messaging(v_pub));
  END;
  BEGIN
    IF v_conv IS NULL OR v_two #>> '{seller,selling,messages}' IS DISTINCT FROM '1' OR v_two #>> '{seller,account,messages}' IS DISTINCT FROM '0'
       OR v_two #>> '{buyer,account,messages}' IS DISTINCT FROM '0' OR v_two #>> '{buyer,selling,messages}' IS DISTINCT FROM '0'
       OR v_two #>> '{stranger,account,messages}' IS DISTINCT FROM '0' OR v_two #>> '{stranger,selling,messages}' IS DISTINCT FROM '0'
       OR v_two #>> '{seller,selling,notices}' IS NULL OR jsonb_typeof(v_two #> '{seller,admin}') IS DISTINCT FROM 'null' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (c): after the buyer''s message my_unseen answered %', v_two;
    END IF;
    IF v_two #>> '{page,conversation}' IS DISTINCT FROM v_conv::text OR v_two #>> '{page,own}' IS DISTINCT FROM 'false'
       OR jsonb_typeof(v_two #> '{stranger_page,conversation}') IS DISTINCT FROM 'null' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (c): with a conversation listing_messaging answered %', v_two;
    END IF;
    -- the seller answers twice (seq 2 and 3), delivered; a third waits for the judge (seq 4)
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'yes it is');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'come tomorrow');
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_conv AND seq IN (2, 3);
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'or the day after');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := public.my_unseen() #>> '{panels,account,messages}';
    v_ans := public.conversation_archive(v_conv, true);
  END;
  BEGIN
    v_got := v_got || ',' || (public.my_unseen() #>> '{panels,account,messages}');
    v_two := jsonb_build_object('archived', public.my_conversations('buyer', true, NULL, NULL, 20) -> 'rows', 'kept', public.my_conversations('buyer', false, NULL, NULL, 20) -> 'rows');
    v_ans := public.conversation_archive(v_conv, false);
  END;
  BEGIN
    v_got := v_got || ',' || (public.my_unseen() #>> '{panels,account,messages}');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ',' || (public.my_unseen() #>> '{panels,selling,messages}');
    IF v_got IS DISTINCT FROM '2,0,2,0' OR jsonb_array_length(v_two -> 'archived') <> 1 OR jsonb_array_length(v_two -> 'kept') <> 0
       OR v_two #>> '{archived,0,unread}' IS DISTINCT FROM '2' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (c): the counts after the seller''s answers, archived and back were %, the lists %', v_got, v_two;
    END IF;
    -- (d) open: the head, no closed key, ended false; the stranger
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_two := jsonb_build_object('thread', public.conversation_messages(v_conv, NULL, 50) - 'messages',
                                'row', public.my_conversations('buyer', false, NULL, NULL, 20) #> '{rows,0}');
    IF (v_two #>> '{thread,open}')::boolean IS NOT TRUE OR (v_two -> 'thread') ? 'closed'
       OR v_two #> '{thread,head}' IS DISTINCT FROM jsonb_build_object('listing', v_pub, 'title', v_tag || ' ad', 'other_name', public.seller_public_alias(v_b))
       OR public.seller_public_alias(v_b) IS NULL OR v_two #>> '{row,ended}' IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (d): the open conversation answered %', v_two;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_got := (jsonb_array_length(public.my_conversations('buyer', false, NULL, NULL, 20) -> 'rows')
              + jsonb_array_length(public.my_conversations('seller', false, NULL, NULL, 20) -> 'rows'))::text;
    BEGIN
      PERFORM public.conversation_messages(v_conv, NULL, 50);
      v_got := v_got || ',answered';
    EXCEPTION WHEN OTHERS THEN
      v_got := v_got || ',' || CASE WHEN SQLERRM LIKE '%conversationNotFound%' THEN 'conversationNotFound' ELSE SQLERRM END;
    END;
    IF v_got IS DISTINCT FROM '0,conversationNotFound' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (d): the stranger got %', v_got;
    END IF;
    -- (e) the seller blocks the buyer
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.conversation_block(v_conv);
  END;
  BEGIN
    v_two := jsonb_build_object('seller', public.conversation_messages(v_conv, NULL, 50) - 'messages');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_two := v_two || jsonb_build_object('buyer', public.conversation_messages(v_conv, NULL, 50) - 'messages',
                                         'row', public.my_conversations('buyer', false, NULL, NULL, 20) #> '{rows,0}');
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_two #>> '{seller,open}' IS DISTINCT FROM 'false' OR v_two #>> '{buyer,open}' IS DISTINCT FROM 'false'
       OR v_two #>> '{seller,closed}' IS DISTINCT FROM 'blocked' OR v_two #>> '{buyer,closed}' IS DISTINCT FROM 'blocked'
       OR v_two #>> '{buyer,blocked_by_me}' IS DISTINCT FROM 'false' OR v_two #>> '{row,ended}' IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (e): under a block the readers answered %', v_two;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT b.id INTO v_block FROM public.conversation_blocks b WHERE b.conversation_id = v_conv AND b.blocker_id = v_b AND b.blocked_id = v_a;
    v_got := public.conversation_unblock_staff(v_block, 'e2e-mig: lifted');
    -- the buyer ends the conversation
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.conversation_end(v_conv);
  END;
  BEGIN
    v_two := jsonb_build_object('buyer', public.conversation_messages(v_conv, NULL, 50) - 'messages',
                                'buyer_row', public.my_conversations('buyer', false, NULL, NULL, 20) #> '{rows,0}');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_two := v_two || jsonb_build_object('seller', public.conversation_messages(v_conv, NULL, 50) - 'messages',
                                         'seller_row', public.my_conversations('seller', false, NULL, NULL, 20) #> '{rows,0}');
    IF v_got IS DISTINCT FROM 'lifted' OR (v_ans ->> 'ok')::boolean IS NOT TRUE
       OR v_two #>> '{buyer,closed}' IS DISTINCT FROM 'conversationEnded' OR v_two #>> '{seller,closed}' IS DISTINCT FROM 'conversationEnded'
       OR v_two #>> '{buyer_row,ended}' IS DISTINCT FROM 'true' OR v_two #>> '{seller_row,ended}' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (e): after an end (the unblock %) the readers answered %', v_got, v_two;
    END IF;
    -- a messaging limit: the proof's conversation is opened again, and the buyer gets two strikes in the window
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.conversation_parties p SET ended_at = NULL WHERE p.conversation_id = v_conv;
    SELECT p.code INTO v_rule FROM public.screening_policy p WHERE p.kind = 'rule' ORDER BY p.code LIMIT 1;
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), v_rule, now() - interval '1 day');
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), v_rule, NULL);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_two := public.conversation_messages(v_conv, NULL, 50) - 'messages';
  END;
  BEGIN
    IF v_rule IS NULL OR v_two ->> 'closed' IS DISTINCT FROM 'messagingLimited' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (e): the limited buyer reads %', v_two;
    END IF;
    -- (f) the ad paused, then live in a market switched off
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.listings SET status = 'paused' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_two := jsonb_build_object('paused', public.listing_messaging(v_pub));
    UPDATE public.listings SET status = 'active' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_two := v_two || jsonb_build_object('live', public.listing_messaging(v_pub));
    UPDATE public.markets SET messaging_open = false WHERE country_code = v_code;
    v_two := v_two || jsonb_build_object('market_off', public.listing_messaging(v_pub));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_two := v_two || jsonb_build_object('buyer_off', public.listing_messaging(v_pub));
  END;
  BEGIN
    IF v_two IS DISTINCT FROM jsonb_build_object('paused', '{"open": false}'::jsonb, 'live', '{"open": true}'::jsonb, 'market_off', '{"open": false}'::jsonb,
                                                 'buyer_off', jsonb_build_object('open', false, 'own', false, 'conversation', v_conv)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof (f): listing_messaging answered %', v_two;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1b-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1b-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1bf1-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.conversations c WHERE c.buyer_id = v_a)
     OR EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id IN (v_a, v_b)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1b-file-1

REVOKE ALL ON FUNCTION public.my_unseen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_unseen() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261222010000') ON CONFLICT DO NOTHING;
