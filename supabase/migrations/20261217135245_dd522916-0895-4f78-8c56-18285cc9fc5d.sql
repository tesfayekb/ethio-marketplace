-- cursor-stage3-a2 file 1: one mail stream, and the two staff doors that read and set its sender.
-- e2e-areas: admin-screening

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF to_regclass('public.notice_channels') IS NULL
     OR to_regclass('public.migration_marks') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1: the notices tables or the mark table is missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261216100000') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1: the ledger floor 20261216100000 is not marked';
  END IF;
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
        WHERE r.name = 'services' AND p.action IN ('view', 'manage')) <> 2
     OR NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'staff_config') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1: services view, services manage or the dial staff_config is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261217160000') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1: a mark at or past 20261217160000 is already recorded';
  END IF;
  IF to_regclass('public.mail_streams') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1: mail_streams already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE TABLE public.mail_streams (
  stream       text PRIMARY KEY CHECK (stream ~ '^[a-z][a-z0-9_]{0,31}$'),
  kind         text NOT NULL CHECK (kind IN ('transactional', 'marketing')),
  from_name    text,
  -- A stream whose from_address is null sends nothing.
  from_address text CHECK (
    from_address IS NULL OR (
      char_length(from_address) <= 254
      AND from_address ~ '^[^[:space:]@]+@[^[:space:]@]+$'
    )
  ),
  reply_to     text CHECK (
    reply_to IS NULL OR (
      char_length(reply_to) <= 254
      AND reply_to ~ '^[^[:space:]@]+@[^[:space:]@]+$'
    )
  ),
  daily_budget integer NOT NULL DEFAULT 100 CHECK (daily_budget BETWEEN 0 AND 100000),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.mail_streams FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.mail_streams TO service_role;

ALTER TABLE public.mail_streams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mail_streams_deny_select" ON public.mail_streams FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "mail_streams_deny_insert" ON public.mail_streams FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "mail_streams_deny_update" ON public.mail_streams FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "mail_streams_deny_delete" ON public.mail_streams FOR DELETE TO anon, authenticated USING (false);

CREATE TRIGGER update_mail_streams_updated_at
  BEFORE UPDATE ON public.mail_streams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.mail_streams (stream, kind) VALUES ('notices', 'transactional');

ALTER TABLE public.notice_channels
  ADD COLUMN stream text REFERENCES public.mail_streams (stream);

CREATE INDEX notice_channels_stream_idx ON public.notice_channels (stream);

UPDATE public.notice_channels SET stream = 'notices' WHERE channel = 'email';

-- sent_today counts sent rows of the stream's channels. The sent_at column arrives in the next file;
-- plpgsql plans this body when the door is called, and the proof calls it only after that column exists.
CREATE FUNCTION public.admin_mail_streams()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_start timestamptz := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object('streams', COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
             'stream', s.stream,
             'kind', s.kind,
             'from_name', s.from_name,
             'from_address', s.from_address,
             'reply_to', s.reply_to,
             'daily_budget', s.daily_budget,
             'sent_today', (
               SELECT count(*)
                 FROM public.notice_outbox o
                 JOIN public.notice_channels c ON c.channel = o.channel
                WHERE c.stream = s.stream AND o.state = 'sent'
                  AND o.sent_at >= v_start AND o.sent_at < v_start + interval '1 day'
             )
           ) ORDER BY s.stream)
      FROM public.mail_streams s
  ), '[]'::jsonb));
END;
$function$;

