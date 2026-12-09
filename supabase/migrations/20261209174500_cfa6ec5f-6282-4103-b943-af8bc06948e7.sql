-- e2e-areas: admin-translations
-- Cursor stage 2, pull request B, part 2, task B6, file 6 of 6 — THE MACHINE-TRANSLATION DOOR ANSWERS THE FLAG OF THE ROW IT WROTE (brief
-- docs/governance/briefs/cursor-stage2-b6.md, Part B; INC-1561, DEC-610).
--   admin_machine_translation(text, text, text) is redeclared whole (CREATE OR REPLACE, the same signature, return type, flags, comment and grants),
--   byte for byte the live body (md5 f4d4637aac17e1c5bac162fe8723c077, F1-3, 20261114113500 :218) but for the named change and nothing else, the new
--   body's md5 being 9bf4bb40691a77a149306919afede5ca:
--   1. the answer `{ok: true}` becomes `{ok: true, flagged: <the row's flagged>}`: the flag of the ui_translations row this call wrote, read by key and
--      language in the same call after the core (the core has set it: a placeholder mismatch with the base text flags the row). The answer gains one
--      new key and no code; every refusal is the shell's as before (door_refused, no flagged key, nothing written).
--   The route that presses the door (src/routes/api/translate.ts) then counts `flagged` from its own writes' answers and no longer reads the list back
--   through admin_list_translations, a door its permission (translations:machine) does not cover (INC-1561); that is the app side, after this stop.
--   The proof shows the difference is exactly that change: the new body with it put back has the md5 of the body it replaces.
-- No door, permission, grant or manifest line changes: the manifest line of the door (scripts/doors/manifest.txt :90) holds its structure and its codes
-- (baseLocked, permissionDenied, unknownKey), which stand.
-- K4: the proof's scratch language code is the proof's own random one, the base language is read through language_code('base'). Chained after file 5 of
-- this task (the mark 20261209190400); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190400') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6: the mark 20261209190400 (cursor-stage2-b6, file 5) must be applied first';
  END IF;
  IF to_regprocedure('public.admin_machine_translation(text,text,text)') IS NULL OR to_regprocedure('public.admin_machine_translation_core(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6: the machine-translation door and its core must exist';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_machine_translation(text,text,text)'::regprocedure)
     IS DISTINCT FROM 'f4d4637aac17e1c5bac162fe8723c077' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6: the live body of public.admin_machine_translation is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.admin_machine_translation(p_key text, p_lang text, p_value text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff', 'translations', 'machine', 'staff_machine_translation', NULL, 'global');
  PERFORM public.admin_machine_translation_core(p_key, p_lang, p_value);
  RETURN jsonb_build_object('ok', true, 'flagged', (SELECT t.flagged FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = p_lang));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_machine_translation', 'staff_machine_translation', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_machine_translation(text, text, text) IS
  'F1-3 on the door shell (DEC-333), B6: stores one machine translation of an interface text behind door_context(staff, translations:machine, staff_machine_translation, global); the core refuses permissionDenied[:language] / baseLocked / unknownKey; audits translation.machine; answers {ok:true, flagged} — the flag of the row it wrote.';
REVOKE ALL ON FUNCTION public.admin_machine_translation(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_machine_translation(text, text, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_machine_translation(text, text, text) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_machine_translation(text,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '9bf4bb40691a77a149306919afede5ca' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  RETURN jsonb_build_object(''ok'', true, ''flagged'', (SELECT t.flagged FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = p_lang));', ''))) <> 1 * length('  RETURN jsonb_build_object(''ok'', true, ''flagged'', (SELECT t.flagged FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = p_lang));') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  RETURN jsonb_build_object(''ok'', true, ''flagged'', (SELECT t.flagged FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = p_lang));', '  RETURN jsonb_build_object(''ok'', true);');
  IF md5(v_src) IS DISTINCT FROM 'f4d4637aac17e1c5bac162fe8723c077' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6 post: the body differs from the old one by more than the named change';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the signature stands, returns jsonb, definer, volatile, the search path pinned; closed to anon and PUBLIC, open to authenticated and
--       the service role (as it was); its body the one declared.
--   (b) as a scratch staff holder of translations:machine (a session with the second factor): a write whose text keeps the base text's placeholders
--       answers {ok, flagged: false} and the row reads flagged false; a write that drops one answers flagged true and the row reads flagged true with
--       its note; a clean write after it answers flagged false (the row's flag after this call, never the earlier one); the answer holds exactly the
--       keys flagged and ok; the translation.machine audit row of each write is still written once.
--   (c) the refusals stand, each with no flagged key, no row written and no revision: the base language (baseLocked), a key the base language does not
--       hold (unknownKey), and a caller with no role (permissionDenied).
DO $proof$
DECLARE
  v_tag     text := 'e2e-mig-s2b6f6-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_base    text := public.language_code('base');
  v_staff   uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_sess2   uuid := gen_random_uuid();
  v_role    uuid := gen_random_uuid();
  c_staff   text;
  c_other   text;
  v_answer  jsonb;
  v_msg     text;
  v_row     public.ui_translations%ROWTYPE;
  v_n       bigint;
  v_n2      bigint;
BEGIN
  -- (a) the object
  IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_machine_translation(text,text,text)'::regprocedure
                    AND pg_get_function_result(p.oid) = 'jsonb' AND p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}')
     OR has_function_privilege('anon', 'public.admin_machine_translation(text,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('public', 'public.admin_machine_translation(text,text,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_machine_translation(text,text,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.admin_machine_translation(text,text,text)'::regprocedure, 'EXECUTE')
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.admin_machine_translation(text,text,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '9bf4bb40691a77a149306919afede5ca' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (a): the door''s header, grants or body are not the declared ones';
  END IF;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false);
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_other, v_tag || '-other@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_staff, now(), now(), 'aal2'), (v_sess2, v_other, now(), now(), 'aal1');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    INSERT INTO public.roles (id, name, description) VALUES (v_role, v_tag || '-staff', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action IN ('view', 'update', 'machine', 'approve', 'manage');
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof: a translations permission of the staff role is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT v_staff, d.action, 1000 FROM public.rate_dials d;
    c_staff := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
    c_other := json_build_object('sub', v_other::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_sess2::text)::text;
    -- the base text of each scratch key: one placeholder
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine) VALUES
      (v_tag || '.k.one', v_base, 'Base {who}', 'approved', false),
      (v_tag || '.k.two', v_base, 'Base {who}', 'approved', false),
      (v_tag || '.k.three', v_base, 'Base {who}', 'approved', false);

    -- (b) a clean write, a write that drops the placeholder, a clean write after it
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.one', v_lang, 'Text {who}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.one' AND lang_code = v_lang;
    IF v_answer IS DISTINCT FROM '{"ok": true, "flagged": false}'::jsonb OR v_row.flagged IS DISTINCT FROM false OR v_row.value IS DISTINCT FROM 'Text {who}' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (b): a clean write answered % (the row flagged %)', v_answer, v_row.flagged;
    END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.two', v_lang, 'Text');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.two' AND lang_code = v_lang;
    IF v_answer IS DISTINCT FROM '{"ok": true, "flagged": true}'::jsonb OR v_row.flagged IS DISTINCT FROM true OR v_row.flag_note IS NULL
       OR v_row.flag_note NOT LIKE 'placeholder mismatch%' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (b): a write that drops the placeholder answered % (the row flagged % with note %)', v_answer, v_row.flagged, v_row.flag_note;
    END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.two', v_lang, 'Text again {who}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.two' AND lang_code = v_lang;
    IF v_answer IS DISTINCT FROM '{"ok": true, "flagged": false}'::jsonb OR v_row.flagged IS DISTINCT FROM false OR v_row.flag_note IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (b): a clean write after a flagged one answered % (the row flagged %)', v_answer, v_row.flagged;
    END IF;
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_answer) k) IS DISTINCT FROM ARRAY['flagged', 'ok'] THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (b): the answer does not hold exactly the keys flagged and ok: %', v_answer;
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.machine' AND a.entity_id = v_tag || '.k.one') <> 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.machine' AND a.entity_id = v_tag || '.k.two') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (b): a write''s audit row is not written once per write';
    END IF;

    -- (c) the refusals: no flagged key, nothing written, no revision
    SELECT count(*) INTO v_n FROM public.ui_translations WHERE key LIKE v_tag || '.k.%';
    SELECT count(*) INTO v_n2 FROM public.ui_translation_revisions WHERE key LIKE v_tag || '.k.%';
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.three', v_base, 'Text {who}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'false' OR v_answer ->> 'message' IS DISTINCT FROM 'baseLocked' OR v_answer ? 'flagged' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (c): a write to the base language answered %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.none', v_lang, 'Text {who}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'false' OR v_answer ->> 'message' IS DISTINCT FROM 'unknownKey' OR v_answer ? 'flagged' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (c): a write to a key the base language does not hold answered %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_other, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.three', v_lang, 'Text {who}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'false' OR v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' OR v_answer ? 'flagged' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (c): a caller with no role answered %', v_answer;
    END IF;
    IF (SELECT count(*) FROM public.ui_translations WHERE key LIKE v_tag || '.k.%') <> v_n
       OR (SELECT count(*) FROM public.ui_translation_revisions WHERE key LIKE v_tag || '.k.%') <> v_n2
       OR EXISTS (SELECT 1 FROM public.ui_translations WHERE key = v_tag || '.k.three' AND lang_code = v_lang)
       OR EXISTS (SELECT 1 FROM public.ui_translations WHERE key = v_tag || '.k.none') THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof (c): a refused write left a row or a revision';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b6-file-6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b6-file-6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.languages WHERE code = v_lang)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_staff, v_other) OR email LIKE 'e2e-mig-s2b6f6-%')
     OR EXISTS (SELECT 1 FROM public.ui_translations WHERE key LIKE 'e2e-mig-s2b6f6-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE id = v_role) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 6 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209190500') ON CONFLICT DO NOTHING;
