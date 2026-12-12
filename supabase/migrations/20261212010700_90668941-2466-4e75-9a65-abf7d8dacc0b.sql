-- Cursor stage 2 b10, file 2 of 5 — THE ONE EMIT FUNCTION (brief docs/governance/briefs/cursor-stage2-b10.md, contract 4; DEC-490, REQ-038).
--   notify_emit(p_event, p_user, p_country, p_cause, p_facts) RETURNS uuid, SECURITY DEFINER, search_path = public, EXECUTE to the service role only.
--   Everything the product tells a person or staff about an event is written here and nowhere else (scripts/conformance/notice-events.test.ts):
--     1. an unknown event raises (a programming fault fails the cause's transaction, with its cause);
--     2. a member event without a person, or with a country, and a staff event with a person, raise;
--     3. a notice of (event, cause, person) that already stands answers its id and writes nothing;
--     4. the limit: when the notices of that event for that recipient (a member: the person; staff: the country, a null country as its own) made
--        in the last hour already number the event's hourly_cap, the answer is NULL and nothing is written (one count on the table's own index, bounded by the
--        cap, so no counter row is locked across the transactions that tell staff);
--     5. the notice is inserted; then, for every channel that is enabled and has a row for the event, one outbox row for each recipient: a member
--        (unless the channel's row may be muted and the person's profiles.notification_prefs -> event ->> channel is the text false), or staff: every
--        holder of the event's permission whose scope reaches the country, asked of has_permission_scoped_core in the mode the staff reader asks
--        (filter): a holder with no country scope reads every notice, a holder scoped to countries reads those of its countries, and a notice with no
--        country is read by holders with no country scope alone.
--   The candidates of a staff notice are read from the roles that hold the permission (or are the super admin), not from every user_roles row: every
--   account carries the base role, so the brief's "every distinct user_roles.user_id" would ask the core once for every member; the core still judges
--   each candidate, so the answer is the one the brief names.
--   It answers the notice's id. Chained after file 1 (the mark 20261212030000). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261212030000') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2: the mark 20261212030000 (file 1) must be applied first';
  END IF;
  IF to_regclass('public.notices') IS NULL OR to_regclass('public.notice_outbox') IS NULL OR to_regclass('public.notice_event_channels') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2: the tables of file 1 are missing';
  END IF;
  IF to_regprocedure('public.notify_emit(text,uuid,character,text,jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2: notify_emit already exists';
  END IF;
  IF to_regprocedure('public.has_permission_scoped_core(uuid,text,text,character,text)') IS NULL OR to_regprocedure('public.get_role_hierarchy(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2: the permission core this function asks is missing';
  END IF;
END $pre$;

CREATE FUNCTION public.notify_emit(p_event text, p_user uuid, p_country character, p_cause text, p_facts jsonb)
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
     WHERE ec.event = p_event AND c.enabled
  LOOP
    IF v_ev.audience = 'member' THEN
      IF v_ch.may_mute AND (SELECT pr.notification_prefs -> p_event ->> v_ch.channel FROM public.profiles pr WHERE pr.user_id = p_user) = 'false' THEN
        CONTINUE;
      END IF;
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
                          WHERE s.allowed AND (s.countries IS NULL OR p_country = ANY (s.countries)))) h;
    END IF;
  END LOOP;
  RETURN v_id;
END
$function$;
COMMENT ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) IS
  'Cursor stage 2 b10 (contract 4, DEC-490): the one function that tells a person or staff about an event. Writes the notice and the outbox row of every enabled channel in the cause''s own transaction, at most once for each (event, cause, person), under the event''s hourly cap for the recipient (NULL over it, nothing written). Raises on an unknown event or a wrong audience. Service role only.';

