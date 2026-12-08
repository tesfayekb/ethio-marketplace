-- Cursor stage 2, pull request B, part 2 (second half, second task), file 2 of 4 — THE APPLY'S ONE LOCK ORDER (brief
-- docs/governance/briefs/cursor-stage2-b4.md, Part B, INC-1521).
--   screening_apply(uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the live body (md5
--   e954aa5acd6558ee42cb9234a7f2365b; the redeclared body's is 0ce8488601ba014c78128b2727028222, checked in the proof) but for the order of its first locks:
--   1. the job's row is read with no lock (its item and its appeal are what the locks need), then the ad's row is taken FOR UPDATE, then the appeal's
--      row FOR UPDATE when the job names one, then the job's row FOR UPDATE, and the job is read again under its lock: a job that changed meanwhile
--      is judged by the two checks that follow (claimed, at stage apply) exactly as the live body judges it. The ad's own job, which read its ad
--      with no lock, takes the ad's row first too: its move (transition_listing_core) writes the ad, whose triggers reach the appeal and the job.
--      A seller's edit takes the ad, then (by the triggers) the appeal, then the job: against an apply that took the job first this was a circle on
--      one ad, which Postgres breaks by aborting one transaction, and the seller's edit could be the one aborted.
--   2. the ad's status read after the locks is one plain read for both kinds of job (its FOR UPDATE moved to the first lock, above).
--   The order every holder takes is the ad, then the appeal, then the job (scripts/conformance/migration-guards.ts, the rule lock-order).
-- Chained after the claim's file of this task; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback: every case of
-- the first task's proof of the apply (file 5 of cursor-stage2-b3: (a) the object, (b) the ad's own job, (c) a first appeal's job, (d) a job not at
-- stage apply and one not claimed) holds on this body, and (e) reads the lock statements in order from the live definition. A wait between two
-- sessions cannot be shown inside one proof block: the order itself is held by the rule lock-order on every push. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208050000') THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 2: the previous mark 20261208050000 must be applied first';
  END IF;
  IF to_regprocedure('public.screening_apply(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 2: the apply is missing';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid)'::regprocedure)
     IS DISTINCT FROM 'e954aa5acd6558ee42cb9234a7f2365b' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 2: the live screening_apply body is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_apply(p_job uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job     public.screening_jobs%ROWTYPE;
  v_status  text;
  v_country text;
  v_fp      text;
  v_verdict public.screening_verdicts%ROWTYPE;
  v_target  text;
  v_ap      public.screening_appeals%ROWTYPE;
  v_reason  text;
BEGIN
  -- the job's item and appeal, read with no lock: the rows are then taken in the one order every holder takes, the ad's, the appeal's, the job's
  -- (DEC-566, INC-1521), and the job is read again under its own lock
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;
  IF v_job.appeal_id IS NOT NULL THEN
    PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE;
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed' THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF v_job.stage <> 'apply' THEN
    PERFORM public.door_refuse('badValue', 'stage');
  END IF;
  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
  -- an ad waits in review, the ad of an appeal stands refused
  IF NOT FOUND OR v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN 'screening' ELSE 'rejected' END) THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_job.appeal_id IS NOT NULL THEN
    -- the appeal must still be open: a person may have decided it meanwhile (the job then closes with no move)
    SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
    IF NOT FOUND OR v_ap.state <> 'open' THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
  END IF;
  v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
  IF v_fp IS DISTINCT FROM v_job.fingerprint AND v_job.appeal_id IS NOT NULL THEN
    -- the content of a refused ad changed under its appeal: nothing is left to read (DEC-564)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
    -- the content changed after it was judged: judged again from the start
    UPDATE public.screening_jobs j
       SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
           claimed_at = NULL, lease_until = NULL, heartbeat_at = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  SELECT * INTO v_verdict FROM public.screening_verdicts v
   WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('noVerdict', 'apply');
  END IF;
  IF v_job.appeal_id IS NOT NULL AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
    -- the newest decision for this content is not this appeal's read (a person decided since): no move, the appeal stays as it is
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF public.screening_dial('auto_decide.' || v_job.item_kind, v_country) = 0 THEN
    -- the switch is off for this market: staff decide as today; the verdict stays on record
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow', lease_until = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow');
  END IF;
  v_target := public.screening_decision_status(v_verdict.decision);
  IF v_job.appeal_id IS NOT NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    -- the refusal stands, or a severe code was found: the appeal is closed upheld with this verdict, before the ad moves (a pass is closed
    -- overturned by the state law's own move)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', v_verdict.id);
  END IF;
  -- a refusal on appeal moves nothing: the ad stays refused
  IF v_job.appeal_id IS NULL OR v_verdict.decision <> 'refuse' THEN
    PERFORM public.transition_listing_core(v_job.item_id, v_target);
  END IF;
  IF v_verdict.decision = 'hold' THEN
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) || jsonb_build_object('severe', true, 'verdict_id', v_verdict.id)
     WHERE l.id = v_job.item_id;
  END IF;
  PERFORM public.log_audit('screening.apply', 'listings', v_job.item_id::text,
                           jsonb_build_object('decision', v_verdict.decision, 'status', v_target, 'verdict', v_verdict.id, 'job', p_job)
                           || CASE WHEN v_job.appeal_id IS NOT NULL THEN jsonb_build_object('appeal', v_job.appeal_id) ELSE '{}'::jsonb END);
  -- the list a person reads afterwards, by the spec's rule, after the move and before this job's own row closes (its counts exclude this job)
  v_reason := public.screening_reading_reason(v_verdict.id);
  IF v_reason IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict.id, v_reason) ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL
   WHERE j.id = p_job;
  RETURN jsonb_build_object('ok', true, 'applied', true, 'status', v_target);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_apply', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_apply(uuid) IS
  'Cursor stage 2 A1 and B3: applies the decision for a claimed job at stage apply through the state law (an appeal job by its own branches), records the applied verdict and joins it to the list read afterwards. Service role only.';
