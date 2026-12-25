-- e2e-areas: admin-translations
-- Cursor stage 2 scr, file 5 of 5 — A FIRST SAVE HAS ITS HISTORY (brief docs/governance/briefs/cursor-stage2-scr.md, contract T1;
-- INC-1954). admin_save_translation_core and admin_machine_translation_core are redeclared WHOLE from their last declarations
-- (20261114113500; live md5 checked) with ONE change each: the revision is also written when no row stood, with prev_value null,
-- prev_status untranslated and prev_machine false, so ui_text_written knows a person wrote the text and an import of it can be
-- undone. The condition for a row that stood, the headers, the grants and every other line are unchanged.
-- Chained after file 4 (the mark 20261225050300); its own mark is the last line. Proofs on a scratch language and keys, under a
-- sentinel rollback; admin_sync_ui_keys is never run.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050300') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 5: the mark 20261225050300 (file 4) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050400') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 5: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_save_translation_core(text,text,text)'::regprocedure)
       IS DISTINCT FROM 'aedffc40aed2e0f07ffae8b4c65a13a6'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_machine_translation_core(text,text,text)'::regprocedure)
       IS DISTINCT FROM '81e2d89b7b89c8746aa1d22a04bb53e7' THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 5: a live translation core is not the body this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. admin_save_translation_core
