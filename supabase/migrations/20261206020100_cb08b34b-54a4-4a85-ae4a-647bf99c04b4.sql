-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 4, file 2 of 5 — THE START OF A LANGUAGE'S TEST (ACT-037; DEC-575, DEC-582; brief
-- docs/governance/briefs/cursor-stage2-t4.md, Part A). One staff door on the door shell, admin_start_translation_test, in the form of
-- admin_set_translation_style (20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql :429): the gate on door_context (staff,
-- translations:manage, the dial import_commit — a run is one act that reads the catalogue and costs many model calls, as the term import of
-- the same family is one act), the language rule (badLanguage; baseLocked for the base language), sampleTooSmall, the audit row and the shell's
-- closing handler. The database draws the sample, the same way every time: the base language's interface texts that are not orphaned and whose
-- value, trimmed, is 1 to 5000 characters long (TRANSLATE_ITEM_MAX, the pipeline's ceiling for one text); a text is WITH A VALUE when it holds a
-- placeholder as the token rule reads one (an opening brace, any characters that are not braces, a closing brace); the first 50 texts with a
-- value and the first 150 without, each group in the order of md5(key) then key; the 200 numbered 1 to 200 in the order of md5(key) then key
-- over both groups together. The door closes every running run of the language as abandoned, writes the run and its 200 items, deletes the
-- language's runs beyond its ten newest, audits translation.test_start and answers ok and the run. One start at a time per language (an
-- advisory lock); the run's start is the clock's own, so two starts of one transaction are ordered. No landed object is redeclared. Proofs on
-- a catalogue of their own: inside the rolled-back block the real base language is parked by ONE statement that sets its is_base false and is
-- never read (DEC-350), and a scratch base language holds exactly the scratch texts each case needs: (a) the catalogue facts, (b) the draw —
-- 200 items, 50 with a value, numbered with no gap, the same keys in the same order a second time, the first of each group in the hash's order
-- from a larger catalogue — (c) the texts never drawn and the two counts' edges, with nothing written when the sample is too small, (d) every
-- refusal with every earlier check cleared (law 14), the exact message and its status, (e) the audit row and the dial counted, (f) the
-- retention of ten runs and the other languages' runs untouched.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206040000') THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 2: the previous file''s mark (20261206040000, cursor-stage2-t4 file 1) must be applied first';
  END IF;
  IF to_regprocedure('public.admin_start_translation_test(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 2: admin_start_translation_test already exists';
  END IF;
  IF to_regclass('public.translation_test_runs') IS NULL OR to_regclass('public.translation_test_items') IS NULL
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_refuse(text,text)') IS NULL
     OR to_regprocedure('public.door_refused(text,text,text)') IS NULL
     OR to_regprocedure('public.log_audit(text,text,text,jsonb)') IS NULL
     OR to_regprocedure('public.translation_kit_language(text,boolean)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 2: the test''s tables, the door shell, log_audit and the language rule must exist';
  END IF;
  IF (SELECT count(*) FROM public.rate_dials WHERE action = 'import_commit') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 2: the dial import_commit must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the start door
CREATE FUNCTION public.admin_start_translation_test(p_lang text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  c_trim   constant text := chr(32) || chr(9) || chr(10) || chr(13);
  v_base   text;
  v_sample jsonb;
  v_run    uuid;
BEGIN
  PERFORM public.door_context('staff', 'translations', 'manage', 'import_commit', NULL, 'global');
  PERFORM public.translation_kit_language(p_lang, false);
  -- one start at a time per language: the closing of the running runs, the draw and the retention are then one act
  PERFORM pg_advisory_xact_lock(hashtextextended('translation_test:' || p_lang, 0));
  SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;

  -- THE SAMPLE: the first 50 texts with a value and the first 150 without, each group in the order of md5(key) then key,
  -- numbered 1 to 200 in that order over both groups together
  SELECT COALESCE(jsonb_agg(jsonb_build_object('n', s.n, 'key', s.key, 'source', s.source, 'with_value', s.with_value) ORDER BY s.n), '[]'::jsonb)
    INTO v_sample
    FROM (SELECT row_number() OVER (ORDER BY md5(g.key), g.key) AS n, g.key, g.source, g.with_value
            FROM (SELECT c.key, c.source, c.with_value
                    FROM (SELECT t.key, t.value AS source, (t.value ~ '\{[^{}]*\}') AS with_value,
                                 row_number() OVER (PARTITION BY (t.value ~ '\{[^{}]*\}') ORDER BY md5(t.key), t.key) AS rank
                            FROM public.ui_translations t
                           WHERE t.lang_code = v_base AND NOT t.orphaned
                             AND char_length(btrim(t.value, c_trim)) BETWEEN 1 AND 5000) c
                   WHERE (c.with_value AND c.rank <= 50) OR (NOT c.with_value AND c.rank <= 150)) g) s;
  IF (SELECT count(*) FROM jsonb_array_elements(v_sample) e WHERE (e ->> 'with_value')::boolean) < 50
     OR (SELECT count(*) FROM jsonb_array_elements(v_sample) e WHERE NOT (e ->> 'with_value')::boolean) < 150 THEN
    PERFORM public.door_refuse('sampleTooSmall');
  END IF;

  -- a run that never reached its end is closed by the next start
  UPDATE public.translation_test_runs
     SET state = 'abandoned', finished_at = clock_timestamp()
   WHERE lang_code = p_lang AND state = 'running';

  INSERT INTO public.translation_test_runs (lang_code, state, started_by, started_at)
  VALUES (p_lang, 'running', auth.uid(), clock_timestamp())
  RETURNING id INTO v_run;
  INSERT INTO public.translation_test_items (run_id, n, key, source, with_value)
  SELECT v_run, (e ->> 'n')::smallint, e ->> 'key', e ->> 'source', (e ->> 'with_value')::boolean
    FROM jsonb_array_elements(v_sample) e;

  -- the language keeps its ten newest runs
  DELETE FROM public.translation_test_runs
   WHERE lang_code = p_lang
     AND id IN (SELECT x.id FROM public.translation_test_runs x WHERE x.lang_code = p_lang
                 ORDER BY x.started_at DESC, x.id DESC OFFSET 10);

  PERFORM public.log_audit('translation.test_start', 'translation_test_runs', v_run::text,
    jsonb_build_object('lang', p_lang, 'run', v_run));
  RETURN jsonb_build_object('ok', true, 'run', v_run);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_start_translation_test', 'import_commit', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_start_translation_test(text) IS
  'Stage 2 (DEC-575, DEC-582): starts a language''s test behind door_context(staff, translations:manage, import_commit, global); the language rule (badLanguage; baseLocked for the base language); sampleTooSmall when the base language holds fewer than 50 live texts with a value or fewer than 150 without (a live text is not orphaned and is 1 to 5000 characters long once trimmed). Draws the same 200 texts every time (the first 50 with a value and 150 without, in the order of md5(key) then key, numbered 1 to 200 in that order over both), closes the language''s running runs as abandoned, writes the run (running, started by the caller) and its 200 items, keeps the language''s ten newest runs, audits translation.test_start and answers {ok, run}.';
REVOKE ALL ON FUNCTION public.admin_start_translation_test(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_start_translation_test(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_start_translation_test(text) TO service_role;

-- ------------------------------------------------------------ 2. PROOFS
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-s2t4b-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || substr(v_lang, 2);
  v_base    text := 'b' || substr(v_lang, 2);
  v_staff   uuid := gen_random_uuid();
  v_view    uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_slow    uuid := gen_random_uuid();
  v_sess_s  uuid := gen_random_uuid();
  v_sess_w  uuid := gen_random_uuid();
  v_role_s  uuid := gen_random_uuid();
  v_role_v  uuid := gen_random_uuid();
  c_staff   text;
  c_view    text;
  c_plain   text;
  c_slow    text;
  c_aal1    text;
  v_answer  jsonb;
  v_run     uuid;
  v_run1    uuid;
  v_msg     text;
  v_state   text;
  v_n       bigint;
  v_n2      bigint;
  v_n3      bigint;
  v_dial    integer;
  v_keys    text[];
  v_want    text[];
  v_variant text;
  v_runs    uuid[];
  v_failed  boolean;
  i         integer;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- (a) the catalogue facts
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_start_translation_test(text)'::regprocedure
                      AND p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
                      AND pg_get_function_result(p.oid) = 'jsonb') THEN
      RAISE EXCEPTION '(a): the header of admin_start_translation_test is not the written one';
    END IF;
    IF has_function_privilege('anon', 'public.admin_start_translation_test(text)'::regprocedure, 'EXECUTE')
       OR has_function_privilege('public', 'public.admin_start_translation_test(text)'::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.admin_start_translation_test(text)'::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.admin_start_translation_test(text)'::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION '(a): the grants of the start door are wrong: authenticated and the service role run it, anon and PUBLIC do not';
    END IF;
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = 'admin_start_translation_test') <> 1 THEN
      RAISE EXCEPTION '(a): an overload of the start door stands';
    END IF;

    -- ---------------------------------------------------------------- scratch rows: a base language of their own (the real one is parked, never read)
    UPDATE public.languages SET is_base = false WHERE is_base;
    INSERT INTO public.languages (code, name_en, name_native, is_base, enabled_admin, enabled_public)
    VALUES (v_base, v_tag || ' base', v_tag || ' bases', true, true, false);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false), (v_lang2, v_tag || ' two', v_tag || ' twos', true, false);

    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_view, v_tag || '-view@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-plain@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_slow, v_tag || '-slow@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (id, name, description) VALUES (v_role_s, v_tag || '-staff', v_tag), (v_role_v, v_tag || '-view', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_s, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action IN ('view', 'manage', 'machine');
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_v, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_staff, v_role_s, 'global'), (v_slow, v_role_s, 'global'), (v_view, v_role_v, 'global');
    -- a verified second factor for each staff caller; the session that used it for the manager and the slow one
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-f', 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_staff, v_view, v_slow]) AS u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    VALUES (v_sess_s, v_staff, now(), now(), 'aal2'), (v_sess_w, v_slow, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess_s, now(), now(), 'totp'), (gen_random_uuid(), v_sess_w, now(), now(), 'totp');
    c_staff := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_s::text)::text;
    c_slow  := json_build_object('sub', v_slow::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_w::text)::text;
    c_view  := json_build_object('sub', v_view::text, 'role', 'authenticated', 'aal', 'aal2')::text;
    c_plain := json_build_object('sub', v_plain::text, 'role', 'authenticated')::text;
    c_aal1  := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal1')::text;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'import_commit', 1000 FROM unnest(ARRAY[v_staff, v_view, v_plain]) AS u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_slow, 'import_commit', 1);

    -- the base catalogue of the first cases: exactly 150 plain texts and 50 with a value
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    SELECT v_tag || '.p.' || lpad(g::text, 3, '0'), v_base, 'Plain text number ' || g, 'approved', false FROM generate_series(1, 150) g;
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    SELECT v_tag || '.v.' || lpad(g::text, 3, '0'), v_base, 'Value text {n} number ' || g, 'approved', false FROM generate_series(1, 50) g;

    -- ---------------------------------------------------------------- (b) the draw: 200 items, 50 with a value, numbered with no gap, the same keys a second time
    PERFORM set_config('request.jwt.claims', c_staff, true);
    SELECT coalesce(sum(count), 0) INTO v_dial FROM public.rate_limits WHERE key = v_staff::text AND action = 'import_commit';
    v_answer := public.admin_start_translation_test(v_lang);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR jsonb_typeof(v_answer -> 'run') IS DISTINCT FROM 'string' THEN
      RAISE EXCEPTION '(b): the first start: %', v_answer;
    END IF;
    v_run1 := (v_answer ->> 'run')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT count(*) FROM public.translation_test_items WHERE run_id = v_run1) <> 200
       OR (SELECT count(*) FROM public.translation_test_items WHERE run_id = v_run1 AND with_value) <> 50
       OR (SELECT min(n) FROM public.translation_test_items WHERE run_id = v_run1) <> 1
       OR (SELECT max(n) FROM public.translation_test_items WHERE run_id = v_run1) <> 200
       OR (SELECT count(DISTINCT n) FROM public.translation_test_items WHERE run_id = v_run1) <> 200
       OR EXISTS (SELECT 1 FROM public.translation_test_items i WHERE i.run_id = v_run1
                    AND (i.codes IS NOT NULL OR i.review IS NOT NULL OR i.same IS NOT NULL OR i.versus IS NOT NULL OR i.recorded_at IS NOT NULL)) THEN
      RAISE EXCEPTION '(b): the first run is not 200 numbered, unrecorded items, 50 with a value';
    END IF;
    -- numbered in the order of md5(key) then key over both groups, each item's source and kind as the catalogue holds them
    SELECT array_agg(i.key ORDER BY i.n) INTO v_keys FROM public.translation_test_items i WHERE i.run_id = v_run1;
    SELECT array_agg(i.key ORDER BY md5(i.key), i.key) INTO v_want FROM public.translation_test_items i WHERE i.run_id = v_run1;
    IF v_keys IS DISTINCT FROM v_want THEN RAISE EXCEPTION '(b): the numbers do not follow md5(key) then key'; END IF;
    IF EXISTS (SELECT 1 FROM public.translation_test_items i JOIN public.ui_translations t ON t.key = i.key AND t.lang_code = v_base
                WHERE i.run_id = v_run1 AND (i.source IS DISTINCT FROM t.value OR i.with_value IS DISTINCT FROM (t.value LIKE '%{%}%'))) THEN
      RAISE EXCEPTION '(b): an item''s source or kind is not the catalogue''s';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.translation_test_runs r WHERE r.id = v_run1 AND r.lang_code = v_lang AND r.state = 'running'
                      AND r.started_by = v_staff AND r.finished_at IS NULL AND r.translator IS NULL AND r.reviewer IS NULL
                      AND r.tasks IS NULL AND r.counts IS NULL) THEN
      RAISE EXCEPTION '(b): the run row is not a running run of the caller with no stamps and no counts';
    END IF;
    -- the mixture: a chunk of 25 holds both kinds
    IF (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run1 AND i.n <= 25 AND i.with_value) NOT BETWEEN 1 AND 24 THEN
      RAISE EXCEPTION '(b): the first chunk does not mix both kinds';
    END IF;

    -- a second start: the first run is abandoned, the new run draws the same keys in the same order
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_start_translation_test(v_lang);
    v_run := (v_answer ->> 'run')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_run = v_run1 THEN RAISE EXCEPTION '(b): the second start: %', v_answer; END IF;
    SELECT r.state INTO v_state FROM public.translation_test_runs r WHERE r.id = v_run1;
    IF v_state IS DISTINCT FROM 'abandoned' OR NOT EXISTS (SELECT 1 FROM public.translation_test_runs r WHERE r.id = v_run1 AND r.finished_at IS NOT NULL) THEN
      RAISE EXCEPTION '(b): the first run was not closed as abandoned: %', v_state;
    END IF;
    IF (SELECT r.state FROM public.translation_test_runs r WHERE r.id = v_run) <> 'running'
       OR (SELECT array_agg(i.key ORDER BY i.n) FROM public.translation_test_items i WHERE i.run_id = v_run) IS DISTINCT FROM v_keys
       OR (SELECT array_agg(i.source ORDER BY i.n) FROM public.translation_test_items i WHERE i.run_id = v_run)
          IS DISTINCT FROM (SELECT array_agg(i.source ORDER BY i.n) FROM public.translation_test_items i WHERE i.run_id = v_run1) THEN
      RAISE EXCEPTION '(b): the second run does not draw the first''s keys and texts in the same order';
    END IF;
    IF (SELECT count(*) FROM public.translation_test_runs r WHERE r.lang_code = v_lang AND r.state = 'running') <> 1 THEN
      RAISE EXCEPTION '(b): more than one running run';
    END IF;

    -- from a larger catalogue: the first 50 with a value and the first 150 without, by md5(key) then key, and no other
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    SELECT v_tag || '.x.p' || lpad(g::text, 3, '0'), v_base, 'Extra plain ' || g, 'approved', false FROM generate_series(1, 40) g;
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    SELECT v_tag || '.x.v' || lpad(g::text, 3, '0'), v_base, 'Extra {n} value ' || g, 'approved', false FROM generate_series(1, 30) g;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_start_translation_test(v_lang);
    v_run := (v_answer ->> 'run')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT array_agg(x.key ORDER BY x.key) INTO v_want FROM (
      SELECT t.key FROM (SELECT t1.key, row_number() OVER (ORDER BY md5(t1.key), t1.key) AS rk FROM public.ui_translations t1
                          WHERE t1.lang_code = v_base AND t1.value !~ '\{[^{}]*\}') t WHERE t.rk <= 150
      UNION ALL
      SELECT t.key FROM (SELECT t1.key, row_number() OVER (ORDER BY md5(t1.key), t1.key) AS rk FROM public.ui_translations t1
                          WHERE t1.lang_code = v_base AND t1.value ~ '\{[^{}]*\}') t WHERE t.rk <= 50) x;
    IF (SELECT array_agg(i.key ORDER BY i.key) FROM public.translation_test_items i WHERE i.run_id = v_run) IS DISTINCT FROM v_want
       OR (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run) <> 200
       OR (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.with_value) <> 50 THEN
      RAISE EXCEPTION '(b): a larger catalogue is not drawn as the first 50 with a value and the first 150 without';
    END IF;
    IF (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.key LIKE v_tag || '.x.%') = 0 THEN
      RAISE EXCEPTION '(b): the larger catalogue''s extra texts never enter the draw (the proof proves nothing)';
    END IF;
    DELETE FROM public.ui_translations WHERE lang_code = v_base AND key LIKE v_tag || '.x.%';

    -- ---------------------------------------------------------------- (c) the texts never drawn, the counts' edges, and nothing written when the sample is too small
    DELETE FROM public.ui_translations WHERE lang_code = v_base AND key = v_tag || '.p.150';
    FOREACH v_variant IN ARRAY ARRAY['orphaned', 'empty', 'spaces', 'null', 'over', 'padded-over', 'other-language', 'exact', 'padded'] LOOP
      INSERT INTO public.ui_translations (key, lang_code, value, status, machine, orphaned)
      -- the text of another language is never the base's: that variant is written under another language
      SELECT v_tag || '.e.' || v_variant, CASE WHEN v_variant = 'other-language' THEN v_lang2 ELSE v_base END,
             CASE v_variant WHEN 'orphaned' THEN 'Orphaned text' WHEN 'empty' THEN '' WHEN 'spaces' THEN chr(32) || chr(10) || chr(9)
                            WHEN 'null' THEN NULL WHEN 'over' THEN repeat('x', 5001)
                            WHEN 'padded-over' THEN chr(32) || repeat('x', 5001) || chr(32)
                            WHEN 'other-language' THEN 'Only in another language' WHEN 'exact' THEN repeat('x', 5000)
                            ELSE chr(32) || repeat('x', 5000) || chr(10) END,
             CASE WHEN v_variant = 'null' THEN 'untranslated' ELSE 'approved' END, false, v_variant = 'orphaned';
      SELECT count(*) INTO v_n FROM public.translation_test_runs WHERE lang_code = v_lang;
      SELECT count(*) INTO v_n2 FROM public.translation_test_items i JOIN public.translation_test_runs r ON r.id = i.run_id WHERE r.lang_code = v_lang;
      SELECT count(*) INTO v_n3 FROM public.audit_log a WHERE a.action = 'translation.test_start' AND a.actor_id = v_staff;
      SELECT r.id INTO v_run FROM public.translation_test_runs r WHERE r.lang_code = v_lang AND r.state = 'running';
      PERFORM set_config('request.jwt.claims', c_staff, true);
      v_answer := public.admin_start_translation_test(v_lang);
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF v_variant IN ('exact', 'padded') THEN
        -- the edge of the length: 5000 characters, trimmed, is drawn — it is the 150th plain text
        IF v_answer ->> 'ok' IS DISTINCT FROM 'true'
           OR NOT EXISTS (SELECT 1 FROM public.translation_test_items i WHERE i.run_id = (v_answer ->> 'run')::uuid AND i.key = v_tag || '.e.' || v_variant) THEN
          RAISE EXCEPTION '(c): the text % was not drawn: %', v_variant, v_answer;
        END IF;
      ELSE
        IF v_answer ->> 'message' IS DISTINCT FROM 'sampleTooSmall' OR current_setting('response.status', true) IS DISTINCT FROM '400'
           OR (SELECT count(*) FROM public.translation_test_runs WHERE lang_code = v_lang) <> v_n
           OR (SELECT count(*) FROM public.translation_test_items i JOIN public.translation_test_runs r ON r.id = i.run_id WHERE r.lang_code = v_lang) <> v_n2
           OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_start' AND a.actor_id = v_staff) <> v_n3
           OR (SELECT r.state FROM public.translation_test_runs r WHERE r.id = v_run) IS DISTINCT FROM 'running' THEN
          RAISE EXCEPTION '(c): the text % was drawn, or the refusal wrote something: %', v_variant, v_answer;
        END IF;
      END IF;
      DELETE FROM public.ui_translations WHERE key = v_tag || '.e.' || v_variant;
    END LOOP;
    -- 149 plain texts and 50 with a value: too small, the count of plain texts is the cause
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_start_translation_test(v_lang);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'sampleTooSmall' THEN RAISE EXCEPTION '(c): 149 plain texts answered %', v_answer; END IF;
    -- 150 plain texts and 49 with a value (one with a value turned plain, one more plain text added back): too small by the other count
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    VALUES (v_tag || '.p.150', v_base, 'Plain text number 150', 'approved', false);
    UPDATE public.ui_translations SET value = 'No placeholder now' WHERE lang_code = v_base AND key = v_tag || '.v.050';
    SELECT count(*) INTO v_n FROM public.translation_test_runs WHERE lang_code = v_lang;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_start_translation_test(v_lang);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'sampleTooSmall' OR (SELECT count(*) FROM public.translation_test_runs WHERE lang_code = v_lang) <> v_n THEN
      RAISE EXCEPTION '(c): 49 texts with a value answered %', v_answer;
    END IF;
    UPDATE public.ui_translations SET value = 'Value text {n} number 50' WHERE lang_code = v_base AND key = v_tag || '.v.050';
    -- the positive control: the exact catalogue of 150 and 50 draws
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_start_translation_test(v_lang);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(c): the exact catalogue was refused: %', v_answer; END IF;

    -- ---------------------------------------------------------------- (d) every refusal with every earlier check cleared (law 14), the exact message and its status
    SELECT count(*) INTO v_n FROM public.translation_test_runs;
    SELECT count(*) INTO v_n2 FROM public.translation_test_items;
    SELECT count(*) INTO v_n3 FROM public.audit_log a WHERE a.action = 'translation.test_start';
    -- the gate: a caller that is not signed in, a member, a viewer — and the dial is spent by none
    SELECT coalesce(sum(count), 0) INTO v_dial FROM public.rate_limits WHERE key IN (v_plain::text, v_view::text) AND action = 'import_commit';
    v_answer := public.admin_start_translation_test(v_lang);
    IF v_answer ->> 'message' IS DISTINCT FROM 'notSignedIn' OR current_setting('response.status', true) IS DISTINCT FROM '401' THEN
      RAISE EXCEPTION '(d): no caller: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_plain, true);
    v_answer := public.admin_start_translation_test(v_lang);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' OR current_setting('response.status', true) IS DISTINCT FROM '403' THEN
      RAISE EXCEPTION '(d): a member: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_view, true);
    v_answer := public.admin_start_translation_test(v_lang);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' OR current_setting('response.status', true) IS DISTINCT FROM '403' THEN
      RAISE EXCEPTION '(d): a viewer: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT count(*) FROM public.translation_test_runs) <> v_n OR (SELECT count(*) FROM public.translation_test_items) <> v_n2
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_start') <> v_n3
       OR (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key IN (v_plain::text, v_view::text) AND action = 'import_commit') <> v_dial THEN
      RAISE EXCEPTION '(d): a refused caller left a row or spent the dial';
    END IF;
    -- the second factor: a manager whose session has not used it is refused by the step-up (P0009), nothing written
    PERFORM set_config('request.jwt.claims', c_aal1, true);
    v_failed := false;
    BEGIN
      v_answer := public.admin_start_translation_test(v_lang);
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_failed := true;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF NOT v_failed OR (SELECT count(*) FROM public.translation_test_runs) <> v_n THEN
      RAISE EXCEPTION '(d): a manager with no second factor in the session was not stopped by the step-up';
    END IF;
    -- the language rule: the gate cleared, the language is the next check
    PERFORM set_config('request.jwt.claims', c_staff, true);
    SELECT coalesce(sum(count), 0) INTO v_dial FROM public.rate_limits WHERE key = v_staff::text AND action = 'import_commit';
    v_answer := public.admin_start_translation_test('zz-' || v_hex);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badLanguage' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(d): an unknown language: %', v_answer;
    END IF;
    v_answer := public.admin_start_translation_test(NULL);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badLanguage' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(d): no language: %', v_answer;
    END IF;
    v_answer := public.admin_start_translation_test(v_base);
    IF v_answer ->> 'message' IS DISTINCT FROM 'baseLocked' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(d): the base language: %', v_answer;
    END IF;
    -- the dial: spent by the refusals that come after it (INC-844), once each, and by a start once
    IF (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key = v_staff::text AND action = 'import_commit') <> v_dial + 3 THEN
      RAISE EXCEPTION '(d): the three language refusals did not spend the dial once each';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT count(*) FROM public.translation_test_runs) <> v_n OR (SELECT count(*) FROM public.translation_test_items) <> v_n2
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_start') <> v_n3 THEN
      RAISE EXCEPTION '(d): a language refusal wrote something';
    END IF;

    -- ---------------------------------------------------------------- (e) the audit row, the dial counted by a start, the dial's own refusal
    PERFORM set_config('request.jwt.claims', c_staff, true);
    SELECT coalesce(sum(count), 0) INTO v_dial FROM public.rate_limits WHERE key = v_staff::text AND action = 'import_commit';
    v_answer := public.admin_start_translation_test(v_lang);
    v_run := (v_answer ->> 'run')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key = v_staff::text AND action = 'import_commit') <> v_dial + 1 THEN
      RAISE EXCEPTION '(e): a start did not spend the dial once';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_start' AND a.actor_id = v_staff AND a.entity_type = 'translation_test_runs'
          AND a.entity_id = v_run::text AND a.meta ->> 'lang' = v_lang AND a.meta ->> 'run' = v_run::text) <> 1 THEN
      RAISE EXCEPTION '(e): the start has no audit row naming the language and the run';
    END IF;
    -- the dial's own refusal: the second start of a caller whose dial allows one; nothing written by the refused one
    PERFORM set_config('request.jwt.claims', c_slow, true);
    v_answer := public.admin_start_translation_test(v_lang2);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(e): the slow caller''s first start: %', v_answer; END IF;
    SELECT count(*) INTO v_n FROM public.translation_test_runs;
    PERFORM set_config('request.jwt.claims', c_slow, true);
    v_answer := public.admin_start_translation_test(v_lang2);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF split_part(v_answer ->> 'message', ':', 1) IS DISTINCT FROM 'rateLimited' OR current_setting('response.status', true) IS DISTINCT FROM '429'
       OR (SELECT count(*) FROM public.translation_test_runs) <> v_n THEN
      RAISE EXCEPTION '(e): the dial''s refusal: %', v_answer;
    END IF;

    -- ---------------------------------------------------------------- (f) the retention: a language keeps its ten newest runs; another language's runs stand
    DELETE FROM public.translation_test_runs WHERE lang_code = v_lang;
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, finished_at, started_at)
    VALUES (v_lang2, v_staff, 'abandoned', clock_timestamp(), clock_timestamp() - interval '1 day');
    SELECT count(*) INTO v_n FROM public.translation_test_runs WHERE lang_code = v_lang2;
    v_runs := ARRAY[]::uuid[];
    FOR i IN 1..12 LOOP
      PERFORM set_config('request.jwt.claims', c_staff, true);
      v_answer := public.admin_start_translation_test(v_lang);
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(f): start % answered %', i, v_answer; END IF;
      v_runs := v_runs || (v_answer ->> 'run')::uuid;
    END LOOP;
    IF (SELECT count(*) FROM public.translation_test_runs WHERE lang_code = v_lang) <> 10
       OR EXISTS (SELECT 1 FROM public.translation_test_runs r WHERE r.id = ANY (v_runs[1:2]))
       OR (SELECT count(*) FROM public.translation_test_runs r WHERE r.id = ANY (v_runs[3:12])) <> 10
       OR (SELECT count(*) FROM public.translation_test_runs WHERE lang_code = v_lang AND state = 'running') <> 1
       OR (SELECT r.state FROM public.translation_test_runs r WHERE r.id = v_runs[12]) <> 'running' THEN
      RAISE EXCEPTION '(f): the language does not keep exactly its ten newest runs';
    END IF;
    IF EXISTS (SELECT 1 FROM public.translation_test_items i WHERE i.run_id NOT IN (SELECT id FROM public.translation_test_runs)) THEN
      RAISE EXCEPTION '(f): an item outlived its run';
    END IF;
    IF (SELECT count(*) FROM public.translation_test_runs WHERE lang_code = v_lang2) <> v_n THEN
      RAISE EXCEPTION '(f): another language''s runs were touched';
    END IF;

    RAISE EXCEPTION 'stage2-t4-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t4-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206040100') ON CONFLICT DO NOTHING;
