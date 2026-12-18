-- cursor-stage3-a2 file 2: the outbox's send columns, and the suppressions of addresses that bounced or complained.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261217160000') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 2: the mark 20261217160000 (file 1) must be applied first';
  END IF;
  IF to_regclass('public.notice_outbox') IS NULL OR to_regprocedure('public.admin_mail_streams()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 2: the outbox or the streams reader is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261217160100') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 2: a mark at or past 20261217160100 is already recorded';
  END IF;
  IF to_regclass('public.mail_suppressions') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 2: mail_suppressions already exists';
  END IF;
END
$pre$;

ALTER TABLE public.notice_outbox
  ADD COLUMN provider_id text NULL CHECK (provider_id IS NULL OR char_length(provider_id) BETWEEN 1 AND 100),
  ADD COLUMN address_hash text NULL CHECK (address_hash IS NULL OR address_hash ~ '^[0-9a-f]{64}$'),
  ADD COLUMN sent_at timestamptz NULL,
  ADD COLUMN delivered_at timestamptz NULL;

CREATE UNIQUE INDEX notice_outbox_provider_id_idx
  ON public.notice_outbox (provider_id) WHERE provider_id IS NOT NULL;

CREATE INDEX notice_outbox_sent_day_idx
  ON public.notice_outbox (channel, sent_at) WHERE state = 'sent';

ALTER TABLE public.notice_outbox DROP CONSTRAINT notice_outbox_state_check;
ALTER TABLE public.notice_outbox
  ADD CONSTRAINT notice_outbox_state_check
  CHECK (state IN ('queued', 'claimed', 'sent', 'failed', 'skipped'));

