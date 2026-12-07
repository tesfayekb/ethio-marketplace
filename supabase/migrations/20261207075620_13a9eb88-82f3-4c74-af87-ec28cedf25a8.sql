-- Cursor stage 2, pull request B, part 2 (second half, first task), file 9 of 9 — A DAY BUDGET'S DOOR FOR THE AI PAGE (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Part E; DEC-445).
--   1. admin_set_ai_day_budget(p_feature, p_daily_budget_cents) (new, VOLATILE definer): the feature door's gate (services:manage with its second
--      factor, the dial staff_config, global scope); NULL clears the day budget, a value from 0 to 100000000 sets it (badValue, detail dayBudget);
--      an unknown feature is unknownFeature; the audit row ai.day_budget_set (the feature, the value before and after). It writes the one column
--      and the row's update stamp. admin_set_ai_feature is NOT changed (a default on a new argument of that door would clear the day budget on every
--      edit the AI page makes with its four arguments).
--   2. admin_ai_features is redeclared whole, byte for byte the live body apart from two lines: each row gains daily_budget_cents and
--      today_spent_microusd (today's row of ai_spend_days, already joined for today_calls).
-- Born closed: the door revokes PUBLIC and anon, then grants signed-in people and the service role (it gates itself); the reader's grants are restated
-- as they stood. Chained after 20261207100700; its own mark is the last line. Proofs on scratch rows only (one real feature's row is read, and written
-- only inside the sentinel's rollback, to prove the two new keys carry a value). Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-services

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100700') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9: the previous mark 20261207100700 must be applied first';
  END IF;
  IF to_regprocedure('public.admin_set_ai_day_budget(text,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9: the day budget door already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'ai_features' AND c.column_name = 'daily_budget_cents') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9: the day budget column is missing (cursor-stage2-b2)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_ai_features()'::regprocedure)
     IS DISTINCT FROM '7461cc089d2978b6f0c4e26accd5f956' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9: the live admin_ai_features body is not the one this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the day budget's door
CREATE FUNCTION public.admin_set_ai_day_budget(p_feature text, p_daily_budget_cents integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_old integer;
BEGIN
  -- Stage 2 (B3), Part E: a feature's day budget (DEC-445), set apart from the feature door. The feature door's gate: services:manage with its
  -- second factor and the dial staff_config, before the first read.
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_daily_budget_cents IS NOT NULL AND (p_daily_budget_cents < 0 OR p_daily_budget_cents > 100000000) THEN
    PERFORM public.door_refuse('badValue', 'dayBudget');
  END IF;
  SELECT f.daily_budget_cents INTO v_old FROM public.ai_features f WHERE f.feature = p_feature FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownFeature'); END IF;
  UPDATE public.ai_features f SET daily_budget_cents = p_daily_budget_cents, updated_at = now(), updated_by = v_uid WHERE f.feature = p_feature;
  PERFORM public.log_audit('ai.day_budget_set', 'ai_feature', p_feature,
    jsonb_build_object('feature', p_feature, 'before', v_old, 'after', p_daily_budget_cents));
  RETURN jsonb_build_object('ok', true, 'feature', p_feature, 'daily_budget_cents', p_daily_budget_cents);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_ai_day_budget', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_ai_day_budget(text, integer) IS
  'Cursor stage 2 B3 (Part E): a person with services:manage (second factor) sets or clears (NULL) a feature''s day budget in cents, 0 to 100000000, with an audit row; the one column and the row''s update stamp.';
REVOKE ALL ON FUNCTION public.admin_set_ai_day_budget(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_ai_day_budget(text, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. the AI reader, with the day budget and today's spend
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
             'updated_at', f.updated_at)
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
--   (a) the objects: the grants and flags of the door and the reader, their volatility, the reader's body as declared.
--   (b) the reader: every row carries exactly the fifteen keys it carried and the two new ones, each equal to the table's; one real feature's
--       budget and today's spend, planted inside the rollback, are answered as planted.
--   (c) the door: the refusals (no permission, no second factor, a value below 0 or above 100000000, an unknown feature) leave every feature row and
--       every audit row as they were; a day budget is set with its audit row and no other column moves; the gate holds the feature while the day's
--       spend is at the budget (0 and the largest value included) and not after the clear.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_u_v     uuid := gen_random_uuid();
  v_r_v     uuid;
  v_u_s     uuid := gen_random_uuid();
  v_r_s     uuid;
  v_u_n     uuid := gen_random_uuid();
  v_r_n     uuid;
  v_fns     text[] := ARRAY['public.admin_set_ai_day_budget(text,integer)', 'public.admin_ai_features()'];
  v_fn      text;
  v_f       text := 'e2e-mig-s2b39-' || substr(v_hex, 1, 12);
  v_got     text;
  v_snap    text;
  v_json    jsonb;
  v_row     jsonb;
  v_all     jsonb;
  v_before  jsonb;
  v_budget  integer;
  v_today   date := (now() AT TIME ZONE 'utc')::date;
  v_spend   bigint;
  v_keep    text;
BEGIN
  -- the one real feature's row and spend rows as they stand (the proof writes them inside its rollback only)
  SELECT md5(coalesce((SELECT to_jsonb(f)::text FROM public.ai_features f WHERE f.feature = 'screening_second'), '') || '|' || coalesce((SELECT string_agg(to_jsonb(s)::text, ',' ORDER BY s.day) FROM public.ai_spend_days s WHERE s.feature = 'screening_second'), '')) INTO v_keep;
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_set_ai_day_budget(text,integer)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_ai_features()'::regprocedure) <> 's' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (a): a volatility differs';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_ai_features()'::regprocedure) IS DISTINCT FROM 'e6bf888d1c2bc1bfe0e0cb46fc98bf15' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (a): the reader body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b39-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u_v, v_tag || '-sv@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_s, v_tag || '-ss@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_n, v_tag || '-sn@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-s', v_tag) RETURNING id INTO v_r_s;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-n', v_tag) RETURNING id INTO v_r_n;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'services', 'view'), (v_r_s, 'services', 'manage'), (v_r_n, 'screening', 'decide')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_r_v, v_r_s, v_r_n)) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_v, v_r_v, 'global'), (v_u_s, v_r_s, 'global'), (v_u_n, v_r_n, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, a, 1000 FROM unnest(ARRAY[v_u_v, v_u_s, v_u_n]) u, unnest(ARRAY['staff_moderation', 'staff_config']) a;
    -- every staff person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_s, v_u_n]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_s, v_u_n]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_s, v_u_n]) u;

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b3_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b3%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b3_ad(text, text, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_rules text DEFAULT 'scratch-rules') RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', p_rules, now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.b3_verdict(uuid, text, text, interval, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.b3_appeal(uuid, uuid, smallint) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.b3_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN v_state || ':' || v_text;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b3_try(text) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.b3_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    CREATE FUNCTION pg_temp.b3_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.b3_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b3_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_service() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_code(jsonb) FROM PUBLIC;

    -- every feature row and every audit row of the door, one state
    CREATE FUNCTION pg_temp.b3_snap() RETURNS text LANGUAGE sql AS $sn$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(f)::text, ',' ORDER BY f.feature) FROM public.ai_features f), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'ai.day_budget_set')::text)
    $sn$;
    REVOKE ALL ON FUNCTION pg_temp.b3_snap() FROM PUBLIC;
    PERFORM pg_temp.b3_service();
    INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, enabled, off_reason, off_at) VALUES (v_f, 'call', 1, false, 'staff', now());

    -- (b) the reader: the keys, the table's values, a planted value on one real feature (rolled back with the block)
    PERFORM pg_temp.b3_as(v_u_v);
    v_all := public.admin_ai_features();
    IF jsonb_typeof(v_all) <> 'array' OR jsonb_array_length(v_all) < 1
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_all) e
                   WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(e) k)
                         IS DISTINCT FROM ARRAY['alert_level', 'daily_budget_cents', 'feature', 'month_calls', 'month_spent_microusd', 'month_units', 'monthly_budget_cents', 'off_at', 'off_reason', 'on', 'today_calls', 'today_spent_microusd', 'unit', 'unit_cost_microusd', 'updated_at']) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (b): a row of the reader does not carry exactly its seventeen keys';
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_all) e JOIN public.ai_features f ON f.feature = e ->> 'feature'
                WHERE (e -> 'daily_budget_cents') IS DISTINCT FROM coalesce(to_jsonb(f.daily_budget_cents), 'null'::jsonb)
                   OR (e ->> 'today_spent_microusd')::bigint IS DISTINCT FROM coalesce((SELECT s.cost_microusd FROM public.ai_spend_days s
                                                                                         WHERE s.feature = f.feature AND s.day = v_today), 0)) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (b): a new key is not the table''s value';
    END IF;
    PERFORM pg_temp.b3_service();
    UPDATE public.ai_features SET daily_budget_cents = 321 WHERE feature = 'screening_second';
    INSERT INTO public.ai_spend_days (feature, day, calls, cost_microusd) VALUES ('screening_second', v_today, 7, 654321)
    ON CONFLICT (feature, day) DO UPDATE SET calls = 7, cost_microusd = 654321;
    PERFORM pg_temp.b3_as(v_u_v);
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_ai_features()) e WHERE e ->> 'feature' = 'screening_second';
    IF (v_row ->> 'daily_budget_cents')::integer IS DISTINCT FROM 321 OR (v_row ->> 'today_spent_microusd')::bigint IS DISTINCT FROM 654321
       OR (v_row ->> 'today_calls')::integer IS DISTINCT FROM 7 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (b): the planted day budget and spend are not answered as planted: %', v_row;
    END IF;
    PERFORM pg_temp.b3_service();
    UPDATE public.ai_features SET daily_budget_cents = NULL WHERE feature = 'screening_second';
    PERFORM pg_temp.b3_as(v_u_v);
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_ai_features()) e WHERE e ->> 'feature' = 'screening_second';
    IF jsonb_typeof(v_row -> 'daily_budget_cents') <> 'null' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (b): a feature with no day budget is not answered null: %', v_row;
    END IF;

    -- (c) the door
    PERFORM pg_temp.b3_as(v_u_n);
    v_snap := pg_temp.b3_snap();
    IF pg_temp.b3_code(pg_temp.b3_call(format('public.admin_set_ai_day_budget(%L, 100)', v_f))) NOT LIKE '%permissionDenied%'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): a person without services:manage set a day budget, or wrote a row';
    END IF;
    PERFORM pg_temp.b3_as(v_u_s, gen_random_uuid());
    IF pg_temp.b3_code(pg_temp.b3_call(format('public.admin_set_ai_day_budget(%L, 100)', v_f))) IS DISTINCT FROM 'P0009'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): a session without the second factor was not asked for it, or wrote a row';
    END IF;
    PERFORM pg_temp.b3_as(v_u_s);
    v_row := NULL;
    FOR v_got IN SELECT pg_temp.b3_code(pg_temp.b3_call(s)) FROM unnest(ARRAY[
        format('public.admin_set_ai_day_budget(%L, -1)', v_f),
        format('public.admin_set_ai_day_budget(%L, 100000001)', v_f),
        'public.admin_set_ai_day_budget(''e2e-mig-s2b39-nobody'', 100)',
        'public.admin_set_ai_day_budget(NULL, 100)']) s LOOP
      v_row := coalesce(v_row, '[]'::jsonb) || to_jsonb(v_got);
    END LOOP;
    IF (SELECT array_agg(x ORDER BY o) FROM jsonb_array_elements_text(v_row) WITH ORDINALITY AS t(x, o)) IS DISTINCT FROM ARRAY[
         'badValue:dayBudget', 'badValue:dayBudget', 'unknownFeature', 'unknownFeature'] THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): the refusals answered %', v_row;
    END IF;
    IF v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): a refused day budget wrote a row';
    END IF;
    -- set: the one column and the stamp move, with the audit row
    PERFORM pg_temp.b3_service();
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = v_f;
    PERFORM pg_temp.b3_as(v_u_s);
    SELECT to_jsonb(f) - 'daily_budget_cents' - 'updated_at' - 'updated_by' INTO v_before FROM public.ai_features f WHERE f.feature = v_f;
    v_json := public.admin_set_ai_day_budget(v_f, 250);
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = v_f AND f.daily_budget_cents = 250 AND f.updated_by = v_u_s
                         AND to_jsonb(f) - 'daily_budget_cents' - 'updated_at' - 'updated_by' = v_before)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'ai.day_budget_set' AND a.entity_id = v_f AND a.actor_id = v_u_s
              AND a.meta ->> 'feature' = v_f AND jsonb_typeof(a.meta -> 'before') = 'null' AND (a.meta ->> 'after')::integer = 250) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): the day budget was not set as declared: %', v_json;
    END IF;
    -- the gate: a day spent below the budget holds nothing; at the budget it holds the feature with the reason budget
    PERFORM pg_temp.b3_service();
    INSERT INTO public.ai_spend_days (feature, day, calls, cost_microusd) VALUES (v_f, v_today, 1, 2499999);
    IF (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): a day spent one microdollar below its budget holds the feature';
    END IF;
    UPDATE public.ai_spend_days SET cost_microusd = 2500000 WHERE feature = v_f AND day = v_today;
    v_got := public.ai_feature_gate(v_f) ->> 'off_reason';
    IF (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'false' OR v_got IS DISTINCT FROM 'budget' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): a day spent at its budget does not hold the feature';
    END IF;
    -- cleared: the gate holds nothing, the audit row says from 250 to nothing
    PERFORM pg_temp.b3_as(v_u_s);
    v_json := public.admin_set_ai_day_budget(v_f, NULL);
    PERFORM pg_temp.b3_service();
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = v_f AND f.daily_budget_cents IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'ai.day_budget_set' AND a.entity_id = v_f
                         AND (a.meta ->> 'before')::integer = 250 AND jsonb_typeof(a.meta -> 'after') = 'null')
       OR (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): the cleared day budget still holds the feature, or was not audited: %', v_json;
    END IF;
    -- the two edges: zero holds a feature that has spent anything; the largest value holds nothing a day can spend
    PERFORM pg_temp.b3_as(v_u_s);
    v_json := public.admin_set_ai_day_budget(v_f, 0);
    PERFORM pg_temp.b3_service();
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (public.ai_feature_gate(v_f) ->> 'off_reason') IS DISTINCT FROM 'budget' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): a day budget of zero does not hold the feature: %', v_json;
    END IF;
    PERFORM pg_temp.b3_as(v_u_s);
    v_json := public.admin_set_ai_day_budget(v_f, 100000000);
    PERFORM pg_temp.b3_service();
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'ai.day_budget_set' AND a.entity_id = v_f) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof (c): the largest day budget was not set as declared: %', v_json;
    END IF;

    RAISE EXCEPTION 'stage2-b3-file-9-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-9-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b39-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_u_v, v_u_s, v_u_n) OR email LIKE 'e2e-mig-s2b39-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b39-%')
     OR EXISTS (SELECT 1 FROM public.ai_features WHERE feature LIKE 'e2e-mig-s2b39-%')
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'ai.day_budget_set' AND entity_id LIKE 'e2e-mig-s2b39-%')
     OR v_keep IS DISTINCT FROM (SELECT md5(coalesce((SELECT to_jsonb(f)::text FROM public.ai_features f WHERE f.feature = 'screening_second'), '') || '|' || coalesce((SELECT string_agg(to_jsonb(s)::text, ',' ORDER BY s.day) FROM public.ai_spend_days s WHERE s.feature = 'screening_second'), '')))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 9 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100800') ON CONFLICT DO NOTHING;
