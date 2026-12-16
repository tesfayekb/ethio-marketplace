-- Cursor stage 3 a1, file 1 of 4 — THE NOTICE CONTROL DATA, THE FACTS AND THE EMIT (brief docs/governance/briefs/cursor-stage3-a1.md, contracts 1 to 3;
-- DEC-659, DEC-664, DEC-686).
--   1. notice_events gains grp (messages, ads, account, community, staff), priority (urgent, important, routine), panel (account, selling, admin;
--      a staff event's panel is admin, a member event's is account or selling), enabled (the whole site's switch, default true) and locked (default
--      false); notice_event_channels gains enabled (default true). The eight events' values are set in this file before the NOT NULLs; every event
--      and every event's channel row stays enabled, and no channel's switch is touched.
--   2. notice_facts_ok is redeclared whole with four more allowed keys (conversation, question, case, shop); every other word of its body stays.
--   3. notify_emit is redeclared whole from its last declaration (20261212010700), header attributes kept (SECURITY DEFINER, search_path, EXECUTE to
--      the service role alone), with three changes and no other: (a) straight after the event's row is read, an event whose enabled is false answers
--      NULL and writes nothing; (b) the channel loop also asks that the event's channel row is enabled; (c) in the staff branch a holder whose
--      profiles.notification_prefs -> 'staff' ->> <channel> is the text false gets no outbox row. The member branch's own reading stays.
-- Both live bodies are pre-checked by md5 and the new ones post-checked in the proofs. Chained after the ledger's newest mark (20261215050000); its own mark is
-- the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_fn  text;
  v_was text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261215050000') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1: the mark 20261215050000 must be applied first';
  END IF;
  IF to_regclass('public.notice_events') IS NULL OR to_regclass('public.notice_event_channels') IS NULL OR to_regclass('public.notice_channels') IS NULL
     OR to_regclass('public.notices') IS NULL OR to_regclass('public.notice_outbox') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1: the notice tables are missing';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c
              WHERE c.table_schema = 'public'
                AND ((c.table_name = 'notice_events' AND c.column_name IN ('grp', 'priority', 'panel', 'enabled', 'locked'))
                     OR (c.table_name = 'notice_event_channels' AND c.column_name = 'enabled'))) THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1: a column this file adds already exists';
  END IF;
  -- the eight events of contract 1 are the table's rows, no more and no fewer: each one gets its values below, and a ninth could not
  IF (SELECT count(*) FROM public.notice_events) <> 8
     OR (SELECT count(*) FROM public.notice_events e
          WHERE e.event IN ('appeal.result', 'listing.held', 'listing.needs_edits', 'listing.person_decision', 'listing.refused',
                            'staff.item_failed', 'staff.setting_changed', 'staff.severe_hold')) <> 8 THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1: the events are not the eight of contract 1';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.notice_facts_ok(jsonb)', '5e9884ebfa4efc458b5719b1befc4ddd'),
    ('public.notify_emit(text,uuid,character,text,jsonb)', '4df67ca5361928a94f1e543311ef5421')
  LOOP
    IF to_regprocedure(v_fn) IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1: % is missing', v_fn;
    END IF;
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
            FROM pg_proc p WHERE p.oid = 'public.notify_emit(text,uuid,character,text,jsonb)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1: the live notify_emit is not volatile, definer, search_path public';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the control columns (contract 1)
ALTER TABLE public.notice_events
  ADD COLUMN grp      text NULL,
  ADD COLUMN priority text NULL,
  ADD COLUMN panel    text NULL,
  ADD COLUMN enabled  boolean NOT NULL DEFAULT true,
  ADD COLUMN locked   boolean NOT NULL DEFAULT false;

