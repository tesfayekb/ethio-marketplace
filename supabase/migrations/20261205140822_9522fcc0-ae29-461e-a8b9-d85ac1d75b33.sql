-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 3, Part 0 — A VERDICT IS ABOUT A TEXT CHECKED AGAINST THE DATABASE'S OWN SOURCE (ACT-037; INC-1498; DEC-575,
-- DEC-581; brief docs/governance/briefs/cursor-stage2-t3.md). The two verdict functions of part 2 (ui_translation_verdict and
-- entity_translation_verdict, 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql :184 and :243) took no source: a verdict spoke about
-- the row's text and its writer, never about the English text the checks had read. Each function is dropped and created again with ONE new
-- argument, p_source text, placed after p_value, and ONE new condition in the test that answers stale: the verdict answers stale and writes
-- nothing unless p_source is the database's own source of that row (an interface text: the base language's value of the key, read as the
-- machine core reads it; a catalogue name: entity_source_value of the row's type, id and field). A null p_source, and a row whose source the
-- database does not hold, are stale. Nothing else of either body changes: the first act (the service side alone), the note's maker before any
-- row is read, the row's lock, the outcomes gone, approved, passed and held, the revision row and the audit row, byte for byte. Each body is
-- written out whole from its declaration in part 2's file. The grants are restated for the new argument lists: no grant to PUBLIC, anon or
-- authenticated; granted to the service role.
--
-- THE DROPS ARE THIS FILE'S ONLY DESTRUCTIVE STATEMENTS:
--   DROP FUNCTION public.ui_translation_verdict(text, text, text, text[], text, jsonb, uuid)
--   DROP FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text[], text, jsonb, uuid)
-- They are safe: no code calls either function yet (the bundle's route is a later step of this part and the generated client types carry the
-- new lists after the staging read-back), production does not hold them (the bundle is not merged: its files 20261205090000 to
-- 20261205090200 are applied on ethio-staging only), and the pre-checks below refuse any database whose two functions are not the bodies part 2
-- wrote (body md5 508398e906a4697826e5d8f61f5e421d and 19c498d3f4e00bf7784c7cac83378046, each read without the carriage return) or where a
-- verdict function already takes the new argument. Proofs on scratch rows in scratch languages under a sentinel rollback, in the form of part 2's
-- proofs (c): (a) the catalogue facts, (b) the three outcomes with the row's true source, (c) stale with another source and with none, the row,
-- its note, the revisions and the audit log as before the call, (d) the standing lint answers 0.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261205100200') THEN
    RAISE EXCEPTION 'cursor-stage2-t3 part 0: the previous file''s mark (20261205100200, cursor-stage2-t2 file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.ui_translation_verdict(text,text,text,text[],text,jsonb,uuid)') IS NULL
     OR to_regprocedure('public.entity_translation_verdict(text,uuid,text,text,text,text[],text,jsonb,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t3 part 0: a verdict function of part 2 is missing';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_catalog.pg_proc p
       WHERE p.oid = 'public.ui_translation_verdict(text,text,text,text[],text,jsonb,uuid)'::regprocedure) <> '508398e906a4697826e5d8f61f5e421d' THEN
    RAISE EXCEPTION 'cursor-stage2-t3 part 0: ui_translation_verdict is not the body part 2 wrote (md5 508398e906a4697826e5d8f61f5e421d)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_catalog.pg_proc p
       WHERE p.oid = 'public.entity_translation_verdict(text,uuid,text,text,text,text[],text,jsonb,uuid)'::regprocedure) <> '19c498d3f4e00bf7784c7cac83378046' THEN
    RAISE EXCEPTION 'cursor-stage2-t3 part 0: entity_translation_verdict is not the body part 2 wrote (md5 19c498d3f4e00bf7784c7cac83378046)';
  END IF;
  IF to_regprocedure('public.ui_translation_verdict(text,text,text,text,text[],text,jsonb,uuid)') IS NOT NULL
     OR to_regprocedure('public.entity_translation_verdict(text,uuid,text,text,text,text,text[],text,jsonb,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t3 part 0: a verdict function already takes the new argument';
  END IF;
  IF to_regprocedure('public.translation_verdict_note(text[],text,jsonb)') IS NULL
     OR to_regprocedure('public.entity_source_value(text,uuid,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t3 part 0: the note''s maker and entity_source_value must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the two drops (their only callers are this part's route and TR-47, both written after this file)
DROP FUNCTION public.ui_translation_verdict(text, text, text, text[], text, jsonb, uuid);
DROP FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text[], text, jsonb, uuid);

