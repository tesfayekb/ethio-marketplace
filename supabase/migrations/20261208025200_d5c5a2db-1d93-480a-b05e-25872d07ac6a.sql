-- Cursor stage 2, pull request B, part 2 (second half, second task), file 3 of 4 — THE AI CALL LOG'S WORD FOR A PROVIDER'S BLOCK (brief
-- docs/governance/briefs/cursor-stage2-b4.md, Part E, INC-1477 / the work pack's law 13).
--   The log's check on `outcome` takes a new word, `providerBlocked`, and the staff reader's filter takes it. Nothing else of either moves.
--   1. public.ai_calls' check on `outcome` is replaced in place under its own name, which a DO block reads from the catalog's columns (the one
--      check of the table whose key is the column `outcome` alone): dropped, added again with the eight words, added NOT VALID and then validated, so
--      no row is rewritten and no row changes. A row logged before this file keeps its word: the log does not hold which of its `unusableAnswer`
--      rows were blocks, so there is no backfill.
--   2. admin_list_ai_calls(text, text, timestamp with time zone, uuid, integer) is redeclared whole (CREATE OR REPLACE, the same signature, flags and
--      grants), byte for byte the live body (md5 dd2ed5cc4271ef93395cbe7818f50ba0; the redeclared body's is dc1fd247ff3d2c77c2a5e8343570417e, checked in the proof) but
--      for one word in the filter's list: p_outcome may be `providerBlocked`.
--   ai_record_call validates nothing beyond the table's check: its body is not touched. The gateway logs a block as `providerBlocked` in the app
--   change that follows this file's apply.
-- Chained after the apply's file of this task; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback (the scratch
-- feature is `e2e-mig-…`; no real feature row is read). Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-services

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208050100') THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3: the previous mark 20261208050100 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure)
     IS DISTINCT FROM 'dd2ed5cc4271ef93395cbe7818f50ba0' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3: the live admin_list_ai_calls body is not the one this file redeclares';
  END IF;
  IF (SELECT count(*) FROM pg_constraint c
       WHERE c.conrelid = 'public.ai_calls'::regclass AND c.contype = 'c'
         AND c.conkey = (SELECT ARRAY[a.attnum] FROM pg_attribute a
                          WHERE a.attrelid = 'public.ai_calls'::regclass AND a.attname = 'outcome')) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3: the log does not hold exactly one check on its outcome';
  END IF;
  IF to_regprocedure('public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3: the log''s writer is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the check, replaced in place under its own name
DO $swap$
DECLARE
  v_name text;
BEGIN
  SELECT c.conname INTO v_name FROM pg_constraint c
   WHERE c.conrelid = 'public.ai_calls'::regclass AND c.contype = 'c'
     AND c.conkey = (SELECT ARRAY[a.attnum] FROM pg_attribute a
                      WHERE a.attrelid = 'public.ai_calls'::regclass AND a.attname = 'outcome');
  IF v_name IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3: the log''s check on its outcome was not found';
  END IF;
  EXECUTE format('ALTER TABLE public.ai_calls DROP CONSTRAINT %I', v_name);
  EXECUTE format(
    'ALTER TABLE public.ai_calls ADD CONSTRAINT %I CHECK (outcome IN (''ok'',''featureOff'',''budget'',''unavailable'',''timeout'',''providerError'',''unusableAnswer'',''providerBlocked'')) NOT VALID',
    v_name);
  EXECUTE format('ALTER TABLE public.ai_calls VALIDATE CONSTRAINT %I', v_name);
END $swap$;

-- ------------------------------------------------------------ 2. admin_list_ai_calls (whole from its last declaration)
CREATE OR REPLACE FUNCTION public.admin_list_ai_calls(
  p_feature text DEFAULT NULL, p_outcome text DEFAULT NULL,
  p_before_at timestamptz DEFAULT NULL,p_before_id uuid DEFAULT NULL,
  p_limit integer DEFAULT 50)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $door$
DECLARE v_uid uuid := auth.uid();
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  IF p_limit IS NULL OR p_limit<1 OR p_limit>100 THEN PERFORM public.door_refuse('badValue', 'limit'); END IF;
  IF p_feature IS NOT NULL AND (length(p_feature)<1 OR length(p_feature)>80) THEN PERFORM public.door_refuse('badValue', 'feature'); END IF;
  IF p_outcome IS NOT NULL AND p_outcome NOT IN ('ok','featureOff','budget','unavailable','timeout','providerError','unusableAnswer','providerBlocked') THEN PERFORM public.door_refuse('badValue', 'outcome'); END IF;
  IF (p_before_at IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue', 'cursor'); END IF;
  -- profiles:view is the existing staff users console's permission; no new permission.
  RETURN public.admin_list_ai_calls_core(p_feature,p_outcome,p_before_at,p_before_id,p_limit,true,
    public.has_permission(v_uid,'profiles','view'));
END;
$door$;
REVOKE ALL ON FUNCTION public.admin_list_ai_calls(text, text, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_ai_calls(text, text, timestamp with time zone, uuid, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the reader closed to anon and PUBLIC, open to authenticated, definer, stable, the body as declared; the log's one check names
--       the new word and keeps its name.
--   (b) the log's check: a call logged with `providerBlocked` is kept, `unusableAnswer` is still kept, an unknown word is refused (23514), and every
--       other word of the list is still kept.
--   (c) the staff reader: the word is taken (no refusal), an unknown word is refused badValue:outcome, as is a missing permission; the list's core
--       filters by the word (the door hides an `e2e-` feature, so the filter is read through the core on the scratch rows).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_feature text;
  v_user    uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_role    uuid;
  v_hash    text := repeat('b', 64);
  v_word    text;
  v_id      uuid;
  v_state   text;
  v_text    text;
  v_answer  jsonb;
  v_msg     text;
  v_con     text;
BEGIN
  -- (a) the catalog
  IF has_function_privilege('anon', 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure)) a WHERE a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (a): the grants of admin_list_ai_calls differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
           WHERE p.oid = 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure)
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = 'public.admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer)'::regprocedure)
        IS DISTINCT FROM 'dc1fd247ff3d2c77c2a5e8343570417e' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (a): admin_list_ai_calls is not a stable definer with search_path public, or its body is not the one this file declares';
  END IF;
  SELECT count(*), min(c.conname) INTO v_state, v_con FROM pg_constraint c
   WHERE c.conrelid = 'public.ai_calls'::regclass AND c.contype = 'c'
     AND c.conkey = (SELECT ARRAY[a.attnum] FROM pg_attribute a
                      WHERE a.attrelid = 'public.ai_calls'::regclass AND a.attname = 'outcome');
  IF v_state <> '1' OR v_con IS NULL OR NOT (SELECT c.convalidated FROM pg_constraint c WHERE c.conrelid = 'public.ai_calls'::regclass AND c.conname = v_con) THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (a): the log does not hold exactly one validated check on its outcome';
  END IF;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_feature := 'e2e-mig-s2b43-' || substr(v_hex, 1, 12);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_user, v_feature || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_plain, v_feature || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.ai_features (feature, enabled, unit, unit_cost_microusd) VALUES (v_feature, true, 'call', 0);

    -- (b) the log's check
    FOREACH v_word IN ARRAY ARRAY['providerBlocked', 'unusableAnswer', 'ok', 'featureOff', 'budget', 'unavailable', 'timeout', 'providerError'] LOOP
      v_id := public.ai_record_call(v_feature, 'name_check', 1, 'e2e-model', v_hash, v_word, 1, true);
      IF NOT EXISTS (SELECT 1 FROM public.ai_calls c WHERE c.id = v_id AND c.outcome = v_word) THEN
        RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (b): the word % was not kept', v_word;
      END IF;
    END LOOP;
    v_state := NULL;
    BEGIN
      PERFORM public.ai_record_call(v_feature, 'name_check', 1, 'e2e-model', v_hash, 'providerBlock', 1, true);
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE;
    END;
    IF v_state IS DISTINCT FROM '23514' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (b): an unknown word was not refused by the check (%)', v_state;
    END IF;
    IF (SELECT count(*) FROM public.ai_calls c WHERE c.feature = v_feature) <> 8 THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (b): the log holds a row of the refused word, or lost one';
    END IF;

    -- (c) the staff reader
    INSERT INTO public.roles (name, description) VALUES (v_feature || '-staff', v_feature) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE (r.name, p.action) IN (('services', 'view'));
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (c): the permission services:view is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_user, v_role, 'global');
    -- the staff holder has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_user, v_feature, 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_user, v_user, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_user, now(), now(), 'totp');
    -- the staff holder: the word is taken, an unknown word is refused
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                              'session_id', v_user::text)::text, true);
    v_state := NULL;
    BEGIN
      v_answer := public.admin_list_ai_calls(NULL, 'providerBlocked');
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
    END;
    IF v_state IS NOT NULL OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_answer) k) IS DISTINCT FROM ARRAY['next', 'rows'] THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (c): the reader refused the word providerBlocked or answered another shape: % %', v_state, v_text;
    END IF;
    v_state := NULL;
    v_text := NULL;
    BEGIN
      v_answer := public.admin_list_ai_calls(NULL, 'providerBlock');
      v_text := v_answer ->> 'message';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
    END;
    -- a door's refusal is raised as the envelope's JSON text: read its message
    IF left(v_text, 1) = '{' THEN v_text := (v_text::jsonb) ->> 'message'; END IF;
    IF v_text IS DISTINCT FROM 'badValue:outcome' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (c): an unknown word answered % (%)', v_text, v_state;
    END IF;
    -- a signed-in caller without the permission is refused as it was
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_plain::text, 'role', 'authenticated')::text, true);
    v_text := NULL;
    BEGIN
      v_answer := public.admin_list_ai_calls(NULL, 'providerBlocked');
      v_text := v_answer ->> 'message';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
    END;
    IF left(v_text, 1) = '{' THEN v_text := (v_text::jsonb) ->> 'message'; END IF;
    IF v_text IS DISTINCT FROM 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (c): a caller without services:view answered %', v_text;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- the list's core filters by the word on the scratch rows: one blocked row, one unusable row
    v_answer := public.admin_list_ai_calls_core(v_feature, 'providerBlocked', NULL, NULL, 10, false, false);
    IF jsonb_array_length(v_answer -> 'rows') <> 1 OR (v_answer -> 'rows' -> 0 ->> 'outcome') IS DISTINCT FROM 'providerBlocked' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (c): the filter by providerBlocked did not answer the one blocked row: %', v_answer;
    END IF;
    v_answer := public.admin_list_ai_calls_core(v_feature, 'unusableAnswer', NULL, NULL, 10, false, false);
    IF jsonb_array_length(v_answer -> 'rows') <> 1 OR (v_answer -> 'rows' -> 0 ->> 'outcome') IS DISTINCT FROM 'unusableAnswer' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof (c): the filter by unusableAnswer did not answer the one unusable row: %', v_answer;
    END IF;

    RAISE EXCEPTION 'stage2-b4-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b4-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.ai_calls WHERE feature LIKE 'e2e-mig-s2b43-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_user, v_plain) OR email LIKE 'e2e-mig-s2b43-%') THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208050200') ON CONFLICT DO NOTHING;
