-- Cursor stage 2, pull request B, part 2 (second half, third task), file 3 of 4 — THE CLAIM HANDS THE FORCING WORDS TO THE RULES CHECK (brief
-- docs/governance/briefs/cursor-stage2-b5.md, Part A; the claim's newest body is cursor-stage2-b4 file 1).
--   screening_claim(integer, text, uuid, uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the
--   live body (md5 1a7f1ce43d8f7a8d3e03aef77bc4d526, read on ethio-prod after the previous task's apply; the redeclared body's is
--   34b0ce73eabba02e5817f4534c30568a, checked in the proof) but for three additions and nothing else:
--   1. a variable, v_words, an object;
--   2. beside the rulebook (`policies`), the forcing words of each rules version, once per version: the active words of the job's market and the
--      words for every market, each once, sorted by byte order, as a list of texts; a version whose market has no word holds an empty list;
--   3. the answer's new top-level key `words`, keyed by rules version as `policies` is. No other key of any answer moves, and no word is in a job's
--      material: the rules check reads the list from `words`, the judges are given material that is built without it.
--   The proof shows the difference is exactly those three insertions: the live body with them taken out has the md5 of the body it replaces.
-- Chained after file 2 (the mark 20261208160100); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- K4: the proof's scratch codes are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208160100') THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3: the mark 20261208160100 (file 2 of this task) must be applied first';
  END IF;
  IF to_regclass('public.screening_words') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3: the word list (file 1 of this task) must exist';
  END IF;
  IF to_regprocedure('public.screening_claim(integer,text,uuid,uuid)') IS NULL OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3: the four-argument claim is missing, or the three-argument one stands';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '1a7f1ce43d8f7a8d3e03aef77bc4d526' THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3: the live screening_claim body is not the one this file redeclares';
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
  v_words    jsonb := '{}'::jsonb;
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
    -- the forcing words of that rules version, once: the active words of the market and of every market, each once, by byte order (no code, no kind)
    IF NOT v_words ? v_rules THEN
      v_words := v_words || jsonb_build_object(v_rules, (
        SELECT coalesce(jsonb_agg(x.word ORDER BY x.word COLLATE "C"), '[]'::jsonb)
          FROM (SELECT DISTINCT w.word FROM public.screening_words w
                 WHERE w.active AND (w.country_code IS NULL OR w.country_code = v_country)) x));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out, 'policies', v_policies, 'words', v_words);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_claim', NULL, SQLERRM);
END
$function$;

COMMENT ON FUNCTION public.screening_claim(integer, text, uuid, uuid) IS
  'Cursor stage 2 A1, B3, B4 and B5: claims due screening jobs (FOR UPDATE SKIP LOCKED), one item only with p_item, a job that names an appeal by its own rule (the appeal it closes is taken SKIP LOCKED first and left for the next round when held); answers each job with its stage and material, the rulebooks of its rules versions (policies) and the forcing words of its rules versions (words, for the rules check alone). Service role only.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to the browser roles, definer, volatile, the search path pinned, the three-argument claim gone; the body is the one
--       declared, and with its three insertions taken out it is the body this file replaces (md5 1a7f1ce43d8f7a8d3e03aef77bc4d526).
--   (b) the refusals, each past every earlier one: a limit out of range, a rules version out of range, an aim by a job and an item together; each
--       answers its code and changes no job.
--   (c) the answer: its keys are ok, jobs, policies, words and no other; `words` is an object keyed by the same rules versions as `policies`, each
--       value the sorted list of the active words of the job's market and of every market, once each; a retired word, a word of another market and
--       a word nobody typed are absent; no scratch word is in any job's text. Two jobs of one market make one key; two markets with different
--       words make two.
--   (d) the version moves with the words: a word typed moves the key and joins the list; a word retired leaves it; with none left the key stays
--       and holds an empty list; an answer with no due job holds an empty object.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_fn      text := 'public.screening_claim(integer,text,uuid,uuid)';
  v_body    text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_job     uuid;
  v_w0      text;
  v_w1      text;
  v_w2      text;
  v_w3      text;
  v_w4      text;
  v_rvz     text;
  v_rvy     text;
  v_rvz2    text;
  v_ans     jsonb;
  v_before  text;
  v_f1      text := '  v_words    jsonb := ''{}''::jsonb;' || chr(10);
  v_f2      text := '    -- the forcing words of that rules version, once: the active words of the market and of every market, each once, by byte order (no code, no kind)' || chr(10)
                 || '    IF NOT v_words ? v_rules THEN' || chr(10)
                 || '      v_words := v_words || jsonb_build_object(v_rules, (' || chr(10)
                 || '        SELECT coalesce(jsonb_agg(x.word ORDER BY x.word COLLATE "C"), ''[]''::jsonb)' || chr(10)
                 || '          FROM (SELECT DISTINCT w.word FROM public.screening_words w' || chr(10)
                 || '                 WHERE w.active AND (w.country_code IS NULL OR w.country_code = v_country)) x));' || chr(10)
                 || '    END IF;' || chr(10);
  v_f3      text := ', ''words'', v_words';
