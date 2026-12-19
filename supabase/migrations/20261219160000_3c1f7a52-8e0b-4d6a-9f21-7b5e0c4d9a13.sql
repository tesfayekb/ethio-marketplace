-- e2e-areas: messages
-- cursor-stage3-x1 file 1 of 5: the notices (brief docs/governance/briefs/cursor-stage3-x1.md, contract 8; INC-1675). First of the five
-- because the ladder, the reports and the questions each tell a person through one of these events (cores, callers, doors: G74).
--   1. notice_events: messages.received retired, its rows removed (its notices with their outbox rows, its channel row, the event);
--      eight new member events, each with its e-mail row: messages.received_buying, messages.received_selling, standing.strike,
--      standing.limit, messages.report_closed, ads.saved_gone, questions.to_answer, questions.published. The strike and the limit are
--      required (locked; their e-mail may not be muted, DEC-664).
--   2. screening_dials: message_mail_pace_minutes 30 (5 to 240) and message_remind_days 7 (1 to 30), site rows sealed with their limits.
--   3. message_mail_pace (new): one row per person for the paced e-mail (DEC-675). The outbox trigger notice_outbox_pace holds a message
--      e-mail for the pace and drops it while the person was told and has not returned since; the parties' trigger message_mail_returned
--      marks a return when the person's read mark rises, and skips that person's message e-mail still waiting.
--   4. message_notify_received, whole: the receiver's side names the event (messages.received_selling to the seller, with the ad's id;
--      messages.received_buying to the buyer, with no ad).
--   5. message_remind_core (new) with message_remind_run (new): one reminder per conversation still unopened 7 days after a delivered
--      message (DEC-676), outside the pace; the minute run calls message_remind_run.
--   6. saved_gone_notify (new, a trigger on listings): a saved ad sold, closed or removed tells each person who saved it, once per ad.
-- No e-mail carries a message's text (DEC-656): the facts name the conversation, and the seller's the ad, never the words.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after cursor-stage3-b2 file 4 (the mark 20261219020300);
-- its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261219020300') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1: the mark 20261219020300 of cursor-stage3-b2 file 4 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219170000') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1: a mark at or past 20261219170000 is already recorded';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.notice_events e WHERE e.event = 'messages.received')
     OR EXISTS (SELECT 1 FROM public.notice_events e
                 WHERE e.event IN ('messages.received_buying', 'messages.received_selling', 'standing.strike', 'standing.limit',
                                   'messages.report_closed', 'ads.saved_gone', 'questions.to_answer', 'questions.published')) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1: the events are not the ones this file changes';
  END IF;
  IF to_regclass('public.message_mail_pace') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial IN ('message_mail_pace_minutes', 'message_remind_days')) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_notify_received(uuid)'::regprocedure)
     IS DISTINCT FROM 'e1a39f46d6224b573501df0351a6b040' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1: the live body of public.message_notify_received is not the one this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the events
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('ads.saved_gone', 'member', NULL, NULL, 20, 'ads', 'routine', 'account', false),
  ('messages.received_buying', 'member', NULL, NULL, 20, 'messages', 'important', 'account', false),
  ('messages.received_selling', 'member', NULL, NULL, 20, 'messages', 'important', 'selling', false),
  ('messages.report_closed', 'member', NULL, NULL, 20, 'messages', 'routine', 'account', false),
  ('questions.published', 'member', NULL, NULL, 20, 'community', 'routine', 'account', false),
  ('questions.to_answer', 'member', NULL, NULL, 20, 'community', 'important', 'selling', false),
  ('standing.limit', 'member', NULL, NULL, 20, 'account', 'urgent', 'account', true),
  ('standing.strike', 'member', NULL, NULL, 20, 'account', 'urgent', 'account', true);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled)
SELECT e.event, 'email', NOT e.locked, true
  FROM public.notice_events e
 WHERE e.event IN ('ads.saved_gone', 'messages.received_buying', 'messages.received_selling', 'messages.report_closed',
                   'questions.published', 'questions.to_answer', 'standing.limit', 'standing.strike');

