-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 4, file 5 of 5 — THE CONSOLE'S READERS (ACT-037; DEC-575, DEC-582; brief
-- docs/governance/briefs/cursor-stage2-t4.md, Part C). Three staff readers on the door shell behind translations:view, each written out
-- WHOLE from its last declaration and each given what the console draws: admin_list_translations (20261123131500_ee2c7dee-14da-4f27-8122-068afc226a75.sql)
-- and admin_list_entity_translations (the same file) gain ONE trailing argument, p_mark text DEFAULT NULL, and two returned columns before
-- total_count, approved_kind and ai_note, the row's own; p_mark null, empty or all filters nothing, ai and person keep the rows whose
-- approved_kind is that word, any other value is badValue with the detail mark (after the gate, before any row is read). admin_list_languages
-- (20261114114500_fedfce7d-18b0-409e-9ba2-d7f465ce3d2b.sql) gains three returned columns after updated_at: ai_approval, ai_approval_shut_at and
-- ai_test, which is null for a language with no run and else the newest run by its start time as an object of run, state, started_at,
-- finished_at, done, total, counts, translator and reviewer. Nothing else of the three bodies changes: the gate, every other filter, the order, the
-- paging (the proof reads each body's md5 and the new bodies differ from the landed ones by the lines named here).
-- THE THREE DROP STATEMENTS ARE THIS FILE'S ONLY DESTRUCTIVE STATEMENTS. A returned column cannot be added by CREATE OR REPLACE, so each reader is
-- dropped and created again in this same file, with its REVOKE and GRANT lines restated in full (a DROP and CREATE that restated only authenticated
-- once took the service role's EXECUTE: DEC-392):
--   DROP FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text)
--   DROP FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb)
--   DROP FUNCTION public.admin_list_languages()
-- They are safe: no SQL object depends on a reader (the app calls each by RPC, by named arguments, and reads each answer by column name, so an
-- added trailing argument with a default and added columns change nothing it reads); the pre-checks name each live body's md5 and refuse a
-- database whose reader is not the one declared above; and each function stands again, with the same grants, before the file ends.
-- Proofs on scratch rows, as a scratch viewer who holds translations:view and nothing else: (a) the catalogue facts and the three new bodies' md5,
-- (b) the interface list — the mark and the note of a person-approved, an AI-approved and a machine row, every p_mark word, badValue:mark, p_after and
-- every other filter as before — (c) the same for the catalogue list, (d) the languages reader — the switch, the closing time, null for no run, the
-- newest run's object — and the index its lookup uses.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206040300') THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 5: the previous file''s mark (20261206040300, cursor-stage2-t4 file 4) must be applied first';
  END IF;
  IF to_regclass('public.translation_test_runs') IS NULL OR to_regclass('public.translation_test_items') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 5: the test''s tables must exist';
  END IF;
  IF to_regprocedure('public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text)') IS NULL
     OR to_regprocedure('public.admin_list_entity_translations(text,text,text,integer,integer,jsonb)') IS NULL
     OR to_regprocedure('public.admin_list_languages()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 5: a reader this file redeclares is not declared with the argument list this file drops';
  END IF;
  IF to_regprocedure('public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)') IS NOT NULL
     OR to_regprocedure('public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 5: a reader of the new argument list already exists';
  END IF;
  -- the live bodies, both sides without the carriage return, as read on ethio-staging and on production on 6 Dec
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = to_regprocedure('public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text)')) IS DISTINCT FROM '00cf17ed29fdeecbd8139e983c7aa036'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = to_regprocedure('public.admin_list_entity_translations(text,text,text,integer,integer,jsonb)')) IS DISTINCT FROM 'f2c1a07a86f940c679875f2a14ffdbef'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = to_regprocedure('public.admin_list_languages()')) IS DISTINCT FROM '73cf6ce46ae354b2d0e2e54fafed9d5b' THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 5: a reader''s live body is not the one this file redeclares (00cf17ed… / f2c1a07a… / 73cf6ce4…)';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the three readers, dropped and created again with their grants
DROP FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text);
DROP FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb);
DROP FUNCTION public.admin_list_languages();

CREATE FUNCTION public.admin_list_translations(
  p_lang text,
  p_status text DEFAULT NULL::text,
  p_flagged boolean DEFAULT NULL::boolean,
  p_search text DEFAULT NULL::text,
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0,
  p_orphaned boolean DEFAULT NULL::boolean,
  p_after text DEFAULT NULL::text,
  p_mark text DEFAULT NULL::text)
RETURNS TABLE(key text, lang_code text, value text, source_value text, status text,
              machine boolean, flagged boolean, flag_note text, updated_by uuid,
              updated_at timestamp with time zone, approved_by uuid,
              approved_at timestamp with time zone, orphaned boolean,
              context text, approved_kind text, ai_note jsonb, total_count bigint)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
