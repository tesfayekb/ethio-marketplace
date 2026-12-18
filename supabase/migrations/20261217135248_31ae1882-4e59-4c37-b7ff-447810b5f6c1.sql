-- cursor-stage3-a2 file 4: a provider's delivery report, and a person's own unsubscribe.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261217160200') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 4: the mark 20261217160200 (file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.notice_outbox_record(uuid,uuid,text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 4: the outbox record is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261217160300') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 4: a mark at or past 20261217160300 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'mail_unsubscribe') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 4: the mail_unsubscribe dial already exists';
  END IF;
END
$pre$;

INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('mail_unsubscribe', 30, 3600);

CREATE FUNCTION public.notice_delivery_record(p_provider_id text, p_kind text, p_at timestamptz)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_row    public.notice_outbox%ROWTYPE;
  v_fail   text;
  v_reason text;
BEGIN
  IF p_kind IS DISTINCT FROM 'delivered' AND p_kind IS DISTINCT FROM 'bounced' AND p_kind IS DISTINCT FROM 'complained' THEN
    RAISE EXCEPTION 'badKind';
  END IF;
  SELECT * INTO v_row FROM public.notice_outbox WHERE provider_id = p_provider_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('recorded', false);
  END IF;
  IF p_kind = 'delivered' THEN
    IF v_row.delivered_at IS NULL THEN
      UPDATE public.notice_outbox SET delivered_at = p_at WHERE id = v_row.id;
    END IF;
    RETURN jsonb_build_object('recorded', true);
  END IF;
  v_fail := p_kind;
  v_reason := CASE p_kind WHEN 'bounced' THEN 'bounce' ELSE 'complaint' END;
  IF v_row.state IS DISTINCT FROM 'failed' OR v_row.last_failure IS DISTINCT FROM v_fail THEN
    UPDATE public.notice_outbox SET state = 'failed', last_failure = v_fail WHERE id = v_row.id;
  END IF;
  IF v_row.address_hash IS NOT NULL THEN
    INSERT INTO public.mail_suppressions (address_hash, reason) VALUES (v_row.address_hash, v_reason)
    ON CONFLICT (address_hash) DO NOTHING;
  END IF;
  RETURN jsonb_build_object('recorded', true);
END;
$function$;

CREATE FUNCTION public.notice_unsubscribe(p_user uuid, p_event text, p_channel text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_audience text;
  v_may      boolean;
  v_prefs    jsonb;
  v_slot     text;
  v_obj      jsonb;
  v_new      jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.user_id = p_user) THEN
    RETURN jsonb_build_object('done', false, 'why', 'badValue');
  END IF;
  SELECT e.audience, ec.may_mute INTO v_audience, v_may
    FROM public.notice_event_channels ec
    JOIN public.notice_events e ON e.event = ec.event
   WHERE ec.event = p_event AND ec.channel = p_channel;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('done', false, 'why', 'badValue');
  END IF;
  IF NOT v_may THEN
    RETURN jsonb_build_object('done', false, 'why', 'notEditable');
  END IF;
  SELECT pr.notification_prefs INTO v_prefs FROM public.profiles pr WHERE pr.user_id = p_user FOR UPDATE;
  v_slot := CASE WHEN v_audience = 'staff' THEN 'staff' ELSE p_event END;
  v_obj := CASE WHEN jsonb_typeof(v_prefs -> v_slot) = 'object' THEN v_prefs -> v_slot ELSE '{}'::jsonb END;
  v_obj := v_obj || jsonb_build_object(p_channel, false);
  v_new := jsonb_set(coalesce(v_prefs, '{}'::jsonb), ARRAY[v_slot], v_obj, true);
  IF v_new IS DISTINCT FROM v_prefs THEN
    UPDATE public.profiles SET notification_prefs = v_new WHERE user_id = p_user;
  END IF;
  RETURN jsonb_build_object('done', true);
END;
$function$;

