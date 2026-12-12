-- Cursor stage 2, task b12, Part C, file 1 of 1 — THE TEST QUEUE'S CLAIM TAKES AN OPTIONAL SET (brief docs/governance/briefs/cursor-stage2-b12.md,
-- Part C, C1; INC-1570). screening_test_claim opened and took the runs of EVERY set, so a test that claimed on a backend with other sets took (or
-- abandoned, or closed) another set's run; its one test (SPT-5) had to run alone in the serial lane for that reason.
--   1. screening_test_claim(integer, text) → screening_test_claim(integer, text, uuid DEFAULT NULL): redeclared whole (DEC-383; live body md5
--      dea8be05786443d08de043b59ebc7153). The argument list changes, so the old function is dropped in this file and the new one made in the same file: the body is byte for
--      byte the old one apart from five named changes, each read as `p_set IS NULL OR …`:
--        a. a set that is not in screening_test_sets answers the door's own refusal `badValue:set`, after the limit and the rules version are judged;
--        b. the abandon-and-close loop reads the aimed set's running runs alone;
--        c. the open-what-is-due loop reads the aimed set alone;
--        d. the closing of the items an abandon could not take reads the aimed set's runs alone;
--        e. the claim of due items reads the aimed set's running runs alone.
--      A call without the argument (or with NULL) is the claim as it was: every set. The grants are unchanged (the service role alone), restated.
--      The cores it calls (screening_test_abandon, screening_test_close, screening_test_marks_sealed) are not changed.
-- The proof shows an aimed claim opens, abandons, closes and takes nothing of another set, and that the call without it still does all of those.
-- Chained after the file that made the claim (the mark 20261210100200). Its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. K4: the proof's scratch codes (XZ, XY and the languages that begin with q) are the proof's own, recorded here. Law 11, law 12, law 13,
-- CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261210100200') THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1: the mark 20261210100200 (the file that made the claim) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_test_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1: screening_test_claim(integer,text,uuid) already exists';
  END IF;
  IF to_regprocedure('public.screening_test_claim(integer,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1: screening_test_claim(integer,text) does not exist';
  END IF;
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'screening_test_claim') IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1: screening_test_claim is not one function';
  END IF;
  -- the live body is the one this file redeclares, with its header attributes
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_test_claim(integer,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'dea8be05786443d08de043b59ebc7153'
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.screening_test_claim(integer,text)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1: the live screening_test_claim is not the body or the header this file redeclares';
  END IF;
  -- the cores and doors it calls are all there, unchanged by this file
  FOREACH v_fn IN ARRAY ARRAY['public.screening_test_marks_sealed(text)', 'public.screening_test_abandon(uuid)', 'public.screening_test_close(uuid)',
    'public.screening_rules_version(text,text)', 'public.screening_rulebook(text)', 'public.screening_wordlist(text)', 'public.screening_dial(text,text)',
    'public.screening_fingerprint_of(jsonb)', 'public.door_refuse(text,text)', 'public.door_refused(text,text,text)'] LOOP
    IF to_regprocedure(v_fn) IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1: % does not exist', v_fn;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ the claim, with an optional set
DROP FUNCTION public.screening_test_claim(integer, text);

CREATE FUNCTION public.screening_test_claim(p_limit integer, p_rules_version text, p_set uuid DEFAULT NULL)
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
  IF p_set IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = p_set) THEN
    PERFORM public.door_refuse('badValue', 'set');
  END IF;
  -- ABANDON WHAT MOVED, CLOSE WHAT IS COMPLETE: a running run whose rules version is not its market's present one, or whose set is no longer the
  -- active one, is abandoned before anything is claimed from it; a running run whose every item is done is closed (the net under two applies that
  -- end a run at the same moment)
  FOR v_run IN SELECT r.* FROM public.screening_test_runs r WHERE r.state = 'running' AND (p_set IS NULL OR r.set_id = p_set) ORDER BY r.started_at, r.id LOOP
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
     WHERE s.state = 'active' AND (p_set IS NULL OR s.id = p_set)
       AND NOT EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = s.id AND r.state = 'running')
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
                   WHERE r.state <> 'running' AND x.state <> 'done' AND (p_set IS NULL OR r.set_id = p_set)
                   ORDER BY x.id LIMIT 200 FOR UPDATE OF x SKIP LOCKED);
  -- CLAIM: up to p_limit due items of running runs, oldest first, no row waited for
  FOR v_item IN
    SELECT i.* FROM public.screening_test_run_items i JOIN public.screening_test_runs r ON r.id = i.run_id
     WHERE r.state = 'running' AND (p_set IS NULL OR r.set_id = p_set)
       AND ((i.state = 'queued' AND i.run_after <= now()) OR (i.state = 'claimed' AND i.lease_until < now()))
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
COMMENT ON FUNCTION public.screening_test_claim(integer, text, uuid) IS
  'Cursor stage 2 b12: the test queue''s claim — abandons the runs whose rules moved, closes a complete run, opens the runs that are due (only on sealed pass marks), then claims up to p_limit due items of running runs and answers them in the live claim''s shape with the market''s rulebook and word list; with p_set it does all of that for that set alone (an unknown set is badValue:set), without it for every set. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_claim(integer, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_claim(integer, text, uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: one function of the name, the argument list, the default, definer, the search path pinned, closed to the browser roles and open to
