-- e2e-areas: admin-services
-- Cursor stage 2 scr, file 3 of 5 — THE STAFF DOORS OF THE AI PROVIDERS (brief docs/governance/briefs/cursor-stage2-scr.md, contract
-- A6).
--   1. admin_ai_providers (services:view): every provider with its cells, its figures, its features and its last twenty events.
--   2. admin_set_ai_provider, admin_record_ai_credit, admin_ai_provider_resume (services:manage, second factor, the staff_config
--      dial), each with its audit row.
--   3. admin_ai_features is redeclared WHOLE from 20261207075620 with two added keys: provider, and paused (the gate answers off
--      with the reason provider now). No key is removed or renamed.
-- Chained after file 2 (the mark 20261225050100); its own mark is the last line. Proofs on scratch rows, one real feature's row
-- only inside the rolled-back block.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050100') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 3: the mark 20261225050100 (file 2) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050200') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 3: already applied';
  END IF;
  IF to_regprocedure('public.admin_ai_providers()') IS NOT NULL
     OR to_regprocedure('public.admin_set_ai_provider(text,boolean,integer,integer,integer,integer,integer,integer,integer)') IS NOT NULL
     OR to_regprocedure('public.admin_record_ai_credit(text,text,integer)') IS NOT NULL
     OR to_regprocedure('public.admin_ai_provider_resume(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 3: a door of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_ai_features()'::regprocedure)
     IS DISTINCT FROM 'e6bf888d1c2bc1bfe0e0cb46fc98bf15' THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 3: the live admin_ai_features body is not the one this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the providers, read
CREATE FUNCTION public.admin_ai_providers()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(
             jsonb_build_object(
               'provider', p.provider,
               'state', p.state,
               'stopped_at', p.stopped_at,
               'probe_open', p.probe_open,
               'last_ok_at', p.last_ok_at,
               'balance_cents', p.balance_cents,
               'balance_at', p.balance_at,
               'reload_on', p.reload_on,
               'reload_below_cents', p.reload_below_cents,
               'reload_amount_cents', p.reload_amount_cents,
               'monthly_limit_cents', p.monthly_limit_cents,
               'monthly_cap_cents', p.monthly_cap_cents,
               'low_days', p.low_days,
               'limit_percent', p.limit_percent,
               'stale_days', p.stale_days,
               'created_at', p.created_at,
               'updated_at', p.updated_at,
               'updated_by', p.updated_by)
             || public.ai_provider_figures(p.provider)
             || jsonb_build_object(
                  'features', coalesce((
                    SELECT jsonb_agg(f.feature ORDER BY f.feature) FROM public.ai_features f
                     WHERE f.provider = p.provider AND f.feature !~ '^e2e-'), '[]'::jsonb),
                  'events', coalesce((
                    SELECT jsonb_agg(jsonb_build_object('kind', e.kind, 'amount_cents', e.amount_cents, 'at', e.at)
                                     ORDER BY e.at DESC, e.id DESC)
                      FROM (SELECT x.id, x.kind, x.amount_cents, x.at FROM public.ai_provider_events x
                             WHERE x.provider = p.provider ORDER BY x.at DESC, x.id DESC LIMIT 20) e), '[]'::jsonb))
             ORDER BY p.provider)
      FROM public.ai_providers p
     WHERE p.provider !~ '^e2e-'), '[]'::jsonb);
END $$;
COMMENT ON FUNCTION public.admin_ai_providers() IS
  'Cursor stage 2 scr: every AI provider with its cells, its figures (ai_provider_figures), its features and its newest twenty events. services:view.';
REVOKE ALL ON FUNCTION public.admin_ai_providers() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_providers() TO authenticated, service_role;

