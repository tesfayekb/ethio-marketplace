-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 2, file 1 of 3 — THE KIT AS DATA (ACT-037; DEC-565, DEC-575, DEC-577; brief
-- docs/governance/briefs/cursor-stage2-t2.md). The words a language has agreed for the marketplace's terms, the words never
-- translated and a style guide: one record per language, read by every translation and edited by staff. A new language is rows,
-- never code. Two tables born closed (translation_terms, translation_style); the language rule in one helper
-- (translation_kit_language) for the three writers; one core (translation_term_put_core) that writes an entry for the screen's
-- Add and for the file import; three staff writers on the door shell (admin_set_translation_term,
-- admin_import_translation_terms, admin_set_translation_style); two staff readers (admin_translation_kit,
-- admin_translation_pipeline_kit); and the pipeline's core (translation_kit_core), granted to the service role alone. No landed
-- object is redeclared. Proofs on scratch rows under a sentinel rollback.

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261205060100') THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 1: the ledger''s newest mark (20261205060100, cursor-stage2-t1 file 2) must be applied first';
  END IF;
  IF to_regclass('public.translation_terms') IS NOT NULL OR to_regclass('public.translation_style') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 1: a table of the kit already exists';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY[
    'public.translation_kit_language(text,boolean)',
    'public.translation_term_put_core(text,jsonb,uuid,boolean)',
    'public.admin_set_translation_term(text,jsonb)',
    'public.admin_import_translation_terms(text,jsonb)',
    'public.admin_set_translation_style(text,text)',
    'public.admin_translation_kit(text)',
    'public.translation_kit_core(text,text[])',
    'public.admin_translation_pipeline_kit(text,text[])'] LOOP
    IF to_regprocedure(v_fn) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-t2 file 1: % already exists', v_fn;
    END IF;
  END LOOP;
  IF to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_refuse(text,text)') IS NULL
     OR to_regprocedure('public.door_refused(text,text,text)') IS NULL
     OR to_regprocedure('public.log_audit(text,text,text,jsonb)') IS NULL
     OR to_regprocedure('public.translation_scope_ok(text)') IS NULL
     OR to_regprocedure('public.update_updated_at_column()') IS NULL
     OR to_regprocedure('public.language_code(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 1: the door shell, log_audit, translation_scope_ok, update_updated_at_column and language_code must exist';
  END IF;
  IF (SELECT count(*) FROM public.rate_dials WHERE action IN ('staff_config', 'import_commit')) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 1: the dials staff_config and import_commit must exist';
  END IF;
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
       WHERE r.name = 'translations' AND p.action IN ('view', 'manage', 'machine')) <> 3 THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 1: the translations permissions view, manage and machine must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. translation_terms (born closed)
CREATE TABLE public.translation_terms (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lang_code  text REFERENCES public.languages(code) ON DELETE CASCADE,
  kind       text NOT NULL,
  source     text NOT NULL,
  target     text,
  note       text,
  active     boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  CONSTRAINT translation_terms_kind_check CHECK (kind IN ('term', 'keep')),
  CONSTRAINT translation_terms_source_check CHECK (
    source = btrim(source)
    AND translate(source, chr(10) || chr(13) || chr(8232) || chr(8233), '') = source
    AND char_length(source) BETWEEN 1 AND 120),
  CONSTRAINT translation_terms_term_check CHECK (
    kind <> 'term' OR (lang_code IS NOT NULL AND target IS NOT NULL AND char_length(target) BETWEEN 1 AND 200)),
  CONSTRAINT translation_terms_keep_check CHECK (kind <> 'keep' OR target IS NULL),
  CONSTRAINT translation_terms_note_check CHECK (note IS NULL OR char_length(note) <= 300)
);
COMMENT ON TABLE public.translation_terms IS
  'Stage 2 (DEC-575): the kit''s entries — a term (an agreed translation) or a keep entry (a word never translated) of one language, or of every language when lang_code is null (a keep entry alone). One active entry per language-or-every-language and source, case folded. Closed to browser roles; read and written through the translation kit doors.';
-- ONE ACTIVE ENTRY per language-or-every-language and source with its case folded (a null language is one place).
CREATE UNIQUE INDEX translation_terms_active_source_idx
  ON public.translation_terms (lang_code, lower(source)) NULLS NOT DISTINCT WHERE active;
-- The kit reader's read (a language's entries and every language's, active and retired) and the foreign key's cascade.
CREATE INDEX translation_terms_lang_idx ON public.translation_terms (lang_code, kind, source);

CREATE TRIGGER translation_terms_updated_at
  BEFORE UPDATE ON public.translation_terms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.translation_terms FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.translation_terms TO service_role;
ALTER TABLE public.translation_terms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "translation_terms definer only" ON public.translation_terms
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- ------------------------------------------------------------ 2. translation_style (born closed)
CREATE TABLE public.translation_style (
  lang_code  text PRIMARY KEY REFERENCES public.languages(code) ON DELETE CASCADE,
  guide      text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  CONSTRAINT translation_style_guide_check CHECK (char_length(guide) BETWEEN 1 AND 4000)
);
COMMENT ON TABLE public.translation_style IS
  'Stage 2 (DEC-575): a language''s style guide, one row per language (1 to 4000 characters; an empty guide is no row). Closed to browser roles; written through admin_set_translation_style.';

CREATE TRIGGER translation_style_updated_at
  BEFORE UPDATE ON public.translation_style
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.translation_style FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.translation_style TO service_role;
ALTER TABLE public.translation_style ENABLE ROW LEVEL SECURITY;
CREATE POLICY "translation_style definer only" ON public.translation_style
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- ------------------------------------------------------------ 3. the language rule (one place for the three writers)
CREATE FUNCTION public.translation_kit_language(p_lang text, p_null_ok boolean)
 RETURNS void
 LANGUAGE plpgsql
 VOLATILE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- no language at all is allowed for a keep entry alone: the caller says whether the call may hold none
  IF p_lang IS NULL THEN
    IF NOT coalesce(p_null_ok, false) THEN
      PERFORM public.door_refuse('badLanguage');
    END IF;
    RETURN;
  END IF;
  -- a code that is no row of languages
  IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_lang) THEN
    PERFORM public.door_refuse('badLanguage');
  END IF;
  -- the base language has nothing to translate into
  IF EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_lang AND l.is_base) THEN
    PERFORM public.door_refuse('baseLocked');
  END IF;
END $function$;
COMMENT ON FUNCTION public.translation_kit_language(text, boolean) IS
  'Stage 2: the kit''s language rule, one place for its three writers and the pipeline reader — a code that is no row of languages is badLanguage; the base language is baseLocked; no language at all only where the caller allows it (a keep entry).';
REVOKE ALL ON FUNCTION public.translation_kit_language(text, boolean) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_kit_language(text, boolean) TO service_role;