REVOKE ALL ON FUNCTION public.screening_apply(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to the browser roles, definer, volatile, the body as declared.
--   (b) the ad's own job as it was: a pass moves the ad to active; a refusal to rejected with a reading (refusal); a hold to held, marked severe,
--       with no reading; the switch off closes shadow with nothing recorded; an ad no longer in review, a changed content and a missing verdict
--       are answered as they were; the job records its applied verdict and time; the audit row names no appeal; the fifth approval is a sample
--       and its reading is written by the apply.
--   (c) a first appeal's job: a pass overturns (ad active, appeal overturned with the answering verdict, job applied with that verdict, audit row
--       naming the appeal); a refusal closes the appeal upheld with the verdict and leaves the ad rejected, with a refusal reading; a hold closes
--       the appeal upheld with the verdict (by the apply, not the trigger) and moves the ad to held, marked severe; the switch off closes shadow and
--       leaves the appeal open; an appeal no longer open, an ad no longer rejected and a newest decision that is not this read are stale with no move; a
--       changed content closes the appeal upheld with no answering verdict.
--   (d) a job not at stage apply, and a job not claimed, are refused as they were; a job no row holds is refused staleJob.
--   (e) the lock order: the live definition takes the ad's row FOR UPDATE, then the appeal's, then the job's (the statements read in order from
--       pg_get_functiondef).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_fns     text[] := ARRAY['public.screening_apply(uuid)'];
  v_fn      text;
  v_ad      uuid;
  v_vr      uuid;
  v_vp      uuid;
  v_va      uuid;
  v_ap      uuid;
  v_job     uuid;
  v_ans     jsonb;
  v_got     text;
  v_before  text;
  v_def     text;
  v_at_ad   integer;
  v_at_ap   integer;
  v_at_job  integer;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid)'::regprocedure) <> 'v'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid)'::regprocedure)
        IS DISTINCT FROM '0ce8488601ba014c78128b2727028222' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (a): the apply is not volatile, or its body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b42-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b3_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b42%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b42 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b3_ad(text, text, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_rules text DEFAULT 'scratch-rules') RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', p_rules, now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.b3_verdict(uuid, text, text, interval, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.b3_appeal(uuid, uuid, smallint) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.b3_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN v_state || ':' || v_text;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b3_try(text) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.b3_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    CREATE FUNCTION pg_temp.b3_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.b3_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b3_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_service() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_code(jsonb) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_claimed(p_ad uuid, p_stage text, p_appeal uuid) RETURNS uuid LANGUAGE plpgsql AS $cj$
    DECLARE v_id uuid;
    BEGIN
      UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL WHERE item_id = p_ad AND state IN ('queued', 'claimed');
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, fingerprint, tries, claimed_at, lease_until, heartbeat_at)
      VALUES ('listing', p_ad, p_ad, 'claimed', p_stage, p_appeal, public.screening_fingerprint('listing', p_ad), 1, now(), now() + interval '2 minutes', now())
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $cj$;
    -- a verdict of this job's own read (pass appeal), and one of an earlier job's (pass second); the age orders them
    CREATE FUNCTION pg_temp.b3_vjob(p_ad uuid, p_decision text, p_job uuid) RETURNS uuid LANGUAGE plpgsql AS $vj$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_job, 'appeal', public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', 'scratch-rules', now())
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vj$;
    CREATE FUNCTION pg_temp.b3_apply(p_job uuid) RETURNS jsonb LANGUAGE sql AS $ap$
      SELECT public.screening_apply(p_job)
    $ap$;
    CREATE FUNCTION pg_temp.b3_plant(p_ad uuid, p_n integer, p_verdict uuid, p_age interval) RETURNS void LANGUAGE sql AS $plant$
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, outcome, applied_verdict_id, applied_at)
      SELECT 'listing', p_ad, p_ad, 'done', 'apply', 'applied', p_verdict, now() - p_age FROM generate_series(1, p_n)
    $plant$;
    REVOKE ALL ON FUNCTION pg_temp.b3_claimed(uuid, text, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_vjob(uuid, text, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_apply(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_plant(uuid, integer, uuid, interval) FROM PUBLIC;
    -- the reading rule's baseline is parked inside the rollback: no real job counts as applied, no real reading as new
    UPDATE public.screening_jobs SET outcome = 'superseded' WHERE outcome = 'applied';
    UPDATE public.screening_readings SET created_at = timestamptz '2000-01-01', marked_at = CASE WHEN mark IS NOT NULL THEN timestamptz '2000-01-01' END
     WHERE created_at > timestamptz '2000-01-01';
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.b3_service();
    v_vp := NULL;

    -- (b) the ad's own job as it was
    v_ad := pg_temp.b3_ad('own1', 'screening', v_seller);
    v_vp := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '1 hour');
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans -> 'applied' IS DISTINCT FROM 'true'::jsonb OR v_ans ->> 'status' IS DISTINCT FROM 'active' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'active' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): a pass did not move the ad to active: %', v_ans;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'applied' AND j.applied_verdict_id = v_vp AND j.applied_at IS NOT NULL AND j.lease_until IS NULL)
       OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_vp)
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.apply' AND a.entity_id = v_ad::text AND a.meta ? 'appeal') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): the pass closed the job without its applied verdict, or listed the first approval, or named an appeal';
    END IF;
    -- a refusal: rejected, listed for reading
    v_ad := pg_temp.b3_ad('own2', 'screening', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '1 hour');
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'status' IS DISTINCT FROM 'rejected' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_vr AND r.reason = 'refusal')
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.applied_verdict_id = v_vr) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): a refusal did not reject the ad with a refusal reading: %', v_ans;
    END IF;
    -- a hold: held, severe, no reading
    v_ad := pg_temp.b3_ad('own3', 'screening', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'hold', interval '1 hour');
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'status' IS DISTINCT FROM 'held' OR (SELECT l.screening ->> 'severe' FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'true'
       OR (SELECT l.screening ->> 'verdict_id' FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_vr::text
       OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_vr) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): a hold did not hold the ad, mark it severe and leave it off the list: %', v_ans;
    END IF;
    -- the fifth approval is a sample, written by the apply (one approval applied above, three planted)
    PERFORM pg_temp.b3_plant(v_ad, 3, v_vp, interval '2 days');
    v_ad := pg_temp.b3_ad('own4', 'screening', v_seller);
    v_vp := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '1 hour');
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_vp AND r.reason = 'sample') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): the fifth approval was not listed as a sample: %', v_ans;
    END IF;
    -- the switch off: shadow, nothing recorded
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_ad := pg_temp.b3_ad('own5', 'screening', v_seller);
    v_vp := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '1 hour');
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'shadow' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'screening'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'shadow' AND j.applied_verdict_id IS NULL AND j.applied_at IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): the switch off did not close the job shadow with nothing recorded: %', v_ans;
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    -- an ad no longer in review, a changed content, a missing verdict
    v_ad := pg_temp.b3_ad('own6', 'active', v_seller);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): an ad no longer in review was not closed stale: %', v_ans;
    END IF;
    v_ad := pg_temp.b3_ad('own7', 'screening', v_seller);
    PERFORM pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '1 hour');
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    UPDATE public.listings SET description = 'scratch description edited' WHERE id = v_ad;
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'rules' AND j.fingerprint IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): a changed content was not judged again from the start: %', v_ans;
    END IF;
    v_ad := pg_temp.b3_ad('own8', 'screening', v_seller);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', NULL);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'message' IS DISTINCT FROM 'noVerdict:apply' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (b): a missing verdict answered %', v_ans; END IF;

    -- (c) a first appeal's job
    -- a pass overturns
    v_ad := pg_temp.b3_ad('ap1', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'pass', v_job);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans -> 'applied' IS DISTINCT FROM 'true'::jsonb OR v_ans ->> 'status' IS DISTINCT FROM 'active' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'overturned' AND a.answer_verdict_id = v_va)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'applied' AND j.applied_verdict_id = v_va AND j.applied_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_vr AND r.reason = 'disagreement')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.apply' AND a.entity_id = v_ad::text AND a.meta ->> 'appeal' = v_ap::text) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): a pass on appeal did not overturn the refusal as declared: %', v_ans;
    END IF;
    -- a refusal stands
    v_ad := pg_temp.b3_ad('ap2', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'refuse', v_job);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans -> 'applied' IS DISTINCT FROM 'true'::jsonb OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld' AND a.answer_verdict_id = v_va)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'applied' AND j.applied_verdict_id = v_va)
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_va AND r.reason = 'refusal') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): a refusal on appeal did not close the appeal upheld with its verdict and leave the ad rejected: %', v_ans;
    END IF;
    -- a severe finding: held, the appeal closed by the apply with its verdict
    v_ad := pg_temp.b3_ad('ap3', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'hold', v_job);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'status' IS DISTINCT FROM 'held' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'held'
       OR (SELECT l.screening ->> 'severe' FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld' AND a.answer_verdict_id = v_va)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'applied' AND j.applied_verdict_id = v_va)
       OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_va) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): a severe finding on appeal did not hold the ad with the appeal closed by the apply: %', v_ans;
    END IF;
    -- the switch off: shadow, the appeal open for a person
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_ad := pg_temp.b3_ad('ap4', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'pass', v_job);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'shadow' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'open')
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'shadow' AND j.applied_verdict_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): the switch off did not leave the appeal open with the job shadow: %', v_ans;
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    -- an appeal no longer open: stale, no move
    v_ad := pg_temp.b3_ad('ap5', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'pass', v_job);
    UPDATE public.screening_appeals SET state = 'upheld' WHERE id = v_ap;
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): an appeal no longer open was not closed stale with no move: %', v_ans;
    END IF;
    -- an ad no longer rejected (in review with an appeal row): stale
    v_ad := pg_temp.b3_ad('ap6', 'screening', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'pass', v_job);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'screening'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): an ad no longer rejected was not closed stale: %', v_ans;
    END IF;
    -- the newest decision for the content is not this appeal's read: stale, no move, the appeal as it was
    v_ad := pg_temp.b3_ad('ap7', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'pass', v_job);
    PERFORM pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '-1 minute');
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'open')
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): a newest decision that is not this read was not closed stale with the appeal as it was: %', v_ans;
    END IF;
    -- a changed content: the appeal closed upheld with no answering verdict, the job stale
    v_ad := pg_temp.b3_ad('ap8', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'apply', v_ap);
    v_va := pg_temp.b3_vjob(v_ad, 'pass', v_job);
    UPDATE public.listings SET description = 'scratch description edited' WHERE id = v_ad;
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld' AND a.answer_verdict_id IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (c): a changed content did not close the appeal upheld with no verdict and the job stale: %', v_ans;
    END IF;

    -- (d) a job not at stage apply, a job not claimed
    v_ad := pg_temp.b3_ad('st1', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := pg_temp.b3_claimed(v_ad, 'appeal', v_ap);
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:stage' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (d): a job at stage appeal answered %', v_ans; END IF;
    UPDATE public.screening_jobs SET state = 'queued', lease_until = NULL WHERE id = v_job;
    v_ans := pg_temp.b3_apply(v_job);
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (d): a job not claimed answered %', v_ans; END IF;
    v_ans := pg_temp.b3_apply(gen_random_uuid());
    IF v_ans ->> 'message' IS DISTINCT FROM 'staleJob' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (d): a job no row holds answered %', v_ans; END IF;

    -- (e) the lock order, read in order from the live definition: the ad's row, then the appeal's, then the job's
    v_def := replace(pg_get_functiondef('public.screening_apply(uuid)'::regprocedure), chr(13), '');
    v_at_ad := position('FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE' IN v_def);
    v_at_ap := position('FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE' IN v_def);
    v_at_job := position('FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE' IN v_def);
    IF v_at_ad = 0 OR v_at_ap = 0 OR v_at_job = 0 OR v_at_ad >= v_at_ap OR v_at_ap >= v_at_job THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof (e): the apply does not lock the ad, then the appeal, then the job (% % %)', v_at_ad, v_at_ap, v_at_job;
    END IF;

    RAISE EXCEPTION 'stage2-b4-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b4-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b42-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-s2b42-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208050100') ON CONFLICT DO NOTHING;