--       the service role alone, volatile, its body the one declared (md5 7e2a4045d6eecc97c8ae8188b1206f4a).
--   (b) the arguments: the limit and the rules version are judged as before, and a set that does not exist is badValue:set and leaves nothing.
--   (c) an aimed claim opens one set's run alone (a second active set opens none, a retired set opens none) and takes that run's items alone.
--   (d) an aimed claim takes no item of another set's run, abandons no other set's run, closes no other set's complete run, and
--       closes no item of another set's abandoned run — each shown by the claim without the aim doing it, one step later — and the aimed set's own
--       abandon, close and reopen still happen.
--   (e) the claim without the argument (and with NULL) is the claim as it was: it opens and abandons the runs of every set.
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
  v_fn       text := 'public.screening_test_claim(integer,text,uuid)';
  v_set_a    uuid;
  v_set_b    uuid;
  v_set_c    uuid;
  v_set_d    uuid;
  v_run_a    uuid;
  v_run_b    uuid;
  v_run_a2   uuid;
  v_run_b2   uuid;
  v_stale    uuid;
  v_a        jsonb;
  v_lo       numeric;
  v_hi       numeric;
  v_flo      numeric;
  v_fhi      numeric;
  v_sealed   boolean;
  v_rules_a  text;
  v_rules_b  text;
  v_rules_a2 text;
  v_rules_b2 text;
  v_rules_a3 text;
  v_snap     text;
  v_runs     integer;
  v_jobs     integer;
  v_verdicts integer;