-- the eight events' values, before the NOT NULLs: event | grp | priority | panel | locked
UPDATE public.notice_events e
   SET grp = v.grp, priority = v.priority, panel = v.panel, locked = v.locked
  FROM (VALUES
    ('appeal.result', 'ads', 'important', 'selling', true),
    ('listing.held', 'ads', 'important', 'selling', true),
    ('listing.needs_edits', 'ads', 'important', 'selling', true),
    ('listing.person_decision', 'ads', 'important', 'selling', true),
    ('listing.refused', 'ads', 'important', 'selling', true),
    ('staff.item_failed', 'staff', 'important', 'admin', false),
    ('staff.setting_changed', 'staff', 'routine', 'admin', false),
    ('staff.severe_hold', 'staff', 'urgent', 'admin', false)
  ) AS v(event, grp, priority, panel, locked)
 WHERE e.event = v.event;

ALTER TABLE public.notice_events
  ALTER COLUMN grp SET NOT NULL,
  ALTER COLUMN priority SET NOT NULL,
  ALTER COLUMN panel SET NOT NULL;
ALTER TABLE public.notice_events
  ADD CONSTRAINT notice_events_grp_check CHECK (grp IN ('messages', 'ads', 'account', 'community', 'staff')),
  ADD CONSTRAINT notice_events_priority_check CHECK (priority IN ('urgent', 'important', 'routine')),
  ADD CONSTRAINT notice_events_panel_check CHECK (panel IN ('account', 'selling', 'admin')),
  ADD CONSTRAINT notice_events_panel_audience CHECK (
    (audience = 'staff' AND panel = 'admin') OR (audience = 'member' AND panel IN ('account', 'selling')));
COMMENT ON COLUMN public.notice_events.grp IS
  'Cursor stage 3 a1: the event''s group (messages, ads, account, community, staff), the filter of a panel''s list and the heading of the control page.';
COMMENT ON COLUMN public.notice_events.priority IS
  'Cursor stage 3 a1: urgent, important or routine.';
COMMENT ON COLUMN public.notice_events.panel IS
  'Cursor stage 3 a1: the panel that shows the event''s notices — account or selling for a member event, admin for a staff event.';
COMMENT ON COLUMN public.notice_events.enabled IS
  'Cursor stage 3 a1: the whole site''s switch for the event. Off: notify_emit answers NULL and writes no notice and no outbox row.';
COMMENT ON COLUMN public.notice_events.locked IS
  'Cursor stage 3 a1: a locked event''s site-wide switch cannot be switched off by the control page''s door.';

ALTER TABLE public.notice_event_channels ADD COLUMN enabled boolean NOT NULL DEFAULT true;
COMMENT ON COLUMN public.notice_event_channels.enabled IS
  'Cursor stage 3 a1: the switch of one channel for one event. Off: notify_emit writes no outbox row of this channel for the event; the in-app notice still stands.';

