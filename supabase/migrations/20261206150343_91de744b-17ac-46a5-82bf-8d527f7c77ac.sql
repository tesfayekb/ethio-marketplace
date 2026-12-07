-- Cursor stage 2, pull request B, part 2, file 3 of 6 — THE POLICY DOOR READS THE PIN, NOT THE NAME (brief docs/governance/briefs/cursor-stage2-b2.md,
-- Part A, INC-1490, DEC-578).
--   admin_set_screening_policy(code, kind, country, active, reason) is redeclared WHOLE with the same signature, the same codes and the same
--   answers. One thing changes: its pre-check for provider_block reads the rows pin instead of the name, so a change that would move ANY
--   pinned row off severe, retire it or give it a market is refused before any write with the code the door answers today,
--   providerBlockIsSevere (a code of its own for a pinned row waits for the screens part). Nothing else in the body moves: the permission,
--   the second factor, the reason, the audit row and the other pre-checks are as they were.
--   No door sets or clears a pin: a pin is data (files 1 and 2), changed only by a migration.
-- Chained after file 2 (the mark 20261206170100); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206170100') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 3: the mark 20261206170100 (file 2 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.admin_set_screening_policy(text,text,character,boolean,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 3: the policy door must exist';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_policy'::regclass AND a.attname = 'pinned' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 3: file 1 must exist';
  END IF;
  -- the live body of the door is the one this file redeclares (carriage returns stripped on both sides, law 13)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_screening_policy(text,text,character,boolean,text)'::regprocedure)
     IS DISTINCT FROM '8c75f31dbe14211ff4f325b7d702ad8f' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 3: the live admin_set_screening_policy body is not the one this file redeclares';
  END IF;
  -- INC-1490s pre-check: the shipped severe codes are pinned, and stand severe, active and for every market
  IF (SELECT count(*) FROM public.screening_policy p WHERE p.pinned AND p.kind = 'severe' AND p.active AND p.country_code IS NULL) <> 5
     OR EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.pinned AND p.code NOT IN ('child_safety', 'intimate_no_consent', 'provider_block', 'trafficking', 'violence_terror')) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 3: the pinned rows are not the shipped severe codes, severe, active and for every market';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.admin_set_screening_policy(p_code text, p_kind text, p_country character, p_active boolean, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_old    public.screening_policy%ROWTYPE;
  v_found  boolean;
BEGIN
  -- Stage 2 (A4), Part B: inserts or changes one policy code (retiring is p_active false). What the policy floor (DEC-455) would raise is
  -- refused here first: provider_block stays a severe, active, every-market code, and an active severe code of every market always remains.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_code IS NULL OR p_code !~ '^[a-z][a-z0-9_]{1,40}$' THEN PERFORM public.door_refuse('badValue', 'code'); END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('severe', 'rule', 'fixable') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_active IS NULL THEN PERFORM public.door_refuse('badValue', 'active'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN
    PERFORM public.door_refuse('unknownMarket');
  END IF;
  SELECT * INTO v_old FROM public.screening_policy p WHERE p.code = p_code FOR UPDATE;
  v_found := FOUND;
  -- a pinned row (a shipped severe code, DEC-578) stays severe, active and for every market: refused before any write
  IF v_found AND v_old.pinned AND (p_kind <> 'severe' OR NOT p_active OR p_country IS NOT NULL) THEN
    PERFORM public.door_refuse('providerBlockIsSevere');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.kind = 'severe' AND p.active AND p.country_code IS NULL AND p.code <> p_code)
     AND NOT (p_kind = 'severe' AND p_active AND p_country IS NULL) THEN
    PERFORM public.door_refuse('severeCodeRequired');
  END IF;
  IF v_found THEN
    UPDATE public.screening_policy p SET kind = p_kind, country_code = p_country, active = p_active WHERE p.code = p_code;
  ELSE
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (p_code, p_kind, p_country, p_active);
  END IF;
  PERFORM public.log_audit('screening.policy_set', 'screening_policy', p_code,
    jsonb_build_object('code', p_code, 'reason', v_reason, 'new', jsonb_build_object('kind', p_kind, 'country', p_country, 'active', p_active))
      || CASE WHEN v_found THEN jsonb_build_object('old', jsonb_build_object('kind', v_old.kind, 'country', v_old.country_code, 'active', v_old.active))
              ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'code', p_code);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_policy', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_screening_policy(text, text, character, boolean, text) IS
  'Cursor stage 2 A4, Part B: inserts or changes one policy code for screening:policy; a change that would move a pinned row off severe, retire it or give it a market is answered providerBlockIsSevere before any write (B2, INC-1490).';