BEGIN
  -- (a) the object
  IF to_regprocedure('public.screening_test_claim(integer,text)') IS NOT NULL
     OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'screening_test_claim') IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (a): the claim is not one function, or the old argument list stands';
  END IF;
  IF (SELECT pg_get_function_identity_arguments(p.oid) || ' | ' || p.pronargdefaults::text || ' | ' || coalesce(pg_get_expr(p.proargdefaults, 0), 'none')
        FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM 'p_limit integer, p_rules_version text, p_set uuid | 1 | NULL::uuid' THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (a): the argument list or the default of the claim differs';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (a): the grants or flags of the claim differ';
  END IF;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM 'v' THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (a): the volatility of the claim differs';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM '7e2a4045d6eecc97c8ae8188b1206f4a' THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (a): the body of the claim is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b12f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2, v_lang3)) THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag, v_tag, false, false), (v_lang2, v_tag || ' two', v_tag || ' two', false, false), (v_lang3, v_tag || ' three', v_tag || ' three', false, false);

    -- the pass marks: the site rows parked (sealed, wide limits) inside this block when they are unsealed, the scratch markets' own rows sealed below
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    SELECT d.floor, d.ceiling, d.sealed INTO v_flo, v_fhi, v_sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: the site''s first.pass_mark.new row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.3, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_flo := 0;
      v_fhi := 1;
    END IF;
    IF v_hi <= v_lo OR v_fhi <= v_flo THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: a pass mark''s limits are one point, so no risk can sit on each side of a mark';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES
      ('second.pass_mark', v_code, (v_lo + v_hi) / 2, v_lo, v_hi, true), ('first.pass_mark.new', v_code, (v_flo + v_fhi) / 2, v_flo, v_fhi, true),
      ('second.pass_mark', v_code2, (v_lo + v_hi) / 2, v_lo, v_hi, true), ('first.pass_mark.new', v_code2, (v_flo + v_fhi) / 2, v_flo, v_fhi, true);
    IF NOT public.screening_test_marks_sealed(v_code) OR NOT public.screening_test_marks_sealed(v_code2) THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: the scratch markets'' marks were not read as sealed';
    END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- a set of the kind and state asked, with one harmless scratch item for each expected outcome given, in order
    CREATE FUNCTION pg_temp.s12_set(p_lang text, p_country text, p_kind text, p_state text, p_expected text[], p_user uuid) RETURNS uuid LANGUAGE plpgsql AS $set$
    DECLARE v_id uuid; v_k integer;
    BEGIN
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, p_kind, p_user, p_state, now(), CASE WHEN p_state = 'retired' THEN now() END, array_length(p_expected, 1))
      RETURNING id INTO v_id;
      FOR v_k IN 1..array_length(p_expected, 1) LOOP
        INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
        VALUES (v_id, v_k, jsonb_build_object('judge', jsonb_build_object(
          'answers', '{}'::jsonb, 'category', jsonb_build_array('scratch category'), 'description', 'scratch description', 'photos', '[]'::jsonb,
          'place', NULL, 'title', 'scratch title ' || v_k::text,
          'price', jsonb_build_object('mode', 'fixed', 'amount', 100, 'currency', 'XTS', 'period', NULL, 'unit', NULL, 'unit_text', NULL))),
          p_expected[v_k], 'scratch_family');
      END LOOP;
      RETURN v_id;
    END
    $set$;
    REVOKE ALL ON FUNCTION pg_temp.s12_set(text, text, text, text, text[], uuid) FROM PUBLIC;
    -- the runs of a set in a state (the state NULL: any)
    CREATE FUNCTION pg_temp.s12_runs(p_set uuid, p_state text) RETURNS integer LANGUAGE sql AS $runs$
      SELECT count(*)::integer FROM public.screening_test_runs r WHERE r.set_id = p_set AND (p_state IS NULL OR r.state = p_state)
    $runs$;
    REVOKE ALL ON FUNCTION pg_temp.s12_runs(uuid, text) FROM PUBLIC;
    -- the id of a set's running run (NULL when it has none)
    CREATE FUNCTION pg_temp.s12_running(p_set uuid) RETURNS uuid LANGUAGE sql AS $running$
      SELECT r.id FROM public.screening_test_runs r WHERE r.set_id = p_set AND r.state = 'running' ORDER BY r.started_at DESC, r.id DESC LIMIT 1
    $running$;
    REVOKE ALL ON FUNCTION pg_temp.s12_running(uuid) FROM PUBLIC;
    -- every job of an answer is an item of the run given, and the answer holds that many
    CREATE FUNCTION pg_temp.s12_jobs_of(p_answer jsonb, p_run uuid) RETURNS integer LANGUAGE sql AS $jobsof$
      SELECT CASE WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(p_answer -> 'jobs') j
                                WHERE NOT EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.id = (j ->> 'job')::uuid AND i.run_id = p_run))
                  THEN -1 ELSE jsonb_array_length(p_answer -> 'jobs') END
    $jobsof$;
    REVOKE ALL ON FUNCTION pg_temp.s12_jobs_of(jsonb, uuid) FROM PUBLIC;
    -- a run's items as one digest (what an aimed claim must leave as it was)
    CREATE FUNCTION pg_temp.s12_snap(p_run uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(i)::text, '|' ORDER BY i.n) FROM public.screening_test_run_items i WHERE i.run_id = p_run), '') || ':' ||
                 coalesce((SELECT r.state FROM public.screening_test_runs r WHERE r.id = p_run), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s12_snap(uuid) FROM PUBLIC;

    v_jobs := (SELECT count(*) FROM public.screening_jobs);
    v_verdicts := (SELECT count(*) FROM public.screening_verdicts);

    -- (b) the arguments: as the claim's own, and a set that does not exist
    v_set_a := pg_temp.s12_set(v_lang, v_code, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_user);
    v_set_b := pg_temp.s12_set(v_lang2, v_code2, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_user);
    v_set_d := pg_temp.s12_set(v_lang2, v_code, 'test', 'retired', ARRAY['pass', 'refuse', 'hold'], v_user);
    v_runs := (SELECT count(*) FROM public.screening_test_runs);
    IF public.screening_test_claim(0, 'x') ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(21, 'x') ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(NULL, 'x') ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(1, NULL) ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_claim(1, repeat('x', 41)) ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_claim(1, '') ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_claim(0, 'x', v_set_a) ->> 'message' IS DISTINCT FROM 'badValue:limit'
       OR public.screening_test_claim(1, NULL, v_set_a) ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion'
       OR public.screening_test_claim(1, 'x', gen_random_uuid()) ->> 'message' IS DISTINCT FROM 'badValue:set'
       OR public.screening_test_claim(0, 'x', gen_random_uuid()) ->> 'message' IS DISTINCT FROM 'badValue:limit' THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (b): the claim did not refuse a bad argument as declared';
    END IF;
    IF (SELECT count(*) FROM public.screening_test_runs) IS DISTINCT FROM v_runs THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (b): a refused claim opened a run';
    END IF;

    -- (c) an aimed claim opens its set's run alone and takes its items alone
    v_rules_a := public.screening_rules_version('scratch-code', v_code);
    v_rules_b := public.screening_rules_version('scratch-code', v_code2);
    v_rules_a2 := public.screening_rules_version('scratch-code-two', v_code);
    v_rules_b2 := public.screening_rules_version('scratch-code-two', v_code2);
    v_rules_a3 := public.screening_rules_version('scratch-code-three', v_code);
    -- a market's rules version is the code's half and the market's policy version: two scratch markets with no rows hold the same one, three code
    -- versions hold three
    IF v_rules_a = v_rules_a2 OR v_rules_b = v_rules_b2 OR v_rules_a2 = v_rules_a3 OR v_rules_a = v_rules_a3 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): the scratch rules versions of three code versions are not three different ones';
    END IF;
    v_a := public.screening_test_claim(20, 'scratch-code', v_set_a);
    IF v_a ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): the aimed claim refused: %', v_a; END IF;
    v_run_a := pg_temp.s12_running(v_set_a);
    IF v_run_a IS NULL OR pg_temp.s12_runs(v_set_b, NULL) <> 0 OR pg_temp.s12_runs(v_set_d, NULL) <> 0 OR pg_temp.s12_runs(v_set_a, NULL) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): the aimed claim did not open its own set''s run alone';
    END IF;
    IF pg_temp.s12_jobs_of(v_a, v_run_a) IS DISTINCT FROM 3
       OR (SELECT count(*) FROM public.screening_test_run_items i WHERE i.run_id = v_run_a AND i.state = 'claimed' AND i.tries = 1) IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): the aimed claim did not take its own run''s three items alone: %', v_a;
    END IF;
    -- a second aimed claim takes no leased item and opens no second run; a retired set opens nothing and answers no job
    v_a := public.screening_test_claim(20, 'scratch-code', v_set_a);
    IF pg_temp.s12_jobs_of(v_a, v_run_a) IS DISTINCT FROM 0 OR pg_temp.s12_runs(v_set_a, NULL) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): a second aimed claim took a leased item or opened a second run';
    END IF;
    v_a := public.screening_test_claim(20, 'scratch-code', v_set_d);
    IF v_a ->> 'ok' IS DISTINCT FROM 'true' OR jsonb_array_length(v_a -> 'jobs') <> 0 OR pg_temp.s12_runs(v_set_d, NULL) <> 0 OR pg_temp.s12_runs(v_set_b, NULL) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): a claim aimed at a retired set opened a run or took an item';
    END IF;
    -- the second set's run opens when it is the one aimed at, and the first set's run is as it was
    v_snap := pg_temp.s12_snap(v_run_a);
    v_a := public.screening_test_claim(20, 'scratch-code', v_set_b);
    v_run_b := pg_temp.s12_running(v_set_b);
    IF v_run_b IS NULL OR pg_temp.s12_jobs_of(v_a, v_run_b) IS DISTINCT FROM 3 OR pg_temp.s12_snap(v_run_a) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (c): the second set''s aimed claim did not open and take its own run alone';
    END IF;

    -- (d) an aimed claim takes no item of another set's run: the first set's leases are over, the claim aimed at the second takes nothing of them,
    -- and the claim aimed at the first takes them again
    UPDATE public.screening_test_run_items SET lease_until = now() - interval '1 second' WHERE run_id = v_run_a;
    v_snap := pg_temp.s12_snap(v_run_a);
    v_a := public.screening_test_claim(20, 'scratch-code', v_set_b);
    IF jsonb_array_length(v_a -> 'jobs') <> 0 OR pg_temp.s12_snap(v_run_a) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): a claim aimed at one set took an item of another';
    END IF;
    v_a := public.screening_test_claim(20, 'scratch-code', v_set_a);
    IF pg_temp.s12_jobs_of(v_a, v_run_a) IS DISTINCT FROM 3
       OR (SELECT count(*) FROM public.screening_test_run_items i WHERE i.run_id = v_run_a AND i.state = 'claimed' AND i.tries = 2) IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): the claim aimed at the first set did not take its own expired items again: %', v_a;
    END IF;
    -- a claim aimed at the second set whose rules moved abandons the second set's run and opens it again; the first set's run, under the old
    -- rules, is not abandoned
    v_snap := pg_temp.s12_snap(v_run_a);
    v_a := public.screening_test_claim(20, 'scratch-code-two', v_set_b);
    v_run_b2 := pg_temp.s12_running(v_set_b);
    IF pg_temp.s12_runs(v_set_b, 'abandoned') <> 1 OR v_run_b2 IS NULL OR v_run_b2 = v_run_b
       OR (SELECT r.rules_version FROM public.screening_test_runs r WHERE r.id = v_run_b2) IS DISTINCT FROM v_rules_b2
       OR pg_temp.s12_jobs_of(v_a, v_run_b2) IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): the second set''s run was not abandoned and opened again under the moved rules';
    END IF;
    IF pg_temp.s12_snap(v_run_a) IS DISTINCT FROM v_snap OR pg_temp.s12_runs(v_set_a, 'abandoned') <> 0
       OR (SELECT r.rules_version FROM public.screening_test_runs r WHERE r.id = v_run_a) IS DISTINCT FROM v_rules_a THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): a claim aimed at one set abandoned another set''s run';
    END IF;
    -- the second set's run is complete: a claim aimed at the first set (its rules moved: abandoned and opened again) does not close it, and the
    -- claim aimed at the second does
    UPDATE public.screening_test_run_items
       SET state = 'done', decision = coalesce(decision, 'undecided'), lease_until = NULL, claim_token = NULL, heartbeat_at = now()
     WHERE run_id = v_run_b2;
    v_a := public.screening_test_claim(20, 'scratch-code-two', v_set_a);
    v_run_a2 := pg_temp.s12_running(v_set_a);
    IF pg_temp.s12_runs(v_set_a, 'abandoned') <> 1 OR v_run_a2 IS NULL OR v_run_a2 = v_run_a
       OR (SELECT r.rules_version FROM public.screening_test_runs r WHERE r.id = v_run_a2) IS DISTINCT FROM v_rules_a2
       OR pg_temp.s12_jobs_of(v_a, v_run_a2) IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): the first set''s run was not abandoned and opened again under the moved rules';
    END IF;
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_run_b2) IS DISTINCT FROM 'running' THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): a claim aimed at one set closed another set''s complete run';
    END IF;
    v_a := public.screening_test_claim(20, 'scratch-code-two', v_set_b);
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_run_b2) NOT IN ('passed', 'failed') OR pg_temp.s12_running(v_set_b) IS NOT NULL
       OR pg_temp.s12_jobs_of(v_a, v_run_b2) IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): the claim aimed at the second set did not close its own complete run';
    END IF;

    -- an item an abandon could not take (a door held its row): one is put back, not done, on the second set's abandoned run. A claim aimed at the
    -- first set leaves it as it is; the claim aimed at its own set closes it
    SELECT i.id INTO v_stale FROM public.screening_test_run_items i WHERE i.run_id = v_run_b ORDER BY i.n LIMIT 1;
    UPDATE public.screening_test_run_items SET state = 'queued', decision = NULL, lease_until = NULL, claim_token = NULL WHERE id = v_stale;
    PERFORM public.screening_test_claim(20, 'scratch-code-two', v_set_a);
    IF (SELECT i.state FROM public.screening_test_run_items i WHERE i.id = v_stale) IS DISTINCT FROM 'queued' THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): a claim aimed at one set closed an item of another set''s abandoned run';
    END IF;
    PERFORM public.screening_test_claim(20, 'scratch-code-two', v_set_b);
    IF (SELECT i.state || ':' || coalesce(i.decision, 'none') FROM public.screening_test_run_items i WHERE i.id = v_stale) IS DISTINCT FROM 'done:undecided' THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (d): the claim aimed at a set did not close an item of its own abandoned run';
    END IF;

    -- (e) the claim without the argument is the claim as it was: a third set with no run, the first set's run under older rules and the second
    -- set's closed run under older rules are all handled by the one call
    v_set_c := pg_temp.s12_set(v_lang3, v_code, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_user);
    PERFORM public.screening_test_claim(20, 'scratch-code-three');
    IF pg_temp.s12_runs(v_set_a, 'abandoned') <> 2 OR pg_temp.s12_runs(v_set_a, 'running') <> 1
       OR (SELECT r.rules_version FROM public.screening_test_runs r WHERE r.id = pg_temp.s12_running(v_set_a)) IS DISTINCT FROM v_rules_a3
       OR pg_temp.s12_runs(v_set_b, 'running') <> 1 OR pg_temp.s12_runs(v_set_b, NULL) <> 3
       OR pg_temp.s12_runs(v_set_c, 'running') <> 1 OR pg_temp.s12_runs(v_set_c, NULL) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (e): the claim without the argument did not open and abandon the runs of every set';
    END IF;
    -- with NULL it is the same call: nothing is due, nothing opens
    PERFORM public.screening_test_claim(20, 'scratch-code-three', NULL);
    IF pg_temp.s12_runs(v_set_a, NULL) <> 3 OR pg_temp.s12_runs(v_set_b, NULL) <> 3 OR pg_temp.s12_runs(v_set_c, NULL) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof (e): the claim with a NULL set opened a run that was not due';
    END IF;
    IF (SELECT count(*) FROM public.screening_jobs) IS DISTINCT FROM v_jobs OR (SELECT count(*) FROM public.screening_verdicts) IS DISTINCT FROM v_verdicts THEN
      RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: a claim wrote a job or a verdict of an ad';
    END IF;

    RAISE EXCEPTION 'stage2-b12-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b12-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b12f1-%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2, v_lang3))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_test_sets WHERE lang_code IN (v_lang, v_lang2, v_lang3))
     OR EXISTS (SELECT 1 FROM public.screening_test_runs WHERE lang_code IN (v_lang, v_lang2, v_lang3))
     OR to_regprocedure('pg_temp.s12_set(text,text,text,text,text[],uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b12 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261212220000') ON CONFLICT DO NOTHING;
