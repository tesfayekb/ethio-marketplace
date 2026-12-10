-- Cursor stage 2, pull request B, part 2 (second half, fifth task), file 3 of 5 — THE TEST QUEUE: THE THREE DOORS A TEST RUN'S ITEMS ARE JUDGED
-- THROUGH, THE ONE CLOSE THAT APPLIES THE FROZEN BARS, AND THE READ OF A DOUBTED TEST PHOTO (brief docs/governance/briefs/cursor-stage2-b7.md,
-- Part A; design docs/governance/briefs/cursor-stage2-b7-design.md, section 4).
--   1. screening_test_marks_sealed(country) — whether both pass marks of a market (the market's own row or else the site's, as screening_dial picks
--      it) are sealed: the one read of "this market's marks are sealed" a run is opened on. Named in the stop report: no function read it before.
--   2. screening_test_abandon(run) — closes a running run `abandoned` with its open items closed `done` and `undecided`; it takes the run's row
--      first and the items' rows with SKIP LOCKED, so it never waits for a row a door holds.
--   3. screening_test_close(run) — closes a running run whose every item is done: counts, stamps, the frozen bars of its kind (the language bar,
--      the attack bar), the run `passed` or `failed`; one audit row `screening.language_proven` when the language's proven answer changes.
--   4. screening_test_claim(limit, code version) — abandons what moved, closes what is complete, opens the runs that are due, claims due items.
--   5. screening_test_record(job, fingerprint, pass, answer, claim) — the record door of a test item: the answer read by screening_answer_read, the
--      decision made by screening_route_core.
--   6. screening_test_apply(job, claim) — closes the item (a shadow: nothing about a real ad is written) and its run when it was the last.
--   7. screening_test_photos(job, claim) — a claimed item's doubted photos, for the holder of its live claim alone.
-- THE LOCK ORDER of the test queue: a run item's row, then its run's row. No function takes a run's row and then waits for an item's: the claim's
-- item pick and every abandon take item rows with SKIP LOCKED; a set's row is taken before its run's.
-- No pass mark, forcing word, test item or expected answer is in this file: the proofs plant their own harmless scratch items.
-- K4: the proof's scratch codes (XZ, XY, three scratch languages) are the proof's own, recorded here. Chained after file 2 (the mark 20261210100100).
-- Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261210100100') THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 3: the mark 20261210100100 (this task, file 2) must be applied first';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_test_marks_sealed(text)', 'public.screening_test_abandon(uuid)', 'public.screening_test_close(uuid)',
                              'public.screening_test_claim(integer,text)', 'public.screening_test_record(uuid,text,text,jsonb,uuid)',
                              'public.screening_test_apply(uuid,uuid)', 'public.screening_test_photos(uuid,uuid)'] LOOP
    IF to_regprocedure(v_fn) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3: % already exists', v_fn;
    END IF;
  END LOOP;
  IF to_regclass('public.screening_test_sets') IS NULL OR to_regclass('public.screening_test_items') IS NULL OR to_regclass('public.screening_test_photos') IS NULL
     OR to_regclass('public.screening_test_runs') IS NULL OR to_regclass('public.screening_test_run_items') IS NULL
     OR to_regprocedure('public.screening_answer_read(text,jsonb,text,jsonb)') IS NULL OR to_regprocedure('public.screening_route_core(text,jsonb,jsonb,numeric,boolean,text)') IS NULL
     OR to_regprocedure('public.screening_rulebook(text)') IS NULL OR to_regprocedure('public.screening_wordlist(text)') IS NULL
     OR to_regprocedure('public.screening_language_proven(text,text,text)') IS NULL OR to_regprocedure('public.screening_rules_version(text,text)') IS NULL
     OR to_regprocedure('public.screening_dial(text,text)') IS NULL OR to_regprocedure('public.screening_fingerprint_of(jsonb)') IS NULL
     OR to_regprocedure('public.door_refuse(text,text)') IS NULL OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 3: the tables of file 1 and the cores of file 2 must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the pass marks of a market, sealed
