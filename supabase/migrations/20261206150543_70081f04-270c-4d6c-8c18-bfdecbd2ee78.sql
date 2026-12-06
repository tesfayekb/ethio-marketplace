-- Cursor stage 2, pull request B, part 2, file 5 of 6 — THE CLAIM HANDS THE WORKER ITS RULES, AND CAN BE AIMED AT ONE JOB (brief
-- docs/governance/briefs/cursor-stage2-b2.md, Part C; INC-1518).
--   screening_claim is dropped and created as screening_claim(p_limit integer, p_rules_version text, p_job uuid DEFAULT NULL), its revoke and its
--   grant to the service role restated, its body as it stands but for these lines:
--   1. p_rules_version is the codes half of the version: 1 to 40 characters, else badValue with the detail rulesVersion. For each job the door
--      computes screening_rules_version(p_rules_version, <the items home market>) once; a standing decision is reused only when its verdict
--      carries that version (a persons verdict as today); the job in the answer carries it as rules_version.
--   2. The answer gains policies: an object with one key for each rules version among the jobs claimed, its value the list of that markets
--      active codes that have a meaning, as {code, refuses, allows}, ordered by code. It carries no kind, no pass mark and no dial.
--   3. p_job: when it is given, only that job is considered, and it is claimed exactly when the door would claim it today (queued and due, or
--      claimed with an expired lease); otherwise the answers list is empty. Nothing else about the claim changes with it.
--   screening_record and screening_apply are not changed: the worker sends back the claims rules_version in the answer record already requires.
-- The old two-argument door is dropped and the new one created in the same file; no other function calls the door.
-- Chained after file 4 (the mark 20261206170300); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206170300') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5: the mark 20261206170300 (file 4 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_claim(integer,text)') IS NULL OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5: the claim is missing or already aimed';
  END IF;
  IF to_regprocedure('public.screening_rules_version(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5: file 2 must exist';
  END IF;
  -- the live body of the claim is the one this file redeclares (carriage returns stripped on both sides, law 13)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text)'::regprocedure)
     IS DISTINCT FROM '7c93e4590311557577a9ede9aa0c1ca3' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5: the live screening_claim body is not the one this file redeclares';
  END IF;
END $pre$;

DROP FUNCTION public.screening_claim(integer, text);

CREATE FUNCTION public.screening_claim(p_limit integer, p_rules_version text, p_job uuid DEFAULT NULL)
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
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_rules_version IS NULL OR char_length(p_rules_version) NOT BETWEEN 1 AND 40 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  FOR v_job IN
    SELECT j.* FROM public.screening_jobs j
     WHERE ((j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now()))
       AND (p_job IS NULL OR j.id = p_job)
     ORDER BY j.run_after, j.created_at, j.id
     LIMIT p_limit
       FOR UPDATE SKIP LOCKED
  LOOP
    SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
    IF NOT FOUND OR v_status IS DISTINCT FROM 'screening' THEN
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
    IF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN
      -- the content changed under a claimed job: judged again from the start
      v_stage := 'rules';
      v_forced := false;
    END IF;
    -- the rules as they stand now for the market of this item: the half of the code, then the policy version of that market
    v_rules := public.screening_rules_version(p_rules_version, v_country);
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                  AND (v.pass = 'person' OR v.rules_version = v_rules)) THEN
      v_stage := 'apply';
    END IF;
    UPDATE public.screening_jobs j
       SET state = 'claimed', tries = j.tries + 1, stage = v_stage, forced_second = v_forced, fingerprint = v_fp,
           claimed_at = now(), lease_until = now() + interval '120 seconds', heartbeat_at = now()
     WHERE j.id = v_job.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'kind', v_job.item_kind, 'item', v_job.item_id, 'stage', v_stage, 'fingerprint', v_fp, 'rules_version', v_rules,
      -- the street and the directions go to the rules check alone
      'material', CASE WHEN v_stage = 'rules' THEN v_material ELSE jsonb_build_object('judge', v_material -> 'judge') END));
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
COMMENT ON FUNCTION public.screening_claim(integer, text, uuid) IS
  'Cursor stage 2 A1 and B2, door 1 of the screening worker: claims due jobs (or the one job it is aimed at), stamps the fingerprint, reuses a standing decision of the same rules version, and answers the rules of each market claimed. Service role only.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the door is the service roles alone, definer, volatile, search_path public; the two-argument door is gone.
