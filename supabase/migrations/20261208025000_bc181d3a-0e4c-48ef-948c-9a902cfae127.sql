-- Cursor stage 2, pull request B, part 2 (second half, second task), file 1 of 4 — THE CLAIM'S ONE LOCK ORDER (brief
-- docs/governance/briefs/cursor-stage2-b4.md, Part B, INC-1521).
--   screening_claim(integer, text, uuid, uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the
--   live body (md5 bc52e907f1c59a2ddaa4fcda59005cb8; the redeclared body's is 1a7f1ce43d8f7a8d3e03aef77bc4d526, checked in the proof) but for one branch:
--   1. the branch that closes an open appeal whose ad left the refusal (or whose content is no longer the appealed verdict's) takes that appeal's row
--      FOR UPDATE SKIP LOCKED before it calls screening_appeal_close_core. The claim holds the job's row first (its pick is FOR UPDATE SKIP LOCKED),
--      so it never WAITS on an appeal's row after a job's: a writer that holds the ad or the appeal waits for the job's row the other way round, and a
--      circle between the two is what Postgres breaks by aborting one transaction. An appeal row that is taken by someone else is not waited for: the
--      job is left as it is for the next round (nothing is written for it, no try is counted, it is not claimed).
--   The order every holder takes is the ad, then the appeal, then the job (scripts/conformance/migration-guards.ts, the rule lock-order).
-- Chained after 20261207130000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback: every case of the first task's
-- proof of the claim (file 2 of cursor-stage2-b3: (a) the object, (b) the aim, (c) a job that names an appeal, (d) the ad's own jobs, (e) the aimed
-- read) holds on this body, and (f) reads the lock statements in order from the live definition. A wait between two sessions cannot be shown inside
-- one proof block: the order itself is held by the rule lock-order on every push. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207130000') THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 1: the previous mark 20261207130000 must be applied first';
  END IF;
  IF to_regprocedure('public.screening_claim(integer,text,uuid,uuid)') IS NULL OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 1: the four-argument claim is missing, or the three-argument one stands';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'bc52e907f1c59a2ddaa4fcda59005cb8' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 1: the live screening_claim body is not the one this file redeclares';
  END IF;
END $pre$;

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
  v_alive    boolean;
  v_ap_state text;
  v_ap_fp    text;
  v_sentence text;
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
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    IF v_job.tries >= public.screening_dial('tries.max', v_country) THEN
      -- the staff list of the failure path: hidden work that will not be tried again by itself
      UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL WHERE j.id = v_job.id;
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
                  AND (v.pass = 'person' OR v.rules_version = v_rules)) THEN
      v_stage := 'apply';
    END IF;
    UPDATE public.screening_jobs j
       SET state = 'claimed', tries = j.tries + 1, stage = v_stage, forced_second = v_forced, fingerprint = v_fp,
           claim_source = CASE WHEN p_item IS NOT NULL THEN 'start' ELSE 'run' END,
           claimed_at = now(), lease_until = now() + interval '120 seconds', heartbeat_at = now()
     WHERE j.id = v_job.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'kind', v_job.item_kind, 'item', v_job.item_id, 'stage', v_stage, 'fingerprint', v_fp, 'rules_version', v_rules,
      -- the street and the directions go to the rules check alone
      'material', CASE WHEN v_stage = 'rules' THEN v_material
                       -- the seller's sentence: a person's words, quoted material for the judge alone
                       WHEN v_stage = 'appeal' THEN jsonb_build_object('judge', v_material -> 'judge', 'appeal', jsonb_build_object('sentence', v_sentence))
                       ELSE jsonb_build_object('judge', v_material -> 'judge') END));
    -- the rulebook of that rules version, once: the active codes of the market that have a meaning, by code (no kind, no pass mark, no dial)
    IF NOT v_policies ? v_rules THEN
      v_policies := v_policies || jsonb_build_object(v_rules, (
        SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'refuses', p.refuses, 'allows', p.allows) ORDER BY p.code COLLATE "C"), '[]'::jsonb)
          FROM public.screening_policy p
         WHERE p.active AND p.refuses <> '' AND (p.country_code IS NULL OR p.country_code = v_country)));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out, 'policies', v_policies);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_claim(integer, text, uuid, uuid) IS
  'Cursor stage 2 A1, B3 and B4: claims due screening jobs (FOR UPDATE SKIP LOCKED), one item only with p_item, a job that names an appeal by its own rule (the appeal it closes is taken SKIP LOCKED first and left for the next round when held); answers each job with its stage and material and the rulebooks of its rules versions. Service role only.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to the browser roles, definer, volatile, the old three-argument claim gone, the body as declared; a call with the old
