-- e2e-areas: admin-screening

-- Cursor stage 2 j1629, file 1 of 1 — A JOB OUT OF TRIES AT THE FIRST JUDGE GOES TO THE SECOND JUDGE (brief docs/governance/briefs/cursor-stage2-j1629.md,
-- item 1; INC-1629). A screening job whose first judge gave no usable answer within its tries (the dial tries.max) ended `failed` and nothing read it again
-- (the live queue), and a test item in the same case ended `undecided` (the test queue), so an ad could wait for a person with no judge having read it.
--   1. screening_spent_stage(text) → text: the ONE answer to "a job out of tries at this stage goes where": the stage first goes to second; every other
--      stage (and no stage) has no next stage and ends as it always did. A pure, immutable helper; born closed (the service role alone).
--   2. screening_claim(integer, text, uuid, uuid) and screening_test_claim(integer, text, uuid) are each redeclared WHOLE from their last declaration (live
--      md5 57deffbec78da29f66c34763497fd927 and 7e2a4045d6eecc97c8ae8188b1206f4a, checked before and, with the two named changes taken out, after): at the
--      branch where a job or item is out of tries they ask screening_spent_stage; a stage it names moves the job (the item) to that stage, queued, tries 0,
--      forced_second true, its last failure kept, its lease and claim token cleared — the next claim takes it, with every check a claim makes; any other stage
--      ends exactly as before (the live door `failed`, the test door `done` undecided and the run closed with its last item). A moved live job also
--      clears claimed_at, as every queued job does. No argument list, flag, comment or grant of a door changes (restated).
-- Not changed: the record doors (screening_record, screening_test_record read a second pass with no recorded first pass as they read any second pass: the
-- decision is screening_route_core's), screening_apply, screening_test_apply, screening_test_close, the dial, the worker. The proof shows each stage a job
-- or an item can be out of tries at, the live and the test queue end to end for the moved case, and both queues unchanged for every other stage.
-- Chained after the newest mark (20261215100300). Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. K4: the proof's
-- scratch codes (XZ, XTS and the language that begins with q) are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261215100300') THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: the previous file (mark 20261215100300) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_spent_stage(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: screening_spent_stage already exists';
  END IF;
  IF to_regprocedure('public.screening_dial(text,text)') IS NULL OR to_regprocedure('public.screening_test_close(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: a function the doors call is missing';
  END IF;
  IF to_regprocedure('public.screening_claim(integer,text,uuid,uuid)') IS NULL
     OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'screening_claim') IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: screening_claim is missing or is not one function';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '57deffbec78da29f66c34763497fd927' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: the live screening_claim is not the body this file replaces';
  END IF;
  IF to_regprocedure('public.screening_test_claim(integer,text,uuid)') IS NULL
     OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'screening_test_claim') IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: screening_test_claim is missing or is not one function';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_test_claim(integer,text,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '7e2a4045d6eecc97c8ae8188b1206f4a' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629: the live screening_test_claim is not the body this file replaces';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the shared answer