-- ------------------------------------------------------------ 2. the three writers
CREATE FUNCTION public.admin_set_ai_provider(
  p_provider text, p_reload_on boolean, p_reload_below_cents integer, p_reload_amount_cents integer,
  p_monthly_limit_cents integer, p_monthly_cap_cents integer, p_low_days integer, p_limit_percent integer, p_stale_days integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v        public.ai_providers%ROWTYPE;
  v_before jsonb;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_reload_on IS NULL THEN PERFORM public.door_refuse('badValue', 'reload_on'); END IF;
  IF p_reload_below_cents NOT BETWEEN 0 AND 100000000 THEN PERFORM public.door_refuse('badValue', 'reload_below_cents'); END IF;
  IF p_reload_amount_cents NOT BETWEEN 0 AND 100000000 THEN PERFORM public.door_refuse('badValue', 'reload_amount_cents'); END IF;
  IF p_monthly_limit_cents NOT BETWEEN 0 AND 100000000 THEN PERFORM public.door_refuse('badValue', 'monthly_limit_cents'); END IF;
  IF p_monthly_cap_cents NOT BETWEEN 0 AND 100000000 THEN PERFORM public.door_refuse('badValue', 'monthly_cap_cents'); END IF;
  IF p_low_days IS NULL OR p_low_days NOT BETWEEN 1 AND 60 THEN PERFORM public.door_refuse('badValue', 'low_days'); END IF;
  IF p_limit_percent IS NULL OR p_limit_percent NOT BETWEEN 50 AND 100 THEN
    PERFORM public.door_refuse('badValue', 'limit_percent');
  END IF;
  IF p_stale_days IS NULL OR p_stale_days NOT BETWEEN 1 AND 90 THEN PERFORM public.door_refuse('badValue', 'stale_days'); END IF;
  IF p_reload_on AND (p_reload_below_cents IS NULL OR p_reload_amount_cents IS NULL) THEN
    PERFORM public.door_refuse('badValue', 'reload');
  END IF;
  SELECT * INTO v FROM public.ai_providers WHERE provider = p_provider FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'provider'); END IF;
  v_before := to_jsonb(v) - 'updated_by';
  UPDATE public.ai_providers
     SET reload_on = p_reload_on,
         reload_below_cents = p_reload_below_cents,
         reload_amount_cents = p_reload_amount_cents,
         monthly_limit_cents = p_monthly_limit_cents,
         monthly_cap_cents = p_monthly_cap_cents,
         low_days = p_low_days,
         limit_percent = p_limit_percent,
         stale_days = p_stale_days,
         updated_by = auth.uid()
   WHERE provider = v.provider
  RETURNING * INTO v;
  INSERT INTO public.ai_provider_events (provider, kind, actor_id) VALUES (v.provider, 'settings', auth.uid());
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
  VALUES (auth.uid(), 'ai.provider_set', 'ai_provider', v.provider,
          jsonb_build_object('before', v_before, 'after', to_jsonb(v) - 'updated_by'));
  RETURN jsonb_build_object('ok', true, 'provider', v.provider);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_ai_provider', 'staff_config', SQLERRM);
END $$;
COMMENT ON FUNCTION public.admin_set_ai_provider(text, boolean, integer, integer, integer, integer, integer, integer, integer) IS
  'Cursor stage 2 scr: writes a provider''s eight settings whole (a null amount clears it), with an event and an audit row. services:manage.';