-- ------------------------------------------------------------ 2. what a notice may hold: four more keys (contract 2)
CREATE OR REPLACE FUNCTION public.notice_facts_ok(p_facts jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE PARALLEL SAFE
SET search_path TO 'public'
AS $function$
  SELECT CASE
           WHEN jsonb_typeof(p_facts) = 'object' THEN
             NOT EXISTS (
               SELECT 1 FROM jsonb_each(p_facts) e
                WHERE e.key NOT IN ('listing', 'appeal', 'job', 'decision', 'state', 'level', 'kind', 'action', 'conversation', 'question', 'case', 'shop')
                   OR jsonb_typeof(e.value) <> 'string'
                   OR (e.value #>> '{}') !~ '^[a-z0-9_.:-]{1,64}$')
           ELSE false
         END
$function$;
COMMENT ON FUNCTION public.notice_facts_ok(jsonb) IS
  'Cursor stage 3 a1 (contract 2, after b10 contract 3): true only for an object whose keys are listing, appeal, job, decision, state, level, kind, action, conversation, question, case or shop and whose every value is a string of [a-z0-9_.:-], 1 to 64 long; the CHECK of notices.facts, so no person''s words, no number of a dial and no word of a list can be stored in a notice.';
REVOKE ALL ON FUNCTION public.notice_facts_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.notice_facts_ok(jsonb) TO service_role;

-- ------------------------------------------------------------ 3. the one emit, obeying the switches (contract 3)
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
                          WHERE pr.user_id = h.user_id AND pr.notification_prefs -> 'staff' ->> v_ch.channel = 'false');
    END IF;
  END LOOP;
  RETURN v_id;
END
$function$;
COMMENT ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) IS
  'Cursor stage 3 a1 (contract 3, after b10 contract 4): the one function that tells a person or staff about an event. Writes the notice and the outbox row of every enabled channel of an enabled event in the cause''s own transaction, at most once for each (event, cause, person), under the event''s hourly cap for the recipient (NULL over it, and NULL for an event that is switched off; nothing written). A staff holder who switched the channel off for staff notices gets no row. Raises on an unknown event or a wrong audience. Service role only.';

REVOKE ALL ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.notify_emit(text, uuid, character, text, jsonb) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the six columns with their types, nullability and defaults; the four constraints; the eight events' values; every event channel
--       row enabled; both functions' flags, grants and bodies as this file declares them.
--   (b) the table's rules: a scratch event without a group, a priority or a panel cannot be inserted; a value outside its words, a staff event with a
--       member panel and a member event with the admin panel are refused; the two good forms are taken.
--   (c) the facts: each of the four new keys is taken, by the function and by the table's CHECK; an unknown key is refused by both; the old keys stand.
--   (d) the emit: a switched-off event answers NULL and writes no notice and no outbox row (also for a wrong audience, straight after the row is read),
--       and written again when switched on; a switched-off event channel row gives a notice and no outbox row of that channel; a switched-off channel
--       none; a staff event with two holders, one with the staff switch off for the channel: one row each channel but that holder's; a text true keeps
--       the row; a member's own staff key is no part of a member event; the member branch's muting is as it was.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_pre     text := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_ev_a    text;
  v_ev_s    text;
  v_ch_a    text := 'e2e_mig_' || substr(v_hex, 9, 8);
  v_ch_b    text := 'e2e_mig_' || substr(v_hex, 17, 8);
  v_m1      uuid := gen_random_uuid();
  v_g1      uuid := gen_random_uuid();
  v_g2      uuid := gen_random_uuid();
  v_role    uuid;
  v_id      uuid;
  v_id2     uuid;
  v_want    text;
  v_got     text;
  v_sql     text[];
  v_msg     text;
  v_ok      boolean;
  v_i       integer;
  v_fn      text;
  v_fns     text[] := ARRAY['notice_facts_ok(jsonb)', 'notify_emit(text,uuid,character,text,jsonb)'];
  v_md5s    text[] := ARRAY['aa1b0e4805915392c1376c6d8ff904b2', '099f24112388a018a1a5ba3ebcdae3fc'];
  v_vol     text[] := ARRAY['i', 'v'];
  v_def     text[] := ARRAY[false::text, true::text];
BEGIN
  -- (a) the catalog
  FOREACH v_want IN ARRAY ARRAY[
    'notice_events|grp|text|NO|', 'notice_events|priority|text|NO|', 'notice_events|panel|text|NO|',
    'notice_events|enabled|boolean|NO|true', 'notice_events|locked|boolean|NO|false', 'notice_event_channels|enabled|boolean|NO|true'] LOOP
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns c
                    WHERE c.table_schema = 'public'
                      AND c.table_name || '|' || c.column_name || '|' || c.data_type || '|' || c.is_nullable || '|' || coalesce(c.column_default, '') = v_want) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): the column % is not as contract 1 says', v_want;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_constraint k
       WHERE k.conrelid = 'public.notice_events'::regclass AND k.contype = 'c'
         AND k.conname IN ('notice_events_grp_check', 'notice_events_priority_check', 'notice_events_panel_check', 'notice_events_panel_audience')) <> 4 THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): the four constraints of contract 1 are not all there';
  END IF;
  SELECT string_agg(e.event || '|' || e.grp || '|' || e.priority || '|' || e.panel || '|' || e.locked::text || '|' || e.enabled::text, ';' ORDER BY e.event COLLATE "C")
    INTO v_got FROM public.notice_events e;
  v_want := 'appeal.result|ads|important|selling|true|true;listing.held|ads|important|selling|true|true;listing.needs_edits|ads|important|selling|true|true;'
         || 'listing.person_decision|ads|important|selling|true|true;listing.refused|ads|important|selling|true|true;'
         || 'staff.item_failed|staff|important|admin|false|true;staff.setting_changed|staff|routine|admin|false|true;staff.severe_hold|staff|urgent|admin|false|true';
  IF v_got IS DISTINCT FROM v_want THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): the eight events'' values are not those of contract 1: %', v_got;
  END IF;
  IF (SELECT count(*) FROM public.notice_event_channels) < 8 OR EXISTS (SELECT 1 FROM public.notice_event_channels ec WHERE NOT ec.enabled) THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): an event channel row is not enabled, or the eight are not there';
  END IF;
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef = v_def[v_i]::boolean AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3a1f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_ev_a := v_pre || '.mem_a';
    v_ev_s := v_pre || '.staff_a';
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (b) the table's rules: the first group refuses by NOT NULL, the second by a CHECK
    v_sql := ARRAY[
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, priority, panel) VALUES (%L, ''member'', 5, ''routine'', ''account'')', v_pre || '.no_grp'),
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, grp, panel) VALUES (%L, ''member'', 5, ''account'', ''account'')', v_pre || '.no_priority'),
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority) VALUES (%L, ''member'', 5, ''account'', ''routine'')', v_pre || '.no_panel')];
    FOR v_i IN 1 .. array_length(v_sql, 1) LOOP
      v_ok := false;
      BEGIN
        EXECUTE v_sql[v_i];
      EXCEPTION WHEN not_null_violation THEN v_ok := true;
      END;
      IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (b): an event without its group, priority or panel was taken (case %)', v_i; END IF;
    END LOOP;
    v_sql := ARRAY[
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel) VALUES (%L, ''member'', 5, ''nothing'', ''routine'', ''account'')', v_pre || '.bad_grp'),
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel) VALUES (%L, ''member'', 5, ''account'', ''nothing'', ''account'')', v_pre || '.bad_priority'),
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel) VALUES (%L, ''member'', 5, ''account'', ''routine'', ''nothing'')', v_pre || '.bad_panel'),
      format('INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel) VALUES (%L, ''staff'', ''screening'', ''view'', 5, ''staff'', ''routine'', ''selling'')', v_pre || '.staff_selling'),
      format('INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel) VALUES (%L, ''staff'', ''screening'', ''view'', 5, ''staff'', ''routine'', ''account'')', v_pre || '.staff_account'),
      format('INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel) VALUES (%L, ''member'', 5, ''account'', ''routine'', ''admin'')', v_pre || '.member_admin')];
    FOR v_i IN 1 .. array_length(v_sql, 1) LOOP
      v_ok := false;
      BEGIN
        EXECUTE v_sql[v_i];
      EXCEPTION WHEN check_violation THEN v_ok := true;
      END;
      IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (b): an event outside the words of contract 1 was taken (case %)', v_i; END IF;
    END LOOP;
    -- the two good forms (and the defaults of the two switches), and an event channel row that is born enabled
    INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel) VALUES (v_ev_a, 'member', 50, 'account', 'routine', 'account');
    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel)
    VALUES (v_ev_s, 'staff', 'screening', 'view', 50, 'staff', 'urgent', 'admin');
    IF (SELECT count(*) FROM public.notice_events e WHERE e.event IN (v_ev_a, v_ev_s) AND e.enabled AND NOT e.locked) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (b): a new event is not enabled and unlocked by default';
    END IF;

    -- (c) the facts, by the function and by the table
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_m1, v_g1, v_g2]) u;
    IF NOT public.notice_facts_ok(jsonb_build_object('conversation', 'c-1')) OR NOT public.notice_facts_ok(jsonb_build_object('question', 'q_2'))
       OR NOT public.notice_facts_ok(jsonb_build_object('case', 'case:3')) OR NOT public.notice_facts_ok(jsonb_build_object('shop', 's.4'))
       OR NOT public.notice_facts_ok(jsonb_build_object('conversation', 'c-1', 'question', 'q-2', 'case', 'k-3', 'shop', 's-4', 'listing', 'a-1', 'action', 'x.y')) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (c): a new key is refused by the function';
    END IF;
    FOREACH v_want IN ARRAY ARRAY['{"conversations":"a"}', '{"Case":"a"}', '{"shop":"a b"}', '{"shop":1}', '{"unknown":"x"}', '{"case":""}'] LOOP
      IF public.notice_facts_ok(v_want::jsonb) IS NOT FALSE THEN
        RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (c): the facts % are not refused', v_want;
      END IF;
    END LOOP;
    FOREACH v_want IN ARRAY ARRAY['conversation', 'question', 'case', 'shop'] LOOP
      INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev_a, v_m1, 'e2e-c-' || v_want, jsonb_build_object(v_want, 'x-1'));
    END LOOP;
    IF (SELECT count(*) FROM public.notices WHERE event = v_ev_a AND user_id = v_m1) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (c): the table did not take a notice of each new key';
    END IF;
    v_ok := false;
    BEGIN
      INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev_a, v_m1, 'e2e-c-bad', jsonb_build_object('unknown', 'x-1'));
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (c): the table took an unknown key'; END IF;

    -- the fixtures of (d): two scratch channels, both on; the event carries both; two staff holders of screening:view with no country scope
    INSERT INTO public.notice_channels (channel, enabled) VALUES (v_ch_a, true), (v_ch_b, true);
    INSERT INTO public.notice_event_channels (event, channel, may_mute) VALUES (v_ev_a, v_ch_a, false), (v_ev_a, v_ch_b, false), (v_ev_s, v_ch_a, false), (v_ev_s, v_ch_b, false);
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-h', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'view';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof: the permission screening:view is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_g1, v_role, 'global'), (v_g2, v_role, 'global');

    -- (d) the emit. An event switched off: NULL, no notice, no outbox row; the audience is not even asked (straight after the row is read)
    UPDATE public.notice_events SET enabled = false WHERE event = v_ev_a;
    IF public.notify_emit(v_ev_a, v_m1, NULL, 'e2e-d1', '{}'::jsonb) IS NOT NULL
       OR public.notify_emit(v_ev_a, NULL, NULL, 'e2e-d1', '{}'::jsonb) IS NOT NULL
       OR EXISTS (SELECT 1 FROM public.notices WHERE cause = 'e2e-d1') OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE user_id = v_m1) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): an event that is switched off answers a notice or wrote a row';
    END IF;
    v_ok := false;
    BEGIN
      PERFORM public.notify_emit(v_pre || '.nothing', v_m1, NULL, 'e2e-d1', '{}'::jsonb);
    EXCEPTION WHEN raise_exception THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): an unknown event no longer raises'; END IF;
    -- switched on again: the notice and one outbox row of each of the two channels
    UPDATE public.notice_events SET enabled = true WHERE event = v_ev_a;
    v_id := public.notify_emit(v_ev_a, v_m1, NULL, 'e2e-d1', '{}'::jsonb);
    IF v_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.notices WHERE id = v_id AND user_id = v_m1)
       OR (SELECT count(*) FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_m1 AND channel IN (v_ch_a, v_ch_b)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): an event switched on again does not write its notice and its two rows';
    END IF;
    -- the event channel row switched off: the notice, and no row of that channel
    UPDATE public.notice_event_channels SET enabled = false WHERE event = v_ev_a AND channel = v_ch_b;
    v_id := public.notify_emit(v_ev_a, v_m1, NULL, 'e2e-d2', '{}'::jsonb);
    IF v_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.notices WHERE id = v_id)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_a AND user_id = v_m1)
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_b) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): a channel row that is switched off for the event has a row, or the other channel has none';
    END IF;
    -- the channel itself switched off as well: the notice and no row
    UPDATE public.notice_channels SET enabled = false WHERE channel = v_ch_a;
    v_id := public.notify_emit(v_ev_a, v_m1, NULL, 'e2e-d3', '{}'::jsonb);
    IF v_id IS NULL OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): a notice for an event whose channels are all off has an outbox row, or no notice';
    END IF;
    UPDATE public.notice_channels SET enabled = true WHERE channel = v_ch_a;
    UPDATE public.notice_event_channels SET enabled = true WHERE event = v_ev_a AND channel = v_ch_b;
    -- the member's own staff key is no part of a member event, and a muted channel of the member branch is as it was
    UPDATE public.profiles SET notification_prefs = jsonb_build_object('staff', jsonb_build_object(v_ch_a, false))
     WHERE user_id = v_m1 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m1 AND u.email LIKE 'e2e-mig-%');
    v_id := public.notify_emit(v_ev_a, v_m1, NULL, 'e2e-d4', '{}'::jsonb);
    IF (SELECT count(*) FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_m1 AND channel IN (v_ch_a, v_ch_b)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): a member''s staff key took a row from a member event';
    END IF;
    UPDATE public.notice_event_channels SET may_mute = true WHERE event = v_ev_a AND channel = v_ch_b;
    UPDATE public.profiles SET notification_prefs = jsonb_build_object(v_ev_a, jsonb_build_object(v_ch_b, false))
     WHERE user_id = v_m1 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m1 AND u.email LIKE 'e2e-mig-%');
    v_id := public.notify_emit(v_ev_a, v_m1, NULL, 'e2e-d5', '{}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND user_id = v_m1 AND channel = v_ch_a)
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_b) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): the member branch''s muting is not as it was';
    END IF;

    -- staff: the holder g1 has the staff switch off for channel a; g2 has none
    UPDATE public.profiles SET notification_prefs = jsonb_build_object('staff', jsonb_build_object(v_ch_a, false))
     WHERE user_id = v_g1 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_g1 AND u.email LIKE 'e2e-mig-%');
    v_id := public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d6', '{}'::jsonb);
    IF v_id IS NULL
       OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_a AND user_id = v_g1)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_a AND user_id = v_g2)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_b AND user_id = v_g1)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_b AND user_id = v_g2) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): the holder who switched channel a off has its row, or another holder or channel lost one';
    END IF;
    -- the text true keeps the row; so does a holder with no staff key; a key of an event's own name is not the staff key
    UPDATE public.profiles SET notification_prefs = jsonb_build_object('staff', jsonb_build_object(v_ch_a, true), v_ev_s, jsonb_build_object(v_ch_b, false))
     WHERE user_id = v_g1 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_g1 AND u.email LIKE 'e2e-mig-%');
    v_id := public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d7', '{}'::jsonb);
    IF (SELECT count(*) FROM public.notice_outbox WHERE notice_id = v_id AND user_id IN (v_g1, v_g2) AND channel IN (v_ch_a, v_ch_b)) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): a holder whose staff key is true, or who keys an event''s name, lost a row';
    END IF;
    -- the event channel row switched off for a staff event: the notice and no row of that channel for anyone
    UPDATE public.notice_event_channels SET enabled = false WHERE event = v_ev_s AND channel = v_ch_b;
    v_id := public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d8', '{}'::jsonb);
    IF v_id IS NULL OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_b)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE notice_id = v_id AND channel = v_ch_a AND user_id = v_g2) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): a staff event''s switched-off channel row still has outbox rows';
    END IF;
    -- a staff event switched off: NULL and nothing written
    UPDATE public.notice_events SET enabled = false WHERE event = v_ev_s;
    v_id2 := public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d9', '{}'::jsonb);
    IF v_id2 IS NOT NULL OR EXISTS (SELECT 1 FROM public.notices WHERE cause = 'e2e-d9') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): a staff event that is switched off wrote a notice';
    END IF;
    -- the notice that stood before the switch is still the answer of its own cause only when the event is on: an event off answers NULL for every cause
    IF public.notify_emit(v_ev_s, NULL, NULL, 'e2e-d8', '{}'::jsonb) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof (d): an event that is switched off answered the id of an older notice';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-a1-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage3-a1-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_m1, v_g1, v_g2))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s3a1f1-%')
     OR EXISTS (SELECT 1 FROM public.notice_events WHERE event LIKE v_pre || '.%')
     OR EXISTS (SELECT 1 FROM public.notice_channels WHERE channel LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-%') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261215100000') ON CONFLICT DO NOTHING;
