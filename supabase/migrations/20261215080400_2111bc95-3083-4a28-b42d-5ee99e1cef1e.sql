-- Cursor stage 3 a1, file 4 of 4 — THE CONTROL PAGE'S DOORS (brief docs/governance/briefs/cursor-stage3-a1.md, contract 6; DEC-686).
--   They ask the permissions the Services area already has — services:view and services:manage (manage carries its step-up row): a notice channel is
--   an outside service's switch, like an AI feature's, so no new permission is made.
--   1. admin_notice_matrix(), class staff-reader, services:view, country global: every channel (enabled, its queued and claimed outbox rows, its
--      failed rows of the last 24 hours) and every event (audience, group, priority, panel, enabled, locked, hourly cap, `<resource>:<action>` for a
--      staff event, its channel rows), both lists sorted by their key.
--   2. admin_notice_event_set(p_event, p_enabled, p_priority), class staff, services:manage, step-up row, dial staff_config, audit notices.event_set.
--   3. admin_notice_event_channel_set(p_event, p_channel, p_enabled), the same cells, audit notices.event_channel_set.
--   4. admin_notice_channel_set(p_channel, p_enabled), the same cells, audit notices.channel_set.
--   An unknown name or a null is badValue; a value as it stands is nothingChanged; a locked event's site-wide switch cannot go off (notEditable; its
--   priority and its channel rows may change). Each change writes one audit row whose meta holds the names and the values set, and the values they
--   replaced — names and booleans, never a person's words. The three setters are the only writers of the switches after the seed.
-- Chained after file 3 (the mark 20261215100200). Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13,
-- CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261215100200') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 4: the mark 20261215100200 (file 3) must be applied first';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'notice_events' AND c.column_name = 'locked')
     OR NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'notice_event_channels' AND c.column_name = 'enabled') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 4: the control columns of file 1 are missing';
  END IF;
  IF to_regprocedure('public.admin_notice_matrix()') IS NOT NULL OR to_regprocedure('public.admin_notice_event_set(text,boolean,text)') IS NOT NULL
     OR to_regprocedure('public.admin_notice_event_channel_set(text,text,boolean)') IS NOT NULL OR to_regprocedure('public.admin_notice_channel_set(text,boolean)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 4: a control door already exists';
  END IF;
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'services' AND p.action IN ('view', 'manage')) <> 2
     OR NOT EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'services' AND p.action = 'manage' AND p.requires_step_up)
     OR NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'staff_config') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 4: services:view, services:manage (with its step-up) or the dial staff_config is missing';
  END IF;
  IF to_regprocedure('public.log_audit(text,text,text,jsonb)') IS NULL OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 4: the door shell or the audit writer this file calls is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the reader
CREATE FUNCTION public.admin_notice_matrix()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object(
    'channels', (SELECT coalesce(jsonb_agg(jsonb_build_object(
                   'channel', c.channel,
                   'enabled', c.enabled,
                   'queued', (SELECT count(*) FROM public.notice_outbox ob WHERE ob.channel = c.channel AND ob.state IN ('queued', 'claimed')),
                   'failed_24h', (SELECT count(*) FROM public.notice_outbox ob
                                   WHERE ob.channel = c.channel AND ob.state = 'failed' AND ob.updated_at > now() - interval '24 hours'))
                 ORDER BY c.channel), '[]'::jsonb)
                   FROM public.notice_channels c),
    'events', (SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'event', e.event,
                 'audience', e.audience,
                 'group', e.grp,
                 'priority', e.priority,
                 'panel', e.panel,
                 'enabled', e.enabled,
                 'locked', e.locked,
                 'hourly_cap', e.hourly_cap,
                 'permission', CASE WHEN e.audience = 'staff' THEN e.resource || ':' || e.action END,
                 'channels', (SELECT coalesce(jsonb_agg(jsonb_build_object('channel', ec.channel, 'enabled', ec.enabled, 'may_mute', ec.may_mute)
                                                        ORDER BY ec.channel), '[]'::jsonb)
                                FROM public.notice_event_channels ec WHERE ec.event = e.event))
               ORDER BY e.event), '[]'::jsonb)
                 FROM public.notice_events e));
