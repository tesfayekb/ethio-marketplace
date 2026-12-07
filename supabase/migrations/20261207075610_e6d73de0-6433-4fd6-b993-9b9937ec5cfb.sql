-- Cursor stage 2, pull request B, part 2 (second half, first task), file 8 of 9 — THE MEANING'S DOOR AND THE POLICY READER'S NEW KEYS (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Part D; law 20, DEC-587).
--   1. admin_set_screening_meaning(p_code, p_refuses, p_allows, p_reason) (new, VOLATILE definer): the policy door's gate (screening:policy with its
--      second factor, the dial staff_config, global scope), the reason rules (noteRequired, noteTooLong); the row must exist (unknownCode); the two
--      texts are trimmed, each at most 600 characters with no control character (badValue, detail refuses or allows); allows is empty when refuses
--      is (badValue, detail allows). A pinned row's meaning may change (the floor protects its code, kind, market, activity and pin). It writes the
--      two columns and no other, and the audit row screening.policy_meaning (the code, the texts before and after, the reason).
--   2. admin_screening_policy is redeclared whole, byte for byte the live body apart from one line: each row gains refuses, allows and pinned.
-- Born closed: the door revokes PUBLIC and anon, then grants signed-in people and the service role (it gates itself); the reader's grants are
-- restated as they stood. Chained after 20261207100600; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100600') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8: the previous mark 20261207100600 must be applied first';
  END IF;
  IF to_regprocedure('public.admin_set_screening_meaning(text,text,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8: the meaning door already exists';
  END IF;
  IF (SELECT count(*) FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'screening_policy'
         AND c.column_name IN ('refuses', 'allows', 'pinned')) <> 3 THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8: the policy table lacks its meaning columns (cursor-stage2-b2)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_policy()'::regprocedure)
     IS DISTINCT FROM '35a1f84cd5872ba88a25ce714d5b13df' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8: the live admin_screening_policy body is not the one this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the meaning's door
CREATE FUNCTION public.admin_set_screening_meaning(p_code text, p_refuses text, p_allows text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_refuses text := btrim(coalesce(p_refuses, ''));
  v_allows  text := btrim(coalesce(p_allows, ''));
  v_old     public.screening_policy%ROWTYPE;
BEGIN
  -- Stage 2 (B3), Part D: what a code refuses and what stays allowed beside it, edited as data (law 20). The policy door's gate: screening:policy
  -- with its second factor, the dial staff_config, global scope. It changes the two meaning columns and no other: no pin, kind or market moves here.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  SELECT * INTO v_old FROM public.screening_policy p WHERE p.code = p_code FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownCode'); END IF;
  IF char_length(v_refuses) > 600 OR v_refuses ~ '[[:cntrl:]]' THEN PERFORM public.door_refuse('badValue', 'refuses'); END IF;
  IF char_length(v_allows) > 600 OR v_allows ~ '[[:cntrl:]]' OR (v_allows <> '' AND v_refuses = '') THEN PERFORM public.door_refuse('badValue', 'allows'); END IF;
  UPDATE public.screening_policy p SET refuses = v_refuses, allows = v_allows WHERE p.code = p_code;
  PERFORM public.log_audit('screening.policy_meaning', 'screening_policy', p_code,
    jsonb_build_object('code', p_code, 'reason', v_reason,
                       'old', jsonb_build_object('refuses', v_old.refuses, 'allows', v_old.allows),
                       'new', jsonb_build_object('refuses', v_refuses, 'allows', v_allows)));
  RETURN jsonb_build_object('ok', true, 'code', p_code);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_meaning', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_screening_meaning(text, text, text, text) IS
  'Cursor stage 2 B3 (Part D): a person with screening:policy (second factor) sets what a policy code refuses and what stays allowed beside it, with a reason and an audit row; the two columns alone, a pinned row included.';
REVOKE ALL ON FUNCTION public.admin_set_screening_meaning(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_meaning(text, text, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. the policy reader, with the meaning and the pin
CREATE OR REPLACE FUNCTION public.admin_screening_policy()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: every policy code with its kind, its market and whether it is active. B3, Part D: and its meaning (what it refuses, what
  -- stays allowed) and whether it is pinned.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'kind', p.kind, 'country', p.country_code, 'active', p.active,
                                                      'refuses', p.refuses, 'allows', p.allows, 'pinned', p.pinned)
                            ORDER BY p.kind, p.code), '[]'::jsonb)
    INTO v_answer
    FROM public.screening_policy p
   WHERE p.country_code IS NULL OR v_ctx.countries IS NULL OR p.country_code = ANY (v_ctx.countries);
  RETURN v_answer;
END $function$;
REVOKE ALL ON FUNCTION public.admin_screening_policy() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_policy() TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the grants and flags of the door and the reader, their volatility, the reader's body as declared.
--   (b) the reader: every row carries exactly code, kind, country, active, refuses, allows, pinned; a planted rule and a planted pinned row carry
--       their meaning and pin.
--   (c) the door: the refusals (no permission, no second factor, the reason, an unknown code, each text's limits, a control character, an allowance
--       with no refusal) leave every policy row and every audit row as they were; a meaning at the limit is set, trimmed, with the other columns
--       untouched and its audit row; a pinned row's meaning is set and its pin stands; the policy version moves with the meaning; a cleared
--       meaning is set; no other row moves.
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
  v_u_p     uuid := gen_random_uuid();
  v_r_p     uuid;
  v_u_n     uuid := gen_random_uuid();
  v_r_n     uuid;
  v_fns     text[] := ARRAY['public.admin_set_screening_meaning(text,text,text,text)', 'public.admin_screening_policy()'];
  v_fn      text;
  v_got     text;
  v_snap    text;
  v_rest    text;
  v_json    jsonb;
  v_row     jsonb;
  v_v0      text;
  v_v1      text;
  v_v2      text;
  v_all     jsonb;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_set_screening_meaning(text,text,text,text)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_screening_policy()'::regprocedure) <> 's' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (a): a volatility differs';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_policy()'::regprocedure) IS DISTINCT FROM '07edffc6e0e12f41f0580d341bbd07e6' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (a): the reader body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b38-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof: the scratch market has no anchor'; END IF;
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
           (v_u_p, v_tag || '-sp@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_n, v_tag || '-sn@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-p', v_tag) RETURNING id INTO v_r_p;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-n', v_tag) RETURNING id INTO v_r_n;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'screening', 'view'), (v_r_p, 'screening', 'policy'), (v_r_n, 'screening', 'decide')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_r_v, v_r_p, v_r_n)) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_v, v_r_v, 'global'), (v_u_p, v_r_p, 'global'), (v_u_n, v_r_n, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, a, 1000 FROM unnest(ARRAY[v_u_v, v_u_p, v_u_n]) u, unnest(ARRAY['staff_moderation', 'staff_config']) a;
    -- every staff person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_p, v_u_n]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_p, v_u_n]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_p, v_u_n]) u;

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

    -- every policy row and every audit row of the door, one state; and the same without the scratch rule
    CREATE FUNCTION pg_temp.b3_snap() RETURNS text LANGUAGE sql AS $sn$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY p.code) FROM public.screening_policy p), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_meaning')::text)
    $sn$;
    CREATE FUNCTION pg_temp.b3_rest() RETURNS text LANGUAGE sql AS $rs$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY p.code) FROM public.screening_policy p WHERE p.code NOT LIKE 'e2e_mig_s2b38%'), ''))
    $rs$;
    REVOKE ALL ON FUNCTION pg_temp.b3_snap() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_rest() FROM PUBLIC;
    PERFORM pg_temp.b3_service();
    INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES ('e2e_mig_s2b38_rule', 'rule', 'scratch refusal', 'scratch allowance');
    INSERT INTO public.screening_policy (code, kind, refuses, allows, pinned) VALUES ('e2e_mig_s2b38_pin', 'severe', 'scratch pinned refusal', '', true);

    -- (b) the reader
    PERFORM pg_temp.b3_as(v_u_v);
    v_all := public.admin_screening_policy();
    IF jsonb_typeof(v_all) <> 'array' OR jsonb_array_length(v_all) < 2
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_all) e
                   WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(e) k)
                         IS DISTINCT FROM ARRAY['active', 'allows', 'code', 'country', 'kind', 'pinned', 'refuses']) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (b): a row of the reader does not carry exactly the seven keys';
    END IF;
    SELECT e INTO v_row FROM jsonb_array_elements(v_all) e WHERE e ->> 'code' = 'e2e_mig_s2b38_rule';
    IF v_row ->> 'refuses' IS DISTINCT FROM 'scratch refusal' OR v_row ->> 'allows' IS DISTINCT FROM 'scratch allowance'
       OR v_row ->> 'kind' <> 'rule' OR (v_row -> 'pinned') <> 'false'::jsonb OR (v_row -> 'active') <> 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (b): the planted rule is not shown as planted: %', v_row;
    END IF;
    SELECT e INTO v_row FROM jsonb_array_elements(v_all) e WHERE e ->> 'code' = 'e2e_mig_s2b38_pin';
    IF (v_row -> 'pinned') <> 'true'::jsonb OR v_row ->> 'refuses' IS DISTINCT FROM 'scratch pinned refusal' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (b): the planted pinned row is not shown as planted: %', v_row;
    END IF;

    -- (c) the door
    PERFORM pg_temp.b3_as(v_u_n);
    v_snap := pg_temp.b3_snap();
    IF pg_temp.b3_code(pg_temp.b3_call('public.admin_set_screening_meaning(''e2e_mig_s2b38_rule'', ''x'', ''y'', ''scratch reason'')')) NOT LIKE '%permissionDenied%'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): a person without screening:policy set a meaning, or wrote a row';
    END IF;
    PERFORM pg_temp.b3_as(v_u_p, gen_random_uuid());
    IF pg_temp.b3_code(pg_temp.b3_call('public.admin_set_screening_meaning(''e2e_mig_s2b38_rule'', ''x'', ''y'', ''scratch reason'')')) IS DISTINCT FROM 'P0009'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): a session without the second factor was not asked for it, or wrote a row';
    END IF;
    PERFORM pg_temp.b3_as(v_u_p);
    v_row := NULL;
    FOR v_got IN SELECT pg_temp.b3_code(pg_temp.b3_call(s)) FROM unnest(ARRAY[
        'public.admin_set_screening_meaning(''e2e_mig_s2b38_rule'', ''x'', ''y'', NULL)',
        'public.admin_set_screening_meaning(''e2e_mig_s2b38_rule'', ''x'', ''y'', ''   '')',
        format('public.admin_set_screening_meaning(%L, ''x'', ''y'', %L)', 'e2e_mig_s2b38_rule', repeat('x', 501)),
        'public.admin_set_screening_meaning(''e2e_mig_s2b38_nobody'', ''x'', ''y'', ''scratch reason'')',
        'public.admin_set_screening_meaning(NULL, ''x'', ''y'', ''scratch reason'')',
        format('public.admin_set_screening_meaning(%L, %L, ''y'', ''scratch reason'')', 'e2e_mig_s2b38_rule', repeat('x', 601)),
        format('public.admin_set_screening_meaning(%L, %L, ''y'', ''scratch reason'')', 'e2e_mig_s2b38_rule', 'a' || chr(9) || 'b'),
        format('public.admin_set_screening_meaning(%L, ''x'', %L, ''scratch reason'')', 'e2e_mig_s2b38_rule', repeat('y', 601)),
        format('public.admin_set_screening_meaning(%L, ''x'', %L, ''scratch reason'')', 'e2e_mig_s2b38_rule', 'a' || chr(10) || 'b'),
        'public.admin_set_screening_meaning(''e2e_mig_s2b38_rule'', '''', ''y'', ''scratch reason'')',
        'public.admin_set_screening_meaning(''e2e_mig_s2b38_rule'', ''   '', ''y'', ''scratch reason'')']) s LOOP
      v_row := coalesce(v_row, '[]'::jsonb) || to_jsonb(v_got);
    END LOOP;
    IF (SELECT array_agg(x ORDER BY o) FROM jsonb_array_elements_text(v_row) WITH ORDINALITY AS t(x, o)) IS DISTINCT FROM ARRAY[
         'noteRequired', 'noteRequired', 'noteTooLong', 'unknownCode', 'unknownCode', 'badValue:refuses', 'badValue:refuses',
         'badValue:allows', 'badValue:allows', 'badValue:allows', 'badValue:allows'] THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): the refusals answered %', v_row;
    END IF;
    IF v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): a refused meaning wrote a row';
    END IF;
    -- a meaning at the limit, set with its text trimmed; the policy version moves with it
    v_v0 := public.screening_rules_version('code', v_code);
    v_rest := pg_temp.b3_rest();
    v_json := public.admin_set_screening_meaning('e2e_mig_s2b38_rule', '  ' || repeat('x', 600) || '  ', repeat('y', 600), 'scratch reason one');
    v_v1 := public.screening_rules_version('code', v_code);
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_s2b38_rule' AND p.refuses = repeat('x', 600) AND p.allows = repeat('y', 600)
                         AND p.kind = 'rule' AND p.country_code IS NULL AND p.active AND NOT p.pinned)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_meaning' AND a.entity_id = 'e2e_mig_s2b38_rule' AND a.actor_id = v_u_p
              AND a.meta ->> 'reason' = 'scratch reason one' AND a.meta #>> '{old,refuses}' = 'scratch refusal' AND a.meta #>> '{old,allows}' = 'scratch allowance'
              AND a.meta #>> '{new,refuses}' = repeat('x', 600) AND a.meta #>> '{new,allows}' = repeat('y', 600)) <> 1
       OR v_v1 IS NOT DISTINCT FROM v_v0 OR v_rest IS DISTINCT FROM pg_temp.b3_rest() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): the meaning at the limit was not set as declared, or the version did not move, or another row moved: %', v_json;
    END IF;
    -- a pinned row's meaning is set, its pin stands
    v_json := public.admin_set_screening_meaning('e2e_mig_s2b38_pin', 'scratch pinned refusal two', '', 'scratch reason two');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_s2b38_pin' AND p.refuses = 'scratch pinned refusal two' AND p.pinned
                         AND p.kind = 'severe' AND p.active AND p.country_code IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): the pinned row''s meaning was not set with its pin standing: %', v_json;
    END IF;
    -- a cleared meaning: the code is given to no judge; the version moves again
    v_json := public.admin_set_screening_meaning('e2e_mig_s2b38_rule', '', '', 'scratch reason three');
    v_v2 := public.screening_rules_version('code', v_code);
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_s2b38_rule' AND p.refuses = '' AND p.allows = '')
       OR v_v2 IS NOT DISTINCT FROM v_v1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_meaning' AND a.actor_id = v_u_p) <> 3
       OR v_rest IS DISTINCT FROM pg_temp.b3_rest() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof (c): the cleared meaning was not set, the version did not move, or another row moved: %', v_json;
    END IF;

    RAISE EXCEPTION 'stage2-b3-file-8-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-8-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b38-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_u_v, v_u_p, v_u_n) OR email LIKE 'e2e-mig-s2b38-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b38-%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e\_mig\_s2b38%')
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'screening.policy_meaning' AND entity_id LIKE 'e2e\_mig\_s2b38%')
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 8 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100700') ON CONFLICT DO NOTHING;
