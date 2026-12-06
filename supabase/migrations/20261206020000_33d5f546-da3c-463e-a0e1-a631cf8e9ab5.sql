-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 4, file 1 of 5 — A LANGUAGE'S TEST AS DATA, ITS BAR, AND THE ONE CLOSER OF THE SWITCH (ACT-037; DEC-565, DEC-575,
-- DEC-577, DEC-582; brief docs/governance/briefs/cursor-stage2-t4.md, Parts A and B). The evidence that a language's AI translations are good
-- enough to go live with no person: one record of each test run (translation_test_runs) and its 200 sampled texts (translation_test_items),
-- both born closed in the form of translation_terms; the two columns of languages that bind the switch to what passed (ai_approval_tasks,
-- ai_approval_shut_at) with the check that ties them to ai_approval; the bar as ONE function (translation_test_bar) that no other code
-- repeats; and the ONE closer of the switch by evidence (translation_ai_approval_shut), for the service side alone. Nothing here turns a
-- switch on: before the check is added, every language whose ai_approval is true is set false (an UPDATE with its WHERE clause): no language
-- has passed a test, so none may be on (read on ethio-staging on 6 Dec: none is on; production does not hold the column until the bundle is
-- applied). The two tables hold created_at and updated_at with the standing trigger, as the schema template of every new table asks, beside
-- the columns the brief lists. No landed object is redeclared. Proofs on scratch rows in a scratch language under a sentinel rollback:
-- (a) the catalogue facts (both tables closed — the four denials as authenticated and as anon —, the functions' kind, volatility and grants,
-- the bar immutable, the columns and every check of the two tables and of languages), (b) the bar, (c) the closer.

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261205160000') THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 1: the ledger''s newest mark (20261205160000, cursor-stage2-t3 part 0) must be applied first';
  END IF;
  IF to_regclass('public.translation_test_runs') IS NOT NULL OR to_regclass('public.translation_test_items') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 1: a table of the test already exists';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'languages'
                AND column_name IN ('ai_approval_tasks', 'ai_approval_shut_at')) THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 1: a column of the switch''s binding already exists';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY[
    'public.translation_test_bar(integer,integer,integer,integer)',
    'public.translation_ai_approval_shut(text,uuid,text,jsonb)'] LOOP
    IF to_regprocedure(v_fn) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-t4 file 1: % already exists', v_fn;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'languages' AND column_name = 'ai_approval')
     OR to_regprocedure('public.update_updated_at_column()') IS NULL
     OR to_regprocedure('public.translation_verdict_note(text[],text,jsonb)') IS NULL
     OR to_regclass('public.audit_log') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t4 file 1: languages.ai_approval, the timestamp trigger function, the note''s maker and the audit log must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. translation_test_runs (born closed)
CREATE TABLE public.translation_test_runs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lang_code   text NOT NULL REFERENCES public.languages(code) ON DELETE CASCADE,
  state       text NOT NULL DEFAULT 'running',
  started_by  uuid NOT NULL,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  translator  jsonb,
  reviewer    jsonb,
  tasks       jsonb,
  counts      jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT translation_test_runs_state_check CHECK (state IN ('running', 'passed', 'failed', 'abandoned')),
  CONSTRAINT translation_test_runs_finished_check CHECK ((finished_at IS NULL) = (state = 'running')),
  CONSTRAINT translation_test_runs_stamps_check CHECK (
    (translator IS NULL) = (reviewer IS NULL) AND (translator IS NULL) = (tasks IS NULL)),
  CONSTRAINT translation_test_runs_closed_check CHECK (
    state NOT IN ('passed', 'failed') OR (counts IS NOT NULL AND tasks IS NOT NULL))
);
COMMENT ON TABLE public.translation_test_runs IS
  'Stage 2 (DEC-575, DEC-582): one run of a language''s test — running, passed, failed or abandoned — started by a staff member through admin_start_translation_test, drawn, recorded and judged by the database from its own data. translator, reviewer and tasks are the stamps (task, version, model) the run ran on, null until the first chunk is recorded; counts is null until the run is closed. started_by is kept as the kit''s tables keep updated_by (no foreign key). Closed to browser roles.';