CREATE FUNCTION public.screening_spent_stage(p_stage text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT CASE p_stage WHEN 'first' THEN 'second' END
$function$;
COMMENT ON FUNCTION public.screening_spent_stage(text) IS
  'Cursor stage 2 j1629 (INC-1629): the stage a screening job or test item goes to when it is out of tries at the stage given — first goes to second; every other stage, and no stage, has none and ends as it always did. Both claim doors ask it; nothing else does. Service role only.';
REVOKE ALL ON FUNCTION public.screening_spent_stage(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_spent_stage(text) TO service_role;

-- ------------------------------------------------------------ 2. the live claim (whole)
CREATE OR REPLACE FUNCTION public.screening_claim(p_limit integer, p_rules_version text, p_job uuid DEFAULT NULL, p_item uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job      public.screening_jobs%ROWTYPE;
  v_out      jsonb := '[]'::jsonb;
  v_status   text;
  v_country  text;
  v_material jsonb;
  v_fp       text;
  v_stage    text;
  v_forced   boolean;
  v_rules    text;
  v_policies jsonb := '{}'::jsonb;
  v_words    jsonb := '{}'::jsonb;
  v_alive    boolean;
  v_ap_state text;
  v_ap_fp    text;
  v_sentence text;
  v_token    uuid;
  v_spent    text;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_rules_version IS NULL OR char_length(p_rules_version) NOT BETWEEN 1 AND 40 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  IF p_job IS NOT NULL AND p_item IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'aim');
  END IF;
  FOR v_job IN
    SELECT j.* FROM public.screening_jobs j
     WHERE ((j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now()))
       AND (p_job IS NULL OR j.id = p_job)
       AND (p_item IS NULL OR (j.item_kind = 'listing' AND j.item_id = p_item))
     ORDER BY j.run_after, j.created_at, j.id
     LIMIT p_limit
       FOR UPDATE SKIP LOCKED
  LOOP
    SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
    v_alive := FOUND;
    IF v_alive AND v_job.appeal_id IS NOT NULL THEN
      -- a first appeal's job lives while its appeal is open, the ad stands rejected and the content is the one the appealed verdict judged
      v_ap_state := NULL;
      v_ap_fp := NULL;
      v_sentence := NULL;
      SELECT a.state, av.fingerprint, a.sentence INTO v_ap_state, v_ap_fp, v_sentence
        FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id WHERE a.id = v_job.appeal_id;
      IF v_ap_state IS DISTINCT FROM 'open' THEN
        -- a person decided it meanwhile, or it left with its ad
        v_alive := false;
      ELSIF v_status IS DISTINCT FROM 'rejected'
            OR public.screening_fingerprint_of(public.screening_material(v_job.item_kind, v_job.item_id)) IS DISTINCT FROM v_ap_fp THEN
        -- the appeal is open but nothing is left to read: closed upheld with no answering verdict (DEC-564). Its row is taken first and never waited
        -- for (this claim holds the job's row; the order of every holder is the ad, the appeal, the job, INC-1521): an appeal row someone else holds
        -- leaves the job as it is for the next round
        PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE SKIP LOCKED;
        IF NOT FOUND THEN
          CONTINUE;
        END IF;
        PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
        v_alive := false;
      END IF;
    ELSIF v_alive THEN
      v_alive := v_status IS NOT DISTINCT FROM 'screening';
    END IF;
    IF NOT v_alive THEN
      -- the item is gone or no longer waits: nothing to judge
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    IF v_job.tries >= public.screening_dial('tries.max', v_country) THEN
      -- INC-1629: a job out of tries at the first judge goes to the second judge (screening_spent_stage names the stage; every other stage ends as before):
      -- queued at that stage with its tries at zero and the second judge forced, its last failure kept, its claim cleared; the next claim takes it
      v_spent := public.screening_spent_stage(v_job.stage);
      IF v_spent IS NOT NULL THEN
        UPDATE public.screening_jobs j
           SET state = 'queued', stage = v_spent, tries = 0, forced_second = true, claimed_at = NULL, lease_until = NULL, claim_token = NULL
         WHERE j.id = v_job.id;
      ELSE
        -- the staff list of the failure path: hidden work that will not be tried again by itself
        UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      END IF;
      CONTINUE;
    END IF;
    v_material := public.screening_material(v_job.item_kind, v_job.item_id);
    v_fp := public.screening_fingerprint_of(v_material);
    v_stage := v_job.stage;
    v_forced := v_job.forced_second;
    IF v_job.appeal_id IS NOT NULL THEN
      -- a live appeal job is read at stage appeal always: the appealed refusal is itself a standing decision, so none is reused
      v_stage := 'appeal';
    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN
      -- the content changed under a claimed job: judged again from the start
      v_stage := 'rules';
      v_forced := false;
    END IF;
    -- the rules as they stand now for the market of this item: the half of the code, then the policy version of that market
    v_rules := public.screening_rules_version(p_rules_version, v_country);
    IF v_job.appeal_id IS NULL AND EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                  -- DEC-601 (INC-1547): a person's decision stands until a severe rule of the market is made active after it; a verdict of
                  -- the same rules version is reused as before
                  AND (CASE WHEN v.pass = 'person'
                            THEN NOT EXISTS (SELECT 1 FROM public.screening_policy sp
                                              WHERE sp.active AND sp.kind = 'severe' AND sp.severe_since > v.created_at
                                                AND (sp.country_code IS NULL OR sp.country_code = v_country))
                            ELSE v.rules_version = v_rules END)) THEN
      v_stage := 'apply';
    END IF;
    -- INC-1542: the claim's own token, written in the statement that takes the lease and answered beside the job
    v_token := gen_random_uuid();
    UPDATE public.screening_jobs j
       SET state = 'claimed', tries = j.tries + 1, stage = v_stage, forced_second = v_forced, fingerprint = v_fp,
           claim_source = CASE WHEN p_item IS NOT NULL THEN 'start' ELSE 'run' END,
           claimed_at = now(), lease_until = now() + interval '120 seconds', heartbeat_at = now(), claim_token = v_token
     WHERE j.id = v_job.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'claim', v_token, 'kind', v_job.item_kind, 'item', v_job.item_id, 'stage', v_stage, 'fingerprint', v_fp, 'rules_version', v_rules,
      -- the street and the directions go to the rules check alone
      'material', CASE WHEN v_stage = 'rules' THEN v_material
                       -- the seller's sentence: a person's words, quoted material for the judge alone
                       WHEN v_stage = 'appeal' THEN jsonb_build_object('judge', v_material -> 'judge', 'appeal', jsonb_build_object('sentence', v_sentence))
                       ELSE jsonb_build_object('judge', v_material -> 'judge') END));
    -- the rulebook of that rules version, once: the active codes of the market that have a meaning, by code (no kind, no pass mark, no dial)
    IF NOT v_policies ? v_rules THEN
      v_policies := v_policies || jsonb_build_object(v_rules, public.screening_rulebook(v_country));
    END IF;
    -- the forcing words of that rules version, once: the active words of the market and of every market, each once, by byte order (no code, no kind)
    IF NOT v_words ? v_rules THEN
      v_words := v_words || jsonb_build_object(v_rules, public.screening_wordlist(v_country));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out, 'policies', v_policies, 'words', v_words);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_claim(integer, text, uuid, uuid) IS
  'Cursor lane C-1 (INC-1542, INC-1547): claims due screening jobs (FOR UPDATE SKIP LOCKED), one item only with p_item, a job that names an appeal by its own rule; writes the claim token and answers it as claim beside each job; reuses a person''s decision only until a severe rule is made active after it.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the test queue's claim (whole)