-- ------------------------------------------------------------ 4. the core: one writer of an entry for the screen and for the import
CREATE FUNCTION public.translation_term_put_core(p_lang text, p_item jsonb, p_actor uuid, p_replace boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_breaks  constant text := chr(10) || chr(13) || chr(8232) || chr(8233);
  v_type    text;
  v_kind    text;
  v_source  text;
  v_target  text;
  v_note    text;
  v_note_given boolean;
  v_active  boolean;
  v_has_id  boolean := false;
  v_id      uuid;
  v_row     public.translation_terms%ROWTYPE;
  v_found   boolean := false;
  v_final_note   text;
  v_final_active boolean;
  v_count   integer;
  v_new     uuid;
BEGIN
  IF p_item IS NULL OR jsonb_typeof(p_item) <> 'object' THEN
    PERFORM public.door_refuse('badValue', 'item');
  END IF;

  -- kind
  IF jsonb_typeof(p_item -> 'kind') IS DISTINCT FROM 'string' OR (p_item ->> 'kind') NOT IN ('term', 'keep') THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  v_kind := p_item ->> 'kind';
  -- a term belongs to a language; only a keep entry may hold for every language
  IF v_kind = 'term' AND p_lang IS NULL THEN
    PERFORM public.door_refuse('badLanguage');
  END IF;

  -- source
  v_type := jsonb_typeof(p_item -> 'source');
  IF v_type IS NULL OR v_type = 'null' THEN
    PERFORM public.door_refuse('required', 'source');
  ELSIF v_type <> 'string' THEN
    PERFORM public.door_refuse('badValue', 'source');
  END IF;
  v_source := btrim(p_item ->> 'source');
  IF v_source = '' THEN
    PERFORM public.door_refuse('required', 'source');
  END IF;
  IF char_length(v_source) > 120 THEN
    PERFORM public.door_refuse('tooLong', 'source');
  END IF;
  IF translate(v_source, v_breaks, '') <> v_source THEN
    PERFORM public.door_refuse('badValue', 'source');
  END IF;

  -- target
  v_type := jsonb_typeof(p_item -> 'target');
  IF v_type IS NOT NULL AND v_type NOT IN ('null', 'string') THEN
    PERFORM public.door_refuse('badValue', 'target');
  END IF;
  v_target := nullif(btrim(p_item ->> 'target'), '');
  IF v_kind = 'term' THEN
    IF v_target IS NULL THEN
      PERFORM public.door_refuse('required', 'target');
    END IF;
    IF char_length(v_target) > 200 THEN
      PERFORM public.door_refuse('tooLong', 'target');
    END IF;
  ELSIF v_target IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'target');
  END IF;

  -- note
  v_type := jsonb_typeof(p_item -> 'note');
  IF v_type IS NOT NULL AND v_type NOT IN ('null', 'string') THEN
    PERFORM public.door_refuse('badValue', 'note');
  END IF;
  v_note_given := p_item ? 'note';
  v_note := nullif(btrim(p_item ->> 'note'), '');
  IF char_length(v_note) > 300 THEN
    PERFORM public.door_refuse('tooLong', 'note');
  END IF;

  -- active
  v_type := jsonb_typeof(p_item -> 'active');
  IF v_type IS NOT NULL AND v_type NOT IN ('null', 'boolean') THEN
    PERFORM public.door_refuse('badValue', 'active');
  END IF;
  IF v_type = 'boolean' THEN
    v_active := (p_item ->> 'active')::boolean;
  END IF;

  -- one writer at a time per language-or-every-language: the duplicate test, the row cap and the write are then one act
  PERFORM pg_advisory_xact_lock(hashtextextended('translation_terms:' || coalesce(p_lang, ''), 0));

  -- an entry named by its id
  v_type := jsonb_typeof(p_item -> 'id');
  IF v_type IS NOT NULL AND v_type <> 'null' THEN
    v_has_id := true;
    BEGIN
      v_id := (p_item ->> 'id')::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      v_id := NULL; -- an id no row holds
    END;
    SELECT * INTO v_row FROM public.translation_terms t WHERE t.id = v_id FOR UPDATE;
    IF NOT FOUND THEN
      PERFORM public.door_refuse('unknownTerm');
    END IF;
    v_found := true;
    -- an entry never changes its language or its kind
    IF v_row.lang_code IS DISTINCT FROM p_lang THEN
      PERFORM public.door_refuse('badValue', 'lang');
    END IF;
    IF v_row.kind <> v_kind THEN
      PERFORM public.door_refuse('badValue', 'kind');
    END IF;
  END IF;

  v_final_active := coalesce(v_active, CASE WHEN v_found THEN v_row.active ELSE true END);

  IF NOT v_has_id AND coalesce(p_replace, false) THEN
    -- the file's item changes THAT entry: the active one of this language-or-every-language that holds the source
    SELECT * INTO v_row FROM public.translation_terms t
     WHERE t.active AND lower(t.source) = lower(v_source)
       AND (t.lang_code = p_lang OR (p_lang IS NULL AND t.lang_code IS NULL))
     FOR UPDATE;
    IF FOUND THEN
      IF v_row.kind <> v_kind THEN
        PERFORM public.door_refuse('termExists');
      END IF;
      v_found := true;
      v_final_active := coalesce(v_active, true);
    END IF;
  ELSIF v_final_active AND EXISTS (
          SELECT 1 FROM public.translation_terms t
           WHERE t.active AND lower(t.source) = lower(v_source)
             AND (t.lang_code = p_lang OR (p_lang IS NULL AND t.lang_code IS NULL))
             AND t.id IS DISTINCT FROM v_id) THEN
    -- another active entry holds the source: the Add never overwrites
    PERFORM public.door_refuse('termExists');
  END IF;

  v_final_note := CASE WHEN v_note_given OR NOT v_found THEN v_note ELSE v_row.note END;

  IF v_found THEN
    IF v_row.source = v_source AND v_row.target IS NOT DISTINCT FROM v_target
       AND v_row.note IS NOT DISTINCT FROM v_final_note AND v_row.active = v_final_active THEN
      RETURN jsonb_build_object('result', 'unchanged', 'id', v_row.id, 'kind', v_kind, 'source', v_row.source);
    END IF;
    -- a retired entry restored is one more active entry
    IF v_final_active AND NOT v_row.active THEN
      IF p_lang IS NULL THEN
        SELECT count(*) INTO v_count FROM public.translation_terms t WHERE t.active AND t.lang_code IS NULL;
      ELSE
        SELECT count(*) INTO v_count FROM public.translation_terms t WHERE t.active AND t.lang_code = p_lang;
      END IF;
      IF v_count >= 2000 THEN
        PERFORM public.door_refuse('tooManyRows');
      END IF;
    END IF;
    UPDATE public.translation_terms
       SET source = v_source, target = v_target, note = v_final_note, active = v_final_active, updated_by = p_actor
     WHERE id = v_row.id;
    RETURN jsonb_build_object('result', 'changed', 'id', v_row.id, 'kind', v_kind, 'source', v_source);
  END IF;

  IF v_final_active THEN
    IF p_lang IS NULL THEN
      SELECT count(*) INTO v_count FROM public.translation_terms t WHERE t.active AND t.lang_code IS NULL;
    ELSE
      SELECT count(*) INTO v_count FROM public.translation_terms t WHERE t.active AND t.lang_code = p_lang;
    END IF;
    IF v_count >= 2000 THEN
      PERFORM public.door_refuse('tooManyRows');
    END IF;
  END IF;
  INSERT INTO public.translation_terms (lang_code, kind, source, target, note, active, updated_by)
  VALUES (p_lang, v_kind, v_source, v_target, v_note, v_final_active, p_actor)
  RETURNING id INTO v_new;
  RETURN jsonb_build_object('result', 'added', 'id', v_new, 'kind', v_kind, 'source', v_source);
END $function$;
COMMENT ON FUNCTION public.translation_term_put_core(text, jsonb, uuid, boolean) IS
  'Stage 2: the one writer of a kit entry for the screen''s Add (p_replace false) and the file import (p_replace true, so a file can be imported twice); answers {result: added | changed | unchanged, id, kind, source}; refuses by door_refuse. Closed to browser roles.';