END
$function$;
COMMENT ON FUNCTION public.admin_notice_matrix() IS
  'Cursor stage 3 a1 (contract 6): the control page''s one reader — every notice channel with its switch and its queued and last-day failed outbox counts, and every event with its group, priority, panel, switches, lock, cap, permission and channel rows. services:view, global. Reads only.';

-- ------------------------------------------------------------ 2. an event's site-wide switch and priority
CREATE FUNCTION public.admin_notice_event_set(p_event text, p_enabled boolean, p_priority text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_old public.notice_events%ROWTYPE;
BEGIN
  -- the gate first (permission, then the second factor, then the dial), before the first read
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_event IS NULL OR p_enabled IS NULL OR p_priority IS NULL OR p_priority NOT IN ('urgent', 'important', 'routine') THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  SELECT * INTO v_old FROM public.notice_events e WHERE e.event = p_event FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
  IF v_old.locked AND NOT p_enabled THEN PERFORM public.door_refuse('notEditable'); END IF;
  IF v_old.enabled = p_enabled AND v_old.priority = p_priority THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.notice_events SET enabled = p_enabled, priority = p_priority WHERE event = p_event;
  PERFORM public.log_audit('notices.event_set', 'notice_event', p_event,
    jsonb_build_object('event', p_event, 'enabled', p_enabled, 'priority', p_priority,
                       'before', jsonb_build_object('enabled', v_old.enabled, 'priority', v_old.priority)));
  RETURN jsonb_build_object('event', p_event, 'enabled', p_enabled, 'priority', p_priority);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_notice_event_set', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_notice_event_set(text, boolean, text) IS
  'Cursor stage 3 a1 (contract 6): a person with services:manage (second factor) switches a notice event on or off for the whole site and sets its priority, with an audit row. A locked event cannot be switched off. Writes the two columns and the row''s update stamp.';

-- ------------------------------------------------------------ 3. one channel of one event
CREATE FUNCTION public.admin_notice_event_channel_set(p_event text, p_channel text, p_enabled boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_old boolean;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_event IS NULL OR p_channel IS NULL OR p_enabled IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT ec.enabled INTO v_old FROM public.notice_event_channels ec WHERE ec.event = p_event AND ec.channel = p_channel FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
  IF v_old = p_enabled THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.notice_event_channels SET enabled = p_enabled WHERE event = p_event AND channel = p_channel;
  PERFORM public.log_audit('notices.event_channel_set', 'notice_event_channel', p_event || ':' || p_channel,
    jsonb_build_object('event', p_event, 'channel', p_channel, 'enabled', p_enabled, 'before', jsonb_build_object('enabled', v_old)));
  RETURN jsonb_build_object('event', p_event, 'channel', p_channel, 'enabled', p_enabled);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_notice_event_channel_set', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_notice_event_channel_set(text, text, boolean) IS
  'Cursor stage 3 a1 (contract 6): a person with services:manage (second factor) switches one channel of one notice event on or off, with an audit row. A locked event''s channel may be switched off: the in-app notice still stands.';

-- ------------------------------------------------------------ 4. a channel's site-wide switch
CREATE FUNCTION public.admin_notice_channel_set(p_channel text, p_enabled boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_old boolean;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_channel IS NULL OR p_enabled IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT c.enabled INTO v_old FROM public.notice_channels c WHERE c.channel = p_channel FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
  IF v_old = p_enabled THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.notice_channels SET enabled = p_enabled WHERE channel = p_channel;
  PERFORM public.log_audit('notices.channel_set', 'notice_channel', p_channel,
    jsonb_build_object('channel', p_channel, 'enabled', p_enabled, 'before', jsonb_build_object('enabled', v_old)));
  RETURN jsonb_build_object('channel', p_channel, 'enabled', p_enabled);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_notice_channel_set', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_notice_channel_set(text, boolean) IS
  'Cursor stage 3 a1 (contract 6): a person with services:manage (second factor) switches a notice channel on or off for the whole site, with an audit row.';

REVOKE ALL ON FUNCTION public.admin_notice_matrix() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_notice_matrix() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_notice_event_set(text, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_notice_event_set(text, boolean, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_notice_event_channel_set(text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_notice_event_channel_set(text, text, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_notice_channel_set(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_notice_channel_set(text, boolean) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: each door executable by authenticated and the service role and by neither anon nor PUBLIC; flags; bodies.
--   (b) the reader key by key for a holder of services:view alone: both lists sorted, each element's keys, a scratch member event, a locked one and a
--       staff one, the channel counts (queued and claimed; failed in the last day only; another channel's rows never), refused without the
--       permission, to a member and with no session.
--   (c) each setter as a holder of services:manage after the second factor: the change, its audit row (the names, the values set and the ones replaced),
--       nothingChanged, every badValue, notEditable for a locked scratch event and its priority still editable, a locked event's channel switched off,
--       the row and the audit untouched by every refusal.
--   (d) the gates: a holder of services:view alone, a member and a caller with no second factor are refused each setter and change nothing; the dial.
--   (e) the reader's counts use the outbox's own index.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_pre     text := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_ev_a    text;
  v_ev_l    text;
  v_ev_s    text;
  v_ch_a    text := 'e2e_mig_' || substr(v_hex, 9, 8);
  v_ch_b    text := 'e2e_mig_' || substr(v_hex, 17, 8);
  v_ch_c    text := 'e2e_mig_' || substr(v_hex, 25, 7);
  v_mg      uuid := gen_random_uuid();
  v_mg2     uuid := gen_random_uuid();
  v_vw      uuid := gen_random_uuid();
  v_mem     uuid := gen_random_uuid();
  v_role_m  uuid;
  v_role_v  uuid;
  v_n       uuid;
  v_json    jsonb;
  v_json2   jsonb;
  v_el      jsonb;
  v_audit   bigint;
  v_rows    text;
  v_plan    text;
  v_state   text;
  v_msg     text;
  v_fn      text;
  v_i       integer;
  v_fns     text[] := ARRAY['admin_notice_matrix()', 'admin_notice_event_set(text,boolean,text)', 'admin_notice_event_channel_set(text,text,boolean)', 'admin_notice_channel_set(text,boolean)'];
  v_md5s    text[] := ARRAY['2feb78422a2db3427864a48e6ca3877b', '72aed1ba8aa0fc65445b479532a0fa92', 'cbda01f12f2b4f2904c72d842f673be4', '1116d3ff3aee14129884da5115402986'];
  v_vol     text[] := ARRAY['s', 'v', 'v', 'v'];
BEGIN
  -- (a) the catalog
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3a1f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_ev_a := v_pre || '.mem_free';
    v_ev_l := v_pre || '.mem_lock';
    v_ev_s := v_pre || '.staff_a';
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_mg, v_mg2, v_vw, v_mem]) u;
    -- two roles: services view and manage; services view alone. Each staff caller: a verified factor and a session that used it just now.
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-m', v_tag) RETURNING id INTO v_role_m;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_m, 'view'), (v_role_m, 'manage'), (v_role_v, 'view')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'services' JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_m, v_role_v)) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_mg, v_role_m, 'global'), (v_mg2, v_role_m, 'global'), (v_vw, v_role_v, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_mg, v_mg2, v_vw]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_mg, v_mg2, v_vw]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_mg, v_mg2, v_vw]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'staff_config', 1000 FROM unnest(ARRAY[v_mg, v_vw, v_mem]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_mg2, 'staff_config', 1);

    -- the caller; a session that is not the person's own (it has not used the second factor) is the second argument
    CREATE FUNCTION pg_temp.s3a1c_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    -- the refusal a statement answers (the code before its colon), or none: a reader raises the PGRST body of its code, a door answers ok false,
    -- and the second factor's own refusal is P0009
    CREATE FUNCTION pg_temp.s3a1c_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    DECLARE v_j jsonb;
    BEGIN
      EXECUTE p_sql INTO v_j;
      IF jsonb_typeof(v_j) = 'object' AND v_j ->> 'ok' = 'false' THEN RETURN split_part(v_j ->> 'message', ':', 1); END IF;
      RETURN 'none';
    EXCEPTION
      WHEN SQLSTATE 'P0D01' THEN RETURN split_part(SQLERRM, ':', 1);
      WHEN SQLSTATE 'PGRST' THEN RETURN split_part(SQLERRM::jsonb ->> 'message', ':', 1);
      WHEN SQLSTATE 'P0009' THEN RETURN 'stepUpRequired';
    END $r$;
    CREATE FUNCTION pg_temp.s3a1c_pick(p_list jsonb, p_key text, p_value text) RETURNS jsonb LANGUAGE sql AS $p$
      SELECT e FROM jsonb_array_elements(p_list) e WHERE e ->> p_key = p_value
    $p$;
    -- the scratch rows' whole state as one text, and the scratch audit rows' count
    CREATE FUNCTION pg_temp.s3a1c_state(p_pre text) RETURNS text LANGUAGE sql AS $s$
      SELECT coalesce((SELECT string_agg(e.event || '|' || e.enabled::text || '|' || e.priority || '|' || e.locked::text, ';' ORDER BY e.event COLLATE "C")
                         FROM public.notice_events e WHERE e.event LIKE p_pre || '.%'), '')
          || '#' || coalesce((SELECT string_agg(ec.event || '|' || ec.channel || '|' || ec.enabled::text, ';' ORDER BY ec.event COLLATE "C", ec.channel COLLATE "C")
                                FROM public.notice_event_channels ec WHERE ec.channel LIKE 'e2e\_mig\_%'), '')
          || '#' || coalesce((SELECT string_agg(c.channel || '|' || c.enabled::text, ';' ORDER BY c.channel COLLATE "C")
                                FROM public.notice_channels c WHERE c.channel LIKE 'e2e\_mig\_%'), '')
    $s$;
    CREATE FUNCTION pg_temp.s3a1c_audits() RETURNS bigint LANGUAGE sql AS $a$
      SELECT count(*) FROM public.audit_log a WHERE a.action IN ('notices.event_set', 'notices.event_channel_set', 'notices.channel_set')
    $a$;
    REVOKE ALL ON FUNCTION pg_temp.s3a1c_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1c_refusal(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1c_pick(jsonb, text, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1c_state(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1c_audits() FROM PUBLIC;

    -- the scratch rows: a free member event, a locked one, a staff one; three channels (a off, b on, c on with no event); the channel rows
    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
      (v_ev_a, 'member', NULL, NULL, 50, 'ads', 'important', 'selling', false),
      (v_ev_l, 'member', NULL, NULL, 40, 'account', 'routine', 'account', true),
      (v_ev_s, 'staff', 'screening', 'view', 30, 'staff', 'urgent', 'admin', false);
    INSERT INTO public.notice_channels (channel, enabled) VALUES (v_ch_a, false), (v_ch_b, true), (v_ch_c, true);
    INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES
      (v_ev_a, v_ch_a, false, true), (v_ev_a, v_ch_b, true, true), (v_ev_l, v_ch_b, false, true), (v_ev_s, v_ch_a, false, false);
    -- the outbox of channel b: queued, claimed, sent, failed an hour ago, failed two days ago; channel a: one queued row
    INSERT INTO public.notices (event, user_id, cause, facts) SELECT v_ev_a, v_mem, 'e2e-o' || g, '{}'::jsonb FROM generate_series(1, 6) g;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id, state, updated_at)
    SELECT n.id, t.channel, v_mem, t.state, t.at
      FROM (VALUES ('e2e-o1', v_ch_b, 'queued', now()), ('e2e-o2', v_ch_b, 'claimed', now()), ('e2e-o3', v_ch_b, 'sent', now()),
                   ('e2e-o4', v_ch_b, 'failed', now() - interval '1 hour'), ('e2e-o5', v_ch_b, 'failed', now() - interval '2 days'),
                   ('e2e-o6', v_ch_a, 'queued', now())) AS t(cause, channel, state, at)
      JOIN public.notices n ON n.cause = t.cause;

    -- (b) the reader, as a holder of services:view alone
    PERFORM pg_temp.s3a1c_as(v_vw);
    v_json := public.admin_notice_matrix();
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['channels', 'events']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'channels' -> 0) k) IS DISTINCT FROM ARRAY['channel', 'enabled', 'failed_24h', 'queued']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'events' -> 0) k)
          IS DISTINCT FROM ARRAY['audience', 'channels', 'enabled', 'event', 'group', 'hourly_cap', 'locked', 'panel', 'permission', 'priority'] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): the matrix has not exactly the keys of contract 6: %', v_json;
    END IF;
    IF (SELECT array_agg(e ->> 'event' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'events') WITH ORDINALITY t(e, ord))
         IS DISTINCT FROM (SELECT array_agg(e ->> 'event' ORDER BY e ->> 'event') FROM jsonb_array_elements(v_json -> 'events') e)
       OR (SELECT array_agg(e ->> 'channel' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'channels') WITH ORDINALITY t(e, ord))
         IS DISTINCT FROM (SELECT array_agg(e ->> 'channel' ORDER BY e ->> 'channel') FROM jsonb_array_elements(v_json -> 'channels') e)
       OR jsonb_array_length(v_json -> 'events') <> (SELECT count(*) FROM public.notice_events)
       OR jsonb_array_length(v_json -> 'channels') <> (SELECT count(*) FROM public.notice_channels) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): the matrix lists are not every event and every channel, sorted by their keys';
    END IF;
    IF pg_temp.s3a1c_pick(v_json -> 'events', 'event', v_ev_a) IS DISTINCT FROM jsonb_build_object(
         'event', v_ev_a, 'audience', 'member', 'group', 'ads', 'priority', 'important', 'panel', 'selling', 'enabled', true, 'locked', false,
         'hourly_cap', 50, 'permission', NULL,
         -- the channel rows come sorted by their names, which carry a random part: the expectation is sorted the same way
         'channels', (SELECT jsonb_agg(x.o ORDER BY x.o ->> 'channel')
                        FROM (VALUES (jsonb_build_object('channel', v_ch_a, 'enabled', true, 'may_mute', false)),
                                     (jsonb_build_object('channel', v_ch_b, 'enabled', true, 'may_mute', true))) x(o)))
       OR pg_temp.s3a1c_pick(v_json -> 'events', 'event', v_ev_l) IS DISTINCT FROM jsonb_build_object(
         'event', v_ev_l, 'audience', 'member', 'group', 'account', 'priority', 'routine', 'panel', 'account', 'enabled', true, 'locked', true,
         'hourly_cap', 40, 'permission', NULL, 'channels', jsonb_build_array(jsonb_build_object('channel', v_ch_b, 'enabled', true, 'may_mute', false)))
       OR pg_temp.s3a1c_pick(v_json -> 'events', 'event', v_ev_s) IS DISTINCT FROM jsonb_build_object(
         'event', v_ev_s, 'audience', 'staff', 'group', 'staff', 'priority', 'urgent', 'panel', 'admin', 'enabled', true, 'locked', false,
         'hourly_cap', 30, 'permission', 'screening:view', 'channels', jsonb_build_array(jsonb_build_object('channel', v_ch_a, 'enabled', false, 'may_mute', false))) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): a scratch event is not told as its row says: %', v_json;
    END IF;
    IF pg_temp.s3a1c_pick(v_json -> 'channels', 'channel', v_ch_b) IS DISTINCT FROM jsonb_build_object('channel', v_ch_b, 'enabled', true, 'queued', 2, 'failed_24h', 1)
       OR pg_temp.s3a1c_pick(v_json -> 'channels', 'channel', v_ch_a) IS DISTINCT FROM jsonb_build_object('channel', v_ch_a, 'enabled', false, 'queued', 1, 'failed_24h', 0)
       OR pg_temp.s3a1c_pick(v_json -> 'channels', 'channel', v_ch_c) IS DISTINCT FROM jsonb_build_object('channel', v_ch_c, 'enabled', true, 'queued', 0, 'failed_24h', 0) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): the channels'' switches or outbox counts are not as the rows say: %', v_json -> 'channels';
    END IF;
    -- refused: a member, a holder of manage reads (control), a person with no session; the second factor is never a reader's
    PERFORM pg_temp.s3a1c_as(v_mem);
    IF pg_temp.s3a1c_refusal('SELECT public.admin_notice_matrix()') <> 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): a member is not refused permissionDenied';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.s3a1c_refusal('SELECT public.admin_notice_matrix()') <> 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): a caller with no session is not refused notSignedIn';
    END IF;
    PERFORM pg_temp.s3a1c_as(v_mg);
    IF pg_temp.s3a1c_refusal('SELECT public.admin_notice_matrix()') <> 'none' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (b): a holder of services:manage cannot read the matrix';
    END IF;

    -- (c) the setters, as a holder of services:manage with the second factor
    v_audit := pg_temp.s3a1c_audits();
    v_json := public.admin_notice_event_set(v_ev_a, false, 'urgent');
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['enabled', 'event', 'priority']
       OR v_json IS DISTINCT FROM jsonb_build_object('event', v_ev_a, 'enabled', false, 'priority', 'urgent')
       OR NOT EXISTS (SELECT 1 FROM public.notice_events e WHERE e.event = v_ev_a AND NOT e.enabled AND e.priority = 'urgent' AND NOT e.locked AND e.grp = 'ads' AND e.panel = 'selling')
       OR pg_temp.s3a1c_audits() <> v_audit + 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'notices.event_set' AND a.actor_id = v_mg AND a.entity_type = 'notice_event' AND a.entity_id = v_ev_a
                        AND a.meta = jsonb_build_object('event', v_ev_a, 'enabled', false, 'priority', 'urgent', 'before', jsonb_build_object('enabled', true, 'priority', 'important'))) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): admin_notice_event_set does not change the row alone and write its one audit row: %', v_json;
    END IF;
    v_rows := pg_temp.s3a1c_state(v_pre);
    v_json := public.admin_notice_event_set(v_ev_a, false, 'urgent');
    IF (v_json ->> 'message') IS DISTINCT FROM 'nothingChanged' OR pg_temp.s3a1c_audits() <> v_audit + 1 OR pg_temp.s3a1c_state(v_pre) IS DISTINCT FROM v_rows THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): both values as they stand are not refused nothingChanged without a trace: %', v_json;
    END IF;
    v_json := public.admin_notice_event_set(v_ev_a, true, 'urgent');
    v_json2 := public.admin_notice_event_set(v_ev_a, true, 'routine');
    IF v_json IS DISTINCT FROM jsonb_build_object('event', v_ev_a, 'enabled', true, 'priority', 'urgent')
       OR v_json2 IS DISTINCT FROM jsonb_build_object('event', v_ev_a, 'enabled', true, 'priority', 'routine')
       OR pg_temp.s3a1c_audits() <> v_audit + 3 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): switching on, and a priority alone, are not each a change with an audit row: % %', v_json, v_json2;
    END IF;
    -- a locked event: its switch cannot go off (twice: with and without a new priority), its priority changes, it can stay on
    v_rows := pg_temp.s3a1c_state(v_pre);
    v_audit := pg_temp.s3a1c_audits();
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, false, %L)', v_ev_l, 'routine')) <> 'notEditable'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, false, %L)', v_ev_l, 'urgent')) <> 'notEditable'
       OR pg_temp.s3a1c_state(v_pre) IS DISTINCT FROM v_rows OR pg_temp.s3a1c_audits() <> v_audit THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): a locked event can be switched off, or a refusal left a trace';
    END IF;
    v_json := public.admin_notice_event_set(v_ev_l, true, 'important');
    IF v_json IS DISTINCT FROM jsonb_build_object('event', v_ev_l, 'enabled', true, 'priority', 'important')
       OR NOT EXISTS (SELECT 1 FROM public.notice_events e WHERE e.event = v_ev_l AND e.enabled AND e.locked AND e.priority = 'important')
       OR pg_temp.s3a1c_audits() <> v_audit + 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): a locked event''s priority does not change: %', v_json;
    END IF;
    -- every badValue of the event door
    v_rows := pg_temp.s3a1c_state(v_pre);
    v_audit := pg_temp.s3a1c_audits();
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, true, %L)', v_pre || '.nothing', 'routine')) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, NULL, %L)', v_ev_a, 'routine')) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, true, NULL)', v_ev_a)) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, true, %L)', v_ev_a, 'nothing')) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(NULL, true, %L)', 'routine')) <> 'badValue'
       OR pg_temp.s3a1c_state(v_pre) IS DISTINCT FROM v_rows OR pg_temp.s3a1c_audits() <> v_audit THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): an event door''s bad value is not badValue, or left a trace';
    END IF;

    -- an event's channel
    v_json := public.admin_notice_event_channel_set(v_ev_a, v_ch_a, false);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['channel', 'enabled', 'event']
       OR v_json IS DISTINCT FROM jsonb_build_object('event', v_ev_a, 'channel', v_ch_a, 'enabled', false)
       OR NOT EXISTS (SELECT 1 FROM public.notice_event_channels ec WHERE ec.event = v_ev_a AND ec.channel = v_ch_a AND NOT ec.enabled)
       OR EXISTS (SELECT 1 FROM public.notice_event_channels ec WHERE ec.event = v_ev_a AND ec.channel = v_ch_b AND NOT ec.enabled)
       OR pg_temp.s3a1c_audits() <> v_audit + 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'notices.event_channel_set' AND a.actor_id = v_mg AND a.entity_type = 'notice_event_channel'
                        AND a.entity_id = v_ev_a || ':' || v_ch_a
                        AND a.meta = jsonb_build_object('event', v_ev_a, 'channel', v_ch_a, 'enabled', false, 'before', jsonb_build_object('enabled', true))) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): admin_notice_event_channel_set does not change the one row and write its audit row: %', v_json;
    END IF;
    v_rows := pg_temp.s3a1c_state(v_pre);
    v_audit := pg_temp.s3a1c_audits();
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, false)', v_ev_a, v_ch_a)) <> 'nothingChanged'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, true)', v_ev_a, v_ch_c)) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, true)', v_pre || '.nothing', v_ch_a)) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, NULL)', v_ev_a, v_ch_a)) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(NULL, %L, true)', v_ch_a)) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, NULL, true)', v_ev_a)) <> 'badValue'
       OR pg_temp.s3a1c_state(v_pre) IS DISTINCT FROM v_rows OR pg_temp.s3a1c_audits() <> v_audit THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): an event channel door''s refusal is not the one the brief names, or left a trace';
    END IF;
    -- a locked event's channel may be switched off, and on again
    v_json := public.admin_notice_event_channel_set(v_ev_l, v_ch_b, false);
    v_json2 := public.admin_notice_event_channel_set(v_ev_l, v_ch_b, true);
    IF (v_json ->> 'enabled') IS DISTINCT FROM 'false' OR (v_json2 ->> 'enabled') IS DISTINCT FROM 'true' OR pg_temp.s3a1c_audits() <> v_audit + 2
       OR NOT EXISTS (SELECT 1 FROM public.notice_events e WHERE e.event = v_ev_l AND e.enabled AND e.locked) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): a locked event''s channel row cannot be switched off and on: % %', v_json, v_json2;
    END IF;

    -- a channel
    v_audit := pg_temp.s3a1c_audits();
    v_json := public.admin_notice_channel_set(v_ch_a, true);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['channel', 'enabled']
       OR v_json IS DISTINCT FROM jsonb_build_object('channel', v_ch_a, 'enabled', true)
       OR NOT EXISTS (SELECT 1 FROM public.notice_channels c WHERE c.channel = v_ch_a AND c.enabled)
       OR pg_temp.s3a1c_audits() <> v_audit + 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'notices.channel_set' AND a.actor_id = v_mg AND a.entity_type = 'notice_channel' AND a.entity_id = v_ch_a
                        AND a.meta = jsonb_build_object('channel', v_ch_a, 'enabled', true, 'before', jsonb_build_object('enabled', false))) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): admin_notice_channel_set does not change the one row and write its audit row: %', v_json;
    END IF;
    v_rows := pg_temp.s3a1c_state(v_pre);
    v_audit := pg_temp.s3a1c_audits();
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, true)', v_ch_a)) <> 'nothingChanged'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, true)', v_pre || 'nothing')) <> 'badValue'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, NULL)', v_ch_a)) <> 'badValue'
       OR pg_temp.s3a1c_refusal('SELECT public.admin_notice_channel_set(NULL, true)') <> 'badValue'
       OR pg_temp.s3a1c_state(v_pre) IS DISTINCT FROM v_rows OR pg_temp.s3a1c_audits() <> v_audit THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): a channel door''s refusal is not the one the brief names, or left a trace';
    END IF;
    -- the reader tells what the setters did
    v_json := public.admin_notice_matrix();
    IF pg_temp.s3a1c_pick(v_json -> 'channels', 'channel', v_ch_a) -> 'enabled' IS DISTINCT FROM 'true'::jsonb
       OR pg_temp.s3a1c_pick(v_json -> 'events', 'event', v_ev_a) ->> 'priority' IS DISTINCT FROM 'routine'
       OR pg_temp.s3a1c_pick(pg_temp.s3a1c_pick(v_json -> 'events', 'event', v_ev_a) -> 'channels', 'channel', v_ch_a) -> 'enabled' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (c): the matrix does not tell what the setters did';
    END IF;

    -- (d) the gates: view alone, a member, no second factor, no session; each setter refused, every row and the audit as they were
    v_rows := pg_temp.s3a1c_state(v_pre);
    v_audit := pg_temp.s3a1c_audits();
    PERFORM pg_temp.s3a1c_as(v_vw);
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, false, %L)', v_ev_a, 'routine')) <> 'permissionDenied'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, true)', v_ev_a, v_ch_a)) <> 'permissionDenied'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, false)', v_ch_a)) <> 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (d): a holder of services:view alone is not refused each setter';
    END IF;
    PERFORM pg_temp.s3a1c_as(v_mem);
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, false, %L)', v_ev_a, 'routine')) <> 'permissionDenied'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, true)', v_ev_a, v_ch_a)) <> 'permissionDenied'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, false)', v_ch_a)) <> 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (d): a member is not refused each setter';
    END IF;
    PERFORM pg_temp.s3a1c_as(v_mg, gen_random_uuid());
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, false, %L)', v_ev_a, 'routine')) <> 'stepUpRequired'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_channel_set(%L, %L, true)', v_ev_a, v_ch_a)) <> 'stepUpRequired'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, false)', v_ch_a)) <> 'stepUpRequired' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (d): a holder of services:manage without the second factor is not refused each setter';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_event_set(%L, false, %L)', v_ev_a, 'routine')) <> 'notSignedIn'
       OR pg_temp.s3a1c_refusal(format('SELECT public.admin_notice_channel_set(%L, false)', v_ch_a)) <> 'notSignedIn'
       OR pg_temp.s3a1c_state(v_pre) IS DISTINCT FROM v_rows OR pg_temp.s3a1c_audits() <> v_audit THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (d): no session is not refused notSignedIn, or a refused gate left a trace';
    END IF;
    -- the dial staff_config: the second change of a caller whose ceiling is one
    PERFORM pg_temp.s3a1c_as(v_mg2);
    v_json := public.admin_notice_channel_set(v_ch_c, false);
    v_json2 := public.admin_notice_channel_set(v_ch_c, true);
    IF (v_json ->> 'enabled') IS DISTINCT FROM 'false' OR split_part(v_json2 ->> 'message', ':', 1) IS DISTINCT FROM 'rateLimited'
       OR NOT EXISTS (SELECT 1 FROM public.notice_channels c WHERE c.channel = v_ch_c AND NOT c.enabled) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (d): the second change past the dial is not refused rateLimited and left alone: % then %', v_json, v_json2;
    END IF;

    -- (e) the counts' plan: the outbox's own queue index, no sequential read of the table
    PERFORM set_config('request.jwt.claims', '{}', true);
    SET LOCAL enable_seqscan = off;
    v_plan := '';
    FOR v_state IN EXECUTE format('EXPLAIN SELECT count(*) FROM public.notice_outbox ob WHERE ob.channel = %L AND ob.state IN (''queued'', ''claimed'')', v_ch_b) LOOP
      v_plan := v_plan || v_state || ' | ';
    END LOOP;
    IF v_plan NOT LIKE '%notice_outbox_queue_idx%' OR v_plan LIKE '%Seq Scan on notice_outbox%' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (e): the queued count does not read the outbox''s queue index: %', v_plan;
    END IF;
    v_plan := '';
    FOR v_state IN EXECUTE format('EXPLAIN SELECT count(*) FROM public.notice_outbox ob WHERE ob.channel = %L AND ob.state = ''failed'' AND ob.updated_at > now() - interval ''24 hours''', v_ch_b) LOOP
      v_plan := v_plan || v_state || ' | ';
    END LOOP;
    IF v_plan NOT LIKE '%notice_outbox_queue_idx%' OR v_plan LIKE '%Seq Scan on notice_outbox%' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof (e): the failed count does not read the outbox''s queue index: %', v_plan;
    END IF;
    SET LOCAL enable_seqscan = on;

    RAISE EXCEPTION 'cursor-stage3-a1-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage3-a1-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_mg, v_mg2, v_vw, v_mem))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s3a1f4-%')
     OR EXISTS (SELECT 1 FROM public.notice_events WHERE event LIKE v_pre || '.%')
     OR EXISTS (SELECT 1 FROM public.notice_channels WHERE channel LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-%')
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action IN ('notices.event_set', 'notices.event_channel_set', 'notices.channel_set')
                 AND (entity_id LIKE v_pre || '.%' OR entity_id LIKE 'e2e_mig_%')) THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261215100300') ON CONFLICT DO NOTHING;