-- messages.received retired: its notices (their outbox rows go with them), its channel row, the event
DELETE FROM public.notice_outbox o WHERE o.notice_id IN (SELECT n.id FROM public.notices n WHERE n.event = 'messages.received');
DELETE FROM public.notices n WHERE n.event = 'messages.received';
DELETE FROM public.notice_event_channels ec WHERE ec.event = 'messages.received';
DELETE FROM public.notice_events e WHERE e.event = 'messages.received';

-- ------------------------------------------------------------ 2. the pace's two dials (site rows, sealed with their limits)
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('message_mail_pace_minutes', NULL, 30, 5, 240, false, true),
  ('message_remind_days', NULL, 7, 1, 30, false, true);

-- ------------------------------------------------------------ 3. the paced e-mail
CREATE TABLE public.message_mail_pace (
  user_id           uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  mailed_at         timestamptz NULL,
  returned_at       timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.message_mail_pace IS
  'Cursor stage 3 x1 (contract 8, DEC-675): one row per person: when a message e-mail was last queued for them and when they last returned (their read mark rose). Written by the triggers notice_outbox_pace and message_mail_returned alone. Service role only.';
CREATE TRIGGER message_mail_pace_updated_at BEFORE UPDATE ON public.message_mail_pace
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.message_mail_pace FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.message_mail_pace TO service_role;
ALTER TABLE public.message_mail_pace ENABLE ROW LEVEL SECURITY;
CREATE POLICY message_mail_pace_deny_select ON public.message_mail_pace FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY message_mail_pace_deny_insert ON public.message_mail_pace FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY message_mail_pace_deny_update ON public.message_mail_pace FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY message_mail_pace_deny_delete ON public.message_mail_pace FOR DELETE TO anon, authenticated USING (false);

CREATE FUNCTION public.notice_outbox_pace()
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
  IF v_event IS NULL OR v_event NOT IN ('messages.received_buying', 'messages.received_selling') THEN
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
$pace$;
COMMENT ON FUNCTION public.notice_outbox_pace() IS
  'Cursor stage 3 x1 (contract 8, DEC-675): before a message e-mail row enters the outbox: the first after the person''s last return waits the pace dial (message_mail_pace_minutes); any other is dropped until the person returns. The reminder (facts kind reminder) and every other event pass untouched. A trigger; no caller.';
REVOKE ALL ON FUNCTION public.notice_outbox_pace() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_pace() TO service_role;
CREATE TRIGGER notice_outbox_pace BEFORE INSERT ON public.notice_outbox
  FOR EACH ROW EXECUTE FUNCTION public.notice_outbox_pace();

CREATE FUNCTION public.message_mail_returned()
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
                          WHERE n.user_id = NEW.user_id AND n.event IN ('messages.received_buying', 'messages.received_selling')
                            AND n.facts ->> 'kind' IS DISTINCT FROM 'reminder');
  RETURN NULL;
END
$returned$;
COMMENT ON FUNCTION public.message_mail_returned() IS
  'Cursor stage 3 x1 (contract 8, DEC-675): after a party''s read mark rises (conversation_seen, or the store on the person''s own message): the person returned; their message e-mail still waiting is skipped (last_failure returned). A trigger; no caller.';
REVOKE ALL ON FUNCTION public.message_mail_returned() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_mail_returned() TO service_role;
CREATE TRIGGER message_mail_returned AFTER UPDATE OF last_seen_seq ON public.conversation_parties
  FOR EACH ROW EXECUTE FUNCTION public.message_mail_returned();