CREATE TABLE public.mail_suppressions (
  address_hash text PRIMARY KEY CHECK (address_hash ~ '^[0-9a-f]{64}$'),
  reason       text NOT NULL CHECK (reason IN ('bounce', 'complaint')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.mail_suppressions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.mail_suppressions TO service_role;

ALTER TABLE public.mail_suppressions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mail_suppressions_deny_select" ON public.mail_suppressions FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "mail_suppressions_deny_insert" ON public.mail_suppressions FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "mail_suppressions_deny_update" ON public.mail_suppressions FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "mail_suppressions_deny_delete" ON public.mail_suppressions FOR DELETE TO anon, authenticated USING (false);

CREATE TRIGGER update_mail_suppressions_updated_at
  BEFORE UPDATE ON public.mail_suppressions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_st     text;
  v_ch     text;
  v_ev     text;
  v_user   uuid := gen_random_uuid();
  v_vw     uuid := gen_random_uuid();
  v_role   uuid;
  v_notice uuid;
  v_hash   text := repeat('ab', 32);
  v_json   jsonb;
  v_one    jsonb;
  v_plan   text;
  v_line   text;
  v_state  text;
  v_msg    text;
BEGIN
  v_tag := 'e2e-mig-s3a2b-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_st := 'q' || translate(substr(v_hex, 11, 12), '0123456789', 'ghijklmnop');
  v_ch := 'q' || translate(substr(v_hex, 23, 10), '0123456789', 'ghijklmnop');
  v_ev := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop') || '.mem_row';
  BEGIN
    INSERT INTO public.mail_streams (stream, kind, from_address) VALUES (v_st, 'transactional', 'desk@example.test');
    INSERT INTO public.notice_channels (channel, enabled, stream) VALUES (v_ch, true, v_st);
    INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel)
    VALUES (v_ev, 'member', 500, 'account', 'routine', 'account');
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at, email_confirmed_at)
    VALUES (v_user, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now()),
           (v_vw, v_tag || '-v@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
    INSERT INTO public.notice_event_channels (event, channel, may_mute) VALUES (v_ev, v_ch, true);

    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.skip', '{}'::jsonb) RETURNING id INTO v_notice;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id, state) VALUES (v_notice, v_ch, v_user, 'skipped');
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.badstate', '{}'::jsonb) RETURNING id INTO v_notice;
    BEGIN
      INSERT INTO public.notice_outbox (notice_id, channel, user_id, state) VALUES (v_notice, v_ch, v_user, 'nope');
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a state outside the five was stored';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.longid', '{}'::jsonb) RETURNING id INTO v_notice;
    BEGIN
      INSERT INTO public.notice_outbox (notice_id, channel, user_id, provider_id)
      VALUES (v_notice, v_ch, v_user, repeat('p', 101));
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a provider id past 100 was stored';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.badhash', '{}'::jsonb) RETURNING id INTO v_notice;
    BEGIN
      INSERT INTO public.notice_outbox (notice_id, channel, user_id, address_hash)
      VALUES (v_notice, v_ch, v_user, 'zz');
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a hash that is not 64 hex was stored';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;

    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.today', '{}'::jsonb) RETURNING id INTO v_notice;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id, state, provider_id, sent_at, address_hash)
    VALUES (v_notice, v_ch, v_user, 'sent', v_tag || '-a', now(), v_hash);
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.older', '{}'::jsonb) RETURNING id INTO v_notice;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id, state, provider_id, sent_at, address_hash)
    VALUES (v_notice, v_ch, v_user, 'sent', v_tag || '-b', now() - interval '2 days', v_hash);
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES (v_ev, v_user, 'cause.sameid', '{}'::jsonb) RETURNING id INTO v_notice;
    BEGIN
      INSERT INTO public.notice_outbox (notice_id, channel, user_id, state, provider_id, sent_at)
      VALUES (v_notice, v_ch, v_user, 'sent', v_tag || '-a', now());
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a second row kept the same provider id';
    EXCEPTION WHEN unique_violation THEN
      NULL;
    END;

    INSERT INTO public.mail_suppressions (address_hash, reason) VALUES (v_hash, 'bounce');
    BEGIN
      INSERT INTO public.mail_suppressions (address_hash, reason) VALUES (v_hash, 'other');
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a reason outside bounce and complaint was stored';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;

    IF has_table_privilege('anon', 'public.mail_suppressions', 'SELECT')
       OR has_table_privilege('authenticated', 'public.mail_suppressions', 'INSERT')
       OR has_table_privilege('authenticated', 'public.mail_suppressions', 'UPDATE')
       OR has_table_privilege('authenticated', 'public.mail_suppressions', 'DELETE')
       OR NOT has_table_privilege('service_role', 'public.mail_suppressions', 'SELECT') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: the suppressions grants differ';
    END IF;

    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id
      FROM public.resources r
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = 'view'
     WHERE r.name = 'services';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_vw, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_vw, v_tag, 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_vw, v_vw, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_vw, now(), now(), 'totp');

    PERFORM set_config('request.jwt.claims', NULL, true);
    BEGIN
      PERFORM public.admin_mail_streams();
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a signed-out caller read the streams';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      NULL;
    END;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_vw::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_vw::text)::text, true);
    v_json := public.admin_mail_streams();
    SELECT e INTO v_one FROM jsonb_array_elements(v_json -> 'streams') e WHERE e ->> 'stream' = v_st;
    IF (v_one ->> 'sent_today')::int IS DISTINCT FROM 1
       OR v_one ->> 'from_address' IS DISTINCT FROM 'desk@example.test'
       OR v_one ->> 'kind' IS DISTINCT FROM 'transactional'
       OR (v_one ->> 'daily_budget')::int IS DISTINCT FROM 100 THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: sent_today does not count this stream''s sent rows of today: %', v_one;
    END IF;

    SET LOCAL enable_seqscan = off;
    v_plan := '';
    FOR v_line IN EXECUTE format(
      'EXPLAIN SELECT count(*) FROM public.notice_outbox o JOIN public.notice_channels c ON c.channel = o.channel'
      || ' WHERE c.stream = %L AND o.state = ''sent'' AND o.sent_at >= %L::timestamptz AND o.sent_at < %L::timestamptz',
      v_st, now()::text, (now() + interval '1 day')::text)
    LOOP
      v_plan := v_plan || v_line || ' | ';
    END LOOP;
    IF position('notice_outbox_sent_day_idx' IN v_plan) = 0 OR v_plan LIKE '%Seq Scan on notice_outbox%' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: sent_today does not read the sent-day index: %', v_plan;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-a2-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-a2-file-2-proof-ok' THEN
      RAISE;
    END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.mail_streams WHERE stream = v_st)
     OR EXISTS (SELECT 1 FROM auth.users WHERE email LIKE v_tag || '%' AND email LIKE '%e2e-mig-%') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261217160100') ON CONFLICT DO NOTHING;