--       three named arguments still answers.
--   (b) the aim: p_job with p_item is refused badValue:aim; an aimed claim takes that item's job alone, source start, and leaves another item's job
--       queued; the item with no open job, and one whose lease has not run out, answer an empty list; a lease run out is claimed again (a try
--       counted); an unaimed claim takes the others, source run; an aimed claim by job is a run.
--   (c) a job that names an appeal: claimed at stage appeal with the judge material and the sentence even when a decision of this rules version
--       stands; a job whose appeal is not open closes stale and leaves the appeal as it was; an edited ad closes its open appeal upheld with no
--       answering verdict and the job stale; an ad that does not stand rejected does the same; a job past the tries rule fails.
--   (d) the ad's own jobs as they were: an ad no longer in review closes stale; a standing decision of this rules version goes to apply; a changed
--       content restarts at rules; a job past the tries rule fails.
--   (e) the aimed read uses the one-open-job index.
--   (f) the lock order: the live definition picks the jobs FOR UPDATE SKIP LOCKED, then takes the appeal's row FOR UPDATE SKIP LOCKED, then calls the
--       close core (the statements read in order from pg_get_functiondef); the cases of (c) that close an appeal run through the new branch.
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
  v_fns     text[] := ARRAY['public.screening_claim(integer,text,uuid,uuid)'];
  v_fn      text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_vr      uuid;
  v_ap      uuid;
  v_job     uuid;
  v_job2    uuid;
  v_rv      text;
  v_ans     jsonb;
  v_n       integer;
  v_plan    text;
  v_row     public.screening_jobs%ROWTYPE;
  v_state   text;
  v_def     text;
  v_lock    integer;
  v_close   integer;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure) <> 'v'
     OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (a): the claim is not volatile, or the three-argument claim stands';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '1a7f1ce43d8f7a8d3e03aef77bc4d526' THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (a): the claim''s body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b41-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof: the scratch market has no anchor'; END IF;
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
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b41%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b41 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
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

    CREATE FUNCTION pg_temp.b3_claim(p_item uuid, p_job uuid) RETURNS jsonb LANGUAGE sql AS $cl$
      SELECT public.screening_claim(20, 'scratch-code', p_job, p_item)
    $cl$;
    REVOKE ALL ON FUNCTION pg_temp.b3_claim(uuid, uuid) FROM PUBLIC;
    v_rv := public.screening_rules_version('scratch-code', v_code);

    v_ad := pg_temp.b3_ad('one', 'screening', v_seller);
    v_ad2 := pg_temp.b3_ad('two', 'screening', v_other);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    SELECT j.id INTO v_job2 FROM public.screening_jobs j WHERE j.item_id = v_ad2;

    -- (a) the old named call still answers (the new argument has its default)
    v_ans := public.screening_claim(p_limit => 1, p_rules_version => 'scratch-code', p_job => v_job2);
    IF v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb OR jsonb_array_length(v_ans -> 'jobs') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (a): the call with three named arguments did not answer one job: %', v_ans;
    END IF;
    UPDATE public.screening_jobs SET state = 'queued', lease_until = NULL, claimed_at = NULL, tries = 0, claim_source = NULL WHERE id = v_job2;

    -- (b) the aim
    v_ans := pg_temp.b3_claim(v_ad, v_job);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:aim' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): job with item answered %', v_ans; END IF;
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.id IN (v_job, v_job2) AND j.state = 'queued') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): a refused aim changed a job';
    END IF;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR (v_ans -> 'jobs' -> 0 ->> 'job') IS DISTINCT FROM v_job::text OR (v_ans -> 'jobs' -> 0 ->> 'stage') <> 'rules' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): an aimed claim did not answer the item''s job alone: %', v_ans;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'claimed' AND j.claim_source = 'start' AND j.tries = 1)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.state = 'queued' AND j.claim_source IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): the aimed claim''s effect is not as declared';
    END IF;
    -- an item with no open job, and one whose lease has not run out, answer an empty list
    v_ans := pg_temp.b3_claim(gen_random_uuid(), NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): an unknown item answered %', v_ans; END IF;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): a live lease was claimed again: %', v_ans; END IF;
    -- a lease run out is claimed again, a try counted
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 minute' WHERE id = v_job;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.tries = 2 AND j.claim_source = 'start') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): a lapsed lease was not claimed again with a try counted: %', v_ans;
    END IF;
    -- an unaimed claim takes the other job: source run; an aim by job alone is a run too
    v_ans := pg_temp.b3_claim(NULL, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.state = 'claimed' AND j.claim_source = 'run') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): an unaimed claim did not take the other job with source run: %', v_ans;
    END IF;
    UPDATE public.screening_jobs SET state = 'queued', lease_until = NULL, claim_source = NULL WHERE id = v_job2;
    v_ans := pg_temp.b3_claim(NULL, v_job2);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.claim_source = 'run') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (b): an aim by job was not a run: %', v_ans;
    END IF;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL WHERE id IN (v_job, v_job2);

    -- (c) a job that names an appeal
    v_ad3 := pg_temp.b3_ad('three', 'rejected', v_seller);
    -- a decision of this very rules version stands for the content: a non-appeal job would go to apply on it
    v_vr := pg_temp.b3_verdict(v_ad3, 'second', 'refuse', interval '1 hour', v_rv);
    v_ap := pg_temp.b3_appeal(v_ad3, v_vr, 1::smallint);
    v_job := public.screening_enqueue('listing', v_ad3, v_ap);
    v_ans := pg_temp.b3_claim(v_ad3, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1
       OR (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'appeal'
       OR (v_ans -> 'jobs' -> 0 -> 'material' -> 'appeal' ->> 'sentence') IS DISTINCT FROM 'scratch sentence of the ad'
       OR NOT (v_ans -> 'jobs' -> 0 -> 'material') ? 'judge'
       OR (SELECT count(*) FROM jsonb_object_keys(v_ans -> 'jobs' -> 0 -> 'material')) <> 2
       OR (v_ans -> 'jobs' -> 0 ->> 'rules_version') IS DISTINCT FROM v_rv THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): a live appeal job did not answer stage appeal with the judge part and the sentence alone: %', v_ans;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'claimed' AND j.stage = 'appeal' AND j.appeal_id = v_ap AND j.tries = 1)
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'open') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): the appeal job or its appeal is not as declared after the claim';
    END IF;
    -- a job at stage apply whose lease ran out is read again at stage appeal
    UPDATE public.screening_jobs SET stage = 'apply', lease_until = now() - interval '1 minute' WHERE id = v_job;
    v_ans := pg_temp.b3_claim(v_ad3, NULL);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'appeal' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): a lapsed appeal job was not read again at stage appeal: %', v_ans; END IF;
    -- the appeal is not open: the job is stale, the appeal is as it was
    UPDATE public.screening_appeals SET state = 'upheld' WHERE id = v_ap;
    UPDATE public.screening_jobs SET state = 'queued', lease_until = NULL WHERE id = v_job;
    v_ans := pg_temp.b3_claim(v_ad3, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'stale')
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld' AND a.answer_verdict_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): a job whose appeal is not open was not closed stale with the appeal left as it was: %', v_ans;
    END IF;
    -- the ad was edited while the appeal is open: closed upheld with no answering verdict, the job stale
    v_ap := pg_temp.b3_appeal(v_ad3, v_vr, 2::smallint);
    v_job := public.screening_enqueue('listing', v_ad3, v_ap);
    UPDATE public.listings SET description = 'scratch description edited' WHERE id = v_ad3;
    v_ans := pg_temp.b3_claim(v_ad3, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'stale')
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld' AND a.answer_verdict_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): an edited ad''s open appeal was not closed upheld with the job stale: %', v_ans;
    END IF;
    -- an ad that does not stand rejected: the same (a scratch ad in review whose job a first appeal's enqueue took over)
    v_ad := pg_temp.b3_ad('four', 'screening', v_other);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '1 hour', v_rv);
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := public.screening_enqueue('listing', v_ad, v_ap);
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'stale')
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld' AND a.answer_verdict_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): an ad not standing rejected did not close its open appeal upheld: %', v_ans;
    END IF;
    -- a job past the tries rule fails (a person decides a failed appeal job's appeal: file 1's function)
    v_ad := pg_temp.b3_ad('five', 'rejected', v_other);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '1 hour', v_rv);
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_job := public.screening_enqueue('listing', v_ad, v_ap);
    UPDATE public.screening_jobs SET tries = 99 WHERE id = v_job;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'failed' AND j.outcome = 'failed')
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'open') OR NOT public.screening_appeal_for_person(v_ap) THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (c): a job past the tries rule did not fail with its appeal left open for a person: %', v_ans;
    END IF;

    -- (d) the ad's own jobs as they were
    v_ad := pg_temp.b3_ad('six', 'active', v_seller);
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id) VALUES ('listing', v_ad, v_ad) RETURNING id INTO v_job;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (d): an ad no longer in review did not close its job stale: %', v_ans;
    END IF;
    v_ad := pg_temp.b3_ad('seven', 'screening', v_seller);
    PERFORM pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '1 hour', v_rv);
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'apply' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (d): a standing decision did not go to apply: %', v_ans; END IF;
    v_ad := pg_temp.b3_ad('eight', 'screening', v_seller);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    UPDATE public.screening_jobs SET state = 'queued', stage = 'second', fingerprint = repeat('a', 64) WHERE id = v_job;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' THEN RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (d): a changed content did not restart at rules: %', v_ans; END IF;
    v_ad := pg_temp.b3_ad('nine', 'screening', v_seller);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    UPDATE public.screening_jobs SET tries = 99 WHERE id = v_job;
    v_ans := pg_temp.b3_claim(v_ad, NULL);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'failed') THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (d): a job past the tries rule did not fail: %', v_ans;
    END IF;

    -- (e) the aimed read
    SET LOCAL enable_seqscan = off;
    v_plan := '';
    FOR v_state IN EXECUTE format('EXPLAIN SELECT j.id FROM public.screening_jobs j WHERE ((j.state = ''queued'' AND j.run_after <= now()) OR (j.state = ''claimed'' AND j.lease_until < now())) AND (j.item_kind = ''listing'' AND j.item_id = %L) ORDER BY j.run_after, j.created_at, j.id LIMIT 1', v_ad) LOOP
      v_plan := v_plan || v_state || ' | ';
    END LOOP;
    RAISE NOTICE 'explain aimed claim: %', v_plan;
    IF v_plan NOT LIKE '%screening_jobs_one_open%' AND v_plan NOT LIKE '%screening_jobs_item_idx%' THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (e): the aimed read does not use an index of the item';
    END IF;
    SET LOCAL enable_seqscan = on;

    -- (f) the lock order, read in order from the live definition: the job pick, then the appeal's row (never waited for), then the close core
    v_def := replace(pg_get_functiondef('public.screening_claim(integer,text,uuid,uuid)'::regprocedure), chr(13), '');
    v_lock := position('FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE SKIP LOCKED' IN v_def);
    v_close := position('PERFORM public.screening_appeal_close_core(v_job.appeal_id, ''upheld'', NULL)' IN v_def);
    IF position('FOR UPDATE SKIP LOCKED' IN v_def) = 0 OR v_lock = 0 OR v_close = 0
       OR position('FOR UPDATE SKIP LOCKED' IN v_def) >= v_lock OR v_lock >= v_close THEN
      RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof (f): the claim does not pick the jobs, then take the appeal SKIP LOCKED, then call the close core (% % %)',
        position('FOR UPDATE SKIP LOCKED' IN v_def), v_lock, v_close;
    END IF;

    RAISE EXCEPTION 'stage2-b4-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b4-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b41-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-s2b41-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b4 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208050000') ON CONFLICT DO NOTHING;