REVOKE ALL ON FUNCTION public.admin_set_ai_provider(text, boolean, integer, integer, integer, integer, integer, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_ai_provider(text, boolean, integer, integer, integer, integer, integer, integer, integer)
  TO authenticated, service_role;

CREATE FUNCTION public.admin_record_ai_credit(p_provider text, p_kind text, p_amount_cents integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v        public.ai_providers%ROWTYPE;
  v_before jsonb;
  v_spent  bigint;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_kind IS NULL OR p_kind NOT IN ('balance', 'topup', 'refill') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_amount_cents IS NULL OR p_amount_cents > 100000000
     OR p_amount_cents < (CASE WHEN p_kind = 'balance' THEN 0 ELSE 1 END) THEN
    PERFORM public.door_refuse('badValue', 'amount');
  END IF;
  SELECT * INTO v FROM public.ai_providers WHERE provider = p_provider FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'provider'); END IF;
  v_before := to_jsonb(v) - 'updated_by';
  IF p_kind = 'balance' THEN
    -- what today had spent when the balance was read is already out of it
    SELECT coalesce(sum(s.cost_microusd), 0) INTO v_spent
      FROM public.ai_spend_days s JOIN public.ai_features f ON f.feature = s.feature
     WHERE f.provider = v.provider AND s.day = (now() AT TIME ZONE 'utc')::date;
    UPDATE public.ai_providers
       SET balance_cents = p_amount_cents, balance_at = now(), balance_day_spent_microusd = v_spent, updated_by = auth.uid()
     WHERE provider = v.provider
    RETURNING * INTO v;
  END IF;
  INSERT INTO public.ai_provider_events (provider, kind, amount_cents, actor_id)
  VALUES (v.provider, p_kind, p_amount_cents, auth.uid());
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
  VALUES (auth.uid(), 'ai.provider_credit', 'ai_provider', v.provider,
          jsonb_build_object('kind', p_kind, 'amount_cents', p_amount_cents, 'before', v_before, 'after', to_jsonb(v) - 'updated_by'));
  RETURN jsonb_build_object('ok', true, 'provider', v.provider);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_record_ai_credit', 'staff_config', SQLERRM);
END $$;
COMMENT ON FUNCTION public.admin_record_ai_credit(text, text, integer) IS
  'Cursor stage 2 scr: records a typed balance (with what today had spent), a top-up or a refill, with an event and an audit row. services:manage.';
REVOKE ALL ON FUNCTION public.admin_record_ai_credit(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_record_ai_credit(text, text, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_ai_provider_resume(p_provider text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v        public.ai_providers%ROWTYPE;
  v_before jsonb;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  SELECT * INTO v FROM public.ai_providers WHERE provider = p_provider FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'provider'); END IF;
  IF v.state <> 'stopped' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  v_before := to_jsonb(v) - 'updated_by';
  UPDATE public.ai_providers SET state = 'ok', probe_open = false, updated_by = auth.uid()
   WHERE provider = v.provider
  RETURNING * INTO v;
  INSERT INTO public.ai_provider_events (provider, kind, actor_id) VALUES (v.provider, 'resumed', auth.uid());
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
  VALUES (auth.uid(), 'ai.provider_resume', 'ai_provider', v.provider,
          jsonb_build_object('before', v_before, 'after', to_jsonb(v) - 'updated_by'));
  RETURN jsonb_build_object('ok', true, 'provider', v.provider);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_ai_provider_resume', 'staff_config', SQLERRM);
END $$;
COMMENT ON FUNCTION public.admin_ai_provider_resume(text) IS
  'Cursor stage 2 scr: staff bring a stopped provider back (event, audit row, no notice). services:manage.';
REVOKE ALL ON FUNCTION public.admin_ai_provider_resume(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_provider_resume(text) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the AI reader, with the provider and the pause
CREATE OR REPLACE FUNCTION public.admin_ai_features()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid   uuid := auth.uid();
  v_first date := date_trunc('month', now() AT TIME ZONE 'utc')::date;
  v_today date := (now() AT TIME ZONE 'utc')::date;
  v_month timestamptz := (date_trunc('month', now() AT TIME ZONE 'utc')) AT TIME ZONE 'utc';
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
             'feature', f.feature,
             'on', f.enabled OR (f.off_reason = 'budget' AND f.off_at < v_month),
             'off_reason', CASE WHEN f.enabled OR (f.off_reason = 'budget' AND f.off_at < v_month)
                                THEN NULL ELSE f.off_reason END,
             'off_at', CASE WHEN f.enabled OR (f.off_reason = 'budget' AND f.off_at < v_month)
                            THEN NULL ELSE f.off_at END,
             'monthly_budget_cents', f.monthly_budget_cents,
             'unit', f.unit,
             'unit_cost_microusd', f.unit_cost_microusd,
             'month_spent_microusd', coalesce(m.cost, 0),
             'month_calls', coalesce(m.calls, 0),
             'month_units', coalesce(m.units, 0),
             'today_calls', coalesce(t.calls, 0),
             'today_spent_microusd', coalesce(t.cost_microusd, 0),
             'daily_budget_cents', f.daily_budget_cents,
             'alert_level', CASE WHEN f.alert_month = v_first THEN f.alert_level ELSE 0 END,
             'updated_at', f.updated_at,
             'provider', f.provider,
             'paused', coalesce(public.ai_feature_gate(f.feature) ->> 'off_reason' = 'provider', false))
           ORDER BY f.feature)
      FROM public.ai_features f
      LEFT JOIN LATERAL (
        SELECT sum(s.cost_microusd)::bigint AS cost, sum(s.calls)::bigint AS calls, sum(s.units)::bigint AS units
          FROM public.ai_spend_days s
         WHERE s.feature = f.feature AND s.day >= v_first) m ON true
      LEFT JOIN public.ai_spend_days t ON t.feature = f.feature AND t.day = v_today
     WHERE f.feature !~ '^e2e-'), '[]'::jsonb);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_ai_features() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_features() TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows; one real feature's row only inside the rollback)