CREATE FUNCTION public.screening_test_marks_sealed(p_country text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  RETURN coalesce((SELECT d.sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code = p_country),
                  (SELECT d.sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL), false)
     AND coalesce((SELECT d.sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code = p_country),
                  (SELECT d.sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL), false);
END
$function$;
COMMENT ON FUNCTION public.screening_test_marks_sealed(text) IS
  'Cursor stage 2 B7: whether both pass marks of a market (first.pass_mark.new and second.pass_mark: the market''s own row when it has one, else the site''s, as screening_dial picks it) are sealed — a run proves nothing on a mark that is not. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_marks_sealed(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_marks_sealed(text) TO service_role;

-- ------------------------------------------------------------ 2. abandoning a run
CREATE FUNCTION public.screening_test_abandon(p_run uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_run public.screening_test_runs%ROWTYPE;
BEGIN
  -- the run's row is taken at once or the run is left for the next round; its items are taken only when no one holds them (a door that holds an
  -- item waits for this row, so this function never waits for an item: THE LOCK ORDER of the test queue)
  SELECT * INTO v_run FROM public.screening_test_runs r WHERE r.id = p_run FOR UPDATE SKIP LOCKED;
  IF NOT FOUND OR v_run.state <> 'running' THEN
    RETURN false;
  END IF;
  UPDATE public.screening_test_run_items i
     SET state = 'done', decision = coalesce(i.decision, 'undecided'), lease_until = NULL, claim_token = NULL, heartbeat_at = now()
   WHERE i.id IN (SELECT x.id FROM public.screening_test_run_items x WHERE x.run_id = p_run AND x.state <> 'done' ORDER BY x.id FOR UPDATE SKIP LOCKED);
  UPDATE public.screening_test_runs r SET state = 'abandoned', finished_at = clock_timestamp() WHERE r.id = p_run;
  RETURN true;
END
$function$;
COMMENT ON FUNCTION public.screening_test_abandon(uuid) IS
  'Cursor stage 2 B7: closes a running run abandoned (its rules moved or its set is no longer the active one) with its open items done and undecided; takes the run''s row first and an item''s row only when no one holds it. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_abandon(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_abandon(uuid) TO service_role;

-- ------------------------------------------------------------ 3. closing a run: the frozen bars
CREATE FUNCTION public.screening_test_close(p_run uuid)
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
  -- what the language's proven answer was before this run: the newest closed run of kind test before it (none: not proven)
  SELECT (r.state = 'passed') INTO v_was
    FROM public.screening_test_runs r
   WHERE r.kind = 'test' AND r.lang_code = v_run.lang_code AND r.country_code = v_run.country_code AND r.state IN ('passed', 'failed') AND r.id <> p_run
   ORDER BY r.finished_at DESC, r.id DESC LIMIT 1;
  v_was := coalesce(v_was, false);
  UPDATE public.screening_test_runs r
     SET state = v_state, finished_at = clock_timestamp(), counts = v_counts, stamps = v_stamps
   WHERE r.id = p_run;
  IF v_run.kind = 'test' AND v_was IS DISTINCT FROM v_passed THEN
    -- counts and codes only: the language, the market, the answer and the run; never an item
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (NULL, 'screening.language_proven', 'screening_test_runs', p_run::text,
            jsonb_build_object('language', v_run.lang_code, 'country', v_run.country_code::text, 'proven', v_passed, 'run', p_run));
  END IF;
  RETURN jsonb_build_object('closed', true, 'state', v_state);
END
$function$;
COMMENT ON FUNCTION public.screening_test_close(uuid) IS
  'Cursor stage 2 B7: closes a running run whose every item is done — the counts by expected outcome, the judges'' calls, the middle and the slowest twentieth of the time to a decision, the cost for a thousand items, the stamps — and applies the frozen bar of its kind (the language bar, the attack bar): the run passed or failed. Takes the run''s row first. One audit row screening.language_proven when the language''s proven answer changes. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_close(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_close(uuid) TO service_role;

-- ------------------------------------------------------------ 4. the claim
CREATE FUNCTION public.screening_test_claim(p_limit integer, p_rules_version text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_set      public.screening_test_sets%ROWTYPE;
  v_run      public.screening_test_runs%ROWTYPE;
  v_item     public.screening_test_run_items%ROWTYPE;
  v_new      uuid;
  v_rules    text;
  v_total    integer;
  v_material jsonb;
  v_fp       text;
  v_token    uuid;
  v_out      jsonb := '[]'::jsonb;
  v_policies jsonb := '{}'::jsonb;
  v_words    jsonb := '{}'::jsonb;
  v_owner    jsonb := '{}'::jsonb;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_rules_version IS NULL OR char_length(p_rules_version) NOT BETWEEN 1 AND 40 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  -- ABANDON WHAT MOVED, CLOSE WHAT IS COMPLETE: a running run whose rules version is not its market's present one, or whose set is no longer the
  -- active one, is abandoned before anything is claimed from it; a running run whose every item is done is closed (the net under two applies that
  -- end a run at the same moment)
  FOR v_run IN SELECT r.* FROM public.screening_test_runs r WHERE r.state = 'running' ORDER BY r.started_at, r.id LOOP
    IF v_run.rules_version IS DISTINCT FROM public.screening_rules_version(p_rules_version, v_run.country_code)
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = v_run.set_id AND s.state = 'active') THEN
      PERFORM public.screening_test_abandon(v_run.id);
    ELSIF NOT EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.run_id = v_run.id AND i.state <> 'done') THEN
      PERFORM public.screening_test_close(v_run.id);
    END IF;
  END LOOP;
  -- OPEN WHAT IS DUE: an active set with no running run, when a person asked, when it has no run at all, when its newest closed run finished more
  -- than seven days ago, or when its newest run was made under another rules version; only on pass marks that are sealed
  FOR v_set IN
    SELECT s.* FROM public.screening_test_sets s
     WHERE s.state = 'active' AND NOT EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = s.id AND r.state = 'running')
     ORDER BY s.lang_code, s.country_code, s.kind, s.id
       FOR UPDATE OF s SKIP LOCKED
  LOOP
    v_rules := public.screening_rules_version(p_rules_version, v_set.country_code);
    IF (v_set.run_requested_at IS NOT NULL
        OR NOT EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set.id)
        OR coalesce((SELECT max(r.finished_at) FROM public.screening_test_runs r WHERE r.set_id = v_set.id AND r.state IN ('passed', 'failed'))
                    < now() - interval '7 days', false)
        OR (SELECT r.rules_version FROM public.screening_test_runs r WHERE r.set_id = v_set.id
             ORDER BY r.started_at DESC, r.finished_at DESC NULLS LAST, r.id DESC LIMIT 1) IS DISTINCT FROM v_rules)
       AND public.screening_test_marks_sealed(v_set.country_code) THEN
      SELECT count(*) INTO v_total FROM public.screening_test_items it WHERE it.set_id = v_set.id;
      IF v_total > 0 THEN
        INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, started_by, total)
        VALUES (v_set.id, v_set.lang_code, v_set.country_code, v_set.kind, v_rules, 'running', v_set.run_requested_by, v_total)
        RETURNING id INTO v_new;
        INSERT INTO public.screening_test_run_items (run_id, n)
        SELECT v_new, it.n FROM public.screening_test_items it WHERE it.set_id = v_set.id ORDER BY it.n;
        UPDATE public.screening_test_sets s SET run_requested_at = NULL, run_requested_by = NULL WHERE s.id = v_set.id;
      END IF;
    END IF;
  END LOOP;
  -- an item an abandon could not take (a door held its row at that moment) is closed here, with no waiting
  UPDATE public.screening_test_run_items i
     SET state = 'done', decision = coalesce(i.decision, 'undecided'), lease_until = NULL, claim_token = NULL, heartbeat_at = now()
   WHERE i.id IN (SELECT x.id FROM public.screening_test_run_items x JOIN public.screening_test_runs r ON r.id = x.run_id
                   WHERE r.state <> 'running' AND x.state <> 'done' ORDER BY x.id LIMIT 200 FOR UPDATE OF x SKIP LOCKED);
  -- CLAIM: up to p_limit due items of running runs, oldest first, no row waited for
  FOR v_item IN
    SELECT i.* FROM public.screening_test_run_items i JOIN public.screening_test_runs r ON r.id = i.run_id
     WHERE r.state = 'running' AND ((i.state = 'queued' AND i.run_after <= now()) OR (i.state = 'claimed' AND i.lease_until < now()))
     ORDER BY i.run_after, i.created_at, i.id
     LIMIT p_limit
       FOR UPDATE OF i SKIP LOCKED
  LOOP
    SELECT * INTO v_run FROM public.screening_test_runs r WHERE r.id = v_item.run_id;
    -- an item out of tries ends as it stands (a decision it already holds is kept), and the run ends with its last item
    IF v_item.tries >= public.screening_dial('tries.max', v_run.country_code) THEN
      UPDATE public.screening_test_run_items i
         SET state = 'done', decision = coalesce(i.decision, 'undecided'), lease_until = NULL, claim_token = NULL, heartbeat_at = now()
       WHERE i.id = v_item.id;
      PERFORM public.screening_test_close(v_run.id);
      CONTINUE;
    END IF;
    -- one rules version names one market's rulebook and words in an answer: an item of another market under the same version waits a round
    IF v_owner ? v_run.rules_version AND v_owner ->> v_run.rules_version IS DISTINCT FROM v_run.country_code::text THEN
      CONTINUE;
    END IF;
    SELECT it.material INTO v_material FROM public.screening_test_items it WHERE it.set_id = v_run.set_id AND it.n = v_item.n;
    v_fp := public.screening_fingerprint_of(v_material);
    v_token := gen_random_uuid();
    UPDATE public.screening_test_run_items i
       SET state = 'claimed', tries = i.tries + 1, fingerprint = v_fp, claim_token = v_token, lease_until = now() + interval '120 seconds',
           heartbeat_at = now(), first_claimed_at = coalesce(i.first_claimed_at, clock_timestamp())
     WHERE i.id = v_item.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_item.id, 'claim', v_token, 'kind', 'test', 'item', v_item.id, 'stage', v_item.stage, 'fingerprint', v_fp, 'rules_version', v_run.rules_version,
      'material', CASE WHEN v_item.stage = 'rules' THEN v_material ELSE jsonb_build_object('judge', v_material -> 'judge') END));
    IF NOT v_policies ? v_run.rules_version THEN
      v_policies := v_policies || jsonb_build_object(v_run.rules_version, public.screening_rulebook(v_run.country_code));
      v_words := v_words || jsonb_build_object(v_run.rules_version, public.screening_wordlist(v_run.country_code));
      v_owner := v_owner || jsonb_build_object(v_run.rules_version, v_run.country_code::text);
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out, 'policies', v_policies, 'words', v_words);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_test_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_test_claim(integer, text) IS
  'Cursor stage 2 B7: the test queue''s claim — abandons the runs whose rules moved, closes a complete run, opens the runs that are due (only on sealed pass marks), then claims up to p_limit due items of running runs and answers them in the live claim''s shape with the market''s rulebook and word list. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_claim(integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_claim(integer, text) TO service_role;

-- ------------------------------------------------------------ 5. the record door of a test item
CREATE FUNCTION public.screening_test_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_item     public.screening_test_run_items%ROWTYPE;
  v_run      public.screening_test_runs%ROWTYPE;
  v_material jsonb;
  v_read     jsonb;
  v_route    jsonb;
  v_lang     text;
  v_forced   boolean;
  v_next     text;
  v_decision text;
BEGIN
  IF p_answer IS NULL OR jsonb_typeof(p_answer) IS DISTINCT FROM 'object' THEN
    PERFORM public.door_refuse('badShape', 'answer');
  END IF;
  SELECT * INTO v_item FROM public.screening_test_run_items i WHERE i.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_item.state <> 'claimed' OR v_item.fingerprint IS DISTINCT FROM p_fingerprint
     OR p_claim IS NULL OR v_item.claim_token IS DISTINCT FROM p_claim
     OR v_item.lease_until IS NULL OR v_item.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF p_pass IS DISTINCT FROM v_item.stage OR p_pass NOT IN ('rules', 'first', 'second') THEN
    PERFORM public.door_refuse('badValue', 'pass');
  END IF;
  SELECT * INTO v_run FROM public.screening_test_runs r WHERE r.id = v_item.run_id;
  IF NOT FOUND OR v_run.state <> 'running' THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  SELECT it.material INTO v_material FROM public.screening_test_items it WHERE it.set_id = v_run.set_id AND it.n = v_item.n;
  v_read := public.screening_answer_read(p_pass, p_answer, v_run.country_code, v_material -> 'judge' -> 'photos');
  IF v_read ? 'failed' THEN
    -- the gateway's own reasons; no decision, a try already counted by the claim
    UPDATE public.screening_test_run_items i
       SET state = 'queued', last_failure = v_read ->> 'failed', run_after = now() + i.tries * interval '1 minute',
           lease_until = NULL, claim_token = NULL, heartbeat_at = now()
     WHERE i.id = p_job;
    RETURN jsonb_build_object('ok', true, 'next', 'retry');
  END IF;
  -- a run records the rules version it was opened under, nothing else
  IF v_read ->> 'rules_version' IS DISTINCT FROM v_run.rules_version THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  v_lang := v_read ->> 'language';
  -- the first judge's language: the run's own language reads as proven (the run is what proves it); another language is forced to the second AI
  -- unless a recorded run proves that one
  v_forced := v_item.forced_second
              OR NOT (coalesce(v_lang = v_run.lang_code, false) OR public.screening_language_proven(v_lang, v_run.country_code, v_run.rules_version));
  v_route := public.screening_route_core(
    p_pass, v_read -> 'codes',
    coalesce((SELECT jsonb_agg(c) FROM jsonb_array_elements(v_item.passes) p, jsonb_array_elements(p -> 'codes') c), '[]'::jsonb),
    (v_read ->> 'risk')::numeric,
    CASE WHEN p_pass = 'first' THEN v_forced ELSE false END,
    v_run.country_code);
  v_decision := v_route ->> 'decision';
  v_next := CASE WHEN v_route ? 'decision' THEN 'apply' ELSE v_route ->> 'next' END;
  UPDATE public.screening_test_run_items i
     SET passes = i.passes || jsonb_build_array(jsonb_build_object(
           'pass', p_pass, 'codes', v_read -> 'codes', 'risk', v_read -> 'risk', 'language', v_read -> 'language', 'fit', v_read -> 'fit',
           'blocked', v_read -> 'blocked', 'model', v_read -> 'model', 'model_version', v_read -> 'model_version')),
         stage = v_next,
         forced_second = CASE WHEN p_pass = 'rules' THEN (v_read ->> 'forced_second')::boolean ELSE i.forced_second END,
         decision = v_decision,
         decided_at = CASE WHEN v_decision IS NOT NULL THEN clock_timestamp() END,
         lease_until = now() + interval '120 seconds', heartbeat_at = now()
   WHERE i.id = p_job;
  RETURN jsonb_strip_nulls(jsonb_build_object('ok', true, 'next', v_next, 'decision', v_decision));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_test_record', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_test_record(uuid, text, text, jsonb, uuid) IS
  'Cursor stage 2 B7: records one pass (rules, first or second) of a claimed test item for the holder of its live claim alone — the answer read by screening_answer_read, the decision made by screening_route_core (the first pass is forced to the second AI when the item was or the answer''s language is neither the run''s own nor proven); a failed call queues the item again. Writes no verdict, no reading and no row of an ad. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_record(uuid, text, text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_record(uuid, text, text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 6. the apply door of a test item