--   (b) two due scratch jobs and a claim aimed at the second takes it alone; an aimed claim of a job not yet due, under a live lease or closed
--       takes nothing and leaves every job as it was.
--   (c) policies: a markets own code for a job of that market and not for another markets job, a code with no meaning and a retired code in
--       no list, one key for each rules version, the keys of the answer and of a job as the brief names them.
--   (d) a standing decision under the same code half and an older policy is NOT reused, and under the same version is.
--   (e) the limit and the versions length refuse badValue and leave every job as it was.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_cv      text := 'e2e-cv-' || substr(v_hex, 1, 8);
  v_u       uuid := gen_random_uuid();
  v_u2      uuid := gen_random_uuid();
  v_ad1     uuid := gen_random_uuid();
  v_ad2     uuid := gen_random_uuid();
  v_j1      uuid;
  v_j2      uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_ans     jsonb;
  v_rv1     text;
  v_rv2     text;
  v_fp      text;
  v_before  text;
  v_case    record;
  v_got     text;
  v_msg     text;
  v_n       integer;
  v_fn      text := 'public.screening_claim(integer,text,uuid)';
  v_list    jsonb;
BEGIN
  -- (a)
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
     OR to_regprocedure('public.screening_claim(integer,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (a): the grants or flags of the claim differ, or the old door stands';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM '01f83fe83fef74a5a391d6c7dd771a07' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (a): the claim''s body is not the one this file declares';
  END IF;

  v_tag := 'e2e-mig-s2b25-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u2, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the jobs of real ads stay out of this blocks claims: the queued ones parked a month ahead, the claimed ones leased a month ahead,
    -- inside the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the markets own code, a global code with a meaning, a code with none, a retired code
    INSERT INTO public.screening_policy (code, kind, country_code, refuses, allows) VALUES ('e2e_mig_zz', 'rule', v_code, 'zz refuses', 'zz allows');
    INSERT INTO public.screening_policy (code, kind, refuses) VALUES ('e2e_mig_gl', 'rule', 'global scratch rule');
    INSERT INTO public.screening_policy (code, kind) VALUES ('e2e_mig_empty', 'rule');
    INSERT INTO public.screening_policy (code, kind, refuses, active) VALUES ('e2e_mig_off', 'rule', 'a retired rule', false);

    -- two ads in review, each with the job the trigger made: the first in the market XZ, the second homed in XY
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad1, v_u, v_cat, v_city, v_tag || ' one', 'scratch description one', v_code, 'screening', 'fixed', 100, v_cur),
           (v_ad2, v_u2, v_cat, v_city, v_tag || ' two', 'scratch description two', v_code, 'screening', 'fixed', 100, v_cur);
    UPDATE public.listings SET home_country_code = v_code2 WHERE id = v_ad2;
    SELECT j.id INTO v_j1 FROM public.screening_jobs j WHERE j.item_id = v_ad1 AND j.state IN ('queued', 'claimed');
    SELECT j.id INTO v_j2 FROM public.screening_jobs j WHERE j.item_id = v_ad2 AND j.state IN ('queued', 'claimed');
    IF v_j1 IS NULL OR v_j2 IS NULL OR v_j1 = v_j2 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof: the two ads have not one open job each';
    END IF;
    CREATE FUNCTION pg_temp.s2b25_reset(p_job uuid) RETURNS void LANGUAGE sql AS $reset$
      UPDATE public.screening_jobs SET state = 'queued', stage = 'rules', tries = 0, run_after = now(), claimed_at = NULL, lease_until = NULL,
                                       heartbeat_at = NULL, outcome = NULL
       WHERE id = p_job
    $reset$;
    REVOKE ALL ON FUNCTION pg_temp.s2b25_reset(uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2b25_snap() RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j), '')
                 || '|' || coalesce((SELECT string_agg(v::text, ',' ORDER BY v.id) FROM public.screening_verdicts v), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2b25_snap() FROM PUBLIC;

    -- (b) a claim aimed at the second of two due jobs takes it alone
    v_ans := public.screening_claim(5, v_cv, v_j2);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR (v_ans -> 'jobs' -> 0 ->> 'job') IS DISTINCT FROM v_j2::text
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_j2 AND j.state = 'claimed' AND j.tries = 1)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_j1 AND j.state = 'queued' AND j.tries = 0) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (b): the aimed claim did not take the second job alone: %', v_ans;
    END IF;
    -- under a live lease, not yet due, closed: each answers an empty list and changes nothing
    PERFORM pg_temp.s2b25_reset(v_j1);
    UPDATE public.screening_jobs SET run_after = now() + interval '1 hour' WHERE id = v_j1;
    v_before := pg_temp.s2b25_snap();
    FOR v_case IN SELECT * FROM (VALUES (1, v_j2), (2, v_j1)) AS t(n, job) LOOP
      v_ans := public.screening_claim(5, v_cv, v_case.job);
      IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'jobs', '[]'::jsonb, 'policies', '{}'::jsonb) OR pg_temp.s2b25_snap() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (b): case % claimed a job that is leased or not due, or changed a row: %', v_case.n, v_ans;
      END IF;
    END LOOP;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL, run_after = now() WHERE id = v_j1;
    v_before := pg_temp.s2b25_snap();
    v_ans := public.screening_claim(5, v_cv, v_j1);
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'jobs', '[]'::jsonb, 'policies', '{}'::jsonb) OR pg_temp.s2b25_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (b): a closed job was claimed or a row changed: %', v_ans;
    END IF;
    -- a job whose lease ran out is claimed again by an aimed claim, as an unaimed one would
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 minute' WHERE id = v_j2;
    v_ans := public.screening_claim(5, v_cv, v_j2);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_j2 AND j.state = 'claimed' AND j.tries = 2) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (b): an expired lease was not claimed again by an aimed claim: %', v_ans;
    END IF;

    -- (c) the rules of each market claimed, one key for each rules version
    PERFORM pg_temp.s2b25_reset(v_j1);
    PERFORM pg_temp.s2b25_reset(v_j2);
    v_rv1 := public.screening_rules_version(v_cv, v_code);
    v_rv2 := public.screening_rules_version(v_cv, v_code2);
    IF v_rv1 = v_rv2 THEN RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (c): the two markets share a rules version'; END IF;
    v_ans := public.screening_claim(20, v_cv);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM ARRAY['jobs', 'ok', 'policies']
       OR jsonb_array_length(v_ans -> 'jobs') <> 2
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_ans -> 'policies') k) IS DISTINCT FROM (SELECT array_agg(k ORDER BY k) FROM unnest(ARRAY[v_rv1, v_rv2]) k)
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_ans -> 'jobs' -> 0) k) IS DISTINCT FROM ARRAY['fingerprint', 'item', 'job', 'kind', 'material', 'rules_version', 'stage']
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_ans -> 'jobs') e WHERE e ->> 'job' = v_j1::text AND e ->> 'rules_version' = v_rv1)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_ans -> 'jobs') e WHERE e ->> 'job' = v_j2::text AND e ->> 'rules_version' = v_rv2) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (c): the answer''s keys, jobs or policies are not as the brief names them: %', left(v_ans::text, 300);
    END IF;
    v_list := v_ans -> 'policies' -> v_rv1;
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e = jsonb_build_object('code', 'e2e_mig_zz', 'refuses', 'zz refuses', 'allows', 'zz allows'))
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e = jsonb_build_object('code', 'e2e_mig_gl', 'refuses', 'global scratch rule', 'allows', ''))
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e ->> 'code' IN ('e2e_mig_empty', 'e2e_mig_off'))
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(e) k) IS DISTINCT FROM ARRAY['allows', 'code', 'refuses'])
       OR jsonb_array_length(v_list) <> (SELECT count(*) FROM public.screening_policy p
                                          WHERE p.active AND p.refuses <> '' AND (p.country_code IS NULL OR p.country_code = v_code))
       OR (SELECT string_agg(e ->> 'code', ',' ORDER BY ord) FROM jsonb_array_elements(v_list) WITH ORDINALITY x(e, ord))
          IS DISTINCT FROM (SELECT string_agg(e ->> 'code', ',' ORDER BY e ->> 'code' COLLATE "C") FROM jsonb_array_elements(v_list) e) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (c): the first market''s list is not its active codes with a meaning, by code: %', left(v_list::text, 300);
    END IF;
    v_list := v_ans -> 'policies' -> v_rv2;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e ->> 'code' IN ('e2e_mig_zz', 'e2e_mig_empty', 'e2e_mig_off'))
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e ->> 'code' = 'e2e_mig_gl')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e ->> 'code' = 'contact_in_text' AND (e ->> 'refuses') <> '')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) e WHERE e ->> 'code' = 'provider_block') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (c): the second market''s list holds the first market''s own code, or lacks a global one: %', left(v_list::text, 300);
    END IF;

    -- (d) a standing decision: reused under the same rules version, not under an older policy or another code half
    PERFORM pg_temp.s2b25_reset(v_j1);
    v_fp := public.screening_fingerprint('listing', v_ad1);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version, risk)
    VALUES ('listing', v_ad1, v_ad1, 'second', v_fp, 'pass', v_rv1, 0);
    v_ans := public.screening_claim(5, v_cv, v_j1);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'apply' OR (v_ans -> 'jobs' -> 0 ->> 'rules_version') IS DISTINCT FROM v_rv1 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (d): a standing decision of the same version was not reused: %', left(v_ans::text, 300);
    END IF;
    PERFORM pg_temp.s2b25_reset(v_j1);
    UPDATE public.screening_policy SET refuses = 'zz refuses, edited' WHERE code = 'e2e_mig_zz';
    v_ans := public.screening_claim(5, v_cv, v_j1);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' OR (v_ans -> 'jobs' -> 0 ->> 'rules_version') = v_rv1 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (d): a decision made under an older policy was reused: %', left(v_ans::text, 300);
    END IF;
    PERFORM pg_temp.s2b25_reset(v_j1);
    UPDATE public.screening_policy SET refuses = 'zz refuses' WHERE code = 'e2e_mig_zz';
    v_ans := public.screening_claim(5, v_cv, v_j1);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (d): a decision was not reused when the policy came back to its version: %', left(v_ans::text, 300);
    END IF;
    PERFORM pg_temp.s2b25_reset(v_j1);
    v_ans := public.screening_claim(5, v_cv || '-2', v_j1);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (d): a decision of another code half was reused: %', left(v_ans::text, 300);
    END IF;

    -- (e) the limit and the versions length: badValue, every job and verdict as it was
    PERFORM pg_temp.s2b25_reset(v_j1);
    v_before := pg_temp.s2b25_snap();
    FOR v_case IN SELECT * FROM (VALUES
      (1, NULL::integer, 'x', 'badValue:limit'),
      (2, 0, 'x', 'badValue:limit'),
      (3, 21, 'x', 'badValue:limit'),
      (4, 5, NULL::text, 'badValue:rulesVersion'),
      (5, 5, '', 'badValue:rulesVersion'),
      (6, 5, repeat('x', 41), 'badValue:rulesVersion')) AS t(n, lim, ver, want)
    LOOP
      v_ans := public.screening_claim(v_case.lim, v_case.ver, v_j1);
      IF (v_ans ->> 'ok') IS DISTINCT FROM 'false' OR (v_ans ->> 'message') IS DISTINCT FROM v_case.want OR pg_temp.s2b25_snap() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (e): case % answered % or changed a row', v_case.n, v_ans;
      END IF;
    END LOOP;
    v_ans := public.screening_claim(5, repeat('x', 40), v_j1);
    IF (v_ans ->> 'ok') IS DISTINCT FROM 'true' OR jsonb_array_length(v_ans -> 'jobs') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof (e): a version of 40 characters was refused: %', left(v_ans::text, 300);
    END IF;

    RAISE EXCEPTION 'stage2-b2-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b2-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b25-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_u, v_u2))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (v_ad1, v_ad2))
     OR to_regprocedure('pg_temp.s2b25_snap()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206170400') ON CONFLICT DO NOTHING;