-- The newest run of a language (the switch door, the languages reader, the start door's retention) and the foreign key's cascade.
CREATE INDEX translation_test_runs_lang_idx ON public.translation_test_runs (lang_code, started_at DESC);

CREATE TRIGGER translation_test_runs_updated_at
  BEFORE UPDATE ON public.translation_test_runs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.translation_test_runs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.translation_test_runs TO service_role;
ALTER TABLE public.translation_test_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "translation_test_runs definer only" ON public.translation_test_runs
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- ------------------------------------------------------------ 2. translation_test_items (born closed)
CREATE TABLE public.translation_test_items (
  run_id      uuid NOT NULL REFERENCES public.translation_test_runs(id) ON DELETE CASCADE,
  n           smallint NOT NULL,
  key         text NOT NULL,
  source      text NOT NULL,
  with_value  boolean NOT NULL,
  codes       text[],
  review      text,
  same        boolean,
  versus      text,
  recorded_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (run_id, n),
  CONSTRAINT translation_test_items_n_check CHECK (n BETWEEN 1 AND 200),
  CONSTRAINT translation_test_items_review_check CHECK (
    review IS NULL OR review IN ('ok', 'meaning', 'term', 'tone', 'grammar', 'untranslated', 'other')),
  CONSTRAINT translation_test_items_versus_check CHECK (versus IS NULL OR versus IN ('aiBetter', 'same', 'personBetter')),
  CONSTRAINT translation_test_items_recorded_check CHECK ((codes IS NULL) = (recorded_at IS NULL))
);
COMMENT ON TABLE public.translation_test_items IS
  'Stage 2 (DEC-575, DEC-582): the 200 texts a run samples, numbered 1 to 200 — the key, the English text as it stood when the run started, and whether it holds a placeholder — and, once recorded by the service side, the checks'' codes, the review word, whether the round trip kept the meaning and how the AI''s text compared with a person''s. Nothing a model wrote is stored: every answer is a code from a closed list. Closed to browser roles.';

CREATE TRIGGER translation_test_items_updated_at
  BEFORE UPDATE ON public.translation_test_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.translation_test_items FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.translation_test_items TO service_role;
ALTER TABLE public.translation_test_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "translation_test_items definer only" ON public.translation_test_items
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- ------------------------------------------------------------ 3. languages: the switch is bound to what passed
-- No language has passed a test, so none may be on: every row that is on is turned off before the check exists.
UPDATE public.languages SET ai_approval = false WHERE ai_approval;

ALTER TABLE public.languages
  ADD COLUMN ai_approval_tasks jsonb,
  ADD COLUMN ai_approval_shut_at timestamptz;
-- While the switch is off there are no stamps; while it is on they are an array that is NOT empty (an empty array is contained in every
-- array, so it would cover every stamp).
ALTER TABLE public.languages
  ADD CONSTRAINT languages_ai_approval_tasks_check CHECK (
    (NOT ai_approval AND ai_approval_tasks IS NULL)
    OR (ai_approval AND CASE WHEN jsonb_typeof(ai_approval_tasks) = 'array'
                             THEN jsonb_array_length(ai_approval_tasks) > 0 ELSE false END));
COMMENT ON COLUMN public.languages.ai_approval_tasks IS
  'Stage 2 (DEC-582): the stamps (task, version, model) of the translator and the reviewer of the passed test the switch was opened under; null while the switch is off, a non-empty array while it is on. The verdict functions approve a text only when its note''s stamps hold every one of these.';
COMMENT ON COLUMN public.languages.ai_approval_shut_at IS
  'Stage 2 (DEC-582): when evidence last closed the switch (a verdict that met other stamps, or a test that failed); null if none has. A manager''s own off is not evidence and does not touch it.';

-- ------------------------------------------------------------ 4. THE BAR: one function, no other code holds these numbers (DEC-575 point 2)
CREATE FUNCTION public.translation_test_bar(p_total integer, p_clean integer, p_review_ok integer, p_same integer)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(p_total = 200 AND p_clean = 200 AND p_review_ok >= 190 AND p_same >= 190, false)
$function$;
COMMENT ON FUNCTION public.translation_test_bar(integer, integer, integer, integer) IS
  'Stage 2 (DEC-575, DEC-582): the bar a language''s test must meet, the only place its numbers stand — true exactly when the total is 200, the clean texts are 200, the clean texts whose review is ok are at least 190 and those whose round trip kept the meaning are at least 190; never null. No browser grant.';
REVOKE ALL ON FUNCTION public.translation_test_bar(integer, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_test_bar(integer, integer, integer, integer) TO service_role;

-- ------------------------------------------------------------ 5. THE ONE CLOSER OF THE SWITCH BY EVIDENCE (the service side alone)
CREATE FUNCTION public.translation_ai_approval_shut(p_lang text, p_actor uuid, p_why text, p_detail jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_service boolean := (auth.uid() IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_n       integer;
BEGIN
  -- the first act: the service side alone closes the switch by evidence
  IF NOT v_service THEN
    RAISE EXCEPTION 'translation_ai_approval_shut: the service side alone closes the switch';
  END IF;
  IF p_why IS NULL OR p_why NOT IN ('tasks', 'test') THEN
    RAISE EXCEPTION 'translation_ai_approval_shut: the why is tasks or test';
  END IF;
  -- ONE update that names the language and that it is on; the closing time is the clock's own, so a later test is always later
  UPDATE public.languages
     SET ai_approval = false, ai_approval_tasks = NULL, ai_approval_shut_at = clock_timestamp()
   WHERE code = p_lang AND ai_approval;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n = 0 THEN
    RETURN false;
  END IF;
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
  VALUES (p_actor, 'translation.ai_approval_shut', 'languages', p_lang,
          jsonb_build_object('lang', p_lang, 'why', p_why, 'detail', p_detail));
  RETURN true;
END $function$;
COMMENT ON FUNCTION public.translation_ai_approval_shut(text, uuid, text, jsonb) IS
  'Stage 2 (DEC-582): the one closer of a language''s switch by evidence, for the service role alone (the first act refuses any caller that is not the service side). The why is tasks (a verdict met stamps that are not the ones that passed) or test (a newer test failed); another word is a plain exception. In ONE update that names the language and that it is on: ai_approval false, ai_approval_tasks null, ai_approval_shut_at the clock''s own now; when that update changed the row, one audit row translation.ai_approval_shut naming the actor, the language, the why and the detail. Answers whether the row changed (a switch already off answers false and writes nothing). No other body closes the switch by evidence.';
REVOKE ALL ON FUNCTION public.translation_ai_approval_shut(text, uuid, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.translation_ai_approval_shut(text, uuid, text, jsonb) TO service_role;

-- ------------------------------------------------------------ 6. PROOFS
DO $proof$
DECLARE
  v_tag     text := 'e2e-mig-s2t4a-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lang    text := 'q' || translate(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'r' || substr(v_lang, 2);
  v_actor   uuid := gen_random_uuid();
  v_run     uuid := gen_random_uuid();
  v_table   text;
  v_role    text;
  v_fn      text;
  v_msg     text;
  v_n       bigint;
  v_n2      bigint;
  v_ok      boolean;
  v_shut    timestamptz;
  v_stamps  jsonb := '[{"task":"translation_text","version":1,"model":"e2e-translator"},{"task":"translation_review","version":1,"model":"e2e-reviewer"}]';
  v_failed  boolean;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- ---------------------------------------------------------------- (a) the catalogue: the tables born closed
    FOREACH v_table IN ARRAY ARRAY['translation_test_runs', 'translation_test_items'] LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid = ('public.' || v_table)::regclass AND c.relrowsecurity) THEN
        RAISE EXCEPTION '(a): RLS is not on %', v_table;
      END IF;
      IF (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = v_table) <> 1 THEN
        RAISE EXCEPTION '(a): % does not hold exactly one policy', v_table;
      END IF;
      IF has_table_privilege('anon', 'public.' || v_table, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'SELECT')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'INSERT')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'UPDATE')
         OR has_table_privilege('authenticated', 'public.' || v_table, 'DELETE') THEN
        RAISE EXCEPTION '(a): a browser role holds a privilege on %', v_table;
      END IF;
      IF NOT has_table_privilege('service_role', 'public.' || v_table, 'SELECT,INSERT,UPDATE,DELETE') THEN
        RAISE EXCEPTION '(a): the service role lacks a privilege on %', v_table;
      END IF;
    END LOOP;
    -- the four denials, as authenticated and as anon
    FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      FOREACH v_table IN ARRAY ARRAY['translation_test_runs', 'translation_test_items'] LOOP
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          EXECUTE format('SELECT count(*) FROM public.%I', v_table) INTO v_n;
          RESET ROLE;
          RAISE EXCEPTION '(a): % read %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          IF v_table = 'translation_test_runs' THEN
            EXECUTE format('INSERT INTO public.%I (lang_code, started_by) VALUES (%L, %L)', v_table, v_lang, v_actor);
          ELSE
            EXECUTE format('INSERT INTO public.%I (run_id, n, key, source, with_value) VALUES (%L, 1, %L, %L, false)', v_table, v_run, 'k', 's');
          END IF;
          RESET ROLE;
          RAISE EXCEPTION '(a): % inserted into %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          EXECUTE format('UPDATE public.%I SET updated_at = now() WHERE true', v_table);
          RESET ROLE;
          RAISE EXCEPTION '(a): % updated %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
        EXECUTE format('SET LOCAL ROLE %I', v_role);
        BEGIN
          EXECUTE format('DELETE FROM public.%I WHERE true', v_table);
          RESET ROLE;
          RAISE EXCEPTION '(a): % deleted from %', v_role, v_table;
        EXCEPTION WHEN insufficient_privilege THEN
          RESET ROLE;
        END;
      END LOOP;
    END LOOP;
    -- the indexes: the language and the start time newest first; the pair's key leads with the run
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'translation_test_runs'
                      AND indexname = 'translation_test_runs_lang_idx'
                      AND replace(indexdef, '  ', ' ') LIKE '%(lang_code, started_at DESC)%') THEN
      RAISE EXCEPTION '(a): the runs'' index on the language and the start time, newest first, is missing';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_index x WHERE x.indrelid = 'public.translation_test_items'::regclass AND x.indisprimary
                      AND (SELECT array_agg(a.attname::text ORDER BY k.ord) FROM unnest(x.indkey) WITH ORDINALITY AS k(attnum, ord)
                             JOIN pg_attribute a ON a.attrelid = x.indrelid AND a.attnum = k.attnum) = ARRAY['run_id', 'n']) THEN
      RAISE EXCEPTION '(a): the items'' key is not the pair (run_id, n)';
    END IF;
    IF (SELECT count(*) FROM pg_trigger g WHERE g.tgrelid IN ('public.translation_test_runs'::regclass, 'public.translation_test_items'::regclass)
          AND NOT g.tgisinternal AND g.tgname IN ('translation_test_runs_updated_at', 'translation_test_items_updated_at')) <> 2 THEN
      RAISE EXCEPTION '(a): an updated_at trigger is missing';
    END IF;

    -- the functions: kind, volatility, grants
    FOR v_fn, v_ok, v_msg IN
      SELECT * FROM (VALUES
        ('translation_test_bar(integer,integer,integer,integer)', false, 'i'),
        ('translation_ai_approval_shut(text,uuid,text,jsonb)', true, 'v')) AS f(a, b, c)
    LOOP
      IF has_function_privilege('anon', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('public', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR has_function_privilege('authenticated', ('public.' || v_fn)::regprocedure, 'EXECUTE')
         OR NOT has_function_privilege('service_role', ('public.' || v_fn)::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION '(a): the grants of % are wrong: no browser role runs it, the service role does', v_fn;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = ('public.' || v_fn)::regprocedure
                        AND p.prosecdef = v_ok AND p.provolatile::text = v_msg AND p.proconfig::text = '{search_path=public}') THEN
        RAISE EXCEPTION '(a): the header of % is not the written one', v_fn;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname IN ('translation_test_bar', 'translation_ai_approval_shut')) <> 2 THEN
      RAISE EXCEPTION '(a): an overload stands beside a function of this file';
    END IF;
    IF (SELECT p.prolang FROM pg_proc p WHERE p.oid = 'public.translation_test_bar(integer,integer,integer,integer)'::regprocedure)
       <> (SELECT oid FROM pg_language WHERE lanname = 'sql') THEN
      RAISE EXCEPTION '(a): the bar is not plain SQL';
    END IF;

    -- the columns of languages and their check
    IF (SELECT count(*) FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = 'languages'
           AND ((column_name = 'ai_approval_tasks' AND data_type = 'jsonb' AND is_nullable = 'YES')
             OR (column_name = 'ai_approval_shut_at' AND data_type = 'timestamp with time zone' AND is_nullable = 'YES'))) <> 2 THEN
      RAISE EXCEPTION '(a): the two columns of languages are not as written';
    END IF;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' ones', true, false), (v_lang2, v_tag || ' two', v_tag || ' twos', true, false);
    -- a row on with no stamps, one on with an empty array, one on with an object, one off with stamps: each refused
    FOREACH v_msg IN ARRAY ARRAY['on-null', 'on-empty', 'on-object', 'on-scalar', 'off-stamps'] LOOP
      v_failed := false;
      BEGIN
        IF v_msg = 'on-null' THEN
          UPDATE public.languages SET ai_approval = true, ai_approval_tasks = NULL WHERE code = v_lang;
        ELSIF v_msg = 'on-empty' THEN
          UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '[]'::jsonb WHERE code = v_lang;
        ELSIF v_msg = 'on-object' THEN
          UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '{"task":"x"}'::jsonb WHERE code = v_lang;
        ELSIF v_msg = 'on-scalar' THEN
          UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '"x"'::jsonb WHERE code = v_lang;
        ELSE
          UPDATE public.languages SET ai_approval = false, ai_approval_tasks = v_stamps WHERE code = v_lang;
        END IF;
      EXCEPTION WHEN check_violation THEN
        v_failed := true;
      END;
      IF NOT v_failed THEN
        RAISE EXCEPTION '(a): the language check let % through', v_msg;
      END IF;
    END LOOP;
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_stamps WHERE code = v_lang;
    IF NOT EXISTS (SELECT 1 FROM public.languages WHERE code = v_lang AND ai_approval AND ai_approval_tasks = v_stamps) THEN
      RAISE EXCEPTION '(a): a row on with stamps was not accepted';
    END IF;
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL WHERE code = v_lang;

    -- the tables' own checks: each refused
    INSERT INTO public.translation_test_runs (id, lang_code, started_by) VALUES (v_run, v_lang, v_actor);
    FOREACH v_msg IN ARRAY ARRAY['state', 'running-finished', 'finished-running', 'stamps-one', 'stamps-two', 'passed-no-counts',
                                 'failed-no-stamps', 'n-zero', 'n-201', 'review', 'versus', 'codes-no-time', 'time-no-codes'] LOOP
      v_failed := false;
      BEGIN
        IF v_msg = 'state' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, state, finished_at) VALUES (v_lang, v_actor, 'done', now());
        ELSIF v_msg = 'running-finished' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, state, finished_at) VALUES (v_lang, v_actor, 'running', now());
        ELSIF v_msg = 'finished-running' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, state) VALUES (v_lang, v_actor, 'abandoned');
        ELSIF v_msg = 'stamps-one' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, translator) VALUES (v_lang, v_actor, v_stamps -> 0);
        ELSIF v_msg = 'stamps-two' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, translator, reviewer) VALUES (v_lang, v_actor, v_stamps -> 0, v_stamps -> 1);
        ELSIF v_msg = 'passed-no-counts' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, state, finished_at, translator, reviewer, tasks)
          VALUES (v_lang, v_actor, 'passed', now(), v_stamps -> 0, v_stamps -> 1, v_stamps);
        ELSIF v_msg = 'failed-no-stamps' THEN
          INSERT INTO public.translation_test_runs (lang_code, started_by, state, finished_at, counts) VALUES (v_lang, v_actor, 'failed', now(), '{}'::jsonb);
        ELSIF v_msg = 'n-zero' THEN
          INSERT INTO public.translation_test_items (run_id, n, key, source, with_value) VALUES (v_run, 0, 'k', 's', false);
        ELSIF v_msg = 'n-201' THEN
          INSERT INTO public.translation_test_items (run_id, n, key, source, with_value) VALUES (v_run, 201, 'k', 's', false);
        ELSIF v_msg = 'review' THEN
          INSERT INTO public.translation_test_items (run_id, n, key, source, with_value, review, codes, recorded_at)
          VALUES (v_run, 1, 'k', 's', false, 'fine', '{}', now());
        ELSIF v_msg = 'versus' THEN
          INSERT INTO public.translation_test_items (run_id, n, key, source, with_value, versus, codes, recorded_at)
          VALUES (v_run, 1, 'k', 's', false, 'first', '{}', now());
        ELSIF v_msg = 'codes-no-time' THEN
          INSERT INTO public.translation_test_items (run_id, n, key, source, with_value, codes) VALUES (v_run, 1, 'k', 's', false, '{}');
        ELSE
          INSERT INTO public.translation_test_items (run_id, n, key, source, with_value, recorded_at) VALUES (v_run, 1, 'k', 's', false, now());
        END IF;
      EXCEPTION WHEN check_violation THEN
        v_failed := true;
      END;
      IF NOT v_failed THEN
        RAISE EXCEPTION '(a): the table check let % through', v_msg;
      END IF;
    END LOOP;
    -- a language's deletion takes its runs and their items with it
    INSERT INTO public.translation_test_items (run_id, n, key, source, with_value) VALUES (v_run, 1, 'k', 's', false);
    INSERT INTO public.translation_test_runs (id, lang_code, started_by) VALUES (gen_random_uuid(), v_lang2, v_actor);
    INSERT INTO public.translation_test_items (run_id, n, key, source, with_value)
    SELECT r.id, 1, 'k', 's', false FROM public.translation_test_runs r WHERE r.lang_code = v_lang2;
    DELETE FROM public.languages WHERE code = v_lang2;
    IF EXISTS (SELECT 1 FROM public.translation_test_runs r WHERE r.lang_code = v_lang2)
       OR EXISTS (SELECT 1 FROM public.translation_test_items i WHERE i.run_id NOT IN (SELECT id FROM public.translation_test_runs)) THEN
      RAISE EXCEPTION '(a): a language''s deletion left a run or an item';
    END IF;

    -- ---------------------------------------------------------------- (b) the bar
    IF NOT public.translation_test_bar(200, 200, 190, 190) THEN RAISE EXCEPTION '(b): (200, 200, 190, 190) is not true'; END IF;
    IF NOT public.translation_test_bar(200, 200, 200, 200) THEN RAISE EXCEPTION '(b): (200, 200, 200, 200) is not true'; END IF;
    IF public.translation_test_bar(200, 199, 200, 200) THEN RAISE EXCEPTION '(b): (200, 199, 200, 200) is true'; END IF;
    IF public.translation_test_bar(200, 200, 189, 200) THEN RAISE EXCEPTION '(b): (200, 200, 189, 200) is true'; END IF;
    IF public.translation_test_bar(200, 200, 200, 189) THEN RAISE EXCEPTION '(b): (200, 200, 200, 189) is true'; END IF;
    IF public.translation_test_bar(199, 199, 199, 199) THEN RAISE EXCEPTION '(b): (199, 199, 199, 199) is true'; END IF;
    IF public.translation_test_bar(201, 200, 200, 200) OR public.translation_test_bar(200, 201, 200, 200) THEN
      RAISE EXCEPTION '(b): a total or a clean count above 200 is true';
    END IF;
    IF public.translation_test_bar(NULL, 200, 200, 200) IS DISTINCT FROM false OR public.translation_test_bar(200, 200, NULL, 200) IS DISTINCT FROM false
       OR public.translation_test_bar(200, 200, 200, NULL) IS DISTINCT FROM false THEN
      RAISE EXCEPTION '(b): a null count did not answer false';
    END IF;

    -- ---------------------------------------------------------------- (c) the closer
    -- a language that is on: true, the row off with no stamps and a closing time, one audit row naming the actor, the why and the detail
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_stamps WHERE code = v_lang;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang;
    v_ok := public.translation_ai_approval_shut(v_lang, v_actor, 'tasks', jsonb_build_object('opened', v_stamps, 'came', '[]'::jsonb));
    IF v_ok IS DISTINCT FROM true THEN RAISE EXCEPTION '(c): the closer of a switch that is on answered %', v_ok; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND NOT l.ai_approval AND l.ai_approval_tasks IS NULL AND l.ai_approval_shut_at IS NOT NULL) THEN
      RAISE EXCEPTION '(c): the row is not off with no stamps and a closing time';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang) <> v_n + 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang AND a.entity_type = 'languages'
             AND a.actor_id = v_actor AND a.meta ->> 'lang' = v_lang AND a.meta ->> 'why' = 'tasks'
             AND a.meta -> 'detail' -> 'opened' = v_stamps AND a.meta -> 'detail' -> 'came' = '[]'::jsonb) <> 1 THEN
      RAISE EXCEPTION '(c): the one audit row of the closer is wrong';
    END IF;
    SELECT l.ai_approval_shut_at INTO v_shut FROM public.languages l WHERE l.code = v_lang;
    -- a switch that is off: false, nothing written (the closing time stays)
    v_ok := public.translation_ai_approval_shut(v_lang, v_actor, 'test', NULL);
    IF v_ok IS DISTINCT FROM false THEN RAISE EXCEPTION '(c): the closer of a switch that is off answered %', v_ok; END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang) <> v_n + 1
       OR (SELECT l.ai_approval_shut_at FROM public.languages l WHERE l.code = v_lang) IS DISTINCT FROM v_shut THEN
      RAISE EXCEPTION '(c): the closer of a switch that is off wrote something';
    END IF;
    -- a language no row holds: false
    IF public.translation_ai_approval_shut('zz' || v_tag, v_actor, 'test', NULL) IS DISTINCT FROM false THEN
      RAISE EXCEPTION '(c): the closer of an unknown language did not answer false';
    END IF;
    -- the second why, and its detail; the time moves on
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_stamps WHERE code = v_lang;
    v_ok := public.translation_ai_approval_shut(v_lang, v_actor, 'test', jsonb_build_object('run', v_run));
    IF v_ok IS DISTINCT FROM true
       OR (SELECT l.ai_approval_shut_at FROM public.languages l WHERE l.code = v_lang) <= v_shut
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang AND a.meta ->> 'why' = 'test'
             AND a.meta -> 'detail' ->> 'run' = v_run::text) <> 1 THEN
      RAISE EXCEPTION '(c): the second why or its time';
    END IF;
    -- another why, a null why: a plain exception, the row untouched and nothing audited
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = v_stamps WHERE code = v_lang;
    SELECT count(*) INTO v_n2 FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang;
    FOREACH v_msg IN ARRAY ARRAY['manager', 'Tasks', ''] LOOP
      v_failed := false;
      BEGIN
        PERFORM public.translation_ai_approval_shut(v_lang, v_actor, v_msg, NULL);
      EXCEPTION WHEN raise_exception THEN
        v_failed := true;
      END;
      IF NOT v_failed THEN RAISE EXCEPTION '(c): the why % was accepted', v_msg; END IF;
    END LOOP;
    v_failed := false;
    BEGIN
      PERFORM public.translation_ai_approval_shut(v_lang, v_actor, NULL, NULL);
    EXCEPTION WHEN raise_exception THEN
      v_failed := true;
    END;
    IF NOT v_failed THEN RAISE EXCEPTION '(c): a null why was accepted'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval AND l.ai_approval_tasks = v_stamps)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'translation.ai_approval_shut' AND a.entity_id = v_lang) <> v_n2 THEN
      RAISE EXCEPTION '(c): a refused why changed the row or the audit log';
    END IF;
    -- a caller that is not the service side (a signed-in caller's token) is refused before anything
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_actor::text, 'role', 'authenticated')::text, true);
    v_failed := false;
    BEGIN
      PERFORM public.translation_ai_approval_shut(v_lang, v_actor, 'test', NULL);
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      v_failed := v_msg LIKE '%the service side alone closes the switch%';
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF NOT v_failed OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.ai_approval) THEN
      RAISE EXCEPTION '(c): a caller that is not the service side closed the switch';
    END IF;

    RAISE EXCEPTION 'stage2-t4-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t4-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206040000') ON CONFLICT DO NOTHING;