#variable_conflict use_column
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');

  -- the mark's filter: null, empty and all filter nothing; ai and person keep the rows whose approved_kind is that word
  IF p_mark IS NOT NULL AND p_mark NOT IN ('', 'all', 'ai', 'person') THEN
    PERFORM public.door_refuse('badValue', 'mark');
  END IF;

  RETURN QUERY
  WITH base AS (SELECT l.code FROM public.languages l WHERE l.is_base LIMIT 1),
  filtered AS (
    SELECT t.key, t.lang_code, t.value, src.value AS source_value, t.status,
           t.machine, t.flagged, t.flag_note, t.updated_by, t.updated_at,
           t.approved_by, t.approved_at, t.orphaned, src.context AS context,
           t.approved_kind, t.ai_note
      FROM public.ui_translations t
      LEFT JOIN public.ui_translations src
        ON src.key = t.key AND src.lang_code = (SELECT code FROM base)
     WHERE t.lang_code = p_lang
       AND (p_after IS NULL OR t.key > p_after)
       AND (p_orphaned IS NULL OR t.orphaned = p_orphaned)
       AND (p_status IS NULL OR p_status = '' OR p_status = 'all' OR t.status = p_status)
       AND (p_flagged IS NULL OR t.flagged = p_flagged)
       AND (p_mark IS NULL OR p_mark = '' OR p_mark = 'all' OR t.approved_kind = p_mark)
       AND (p_search IS NULL OR p_search = ''
            OR t.key ILIKE '%' || p_search || '%'
            OR COALESCE(t.value, '') ILIKE '%' || p_search || '%'
            OR COALESCE(src.value, '') ILIKE '%' || p_search || '%')
  )
  SELECT f.key, f.lang_code, f.value, f.source_value, f.status, f.machine,
         f.flagged, f.flag_note, f.updated_by, f.updated_at, f.approved_by,
         f.approved_at, f.orphaned, f.context, f.approved_kind, f.ai_note, COUNT(*) OVER () AS total_count
    FROM filtered f
   ORDER BY f.key
   LIMIT GREATEST(COALESCE(p_limit, 50), 1)
  OFFSET GREATEST(COALESCE(p_offset, 0), 0);
END $function$;

