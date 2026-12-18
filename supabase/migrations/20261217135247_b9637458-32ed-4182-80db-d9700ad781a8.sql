-- cursor-stage3-a2 file 3: the sender claims a channel's queued rows, then records what the send did.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261217160100') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 3: the mark 20261217160100 (file 2) must be applied first';
  END IF;
  IF to_regclass('public.mail_suppressions') IS NULL
     OR NOT EXISTS (SELECT 1 FROM information_schema.columns c
                     WHERE c.table_schema = 'public' AND c.table_name = 'notice_outbox' AND c.column_name = 'sent_at') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 3: the send columns or the suppressions are missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261217160200') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 3: a mark at or past 20261217160200 is already recorded';
  END IF;
  IF to_regprocedure('public.notice_outbox_claim(text,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 3: notice_outbox_claim already exists';
  END IF;
END
$pre$;

CREATE FUNCTION public.notice_outbox_claim(p_channel text, p_limit integer)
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
      FOR UPDATE SKIP LOCKED);
  SELECT c.enabled, s.stream, s.from_name, s.from_address, s.reply_to, s.daily_budget
    INTO v_channel_on, v_stream, v_from_name, v_from_address, v_reply, v_budget
    FROM public.notice_channels c
    LEFT JOIN public.mail_streams s ON s.stream = c.stream
   WHERE c.channel = p_channel;
  IF NOT FOUND OR v_from_address IS NULL THEN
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

