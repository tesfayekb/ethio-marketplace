-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 4, file 4 of 5 — THE SWITCH, BOUND TO WHAT PASSED (ACT-037; DEC-575, DEC-582; brief
-- docs/governance/briefs/cursor-stage2-t4.md, Part B). Three new functions and two redeclared ones. translation_ai_approval_take: the one
-- function both verdict functions ask whether a text may go live with no person — off, false; on and the note's stamps hold every stamp the
-- switch was opened under (jsonb containment), true; on and they do not, the closer (file 1) with the why tasks, and false. The two verdict
-- functions are written out WHOLE by CREATE OR REPLACE, from their declarations in 20261205140822_9522fcc0-ae29-461e-a8b9-d85ac1d75b33.sql,
-- with ONE change each: the line that read languages.ai_approval into v_on is a block that sets v_on false and, only when the note passed and
-- the row is not flagged, asks the taker (in its own IF, never inside an AND: SQL does not order the operands of AND, and the taker writes).
-- Everything else of both bodies is byte for byte the landed text (the proof reads each body's md5); each comment gains the rule in one
-- sentence. The argument lists and the grants do not change, so this file holds no DROP. admin_set_language_ai_approval: the one door for the
-- switch, on and off, in the form of admin_set_translation_style: staff, translations:manage, the dial staff_config, badValue:on for a null
-- value, the language rule, the language's row locked; off clears the switch and its stamps (a manager's own off is not evidence: the closing
-- time stays); on reads the language's newest run by its start time — testNotPassed with the detail none, running, failed, abandoned, or
-- outdated (a passed run that finished before the closing time) — and otherwise opens the switch with that run's two stamps. Proofs on scratch
-- rows (the real base language is not touched: every scratch text sits under the base's own code inside the rolled-back block): (a) the
-- catalogue facts and both bodies' md5, (b) the taker's answers, (c) the door, (d) the verdicts under the switch for an interface text and a
-- catalogue name.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206040200') THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 4: the previous file''s mark (20261206040200, cursor-stage2-t4 file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.translation_ai_approval_take(text,jsonb,uuid)') IS NOT NULL
     OR to_regprocedure('public.admin_set_language_ai_approval(text,boolean)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 4: the taker or the switch door already exists';
  END IF;
  IF to_regprocedure('public.translation_ai_approval_shut(text,uuid,text,jsonb)') IS NULL
     OR to_regclass('public.translation_test_runs') IS NULL
     OR to_regprocedure('public.translation_kit_language(text,boolean)') IS NULL
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.log_audit(text,text,text,jsonb)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 4: the closer, the run table, the language rule, the door shell and log_audit must exist';
  END IF;
  IF (SELECT count(*) FROM public.rate_dials WHERE action = 'staff_config') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 4: the dial staff_config must exist';
  END IF;
  -- the live bodies of the two verdict functions, both sides without the carriage return, as read on ethio-staging on 6 Dec
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = to_regprocedure('public.ui_translation_verdict(text,text,text,text,text[],text,jsonb,uuid)')) IS DISTINCT FROM '274ea28ad0e1fb3a1630a8f78e2d71fb'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = to_regprocedure('public.entity_translation_verdict(text,uuid,text,text,text,text,text[],text,jsonb,uuid)')) IS DISTINCT FROM '039d7daf0e8d530aab11b5880d27755e' THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 4: a verdict function''s live body is not the one this file redeclares (274ea28a… / 039d7daf…)';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the taker
CREATE FUNCTION public.translation_ai_approval_take(p_lang text, p_tasks jsonb, p_actor uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_on      boolean;
  v_open    jsonb;
BEGIN
  -- the first act: the service side alone asks
  IF NOT v_service THEN
    RAISE EXCEPTION 'translation_ai_approval_take: the service side alone asks';
  END IF;
  SELECT l.ai_approval, l.ai_approval_tasks INTO v_on, v_open FROM public.languages l WHERE l.code = p_lang;
  -- off (or no such language): nothing is taken and nothing is written
  IF NOT COALESCE(v_on, false) THEN
    RETURN false;
  END IF;
  -- the stamps that came hold every stamp the switch was opened under (the check keeps that array non-empty, so it covers something)
  IF p_tasks IS NOT NULL THEN
    IF jsonb_typeof(p_tasks) = 'array' THEN
      IF p_tasks @> v_open THEN
        RETURN true;
      END IF;
    END IF;
  END IF;
  -- anything else is evidence that the switch no longer stands for what is being used: the one closer
  PERFORM public.translation_ai_approval_shut(p_lang, p_actor, 'tasks', jsonb_build_object('opened', v_open, 'came', p_tasks));
  RETURN false;
END $function$;
COMMENT ON FUNCTION public.translation_ai_approval_take(text, jsonb, uuid) IS
  'Stage 2 (DEC-582): for the service role alone (the first act refuses any other caller). Answers whether a verdict may approve a text with no person: false while the language''s switch is off (nothing written); true while it is on and p_tasks is an array that holds every stamp of ai_approval_tasks (jsonb containment); otherwise the switch is closed through translation_ai_approval_shut with the why tasks and, as its detail, the stamps it was opened under and the stamps that came, and the answer is false.';
REVOKE ALL ON FUNCTION public.translation_ai_approval_take(text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_ai_approval_take(text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the two verdict functions, written out whole (one block changed in each)
CREATE OR REPLACE FUNCTION public.ui_translation_verdict(p_key text, p_lang text, p_value text, p_source text, p_codes text[], p_review text, p_tasks jsonb, p_actor uuid)
 RETURNS text
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_row     public.ui_translations%ROWTYPE;
  v_note    jsonb;
  v_on      boolean;
  v_base    text;
  v_src     text;
BEGIN
  -- the first act: the service side alone runs a verdict
  IF NOT v_service THEN
    RAISE EXCEPTION 'ui_translation_verdict: the service side alone runs a verdict';
  END IF;
  IF p_actor IS NULL THEN
    RAISE EXCEPTION 'ui_translation_verdict: a verdict names the staff member who wrote the text';
  END IF;
  -- the note first: a malformed code, review or tasks is refused before any row is read or written
  v_note := public.translation_verdict_note(p_codes, p_review, p_tasks);

  SELECT * INTO v_row FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = p_lang FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'gone';
  END IF;
  -- the English text the checks read is the database's own: the base language's value of the key, read as the machine core reads it
  SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;
  SELECT t.value INTO v_src FROM public.ui_translations t WHERE t.key = p_key AND t.lang_code = v_base;
  -- a verdict speaks only about the exact text the staff member's own door just wrote, checked against the database's own source
  IF v_row.status <> 'machine' OR NOT v_row.machine OR v_row.value IS DISTINCT FROM p_value
     OR v_row.updated_by IS DISTINCT FROM p_actor
     OR p_source IS NULL OR v_src IS NULL OR p_source <> v_src THEN
    RETURN 'stale';
  END IF;

  -- the switch is on only under the stamps that passed (DEC-582): the taker answers true only when the note's stamps hold every stamp the
  -- language's switch was opened under, and closes the switch when they do not. It stands in its own IF, never inside an AND: SQL does
  -- not order the operands of AND, and the taker writes. A note that did not pass, and a flagged row, never reach it.
  v_on := false;
  IF (v_note ->> 'passed')::boolean THEN
    IF NOT v_row.flagged THEN
      v_on := public.translation_ai_approval_take(p_lang, v_note -> 'tasks', p_actor);
    END IF;
  END IF;
  -- a flagged row is never approved here: the status door refuses a flagged row and so does the verdict
  IF (v_note ->> 'passed')::boolean AND COALESCE(v_on, false) AND NOT v_row.flagged THEN
    UPDATE public.ui_translations
       SET ai_note = v_note, status = 'approved', approved_by = NULL, approved_at = now(), ai_approved_value = v_row.value
     WHERE key = p_key AND lang_code = p_lang;
    INSERT INTO public.ui_translation_revisions (key, lang_code, prev_value, prev_status, prev_machine, action, changed_by)
    VALUES (p_key, p_lang, v_row.value, v_row.status, v_row.machine, 'ai_approve', p_actor);
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (p_actor, 'translation.ai_approve', 'ui_translations', p_key,
            jsonb_build_object('key', p_key, 'lang', p_lang, 'action', 'ai_approve', 'machine', true,
                               'tasks', v_note -> 'tasks'));
    RETURN 'approved';
  END IF;

  UPDATE public.ui_translations SET ai_note = v_note WHERE key = p_key AND lang_code = p_lang;
  IF (v_note ->> 'passed')::boolean THEN
    RETURN 'passed';
  END IF;
  RETURN 'held';
END $function$;
COMMENT ON FUNCTION public.ui_translation_verdict(text, text, text, text, text[], text, jsonb, uuid) IS
  'Stage 2 (DEC-575, DEC-581): the checks'' verdict about one interface text, for the service role alone (the first act refuses any caller that is not the service side). Locks its row; gone (no row), stale (not a machine row, another text, another writer, or a p_source that is not the database''s own English text of the key — a null p_source and a key with no base text included — nothing written), else writes the note and, when the note passed, the language''s ai_approval is on and the row is not flagged, approves it with no approver (state approved, ai_approved_value the value, a revision row ai_approve and an audit row naming p_actor): approved; passed (checks passed, no approval); held (not passed). The database, never the caller, says what the English text is. Writes no text; never touches flagged or flag_note. The switch is read through translation_ai_approval_take (DEC-582): a text is approved with no person only when its note''s stamps hold every stamp the language''s switch was opened under, the first passed note that meets other stamps closes the switch, and a note that did not pass or a flagged row never reaches it.';
REVOKE ALL ON FUNCTION public.ui_translation_verdict(text, text, text, text, text[], text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.ui_translation_verdict(text, text, text, text, text[], text, jsonb, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.entity_translation_verdict(p_type text, p_id uuid, p_field text, p_lang text, p_value text, p_source text, p_codes text[], p_review text, p_tasks jsonb, p_actor uuid)
 RETURNS text
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_row     public.entity_translations%ROWTYPE;
  v_note    jsonb;
  v_on      boolean;
  v_src     text;
BEGIN
  -- the first act: the service side alone runs a verdict
  IF NOT v_service THEN
    RAISE EXCEPTION 'entity_translation_verdict: the service side alone runs a verdict';
  END IF;
  IF p_actor IS NULL THEN
    RAISE EXCEPTION 'entity_translation_verdict: a verdict names the staff member who wrote the text';
  END IF;
  v_note := public.translation_verdict_note(p_codes, p_review, p_tasks);

  SELECT * INTO v_row FROM public.entity_translations t
   WHERE t.entity_type = p_type AND t.entity_id = p_id AND t.field = p_field AND t.lang_code = p_lang FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'gone';
  END IF;
  -- the English text the checks read is the database's own: the catalogue's source of the row's type, id and field
  v_src := public.entity_source_value(p_type, p_id, p_field);
  IF v_row.status <> 'machine' OR NOT v_row.machine OR v_row.value IS DISTINCT FROM p_value
     OR v_row.updated_by IS DISTINCT FROM p_actor
     OR p_source IS NULL OR v_src IS NULL OR p_source <> v_src THEN
    RETURN 'stale';
  END IF;

  -- the switch is on only under the stamps that passed (DEC-582): the taker answers true only when the note's stamps hold every stamp the
  -- language's switch was opened under, and closes the switch when they do not. It stands in its own IF, never inside an AND: SQL does
  -- not order the operands of AND, and the taker writes. A note that did not pass, and a flagged row, never reach it.
  v_on := false;
  IF (v_note ->> 'passed')::boolean THEN
    IF NOT v_row.flagged THEN
      v_on := public.translation_ai_approval_take(p_lang, v_note -> 'tasks', p_actor);
    END IF;
  END IF;
  IF (v_note ->> 'passed')::boolean AND COALESCE(v_on, false) AND NOT v_row.flagged THEN
    UPDATE public.entity_translations
       SET ai_note = v_note, status = 'approved', approved_by = NULL, approved_at = now(), ai_approved_value = v_row.value
     WHERE entity_type = p_type AND entity_id = p_id AND field = p_field AND lang_code = p_lang;
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (p_actor, 'entity_translation.ai_approve', 'entity_translations', p_id::text,
            jsonb_build_object('type', p_type, 'id', p_id, 'field', p_field, 'lang', p_lang, 'action', 'ai_approve',
                               'machine', true, 'tasks', v_note -> 'tasks'));
    RETURN 'approved';
  END IF;

  UPDATE public.entity_translations SET ai_note = v_note
   WHERE entity_type = p_type AND entity_id = p_id AND field = p_field AND lang_code = p_lang;
  IF (v_note ->> 'passed')::boolean THEN
    RETURN 'passed';
  END IF;
  RETURN 'held';
END $function$;
COMMENT ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text, text[], text, jsonb, uuid) IS
  'Stage 2 (DEC-575, DEC-581): the checks'' verdict about one catalogue name translation, for the service role alone, in the form of ui_translation_verdict (gone, stale, approved, passed, held) without a revision row; stale also for a p_source that is not entity_source_value of the row''s type, id and field — a null p_source and a row whose source the database does not hold included; the audit row is entity_translation.ai_approve naming p_actor. The database, never the caller, says what the English text is. The switch is read through translation_ai_approval_take (DEC-582): a text is approved with no person only when its note''s stamps hold every stamp the language''s switch was opened under, the first passed note that meets other stamps closes the switch, and a note that did not pass or a flagged row never reaches it.';
REVOKE ALL ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text, text[], text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text, text[], text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the switch door
CREATE FUNCTION public.admin_set_language_ai_approval(p_lang text, p_on boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_run  public.translation_test_runs%ROWTYPE;
  v_shut timestamptz;
BEGIN
  PERFORM public.door_context('staff', 'translations', 'manage', 'staff_config', NULL, 'global');
  IF p_on IS NULL THEN
    PERFORM public.door_refuse('badValue', 'on');
  END IF;
  PERFORM public.translation_kit_language(p_lang, false);
  -- the language's row is locked: the newest run is read and the switch written under it
  SELECT l.ai_approval_shut_at INTO v_shut FROM public.languages l WHERE l.code = p_lang FOR UPDATE;
  IF p_on THEN
    -- the language's newest run by its start time decides, and the database's own record of it, never a value the request supplied
    SELECT r.* INTO v_run FROM public.translation_test_runs r WHERE r.lang_code = p_lang ORDER BY r.started_at DESC, r.id DESC LIMIT 1;
    IF NOT FOUND THEN
      PERFORM public.door_refuse('testNotPassed', 'none');
    END IF;
    IF v_run.state <> 'passed' THEN
      PERFORM public.door_refuse('testNotPassed', v_run.state);
    END IF;
    -- a passed run that finished before evidence last closed the switch no longer stands
    IF v_shut IS NOT NULL AND v_run.finished_at < v_shut THEN
      PERFORM public.door_refuse('testNotPassed', 'outdated');
    END IF;
    UPDATE public.languages
       SET ai_approval = true, ai_approval_tasks = jsonb_build_array(v_run.translator, v_run.reviewer)
     WHERE code = p_lang;
  ELSE
    -- a switch already off stays as it is; the closing time is not touched: a manager's own off is not evidence
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL WHERE code = p_lang AND ai_approval;
  END IF;
  PERFORM public.log_audit('translation.ai_approval', 'languages', p_lang,
    jsonb_build_object('lang', p_lang, 'on', p_on, 'run', v_run.id));
  RETURN jsonb_build_object('ok', true, 'on', p_on);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_language_ai_approval', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_language_ai_approval(text, boolean) IS
  'Stage 2 (DEC-582): the one door for a language''s AI approval switch, behind door_context(staff, translations:manage, staff_config, global); badValue:on for a null value; the language rule (badLanguage; baseLocked); the language row locked. Off clears the switch and its stamps and leaves the closing time. On reads the language''s newest run by its start time: testNotPassed:none, :running, :failed, :abandoned, or :outdated (a passed run that finished before the closing time); otherwise the switch opens with that run''s translator and reviewer stamps. Audits translation.ai_approval (the language, on or off, the run); answers {ok, on}.';
REVOKE ALL ON FUNCTION public.admin_set_language_ai_approval(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_language_ai_approval(text, boolean) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_language_ai_approval(text, boolean) TO service_role;

-- ------------------------------------------------------------ 4. PROOFS
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-s2t4d-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || substr(v_lang, 2);
  v_base    text := public.language_code('base');
  v_staff   uuid := gen_random_uuid();
  v_view    uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_slow    uuid := gen_random_uuid();
  v_sess_s  uuid := gen_random_uuid();
  v_sess_w  uuid := gen_random_uuid();
  v_role_s  uuid := gen_random_uuid();
  v_role_v  uuid := gen_random_uuid();
  v_aid     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  c_staff   text;
  c_view    text;
  c_plain   text;
  c_slow    text;
  c_aal1    text;
  s_tr      jsonb := '{"task":"site_translation","version":1,"model":"e2e-model-a"}'::jsonb;
  s_rv      jsonb := '{"task":"translation_review","version":1,"model":"e2e-model-b"}'::jsonb;
  s_rv2     jsonb := '{"task":"translation_review","version":2,"model":"e2e-model-b"}'::jsonb;
  s_extra   jsonb := '{"task":"extra_task","version":1,"model":"e2e-model-c"}'::jsonb;
  v_tasks   jsonb;
  v_tasks2  jsonb;
  v_came    jsonb;
  v_fn      text;
  v_expect  text;
  v_msg     text;
  v_answer  jsonb;
  v_ok      boolean;
  v_text    text;
  v_run     uuid;
  v_run1    uuid;
  v_n       bigint;
  v_n2      bigint;
  v_dial    integer;
  v_before  jsonb;
  v_shut    timestamptz;
  v_failed  boolean;
  v_row     public.ui_translations%ROWTYPE;
  v_erow    public.entity_translations%ROWTYPE;
  v_lint    jsonb;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_tasks  := jsonb_build_array(s_tr, s_rv);
    v_tasks2 := jsonb_build_array(s_tr, s_rv2);

    -- ---------------------------------------------------------------- (a) the catalogue facts
    FOR v_fn, v_expect IN
      SELECT * FROM (VALUES
        ('translation_ai_approval_take(text,jsonb,uuid)', 'boolean'),
        ('admin_set_language_ai_approval(text,boolean)', 'jsonb')) AS f(a, b)
    LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure AND p.prosecdef AND p.provolatile = 'v'
                        AND p.proconfig::text = '{search_path=public}' AND pg_get_function_result(p.oid) = v_expect) THEN
        RAISE EXCEPTION '(a): the header of % is not the written one', v_fn;
      END IF;
      IF has_function_privilege('anon', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('public', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('service_role', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION '(a): the grants of % are wrong for anon, PUBLIC or the service role', v_fn;
      END IF;
    END LOOP;
    IF has_function_privilege('authenticated', 'public.translation_ai_approval_take(text,jsonb,uuid)'::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.admin_set_language_ai_approval(text,boolean)'::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION '(a): the taker is closed to the browser and the door is open to signed-in callers';
    END IF;
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname IN ('translation_ai_approval_take', 'admin_set_language_ai_approval')) <> 2 THEN
      RAISE EXCEPTION '(a): an overload of the taker or the switch door stands';
    END IF;
    -- the two verdict functions: this file's bodies, the argument lists and the grants as before, no second overload
    FOR v_fn, v_expect IN
      SELECT * FROM (VALUES
        ('ui_translation_verdict(text,text,text,text,text[],text,jsonb,uuid)', '3c2ec1a891c996c97f403d48de0178c7'),
        ('entity_translation_verdict(text,uuid,text,text,text,text,text[],text,jsonb,uuid)', '29e40ef1bf85ec45cf4d9eca0ca9a298')) AS f(a, b)
    LOOP
      IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure) <> v_expect THEN
        RAISE EXCEPTION '(a): the body of % is not the written one', v_fn;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure AND p.prosecdef AND p.provolatile = 'v'
                        AND p.proconfig::text = '{search_path=public}' AND pg_get_function_result(p.oid) = 'text'
                        AND obj_description(p.oid, 'pg_proc') LIKE '%translation_ai_approval_take%') THEN
        RAISE EXCEPTION '(a): the header or the comment of % is not the written one', v_fn;
      END IF;
      IF has_function_privilege('anon', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('public', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('authenticated', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('service_role', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION '(a): the grants of % changed', v_fn;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname IN ('ui_translation_verdict', 'entity_translation_verdict')) <> 2 THEN
      RAISE EXCEPTION '(a): an overload of a verdict function stands';
    END IF;

    -- ---------------------------------------------------------------- scratch rows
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
    SELECT u, 'staff_config', 1000 FROM unnest(ARRAY[v_staff, v_view, v_plain]) AS u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_slow, 'staff_config', 1);

    -- ---------------------------------------------------------------- (b) the taker: off, true, and the closer under every shape of stamps that is not a cover
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang;
    FOREACH v_came IN ARRAY ARRAY[v_tasks, '[]'::jsonb]::jsonb[] LOOP
      v_ok := public.translation_ai_approval_take(v_lang, v_came, v_staff);
      IF v_ok IS DISTINCT FROM false THEN RAISE EXCEPTION '(b): the taker answered % while the switch is off', v_ok; END IF;
    END LOOP;
    v_ok := public.translation_ai_approval_take(v_lang, NULL, v_staff);
    IF v_ok IS DISTINCT FROM false
       OR (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n THEN
      RAISE EXCEPTION '(b): the taker wrote something while the switch is off';
    END IF;
    -- on, and the stamps that came hold every stamp: true, nothing written (the order and an extra stamp do not matter)
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_tasks WHERE code = v_lang;
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    FOREACH v_came IN ARRAY ARRAY[v_tasks, jsonb_build_array(s_rv, s_tr), jsonb_build_array(s_tr, s_extra, s_rv)]::jsonb[] LOOP
      v_ok := public.translation_ai_approval_take(v_lang, v_came, v_staff);
      IF v_ok IS DISTINCT FROM true THEN RAISE EXCEPTION '(b): the taker answered % for stamps that hold every stamp: %', v_ok, v_came; END IF;
    END LOOP;
    IF (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n THEN
      RAISE EXCEPTION '(b): the taker wrote something while the stamps covered';
    END IF;
    -- on, and the stamps that came do not cover: the closer runs once, the answer is false, the detail names both sets of stamps
    FOR v_msg, v_came IN
      SELECT * FROM (VALUES
        ('a null', NULL::jsonb),
        ('no array', '{"task":"site_translation","version":1,"model":"e2e-model-a"}'::jsonb),
        ('a string', '"site_translation"'::jsonb),
        ('an empty array', '[]'::jsonb),
        ('no reviewer', jsonb_build_array(s_tr)),
        ('another reviewer version', jsonb_build_array(s_tr, s_rv2))) AS f(a, b)
    LOOP
      UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_tasks, ai_approval_shut_at = NULL WHERE code = v_lang;
      SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang;
      v_ok := public.translation_ai_approval_take(v_lang, v_came, v_staff);
      IF v_ok IS DISTINCT FROM false THEN RAISE EXCEPTION '(b): the taker answered % for %', v_ok, v_msg; END IF;
      IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at IS NOT NULL) THEN
        RAISE EXCEPTION '(b): the switch was not closed by %', v_msg;
      END IF;
      IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n + 1
         OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang
               AND a.meta ->> 'why' = 'tasks' AND a.meta -> 'detail' -> 'opened' = v_tasks
               AND a.meta -> 'detail' -> 'came' = COALESCE(v_came, 'null'::jsonb)) <> 1 THEN
        RAISE EXCEPTION '(b): the closing by % has no audit row with the stamps the switch was opened under and the stamps that came', v_msg;
      END IF;
    END LOOP;
    -- a caller that is not the service side: refused by the first act, and the browser roles cannot run it at all
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_failed := false;
    BEGIN
      v_ok := public.translation_ai_approval_take(v_lang, v_tasks, v_staff);
    EXCEPTION WHEN raise_exception THEN
      v_failed := true;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF NOT v_failed THEN RAISE EXCEPTION '(b): a signed-in caller ran the taker'; END IF;
    FOREACH v_msg IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      v_failed := false;
      BEGIN
        EXECUTE format('SET LOCAL ROLE %I', v_msg);
        v_ok := public.translation_ai_approval_take(v_lang, v_tasks, v_staff);
      EXCEPTION WHEN insufficient_privilege THEN
        v_failed := true;
      END;
      RESET ROLE;
      IF NOT v_failed THEN RAISE EXCEPTION '(b): the role % ran the taker', v_msg; END IF;
    END LOOP;

    -- ---------------------------------------------------------------- (c) the door: the five details, the opening with the run's two stamps, off, every refusal, the audit rows, the dial
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL, ai_approval_shut_at = NULL WHERE code IN (v_lang, v_lang2);
    DELETE FROM public.translation_test_runs WHERE lang_code IN (v_lang, v_lang2);
    -- another language's passed run is never this language's run
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang2, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv, v_tasks, '{"total":200}'::jsonb);
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval' AND a.meta ->> 'lang' = v_lang;

    -- none
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'testNotPassed:none' THEN RAISE EXCEPTION '(c): no run: %', v_answer; END IF;
    -- running
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at) VALUES (v_lang, v_staff, 'running', clock_timestamp())
    RETURNING id INTO v_run1;
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'testNotPassed:running' THEN RAISE EXCEPTION '(c): a running run: %', v_answer; END IF;
    -- failed
    UPDATE public.translation_test_runs
       SET state = 'failed', finished_at = clock_timestamp(), translator = s_tr, reviewer = s_rv, tasks = v_tasks, counts = '{"total":200}'::jsonb
     WHERE id = v_run1;
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'testNotPassed:failed' THEN RAISE EXCEPTION '(c): a failed run: %', v_answer; END IF;
    -- abandoned (the newest run decides: an older failed run stands behind it)
    PERFORM pg_sleep(0.01);
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at) VALUES (v_lang, v_staff, 'abandoned', clock_timestamp(), clock_timestamp());
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'testNotPassed:abandoned' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(c): an abandoned run: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval' AND a.meta ->> 'lang' = v_lang) <> v_n THEN
      RAISE EXCEPTION '(c): a refusal changed the language or wrote an audit row';
    END IF;

    -- a passed run: the switch opens with that run's translator and reviewer, in that order
    PERFORM pg_sleep(0.01);
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv, v_tasks, '{"total":200}'::jsonb)
    RETURNING id INTO v_run;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer IS DISTINCT FROM '{"ok": true, "on": true}'::jsonb THEN RAISE EXCEPTION '(c): a passed run: %', v_answer; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval AND l.ai_approval_tasks = jsonb_build_array(s_tr, s_rv) AND l.ai_approval_shut_at IS NULL) THEN
      RAISE EXCEPTION '(c): the switch did not open with the run''s two stamps';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval' AND a.actor_id = v_staff AND a.entity_type = 'languages' AND a.entity_id = v_lang
          AND a.meta ->> 'lang' = v_lang AND (a.meta ->> 'on')::boolean AND a.meta ->> 'run' = v_run::text) <> 1 THEN
      RAISE EXCEPTION '(c): the opening has no audit row naming the language, on and the run';
    END IF;

    -- evidence closes the switch after the run finished: that run is outdated, and a newer passed run opens it again with its own stamps
    PERFORM pg_sleep(0.01);
    IF NOT public.translation_ai_approval_shut(v_lang, v_staff, 'test', NULL) THEN RAISE EXCEPTION '(c): the closer did not close an open switch'; END IF;
    PERFORM pg_sleep(0.01);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'testNotPassed:outdated' THEN RAISE EXCEPTION '(c): an outdated run: %', v_answer; END IF;
    IF EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND (l.ai_approval OR l.ai_approval_tasks IS NOT NULL)) THEN
      RAISE EXCEPTION '(c): the outdated refusal opened the switch';
    END IF;
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv2, v_tasks2, '{"total":200}'::jsonb)
    RETURNING id INTO v_run;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer IS DISTINCT FROM '{"ok": true, "on": true}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval AND l.ai_approval_tasks = jsonb_build_array(s_tr, s_rv2)) THEN
      RAISE EXCEPTION '(c): a newer passed run did not open the switch with its own stamps: %', v_answer;
    END IF;

    -- off: the switch and its stamps are cleared, the closing time stays, one audit row (on false, no run)
    SELECT l.ai_approval_shut_at INTO v_shut FROM public.languages l WHERE l.code = v_lang;
    IF v_shut IS NULL THEN RAISE EXCEPTION '(c): the proof has no closing time to keep'; END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, false);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer IS DISTINCT FROM '{"ok": true, "on": false}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at = v_shut) THEN
      RAISE EXCEPTION '(c): off did not clear the switch and its stamps and keep the closing time: %', v_answer;
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang
          AND NOT (a.meta ->> 'on')::boolean AND a.meta -> 'run' = 'null'::jsonb) <> 1 THEN
      RAISE EXCEPTION '(c): off has no audit row';
    END IF;
    -- off again: the row stays as it is
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, false);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer IS DISTINCT FROM '{"ok": true, "on": false}'::jsonb OR (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION '(c): off on a switch that is off changed the row: %', v_answer;
    END IF;

    -- the gate: no caller, a member, a viewer, and a manager with no second factor in the session — nothing written, the dial not spent
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval';
    SELECT coalesce(sum(count), 0) INTO v_dial FROM public.rate_limits WHERE key IN (v_plain::text, v_view::text) AND action = 'staff_config';
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'notSignedIn' OR current_setting('response.status', true) IS DISTINCT FROM '401' THEN
      RAISE EXCEPTION '(c): no caller: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_plain, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' OR current_setting('response.status', true) IS DISTINCT FROM '403' THEN
      RAISE EXCEPTION '(c): a member: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_view, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' OR current_setting('response.status', true) IS DISTINCT FROM '403' THEN
      RAISE EXCEPTION '(c): a viewer: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', c_aal1, true);
    v_failed := false;
    BEGIN
      v_answer := public.admin_set_language_ai_approval(v_lang, true);
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_failed := true;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF NOT v_failed THEN RAISE EXCEPTION '(c): a manager with no second factor in the session was not stopped by the step-up'; END IF;
    IF (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval') <> v_n
       OR (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key IN (v_plain::text, v_view::text) AND action = 'staff_config') <> v_dial THEN
      RAISE EXCEPTION '(c): a refused caller wrote something or spent the dial';
    END IF;

    -- the value and the language: the gate cleared; each refusal spends the dial once (INC-844) and writes nothing
    PERFORM set_config('request.jwt.claims', c_staff, true);
    SELECT coalesce(sum(count), 0) INTO v_dial FROM public.rate_limits WHERE key = v_staff::text AND action = 'staff_config';
    v_answer := public.admin_set_language_ai_approval(v_lang, NULL);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:on' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(c): a null value: %', v_answer;
    END IF;
    v_answer := public.admin_set_language_ai_approval('zz-' || v_hex, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badLanguage' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(c): an unknown language: %', v_answer;
    END IF;
    v_answer := public.admin_set_language_ai_approval(NULL, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badLanguage' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(c): no language: %', v_answer;
    END IF;
    v_answer := public.admin_set_language_ai_approval(v_base, true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'baseLocked' OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
      RAISE EXCEPTION '(c): the base language: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key = v_staff::text AND action = 'staff_config') <> v_dial + 4 THEN
      RAISE EXCEPTION '(c): the four refusals did not spend the dial once each';
    END IF;
    IF (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval') <> v_n THEN
      RAISE EXCEPTION '(c): a value or language refusal wrote something';
    END IF;

    -- the dial's own refusal: a caller whose dial allows one call; nothing written by the refused one
    PERFORM set_config('request.jwt.claims', c_slow, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, false);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(c): the slow caller''s first call: %', v_answer; END IF;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval';
    PERFORM set_config('request.jwt.claims', c_slow, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, false);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF split_part(v_answer ->> 'message', ':', 1) IS DISTINCT FROM 'rateLimited' OR current_setting('response.status', true) IS DISTINCT FROM '429'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval') <> v_n THEN
      RAISE EXCEPTION '(c): the dial''s refusal: %', v_answer;
    END IF;

    -- ---------------------------------------------------------------- (d) the verdicts under the switch: an interface text and a catalogue name
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL, ai_approval_shut_at = NULL WHERE code IN (v_lang, v_lang2);
    DELETE FROM public.translation_test_runs WHERE lang_code IN (v_lang, v_lang2);
    FOR i IN 1..9 LOOP
      INSERT INTO public.ui_translations (key, lang_code, value, status, machine) VALUES (v_tag || '.k.u' || i, v_base, 'Base u' || i, 'approved', false);
    END LOOP;
    FOR i IN 1..5 LOOP
      INSERT INTO public.attributes (id, attr_key, name_en, attr_type, options)
      VALUES (v_aid[i], 'e2e_mig_s2t4d_' || substr(replace(v_aid[i]::text, '-', ''), 1, 12), 'Scratch label ' || i, 'single_select', '[]'::jsonb);
    END LOOP;
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    SELECT v_tag || '.k.u' || i, v_lang, 'U' || i || ' text', 'machine', true, v_staff FROM generate_series(1, 9) i;
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
    SELECT 'attribute', v_aid[i], 'label', v_lang, 'E' || i || ' text', 'machine', true, v_staff FROM generate_series(1, 5) i;
    -- the test passes: the switch opens with its two stamps
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv, v_tasks, '{"total":200}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(d): the switch did not open: %', v_answer; END IF;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang;
    SELECT count(*) INTO v_n2 FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang
       AND a.meta ->> 'why' = 'tasks' AND a.meta -> 'detail' -> 'opened' = v_tasks AND a.meta -> 'detail' -> 'came' = v_tasks2;

    -- a passed note with the run's stamps is approved (the order and an extra stamp do not matter), with the revision row and the audit row of part 3
    v_text := public.ui_translation_verdict(v_tag || '.k.u1', v_lang, 'U1 text', 'Base u1', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.u1' AND lang_code = v_lang;
    IF v_text <> 'approved' OR v_row.status <> 'approved' OR v_row.approved_by IS NOT NULL OR v_row.approved_kind IS DISTINCT FROM 'ai'
       OR v_row.ai_approved_value IS DISTINCT FROM 'U1 text' OR v_row.ai_note -> 'tasks' IS DISTINCT FROM v_tasks THEN
      RAISE EXCEPTION '(d) u1: the run''s stamps: % / %', v_text, v_row.status;
    END IF;
    IF (SELECT count(*) FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.u1' AND r.lang_code = v_lang AND r.action = 'ai_approve' AND r.changed_by = v_staff) <> 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approve' AND a.actor_id = v_staff AND a.entity_id = v_tag || '.k.u1' AND a.meta -> 'tasks' = v_tasks) <> 1 THEN
      RAISE EXCEPTION '(d) u1: the revision row or the audit row is missing';
    END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.u2', v_lang, 'U2 text', 'Base u2', ARRAY[]::text[], 'ok', jsonb_build_array(s_rv, s_tr, s_extra), v_staff);
    IF v_text <> 'approved' THEN RAISE EXCEPTION '(d) u2: stamps in another order with an extra one answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid[1], 'label', v_lang, 'E1 text', 'Scratch label 1', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_type = 'attribute' AND entity_id = v_aid[1] AND field = 'label' AND lang_code = v_lang;
    IF v_text <> 'approved' OR v_erow.status <> 'approved' OR v_erow.approved_by IS NOT NULL OR v_erow.approved_kind IS DISTINCT FROM 'ai'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'entity_translation.ai_approve' AND a.actor_id = v_staff AND a.entity_id = v_aid[1]::text AND a.meta -> 'tasks' = v_tasks) <> 1 THEN
      RAISE EXCEPTION '(d) e1: the catalogue name with the run''s stamps: %', v_text;
    END IF;

    -- a held note, whatever its stamps, leaves the switch on and writes no closing
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    v_text := public.ui_translation_verdict(v_tag || '.k.u3', v_lang, 'U3 text', 'Base u3', ARRAY['placeholders'], 'ok', v_tasks2, v_staff);
    IF v_text <> 'held' THEN RAISE EXCEPTION '(d) u3: a held note with other stamps answered %', v_text; END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.u3', v_lang, 'U3 text', 'Base u3', ARRAY[]::text[], 'meaning', jsonb_build_array(s_tr), v_staff);
    IF v_text <> 'held' THEN RAISE EXCEPTION '(d) u3: a review that is not ok, with a stamp short, answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid[5], 'label', v_lang, 'E5 text', 'Scratch label 5', ARRAY['placeholders'], 'ok', jsonb_build_array(s_tr), v_staff);
    IF v_text <> 'held' THEN RAISE EXCEPTION '(d) e5: a held catalogue note with other stamps answered %', v_text; END IF;
    IF (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n THEN
      RAISE EXCEPTION '(d): a held note closed the switch';
    END IF;

    -- a flagged row is never approved here, and it leaves the switch on whatever its stamps
    UPDATE public.ui_translations SET flagged = true WHERE key = v_tag || '.k.u4' AND lang_code = v_lang;
    UPDATE public.entity_translations SET flagged = true WHERE entity_type = 'attribute' AND entity_id = v_aid[2] AND field = 'label' AND lang_code = v_lang;
    v_text := public.ui_translation_verdict(v_tag || '.k.u4', v_lang, 'U4 text', 'Base u4', ARRAY[]::text[], 'ok', v_tasks2, v_staff);
    IF v_text <> 'passed' THEN RAISE EXCEPTION '(d) u4: a flagged row with other stamps answered %', v_text; END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.u4', v_lang, 'U4 text', 'Base u4', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'passed' THEN RAISE EXCEPTION '(d) u4: a flagged row with the run''s stamps answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid[2], 'label', v_lang, 'E2 text', 'Scratch label 2', ARRAY[]::text[], 'ok', v_tasks2, v_staff);
    IF v_text <> 'passed' THEN RAISE EXCEPTION '(d) e2: a flagged catalogue name with other stamps answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid[2], 'label', v_lang, 'E2 text', 'Scratch label 2', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'passed' THEN RAISE EXCEPTION '(d) e2: a flagged catalogue name with the run''s stamps answered %', v_text; END IF;
    IF (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION '(d): a flagged row changed the language: % / %', (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang), v_before;
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n THEN
      RAISE EXCEPTION '(d): a flagged row wrote a closing audit row';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ui_translations t WHERE t.key = v_tag || '.k.u4' AND t.lang_code = v_lang AND t.status = 'approved')
       OR EXISTS (SELECT 1 FROM public.entity_translations t WHERE t.entity_id = v_aid[2] AND t.lang_code = v_lang AND t.status = 'approved') THEN
      RAISE EXCEPTION '(d): a flagged row was approved';
    END IF;

    -- a stale verdict (another source) leaves the switch on
    v_text := public.ui_translation_verdict(v_tag || '.k.u5', v_lang, 'U5 text', 'Another English text', ARRAY[]::text[], 'ok', v_tasks2, v_staff);
    IF v_text <> 'stale' OR (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION '(d) u5: a stale verdict: %', v_text;
    END IF;

    -- a passed note that meets another version of the reviewer: passed, the switch is closed with its closing time, one audit row, and the door then says outdated
    v_text := public.ui_translation_verdict(v_tag || '.k.u5', v_lang, 'U5 text', 'Base u5', ARRAY[]::text[], 'ok', v_tasks2, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.u5' AND lang_code = v_lang;
    IF v_text <> 'passed' OR v_row.status <> 'machine' OR v_row.approved_kind IS NOT NULL OR v_row.ai_approved_value IS NOT NULL
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION '(d) u5: another reviewer version: % / %', v_text, v_row.status;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at IS NOT NULL) THEN
      RAISE EXCEPTION '(d) u5: the switch was not closed by another reviewer version';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n + 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang
             AND a.meta ->> 'why' = 'tasks' AND a.meta -> 'detail' -> 'opened' = v_tasks AND a.meta -> 'detail' -> 'came' = v_tasks2) <> v_n2 + 1 THEN
      RAISE EXCEPTION '(d) u5: the closing has no audit row: n=% rows=%', v_n, (SELECT jsonb_agg(a.meta) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang);
    END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'message' IS DISTINCT FROM 'testNotPassed:outdated' THEN RAISE EXCEPTION '(d) u5: the door after the closing: %', v_answer; END IF;
    v_n := v_n + 1;

    -- with the switch off a passed note is passed and nothing is written, the closing included
    SELECT to_jsonb(l) INTO v_before FROM public.languages l WHERE l.code = v_lang;
    v_text := public.ui_translation_verdict(v_tag || '.k.u6', v_lang, 'U6 text', 'Base u6', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'passed' OR (SELECT to_jsonb(l) FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n THEN
      RAISE EXCEPTION '(d) u6: a passed note with the switch off: %', v_text;
    END IF;

    -- a newer passed run opens the switch again with its own stamps; the verdict with those stamps is approved
    PERFORM pg_sleep(0.01);
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv2, v_tasks2, '{"total":200}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval AND l.ai_approval_tasks = v_tasks2) THEN
      RAISE EXCEPTION '(d) u7: a newer passed run did not open the switch: %', v_answer;
    END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.u7', v_lang, 'U7 text', 'Base u7', ARRAY[]::text[], 'ok', v_tasks2, v_staff);
    IF v_text <> 'approved' THEN RAISE EXCEPTION '(d) u7: the newer run''s stamps answered %', v_text; END IF;

    -- a passed note with no stamps (an empty list, then none at all) closes the switch each time
    FOR i IN 8..9 LOOP
      v_text := public.ui_translation_verdict(v_tag || '.k.u' || i, v_lang, 'U' || i || ' text', 'Base u' || i, ARRAY[]::text[], 'ok',
                                              CASE WHEN i = 8 THEN '[]'::jsonb ELSE NULL END, v_staff);
      IF v_text <> 'passed'
         OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at IS NOT NULL)
         OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n + 1 THEN
        RAISE EXCEPTION '(d) u%: a passed note with no stamps: %', i, v_text;
      END IF;
      v_n := v_n + 1;
      IF i = 8 THEN
        PERFORM pg_sleep(0.01);
        INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
        VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv2, v_tasks2, '{"total":200}'::jsonb);
        PERFORM set_config('request.jwt.claims', c_staff, true);
        v_answer := public.admin_set_language_ai_approval(v_lang, true);
        PERFORM set_config('request.jwt.claims', '{}', true);
        IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(d) u8: the switch did not open again: %', v_answer; END IF;
      END IF;
    END LOOP;

    -- the catalogue name, the same: another reviewer version closes the switch, the run's stamps approve
    PERFORM pg_sleep(0.01);
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv2, v_tasks2, '{"total":200}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(d) e3: the switch did not open again: %', v_answer; END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid[3], 'label', v_lang, 'E3 text', 'Scratch label 3', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_type = 'attribute' AND entity_id = v_aid[3] AND field = 'label' AND lang_code = v_lang;
    IF v_text <> 'passed' OR v_erow.status <> 'machine' OR v_erow.approved_kind IS NOT NULL OR v_erow.ai_note ->> 'passed' IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at IS NOT NULL)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang) <> v_n + 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.meta ->> 'lang' = v_lang AND a.meta -> 'detail' -> 'came' = v_tasks
             AND a.meta -> 'detail' -> 'opened' = v_tasks2) <> 1 THEN
      RAISE EXCEPTION '(d) e3: the catalogue name under another reviewer version: %', v_text;
    END IF;
    v_n := v_n + 1;
    PERFORM pg_sleep(0.01);
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_staff, 'passed', clock_timestamp(), clock_timestamp(), s_tr, s_rv2, v_tasks2, '{"total":200}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_language_ai_approval(v_lang, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION '(d) e4: the switch did not open again: %', v_answer; END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid[4], 'label', v_lang, 'E4 text', 'Scratch label 4', ARRAY[]::text[], 'ok', v_tasks2, v_staff);
    IF v_text <> 'approved' OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval AND l.ai_approval_tasks = v_tasks2) THEN
      RAISE EXCEPTION '(d) e4: the catalogue name with the run''s stamps: %', v_text;
    END IF;

    -- the standing lint still answers 0: the mark's writers are unchanged
    SELECT e INTO v_lint FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers';
    IF v_lint IS NULL OR v_lint ->> 'level' <> 'ERROR' OR (v_lint ->> 'count')::int <> 0 THEN
      RAISE EXCEPTION '(d) the lint translation_ai_mark_writers: %', v_lint;
    END IF;

    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'stage2-t4-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t4-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206040300') ON CONFLICT DO NOTHING;