CREATE FUNCTION public.admin_mail_stream_set(
  p_stream text, p_from_name text, p_from_address text, p_reply_to text, p_daily_budget integer
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_before public.mail_streams%ROWTYPE;
  v_row    public.mail_streams%ROWTYPE;
  v_ok     boolean;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  SELECT * INTO v_before FROM public.mail_streams WHERE stream = p_stream;
  IF NOT FOUND OR p_daily_budget IS NULL OR p_daily_budget < 0 OR p_daily_budget > 100000 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  v_ok := p_from_address IS NULL OR (
    char_length(p_from_address) <= 254 AND p_from_address ~ '^[^[:space:]@]+@[^[:space:]@]+$'
  );
  IF v_ok THEN
    v_ok := p_reply_to IS NULL OR (
      char_length(p_reply_to) <= 254 AND p_reply_to ~ '^[^[:space:]@]+@[^[:space:]@]+$'
    );
  END IF;
  IF NOT v_ok THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  IF v_before.from_name IS NOT DISTINCT FROM p_from_name
     AND v_before.from_address IS NOT DISTINCT FROM p_from_address
     AND v_before.reply_to IS NOT DISTINCT FROM p_reply_to
     AND v_before.daily_budget IS NOT DISTINCT FROM p_daily_budget THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  UPDATE public.mail_streams
     SET from_name = p_from_name, from_address = p_from_address,
         reply_to = p_reply_to, daily_budget = p_daily_budget
   WHERE stream = p_stream
   RETURNING * INTO v_row;
  PERFORM public.log_audit(
    'notices.stream_set', 'mail_stream', p_stream,
    jsonb_build_object('stream', p_stream, 'daily_budget', p_daily_budget, 'before', v_before.daily_budget)
  );
  RETURN jsonb_build_object(
    'stream', v_row.stream, 'kind', v_row.kind, 'from_name', v_row.from_name,
    'from_address', v_row.from_address, 'reply_to', v_row.reply_to, 'daily_budget', v_row.daily_budget
  );
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_mail_stream_set', 'staff_config', SQLERRM);
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_mail_streams() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_mail_stream_set(text, text, text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_mail_streams() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_mail_stream_set(text, text, text, text, integer) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-a2-file-1
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_st     text;
  v_vw     uuid := gen_random_uuid();
  v_mg     uuid := gen_random_uuid();
  v_mem    uuid := gen_random_uuid();
  v_role_m uuid;
  v_role_v uuid;
  v_json  jsonb;
  v_code  text;
  v_before integer;
  v_fn    text;
  v_fns   text[] := ARRAY['admin_mail_streams()', 'admin_mail_stream_set(text,text,text,text,integer)'];
  v_md5s  text[] := ARRAY['993d159ccfe4f8080c2873f540431d82', '1468eb052d2e069f8ef42dae3adb0e05'];
  v_vol   text[] := ARRAY['s', 'v'];
  v_i     integer;
  v_state text;
  v_msg   text;
BEGIN
  IF (SELECT stream FROM public.notice_channels WHERE channel = 'email') IS DISTINCT FROM 'notices'
     OR NOT EXISTS (
       SELECT 1 FROM public.mail_streams
        WHERE stream = 'notices' AND kind = 'transactional'
          AND from_name IS NULL AND from_address IS NULL AND reply_to IS NULL AND daily_budget = 100
     ) THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: the notices stream or the email row differs';
  END IF;
  FOR v_i IN 1 .. 2 LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''))
         IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof (a): body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-s3a2-' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijklmnop');
  v_st := 'q' || translate(substr(v_hex, 13, 12), '0123456789', 'ghijklmnop');
  BEGIN
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb,
           'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_vw, v_mg, v_mem]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-m', v_tag) RETURNING id INTO v_role_m;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_m, 'view'), (v_role_m, 'manage'), (v_role_v, 'view')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'services'
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_mg, v_role_m, 'global'), (v_vw, v_role_v, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag, 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_vw, v_mg]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_vw, v_mg]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_vw, v_mg]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_mg, 'staff_config', 1000);

    INSERT INTO public.mail_streams (stream, kind) VALUES (v_st, 'transactional');

    PERFORM set_config('request.jwt.claims', NULL, true);
    v_json := public.admin_mail_stream_set(v_st, NULL, NULL, NULL, 100);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a signed-out caller was not refused';
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_mem::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_mem::text)::text, true);
    v_json := public.admin_mail_stream_set(v_st, NULL, NULL, NULL, 100);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a member was not refused';
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_mg::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', gen_random_uuid()::text)::text, true);
    BEGIN
      PERFORM public.admin_mail_stream_set(v_st, NULL, NULL, NULL, 100);
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a manager without step-up was not refused';
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      NULL;
    END;

    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_mg::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_mg::text)::text, true);
    v_json := public.admin_mail_stream_set(v_st, NULL, NULL, NULL, 100);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'nothingChanged' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: an unchanged row was not refused';
    END IF;
    SELECT daily_budget INTO v_before FROM public.mail_streams WHERE stream = v_st;
    FOREACH v_code IN ARRAY ARRAY['nope', 'a@', 'a @b.test', 'a@@b.test', repeat('a', 250) || '@b.test'] LOOP
      v_json := public.admin_mail_stream_set(v_st, 'N', v_code, NULL, 7);
      IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'badValue'
         OR (SELECT from_address FROM public.mail_streams WHERE stream = v_st) IS NOT NULL THEN
        RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a bad address was stored';
      END IF;
    END LOOP;
    v_json := public.admin_mail_stream_set(v_st, 'N', 'ok@example.test', 'bad @x.test', 7);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a bad reply address was accepted';
    END IF;
    v_json := public.admin_mail_stream_set(v_st, 'N', NULL, NULL, NULL);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a null budget was accepted';
    END IF;
    v_json := public.admin_mail_stream_set(v_st, 'N', NULL, NULL, 100001);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a budget past the ceiling was accepted';
    END IF;
    v_json := public.admin_mail_stream_set('missing', 'N', NULL, NULL, 7);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: an unknown stream was accepted';
    END IF;
    IF (SELECT daily_budget FROM public.mail_streams WHERE stream = v_st) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a refused call wrote';
    END IF;

    v_json := public.admin_mail_stream_set(v_st, 'Desk', 'desk@example.test', 'back@example.test', 7);
    IF v_json ->> 'stream' IS DISTINCT FROM v_st OR v_json ->> 'kind' IS DISTINCT FROM 'transactional'
       OR v_json ->> 'from_name' IS DISTINCT FROM 'Desk'
       OR v_json ->> 'from_address' IS DISTINCT FROM 'desk@example.test'
       OR v_json ->> 'reply_to' IS DISTINCT FROM 'back@example.test'
       OR (v_json ->> 'daily_budget')::int IS DISTINCT FROM 7
       OR v_json ? 'sent_today' THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: the setter answer differs';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.audit_log
       WHERE actor_id = v_mg AND action = 'notices.stream_set' AND entity_type = 'mail_stream' AND entity_id = v_st
         AND meta = jsonb_build_object('stream', v_st, 'daily_budget', 7, 'before', 100)
         AND meta::text NOT LIKE '%@%'
    ) THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: the audit row differs or names an address';
    END IF;

    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_vw::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_vw::text)::text, true);
    v_json := public.admin_mail_stream_set(v_st, 'Desk', 'desk@example.test', 'back@example.test', 8);
    IF split_part(v_json ->> 'message', ':', 1) IS DISTINCT FROM 'permissionDenied'
       OR (SELECT daily_budget FROM public.mail_streams WHERE stream = v_st) IS DISTINCT FROM 7 THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a reader was allowed to set';
    END IF;

    IF has_table_privilege('anon', 'public.mail_streams', 'SELECT')
       OR has_table_privilege('authenticated', 'public.mail_streams', 'INSERT')
       OR has_table_privilege('authenticated', 'public.mail_streams', 'UPDATE')
       OR has_table_privilege('authenticated', 'public.mail_streams', 'DELETE')
       OR NOT has_table_privilege('service_role', 'public.mail_streams', 'SELECT') THEN
      RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: the table grants differ';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-a2-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-a2-file-1-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM public.mail_streams WHERE stream <> 'notices')
     OR EXISTS (SELECT 1 FROM auth.users WHERE email LIKE v_tag || '%' AND email LIKE '%e2e-mig-%') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-a2-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261217160000') ON CONFLICT DO NOTHING;