CREATE FUNCTION public.admin_list_entity_translations(p_lang text, p_status text DEFAULT NULL::text, p_search text DEFAULT NULL::text, p_limit integer DEFAULT 50, p_offset integer DEFAULT 0, p_after jsonb DEFAULT NULL::jsonb, p_mark text DEFAULT NULL::text)
 RETURNS TABLE(entity_type text, entity_id uuid, field text, label text, identifier text, source_value text, value text, status text, machine boolean, flagged boolean, flag_note text, updated_by uuid, updated_at timestamp with time zone, approved_by uuid, approved_at timestamp with time zone, approved_kind text, ai_note jsonb, total_count bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_etype  text;
  v_elabel text;
  v_eid    uuid;
  v_efield text;
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');

  -- the mark's filter: null, empty and all filter nothing; ai and person keep the rows whose approved_kind is that word
  IF p_mark IS NOT NULL AND p_mark NOT IN ('', 'all', 'ai', 'person') THEN
    PERFORM public.door_refuse('badValue', 'mark');
  END IF;

  IF p_after IS NOT NULL THEN
    IF jsonb_typeof(p_after) IS DISTINCT FROM 'object' THEN
      PERFORM public.door_refuse('badValue', 'after');
    END IF;
    IF (SELECT count(*) FROM jsonb_object_keys(p_after)) <> 4
       OR NOT (p_after ?& ARRAY['etype', 'elabel', 'eid', 'efield'])
       OR jsonb_typeof(p_after->'etype') IS DISTINCT FROM 'string'
       OR jsonb_typeof(p_after->'eid') IS DISTINCT FROM 'string'
       OR jsonb_typeof(p_after->'efield') IS DISTINCT FROM 'string'
       OR jsonb_typeof(p_after->'elabel') NOT IN ('string', 'null') THEN
      PERFORM public.door_refuse('badValue', 'after');
    END IF;
    BEGIN
      v_eid := (p_after->>'eid')::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      PERFORM public.door_refuse('badValue', 'after');
    END;
    v_etype := p_after->>'etype';
    v_elabel := COALESCE(p_after->>'elabel', '');
    v_efield := p_after->>'efield';
  END IF;

  RETURN QUERY
  WITH universe AS (
    SELECT 'category'::text AS etype, c.id AS eid, 'name'::text AS efield,
           c.name_en AS elabel, c.slug::text AS eident
      FROM public.categories c WHERE c.is_active
    UNION ALL
    -- A location has no operator-facing machine identity in this console.
    SELECT 'location'::text, l.id, 'name'::text, l.name_en, NULL::text
      FROM public.locations l WHERE l.is_active
    UNION ALL
    SELECT 'attribute'::text, a.id, 'label'::text, a.name_en, a.attr_key::text
      FROM public.attributes a
    UNION ALL
    SELECT 'attribute'::text, a.id, 'option:' || (o->>'value'),
           o->>'label_en', a.attr_key || ' · ' || (o->>'value')
      FROM public.attributes a, jsonb_array_elements(coalesce(a.options, '[]'::jsonb)) o
     WHERE coalesce((o->>'active')::boolean, true)
       AND length(btrim(coalesce(o->>'label_en', ''))) > 0
       AND p_lang IS DISTINCT FROM public.language_code('pair')
  ),
  joined AS (
    SELECT u.etype, u.eid, u.efield, u.elabel, u.eident,
           t.value, COALESCE(t.status, 'untranslated') AS status,
           COALESCE(t.machine, false) AS machine,
           COALESCE(t.flagged, false) AS flagged,
           t.flag_note, t.updated_by, t.updated_at, t.approved_by, t.approved_at,
           t.approved_kind, t.ai_note
      FROM universe u
      LEFT JOIN public.entity_translations t
        ON t.entity_type = u.etype AND t.entity_id = u.eid
       AND t.field = u.efield AND t.lang_code = p_lang
  ),
  filtered AS (
    SELECT * FROM joined j
     WHERE (p_status IS NULL OR p_status = '' OR p_status = 'all' OR j.status = p_status)
       AND (p_search IS NULL OR p_search = ''
            OR j.elabel ILIKE '%' || p_search || '%'
            OR COALESCE(j.value, '') ILIKE '%' || p_search || '%')
       AND (p_mark IS NULL OR p_mark = '' OR p_mark = 'all' OR j.approved_kind = p_mark)
       AND (p_after IS NULL
            OR (j.etype, COALESCE(j.elabel, ''), j.eid, j.efield) > (v_etype, v_elabel, v_eid, v_efield))
  )
  SELECT f.etype, f.eid, f.efield, f.elabel, f.eident, f.elabel, f.value, f.status,
         f.machine, f.flagged, f.flag_note, f.updated_by, f.updated_at,
         f.approved_by, f.approved_at, f.approved_kind, f.ai_note, COUNT(*) OVER () AS total_count
    FROM filtered f
   ORDER BY f.etype, COALESCE(f.elabel, ''), f.eid, f.efield
   LIMIT GREATEST(COALESCE(p_limit, 50), 1)
  OFFSET GREATEST(COALESCE(p_offset, 0), 0);
END $function$;

CREATE FUNCTION public.admin_list_languages()
RETURNS TABLE(code text, name_en text, name_native text, rtl boolean, is_base boolean,
              enabled_admin boolean, enabled_public boolean, sort integer,
              created_at timestamptz, updated_at timestamptz, ai_approval boolean,
              ai_approval_shut_at timestamptz, ai_test jsonb)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
#variable_conflict use_column
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT l.code, l.name_en, l.name_native, l.rtl, l.is_base,
         l.enabled_admin, l.enabled_public, l.sort, l.created_at, l.updated_at,
         l.ai_approval, l.ai_approval_shut_at,
         -- the newest test of the language by its start time (one indexed lookup): null for a language with no run
         (SELECT jsonb_build_object(
                   'run', r.id, 'state', r.state, 'started_at', r.started_at, 'finished_at', r.finished_at,
                   'done', (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = r.id AND i.recorded_at IS NOT NULL),
                   'total', (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = r.id),
                   'counts', r.counts, 'translator', r.translator, 'reviewer', r.reviewer)
            FROM public.translation_test_runs r
           WHERE r.lang_code = l.code
           ORDER BY r.started_at DESC, r.id DESC LIMIT 1) AS ai_test
    FROM public.languages l
   ORDER BY l.sort, l.code;
END $$;

-- the grants, restated in each reader's present form
REVOKE ALL ON FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_list_languages() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_languages() TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_languages() TO service_role;

-- ------------------------------------------------------------ 2. PROOFS
DO $proof$
DECLARE
  v_tag     text := 'e2e-mig-s2t4e-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_viewer  uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_role    uuid := gen_random_uuid();
  v_aid     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_run1    uuid;
  v_run2    uuid;
  c_viewer  text;
  c_plain   text;
  v_note    jsonb := '{"passed":true,"codes":[],"review":"ok","tasks":[{"task":"site_translation","version":1,"model":"e2e-model-a"}],"at":"2026-12-06T00:00:00Z"}'::jsonb;
  v_note2   jsonb := '{"passed":false,"codes":["placeholders"],"review":"meaning","tasks":[],"at":"2026-12-06T00:00:00Z"}'::jsonb;
  v_fn      text;
  v_expect  text;
  v_msg     text;
  v_keys    text[];
  v_want    text[];
  v_rows    jsonb;
  v_one     jsonb;
  v_obj     jsonb;
  v_m2      text;
  v_state   text;
  v_total   bigint;
  v_failed  boolean;
  v_mark    text;
  v_plan    text;
  v_shut    timestamptz;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- (a) the catalogue facts
    FOR v_fn, v_expect IN
      SELECT * FROM (VALUES
        ('admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)', '57ce2db73f5d3110f006b347dc06be30'),
        ('admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)', 'f12ca7fdf743f78f717156cb2dd55724'),
        ('admin_list_languages()', '83b1b5b02edf04151d96a4323cb69bcd')) AS f(a, b)
    LOOP
      IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure) <> v_expect THEN
        RAISE EXCEPTION '(a): the body of % is not the written one', v_fn;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure AND p.prosecdef AND p.provolatile = 's'
                        AND p.proconfig::text = '{search_path=public}') THEN
        RAISE EXCEPTION '(a): % is not a stable definer with search_path public', v_fn;
      END IF;
      IF has_function_privilege('anon', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('public', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('authenticated', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('service_role', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION '(a): the grants of % are wrong: authenticated and the service role run it, anon and PUBLIC do not', v_fn;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'admin_list_translations') <> 1
       OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'admin_list_entity_translations') <> 1
       OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'admin_list_languages') <> 1 THEN
      RAISE EXCEPTION '(a): an overload of a reader stands';
    END IF;
    IF to_regprocedure('public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text)') IS NOT NULL
       OR to_regprocedure('public.admin_list_entity_translations(text,text,text,integer,integer,jsonb)') IS NOT NULL THEN
      RAISE EXCEPTION '(a): a reader of the old argument list stands';
    END IF;
    -- the shapes: one trailing argument with a default, the columns the console reads by name
    IF (SELECT pg_get_function_arguments(p.oid) FROM pg_proc p WHERE p.oid = 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure)
         NOT LIKE '%p_after text DEFAULT NULL::text, p_mark text DEFAULT NULL::text'
       OR (SELECT pg_get_function_arguments(p.oid) FROM pg_proc p WHERE p.oid = 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure)
         NOT LIKE '%p_after jsonb DEFAULT NULL::jsonb, p_mark text DEFAULT NULL::text'
       OR (SELECT pg_get_function_result(p.oid) FROM pg_proc p WHERE p.oid = 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure)
         NOT LIKE '%context text, approved_kind text, ai_note jsonb, total_count bigint)'
       OR (SELECT pg_get_function_result(p.oid) FROM pg_proc p WHERE p.oid = 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure)
         NOT LIKE '%approved_at timestamp with time zone, approved_kind text, ai_note jsonb, total_count bigint)'
       OR (SELECT pg_get_function_result(p.oid) FROM pg_proc p WHERE p.oid = 'public.admin_list_languages()'::regprocedure)
         NOT LIKE '%updated_at timestamp with time zone, ai_approval boolean, ai_approval_shut_at timestamp with time zone, ai_test jsonb)' THEN
      RAISE EXCEPTION '(a): a reader''s arguments or returned columns are not the written ones';
    END IF;

    -- ---------------------------------------------------------------- scratch rows: a viewer who holds translations:view and nothing else, a member, a language, texts of every mark
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false);
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_viewer, v_tag || '-view@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-plain@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (id, name, description) VALUES (v_role, v_tag || '-view', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'translations' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_viewer, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_viewer, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_viewer, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    c_viewer := json_build_object('sub', v_viewer::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
    c_plain  := json_build_object('sub', v_plain::text, 'role', 'authenticated')::text;
    -- interface texts: k1 approved by a person, k2 approved by the checks, k3 waiting with a note, k4 edited with no note
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    VALUES (v_tag || '.k1', v_lang, 'Person text', 'approved', false, v_viewer, now());
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, ai_approved_value, approved_at, ai_note)
    VALUES (v_tag || '.k2', v_lang, 'AI text', 'approved', true, 'AI text', now(), v_note);
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, ai_note)
    VALUES (v_tag || '.k3', v_lang, 'Machine text', 'machine', true, v_note2);
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    VALUES (v_tag || '.k4', v_lang, 'Edited text', 'edited', false);
    -- catalogue names: label 1 by a person, label 2 by the checks, label 3 waiting with a note, label 4 with no row
    INSERT INTO public.attributes (id, attr_key, name_en, attr_type, options)
    SELECT v_aid[n], 'e2e_mig_s2t4e_' || substr(replace(v_aid[n]::text, '-', ''), 1, 12), v_tag || ' label ' || n, 'single_select', '[]'::jsonb
      FROM generate_series(1, 4) n;
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, approved_by, approved_at)
    VALUES ('attribute', v_aid[1], 'label', v_lang, 'E1 person', 'approved', false, v_viewer, now());
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, ai_approved_value, approved_at, ai_note)
    VALUES ('attribute', v_aid[2], 'label', v_lang, 'E2 ai', 'approved', true, 'E2 ai', now(), v_note);
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status, machine, ai_note)
    VALUES ('attribute', v_aid[3], 'label', v_lang, 'E3 machine', 'machine', true, v_note2);

    -- ---------------------------------------------------------------- (b) the interface list
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    SELECT jsonb_agg(jsonb_build_object('key', r.key, 'kind', r.approved_kind, 'note', r.ai_note, 'total', r.total_count) ORDER BY r.key)
      INTO v_rows FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_limit => 100) r;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF jsonb_array_length(v_rows) IS DISTINCT FROM 4
       OR (v_rows -> 0 ->> 'key') <> v_tag || '.k1' OR (v_rows -> 0 -> 'kind') IS DISTINCT FROM '"person"'::jsonb OR (v_rows -> 0 -> 'note') IS DISTINCT FROM 'null'::jsonb
       OR (v_rows -> 1 ->> 'key') <> v_tag || '.k2' OR (v_rows -> 1 -> 'kind') IS DISTINCT FROM '"ai"'::jsonb OR (v_rows -> 1 -> 'note') IS DISTINCT FROM v_note
       OR (v_rows -> 2 ->> 'key') <> v_tag || '.k3' OR (v_rows -> 2 -> 'kind') IS DISTINCT FROM 'null'::jsonb OR (v_rows -> 2 -> 'note') IS DISTINCT FROM v_note2
       OR (v_rows -> 3 ->> 'key') <> v_tag || '.k4' OR (v_rows -> 3 -> 'kind') IS DISTINCT FROM 'null'::jsonb OR (v_rows -> 3 -> 'note') IS DISTINCT FROM 'null'::jsonb
       OR (v_rows -> 0 ->> 'total')::bigint <> 4 THEN
      RAISE EXCEPTION '(b): the interface list does not answer each row''s mark and note: %', v_rows;
    END IF;
    -- every p_mark word: null, empty and all filter nothing; ai and person keep that mark alone
    FOR v_mark, v_want IN
      SELECT * FROM (VALUES
        (NULL::text, ARRAY[v_tag || '.k1', v_tag || '.k2', v_tag || '.k3', v_tag || '.k4']),
        ('', ARRAY[v_tag || '.k1', v_tag || '.k2', v_tag || '.k3', v_tag || '.k4']),
        ('all', ARRAY[v_tag || '.k1', v_tag || '.k2', v_tag || '.k3', v_tag || '.k4']),
        ('ai', ARRAY[v_tag || '.k2']),
        ('person', ARRAY[v_tag || '.k1'])) AS f(a, b)
    LOOP
      PERFORM set_config('request.jwt.claims', c_viewer, true);
      SELECT array_agg(r.key ORDER BY r.key), max(r.total_count) INTO v_keys, v_total
        FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_limit => 100, p_mark => v_mark) r;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF v_keys IS DISTINCT FROM v_want OR v_total IS DISTINCT FROM cardinality(v_want) THEN
        RAISE EXCEPTION '(b): the mark % answered % (total %)', COALESCE(v_mark, 'null'), v_keys, v_total;
      END IF;
    END LOOP;
    -- any other word is badValue:mark (the gate answered first, no row was read)
    FOREACH v_mark IN ARRAY ARRAY['bogus', 'AI', 'ai ', 'machine', 'none']::text[] LOOP
      PERFORM set_config('request.jwt.claims', c_viewer, true);
      v_failed := false;
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM * FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_mark => v_mark);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_m2 = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
        v_failed := CASE WHEN v_state = 'PGRST' THEN v_m2::jsonb = '{"code": "P0D01", "message": "badValue:mark"}'::jsonb ELSE false END;
      END;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF NOT v_failed THEN RAISE EXCEPTION '(b): the mark "%" was not refused as badValue:mark', v_mark; END IF;
    END LOOP;
    -- the gate answers first: no caller, a member, and a bad mark does not change that
    FOREACH v_mark IN ARRAY ARRAY['', 'bogus']::text[] LOOP
      FOREACH v_msg IN ARRAY ARRAY['{}', c_plain]::text[] LOOP
        PERFORM set_config('request.jwt.claims', v_msg, true);
        v_failed := false;
        BEGIN
          PERFORM set_config('door.outer', '', true);
          PERFORM * FROM public.admin_list_translations(p_lang => v_lang, p_mark => v_mark);
        EXCEPTION WHEN OTHERS THEN
          GET STACKED DIAGNOSTICS v_m2 = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
          v_failed := CASE WHEN v_state = 'PGRST' THEN v_m2::jsonb = jsonb_build_object('code', 'P0D01', 'message', CASE WHEN v_msg = '{}' THEN 'notSignedIn' ELSE 'permissionDenied' END) ELSE false END;
        END;
        PERFORM set_config('request.jwt.claims', '{}', true);
        IF NOT v_failed THEN RAISE EXCEPTION '(b): the gate did not answer first for the mark "%"', v_mark; END IF;
      END LOOP;
    END LOOP;
    -- p_after and the other filters answer as before, on the same rows
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    SELECT array_agg(r.key ORDER BY r.key), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_after => v_tag || '.k2') r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || '.k3', v_tag || '.k4'] OR v_total <> 2 THEN RAISE EXCEPTION '(b): p_after answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.key ORDER BY r.key), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_status => 'machine') r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || '.k3'] OR v_total <> 1 THEN RAISE EXCEPTION '(b): p_status answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.key ORDER BY r.key), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_limit => 2, p_offset => 1) r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || '.k2', v_tag || '.k3'] OR v_total <> 4 THEN RAISE EXCEPTION '(b): p_limit and p_offset answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.key ORDER BY r.key), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_translations(p_lang => v_lang, p_search => 'Person text') r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || '.k1'] OR v_total <> 1 THEN RAISE EXCEPTION '(b): a search by value answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.key ORDER BY r.key), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_flagged => true) r;
    IF v_keys IS NOT NULL THEN RAISE EXCEPTION '(b): p_flagged answered %', v_keys; END IF;
    -- the mark with another filter: the two narrow together
    SELECT array_agg(r.key ORDER BY r.key) INTO v_keys
      FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_status => 'approved', p_mark => 'ai') r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || '.k2'] THEN RAISE EXCEPTION '(b): the mark with a status answered %', v_keys; END IF;
    SELECT array_agg(r.key ORDER BY r.key) INTO v_keys
      FROM public.admin_list_translations(p_lang => v_lang, p_search => v_tag, p_status => 'machine', p_mark => 'person') r;
    IF v_keys IS NOT NULL THEN RAISE EXCEPTION '(b): a person mark over machine rows answered %', v_keys; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- (c) the catalogue list
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    SELECT jsonb_agg(jsonb_build_object('label', r.label, 'kind', r.approved_kind, 'note', r.ai_note, 'status', r.status, 'total', r.total_count) ORDER BY r.label)
      INTO v_rows FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag, p_limit => 100) r;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF jsonb_array_length(v_rows) IS DISTINCT FROM 4
       OR (v_rows -> 0 ->> 'label') <> v_tag || ' label 1' OR (v_rows -> 0 -> 'kind') IS DISTINCT FROM '"person"'::jsonb OR (v_rows -> 0 -> 'note') IS DISTINCT FROM 'null'::jsonb
       OR (v_rows -> 1 ->> 'label') <> v_tag || ' label 2' OR (v_rows -> 1 -> 'kind') IS DISTINCT FROM '"ai"'::jsonb OR (v_rows -> 1 -> 'note') IS DISTINCT FROM v_note
       OR (v_rows -> 2 ->> 'label') <> v_tag || ' label 3' OR (v_rows -> 2 -> 'kind') IS DISTINCT FROM 'null'::jsonb OR (v_rows -> 2 -> 'note') IS DISTINCT FROM v_note2
       OR (v_rows -> 3 ->> 'label') <> v_tag || ' label 4' OR (v_rows -> 3 -> 'kind') IS DISTINCT FROM 'null'::jsonb OR (v_rows -> 3 -> 'note') IS DISTINCT FROM 'null'::jsonb
       OR (v_rows -> 3 ->> 'status') <> 'untranslated' OR (v_rows -> 0 ->> 'total')::bigint <> 4 THEN
      RAISE EXCEPTION '(c): the catalogue list does not answer each row''s mark and note: %', v_rows;
    END IF;
    FOR v_mark, v_want IN
      SELECT * FROM (VALUES
        (NULL::text, ARRAY[v_tag || ' label 1', v_tag || ' label 2', v_tag || ' label 3', v_tag || ' label 4']),
        ('', ARRAY[v_tag || ' label 1', v_tag || ' label 2', v_tag || ' label 3', v_tag || ' label 4']),
        ('all', ARRAY[v_tag || ' label 1', v_tag || ' label 2', v_tag || ' label 3', v_tag || ' label 4']),
        ('ai', ARRAY[v_tag || ' label 2']),
        ('person', ARRAY[v_tag || ' label 1'])) AS f(a, b)
    LOOP
      PERFORM set_config('request.jwt.claims', c_viewer, true);
      SELECT array_agg(r.label ORDER BY r.label), max(r.total_count) INTO v_keys, v_total
        FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag, p_limit => 100, p_mark => v_mark) r;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF v_keys IS DISTINCT FROM v_want OR v_total IS DISTINCT FROM cardinality(v_want) THEN
        RAISE EXCEPTION '(c): the mark % answered % (total %)', COALESCE(v_mark, 'null'), v_keys, v_total;
      END IF;
    END LOOP;
    FOREACH v_mark IN ARRAY ARRAY['bogus', 'AI', 'ai ', 'machine', 'none']::text[] LOOP
      PERFORM set_config('request.jwt.claims', c_viewer, true);
      v_failed := false;
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM * FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag, p_mark => v_mark);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_m2 = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
        v_failed := CASE WHEN v_state = 'PGRST' THEN v_m2::jsonb = '{"code": "P0D01", "message": "badValue:mark"}'::jsonb ELSE false END;
      END;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF NOT v_failed THEN RAISE EXCEPTION '(c): the mark "%" was not refused as badValue:mark', v_mark; END IF;
    END LOOP;
    -- the gate first
    FOREACH v_msg IN ARRAY ARRAY['{}', c_plain]::text[] LOOP
      PERFORM set_config('request.jwt.claims', v_msg, true);
      v_failed := false;
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM * FROM public.admin_list_entity_translations(p_lang => v_lang, p_mark => 'bogus');
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_m2 = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
        v_failed := CASE WHEN v_state = 'PGRST' THEN v_m2::jsonb = jsonb_build_object('code', 'P0D01', 'message', CASE WHEN v_msg = '{}' THEN 'notSignedIn' ELSE 'permissionDenied' END) ELSE false END;
      END;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF NOT v_failed THEN RAISE EXCEPTION '(c): the gate did not answer first'; END IF;
    END LOOP;
    -- a malformed p_after is refused as before; with a bad mark as well, the mark (checked right after the gate) is named
    FOR v_mark, v_msg IN SELECT * FROM (VALUES (NULL::text, 'badValue:after'), ('ai', 'badValue:after'), ('bogus', 'badValue:mark')) AS f(a, b) LOOP
      PERFORM set_config('request.jwt.claims', c_viewer, true);
      v_failed := false;
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM * FROM public.admin_list_entity_translations(p_lang => v_lang, p_after => '"x"'::jsonb, p_mark => v_mark);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_m2 = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
        v_failed := CASE WHEN v_state = 'PGRST' THEN v_m2::jsonb = jsonb_build_object('code', 'P0D01', 'message', v_msg) ELSE false END;
      END;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF NOT v_failed THEN RAISE EXCEPTION '(c): a malformed p_after with the mark "%" was not refused as %', COALESCE(v_mark, 'null'), v_msg; END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    -- p_after and the other filters answer as before
    SELECT array_agg(r.label ORDER BY r.label), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag,
             p_after => jsonb_build_object('etype', 'attribute', 'elabel', v_tag || ' label 2', 'eid', v_aid[2], 'efield', 'label')) r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || ' label 3', v_tag || ' label 4'] OR v_total <> 2 THEN RAISE EXCEPTION '(c): p_after answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.label ORDER BY r.label), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag, p_status => 'machine') r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || ' label 3'] OR v_total <> 1 THEN RAISE EXCEPTION '(c): p_status answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.label ORDER BY r.label), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag, p_limit => 2, p_offset => 1) r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || ' label 2', v_tag || ' label 3'] OR v_total <> 4 THEN RAISE EXCEPTION '(c): p_limit and p_offset answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.label ORDER BY r.label), max(r.total_count) INTO v_keys, v_total
      FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => 'E1 person') r;
    IF v_keys IS DISTINCT FROM ARRAY[v_tag || ' label 1'] OR v_total <> 1 THEN RAISE EXCEPTION '(c): a search by value answered % (total %)', v_keys, v_total; END IF;
    SELECT array_agg(r.label ORDER BY r.label) INTO v_keys
      FROM public.admin_list_entity_translations(p_lang => v_lang, p_search => v_tag, p_status => 'untranslated', p_mark => 'ai') r;
    IF v_keys IS NOT NULL THEN RAISE EXCEPTION '(c): an ai mark over untranslated rows answered %', v_keys; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- (d) the languages reader
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    SELECT array_agg(r.code ORDER BY r.sort, r.code) INTO v_keys FROM public.admin_list_languages() r;
    SELECT to_jsonb(r) INTO v_one FROM public.admin_list_languages() r WHERE r.code = v_lang;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_keys IS DISTINCT FROM (SELECT array_agg(l.code ORDER BY l.sort, l.code) FROM public.languages l) THEN
      RAISE EXCEPTION '(d): the languages are not in the order the reader answered before';
    END IF;
    IF v_one ->> 'ai_approval' IS DISTINCT FROM 'false' OR v_one -> 'ai_approval_shut_at' IS DISTINCT FROM 'null'::jsonb
       OR NOT (v_one ? 'ai_test') OR v_one -> 'ai_test' IS DISTINCT FROM 'null'::jsonb
       OR v_one ->> 'name_en' IS DISTINCT FROM v_tag || ' one' OR v_one ->> 'enabled_admin' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION '(d): a language with no run does not answer the switch off, no closing time and a null test: %', v_one;
    END IF;
    -- an older failed run and a newer running run: the newest by its start time is the one answered, with its counts of recorded items
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at, finished_at, translator, reviewer, tasks, counts)
    VALUES (v_lang, v_viewer, 'failed', now() - interval '2 hours', now() - interval '1 hour',
            '{"task":"site_translation","version":1,"model":"e2e-model-a"}'::jsonb, '{"task":"translation_review","version":1,"model":"e2e-model-b"}'::jsonb,
            '[{"task":"site_translation","version":1,"model":"e2e-model-a"},{"task":"translation_review","version":1,"model":"e2e-model-b"}]'::jsonb, '{"total":200}'::jsonb)
    RETURNING id INTO v_run1;
    INSERT INTO public.translation_test_runs (lang_code, started_by, state, started_at) VALUES (v_lang, v_viewer, 'running', now() - interval '10 minutes')
    RETURNING id INTO v_run2;
    INSERT INTO public.translation_test_items (run_id, n, key, source, with_value, codes, review, same, recorded_at)
    SELECT v_run2, n::smallint, v_tag || '.i' || n, 'Source ' || n, false, '{}'::text[], 'ok', true, now() FROM generate_series(1, 3) n;
    INSERT INTO public.translation_test_items (run_id, n, key, source, with_value)
    SELECT v_run2, n::smallint, v_tag || '.i' || n, 'Source ' || n, false FROM generate_series(4, 5) n;
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    SELECT to_jsonb(r) INTO v_one FROM public.admin_list_languages() r WHERE r.code = v_lang;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_obj := v_one -> 'ai_test';
    IF jsonb_typeof(v_obj) IS DISTINCT FROM 'object'
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_obj) k)
          IS DISTINCT FROM ARRAY['counts', 'done', 'finished_at', 'reviewer', 'run', 'started_at', 'state', 'total', 'translator']
       OR v_obj ->> 'run' <> v_run2::text OR v_obj ->> 'state' <> 'running' OR v_obj -> 'finished_at' IS DISTINCT FROM 'null'::jsonb
       OR v_obj -> 'counts' IS DISTINCT FROM 'null'::jsonb OR v_obj -> 'translator' IS DISTINCT FROM 'null'::jsonb OR v_obj -> 'reviewer' IS DISTINCT FROM 'null'::jsonb
       OR (v_obj ->> 'done')::integer <> 3 OR (v_obj ->> 'total')::integer <> 5
       OR (v_obj ->> 'started_at')::timestamptz <> (SELECT r.started_at FROM public.translation_test_runs r WHERE r.id = v_run2) THEN
      RAISE EXCEPTION '(d): the newest run''s object is not the written one: %', v_obj;
    END IF;
    -- the same run once it has passed: its own stamps and counts; the switch and its closing time
    UPDATE public.translation_test_runs
       SET state = 'passed', finished_at = now(), translator = '{"task":"site_translation","version":1,"model":"e2e-model-a"}'::jsonb,
           reviewer = '{"task":"translation_review","version":2,"model":"e2e-model-b"}'::jsonb,
           tasks = '[{"task":"site_translation","version":1,"model":"e2e-model-a"},{"task":"translation_review","version":2,"model":"e2e-model-b"}]'::jsonb,
           counts = '{"total":200,"clean":200}'::jsonb
     WHERE id = v_run2;
    UPDATE public.languages
       SET ai_approval = true, ai_approval_tasks = '[{"task":"site_translation","version":1,"model":"e2e-model-a"},{"task":"translation_review","version":2,"model":"e2e-model-b"}]'::jsonb,
           ai_approval_shut_at = now() - interval '3 hours'
     WHERE code = v_lang;
    SELECT l.ai_approval_shut_at INTO v_shut FROM public.languages l WHERE l.code = v_lang;
    PERFORM set_config('request.jwt.claims', c_viewer, true);
    SELECT to_jsonb(r) INTO v_one FROM public.admin_list_languages() r WHERE r.code = v_lang;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_obj := v_one -> 'ai_test';
    IF v_one ->> 'ai_approval' IS DISTINCT FROM 'true' OR (v_one ->> 'ai_approval_shut_at')::timestamptz <> v_shut
       OR v_obj ->> 'run' <> v_run2::text OR v_obj ->> 'state' <> 'passed' OR v_obj -> 'finished_at' = 'null'::jsonb
       OR v_obj -> 'counts' IS DISTINCT FROM '{"total":200,"clean":200}'::jsonb
       OR v_obj -> 'translator' IS DISTINCT FROM '{"task":"site_translation","version":1,"model":"e2e-model-a"}'::jsonb
       OR v_obj -> 'reviewer' IS DISTINCT FROM '{"task":"translation_review","version":2,"model":"e2e-model-b"}'::jsonb
       OR (v_obj ->> 'done')::integer <> 3 OR (v_obj ->> 'total')::integer <> 5 THEN
      RAISE EXCEPTION '(d): the switch, the closing time and the passed run''s object are not the written ones: %', v_one;
    END IF;
    -- the gate answers first
    FOREACH v_msg IN ARRAY ARRAY['{}', c_plain]::text[] LOOP
      PERFORM set_config('request.jwt.claims', v_msg, true);
      v_failed := false;
      BEGIN
        PERFORM set_config('door.outer', '', true);
        PERFORM * FROM public.admin_list_languages();
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_m2 = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
        v_failed := CASE WHEN v_state = 'PGRST' THEN v_m2::jsonb = jsonb_build_object('code', 'P0D01', 'message', CASE WHEN v_msg = '{}' THEN 'notSignedIn' ELSE 'permissionDenied' END) ELSE false END;
      END;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF NOT v_failed THEN RAISE EXCEPTION '(d): the languages reader''s gate did not answer first'; END IF;
    END LOOP;
    -- the newest run's lookup by language and start time reads the index the first file made (the planner is held off a table scan: a table this small is scanned otherwise)
    SET LOCAL enable_seqscan = off;
    EXECUTE format('EXPLAIN (FORMAT JSON) SELECT r.id FROM public.translation_test_runs r WHERE r.lang_code = %L ORDER BY r.started_at DESC, r.id DESC LIMIT 1', v_lang)
      INTO v_plan;
    SET LOCAL enable_seqscan = on;
    IF v_plan NOT LIKE '%translation_test_runs_lang_idx%' THEN
      RAISE EXCEPTION '(d): the newest run''s lookup does not read translation_test_runs_lang_idx: %', v_plan;
    END IF;

    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'stage2-t4-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t4-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206040400') ON CONFLICT DO NOTHING;
