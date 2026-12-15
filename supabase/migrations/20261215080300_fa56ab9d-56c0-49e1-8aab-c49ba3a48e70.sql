-- Cursor stage 3 a1, file 3 of 4 — A PERSON'S OWN NOTICE SETTINGS (brief docs/governance/briefs/cursor-stage3-a1.md, contract 5; DEC-664).
--   1. rate_dials: the dial notice_pref, 60 in 3600 seconds (it rations changing one's own notice settings, which a person honestly does a few times
--      in an hour).
--   2. my_notice_prefs(), class signed-in-reader: every enabled member event with its group, priority, panel and its enabled channels (the event's
--      channel row enabled and the channel enabled), each with `on` (false only when the row may be muted and the caller's
--      notification_prefs -> event ->> channel is the text false) and may_mute; and the one staff switch: null for a caller whom notices_staff_scope
--      reaches no row for, else the enabled channels with `on` false only when notification_prefs -> 'staff' ->> channel is the text false.
--   3. my_notice_pref_set(p_event, p_channel, p_on), class owner, the dial notice_pref: writes the caller's own profiles.notification_prefs only —
--      false is stored at event -> channel, true removes that key (and the event's object when it empties), so the column holds only what a person
--      switched off. A name that is no row is badValue; a fixed channel row (may_mute false) is notEditable.
-- The emit (file 1) and the reader compute "on" by the same rule. Chained after file 2 (the mark 20261215100100). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261215100100') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 3: the mark 20261215100100 (file 2) must be applied first';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'notice_event_channels' AND c.column_name = 'enabled')
     OR NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'notice_events' AND c.column_name = 'enabled') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 3: the control columns of file 1 are missing';
  END IF;
  IF to_regprocedure('public.my_notice_prefs()') IS NOT NULL OR to_regprocedure('public.my_notice_pref_set(text,text,boolean)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'notice_pref') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 3: a settings door or its dial already exists';
  END IF;
  IF to_regprocedure('public.notices_staff_scope(uuid)') IS NULL OR to_regprocedure('public.notify_emit(text,uuid,character,text,jsonb)') IS NULL
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 3: the staff scope, the emit or the door shell this file calls is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the dial
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('notice_pref', 60, 3600);

-- ------------------------------------------------------------ 2. what the caller can switch
CREATE FUNCTION public.my_notice_prefs()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx := public.door_context('reader');
  v_uid    uuid := v_ctx.uid;
  v_prefs  jsonb;
  v_events jsonb;
  v_staff  jsonb;
BEGIN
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
     WHERE c.enabled;
  END IF;
  RETURN jsonb_build_object('events', v_events, 'staff', v_staff);
END
$function$;
COMMENT ON FUNCTION public.my_notice_prefs() IS
  'Cursor stage 3 a1 (contract 5): the caller''s own notice settings — each enabled member event with its group, priority, panel and the channels switched on for it, each with on (false only for a mutable row the caller switched off) and may_mute; and the one staff switch (null unless the caller reads staff notices). Reads only.';

-- ------------------------------------------------------------ 3. the one writer of a person's settings
CREATE FUNCTION public.my_notice_pref_set(p_event text, p_channel text, p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx   public.door_ctx;
  v_uid   uuid;
  v_may   boolean;
  v_prefs jsonb;
  v_ev    jsonb;
  v_new   jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'notice_pref');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_on IS NULL OR p_event IS NULL OR p_channel IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.notice_channels c WHERE c.channel = p_channel) THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_event = 'staff' THEN
    -- the one staff switch is the caller's only when they read staff notices
    IF NOT EXISTS (SELECT 1 FROM public.notices_staff_scope(v_uid)) THEN PERFORM public.door_refuse('badValue'); END IF;
  ELSE
    SELECT ec.may_mute INTO v_may
      FROM public.notice_event_channels ec
      JOIN public.notice_events e ON e.event = ec.event
     WHERE ec.event = p_event AND ec.channel = p_channel AND e.audience = 'member';
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
    IF NOT v_may THEN PERFORM public.door_refuse('notEditable'); END IF;
  END IF;
  -- the caller's own row only, held while it is read and written (two edits of one person do not lose one another)
  SELECT pr.notification_prefs INTO v_prefs FROM public.profiles pr WHERE pr.user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'my_notice_pref_set: the caller has no profile row';
  END IF;
  v_ev := CASE WHEN jsonb_typeof(v_prefs -> p_event) = 'object' THEN v_prefs -> p_event ELSE '{}'::jsonb END;
  IF p_on THEN
    v_ev := v_ev - p_channel;
  ELSE
    v_ev := v_ev || jsonb_build_object(p_channel, false);
  END IF;
  IF v_ev = '{}'::jsonb THEN
    v_new := v_prefs - p_event;
  ELSE
    v_new := jsonb_set(v_prefs, ARRAY[p_event], v_ev, true);
  END IF;
  IF v_new IS DISTINCT FROM v_prefs THEN
    UPDATE public.profiles SET notification_prefs = v_new WHERE user_id = v_uid;
  END IF;
  RETURN jsonb_build_object('event', p_event, 'channel', p_channel, 'on', p_on);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('my_notice_pref_set', 'notice_pref', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.my_notice_pref_set(text, text, boolean) IS
  'Cursor stage 3 a1 (contract 5): sets the caller''s own switch for one channel of one member event (or, for the word staff, of staff notices) — false is stored at event -> channel, true removes the key and the event''s object when it empties. Writes the caller''s own profiles.notification_prefs only; names that are rows, booleans, never free text. A fixed row is notEditable.';

REVOKE ALL ON FUNCTION public.my_notice_prefs() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notice_prefs() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_notice_pref_set(text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notice_pref_set(text, text, boolean) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the dial's row; each door executable by authenticated and the service role and by neither anon nor PUBLIC; flags; bodies.
--   (b) the reader key by key: a mutable and a fixed row of a scratch event, an event that is switched off, an event whose only channel is off, an
--       event whose channel row is off, a staff event; sorted by event; the staff switch null for a member and an object for a staff holder.
--   (c) the writer: a mutable row switched off and on (the key is stored, then removed with the event's object when it empties; other keys and another
--       event's keys stay); the fixed row is notEditable; every badValue; none of them changes the column; another person's column is never touched.
--   (d) the emit and the reader agree: a switched-off mutable row gets no outbox row, and one again when switched on; the staff switch likewise.
--   (e) the dial, and no session.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_pre     text := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_ev_m    text;
  v_ev_f    text;
  v_ev_x    text;
  v_ev_n    text;
  v_ev_d    text;
  v_ev_s    text;
  v_ch_on   text := 'e2e_mig_' || substr(v_hex, 9, 8);
  v_ch_off  text := 'e2e_mig_' || substr(v_hex, 17, 8);
  v_m       uuid := gen_random_uuid();
  v_m2      uuid := gen_random_uuid();
  v_h       uuid := gen_random_uuid();
  v_rl      uuid := gen_random_uuid();
  v_role    uuid;
  v_json    jsonb;
  v_json2   jsonb;
  v_el      jsonb;
  v_prefs   jsonb;
  v_prefs2  jsonb;
  v_id      uuid;
  v_msg     text;
  v_fn      text;
  v_i       integer;
  v_fns     text[] := ARRAY['my_notice_prefs()', 'my_notice_pref_set(text,text,boolean)'];
  v_md5s    text[] := ARRAY['f8e214d73278ae482f8e37cca716a249', '56089176154d47a5ff596565034159f2'];
  v_vol     text[] := ARRAY['s', 'v'];
BEGIN
  -- (a) the catalog
  IF (SELECT count(*) FROM public.rate_dials WHERE action = 'notice_pref' AND max_count = 60 AND window_seconds = 3600) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (a): the dial notice_pref is not 60 in 3600 seconds';
  END IF;
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3a1f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_ev_m := v_pre || '.mem_mute';
    v_ev_f := v_pre || '.mem_fixed';
    v_ev_x := v_pre || '.mem_off';
    v_ev_n := v_pre || '.mem_nochan';
    v_ev_d := v_pre || '.mem_rowoff';
    v_ev_s := v_pre || '.staff_a';
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_m, v_m2, v_h, v_rl]) u;
    -- the staff holder: screening:view with no country scope, a verified factor and a session that used it just now
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-h', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'view';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof: the permission screening:view is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_h, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_h, v_tag || '-h', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_h, v_h, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES (gen_random_uuid(), v_h, now(), now(), 'totp');
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'notice_pref', 1000 FROM unnest(ARRAY[v_m, v_m2, v_h]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_rl, 'notice_pref', 1);

    CREATE FUNCTION pg_temp.s3a1s_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.s3a1s_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    DECLARE v_j jsonb;
    BEGIN
      EXECUTE p_sql INTO v_j;
      IF jsonb_typeof(v_j) = 'object' AND v_j ->> 'ok' = 'false' THEN RETURN split_part(v_j ->> 'message', ':', 1); END IF;
      RETURN 'none';
    EXCEPTION
      WHEN SQLSTATE 'P0D01' THEN RETURN split_part(SQLERRM, ':', 1);
      WHEN SQLSTATE 'PGRST' THEN RETURN split_part(SQLERRM::jsonb ->> 'message', ':', 1);
    END $r$;
    -- one element of a list of objects, by the value of one key
    CREATE FUNCTION pg_temp.s3a1s_pick(p_list jsonb, p_key text, p_value text) RETURNS jsonb LANGUAGE sql AS $p$
      SELECT e FROM jsonb_array_elements(p_list) e WHERE e ->> p_key = p_value
    $p$;
    CREATE FUNCTION pg_temp.s3a1s_prefs(p_user uuid) RETURNS jsonb LANGUAGE sql AS $q$
      SELECT pr.notification_prefs FROM public.profiles pr
       WHERE pr.user_id = p_user AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p_user AND u.email LIKE 'e2e-mig-%')
    $q$;
    REVOKE ALL ON FUNCTION pg_temp.s3a1s_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1s_refusal(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1s_pick(jsonb, text, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1s_prefs(uuid) FROM PUBLIC;

    -- the scratch events and channels: m (mutable on both channels), f (fixed), x (the event switched off), n (its only channel is switched off), d (its
    -- channel row is switched off), s (a staff event)
    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel) VALUES
      (v_ev_m, 'member', NULL, NULL, 500, 'ads', 'important', 'selling'),
      (v_ev_f, 'member', NULL, NULL, 500, 'account', 'urgent', 'account'),
      (v_ev_x, 'member', NULL, NULL, 500, 'community', 'routine', 'account'),
      (v_ev_n, 'member', NULL, NULL, 500, 'messages', 'routine', 'account'),
      (v_ev_d, 'member', NULL, NULL, 500, 'ads', 'routine', 'selling'),
      (v_ev_s, 'staff', 'screening', 'view', 500, 'staff', 'important', 'admin');
    UPDATE public.notice_events SET enabled = false WHERE event = v_ev_x;
    INSERT INTO public.notice_channels (channel, enabled) VALUES (v_ch_on, true), (v_ch_off, false);
    INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES
      (v_ev_m, v_ch_on, true, true), (v_ev_m, v_ch_off, true, true), (v_ev_f, v_ch_on, false, true), (v_ev_x, v_ch_on, true, true),
      (v_ev_n, v_ch_off, true, true), (v_ev_d, v_ch_on, true, false), (v_ev_s, v_ch_on, false, true);

    -- (b) the reader
    PERFORM pg_temp.s3a1s_as(v_m);
    v_json := public.my_notice_prefs();
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['events', 'staff'] OR jsonb_typeof(v_json -> 'staff') <> 'null' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (b): the answer has not exactly events and a null staff for a member: %', v_json;
    END IF;
    v_el := pg_temp.s3a1s_pick(v_json -> 'events', 'event', v_ev_m);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_el) k) IS DISTINCT FROM ARRAY['channels', 'event', 'group', 'panel', 'priority']
       OR (v_el ->> 'group') IS DISTINCT FROM 'ads' OR (v_el ->> 'priority') IS DISTINCT FROM 'important' OR (v_el ->> 'panel') IS DISTINCT FROM 'selling'
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_el -> 'channels' -> 0) k) IS DISTINCT FROM ARRAY['channel', 'may_mute', 'on']
       OR v_el -> 'channels' IS DISTINCT FROM jsonb_build_array(jsonb_build_object('channel', v_ch_on, 'on', true, 'may_mute', true)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (b): the mutable event is not its group, priority, panel and the one channel that is on: %', v_el;
    END IF;
    IF pg_temp.s3a1s_pick(v_json -> 'events', 'event', v_ev_f) -> 'channels' IS DISTINCT FROM jsonb_build_array(jsonb_build_object('channel', v_ch_on, 'on', true, 'may_mute', false))
       OR pg_temp.s3a1s_pick(v_json -> 'events', 'event', v_ev_n) -> 'channels' IS DISTINCT FROM '[]'::jsonb
       OR pg_temp.s3a1s_pick(v_json -> 'events', 'event', v_ev_d) -> 'channels' IS DISTINCT FROM '[]'::jsonb
       OR pg_temp.s3a1s_pick(v_json -> 'events', 'event', v_ev_x) IS NOT NULL OR pg_temp.s3a1s_pick(v_json -> 'events', 'event', v_ev_s) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (b): the fixed row, the empty channel lists, the switched-off event or the staff event are not as the brief says: %', v_json;
    END IF;
    IF (SELECT array_agg(e ->> 'event' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'events') WITH ORDINALITY t(e, ord))
         IS DISTINCT FROM (SELECT array_agg(e ->> 'event' ORDER BY e ->> 'event') FROM jsonb_array_elements(v_json -> 'events') e)
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'events') e JOIN public.notice_events ne ON ne.event = e ->> 'event' WHERE ne.audience <> 'member' OR NOT ne.enabled)
       OR (SELECT count(*) FROM public.notice_events ne WHERE ne.audience = 'member' AND ne.enabled) <> jsonb_array_length(v_json -> 'events') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (b): the events are not every enabled member event, sorted';
    END IF;
    -- the staff holder: an object whose channels are the enabled ones
    PERFORM pg_temp.s3a1s_as(v_h);
    v_json := public.my_notice_prefs();
    IF (SELECT array_agg(k) FROM jsonb_object_keys(v_json -> 'staff') k) IS DISTINCT FROM ARRAY['channels']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'staff' -> 'channels' -> 0) k) IS DISTINCT FROM ARRAY['channel', 'on']
       OR pg_temp.s3a1s_pick(v_json -> 'staff' -> 'channels', 'channel', v_ch_on) IS DISTINCT FROM jsonb_build_object('channel', v_ch_on, 'on', true)
       OR pg_temp.s3a1s_pick(v_json -> 'staff' -> 'channels', 'channel', v_ch_off) IS NOT NULL
       OR (SELECT count(*) FROM public.notice_channels c WHERE c.enabled) <> jsonb_array_length(v_json -> 'staff' -> 'channels') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (b): the staff switch is not the enabled channels, each on: %', v_json -> 'staff';
    END IF;

    -- (c) the writer, as a member whose column already holds a key of another kind, and one that is another event's
    PERFORM pg_temp.s3a1s_as(v_m);
    UPDATE public.profiles SET notification_prefs = jsonb_build_object('keep', jsonb_build_object('a', false))
     WHERE user_id = v_m AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    v_prefs2 := pg_temp.s3a1s_prefs(v_m2);
    v_json := public.my_notice_pref_set(v_ev_m, v_ch_on, false);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['channel', 'event', 'on']
       OR v_json IS DISTINCT FROM jsonb_build_object('event', v_ev_m, 'channel', v_ch_on, 'on', false)
       OR pg_temp.s3a1s_prefs(v_m) IS DISTINCT FROM jsonb_build_object('keep', jsonb_build_object('a', false), v_ev_m, jsonb_build_object(v_ch_on, false)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (c): switching a mutable row off does not store the key beside the others: % %', v_json, pg_temp.s3a1s_prefs(v_m);
    END IF;
    IF pg_temp.s3a1s_pick(public.my_notice_prefs() -> 'events', 'event', v_ev_m) -> 'channels' IS DISTINCT FROM jsonb_build_array(jsonb_build_object('channel', v_ch_on, 'on', false, 'may_mute', true))
       OR pg_temp.s3a1s_pick(public.my_notice_prefs() -> 'events', 'event', v_ev_f) -> 'channels' -> 0 ->> 'on' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (c): the reader does not read the row off and the fixed row on';
    END IF;
    PERFORM public.my_notice_pref_set(v_ev_m, v_ch_off, false);
    PERFORM public.my_notice_pref_set(v_ev_d, v_ch_on, false);
    IF pg_temp.s3a1s_prefs(v_m) IS DISTINCT FROM jsonb_build_object('keep', jsonb_build_object('a', false),
         v_ev_m, jsonb_build_object(v_ch_on, false, v_ch_off, false), v_ev_d, jsonb_build_object(v_ch_on, false)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (c): two channels of one event and another event are not kept side by side: %', pg_temp.s3a1s_prefs(v_m);
    END IF;
    -- off again, same value: nothing moves; on: the key goes, the event's object stays while another key is in it, and goes when it empties
    PERFORM public.my_notice_pref_set(v_ev_m, v_ch_on, false);
    v_json := public.my_notice_pref_set(v_ev_m, v_ch_on, true);
    IF v_json IS DISTINCT FROM jsonb_build_object('event', v_ev_m, 'channel', v_ch_on, 'on', true)
       OR pg_temp.s3a1s_prefs(v_m) IS DISTINCT FROM jsonb_build_object('keep', jsonb_build_object('a', false),
            v_ev_m, jsonb_build_object(v_ch_off, false), v_ev_d, jsonb_build_object(v_ch_on, false)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (c): switching a row on does not remove its key alone: %', pg_temp.s3a1s_prefs(v_m);
    END IF;
    PERFORM public.my_notice_pref_set(v_ev_m, v_ch_off, true);
    PERFORM public.my_notice_pref_set(v_ev_d, v_ch_on, true);
    PERFORM public.my_notice_pref_set(v_ev_d, v_ch_on, true);
    IF pg_temp.s3a1s_prefs(v_m) IS DISTINCT FROM jsonb_build_object('keep', jsonb_build_object('a', false)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (c): an event''s object is not removed when it empties, or a key of another kind went: %', pg_temp.s3a1s_prefs(v_m);
    END IF;
    -- the fixed row, and every badValue: each leaves the column as it was
    v_prefs := pg_temp.s3a1s_prefs(v_m);
    IF pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', v_ev_f, v_ch_on)) <> 'notEditable'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, true)', v_ev_f, v_ch_on)) <> 'notEditable'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, NULL)', v_ev_m, v_ch_on)) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', v_ev_m, v_pre || 'nothing')) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', v_pre || '.nothing', v_ch_on)) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', v_ev_s, v_ch_on)) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', v_ev_n, v_ch_on)) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', 'staff', v_ch_on)) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(NULL, %L, false)', v_ch_on)) <> 'badValue'
       OR pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, NULL, false)', v_ev_m)) <> 'badValue'
       OR pg_temp.s3a1s_prefs(v_m) IS DISTINCT FROM v_prefs OR pg_temp.s3a1s_prefs(v_m2) IS DISTINCT FROM v_prefs2 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (c): a refusal is not the one the brief names, or it changed a column';
    END IF;

    -- (d) the emit and the reader agree: the member's own switch
    PERFORM public.my_notice_pref_set(v_ev_m, v_ch_on, false);
    v_id := public.notify_emit(v_ev_m, v_m, NULL, 'e2e-d1', '{}'::jsonb);
    IF v_id IS NULL OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (d): a channel the reader says is off has an outbox row, or the notice is missing';
    END IF;
    PERFORM public.my_notice_pref_set(v_ev_m, v_ch_on, true);
    v_id := public.notify_emit(v_ev_m, v_m, NULL, 'e2e-d2', '{}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_m AND channel = v_ch_on) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (d): a channel the reader says is on has no outbox row';
    END IF;
    -- the staff switch
    PERFORM pg_temp.s3a1s_as(v_h);
    IF pg_temp.s3a1s_refusal(format('SELECT public.my_notice_pref_set(%L, %L, false)', 'staff', v_ch_off)) <> 'none' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (d): a staff holder cannot set the staff switch of a channel that is a row';
    END IF;
    PERFORM public.my_notice_pref_set('staff', v_ch_off, true);
    v_json := public.my_notice_pref_set('staff', v_ch_on, false);
    IF v_json IS DISTINCT FROM jsonb_build_object('event', 'staff', 'channel', v_ch_on, 'on', false)
       OR pg_temp.s3a1s_prefs(v_h) IS DISTINCT FROM jsonb_build_object('staff', jsonb_build_object(v_ch_on, false))
       OR pg_temp.s3a1s_pick(public.my_notice_prefs() -> 'staff' -> 'channels', 'channel', v_ch_on) IS DISTINCT FROM jsonb_build_object('channel', v_ch_on, 'on', false) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (d): the staff switch is not stored and read as off: %', pg_temp.s3a1s_prefs(v_h);
    END IF;
    v_id := public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d3', '{}'::jsonb);
    IF v_id IS NULL OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_h) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (d): a holder whose staff switch is off has an outbox row';
    END IF;
    PERFORM public.my_notice_pref_set('staff', v_ch_on, true);
    v_id := public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d4', '{}'::jsonb);
    IF pg_temp.s3a1s_prefs(v_h) IS DISTINCT FROM '{}'::jsonb OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_h AND channel = v_ch_on) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (d): the staff switch on does not remove its key and give the row back: %', pg_temp.s3a1s_prefs(v_h);
    END IF;

    -- (e) the dial, and no session
    PERFORM pg_temp.s3a1s_as(v_rl);
    v_json := public.my_notice_pref_set(v_ev_m, v_ch_on, false);
    v_json2 := public.my_notice_pref_set(v_ev_m, v_ch_on, true);
    IF (v_json ->> 'on') IS DISTINCT FROM 'false' OR split_part(v_json2 ->> 'message', ':', 1) IS DISTINCT FROM 'rateLimited'
       OR pg_temp.s3a1s_prefs(v_rl) IS DISTINCT FROM jsonb_build_object(v_ev_m, jsonb_build_object(v_ch_on, false)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (e): the second change past the dial is not refused rateLimited and left alone: % then %', v_json, v_json2;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_json := public.my_notice_pref_set(v_ev_m, v_ch_on, false);
    IF pg_temp.s3a1s_refusal('SELECT public.my_notice_prefs()') <> 'notSignedIn' OR (v_json ->> 'message') IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof (e): a caller with no session is not refused notSignedIn: %', v_json;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-a1-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage3-a1-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_m, v_m2, v_h, v_rl))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s3a1f3-%')
     OR EXISTS (SELECT 1 FROM public.notice_events WHERE event LIKE v_pre || '.%')
     OR EXISTS (SELECT 1 FROM public.notice_channels WHERE channel LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-%') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261215100200') ON CONFLICT DO NOTHING;