CREATE OR REPLACE FUNCTION public.admin_save_translation_core(p_key text, p_lang text, p_value text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_base    text;
  v_src     text;
  v_want    text[];
  v_got     text[];
  v_flag    boolean := false;
  v_note    text := NULL;
  v_prev    public.ui_translations%ROWTYPE;
  v_had     boolean := false;
BEGIN
  IF NOT public.has_permission(auth.uid(), 'translations', 'update') THEN
    PERFORM public.door_refuse('permissionDenied');
  END IF;
  PERFORM public.require_step_up_if_needed('translations', 'update');
  IF NOT public.translation_scope_ok(p_lang) THEN
    PERFORM public.door_refuse('permissionDenied', 'language');
  END IF;

  SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;
  IF p_lang = v_base THEN
    PERFORM public.door_refuse('baseLocked');
  END IF;

  SELECT t.value INTO v_src
    FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = v_base;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownKey');
  END IF;

  v_want := public.translation_placeholders(v_src);
  v_got  := public.translation_placeholders(p_value);
  IF v_want IS DISTINCT FROM v_got THEN
    v_flag := true;
    v_note := 'placeholder mismatch: expected {' ||
              array_to_string(v_want, '}, {') || '}';
  END IF;

  SELECT * INTO v_prev FROM public.ui_translations
   WHERE key = p_key AND lang_code = p_lang;
  v_had := FOUND;

  -- U4c revision capture: a prior VALUE, or a status that this write changes.
  IF NOT v_had OR v_prev.value IS NOT NULL OR v_prev.status IS DISTINCT FROM 'edited' THEN
    INSERT INTO public.ui_translation_revisions
      (key, lang_code, prev_value, prev_status, prev_machine, action, changed_by)
    VALUES (p_key, p_lang, v_prev.value, COALESCE(v_prev.status, 'untranslated'),
            COALESCE(v_prev.machine, false), 'save', auth.uid());
  END IF;

  INSERT INTO public.ui_translations (key, lang_code, value, status, machine,
                                      flagged, flag_note, updated_by, updated_at)
  VALUES (p_key, p_lang, p_value, 'edited', false, v_flag, v_note, auth.uid(), now())
  ON CONFLICT (key, lang_code) DO UPDATE
    SET value = EXCLUDED.value, status = 'edited', machine = false,
        flagged = EXCLUDED.flagged, flag_note = EXCLUDED.flag_note,
        updated_by = auth.uid(), updated_at = now();

  PERFORM public.log_audit('translation.save', 'ui_translations', p_key,
    jsonb_build_object('key', p_key, 'lang', p_lang, 'action', 'save',
                       'machine', false, 'flagged', v_flag,
                       'old_value', left(COALESCE(v_prev.value, ''), 200),
                       'new_value', left(COALESCE(p_value, ''), 200)));
END $function$;
REVOKE ALL ON FUNCTION public.admin_save_translation_core(text, text, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------ 2. admin_machine_translation_core
CREATE OR REPLACE FUNCTION public.admin_machine_translation_core(p_key text, p_lang text, p_value text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_base text; v_src text; v_want text[]; v_got text[];
  v_flag boolean := false; v_note text := NULL;
  v_prev public.ui_translations%ROWTYPE;
  v_had  boolean := false;
BEGIN
  IF NOT public.has_permission(auth.uid(), 'translations', 'machine') THEN
    PERFORM public.door_refuse('permissionDenied');
  END IF;
  PERFORM public.require_step_up_if_needed('translations', 'machine');
  IF NOT public.translation_scope_ok(p_lang) THEN
    PERFORM public.door_refuse('permissionDenied', 'language');
  END IF;

  SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;
  IF p_lang = v_base THEN
    PERFORM public.door_refuse('baseLocked');
  END IF;

  SELECT t.value INTO v_src
    FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = v_base;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownKey'); END IF;

  v_want := public.translation_placeholders(v_src);
  v_got  := public.translation_placeholders(p_value);
  IF v_want IS DISTINCT FROM v_got THEN
    v_flag := true;
    v_note := 'placeholder mismatch: expected {' || array_to_string(v_want, '}, {') || '}';
  END IF;

  SELECT * INTO v_prev FROM public.ui_translations
   WHERE key = p_key AND lang_code = p_lang;
  v_had := FOUND;

  IF NOT v_had OR v_prev.value IS NOT NULL OR v_prev.status IS DISTINCT FROM 'machine' THEN
    INSERT INTO public.ui_translation_revisions
      (key, lang_code, prev_value, prev_status, prev_machine, action, changed_by)
    VALUES (p_key, p_lang, v_prev.value, COALESCE(v_prev.status, 'untranslated'),
            COALESCE(v_prev.machine, false), 'machine', auth.uid());
  END IF;

  INSERT INTO public.ui_translations (key, lang_code, value, status, machine,
                                      flagged, flag_note, updated_by, updated_at)
  VALUES (p_key, p_lang, p_value, 'machine', true, v_flag, v_note, auth.uid(), now())
  ON CONFLICT (key, lang_code) DO UPDATE
    SET value = EXCLUDED.value, status = 'machine', machine = true,
        flagged = EXCLUDED.flagged, flag_note = EXCLUDED.flag_note,
        updated_by = auth.uid(), updated_at = now();

  PERFORM public.log_audit('translation.machine', 'ui_translations', p_key,
    jsonb_build_object('key', p_key, 'lang', p_lang, 'action', 'machine',
                       'machine', true, 'flagged', v_flag,
                       'old_value', left(COALESCE(v_prev.value, ''), 200),
                       'new_value', left(COALESCE(p_value, ''), 200)));
END $function$;
REVOKE ALL ON FUNCTION public.admin_machine_translation_core(text, text, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------ PROOFS (a scratch language and keys, rolled back by the sentinel)
--   (a) the cores' headers and grants.
--   (b) a first save and a first machine translation each leave one revision from untranslated, and the text stays a person's before
--       and after approval; a save over a standing row captures that row; a first import undone leaves an empty untranslated text
--       and answers one restored.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_lang   text;
  v_k1     text;
  v_k2     text;
  v_k3     text;
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_fn     text;
  v_answer jsonb;
  v_batch  uuid;
  v_n      integer;
BEGIN
  v_tag := 'e2e-mig-scrf5-' || substr(v_hex, 1, 10);
  v_lang := 'q' || substr(translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr'), 1, 7);
  v_k1 := v_tag || '.save';
  v_k2 := v_tag || '.machine';
  v_k3 := v_tag || '.import';
  FOREACH v_fn IN ARRAY ARRAY['public.admin_save_translation_core(text,text,text)',
                              'public.admin_machine_translation_core(text,text,text)'] LOOP
    IF (SELECT p.prosecdef OR p.provolatile <> 'v' OR p.proconfig::text <> '{search_path=public}' OR p.prorettype <> 'void'::regtype
          FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.languages WHERE code = v_lang) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof: the scratch language already exists';
    END IF;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public, sort)
    VALUES (v_lang, v_tag, v_tag, true, false, 9001);
    INSERT INTO public.ui_translations (key, lang_code, value, status)
    VALUES (v_k1, public.language_code('base'), 'Hello {name}', 'approved'),
           (v_k2, public.language_code('base'), 'Bye {name}', 'approved'),
           (v_k3, public.language_code('base'), 'Three', 'approved');
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action IN ('view', 'update', 'machine', 'approve', 'manage');
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 5 THEN RAISE EXCEPTION 'cursor-stage2-scr file 5 proof: a translations permission is not declared'; END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_staff, a, 1000 FROM unnest(ARRAY['staff_translation', 'staff_machine_translation', 'import_commit', 'import_undo']) a;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    -- (b) a first save: one revision from untranslated; a person's before and after approval
    v_answer := public.admin_save_translation(v_k1, v_lang, 'Hallo {name}');
    IF v_answer ->> 'ok' <> 'true'
       OR (SELECT count(*) FROM public.ui_translation_revisions WHERE key = v_k1 AND lang_code = v_lang) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.ui_translation_revisions WHERE key = v_k1 AND lang_code = v_lang AND action = 'save'
                        AND prev_value IS NULL AND prev_status = 'untranslated' AND NOT prev_machine)
       OR NOT public.ui_text_written(v_k1, v_lang) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (b): a first save left no history (%)', v_answer;
    END IF;
    v_answer := public.admin_set_translation_status(v_k1, v_lang, 'approve');
    IF v_answer ->> 'ok' <> 'true' OR NOT public.ui_text_written(v_k1, v_lang) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (b): the approved first save is not a person''s (%)', v_answer;
    END IF;
    -- (b) a save over a standing row captures that row
    v_answer := public.admin_save_translation(v_k1, v_lang, 'Servus {name}');
    IF (SELECT count(*) FROM public.ui_translation_revisions WHERE key = v_k1 AND lang_code = v_lang) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.ui_translation_revisions WHERE key = v_k1 AND lang_code = v_lang AND action = 'save'
                        AND prev_value = 'Hallo {name}' AND prev_status = 'approved') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (b): a save over a standing row differs (%)', v_answer;
    END IF;
    -- (b) a first machine translation
    v_answer := public.admin_machine_translation(v_k2, v_lang, 'Tschuss {name}');
    IF v_answer ->> 'ok' <> 'true'
       OR (SELECT count(*) FROM public.ui_translation_revisions WHERE key = v_k2 AND lang_code = v_lang) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.ui_translation_revisions WHERE key = v_k2 AND lang_code = v_lang AND action = 'machine'
                        AND prev_value IS NULL AND prev_status = 'untranslated' AND NOT prev_machine) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (b): a first machine translation left no history (%)', v_answer;
    END IF;
    -- (b) a first import, undone: an empty untranslated text, one restored
    v_answer := public.admin_import_translations(v_lang, jsonb_build_array(jsonb_build_object('key', v_k3, 'value', 'Drei')));
    v_batch := (v_answer ->> 'batch_id')::uuid;
    IF v_answer ->> 'imported' <> '1' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (b): the first import answered %', v_answer;
    END IF;
    v_answer := public.admin_undo_import(v_batch);
    IF v_answer IS DISTINCT FROM jsonb_build_object('restored', 1, 'conflicted', 0)
       OR NOT EXISTS (SELECT 1 FROM public.ui_translations WHERE key = v_k3 AND lang_code = v_lang
                        AND value IS NULL AND status = 'untranslated') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 5 proof (b): the undo of a first import answered %', v_answer;
    END IF;

    RAISE EXCEPTION 'cursor-stage2-scr-f5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage2-scr-f5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261225050400') ON CONFLICT DO NOTHING;