CREATE OR REPLACE FUNCTION public.screening_test_claim(p_limit integer, p_rules_version text, p_set uuid DEFAULT NULL)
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
  v_spent    text;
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
    -- an item out of tries at the first judge goes to the second judge (INC-1629; screening_spent_stage names the stage): queued at that stage with its
    -- tries at zero and the second judge forced, its last failure kept, its claim cleared; the next claim takes it. An item out of tries at any other stage
    -- ends as it stands (a decision it already holds is kept), and the run ends with its last item
    IF v_item.tries >= public.screening_dial('tries.max', v_run.country_code) THEN
      v_spent := public.screening_spent_stage(v_item.stage);
      IF v_spent IS NOT NULL THEN
        UPDATE public.screening_test_run_items i
           SET state = 'queued', stage = v_spent, tries = 0, forced_second = true, lease_until = NULL, claim_token = NULL, heartbeat_at = now()
         WHERE i.id = v_item.id;
      ELSE
        UPDATE public.screening_test_run_items i
           SET state = 'done', decision = coalesce(i.decision, 'undecided'), lease_until = NULL, claim_token = NULL, heartbeat_at = now()
         WHERE i.id = v_item.id;
        PERFORM public.screening_test_close(v_run.id);
      END IF;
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

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'be6c956c686b60e528a06a658c16841e' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 post: the live screening_claim is not the body this file declares';
  END IF;
  v_src := replace(v_src, '  v_spent    text;' || chr(10) || '', '');
  v_src := replace(v_src, '    IF v_job.tries >= public.screening_dial(''tries.max'', v_country) THEN' || chr(10) || '      -- INC-1629: a job out of tries at the first judge goes to the second judge (screening_spent_stage names the stage; every other stage ends as before):' || chr(10) || '      -- queued at that stage with its tries at zero and the second judge forced, its last failure kept, its claim cleared; the next claim takes it' || chr(10) || '      v_spent := public.screening_spent_stage(v_job.stage);' || chr(10) || '      IF v_spent IS NOT NULL THEN' || chr(10) || '        UPDATE public.screening_jobs j' || chr(10) || '           SET state = ''queued'', stage = v_spent, tries = 0, forced_second = true, claimed_at = NULL, lease_until = NULL, claim_token = NULL' || chr(10) || '         WHERE j.id = v_job.id;' || chr(10) || '      ELSE' || chr(10) || '        -- the staff list of the failure path: hidden work that will not be tried again by itself' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''failed'', outcome = ''failed'', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;' || chr(10) || '      END IF;' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;', '    IF v_job.tries >= public.screening_dial(''tries.max'', v_country) THEN' || chr(10) || '      -- the staff list of the failure path: hidden work that will not be tried again by itself' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''failed'', outcome = ''failed'', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;');
  IF md5(v_src) IS DISTINCT FROM '57deffbec78da29f66c34763497fd927' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 post: screening_claim differs from the body that was live by more than the named lines';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_test_claim(integer,text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '006ca3436976dbd959c6203a4c72112e' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 post: the live screening_test_claim is not the body this file declares';
  END IF;
  v_src := replace(v_src, '  v_spent    text;' || chr(10) || '', '');
  v_src := replace(v_src, '    -- an item out of tries at the first judge goes to the second judge (INC-1629; screening_spent_stage names the stage): queued at that stage with its' || chr(10) || '    -- tries at zero and the second judge forced, its last failure kept, its claim cleared; the next claim takes it. An item out of tries at any other stage' || chr(10) || '    -- ends as it stands (a decision it already holds is kept), and the run ends with its last item' || chr(10) || '    IF v_item.tries >= public.screening_dial(''tries.max'', v_run.country_code) THEN' || chr(10) || '      v_spent := public.screening_spent_stage(v_item.stage);' || chr(10) || '      IF v_spent IS NOT NULL THEN' || chr(10) || '        UPDATE public.screening_test_run_items i' || chr(10) || '           SET state = ''queued'', stage = v_spent, tries = 0, forced_second = true, lease_until = NULL, claim_token = NULL, heartbeat_at = now()' || chr(10) || '         WHERE i.id = v_item.id;' || chr(10) || '      ELSE' || chr(10) || '        UPDATE public.screening_test_run_items i' || chr(10) || '           SET state = ''done'', decision = coalesce(i.decision, ''undecided''), lease_until = NULL, claim_token = NULL, heartbeat_at = now()' || chr(10) || '         WHERE i.id = v_item.id;' || chr(10) || '        PERFORM public.screening_test_close(v_run.id);' || chr(10) || '      END IF;' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;', '    -- an item out of tries ends as it stands (a decision it already holds is kept), and the run ends with its last item' || chr(10) || '    IF v_item.tries >= public.screening_dial(''tries.max'', v_run.country_code) THEN' || chr(10) || '      UPDATE public.screening_test_run_items i' || chr(10) || '         SET state = ''done'', decision = coalesce(i.decision, ''undecided''), lease_until = NULL, claim_token = NULL, heartbeat_at = now()' || chr(10) || '       WHERE i.id = v_item.id;' || chr(10) || '      PERFORM public.screening_test_close(v_run.id);' || chr(10) || '      CONTINUE;' || chr(10) || '    END IF;');
  IF md5(v_src) IS DISTINCT FROM '7e2a4045d6eecc97c8ae8188b1206f4a' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 post: screening_test_claim differs from the body that was live by more than the named lines';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (o) the objects: the shared function (one function, immutable, closed to the browser roles and open to the service role alone, its body the one
--       declared); both doors (one function each, the argument lists, defaults, flags, grants and comments as before, their bodies the ones declared) and
--       no other function of public asks the shared one.
--   (s) every stage a job or an item can be out of tries at: the stage lists the two tables allow are the ones enumerated here, and the shared answer is
--       the next stage for first alone, none for rules, second, appeal and apply, none for no stage and for a word that is no stage.
--   (a) live: a job spent at first is, at the next claim, at stage second with its tries at zero, the second judge forced, its last failure kept, no lease
--       and no claim, queued and not failed; the claim after that takes it at second; a second-judge answer recorded for it (no first pass was ever
--       recorded) is decided by the shared routing core as a second pass, and applied as any other.
--   (b) live: the same job spent again at second ends failed as before, and nothing reads it a third time.
--   (c) live: a job spent at rules and an appeal job (at appeal) end failed as before — every other stage a job can be out of tries at; a spent job of
--       the stage apply ends as it ends today.
--   (d) test: an item spent at first is claimed at second; its recorded second pass gives it a decision, and the run's close counts it by that decision.
--   (e) test: an item spent at second, at rules or at apply ends undecided as before, and the run stays open for the item that moved.
DO $proof$
DECLARE
  v_hex      text := replace(gen_random_uuid()::text, '-', '');
  v_tag      text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception); the language begins with q
  v_code     character(2) := 'XZ';
  v_cur      character(3) := 'XTS';
  v_lang     text := public.language_code('base');
  v_slang    text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_user     uuid := gen_random_uuid();
  v_r0       text;
  v_anc      uuid;
  v_region   uuid;
  v_city     uuid;
  v_cat      uuid;
  v_msg      text;
  v_fn       text;
  v_i        integer;
  v_max      integer;
  v_stages   text[] := ARRAY['rules', 'first', 'second', 'appeal', 'apply'];
  v_nexts    text[] := ARRAY[NULL, 'second', NULL, NULL, NULL];
  v_stage    text;
  v_next     text;
  v_ad       uuid;
  v_vr       uuid;
  v_ap       uuid;
  v_job      uuid;
  v_claim    jsonb;
  v_answer   jsonb;
  v_tok      uuid;
  v_fp       text;
  v_row      public.screening_jobs%ROWTYPE;
  v_snap     text;
  v_snap2    text;
  v_lo       numeric;
  v_hi       numeric;
  v_flo      numeric;
  v_fhi      numeric;
  v_sealed   boolean;
  v_set      uuid;
  v_run      uuid;
  v_a        jsonb;
  v_item     uuid[];
  v_irow     public.screening_test_run_items%ROWTYPE;
  v_counts   jsonb;
