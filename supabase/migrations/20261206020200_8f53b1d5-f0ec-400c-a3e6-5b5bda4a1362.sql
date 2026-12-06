-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 4, file 3 of 5 — THE CHUNK AND THE RECORD OF A LANGUAGE'S TEST (ACT-037; DEC-575, DEC-582; brief
-- docs/governance/briefs/cursor-stage2-t4.md, Part A). The two functions only the server's own key can run, each bound to the staff member who
-- started the run: translation_test_chunk (stable, writes nothing) answers the run's state and the next 25 unrecorded items with what the server
-- asks the models about; translation_test_record takes what the server found — the stamps of the tasks the run ran on and one chunk of items,
-- each answer a code from a closed list — and records it. The database, never the server, judges: when no item is left unrecorded the run is
-- closed by the database's own count and translation_test_bar's answer, an audit row translation.test_finish names the actor, the language, the
-- run, the state and the counts, a run that closes failed closes the language's switch through the one closer (why test), and a run that closes
-- passed while the switch is on writes the run's two stamps as the switch's (a switch that is off stays off: opening it is the manager's act).
-- Malformed input is refused by a plain exception before any row is read or written; the stamps are judged by translation_verdict_note, the one
-- place their three patterns stand. A mid-run change of instructions or models abandons the run, never judges it. The finish and the close are
-- the clock's own (clock_timestamp), so a later test is always later. No landed object is redeclared. Proofs on a catalogue of their own
-- (the real base language is parked by ONE statement and never read; a scratch base language holds exactly the scratch texts): (a) the catalogue
-- facts, (d) the chunk as the service side — 25 items of the lowest numbers with their sources, the key's note as it stands now, the person's text
-- of a row a person approved and null for a row the checks approved or a row that is not approved, another actor's run gone, a browser role
-- refused — and (e) the record as the service side: another actor gone, the first record's stamps, a repeat writing nothing, every malformed
-- input refused before any write, other stamps abandoning the run, five runs recorded to their end (the bar's three failures and its pass, each
-- with its counts as counted and its audit row), the switch closed, moved and left as it was.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206040100') THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 3: the previous file''s mark (20261206040100, cursor-stage2-t4 file 2) must be applied first';
  END IF;
  IF to_regprocedure('public.translation_test_chunk(uuid,uuid)') IS NOT NULL
     OR to_regprocedure('public.translation_test_record(uuid,uuid,jsonb,jsonb,jsonb,jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 3: a function of this file already exists';
  END IF;
  IF to_regprocedure('public.admin_start_translation_test(text)') IS NULL
     OR to_regprocedure('public.translation_test_bar(integer,integer,integer,integer)') IS NULL
     OR to_regprocedure('public.translation_ai_approval_shut(text,uuid,text,jsonb)') IS NULL
     OR to_regprocedure('public.translation_verdict_note(text[],text,jsonb)') IS NULL
     OR to_regclass('public.translation_test_items') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 3: the start door, the bar, the closer, the note''s maker and the test''s tables must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the chunk (stable; the service side alone; writes nothing)
CREATE FUNCTION public.translation_test_chunk(p_run uuid, p_actor uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_run     public.translation_test_runs%ROWTYPE;
  v_base    text;
  v_done    integer;
  v_total   integer;
  v_out     jsonb;
  v_chunk   jsonb;
BEGIN
  -- the first act: the service side alone runs the test's reads
  IF NOT v_service THEN
    RAISE EXCEPTION 'translation_test_chunk: the service side alone reads a chunk';
  END IF;
  SELECT * INTO v_run FROM public.translation_test_runs r WHERE r.id = p_run;
  -- a run is the business of the staff member who started it
  IF NOT FOUND OR v_run.started_by IS DISTINCT FROM p_actor THEN
    RETURN jsonb_build_object('state', 'gone');
  END IF;
  SELECT count(*) FILTER (WHERE i.recorded_at IS NOT NULL), count(*) INTO v_done, v_total
    FROM public.translation_test_items i WHERE i.run_id = p_run;
  v_out := jsonb_build_object('state', v_run.state, 'lang', v_run.lang_code, 'done', v_done, 'total', v_total, 'counts', v_run.counts);
  IF v_run.state = 'running' AND v_done < v_total THEN
    SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;
    -- the 25 unrecorded items of the lowest numbers: the key's note on the base row as it stands now, and the text a person approved
    SELECT jsonb_agg(jsonb_build_object('n', c.n, 'key', c.key, 'source', c.source, 'context', c.context, 'person', c.person) ORDER BY c.n)
      INTO v_chunk
      FROM (SELECT i.n, i.key, i.source,
                   (SELECT b.context FROM public.ui_translations b WHERE b.key = i.key AND b.lang_code = v_base) AS context,
                   (SELECT t.value FROM public.ui_translations t
                     WHERE t.key = i.key AND t.lang_code = v_run.lang_code AND t.status = 'approved' AND t.approved_kind = 'person') AS person
              FROM public.translation_test_items i
             WHERE i.run_id = p_run AND i.recorded_at IS NULL
             ORDER BY i.n
             LIMIT 25) c;
    v_out := v_out || jsonb_build_object('chunk', COALESCE(v_chunk, '[]'::jsonb));
  END IF;
  RETURN v_out;
END $function$;
COMMENT ON FUNCTION public.translation_test_chunk(uuid, uuid) IS
  'Stage 2 (DEC-575, DEC-582): the next chunk of a language''s test, for the service role alone (the first act refuses any caller that is not the service side); stable, writes nothing. state gone when no such run exists or it was not started by p_actor; otherwise the run''s state with lang, done (items recorded), total and counts; while the run is running and an item is unrecorded also chunk — the 25 unrecorded items of the lowest numbers, each with n, key, source, context (the key''s note on the base row as it stands now) and person (the text of the key in the run''s language when that row is approved and its mark approved_kind is person, else null).';
REVOKE ALL ON FUNCTION public.translation_test_chunk(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_test_chunk(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the record (the service side alone; the database counts and judges)
CREATE FUNCTION public.translation_test_record(p_run uuid, p_actor uuid, p_translator jsonb, p_reviewer jsonb, p_tasks jsonb, p_items jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_run     public.translation_test_runs%ROWTYPE;
  v_stamp   jsonb;
  v_item    jsonb;
  v_code    jsonb;
  v_len     integer;
  v_asked   integer;
  v_fresh   integer;
  v_known   integer;
  v_state   text;
  v_left    integer;
  v_done    integer;
  v_total   integer;
  v_clean   integer;
  v_ok      integer;
  v_same    integer;
  v_better  integer;
  v_even    integer;
  v_worse   integer;
  v_codes   jsonb;
  v_reviews jsonb;
  v_counts  jsonb;
BEGIN
  -- the first act: the service side alone records a test
  IF NOT v_service THEN
    RAISE EXCEPTION 'translation_test_record: the service side alone records a test';
  END IF;

  -- THE INPUT is refused by a plain exception before any row is read or written. A stamp is judged by the note's maker (task, version and
  -- model in its three patterns): one place for them.
  IF p_translator IS NULL OR p_reviewer IS NULL OR p_tasks IS NULL OR p_items IS NULL THEN
    RAISE EXCEPTION 'translation_test_record: the stamps and the items are required';
  END IF;
  PERFORM public.translation_verdict_note(ARRAY[]::text[], NULL, jsonb_build_array(p_translator));
  PERFORM public.translation_verdict_note(ARRAY[]::text[], NULL, jsonb_build_array(p_reviewer));
  IF p_translator ->> 'model' = p_reviewer ->> 'model' THEN
    RAISE EXCEPTION 'translation_test_record: the translator and the reviewer name one model';
  END IF;
  IF jsonb_typeof(p_tasks) <> 'array' THEN
    RAISE EXCEPTION 'translation_test_record: the tasks are an array of stamps';
  END IF;
  v_len := jsonb_array_length(p_tasks);
  IF v_len < 2 OR v_len > 6 THEN
    RAISE EXCEPTION 'translation_test_record: the tasks are 2 to 6 stamps';
  END IF;
  FOR v_stamp IN SELECT e.value FROM jsonb_array_elements(p_tasks) AS e(value) LOOP
    PERFORM public.translation_verdict_note(ARRAY[]::text[], NULL, jsonb_build_array(v_stamp));
  END LOOP;
  IF NOT (p_tasks @> jsonb_build_array(p_translator, p_reviewer)) THEN
    RAISE EXCEPTION 'translation_test_record: the tasks do not hold the translator''s and the reviewer''s stamps';
  END IF;
  IF jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'translation_test_record: the items are an array';
  END IF;
  v_asked := jsonb_array_length(p_items);
  IF v_asked < 1 OR v_asked > 25 THEN
    RAISE EXCEPTION 'translation_test_record: the items are 1 to 25 objects';
  END IF;
  FOR v_item IN SELECT e.value FROM jsonb_array_elements(p_items) AS e(value) LOOP
    IF jsonb_typeof(v_item) <> 'object' THEN
      RAISE EXCEPTION 'translation_test_record: an item is an object';
    END IF;
    IF (SELECT count(*) FROM jsonb_object_keys(v_item)) <> 5 OR NOT (v_item ?& ARRAY['n', 'codes', 'review', 'same', 'versus']) THEN
      RAISE EXCEPTION 'translation_test_record: an item is exactly n, codes, review, same and versus';
    END IF;
    IF jsonb_typeof(v_item -> 'n') <> 'number' OR (v_item ->> 'n') !~ '^[1-9][0-9]{0,2}$' THEN
      RAISE EXCEPTION 'translation_test_record: n is a whole number';
    END IF;
    IF jsonb_typeof(v_item -> 'codes') <> 'array' THEN
      RAISE EXCEPTION 'translation_test_record: codes is an array';
    END IF;
    IF jsonb_array_length(v_item -> 'codes') > 20 THEN
      RAISE EXCEPTION 'translation_test_record: more than 20 codes';
    END IF;
    FOR v_code IN SELECT e.value FROM jsonb_array_elements(v_item -> 'codes') AS e(value) LOOP
      IF jsonb_typeof(v_code) <> 'string' OR (v_code #>> '{}') !~ '^[a-z][A-Za-z0-9]{0,39}$' THEN
        RAISE EXCEPTION 'translation_test_record: a code is a short word of letters and digits starting with a lowercase letter';
      END IF;
    END LOOP;
    IF jsonb_typeof(v_item -> 'review') NOT IN ('null', 'string')
       OR (jsonb_typeof(v_item -> 'review') = 'string'
           AND (v_item ->> 'review') NOT IN ('ok', 'meaning', 'term', 'tone', 'grammar', 'untranslated', 'other')) THEN
      RAISE EXCEPTION 'translation_test_record: the review is null or one of the seven words';
    END IF;
    IF jsonb_typeof(v_item -> 'same') NOT IN ('null', 'boolean') THEN
      RAISE EXCEPTION 'translation_test_record: same is null or a boolean';
    END IF;
    IF jsonb_typeof(v_item -> 'versus') NOT IN ('null', 'string')
       OR (jsonb_typeof(v_item -> 'versus') = 'string' AND (v_item ->> 'versus') NOT IN ('aiBetter', 'same', 'personBetter')) THEN
      RAISE EXCEPTION 'translation_test_record: versus is null or one of the three words';
    END IF;
  END LOOP;
  IF (SELECT count(DISTINCT e.value ->> 'n') FROM jsonb_array_elements(p_items) AS e(value)) <> v_asked THEN
    RAISE EXCEPTION 'translation_test_record: a number appears twice';
  END IF;

  -- THE RUN, locked: one record at a time
  SELECT * INTO v_run FROM public.translation_test_runs r WHERE r.id = p_run FOR UPDATE;
  IF NOT FOUND OR v_run.started_by IS DISTINCT FROM p_actor THEN
    RETURN jsonb_build_object('state', 'gone');
  END IF;
  v_state := v_run.state;

  IF v_run.state = 'running' THEN
    IF v_run.tasks IS NOT NULL
       AND (v_run.translator IS DISTINCT FROM p_translator OR v_run.reviewer IS DISTINCT FROM p_reviewer OR v_run.tasks IS DISTINCT FROM p_tasks) THEN
      -- the instructions or a model changed mid-run: the run is closed, never judged, and nothing is recorded
      UPDATE public.translation_test_runs SET state = 'abandoned', finished_at = clock_timestamp()
       WHERE id = p_run AND state = 'running';
      v_state := 'abandoned';
    ELSE
      SELECT count(*) FILTER (WHERE i.recorded_at IS NULL), count(*) FILTER (WHERE i.recorded_at IS NOT NULL)
        INTO v_fresh, v_known
        FROM public.translation_test_items i
       WHERE i.run_id = p_run AND i.n IN (SELECT (e.value ->> 'n')::smallint FROM jsonb_array_elements(p_items) AS e(value));
      -- items that are ALL already recorded are a repeated call: the state is answered, nothing is written
      IF v_known <> v_asked THEN
        IF v_fresh <> v_asked THEN
          RAISE EXCEPTION 'translation_test_record: every number must be an unrecorded item of the run';
        END IF;
        IF v_run.tasks IS NULL THEN
          UPDATE public.translation_test_runs SET translator = p_translator, reviewer = p_reviewer, tasks = p_tasks
           WHERE id = p_run AND tasks IS NULL;
        END IF;
        FOR v_item IN SELECT e.value FROM jsonb_array_elements(p_items) AS e(value) LOOP
          UPDATE public.translation_test_items
             SET codes = ARRAY(SELECT jsonb_array_elements_text(v_item -> 'codes')),
                 review = v_item ->> 'review',
                 same = (v_item ->> 'same')::boolean,
                 versus = v_item ->> 'versus',
                 recorded_at = clock_timestamp()
           WHERE run_id = p_run AND n = (v_item ->> 'n')::smallint AND recorded_at IS NULL;
        END LOOP;
        SELECT count(*) INTO v_left FROM public.translation_test_items i WHERE i.run_id = p_run AND i.recorded_at IS NULL;
        IF v_left = 0 THEN
          -- THE CLOSE, by the database's own count
          SELECT count(*),
                 count(*) FILTER (WHERE cardinality(i.codes) = 0),
                 count(*) FILTER (WHERE cardinality(i.codes) = 0 AND i.review = 'ok'),
                 count(*) FILTER (WHERE cardinality(i.codes) = 0 AND i.same IS TRUE),
                 count(*) FILTER (WHERE i.versus = 'aiBetter'),
                 count(*) FILTER (WHERE i.versus = 'same'),
                 count(*) FILTER (WHERE i.versus = 'personBetter')
            INTO v_total, v_clean, v_ok, v_same, v_better, v_even, v_worse
            FROM public.translation_test_items i WHERE i.run_id = p_run;
          SELECT COALESCE(jsonb_object_agg(c.code, c.n), '{}'::jsonb) INTO v_codes
            FROM (SELECT u.code, count(DISTINCT i.n) AS n
                    FROM public.translation_test_items i, LATERAL unnest(i.codes) AS u(code)
                   WHERE i.run_id = p_run GROUP BY u.code) c;
          SELECT COALESCE(jsonb_object_agg(c.review, c.n), '{}'::jsonb) INTO v_reviews
            FROM (SELECT i.review, count(*) AS n FROM public.translation_test_items i
                   WHERE i.run_id = p_run AND i.review IS NOT NULL GROUP BY i.review) c;
          v_counts := jsonb_build_object('total', v_total, 'clean', v_clean, 'review_ok', v_ok, 'same_ok', v_same,
                                         'ai_better', v_better, 'same_as_person', v_even, 'person_better', v_worse,
                                         'codes', v_codes, 'reviews', v_reviews);
          v_state := CASE WHEN public.translation_test_bar(v_total, v_clean, v_ok, v_same) THEN 'passed' ELSE 'failed' END;
          UPDATE public.translation_test_runs SET state = v_state, finished_at = clock_timestamp(), counts = v_counts
           WHERE id = p_run AND state = 'running';
          INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
          VALUES (p_actor, 'translation.test_finish', 'translation_test_runs', p_run::text,
                  jsonb_build_object('lang', v_run.lang_code, 'run', p_run, 'state', v_state, 'counts', v_counts));
          IF v_state = 'failed' THEN
            -- a newer test that fails closes the switch (the one closer)
            PERFORM public.translation_ai_approval_shut(v_run.lang_code, p_actor, 'test',
              jsonb_build_object('run', p_run, 'state', v_state, 'counts', v_counts));
          ELSE
            -- the newest passed test is the evidence in force: a switch that is on moves to this run's stamps; one that is off stays off
            UPDATE public.languages SET ai_approval_tasks = jsonb_build_array(p_translator, p_reviewer)
             WHERE code = v_run.lang_code AND ai_approval;
          END IF;
        END IF;
      END IF;
    END IF;
  END IF;

  SELECT r.* INTO v_run FROM public.translation_test_runs r WHERE r.id = p_run;
  SELECT count(*) FILTER (WHERE i.recorded_at IS NOT NULL), count(*) INTO v_done, v_total
    FROM public.translation_test_items i WHERE i.run_id = p_run;
  RETURN jsonb_build_object('state', v_run.state, 'done', v_done, 'total', v_total, 'counts', v_run.counts);
END $function$;
COMMENT ON FUNCTION public.translation_test_record(uuid, uuid, jsonb, jsonb, jsonb, jsonb) IS
  'Stage 2 (DEC-575, DEC-582): records one chunk of a language''s test, for the service role alone (the first act refuses any caller that is not the service side). Malformed input — a stamp that is not exactly task, version and model in the note''s three patterns, tasks that are not 2 to 6 stamps holding both, one model for both stamps, items that are not 1 to 25 objects of exactly n, codes, review, same and versus in their closed lists — is a plain exception before any row is read or written. Then, with the run locked: gone (no such run or not p_actor''s); a run that is not running answers its state and writes nothing; the first record takes the stamps; stamps that are not the run''s abandon the run and record nothing; items that are all recorded already answer the state and write nothing; every number must be an unrecorded item of the run, else a plain exception. When no item is left, the run closes by the database''s own count — total, clean (no code), review_ok, same_ok, ai_better, same_as_person, person_better, codes, reviews — and translation_test_bar''s answer is passed or failed; an audit row translation.test_finish; failed closes the language''s switch through the one closer (why test); passed while the switch is on writes the run''s two stamps as the switch''s. Answers {state, done, total, counts}.';
REVOKE ALL ON FUNCTION public.translation_test_record(uuid, uuid, jsonb, jsonb, jsonb, jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_test_record(uuid, uuid, jsonb, jsonb, jsonb, jsonb) TO service_role;

-- ------------------------------------------------------------ 3. PROOFS
DO $proof$
DECLARE
  v_tag     text := 'e2e-mig-s2t4c-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || substr(v_lang, 2);
  v_base    text := 'b' || substr(v_lang, 2);
  v_staff   uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_sess_s  uuid := gen_random_uuid();
  v_role_s  uuid := gen_random_uuid();
  c_staff   text;
  v_tr      jsonb := '{"task":"site_translation","version":1,"model":"e2e-model-a"}';
  v_rv      jsonb := '{"task":"translation_review","version":1,"model":"e2e-model-b"}';
  v_tasks   jsonb;
  v_old     jsonb := '[{"task":"site_translation","version":1,"model":"e2e-old-a"},{"task":"translation_review","version":1,"model":"e2e-old-b"}]';
  v_answer  jsonb;
  v_run     uuid;
  v_run2    uuid;
  v_keys    text[];
  v_items   jsonb;
  v_scn     text;
  v_want    jsonb;
  v_msg     text;
  v_n       bigint;
  v_n2      bigint;
  v_n3      bigint;
  v_before  jsonb;
  v_failed  boolean;
  v_fn      text;
  v_row     public.translation_test_runs%ROWTYPE;
  v_k       integer;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_tasks := jsonb_build_array(v_tr, v_rv,
      '{"task":"translation_back","version":1,"model":"e2e-model-b"}'::jsonb,
      '{"task":"translation_same","version":1,"model":"e2e-model-a"}'::jsonb,
      '{"task":"translation_versus","version":1,"model":"e2e-model-b"}'::jsonb);

    -- ---------------------------------------------------------------- (a) the catalogue facts
    FOR v_fn, v_msg IN
      SELECT * FROM (VALUES
        ('translation_test_chunk(uuid,uuid)', 's'),
        ('translation_test_record(uuid,uuid,jsonb,jsonb,jsonb,jsonb)', 'v')) AS f(a, b)
    LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure AND p.prosecdef
                        AND p.provolatile::text = v_msg AND p.proconfig::text = '{search_path=public}'
                        AND pg_get_function_result(p.oid) = 'jsonb') THEN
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
         WHERE n.nspname = 'public' AND p.proname IN ('translation_test_chunk', 'translation_test_record')) <> 2 THEN
      RAISE EXCEPTION '(a): an overload stands beside a function of this file';
    END IF;

    -- ---------------------------------------------------------------- scratch rows: a base language of their own (the real one is parked, never read)
    UPDATE public.languages SET is_base = false WHERE is_base;
    INSERT INTO public.languages (code, name_en, name_native, is_base, enabled_admin, enabled_public)
    VALUES (v_base, v_tag || ' base', v_tag || ' bases', true, true, false);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false), (v_lang2, v_tag || ' two', v_tag || ' twos', true, false);
    INSERT INTO auth.users (id, email, encrypted_password, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_other, v_tag || '-other@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (id, name, description) VALUES (v_role_s, v_tag || '-staff', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_s, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'translations' AND p.action IN ('view', 'manage', 'machine');
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role_s, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess_s, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess_s, now(), now(), 'totp');
    c_staff := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_s::text)::text;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_staff, 'import_commit', 1000);
    -- the base catalogue: exactly 150 plain texts and 50 with a value
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    SELECT v_tag || '.p.' || lpad(g::text, 3, '0'), v_base, 'Plain text number ' || g, 'approved', false FROM generate_series(1, 150) g;
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    SELECT v_tag || '.v.' || lpad(g::text, 3, '0'), v_base, 'Value text {n} number ' || g, 'approved', false FROM generate_series(1, 50) g;

    -- the first run, started through the manager's own door
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_run := (public.admin_start_translation_test(v_lang) ->> 'run')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT array_agg(i.key ORDER BY i.n) INTO v_keys FROM public.translation_test_items i WHERE i.run_id = v_run;

    -- ---------------------------------------------------------------- (d) the chunk as the service side
    -- a text a person approved (n 1), one the checks approved (n 2), one that waits (n 3), one that was edited (n 4), one of another language (n 5)
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    VALUES (v_keys[1], v_lang, 'Person text one', 'approved', false, v_staff, now());
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, ai_approved_value, approved_at)
    VALUES (v_keys[2], v_lang, 'AI text two', 'approved', true, 'AI text two', now());
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine) VALUES (v_keys[3], v_lang, 'Machine text three', 'machine', true);
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine) VALUES (v_keys[4], v_lang, 'Edited text four', 'edited', false);
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine, approved_by, approved_at)
    VALUES (v_keys[5], v_lang2, 'Person text of another language', 'approved', false, v_staff, now());
    IF (SELECT t.approved_kind FROM public.ui_translations t WHERE t.key = v_keys[1] AND t.lang_code = v_lang) IS DISTINCT FROM 'person'
       OR (SELECT t.approved_kind FROM public.ui_translations t WHERE t.key = v_keys[2] AND t.lang_code = v_lang) IS DISTINCT FROM 'ai'
       OR (SELECT t.approved_kind FROM public.ui_translations t WHERE t.key = v_keys[3] AND t.lang_code = v_lang) IS NOT NULL
       OR (SELECT t.approved_kind FROM public.ui_translations t WHERE t.key = v_keys[4] AND t.lang_code = v_lang) IS NOT NULL THEN
      RAISE EXCEPTION '(d): the scratch rows do not carry the marks the proof needs';
    END IF;
    -- the key's note on the base row, as it stands now (set after the run started)
    UPDATE public.ui_translations SET context = 'Shown on the cart screen' WHERE key = v_keys[6] AND lang_code = v_base;

    v_answer := public.translation_test_chunk(v_run, v_staff);
    IF v_answer ->> 'state' IS DISTINCT FROM 'running' OR v_answer ->> 'lang' IS DISTINCT FROM v_lang OR v_answer ->> 'done' IS DISTINCT FROM '0'
       OR v_answer ->> 'total' IS DISTINCT FROM '200' OR jsonb_typeof(v_answer -> 'counts') IS DISTINCT FROM 'null'
       OR coalesce(jsonb_array_length(v_answer -> 'chunk'), 0) <> 25 THEN
      RAISE EXCEPTION '(d): the first chunk answer: %', v_answer;
    END IF;
    IF (SELECT array_agg((e ->> 'n')::int ORDER BY (e ->> 'n')::int) FROM jsonb_array_elements(v_answer -> 'chunk') e)
         IS DISTINCT FROM (SELECT array_agg(g) FROM generate_series(1, 25) g)
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'chunk') e
                   JOIN public.translation_test_items i ON i.run_id = v_run AND i.n = (e ->> 'n')::smallint
                  WHERE e ->> 'key' IS DISTINCT FROM i.key OR e ->> 'source' IS DISTINCT FROM i.source) THEN
      RAISE EXCEPTION '(d): the chunk is not the 25 items of the lowest numbers with their keys and sources';
    END IF;
    -- person: the text of a row a person approved; null for a row the checks approved, a row that waits, an edited row, a row of another language, no row
    IF (SELECT e ->> 'person' FROM jsonb_array_elements(v_answer -> 'chunk') e WHERE (e ->> 'n') = '1') IS DISTINCT FROM 'Person text one'
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'chunk') e WHERE (e ->> 'n')::int > 1 AND e -> 'person' IS DISTINCT FROM 'null'::jsonb) THEN
      RAISE EXCEPTION '(d): person is not the text of the row a person approved alone: %', v_answer -> 'chunk';
    END IF;
    IF (SELECT e ->> 'context' FROM jsonb_array_elements(v_answer -> 'chunk') e WHERE (e ->> 'n') = '6') IS DISTINCT FROM 'Shown on the cart screen'
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'chunk') e WHERE (e ->> 'n') <> '6' AND e -> 'context' IS DISTINCT FROM 'null'::jsonb) THEN
      RAISE EXCEPTION '(d): context is not the key''s note as it stands now: %', v_answer -> 'chunk';
    END IF;
    -- another actor's run and a run that does not exist are gone, with nothing else said
    IF public.translation_test_chunk(v_run, v_other) IS DISTINCT FROM '{"state":"gone"}'::jsonb
       OR public.translation_test_chunk(gen_random_uuid(), v_staff) IS DISTINCT FROM '{"state":"gone"}'::jsonb
       OR public.translation_test_chunk(v_run, NULL) IS DISTINCT FROM '{"state":"gone"}'::jsonb THEN
      RAISE EXCEPTION '(d): another actor''s run or an unknown run is not gone';
    END IF;
    -- a browser role cannot run it, and a signed-in caller's token is refused by the first act
    FOREACH v_msg IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      EXECUTE format('SET LOCAL ROLE %I', v_msg);
      v_failed := false;
      BEGIN
        PERFORM public.translation_test_chunk(v_run, v_staff);
      EXCEPTION WHEN insufficient_privilege THEN
        v_failed := true;
      END;
      RESET ROLE;
      IF NOT v_failed THEN RAISE EXCEPTION '(d): % ran the chunk', v_msg; END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_failed := false;
    BEGIN
      PERFORM public.translation_test_chunk(v_run, v_staff);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      v_failed := v_msg LIKE '%the service side alone reads a chunk%';
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF NOT v_failed THEN RAISE EXCEPTION '(d): a caller that is not the service side read a chunk'; END IF;

    -- ---------------------------------------------------------------- (e) the record as the service side
    -- another actor: gone, nothing written
    SELECT count(*) INTO v_n FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL;
    SELECT jsonb_agg(jsonb_build_object('n', g, 'codes', '[]'::jsonb, 'review', 'ok', 'same', true, 'versus', NULL) ORDER BY g) INTO v_items
      FROM generate_series(1, 25) g;
    IF public.translation_test_record(v_run, v_other, v_tr, v_rv, v_tasks, v_items) IS DISTINCT FROM '{"state":"gone"}'::jsonb
       OR public.translation_test_record(gen_random_uuid(), v_staff, v_tr, v_rv, v_tasks, v_items) IS DISTINCT FROM '{"state":"gone"}'::jsonb THEN
      RAISE EXCEPTION '(e): another actor''s run or an unknown run is not gone';
    END IF;
    SELECT * INTO v_row FROM public.translation_test_runs WHERE id = v_run;
    IF (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL) <> v_n OR v_row.tasks IS NOT NULL THEN
      RAISE EXCEPTION '(e): a record of another actor wrote something';
    END IF;
    -- every malformed input is refused by a plain exception before any write (the run holds no stamps and no item afterwards)
    FOR v_msg, v_want IN
      SELECT * FROM (VALUES
        ('a stamp with another key', jsonb_build_array('{"task":"site_translation","version":1,"model":"e2e-model-a","x":1}'::jsonb, v_rv, v_tasks, v_items)),
        ('a stamp with a bad version', jsonb_build_array('{"task":"site_translation","version":0,"model":"e2e-model-a"}'::jsonb, v_rv, v_tasks, v_items)),
        ('a stamp with a bad task', jsonb_build_array('{"task":"Site","version":1,"model":"e2e-model-a"}'::jsonb, v_rv, v_tasks, v_items)),
        ('a stamp with a bad model', jsonb_build_array(v_tr, '{"task":"translation_review","version":1,"model":"bad model"}'::jsonb, v_tasks, v_items)),
        ('one model for both stamps', jsonb_build_array(v_tr, '{"task":"translation_review","version":1,"model":"e2e-model-a"}'::jsonb, v_tasks, v_items)),
        ('tasks of one stamp', jsonb_build_array(v_tr, v_rv, jsonb_build_array(v_tr), v_items)),
        ('tasks of ten stamps', jsonb_build_array(v_tr, v_rv, v_tasks || v_tasks, v_items)),
        ('tasks without the reviewer', jsonb_build_array(v_tr, v_rv, jsonb_build_array(v_tr, '{"task":"translation_back","version":1,"model":"e2e-model-b"}'::jsonb), v_items)),
        ('tasks that are no array', jsonb_build_array(v_tr, v_rv, '{"task":"x"}'::jsonb, v_items)),
        ('no items', jsonb_build_array(v_tr, v_rv, v_tasks, '[]'::jsonb)),
        ('26 items', jsonb_build_array(v_tr, v_rv, v_tasks, (SELECT jsonb_agg(jsonb_build_object('n', g, 'codes', '[]'::jsonb, 'review', 'ok', 'same', true, 'versus', NULL)) FROM generate_series(1, 26) g))),
        ('an unknown number', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":201,"codes":[],"review":"ok","same":true,"versus":null}]'::jsonb)),
        ('number zero', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":0,"codes":[],"review":"ok","same":true,"versus":null}]'::jsonb)),
        ('a fractional number', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1.5,"codes":[],"review":"ok","same":true,"versus":null}]'::jsonb)),
        ('a number twice', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":"ok","same":true,"versus":null},{"n":1,"codes":[],"review":"ok","same":true,"versus":null}]'::jsonb)),
        ('a malformed code', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":["Bad Code"],"review":null,"same":null,"versus":null}]'::jsonb)),
        ('a code that is no string', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[5],"review":null,"same":null,"versus":null}]'::jsonb)),
        ('21 codes', jsonb_build_array(v_tr, v_rv, v_tasks, jsonb_build_array(jsonb_build_object('n', 1, 'codes', (SELECT jsonb_agg('c' || g) FROM generate_series(1, 21) g), 'review', NULL, 'same', NULL, 'versus', NULL)))),
        ('codes that are no array', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":"empty","review":null,"same":null,"versus":null}]'::jsonb)),
        ('a review outside the seven words', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":"fine","same":true,"versus":null}]'::jsonb)),
        ('a review that is no string', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":7,"same":true,"versus":null}]'::jsonb)),
        ('a same that is no boolean', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":"ok","same":"yes","versus":null}]'::jsonb)),
        ('a versus outside the three words', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":"ok","same":true,"versus":"first"}]'::jsonb)),
        ('an item with another key', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":"ok","same":true,"versus":null,"text":"x"}]'::jsonb)),
        ('an item with a key missing', jsonb_build_array(v_tr, v_rv, v_tasks, '[{"n":1,"codes":[],"review":"ok","same":true}]'::jsonb)),
        ('an item that is no object', jsonb_build_array(v_tr, v_rv, v_tasks, '[1]'::jsonb)),
        ('items that are no array', jsonb_build_array(v_tr, v_rv, v_tasks, '{"n":1}'::jsonb))) AS f(a, b)
    LOOP
      v_failed := false;
      BEGIN
        PERFORM public.translation_test_record(v_run, v_staff, v_want -> 0, v_want -> 1, v_want -> 2, v_want -> 3);
      EXCEPTION WHEN raise_exception THEN
        v_failed := true;
      END;
      IF NOT v_failed THEN RAISE EXCEPTION '(e): % was accepted', v_msg; END IF;
    END LOOP;
    v_failed := false;
    BEGIN
      PERFORM public.translation_test_record(v_run, v_staff, NULL, v_rv, v_tasks, v_items);
    EXCEPTION WHEN raise_exception THEN
      v_failed := true;
    END;
    IF NOT v_failed THEN RAISE EXCEPTION '(e): a null stamp was accepted'; END IF;
    SELECT * INTO v_row FROM public.translation_test_runs WHERE id = v_run;
    IF (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL) <> v_n
       OR v_row.tasks IS NOT NULL OR v_row.translator IS NOT NULL OR v_row.state <> 'running' THEN
      RAISE EXCEPTION '(e): a refused input wrote something';
    END IF;
    -- an unknown number among good ones, and a first record that is refused: nothing is written, the stamps included
    v_failed := false;
    BEGIN
      PERFORM public.translation_test_record(v_run, v_staff, v_tr, v_rv, v_tasks,
        '[{"n":1,"codes":[],"review":"ok","same":true,"versus":null},{"n":999,"codes":[],"review":"ok","same":true,"versus":null}]'::jsonb);
    EXCEPTION WHEN raise_exception THEN
      v_failed := true;
    END;
    SELECT * INTO v_row FROM public.translation_test_runs WHERE id = v_run;
    IF NOT v_failed OR v_row.tasks IS NOT NULL OR EXISTS (SELECT 1 FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL) THEN
      RAISE EXCEPTION '(e): an unknown number was accepted or left a write';
    END IF;
    -- a caller that is not the service side is refused before anything
    PERFORM set_config('request.jwt.claims', c_staff, true);
    v_failed := false;
    BEGIN
      PERFORM public.translation_test_record(v_run, v_staff, v_tr, v_rv, v_tasks, v_items);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      v_failed := v_msg LIKE '%the service side alone records a test%';
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF NOT v_failed THEN RAISE EXCEPTION '(e): a caller that is not the service side recorded'; END IF;

    -- the first record: the stamps, the 25 items
    v_answer := public.translation_test_record(v_run, v_staff, v_tr, v_rv, v_tasks, v_items);
    IF v_answer ->> 'state' IS DISTINCT FROM 'running' OR v_answer ->> 'done' IS DISTINCT FROM '25' OR v_answer ->> 'total' IS DISTINCT FROM '200'
       OR jsonb_typeof(v_answer -> 'counts') IS DISTINCT FROM 'null' THEN
      RAISE EXCEPTION '(e): the first record answered %', v_answer;
    END IF;
    SELECT * INTO v_row FROM public.translation_test_runs WHERE id = v_run;
    IF v_row.translator IS DISTINCT FROM v_tr OR v_row.reviewer IS DISTINCT FROM v_rv OR v_row.tasks IS DISTINCT FROM v_tasks OR v_row.state <> 'running'
       OR (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.n <= 25 AND i.recorded_at IS NOT NULL
             AND i.codes = '{}' AND i.review = 'ok' AND i.same IS TRUE AND i.versus IS NULL) <> 25
       OR (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL) <> 25 THEN
      RAISE EXCEPTION '(e): the first record did not take the stamps and the 25 items';
    END IF;
    -- the next chunk starts at 26
    v_answer := public.translation_test_chunk(v_run, v_staff);
    IF v_answer ->> 'done' IS DISTINCT FROM '25' OR (v_answer -> 'chunk' -> 0 ->> 'n') IS DISTINCT FROM '26' OR jsonb_array_length(v_answer -> 'chunk') <> 25 THEN
      RAISE EXCEPTION '(e): the next chunk does not start at 26: %', v_answer;
    END IF;
    -- a repeat of the same items writes nothing: every row's record time is as before
    SELECT jsonb_agg(to_jsonb(i) ORDER BY i.n) INTO v_before FROM public.translation_test_items i WHERE i.run_id = v_run;
    v_answer := public.translation_test_record(v_run, v_staff, v_tr, v_rv, v_tasks,
      (SELECT jsonb_agg(jsonb_build_object('n', g, 'codes', '["tooLong"]'::jsonb, 'review', NULL, 'same', NULL, 'versus', NULL)) FROM generate_series(1, 25) g));
    IF v_answer ->> 'state' IS DISTINCT FROM 'running' OR v_answer ->> 'done' IS DISTINCT FROM '25'
       OR (SELECT jsonb_agg(to_jsonb(i) ORDER BY i.n) FROM public.translation_test_items i WHERE i.run_id = v_run) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION '(e): a repeat wrote something or answered %', v_answer;
    END IF;
    -- a mix of recorded and unrecorded numbers is no repeat: refused, nothing written
    v_failed := false;
    BEGIN
      PERFORM public.translation_test_record(v_run, v_staff, v_tr, v_rv, v_tasks,
        '[{"n":25,"codes":[],"review":"ok","same":true,"versus":null},{"n":26,"codes":[],"review":"ok","same":true,"versus":null}]'::jsonb);
    EXCEPTION WHEN raise_exception THEN
      v_failed := true;
    END;
    IF NOT v_failed OR (SELECT jsonb_agg(to_jsonb(i) ORDER BY i.n) FROM public.translation_test_items i WHERE i.run_id = v_run) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION '(e): a record of a recorded number among unrecorded ones was accepted';
    END IF;
    -- other stamps on a later record close the run as abandoned and record nothing
    v_answer := public.translation_test_record(v_run, v_staff, '{"task":"site_translation","version":2,"model":"e2e-model-a"}'::jsonb, v_rv,
      jsonb_build_array('{"task":"site_translation","version":2,"model":"e2e-model-a"}'::jsonb, v_rv),
      (SELECT jsonb_agg(jsonb_build_object('n', g, 'codes', '[]'::jsonb, 'review', 'ok', 'same', true, 'versus', NULL)) FROM generate_series(26, 50) g));
    SELECT * INTO v_row FROM public.translation_test_runs WHERE id = v_run;
    IF v_answer ->> 'state' IS DISTINCT FROM 'abandoned' OR v_row.state <> 'abandoned' OR v_row.finished_at IS NULL OR v_answer ->> 'done' IS DISTINCT FROM '25'
       OR (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL) <> 25
       OR v_row.translator IS DISTINCT FROM v_tr THEN
      RAISE EXCEPTION '(e): other stamps did not abandon the run: %', v_answer;
    END IF;
    -- an abandoned run answers its state and writes nothing; its chunk has no items
    v_answer := public.translation_test_record(v_run, v_staff, v_tr, v_rv, v_tasks,
      (SELECT jsonb_agg(jsonb_build_object('n', g, 'codes', '[]'::jsonb, 'review', 'ok', 'same', true, 'versus', NULL)) FROM generate_series(26, 50) g));
    IF v_answer ->> 'state' IS DISTINCT FROM 'abandoned' OR (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = v_run AND i.recorded_at IS NOT NULL) <> 25
       OR public.translation_test_chunk(v_run, v_staff) ? 'chunk' THEN
      RAISE EXCEPTION '(e): an abandoned run took a record or offers a chunk: %', v_answer;
    END IF;

    -- five runs recorded to their end: pass with the switch on under older stamps, pass with it off, the three failures (the first with the switch on)
    FOREACH v_scn IN ARRAY ARRAY['pass-on', 'pass-off', 'review189', 'same189', 'code1'] LOOP
      PERFORM set_config('request.jwt.claims', c_staff, true);
      v_run2 := (public.admin_start_translation_test(v_lang) ->> 'run')::uuid;
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF v_scn IN ('pass-on', 'review189') THEN
        UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_old WHERE code = v_lang;
      ELSE
        UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL WHERE code = v_lang;
      END IF;
      SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.test_finish' AND a.entity_id = v_run2::text;
      SELECT count(*) INTO v_n2 FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang;
      FOR v_k IN 0..7 LOOP
        SELECT jsonb_agg(jsonb_build_object(
                 'n', g,
                 'codes', CASE WHEN v_scn = 'code1' AND g = 7 THEN '["empty"]'::jsonb ELSE '[]'::jsonb END,
                 'review', CASE WHEN v_scn = 'code1' AND g = 7 THEN NULL
                                WHEN v_scn = 'review189' AND g > 189 THEN 'meaning'
                                WHEN v_scn IN ('pass-on', 'pass-off') AND g > 190 THEN 'meaning'
                                ELSE 'ok' END,
                 'same', CASE WHEN v_scn = 'code1' AND g = 7 THEN NULL
                              WHEN v_scn = 'same189' AND g > 189 THEN false
                              WHEN v_scn IN ('pass-on', 'pass-off') AND g > 190 THEN false
                              ELSE true END,
                 'versus', CASE WHEN g IN (1, 4) THEN 'aiBetter' WHEN g = 2 THEN 'same' WHEN g = 3 THEN 'personBetter' ELSE NULL END) ORDER BY g)
          INTO v_items FROM generate_series(v_k * 25 + 1, v_k * 25 + 25) g;
        v_answer := public.translation_test_record(v_run2, v_staff, v_tr, v_rv, v_tasks, v_items);
        IF v_k < 7 AND (v_answer ->> 'state' IS DISTINCT FROM 'running' OR v_answer ->> 'done' IS DISTINCT FROM ((v_k + 1) * 25)::text) THEN
          RAISE EXCEPTION '(e): % chunk %: %', v_scn, v_k, v_answer;
        END IF;
      END LOOP;
      -- the counts as the items were written: ai_better is items 1 and 4, same_as_person item 2, person_better item 3
      v_want := CASE v_scn
        WHEN 'pass-on'    THEN '{"total":200,"clean":200,"review_ok":190,"same_ok":190,"ai_better":2,"same_as_person":1,"person_better":1,"codes":{},"reviews":{"ok":190,"meaning":10}}'
        WHEN 'pass-off'   THEN '{"total":200,"clean":200,"review_ok":190,"same_ok":190,"ai_better":2,"same_as_person":1,"person_better":1,"codes":{},"reviews":{"ok":190,"meaning":10}}'
        WHEN 'review189'  THEN '{"total":200,"clean":200,"review_ok":189,"same_ok":200,"ai_better":2,"same_as_person":1,"person_better":1,"codes":{},"reviews":{"ok":189,"meaning":11}}'
        WHEN 'same189'    THEN '{"total":200,"clean":200,"review_ok":200,"same_ok":189,"ai_better":2,"same_as_person":1,"person_better":1,"codes":{},"reviews":{"ok":200}}'
        ELSE                   '{"total":200,"clean":199,"review_ok":199,"same_ok":199,"ai_better":2,"same_as_person":1,"person_better":1,"codes":{"empty":1},"reviews":{"ok":199}}' END::jsonb;
      SELECT * INTO v_row FROM public.translation_test_runs WHERE id = v_run2;
      IF v_answer ->> 'state' IS DISTINCT FROM (CASE WHEN v_scn LIKE 'pass%' THEN 'passed' ELSE 'failed' END)
         OR v_row.state IS DISTINCT FROM (CASE WHEN v_scn LIKE 'pass%' THEN 'passed' ELSE 'failed' END)
         OR v_answer ->> 'done' IS DISTINCT FROM '200' OR v_answer ->> 'total' IS DISTINCT FROM '200'
         OR v_row.counts IS DISTINCT FROM v_want OR v_answer -> 'counts' IS DISTINCT FROM v_want OR v_row.finished_at IS NULL THEN
        RAISE EXCEPTION '(e): % closed % with counts %, expected %', v_scn, v_row.state, v_row.counts, v_want;
      END IF;
      IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_finish' AND a.entity_id = v_run2::text
            AND a.entity_type = 'translation_test_runs' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang AND a.meta ->> 'run' = v_run2::text
            AND a.meta ->> 'state' = v_row.state AND a.meta -> 'counts' = v_want) <> v_n + 1 THEN
        RAISE EXCEPTION '(e): % has no audit row of its finish', v_scn;
      END IF;
      -- the switch: a failure closes it (once, why test, naming the run); a pass moves it to the run's two stamps; a pass with it off leaves it off
      IF v_scn = 'pass-on' THEN
        IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval AND l.ai_approval_tasks = jsonb_build_array(v_tr, v_rv))
           OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang) <> v_n2 THEN
          RAISE EXCEPTION '(e): a pass with the switch on did not move it to the run''s two stamps (or closed it)';
        END IF;
      ELSIF v_scn = 'review189' THEN
        IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at IS NOT NULL)
           OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang
                 AND a.actor_id = v_staff AND a.meta ->> 'why' = 'test' AND a.meta -> 'detail' ->> 'run' = v_run2::text) <> 1
           OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang) <> v_n2 + 1 THEN
          RAISE EXCEPTION '(e): a failure with the switch on did not close it once';
        END IF;
      ELSE
        IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL)
           OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang) <> v_n2 THEN
          RAISE EXCEPTION '(e): % changed a switch that was off', v_scn;
        END IF;
      END IF;
      -- a record of a closed run answers its state and writes nothing (no second audit row)
      v_answer := public.translation_test_record(v_run2, v_staff, v_tr, v_rv, v_tasks,
        (SELECT jsonb_agg(jsonb_build_object('n', g, 'codes', '[]'::jsonb, 'review', 'ok', 'same', true, 'versus', NULL)) FROM generate_series(1, 25) g));
      IF v_answer ->> 'state' IS DISTINCT FROM v_row.state OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_finish' AND a.entity_id = v_run2::text) <> v_n + 1
         OR (SELECT r.counts FROM public.translation_test_runs r WHERE r.id = v_run2) IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION '(e): a closed run took a record: %', v_answer;
      END IF;
      IF public.translation_test_chunk(v_run2, v_staff) ? 'chunk' OR public.translation_test_chunk(v_run2, v_staff) ->> 'state' IS DISTINCT FROM v_row.state THEN
        RAISE EXCEPTION '(e): a closed run offers a chunk or the wrong state';
      END IF;
    END LOOP;
    -- no audit row of a refused attempt: the finish audit rows are the five runs' alone
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.test_finish' AND a.actor_id = v_staff AND a.meta ->> 'lang' = v_lang) <> 5 THEN
      RAISE EXCEPTION '(e): a refused or repeated record left a finish audit row';
    END IF;

    RAISE EXCEPTION 'stage2-t4-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t4-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206040200') ON CONFLICT DO NOTHING;