REVOKE ALL ON FUNCTION public.notice_delivery_record(text, text, timestamp with time zone) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notice_unsubscribe(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.notice_delivery_record(text, text, timestamp with time zone) TO service_role;
GRANT ALL ON FUNCTION public.notice_unsubscribe(uuid, text, text) TO service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_st    text;
  v_ch    text;
  v_ev    text;
  v_fix   text;
  v_evs   text;
  v_user  uuid := gen_random_uuid();
  v_staff uuid := gen_random_uuid();
  v_role  uuid;
  v_n     integer := 0;
  v_nid   uuid;
  v_id    uuid;
  v_claim uuid;
  v_json  jsonb;
  v_at    timestamptz;
  v_prefs jsonb;
  v_fn    text;
  v_fns   text[] := ARRAY[
    'notice_delivery_record(text,text,timestamp with time zone)',
    'notice_unsubscribe(uuid,text,text)'
  ];
  v_md5s  text[] := ARRAY['9df76985d4f5b10fcdb72aef569720c8', '1dbebd0a3b07f9129eec434346150342'];
  v_i     integer;
  v_state text;
  v_msg   text;
BEGIN
  v_tag := 'e2e-mig-s3a2d-' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_st := 'q' || translate(substr(v_hex, 9, 10), '0123456789', 'ghijklmnop');
  v_ch := 'q' || translate(substr(v_hex, 19, 10), '0123456789', 'ghijklmnop');
  v_ev := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop') || '.mem_stop';
  v_fix := 'q' || translate(substr(v_hex, 9, 8), '0123456789', 'ghijklmnop') || '.mem_fixed';
  v_evs := 'q' || translate(substr(v_hex, 17, 8), '0123456789', 'ghijklmnop') || '.staff_stop';
  FOR v_i IN 1 .. 2 LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: the grants of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''))
         IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;
  IF (SELECT d.max_count FROM public.rate_dials d WHERE d.action = 'mail_unsubscribe') IS DISTINCT FROM 30
     OR (SELECT d.window_seconds FROM public.rate_dials d WHERE d.action = 'mail_unsubscribe') IS DISTINCT FROM 3600 THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: the unsubscribe dial differs';
  END IF;
  BEGIN
    INSERT INTO public.mail_streams (stream, kind, from_address, daily_budget)
    VALUES (v_st, 'transactional', 'desk@example.test', 100);
    INSERT INTO public.notice_channels (channel, enabled, stream) VALUES (v_ch, true, v_st);
    INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel)
    VALUES (v_ev, 'member', 500, 'account', 'routine', 'account'),
           (v_fix, 'member', 500, 'account', 'routine', 'account');
    INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled)
    VALUES (v_ev, v_ch, true, true), (v_fix, v_ch, false, true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at, email_confirmed_at)
    VALUES (v_user, 'person.' || v_tag || '@example.test', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    SELECT o.id INTO v_id FROM public.notice_outbox o WHERE o.notice_id = v_nid;
    v_json := public.notice_outbox_claim(v_ch, 1);
    v_claim := ((v_json -> 'rows' -> 0) ->> 'claim')::uuid;
    PERFORM public.notice_outbox_record(v_id, v_claim, 'sent', v_tag || '-d1', NULL);
    v_json := public.notice_delivery_record(v_tag || '-d1', 'delivered', timestamptz '2026-06-01 00:00:00+00');
    IF v_json ->> 'recorded' IS DISTINCT FROM 'true'
       OR (SELECT o.delivered_at FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM timestamptz '2026-06-01 00:00:00+00' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a delivery was not recorded once';
    END IF;
    SELECT o.updated_at INTO v_at FROM public.notice_outbox o WHERE o.id = v_id;
    PERFORM public.notice_delivery_record(v_tag || '-d1', 'delivered', timestamptz '2026-07-01 00:00:00+00');
    IF (SELECT o.delivered_at FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM timestamptz '2026-06-01 00:00:00+00'
       OR (SELECT o.updated_at FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM v_at THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a second delivery changed the row';
    END IF;
    v_json := public.notice_delivery_record(v_tag || '-d1', 'bounced', now());
    IF v_json ->> 'recorded' IS DISTINCT FROM 'true'
       OR (SELECT o.state || ':' || o.last_failure FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'failed:bounced'
       OR (SELECT m.reason FROM public.mail_suppressions m
            WHERE m.address_hash = (SELECT o.address_hash FROM public.notice_outbox o WHERE o.id = v_id)) IS DISTINCT FROM 'bounce' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a bounce was not recorded';
    END IF;
    SELECT o.updated_at INTO v_at FROM public.notice_outbox o WHERE o.id = v_id;
    PERFORM public.notice_delivery_record(v_tag || '-d1', 'bounced', now());
    IF (SELECT o.updated_at FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM v_at
       OR (SELECT count(*) FROM public.mail_suppressions m
            WHERE m.address_hash = (SELECT o.address_hash FROM public.notice_outbox o WHERE o.id = v_id)) IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a second bounce changed the row';
    END IF;

    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    SELECT o.id INTO v_id FROM public.notice_outbox o WHERE o.notice_id = v_nid;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'suppressed' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a later row of a bounced address was not skipped';
    END IF;

    DELETE FROM public.mail_suppressions
     WHERE address_hash = (SELECT u.address_hash FROM public.notice_outbox u WHERE u.provider_id = v_tag || '-d1');
    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    SELECT o.id INTO v_id FROM public.notice_outbox o WHERE o.notice_id = v_nid;
    v_json := public.notice_outbox_claim(v_ch, 1);
    PERFORM public.notice_outbox_record(v_id, ((v_json -> 'rows' -> 0) ->> 'claim')::uuid, 'sent', v_tag || '-d2', NULL);
    PERFORM public.notice_delivery_record(v_tag || '-d2', 'complained', now());
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.id = v_id) IS DISTINCT FROM 'complained'
       OR (SELECT m.reason FROM public.mail_suppressions m
            WHERE m.address_hash = (SELECT o.address_hash FROM public.notice_outbox o WHERE o.id = v_id)) IS DISTINCT FROM 'complaint' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a complaint was not recorded';
    END IF;
    v_json := public.notice_delivery_record(v_tag || '-missing', 'delivered', now());
    IF v_json ->> 'recorded' IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: an unknown provider was recorded';
    END IF;
    BEGIN
      PERFORM public.notice_delivery_record(v_tag || '-d2', 'opened', now());
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: an unknown kind was accepted';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg IS DISTINCT FROM 'badKind' THEN RAISE; END IF;
    END;

    v_json := public.notice_unsubscribe(gen_random_uuid(), v_ev, v_ch);
    IF v_json IS DISTINCT FROM jsonb_build_object('done', false, 'why', 'badValue') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: an unknown person was accepted';
    END IF;
    v_json := public.notice_unsubscribe(v_user, v_ev || '.missing', v_ch);
    IF v_json IS DISTINCT FROM jsonb_build_object('done', false, 'why', 'badValue') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: an unknown event was accepted';
    END IF;
    SELECT pr.notification_prefs INTO v_prefs FROM public.profiles pr
     WHERE pr.user_id = v_user AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%');
    v_json := public.notice_unsubscribe(v_user, v_fix, v_ch);
    IF v_json IS DISTINCT FROM jsonb_build_object('done', false, 'why', 'notEditable')
       OR (SELECT pr.notification_prefs FROM public.profiles pr WHERE pr.user_id = v_user AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%')) IS DISTINCT FROM v_prefs THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a fixed notice was muted';
    END IF;

    DELETE FROM public.mail_suppressions
     WHERE address_hash = (SELECT u.address_hash FROM public.notice_outbox u WHERE u.provider_id = v_tag || '-d2');
    UPDATE public.profiles
       SET notification_prefs = jsonb_build_object('kept', jsonb_build_object(v_ch, true))
     WHERE user_id = v_user AND user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%');
    v_n := v_n + 1;
    v_nid := public.notify_emit(v_ev, v_user, NULL, 'c' || v_n::text, '{}'::jsonb);
    v_json := public.notice_unsubscribe(v_user, v_ev, v_ch);
    IF v_json IS DISTINCT FROM jsonb_build_object('done', true)
       OR (SELECT pr.notification_prefs -> 'kept' ->> v_ch FROM public.profiles pr WHERE pr.user_id = v_user AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%')) IS DISTINCT FROM 'true'
       OR (SELECT pr.notification_prefs -> v_ev ->> v_ch FROM public.profiles pr WHERE pr.user_id = v_user) IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: an unsubscribe did not store false and keep the other key';
    END IF;
    SELECT pr.updated_at INTO v_at FROM public.profiles pr
     WHERE pr.user_id = v_user AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%');
    v_json := public.notice_unsubscribe(v_user, v_ev, v_ch);
    IF v_json IS DISTINCT FROM jsonb_build_object('done', true)
       OR (SELECT pr.updated_at FROM public.profiles pr WHERE pr.user_id = v_user AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%')) IS DISTINCT FROM v_at THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a second unsubscribe wrote again';
    END IF;
    v_json := public.notice_outbox_claim(v_ch, 1);
    IF (SELECT o.last_failure FROM public.notice_outbox o WHERE o.notice_id = v_nid) IS DISTINCT FROM 'muted' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: an unsubscribed row was not skipped muted';
    END IF;

    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel)
    VALUES (v_evs, 'staff', 'services', 'view', 500, 'staff', 'routine', 'admin');
    INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES (v_evs, v_ch, true, true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at, email_confirmed_at)
    VALUES (v_staff, 'staff.' || v_tag || '@example.test', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.resources r JOIN public.permissions p ON p.resource_id = r.id
     WHERE r.name = 'services' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    v_n := v_n + 1;
    PERFORM public.notify_emit(v_evs, NULL, NULL, 'c' || v_n::text, '{}'::jsonb);
    DELETE FROM public.notice_outbox o WHERE o.channel = v_ch AND o.state = 'queued' AND o.user_id IS DISTINCT FROM v_staff;
    PERFORM public.notice_unsubscribe(v_staff, v_evs, v_ch);
    IF (SELECT pr.notification_prefs -> 'staff' ->> v_ch FROM public.profiles pr WHERE pr.user_id = v_staff AND pr.user_id IN (SELECT id FROM auth.users WHERE email LIKE '%e2e-mig-%')) IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 4 proof: a staff unsubscribe did not store the staff key';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-a2-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-a2-file-4-proof-ok' THEN
      RAISE;
    END IF;
  END;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261217160300') ON CONFLICT DO NOTHING;