CREATE FUNCTION public.notice_outbox_record(
  p_id uuid, p_claim uuid, p_outcome text, p_provider_id text, p_failure text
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
    IF p_outcome = 'retry' AND v_row.tries + 1 >= 3 THEN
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
         run_after = CASE WHEN v_state = 'queued' THEN now() + v_tries * interval '5 minutes' ELSE run_after END,
         claim_token = NULL,
         lease_until = NULL
   WHERE id = p_id AND state = 'claimed' AND claim_token = p_claim;
  RETURN jsonb_build_object('recorded', true, 'state', v_state);
END;
$function$;

REVOKE ALL ON FUNCTION public.notice_outbox_claim(text, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notice_outbox_record(uuid, uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.notice_outbox_claim(text, integer) TO service_role;
GRANT ALL ON FUNCTION public.notice_outbox_record(uuid, uuid, text, text, text) TO service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_st    text;
  v_ch    text;
  v_ev    text;
  v_evs   text;
  v_user  uuid := gen_random_uuid();
  v_bare  uuid := gen_random_uuid();
  v_staff uuid := gen_random_uuid();
  v_role  uuid;
  v_email text;
  v_n     integer := 0;
  v_nid   uuid;
  v_id    uuid;
  v_claim uuid;
  v_json  jsonb;
  v_row   jsonb;
  v_keys  text[];
  v_hash  text;
  v_fn    text;
  v_fns   text[] := ARRAY['notice_outbox_claim(text,integer)', 'notice_outbox_record(uuid,uuid,text,text,text)'];
  v_md5s  text[] := ARRAY['313d2cc1b978c7583bb837e000a3a411', 'eff3782e6926e302518df90de24bb410'];
  v_i     integer;
  v_state text;
  v_msg   text;
BEGIN
  v_tag := 'e2e-mig-s3a2c-' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_st := 'q' || translate(substr(v_hex, 9, 10), '0123456789', 'ghijklmnop');
  v_ch := 'q' || translate(substr(v_hex, 19, 10), '0123456789', 'ghijklmnop');
  v_ev := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop') || '.mem_send';
  v_evs := 'q' || translate(substr(v_hex, 9, 8), '0123456789', 'ghijklmnop') || '.staff_send';
  FOR v_i IN 1 .. 2 LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''))
         IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;
  BEGIN
    INSERT INTO public.mail_streams (stream, kind, from_name, from_address, reply_to, daily_budget)
    VALUES (v_st, 'transactional', 'Desk', 'desk@example.test', 'back@example.test', 100);
    INSERT INTO public.notice_channels (channel, enabled, stream) VALUES (v_ch, true, v_st);
    INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel)
    VALUES (v_ev, 'member', 500, 'account', 'routine', 'account');
    INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES (v_ev, v_ch, true, true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at, email_confirmed_at)
    VALUES (v_user, 'Person.' || v_tag || '@Example.Test', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_bare, 'bare.' || v_tag || '@Example.Test', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    SELECT u.email INTO v_email FROM auth.users u WHERE u.id = v_user AND u.email LIKE '%e2e-mig-%';

    BEGIN
      PERFORM public.notice_outbox_claim(v_ch, 0);
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a limit of 0 was accepted';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg IS DISTINCT FROM 'badLimit' THEN RAISE; END IF;
    END;
    BEGIN
      PERFORM public.notice_outbox_claim(v_ch, 51);
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a limit of 51 was accepted';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg IS DISTINCT FROM 'badLimit' THEN RAISE; END IF;
    END;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    SELECT o.id INTO v_id FROM public.notice_outbox o WHERE o.notice_id = v_nid AND o.user_id = v_user;
    v_json := public.notice_outbox_claim(v_ch, 20);
    v_row := v_json -> 'rows' -> 0;
    SELECT array_agg(k ORDER BY k) INTO v_keys FROM jsonb_object_keys(v_row) k;
    v_claim := (v_row ->> 'claim')::uuid;
    IF v_keys IS DISTINCT FROM ARRAY['address', 'audience', 'claim', 'created_at', 'event', 'facts', 'id', 'language', 'may_mute', 'user'] THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the claim keys differ: %', v_keys;
    END IF;
    IF (v_row ->> 'id')::uuid IS DISTINCT FROM v_id OR (v_row ->> 'user')::uuid IS DISTINCT FROM v_user
       OR v_row ->> 'address' IS DISTINCT FROM v_email OR v_row ->> 'event' IS DISTINCT FROM v_ev THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the claim row differs: % id % user % email % event %',
        v_row, v_id, v_user, v_email, v_ev;
    END IF;
    IF v_row ->> 'language' IS DISTINCT FROM (
         SELECT coalesce(pr.preferred_language, (SELECT l.code FROM public.languages l WHERE l.is_base LIMIT 1))
           FROM public.profiles pr WHERE pr.user_id = v_user
            AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%'))
       OR v_row ->> 'audience' IS DISTINCT FROM 'member' OR (v_row ->> 'may_mute')::boolean IS DISTINCT FROM true
       OR v_row -> 'facts' IS DISTINCT FROM '{}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the claim words differ: %', v_row;
    END IF;
    IF v_json -> 'sender' ->> 'from_name' IS DISTINCT FROM 'Desk'
       OR v_json -> 'sender' ->> 'from_address' IS DISTINCT FROM 'desk@example.test'
       OR v_json -> 'sender' ->> 'reply_to' IS DISTINCT FROM 'back@example.test'
       OR NOT (v_json ? 'why') OR v_json ->> 'why' IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the claim sender differs: %', v_json -> 'sender';
    END IF;
    IF (SELECT o.address_hash FROM public.notice_outbox o WHERE o.id = v_id)
         IS DISTINCT FROM encode(sha256(convert_to(lower(btrim(v_email)), 'UTF8')), 'hex')
       OR (SELECT o.lease_until FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM now() + interval '2 minutes' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the claim stamp differs: stored % computed % lease %',
        (SELECT o.address_hash FROM public.notice_outbox o WHERE o.id = v_id),
        encode(sha256(convert_to(lower(btrim(v_email)), 'UTF8')), 'hex'),
        (SELECT o.lease_until FROM public.notice_outbox o WHERE o.id = v_id);
    END IF;

    v_json := public.notice_outbox_record(v_id, gen_random_uuid(), 'sent', v_tag || '-p1', NULL);
    IF v_json ->> 'recorded' IS DISTINCT FROM 'false'
       OR (SELECT o.state FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'claimed' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a wrong token changed the row';
    END IF;
    BEGIN
      PERFORM public.notice_outbox_record(v_id, v_claim, 'sent', NULL, NULL);
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a sent row with no provider id was recorded';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg IS DISTINCT FROM 'badProvider' THEN RAISE; END IF;
    END;
    v_json := public.notice_outbox_record(v_id, v_claim, 'sent', v_tag || '-p1', NULL);
    IF v_json IS DISTINCT FROM jsonb_build_object('recorded', true, 'state', 'sent')
       OR (SELECT o.state FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'sent'
       OR (SELECT o.sent_at FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM now()
       OR (SELECT o.provider_id FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM v_tag || '-p1'
       OR (SELECT o.claim_token FROM public.notice_outbox o WHERE o.id = v_id) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a sent row was not recorded';
    END IF;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    SELECT o.id INTO v_id FROM public.notice_outbox o WHERE o.notice_id = v_nid AND o.user_id = v_user;
    v_json := public.notice_outbox_claim(v_ch, 1);
    v_claim := ((v_json -> 'rows' -> 0) ->> 'claim')::uuid;
    BEGIN
      PERFORM public.notice_outbox_record(v_id, v_claim, 'sent', v_tag || '-p1', NULL);
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a repeated provider id was stored';
    EXCEPTION WHEN unique_violation THEN
      NULL;
    END;
    IF (SELECT o.state FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'claimed' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the refused provider id changed the row';
    END IF;
    BEGIN
      PERFORM public.notice_outbox_record(v_id, v_claim, 'retry', NULL, 'Not a code');
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a failure that is not a code was stored';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg IS DISTINCT FROM 'badFailure' THEN RAISE; END IF;
    END;
    v_json := public.notice_outbox_record(v_id, v_claim, 'retry', NULL, 'unavailable');
    IF (v_json ->> 'state') IS DISTINCT FROM 'queued'
       OR (SELECT o.tries FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 1::smallint
       OR (SELECT o.run_after FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM now() + interval '5 minutes'
       OR (SELECT o.claim_token FROM public.notice_outbox o WHERE o.id = v_id) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the first retry was not queued for five minutes';
    END IF;
    UPDATE public.notice_outbox SET run_after = now() WHERE id = v_id;
    v_json := public.notice_outbox_claim(v_ch, 1);
    v_claim := ((v_json -> 'rows' -> 0) ->> 'claim')::uuid;
    PERFORM public.notice_outbox_record(v_id, v_claim, 'retry', NULL, 'unavailable');
    UPDATE public.notice_outbox SET run_after = now() WHERE id = v_id;
    v_json := public.notice_outbox_claim(v_ch, 1);
    v_claim := ((v_json -> 'rows' -> 0) ->> 'claim')::uuid;
    v_json := public.notice_outbox_record(v_id, v_claim, 'retry', NULL, 'unavailable');
    IF (v_json ->> 'state') IS DISTINCT FROM 'failed'
       OR (SELECT o.tries FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 3::smallint
       OR (SELECT o.state FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'failed' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: the third retry did not close the row at three tries';
    END IF;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    SELECT o.id INTO v_id FROM public.notice_outbox o WHERE o.notice_id = v_nid;
    v_json := public.notice_outbox_claim(v_ch, 1);
    v_claim := ((v_json -> 'rows' -> 0) ->> 'claim')::uuid;
    UPDATE public.notice_outbox SET lease_until = now() - interval '1 minute' WHERE id = v_id;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF ((v_json -> 'rows' -> 0) ->> 'id')::uuid IS DISTINCT FROM v_id
       OR ((v_json -> 'rows' -> 0) ->> 'claim')::uuid IS NOT DISTINCT FROM v_claim THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: an expired lease was not claimed again';
    END IF;
    PERFORM public.notice_outbox_record(v_id, ((v_json -> 'rows' -> 0) ->> 'claim')::uuid, 'failed', NULL, 'unavailable');

    UPDATE public.mail_streams SET from_address = NULL WHERE stream = v_st;
    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    v_json := public.notice_outbox_claim(v_ch, 20);
    IF v_json IS DISTINCT FROM jsonb_build_object('rows', '[]'::jsonb, 'why', 'noSender')
       OR (SELECT o.state FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'queued' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a stream with no sender claimed a row: %', v_json;
    END IF;
    UPDATE public.mail_streams SET from_address = 'desk@example.test', daily_budget = 0 WHERE stream = v_st;
    v_json := public.notice_outbox_claim(v_ch, 20);
    IF v_json IS DISTINCT FROM jsonb_build_object('rows', '[]'::jsonb, 'why', 'budget')
       OR (SELECT o.state FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'queued' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a spent budget claimed a row: %', v_json;
    END IF;
    UPDATE public.mail_streams SET daily_budget = 100 WHERE stream = v_st;
    UPDATE public.notice_outbox SET state = 'skipped', last_failure = 'stale' WHERE notice_id = v_nid;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    UPDATE public.notice_outbox SET created_at = now() - interval '25 hours' WHERE notice_id = v_nid;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF jsonb_array_length(v_json -> 'rows') <> 0
       OR (SELECT o.state || ':' || o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'skipped:stale' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a row older than a day was not skipped stale';
    END IF;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    UPDATE public.notice_events SET enabled = false WHERE event = v_ev;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'off' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: an event that is off was not skipped off';
    END IF;
    UPDATE public.notice_events SET enabled = true WHERE event = v_ev;
    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    UPDATE public.notice_event_channels SET enabled = false WHERE event = v_ev AND channel = v_ch;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'off' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a channel of an event that is off was not skipped off';
    END IF;
    UPDATE public.notice_event_channels SET enabled = true WHERE event = v_ev AND channel = v_ch;
    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    UPDATE public.notice_channels SET enabled = false WHERE channel = v_ch;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'off' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a channel that is off was not skipped off';
    END IF;
    UPDATE public.notice_channels SET enabled = true WHERE channel = v_ch;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    UPDATE public.profiles SET notification_prefs = jsonb_build_object(v_ev, jsonb_build_object(v_ch, false))
     WHERE user_id = v_user AND user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%');
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'muted' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a muted member row was not skipped muted';
    END IF;
    UPDATE public.profiles SET notification_prefs = '{}'::jsonb
     WHERE user_id = v_user AND user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%');

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_bare, NULL, 'c' || v_n::text, '{}'::jsonb);
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'noAddress' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a person with no confirmed address was not skipped';
    END IF;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    v_hash := encode(sha256(convert_to(lower(btrim(v_email)), 'UTF8')), 'hex');
    INSERT INTO public.mail_suppressions (address_hash, reason) VALUES (v_hash, 'complaint');
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'suppressed' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a suppressed address was not skipped';
    END IF;
    DELETE FROM public.mail_suppressions WHERE address_hash = v_hash;

    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel)
    VALUES (v_evs, 'staff', 'services', 'view', 500, 'staff', 'routine', 'admin');
    INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES (v_evs, v_ch, true, true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at, email_confirmed_at)
    VALUES (v_staff, 'staff.' || v_tag || '@Example.Test', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.resources r JOIN public.permissions p ON p.resource_id = r.id
     WHERE r.name = 'services' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    v_n := v_n + 1;
    PERFORM public.notify_emit(v_evs, NULL, NULL, 'c' || v_n::text, '{}'::jsonb);
    DELETE FROM public.notice_outbox o WHERE o.channel = v_ch AND o.user_id IS DISTINCT FROM v_staff AND o.state = 'queued';
    UPDATE public.profiles SET notification_prefs = jsonb_build_object('staff', jsonb_build_object(v_ch, false))
     WHERE user_id = v_staff AND user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%');
    v_json := public.notice_outbox_claim(v_ch, 5);
    IF (SELECT count(*) FROM public.notice_outbox o WHERE o.channel = v_ch AND o.user_id = v_staff AND o.last_failure = 'muted' AND o.state = 'skipped') <> 1
       OR jsonb_array_length(v_json -> 'rows') <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a muted staff row was not skipped';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-a2-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-a2-file-3-proof-ok' THEN
      RAISE;
    END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.mail_streams WHERE stream = v_st) THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261217160200') ON CONFLICT DO NOTHING;
