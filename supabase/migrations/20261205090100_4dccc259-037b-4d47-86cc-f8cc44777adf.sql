-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 2, file 2 of 3 — WHO APPROVED A TEXT, AND THE CHECKS' VERDICT (ACT-037; DEC-565, DEC-575, DEC-577; brief
-- docs/governance/briefs/cursor-stage2-t2.md, Part B). Every translated text says who approved it, a person or the AI's checks, truly after
-- every writer: three columns on the two translation tables (ai_approved_value, ai_note, approved_kind generated), one trigger function
-- (translation_ai_mark) as the tables' own law on both, languages.ai_approval (off), the note's maker (translation_verdict_note) and the two
-- verdict functions the service role alone runs (ui_translation_verdict, entity_translation_verdict). None of the twenty-two writers of the
-- two tables is redeclared. The lint that names any other writer of the column is file 3. Proofs on scratch rows in a scratch language under
-- a sentinel rollback, each writer run as a scratch staff caller in the form its last declaration's proofs use.

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261205100000') THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 2: the previous file''s mark (20261205100000, cursor-stage2-t2 file 1) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name IN ('ui_translations', 'entity_translations')
                AND column_name IN ('ai_approved_value', 'ai_note', 'approved_kind'))
     OR EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'languages' AND column_name = 'ai_approval') THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 2: a column of the mark already exists';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY[
    'public.translation_ai_mark()',
    'public.translation_verdict_note(text[],text,jsonb)',
    'public.ui_translation_verdict(text,text,text,text[],text,jsonb,uuid)',
    'public.entity_translation_verdict(text,uuid,text,text,text,text[],text,jsonb,uuid)'] LOOP
    IF to_regprocedure(v_fn) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-t2 file 2: % already exists', v_fn;
    END IF;
  END LOOP;
  IF to_regclass('public.ui_translation_revisions') IS NULL OR to_regclass('public.audit_log') IS NULL
     OR to_regprocedure('public.admin_save_translation(text,text,text)') IS NULL
     OR to_regprocedure('public.admin_import_translations(text,jsonb)') IS NULL
     OR to_regprocedure('public.admin_undo_import(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 2: the revision table, the audit log and the save, import and undo doors must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the columns (the generated one last: it reads the other two)
ALTER TABLE public.ui_translations
  ADD COLUMN ai_approved_value text,
  ADD COLUMN ai_note jsonb;
ALTER TABLE public.ui_translations
  ADD COLUMN approved_kind text GENERATED ALWAYS AS (
    CASE WHEN status <> 'approved' THEN NULL
         WHEN machine AND approved_by IS NULL AND value = ai_approved_value THEN 'ai'
         ELSE 'person' END) STORED;
ALTER TABLE public.entity_translations
  ADD COLUMN ai_approved_value text,
  ADD COLUMN ai_note jsonb;
ALTER TABLE public.entity_translations
  ADD COLUMN approved_kind text GENERATED ALWAYS AS (
    CASE WHEN status <> 'approved' THEN NULL
         WHEN machine AND approved_by IS NULL AND value = ai_approved_value THEN 'ai'
         ELSE 'person' END) STORED;

COMMENT ON COLUMN public.ui_translations.ai_approved_value IS
  'Stage 2 (DEC-575): the text the AI''s checks approved for this row; null until then. Written only by the service side (the verdict functions), never by a caller with an id.';
COMMENT ON COLUMN public.ui_translations.ai_note IS
  'Stage 2 (DEC-575): what the checks said about the row''s present text (passed, codes, review, tasks, at); null when nothing was said. Cleared when the text changes.';
COMMENT ON COLUMN public.ui_translations.approved_kind IS
  'Stage 2 (DEC-575): who approved the text — ai when the row is approved, machine-made, has no approver and its value is the text the checks approved; person for every other approved row; null when the row is not approved. Generated, never written.';
COMMENT ON COLUMN public.entity_translations.ai_approved_value IS
  'Stage 2 (DEC-575): the text the AI''s checks approved for this row; null until then. Written only by the service side (the verdict functions), never by a caller with an id.';
COMMENT ON COLUMN public.entity_translations.ai_note IS
  'Stage 2 (DEC-575): what the checks said about the row''s present text (passed, codes, review, tasks, at); null when nothing was said. Cleared when the text changes.';
COMMENT ON COLUMN public.entity_translations.approved_kind IS
  'Stage 2 (DEC-575): who approved the text — ai when the row is approved, machine-made, has no approver and its value is the text the checks approved; person for every other approved row; null when the row is not approved. Generated, never written.';

-- ------------------------------------------------------------ 2. languages.ai_approval (nothing in this part turns it on)
ALTER TABLE public.languages
  ADD COLUMN ai_approval boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.languages.ai_approval IS
  'Stage 2 (DEC-575): whether a text the AI''s checks pass goes live with no person. False by default; set by the switch door after a passed test.';

-- ------------------------------------------------------------ 3. the tables' own law: one trigger function for both tables
CREATE FUNCTION public.translation_ai_mark()
 RETURNS trigger
 LANGUAGE plpgsql
 VOLATILE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  -- the service side as the state law reads it: no caller's id and a role that is not anon
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
BEGIN
  -- 1. who may write the two columns: a statement that sets or changes either is refused unless the caller is the service side
  IF TG_OP = 'INSERT' THEN
    IF (NEW.ai_approved_value IS NOT NULL OR NEW.ai_note IS NOT NULL) AND NOT v_service THEN
      RAISE EXCEPTION 'translation_ai_mark: only the service side writes ai_approved_value and ai_note';
    END IF;
    RETURN NEW;
  END IF;
  IF NOT v_service
     AND (NEW.ai_approved_value IS DISTINCT FROM OLD.ai_approved_value OR NEW.ai_note IS DISTINCT FROM OLD.ai_note) THEN
    RAISE EXCEPTION 'translation_ai_mark: only the service side writes ai_approved_value and ai_note';
  END IF;

  -- 2. a note is about the present text: an update that changes the value and does not itself set the note clears it
  IF NEW.value IS DISTINCT FROM OLD.value AND NEW.ai_note IS NOT DISTINCT FROM OLD.ai_note THEN
    NEW.ai_note := NULL;
  END IF;

  -- 3. a person's approval retires the AI's mark: the row stays approved with an approver, keeps its value, and is newly approved
  IF NEW.status = 'approved' AND NEW.approved_by IS NOT NULL AND NEW.value IS NOT DISTINCT FROM OLD.value
     AND (OLD.status <> 'approved' OR NEW.approved_by IS DISTINCT FROM OLD.approved_by
          OR NEW.approved_at IS DISTINCT FROM OLD.approved_at) THEN
    NEW.ai_approved_value := NULL;
  END IF;

  -- 4. a restore of the text the checks approved restores their mark: no approver
  IF NEW.value IS DISTINCT FROM OLD.value AND NEW.status = 'approved' AND NEW.machine
     AND NEW.ai_approved_value IS NOT NULL AND NEW.value = NEW.ai_approved_value THEN
    NEW.approved_by := NULL;
  END IF;
  RETURN NEW;
END $function$;
COMMENT ON FUNCTION public.translation_ai_mark() IS
  'Stage 2 (DEC-575): the two translation tables'' own law for who approved a text, a BEFORE INSERT OR UPDATE trigger function in four rules — (1) only the service side writes ai_approved_value and ai_note; (2) a changed value clears a note the statement did not set; (3) a person''s new approval of the same value clears ai_approved_value; (4) a restore of the approved value on an approved machine row clears the approver. Closed to browser roles.';
REVOKE ALL ON FUNCTION public.translation_ai_mark() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_ai_mark() TO service_role;

CREATE TRIGGER ui_translations_ai_mark
  BEFORE INSERT OR UPDATE ON public.ui_translations
  FOR EACH ROW EXECUTE FUNCTION public.translation_ai_mark();
CREATE TRIGGER entity_translations_ai_mark
  BEFORE INSERT OR UPDATE ON public.entity_translations
  FOR EACH ROW EXECUTE FUNCTION public.translation_ai_mark();

-- ------------------------------------------------------------ 4. the note's maker (codes from a closed list of shapes, a review from a closed list, tasks as labels)
CREATE FUNCTION public.translation_verdict_note(p_codes text[], p_review text, p_tasks jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_codes text[] := COALESCE(p_codes, '{}'::text[]);
  v_tasks jsonb  := COALESCE(p_tasks, '[]'::jsonb);
  v_code  text;
  v_task  jsonb;
BEGIN
  IF cardinality(v_codes) > 20 THEN
    RAISE EXCEPTION 'translation_verdict_note: more than 20 codes';
  END IF;
  FOREACH v_code IN ARRAY v_codes LOOP
    IF v_code IS NULL OR v_code !~ '^[a-z][A-Za-z0-9]{0,39}$' THEN
      RAISE EXCEPTION 'translation_verdict_note: a code is a short word of letters and digits starting with a lowercase letter';
    END IF;
  END LOOP;
  IF p_review IS NOT NULL AND p_review NOT IN ('ok', 'meaning', 'term', 'tone', 'grammar', 'untranslated', 'other') THEN
    RAISE EXCEPTION 'translation_verdict_note: the review is not one of the allowed words';
  END IF;
  IF jsonb_typeof(v_tasks) <> 'array' OR jsonb_array_length(v_tasks) > 4 THEN
    RAISE EXCEPTION 'translation_verdict_note: tasks are an array of at most four objects';
  END IF;
  FOR v_task IN SELECT e.value FROM jsonb_array_elements(v_tasks) AS e(value) LOOP
    IF jsonb_typeof(v_task) <> 'object'
       OR (SELECT count(*) FROM jsonb_object_keys(v_task)) <> 3
       OR NOT (v_task ? 'task' AND v_task ? 'version' AND v_task ? 'model')
       OR jsonb_typeof(v_task -> 'task') <> 'string' OR (v_task ->> 'task') !~ '^[a-z][a-z0-9_]{0,39}$'
       OR jsonb_typeof(v_task -> 'version') <> 'number' OR (v_task ->> 'version') !~ '^[1-9][0-9]{0,3}$'
       OR jsonb_typeof(v_task -> 'model') <> 'string' OR (v_task ->> 'model') !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$' THEN
      RAISE EXCEPTION 'translation_verdict_note: a task is an object of task, version and model';
    END IF;
  END LOOP;
  RETURN jsonb_build_object(
    'passed', (cardinality(v_codes) = 0 AND COALESCE(p_review = 'ok', false)),
    'codes', to_jsonb(v_codes),
    'review', to_jsonb(p_review),
    'tasks', v_tasks,
    'at', to_jsonb(now()));
END $function$;
COMMENT ON FUNCTION public.translation_verdict_note(text[], text, jsonb) IS
  'Stage 2 (DEC-575): makes the note of a verdict from codes (at most 20, each a short lowercase-first word of letters and digits), a review (null or one of ok, meaning, term, tone, grammar, untranslated, other) and tasks (an array of at most four objects of task, version and model; none is an empty list); refuses anything else by a plain exception; answers {passed (no code and the review ok), codes, review, tasks, at}. No browser grant.';
REVOKE ALL ON FUNCTION public.translation_verdict_note(text[], text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_verdict_note(text[], text, jsonb) TO service_role;

-- ------------------------------------------------------------ 5. the verdict functions (the service role alone; one row locked, its own)
CREATE FUNCTION public.ui_translation_verdict(p_key text, p_lang text, p_value text, p_codes text[], p_review text, p_tasks jsonb, p_actor uuid)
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
  -- a verdict speaks only about the exact text the staff member's own door just wrote
  IF v_row.status <> 'machine' OR NOT v_row.machine OR v_row.value IS DISTINCT FROM p_value
     OR v_row.updated_by IS DISTINCT FROM p_actor THEN
    RETURN 'stale';
  END IF;

  SELECT l.ai_approval INTO v_on FROM public.languages l WHERE l.code = p_lang;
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
COMMENT ON FUNCTION public.ui_translation_verdict(text, text, text, text[], text, jsonb, uuid) IS
  'Stage 2 (DEC-575): the checks'' verdict about one interface text, for the service role alone (the first act refuses any caller that is not the service side). Locks its row; gone (no row), stale (not a machine row, another text, another writer — nothing written), else writes the note and, when the note passed, the language''s ai_approval is on and the row is not flagged, approves it with no approver (state approved, ai_approved_value the value, a revision row ai_approve and an audit row naming p_actor): approved; passed (checks passed, no approval); held (not passed). Writes no text; never touches flagged or flag_note.';
REVOKE ALL ON FUNCTION public.ui_translation_verdict(text, text, text, text[], text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.ui_translation_verdict(text, text, text, text[], text, jsonb, uuid) TO service_role;

CREATE FUNCTION public.entity_translation_verdict(p_type text, p_id uuid, p_field text, p_lang text, p_value text, p_codes text[], p_review text, p_tasks jsonb, p_actor uuid)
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
  IF v_row.status <> 'machine' OR NOT v_row.machine OR v_row.value IS DISTINCT FROM p_value
     OR v_row.updated_by IS DISTINCT FROM p_actor THEN
    RETURN 'stale';
  END IF;

  SELECT l.ai_approval INTO v_on FROM public.languages l WHERE l.code = p_lang;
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
COMMENT ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text[], text, jsonb, uuid) IS
  'Stage 2 (DEC-575): the checks'' verdict about one catalogue name translation, for the service role alone, in the form of ui_translation_verdict (gone, stale, approved, passed, held) without a revision row; the audit row is entity_translation.ai_approve naming p_actor.';
REVOKE ALL ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text[], text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text[], text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 6. PROOFS
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-s2t2b-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_base    text := public.language_code('base');
  v_staff   uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_role    uuid := gen_random_uuid();
  c_staff   text;
  v_eid1    uuid := gen_random_uuid();
  v_eid2    uuid := gen_random_uuid();
  v_eid3    uuid := gen_random_uuid();
  v_eid4    uuid := gen_random_uuid();
  v_tasks   jsonb := '[{"task":"translation","version":1,"model":"gemini-3.5-flash-lite"}]'::jsonb;
  v_answer  jsonb;
  v_msg     text;
  v_text    text;
  v_sql     text;
  v_fn      text;
  v_expect  text;
  v_vol     text;
  v_def     boolean;
  v_res     text;
  v_table   text;
  v_row     public.ui_translations%ROWTYPE;
  v_erow    public.entity_translations%ROWTYPE;
  v_n       bigint;
  v_n2      bigint;
  v_batch   uuid;
  v_key     text;
BEGIN
  BEGIN
    -- ---------------------------------------------------------------- (g) the day-of-apply count, before any scratch row: every approved row reads person
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.ui_translations WHERE approved_kind = 'ai' OR ai_approved_value IS NOT NULL OR ai_note IS NOT NULL)
       OR EXISTS (SELECT 1 FROM public.entity_translations WHERE approved_kind = 'ai' OR ai_approved_value IS NOT NULL OR ai_note IS NOT NULL) THEN
      RAISE EXCEPTION '(g): a row reads ai or holds a value or a note on the day of the apply';
    END IF;
    IF (SELECT count(*) FROM public.ui_translations WHERE status = 'approved') <> (SELECT count(*) FROM public.ui_translations WHERE approved_kind = 'person')
       OR (SELECT count(*) FROM public.entity_translations WHERE status = 'approved') <> (SELECT count(*) FROM public.entity_translations WHERE approved_kind = 'person')
       OR EXISTS (SELECT 1 FROM public.ui_translations WHERE status <> 'approved' AND approved_kind IS NOT NULL)
       OR EXISTS (SELECT 1 FROM public.entity_translations WHERE status <> 'approved' AND approved_kind IS NOT NULL) THEN
      RAISE EXCEPTION '(g): an approved row does not read person, or a row that is not approved reads a kind';
    END IF;

    -- ---------------------------------------------------------------- scratch rows
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false), (v_lang2, v_tag || ' two', v_tag || ' twos', true, false);
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_other, v_tag || '-other@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    INSERT INTO public.roles (id, name, description) VALUES (v_role, v_tag || '-staff', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action IN ('view', 'update', 'machine', 'approve', 'manage');
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 5 THEN
      RAISE EXCEPTION 'setup: a translations permission of the staff role is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT v_staff, d.action, 1000 FROM public.rate_dials d;
    c_staff := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;

    -- the base text of every scratch key
    FOREACH v_expect IN ARRAY ARRAY['save', 'mach', 'person', 'sync5', 'sync6', 'sync7', 'clear', 'c1', 'c2', 'c3', 'c3b', 'c3c', 'c3d', 'c4a', 'c4b', 'c4c',
                                    'c6', 'imp', 'all1', 'all2', 'all3', 'd1', 'p1'] LOOP
      INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
      VALUES (v_tag || '.k.' || v_expect, v_base, 'Base ' || v_expect, 'approved', false);
    END LOOP;

    -- ---------------------------------------------------------------- (a) the catalogue: functions, columns, triggers
    FOR v_fn, v_expect, v_vol, v_def, v_res IN
      SELECT * FROM (VALUES
        ('translation_ai_mark()', '9a71cb5e7c4c09770868824939f42e54', 'v', false, 'trigger'),
        ('translation_verdict_note(text[],text,jsonb)', '0caf3c1efb54594d3d6268474e128c45', 's', false, 'jsonb'),
        ('ui_translation_verdict(text,text,text,text[],text,jsonb,uuid)', '508398e906a4697826e5d8f61f5e421d', 'v', true, 'text'),
        ('entity_translation_verdict(text,uuid,text,text,text,text[],text,jsonb,uuid)', '19c498d3f4e00bf7784c7cac83378046', 'v', true, 'text')) AS f(a, b, c, d, e)
    LOOP
      IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure) <> v_expect THEN
        RAISE EXCEPTION '(a): the body of % is not the written one', v_fn;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure
                        AND p.provolatile::text = v_vol AND p.prosecdef = v_def AND pg_get_function_result(p.oid) = v_res
                        AND p.proconfig::text = '{search_path=public}') THEN
        RAISE EXCEPTION '(a): the header of % is not the written one', v_fn;
      END IF;
      IF has_function_privilege('anon', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('public', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('authenticated', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('service_role', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION '(a): the grants of % are wrong: no browser role runs it, the service role does', v_fn;
      END IF;
    END LOOP;
    FOREACH v_table IN ARRAY ARRAY['ui_translations', 'entity_translations'] LOOP
      IF (SELECT count(*) FROM pg_attribute a
           WHERE a.attrelid = ('public.' || v_table)::regclass AND NOT a.attisdropped
             AND ((a.attname = 'ai_approved_value' AND a.atttypid = 'text'::regtype AND a.attgenerated = '' AND NOT a.attnotnull)
               OR (a.attname = 'ai_note' AND a.atttypid = 'jsonb'::regtype AND a.attgenerated = '' AND NOT a.attnotnull)
               OR (a.attname = 'approved_kind' AND a.atttypid = 'text'::regtype AND a.attgenerated = 's'))) <> 3 THEN
        RAISE EXCEPTION '(a): the three columns of % are not as written (the third generated and stored)', v_table;
      END IF;
      IF (SELECT count(*) FROM pg_trigger g
           WHERE g.tgrelid = ('public.' || v_table)::regclass AND g.tgname = v_table || '_ai_mark' AND NOT g.tgisinternal
             AND g.tgfoid = 'public.translation_ai_mark()'::regprocedure AND g.tgtype = 23 AND g.tgenabled = 'O') <> 1 THEN
        RAISE EXCEPTION '(a): the trigger of % is not a row-level BEFORE INSERT OR UPDATE trigger of translation_ai_mark', v_table;
      END IF;
      -- the generated column is never written
      BEGIN
        EXECUTE format('UPDATE public.%I SET approved_kind = %L WHERE false', v_table, 'ai');
        RAISE EXCEPTION '(a): approved_kind of % was assigned', v_table;
      EXCEPTION WHEN SQLSTATE '428C9' THEN
        NULL;
      END;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM pg_attribute a JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
                    WHERE a.attrelid = 'public.languages'::regclass AND a.attname = 'ai_approval' AND a.atttypid = 'boolean'::regtype
                      AND a.attnotnull AND pg_get_expr(d.adbin, d.adrelid) = 'false') THEN
      RAISE EXCEPTION '(a): languages.ai_approval is not a boolean, not null, false by default';
    END IF;
    IF EXISTS (SELECT 1 FROM public.languages WHERE ai_approval AND code IN (v_lang, v_lang2)) THEN
      RAISE EXCEPTION '(a): a new language holds the switch on';
    END IF;

    -- ---------------------------------------------------------------- (b) the mark after each writer, by the consumers list
    -- b1: a save — the person's text, no mark, the note cleared; the AI's value stays (the row is edited, not approved)
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value, ai_note)
    VALUES (v_tag || '.k.save', v_lang, 'V save', 'approved', true, v_staff, now(), 'V save', '{"passed":true}'::jsonb);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.save' AND lang_code = v_lang;
    IF v_row.approved_kind IS DISTINCT FROM 'ai' THEN RAISE EXCEPTION '(b) b1: the planted row does not read ai (%)', v_row.approved_kind; END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_save_translation(v_tag || '.k.save', v_lang, 'W save');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.save' AND lang_code = v_lang;
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_row.status <> 'edited' OR v_row.machine OR v_row.approved_kind IS NOT NULL
       OR v_row.ai_note IS NOT NULL OR v_row.value <> 'W save' THEN
      RAISE EXCEPTION '(b) b1: a save: % / %', v_answer, v_row.approved_kind;
    END IF;

    -- b2: a machine write — machine-made, no mark, the note cleared
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value, ai_note)
    VALUES (v_tag || '.k.mach', v_lang, 'V mach', 'approved', true, v_staff, now(), 'V mach', '{"passed":true}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_machine_translation(v_tag || '.k.mach', v_lang, 'X mach');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.mach' AND lang_code = v_lang;
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_row.status <> 'machine' OR NOT v_row.machine OR v_row.approved_kind IS NOT NULL
       OR v_row.ai_note IS NOT NULL OR v_row.value <> 'X mach' THEN
      RAISE EXCEPTION '(b) b2: a machine write: % / %', v_answer, v_row.approved_kind;
    END IF;

    -- b3: a person's approval of a machine text reads person
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.person', v_lang, 'M person', 'machine', true, v_staff);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_translation_status(v_tag || '.k.person', v_lang, 'approve');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.person' AND lang_code = v_lang;
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_row.approved_kind IS DISTINCT FROM 'person' OR v_row.approved_by IS DISTINCT FROM v_staff THEN
      RAISE EXCEPTION '(b) b3: a person''s approval: % / %', v_answer, v_row.approved_kind;
    END IF;

    -- b4: approve-all — every text it approves reads person
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.all1', v_lang2, 'M all1', 'machine', true, v_staff),
           (v_tag || '.k.all2', v_lang2, 'E all2', 'edited', false, v_staff),
           (v_tag || '.k.all3', v_lang2, 'M all3', 'machine', true, v_staff);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_approve_all_translations(v_lang2);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_answer IS NULL OR (SELECT count(*) FROM public.ui_translations WHERE lang_code = v_lang2 AND approved_kind = 'person') <> 3
       OR EXISTS (SELECT 1 FROM public.ui_translations WHERE lang_code = v_lang2 AND approved_kind IS DISTINCT FROM 'person') THEN
      RAISE EXCEPTION '(b) b4: approve-all: %', v_answer;
    END IF;

    -- b5: the sync's Amharic statement in its own form (the statement, never the door), then its orphan marking, which reads every key
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    VALUES (v_tag || '.k.sync5', v_lang, NULL, 'untranslated', false);
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value)
    VALUES (v_tag || '.k.sync6', v_lang, 'V sync6', 'approved', true, v_staff, now(), 'V sync6'),
           (v_tag || '.k.sync7', v_lang, 'V sync7', 'approved', true, v_staff, now(), 'V sync7');
    PERFORM set_config('request.jwt.claims', c_staff, true);
    UPDATE public.ui_translations t
       SET value = a.value, status = 'approved', machine = false, flagged = false,
           flag_note = NULL, updated_by = auth.uid(), updated_at = now(),
           approved_by = auth.uid(), approved_at = now()
      FROM jsonb_each_text(jsonb_build_object(v_tag || '.k.sync5', 'Am sync5', v_tag || '.k.sync7', 'Am sync7')) AS a(key, value)
     WHERE t.lang_code = v_lang AND t.key = a.key
       AND (t.status = 'untranslated' OR t.value IS NULL OR t.value = ''
            OR (t.value IS DISTINCT FROM a.value AND NOT public.ui_text_written(t.key, v_lang)));
    GET DIAGNOSTICS v_n = ROW_COUNT;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_n <> 2 THEN RAISE EXCEPTION '(b) b5: the sync''s statement touched % rows', v_n; END IF;
    -- the catalogue the marking reads holds every scratch key (their base rows stay current for the import below)
    PERFORM public.ui_sync_mark_orphans(
      (SELECT jsonb_object_agg(t.key, t.value) FROM public.ui_translations t WHERE t.lang_code = v_base AND t.key LIKE v_tag || '.k.%'));
    IF (SELECT approved_kind FROM public.ui_translations WHERE key = v_tag || '.k.sync5' AND lang_code = v_lang) IS DISTINCT FROM 'person'
       OR (SELECT approved_kind FROM public.ui_translations WHERE key = v_tag || '.k.sync7' AND lang_code = v_lang) IS DISTINCT FROM 'person'
       OR (SELECT approved_kind FROM public.ui_translations WHERE key = v_tag || '.k.sync6' AND lang_code = v_lang) IS DISTINCT FROM 'ai' THEN
      RAISE EXCEPTION '(b) b5: the sync: the Amharic texts read person and the text it did not touch keeps ai through the orphan marking';
    END IF;

    -- b6: the status door's clear — no mark, value and note gone
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value, ai_note)
    VALUES (v_tag || '.k.clear', v_lang, 'V clear', 'approved', true, v_staff, now(), 'V clear', '{"passed":true}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_translation_status(v_tag || '.k.clear', v_lang, 'clear');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.clear' AND lang_code = v_lang;
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_row.approved_kind IS NOT NULL OR v_row.ai_note IS NOT NULL OR v_row.value IS NOT NULL THEN
      RAISE EXCEPTION '(b) b6: the status door''s clear: %', v_answer;
    END IF;

    -- b7: the catalogue's imports write through the save core, and the catalogue's undos restore a captured tuple: INC-1491 as the present answer —
    -- an undo that RE-CREATES a row the import deleted writes it without ai_approved_value, so a name the checks approved reads person
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value)
    VALUES ('category', v_eid4, 'name', v_lang, 'V gone', 'approved', true, v_staff, now(), 'V gone');
    DELETE FROM public.entity_translations WHERE entity_type = 'category' AND entity_id = v_eid4 AND field = 'name' AND lang_code = v_lang;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
    VALUES ('category', v_eid4, 'name', v_lang, 'V gone', 'approved', true, auth.uid())
    ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE
      SET value = EXCLUDED.value, status = EXCLUDED.status, machine = EXCLUDED.machine, updated_by = EXCLUDED.updated_by, updated_at = now();
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT approved_kind FROM public.entity_translations WHERE entity_type = 'category' AND entity_id = v_eid4 AND field = 'name' AND lang_code = v_lang)
       IS DISTINCT FROM 'person' THEN
      RAISE EXCEPTION '(b) b7: a re-created name reads person (INC-1491)';
    END IF;

    -- ---------------------------------------------------------------- (c) the verdict
    UPDATE public.languages SET ai_approval = true WHERE code = v_lang;
    -- c1: passed with the switch on — approved, mark ai, no approver, the revision and the audit row name the actor
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, approved_by)
    VALUES (v_tag || '.k.c1', v_lang, 'C1 text', 'machine', true, v_staff, v_other);
    v_text := public.ui_translation_verdict(v_tag || '.k.c1', v_lang, 'C1 text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c1' AND lang_code = v_lang;
    IF v_text <> 'approved' OR v_row.status <> 'approved' OR v_row.approved_by IS NOT NULL OR v_row.approved_at IS NULL
       OR v_row.ai_approved_value IS DISTINCT FROM 'C1 text' OR v_row.approved_kind IS DISTINCT FROM 'ai' OR NOT v_row.machine
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'true' OR v_row.ai_note -> 'tasks' IS DISTINCT FROM v_tasks OR v_row.value <> 'C1 text' THEN
      RAISE EXCEPTION '(c) c1: passed with the switch on: % / %', v_text, v_row.approved_kind;
    END IF;
    IF (SELECT count(*) FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.c1' AND r.lang_code = v_lang AND r.action = 'ai_approve'
          AND r.changed_by = v_staff AND r.prev_status = 'machine' AND r.prev_machine AND r.prev_value = 'C1 text') <> 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approve' AND a.actor_id = v_staff AND a.entity_id = v_tag || '.k.c1'
             AND a.meta -> 'tasks' = v_tasks AND a.meta ->> 'lang' = v_lang) <> 1 THEN
      RAISE EXCEPTION '(c) c1: the revision row or the audit row naming the actor is missing';
    END IF;

    -- c2: passed with the switch off — a machine row with the note
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.c2', v_lang2, 'C2 text', 'machine', true, v_staff);
    v_text := public.ui_translation_verdict(v_tag || '.k.c2', v_lang2, 'C2 text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c2' AND lang_code = v_lang2;
    IF v_text <> 'passed' OR v_row.status <> 'machine' OR NOT v_row.machine OR v_row.approved_kind IS NOT NULL OR v_row.ai_approved_value IS NOT NULL
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'true'
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'translation.ai_approve' AND a.entity_id = v_tag || '.k.c2')
       OR EXISTS (SELECT 1 FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.c2' AND r.action = 'ai_approve') THEN
      RAISE EXCEPTION '(c) c2: passed with the switch off: % / %', v_text, v_row.status;
    END IF;

    -- c3: not passed — held, the note with its codes, flagged and flag_note untouched
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, flagged, flag_note)
    VALUES (v_tag || '.k.c3', v_lang, 'C3 text', 'machine', true, v_staff, true, 'a flag note');
    v_text := public.ui_translation_verdict(v_tag || '.k.c3', v_lang, 'C3 text', ARRAY['placeholder', 'tooLong'], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c3' AND lang_code = v_lang;
    IF v_text <> 'held' OR v_row.status <> 'machine' OR v_row.ai_note -> 'codes' IS DISTINCT FROM '["placeholder","tooLong"]'::jsonb
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'false' OR NOT v_row.flagged OR v_row.flag_note IS DISTINCT FROM 'a flag note' OR v_row.approved_kind IS NOT NULL THEN
      RAISE EXCEPTION '(c) c3: not passed: % / %', v_text, v_row.ai_note;
    END IF;
    -- a review that is not ok, and no review at all, are not a pass
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.c3c', v_lang, 'C3c text', 'machine', true, v_staff), (v_tag || '.k.c3d', v_lang, 'C3d text', 'machine', true, v_staff);
    v_text := public.ui_translation_verdict(v_tag || '.k.c3c', v_lang, 'C3c text', ARRAY[]::text[], 'meaning', v_tasks, v_staff);
    IF v_text <> 'held' THEN RAISE EXCEPTION '(c) c3: a review that is not ok answered %', v_text; END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.c3d', v_lang, 'C3d text', NULL, NULL, NULL, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c3d' AND lang_code = v_lang;
    IF v_text <> 'held' OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'false' OR v_row.ai_note -> 'tasks' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION '(c) c3: no review at all answered % with the note %', v_text, v_row.ai_note;
    END IF;
    -- a flagged row that passed with the switch on is not approved here (the status door refuses a flagged row): passed, still a machine row
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, flagged, flag_note)
    VALUES (v_tag || '.k.c3b', v_lang, 'C3b text', 'machine', true, v_staff, true, 'held by a flag');
    v_text := public.ui_translation_verdict(v_tag || '.k.c3b', v_lang, 'C3b text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c3b' AND lang_code = v_lang;
    IF v_text <> 'passed' OR v_row.status <> 'machine' OR v_row.approved_kind IS NOT NULL OR NOT v_row.flagged OR v_row.flag_note IS DISTINCT FROM 'held by a flag'
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION '(c) c3b: a flagged row that passed: % / %', v_text, v_row.status;
    END IF;

    -- c4: stale, each driven separately — the text changed since, the row not a machine row, another actor: nothing written
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.c4a', v_lang, 'C4a now', 'machine', true, v_staff),
           (v_tag || '.k.c4b', v_lang, 'C4b text', 'edited', false, v_staff),
           (v_tag || '.k.c4c', v_lang, 'C4c text', 'machine', true, v_other);
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approve';
    IF public.ui_translation_verdict(v_tag || '.k.c4a', v_lang, 'C4a before', ARRAY[]::text[], 'ok', v_tasks, v_staff) <> 'stale'
       OR public.ui_translation_verdict(v_tag || '.k.c4b', v_lang, 'C4b text', ARRAY[]::text[], 'ok', v_tasks, v_staff) <> 'stale'
       OR public.ui_translation_verdict(v_tag || '.k.c4c', v_lang, 'C4c text', ARRAY[]::text[], 'ok', v_tasks, v_staff) <> 'stale' THEN
      RAISE EXCEPTION '(c) c4: a verdict about another text, another kind of row or another writer was not stale';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ui_translations WHERE lang_code = v_lang AND key IN (v_tag || '.k.c4a', v_tag || '.k.c4b', v_tag || '.k.c4c')
                  AND (ai_note IS NOT NULL OR ai_approved_value IS NOT NULL OR status = 'approved'))
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approve') <> v_n THEN
      RAISE EXCEPTION '(c) c4: a stale verdict wrote something';
    END IF;

    -- c5: no row
    IF public.ui_translation_verdict(v_tag || '.k.none', v_lang, 'x', ARRAY[]::text[], 'ok', v_tasks, v_staff) <> 'gone' THEN
      RAISE EXCEPTION '(c) c5: a verdict about no row was not gone';
    END IF;

    -- c6: a malformed code, review or tasks, or no actor — a plain exception and nothing written
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.c6', v_lang, 'C6 text', 'machine', true, v_staff);
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approve';
    FOREACH v_sql IN ARRAY ARRAY[
      $s$ARRAY(SELECT 'a' || g FROM generate_series(1, 21) g), 'ok', '[]'::jsonb$s$,
      $s$ARRAY['Bad'], 'ok', '[]'::jsonb$s$,
      $s$ARRAY['1x'], 'ok', '[]'::jsonb$s$,
      $s$ARRAY['a-b'], 'ok', '[]'::jsonb$s$,
      $s$ARRAY[NULL]::text[], 'ok', '[]'::jsonb$s$,
      $s$ARRAY[repeat('a', 41)], 'ok', '[]'::jsonb$s$,
      $s$ARRAY[]::text[], 'nope', '[]'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '{"task":"translation"}'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '"x"'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', ('[' || repeat('{"task":"translation","version":1,"model":"m"},', 4) || '{"task":"translation","version":1,"model":"m"}]')::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '[{"task":"translation","version":1,"model":"m","x":1}]'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '[{"task":"translation","version":1}]'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '[{"task":"translation","version":"1","model":"m"}]'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '[{"task":"Translation","version":1,"model":"m"}]'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '[{"task":"translation","version":1,"model":"<b>"}]'::jsonb$s$,
      $s$ARRAY[]::text[], 'ok', '[1]'::jsonb$s$] LOOP
      v_msg := NULL;
      BEGIN
        EXECUTE format('SELECT public.ui_translation_verdict(%L, %L, %L, ' || v_sql || ', %L)',
                       v_tag || '.k.c6', v_lang, 'C6 text', v_staff) INTO v_text;
      EXCEPTION WHEN raise_exception THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      END;
      IF v_msg IS NULL OR v_msg NOT LIKE 'translation_verdict_note:%' THEN
        RAISE EXCEPTION '(c) c6: % answered % and was not refused by the note''s maker', v_sql, coalesce(v_msg, v_text);
      END IF;
    END LOOP;
    v_msg := NULL;
    BEGIN
      v_text := public.ui_translation_verdict(v_tag || '.k.c6', v_lang, 'C6 text', ARRAY[]::text[], 'ok', v_tasks, NULL);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS NULL OR v_msg NOT LIKE 'ui_translation_verdict:%' THEN RAISE EXCEPTION '(c) c6: a verdict with no actor'; END IF;
    IF EXISTS (SELECT 1 FROM public.ui_translations WHERE lang_code = v_lang AND key = v_tag || '.k.c6' AND (ai_note IS NOT NULL OR status <> 'machine'))
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approve') <> v_n THEN
      RAISE EXCEPTION '(c) c6: a refused verdict wrote something';
    END IF;

    -- c7: the verdict functions are the service side's alone — a staff caller's claims are refused, a browser role has no grant
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_msg := NULL;
    BEGIN
      v_text := public.ui_translation_verdict(v_tag || '.k.c6', v_lang, 'C6 text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS NULL OR v_msg NOT LIKE 'ui_translation_verdict: the service side%' THEN RAISE EXCEPTION '(c) c7: a staff caller ran the interface verdict (%)', coalesce(v_msg, v_text); END IF;
    v_msg := NULL;
    BEGIN
      v_text := public.entity_translation_verdict('category', v_eid1, 'name', v_lang, 'x', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS NULL OR v_msg NOT LIKE 'entity_translation_verdict: the service side%' THEN RAISE EXCEPTION '(c) c7: a staff caller ran the catalogue verdict (%)', coalesce(v_msg, v_text); END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    FOREACH v_expect IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      EXECUTE format('SET LOCAL ROLE %I', v_expect);
      BEGIN
        PERFORM public.ui_translation_verdict(v_tag || '.k.c6', v_lang, 'C6 text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
        RESET ROLE;
        RAISE EXCEPTION '(c) c7: % ran the interface verdict', v_expect;
      EXCEPTION WHEN insufficient_privilege THEN
        RESET ROLE;
      END;
    END LOOP;

    -- c8: the catalogue's verdict — the same outcomes, no revision row, the audit row naming the actor
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
    VALUES ('category', v_eid1, 'name', v_lang, 'E1 text', 'machine', true, v_staff),
           ('category', v_eid2, 'name', v_lang2, 'E2 text', 'machine', true, v_staff),
           ('category', v_eid3, 'name', v_lang, 'E3 text', 'machine', true, v_staff);
    v_text := public.entity_translation_verdict('category', v_eid1, 'name', v_lang, 'E1 text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_type = 'category' AND entity_id = v_eid1 AND field = 'name' AND lang_code = v_lang;
    IF v_text <> 'approved' OR v_erow.status <> 'approved' OR v_erow.approved_by IS NOT NULL OR v_erow.ai_approved_value IS DISTINCT FROM 'E1 text'
       OR v_erow.approved_kind IS DISTINCT FROM 'ai' OR v_erow.ai_note -> 'tasks' IS DISTINCT FROM v_tasks
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'entity_translation.ai_approve' AND a.actor_id = v_staff AND a.entity_id = v_eid1::text
             AND a.meta -> 'tasks' = v_tasks AND a.meta ->> 'field' = 'name') <> 1 THEN
      RAISE EXCEPTION '(c) c8: the catalogue verdict, passed with the switch on: %', v_text;
    END IF;
    -- (each call is its own statement: a condition list does not run its terms in order)
    v_text := public.entity_translation_verdict('category', v_eid2, 'name', v_lang2, 'E2 text', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_id = v_eid2 AND lang_code = v_lang2;
    IF v_text <> 'passed' OR v_erow.status <> 'machine' OR v_erow.ai_note ->> 'passed' IS DISTINCT FROM 'true' OR v_erow.approved_kind IS NOT NULL THEN
      RAISE EXCEPTION '(c) c8: the catalogue verdict, passed with the switch off: % / %', v_text, v_erow.status;
    END IF;
    v_text := public.entity_translation_verdict('category', v_eid3, 'name', v_lang, 'E3 text', ARRAY['placeholder'], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_id = v_eid3 AND lang_code = v_lang;
    IF v_text <> 'held' OR v_erow.ai_note -> 'codes' IS DISTINCT FROM '["placeholder"]'::jsonb OR v_erow.status <> 'machine' THEN
      RAISE EXCEPTION '(c) c8: the catalogue verdict, not passed: % / %', v_text, v_erow.ai_note;
    END IF;
    v_text := public.entity_translation_verdict('category', v_eid3, 'name', v_lang, 'E3 other', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c8: another text answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('category', v_eid3, 'name', v_lang, 'E3 text', ARRAY[]::text[], 'ok', v_tasks, v_other);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c8: another writer answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('category', gen_random_uuid(), 'name', v_lang, 'x', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'gone' THEN RAISE EXCEPTION '(c) c8: no row answered %', v_text; END IF;
    IF (SELECT ai_note -> 'codes' FROM public.entity_translations WHERE entity_id = v_eid3 AND lang_code = v_lang) IS DISTINCT FROM '["placeholder"]'::jsonb THEN
      RAISE EXCEPTION '(c) c8: a stale verdict changed the note';
    END IF;
    v_msg := NULL;
    BEGIN
      v_text := public.entity_translation_verdict('category', v_eid3, 'name', v_lang, 'E3 text', ARRAY['Bad'], 'ok', v_tasks, v_staff);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF v_msg IS NULL OR v_msg NOT LIKE 'translation_verdict_note:%' THEN RAISE EXCEPTION '(c) c8: a malformed code in the catalogue verdict'; END IF;

    -- ---------------------------------------------------------------- (d) rule 1: a caller with an id never writes the two columns
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.d1', v_lang, 'D1 text', 'machine', true, v_staff);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    FOREACH v_sql IN ARRAY ARRAY[
      $s$UPDATE public.ui_translations SET ai_approved_value = 'x' WHERE key = %L AND lang_code = %L$s$,
      $s$UPDATE public.ui_translations SET ai_note = '{"passed":true}'::jsonb WHERE key = %L AND lang_code = %L$s$,
      $s$UPDATE public.ui_translations SET ai_note = '{"passed":true}'::jsonb, value = 'y' WHERE key = %L AND lang_code = %L$s$,
      $s$INSERT INTO public.ui_translations (key, lang_code, value, status, machine, ai_approved_value) VALUES (%L || 'i', %L, 'z', 'approved', true, 'z')$s$,
      $s$INSERT INTO public.ui_translations (key, lang_code, value, status, machine, ai_note) VALUES (%L || 'j', %L, 'z', 'machine', true, '{}'::jsonb)$s$] LOOP
      v_msg := NULL;
      BEGIN
        EXECUTE format(v_sql, v_tag || '.k.d1', v_lang);
      EXCEPTION WHEN raise_exception THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      END;
      IF v_msg IS NULL OR v_msg NOT LIKE 'translation_ai_mark:%' THEN
        RAISE EXCEPTION '(d): a caller with an id wrote a column of the mark (%)', v_sql;
      END IF;
    END LOOP;
    FOREACH v_sql IN ARRAY ARRAY[
      $s$UPDATE public.entity_translations SET ai_approved_value = 'x' WHERE entity_id = %L AND lang_code = %L$s$,
      $s$UPDATE public.entity_translations SET ai_note = '{"passed":true}'::jsonb WHERE entity_id = %L AND lang_code = %L$s$,
      $s$INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, ai_approved_value) SELECT 'category', %L::uuid, 'other', %L, 'z', 'approved', true, 'z'$s$] LOOP
      v_msg := NULL;
      BEGIN
        EXECUTE format(v_sql, v_eid3::text, v_lang);
      EXCEPTION WHEN raise_exception THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      END;
      IF v_msg IS NULL OR v_msg NOT LIKE 'translation_ai_mark:%' THEN
        RAISE EXCEPTION '(d): a caller with an id wrote a column of the mark in the catalogue table (%)', v_sql;
      END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.ui_translations WHERE lang_code = v_lang AND key LIKE v_tag || '.k.d1%' AND (ai_note IS NOT NULL OR ai_approved_value IS NOT NULL OR value <> 'D1 text'))
       OR EXISTS (SELECT 1 FROM public.ui_translations WHERE key IN (v_tag || '.k.d1i', v_tag || '.k.d1j'))
       OR EXISTS (SELECT 1 FROM public.entity_translations WHERE entity_id = v_eid3 AND lang_code = v_lang AND (ai_approved_value IS NOT NULL OR field <> 'name'))
       OR (SELECT ai_note -> 'codes' FROM public.entity_translations WHERE entity_id = v_eid3 AND lang_code = v_lang) IS DISTINCT FROM '["placeholder"]'::jsonb THEN
      RAISE EXCEPTION '(d): a refused statement left a trace';
    END IF;
    -- the service side writes them in one statement with the text: the note is then the statement's own (rule 2 leaves it)
    UPDATE public.ui_translations SET value = 'D1 next', ai_note = '{"passed":false}'::jsonb WHERE key = v_tag || '.k.d1' AND lang_code = v_lang;
    IF (SELECT ai_note ->> 'passed' FROM public.ui_translations WHERE key = v_tag || '.k.d1' AND lang_code = v_lang) IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION '(d): the service side''s own note was cleared';
    END IF;

    -- ---------------------------------------------------------------- (e) rule 3: a person's approval of a text the checks approved reads person and clears ai_approved_value
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c1' AND lang_code = v_lang;
    IF v_row.approved_kind IS DISTINCT FROM 'ai' THEN RAISE EXCEPTION '(e): the text the checks approved does not read ai before the approval'; END IF;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_set_translation_status(v_tag || '.k.c1', v_lang, 'approve');
    v_expect := public.admin_set_entity_translation_status('category', v_eid1, 'name', v_lang, 'approve') ->> 'ok';
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.c1' AND lang_code = v_lang;
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_type = 'category' AND entity_id = v_eid1 AND field = 'name' AND lang_code = v_lang;
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_row.approved_kind IS DISTINCT FROM 'person' OR v_row.ai_approved_value IS NOT NULL OR v_row.approved_by IS DISTINCT FROM v_staff
       OR v_expect IS DISTINCT FROM 'true' OR v_erow.approved_kind IS DISTINCT FROM 'person' OR v_erow.ai_approved_value IS NOT NULL OR v_erow.approved_by IS DISTINCT FROM v_staff THEN
      RAISE EXCEPTION '(e): a person''s approval of a text the checks approved: % / % / %', v_answer, v_row.approved_kind, v_erow.approved_kind;
    END IF;

    -- ---------------------------------------------------------------- (f) rule 4: a restore of the text the checks approved restores their mark
    -- f1: an interface text the checks approved, imported over, then the import undone — ai again, no approver
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value, ai_note)
    VALUES (v_tag || '.k.imp', v_lang, 'AI imp', 'approved', true, v_staff, now(), 'AI imp', '{"passed":true}'::jsonb);
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_import_translations(v_lang, jsonb_build_array(jsonb_build_object('key', v_tag || '.k.imp', 'value', 'Imported imp')));
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.imp' AND lang_code = v_lang;
    IF v_answer ->> 'imported' IS DISTINCT FROM '1' OR v_row.status <> 'edited' OR v_row.machine OR v_row.approved_kind IS NOT NULL OR v_row.ai_note IS NOT NULL
       OR v_row.value <> 'Imported imp' THEN
      RAISE EXCEPTION '(f) f1: the import over the text the checks approved: %', v_answer;
    END IF;
    v_batch := (v_answer ->> 'batch_id')::uuid;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_answer := public.admin_undo_import(v_batch);
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.imp' AND lang_code = v_lang;
    IF v_answer ->> 'restored' IS DISTINCT FROM '1' OR v_row.value <> 'AI imp' OR v_row.status <> 'approved' OR NOT v_row.machine OR v_row.approved_by IS NOT NULL
       OR v_row.approved_kind IS DISTINCT FROM 'ai' OR v_row.ai_approved_value IS DISTINCT FROM 'AI imp' THEN
      RAISE EXCEPTION '(f) f1: the undo of the import: % / % / %', v_answer, v_row.approved_kind, v_row.approved_by;
    END IF;

    -- f2: the statement the three catalogue undos issue on a row that exists (their last bodies), as the staff caller, over a name the checks approved
    FOR v_expect IN SELECT unnest(ARRAY['category', 'location', 'attribute']) LOOP
      INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by, approved_at, ai_approved_value)
      VALUES (v_expect, v_eid2, CASE v_expect WHEN 'attribute' THEN 'label' ELSE 'name' END, v_lang, 'AI name ' || v_expect, 'approved', true, v_staff, now(), 'AI name ' || v_expect);
      -- the import's own change first (the save core's statement, as a statement: it needs a catalogue entity the scratch rows do not have)
      UPDATE public.entity_translations
         SET value = 'Changed ' || v_expect, status = 'edited', machine = false, updated_by = v_staff
       WHERE entity_type = v_expect AND entity_id = v_eid2 AND lang_code = v_lang;
      IF (SELECT approved_kind FROM public.entity_translations WHERE entity_type = v_expect AND entity_id = v_eid2 AND lang_code = v_lang) IS NOT NULL THEN
        RAISE EXCEPTION '(f) f2: the import''s change of % still reads an approval', v_expect;
      END IF;
      PERFORM set_config('request.jwt.claims', c_staff, true);
      IF v_expect = 'category' THEN
        INSERT INTO public.entity_translations
          (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
        VALUES ('category', v_eid2, 'name', v_lang, 'AI name category', 'approved', true, auth.uid())
        ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE
          SET value = EXCLUDED.value, status = EXCLUDED.status,
              machine = EXCLUDED.machine, updated_by = EXCLUDED.updated_by,
              updated_at = now();
      ELSIF v_expect = 'location' THEN
        INSERT INTO public.entity_translations
          (entity_type, entity_id, field, lang_code, value, status, machine, updated_by, updated_at)
        VALUES ('location', v_eid2, 'name', v_lang, 'AI name location', 'approved', true, auth.uid(), now())
        ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE
          SET value = EXCLUDED.value, status = EXCLUDED.status,
              machine = EXCLUDED.machine, updated_by = auth.uid(), updated_at = now();
      ELSE
        INSERT INTO public.entity_translations
          (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
        VALUES ('attribute', v_eid2, 'label', v_lang, 'AI name attribute', 'approved', true, auth.uid())
        ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE
          SET value = EXCLUDED.value, status = EXCLUDED.status,
              machine = EXCLUDED.machine, updated_by = EXCLUDED.updated_by,
              updated_at = now();
      END IF;
      PERFORM set_config('request.jwt.claims', '{}', true);
      SELECT * INTO v_erow FROM public.entity_translations WHERE entity_type = v_expect AND entity_id = v_eid2 AND lang_code = v_lang;
      IF v_erow.approved_kind IS DISTINCT FROM 'ai' OR v_erow.approved_by IS NOT NULL OR v_erow.value <> 'AI name ' || v_expect THEN
        RAISE EXCEPTION '(f) f2: the % undo''s statement over a name the checks approved reads % (approver %)', v_expect, v_erow.approved_kind, v_erow.approved_by;
      END IF;
    END LOOP;

    -- rule 2 on the catalogue table, by a statement: a changed value clears a note the statement did not set
    UPDATE public.entity_translations SET ai_note = '{"passed":true}'::jsonb WHERE entity_type = 'category' AND entity_id = v_eid2 AND lang_code = v_lang;
    UPDATE public.entity_translations SET value = 'Moved on' WHERE entity_type = 'category' AND entity_id = v_eid2 AND lang_code = v_lang;
    IF (SELECT ai_note FROM public.entity_translations WHERE entity_type = 'category' AND entity_id = v_eid2 AND lang_code = v_lang) IS NOT NULL THEN
      RAISE EXCEPTION '(f) rule 2: the catalogue table kept a note about a text that changed';
    END IF;

    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'stage2-t2-b-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t2-b-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261205100100') ON CONFLICT DO NOTHING;
