-- Cursor stage 2 b10, file 1 of 5 — THE NOTICE TABLES (brief docs/governance/briefs/cursor-stage2-b10.md, contracts 1 to 3; DEC-490).
--   Seven tables that tell a person or staff about an event, and the one function that checks what a notice may hold:
--     notice_events         the events as data: audience, the permission a staff event is told to, the hourly cap of one recipient
--     notice_channels       the channels as data: email, off
--     notice_event_channels which channel carries which event, and whether a person may mute it
--     notice_audit_actions  the audit actions that are a changed screening setting
--     notices               the list itself: one row for each cause, facts closed to codes and ids
--     notice_outbox         what each enabled channel must send (b11's sender reads it; this task writes rows only)
--     notice_seen           the moment each person last marked their list read, one row for each audience
--   notice_facts_ok(jsonb): an object whose keys are listing, appeal, job, decision, state, level, kind, action and whose every value is a
--   string of [a-z0-9_.:-], 1 to 64 long. Nothing else is storable in notices.facts: no person's words, no number of a dial, no word of a list.
--   Born closed (rule 30): RLS on, four deny policies, every privilege of anon and authenticated revoked, the service role all.
--   The brief says "no policy"; rule 30 says a service-only table has four deny policies: both close every operation to every browser role, so the
--   four deny policies stand (named under Departures).
-- Seeds: the eight events of contract 2, the one channel email (off), every event on email (may_mute false), the eight yes-lines of
--   scripts/notices/audit-actions.txt.
-- Chained after the mark 20261211150200. The next file declares notify_emit over these tables. Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211150200') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1: the mark 20261211150200 must be applied first';
  END IF;
  IF to_regclass('public.notices') IS NOT NULL OR to_regclass('public.notice_events') IS NOT NULL OR to_regclass('public.notice_outbox') IS NOT NULL
     OR to_regprocedure('public.notice_facts_ok(jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1: an object this file creates already exists';
  END IF;
  IF to_regclass('public.profiles') IS NULL OR to_regprocedure('public.update_updated_at_column()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1: a table or function this file stands on is not there';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. what a notice may hold (contract 3)
CREATE FUNCTION public.notice_facts_ok(p_facts jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE PARALLEL SAFE
SET search_path TO 'public'
AS $function$
  SELECT CASE
           WHEN jsonb_typeof(p_facts) = 'object' THEN
             NOT EXISTS (
               SELECT 1 FROM jsonb_each(p_facts) e
                WHERE e.key NOT IN ('listing', 'appeal', 'job', 'decision', 'state', 'level', 'kind', 'action')
                   OR jsonb_typeof(e.value) <> 'string'
                   OR (e.value #>> '{}') !~ '^[a-z0-9_.:-]{1,64}$')
           ELSE false
         END
$function$;
COMMENT ON FUNCTION public.notice_facts_ok(jsonb) IS
  'Cursor stage 2 b10 (contract 3): true only for an object whose keys are listing, appeal, job, decision, state, level, kind or action and whose every value is a string of [a-z0-9_.:-], 1 to 64 long; the CHECK of notices.facts, so no person''s words, no number of a dial and no word of a list can be stored in a notice.';

-- ------------------------------------------------------------ 2. the events, the channels, the events' channels, the audit actions
CREATE TABLE public.notice_events (
  event      text PRIMARY KEY CHECK (event ~ '^[a-z]+(\.[a-z_]+)+$'),
  audience   text NOT NULL CHECK (audience IN ('member', 'staff')),
  resource   text NULL,
  action     text NULL,
  hourly_cap integer NOT NULL CHECK (hourly_cap >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notice_events_audience_permission CHECK (
    (audience = 'member' AND resource IS NULL AND action IS NULL)
    OR (audience = 'staff' AND resource IS NOT NULL AND action IS NOT NULL))
);
COMMENT ON TABLE public.notice_events IS
  'Cursor stage 2 b10: the events a notice tells, as data. A member event is told to one person; a staff event to the holders of its permission. hourly_cap: how many notices of the event one recipient (a member; staff: one country) gets in an hour. Born closed.';
CREATE TRIGGER notice_events_updated_at BEFORE UPDATE ON public.notice_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notice_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notice_events TO service_role;
ALTER TABLE public.notice_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_events_deny_select ON public.notice_events FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notice_events_deny_insert ON public.notice_events FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notice_events_deny_update ON public.notice_events FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notice_events_deny_delete ON public.notice_events FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.notice_channels (
  channel    text PRIMARY KEY CHECK (channel ~ '^[a-z][a-z0-9_]{1,30}$'),
  enabled    boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.notice_channels IS
  'Cursor stage 2 b10: the channels a notice travels by besides the in-app list, as data. A channel that is not enabled gets no outbox row. Born closed.';
CREATE TRIGGER notice_channels_updated_at BEFORE UPDATE ON public.notice_channels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notice_channels FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notice_channels TO service_role;
ALTER TABLE public.notice_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_channels_deny_select ON public.notice_channels FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notice_channels_deny_insert ON public.notice_channels FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notice_channels_deny_update ON public.notice_channels FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notice_channels_deny_delete ON public.notice_channels FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.notice_event_channels (
  event      text NOT NULL REFERENCES public.notice_events (event) ON DELETE CASCADE,
  channel    text NOT NULL REFERENCES public.notice_channels (channel) ON DELETE CASCADE,
  may_mute   boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event, channel)
);
COMMENT ON TABLE public.notice_event_channels IS
  'Cursor stage 2 b10: which channel carries which event. may_mute: a person''s own preference (profiles.notification_prefs -> event ->> channel = false) switches the channel off for that event; a row with may_mute false is a security notice the person cannot mute. Born closed.';
CREATE INDEX notice_event_channels_channel_idx ON public.notice_event_channels (channel);
CREATE TRIGGER notice_event_channels_updated_at BEFORE UPDATE ON public.notice_event_channels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notice_event_channels FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notice_event_channels TO service_role;
ALTER TABLE public.notice_event_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_event_channels_deny_select ON public.notice_event_channels FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notice_event_channels_deny_insert ON public.notice_event_channels FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notice_event_channels_deny_update ON public.notice_event_channels FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notice_event_channels_deny_delete ON public.notice_event_channels FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.notice_audit_actions (
  action     text PRIMARY KEY CHECK (action ~ '^screening\.[a-z_]+$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.notice_audit_actions IS
  'Cursor stage 2 b10: the audit actions that are a changed screening setting; an audit row of one of them raises staff.setting_changed. Its rows are the yes-lines of scripts/notices/audit-actions.txt. Born closed.';
CREATE TRIGGER notice_audit_actions_updated_at BEFORE UPDATE ON public.notice_audit_actions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notice_audit_actions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notice_audit_actions TO service_role;
ALTER TABLE public.notice_audit_actions ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_audit_actions_deny_select ON public.notice_audit_actions FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notice_audit_actions_deny_insert ON public.notice_audit_actions FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notice_audit_actions_deny_update ON public.notice_audit_actions FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notice_audit_actions_deny_delete ON public.notice_audit_actions FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 3. the notices, the outbox, the seen marks
CREATE TABLE public.notices (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event        text NOT NULL REFERENCES public.notice_events (event),
  user_id      uuid NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  country_code character(2) NULL,
  cause        text NOT NULL CHECK (cause ~ '^[a-z0-9_.:-]{1,64}$'),
  facts        jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notices_facts_closed CHECK (public.notice_facts_ok(facts)),
  CONSTRAINT notices_one_audience CHECK (user_id IS NULL OR country_code IS NULL)
);
COMMENT ON TABLE public.notices IS
  'Cursor stage 2 b10: what the product told a person (user_id set) or staff (user_id null, the ad''s country) about an event, one row for each (event, cause, person). Written only by notify_emit; facts are codes and ids only (notice_facts_ok). Read by the notice doors, pruned after 180 days. Born closed.';
CREATE UNIQUE INDEX notices_once_idx ON public.notices (event, cause, user_id) NULLS NOT DISTINCT;
CREATE INDEX notices_member_idx ON public.notices (user_id, created_at DESC, id DESC) WHERE user_id IS NOT NULL;
CREATE INDEX notices_staff_idx ON public.notices (created_at DESC, id DESC) WHERE user_id IS NULL;
CREATE TRIGGER notices_updated_at BEFORE UPDATE ON public.notices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notices FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notices TO service_role;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY notices_deny_select ON public.notices FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notices_deny_insert ON public.notices FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notices_deny_update ON public.notices FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notices_deny_delete ON public.notices FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.notice_outbox (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_id    uuid NOT NULL REFERENCES public.notices (id) ON DELETE CASCADE,
  channel      text NOT NULL REFERENCES public.notice_channels (channel),
  user_id      uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  state        text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'claimed', 'sent', 'failed')),
  tries        smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  last_failure text NULL CHECK (last_failure IS NULL OR last_failure ~ '^[a-z][A-Za-z0-9]{0,39}$'),
  run_after    timestamptz NOT NULL DEFAULT now(),
  claim_token  uuid NULL,
  lease_until  timestamptz NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notice_outbox_once UNIQUE (notice_id, channel, user_id)
);
COMMENT ON TABLE public.notice_outbox IS
  'Cursor stage 2 b10: what each enabled channel must send, one row for each (notice, channel, recipient); written by notify_emit in the cause''s own transaction. The columns are ad_translation_jobs'' form so that b11''s claim is the job core''s. last_failure is a code, never a provider''s text. Born closed.';
CREATE INDEX notice_outbox_queue_idx ON public.notice_outbox (channel, state, run_after);
CREATE INDEX notice_outbox_user_idx ON public.notice_outbox (user_id);
CREATE TRIGGER notice_outbox_updated_at BEFORE UPDATE ON public.notice_outbox
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notice_outbox FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notice_outbox TO service_role;
ALTER TABLE public.notice_outbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_outbox_deny_select ON public.notice_outbox FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notice_outbox_deny_insert ON public.notice_outbox FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notice_outbox_deny_update ON public.notice_outbox FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notice_outbox_deny_delete ON public.notice_outbox FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.notice_seen (
  user_id    uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  audience   text NOT NULL CHECK (audience IN ('member', 'staff')),
  seen_at    timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, audience)
);
COMMENT ON TABLE public.notice_seen IS
  'Cursor stage 2 b10: the moment a person last marked their list read, one row for each audience; a notice is seen when it is not newer than that moment. Written only by my_notices_seen. Born closed.';
CREATE TRIGGER notice_seen_updated_at BEFORE UPDATE ON public.notice_seen
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notice_seen FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notice_seen TO service_role;
ALTER TABLE public.notice_seen ENABLE ROW LEVEL SECURITY;
CREATE POLICY notice_seen_deny_select ON public.notice_seen FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notice_seen_deny_insert ON public.notice_seen FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notice_seen_deny_update ON public.notice_seen FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notice_seen_deny_delete ON public.notice_seen FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 4. the seeds (every column they omit may be NULL or has its default)
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap) VALUES
  ('appeal.result', 'member', NULL, NULL, 20),
  ('listing.held', 'member', NULL, NULL, 20),
  ('listing.needs_edits', 'member', NULL, NULL, 20),
  ('listing.person_decision', 'member', NULL, NULL, 20),
  ('listing.refused', 'member', NULL, NULL, 20),
  ('staff.item_failed', 'staff', 'screening', 'view', 200),
  ('staff.setting_changed', 'staff', 'screening', 'switch', 200),
  ('staff.severe_hold', 'staff', 'screening', 'decide', 200);
INSERT INTO public.notice_channels (channel, enabled) VALUES ('email', false);
INSERT INTO public.notice_event_channels (event, channel, may_mute)
SELECT e.event, 'email', false FROM public.notice_events e;
INSERT INTO public.notice_audit_actions (action) VALUES
  ('screening.dial_seal'), ('screening.dial_set'), ('screening.market_open'), ('screening.policy_meaning'),
  ('screening.policy_set'), ('screening.stop'), ('screening.test_set_seal'), ('screening.word_set');

REVOKE ALL ON FUNCTION public.notice_facts_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.notice_facts_ok(jsonb) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: notice_facts_ok is immutable, definer-free sql with its search path pinned and no browser grant; each of the seven tables has
--       row-level security, four deny policies and no privilege of anon or authenticated, and every privilege of the service role.
--   (b) the seeds: the eight events with their audience, permission (a real permission of the register) and cap; the channel email, off; every event
--       on email with may_mute false; the eight audit actions.
--   (c) the facts: each allowed key is taken; a value with a space, an upper-case letter, a number, an empty string, a null, an array, 65 characters,
--       an unknown key, and a facts value that is not an object are each refused, by the function and (one of them) by the table's CHECK.
--   (d) the table's own rules: one notice for each (event, cause) when the person is null (nulls not distinct), a person and a country together refused,
--       a staff event row is told by the audience CHECK of the event table (a member event with a permission refused), the outbox's state and tries bounds,
--       and a failure that is a sentence refused.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_user    uuid := gen_random_uuid();
  v_cause   text := 'e2e-mig-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
  v_tbl     text;
  v_tbls    text[] := ARRAY['notice_events', 'notice_channels', 'notice_event_channels', 'notice_audit_actions', 'notices', 'notice_outbox', 'notice_seen'];
  v_want    text;
  v_got     text;
  v_notice  uuid;
  v_msg     text;
  v_ok      boolean;
BEGIN
  -- (a) the catalog
  IF NOT (SELECT p.provolatile = 'i' AND p.prosecdef = false AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'sql'
            FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = 'public.notice_facts_ok(jsonb)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): the flags of notice_facts_ok differ';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.notice_facts_ok(jsonb)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.notice_facts_ok(jsonb)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.notice_facts_ok(jsonb)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.notice_facts_ok(jsonb)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): the grants of notice_facts_ok differ';
  END IF;
  FOREACH v_tbl IN ARRAY v_tbls LOOP
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = ('public.' || v_tbl)::regclass)
       OR (SELECT count(*) FROM pg_policy p WHERE p.polrelid = ('public.' || v_tbl)::regclass) <> 4
       OR EXISTS (SELECT 1 FROM unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER']) pr
                   WHERE has_table_privilege('anon', ('public.' || v_tbl)::regclass, pr) OR has_table_privilege('authenticated', ('public.' || v_tbl)::regclass, pr))
       OR NOT has_table_privilege('service_role', ('public.' || v_tbl)::regclass, 'SELECT')
       OR NOT has_table_privilege('service_role', ('public.' || v_tbl)::regclass, 'INSERT')
       OR NOT has_table_privilege('service_role', ('public.' || v_tbl)::regclass, 'UPDATE')
       OR NOT has_table_privilege('service_role', ('public.' || v_tbl)::regclass, 'DELETE') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): the privileges or policies of % differ', v_tbl;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_policy p WHERE p.polrelid = 'public.notices'::regclass AND p.polcmd IN ('r', 'a', 'w', 'd')) <> 4 THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): notices does not hold one deny policy for each operation';
  END IF;
  SELECT string_agg(i.indexname, ',' ORDER BY i.indexname) INTO v_got FROM pg_indexes i WHERE i.schemaname = 'public' AND i.tablename = 'notices';
  IF v_got IS DISTINCT FROM 'notices_member_idx,notices_once_idx,notices_pkey,notices_staff_idx' THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): the indexes of notices are not the three of the brief and the key: %', v_got;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_index x WHERE x.indexrelid = 'public.notices_once_idx'::regclass AND x.indisunique AND x.indnullsnotdistinct) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): the unique index of notices does not treat nulls as equal';
  END IF;
  IF (SELECT confdeltype FROM pg_constraint WHERE conrelid = 'public.notices'::regclass AND contype = 'f' AND confrelid = 'public.profiles'::regclass) <> 'c'
     OR (SELECT confdeltype FROM pg_constraint WHERE conrelid = 'public.notice_outbox'::regclass AND contype = 'f' AND confrelid = 'public.profiles'::regclass) <> 'c'
     OR (SELECT confdeltype FROM pg_constraint WHERE conrelid = 'public.notice_seen'::regclass AND contype = 'f' AND confrelid = 'public.profiles'::regclass) <> 'c'
     OR (SELECT confdeltype FROM pg_constraint WHERE conrelid = 'public.notice_outbox'::regclass AND contype = 'f' AND confrelid = 'public.notices'::regclass) <> 'c'
     OR (SELECT confdeltype FROM pg_constraint WHERE conrelid = 'public.screening_appeals'::regclass AND contype = 'f' AND confrelid = 'public.profiles'::regclass) <> 'c' THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (a): a person''s delete rule is not the appeal''s (cascade)';
  END IF;

  -- (b) the seeds
  SELECT string_agg(e.event || '|' || e.audience || '|' || coalesce(e.resource, '-') || ':' || coalesce(e.action, '-') || '|' || e.hourly_cap, ';' ORDER BY e.event)
    INTO v_got FROM public.notice_events e;
  v_want := 'appeal.result|member|-:-|20;listing.held|member|-:-|20;listing.needs_edits|member|-:-|20;listing.person_decision|member|-:-|20;listing.refused|member|-:-|20;'
         || 'staff.item_failed|staff|screening:view|200;staff.setting_changed|staff|screening:switch|200;staff.severe_hold|staff|screening:decide|200';
  IF v_got IS DISTINCT FROM v_want THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (b): the events are not the eight of contract 2: %', v_got;
  END IF;
  IF EXISTS (SELECT 1 FROM public.notice_events e WHERE e.audience = 'staff'
              AND NOT EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = e.resource AND p.action = e.action)) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (b): a staff event names a permission that is not in the register';
  END IF;
  IF (SELECT string_agg(c.channel || ':' || c.enabled::text, ',') FROM public.notice_channels c) IS DISTINCT FROM 'email:false'
     OR (SELECT count(*) FROM public.notice_event_channels ec WHERE ec.channel = 'email' AND NOT ec.may_mute) <> 8
     OR (SELECT count(*) FROM public.notice_event_channels) <> 8 THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (b): the channel is not email (off) on all eight events with may_mute false';
  END IF;
  SELECT string_agg(a.action, ',' ORDER BY a.action) INTO v_got FROM public.notice_audit_actions a;
  IF v_got IS DISTINCT FROM 'screening.dial_seal,screening.dial_set,screening.market_open,screening.policy_meaning,screening.policy_set,screening.stop,screening.test_set_seal,screening.word_set' THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (b): the audit actions are not the eight yes-lines: %', v_got;
  END IF;

  BEGIN
    -- (c) the facts, by the function
    IF NOT public.notice_facts_ok('{}'::jsonb)
       OR NOT public.notice_facts_ok(jsonb_build_object('listing', 'a-1_2.3:z', 'appeal', 'x', 'job', 'y', 'decision', 'refuse', 'state', 'left', 'level', '2', 'kind', 'listing', 'action', 'screening.dial_set'))
       OR NOT public.notice_facts_ok(jsonb_build_object('listing', repeat('a', 64))) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (c): an allowed fact is refused';
    END IF;
    FOREACH v_want IN ARRAY ARRAY['{"listing":"a b"}', '{"listing":"A"}', '{"level":2}', '{"listing":""}', '{"listing":null}', '{"listing":["a"]}', '{"listing":"\u00e9"}',
                                  '{"unknown":"x"}', '[]', '"x"', '1', 'null', '{"listing":"a\nb"}'] LOOP
      IF public.notice_facts_ok(v_want::jsonb) IS NOT FALSE THEN
        RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (c): the facts % are not refused', v_want;
      END IF;
    END LOOP;
    IF public.notice_facts_ok(jsonb_build_object('listing', repeat('a', 65))) IS NOT FALSE OR public.notice_facts_ok(NULL) IS NOT FALSE THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (c): a 65-character value or a null is not refused';
    END IF;
    -- by the table
    v_ok := false;
    BEGIN
      INSERT INTO public.notices (event, cause, facts) VALUES ('staff.item_failed', v_cause, jsonb_build_object('listing', 'a b'));
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (c): the table took a fact with a space'; END IF;
    INSERT INTO public.notices (event, cause, facts) VALUES ('staff.item_failed', v_cause, jsonb_build_object('listing', 'a-b')) RETURNING id INTO v_notice;

    -- (d) the table's own rules: one row for each (event, cause) with no person, a person and a country refused
    v_ok := false;
    BEGIN
      INSERT INTO public.notices (event, cause, facts) VALUES ('staff.item_failed', v_cause, '{}'::jsonb);
    EXCEPTION WHEN unique_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): a second notice of one (event, cause) with no person was taken'; END IF;
    INSERT INTO public.notices (event, cause, country_code, facts) VALUES ('staff.item_failed', v_cause || 'x', 'XZ', '{}'::jsonb);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_user, 'e2e-mig-s2b10f1-' || v_hex || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    v_ok := false;
    BEGIN
      INSERT INTO public.notices (event, user_id, country_code, cause, facts) VALUES ('listing.held', v_user, 'XZ', v_cause, '{}'::jsonb);
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): a notice with a person and a country was taken'; END IF;
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES ('listing.held', v_user, v_cause, '{}'::jsonb);
    v_ok := false;
    BEGIN
      INSERT INTO public.notices (event, user_id, cause, facts) VALUES ('listing.held', v_user, v_cause, '{}'::jsonb);
    EXCEPTION WHEN unique_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): a second notice of one (event, cause, person) was taken'; END IF;
    v_ok := false;
    BEGIN
      INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap) VALUES ('proofmig.member_with_permission', 'member', 'screening', 'view', 5);
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): a member event with a permission was taken'; END IF;
    v_ok := false;
    BEGIN
      INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap) VALUES ('proofmig.staff_no_permission', 'staff', NULL, NULL, 5);
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): a staff event with no permission was taken'; END IF;
    v_ok := false;
    BEGIN
      INSERT INTO public.notice_events (event, audience, hourly_cap) VALUES ('proofmig.no_cap', 'member', 0);
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): an event with no room was taken'; END IF;
    v_ok := false;
    BEGIN
      INSERT INTO public.notice_outbox (notice_id, channel, user_id, last_failure) VALUES (v_notice, 'email', v_user, 'the provider said something in a sentence');
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): the outbox took a failure that is a sentence'; END IF;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id, last_failure, tries) VALUES (v_notice, 'email', v_user, 'unavailable', 3);
    v_ok := false;
    BEGIN
      INSERT INTO public.notice_outbox (notice_id, channel, user_id, state) VALUES (v_notice, 'email', v_user, 'lost');
    EXCEPTION WHEN check_violation THEN v_ok := true;
    END;
    IF NOT v_ok THEN RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): the outbox took a state of no name'; END IF;
    -- a person's delete takes their notice and their outbox row with it
    DELETE FROM auth.users WHERE id = v_user AND email LIKE 'e2e-mig-s2b10f1-%';
    IF EXISTS (SELECT 1 FROM public.notices WHERE user_id = v_user) OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE user_id = v_user) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof (d): a deleted person left a notice or an outbox row';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b10-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b10-file-1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-mig-%') OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_user)
     OR EXISTS (SELECT 1 FROM public.notice_events WHERE event LIKE 'proofmig.%') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

-- closers: the grants of the one function (the tables' closers stand beside each table above)
INSERT INTO public.migration_marks (version) VALUES ('20261212030000') ON CONFLICT DO NOTHING;