-- ------------------------------------------------------------ 2. the interface verdict, whole from 20261205090100 :184, with p_source
CREATE FUNCTION public.ui_translation_verdict(p_key text, p_lang text, p_value text, p_source text, p_codes text[], p_review text, p_tasks jsonb, p_actor uuid)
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
COMMENT ON FUNCTION public.ui_translation_verdict(text, text, text, text, text[], text, jsonb, uuid) IS
  'Stage 2 (DEC-575, DEC-581): the checks'' verdict about one interface text, for the service role alone (the first act refuses any caller that is not the service side). Locks its row; gone (no row), stale (not a machine row, another text, another writer, or a p_source that is not the database''s own English text of the key — a null p_source and a key with no base text included — nothing written), else writes the note and, when the note passed, the language''s ai_approval is on and the row is not flagged, approves it with no approver (state approved, ai_approved_value the value, a revision row ai_approve and an audit row naming p_actor): approved; passed (checks passed, no approval); held (not passed). The database, never the caller, says what the English text is. Writes no text; never touches flagged or flag_note.';
REVOKE ALL ON FUNCTION public.ui_translation_verdict(text, text, text, text, text[], text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.ui_translation_verdict(text, text, text, text, text[], text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the catalogue verdict, whole from 20261205090100 :243, with p_source
CREATE FUNCTION public.entity_translation_verdict(p_type text, p_id uuid, p_field text, p_lang text, p_value text, p_source text, p_codes text[], p_review text, p_tasks jsonb, p_actor uuid)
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
COMMENT ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text, text[], text, jsonb, uuid) IS
  'Stage 2 (DEC-575, DEC-581): the checks'' verdict about one catalogue name translation, for the service role alone, in the form of ui_translation_verdict (gone, stale, approved, passed, held) without a revision row; stale also for a p_source that is not entity_source_value of the row''s type, id and field — a null p_source and a row whose source the database does not hold included; the audit row is entity_translation.ai_approve naming p_actor. The database, never the caller, says what the English text is.';
REVOKE ALL ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text, text[], text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.entity_translation_verdict(text, uuid, text, text, text, text, text[], text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 4. PROOFS
DO $proof$
DECLARE
  v_tag     text := 'e2e-mig-s2t3-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || substr(v_lang, 2);
  v_base    text := public.language_code('base');
  v_staff   uuid := gen_random_uuid();
  v_aid     uuid := gen_random_uuid();
  v_aid2    uuid := gen_random_uuid();
  v_aid3    uuid := gen_random_uuid();
  v_aid4    uuid := gen_random_uuid();
  v_nosrc   uuid := gen_random_uuid();
  v_tasks   jsonb := '[{"task":"site_translation","version":1,"model":"e2e-scratch"}]'::jsonb;
  v_fn      text;
  v_expect  text;
  v_vol     text;
  v_def     boolean;
  v_res     text;
  v_text    text;
  v_src     text;
  v_row     public.ui_translations%ROWTYPE;
  v_erow    public.entity_translations%ROWTYPE;
  v_before  jsonb;
  v_n       bigint;
  v_n2      bigint;
  v_lint    jsonb;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- (a) the catalogue facts: the new argument lists, no other overload, definer, closed to browser roles
    FOR v_fn, v_expect, v_vol, v_def, v_res IN
      SELECT * FROM (VALUES
        ('ui_translation_verdict(text,text,text,text,text[],text,jsonb,uuid)', '274ea28ad0e1fb3a1630a8f78e2d71fb', 'v', true, 'text'),
        ('entity_translation_verdict(text,uuid,text,text,text,text,text[],text,jsonb,uuid)', '039d7daf0e8d530aab11b5880d27755e', 'v', true, 'text')) AS f(a, b, c, d, e)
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
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = 'ui_translation_verdict') <> 1
       OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
            WHERE n.nspname = 'public' AND p.proname = 'entity_translation_verdict') <> 1 THEN
      RAISE EXCEPTION '(a): an overload of a verdict function stands beside the new list';
    END IF;
    IF to_regprocedure('public.ui_translation_verdict(text,text,text,text[],text,jsonb,uuid)') IS NOT NULL
       OR to_regprocedure('public.entity_translation_verdict(text,uuid,text,text,text,text[],text,jsonb,uuid)') IS NOT NULL THEN
      RAISE EXCEPTION '(a): a verdict function of the old argument list stands';
    END IF;

    -- ---------------------------------------------------------------- scratch rows
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false), (v_lang2, v_tag || ' two', v_tag || ' twos', true, false);
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    -- the base text of every scratch interface key (the key 'nosrc' has none on purpose)
    FOREACH v_expect IN ARRAY ARRAY['b1', 'b2', 'b3', 'c1', 'c1x'] LOOP
      INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
      VALUES (v_tag || '.k.' || v_expect, v_base, 'Base ' || v_expect, 'approved', false);
    END LOOP;
    -- the catalogue's own source: four scratch attributes whose name_en is the English text of their 'label' field
    INSERT INTO public.attributes (id, attr_key, name_en, attr_type, options)
    VALUES (v_aid,  'e2e_mig_s2t3_' || substr(replace(v_aid::text, '-', ''), 1, 12),  'Scratch label one',   'single_select', '[]'::jsonb),
           (v_aid2, 'e2e_mig_s2t3_' || substr(replace(v_aid2::text, '-', ''), 1, 12), 'Scratch label two',   'single_select', '[]'::jsonb),
           (v_aid3, 'e2e_mig_s2t3_' || substr(replace(v_aid3::text, '-', ''), 1, 12), 'Scratch label three', 'single_select', '[]'::jsonb),
           (v_aid4, 'e2e_mig_s2t3_' || substr(replace(v_aid4::text, '-', ''), 1, 12), 'Scratch label four',  'single_select', '[]'::jsonb);
    UPDATE public.languages SET ai_approval = true WHERE code = v_lang;

    -- ---------------------------------------------------------------- (b) with the row's true source: approved with the switch on, passed with it off, held with a code
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.b1', v_lang, 'B1 text', 'machine', true, v_staff),
           (v_tag || '.k.b2', v_lang2, 'B2 text', 'machine', true, v_staff),
           (v_tag || '.k.b3', v_lang, 'B3 text', 'machine', true, v_staff);
    v_text := public.ui_translation_verdict(v_tag || '.k.b1', v_lang, 'B1 text', 'Base b1', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.b1' AND lang_code = v_lang;
    IF v_text <> 'approved' OR v_row.status <> 'approved' OR v_row.approved_by IS NOT NULL OR v_row.approved_at IS NULL
       OR v_row.ai_approved_value IS DISTINCT FROM 'B1 text' OR v_row.approved_kind IS DISTINCT FROM 'ai' OR NOT v_row.machine
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'true' OR v_row.ai_note -> 'tasks' IS DISTINCT FROM v_tasks OR v_row.value <> 'B1 text' THEN
      RAISE EXCEPTION '(b) b1: the true source with the switch on: % / %', v_text, v_row.approved_kind;
    END IF;
    IF (SELECT count(*) FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.b1' AND r.lang_code = v_lang AND r.action = 'ai_approve'
          AND r.changed_by = v_staff AND r.prev_status = 'machine' AND r.prev_machine AND r.prev_value = 'B1 text') <> 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approve' AND a.actor_id = v_staff AND a.entity_id = v_tag || '.k.b1'
             AND a.meta -> 'tasks' = v_tasks AND a.meta ->> 'lang' = v_lang) <> 1 THEN
      RAISE EXCEPTION '(b) b1: the revision row or the audit row naming the actor is missing';
    END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.b2', v_lang2, 'B2 text', 'Base b2', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.b2' AND lang_code = v_lang2;
    IF v_text <> 'passed' OR v_row.status <> 'machine' OR NOT v_row.machine OR v_row.approved_kind IS NOT NULL OR v_row.ai_approved_value IS NOT NULL
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'true'
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'translation.ai_approve' AND a.entity_id = v_tag || '.k.b2')
       OR EXISTS (SELECT 1 FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.b2' AND r.action = 'ai_approve') THEN
      RAISE EXCEPTION '(b) b2: the true source with the switch off: % / %', v_text, v_row.status;
    END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.b3', v_lang, 'B3 text', 'Base b3', ARRAY['placeholders'], 'ok', v_tasks, v_staff);
    SELECT * INTO v_row FROM public.ui_translations WHERE key = v_tag || '.k.b3' AND lang_code = v_lang;
    IF v_text <> 'held' OR v_row.status <> 'machine' OR v_row.ai_note -> 'codes' IS DISTINCT FROM '["placeholders"]'::jsonb
       OR v_row.ai_note ->> 'passed' IS DISTINCT FROM 'false' OR v_row.approved_kind IS NOT NULL THEN
      RAISE EXCEPTION '(b) b3: the true source with a code: % / %', v_text, v_row.ai_note;
    END IF;
    -- the catalogue's three outcomes with entity_source_value's own text
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
    VALUES ('attribute', v_aid,  'label', v_lang,  'E1 text', 'machine', true, v_staff),
           ('attribute', v_aid2, 'label', v_lang2, 'E2 text', 'machine', true, v_staff),
           ('attribute', v_aid3, 'label', v_lang,  'E3 text', 'machine', true, v_staff);
    v_text := public.entity_translation_verdict('attribute', v_aid, 'label', v_lang, 'E1 text', 'Scratch label one', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_type = 'attribute' AND entity_id = v_aid AND field = 'label' AND lang_code = v_lang;
    IF v_text <> 'approved' OR v_erow.status <> 'approved' OR v_erow.approved_by IS NOT NULL OR v_erow.ai_approved_value IS DISTINCT FROM 'E1 text'
       OR v_erow.approved_kind IS DISTINCT FROM 'ai' OR v_erow.ai_note -> 'tasks' IS DISTINCT FROM v_tasks
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'entity_translation.ai_approve' AND a.actor_id = v_staff AND a.entity_id = v_aid::text
             AND a.meta -> 'tasks' = v_tasks AND a.meta ->> 'field' = 'label') <> 1 THEN
      RAISE EXCEPTION '(b) b4: the catalogue verdict with the true source, switch on: %', v_text;
    END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid2, 'label', v_lang2, 'E2 text', 'Scratch label two', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_id = v_aid2 AND lang_code = v_lang2;
    IF v_text <> 'passed' OR v_erow.status <> 'machine' OR v_erow.ai_note ->> 'passed' IS DISTINCT FROM 'true' OR v_erow.approved_kind IS NOT NULL THEN
      RAISE EXCEPTION '(b) b4: the catalogue verdict with the true source, switch off: % / %', v_text, v_erow.status;
    END IF;
    v_text := public.entity_translation_verdict('attribute', v_aid3, 'label', v_lang, 'E3 text', 'Scratch label three', ARRAY['placeholders'], 'ok', v_tasks, v_staff);
    SELECT * INTO v_erow FROM public.entity_translations WHERE entity_id = v_aid3 AND lang_code = v_lang;
    IF v_text <> 'held' OR v_erow.ai_note -> 'codes' IS DISTINCT FROM '["placeholders"]'::jsonb OR v_erow.status <> 'machine' THEN
      RAISE EXCEPTION '(b) b4: the catalogue verdict with the true source, a code: % / %', v_text, v_erow.ai_note;
    END IF;

    -- ---------------------------------------------------------------- (c) with another source, and with none: stale, and the row, its note, the revisions and the audit log are as before the call
    -- the interface text: the switch is on and the checks passed, so a source that was wrongly accepted would show as approved
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, updated_by)
    VALUES (v_tag || '.k.c1', v_lang, 'C1 text', 'machine', true, v_staff),
           (v_tag || '.k.nosrc', v_lang, 'NOSRC text', 'machine', true, v_staff);
    SELECT to_jsonb(t) INTO v_before FROM public.ui_translations t WHERE t.key = v_tag || '.k.c1' AND t.lang_code = v_lang;
    SELECT count(*) INTO v_n FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.c1';
    SELECT count(*) INTO v_n2 FROM public.audit_log a WHERE a.action = 'translation.ai_approve';
    FOREACH v_src IN ARRAY ARRAY['Another English text', 'Base c1 ', 'base c1', '', 'Base c1x']::text[] LOOP
      v_text := public.ui_translation_verdict(v_tag || '.k.c1', v_lang, 'C1 text', v_src, ARRAY[]::text[], 'ok', v_tasks, v_staff);
      IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c1: the source % answered %', v_src, v_text; END IF;
    END LOOP;
    v_text := public.ui_translation_verdict(v_tag || '.k.c1', v_lang, 'C1 text', NULL, ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c1: a null source answered %', v_text; END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.nosrc', v_lang, 'NOSRC text', 'anything', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c1: a key the database holds no English text of answered %', v_text; END IF;
    v_text := public.ui_translation_verdict(v_tag || '.k.nosrc', v_lang, 'NOSRC text', NULL, ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c1: a key with no English text and no source answered %', v_text; END IF;
    IF (SELECT to_jsonb(t) FROM public.ui_translations t WHERE t.key = v_tag || '.k.c1' AND t.lang_code = v_lang) IS DISTINCT FROM v_before
       OR EXISTS (SELECT 1 FROM public.ui_translations t WHERE t.key = v_tag || '.k.nosrc' AND (t.ai_note IS NOT NULL OR t.ai_approved_value IS NOT NULL OR t.status <> 'machine'))
       OR (SELECT count(*) FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.c1') <> v_n
       OR EXISTS (SELECT 1 FROM public.ui_translation_revisions r WHERE r.key = v_tag || '.k.nosrc')
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approve') <> v_n2 THEN
      RAISE EXCEPTION '(c) c1: a stale verdict changed the row, its note, the revisions or the audit log';
    END IF;
    -- the positive control: the same call with the row's true source answers approved
    v_text := public.ui_translation_verdict(v_tag || '.k.c1', v_lang, 'C1 text', 'Base c1', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'approved' THEN RAISE EXCEPTION '(c) c1: the same call with the true source answered %', v_text; END IF;

    -- the catalogue name, the same
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
    VALUES ('attribute', v_aid4, 'label', v_lang, 'E4 text', 'machine', true, v_staff),
           ('attribute', v_nosrc, 'label', v_lang, 'NOSRC name', 'machine', true, v_staff);
    SELECT to_jsonb(t) INTO v_before FROM public.entity_translations t
     WHERE t.entity_type = 'attribute' AND t.entity_id = v_aid4 AND t.field = 'label' AND t.lang_code = v_lang;
    SELECT count(*) INTO v_n2 FROM public.audit_log a WHERE a.action = 'entity_translation.ai_approve';
    FOREACH v_src IN ARRAY ARRAY['Another English text', 'Scratch label four ', 'scratch label four', '', 'Scratch label one']::text[] LOOP
      v_text := public.entity_translation_verdict('attribute', v_aid4, 'label', v_lang, 'E4 text', v_src, ARRAY[]::text[], 'ok', v_tasks, v_staff);
      IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c2: the source % answered %', v_src, v_text; END IF;
    END LOOP;
    v_text := public.entity_translation_verdict('attribute', v_aid4, 'label', v_lang, 'E4 text', NULL, ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c2: a null source answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('attribute', v_nosrc, 'label', v_lang, 'NOSRC name', 'anything', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c2: an entity the database holds no source of answered %', v_text; END IF;
    v_text := public.entity_translation_verdict('attribute', v_nosrc, 'label', v_lang, 'NOSRC name', NULL, ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'stale' THEN RAISE EXCEPTION '(c) c2: an entity with no source and no source given answered %', v_text; END IF;
    IF (SELECT to_jsonb(t) FROM public.entity_translations t
         WHERE t.entity_type = 'attribute' AND t.entity_id = v_aid4 AND t.field = 'label' AND t.lang_code = v_lang) IS DISTINCT FROM v_before
       OR EXISTS (SELECT 1 FROM public.entity_translations t WHERE t.entity_id = v_nosrc AND (t.ai_note IS NOT NULL OR t.ai_approved_value IS NOT NULL OR t.status <> 'machine'))
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'entity_translation.ai_approve') <> v_n2 THEN
      RAISE EXCEPTION '(c) c2: a stale verdict changed the row, its note or the audit log';
    END IF;
    -- the positive control: the same call with the row's true source answers approved
    v_text := public.entity_translation_verdict('attribute', v_aid4, 'label', v_lang, 'E4 text', 'Scratch label four', ARRAY[]::text[], 'ok', v_tasks, v_staff);
    IF v_text <> 'approved' THEN RAISE EXCEPTION '(c) c2: the same call with the true source answered %', v_text; END IF;

    -- ---------------------------------------------------------------- (d) the standing lint still answers 0: the two names are unchanged
    SELECT e INTO v_lint FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers';
    IF v_lint IS NULL OR v_lint ->> 'level' <> 'ERROR' OR (v_lint ->> 'count')::int <> 0 THEN
      RAISE EXCEPTION '(d) the lint translation_ai_mark_writers: %', v_lint;
    END IF;

    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'stage2-t3-0-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_text = MESSAGE_TEXT;
    IF v_text <> 'stage2-t3-0-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261205160000') ON CONFLICT DO NOTHING;