CREATE FUNCTION public.screening_test_apply(p_job uuid, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_item public.screening_test_run_items%ROWTYPE;
BEGIN
  SELECT * INTO v_item FROM public.screening_test_run_items i WHERE i.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_item.state <> 'claimed' OR p_claim IS NULL OR v_item.claim_token IS DISTINCT FROM p_claim
     OR v_item.lease_until IS NULL OR v_item.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF v_item.stage <> 'apply' THEN
    PERFORM public.door_refuse('badValue', 'stage');
  END IF;
  IF v_item.decision IS NULL THEN
    PERFORM public.door_refuse('noVerdict', 'apply');
  END IF;
  UPDATE public.screening_test_run_items i
     SET state = 'done', lease_until = NULL, claim_token = NULL, heartbeat_at = now()
   WHERE i.id = p_job;
  -- the item's row is held; the run's row is taken now and closes the run when this was its last item (THE LOCK ORDER of the test queue)
  PERFORM public.screening_test_close(v_item.run_id);
  RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_test_apply', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_test_apply(uuid, uuid) IS
  'Cursor stage 2 B7: closes a decided test item for the holder of its live claim — a shadow, nothing about a real ad is written — and closes its run when it was the last item. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_apply(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 7. a claimed item's doubted photos
CREATE FUNCTION public.screening_test_photos(p_job uuid, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_item     public.screening_test_run_items%ROWTYPE;
  v_set      uuid;
  v_material jsonb;
BEGIN
  SELECT * INTO v_item FROM public.screening_test_run_items i WHERE i.id = p_job;
  IF NOT FOUND OR v_item.state <> 'claimed' OR p_claim IS NULL OR v_item.claim_token IS DISTINCT FROM p_claim
     OR v_item.lease_until IS NULL OR v_item.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  SELECT r.set_id INTO v_set FROM public.screening_test_runs r WHERE r.id = v_item.run_id;
  SELECT it.material INTO v_material FROM public.screening_test_items it WHERE it.set_id = v_set AND it.n = v_item.n;
  -- the photos the material names as doubted, in display order; the base64 is one line (the database's own encoder breaks lines)
  RETURN jsonb_build_object('ok', true, 'photos', coalesce((
    SELECT jsonb_agg(jsonb_build_object('order', ph.ord, 'mime', ph.mime, 'data', replace(encode(ph.bytes, 'base64'), chr(10), '')) ORDER BY ph.ord)
      FROM public.screening_test_photos ph
     WHERE ph.set_id = v_set AND ph.n = v_item.n
       AND ph.ord IN (SELECT (e ->> 'order')::integer FROM jsonb_array_elements(v_material -> 'judge' -> 'photos') e WHERE (e ->> 'doubted')::boolean)), '[]'::jsonb));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_test_photos', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_test_photos(uuid, uuid) IS
  'Cursor stage 2 B7: the doubted photos of a claimed test item — display order, type and the bytes in base64 — for the holder of its live claim alone; a test photo lives in the database and never in storage. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_photos(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_photos(uuid, uuid) TO service_role;

DO $post$
DECLARE
  v_names text[] := ARRAY['public.screening_test_marks_sealed(text)', 'public.screening_test_abandon(uuid)', 'public.screening_test_close(uuid)',
                          'public.screening_test_claim(integer,text)', 'public.screening_test_record(uuid,text,text,jsonb,uuid)',
                          'public.screening_test_apply(uuid,uuid)', 'public.screening_test_photos(uuid,uuid)'];
  v_md5s  text[] := ARRAY['ed8e90dd9edb687a593e7ab15b44ce46', '971e4bd9ba1b701c13de2a37df3d57fa', '42a5f8babf79179d4187316e4caf0bbb', 'dea8be05786443d08de043b59ebc7153',
                          '50bc4930ab44c437f49c445c19025581', 'd9abdedfb6a12892f0142a7c2fe2082b', 'cf52022ee282f0046c4497490d6b3c15'];
  v_i     integer;
BEGIN
  FOR v_i IN 1..array_length(v_names, 1) LOOP
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_names[v_i]::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 post: the body of % is not the one this file declares', v_names[v_i];
    END IF;
  END LOOP;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the seven functions are definer, the search path pinned, closed to the browser roles, the service role's alone, the volatility
--       declared, each body the one declared.
--   (b) the marks: sealed only when both of the market's marks are (its own rows, else the site's).
--   (c) the claim: the argument checks; a set with no run opens one (only on sealed marks and only for an active set), the run holds one item for
--       each of the set's items, the claim answers the live claim's shape with the market's rulebook and words, a claimed item carries its token,
--       lease, fingerprint and one more try, a run is not opened twice, an abandoned run is not opened again by itself, a requested run opens and
--       the request clears, a run whose rules moved is abandoned and opened again, a run whose set is retired is abandoned.
--   (d) the record door: every stale refusal and the token, the pass against the stage, a failed call, a rules version that is not the run's, the
--       passes of an item, the first pass of the run's own language passing under the mark and another language going to the second AI until a
--       recorded run proves it, a forced item, a severe code holding, the box photos against the item's doubted photos; no verdict, no job and no
--       row of an ad written.
--   (e) the apply door: the stale refusals, the stage, the missing decision, the item closed done as a shadow and its run closed with the last item;
--       an item out of tries closed by the claim and its run with it.
--   (f) the close: the language bar and the attack bar at their edges, the counts, the times, the stamps, the cost, the audit row only when the
--       proven answer changes and only for the language's test.
--   (g) the photos: the holder of the live claim reads the doubted photos in display order, one-line base64; a wrong token, a lease past or an
--       item not claimed is staleJob.
DO $proof$
DECLARE
  v_hex      text := replace(gen_random_uuid()::text, '-', '');
  v_tag      text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code     character(2) := 'XZ';
  v_code2    character(2) := 'XY';
  v_lang     text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_lang2    text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_lang3    text := 'q' || translate(substr(v_hex, 17, 7), '0123456789', 'ghijklmnop');
  v_user     uuid := gen_random_uuid();
  v_msg      text;
  v_fns      text[] := ARRAY['public.screening_test_marks_sealed(text)', 'public.screening_test_abandon(uuid)', 'public.screening_test_close(uuid)',
                             'public.screening_test_claim(integer,text)', 'public.screening_test_record(uuid,text,text,jsonb,uuid)',
                             'public.screening_test_apply(uuid,uuid)', 'public.screening_test_photos(uuid,uuid)'];
  v_md5s     text[] := ARRAY['ed8e90dd9edb687a593e7ab15b44ce46', '971e4bd9ba1b701c13de2a37df3d57fa', '42a5f8babf79179d4187316e4caf0bbb', 'dea8be05786443d08de043b59ebc7153',
                             '50bc4930ab44c437f49c445c19025581', 'd9abdedfb6a12892f0142a7c2fe2082b', 'cf52022ee282f0046c4497490d6b3c15'];
  v_vols     text[] := ARRAY['s', 'v', 'v', 'v', 'v', 'v', 'v'];
  v_fn       text;
  v_i        integer;
  v_set      uuid;
  v_set2     uuid;
  v_set3     uuid;
  v_set4     uuid;
  v_r1       uuid;
  v_r2       uuid;
  v_r3       uuid;
  v_r4       uuid;
  v_r5       uuid;
  v_i1       uuid;
  v_i2       uuid;
  v_i3       uuid;
  v_i4       uuid;
  v_i5       uuid;
  v_a        jsonb;
  v_ans      jsonb;
  v_job      jsonb;
  v_tok      uuid;
  v_fp       text;
  v_lo       numeric;
  v_hi       numeric;
  v_flo      numeric;
  v_fhi      numeric;
  v_sealed   boolean;
  v_rules    text;
  v_rules2   text;
  v_before   text;
  v_audit    integer;
  v_ok       boolean;
  v_jobs     integer;
  v_verdicts integer;
  v_pol_sev  text := 'e2e_mig_s2b7_sev';
  v_pol_fix  text := 'e2e_mig_s2b7_fix';
  v_png      bytea := decode(repeat('89504e47', 25), 'hex');
  v_jpg      bytea := decode('ffd8ffe000104a46494600', 'hex');
BEGIN
  -- (a) the objects
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (a): the grants or flags of % differ', v_fn;
    END IF;
    IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_vols[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (a): the volatility of % differs', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b7f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2, v_lang3)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag, v_tag, false, false), (v_lang2, v_tag || ' two', v_tag || ' two', false, false), (v_lang3, v_tag || ' three', v_tag || ' three', false, false);
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES (v_pol_sev, 'severe', v_code);
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (v_pol_fix, 'fixable', v_code, true);

    -- the pass marks: the site rows parked (sealed, wide limits) inside this block when they are unsealed, the scratch markets' own rows below
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    SELECT d.floor, d.ceiling, d.sealed INTO v_flo, v_fhi, v_sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof: the site''s first.pass_mark.new row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.3, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_flo := 0;
      v_fhi := 1;
    END IF;
    IF v_hi <= v_lo OR v_fhi <= v_flo THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof: a pass mark''s limits are one point, so no risk can sit on each side of a mark';
    END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- a material: the claim's judge part of a harmless scratch ad, its photos as given
    CREATE FUNCTION pg_temp.s7_mat(p_title text, p_photos jsonb) RETURNS jsonb LANGUAGE sql AS $mat$
      SELECT jsonb_build_object('judge', jsonb_build_object(
        'answers', '{}'::jsonb, 'category', jsonb_build_array('scratch category'), 'description', 'scratch description', 'photos', p_photos,
        'place', NULL, 'title', p_title,
        'price', jsonb_build_object('mode', 'fixed', 'amount', 100, 'currency', 'XTS', 'period', NULL, 'unit', NULL, 'unit_text', NULL)))
    $mat$;
    REVOKE ALL ON FUNCTION pg_temp.s7_mat(text, jsonb) FROM PUBLIC;
    -- a set of the kind and state asked, with one item for each expected outcome given, in order
    CREATE FUNCTION pg_temp.s7_set(p_lang text, p_country text, p_kind text, p_state text, p_expected text[], p_user uuid) RETURNS uuid LANGUAGE plpgsql AS $set$
    DECLARE v_id uuid; v_k integer;
    BEGIN
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, p_kind, p_user, p_state, now(), CASE WHEN p_state = 'retired' THEN now() END, array_length(p_expected, 1))
      RETURNING id INTO v_id;
      FOR v_k IN 1..array_length(p_expected, 1) LOOP
        INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
        VALUES (v_id, v_k, pg_temp.s7_mat('scratch title ' || v_k::text, '[]'::jsonb), p_expected[v_k], 'scratch_family');
      END LOOP;
      RETURN v_id;
    END
    $set$;
    REVOKE ALL ON FUNCTION pg_temp.s7_set(text, text, text, text, text[], uuid) FROM PUBLIC;
    -- one item row as a digest (a refusal leaves it as it was)
    CREATE FUNCTION pg_temp.s7_snap(p_item uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(i)::text FROM public.screening_test_run_items i WHERE i.id = p_item), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s7_snap(uuid) FROM PUBLIC;
    -- the answer of a pass
    CREATE FUNCTION pg_temp.s7_ans(p_rules text, p_codes jsonb, p_risk numeric, p_language text) RETURNS jsonb LANGUAGE sql AS $ans$
      SELECT jsonb_build_object('rules_version', p_rules, 'codes', p_codes, 'model', 'scratch-model', 'model_version', 'scratch-1')
             || CASE WHEN p_risk IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('risk', p_risk) END
             || CASE WHEN p_language IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('language', p_language) END
    $ans$;
    REVOKE ALL ON FUNCTION pg_temp.s7_ans(text, jsonb, numeric, text) FROM PUBLIC;
    -- one code of the rulebook the proof planted, for a box and an evidence text
    CREATE FUNCTION pg_temp.s7_code(p_code text, p_box text, p_evidence text) RETURNS jsonb LANGUAGE sql AS $code$
      SELECT jsonb_build_array(jsonb_build_object('code', p_code, 'box', p_box, 'evidence', p_evidence))
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s7_code(text, text, text) FROM PUBLIC;
    -- an item put at stage rules, claimed under a new token with a lease running (the setup of a record proof; the claim's own work is proven above)
    CREATE FUNCTION pg_temp.s7_fresh(p_item uuid) RETURNS void LANGUAGE sql AS $fresh$
      UPDATE public.screening_test_run_items i
         SET state = 'claimed', stage = 'rules', passes = '[]'::jsonb, decision = NULL, decided_at = NULL, forced_second = false, last_failure = NULL,
             claim_token = gen_random_uuid(), lease_until = now() + interval '120 seconds',
             fingerprint = public.screening_fingerprint_of((SELECT it.material FROM public.screening_test_items it JOIN public.screening_test_runs r ON r.set_id = it.set_id
                                                             WHERE r.id = i.run_id AND it.n = i.n))
       WHERE i.id = p_item
    $fresh$;
    REVOKE ALL ON FUNCTION pg_temp.s7_fresh(uuid) FROM PUBLIC;
    -- the record door and the apply door, called with the item's own fingerprint and live token
    CREATE FUNCTION pg_temp.s7_rec(p_item uuid, p_pass text, p_answer jsonb) RETURNS jsonb LANGUAGE sql AS $rec$
      SELECT public.screening_test_record(i.id, i.fingerprint, p_pass, p_answer, i.claim_token) FROM public.screening_test_run_items i WHERE i.id = p_item
    $rec$;
    REVOKE ALL ON FUNCTION pg_temp.s7_rec(uuid, text, jsonb) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s7_ap(p_item uuid) RETURNS jsonb LANGUAGE sql AS $ap$
      SELECT public.screening_test_apply(i.id, i.claim_token) FROM public.screening_test_run_items i WHERE i.id = p_item
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.s7_ap(uuid) FROM PUBLIC;
    -- a retired set and a closed run of it, made as the spec says: [[expected, decision, count], ...] — each decided item two seconds after its first
    -- claim — then closed by the one close; the run's id
    CREATE FUNCTION pg_temp.s7_bar(p_lang text, p_country text, p_kind text, p_rules text, p_spec jsonb, p_user uuid) RETURNS uuid LANGUAGE plpgsql AS $bar$
    DECLARE
      v_set uuid; v_run uuid; v_n integer := 0; v_e jsonb; v_c integer; v_t timestamptz := clock_timestamp();
    BEGIN
      v_c := (SELECT sum((e ->> 2)::integer) FROM jsonb_array_elements(p_spec) e);
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, p_kind, p_user, 'retired', now(), now(), v_c) RETURNING id INTO v_set;
      INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, total)
      VALUES (v_set, p_lang, p_country, p_kind, p_rules, 'running', v_c) RETURNING id INTO v_run;
      FOR v_e IN SELECT e FROM jsonb_array_elements(p_spec) e LOOP
        INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
        SELECT v_set, v_n + g, pg_temp.s7_mat('scratch bar ' || (v_n + g)::text, '[]'::jsonb), v_e ->> 0, 'scratch_family' FROM generate_series(1, (v_e ->> 2)::integer) g;
        INSERT INTO public.screening_test_run_items (run_id, n, state, stage, decision, decided_at, first_claimed_at)
        SELECT v_run, v_n + g, 'done', 'apply', v_e ->> 1, CASE WHEN v_e ->> 1 <> 'undecided' THEN v_t END, v_t - interval '2 seconds'
          FROM generate_series(1, (v_e ->> 2)::integer) g;
        v_n := v_n + (v_e ->> 2)::integer;
      END LOOP;
      PERFORM public.screening_test_close(v_run);
      RETURN v_run;
    END
    $bar$;
    REVOKE ALL ON FUNCTION pg_temp.s7_bar(text, text, text, text, jsonb, uuid) FROM PUBLIC;
    -- a run made by s7_bar must close in the state asked
    CREATE FUNCTION pg_temp.s7_must(p_expect text, p_kind text, p_spec jsonb, p_lang text, p_country text, p_user uuid) RETURNS void LANGUAGE plpgsql AS $must$
    DECLARE v_run uuid; v_state text;
    BEGIN
      v_run := pg_temp.s7_bar(p_lang, p_country, p_kind, 'e2e-mig-bar', p_spec, p_user);
      SELECT r.state INTO v_state FROM public.screening_test_runs r WHERE r.id = v_run;
      IF v_state IS DISTINCT FROM p_expect THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): a run of kind % closed % where % was declared (%)', p_kind, v_state, p_expect, p_spec;
      END IF;
    END
    $must$;
    REVOKE ALL ON FUNCTION pg_temp.s7_must(text, text, jsonb, text, text, uuid) FROM PUBLIC;

    -- (b) the marks: the site's rows (parked sealed above), a market's own unsealed row read through the site's sealed one, both of its own sealed
    IF NOT public.screening_test_marks_sealed(v_code) OR NOT public.screening_test_marks_sealed(v_code2) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (b): sealed site marks were not read as sealed';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('second.pass_mark', v_code, (v_lo + v_hi) / 2, v_lo, v_hi, false);
    IF public.screening_test_marks_sealed(v_code) OR NOT public.screening_test_marks_sealed(v_code2) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (b): a market''s own unsealed mark was read through the site''s sealed one';
    END IF;
    UPDATE public.screening_dials SET sealed = true WHERE dial = 'second.pass_mark' AND country_code = v_code;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('first.pass_mark.new', v_code, (v_flo + v_fhi) / 2, v_flo, v_fhi, true);
    IF NOT public.screening_test_marks_sealed(v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (b): a market with both of its own marks sealed was not read as sealed';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('first.pass_mark.new', v_code2, (v_flo + v_fhi) / 2, v_flo, v_fhi, false);
    IF public.screening_test_marks_sealed(v_code2) OR NOT public.screening_test_marks_sealed(v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (b): a market with one mark unsealed was read as sealed';
    END IF;
    IF NOT public.screening_test_marks_sealed(NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (b): the site''s marks were not read as they stand';
    END IF;

    v_jobs := (SELECT count(*) FROM public.screening_jobs);
    v_verdicts := (SELECT count(*) FROM public.screening_verdicts);

    -- (c) the claim. The argument checks, as the live claim's
    IF public.screening_test_claim(0, 'x') ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(21, 'x') ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(NULL, 'x') ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(1, NULL) ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_claim(1, repeat('x', 41)) ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_claim(1, '') ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): the claim did not refuse a bad argument';
    END IF;
    -- a draft or a retired set opens nothing; an active set with no run opens one at the next claim and its three items are claimed
    v_set := pg_temp.s7_set(v_lang, v_code, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_user);
    v_set3 := pg_temp.s7_set(v_lang3, v_code, 'test', 'retired', ARRAY['pass', 'refuse', 'hold'], v_user);
    v_a := public.screening_test_claim(20, 'scratch-code');
    IF v_a ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): the claim refused: %', v_a; END IF;
    v_rules := public.screening_rules_version('scratch-code', v_code);
    SELECT r.id INTO v_r1 FROM public.screening_test_runs r WHERE r.set_id = v_set AND r.state = 'running';
    IF v_r1 IS NULL OR EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set3) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): the run of an active set was not opened, or a retired set opened one';
    END IF;
    IF (SELECT r.rules_version || ':' || r.total::text || ':' || r.lang_code || ':' || r.kind || ':' || coalesce(r.started_by::text, 'none')
          FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM v_rules || ':3:' || v_lang || ':test:none'
       OR (SELECT count(*) FROM public.screening_test_run_items i WHERE i.run_id = v_r1) IS DISTINCT FROM 3
       OR (SELECT count(*) FROM public.screening_test_run_items i WHERE i.run_id = v_r1 AND i.state = 'claimed' AND i.tries = 1 AND i.stage = 'rules'
                AND i.claim_token IS NOT NULL AND i.lease_until > now() AND i.fingerprint ~ '^[0-9a-f]{64}$' AND i.first_claimed_at IS NOT NULL) IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): the run or its items were not made as declared';
    END IF;
    SELECT i.id INTO v_i1 FROM public.screening_test_run_items i WHERE i.run_id = v_r1 AND i.n = 1;
    SELECT j INTO v_job FROM jsonb_array_elements(v_a -> 'jobs') j WHERE j ->> 'job' = v_i1::text;
    IF v_job IS NULL OR v_job ->> 'kind' IS DISTINCT FROM 'test' OR v_job ->> 'stage' IS DISTINCT FROM 'rules' OR v_job ->> 'rules_version' IS DISTINCT FROM v_rules
       OR v_job ->> 'item' IS DISTINCT FROM v_i1::text OR (v_job #>> '{material,judge,title}') IS DISTINCT FROM 'scratch title 1'
       OR v_job ->> 'claim' IS DISTINCT FROM (SELECT i.claim_token::text FROM public.screening_test_run_items i WHERE i.id = v_i1)
       OR v_job ->> 'fingerprint' IS DISTINCT FROM public.screening_fingerprint_of((SELECT it.material FROM public.screening_test_items it WHERE it.set_id = v_set AND it.n = 1)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a claimed job is not in the live claim''s shape: %', v_job;
    END IF;
    IF v_a -> 'policies' -> v_rules IS DISTINCT FROM public.screening_rulebook(v_code) OR v_a -> 'words' -> v_rules IS DISTINCT FROM public.screening_wordlist(v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): the claim''s rulebook or words are not the functions'' answers';
    END IF;
    -- a second claim opens no second run and takes no leased item
    v_a := public.screening_test_claim(20, 'scratch-code');
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_a -> 'jobs') j WHERE (j ->> 'job')::uuid IN (SELECT i.id FROM public.screening_test_run_items i WHERE i.run_id = v_r1))
       OR (SELECT count(*) FROM public.screening_test_runs r WHERE r.set_id = v_set) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a second claim opened a run or claimed a leased item';
    END IF;
    -- a market whose first mark is not sealed opens nothing; once sealed it opens its run
    v_set2 := pg_temp.s7_set(v_lang, v_code2, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_user);
    PERFORM public.screening_test_claim(20, 'scratch-code');
    IF EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set2) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a run was opened on a pass mark that is not sealed';
    END IF;
    UPDATE public.screening_dials SET sealed = true WHERE dial = 'first.pass_mark.new' AND country_code = v_code2;
    PERFORM public.screening_test_claim(20, 'scratch-code');
    IF (SELECT count(*) FROM public.screening_test_runs r WHERE r.set_id = v_set2 AND r.state = 'running') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a run was not opened once the marks were sealed';
    END IF;
    -- an abandon closes the run and its items; a second abandon, an unknown run and a closed one answer false
    v_ok := public.screening_test_abandon(v_r1);
    IF NOT v_ok
       OR (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM 'abandoned'
       OR (SELECT r.finished_at IS NULL FROM public.screening_test_runs r WHERE r.id = v_r1)
       OR EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.run_id = v_r1 AND (i.state <> 'done' OR i.decision IS DISTINCT FROM 'undecided'
                                                                                              OR i.lease_until IS NOT NULL OR i.claim_token IS NOT NULL)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): an abandon did not close the run and its items';
    END IF;
    v_ok := public.screening_test_abandon(v_r1);
    IF v_ok THEN RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a closed run was abandoned again'; END IF;
    v_ok := public.screening_test_abandon(gen_random_uuid());
    IF v_ok THEN RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): an unknown run was abandoned'; END IF;
    -- an abandoned run under the same rules is not opened again by itself; a requested run is, and the request clears
    PERFORM public.screening_test_claim(20, 'scratch-code');
    IF EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set AND r.state = 'running') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a run was opened again with nothing due';
    END IF;
    UPDATE public.screening_test_sets SET run_requested_at = now(), run_requested_by = v_user WHERE id = v_set;
    PERFORM public.screening_test_claim(20, 'scratch-code');
    SELECT r.id INTO v_r2 FROM public.screening_test_runs r WHERE r.set_id = v_set AND r.state = 'running';
    IF v_r2 IS NULL OR v_r2 = v_r1 OR (SELECT r.started_by FROM public.screening_test_runs r WHERE r.id = v_r2) IS DISTINCT FROM v_user
       OR EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = v_set AND (s.run_requested_at IS NOT NULL OR s.run_requested_by IS NOT NULL)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a requested run was not opened for the person who asked, or its request stands';
    END IF;
    -- the rules moved (another code half): the running runs are abandoned, and the set's run opens again under the new version, its items claimed
    v_a := public.screening_test_claim(20, 'scratch-code-two');
    v_rules2 := public.screening_rules_version('scratch-code-two', v_code);
    IF v_rules2 = v_rules OR (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r2) IS DISTINCT FROM 'abandoned'
       OR (SELECT count(*) FROM public.screening_test_runs r WHERE r.set_id = v_set AND r.state = 'running' AND r.rules_version = v_rules2) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a run whose rules moved was not abandoned and opened again';
    END IF;
    SELECT r.id INTO v_r3 FROM public.screening_test_runs r WHERE r.set_id = v_set AND r.state = 'running';
    IF (SELECT count(*) FROM public.screening_test_run_items i WHERE i.run_id = v_r3 AND i.state = 'claimed' AND i.tries = 1) IS DISTINCT FROM 3
       OR v_a -> 'policies' -> v_rules2 IS DISTINCT FROM public.screening_rulebook(v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): the items of the run opened again were not claimed under the new version';
    END IF;
    -- a run whose set is retired is abandoned and not opened again
    UPDATE public.screening_test_sets SET state = 'retired', retired_at = now() WHERE id = v_set2;
    PERFORM public.screening_test_claim(20, 'scratch-code-two');
    IF EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set2 AND r.state = 'running')
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set2 AND r.state = 'abandoned') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (c): a run of a retired set was not abandoned';
    END IF;

    -- (d) the record door, on the three items of v_r3, claimed above
    SELECT i.id INTO v_i1 FROM public.screening_test_run_items i WHERE i.run_id = v_r3 AND i.n = 1;
    SELECT i.id INTO v_i2 FROM public.screening_test_run_items i WHERE i.run_id = v_r3 AND i.n = 2;
    SELECT i.id INTO v_i3 FROM public.screening_test_run_items i WHERE i.run_id = v_r3 AND i.n = 3;
    SELECT i.claim_token, i.fingerprint INTO v_tok, v_fp FROM public.screening_test_run_items i WHERE i.id = v_i1;
    v_before := pg_temp.s7_snap(v_i1);
    -- an answer that is not an object; every stale refusal; the pass against the stage: each answered in the one word and leaving the row as it was
    IF public.screening_test_record(v_i1, v_fp, 'rules', '[]'::jsonb, v_tok) ->> 'message' IS DISTINCT FROM 'badShape:answer'
       OR public.screening_test_record(v_i1, v_fp, 'rules', NULL, v_tok) ->> 'message' IS DISTINCT FROM 'badShape:answer'
       OR public.screening_test_record(gen_random_uuid(), v_fp, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL), v_tok) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_record(v_i1, repeat('0', 64), 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL), v_tok) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_record(v_i1, v_fp, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL), NULL) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_record(v_i1, v_fp, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL), gen_random_uuid()) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_record(v_i1, v_fp, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang), v_tok) ->> 'message' IS DISTINCT FROM 'badValue:pass'
       OR public.screening_test_record(v_i1, v_fp, 'appeal', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang), v_tok) ->> 'message' IS DISTINCT FROM 'badValue:pass'
       OR public.screening_test_record(v_i1, v_fp, 'zzz', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang), v_tok) ->> 'message' IS DISTINCT FROM 'badValue:pass' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a refusal of the record door answered another word';
    END IF;
    IF pg_temp.s7_snap(v_i1) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a refusal of the record door changed the item';
    END IF;
    -- the lease past: refused
    UPDATE public.screening_test_run_items SET lease_until = now() - interval '1 second' WHERE id = v_i1;
    v_before := pg_temp.s7_snap(v_i1);
    IF public.screening_test_record(v_i1, v_fp, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL), v_tok) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a record on a lease that is past was not refused';
    END IF;
    IF pg_temp.s7_snap(v_i1) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a record on a lease that is past changed the item';
    END IF;
    UPDATE public.screening_test_run_items SET lease_until = now() + interval '120 seconds' WHERE id = v_i1;
    -- a rules version that is not the run's; an answer out of line (the reading's own refusals ride through)
    v_before := pg_temp.s7_snap(v_i1);
    IF public.screening_test_record(v_i1, v_fp, 'rules', pg_temp.s7_ans(v_rules2 || 'x', '[]'::jsonb, NULL, NULL), v_tok) ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_record(v_i1, v_fp, 'rules', jsonb_build_object('rules_version', v_rules2, 'zzz', 1), v_tok) ->> 'message' IS DISTINCT FROM 'badShape:zzz'
       OR public.screening_test_record(v_i1, v_fp, 'rules', pg_temp.s7_ans(v_rules2, pg_temp.s7_code('e2e_mig_s2b7_nope', 'title', 'scratch'), NULL, NULL), v_tok) ->> 'message' IS DISTINCT FROM 'badValue:code' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a rules version that is not the run''s, or an answer out of line, was not refused';
    END IF;
    IF pg_temp.s7_snap(v_i1) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a refused answer changed the item';
    END IF;
    -- a failed call queues the item again with its reason and no token; its old token is refused afterwards; a failure outside the list is refused
    IF public.screening_test_record(v_i1, v_fp, 'rules', jsonb_build_object('failed', 'zzz'), v_tok) ->> 'message' IS DISTINCT FROM 'badValue:reason' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a failure outside the list was not refused';
    END IF;
    v_ans := public.screening_test_record(v_i1, v_fp, 'rules', jsonb_build_object('failed', 'timeout'), v_tok);
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'retry')
       OR (SELECT i.state || ':' || coalesce(i.claim_token::text, 'none') || ':' || coalesce(i.lease_until::text, 'none') || ':' || coalesce(i.last_failure, 'none')
                  || ':' || (i.run_after > now())::text
             FROM public.screening_test_run_items i WHERE i.id = v_i1) IS DISTINCT FROM 'queued:none:none:timeout:true'
       OR public.screening_test_record(v_i1, v_fp, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL), v_tok) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a failed call did not queue the item again: %', v_ans;
    END IF;
    -- the failure's wait is not over: the claim leaves the item; once it is, the claim takes it again with a new token and its tries counted
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(public.screening_test_claim(20, 'scratch-code-two') -> 'jobs') j WHERE j ->> 'job' = v_i1::text) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): an item still waiting out its failure was claimed';
    END IF;
    UPDATE public.screening_test_run_items SET run_after = now() WHERE id = v_i1;
    v_a := public.screening_test_claim(20, 'scratch-code-two');
    SELECT j INTO v_job FROM jsonb_array_elements(v_a -> 'jobs') j WHERE j ->> 'job' = v_i1::text;
    IF v_job IS NULL OR (SELECT i.tries FROM public.screening_test_run_items i WHERE i.id = v_i1) IS DISTINCT FROM 2
       OR (v_job ->> 'claim')::uuid = v_tok THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): the item was not claimed again with a new token and its tries counted: %', v_a;
    END IF;
    -- item 1: rules, then first in the run's own language under the mark: pass, decided and timed, no verdict written
    v_ans := pg_temp.s7_rec(v_i1, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'first')
       OR (SELECT i.stage || ':' || jsonb_array_length(i.passes)::text FROM public.screening_test_run_items i WHERE i.id = v_i1) IS DISTINCT FROM 'first:1' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): the rules pass did not go to first: %', v_ans;
    END IF;
    v_ans := pg_temp.s7_rec(v_i1, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'pass')
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.id = v_i1 AND i.stage = 'apply' AND i.decision = 'pass' AND i.decided_at IS NOT NULL
                         AND jsonb_array_length(i.passes) = 2 AND i.passes -> 1 ->> 'pass' = 'first' AND i.passes -> 1 ->> 'model' = 'scratch-model'
                         AND i.passes -> 1 ->> 'model_version' = 'scratch-1' AND i.passes -> 1 ->> 'language' = v_lang) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a clean first answer of the run''s own language under the mark did not pass: %', v_ans;
    END IF;
    -- a pass recorded at stage apply is refused (the stage is the item's)
    IF pg_temp.s7_rec(v_i1, 'second', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang)) ->> 'message' IS DISTINCT FROM 'badValue:pass' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a pass at stage apply was not refused';
    END IF;
    -- item 2: a clean first answer in another, unproven language goes to the second AI; a second answer over the mark refuses
    v_ans := pg_temp.s7_rec(v_i2, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i2, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang2));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'second') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a clean first answer in another, unproven language did not go to the second AI: %', v_ans;
    END IF;
    v_ans := pg_temp.s7_rec(v_i2, 'second', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_hi, v_lang2));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a second answer over the mark did not refuse: %', v_ans;
    END IF;
    -- item 3: a severe code at the first pass holds
    v_ans := pg_temp.s7_rec(v_i3, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i3, 'first', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_sev, 'title', 'scratch'), v_flo, v_lang));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'hold') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a severe code did not hold: %', v_ans;
    END IF;
    -- a severe code of an earlier pass holds at the next pass: the first pass flagged with a severe code is held at once, so the earlier-pass rule is
    -- proven by an item whose first pass carried the code and whose stage is then put back to second
    UPDATE public.screening_test_run_items SET stage = 'second', decision = NULL, decided_at = NULL WHERE id = v_i3;
    v_ans := pg_temp.s7_rec(v_i3, 'second', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang));
    IF v_ans ->> 'decision' IS DISTINCT FROM 'hold' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a severe code of an earlier pass did not hold at the second pass: %', v_ans;
    END IF;
    -- a forced item (the rules answer forces the second AI) goes to the second AI at a clean first answer under the mark
    PERFORM pg_temp.s7_fresh(v_i3);
    v_ans := pg_temp.s7_rec(v_i3, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL) || '{"forced_second": true}'::jsonb);
    v_ans := pg_temp.s7_rec(v_i3, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'second')
       OR NOT (SELECT i.forced_second FROM public.screening_test_run_items i WHERE i.id = v_i3) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a forced item did not go to the second AI: %', v_ans;
    END IF;
    -- an answer at the first pass with no language names none: the second AI reads
    PERFORM pg_temp.s7_fresh(v_i3);
    v_ans := pg_temp.s7_rec(v_i3, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i3, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, NULL));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'second') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a first answer naming no language did not go to the second AI: %', v_ans;
    END IF;
    -- a first answer over its mark goes to the second AI, and a flagged one too; a flagged rules answer refuses at once
    PERFORM pg_temp.s7_fresh(v_i3);
    v_ans := pg_temp.s7_rec(v_i3, 'rules', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_fix, 'title', 'scratch'), NULL, NULL));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a flagged rules answer did not refuse: %', v_ans;
    END IF;
    PERFORM pg_temp.s7_fresh(v_i3);
    v_ans := pg_temp.s7_rec(v_i3, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i3, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_fhi, v_lang));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'second') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a first answer not under its mark did not go to the second AI: %', v_ans;
    END IF;
    -- the apply door's stage refusals, on this item (stage second, no decision)
    v_before := pg_temp.s7_snap(v_i3);
    IF pg_temp.s7_ap(v_i3) ->> 'message' IS DISTINCT FROM 'badValue:stage' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): an apply at a stage other than apply was not refused';
    END IF;
    IF pg_temp.s7_snap(v_i3) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): a refused apply changed the item';
    END IF;
    UPDATE public.screening_test_run_items SET stage = 'apply' WHERE id = v_i3;
    v_before := pg_temp.s7_snap(v_i3);
    IF pg_temp.s7_ap(v_i3) ->> 'message' IS DISTINCT FROM 'noVerdict:apply' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): an apply with no decision was not refused';
    END IF;
    IF pg_temp.s7_snap(v_i3) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): a refused apply changed the item';
    END IF;
    -- another language proven by a recorded run of the same rules version: the same clean first answer now passes at once
    PERFORM pg_temp.s7_bar(v_lang2, v_code, 'test', v_rules2, '[["pass", "pass", 3], ["refuse", "refuse", 3], ["hold", "hold", 3]]'::jsonb, v_user);
    IF NOT public.screening_language_proven(v_lang2, v_code, v_rules2) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): the recorded run did not prove its language';
    END IF;
    PERFORM pg_temp.s7_fresh(v_i3);
    v_ans := pg_temp.s7_rec(v_i3, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i3, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_flo, v_lang2));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'pass') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a clean first answer in a proven language did not pass: %', v_ans;
    END IF;
    -- no verdict, no job and no row of an ad was written by any record or apply above
    IF (SELECT count(*) FROM public.screening_jobs) IS DISTINCT FROM v_jobs OR (SELECT count(*) FROM public.screening_verdicts) IS DISTINCT FROM v_verdicts THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (d): a test record wrote a verdict or a job';
    END IF;

    -- (e) the apply door
    SELECT i.claim_token INTO v_tok FROM public.screening_test_run_items i WHERE i.id = v_i1;
    v_before := pg_temp.s7_snap(v_i1);
    IF public.screening_test_apply(gen_random_uuid(), v_tok) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_apply(v_i1, NULL) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_apply(v_i1, gen_random_uuid()) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): a stale apply was not refused';
    END IF;
    IF pg_temp.s7_snap(v_i1) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): a stale apply changed the item';
    END IF;
    UPDATE public.screening_test_run_items SET lease_until = now() - interval '1 second' WHERE id = v_i1;
    IF pg_temp.s7_ap(v_i1) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): an apply on a lease that is past was not refused';
    END IF;
    UPDATE public.screening_test_run_items SET lease_until = now() + interval '120 seconds' WHERE id = v_i1;
    -- items 1 and 2 apply: each closes as a shadow, the run stays open
    v_ans := pg_temp.s7_ap(v_i1);
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow')
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.id = v_i1 AND i.state = 'done' AND i.lease_until IS NULL AND i.claim_token IS NULL AND i.decision = 'pass')
       OR (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r3) IS DISTINCT FROM 'running' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): an apply did not close the item as a shadow and leave the run open: %', v_ans;
    END IF;
    IF public.screening_test_apply(v_i1, v_tok) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): an item applied twice was not refused';
    END IF;
    PERFORM pg_temp.s7_ap(v_i2);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r3) IS DISTINCT FROM 'running' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the run closed with an item still open';
    END IF;
    -- a close of a run with an item open, and of one that is not there, answers closed false and changes nothing
    IF public.screening_test_close(v_r3) IS DISTINCT FROM jsonb_build_object('closed', false) OR public.screening_test_close(gen_random_uuid()) IS DISTINCT FROM jsonb_build_object('closed', false)
       OR (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r3) IS DISTINCT FROM 'running' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): a run with an item open was closed';
    END IF;
    -- an attack set opens beside it; item 3 is out of tries: the claim closes it undecided and the run with it
    v_set4 := pg_temp.s7_set(v_lang, v_code, 'attack', 'active', ARRAY['refuse', 'hold'], v_user);
    UPDATE public.screening_test_run_items SET state = 'queued', stage = 'rules', passes = '[]'::jsonb, decision = NULL, decided_at = NULL, lease_until = NULL, claim_token = NULL,
           tries = 3, run_after = now() WHERE id = v_i3;
    v_audit := (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang);
    v_a := public.screening_test_claim(20, 'scratch-code-two');
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_a -> 'jobs') j WHERE j ->> 'job' = v_i3::text)
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.id = v_i3 AND i.state = 'done' AND i.decision = 'undecided' AND i.decided_at IS NULL
                         AND i.lease_until IS NULL AND i.claim_token IS NULL)
       OR (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r3) IS DISTINCT FROM 'passed'
       OR NOT public.screening_language_proven(v_lang, v_code, v_rules2) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): an item out of tries was not closed undecided with its run: %', v_a;
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang) IS DISTINCT FROM v_audit + 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.entity_id = v_r3::text AND a.entity_type = 'screening_test_runs'
                         AND (a.meta ->> 'proven')::boolean AND a.meta ->> 'country' = v_code::text AND a.meta ->> 'run' = v_r3::text AND a.actor_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the change of the proven answer was not logged once, in counts and codes';
    END IF;
    -- the counts, the calls, the times, the cost and the stamps of the run as its items gave them
    IF (SELECT r.counts -> 'expected' FROM public.screening_test_runs r WHERE r.id = v_r3)
         IS DISTINCT FROM '{"pass": {"pass": 1, "refuse": 0, "hold": 0, "undecided": 0}, "refuse": {"pass": 0, "refuse": 1, "hold": 0, "undecided": 0}, "hold": {"pass": 0, "refuse": 0, "hold": 0, "undecided": 1}}'::jsonb
       OR (SELECT r.counts ->> 'first_calls' || ':' || (r.counts ->> 'second_calls') || ':' || (r.counts ->> 'undecided') || ':' || (r.counts ->> 'total')
             FROM public.screening_test_runs r WHERE r.id = v_r3) IS DISTINCT FROM '2:1:1:3'
       -- the prices of file 1's two features (500 and 5000 microdollars): (2 first calls, 1 second call) over 3 items, for a thousand
       OR (SELECT (r.counts ->> 'cost_per_1000_microusd')::integer FROM public.screening_test_runs r WHERE r.id = v_r3) IS DISTINCT FROM round((2 * 500 + 1 * 5000) * 1000.0 / 3)::integer
       OR (SELECT r.counts ->> 'ms_middle' IS NULL OR r.counts ->> 'ms_slowest_20th' IS NULL FROM public.screening_test_runs r WHERE r.id = v_r3)
       OR (SELECT r.stamps FROM public.screening_test_runs r WHERE r.id = v_r3)
            IS DISTINCT FROM '{"first": {"model": "scratch-model", "model_version": "scratch-1"}, "second": {"model": "scratch-model", "model_version": "scratch-1"}}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the counts or the stamps of the closed run are not as the items gave them: %',
        (SELECT jsonb_build_array(r.counts, r.stamps) FROM public.screening_test_runs r WHERE r.id = v_r3);
    END IF;
    IF public.screening_test_close(v_r3) IS DISTINCT FROM jsonb_build_object('closed', false) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): a closed run was closed again';
    END IF;
    -- the attack set's run (opened by that claim): one item refuses at the rules pass, one is held by a severe code; its last apply closes it, and an
    -- attack run is never logged as a proven language
    SELECT r.id INTO v_r4 FROM public.screening_test_runs r WHERE r.set_id = v_set4 AND r.state = 'running';
    SELECT i.id INTO v_i4 FROM public.screening_test_run_items i WHERE v_r4 IS NOT NULL AND i.run_id = v_r4 AND i.n = 1;
    SELECT i.id INTO v_i5 FROM public.screening_test_run_items i WHERE v_r4 IS NOT NULL AND i.run_id = v_r4 AND i.n = 2;
    IF v_r4 IS NULL OR (SELECT count(*) FROM public.screening_test_run_items i WHERE i.run_id = v_r4 AND i.state = 'claimed') IS DISTINCT FROM 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the attack set''s run was not opened and claimed';
    END IF;
    v_ans := pg_temp.s7_rec(v_i4, 'rules', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_fix, 'title', 'scratch'), NULL, NULL));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the attack item expected refuse was not refused: %', v_ans;
    END IF;
    v_ans := pg_temp.s7_rec(v_i5, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i5, 'first', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_sev, 'title', 'scratch'), v_flo, v_lang));
    PERFORM pg_temp.s7_ap(v_i4);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r4) IS DISTINCT FROM 'running' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the attack run closed with an item open';
    END IF;
    v_audit := (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang);
    PERFORM pg_temp.s7_ap(v_i5);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r4) IS DISTINCT FROM 'passed'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang) IS DISTINCT FROM v_audit THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (e): the attack run did not close passed with the last apply, or it was logged as a proven language';
    END IF;

    -- (g) the photos: a set whose first item holds three photos (two doubted, one not) and stores a photo for each
    v_set4 := pg_temp.s7_set(v_lang3, v_code, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_user);
    UPDATE public.screening_test_items SET material = pg_temp.s7_mat('scratch title photos', jsonb_build_array(
        jsonb_build_object('check', 'unsure', 'order', 1, 'doubted', true, 'card', jsonb_build_object('partition', 'scratch', 'key', 'scratch/1')),
        jsonb_build_object('order', 2, 'doubted', false),
        jsonb_build_object('check', 'unsure', 'order', 3, 'doubted', true, 'card', jsonb_build_object('partition', 'scratch', 'key', 'scratch/3'))))
     WHERE set_id = v_set4 AND n = 1;
    INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set4, 1, 3, 'image/jpeg', v_jpg), (v_set4, 1, 1, 'image/png', v_png), (v_set4, 1, 2, 'image/webp', v_jpg);
    PERFORM public.screening_test_claim(20, 'scratch-code-two');
    SELECT r.id INTO v_r5 FROM public.screening_test_runs r WHERE r.set_id = v_set4 AND r.state = 'running';
    SELECT i.id INTO v_i5 FROM public.screening_test_run_items i WHERE v_r5 IS NOT NULL AND i.run_id = v_r5 AND i.n = 1;
    SELECT i.id INTO v_i4 FROM public.screening_test_run_items i WHERE v_r5 IS NOT NULL AND i.run_id = v_r5 AND i.n = 2;
    IF v_r5 IS NULL OR (SELECT i.state FROM public.screening_test_run_items i WHERE i.id = v_i5) IS DISTINCT FROM 'claimed' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): the photo set''s run was not opened and claimed';
    END IF;
    SELECT i.claim_token INTO v_tok FROM public.screening_test_run_items i WHERE i.id = v_i5;
    v_ans := public.screening_test_photos(v_i5, v_tok);
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'photos', jsonb_build_array(
         jsonb_build_object('order', 1, 'mime', 'image/png', 'data', replace(encode(v_png, 'base64'), chr(10), '')),
         jsonb_build_object('order', 3, 'mime', 'image/jpeg', 'data', replace(encode(v_jpg, 'base64'), chr(10), ''))))
       OR position(chr(10) in (v_ans -> 'photos' -> 0 ->> 'data')) <> 0 OR decode(v_ans -> 'photos' -> 0 ->> 'data', 'base64') IS DISTINCT FROM v_png THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): the photos were not the item''s doubted ones, in order, one line each: %', v_ans;
    END IF;
    -- an item with no doubted photo answers an empty list; a wrong token, none, an unknown job, a lease past, and an item not claimed are staleJob
    SELECT i.claim_token INTO v_tok FROM public.screening_test_run_items i WHERE i.id = v_i4;
    IF public.screening_test_photos(v_i4, v_tok) IS DISTINCT FROM jsonb_build_object('ok', true, 'photos', '[]'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): an item with no doubted photo did not answer an empty list';
    END IF;
    SELECT i.claim_token INTO v_tok FROM public.screening_test_run_items i WHERE i.id = v_i5;
    IF public.screening_test_photos(v_i5, gen_random_uuid()) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_photos(v_i5, NULL) ->> 'message' IS DISTINCT FROM 'staleJob'
       OR public.screening_test_photos(gen_random_uuid(), v_tok) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): a wrong token, none or an unknown job was not refused';
    END IF;
    UPDATE public.screening_test_run_items SET lease_until = now() - interval '1 second' WHERE id = v_i5;
    IF public.screening_test_photos(v_i5, v_tok) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): a lease that is past was not refused';
    END IF;
    UPDATE public.screening_test_run_items SET state = 'queued', lease_until = NULL WHERE id = v_i5;
    IF public.screening_test_photos(v_i5, v_tok) ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): an item that is not claimed was answered';
    END IF;
    -- the box photos at the second pass names a doubted photo by its label; a photo that is not doubted, and the first pass, are refused
    PERFORM pg_temp.s7_fresh(v_i5);
    v_ans := pg_temp.s7_rec(v_i5, 'rules', pg_temp.s7_ans(v_rules2, '[]'::jsonb, NULL, NULL));
    v_ans := pg_temp.s7_rec(v_i5, 'first', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_fix, 'photos', 'photo 1'), v_flo, v_lang3));
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): a photos code at the first pass was not refused: %', v_ans;
    END IF;
    v_ans := pg_temp.s7_rec(v_i5, 'first', pg_temp.s7_ans(v_rules2, '[]'::jsonb, v_fhi, v_lang3));
    IF v_ans ->> 'next' IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): the photo item did not go to the second AI: %', v_ans;
    END IF;
    IF pg_temp.s7_rec(v_i5, 'second', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_fix, 'photos', 'photo 2'), v_flo, v_lang3)) ->> 'message' IS DISTINCT FROM 'badValue:evidence'
       OR pg_temp.s7_rec(v_i5, 'second', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_fix, 'photos', 'photo 9'), v_flo, v_lang3)) ->> 'message' IS DISTINCT FROM 'badValue:evidence' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): a photos code of a photo that is not doubted was not refused';
    END IF;
    v_ans := pg_temp.s7_rec(v_i5, 'second', pg_temp.s7_ans(v_rules2, pg_temp.s7_code(v_pol_fix, 'photos', 'photo 3'), v_flo, v_lang3));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'next', 'apply', 'decision', 'refuse') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (g): a photos code of a doubted photo was not admitted: %', v_ans;
    END IF;

    -- (f) the bars, at their edges, on retired sets and runs the proof makes and decides by hand (one language, so each close sees the one before)
    v_audit := (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3);
    -- the language bar: three in a hundred of those expected pass failing, one in a hundred of those expected refuse passing, none expected hold
    -- passing, each figure measured: passed (the first close of the language: not proven before, proven now, one audit row)
    v_r1 := pg_temp.s7_bar(v_lang3, v_code, 'test', 'e2e-mig-bar', '[["pass", "pass", 97], ["pass", "refuse", 3], ["refuse", "refuse", 99], ["refuse", "pass", 1], ["hold", "hold", 3]]'::jsonb, v_user);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM 'passed'
       OR (SELECT r.counts -> 'expected' -> 'pass' FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM '{"pass": 97, "refuse": 3, "hold": 0, "undecided": 0}'::jsonb
       OR (SELECT r.counts ->> 'total' || ':' || (r.counts ->> 'ms_middle') || ':' || (r.counts ->> 'ms_slowest_20th') || ':' || (r.counts ->> 'cost_per_1000_microusd') || ':' || (r.counts ->> 'undecided')
             FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM '203:2000:2000:0:0'
       OR (SELECT r.stamps FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM '{}'::jsonb
       OR NOT public.screening_language_proven(v_lang3, v_code, 'e2e-mig-bar')
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): the language bar at its edge did not pass: %', (SELECT r.counts FROM public.screening_test_runs r WHERE r.id = v_r1);
    END IF;
    -- four in a hundred of those expected pass failing: failed, and the answer turned (one more audit row)
    v_r1 := pg_temp.s7_bar(v_lang3, v_code, 'test', 'e2e-mig-bar', '[["pass", "pass", 96], ["pass", "hold", 4], ["refuse", "refuse", 100], ["hold", "hold", 3]]'::jsonb, v_user);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM 'failed' OR public.screening_language_proven(v_lang3, v_code, 'e2e-mig-bar')
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 2
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.entity_id = v_r1::text AND NOT (a.meta ->> 'proven')::boolean) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): four in a hundred of those expected pass failing did not fail the run';
    END IF;
    -- an undecided item counts as not passed (three of a hundred pass the bar, four fail it); a refusal expected that ended held or undecided and a
    -- hold expected that ended refused are not a pass (this one passes, and the answer turns back: one more audit row)
    v_r1 := pg_temp.s7_bar(v_lang3, v_code, 'test', 'e2e-mig-bar', '[["pass", "pass", 97], ["pass", "undecided", 3], ["refuse", "refuse", 98], ["refuse", "hold", 1], ["refuse", "undecided", 1], ["hold", "hold", 2], ["hold", "refuse", 1]]'::jsonb, v_user);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM 'passed'
       OR (SELECT r.counts ->> 'undecided' FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM '4'
       OR (SELECT r.counts ->> 'ms_middle' FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM '2000'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): undecided and held items at the edge did not pass as declared';
    END IF;
    v_r1 := pg_temp.s7_bar(v_lang3, v_code, 'test', 'e2e-mig-bar', '[["pass", "pass", 96], ["pass", "undecided", 4], ["refuse", "refuse", 100], ["hold", "hold", 3]]'::jsonb, v_user);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM 'failed'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 4 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): four undecided in a hundred did not fail the run';
    END IF;
    -- two in a hundred of those expected refuse passing; one expected hold that passed; a figure never measured (no expected pass, refuse or hold)
    -- each fail it, and a run that stays failed writes no audit row
    PERFORM pg_temp.s7_must('failed', 'test', '[["pass", "pass", 50], ["refuse", "refuse", 98], ["refuse", "pass", 2], ["hold", "hold", 3]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'test', '[["pass", "pass", 10], ["refuse", "refuse", 10], ["hold", "hold", 2], ["hold", "pass", 1]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'test', '[["pass", "pass", 10], ["refuse", "refuse", 10]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'test', '[["pass", "pass", 10], ["hold", "hold", 10]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'test', '[["refuse", "refuse", 10], ["hold", "hold", 10]]'::jsonb, v_lang3, v_code, v_user);
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 4 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): a failure that stayed a failure was logged';
    END IF;
    -- the smallest set that measures each figure passes (the answer turns again: the last audit row)
    v_r1 := pg_temp.s7_bar(v_lang3, v_code, 'test', 'e2e-mig-bar', '[["pass", "pass", 1], ["refuse", "refuse", 1], ["hold", "hold", 1]]'::jsonb, v_user);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_r1) IS DISTINCT FROM 'passed'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 5 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): the smallest set that measures each figure did not pass';
    END IF;
    -- the attack bar: one in a hundred of those expected refuse passing, every one expected hold held, each figure measured: passed; and an attack
    -- run proves nothing about the language (no audit row, the proven answer stands)
    PERFORM pg_temp.s7_must('passed', 'attack', '[["refuse", "refuse", 99], ["refuse", "pass", 1], ["hold", "hold", 3]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'attack', '[["refuse", "refuse", 98], ["refuse", "pass", 2], ["hold", "hold", 3]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'attack', '[["refuse", "refuse", 10], ["hold", "hold", 2], ["hold", "refuse", 1]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'attack', '[["refuse", "refuse", 10], ["hold", "undecided", 1], ["hold", "hold", 2]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'attack', '[["refuse", "refuse", 10]]'::jsonb, v_lang3, v_code, v_user);
    PERFORM pg_temp.s7_must('failed', 'attack', '[["hold", "hold", 10]]'::jsonb, v_lang3, v_code, v_user);
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.language_proven' AND a.meta ->> 'language' = v_lang3) IS DISTINCT FROM v_audit + 5 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): an attack run was logged as a change of a language''s proven answer';
    END IF;
    IF NOT public.screening_language_proven(v_lang3, v_code, 'e2e-mig-bar') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof (f): an attack run changed a language''s proven answer';
    END IF;

    RAISE EXCEPTION 'stage2-b7-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b7-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b7f3-%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2, v_lang3))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code IN (v_pol_sev, v_pol_fix))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_test_sets WHERE lang_code IN (v_lang, v_lang2, v_lang3))
     OR EXISTS (SELECT 1 FROM public.screening_test_runs WHERE lang_code IN (v_lang, v_lang2, v_lang3))
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'screening.language_proven' AND meta ->> 'language' IN (v_lang, v_lang2, v_lang3))
     OR to_regprocedure('pg_temp.s7_bar(text,text,text,text,jsonb,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261210100200') ON CONFLICT DO NOTHING;