REVOKE ALL ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: volatile, definer, plpgsql, search path pinned, executable by the service role and by no browser role, the body this file declares.
--   (b) the refusals: an unknown event, a member event without a person or with a country, a staff event with a person each raise.
--   (c) the limit: an event with a cap of one: the first emit answers an id, the same cause answers the same id and one row stands, a second cause
--       answers NULL with one row, another person has their own room, a notice dated two hours back does not count; the staff cap counts a country and
--       a null country each as its own.
--   (d) the outbox of a member: a channel that is switched on and attached gets one row; a channel that is off, and one switched on but not attached,
--       get none; a muted channel gets none when the person's preference says false, and a channel that may not be muted gets its row anyway.
--   (e) the outbox of staff: a scratch role that holds the permission with no country scope, one scoped to the notice's country, one scoped to another
--       country, and a user with no permission: the first two get a row, the others none; a notice with no country reaches the first alone.
--   (f) an over-limit emit writes no notice and no outbox row.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_pre     text := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_cap     text;
  v_out     text;
  v_mute    text;
  v_fixed   text;
  v_scap    text;
  v_staff   text;
  v_ch_on   text := 'e2e_mig_' || substr(v_hex, 9, 8);
  v_ch_off  text := 'e2e_mig_' || substr(v_hex, 17, 8);
  v_ch_free text := 'e2e_mig_' || substr(v_hex, 25, 7);
  v_m1      uuid := gen_random_uuid();
  v_m2      uuid := gen_random_uuid();
  v_m3      uuid := gen_random_uuid();
  v_g       uuid := gen_random_uuid();
  v_x       uuid := gen_random_uuid();
  v_y       uuid := gen_random_uuid();
  v_nn      uuid := gen_random_uuid();
  v_role    uuid;
  v_role_n  uuid;
  v_id1     uuid;
  v_id2     uuid;
  v_id3     uuid;
  v_id      uuid;
  v_n       bigint;
  v_msg     text;
  v_ok      boolean;
  v_fn      text := 'public.notify_emit(text,uuid,character,text,jsonb)';
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (a): the grants of notify_emit differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
            FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (a): the flags of notify_emit differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM '4df67ca5361928a94f1e543311ef5421' THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (a): the body of notify_emit is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b10f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_cap := v_pre || '.cap_one';
    v_out := v_pre || '.mem_out';
    v_mute := v_pre || '.mem_mute';
    v_fixed := v_pre || '.mem_fixed';
    v_scap := v_pre || '.staff_cap';
    v_staff := v_pre || '.staff_out';
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_m1, v_m2, v_m3, v_g, v_x, v_y, v_nn]) u;
    -- the scratch role that holds screening:view, and one that holds nothing
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-h', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-n', v_tag) RETURNING id INTO v_role_n;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'view';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof: the permission screening:view is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_g, v_role, 'global');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_x, v_role, 'country', v_code), (v_y, v_role, 'country', v_code2);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_nn, v_role_n, 'global');
    -- the scratch events: a cap of one, a member event with an outbox, one a person may mute, one they may not, a staff cap of one, a staff event
    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap) VALUES
      (v_cap, 'member', NULL, NULL, 1), (v_out, 'member', NULL, NULL, 5), (v_mute, 'member', NULL, NULL, 5), (v_fixed, 'member', NULL, NULL, 5),
      (v_scap, 'staff', 'screening', 'view', 1), (v_staff, 'staff', 'screening', 'view', 5);
    INSERT INTO public.notice_channels (channel, enabled) VALUES (v_ch_on, false), (v_ch_off, false), (v_ch_free, false);

    -- (b) the refusals
    FOR v_msg IN SELECT unnest(ARRAY['unknown', 'member-no-person', 'member-country', 'staff-person']) LOOP
      v_ok := false;
      BEGIN
        IF v_msg = 'unknown' THEN PERFORM public.notify_emit(v_pre || '.nothing', v_m1, NULL, 'e2e-b', '{}'::jsonb);
        ELSIF v_msg = 'member-no-person' THEN PERFORM public.notify_emit(v_cap, NULL, NULL, 'e2e-b', '{}'::jsonb);
        ELSIF v_msg = 'member-country' THEN PERFORM public.notify_emit(v_cap, v_m1, v_code, 'e2e-b', '{}'::jsonb);
        ELSE PERFORM public.notify_emit(v_staff, v_m1, NULL, 'e2e-b', '{}'::jsonb);
        END IF;
      EXCEPTION WHEN raise_exception THEN v_ok := true;
      END;
      IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (b): % does not raise', v_msg; END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.notices WHERE event IN (v_cap, v_staff) OR cause = 'e2e-b') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (b): a refused emit left a notice';
    END IF;

    -- (c) the limit
    v_id1 := public.notify_emit(v_cap, v_m1, NULL, 'e2e-c1', jsonb_build_object('listing', 'a-1'));
    IF v_id1 IS NULL OR NOT EXISTS (SELECT 1 FROM public.notices WHERE id = v_id1 AND user_id = v_m1 AND country_code IS NULL AND event = v_cap AND cause = 'e2e-c1' AND facts = jsonb_build_object('listing', 'a-1')) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): the first emit answers no notice';
    END IF;
    v_id2 := public.notify_emit(v_cap, v_m1, NULL, 'e2e-c1', '{}'::jsonb);
    IF v_id2 IS DISTINCT FROM v_id1 OR (SELECT count(*) FROM public.notices WHERE event = v_cap AND user_id = v_m1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): the same cause does not answer the first notice with one row';
    END IF;
    IF public.notify_emit(v_cap, v_m1, NULL, 'e2e-c2', '{}'::jsonb) IS NOT NULL OR (SELECT count(*) FROM public.notices WHERE event = v_cap AND user_id = v_m1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): a second cause over the limit is not NULL with one row';
    END IF;
    IF public.notify_emit(v_cap, v_m2, NULL, 'e2e-c2', '{}'::jsonb) IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): another person has no room of their own';
    END IF;
    UPDATE public.notices SET created_at = now() - interval '2 hours' WHERE id = v_id1;
    v_id3 := public.notify_emit(v_cap, v_m1, NULL, 'e2e-c3', '{}'::jsonb);
    IF v_id3 IS NULL OR v_id3 = v_id1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): a notice dated two hours back still counts';
    END IF;
    -- the staff cap: a country and a null country are each their own
    IF public.notify_emit(v_scap, NULL, v_code, 'e2e-s1', '{}'::jsonb) IS NULL OR public.notify_emit(v_scap, NULL, v_code, 'e2e-s2', '{}'::jsonb) IS NOT NULL
       OR public.notify_emit(v_scap, NULL, v_code2, 'e2e-s3', '{}'::jsonb) IS NULL
       OR public.notify_emit(v_scap, NULL, NULL, 'e2e-s4', '{}'::jsonb) IS NULL OR public.notify_emit(v_scap, NULL, NULL, 'e2e-s5', '{}'::jsonb) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): the staff cap does not count each country, and a null country, on its own';
    END IF;
    IF (SELECT count(*) FROM public.notices WHERE event = v_scap) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (c): a staff notice over the limit was written';
    END IF;

    -- (d) the outbox of a member: the events carry the channels; v_ch_on is switched on, v_ch_off stays off, v_ch_free is on and attached to nothing
    UPDATE public.notice_channels SET enabled = true WHERE channel IN (v_ch_on, v_ch_free);
    INSERT INTO public.notice_event_channels (event, channel, may_mute) VALUES
      (v_out, v_ch_on, false), (v_out, v_ch_off, false), (v_mute, v_ch_on, true), (v_fixed, v_ch_on, false);
    v_id := public.notify_emit(v_out, v_m1, NULL, 'e2e-d1', '{}'::jsonb);
    IF (SELECT count(*) FROM public.notice_outbox WHERE notice_id = v_id) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_on AND user_id = v_m1 AND state = 'queued' AND tries = 0) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (d): an enabled attached channel has not exactly one queued row, or a channel that is off or unattached has one';
    END IF;
    UPDATE public.profiles SET notification_prefs = jsonb_build_object(v_mute, jsonb_build_object(v_ch_on, false), v_fixed, jsonb_build_object(v_ch_on, false)) WHERE user_id = v_m1
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m1 AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles SET notification_prefs = jsonb_build_object(v_mute, jsonb_build_object(v_ch_on, true)) WHERE user_id = v_m3
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m3 AND u.email LIKE 'e2e-mig-%');
    v_id := public.notify_emit(v_mute, v_m1, NULL, 'e2e-d2', '{}'::jsonb);
    IF v_id IS NULL OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (d): a channel the person muted has a row, or the notice is missing';
    END IF;
    v_id := public.notify_emit(v_mute, v_m2, NULL, 'e2e-d3', '{}'::jsonb);
    v_id1 := public.notify_emit(v_mute, v_m3, NULL, 'e2e-d4', '{}'::jsonb);
    IF (SELECT count(*) FROM public.notice_outbox WHERE notice_id IN (v_id, v_id1)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (d): a person with no preference, or one who keeps the channel, has no row';
    END IF;
    v_id := public.notify_emit(v_fixed, v_m1, NULL, 'e2e-d5', '{}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_m1) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (d): a channel that may not be muted was muted';
    END IF;
    -- the same cause again writes no second row
    PERFORM public.notify_emit(v_fixed, v_m1, NULL, 'e2e-d5', '{}'::jsonb);
    IF (SELECT count(*) FROM public.notice_outbox WHERE notice_id = v_id) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (d): the same cause wrote a second outbox row';
    END IF;

    -- (e) the outbox of staff
    INSERT INTO public.notice_event_channels (event, channel, may_mute) VALUES (v_staff, v_ch_on, false), (v_staff, v_ch_off, false);
    v_id := public.notify_emit(v_staff, NULL, v_code, 'e2e-e1', jsonb_build_object('job', 'j-1'));
    IF NOT EXISTS (SELECT 1 FROM public.notices WHERE id = v_id AND user_id IS NULL AND country_code = v_code)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_on AND user_id = v_g)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_on AND user_id = v_x)
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id IN (v_y, v_nn, v_m1))
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel IN (v_ch_off, v_ch_free)) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (e): the holders of the permission in the notice''s country are not the ones with a row';
    END IF;
    v_id := public.notify_emit(v_staff, NULL, NULL, 'e2e-e2', '{}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_g)
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id IN (v_x, v_y, v_nn)) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (e): a notice with no country reached a holder scoped to a country, or missed the global holder';
    END IF;
    v_id := public.notify_emit(v_staff, NULL, v_code2, 'e2e-e3', '{}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_y)
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_x) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (e): the holder of the other country does not read it, or the first one does';
    END IF;

    -- (f) over the limit: no notice and no outbox row
    SELECT (SELECT count(*) FROM public.notices) + (SELECT count(*) FROM public.notice_outbox) INTO v_n;
    IF public.notify_emit(v_scap, NULL, v_code, 'e2e-f1', '{}'::jsonb) IS NOT NULL
       OR (SELECT (SELECT count(*) FROM public.notices) + (SELECT count(*) FROM public.notice_outbox)) <> v_n THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof (f): an over-limit emit wrote a row';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b10-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b10-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b10f2-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_m1, v_m2, v_m3, v_g, v_x, v_y, v_nn))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b10f2-%')
     OR EXISTS (SELECT 1 FROM public.notice_events WHERE event LIKE v_pre || '.%')
     OR EXISTS (SELECT 1 FROM public.notice_channels WHERE channel LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-%') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261212030100') ON CONFLICT DO NOTHING;
