-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 2 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 3, THE CHANNEL telegram OF THE OUTBOX (DEC-694): six events carry it, each one the person may switch off; the one
--   notice writer writes its row for a linked person alone; the claim answers the chat under the bot's name; a wait the
--   provider named costs no try; its own minute job. The claim gains a core with a list of ids (contract 9).
-- Chained after the mark 20261227130000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130000') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2: the mark 20261227130000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130100') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2: the mark 20261227130100 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notify_emit(text, uuid, character, text, jsonb)'::regprocedure)
     IS DISTINCT FROM '099f24112388a018a1a5ba3ebcdae3fc' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2: the live notify_emit is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notice_outbox_claim(text, integer)'::regprocedure)
     IS DISTINCT FROM '313d2cc1b978c7583bb837e000a3a411' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2: the live notice_outbox_claim is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_notice_prefs()'::regprocedure)
     IS DISTINCT FROM 'f8e214d73278ae482f8e37cca716a249' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2: the live my_notice_prefs is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notice_outbox_record(uuid, uuid, text, text, text)'::regprocedure)
     IS DISTINCT FROM 'eff3782e6926e302518df90de24bb410' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2: the live notice_outbox_record is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the events the channel carries, each one the person may switch off
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES
  ('messages.received_buying', 'telegram', true, true),
  ('messages.received_selling', 'telegram', true, true),
  ('messages.received_shop', 'telegram', true, true),
  ('questions.to_answer', 'telegram', true, true),
  ('cases.answered', 'telegram', true, true),
  ('appeal.result', 'telegram', true, true);