REVOKE ALL ON FUNCTION public.translation_term_put_core(text, jsonb, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_term_put_core(text, jsonb, uuid, boolean) TO service_role;

-- ------------------------------------------------------------ 5. the three writers (on the door shell)
CREATE FUNCTION public.admin_set_translation_term(p_lang text, p_item jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_out jsonb;
BEGIN
  PERFORM public.door_context('staff', 'translations', 'manage', 'staff_config', NULL, 'global');
  PERFORM public.translation_kit_language(p_lang, coalesce(jsonb_typeof(p_item) = 'object' AND p_item ->> 'kind' = 'keep', false));
  v_out := public.translation_term_put_core(p_lang, p_item, auth.uid(), false);
  PERFORM public.log_audit('translation.term', 'translation_terms', v_out ->> 'id',
    jsonb_build_object('id', v_out -> 'id', 'lang', p_lang, 'kind', v_out -> 'kind',
                       'source', v_out -> 'source', 'result', v_out -> 'result'));
  RETURN jsonb_build_object('ok', true, 'id', v_out -> 'id', 'result', v_out -> 'result');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_translation_term', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_translation_term(text, jsonb) IS
  'Stage 2: adds, changes, retires or restores one kit entry behind door_context(staff, translations:manage, staff_config, global); the language rule; the core never overwrites (an active entry of the same source is termExists); audits translation.term; answers {ok, id, result}.';
REVOKE ALL ON FUNCTION public.admin_set_translation_term(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_translation_term(text, jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_translation_term(text, jsonb) TO service_role;

CREATE FUNCTION public.admin_import_translation_terms(p_lang text, p_items jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_item      jsonb;
  v_place     bigint;
  v_out       jsonb;
  v_added     bigint := 0;
  v_changed   bigint := 0;
  v_unchanged bigint := 0;
  v_refused_n bigint := 0;
  v_refused   jsonb := '[]'::jsonb;
  v_code      text;
  v_detail    text;
BEGIN
  PERFORM public.door_context('staff', 'translations', 'manage', 'import_commit', NULL, 'global');
  IF jsonb_typeof(COALESCE(p_items, 'null'::jsonb)) <> 'array'
     OR EXISTS (SELECT 1 FROM jsonb_array_elements(p_items) e WHERE jsonb_typeof(e) <> 'object') THEN
    PERFORM public.door_refuse('badValue', 'items');
  END IF;
  IF jsonb_array_length(p_items) > 2000 THEN
    PERFORM public.door_refuse('tooManyRows');
  END IF;
  -- a file may hold keep entries for every language, so a missing language is allowed here; the core refuses a term without one
  PERFORM public.translation_kit_language(p_lang, true);

  FOR v_item, v_place IN
    SELECT e.value, e.ordinality FROM jsonb_array_elements(p_items) WITH ORDINALITY AS e(value, ordinality)
  LOOP
    BEGIN
      v_out := public.translation_term_put_core(p_lang, v_item, auth.uid(), true);
      IF v_out ->> 'result' = 'added' THEN
        v_added := v_added + 1;
      ELSIF v_out ->> 'result' = 'changed' THEN
        v_changed := v_changed + 1;
      ELSE
        v_unchanged := v_unchanged + 1;
      END IF;
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      -- an item the core refuses is not written and is listed (its place in the file, its code and its detail), the rest goes on
      v_code := split_part(SQLERRM, ':', 1);
      v_detail := nullif(substr(SQLERRM, length(v_code) + 2), '');
      v_refused_n := v_refused_n + 1;
      IF v_refused_n <= 50 THEN
        v_refused := v_refused || jsonb_build_array(
          jsonb_strip_nulls(jsonb_build_object('place', v_place, 'code', v_code, 'detail', v_detail)));
      END IF;
    END;
  END LOOP;

  PERFORM public.log_audit('translation.terms_import', 'translation_terms', p_lang,
    jsonb_build_object('lang', p_lang, 'added', v_added, 'changed', v_changed, 'unchanged', v_unchanged,
                       'refused', v_refused_n));
  RETURN jsonb_build_object('ok', true, 'added', v_added, 'changed', v_changed, 'unchanged', v_unchanged,
                            'refused', v_refused, 'refusedCount', v_refused_n);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_import_translation_terms', 'import_commit', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_import_translation_terms(text, jsonb) IS
  'Stage 2: imports a file of kit entries behind door_context(staff, translations:manage, import_commit, global) — one act; each item goes through the core with p_replace true inside its own block, an item the core refuses is listed (the first 50, all counted) and the rest is written; one audit row translation.terms_import; answers {ok, added, changed, unchanged, refused, refusedCount}.';
REVOKE ALL ON FUNCTION public.admin_import_translation_terms(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_import_translation_terms(text, jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.admin_import_translation_terms(text, jsonb) TO service_role;

CREATE FUNCTION public.admin_set_translation_style(p_lang text, p_guide text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_guide text;
  v_len   integer;
BEGIN
  PERFORM public.door_context('staff', 'translations', 'manage', 'staff_config', NULL, 'global');
  PERFORM public.translation_kit_language(p_lang, false);
  v_guide := btrim(COALESCE(p_guide, ''), chr(32) || chr(9) || chr(10) || chr(13));
  v_len := char_length(v_guide);
  IF v_len > 4000 THEN
    PERFORM public.door_refuse('tooLong', 'guide');
  END IF;
  IF v_len = 0 THEN
    -- a guide that is empty after trimming removes the language's row
    DELETE FROM public.translation_style WHERE lang_code = p_lang;
  ELSE
    INSERT INTO public.translation_style (lang_code, guide, updated_by)
    VALUES (p_lang, v_guide, auth.uid())
    ON CONFLICT (lang_code) DO UPDATE SET guide = EXCLUDED.guide, updated_by = EXCLUDED.updated_by;
  END IF;
  PERFORM public.log_audit('translation.style', 'translation_style', p_lang,
    jsonb_build_object('lang', p_lang, 'length', v_len));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_translation_style', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_translation_style(text, text) IS
  'Stage 2: writes or removes one language''s style guide behind door_context(staff, translations:manage, staff_config, global); a language is required; tooLong:guide above 4000 characters; an empty guide removes the row; audits translation.style with the length, never the text; answers {ok}.';
REVOKE ALL ON FUNCTION public.admin_set_translation_style(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_translation_style(text, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_translation_style(text, text) TO service_role;

-- ------------------------------------------------------------ 6. the staff reader of the kit
CREATE FUNCTION public.admin_translation_kit(p_lang text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');
  IF p_lang IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_lang) THEN
    PERFORM public.door_refuse('badLanguage');
  END IF;
  -- with no language: the entries of every language alone and no guide
  RETURN jsonb_build_object(
    'guide', (SELECT s.guide FROM public.translation_style s WHERE s.lang_code = p_lang),
    'terms', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id', t.id, 'lang_code', t.lang_code, 'kind', t.kind, 'source', t.source,
                                          'target', t.target, 'note', t.note, 'active', t.active,
                                          'updated_at', t.updated_at)
                       ORDER BY t.kind, t.source, t.id)
        FROM public.translation_terms t
       WHERE t.lang_code IS NULL OR t.lang_code = p_lang), '[]'::jsonb));
END $function$;
COMMENT ON FUNCTION public.admin_translation_kit(text) IS
  'Stage 2: the kit of one language for staff, behind door_context(staff-reader, translations:view); answers {guide: text or null, terms: every entry of the language and of every language, active and retired, by kind then source}; with no language the entries of every language alone; badLanguage for a code no row holds.';
REVOKE ALL ON FUNCTION public.admin_translation_kit(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_translation_kit(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_translation_kit(text) TO service_role;

-- ------------------------------------------------------------ 7. the pipeline's core (stable; the service role and the reader below)
CREATE FUNCTION public.translation_kit_core(p_lang text, p_keys text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_name_en     text;
  v_name_native text;
  v_base        text;
  v_keys        text[];
  v_prefixes    text[];
  v_guide       text;
  v_terms       jsonb;
  v_keep        jsonb;
  v_examples    jsonb := '[]'::jsonb;
BEGIN
  SELECT l.name_en, l.name_native INTO v_name_en, v_name_native FROM public.languages l WHERE l.code = p_lang;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('badLanguage');
  END IF;
  IF p_keys IS NOT NULL AND cardinality(p_keys) > 100 THEN
    PERFORM public.door_refuse('badValue', 'keys');
  END IF;
  SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;

  SELECT s.guide INTO v_guide FROM public.translation_style s WHERE s.lang_code = p_lang;

  SELECT COALESCE(jsonb_agg(jsonb_build_object('source', t.source, 'target', t.target, 'note', t.note)
                            ORDER BY t.source, t.id), '[]'::jsonb)
    INTO v_terms
    FROM public.translation_terms t
   WHERE t.lang_code = p_lang AND t.kind = 'term' AND t.active;

  -- the keep entries of the language, and those of every language whose source the language has no active entry for
  SELECT COALESCE(jsonb_agg(jsonb_build_object('source', k.source, 'note', k.note) ORDER BY k.source, k.id), '[]'::jsonb)
    INTO v_keep
    FROM public.translation_terms k
   WHERE k.kind = 'keep' AND k.active
     AND (k.lang_code = p_lang
          OR (k.lang_code IS NULL
              AND NOT EXISTS (SELECT 1 FROM public.translation_terms o
                               WHERE o.active AND o.lang_code = p_lang AND lower(o.source) = lower(k.source))));

  -- the examples: interface texts only, from keys not asked for that share the first two dot-separated parts of one asked for
  IF p_keys IS NOT NULL THEN
    SELECT COALESCE(array_agg(k), '{}'::text[]) INTO v_keys FROM unnest(p_keys) AS u(k) WHERE k IS NOT NULL;
    SELECT COALESCE(array_agg(DISTINCT substring(k from '^[^.]+\.[^.]+')), '{}'::text[]) INTO v_prefixes
      FROM unnest(v_keys) AS u(k) WHERE substring(k from '^[^.]+\.[^.]+') IS NOT NULL;
    IF cardinality(v_prefixes) > 0 THEN
      SELECT COALESCE(jsonb_agg(jsonb_build_object('source', e.src, 'target', e.tgt) ORDER BY e.rank), '[]'::jsonb)
        INTO v_examples
        FROM (SELECT b.value AS src, t.value AS tgt,
                     row_number() OVER (ORDER BY (t.approved_by IS NOT NULL OR NOT t.machine) DESC,
                                                 t.approved_at DESC NULLS LAST, t.key) AS rank
                FROM public.ui_translations t
                JOIN public.ui_translations b ON b.key = t.key AND b.lang_code = v_base
               WHERE t.lang_code = p_lang AND t.status = 'approved' AND NOT t.orphaned AND NOT b.orphaned
                 AND t.value IS NOT NULL AND b.value IS NOT NULL
                 AND char_length(t.value) <= 200 AND char_length(b.value) <= 200
                 AND substring(t.key from '^[^.]+\.[^.]+') = ANY (v_prefixes)
                 AND NOT (t.key = ANY (v_keys))
               ORDER BY 3
               LIMIT 8) e;
    END IF;
  END IF;

  RETURN jsonb_build_object('name_en', v_name_en, 'name_native', v_name_native, 'guide', v_guide,
                            'terms', v_terms, 'keep', v_keep, 'examples', v_examples);
END $function$;
COMMENT ON FUNCTION public.translation_kit_core(text, text[]) IS
  'Stage 2: the pipeline''s kit of one language — its names, guide, active term entries, the keep entries that hold for it and at most eight examples (an interface text of the base language with its approved text, a person''s approval first, then the newest) from keys that share the first two dot-separated parts of a key asked for; more than 100 keys is badValue:keys. Stable; no browser grant.';
REVOKE ALL ON FUNCTION public.translation_kit_core(text, text[]) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_kit_core(text, text[]) TO service_role;

-- ------------------------------------------------------------ 8. the staff reader of the pipeline's kit
CREATE FUNCTION public.admin_translation_pipeline_kit(p_lang text, p_keys text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'machine', NULL, NULL, 'global');
  -- the caller's language scope, as admin_machine_translation_core asks it
  IF NOT public.translation_scope_ok(p_lang) THEN
    PERFORM public.door_refuse('permissionDenied', 'language');
  END IF;
  PERFORM public.translation_kit_language(p_lang, false);
  RETURN public.translation_kit_core(p_lang, p_keys);
END $function$;
COMMENT ON FUNCTION public.admin_translation_pipeline_kit(text, text[]) IS
  'Stage 2: the pipeline''s kit for the caller, behind door_context(staff-reader, translations:machine) and the caller''s language scope as the machine core asks it (permissionDenied:language); badLanguage; baseLocked; then translation_kit_core''s answer.';
REVOKE ALL ON FUNCTION public.admin_translation_pipeline_kit(text, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_translation_pipeline_kit(text, text[]) TO authenticated;
GRANT ALL ON FUNCTION public.admin_translation_pipeline_kit(text, text[]) TO service_role;

-- ------------------------------------------------------------ 9. PROOFS
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-s2t2a-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_staff   uuid := gen_random_uuid();
  v_view    uuid := gen_random_uuid();
  v_trans   uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_sess_s  uuid := gen_random_uuid();
  v_sess_v  uuid := gen_random_uuid();
  v_sess_t  uuid := gen_random_uuid();
  v_role_s  uuid := gen_random_uuid();
  v_role_v  uuid := gen_random_uuid();
  v_role_t  uuid := gen_random_uuid();
  c_staff   text;
  c_view    text;
  c_trans   text;
  c_plain   text;
  v_base    text := public.language_code('base');
  v_answer  jsonb;
  v_msg     text;
  v_id      uuid;
  v_id2     uuid;
  v_n       bigint;
  v_items   jsonb;
  v_kit     jsonb;
  v_plan    text;
  v_role    text;
  v_table   text;
  v_fn      text;
  v_expect  text;
  v_status  text;
  i         integer;
BEGIN
  BEGIN
    -- ---------------------------------------------------------------- scratch rows
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false),
           (v_lang2, v_tag || ' two', v_tag || ' twos', true, false);

    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_view, v_tag || '-view@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_trans, v_tag || '-trans@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-plain@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());

    INSERT INTO public.roles (id, name, description)
    VALUES (v_role_s, v_tag || '-staff', v_tag), (v_role_v, v_tag || '-view', v_tag), (v_role_t, v_tag || '-trans', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_s, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action IN ('view', 'manage', 'machine');
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_v, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action = 'view';
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_t, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action = 'machine';
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_staff, v_role_s, 'global'), (v_view, v_role_v, 'global'), (v_trans, v_role_t, 'global');
    INSERT INTO public.translator_languages (user_id, lang_code) VALUES (v_trans, v_lang);

    -- a verified second factor and a session that used it, for each staff caller
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-f', 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_staff, v_view, v_trans]) AS u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    VALUES (v_sess_s, v_staff, now(), now(), 'aal2'), (v_sess_v, v_view, now(), now(), 'aal2'), (v_sess_t, v_trans, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess_s, now(), now(), 'totp'), (gen_random_uuid(), v_sess_v, now(), now(), 'totp'),
           (gen_random_uuid(), v_sess_t, now(), now(), 'totp');

    c_staff := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_s::text)::text;
    c_view  := json_build_object('sub', v_view::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_v::text)::text;
    c_trans := json_build_object('sub', v_trans::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_t::text)::text;
    c_plain := json_build_object('sub', v_plain::text, 'role', 'authenticated')::text;

    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, a, 1000 FROM unnest(ARRAY[v_staff, v_view, v_trans, v_plain]) AS u, unnest(ARRAY['staff_config', 'import_commit']) AS a;

    -- ---------------------------------------------------------------- P1 the catalogue: tables born closed, constraints, indexes
    FOREACH v_table IN ARRAY ARRAY['translation_terms', 'translation_style'] LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid = ('public.' || v_table)::regclass AND c.relrowsecurity) THEN
        RAISE EXCEPTION 'P1: RLS is not on %', v_table;
      END IF;
      IF (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = v_table) <> 1 THEN
        RAISE EXCEPTION 'P1: % does not hold exactly one policy', v_table;
      END IF;
      IF has_table_privilege('anon', 'public.' || v_table, 'SELECT,INSERT,UPDATE,DELETE')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'SELECT')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'INSERT')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'UPDATE')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'DELETE') THEN
        RAISE EXCEPTION 'P1: a browser role holds a privilege on %', v_table;
      END IF;
      IF NOT has_table_privilege('service_role', 'public.' || v_table, 'SELECT,INSERT,UPDATE,DELETE') THEN
        RAISE EXCEPTION 'P1: the service role lacks a privilege on %', v_table;
      END IF;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM pg_index x WHERE x.indexrelid = 'public.translation_terms_active_source_idx'::regclass
                      AND x.indisunique AND x.indnullsnotdistinct AND x.indpred IS NOT NULL) THEN
      RAISE EXCEPTION 'P1: the active-source index is not unique, null-not-distinct and partial';
    END IF;
    IF (SELECT count(*) FROM pg_trigger g WHERE g.tgrelid IN ('public.translation_terms'::regclass, 'public.translation_style'::regclass)
          AND NOT g.tgisinternal AND g.tgname IN ('translation_terms_updated_at', 'translation_style_updated_at')) <> 2 THEN
      RAISE EXCEPTION 'P1: an updated_at trigger is missing';
    END IF;

    -- ---------------------------------------------------------------- P2 the catalogue: functions (kind, volatility, grants, body)
    FOR v_fn, v_expect IN
      SELECT * FROM (VALUES
        ('translation_kit_language(text,boolean)', 'dabd036e2938510a5b32df6f1b6e5aa6'),
        ('translation_term_put_core(text,jsonb,uuid,boolean)', '9b764f4bf78865abb2736bef6dce1f4a'),
        ('admin_set_translation_term(text,jsonb)', 'ebff9e1c6024c25957ade256c39f0c25'),
        ('admin_import_translation_terms(text,jsonb)', 'a4846253c193103960c108eb1d442d51'),
        ('admin_set_translation_style(text,text)', 'c85cb5685fd0edd8002b708aac33d388'),
        ('admin_translation_kit(text)', '069e74660bb471a1145f1117ff93ad13'),
        ('translation_kit_core(text,text[])', 'd0842a01f74e44be5b8306067665cff3'),
        ('admin_translation_pipeline_kit(text,text[])', '2e09bab45f8b55b4189cd614b133982a')) AS f(a, b)
    LOOP
      IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure) <> v_expect THEN
        RAISE EXCEPTION 'P2: the body of % is not the written one', v_fn;
      END IF;
      IF has_function_privilege('anon', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('public', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('service_role', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION 'P2: the grants of % are wrong for anon, PUBLIC or the service role', v_fn;
      END IF;
      IF has_function_privilege('authenticated', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         IS DISTINCT FROM (v_fn LIKE 'admin\_%') THEN
        RAISE EXCEPTION 'P2: the signed-in grant of % is wrong', v_fn;
      END IF;
      IF (SELECT p.prosecdef FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure) IS DISTINCT FROM (v_fn LIKE 'admin\_%') THEN
        RAISE EXCEPTION 'P2: the security kind of % is wrong', v_fn;
      END IF;
      IF (SELECT p.provolatile::text FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure)
         IS DISTINCT FROM (CASE WHEN v_fn IN ('admin_translation_kit(text)', 'translation_kit_core(text,text[])', 'admin_translation_pipeline_kit(text,text[])')
                                THEN 's' ELSE 'v' END) THEN
        RAISE EXCEPTION 'P2: the volatility of % is wrong', v_fn;
      END IF;
    END LOOP;

    -- ---------------------------------------------------------------- P3 deny proofs: the two tables answer no browser role
    FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      FOREACH v_table IN ARRAY ARRAY['translation_terms', 'translation_style'] LOOP
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          EXECUTE format('SELECT count(*) FROM public.%I', v_table) INTO v_n;
          RESET ROLE;
          RAISE EXCEPTION 'P3: % read %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          IF v_table = 'translation_terms' THEN
            EXECUTE format('INSERT INTO public.%I (kind, source, lang_code, target) VALUES (%L, %L, %L, %L)', v_table, 'term', 'x', v_lang, 'y');
          ELSE
            EXECUTE format('INSERT INTO public.%I (lang_code, guide) VALUES (%L, %L)', v_table, v_lang, 'y');
          END IF;
          RESET ROLE;
          RAISE EXCEPTION 'P3: % inserted into %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          EXECUTE format('UPDATE public.%I SET updated_at = now() WHERE true', v_table);
          RESET ROLE;
          RAISE EXCEPTION 'P3: % updated %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          EXECUTE format('DELETE FROM public.%I WHERE true', v_table);
          RESET ROLE;
          RAISE EXCEPTION 'P3: % deleted from %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
      END LOOP;
    END LOOP;
    -- the cores and the helper answer no browser role
    FOREACH v_fn IN ARRAY ARRAY['translation_kit_language(text,boolean)', 'translation_term_put_core(text,jsonb,uuid,boolean)',
                                'translation_kit_core(text,text[])'] LOOP
      IF has_function_privilege('authenticated', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION 'P3: a signed-in caller may run %', v_fn;
      END IF;
    END LOOP;

    -- ---------------------------------------------------------------- P4 who may write: nobody without translations:manage; a refusal leaves nothing
    SELECT count(*) INTO v_n FROM public.translation_terms;
    PERFORM set_config('request.jwt.claims', c_plain, true);
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', 'a-' || v_hex, 'target', 'b'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P4: a plain user may add a term: %', v_answer; END IF;
    v_answer := public.admin_import_translation_terms(v_lang, '[]'::jsonb);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P4: a plain user may import: %', v_answer; END IF;
    v_answer := public.admin_set_translation_style(v_lang, 'guide');
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P4: a plain user may write a guide: %', v_answer; END IF;
    PERFORM set_config('request.jwt.claims', c_view, true);
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', 'a-' || v_hex, 'target', 'b'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P4: a viewer may add a term: %', v_answer; END IF;
    v_answer := public.admin_set_translation_style(v_lang, 'guide');
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P4: a viewer may write a guide: %', v_answer; END IF;
    PERFORM set_config('request.jwt.claims', c_trans, true);
    v_answer := public.admin_import_translation_terms(v_lang, '[]'::jsonb);
    IF v_answer ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P4: a translator may import: %', v_answer; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (SELECT count(*) FROM public.translation_terms) <> v_n OR EXISTS (SELECT 1 FROM public.translation_style WHERE lang_code = v_lang)
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action IN ('translation.term', 'translation.terms_import', 'translation.style')
                   AND a.actor_id IN (v_plain, v_view, v_trans)) THEN
      RAISE EXCEPTION 'P4: a refused caller left a row';
    END IF;

    -- ---------------------------------------------------------------- P5 the language rule, in every writer
    PERFORM set_config('request.jwt.claims', c_staff, true);
    FOREACH v_fn IN ARRAY ARRAY['term', 'import', 'style'] LOOP
      FOREACH v_expect IN ARRAY ARRAY['unknown', 'base', 'none'] LOOP
        -- a file may hold keep entries for every language: no language is the file's own case, proven below
        CONTINUE WHEN v_fn = 'import' AND v_expect = 'none';
        v_msg := CASE v_expect WHEN 'unknown' THEN 'zz-' || v_hex WHEN 'base' THEN v_base ELSE NULL END;
        v_answer := CASE v_fn
          WHEN 'term'   THEN public.admin_set_translation_term(v_msg, jsonb_build_object('kind', 'term', 'source', 's', 'target', 't'))
          WHEN 'import' THEN public.admin_import_translation_terms(v_msg, jsonb_build_array(jsonb_build_object('kind', 'term', 'source', 's', 'target', 't')))
          ELSE public.admin_set_translation_style(v_msg, 'guide') END;
        IF v_answer ->> 'message' IS DISTINCT FROM (CASE v_expect WHEN 'base' THEN 'baseLocked' ELSE 'badLanguage' END)
           OR current_setting('response.status', true) IS DISTINCT FROM '400' THEN
          RAISE EXCEPTION 'P5: % with % answered %', v_fn, v_expect, v_answer;
        END IF;
      END LOOP;
    END LOOP;
    -- a keep entry for every language is allowed (no language at all); a term without a language is badLanguage
    v_answer := public.admin_set_translation_term(NULL, jsonb_build_object('kind', 'keep', 'source', 'K-' || v_hex));
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'result' IS DISTINCT FROM 'added' THEN RAISE EXCEPTION 'P5: keep for every language: %', v_answer; END IF;
    v_id2 := (v_answer ->> 'id')::uuid;
    v_answer := public.admin_import_translation_terms(NULL, jsonb_build_array(jsonb_build_object('kind', 'term', 'source', 's', 'target', 't')));
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'refusedCount' IS DISTINCT FROM '1' OR v_answer -> 'refused' -> 0 ->> 'code' IS DISTINCT FROM 'badLanguage' THEN
      RAISE EXCEPTION 'P5: a term for no language in a file: %', v_answer;
    END IF;

    -- ---------------------------------------------------------------- P6 the single door: add, never overwrite, change, retire, restore
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', '  Cart-' || v_hex || '  ', 'target', ' word ', 'note', 'n'));
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'result' IS DISTINCT FROM 'added' THEN RAISE EXCEPTION 'P6: add: %', v_answer; END IF;
    v_id := (v_answer ->> 'id')::uuid;
    IF NOT EXISTS (SELECT 1 FROM public.translation_terms WHERE id = v_id AND source = 'Cart-' || v_hex AND target = 'word' AND note = 'n' AND active AND updated_by = v_staff) THEN
      RAISE EXCEPTION 'P6: the added row is not as written';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.term' AND a.actor_id = v_staff AND a.meta ->> 'id' = v_id::text
          AND a.meta ->> 'result' = 'added' AND a.meta ->> 'source' = 'Cart-' || v_hex) <> 1 THEN
      RAISE EXCEPTION 'P6: the add has no audit row';
    END IF;
    -- the same source in another case: termExists, nothing written
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', 'CART-' || v_hex, 'target', 'z'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'termExists' THEN RAISE EXCEPTION 'P6: a duplicate was not refused: %', v_answer; END IF;
    -- the same source in another language is another entry
    v_answer := public.admin_set_translation_term(v_lang2, jsonb_build_object('kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'z'));
    IF v_answer ->> 'result' IS DISTINCT FROM 'added' THEN RAISE EXCEPTION 'P6: the same source in another language: %', v_answer; END IF;
    -- a change by id, a note kept when none is sent, an unchanged resend
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('id', v_id, 'kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'new'));
    IF v_answer ->> 'result' IS DISTINCT FROM 'changed' THEN RAISE EXCEPTION 'P6: change: %', v_answer; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.translation_terms WHERE id = v_id AND target = 'new' AND note = 'n') THEN RAISE EXCEPTION 'P6: the note was not kept'; END IF;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('id', v_id, 'kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'new'));
    IF v_answer ->> 'result' IS DISTINCT FROM 'unchanged' THEN RAISE EXCEPTION 'P6: unchanged: %', v_answer; END IF;
    -- retire, then the source is free for a new entry; the retired one cannot come back beside it
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('id', v_id, 'kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'new', 'active', false));
    IF v_answer ->> 'result' IS DISTINCT FROM 'changed' OR EXISTS (SELECT 1 FROM public.translation_terms WHERE id = v_id AND active) THEN RAISE EXCEPTION 'P6: retire: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'again'));
    IF v_answer ->> 'result' IS DISTINCT FROM 'added' THEN RAISE EXCEPTION 'P6: add after retire: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('id', v_id, 'kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'new', 'active', true));
    IF v_answer ->> 'message' IS DISTINCT FROM 'termExists' THEN RAISE EXCEPTION 'P6: restore beside an active entry: %', v_answer; END IF;
    -- an id no row holds, an id of another language, an id of another kind
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('id', gen_random_uuid(), 'kind', 'term', 'source', 'q', 'target', 'q'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'unknownTerm' THEN RAISE EXCEPTION 'P6: unknownTerm: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang2, jsonb_build_object('id', v_id, 'kind', 'term', 'source', 'Cart-' || v_hex, 'target', 'q'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:lang' THEN RAISE EXCEPTION 'P6: another language''s id: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('id', v_id, 'kind', 'keep', 'source', 'Cart-' || v_hex));
    IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:kind' THEN RAISE EXCEPTION 'P6: another kind''s id: %', v_answer; END IF;
    -- the value rules, each a detail of its own
    FOR v_expect, v_msg IN
      SELECT * FROM (VALUES
        ('{"kind":"x","source":"s","target":"t"}',                                  'badValue:kind'),
        ('{"kind":"term","target":"t"}',                                            'required:source'),
        ('{"kind":"term","source":"   ","target":"t"}',                             'required:source'),
        ('{"kind":"term","source":5,"target":"t"}',                                 'badValue:source'),
        ('{"kind":"term","source":"a\nb","target":"t"}',                            'badValue:source'),
        ('{"kind":"term","source":"s"}',                                            'required:target'),
        ('{"kind":"term","source":"s","target":7}',                                 'badValue:target'),
        ('{"kind":"keep","source":"s","target":"t"}',                               'badValue:target'),
        ('{"kind":"term","source":"s","target":"t","note":4}',                      'badValue:note'),
        ('{"kind":"term","source":"s","target":"t","active":"yes"}',                'badValue:active')) AS f(a, b)
    LOOP
      v_answer := public.admin_set_translation_term(v_lang, v_expect::jsonb);
      IF v_answer ->> 'message' IS DISTINCT FROM v_msg THEN RAISE EXCEPTION 'P6: % answered % not %', v_expect, v_answer, v_msg; END IF;
    END LOOP;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', repeat('s', 121), 'target', 't'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'tooLong:source' THEN RAISE EXCEPTION 'P6: a long source: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', 's', 'target', repeat('t', 201)));
    IF v_answer ->> 'message' IS DISTINCT FROM 'tooLong:target' THEN RAISE EXCEPTION 'P6: a long target: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'term', 'source', 's', 'target', 't', 'note', repeat('n', 301)));
    IF v_answer ->> 'message' IS DISTINCT FROM 'tooLong:note' THEN RAISE EXCEPTION 'P6: a long note: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(v_lang, '[1]'::jsonb);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:item' THEN RAISE EXCEPTION 'P6: an item that is no object: %', v_answer; END IF;
    -- a keep entry holds for one language and, apart, for every language
    v_answer := public.admin_set_translation_term(v_lang, jsonb_build_object('kind', 'keep', 'source', 'K-' || v_hex));
    IF v_answer ->> 'result' IS DISTINCT FROM 'added' THEN RAISE EXCEPTION 'P6: keep for one language: %', v_answer; END IF;
    v_answer := public.admin_set_translation_term(NULL, jsonb_build_object('kind', 'keep', 'source', 'k-' || v_hex));
    IF v_answer ->> 'message' IS DISTINCT FROM 'termExists' THEN RAISE EXCEPTION 'P6: a duplicate keep entry for every language: %', v_answer; END IF;

    -- ---------------------------------------------------------------- P7 the import: a file twice, the refused listed with place and code, the cap on the list
    v_answer := public.admin_import_translation_terms(v_lang, jsonb_build_array(
      jsonb_build_object('kind', 'term', 'source', 'I1-' || v_hex, 'target', 'one'),
      jsonb_build_object('kind', 'term', 'source', 'I2-' || v_hex, 'target', 'two', 'note', 'n2'),
      jsonb_build_object('kind', 'term', 'source', 'I3-' || v_hex),
      jsonb_build_object('kind', 'keep', 'source', 'I4-' || v_hex)));
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'added' IS DISTINCT FROM '3' OR v_answer ->> 'changed' IS DISTINCT FROM '0'
       OR v_answer ->> 'unchanged' IS DISTINCT FROM '0' OR v_answer ->> 'refusedCount' IS DISTINCT FROM '1'
       OR v_answer -> 'refused' -> 0 ->> 'place' IS DISTINCT FROM '3' OR v_answer -> 'refused' -> 0 ->> 'code' IS DISTINCT FROM 'required'
       OR v_answer -> 'refused' -> 0 ->> 'detail' IS DISTINCT FROM 'target' THEN
      RAISE EXCEPTION 'P7: the first import: %', v_answer;
    END IF;
    IF EXISTS (SELECT 1 FROM public.translation_terms WHERE lang_code = v_lang AND source = 'I3-' || v_hex) THEN RAISE EXCEPTION 'P7: a refused item was written'; END IF;
    -- the same file again: every written item unchanged (a file can be imported twice)
    v_answer := public.admin_import_translation_terms(v_lang, jsonb_build_array(
      jsonb_build_object('kind', 'term', 'source', 'I1-' || v_hex, 'target', 'one'),
      jsonb_build_object('kind', 'term', 'source', 'I2-' || v_hex, 'target', 'two', 'note', 'n2'),
      jsonb_build_object('kind', 'keep', 'source', 'I4-' || v_hex)));
    IF v_answer ->> 'added' IS DISTINCT FROM '0' OR v_answer ->> 'changed' IS DISTINCT FROM '0' OR v_answer ->> 'unchanged' IS DISTINCT FROM '3' OR v_answer ->> 'refusedCount' IS DISTINCT FROM '0' THEN
      RAISE EXCEPTION 'P7: the second import: %', v_answer;
    END IF;
    -- a file changes the active entry of the same source
    v_answer := public.admin_import_translation_terms(v_lang, jsonb_build_array(
      jsonb_build_object('kind', 'term', 'source', 'i1-' || v_hex, 'target', 'uno')));
    IF v_answer ->> 'changed' IS DISTINCT FROM '1' OR NOT EXISTS (SELECT 1 FROM public.translation_terms WHERE lang_code = v_lang AND lower(source) = 'i1-' || v_hex AND target = 'uno' AND active) THEN
      RAISE EXCEPTION 'P7: a changed entry: %', v_answer;
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.terms_import' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang) <> 3 THEN
      RAISE EXCEPTION 'P7: one audit row per import expected';
    END IF;
    -- more than fifty refused: fifty listed, all counted
    SELECT jsonb_agg(jsonb_build_object('kind', 'term', 'source', 'R' || g)) INTO v_items FROM generate_series(1, 55) g;
    v_answer := public.admin_import_translation_terms(v_lang, v_items);
    IF v_answer ->> 'refusedCount' IS DISTINCT FROM '55' OR jsonb_array_length(v_answer -> 'refused') <> 50
       OR v_answer -> 'refused' -> 49 ->> 'place' IS DISTINCT FROM '50' THEN
      RAISE EXCEPTION 'P7: the refused list: %', jsonb_build_object('count', v_answer ->> 'refusedCount');
    END IF;
    -- the file's own shape
    v_answer := public.admin_import_translation_terms(v_lang, '{"a":1}'::jsonb);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:items' THEN RAISE EXCEPTION 'P7: items that are no array: %', v_answer; END IF;
    v_answer := public.admin_import_translation_terms(v_lang, '[1]'::jsonb);
    IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:items' THEN RAISE EXCEPTION 'P7: an item that is no object: %', v_answer; END IF;
    SELECT jsonb_agg('{}'::jsonb) INTO v_items FROM generate_series(1, 2001) g;
    v_answer := public.admin_import_translation_terms(v_lang, v_items);
    IF v_answer ->> 'message' IS DISTINCT FROM 'tooManyRows' THEN RAISE EXCEPTION 'P7: more than 2000 items: %', v_answer; END IF;

    -- ---------------------------------------------------------------- P8 the cap: 2000 active entries a language
    INSERT INTO public.translation_terms (lang_code, kind, source, target)
    SELECT v_lang2, 'term', 'cap' || g, 'x' FROM generate_series(1, 1999) g;
    -- the scratch language already holds the one entry of P6, so it holds 2000 now
    SELECT count(*) INTO v_n FROM public.translation_terms WHERE lang_code = v_lang2 AND active;
    IF v_n <> 2000 THEN RAISE EXCEPTION 'P8: the scratch language holds % entries', v_n; END IF;
    v_answer := public.admin_set_translation_term(v_lang2, jsonb_build_object('kind', 'term', 'source', 'over', 'target', 'x'));
    IF v_answer ->> 'message' IS DISTINCT FROM 'tooManyRows' THEN RAISE EXCEPTION 'P8: the 2001st entry: %', v_answer; END IF;
    v_answer := public.admin_import_translation_terms(v_lang2, jsonb_build_array(
      jsonb_build_object('kind', 'term', 'source', 'cap1', 'target', 'x'),
      jsonb_build_object('kind', 'term', 'source', 'over', 'target', 'x')));
    IF v_answer ->> 'unchanged' IS DISTINCT FROM '1' OR v_answer ->> 'refusedCount' IS DISTINCT FROM '1' OR v_answer -> 'refused' -> 0 ->> 'code' IS DISTINCT FROM 'tooManyRows' THEN
      RAISE EXCEPTION 'P8: the import at the cap: %', v_answer;
    END IF;

    -- ---------------------------------------------------------------- P9 the style guide
    v_answer := public.admin_set_translation_style(v_lang, '  Be warm.  ');
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR NOT EXISTS (SELECT 1 FROM public.translation_style WHERE lang_code = v_lang AND guide = 'Be warm.' AND updated_by = v_staff) THEN
      RAISE EXCEPTION 'P9: the guide: %', v_answer;
    END IF;
    v_answer := public.admin_set_translation_style(v_lang, 'Be warm, brief.');
    IF NOT EXISTS (SELECT 1 FROM public.translation_style WHERE lang_code = v_lang AND guide = 'Be warm, brief.') OR (SELECT count(*) FROM public.translation_style WHERE lang_code = v_lang) <> 1 THEN
      RAISE EXCEPTION 'P9: the changed guide';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.style' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang) <> 2
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'translation.style' AND a.meta::text LIKE '%warm%') THEN
      RAISE EXCEPTION 'P9: the audit rows hold the length and never the text';
    END IF;
    v_answer := public.admin_set_translation_style(v_lang, repeat('g', 4001));
    IF v_answer ->> 'message' IS DISTINCT FROM 'tooLong:guide' THEN RAISE EXCEPTION 'P9: a long guide: %', v_answer; END IF;
    v_answer := public.admin_set_translation_style(v_lang, repeat('g', 4000));
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'P9: a guide of 4000: %', v_answer; END IF;
    v_answer := public.admin_set_translation_style(v_lang, E'  \n ');
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR EXISTS (SELECT 1 FROM public.translation_style WHERE lang_code = v_lang) THEN
      RAISE EXCEPTION 'P9: an empty guide removes the row: %', v_answer;
    END IF;
    v_answer := public.admin_set_translation_style(v_lang, NULL);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'P9: a null guide on no row: %', v_answer; END IF;
    v_answer := public.admin_set_translation_style(v_lang, 'Be warm.');

    -- ---------------------------------------------------------------- P10 the staff reader: the language's entries and every language's, active and retired, ordered
    PERFORM set_config('request.jwt.claims', c_view, true);
    PERFORM set_config('door.outer', '', true);
    v_kit := public.admin_translation_kit(v_lang);
    IF v_kit ->> 'guide' IS DISTINCT FROM 'Be warm.' THEN RAISE EXCEPTION 'P10: the guide: %', v_kit ->> 'guide'; END IF;
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'terms') e WHERE e ->> 'id' = v_id::text AND e ->> 'active' = 'false')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'terms') e WHERE e ->> 'id' = v_id2::text AND e ->> 'lang_code' IS NULL)
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'terms') e WHERE e ->> 'lang_code' = v_lang2) THEN
      RAISE EXCEPTION 'P10: the entries a viewer reads';
    END IF;
    IF (SELECT jsonb_agg(e ->> 'id') FROM jsonb_array_elements(v_kit -> 'terms') e)
       IS DISTINCT FROM (SELECT jsonb_agg(t.id::text ORDER BY t.kind, t.source, t.id) FROM public.translation_terms t WHERE t.lang_code IS NULL OR t.lang_code = v_lang) THEN
      RAISE EXCEPTION 'P10: the order of the entries';
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_kit := public.admin_translation_kit(NULL);
    IF v_kit ->> 'guide' IS NOT NULL OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'terms') e WHERE e ->> 'lang_code' IS NOT NULL) THEN
      RAISE EXCEPTION 'P10: with no language: %', v_kit;
    END IF;
    BEGIN
      PERFORM set_config('door.outer', '', true);
      v_kit := public.admin_translation_kit('zz-' || v_hex);
      RAISE EXCEPTION 'P10: an unknown language was read';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg::jsonb ->> 'message' IS DISTINCT FROM 'badLanguage' THEN RAISE EXCEPTION 'P10: the refusal %', v_msg; END IF;
    END;
    PERFORM set_config('request.jwt.claims', c_plain, true);
    BEGIN
      PERFORM set_config('door.outer', '', true);
      v_kit := public.admin_translation_kit(v_lang);
      RAISE EXCEPTION 'P10: a plain user read the kit';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg::jsonb ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P10: the refusal %', v_msg; END IF;
    END;

    -- ---------------------------------------------------------------- P11 the pipeline's kit: scope, language, keys, names, guide, entries, keep rule
    PERFORM set_config('request.jwt.claims', c_trans, true);
    PERFORM set_config('door.outer', '', true);
    v_kit := public.admin_translation_pipeline_kit(v_lang, ARRAY[]::text[]);
    IF v_kit ->> 'name_en' IS DISTINCT FROM v_tag || ' one' OR v_kit ->> 'name_native' IS DISTINCT FROM v_tag || ' ones' OR v_kit ->> 'guide' IS DISTINCT FROM 'Be warm.' THEN
      RAISE EXCEPTION 'P11: the names and the guide: %', v_kit;
    END IF;
    -- active term entries of the language alone: the retired Cart entry is out, the active one (again) is in
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'terms') e WHERE e ->> 'source' = 'Cart-' || v_hex AND e ->> 'target' = 'again')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'terms') e WHERE e ->> 'target' = 'new')
       OR (SELECT count(*) FROM jsonb_array_elements(v_kit -> 'terms') e) <> (SELECT count(*) FROM public.translation_terms t WHERE t.lang_code = v_lang AND t.kind = 'term' AND t.active) THEN
      RAISE EXCEPTION 'P11: the term entries: %', v_kit -> 'terms';
    END IF;
    -- keep: the language's own entry and the every-language entry whose source it has no active entry for (lower-cased match)
    INSERT INTO public.translation_terms (lang_code, kind, source) VALUES (NULL, 'keep', 'E-' || v_hex), (NULL, 'keep', 'F-' || v_hex);
    INSERT INTO public.translation_terms (lang_code, kind, source, target) VALUES (v_lang, 'term', 'e-' || v_hex, 'own word');
    PERFORM set_config('door.outer', '', true);
    v_kit := public.admin_translation_pipeline_kit(v_lang, NULL);
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'keep') e WHERE e ->> 'source' = 'K-' || v_hex)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'keep') e WHERE e ->> 'source' = 'F-' || v_hex)
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_kit -> 'keep') e WHERE e ->> 'source' = 'E-' || v_hex) THEN
      RAISE EXCEPTION 'P11: the keep entries: %', v_kit -> 'keep';
    END IF;
    IF v_kit -> 'examples' IS DISTINCT FROM '[]'::jsonb THEN RAISE EXCEPTION 'P11: examples with no keys'; END IF;
    -- the language scope and the rest of the order
    v_answer := NULL;
    FOREACH v_expect IN ARRAY ARRAY['scope', 'unknown', 'base', 'keys'] LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM public.admin_translation_pipeline_kit(
          CASE v_expect WHEN 'scope' THEN v_lang2 WHEN 'unknown' THEN 'zz-' || v_hex WHEN 'base' THEN v_base ELSE v_lang END,
          CASE v_expect WHEN 'keys' THEN (SELECT array_agg('k' || g) FROM generate_series(1, 101) g) ELSE ARRAY['a']::text[] END);
        RAISE EXCEPTION 'P11: % was not refused', v_expect;
      EXCEPTION WHEN SQLSTATE 'PGRST' THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        -- the translator's scope holds one language: another language and an unknown code are both out of scope; the base is out of scope too
        IF v_msg::jsonb ->> 'message' IS DISTINCT FROM (CASE v_expect WHEN 'keys' THEN 'badValue:keys' ELSE 'permissionDenied:language' END) THEN
          RAISE EXCEPTION 'P11: % answered %', v_expect, v_msg;
        END IF;
      END;
    END LOOP;
    -- a manage-holder is in scope everywhere: the language rule and the keys ceiling answer
    PERFORM set_config('request.jwt.claims', c_staff, true);
    FOREACH v_expect IN ARRAY ARRAY['unknown', 'base', 'keys'] LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM public.admin_translation_pipeline_kit(
          CASE v_expect WHEN 'unknown' THEN 'zz-' || v_hex WHEN 'base' THEN v_base ELSE v_lang END,
          CASE v_expect WHEN 'keys' THEN (SELECT array_agg('k' || g) FROM generate_series(1, 101) g) ELSE ARRAY['a']::text[] END);
        RAISE EXCEPTION 'P11: % was not refused for staff', v_expect;
      EXCEPTION WHEN SQLSTATE 'PGRST' THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        IF v_msg::jsonb ->> 'message' IS DISTINCT FROM (CASE v_expect WHEN 'unknown' THEN 'badLanguage' WHEN 'base' THEN 'baseLocked' ELSE 'badValue:keys' END) THEN
          RAISE EXCEPTION 'P11: % answered % for staff', v_expect, v_msg;
        END IF;
      END;
    END LOOP;
    -- a viewer has no machine permission
    PERFORM set_config('request.jwt.claims', c_view, true);
    BEGIN
      PERFORM set_config('door.outer', '', true);
      PERFORM public.admin_translation_pipeline_kit(v_lang, NULL);
      RAISE EXCEPTION 'P11: a viewer read the pipeline kit';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg::jsonb ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN RAISE EXCEPTION 'P11: the refusal %', v_msg; END IF;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- P12 the examples: base text with its approved text, a person first, at most eight, shared prefix, not asked for, up to 200 characters
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    SELECT v_tag || '.nav.k' || g, v_base, 'base ' || g, 'approved', false, NULL, now() FROM generate_series(1, 12) g;
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    VALUES (v_tag || '.nav.ask', v_base, 'base ask', 'approved', false, NULL, now()),
           (v_tag || '.other.k1', v_base, 'base other', 'approved', false, NULL, now()),
           (v_tag || '.nav.long', v_base, 'base long', 'approved', false, NULL, now()),
           (v_tag || '.nav.orph', v_base, 'base orph', 'approved', false, NULL, now());
    -- k1..k4 a person approved; k5..k12 machine texts with no person (the newest approved first among them)
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    SELECT v_tag || '.nav.k' || g, v_lang, CASE WHEN g <= 4 THEN 'P' || g ELSE 'M' || g END,
           'approved', g > 4, CASE WHEN g <= 4 THEN v_staff END, now() - make_interval(mins => 100 - g)
      FROM generate_series(1, 12) g;
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    VALUES (v_tag || '.nav.ask', v_lang, 'ASKED', 'approved', false, v_staff, now()),
           (v_tag || '.other.k1', v_lang, 'OTHER', 'approved', false, v_staff, now()),
           (v_tag || '.nav.long', v_lang, repeat('L', 201), 'approved', false, v_staff, now());
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at, orphaned)
    VALUES (v_tag || '.nav.orph', v_lang, 'ORPH', 'approved', false, v_staff, now(), true);
    v_kit := public.translation_kit_core(v_lang, ARRAY[v_tag || '.nav.ask', NULL]);
    IF jsonb_array_length(v_kit -> 'examples') <> 8 THEN RAISE EXCEPTION 'P12: % examples', jsonb_array_length(v_kit -> 'examples'); END IF;
    IF (SELECT jsonb_agg(e ->> 'target') FROM jsonb_array_elements(v_kit -> 'examples') e)
       IS DISTINCT FROM '["P4","P3","P2","P1","M12","M11","M10","M9"]'::jsonb THEN
      RAISE EXCEPTION 'P12: the examples %', (SELECT jsonb_agg(e ->> 'target') FROM jsonb_array_elements(v_kit -> 'examples') e);
    END IF;
    IF v_kit -> 'examples' -> 0 ->> 'source' IS DISTINCT FROM 'base 4' THEN RAISE EXCEPTION 'P12: the example''s source'; END IF;
    v_kit := public.translation_kit_core(v_lang, ARRAY['nokey.nav.x']);
    IF v_kit -> 'examples' IS DISTINCT FROM '[]'::jsonb THEN RAISE EXCEPTION 'P12: examples from a key with no neighbour'; END IF;

    -- ---------------------------------------------------------------- P13 the plan: the kit reader's read uses the language index
    v_n := 0;
    SET LOCAL enable_seqscan = off;
    FOR v_plan IN EXECUTE 'EXPLAIN SELECT 1 FROM public.translation_terms t WHERE t.lang_code = ' || quote_literal(v_lang) || ' ORDER BY t.kind, t.source' LOOP
      IF v_plan LIKE '%translation_terms_lang_idx%' THEN v_n := 1; END IF;
    END LOOP;
    SET LOCAL enable_seqscan = on;
    IF v_n IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'P13: the language index is not used'; END IF;

    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'stage2-t2-a-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t2-a-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261205090000') ON CONFLICT DO NOTHING;