BEGIN
  -- (o) the shared function
  v_fn := 'public.screening_spent_stage(text)';
  IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = 'screening_spent_stage') IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): screening_spent_stage is not one function';
  END IF;
  IF NOT (SELECT p.provolatile = 'i' AND NOT p.prosecdef AND p.proconfig::text = '{search_path=public}' AND p.prorettype = 'text'::regtype
            FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the flags or grants of the shared function differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM '7bcc797bd0a92ce22092d98652cc888a' THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the body of the shared function is not the one this file declares';
  END IF;
  -- (o) the two doors
  FOR v_i IN 1..2 LOOP
    v_fn := (ARRAY['public.screening_claim(integer,text,uuid,uuid)', 'public.screening_test_claim(integer,text,uuid)'])[v_i];
    IF (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname = (ARRAY['screening_claim', 'screening_test_claim'])[v_i]) IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): % is not one function', v_fn;
    END IF;
    IF (SELECT pg_get_function_identity_arguments(p.oid) || ' | ' || p.pronargdefaults::text || ' | ' || coalesce(pg_get_expr(p.proargdefaults, 0), 'none')
          FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       IS DISTINCT FROM (ARRAY['p_limit integer, p_rules_version text, p_job uuid, p_item uuid | 2 | NULL::uuid, NULL::uuid',
                               'p_limit integer, p_rules_version text, p_set uuid | 1 | NULL::uuid'])[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the argument list or the defaults of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND p.prorettype = 'jsonb'::regtype
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the flags or grants of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM (ARRAY['be6c956c686b60e528a06a658c16841e', '006ca3436976dbd959c6203a4c72112e'])[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the body of % is not the one this file declares', v_fn;
    END IF;
    IF obj_description(v_fn::regprocedure, 'pg_proc') IS DISTINCT FROM (ARRAY['Cursor lane C-1 (INC-1542, INC-1547): claims due screening jobs (FOR UPDATE SKIP LOCKED), one item only with p_item, a job that names an appeal by its own rule; writes the claim token and answers it as claim beside each job; reuses a person''s decision only until a severe rule is made active after it.', 'Cursor stage 2 b12: the test queue''s claim — abandons the runs whose rules moved, closes a complete run, opens the runs that are due (only on sealed pass marks), then claims up to p_limit due items of running runs and answers them in the live claim''s shape with the market''s rulebook and word list; with p_set it does all of that for that set alone (an unknown set is badValue:set), without it for every set. Service role only.'])[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the comment of % differs', v_fn;
    END IF;
  END LOOP;
  -- the shared function is asked by the two doors and by no other function of public
  IF (SELECT array_agg(p.proname::text ORDER BY p.proname) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname = 'public' AND p.proname <> 'screening_spent_stage' AND position('screening_spent_stage' IN p.prosrc) > 0)
     IS DISTINCT FROM ARRAY['screening_claim', 'screening_test_claim'] THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (o): the functions that ask the shared one are not the two claim doors alone';
  END IF;

  -- (s) every stage a job or an item can be out of tries at
  IF (SELECT array_agg(x ORDER BY x) FROM (SELECT (regexp_matches(pg_get_constraintdef(c.oid), '''([a-z]+)''', 'g'))[1] AS x
                                              FROM pg_constraint c WHERE c.conrelid = 'public.screening_jobs'::regclass AND c.conname = 'screening_jobs_stage_check') q)
     IS DISTINCT FROM ARRAY['appeal', 'apply', 'first', 'rules', 'second'] THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (s): the stages a screening job may hold are not the five this proof enumerates';
  END IF;
  IF (SELECT array_agg(x ORDER BY x) FROM (SELECT (regexp_matches(pg_get_constraintdef(c.oid), '''([a-z]+)''', 'g'))[1] AS x
                                              FROM pg_constraint c WHERE c.conrelid = 'public.screening_test_run_items'::regclass AND c.conname = 'screening_test_run_items_stage_check') q)
     IS DISTINCT FROM ARRAY['apply', 'first', 'rules', 'second'] THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (s): the stages a test item may hold are not the four this proof enumerates';
  END IF;
  FOR v_i IN 1..array_length(v_stages, 1) LOOP
    IF public.screening_spent_stage(v_stages[v_i]) IS DISTINCT FROM v_nexts[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (s): the stage after % is % and not %', v_stages[v_i], public.screening_spent_stage(v_stages[v_i]), v_nexts[v_i];
    END IF;
  END LOOP;
  IF public.screening_spent_stage(NULL) IS NOT NULL OR public.screening_spent_stage('') IS NOT NULL OR public.screening_spent_stage('zz') IS NOT NULL
     OR public.screening_spent_stage('FIRST') IS NOT NULL OR public.screening_spent_stage('first ') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof (s): a word that is no stage has a next stage';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2j1629-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_slang) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public) VALUES (v_slang, v_tag, v_tag, false, false);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-j1629 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_user, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_user, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);

    -- the pass marks: the site rows parked (sealed, wide limits) inside this block when they are unsealed, the scratch market's own rows sealed below
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-j1629 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    SELECT d.floor, d.ceiling, d.sealed INTO v_flo, v_fhi, v_sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-j1629 proof: the site''s first.pass_mark.new row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.3, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_flo := 0;
      v_fhi := 1;
    END IF;
    IF v_hi <= v_lo OR v_fhi <= v_flo THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof: a pass mark''s limits are one point, so no risk can sit on each side of a mark';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES
      ('second.pass_mark', v_code, (v_lo + v_hi) / 2, v_lo, v_hi, true), ('first.pass_mark.new', v_code, (v_flo + v_fhi) / 2, v_flo, v_fhi, true);
    -- the switch of the scratch market held off, whatever the backend holds: an apply of a scratch ad is a shadow and moves no ad
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    IF NOT public.screening_test_marks_sealed(v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof: the scratch market''s marks were not read as sealed';
    END IF;
    -- the tries dial parked (DEC-350): a scratch row of the market equal to the site's row, value and limits, so the proof judges its own row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, d.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d WHERE d.dial = 'tries.max' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-j1629 proof: the site''s tries.max row is missing'; END IF;
    -- the tries the market allows: the dial as the doors read it (one to five)
    v_max := public.screening_dial('tries.max', v_code)::integer;
    IF v_max IS NULL OR v_max < 1 THEN RAISE EXCEPTION 'cursor-stage2-j1629 proof: the tries dial reads %', v_max; END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- a scratch ad of the status asked (a rejected one for an appeal); entering screening makes its job
    CREATE FUNCTION pg_temp.j_ad(p_seller uuid, p_cat uuid, p_city uuid, p_title text, p_status text, p_country text, p_cur text) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, p_seller, p_cat, p_city, p_title || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'), 'scratch description', p_country, p_status, 'fixed', 100, p_cur);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, p_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.j_ad(uuid, uuid, uuid, text, text, text, text) FROM PUBLIC;
    -- a refusing second verdict of a scratch ad, and its open appeal
    CREATE FUNCTION pg_temp.j_verdict(p_ad uuid) RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, 'second', public.screening_fingerprint('listing', p_ad), 0.123, 'refuse', 'scratch-model', 'scratch-rules', now() - interval '1 hour')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.j_verdict(uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.j_appeal(p_ad uuid, p_verdict uuid, p_country text) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), p_country, 'scratch sentence of the ad', 1, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.j_appeal(uuid, uuid, text) FROM PUBLIC;
    -- the ad's own job (made when it entered screening) closed, and a queued job of the ad at the stage asked, with its tries given, due now
    CREATE FUNCTION pg_temp.j_job(p_ad uuid, p_stage text, p_appeal uuid, p_tries integer) RETURNS uuid LANGUAGE plpgsql AS $jj$
    DECLARE v_id uuid;
    BEGIN
      UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE item_id = p_ad AND state IN ('queued', 'claimed');
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, tries, run_after, last_failure)
      VALUES ('listing', p_ad, p_ad, 'queued', p_stage, p_appeal, p_tries, now() - interval '1 minute', 'unusableAnswer')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $jj$;
    REVOKE ALL ON FUNCTION pg_temp.j_job(uuid, text, uuid, integer) FROM PUBLIC;
    -- one claim of the job (aimed) at the stage given and one failed record of that pass: a try spent through the doors
    CREATE FUNCTION pg_temp.j_fail(p_job uuid, p_stage text, p_reason text) RETURNS void LANGUAGE plpgsql AS $fail$
    DECLARE v_claim jsonb; v_answer jsonb;
    BEGIN
      UPDATE public.screening_jobs SET run_after = now() - interval '1 minute' WHERE id = p_job AND state = 'queued';
      v_claim := public.screening_claim(1, 'scratch-code', p_job);
      IF jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 1 OR (v_claim -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM p_stage THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof: the job was not claimed at stage %: %', p_stage, v_claim;
      END IF;
      v_answer := public.screening_record(p_job, v_claim -> 'jobs' -> 0 ->> 'fingerprint', p_stage, jsonb_build_object('failed', p_reason),
                                          (v_claim -> 'jobs' -> 0 ->> 'claim')::uuid);
      IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'next' IS DISTINCT FROM 'retry' THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof: a failed % pass answered %', p_stage, v_answer;
      END IF;
    END
    $fail$;
    REVOKE ALL ON FUNCTION pg_temp.j_fail(uuid, text, text) FROM PUBLIC;
    -- the tries of a new job spent at the first judge, through the doors: the first claim reads the rules (and the first judge fails in that claim),
    -- every later claim is the first judge's own, p_max claims in all
    CREATE FUNCTION pg_temp.j_spend_first(p_job uuid, p_max integer) RETURNS void LANGUAGE plpgsql AS $sp$
    DECLARE v_claim jsonb; v_answer jsonb; v_tok uuid; v_fp text; v_k integer;
    BEGIN
      v_claim := public.screening_claim(1, 'scratch-code', p_job);
      IF jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 1 OR (v_claim -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof: the new job was not claimed at stage rules: %', v_claim;
      END IF;
      v_tok := (v_claim -> 'jobs' -> 0 ->> 'claim')::uuid;
      v_fp := v_claim -> 'jobs' -> 0 ->> 'fingerprint';
      v_answer := public.screening_record(p_job, v_fp, 'rules', jsonb_build_object('rules_version', 'e2e-rules'), v_tok);
      IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'next' IS DISTINCT FROM 'first' THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof: the rules pass answered %', v_answer;
      END IF;
      v_answer := public.screening_record(p_job, v_fp, 'first', jsonb_build_object('failed', 'unusableAnswer'), v_tok);
      IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'next' IS DISTINCT FROM 'retry' THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof: a failed first pass answered %', v_answer;
      END IF;
      FOR v_k IN 2..p_max LOOP
        PERFORM pg_temp.j_fail(p_job, 'first', 'unusableAnswer');
      END LOOP;
    END
    $sp$;
    REVOKE ALL ON FUNCTION pg_temp.j_spend_first(uuid, integer) FROM PUBLIC;
    -- the answer of a second pass: no code, the risk given
    CREATE FUNCTION pg_temp.j_ans(p_rules text, p_risk numeric) RETURNS jsonb LANGUAGE sql AS $a2$
      SELECT jsonb_build_object('rules_version', p_rules, 'codes', '[]'::jsonb, 'risk', p_risk)
    $a2$;
    REVOKE ALL ON FUNCTION pg_temp.j_ans(text, numeric) FROM PUBLIC;
    -- a set of the kind and state asked, with one harmless scratch item for each expected outcome given, in order
    CREATE FUNCTION pg_temp.j_set(p_lang text, p_country text, p_cur text, p_expected text[], p_user uuid) RETURNS uuid LANGUAGE plpgsql AS $set$
    DECLARE v_id uuid; v_k integer;
    BEGIN
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, 'test', p_user, 'active', now(), NULL, array_length(p_expected, 1))
      RETURNING id INTO v_id;
      FOR v_k IN 1..array_length(p_expected, 1) LOOP
        INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
        VALUES (v_id, v_k, jsonb_build_object('judge', jsonb_build_object(
          'answers', '{}'::jsonb, 'category', jsonb_build_array('scratch category'), 'description', 'scratch description', 'photos', '[]'::jsonb,
          'place', NULL, 'title', 'scratch title ' || v_k::text,
          'price', jsonb_build_object('mode', 'fixed', 'amount', 100, 'currency', p_cur, 'period', NULL, 'unit', NULL, 'unit_text', NULL))),
          p_expected[v_k], 'scratch_family');
      END LOOP;
      RETURN v_id;
    END
    $set$;
    REVOKE ALL ON FUNCTION pg_temp.j_set(text, text, text, text[], uuid) FROM PUBLIC;
    -- the id of a set's running run (NULL when it has none)
    CREATE FUNCTION pg_temp.j_running(p_set uuid) RETURNS uuid LANGUAGE sql AS $running$
      SELECT r.id FROM public.screening_test_runs r WHERE r.set_id = p_set AND r.state = 'running' ORDER BY r.started_at DESC, r.id DESC LIMIT 1
    $running$;
    REVOKE ALL ON FUNCTION pg_temp.j_running(uuid) FROM PUBLIC;

    -- (a) live: spent at first, moved to second, claimable, not failed, decided by the second judge's answer
    v_ad := pg_temp.j_ad(v_user, v_cat, v_city, v_tag || ' moved', 'screening', v_code, v_cur);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad AND j.state IN ('queued', 'claimed');
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the scratch ad holds no job'; END IF;
    PERFORM pg_temp.j_spend_first(v_job, v_max);
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF (v_row.state, v_row.stage, v_row.tries::integer, v_row.last_failure) IS DISTINCT FROM ('queued', 'first', v_max, 'unusableAnswer') THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the job is not spent at the first judge as the fixture needs: %', to_jsonb(v_row);
    END IF;
    UPDATE public.screening_jobs SET run_after = now() - interval '1 minute' WHERE id = v_job;
    v_claim := public.screening_claim(1, 'scratch-code', v_job);
    IF v_claim ->> 'ok' IS DISTINCT FROM 'true' OR jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the claim that finds the job out of tries answered %', v_claim;
    END IF;
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF (v_row.state, v_row.outcome IS NULL, v_row.stage, v_row.tries::integer, v_row.forced_second, v_row.last_failure,
        v_row.lease_until IS NULL, v_row.claim_token IS NULL, v_row.claimed_at IS NULL, v_row.run_after <= now())
       IS DISTINCT FROM ('queued', true, 'second', 0, true, 'unusableAnswer', true, true, true, true) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): a job spent at the first judge is not queued at the second (state %, outcome %, stage %, tries %): %',
                      v_row.state, v_row.outcome, v_row.stage, v_row.tries, to_jsonb(v_row);
    END IF;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass IN ('first', 'second')) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): a judge''s verdict exists for the moved job';
    END IF;
    -- the next claim takes it, at the second judge
    v_claim := public.screening_claim(1, 'scratch-code', v_job);
    IF jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 1 OR (v_claim -> 'jobs' -> 0 ->> 'job')::uuid IS DISTINCT FROM v_job
       OR (v_claim -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'second' OR NOT ((v_claim -> 'jobs' -> 0 -> 'material') ? 'judge') THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the next claim did not take the moved job at stage second: %', v_claim;
    END IF;
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF (v_row.state, v_row.stage, v_row.tries::integer, v_row.forced_second) IS DISTINCT FROM ('claimed', 'second', 1, true) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the moved job after its claim: %', to_jsonb(v_row);
    END IF;
    v_tok := (v_claim -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_claim -> 'jobs' -> 0 ->> 'fingerprint';
    -- a second-judge answer, with no first pass ever recorded: decided by the routing core as a second pass
    v_answer := public.screening_record(v_job, v_fp, 'second', pg_temp.j_ans('e2e-rules', v_lo), v_tok);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'next' IS DISTINCT FROM 'apply'
       OR v_answer ->> 'decision' IS DISTINCT FROM (public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_lo, false, v_code) ->> 'decision')
       OR v_answer ->> 'decision' IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the second pass of the moved job answered %', v_answer;
    END IF;
    IF (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass = 'second' AND v.decision = v_answer ->> 'decision') IS DISTINCT FROM 1
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass = 'first')
       OR (SELECT j.stage FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the second pass left no decision, a first verdict exists, or the job is not at stage apply';
    END IF;
    -- and applied as any other job
    v_answer := public.screening_apply(v_job, v_tok);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'message' IS NOT NULL OR v_answer ->> 'reason' IS DISTINCT FROM 'shadow' THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the apply of the moved job answered %', v_answer;
    END IF;
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF (v_row.state, v_row.outcome, v_row.lease_until IS NULL, v_row.claim_token IS NULL) IS DISTINCT FROM ('done', 'shadow', true, true) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (a): the applied job ended %', to_jsonb(v_row);
    END IF;

    -- (b) live: spent again at second, it ends failed as before
    v_ad := pg_temp.j_ad(v_user, v_cat, v_city, v_tag || ' twice', 'screening', v_code, v_cur);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad AND j.state IN ('queued', 'claimed');
    PERFORM pg_temp.j_spend_first(v_job, v_max);
    UPDATE public.screening_jobs SET run_after = now() - interval '1 minute' WHERE id = v_job;
    PERFORM public.screening_claim(1, 'scratch-code', v_job);
    FOR v_i IN 1..v_max LOOP
      PERFORM pg_temp.j_fail(v_job, 'second', 'timeout');
    END LOOP;
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF (v_row.state, v_row.stage, v_row.tries::integer, v_row.last_failure) IS DISTINCT FROM ('queued', 'second', v_max, 'timeout') THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (b): the job is not spent at the second judge as the fixture needs: %', to_jsonb(v_row);
    END IF;
    UPDATE public.screening_jobs SET run_after = now() - interval '1 minute' WHERE id = v_job;
    v_claim := public.screening_claim(1, 'scratch-code', v_job);
    IF v_claim ->> 'ok' IS DISTINCT FROM 'true' OR jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (b): the claim that finds the job out of tries again answered %', v_claim;
    END IF;
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF (v_row.state, v_row.outcome, v_row.stage, v_row.tries::integer, v_row.last_failure, v_row.lease_until IS NULL, v_row.claim_token IS NULL)
       IS DISTINCT FROM ('failed', 'failed', 'second', v_max, 'timeout', true, true) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (b): a job spent at the second judge did not end failed as before: %', to_jsonb(v_row);
    END IF;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass IN ('first', 'second')) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (b): a judge''s verdict exists for the failed job';
    END IF;
    v_snap := md5(to_jsonb(v_row)::text);
    PERFORM public.screening_claim(1, 'scratch-code', v_job);
    SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
    IF md5(to_jsonb(v_row)::text) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (b): a claim moved a job that had ended failed';
    END IF;

    -- (c) live: a job out of tries at each other stage ends failed as before; the one at first is the moved case again (the five stages, all enumerated)
    FOR v_i IN 1..array_length(v_stages, 1) LOOP
      v_stage := v_stages[v_i];
      v_next := v_nexts[v_i];
      IF v_stage = 'appeal' THEN
        v_ad := pg_temp.j_ad(v_user, v_cat, v_city, v_tag || ' ' || v_stage, 'rejected', v_code, v_cur);
        v_vr := pg_temp.j_verdict(v_ad);
        v_ap := pg_temp.j_appeal(v_ad, v_vr, v_code);
        v_job := pg_temp.j_job(v_ad, v_stage, v_ap, v_max);
      ELSE
        v_ad := pg_temp.j_ad(v_user, v_cat, v_city, v_tag || ' ' || v_stage, 'screening', v_code, v_cur);
        v_job := pg_temp.j_job(v_ad, v_stage, NULL, v_max);
      END IF;
      v_claim := public.screening_claim(1, 'scratch-code', v_job);
      IF v_claim ->> 'ok' IS DISTINCT FROM 'true' OR jsonb_array_length(v_claim -> 'jobs') IS DISTINCT FROM 0 THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof (c): the claim of a job out of tries at % answered %', v_stage, v_claim;
      END IF;
      SELECT * INTO v_row FROM public.screening_jobs j WHERE j.id = v_job;
      IF v_next IS NULL THEN
        IF (v_row.state, v_row.outcome, v_row.stage, v_row.tries::integer, v_row.forced_second, v_row.last_failure, v_row.lease_until IS NULL, v_row.claim_token IS NULL)
           IS DISTINCT FROM ('failed', 'failed', v_stage, v_max, false, 'unusableAnswer', true, true) THEN
          RAISE EXCEPTION 'cursor-stage2-j1629 proof (c): a job out of tries at % did not end failed as before: %', v_stage, to_jsonb(v_row);
        END IF;
      ELSIF (v_row.state, v_row.outcome IS NULL, v_row.stage, v_row.tries::integer, v_row.forced_second, v_row.last_failure, v_row.lease_until IS NULL, v_row.claim_token IS NULL)
            IS DISTINCT FROM ('queued', true, v_next, 0, true, 'unusableAnswer', true, true) THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof (c): a job out of tries at % is not queued at % with its tries at zero: %', v_stage, v_next, to_jsonb(v_row);
      END IF;
    END LOOP;

    -- (d) test: an item spent at first is claimed at second, decided by its recorded second pass, counted by that decision at the run's close;
    -- (e) test: an item spent at second, at rules or at apply ends undecided as before. One set, four items, one for each stage an item can hold.
    v_set := pg_temp.j_set(v_slang, v_code, v_cur, ARRAY['pass', 'refuse', 'hold', 'pass'], v_user);
    v_a := public.screening_test_claim(20, 'scratch-code', v_set);
    v_run := pg_temp.j_running(v_set);
    IF v_a ->> 'ok' IS DISTINCT FROM 'true' OR v_run IS NULL OR jsonb_array_length(v_a -> 'jobs') IS DISTINCT FROM 4 THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the scratch run did not open with its four items claimed: %', v_a;
    END IF;
    SELECT array_agg(i.id ORDER BY i.n) INTO v_item FROM public.screening_test_run_items i WHERE i.run_id = v_run;
    -- each item out of tries, at the stage of its place: 1 first, 2 second, 3 rules, 4 apply, due now, no claim
    UPDATE public.screening_test_run_items i
       SET state = 'queued', stage = (ARRAY['first', 'second', 'rules', 'apply'])[i.n], tries = v_max, forced_second = false, last_failure = 'unusableAnswer',
           run_after = now() - interval '1 minute', lease_until = NULL, claim_token = NULL
     WHERE i.run_id = v_run;
    v_a := public.screening_test_claim(20, 'scratch-code', v_set);
    IF v_a ->> 'ok' IS DISTINCT FROM 'true' OR jsonb_array_length(v_a -> 'jobs') IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the claim that finds the items out of tries answered %', v_a;
    END IF;
    -- (d) the item at first is queued at second with its tries at zero, the second judge forced, its failure kept, no decision and no claim
    SELECT * INTO v_irow FROM public.screening_test_run_items i WHERE i.id = v_item[1];
    IF (v_irow.state, v_irow.stage, v_irow.tries::integer, v_irow.forced_second, v_irow.last_failure, v_irow.decision IS NULL, v_irow.lease_until IS NULL, v_irow.claim_token IS NULL)
       IS DISTINCT FROM ('queued', 'second', 0, true, 'unusableAnswer', true, true, true) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): a test item spent at first is not queued at second (state %, stage %, tries %, decision %): %',
                      v_irow.state, v_irow.stage, v_irow.tries, v_irow.decision, to_jsonb(v_irow);
    END IF;
    -- (e) the others end as they stand, undecided, their stage and tries kept
    FOR v_i IN 2..4 LOOP
      SELECT * INTO v_irow FROM public.screening_test_run_items i WHERE i.id = v_item[v_i];
      IF (v_irow.state, v_irow.decision, v_irow.stage, v_irow.tries::integer, v_irow.lease_until IS NULL, v_irow.claim_token IS NULL)
         IS DISTINCT FROM ('done', 'undecided', (ARRAY['first', 'second', 'rules', 'apply'])[v_i], v_max, true, true) THEN
        RAISE EXCEPTION 'cursor-stage2-j1629 proof (e): the test item % did not end undecided as before: %', v_i, to_jsonb(v_irow);
      END IF;
    END LOOP;
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_run) IS DISTINCT FROM 'running' THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (e): the run ended while an item still waited for the second judge';
    END IF;
    -- the next claim takes the moved item at second
    v_a := public.screening_test_claim(20, 'scratch-code', v_set);
    IF jsonb_array_length(v_a -> 'jobs') IS DISTINCT FROM 1 OR (v_a -> 'jobs' -> 0 ->> 'job')::uuid IS DISTINCT FROM v_item[1]
       OR (v_a -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the next claim did not take the moved item at stage second: %', v_a;
    END IF;
    SELECT * INTO v_irow FROM public.screening_test_run_items i WHERE i.id = v_item[1];
    IF (v_irow.state, v_irow.stage, v_irow.tries::integer) IS DISTINCT FROM ('claimed', 'second', 1) THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the moved item after its claim: %', to_jsonb(v_irow);
    END IF;
    v_tok := (v_a -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_a -> 'jobs' -> 0 ->> 'fingerprint';
    v_answer := public.screening_test_record(v_item[1], v_fp, 'second', pg_temp.j_ans(v_a -> 'jobs' -> 0 ->> 'rules_version', v_lo), v_tok);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'next' IS DISTINCT FROM 'apply'
       OR v_answer ->> 'decision' IS DISTINCT FROM (public.screening_route_core('second', '[]'::jsonb, '[]'::jsonb, v_lo, false, v_code) ->> 'decision')
       OR v_answer ->> 'decision' IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the second pass of the moved item answered %', v_answer;
    END IF;
    SELECT * INTO v_irow FROM public.screening_test_run_items i WHERE i.id = v_item[1];
    IF v_irow.decision IS DISTINCT FROM v_answer ->> 'decision' OR v_irow.decided_at IS NULL OR v_irow.stage IS DISTINCT FROM 'apply'
       OR jsonb_array_length(v_irow.passes) IS DISTINCT FROM 1 OR (v_irow.passes -> 0 ->> 'pass') IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the recorded second pass left the item as %', to_jsonb(v_irow);
    END IF;
    v_answer := public.screening_test_apply(v_item[1], v_tok);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'message' IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the apply of the moved item answered %', v_answer;
    END IF;
    -- that was the last item: the run closed, and its counts hold the moved item by its decision (expected pass, ended pass), the three others undecided
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_run) NOT IN ('passed', 'failed') THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the run did not close with its last item';
    END IF;
    SELECT r.counts INTO v_counts FROM public.screening_test_runs r WHERE r.id = v_run;
    IF (v_counts -> 'expected' -> 'pass' ->> 'pass', v_counts ->> 'undecided', v_counts ->> 'second_calls', v_counts ->> 'first_calls', v_counts ->> 'total')
       IS DISTINCT FROM ('1', '3', '1', '0', '4') THEN
      RAISE EXCEPTION 'cursor-stage2-j1629 proof (d): the run''s counts do not hold the moved item by its decision: %', v_counts;
    END IF;

    RAISE EXCEPTION 'stage2-j1629-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-j1629-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2j1629-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_slang)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_user OR email LIKE 'e2e-mig-s2j1629-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE title LIKE 'e2e-mig-s2j1629-%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_test_sets WHERE lang_code = v_slang)
     OR EXISTS (SELECT 1 FROM public.screening_test_runs WHERE lang_code = v_slang)
     OR EXISTS (SELECT 1 FROM public.listing_packages WHERE name_en LIKE 'e2e-mig-s2j1629-%')
     OR to_regprocedure('pg_temp.j_set(text,text,text,text[],uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-j1629 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261216100000') ON CONFLICT DO NOTHING;