-- ------------------------------------------------------------ 2. the one answer to "does this channel reach this person", and the writer that asks it
CREATE FUNCTION public.notice_channel_reaches(p_channel text, p_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $reach$
  -- a channel a person joins by a link reaches those who linked it; any other reaches everyone (e-mail: always)
  SELECT CASE WHEN p_channel = 'telegram' THEN EXISTS (SELECT 1 FROM public.telegram_links l WHERE l.user_id = p_user) ELSE true END
$reach$;
COMMENT ON FUNCTION public.notice_channel_reaches(text, uuid) IS
  'cursor-stage3-x3 (contract 3): whether a notice channel reaches a person at all, asked by notify_emit before it writes the channel''s row.';
REVOKE ALL ON FUNCTION public.notice_channel_reaches(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_channel_reaches(text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.notify_emit(p_event text, p_user uuid, p_country character, p_cause text, p_facts jsonb)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ev  public.notice_events%ROWTYPE;
  v_id  uuid;
  v_n   integer;
  v_ch  record;
BEGIN
  -- 1. the event is a row; an unknown one is a programming fault and fails the cause's transaction
  SELECT * INTO v_ev FROM public.notice_events e WHERE e.event = p_event;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'notify_emit: no such event: %', coalesce(p_event, 'NULL');
  END IF;
  -- 1a. (Stage 3 a1, contract 3a) an event that is switched off tells nobody: the answer is NULL and nothing is written
  IF NOT v_ev.enabled THEN
    RETURN NULL;
  END IF;
  -- 2. the audience
  IF v_ev.audience = 'member' AND (p_user IS NULL OR p_country IS NOT NULL) THEN
    RAISE EXCEPTION 'notify_emit: a member event is told to a person and names no country: %', p_event;
  END IF;
  IF v_ev.audience = 'staff' AND p_user IS NOT NULL THEN
    RAISE EXCEPTION 'notify_emit: a staff event is told to the holders of its permission, not to a person: %', p_event;
  END IF;
  -- 3. a notice of this cause that already stands is the answer (at most once for each cause)
  IF p_user IS NULL THEN
    SELECT n.id INTO v_id FROM public.notices n WHERE n.event = p_event AND n.cause = p_cause AND n.user_id IS NULL;
  ELSE
    SELECT n.id INTO v_id FROM public.notices n WHERE n.event = p_event AND n.cause = p_cause AND n.user_id = p_user;
  END IF;
  IF FOUND THEN
    RETURN v_id;
  END IF;
  -- 4. the limit for this recipient and this event: over it the answer is NULL and nothing is written
  IF v_ev.audience = 'member' THEN
    SELECT count(*) INTO v_n FROM (
      SELECT 1 FROM public.notices n
       WHERE n.user_id = p_user AND n.event = p_event AND n.created_at > now() - interval '1 hour' LIMIT v_ev.hourly_cap) s;
  ELSE
    SELECT count(*) INTO v_n FROM (
      SELECT 1 FROM public.notices n
       WHERE n.user_id IS NULL AND n.event = p_event AND n.country_code IS NOT DISTINCT FROM p_country
         AND n.created_at > now() - interval '1 hour' LIMIT v_ev.hourly_cap) s;
  END IF;
  IF v_n >= v_ev.hourly_cap THEN
    RETURN NULL;
  END IF;
  -- 5. the notice, then the outbox row of every enabled channel of the event
  INSERT INTO public.notices (event, user_id, country_code, cause, facts)
  VALUES (p_event, p_user, p_country, p_cause, coalesce(p_facts, '{}'::jsonb))
  ON CONFLICT (event, cause, user_id) DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN
    -- a writer of the same cause that has not committed yet won the row: its notice is the answer, and the outbox rows are its
    IF p_user IS NULL THEN
      SELECT n.id INTO v_id FROM public.notices n WHERE n.event = p_event AND n.cause = p_cause AND n.user_id IS NULL;
    ELSE
      SELECT n.id INTO v_id FROM public.notices n WHERE n.event = p_event AND n.cause = p_cause AND n.user_id = p_user;
    END IF;
    RETURN v_id;
  END IF;
  FOR v_ch IN
    SELECT ec.channel, ec.may_mute
      FROM public.notice_event_channels ec JOIN public.notice_channels c ON c.channel = ec.channel
     WHERE ec.event = p_event AND ec.enabled AND c.enabled
  LOOP
    IF v_ev.audience = 'member' THEN
      IF v_ch.may_mute AND (SELECT pr.notification_prefs -> p_event ->> v_ch.channel FROM public.profiles pr WHERE pr.user_id = p_user) = 'false' THEN
        CONTINUE;
      END IF;
      -- cursor-stage3-x3 (contract 3): a channel the person never linked gets no row
      CONTINUE WHEN NOT public.notice_channel_reaches(v_ch.channel, p_user);
      INSERT INTO public.notice_outbox (notice_id, channel, user_id) VALUES (v_id, v_ch.channel, p_user);
    ELSE
      INSERT INTO public.notice_outbox (notice_id, channel, user_id)
      SELECT v_id, v_ch.channel, h.user_id
        FROM (
          WITH holder_roles AS MATERIALIZED (
            SELECT r.id
              FROM public.roles r
             WHERE r.name = 'super_admin'
                OR EXISTS (SELECT 1
                             FROM public.role_permissions rp
                             JOIN public.permissions p ON p.id = rp.permission_id
                             JOIN public.resources res ON res.id = p.resource_id
                            WHERE rp.role_id IN (SELECT public.get_role_hierarchy(r.id))
                              AND res.name = v_ev.resource AND p.action = v_ev.action))
          SELECT DISTINCT ur.user_id
            FROM public.user_roles ur
           WHERE ur.role_id IN (SELECT hr.id FROM holder_roles hr)
             AND EXISTS (SELECT 1
                           FROM public.has_permission_scoped_core(ur.user_id, v_ev.resource, v_ev.action, NULL::character, 'filter') s
                          WHERE s.allowed AND (s.countries IS NULL OR p_country = ANY (s.countries)))) h
       -- (Stage 3 a1, contract 3c) a holder who switched this channel off for staff notices gets no row
       WHERE NOT EXISTS (SELECT 1 FROM public.profiles pr
                          WHERE pr.user_id = h.user_id AND pr.notification_prefs -> 'staff' ->> v_ch.channel = 'false')
         AND public.notice_channel_reaches(v_ch.channel, h.user_id);
    END IF;
  END LOOP;
  RETURN v_id;
END
$function$;

-- ------------------------------------------------------------ 3. the claim: the chat as the row's address, the bot's name as the sender's
CREATE FUNCTION public.notice_outbox_claim_core(p_channel text, p_limit integer, p_only uuid[])
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_channel_on   boolean;
  v_stream       text;
  v_from_name    text;
  v_from_address text;
  v_reply        text;
  v_budget       integer;
  v_sent         bigint;
  v_take         integer;
  v_rows         jsonb := '[]'::jsonb;
  v_rec          record;
  v_event        text;
  v_facts        jsonb;
  v_audience     text;
  v_event_on     boolean;
  v_may          boolean;
  v_ec_on        boolean;
  v_pref         text;
  v_email        text;
  v_hash         text;
  v_lang         text;
  v_claim        uuid;
  v_skip         text;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    RAISE EXCEPTION 'badLimit';
  END IF;
  -- A lease that has passed goes back to the queue, and a locked row is left for its holder.
  UPDATE public.notice_outbox o
     SET state = 'queued', claim_token = NULL, lease_until = NULL
   WHERE o.id IN (
     SELECT q.id FROM public.notice_outbox q
      WHERE q.channel = p_channel AND q.state = 'claimed'
        AND q.lease_until IS NOT NULL AND q.lease_until < now()
        AND (p_only IS NULL OR q.id = ANY (p_only))
      FOR UPDATE SKIP LOCKED);
  SELECT c.enabled, s.stream, s.from_name, s.from_address, s.reply_to, s.daily_budget
    INTO v_channel_on, v_stream, v_from_name, v_from_address, v_reply, v_budget
    FROM public.notice_channels c
    LEFT JOIN public.mail_streams s ON s.stream = c.stream
   WHERE c.channel = p_channel;
  -- cursor-stage3-x3 (contract 3): the bot has a name in place of an address
  IF p_channel = 'telegram' THEN v_from_address := public.telegram_bot_name(); END IF;
  IF v_channel_on IS NULL OR v_from_address IS NULL THEN
    RETURN jsonb_build_object('rows', '[]'::jsonb, 'why', 'noSender');
  END IF;
  SELECT count(*) INTO v_sent
    FROM public.notice_outbox o
    JOIN public.notice_channels c ON c.channel = o.channel
   WHERE c.stream = v_stream AND o.state = 'sent'
     AND o.sent_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
     AND o.sent_at < date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + interval '1 day';
  IF v_sent >= v_budget THEN
    RETURN jsonb_build_object('rows', '[]'::jsonb, 'why', 'budget');
  END IF;
  v_take := least(p_limit, (v_budget - v_sent)::integer);
  FOR v_rec IN
    SELECT o.id, o.user_id, o.created_at, o.notice_id
      FROM public.notice_outbox o
     WHERE o.channel = p_channel AND o.state = 'queued' AND o.run_after <= now()
       AND (p_only IS NULL OR o.id = ANY (p_only))
     ORDER BY o.created_at, o.id
     LIMIT v_take
     FOR UPDATE SKIP LOCKED
  LOOP
    v_skip := NULL;
    v_email := NULL;
    v_hash := NULL;
    SELECT n.event, n.facts, e.audience, e.enabled, ec.may_mute, ec.enabled,
           CASE WHEN e.audience = 'staff' THEN pr.notification_prefs -> 'staff' ->> p_channel
                ELSE pr.notification_prefs -> n.event ->> p_channel END
      INTO v_event, v_facts, v_audience, v_event_on, v_may, v_ec_on, v_pref
      FROM public.notices n
      JOIN public.notice_events e ON e.event = n.event
      JOIN public.profiles pr ON pr.user_id = v_rec.user_id
      LEFT JOIN public.notice_event_channels ec ON ec.event = n.event AND ec.channel = p_channel
     WHERE n.id = v_rec.notice_id;
    IF NOT FOUND OR v_rec.created_at < now() - interval '24 hours' THEN
      v_skip := 'stale';
    ELSIF NOT v_channel_on OR NOT v_event_on OR v_ec_on IS NOT TRUE THEN
      v_skip := 'off';
    ELSIF v_may AND v_pref = 'false' THEN
      v_skip := 'muted';
    ELSIF p_channel = 'telegram' THEN
      -- the chat is the address; no hash of it is kept and no e-mail rule is asked
      SELECT l.chat_id::text INTO v_email FROM public.telegram_links l WHERE l.user_id = v_rec.user_id;
      IF v_email IS NULL THEN v_skip := 'noAddress'; END IF;
    ELSE
      SELECT u.email INTO v_email
        FROM auth.users u
       WHERE u.id = v_rec.user_id AND u.email_confirmed_at IS NOT NULL
         AND u.email IS NOT NULL AND btrim(u.email) <> '';
      IF v_email IS NULL THEN
        v_skip := 'noAddress';
      ELSE
        v_hash := encode(sha256(convert_to(lower(btrim(v_email)), 'UTF8')), 'hex');
        IF EXISTS (SELECT 1 FROM public.mail_suppressions m WHERE m.address_hash = v_hash) THEN
          v_skip := 'suppressed';
        END IF;
      END IF;
    END IF;
    IF v_skip IS NOT NULL THEN
      UPDATE public.notice_outbox SET state = 'skipped', last_failure = v_skip WHERE id = v_rec.id;
    ELSE
      SELECT coalesce(pr.preferred_language, (SELECT l.code FROM public.languages l WHERE l.is_base LIMIT 1))
        INTO v_lang
        FROM public.profiles pr
       WHERE pr.user_id = v_rec.user_id;
      UPDATE public.notice_outbox
         SET state = 'claimed', claim_token = gen_random_uuid(),
             lease_until = now() + interval '2 minutes', address_hash = v_hash
       WHERE id = v_rec.id
       RETURNING claim_token INTO v_claim;
      v_rows := v_rows || jsonb_build_array(jsonb_build_object(
        'id', v_rec.id, 'claim', v_claim, 'address', v_email, 'language', v_lang,
        'event', v_event, 'audience', v_audience, 'facts', v_facts,
        'may_mute', v_may, 'user', v_rec.user_id, 'created_at', v_rec.created_at));
    END IF;
  END LOOP;
  RETURN jsonb_build_object(
    'rows', v_rows,
    'sender', jsonb_build_object('from_name', v_from_name, 'from_address', v_from_address, 'reply_to', v_reply),
    'why', NULL);
END;
$function$;
COMMENT ON FUNCTION public.notice_outbox_claim_core(text, integer, uuid[]) IS
  'cursor-stage3-x3 (contract 9): notice_outbox_claim''s work; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.notice_outbox_claim_core(text, integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_claim_core(text, integer, uuid[]) TO service_role;

CREATE OR REPLACE FUNCTION public.notice_outbox_claim(p_channel text, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- cursor-stage3-x3 (contract 9): the core with no list of ids is the whole queue
  RETURN public.notice_outbox_claim_core(p_channel, p_limit, NULL);
END
$function$;
REVOKE ALL ON FUNCTION public.notice_outbox_claim(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_claim(text, integer) TO service_role;

-- ------------------------------------------------------------ 4. the record: a wait the provider named
DROP FUNCTION public.notice_outbox_record(uuid, uuid, text, text, text);
CREATE FUNCTION public.notice_outbox_record(
  p_id uuid, p_claim uuid, p_outcome text, p_provider_id text, p_failure text, p_wait_seconds integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_row   public.notice_outbox%ROWTYPE;
  v_tries smallint;
  v_state text;
BEGIN
  SELECT * INTO v_row FROM public.notice_outbox WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR v_row.state IS DISTINCT FROM 'claimed' OR v_row.claim_token IS DISTINCT FROM p_claim THEN
    RETURN jsonb_build_object('recorded', false);
  END IF;
  IF p_outcome = 'sent' THEN
    IF p_provider_id IS NULL OR char_length(p_provider_id) < 1 OR char_length(p_provider_id) > 100 THEN
      RAISE EXCEPTION 'badProvider';
    END IF;
    v_state := 'sent';
    v_tries := v_row.tries;
  ELSIF p_outcome = 'retry' OR p_outcome = 'failed' THEN
    IF p_failure IS NULL OR p_failure !~ '^[a-z][A-Za-z0-9]{0,39}$' THEN
      RAISE EXCEPTION 'badFailure';
    END IF;
    IF p_outcome = 'retry' AND p_wait_seconds IS NOT NULL THEN
      -- cursor-stage3-x3 (contract 3): "too many requests" says nothing of this row, so it costs no try; a row older than a day is skipped by the claim
      IF p_wait_seconds NOT BETWEEN 1 AND 86400 THEN RAISE EXCEPTION 'badWait'; END IF;
      v_state := 'queued';
      v_tries := v_row.tries;
    ELSIF p_outcome = 'retry' AND v_row.tries + 1 >= 3 THEN
      v_state := 'failed';
      v_tries := 3;
    ELSIF p_outcome = 'retry' THEN
      v_state := 'queued';
      v_tries := (v_row.tries + 1)::smallint;
    ELSE
      v_state := 'failed';
      v_tries := v_row.tries;
    END IF;
  ELSE
    RAISE EXCEPTION 'badOutcome';
  END IF;
  UPDATE public.notice_outbox
     SET state = v_state,
         tries = v_tries,
         last_failure = CASE WHEN p_outcome = 'sent' THEN last_failure ELSE p_failure END,
         sent_at = CASE WHEN p_outcome = 'sent' THEN now() ELSE sent_at END,
         provider_id = CASE WHEN p_outcome = 'sent' THEN p_provider_id ELSE provider_id END,
         run_after = CASE WHEN v_state = 'queued' AND p_outcome = 'retry' AND p_wait_seconds IS NOT NULL THEN now() + make_interval(secs => p_wait_seconds)
                          WHEN v_state = 'queued' THEN now() + v_tries * interval '5 minutes' ELSE run_after END,
         claim_token = NULL,
         lease_until = NULL
   WHERE id = p_id AND state = 'claimed' AND claim_token = p_claim;
  RETURN jsonb_build_object('recorded', true, 'state', v_state);
END;
$function$;
COMMENT ON FUNCTION public.notice_outbox_record(uuid, uuid, text, text, text, integer) IS
  'cursor-stage3-a2; cursor-stage3-x3 (contract 3): what became of a claimed row. A retry with the wait its provider named goes again after it and costs no try.';
REVOKE ALL ON FUNCTION public.notice_outbox_record(uuid, uuid, text, text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_record(uuid, uuid, text, text, text, integer) TO service_role;

-- ------------------------------------------------------------ 5. a staff switch for the channels a staff notice travels by
CREATE OR REPLACE FUNCTION public.my_notice_prefs()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_uid    uuid;
  v_prefs  jsonb;
  v_events jsonb;
  v_staff  jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT pr.notification_prefs INTO v_prefs FROM public.profiles pr WHERE pr.user_id = v_uid;
  -- a member event that is switched on, with the channels that are switched on for it and on the site; `on` is the emit's own rule
  SELECT coalesce(jsonb_agg(jsonb_build_object(
             'event', e.event, 'group', e.grp, 'priority', e.priority, 'panel', e.panel,
             'channels', (SELECT coalesce(jsonb_agg(jsonb_build_object(
                                    'channel', ec.channel,
                                    'on', NOT (ec.may_mute AND (v_prefs -> e.event ->> ec.channel) IS NOT DISTINCT FROM 'false'),
                                    'may_mute', ec.may_mute) ORDER BY ec.channel), '[]'::jsonb)
                            FROM public.notice_event_channels ec
                            JOIN public.notice_channels c ON c.channel = ec.channel
                           WHERE ec.event = e.event AND ec.enabled AND c.enabled))
           ORDER BY e.event), '[]'::jsonb)
    INTO v_events
    FROM public.notice_events e
   WHERE e.audience = 'member' AND e.enabled;
  -- the one staff switch: for a caller who reads staff notices
  IF EXISTS (SELECT 1 FROM public.notices_staff_scope(v_uid)) THEN
    SELECT jsonb_build_object('channels', coalesce(jsonb_agg(jsonb_build_object(
             'channel', c.channel, 'on', (v_prefs -> 'staff' ->> c.channel) IS DISTINCT FROM 'false') ORDER BY c.channel), '[]'::jsonb))
      INTO v_staff
      FROM public.notice_channels c
     WHERE c.enabled
       -- cursor-stage3-x3 (contract 3): a channel that carries no staff notice has no staff switch
       AND EXISTS (SELECT 1 FROM public.notice_event_channels sc JOIN public.notice_events se ON se.event = sc.event WHERE sc.channel = c.channel AND se.audience = 'staff');
  END IF;
  RETURN jsonb_build_object('events', v_events, 'staff', v_staff);
END
$function$;

-- ------------------------------------------------------------ 6. the channel's own run, every minute, beside the mail's
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('telegram-send', 'route', NULL, 60);
DO $cron$ BEGIN PERFORM cron.schedule('telegram-send', '*/1 * * * *', 'SELECT public.job_call(''telegram-send'')'); END $cron$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.my_notice_prefs() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notice_prefs() TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-2
-- (a) no link, no row; a link, one row at once while the message's e-mail waits; (b) muted at the emit and at the claim; (c) the channel off, the bot
-- nameless, the link gone, a day old; (d) the claimed row's address and sender, and its outcomes: sent, a named wait, a failure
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
  v_one    uuid;
  v_two    uuid;
  v_row    uuid;
  v_ids    uuid[];
  v_claim  uuid;
  v_chat   bigint := 7100000000000000 + floor(random() * 1000000000)::bigint;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s]) u, unnest(ARRAY['telegram_link']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.mail_streams SET from_name = 'e2e_mig_bot' WHERE stream = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_channels SET enabled = true WHERE channel IN ('telegram', 'email') AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_event_channels SET enabled = true WHERE event = 'messages.received_selling' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    -- (a)
    v_one := public.notify_emit('messages.received_selling', v_a, NULL, 'e2e-mig:' || v_a::text, '{}'::jsonb);
    v_got := (SELECT string_agg(o.channel, ',' ORDER BY o.channel) FROM public.notice_outbox o WHERE o.notice_id = v_one);
    INSERT INTO public.telegram_links (user_id, chat_id, home_country_code) VALUES (v_b, v_chat, v_code);
    v_two := public.notify_emit('messages.received_selling', v_b, NULL, 'e2e-mig:' || v_b::text, '{}'::jsonb);
    v_got := v_got || ' ' || (SELECT string_agg(o.channel || ':' || (o.run_after <= now())::text, ',' ORDER BY o.channel) FROM public.notice_outbox o WHERE o.notice_id = v_two);
    IF v_got IS DISTINCT FROM 'email email:false,telegram:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof (a): the rows are %', v_got; END IF;
    SELECT o.id INTO v_row FROM public.notice_outbox o WHERE o.notice_id = v_two AND o.channel = 'telegram';
    v_ids := ARRAY[v_row];
    -- (d) the row as the sender reads it, and a wait that costs no try
    v_ans := public.notice_outbox_claim_core('telegram', 10, v_ids);
    v_claim := (v_ans #>> '{rows,0,claim}')::uuid;
    v_got := jsonb_array_length(v_ans -> 'rows');
    v_got := v_got || ' ' || ((v_ans #>> '{rows,0,address}') = v_chat::text)::text;
    v_got := v_got || ' ' || (v_ans #>> '{sender,from_address}');
    v_got := v_got || ' ' || (SELECT (o.address_hash IS NULL)::text FROM public.notice_outbox o WHERE o.id = v_row);
    v_got := v_got || ' ' || (public.notice_outbox_record(v_row, v_claim, 'retry', '', 'tooMany', 90) ->> 'state');
    v_got := v_got || ' ' || (SELECT o.tries || ':' || (o.run_after = now() + interval '90 seconds')::text FROM public.notice_outbox o WHERE o.id = v_row);
    v_got := v_got || ' ' || jsonb_array_length(public.notice_outbox_claim_core('telegram', 10, v_ids) -> 'rows');
    IF v_got IS DISTINCT FROM '1 true e2e_mig_bot true queued 0:true 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof (d): the claimed row answered %', v_got; END IF;
    UPDATE public.notice_outbox SET run_after = now() WHERE id = v_row;
    v_claim := (public.notice_outbox_claim_core('telegram', 10, v_ids) #>> '{rows,0,claim}')::uuid;
    v_got := (public.notice_outbox_record(v_row, v_claim, 'retry', '', 'unreachable') ->> 'state');
    v_got := v_got || ' ' || (SELECT o.tries || ':' || (o.run_after = now() + interval '5 minutes')::text FROM public.notice_outbox o WHERE o.id = v_row);
    UPDATE public.notice_outbox SET run_after = now() WHERE id = v_row;
    v_claim := (public.notice_outbox_claim_core('telegram', 10, v_ids) #>> '{rows,0,claim}')::uuid;
    v_got := v_got || ' ' || (public.notice_outbox_record(v_row, v_claim, 'sent', 'tg:' || v_row::text || ':1', '') ->> 'state');
    IF v_got IS DISTINCT FROM 'queued 1:true sent' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof (d): the outcomes are %', v_got; END IF;
    -- (b) muted before the notice, then between the notice and the claim
    UPDATE public.profiles SET notification_prefs = '{"messages.received_selling": {"telegram": false}}'::jsonb
     WHERE user_id = v_b AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_two := public.notify_emit('messages.received_selling', v_b, NULL, 'e2e-mig-2:' || v_b::text, '{}'::jsonb);
    v_got := (SELECT count(*) FROM public.notice_outbox o WHERE o.notice_id = v_two AND o.channel = 'telegram')::text;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id) VALUES (v_two, 'telegram', v_b) RETURNING id INTO v_row;
    v_ids := ARRAY[v_row];
    v_got := v_got || ' ' || jsonb_array_length(public.notice_outbox_claim_core('telegram', 10, v_ids) -> 'rows');
    v_got := v_got || ' ' || (SELECT o.state || ':' || o.last_failure FROM public.notice_outbox o WHERE o.id = v_row);
    -- (c)
    UPDATE public.profiles SET notification_prefs = '{}'::jsonb WHERE user_id = v_b AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_channels SET enabled = false WHERE channel = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_outbox SET state = 'queued', last_failure = NULL WHERE id = v_row;
    v_ans := public.notice_outbox_claim_core('telegram', 10, v_ids);
    v_got := v_got || ' ' || (SELECT o.state || ':' || o.last_failure FROM public.notice_outbox o WHERE o.id = v_row);
    v_two := public.notify_emit('messages.received_selling', v_b, NULL, 'e2e-mig-3:' || v_b::text, '{}'::jsonb);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notice_outbox o WHERE o.notice_id = v_two AND o.channel = 'telegram');
    UPDATE public.notice_channels SET enabled = true WHERE channel = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_outbox SET state = 'queued', last_failure = NULL WHERE id = v_row;
    UPDATE public.mail_streams SET from_name = NULL WHERE stream = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (public.notice_outbox_claim_core('telegram', 10, v_ids) ->> 'why');
    UPDATE public.mail_streams SET from_name = 'e2e_mig_bot' WHERE stream = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    DELETE FROM public.telegram_links WHERE user_id = v_b;
    v_ans := public.notice_outbox_claim_core('telegram', 10, v_ids);
    v_got := v_got || ' ' || (SELECT o.state || ':' || o.last_failure FROM public.notice_outbox o WHERE o.id = v_row);
    UPDATE public.notice_outbox SET state = 'queued', last_failure = NULL, created_at = now() - interval '25 hours' WHERE id = v_row;
    v_ans := public.notice_outbox_claim_core('telegram', 10, v_ids);
    v_got := v_got || ' ' || (SELECT o.state || ':' || o.last_failure FROM public.notice_outbox o WHERE o.id = v_row);
    IF v_got IS DISTINCT FROM '0 0 skipped:muted skipped:off 0 noSender skipped:noAddress skipped:stale' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof (b) (c): the skips are %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-2
INSERT INTO public.migration_marks (version) VALUES ('20261227130100') ON CONFLICT DO NOTHING;