-- ------------------------------------------------------------ 4. message_notify_received, whole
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
BEGIN
  SELECT * INTO v_msg FROM public.messages m WHERE m.id = p_message;
  IF NOT FOUND OR v_msg.state <> 'delivered' OR v_msg.sender_id IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT * INTO v_conv FROM public.conversations c WHERE c.id = v_msg.conversation_id;
  -- the receiver: the party who did not write it
  v_to := CASE WHEN v_msg.sender_id = v_conv.buyer_id THEN v_conv.seller_id ELSE v_conv.buyer_id END;
  IF v_to IS NULL THEN
    RETURN NULL;
  END IF;
  -- one notice per conversation while it is unseen: unseen after the later of the receiver's marks of the event's panel and of the member
  -- audience, as notice_panel_unseen reads it
  -- the receiver's side names the event: a seller hears from a buyer (the Selling panel), a buyer from a seller (Account)
  v_event := CASE WHEN v_to = v_conv.seller_id THEN 'messages.received_selling' ELSE 'messages.received_buying' END;
  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = v_event;
  SELECT max(s.seen_at) INTO v_seen FROM public.notice_seen s WHERE s.user_id = v_to AND s.audience IN (v_panel, 'member');
  IF EXISTS (SELECT 1 FROM public.notices n
              WHERE n.user_id = v_to AND n.event = v_event AND n.facts ->> 'conversation' = v_conv.id::text
                AND (v_seen IS NULL OR n.created_at > v_seen)) THEN
    RETURN NULL;
  END IF;
  -- the seller's notice names the seller's own ad by its id (the notice words' ad link); the buyer's names none
  v_pub := CASE WHEN v_event = 'messages.received_selling' THEN v_conv.listing_id::text END;
  -- a member event names no country (notify_emit's own law); the facts never carry the text
  RETURN public.notify_emit(v_event, v_to, NULL, v_conv.id::text || ':' || v_msg.seq::text,
                            jsonb_build_object('conversation', v_conv.id::text)
                            || CASE WHEN v_pub IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('listing', v_pub) END);
END
$notify$;
COMMENT ON FUNCTION public.message_notify_received(uuid) IS
  'Cursor stage 3 x1 (contract 8): the receiver''s notice of a delivered message, through notify_emit: messages.received_selling to the seller (facts: the conversation and the ad''s id), messages.received_buying to the buyer (facts: the conversation); its cause the conversation and the message''s number; none while the receiver has an unseen notice of that event about the conversation. NULL when nothing is written. Called by screening_apply and message_fallback. Service role only.';
REVOKE ALL ON FUNCTION public.message_notify_received(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_notify_received(uuid) TO service_role;

-- ------------------------------------------------------------ 5. the reminder of a conversation still unopened
CREATE INDEX messages_delivered_at_idx ON public.messages (delivered_at) WHERE state = 'delivered';

CREATE FUNCTION public.message_remind_core(p_at timestamptz, p_only uuid[])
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
    SELECT DISTINCT pt.conversation_id, pt.user_id, pt.role, c.listing_id
      FROM public.messages m
      JOIN public.conversation_parties pt ON pt.conversation_id = m.conversation_id AND pt.user_id IS DISTINCT FROM m.sender_id
      JOIN public.conversations c ON c.id = m.conversation_id
     WHERE m.state = 'delivered'
       AND m.delivered_at <= v_at - make_interval(days => v_days)
       AND m.delivered_at > v_at - make_interval(days => v_days + 1)
       AND m.seq > pt.last_seen_seq
       AND (p_only IS NULL OR m.conversation_id = ANY (p_only))
       AND NOT EXISTS (SELECT 1 FROM public.notices n
                        WHERE n.user_id = pt.user_id AND n.cause = 'remind:' || pt.conversation_id::text
                          AND n.event IN ('messages.received_buying', 'messages.received_selling'))
  LOOP
    PERFORM public.notify_emit(CASE WHEN v_row.role = 'seller' THEN 'messages.received_selling' ELSE 'messages.received_buying' END,
                               v_row.user_id, NULL, 'remind:' || v_row.conversation_id::text,
                               jsonb_build_object('conversation', v_row.conversation_id::text, 'kind', 'reminder')
                               || CASE WHEN v_row.role = 'seller' THEN jsonb_build_object('listing', v_row.listing_id::text) ELSE '{}'::jsonb END);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END
$remind$;
COMMENT ON FUNCTION public.message_remind_core(timestamptz, uuid[]) IS
  'Cursor stage 3 x1 (contract 8, DEC-676): as of p_at (now when null), for the conversations p_only names (every one when null), one reminder notice to each party with a message of the other still unread, delivered between message_remind_days and one day more ago; the e-mail goes outside the pace; never the text. Answers how many were told. Service role only.';
REVOKE ALL ON FUNCTION public.message_remind_core(timestamptz, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_remind_core(timestamptz, uuid[]) TO service_role;
CREATE FUNCTION public.message_remind_run()
RETURNS integer
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $run$
  SELECT public.message_remind_core(NULL, NULL)
$run$;
COMMENT ON FUNCTION public.message_remind_run() IS
  'Cursor stage 3 x1 (contract 8, DEC-676): message_remind_core over every conversation, now. Called by the minute run. Service role only.';
REVOKE ALL ON FUNCTION public.message_remind_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_remind_run() TO service_role;

-- ------------------------------------------------------------ 6. a saved ad gone
CREATE FUNCTION public.saved_gone_notify()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $gone$
DECLARE
  v_user uuid;
BEGIN
  IF NEW.status IS NOT DISTINCT FROM OLD.status OR NEW.status NOT IN ('sold', 'closed', 'removed')
     OR OLD.status NOT IN ('active', 'reduced', 'paused') THEN
    RETURN NULL;
  END IF;
  FOR v_user IN
    SELECT s.user_id FROM public.saved_listings s JOIN public.profiles p ON p.user_id = s.user_id
     WHERE s.listing_id = NEW.id AND s.user_id <> NEW.seller_id
  LOOP
    PERFORM public.notify_emit('ads.saved_gone', v_user, NULL, 'gone:' || NEW.id::text, jsonb_build_object('state', NEW.status));
  END LOOP;
  RETURN NULL;
END
$gone$;
COMMENT ON FUNCTION public.saved_gone_notify() IS
  'Cursor stage 3 x1 (contract 8): after an ad leaves the public for sold, closed or removed, each person who saved it (its seller aside) is told ads.saved_gone once per ad (the cause gone:<ad>), the facts its new state. A trigger; no caller.';
REVOKE ALL ON FUNCTION public.saved_gone_notify() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_gone_notify() TO service_role;
CREATE TRIGGER saved_gone_notify AFTER UPDATE OF status ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.saved_gone_notify();

-- ------------------------------------------------------------ the post-check: the body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_notify_received(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '125d8e389ad2c84b08e46efaddaeeff8' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: the live body of public.message_notify_received is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'RETURN public.notify_emit(v_event, v_to,', ''))) <> length('RETURN public.notify_emit(v_event, v_to,') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: change 5 of public.message_notify_received is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'RETURN public.notify_emit(v_event, v_to,', 'RETURN public.notify_emit(''messages.received'', v_to,');
  IF (length(v_src) - length(replace(v_src, '  -- the seller''s notice names the seller''s own ad by its id (the notice words'' ad link); the buyer''s names none' || chr(10) || '  v_pub := CASE WHEN v_event = ''messages.received_selling'' THEN v_conv.listing_id::text END;', ''))) <> length('  -- the seller''s notice names the seller''s own ad by its id (the notice words'' ad link); the buyer''s names none' || chr(10) || '  v_pub := CASE WHEN v_event = ''messages.received_selling'' THEN v_conv.listing_id::text END;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: change 4 of public.message_notify_received is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- the seller''s notice names the seller''s own ad by its id (the notice words'' ad link); the buyer''s names none' || chr(10) || '  v_pub := CASE WHEN v_event = ''messages.received_selling'' THEN v_conv.listing_id::text END;', '  SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_conv.listing_id;');
  IF (length(v_src) - length(replace(v_src, 'WHERE n.user_id = v_to AND n.event = v_event AND', ''))) <> length('WHERE n.user_id = v_to AND n.event = v_event AND') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: change 3 of public.message_notify_received is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'WHERE n.user_id = v_to AND n.event = v_event AND', 'WHERE n.user_id = v_to AND n.event = ''messages.received'' AND');
  IF (length(v_src) - length(replace(v_src, '  -- the receiver''s side names the event: a seller hears from a buyer (the Selling panel), a buyer from a seller (Account)' || chr(10) || '  v_event := CASE WHEN v_to = v_conv.seller_id THEN ''messages.received_selling'' ELSE ''messages.received_buying'' END;' || chr(10) || '  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = v_event;', ''))) <> length('  -- the receiver''s side names the event: a seller hears from a buyer (the Selling panel), a buyer from a seller (Account)' || chr(10) || '  v_event := CASE WHEN v_to = v_conv.seller_id THEN ''messages.received_selling'' ELSE ''messages.received_buying'' END;' || chr(10) || '  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = v_event;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: change 2 of public.message_notify_received is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- the receiver''s side names the event: a seller hears from a buyer (the Selling panel), a buyer from a seller (Account)' || chr(10) || '  v_event := CASE WHEN v_to = v_conv.seller_id THEN ''messages.received_selling'' ELSE ''messages.received_buying'' END;' || chr(10) || '  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = v_event;', '  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = ''messages.received'';');
  IF (length(v_src) - length(replace(v_src, '  v_pub   text;' || chr(10) || '  v_event text;' || chr(10) || 'BEGIN', ''))) <> length('  v_pub   text;' || chr(10) || '  v_event text;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: change 1 of public.message_notify_received is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_pub   text;' || chr(10) || '  v_event text;' || chr(10) || 'BEGIN', '  v_pub   text;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM 'e1a39f46d6224b573501df0351a6b040' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 post: public.message_notify_received differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the events and their e-mail rows as declared, messages.received gone from every table; the dials; the new table
--       closed; the new functions closed to the browser roles, their flags, search path and bodies as declared.
--   (b) the split: a buyer's delivered message tells the seller messages.received_selling with the ad's id; the seller's reply tells the
--       buyer messages.received_buying with no ad.
--   (c) the pace: the seller's first message e-mail waits the pace; a second while not returned is no e-mail; the seller's own message
--       (a return) skips the e-mail still waiting; after the return the next one waits the pace again.
--   (d) the reminder: a message unread 7 days tells its reader once, outside the pace; a second run tells no one.
--   (e) a saved ad sold tells the person who saved it, once, and not its seller.
-- >>> BEGIN PROOF cursor-stage3-x1-file-1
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
  v_ans    jsonb;
  v_conv   uuid;
  v_m1     uuid;
  v_m2     uuid;
  v_n1     uuid;
  v_n2     uuid;
  v_n3     uuid;
  v_got    text;
  v_told   integer;
  v_fn     text;
BEGIN
  -- (a) the catalog
  SELECT string_agg(e.event || ':' || e.grp || ':' || e.priority || ':' || e.panel || ':' || e.locked || ':' || ec.may_mute || ':' || ec.enabled, ','
                    ORDER BY e.event)
    INTO v_got
    FROM public.notice_events e JOIN public.notice_event_channels ec ON ec.event = e.event AND ec.channel = 'email'
   WHERE e.event IN ('ads.saved_gone', 'messages.received_buying', 'messages.received_selling', 'messages.report_closed',
                     'questions.published', 'questions.to_answer', 'standing.limit', 'standing.strike');
  IF v_got IS DISTINCT FROM 'ads.saved_gone:ads:routine:account:false:true:true,messages.received_buying:messages:important:account:false:true:true,'
                            || 'messages.received_selling:messages:important:selling:false:true:true,messages.report_closed:messages:routine:account:false:true:true,'
                            || 'questions.published:community:routine:account:false:true:true,questions.to_answer:community:important:selling:false:true:true,'
                            || 'standing.limit:account:urgent:account:true:false:true,standing.strike:account:urgent:account:true:false:true' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (a): the events are %', v_got;
  END IF;
  IF EXISTS (SELECT 1 FROM public.notice_events WHERE event = 'messages.received')
     OR EXISTS (SELECT 1 FROM public.notice_event_channels WHERE event = 'messages.received')
     OR EXISTS (SELECT 1 FROM public.notices WHERE event = 'messages.received') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (a): a row of messages.received is left';
  END IF;
  SELECT string_agg(d.dial || ':' || d.value || ':' || d.floor || ':' || d.ceiling || ':' || d.sealed, ',' ORDER BY d.dial) INTO v_got
    FROM public.screening_dials d WHERE d.country_code IS NULL AND d.dial IN ('message_mail_pace_minutes', 'message_remind_days');
  IF v_got IS DISTINCT FROM 'message_mail_pace_minutes:30:5:240:true,message_remind_days:7:1:30:true' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (a): the dials are %', v_got;
  END IF;
  IF has_table_privilege('anon', 'public.message_mail_pace', 'SELECT') OR has_table_privilege('authenticated', 'public.message_mail_pace', 'SELECT')
     OR has_table_privilege('authenticated', 'public.message_mail_pace', 'INSERT')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.message_mail_pace'::regclass) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (a): message_mail_pace is not closed';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.notice_outbox_pace()', 'public.message_mail_returned()', 'public.message_notify_received(uuid)',
                              'public.message_remind_core(timestamptz,uuid[])', 'public.message_remind_run()', 'public.saved_gone_notify()'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.notice_outbox_pace()'::regprocedure), chr(13), '')) IS DISTINCT FROM 'fd4d83cdf2a941747a94f965a2728a2e'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_mail_returned()'::regprocedure), chr(13), '')) IS DISTINCT FROM '56d9fe72abd94f67faac9437845e1f2b'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_notify_received(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '125d8e389ad2c84b08e46efaddaeeff8'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_remind_core(timestamptz,uuid[])'::regprocedure), chr(13), '')) IS DISTINCT FROM 'a3046741c50543a1791444e8ae19b445'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_remind_run()'::regprocedure), chr(13), '')) IS DISTINCT FROM 'daf1cdfef2df68de55c8f119f0cd5544'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.saved_gone_notify()'::regprocedure), chr(13), '')) IS DISTINCT FROM '58565906522c564c869a04f568e2fa4e' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x1f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 's3x1f1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 's3x1f1 proof: the scratch market has no anchor'; END IF;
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
    -- the e-mail channel on, inside the rolled-back block, so the outbox rows are written
    UPDATE public.notice_channels SET enabled = true WHERE channel = 'email';

    -- (b) the split: the buyer writes, the message delivered, the seller told with the ad's id
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_m1 := (v_ans ->> 'message')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE id = v_m1;
    v_n1 := public.message_notify_received(v_m1);
    IF NOT EXISTS (SELECT 1 FROM public.notices n
                    WHERE n.id = v_n1 AND n.user_id = v_b AND n.event = 'messages.received_selling'
                      AND n.facts = jsonb_build_object('conversation', v_conv::text, 'listing', v_ad::text)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (b): the seller was not told messages.received_selling with the ad';
    END IF;

    -- (c) the pace: the first e-mail waits the pace
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox o
                    WHERE o.notice_id = v_n1 AND o.channel = 'email' AND o.state = 'queued'
                      AND o.run_after > now() + interval '29 minutes' AND o.run_after <= now() + interval '31 minutes')
       OR NOT EXISTS (SELECT 1 FROM public.message_mail_pace p WHERE p.user_id = v_b AND p.mailed_at IS NOT NULL AND p.returned_at IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (c): the first e-mail does not wait the pace';
    END IF;
  END;
  BEGIN
    -- a second message notice while not returned: the notice, no e-mail
    v_n2 := public.notify_emit('messages.received_selling', v_b, NULL, 'e2e-mig-second-' || v_hex, jsonb_build_object('conversation', v_conv::text));
    IF v_n2 IS NULL OR EXISTS (SELECT 1 FROM public.notice_outbox o WHERE o.notice_id = v_n2) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (c): a second e-mail was queued before the person returned';
    END IF;
  END;
  BEGIN
    -- the seller writes back: a return; the e-mail still waiting is skipped
    v_ans := public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'yes, it is');
    v_m2 := (v_ans ->> 'message')::uuid;
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (c): the seller''s reply was refused: %', v_ans;
    END IF;
  END;
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox o WHERE o.notice_id = v_n1 AND o.state = 'skipped' AND o.last_failure = 'returned')
       OR NOT EXISTS (SELECT 1 FROM public.message_mail_pace p WHERE p.user_id = v_b AND p.returned_at >= p.mailed_at) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (c): the return did not skip the waiting e-mail';
    END IF;
    -- (b) the reply delivered: the buyer told messages.received_buying, no ad
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE id = v_m2;
    v_n3 := public.message_notify_received(v_m2);
    IF NOT EXISTS (SELECT 1 FROM public.notices n
                    WHERE n.id = v_n3 AND n.user_id = v_a AND n.event = 'messages.received_buying'
                      AND n.facts = jsonb_build_object('conversation', v_conv::text)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (b): the buyer was not told messages.received_buying without an ad';
    END IF;
    -- (c) after the return the seller's next message e-mail waits the pace again
    v_n2 := public.notify_emit('messages.received_selling', v_b, NULL, 'e2e-mig-third-' || v_hex, jsonb_build_object('conversation', v_conv::text));
  END;
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox o
                    WHERE o.notice_id = v_n2 AND o.state = 'queued' AND o.run_after > now() + interval '29 minutes') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (c): after the return the next e-mail does not wait the pace';
    END IF;

    -- (d) the reminder: the seller's reply unread by the buyer for 7 days and an hour
    UPDATE public.messages SET delivered_at = now() - interval '7 days 1 hour' WHERE id = v_m2;
    v_told := public.message_remind_core(now(), ARRAY[v_conv]);
  END;
  BEGIN
    IF v_told <> 1
       OR NOT EXISTS (SELECT 1 FROM public.notices n
                       WHERE n.user_id = v_a AND n.event = 'messages.received_buying' AND n.cause = 'remind:' || v_conv::text
                         AND n.facts = jsonb_build_object('conversation', v_conv::text, 'kind', 'reminder'))
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox o JOIN public.notices n ON n.id = o.notice_id
                       WHERE n.user_id = v_a AND n.cause = 'remind:' || v_conv::text AND o.state = 'queued' AND o.run_after <= now())
       OR EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_b AND n.cause = 'remind:' || v_conv::text) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (d): the reminder was not told once to the reader, outside the pace (%)', v_told;
    END IF;
    v_told := public.message_remind_core(now(), ARRAY[v_conv]);
  END;
  BEGIN
    IF v_told <> 0 OR (SELECT count(*) FROM public.notices n WHERE n.cause = 'remind:' || v_conv::text) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (d): a second run told again (%)', v_told;
    END IF;

    -- (e) the buyer saved the ad; the ad sold
    INSERT INTO public.saved_listings (user_id, listing_id) VALUES (v_a, v_ad), (v_b, v_ad);
    PERFORM public.transition_listing_core(v_ad, 'sold');
  END;
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.notices n
                    WHERE n.user_id = v_a AND n.event = 'ads.saved_gone' AND n.cause = 'gone:' || v_ad::text
                      AND n.facts = jsonb_build_object('state', 'sold'))
       OR EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_b AND n.event = 'ads.saved_gone') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof (e): the saved ad''s sale was not told to the saver alone';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1f1-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.message_mail_pace WHERE user_id IN (v_a, v_b)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1-file-1

REVOKE ALL ON FUNCTION public.notice_outbox_pace() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_pace() TO service_role;
REVOKE ALL ON FUNCTION public.message_mail_returned() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_mail_returned() TO service_role;
REVOKE ALL ON FUNCTION public.message_remind_core(timestamptz, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_remind_core(timestamptz, uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.message_remind_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_remind_run() TO service_role;
REVOKE ALL ON FUNCTION public.saved_gone_notify() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_gone_notify() TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261219170000') ON CONFLICT DO NOTHING;