BEGIN
  -- (a) the object
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
     OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (a): the grants or flags of % differ, or the three-argument claim stands', v_fn;
  END IF;
  v_body := replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '');
  IF md5(v_body) IS DISTINCT FROM '34b0ce73eabba02e5817f4534c30568a' THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (a): the claim''s body is not the one this file declares';
  END IF;
  IF position(v_f1 IN v_body) = 0 OR position(v_f2 IN v_body) = 0 OR position(v_f3 IN v_body) = 0
     OR md5(replace(replace(replace(v_body, v_f1, ''), v_f2, ''), v_f3, '')) IS DISTINCT FROM '1a7f1ce43d8f7a8d3e03aef77bc4d526' THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (a): the body is not the replaced one with exactly the three insertions';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b53-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74);
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch markets' free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false), (v_code2, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch markets' own switch rows, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b5_ad(p_name text, p_code text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = p_code AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b53%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b53 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, p_code, 'screening', 'fixed', 100, 'XTS', NULL, NULL, NULL);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b5_ad(text, text, uuid) FROM PUBLIC;
    -- the scratch ads' jobs due again (their lease and tries cleared), so the next claim takes them
    CREATE FUNCTION pg_temp.b5_requeue() RETURNS void LANGUAGE sql AS $rq$
      UPDATE public.screening_jobs j SET state = 'queued', lease_until = NULL, claimed_at = NULL, tries = 0, claim_source = NULL
       WHERE j.item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN ('XZ', 'XY')) AND j.state = 'claimed'
    $rq$;
    REVOKE ALL ON FUNCTION pg_temp.b5_requeue() FROM PUBLIC;
    -- the scratch ads' jobs as they stand (every refusal leaves them as they were)
    CREATE FUNCTION pg_temp.b5_snap() RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(j)::text, ',' ORDER BY j.id) FROM public.screening_jobs j
                            WHERE j.item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN ('XZ', 'XY'))), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.b5_snap() FROM PUBLIC;
    -- the keys of an object, sorted, as one text
    CREATE FUNCTION pg_temp.b5_keys(p_json jsonb) RETURNS text LANGUAGE sql AS $keys$
      SELECT coalesce(string_agg(k, ',' ORDER BY k COLLATE "C"), '') FROM jsonb_object_keys(p_json) k
    $keys$;
    REVOKE ALL ON FUNCTION pg_temp.b5_keys(jsonb) FROM PUBLIC;

    v_ad := pg_temp.b5_ad('one', v_code, v_seller);
    v_ad2 := pg_temp.b5_ad('two', v_code, v_other);
    v_ad3 := pg_temp.b5_ad('three', v_code2, v_seller);
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id IN (v_ad, v_ad2, v_ad3) AND j.state = 'queued') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof: the three scratch ads do not hold one queued job each';
    END IF;

    -- (b) the refusals, each past every earlier one, each leaving every job as it was
    v_before := pg_temp.b5_snap();
    v_ans := public.screening_claim(0, 'scratch-code');
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:limit' OR v_ans ? 'words' OR pg_temp.b5_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (b): a limit out of range answered % or changed a job', v_ans;
    END IF;
    v_ans := public.screening_claim(1, '');
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion' OR v_ans ? 'words' OR pg_temp.b5_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (b): a rules version out of range answered % or changed a job', v_ans;
    END IF;
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    v_ans := public.screening_claim(1, 'scratch-code', v_job, v_ad);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:aim' OR v_ans ? 'words' OR pg_temp.b5_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (b): an aim by a job and an item answered % or changed a job', v_ans;
    END IF;

    -- (c) the answer: the scratch words are random text of the proof's own, never a word of any category
    v_w0 := 'e2e-mig-w0' || substr(v_hex, 1, 10);
    v_w1 := 'e2e-mig-w1' || substr(v_hex, 11, 10);
    v_w2 := 'e2e-mig-w2' || substr(v_hex, 21, 10);
    v_w3 := 'e2e-mig-w3' || substr(v_hex, 1, 5) || substr(v_hex, 27, 5);
    v_w4 := 'e2e-mig-w4' || substr(v_hex, 6, 10);
    -- w0 for every market, w1 for XZ, w2 for XY, w3 for XZ and retired, w1 again for every market (one word once)
    -- e2e-mig- scratch rows only
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w0, NULL), (v_w1, v_code), (v_w2, v_code2), (v_w1, NULL);
    -- e2e-mig- scratch rows only
    INSERT INTO public.screening_words (word, country_code, active, retired_at) VALUES (v_w3, v_code, false, now());
    v_rvz := public.screening_rules_version('scratch-code', v_code);
    v_rvy := public.screening_rules_version('scratch-code', v_code2);
    IF v_rvz = v_rvy THEN RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (c): two markets with different words share a rules version'; END IF;
    v_ans := public.screening_claim(20, 'scratch-code');
    IF pg_temp.b5_keys(v_ans) IS DISTINCT FROM 'jobs,ok,policies,words' OR v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb
       OR jsonb_array_length(v_ans -> 'jobs') <> 3 OR jsonb_typeof(v_ans -> 'words') IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (c): the answer''s keys or jobs are not as declared: %', pg_temp.b5_keys(v_ans);
    END IF;
    IF pg_temp.b5_keys(v_ans -> 'words') IS DISTINCT FROM pg_temp.b5_keys(v_ans -> 'policies')
       OR pg_temp.b5_keys(v_ans -> 'words') IS DISTINCT FROM (SELECT string_agg(k, ',' ORDER BY k COLLATE "C") FROM unnest(ARRAY[v_rvz, v_rvy]) k) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (c): words is not keyed by the rules versions policies is keyed by (two jobs of one market make one key)';
    END IF;
    IF v_ans -> 'words' -> v_rvz IS DISTINCT FROM (SELECT jsonb_agg(x ORDER BY x COLLATE "C") FROM unnest(ARRAY[v_w0, v_w1]) x)
       OR v_ans -> 'words' -> v_rvy IS DISTINCT FROM (SELECT jsonb_agg(x ORDER BY x COLLATE "C") FROM unnest(ARRAY[v_w0, v_w1, v_w2]) x) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (c): a market''s list is not its words and the words for every market, sorted, once each: %', v_ans -> 'words';
    END IF;
    IF position(v_w3 IN v_ans::text) <> 0 OR position(v_w4 IN v_ans::text) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (c): a retired word or a word nobody typed is in the answer';
    END IF;
    IF position(v_w0 IN (v_ans -> 'jobs')::text) <> 0 OR position(v_w1 IN (v_ans -> 'jobs')::text) <> 0 OR position(v_w2 IN (v_ans -> 'jobs')::text) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (c): a scratch word is in a job''s material';
    END IF;

    -- (d) the version moves with the words
    PERFORM pg_temp.b5_requeue();
    -- e2e-mig- scratch rows only
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w4, v_code);
    v_rvz2 := public.screening_rules_version('scratch-code', v_code);
    IF v_rvz2 = v_rvz THEN RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (d): a word typed did not move the rules version'; END IF;
    v_ans := public.screening_claim(20, 'scratch-code');
    IF NOT (v_ans -> 'words') ? v_rvz2 OR (v_ans -> 'words') ? v_rvz
       OR v_ans -> 'words' -> v_rvz2 IS DISTINCT FROM (SELECT jsonb_agg(x ORDER BY x COLLATE "C") FROM unnest(ARRAY[v_w0, v_w1, v_w4]) x)
       OR v_ans -> 'words' -> v_rvy IS DISTINCT FROM (SELECT jsonb_agg(x ORDER BY x COLLATE "C") FROM unnest(ARRAY[v_w0, v_w1, v_w2]) x) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (d): a word typed is not in its market''s list under the new version alone: %', v_ans -> 'words';
    END IF;
    PERFORM pg_temp.b5_requeue();
    -- e2e-mig- scratch rows only: the market's own w1 and the word for every market are both retired
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_w1;
    v_rvz := public.screening_rules_version('scratch-code', v_code);
    v_ans := public.screening_claim(20, 'scratch-code');
    IF v_ans -> 'words' -> v_rvz IS DISTINCT FROM (SELECT jsonb_agg(x ORDER BY x COLLATE "C") FROM unnest(ARRAY[v_w0, v_w4]) x)
       OR position(v_w1 IN v_ans::text) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (d): a retired word is still in the list: %', v_ans -> 'words';
    END IF;
    PERFORM pg_temp.b5_requeue();
    -- e2e-mig- scratch rows only: every word of the market's two lists retired: the key stays, with an empty list
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word LIKE 'e2e-mig-w%' AND active;
    v_rvz := public.screening_rules_version('scratch-code', v_code);
    v_ans := public.screening_claim(20, 'scratch-code');
    IF v_ans -> 'words' -> v_rvz IS DISTINCT FROM '[]'::jsonb OR jsonb_array_length(v_ans -> 'jobs') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (d): a market with no active word has no empty list under its key: %', v_ans -> 'words';
    END IF;
    -- an answer with no due job holds an empty object, and the key stands
    v_ans := public.screening_claim(20, 'scratch-code', NULL, gen_random_uuid());
    IF v_ans -> 'words' IS DISTINCT FROM '{}'::jsonb OR jsonb_array_length(v_ans -> 'jobs') <> 0 OR pg_temp.b5_keys(v_ans) IS DISTINCT FROM 'jobs,ok,policies,words' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof (d): an answer with no due job did not hold an empty words object: %', v_ans;
    END IF;

    RAISE EXCEPTION 'stage2-b5-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b5-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b53-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-s2b53-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     -- e2e-mig- scratch rows only
     OR EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-w%')
     OR to_regprocedure('pg_temp.b5_ad(text,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208160200') ON CONFLICT DO NOTHING;