REVOKE ALL ON FUNCTION public.admin_set_screening_policy(text, text, character, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_policy(text, text, character, boolean, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) a pinned scratch row is refused by the door with providerBlockIsSevere, writing nothing and no audit row, for each of the three changes
--       (a kind off severe, a retirement, a market); so is the shipped provider_block (read once, changed in no way).
--   (b) an unpinned severe row is still retired by the door while another stays; a code is inserted and answered as before.
--   (c) the doors grants and flags are as they were, and its body is the one the generator hashed (carriage returns stripped).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_s       uuid := gen_random_uuid();
  v_role_sa uuid;
  v_msg     text;
  v_before  text;
  v_json    jsonb;
  v_case    record;
  v_fn      text := 'public.admin_set_screening_policy(text,text,character,boolean,text)';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s2b23-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the super admin: a verified factor and a session that used it just now (the sessions id is the persons own id)
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    SELECT r.id INTO v_role_sa FROM public.roles r WHERE r.name = 'super_admin';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role_sa, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    -- a pinned scratch row (file 1s CHECK keeps it severe, active and for every market) and an unpinned severe one
    INSERT INTO public.screening_policy (code, kind, refuses, pinned) VALUES ('e2e_mig_pin', 'severe', 'scratch refusal', true);
    INSERT INTO public.screening_policy (code, kind, refuses) VALUES ('e2e_mig_sev', 'severe', 'scratch refusal');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);

    -- (a) every change a pinned row must not take is refused, before any write: the rows and the audit rows are as they were
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'e2e_mig_pin', 'rule', NULL::character(2), true),
      (2, 'e2e_mig_pin', 'fixable', NULL::character(2), true),
      (3, 'e2e_mig_pin', 'severe', NULL::character(2), false),
      (4, 'e2e_mig_pin', 'severe', v_code::character(2), true),
      (5, 'e2e_mig_pin', 'rule', v_code::character(2), false),
      (6, 'provider_block', 'rule', NULL::character(2), true),
      (7, 'provider_block', 'severe', NULL::character(2), false),
      (8, 'child_safety', 'severe', v_code::character(2), true))
      AS t(n, code, kind, country, active)
    LOOP
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY p.code) FROM public.screening_policy p), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_set')::text) INTO v_before;
      v_json := public.admin_set_screening_policy(v_case.code, v_case.kind, v_case.country, v_case.active, 'scratch reason');
      IF (v_json ->> 'ok') IS DISTINCT FROM 'false' OR (v_json ->> 'message') IS DISTINCT FROM 'providerBlockIsSevere' THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (a): case % answered %', v_case.n, v_json;
      END IF;
      IF (SELECT md5(coalesce((SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY p.code) FROM public.screening_policy p), '') || '|'
                     || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_set')::text)) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (a): case % wrote a row or an audit row', v_case.n;
      END IF;
    END LOOP;

    -- (b) an unpinned severe code is retired while the pinned codes stand; a code is inserted and changed as before
    v_json := public.admin_set_screening_policy('e2e_mig_sev', 'severe', NULL, false, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_sev' AND p.active)
       OR (SELECT count(*) FROM public.screening_policy p WHERE p.pinned AND p.active AND p.kind = 'severe') < 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_set' AND a.entity_id = 'e2e_mig_sev'
              AND a.meta -> 'old' ->> 'active' = 'true' AND a.meta -> 'new' ->> 'active' = 'false') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (b): an unpinned severe code was not retired: %', v_json;
    END IF;
    v_json := public.admin_set_screening_policy('e2e_mig_new', 'fixable', v_code, true, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_new' AND p.kind = 'fixable' AND p.country_code = v_code AND p.active AND NOT p.pinned) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (b): a new code was not inserted: %', v_json;
    END IF;
    -- a pinned rows own meaning is not the doors to change, and a no-op write on it stays allowed (it names the same severe, active, global row)
    v_json := public.admin_set_screening_policy('e2e_mig_pin', 'severe', NULL, true, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_pin' AND p.pinned AND p.refuses = 'scratch refusal') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (b): a write that keeps a pinned row as it is was refused or changed its meaning: %', v_json;
    END IF;

    -- (c) the doors grants and flags, and its body
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (c): the grants or flags of the door differ';
    END IF;
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM '31387bd85544baaecbea191b0f5d3989' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof (c): the door''s body is not the one this file declares';
    END IF;

    RAISE EXCEPTION 'stage2-b2-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b2-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b23-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_s)
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR (SELECT count(*) FROM public.screening_policy WHERE pinned) <> 5 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206170200') ON CONFLICT DO NOTHING;