--   (a) the doors' headers, volatility and grants.
--   (b) a member and a services:view holder are refused what each door needs more for; nothing written.
--   (c) the staff: the reader's keys, the settings written whole with their event and audit row, each badValue detail, the credit
--       records, the resume and its refusals, and the features reader naming a feature's provider and pause.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_p      text;
  v_f      text;
  v_u_m    uuid := gen_random_uuid();
  v_u_v    uuid := gen_random_uuid();
  v_u_s    uuid := gen_random_uuid();
  v_r_v    uuid;
  v_r_s    uuid;
  v_fn     text;
  v_call   text;
  v_msg    text;
  v_answer jsonb;
  v_row    public.ai_providers%ROWTYPE;
  v_n      integer;
  v_e      integer;
  v_bad    text[];
  v_want   text[];
  v_i      integer;
BEGIN
  v_tag := 'e2e-mig-scrf3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_p := 'e2e-mig-aid-' || substr(v_hex, 11, 10);
  v_f := 'e2e-mig-aidf-' || substr(v_hex, 11, 10);
  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.admin_ai_providers()', 'public.admin_ai_features()',
      'public.admin_set_ai_provider(text,boolean,integer,integer,integer,integer,integer,integer,integer)',
      'public.admin_record_ai_credit(text,text,integer)', 'public.admin_ai_provider_resume(text)'] LOOP
    IF (SELECT NOT p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_proc p
       WHERE p.oid IN ('public.admin_ai_providers()'::regprocedure, 'public.admin_ai_features()'::regprocedure) AND p.provolatile = 's') <> 2
     OR (SELECT count(*) FROM pg_proc p
          WHERE p.oid IN ('public.admin_set_ai_provider(text,boolean,integer,integer,integer,integer,integer,integer,integer)'::regprocedure,
                          'public.admin_record_ai_credit(text,text,integer)'::regprocedure,
                          'public.admin_ai_provider_resume(text)'::regprocedure) AND p.provolatile = 'v') <> 3 THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (a): a volatility differs';
  END IF;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_u_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u_v, v_tag || '-v@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-s', v_tag) RETURNING id INTO v_r_s;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'view'), (v_r_s, 'view'), (v_r_s, 'manage')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'services'
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
         WHERE o.id IN (v_r_v, v_r_s) AND o.name LIKE 'e2e-mig-%') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof: a services permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_v, v_r_v, 'global'), (v_u_s, v_r_s, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_u_m, 'staff_config', 1000), (v_u_v, 'staff_config', 1000),
      (v_u_s, 'staff_config', 1000);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO public.ai_providers (provider) VALUES (v_p);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider) VALUES (v_f, 100, v_p);
    INSERT INTO public.ai_spend_days (feature, day, calls, units, cost_microusd)
    VALUES (v_f, (now() AT TIME ZONE 'utc')::date, 1, 1, 4321);

    -- (b) a member is refused every door, a viewer every writer; no row moves
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_m::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    FOREACH v_call IN ARRAY ARRAY['SELECT public.admin_ai_providers()', 'SELECT public.admin_ai_features()'] LOOP
      v_msg := NULL;
      BEGIN
        EXECUTE v_call;
      EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      END;
      IF strpos(coalesce(v_msg, ''), 'permissionDenied') = 0 THEN
        RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (b): a member was not refused % (%)', v_call, v_msg;
      END IF;
    END LOOP;
    FOREACH v_i IN ARRAY ARRAY[1, 2] LOOP
      IF v_i = 2 THEN
        PERFORM set_config('request.jwt.claims',
          json_build_object('sub', v_u_v::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_v::text)::text, true);
      END IF;
      IF public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, NULL, 7, 80, 14) ->> 'message' IS DISTINCT FROM 'permissionDenied'
         OR public.admin_record_ai_credit(v_p, 'balance', 100) ->> 'message' IS DISTINCT FROM 'permissionDenied'
         OR public.admin_ai_provider_resume(v_p) ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN
        RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (b): caller % was not refused a writer', v_i;
      END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.ai_provider_events WHERE provider = v_p)
       OR (SELECT balance_cents FROM public.ai_providers WHERE provider = v_p) IS NOT NULL
       OR EXISTS (SELECT 1 FROM public.audit_log WHERE entity_type = 'ai_provider' AND entity_id = v_p) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (b): a refused writer wrote';
    END IF;

    -- (c) the reader: the seeded providers with every key; no scratch provider
    v_answer := public.admin_ai_providers();
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer) e WHERE e ->> 'provider' ~ '^e2e-')
       OR (SELECT count(*) FROM jsonb_array_elements(v_answer) e WHERE e ->> 'provider' IN ('google', 'photoroom')) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the reader''s providers differ';
    END IF;
    IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_answer -> 0) k) IS DISTINCT FROM ARRAY[
         'balance_at', 'balance_cents', 'created_at', 'day_avg_microusd', 'days_left', 'estimate_microusd', 'events', 'features',
         'last_ok_at', 'limit_percent', 'low', 'low_days', 'month_refills_assumed', 'month_refills_cents', 'month_spent_microusd',
         'monthly_cap_cents', 'monthly_limit_cents', 'probe_open', 'provider', 'reload_amount_cents', 'reload_below_cents',
         'reload_on', 'stale_days', 'state', 'stopped_at', 'updated_at', 'updated_by'] THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the reader''s keys differ';
    END IF;

    -- (c) the settings, each badValue detail first
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_u_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_s::text)::text, true);
    v_bad := ARRAY[
      public.admin_set_ai_provider(v_p || '-x', false, NULL, NULL, NULL, NULL, 7, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, NULL, NULL, NULL, NULL, NULL, 7, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, -1, NULL, NULL, NULL, 7, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, 100000001, NULL, NULL, 7, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, NULL, -1, NULL, 7, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, 100000001, 7, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, NULL, 61, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, NULL, NULL, 80, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, NULL, 7, 49, 14) ->> 'message',
      public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, NULL, 7, 80, 91) ->> 'message',
      public.admin_set_ai_provider(v_p, true, NULL, 100, NULL, NULL, 7, 80, 14) ->> 'message',
      public.admin_record_ai_credit(v_p, 'gift', 100) ->> 'message',
      public.admin_record_ai_credit(v_p, 'balance', -1) ->> 'message',
      public.admin_record_ai_credit(v_p, 'topup', 0) ->> 'message',
      public.admin_record_ai_credit(v_p, 'refill', NULL) ->> 'message',
      public.admin_record_ai_credit(v_p || '-x', 'topup', 100) ->> 'message',
      public.admin_ai_provider_resume(v_p || '-x') ->> 'message',
      public.admin_ai_provider_resume(v_p) ->> 'message'];
    v_want := ARRAY['badValue:provider', 'badValue:reload_on', 'badValue:reload_below_cents', 'badValue:reload_amount_cents',
      'badValue:monthly_limit_cents', 'badValue:monthly_cap_cents', 'badValue:low_days', 'badValue:low_days',
      'badValue:limit_percent', 'badValue:stale_days', 'badValue:reload', 'badValue:kind', 'badValue:amount', 'badValue:amount',
      'badValue:amount', 'badValue:provider', 'badValue:provider', 'nothingChanged'];
    IF v_bad IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the refusals differ: %', v_bad;
    END IF;
    IF EXISTS (SELECT 1 FROM public.ai_provider_events WHERE provider = v_p)
       OR EXISTS (SELECT 1 FROM public.audit_log WHERE entity_type = 'ai_provider' AND entity_id = v_p) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): a refusal wrote';
    END IF;

    v_answer := public.admin_set_ai_provider(v_p, true, 500, 1000, 3000, NULL, 10, 90, 30);
    SELECT * INTO v_row FROM public.ai_providers WHERE provider = v_p;
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true, 'provider', v_p)
       OR NOT v_row.reload_on OR v_row.reload_below_cents <> 500 OR v_row.reload_amount_cents <> 1000
       OR v_row.monthly_limit_cents <> 3000 OR v_row.monthly_cap_cents IS NOT NULL OR v_row.low_days <> 10
       OR v_row.limit_percent <> 90 OR v_row.stale_days <> 30 OR v_row.updated_by IS DISTINCT FROM v_u_s THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the settings were not written whole (%)', v_answer;
    END IF;
    v_answer := public.admin_set_ai_provider(v_p, false, NULL, NULL, NULL, 200, 7, 80, 14);
    SELECT * INTO v_row FROM public.ai_providers WHERE provider = v_p;
    IF v_row.reload_on OR v_row.reload_below_cents IS NOT NULL OR v_row.reload_amount_cents IS NOT NULL
       OR v_row.monthly_limit_cents IS NOT NULL OR v_row.monthly_cap_cents <> 200 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): a null did not clear (%)', v_answer;
    END IF;

    v_answer := public.admin_record_ai_credit(v_p, 'balance', 900);
    SELECT * INTO v_row FROM public.ai_providers WHERE provider = v_p;
    IF v_answer ->> 'ok' <> 'true' OR v_row.balance_cents <> 900 OR v_row.balance_at IS DISTINCT FROM now()
       OR v_row.balance_day_spent_microusd <> 4321 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the balance record differs (%)', v_answer;
    END IF;
    v_answer := public.admin_record_ai_credit(v_p, 'topup', 100);
    v_answer := public.admin_record_ai_credit(v_p, 'refill', 200);
    SELECT count(*) INTO v_n FROM public.ai_provider_events WHERE provider = v_p AND actor_id = v_u_s
      AND (kind, coalesce(amount_cents, -1)) IN (('settings', -1), ('balance', 900), ('topup', 100), ('refill', 200));
    SELECT count(*) INTO v_e FROM public.audit_log
     WHERE entity_type = 'ai_provider' AND entity_id = v_p AND actor_id = v_u_s
       AND action IN ('ai.provider_set', 'ai.provider_credit');
    IF v_n <> 5 OR v_e <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): % events and % audit rows, not 5 and 5', v_n, v_e;
    END IF;

    UPDATE public.ai_providers SET state = 'stopped', stopped_at = now(), probe_open = true WHERE provider = v_p;
    SELECT count(*) INTO v_n FROM public.notices WHERE facts ->> 'kind' = v_p;
    v_answer := public.admin_ai_provider_resume(v_p);
    IF v_answer ->> 'ok' <> 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the resume answered %', v_answer;
    END IF;
    IF (SELECT state <> 'ok' OR probe_open FROM public.ai_providers WHERE provider = v_p)
       OR (SELECT count(*) FROM public.ai_provider_events WHERE provider = v_p AND kind = 'resumed') <> 1
       OR (SELECT count(*) FROM public.audit_log WHERE entity_id = v_p AND action = 'ai.provider_resume') <> 1
       OR (SELECT count(*) FROM public.notices WHERE facts ->> 'kind' = v_p) <> v_n THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the resume did not write what it should';
    END IF;

    -- (c) the features reader: the provider and the pause. The reader lists no scratch feature, so a real one is parked.
    -- e2e-mig- park (DEC-350): moved to the scratch provider inside the rolled-back block alone
    UPDATE public.ai_features SET provider = v_p, enabled = true, off_reason = NULL, off_at = NULL, daily_budget_cents = NULL
     WHERE feature = 'screening_second' AND EXISTS (SELECT 1 FROM public.ai_providers x WHERE x.provider = v_p AND x.provider LIKE 'e2e-mig-%');
    UPDATE public.ai_providers SET state = 'stopped', stopped_at = now(), probe_open = false WHERE provider = v_p;
    v_answer := public.admin_ai_features();
    IF (SELECT count(*) FROM jsonb_array_elements(v_answer) e
         WHERE e ->> 'feature' = 'screening_second' AND e ->> 'provider' = v_p AND e -> 'paused' = 'true'::jsonb
           AND e -> 'on' = 'true'::jsonb) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): a paused feature is not named';
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer) e
                WHERE NOT e ?& ARRAY['provider', 'paused', 'feature', 'on', 'off_reason', 'off_at', 'monthly_budget_cents', 'unit',
                        'unit_cost_microusd', 'month_spent_microusd', 'month_calls', 'month_units', 'today_calls',
                        'today_spent_microusd', 'daily_budget_cents', 'alert_level', 'updated_at']
                   OR (SELECT count(*) FROM jsonb_object_keys(e)) <> 17) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 3 proof (c): the features reader''s keys differ';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-scr-f3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage2-scr-f3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261225050200') ON CONFLICT DO NOTHING;
