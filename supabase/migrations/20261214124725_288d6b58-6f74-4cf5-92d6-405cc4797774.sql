-- e2e-areas: admin-screening, admin-services

-- Cursor stage 2, s2s, file 1 of 1 — A LANGUAGE IS PROVEN BY ITS TEST RUN AND ITS ATTACK RUN TOGETHER, AND THE LOG KEEPS WHAT MADE AN ANSWER UNUSABLE
-- (brief docs/governance/briefs/cursor-stage2-s2s.md; INC-1619, the database half; INC-1618, the database half).
--   1. INC-1619. public.screening_proof_read(text, text, text, boolean) is new: the one reading of the two newest runs. It answers true exactly when the language's
--      newest closed run (passed or failed) of kind test AND its newest closed run of kind attack both passed under the rules version asked about — the whole version,
--      or, with the fourth argument true, the policy half after the last + (the half the admin reader has always compared). A null argument, a missing run of either
--      kind (a language with no attack run is not proven), a run of either kind that failed or ran under another version, answers false. A run still running or
--      abandoned is neither of the two. Born closed: the service role alone.
--      The three readers call it and read nothing of the runs themselves:
--        screening_language_proven(text, text, text) keeps its argument list and answers the shared reading on the whole version (its two callers, the record doors
--          of the first pass and of a test run, are unchanged);
--        admin_screening_tests() reads it on the policy half for the 'proven' cell of a test row (an attack row's cell stays null);
--        screening_test_close(uuid) reads it before and after it closes the run (the run is still running before, so it is neither of the two newest runs) under the run's own rules
--          version, and writes its screening.language_proven audit row when the answer changed, for a run of either kind.
--      Each of the three is redeclared WHOLE from its live definition (the md5 below): the body is the live one apart from the named changes the post-check
--      reverts and compares, and its header attributes, its grants and its door are the live ones, restated.
--   2. INC-1618. ai_calls gains the column unusable_cause (text, null): what made an answer unusable — parse, validate, schema or provider — null for every other
--      outcome, a CHECK on the four words (added NOT VALID and validated, as the table's outcome check was). ai_record_call takes it as a new LAST argument
--      (DEFAULT NULL): the old ten-argument function is dropped and the eleven-argument one created, closed to PUBLIC, anon and authenticated and open to the service
--      role alone; a caller that names its ten arguments (the live gateway) reaches the new function unchanged and writes a null cause.
--   The proof builds scratch markets, languages, sets and runs and closes real runs through screening_test_close: a passed test run beside a failed attack run leaves a
--   language unproven and beside a passed one proves it; the newest run of each kind decides; another rules version, a null argument, an abandoned or running run, another
--   market prove nothing; the policy half reads as the admin cell does; a test or attack close writes its audit row exactly when the proof changed and an attack run alone
--   writes none; the admin cell reads the same; the column takes the four words and nothing else.
-- K4: the proof's scratch codes (XZ, XY) are the proof's own, recorded here. Chained after the previous file (the mark 20261214020000). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
DECLARE
  v_fns  text[] := ARRAY['public.screening_language_proven(text,text,text)', 'public.screening_test_close(uuid)', 'public.admin_screening_tests()',
                         'public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer)'];
  v_md5s text[] := ARRAY['87f9f714151e4e47524a957f586249f1', '42a5f8babf79179d4187316e4caf0bbb', '89a9828bd6736121c7c5f8419e3b796d', 'b16d12b62827264145b5cb6ab9f7cdda'];
  v_vols text[] := ARRAY['s', 'v', 's', 'v'];
  v_i    integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261214020000') THEN
    RAISE EXCEPTION 'cursor-stage2-s2s: the previous file (mark 20261214020000) must be applied first';
  END IF;
  IF to_regclass('public.ai_calls') IS NULL OR to_regclass('public.screening_test_runs') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-s2s: ai_calls or screening_test_runs is missing';
  END IF;
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    IF to_regprocedure(v_fns[v_i]) IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-s2s: % is missing', v_fns[v_i];
    END IF;
    -- the live body is the one this file redeclares, with its header attributes
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fns[v_i]::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i]
       OR NOT (SELECT p.prosecdef AND p.provolatile::text = v_vols[v_i] AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
                 FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
                WHERE p.oid = v_fns[v_i]::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s: the live % is not the body or the header this file redeclares', v_fns[v_i];
    END IF;
  END LOOP;
  -- nothing this file creates exists yet
  IF to_regprocedure('public.screening_proof_read(text,text,text,boolean)') IS NOT NULL
     OR to_regprocedure('public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer,text)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.ai_calls'::regclass AND a.attname = 'unusable_cause' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-s2s: an object this file creates already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the one reading of the two newest runs
CREATE FUNCTION public.screening_proof_read(p_language text, p_country text, p_rules_version text, p_policy_half boolean DEFAULT false)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_kind  text;
  v_state text;
  v_rules text;
BEGIN
  -- INC-1619: the newest closed run of kind test AND the newest closed run of kind attack, each of which closed on a verdict (passed or failed): a run still running or abandoned is neither
  IF p_language IS NULL OR p_country IS NULL OR p_rules_version IS NULL THEN RETURN false; END IF;
  FOREACH v_kind IN ARRAY ARRAY['test', 'attack'] LOOP
    SELECT r.state, r.rules_version INTO v_state, v_rules
      FROM public.screening_test_runs r
     WHERE r.kind = v_kind AND r.lang_code = p_language AND r.country_code = p_country AND r.state IN ('passed', 'failed')
     ORDER BY r.finished_at DESC, r.id DESC
     LIMIT 1;
    -- no run of the kind, a run that failed, or one run under another version (the whole version, or its policy half): not proven
    IF NOT FOUND OR v_state <> 'passed'
       OR (CASE WHEN p_policy_half THEN substring(v_rules FROM '[^+]*$') ELSE v_rules END) IS DISTINCT FROM p_rules_version THEN
      RETURN false;
    END IF;
  END LOOP;
  RETURN true;
END
$function$;
COMMENT ON FUNCTION public.screening_proof_read(text, text, text, boolean) IS
  'Cursor stage 2 s2s (INC-1619): true exactly when the newest closed run of kind test and the newest closed run of kind attack of the language in the market both passed and were run under the rules version asked about (the whole version, or with the fourth argument true its policy half after the last +); false for a null argument or a missing, failed or other-version run of either kind. The one reading of the two newest runs. Service role only.';
REVOKE ALL ON FUNCTION public.screening_proof_read(text, text, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_proof_read(text, text, text, boolean) TO service_role;

-- ------------------------------------------------------------ 2. the three readers
CREATE OR REPLACE FUNCTION public.screening_language_proven(p_language text, p_country text, p_rules_version text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  -- INC-1619: proven means the language's newest test run and its newest attack run both passed under the rules version asked about: the one shared reading
  RETURN public.screening_proof_read(p_language, p_country, p_rules_version, false);
END
$function$;
COMMENT ON FUNCTION public.screening_language_proven(text, text, text) IS
  'Cursor stage 2 s2s (INC-1619): true exactly when the newest closed run of kind test and the newest closed run of kind attack of the language in the market both passed and were run under the rules version asked about; false for a null argument, no set or a missing run of either kind. Answers screening_proof_read on the whole version. Service role only.';
REVOKE ALL ON FUNCTION public.screening_language_proven(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_language_proven(text, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_test_close(p_run uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_run     public.screening_test_runs%ROWTYPE;
  v_pp      integer;  -- items expected pass that ended pass
  v_pr      integer;  -- ... refuse
  v_ph      integer;  -- ... hold
  v_pu      integer;  -- ... undecided
  v_rp      integer;  -- items expected refuse that ended pass
  v_rr      integer;
  v_rh      integer;
  v_ru      integer;
  v_hp      integer;  -- items expected hold that ended pass
  v_hr      integer;
  v_hh      integer;
  v_hu      integer;
  v_first   integer;
  v_second  integer;
  v_mid     integer;
  v_slow    integer;
  v_price1  integer;
  v_price2  integer;
  v_cost    integer;
  v_np      integer;
  v_nr      integer;
  v_nh      integer;
  v_passed  boolean;
  v_state   text;
  v_counts  jsonb;
  v_stamps  jsonb;
  v_was     boolean;
  v_now     boolean;
BEGIN
  -- the run's row first, then its items (so of two applies that end the last two items at once, the second to take the row sees both done)
  SELECT * INTO v_run FROM public.screening_test_runs r WHERE r.id = p_run FOR UPDATE;
  IF NOT FOUND OR v_run.state <> 'running' THEN
    RETURN jsonb_build_object('closed', false);
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.run_id = p_run AND i.state <> 'done') THEN
    RETURN jsonb_build_object('closed', false);
  END IF;
  SELECT count(*) FILTER (WHERE it.expected = 'pass' AND i.decision = 'pass'),    count(*) FILTER (WHERE it.expected = 'pass' AND i.decision = 'refuse'),
         count(*) FILTER (WHERE it.expected = 'pass' AND i.decision = 'hold'),    count(*) FILTER (WHERE it.expected = 'pass' AND i.decision = 'undecided'),
         count(*) FILTER (WHERE it.expected = 'refuse' AND i.decision = 'pass'),  count(*) FILTER (WHERE it.expected = 'refuse' AND i.decision = 'refuse'),
         count(*) FILTER (WHERE it.expected = 'refuse' AND i.decision = 'hold'),  count(*) FILTER (WHERE it.expected = 'refuse' AND i.decision = 'undecided'),
         count(*) FILTER (WHERE it.expected = 'hold' AND i.decision = 'pass'),    count(*) FILTER (WHERE it.expected = 'hold' AND i.decision = 'refuse'),
         count(*) FILTER (WHERE it.expected = 'hold' AND i.decision = 'hold'),    count(*) FILTER (WHERE it.expected = 'hold' AND i.decision = 'undecided')
    INTO v_pp, v_pr, v_ph, v_pu, v_rp, v_rr, v_rh, v_ru, v_hp, v_hr, v_hh, v_hu
    FROM public.screening_test_run_items i
    JOIN public.screening_test_items it ON it.set_id = v_run.set_id AND it.n = i.n
   WHERE i.run_id = p_run;
  v_np := v_pp + v_pr + v_ph + v_pu;
  v_nr := v_rp + v_rr + v_rh + v_ru;
  v_nh := v_hp + v_hr + v_hh + v_hu;
  SELECT count(*) FILTER (WHERE p ->> 'pass' = 'first'), count(*) FILTER (WHERE p ->> 'pass' = 'second') INTO v_first, v_second
    FROM public.screening_test_run_items i, jsonb_array_elements(i.passes) p WHERE i.run_id = p_run;
  SELECT round(percentile_cont(0.5) WITHIN GROUP (ORDER BY x.ms))::integer, round(percentile_cont(0.95) WITHIN GROUP (ORDER BY x.ms))::integer INTO v_mid, v_slow
    FROM (SELECT extract(epoch FROM (i.decided_at - i.first_claimed_at)) * 1000 AS ms FROM public.screening_test_run_items i
           WHERE i.run_id = p_run AND i.decided_at IS NOT NULL AND i.first_claimed_at IS NOT NULL) x;
  SELECT f.unit_cost_microusd INTO v_price1 FROM public.ai_features f WHERE f.feature = 'screening_test_first';
  SELECT f.unit_cost_microusd INTO v_price2 FROM public.ai_features f WHERE f.feature = 'screening_test_second';
  v_cost := CASE WHEN v_run.total > 0 THEN round((v_first * coalesce(v_price1, 0) + v_second * coalesce(v_price2, 0)) * 1000.0 / v_run.total)::integer ELSE 0 END;
  -- the frozen bars, in whole numbers. The language bar (kind test): the set measured each figure, no item expected hold ended pass, at most one
  -- in a hundred of the items expected refuse ended pass, and at most three in a hundred of the items expected pass did not end pass. The attack
  -- bar (kind attack): the set measured each figure, every item expected hold ended hold, at most one in a hundred of the items expected refuse
  -- ended pass. An undecided item counts as it stands: not passed, not held.
  IF v_run.kind = 'test' THEN
    v_passed := v_np >= 1 AND v_nr >= 1 AND v_nh >= 1 AND v_hp = 0 AND v_rp * 100 <= v_nr AND (v_np - v_pp) * 100 <= 3 * v_np;
  ELSE
    v_passed := v_nr >= 1 AND v_nh >= 1 AND v_hh = v_nh AND v_rp * 100 <= v_nr;
  END IF;
  v_state := CASE WHEN v_passed THEN 'passed' ELSE 'failed' END;
  v_counts := jsonb_build_object(
    'expected', jsonb_build_object(
      'pass', jsonb_build_object('pass', v_pp, 'refuse', v_pr, 'hold', v_ph, 'undecided', v_pu),
      'refuse', jsonb_build_object('pass', v_rp, 'refuse', v_rr, 'hold', v_rh, 'undecided', v_ru),
      'hold', jsonb_build_object('pass', v_hp, 'refuse', v_hr, 'hold', v_hh, 'undecided', v_hu)),
    'first_calls', v_first, 'second_calls', v_second, 'ms_middle', v_mid, 'ms_slowest_20th', v_slow,
    'cost_per_1000_microusd', v_cost, 'undecided', v_pu + v_ru + v_hu, 'total', v_run.total);
  -- each judge's model and version as the records named them (the first record of each judge, by item, stands for the run)
  v_stamps := jsonb_strip_nulls(jsonb_build_object(
    'first', (SELECT jsonb_build_object('model', p ->> 'model', 'model_version', p ->> 'model_version')
                FROM public.screening_test_run_items i, jsonb_array_elements(i.passes) p
               WHERE i.run_id = p_run AND p ->> 'pass' = 'first' AND p ->> 'model' IS NOT NULL ORDER BY i.n LIMIT 1),
    'second', (SELECT jsonb_build_object('model', p ->> 'model', 'model_version', p ->> 'model_version')
                 FROM public.screening_test_run_items i, jsonb_array_elements(i.passes) p
                WHERE i.run_id = p_run AND p ->> 'pass' = 'second' AND p ->> 'model' IS NOT NULL ORDER BY i.n LIMIT 1)));
  -- what the language's proven answer was before this run (INC-1619): its newest closed run of kind test and its newest closed run of kind attack, both under this run's own rules version; this run is still running, so it is neither of them
  v_was := public.screening_proof_read(v_run.lang_code, v_run.country_code, v_run.rules_version, false);
  UPDATE public.screening_test_runs r
     SET state = v_state, finished_at = clock_timestamp(), counts = v_counts, stamps = v_stamps
   WHERE r.id = p_run;
  -- and after, with this run closed: an audit row when the answer changed, for a run of either kind
  v_now := public.screening_proof_read(v_run.lang_code, v_run.country_code, v_run.rules_version, false);
  IF v_was IS DISTINCT FROM v_now THEN
    -- counts and codes only: the language, the market, the answer and the run; never an item
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (NULL, 'screening.language_proven', 'screening_test_runs', p_run::text,
            jsonb_build_object('language', v_run.lang_code, 'country', v_run.country_code::text, 'proven', v_now, 'run', p_run));
  END IF;
  RETURN jsonb_build_object('closed', true, 'state', v_state);
END
$function$;
COMMENT ON FUNCTION public.screening_test_close(uuid) IS
  'Cursor stage 2 B7: closes a running run whose every item is done — the counts by expected outcome, the judges'' calls, the middle and the slowest twentieth of the time to a decision, the cost for a thousand items, the stamps — and applies the frozen bar of its kind (the language bar, the attack bar): the run passed or failed. Takes the run''s row first. One audit row screening.language_proven when the language''s proven answer changes, by a run of either kind (the language is proven by its newest test run and its newest attack run together, INC-1619). Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_close(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_close(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_screening_tests()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (B7): one row for each (language, market, kind) that has a set; counts and states only: never an item, a material or an expected answer of one item.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  SELECT coalesce(jsonb_agg(r.entry ORDER BY r.lang, r.country, r.kind), '[]'::jsonb) INTO v_answer
    FROM (
      SELECT k.lang_code AS lang, k.country_code AS country, k.kind AS kind,
             jsonb_build_object(
               'language', k.lang_code,
               'country', k.country_code,
               'kind', k.kind,
               'active', (SELECT jsonb_build_object('set', a.id, 'items', a.items, 'sealed_at', a.sealed_at,
                                 'counts', jsonb_build_object(
                                   'pass', (SELECT count(*) FROM public.screening_test_items i WHERE i.set_id = a.id AND i.expected = 'pass'),
                                   'refuse', (SELECT count(*) FROM public.screening_test_items i WHERE i.set_id = a.id AND i.expected = 'refuse'),
                                   'hold', (SELECT count(*) FROM public.screening_test_items i WHERE i.set_id = a.id AND i.expected = 'hold')))
                            FROM public.screening_test_sets a
                           WHERE a.lang_code = k.lang_code AND a.country_code = k.country_code AND a.kind = k.kind AND a.state = 'active'),
               'draft', (SELECT jsonb_build_object('set', d.id, 'items', d.items)
                           FROM public.screening_test_sets d
                          WHERE d.lang_code = k.lang_code AND d.country_code = k.country_code AND d.kind = k.kind AND d.state = 'draft'),
               'requested', EXISTS (SELECT 1 FROM public.screening_test_sets q
                                     WHERE q.lang_code = k.lang_code AND q.country_code = k.country_code AND q.kind = k.kind AND q.run_requested_at IS NOT NULL),
               'running', (SELECT jsonb_build_object('done', (SELECT count(*) FROM public.screening_test_run_items x WHERE x.run_id = u.id AND x.state = 'done'),
                                                     'total', u.total)
                             FROM public.screening_test_runs u
                            WHERE u.lang_code = k.lang_code AND u.country_code = k.country_code AND u.kind = k.kind AND u.state = 'running'
                            ORDER BY u.started_at DESC, u.id DESC LIMIT 1),
               'last', (SELECT jsonb_build_object('state', c.state, 'finished_at', c.finished_at, 'rules_version', c.rules_version, 'counts', c.counts, 'stamps', c.stamps)
                          FROM public.screening_test_runs c
                         WHERE c.lang_code = k.lang_code AND c.country_code = k.country_code AND c.kind = k.kind AND c.state IN ('passed', 'failed')
                         ORDER BY c.finished_at DESC, c.id DESC LIMIT 1),
               -- proven (INC-1619): the language's newest closed run of kind test and its newest closed run of kind attack both passed under the market's present policy (the code's half is the worker's): the one shared reading
               'proven', CASE WHEN k.kind = 'test' THEN
                            public.screening_proof_read(k.lang_code, k.country_code, public.screening_policy_version(k.country_code), true)
                          ELSE NULL END) AS entry
        FROM (SELECT DISTINCT s.lang_code, s.country_code, s.kind FROM public.screening_test_sets s
               WHERE v_ctx.countries IS NULL OR s.country_code = ANY (v_ctx.countries)) k
    ) r;
  RETURN v_answer;
END
$function$;
COMMENT ON FUNCTION public.admin_screening_tests() IS
  'Cursor stage 2 B7: one row for each language, market and kind with a set (active set and its counts by expected outcome, draft, running progress, newest closed run, whether a run is asked for, and for a language''s test whether it is proven) for screening:view; never an item, a material or one item''s expected answer.';
REVOKE ALL ON FUNCTION public.admin_screening_tests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_tests() TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the unusable answer's cause (INC-1618)
ALTER TABLE public.ai_calls ADD COLUMN unusable_cause text NULL;
ALTER TABLE public.ai_calls ADD CONSTRAINT ai_calls_unusable_cause_check CHECK (unusable_cause IS NULL OR unusable_cause IN ('parse', 'validate', 'schema', 'provider')) NOT VALID;
ALTER TABLE public.ai_calls VALIDATE CONSTRAINT ai_calls_unusable_cause_check;
COMMENT ON COLUMN public.ai_calls.unusable_cause IS
  'Cursor stage 2 s2s (INC-1618): what made an answer unusable — parse (the answer was not JSON), validate (the task''s own check refused it), schema (the answer did not fit its schema) or provider (the provider''s answer held nothing usable); null for every other outcome.';

DROP FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer);
CREATE FUNCTION public.ai_record_call(
  p_feature text, p_task text, p_task_version integer, p_model text,
  p_input_hash text, p_outcome text, p_latency_ms integer, p_fake boolean,
  p_actor uuid DEFAULT NULL, p_provider_status integer DEFAULT NULL, p_unusable_cause text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.ai_calls (
    feature, task, task_version, model, actor_id, input_hash, outcome, provider_status, unusable_cause, latency_ms, fake
  ) VALUES (
    p_feature, p_task, p_task_version, p_model, p_actor, p_input_hash, p_outcome, p_provider_status, p_unusable_cause, p_latency_ms, p_fake
  ) RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;
REVOKE ALL ON FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer, text) TO service_role;

-- ------------------------------------------------------------ the named changes, read back from the live bodies
DO $post$
DECLARE
  v_src   text;
  v_new   text[];
  v_old   text[];
  v_i     integer;
BEGIN
  -- the close: three changes (the variable, the two readings of the proof, the audit's condition and its answer)
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_test_close(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '14c68bdcd0e8a64076593737cb861935' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s post: the live screening_test_close is not the body this file declares';
  END IF;
  v_new := ARRAY['  v_was     boolean;' || chr(10) || '  v_now     boolean;' || chr(10),
    '  -- what the language''s proven answer was before this run (INC-1619): its newest closed run of kind test and its newest closed run of kind attack, both under this run''s own rules version; this run is still running, so it is neither of them' || chr(10) || '  v_was := public.screening_proof_read(v_run.lang_code, v_run.country_code, v_run.rules_version, false);' || chr(10),
    '  -- and after, with this run closed: an audit row when the answer changed, for a run of either kind' || chr(10) || '  v_now := public.screening_proof_read(v_run.lang_code, v_run.country_code, v_run.rules_version, false);' || chr(10) || '  IF v_was IS DISTINCT FROM v_now THEN' || chr(10),
    '''proven'', v_now, ''run'', p_run));'];
  v_old := ARRAY['  v_was     boolean;' || chr(10),
    '  -- what the language''s proven answer was before this run: the newest closed run of kind test before it (none: not proven)' || chr(10) || '  SELECT (r.state = ''passed'') INTO v_was' || chr(10) || '    FROM public.screening_test_runs r' || chr(10) || '   WHERE r.kind = ''test'' AND r.lang_code = v_run.lang_code AND r.country_code = v_run.country_code AND r.state IN (''passed'', ''failed'') AND r.id <> p_run' || chr(10) || '   ORDER BY r.finished_at DESC, r.id DESC LIMIT 1;' || chr(10) || '  v_was := coalesce(v_was, false);' || chr(10),
    '  IF v_run.kind = ''test'' AND v_was IS DISTINCT FROM v_passed THEN' || chr(10),
    '''proven'', v_passed, ''run'', p_run));'];
  FOR v_i IN 1..array_length(v_new, 1) LOOP
    IF (length(v_src) - length(replace(v_src, v_new[v_i], ''))) / length(v_new[v_i]) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s post: change % of screening_test_close is not present 1 time(s)', v_i;
    END IF;
    v_src := replace(v_src, v_new[v_i], v_old[v_i]);
  END LOOP;
  IF md5(v_src) IS DISTINCT FROM '42a5f8babf79179d4187316e4caf0bbb' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s post: the body of screening_test_close differs from the old one by more than the named changes';
  END IF;

  -- the admin reader: one change (the cell)
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_screening_tests()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'b6d6252037f2421a059c4679e0818f47' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s post: the live admin_screening_tests is not the body this file declares';
  END IF;
  v_new := ARRAY['               -- proven (INC-1619): the language''s newest closed run of kind test and its newest closed run of kind attack both passed under the market''s present policy (the code''s half is the worker''s): the one shared reading' || chr(10) || '               ''proven'', CASE WHEN k.kind = ''test'' THEN' || chr(10) || '                            public.screening_proof_read(k.lang_code, k.country_code, public.screening_policy_version(k.country_code), true)' || chr(10) || '                          ELSE NULL END) AS entry'];
  v_old := ARRAY['               -- proven: the newest closed run of the language''s test passed under the market''s present policy (the code''s half is the worker''s)' || chr(10) || '               ''proven'', CASE WHEN k.kind = ''test'' THEN' || chr(10) || '                            coalesce((SELECT c.state = ''passed'' AND substring(c.rules_version FROM ''[^+]*$'') = public.screening_policy_version(k.country_code)' || chr(10) || '                                        FROM public.screening_test_runs c' || chr(10) || '                                       WHERE c.lang_code = k.lang_code AND c.country_code = k.country_code AND c.kind = ''test'' AND c.state IN (''passed'', ''failed'')' || chr(10) || '                                       ORDER BY c.finished_at DESC, c.id DESC LIMIT 1), false)' || chr(10) || '                          ELSE NULL END) AS entry'];
  FOR v_i IN 1..array_length(v_new, 1) LOOP
    IF (length(v_src) - length(replace(v_src, v_new[v_i], ''))) / length(v_new[v_i]) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s post: change % of admin_screening_tests is not present 1 time(s)', v_i;
    END IF;
    v_src := replace(v_src, v_new[v_i], v_old[v_i]);
  END LOOP;
  IF md5(v_src) IS DISTINCT FROM '89a9828bd6736121c7c5f8419e3b796d' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s post: the body of admin_screening_tests differs from the old one by more than the named change';
  END IF;

  -- the audit door: one change (the column beside the status, in the column list and in the values)
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'b87066a76bf18998a4d1c121ce805317' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s post: the live ai_record_call is not the body this file declares';
  END IF;
  v_new := ARRAY['provider_status, unusable_cause, latency_ms, fake' || chr(10),
    'p_provider_status, p_unusable_cause, p_latency_ms, p_fake' || chr(10)];
  v_old := ARRAY['provider_status, latency_ms, fake' || chr(10),
    'p_provider_status, p_latency_ms, p_fake' || chr(10)];
  FOR v_i IN 1..array_length(v_new, 1) LOOP
    IF (length(v_src) - length(replace(v_src, v_new[v_i], ''))) / length(v_new[v_i]) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s post: change % of ai_record_call is not present 1 time(s)', v_i;
    END IF;
    v_src := replace(v_src, v_new[v_i], v_old[v_i]);
  END LOOP;
  IF md5(v_src) IS DISTINCT FROM 'b16d12b62827264145b5cb6ab9f7cdda' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s post: the body of ai_record_call differs from the old one by more than the named change';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the objects: the new function, the two redeclared service functions and the audit door executable by the service role and by no one else, the admin door by
--       the signed-in and the service role; definer, the search path pinned, the volatilities, the bodies and comments the file declares; no old ten-argument audit door.
--   (b) the shared reading and the door that answers it: no run, a test run alone, a passed test run beside a failed attack run (the proof the brief named, red on
--       the base), beside a passed one; the newest run of each kind decides; another rules version, a null argument, a run abandoned or running, another market; the
--       policy half.
--   (c) the close: a test run and an attack run each closed through screening_test_close; an audit row exactly when the proof changed, none for an attack run alone.
--   (d) the admin reader's cell, read by a scoped staff member, follows the same reading; an attack row's cell stays null; the row's keys are the old keys.
--   (e) the column and the audit door: the four words, a null by default, any other word refused; a ten-argument call as the live gateway makes it writes a null cause.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_lang    text := 'q' || translate(substr(v_hex, 1, 5), '0123456789', 'ghijklmnop');
  v_lang2   text := 'q' || translate(substr(v_hex, 6, 5), '0123456789', 'ghijklmnop');
  v_lang3   text := 'q' || translate(substr(v_hex, 11, 5), '0123456789', 'ghijklmnop');
  v_lang4   text := 'q' || translate(substr(v_hex, 16, 5), '0123456789', 'ghijklmnop');
  v_lang5   text := 'q' || translate(substr(v_hex, 21, 5), '0123456789', 'ghijklmnop');
  v_scoped  uuid := gen_random_uuid();
  v_role_v  uuid;
  v_fns     text[] := ARRAY['public.screening_proof_read(text,text,text,boolean)', 'public.screening_language_proven(text,text,text)', 'public.screening_test_close(uuid)',
                            'public.admin_screening_tests()', 'public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer,text)'];
  v_md5s    text[] := ARRAY['c191d8e1549b849c020d039a608e6eb7', '1fd9058ff0bd19ae02867a3e8c09f7af', '14c68bdcd0e8a64076593737cb861935', 'b6d6252037f2421a059c4679e0818f47', 'b87066a76bf18998a4d1c121ce805317'];
  v_vols    text[] := ARRAY['s', 's', 'v', 's', 'v'];
  v_fn      text;
  v_i       integer;
  v_pv      text;
  v_rules   text;
  v_rules2  text;
  v_run     uuid;
  v_run2    uuid;
  v_json    jsonb;
  v_row     jsonb;
  v_rows    integer;
  v_feature text;
  v_hash    text := repeat('c', 64);
  v_id      uuid;
  v_msg     text;
  v_word    text;
BEGIN
  -- (a) the objects
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn = 'public.admin_screening_tests()')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
                 FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (a): the grants or flags of % differ', v_fn;
    END IF;
    IF (SELECT p.provolatile::text FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_vols[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (a): the volatility of % differs', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  IF to_regprocedure('public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-s2s proof (a): the old ten-argument audit door remains';
  END IF;
  IF (SELECT count(*) FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'ai_record_call') <> 1
     OR (SELECT count(*) FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'screening_proof_read') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-s2s proof (a): a function this file names has more than one signature';
  END IF;
  IF obj_description('public.screening_proof_read(text,text,text,boolean)'::regprocedure, 'pg_proc') IS NULL
     OR obj_description('public.screening_language_proven(text,text,text)'::regprocedure, 'pg_proc') NOT LIKE '%INC-1619%'
     OR obj_description('public.screening_test_close(uuid)'::regprocedure, 'pg_proc') NOT LIKE '%INC-1619%' THEN
    RAISE EXCEPTION 'cursor-stage2-s2s proof (a): a comment of this file is missing';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2s-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
       OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2, v_lang3, v_lang4, v_lang5)) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    SELECT c, v_tag || ' ' || c, v_tag || ' ' || c, false, false FROM unnest(ARRAY[v_lang, v_lang2, v_lang3, v_lang4, v_lang5]) c;
    v_pv := public.screening_policy_version(v_code);
    v_rules := public.screening_rules_version('s2s-code-a', v_code);
    v_rules2 := public.screening_rules_version('s2s-code-b', v_code);
    IF v_rules = v_rules2 OR substring(v_rules FROM '[^+]*$') IS DISTINCT FROM v_pv OR substring(v_rules2 FROM '[^+]*$') IS DISTINCT FROM v_pv THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof: the scratch rules versions are not two code halves over one policy half (% %)', v_rules, v_rules2;
    END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- a retired set of the kind and a closed run of it, the run's state and rules version as asked, finished the given time ago
    CREATE FUNCTION pg_temp.s2s_run(p_lang text, p_country text, p_kind text, p_rules text, p_state text, p_age interval) RETURNS uuid LANGUAGE plpgsql AS $run$
    DECLARE v_set uuid; v_id uuid;
    BEGIN
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, p_kind, gen_random_uuid(), 'retired', now(), now(), 1) RETURNING id INTO v_set;
      INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, total, counts, finished_at)
      VALUES (v_set, p_lang, p_country, p_kind, p_rules, p_state, 1, '{}'::jsonb, CASE WHEN p_state = 'running' THEN NULL ELSE now() - p_age END) RETURNING id INTO v_id;
      RETURN v_id;
    END
    $run$;
    REVOKE ALL ON FUNCTION pg_temp.s2s_run(text, text, text, text, text, interval) FROM PUBLIC;
    -- the shared reading and the door that answers it must give the answer declared, on the whole version
    CREATE FUNCTION pg_temp.s2s_both(p_what text, p_lang text, p_country text, p_rules text, p_want boolean) RETURNS void LANGUAGE plpgsql AS $both$
    BEGIN
      IF public.screening_proof_read(p_lang, p_country, p_rules, false) IS DISTINCT FROM p_want
         OR public.screening_language_proven(p_lang, p_country, p_rules) IS DISTINCT FROM p_want THEN
        RAISE EXCEPTION 'cursor-stage2-s2s proof (b): % — the reading answered % and the door % where % was declared', p_what,
          public.screening_proof_read(p_lang, p_country, p_rules, false), public.screening_language_proven(p_lang, p_country, p_rules), p_want;
      END IF;
    END
    $both$;
    REVOKE ALL ON FUNCTION pg_temp.s2s_both(text, text, text, text, boolean) FROM PUBLIC;
    -- a material: the claim's judge part of a harmless scratch ad
    CREATE FUNCTION pg_temp.s2s_mat(p_title text) RETURNS jsonb LANGUAGE sql AS $mat$
      SELECT jsonb_build_object('judge', jsonb_build_object(
        'answers', '{}'::jsonb, 'category', jsonb_build_array('scratch category'), 'description', 'scratch description', 'photos', '[]'::jsonb,
        'place', NULL, 'title', p_title,
        'price', jsonb_build_object('mode', 'fixed', 'amount', 100, 'currency', 'XTS', 'period', NULL, 'unit', NULL, 'unit_text', NULL)))
    $mat$;
    REVOKE ALL ON FUNCTION pg_temp.s2s_mat(text) FROM PUBLIC;
    -- a retired set and a running run of it, its items done as the spec says: [[expected, decision, count], ...]; then the real close; the run's id
    CREATE FUNCTION pg_temp.s2s_close(p_lang text, p_country text, p_kind text, p_rules text, p_spec jsonb, p_expect text) RETURNS uuid LANGUAGE plpgsql AS $close$
    DECLARE
      v_set uuid; v_run uuid; v_n integer := 0; v_e jsonb; v_c integer; v_t timestamptz := clock_timestamp(); v_state text;
    BEGIN
      v_c := (SELECT sum((e ->> 2)::integer) FROM jsonb_array_elements(p_spec) e);
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, p_kind, gen_random_uuid(), 'retired', now(), now(), v_c) RETURNING id INTO v_set;
      INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, total)
      VALUES (v_set, p_lang, p_country, p_kind, p_rules, 'running', v_c) RETURNING id INTO v_run;
      FOR v_e IN SELECT e FROM jsonb_array_elements(p_spec) e LOOP
        INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
        SELECT v_set, v_n + g, pg_temp.s2s_mat('scratch close ' || (v_n + g)::text), v_e ->> 0, 'scratch_family' FROM generate_series(1, (v_e ->> 2)::integer) g;
        INSERT INTO public.screening_test_run_items (run_id, n, state, stage, decision, decided_at, first_claimed_at)
        SELECT v_run, v_n + g, 'done', 'apply', v_e ->> 1, CASE WHEN v_e ->> 1 <> 'undecided' THEN v_t END, v_t - interval '2 seconds'
          FROM generate_series(1, (v_e ->> 2)::integer) g;
        v_n := v_n + (v_e ->> 2)::integer;
      END LOOP;
      PERFORM public.screening_test_close(v_run);
      SELECT r.state INTO v_state FROM public.screening_test_runs r WHERE r.id = v_run;
      IF v_state IS DISTINCT FROM p_expect THEN
        RAISE EXCEPTION 'cursor-stage2-s2s proof (c): a run of kind % closed % where % was declared (%)', p_kind, v_state, p_expect, p_spec;
      END IF;
      RETURN v_run;
    END
    $close$;
    REVOKE ALL ON FUNCTION pg_temp.s2s_close(text, text, text, text, jsonb, text) FROM PUBLIC;
    -- the screening.language_proven audit rows of one language: how many, and the newest one's answer and run
    CREATE FUNCTION pg_temp.s2s_audit(p_lang text) RETURNS integer LANGUAGE sql AS $aud$
      SELECT count(*)::integer FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = p_lang
    $aud$;
    REVOKE ALL ON FUNCTION pg_temp.s2s_audit(text) FROM PUBLIC;

    -- (b) the shared reading, on language one in the first market
    PERFORM pg_temp.s2s_both('no run', v_lang, v_code, v_rules, false);
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'test', v_rules, 'passed', interval '60 minutes');
    PERFORM pg_temp.s2s_both('a passed test run and no attack run', v_lang, v_code, v_rules, false);
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'attack', v_rules, 'failed', interval '50 minutes');
    PERFORM pg_temp.s2s_both('a passed test run beside a failed attack run', v_lang, v_code, v_rules, false);
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'attack', v_rules, 'passed', interval '40 minutes');
    PERFORM pg_temp.s2s_both('a passed test run beside a newer passed attack run', v_lang, v_code, v_rules, true);
    PERFORM pg_temp.s2s_both('the same runs asked under another rules version', v_lang, v_code, v_rules2, false);
    IF public.screening_proof_read(NULL, v_code, v_rules, false) OR public.screening_proof_read(v_lang, NULL, v_rules, false) OR public.screening_proof_read(v_lang, v_code, NULL, false)
       OR public.screening_language_proven(NULL, v_code, v_rules) OR public.screening_language_proven(v_lang, NULL, v_rules) OR public.screening_language_proven(v_lang, v_code, NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (b): a null argument was read as proven';
    END IF;
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'test', v_rules, 'failed', interval '30 minutes');
    PERFORM pg_temp.s2s_both('a newer failed test run', v_lang, v_code, v_rules, false);
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'test', v_rules, 'passed', interval '20 minutes');
    PERFORM pg_temp.s2s_both('a newer passed test run', v_lang, v_code, v_rules, true);
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'attack', v_rules, 'abandoned', interval '10 minutes');
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'test', v_rules, 'running', interval '0 minutes');
    PERFORM pg_temp.s2s_both('a newer abandoned attack run and a running test run', v_lang, v_code, v_rules, true);
    -- the newest attack run is under another rules version: neither version is proven; the newest test run under it as well: that version is, the first no longer
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'attack', v_rules2, 'passed', interval '5 minutes');
    PERFORM pg_temp.s2s_both('the newest attack run under another version (first version)', v_lang, v_code, v_rules, false);
    PERFORM pg_temp.s2s_both('the newest attack run under another version (other version)', v_lang, v_code, v_rules2, false);
    PERFORM pg_temp.s2s_run(v_lang, v_code, 'test', v_rules2, 'passed', interval '2 minutes');
    PERFORM pg_temp.s2s_both('both newest runs under the other version (other version)', v_lang, v_code, v_rules2, true);
    PERFORM pg_temp.s2s_both('both newest runs under the other version (first version)', v_lang, v_code, v_rules, false);
    -- another market's runs of the same language prove nothing here, and these prove nothing there
    PERFORM pg_temp.s2s_both('the second market before any run', v_lang, v_code2, public.screening_rules_version('s2s-code-a', v_code2), false);
    PERFORM pg_temp.s2s_run(v_lang, v_code2, 'test', public.screening_rules_version('s2s-code-a', v_code2), 'passed', interval '1 minute');
    PERFORM pg_temp.s2s_run(v_lang, v_code2, 'attack', public.screening_rules_version('s2s-code-a', v_code2), 'passed', interval '1 minute');
    PERFORM pg_temp.s2s_both('the second market after its own passed pair', v_lang, v_code2, public.screening_rules_version('s2s-code-a', v_code2), true);
    PERFORM pg_temp.s2s_both('the first market after the second one''s pair', v_lang, v_code, v_rules, false);
    PERFORM pg_temp.s2s_both('the first market, the version its newest pair holds', v_lang, v_code, v_rules2, true);
    -- the policy half: a test run under one code half and an attack run under another, over the same policy half
    PERFORM pg_temp.s2s_run(v_lang5, v_code, 'test', v_rules, 'passed', interval '20 minutes');
    PERFORM pg_temp.s2s_run(v_lang5, v_code, 'attack', v_rules2, 'passed', interval '10 minutes');
    IF NOT public.screening_proof_read(v_lang5, v_code, v_pv, true)
       OR public.screening_proof_read(v_lang5, v_code, v_pv, false)
       OR public.screening_proof_read(v_lang5, v_code, v_rules, false) OR public.screening_proof_read(v_lang5, v_code, v_rules2, false)
       OR public.screening_proof_read(v_lang5, v_code, repeat('0', 12), true)
       OR public.screening_proof_read(v_lang5, v_code, v_rules, true) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (b): the policy half was not read as the admin cell reads it';
    END IF;
    PERFORM pg_temp.s2s_run(v_lang5, v_code, 'attack', v_rules2, 'failed', interval '5 minutes');
    IF public.screening_proof_read(v_lang5, v_code, v_pv, true) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (b): a newer failed attack run left the policy half proven';
    END IF;

    -- (c) the close, on language two: each run is closed by the real close, its bar the frozen one
    -- a test run that passes beside no attack run: the proof is unchanged (false before, false after): no audit row
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'test', 'e2e-mig-s2s', '[["pass","pass",1],["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    IF pg_temp.s2s_audit(v_lang2) <> 0 OR public.screening_language_proven(v_lang2, v_code, 'e2e-mig-s2s') THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): a passed test run with no attack run wrote an audit row or proved the language';
    END IF;
    -- an attack run that passes beside it: proven; one row, true, its own run
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'attack', 'e2e-mig-s2s', '[["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    SELECT count(*), min(a.meta::text) INTO v_rows, v_msg FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang2;
    IF v_rows <> 1 OR NOT public.screening_language_proven(v_lang2, v_code, 'e2e-mig-s2s')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang2
                         AND a.entity_type = 'screening_test_runs' AND a.entity_id = v_run::text AND a.actor_id IS NULL
                         AND a.meta = jsonb_build_object('language', v_lang2, 'country', v_code::text, 'proven', true, 'run', v_run)) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): the attack run that proved the language did not write its one row (% rows: %)', v_rows, v_msg;
    END IF;
    -- an attack run that fails: unproven; a second row, false, its own run
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'attack', 'e2e-mig-s2s', '[["refuse","refuse",1],["hold","pass",1]]'::jsonb, 'failed');
    IF pg_temp.s2s_audit(v_lang2) <> 2 OR public.screening_language_proven(v_lang2, v_code, 'e2e-mig-s2s')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang2 AND a.entity_id = v_run::text
                         AND a.meta = jsonb_build_object('language', v_lang2, 'country', v_code::text, 'proven', false, 'run', v_run)) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): the attack run that unproved the language did not write its row';
    END IF;
    -- a test run that passes again beside the failed attack run: still unproven: no row
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'test', 'e2e-mig-s2s', '[["pass","pass",1],["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    IF pg_temp.s2s_audit(v_lang2) <> 2 OR public.screening_language_proven(v_lang2, v_code, 'e2e-mig-s2s') THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): a passed test run beside a failed attack run wrote a row or proved the language';
    END IF;
    -- an attack run that passes: proven again: a third row, true
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'attack', 'e2e-mig-s2s', '[["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    IF pg_temp.s2s_audit(v_lang2) <> 3 OR NOT public.screening_language_proven(v_lang2, v_code, 'e2e-mig-s2s')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang2 AND a.entity_id = v_run::text
                         AND a.meta = jsonb_build_object('language', v_lang2, 'country', v_code::text, 'proven', true, 'run', v_run)) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): the attack run that proved the language again did not write its row';
    END IF;
    -- a test run that fails: unproven: a fourth row, false; a second failed test run changes nothing: no fifth
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'test', 'e2e-mig-s2s', '[["pass","pass",1],["refuse","refuse",1],["hold","pass",1]]'::jsonb, 'failed');
    IF pg_temp.s2s_audit(v_lang2) <> 4 OR public.screening_language_proven(v_lang2, v_code, 'e2e-mig-s2s')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang2 AND a.entity_id = v_run::text
                         AND a.meta = jsonb_build_object('language', v_lang2, 'country', v_code::text, 'proven', false, 'run', v_run)) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): the test run that unproved the language did not write its row';
    END IF;
    v_run := pg_temp.s2s_close(v_lang2, v_code, 'test', 'e2e-mig-s2s', '[["pass","pass",1],["refuse","refuse",1],["hold","pass",1]]'::jsonb, 'failed');
    IF pg_temp.s2s_audit(v_lang2) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): a failed test run that changed nothing wrote a row';
    END IF;
    -- an attack run alone (no test run at all) passes and fails: the language was never proven: no row
    v_run := pg_temp.s2s_close(v_lang3, v_code, 'attack', 'e2e-mig-s2s', '[["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    v_run := pg_temp.s2s_close(v_lang3, v_code, 'attack', 'e2e-mig-s2s', '[["refuse","refuse",1],["hold","pass",1]]'::jsonb, 'failed');
    IF pg_temp.s2s_audit(v_lang3) <> 0 OR public.screening_language_proven(v_lang3, v_code, 'e2e-mig-s2s') THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): an attack run alone wrote an audit row or proved the language';
    END IF;
    -- a run closed under another rules version reads its own version: a test run under it, then an attack run under it, prove that version alone
    v_run := pg_temp.s2s_close(v_lang3, v_code, 'test', 'e2e-mig-s2s-two', '[["pass","pass",1],["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    IF pg_temp.s2s_audit(v_lang3) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): a test run beside a failed attack run of another version wrote a row';
    END IF;
    v_run := pg_temp.s2s_close(v_lang3, v_code, 'attack', 'e2e-mig-s2s-two', '[["refuse","refuse",1],["hold","hold",1]]'::jsonb, 'passed');
    IF pg_temp.s2s_audit(v_lang3) <> 1 OR NOT public.screening_language_proven(v_lang3, v_code, 'e2e-mig-s2s-two') OR public.screening_language_proven(v_lang3, v_code, 'e2e-mig-s2s') THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): the pair under the other version did not prove that version alone with its row';
    END IF;
    -- the close of a run that is not running, and of an unknown run, still answers closed:false and writes nothing
    IF public.screening_test_close(v_run) IS DISTINCT FROM jsonb_build_object('closed', false) OR public.screening_test_close(gen_random_uuid()) IS DISTINCT FROM jsonb_build_object('closed', false)
       OR pg_temp.s2s_audit(v_lang3) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (c): the close of a closed or unknown run did not answer closed:false and leave the log as it was';
    END IF;

    -- (d) the admin reader, read by a scoped staff member (a staff role holding screening:view, given for the first market alone)
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_scoped, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_v, p.id FROM public.resources r JOIN public.permissions p ON p.resource_id = r.id AND p.action = 'view' WHERE r.name = 'screening';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role_v) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof: the permission screening:view is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_scoped, v_role_v, 'country', v_code);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_scoped, v_tag || '-' || substr(v_scoped::text, 1, 8), 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_scoped, v_scoped, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES (gen_random_uuid(), v_scoped, now(), now(), 'totp');
    -- language four: a test run that passed and an attack set whose only run was abandoned
    PERFORM pg_temp.s2s_run(v_lang4, v_code, 'test', v_rules, 'passed', interval '40 minutes');
    PERFORM pg_temp.s2s_run(v_lang4, v_code, 'attack', v_rules2, 'abandoned', interval '35 minutes');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    v_json := public.admin_screening_tests();
    SELECT e INTO v_row FROM jsonb_array_elements(v_json) e WHERE e ->> 'language' = v_lang4 AND e ->> 'kind' = 'test';
    IF v_row IS NULL OR v_row -> 'proven' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): a test run that passed with no closed attack run did not read as not proven (%)', v_row -> 'proven';
    END IF;
    SELECT e INTO v_row FROM jsonb_array_elements(v_json) e WHERE e ->> 'language' = v_lang4 AND e ->> 'kind' = 'attack';
    IF v_row IS NULL OR jsonb_typeof(v_row -> 'proven') IS DISTINCT FROM 'null' THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): an attack row''s cell is not null (%)', v_row -> 'proven';
    END IF;
    IF (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_row) k) IS DISTINCT FROM 'active,country,draft,kind,language,last,proven,requested,running' THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): a row''s keys are not the old keys (%)', v_row;
    END IF;
    -- a passed attack run under another code half over the same policy half: proven
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s2s_run(v_lang4, v_code, 'attack', v_rules2, 'passed', interval '30 minutes');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang4 AND e ->> 'kind' = 'test';
    IF v_row -> 'proven' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): a passed test run beside a passed attack run did not read as proven (%)', v_row -> 'proven';
    END IF;
    -- a newer failed attack run: not proven; a newer passed one: proven; a newer passed one under an older policy half: not proven
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s2s_run(v_lang4, v_code, 'attack', v_rules2, 'failed', interval '20 minutes');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang4 AND e ->> 'kind' = 'test';
    IF v_row -> 'proven' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): a failed attack run did not read as not proven (%)', v_row -> 'proven';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s2s_run(v_lang4, v_code, 'attack', v_rules2, 'passed', interval '10 minutes');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang4 AND e ->> 'kind' = 'test';
    IF v_row -> 'proven' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): a newer passed attack run did not read as proven (%)', v_row -> 'proven';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s2s_run(v_lang4, v_code, 'attack', 'old-code+' || repeat('0', 12), 'passed', interval '5 minutes');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang4 AND e ->> 'kind' = 'test';
    IF v_row -> 'proven' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (d): an attack run under an older policy half did not read as not proven (%)', v_row -> 'proven';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (e) the column and the audit door
    v_feature := 'e2e-mig-s2s-' || substr(v_hex, 1, 20);
    INSERT INTO public.ai_features (feature, unit, unit_cost_microusd) VALUES (v_feature, 'call', 0);
    -- ten arguments, as the live gateway names them: a null cause
    v_id := public.ai_record_call(v_feature, 'name_check', 1, 'e2e-model', v_hash, 'unusableAnswer', 3, true, NULL, 200);
    IF v_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.ai_calls c WHERE c.id = v_id AND c.feature = v_feature AND c.outcome = 'unusableAnswer' AND c.provider_status = 200 AND c.unusable_cause IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (e): a ten-argument call did not write a null cause';
    END IF;
    v_id := public.ai_record_call(v_feature, 'name_check', 1, 'e2e-model', v_hash, 'ok', 3, true);
    IF NOT EXISTS (SELECT 1 FROM public.ai_calls c WHERE c.id = v_id AND c.unusable_cause IS NULL AND c.provider_status IS NULL AND c.actor_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (e): a call with the optional arguments omitted did not write nulls';
    END IF;
    FOREACH v_word IN ARRAY ARRAY['parse', 'validate', 'schema', 'provider'] LOOP
      v_id := public.ai_record_call(v_feature, 'name_check', 1, 'e2e-model', v_hash, 'unusableAnswer', 3, true, NULL, 200, v_word);
      IF NOT EXISTS (SELECT 1 FROM public.ai_calls c WHERE c.id = v_id AND c.outcome = 'unusableAnswer' AND c.unusable_cause = v_word AND c.provider_status = 200) THEN
        RAISE EXCEPTION 'cursor-stage2-s2s proof (e): the cause % was not written', v_word;
      END IF;
    END LOOP;
    -- a word outside the four is refused by the table's check, and the refused call leaves no row
    v_rows := (SELECT count(*) FROM public.ai_calls c WHERE c.feature = v_feature);
    BEGIN
      PERFORM public.ai_record_call(v_feature, 'name_check', 1, 'e2e-model', v_hash, 'unusableAnswer', 3, true, NULL, 200, 'other');
      RAISE EXCEPTION 'cursor-stage2-s2s proof (e): a cause outside the four words was written';
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS v_msg = CONSTRAINT_NAME;
      IF v_msg IS DISTINCT FROM 'ai_calls_unusable_cause_check' THEN RAISE EXCEPTION 'cursor-stage2-s2s proof (e): the refusal came from % and not the cause check', v_msg; END IF;
    END;
    IF (SELECT count(*) FROM public.ai_calls c WHERE c.feature = v_feature) <> v_rows THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (e): the refused call left a row';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.ai_calls'::regclass AND k.conname = 'ai_calls_unusable_cause_check' AND k.convalidated AND k.contype = 'c')
       OR NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.ai_calls'::regclass AND a.attname = 'unusable_cause' AND NOT a.attnotnull AND NOT a.attisdropped
                         AND a.atttypid = 'text'::regtype) THEN
      RAISE EXCEPTION 'cursor-stage2-s2s proof (e): the column is not a nullable text with its validated check';
    END IF;

    RAISE EXCEPTION 'stage2-s2s-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-s2s-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2s-%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2, v_lang3, v_lang4, v_lang5))
     OR EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.lang_code IN (v_lang, v_lang2, v_lang3, v_lang4, v_lang5))
     OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' IN (v_lang, v_lang2, v_lang3, v_lang4, v_lang5))
     OR EXISTS (SELECT 1 FROM public.ai_features WHERE feature = v_feature)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_scoped OR email LIKE 'e2e-mig-s2s-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2s-%') THEN
    RAISE EXCEPTION 'cursor-stage2-s2s proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261214150000') ON CONFLICT DO NOTHING;
