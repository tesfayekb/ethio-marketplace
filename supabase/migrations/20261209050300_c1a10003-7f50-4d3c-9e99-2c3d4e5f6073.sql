-- Cursor lane C-1, file 3 of 7 — THE CLAIM WRITES ITS TOKEN, AND A PERSON'S DECISION STANDS ONLY UNTIL A SEVERE RULE IS MADE ACTIVE AFTER IT (brief
-- docs/governance/briefs/cursor-c1.md, Part A; INC-1542, INC-1547, DEC-601).
--   screening_claim(integer, text, uuid, uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the
--   live body (md5 34b0ce73eabba02e5817f4534c30568a) but for the named changes and nothing else, the new body's md5 being 70645a6f009055e6155ea79bd5f8f1ef:
--   1. a variable, v_token, a uuid;
--   2. every release the claim makes (the job done as stale, the job failed) clears claim_token where it clears lease_until;
--   3. the reuse of a decided verdict: a person's decision is reused only when no active severe row of the item's market (its own country or every
--      market) holds a severe_since later than the verdict's created_at; a verdict of another pass is reused when its rules version is the current
--      one, as before;
--   4. the claim writes a new gen_random_uuid() into claim_token in the statement that takes the lease, and the answer carries it as `claim`
--      beside each job (one key per job, as the fingerprint). No other key of any answer moves.
--   The proof shows the difference is exactly those changes: the new body with them put back has the md5 of the body it replaces.
-- K4: the proof's scratch codes are the proof's own, recorded here. Chained after file 2 (the mark 20261209070100); its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209070100') THEN
    RAISE EXCEPTION 'cursor-c1 file 3: the mark 20261209070100 must be applied first';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_jobs'::regclass AND a.attname = 'claim_token' AND NOT a.attisdropped)
     OR NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_policy'::regclass AND a.attname = 'severe_since' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-c1 file 3: file 1 of this task (the columns) must exist';
  END IF;
  IF to_regprocedure('public.screening_claim(integer,text,uuid,uuid)') IS NULL OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 3: the four-argument claim is missing, or the three-argument one stands';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '34b0ce73eabba02e5817f4534c30568a' THEN
    RAISE EXCEPTION 'cursor-c1 file 3: the live body of public.screening_claim is not the one this file redeclares';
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
  v_token    uuid;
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
      -- the staff list of the failure path: hidden work that will not be tried again by itself
      UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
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
  'Cursor lane C-1 (INC-1542, INC-1547): claims due screening jobs (FOR UPDATE SKIP LOCKED), one item only with p_item, a job that names an appeal by its own rule; writes the claim token and answers it as claim beside each job; reuses a person''s decision only until a severe rule is made active after it.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '70645a6f009055e6155ea79bd5f8f1ef' THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  v_sentence text;' || chr(10) || '  v_token    uuid;' || chr(10) || 'BEGIN' || chr(10) || '', ''))) <> 1 * length('  v_sentence text;' || chr(10) || '  v_token    uuid;' || chr(10) || 'BEGIN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'lease_until = NULL, claim_token = NULL', ''))) <> 2 * length('lease_until = NULL, claim_token = NULL') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: change 2 is not present 2 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                  -- DEC-601 (INC-1547): a person''s decision stands until a severe rule of the market is made active after it; a verdict of' || chr(10) || '                  -- the same rules version is reused as before' || chr(10) || '                  AND (CASE WHEN v.pass = ''person''' || chr(10) || '                            THEN NOT EXISTS (SELECT 1 FROM public.screening_policy sp' || chr(10) || '                                              WHERE sp.active AND sp.kind = ''severe'' AND sp.severe_since > v.created_at' || chr(10) || '                                                AND (sp.country_code IS NULL OR sp.country_code = v_country))' || chr(10) || '                            ELSE v.rules_version = v_rules END)) THEN' || chr(10) || '', ''))) <> 1 * length('                  -- DEC-601 (INC-1547): a person''s decision stands until a severe rule of the market is made active after it; a verdict of' || chr(10) || '                  -- the same rules version is reused as before' || chr(10) || '                  AND (CASE WHEN v.pass = ''person''' || chr(10) || '                            THEN NOT EXISTS (SELECT 1 FROM public.screening_policy sp' || chr(10) || '                                              WHERE sp.active AND sp.kind = ''severe'' AND sp.severe_since > v.created_at' || chr(10) || '                                                AND (sp.country_code IS NULL OR sp.country_code = v_country))' || chr(10) || '                            ELSE v.rules_version = v_rules END)) THEN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: change 3 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    -- INC-1542: the claim''s own token, written in the statement that takes the lease and answered beside the job' || chr(10) || '    v_token := gen_random_uuid();' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''claimed'', tries = j.tries + 1,', ''))) <> 1 * length('    -- INC-1542: the claim''s own token, written in the statement that takes the lease and answered beside the job' || chr(10) || '    v_token := gen_random_uuid();' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''claimed'', tries = j.tries + 1,') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: change 4 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'heartbeat_at = now(), claim_token = v_token' || chr(10) || '     WHERE j.id = v_job.id;' || chr(10) || '    v_out := v_out', ''))) <> 1 * length('heartbeat_at = now(), claim_token = v_token' || chr(10) || '     WHERE j.id = v_job.id;' || chr(10) || '    v_out := v_out') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: change 5 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '''job'', v_job.id, ''claim'', v_token, ''kind'', v_job.item_kind,', ''))) <> 1 * length('''job'', v_job.id, ''claim'', v_token, ''kind'', v_job.item_kind,') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: change 6 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '''job'', v_job.id, ''claim'', v_token, ''kind'', v_job.item_kind,', '''job'', v_job.id, ''kind'', v_job.item_kind,');
  v_src := replace(v_src, 'heartbeat_at = now(), claim_token = v_token' || chr(10) || '     WHERE j.id = v_job.id;' || chr(10) || '    v_out := v_out', 'heartbeat_at = now()' || chr(10) || '     WHERE j.id = v_job.id;' || chr(10) || '    v_out := v_out');
  v_src := replace(v_src, '    -- INC-1542: the claim''s own token, written in the statement that takes the lease and answered beside the job' || chr(10) || '    v_token := gen_random_uuid();' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''claimed'', tries = j.tries + 1,', '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''claimed'', tries = j.tries + 1,');
  v_src := replace(v_src, '                  -- DEC-601 (INC-1547): a person''s decision stands until a severe rule of the market is made active after it; a verdict of' || chr(10) || '                  -- the same rules version is reused as before' || chr(10) || '                  AND (CASE WHEN v.pass = ''person''' || chr(10) || '                            THEN NOT EXISTS (SELECT 1 FROM public.screening_policy sp' || chr(10) || '                                              WHERE sp.active AND sp.kind = ''severe'' AND sp.severe_since > v.created_at' || chr(10) || '                                                AND (sp.country_code IS NULL OR sp.country_code = v_country))' || chr(10) || '                            ELSE v.rules_version = v_rules END)) THEN' || chr(10) || '', '                  AND (v.pass = ''person'' OR v.rules_version = v_rules)) THEN' || chr(10) || '');
  v_src := replace(v_src, 'lease_until = NULL, claim_token = NULL', 'lease_until = NULL');
  v_src := replace(v_src, '  v_sentence text;' || chr(10) || '  v_token    uuid;' || chr(10) || 'BEGIN' || chr(10) || '', '  v_sentence text;' || chr(10) || 'BEGIN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '34b0ce73eabba02e5817f4534c30568a' THEN
    RAISE EXCEPTION 'cursor-c1 file 3 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to the browser roles, definer, volatile, the search path pinned, the service role's alone; the body is the one declared.
--   (b) the refusals, each past every earlier one: a limit out of range, a rules version out of range, an aim by a job and an item together; each
--       answers its code and changes no job.
--   (c) the token: a claim answers `claim` beside the job and the job's row holds it, with a lease of 120 seconds; a second claim of the same job
--       (its lease past) answers another token and the row holds that one; a job released as stale and a job released as failed hold no token.
--   (d) the reuse: a person's decision of a scratch ad is reused (stage apply) until a severe row is made active after it in the ad's own market or
--       in every market (stage rules); an inactive severe row, a severe row of another market and a retired severe row change nothing; a person's
--       decision made after the severe row is reused; a verdict of the same rules version is reused whatever the severe rows, and one of another
--       version is not.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_ad4     uuid;
  v_t0      timestamptz;
  v_job4    uuid;
  v_job     uuid;
  v_job2    uuid;
  v_job3    uuid;
  v_ans     jsonb;
  v_c1      text;
  v_c2      text;
  v_fp      text;
  v_rules   text;
  v_before  text;
  v_body    text;
BEGIN
  -- (a) the object
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
     OR to_regprocedure('public.screening_claim(integer,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 3 proof (a): the grants or flags of the claim differ, or the three-argument claim stands';
  END IF;
  v_body := replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure), chr(13), '');
  IF md5(v_body) IS DISTINCT FROM '70645a6f009055e6155ea79bd5f8f1ef' THEN
    RAISE EXCEPTION 'cursor-c1 file 3 proof (a): the claim''s body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-c1f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 3 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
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
    -- each scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.c1_ad(p_name text, p_code text, p_seller uuid, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = p_code AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-c1f3-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-c1f3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, p_code, p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status = 'active' THEN now() END, CASE WHEN p_status = 'active' THEN now() END,
              CASE WHEN p_status = 'active' THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.c1_ad(text, text, uuid, text) FROM PUBLIC;
    -- a job's row as one text (a refusal leaves it as it was)
    CREATE FUNCTION pg_temp.c1_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.c1_snap(uuid) FROM PUBLIC;

    v_ad := pg_temp.c1_ad('one', v_code, v_seller);
    v_ad2 := pg_temp.c1_ad('two', v_code, v_other);
    v_ad3 := pg_temp.c1_ad('three', v_code, v_seller);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    SELECT j.id INTO v_job2 FROM public.screening_jobs j WHERE j.item_id = v_ad2;
    SELECT j.id INTO v_job3 FROM public.screening_jobs j WHERE j.item_id = v_ad3;
    IF v_job IS NULL OR v_job2 IS NULL OR v_job3 IS NULL THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof: a scratch ad holds no job';
    END IF;

    -- (b) the refusals, each past every earlier one, each leaving the job as it was
    v_before := pg_temp.c1_snap(v_job);
    v_ans := public.screening_claim(0, 'scratch-code', v_job);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:limit' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (b): a limit out of range answered % or changed the job', v_ans;
    END IF;
    v_ans := public.screening_claim(1, '', v_job);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:rulesVersion' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (b): a rules version out of range answered % or changed the job', v_ans;
    END IF;
    v_ans := public.screening_claim(1, 'scratch-code', v_job, v_ad);
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:aim' OR pg_temp.c1_snap(v_job) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (b): an aim by a job and an item answered % or changed the job', v_ans;
    END IF;

    -- (c) the token
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    IF (v_ans -> 'jobs' -> 0 ->> 'job')::uuid IS DISTINCT FROM v_job OR jsonb_array_length(v_ans -> 'jobs') <> 1 THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (c): the claim did not answer the one job aimed at: %', v_ans;
    END IF;
    v_c1 := v_ans -> 'jobs' -> 0 ->> 'claim';
    IF v_c1 IS NULL OR v_c1 !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       OR (SELECT string_agg(k, ',' ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_ans -> 'jobs' -> 0) k)
          IS DISTINCT FROM 'claim,fingerprint,item,job,kind,material,rules_version,stage' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (c): the job entry''s keys or its claim are not as declared: %', v_ans -> 'jobs' -> 0;
    END IF;
    IF (SELECT j.claim_token::text FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM v_c1
       OR (SELECT j.state FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM 'claimed'
       OR (SELECT j.lease_until - now() FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM interval '120 seconds' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (c): the job''s row does not hold the answered token with a lease of 120 seconds';
    END IF;
    -- its lease past, the job is claimed again: another token, and the row holds that one
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job;
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    v_c2 := v_ans -> 'jobs' -> 0 ->> 'claim';
    IF v_c2 IS NULL OR v_c2 = v_c1 OR (SELECT j.claim_token::text FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM v_c2 THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (c): a second claim did not make another token: % then %', v_c1, v_c2;
    END IF;
    -- a job released as stale holds no token: its ad is not in review (a live scratch ad, a job leased with a token and its lease past)
    v_ad4 := pg_temp.c1_ad('five', v_code, v_seller, 'active');
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, claim_token, claimed_at, lease_until)
    VALUES ('listing', v_ad4, v_ad4, 'claimed', gen_random_uuid(), now() - interval '10 seconds', now() - interval '1 second')
    RETURNING id INTO v_job4;
    v_ans := public.screening_claim(1, 'scratch-code', v_job4);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0
       OR (SELECT j.state || ':' || j.outcome || ':' || coalesce(j.claim_token::text, 'none') FROM public.screening_jobs j WHERE j.id = v_job4) IS DISTINCT FROM 'done:stale:none' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (c): a job released as stale did not drop its token';
    END IF;
    -- a job released as failed holds no token: its tries are spent
    v_ans := public.screening_claim(1, 'scratch-code', v_job2);
    v_c1 := v_ans -> 'jobs' -> 0 ->> 'claim';
    IF v_c1 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 3 proof (c): the second scratch job was not claimed'; END IF;
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second', tries = 99 WHERE id = v_job2;
    v_ans := public.screening_claim(1, 'scratch-code', v_job2);
    IF jsonb_array_length(v_ans -> 'jobs') <> 0
       OR (SELECT j.state || ':' || j.outcome || ':' || coalesce(j.claim_token::text, 'none') FROM public.screening_jobs j WHERE j.id = v_job2) IS DISTINCT FROM 'failed:failed:none' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (c): a job released as failed did not drop its token';
    END IF;

    -- (d) the reuse, on the third scratch ad (its job back to the queue before each claim)
    v_fp := public.screening_fingerprint('listing', v_ad3);
    -- a person's decision made after every severe row that stands today and before the scratch rows made active below (which take now())
    SELECT greatest(coalesce(max(sp.severe_since), now() - interval '1 hour'), now() - interval '1 hour') + interval '1 millisecond' INTO v_t0
      FROM public.screening_policy sp WHERE sp.active AND sp.kind = 'severe';
    IF v_t0 >= now() THEN RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a severe row was made active in this very moment'; END IF;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version, created_at)
    VALUES ('listing', v_ad3, v_ad3, 'person', v_fp, 'pass', 'person', v_t0);
    CREATE FUNCTION pg_temp.c1_stage(p_job uuid) RETURNS text LANGUAGE plpgsql AS $st$
    DECLARE
      v_out jsonb;
    BEGIN
      UPDATE public.screening_jobs SET state = 'queued', stage = 'rules', fingerprint = NULL, claimed_at = NULL, lease_until = NULL, tries = 0, run_after = now() WHERE id = p_job;
      v_out := public.screening_claim(1, 'scratch-code', p_job);
      RETURN coalesce(v_out -> 'jobs' -> 0 ->> 'stage', 'none');
    END
    $st$;
    REVOKE ALL ON FUNCTION pg_temp.c1_stage(uuid) FROM PUBLIC;
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a person''s decision of the ad was not reused with no severe row after it';
    END IF;
    -- an inactive severe row of the ad's market, a severe row of another market, made active: nothing changes until the ad's own market
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES ('e2e_mig_c1_sv', 'severe', v_code, false);
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): an inactive severe row stopped the reuse';
    END IF;
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES ('e2e_mig_c1_sv2', 'severe', v_code2, true);
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a severe row of another market stopped the reuse';
    END IF;
    UPDATE public.screening_policy SET active = true WHERE code = 'e2e_mig_c1_sv';
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a severe row of the ad''s market made active after the decision did not stop the reuse';
    END IF;
    -- retired again: the decision stands again
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_c1_sv';
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a retired severe row still stopped the reuse';
    END IF;
    -- a severe row for every market, made active
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES ('e2e_mig_c1_sv3', 'severe', NULL, true);
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a severe row for every market made active after the decision did not stop the reuse';
    END IF;
    -- a person's decision made after the severe row (the clock's tick ahead of it) stands
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version, created_at)
    VALUES ('listing', v_ad3, v_ad3, 'person', v_fp, 'pass', 'person', now() + interval '1 hour');
    IF pg_temp.c1_stage(v_job3) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a person''s decision made after the severe row was not reused';
    END IF;
    -- a verdict of the same rules version, another pass, on the second scratch ad's market: reused whatever the severe rows; another version is not
    v_ad2 := pg_temp.c1_ad('four', v_code, v_other);
    SELECT j.id INTO v_job2 FROM public.screening_jobs j WHERE j.item_id = v_ad2 AND j.state = 'queued';
    v_fp := public.screening_fingerprint('listing', v_ad2);
    v_rules := public.screening_rules_version('scratch-code', v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version)
    VALUES ('listing', v_ad2, v_ad2, 'second', v_fp, 'pass', 'e2e-other-version');
    IF pg_temp.c1_stage(v_job2) IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a verdict of another rules version was reused';
    END IF;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version)
    VALUES ('listing', v_ad2, v_ad2, 'second', v_fp, 'pass', v_rules);
    IF pg_temp.c1_stage(v_job2) IS DISTINCT FROM 'apply' THEN
      RAISE EXCEPTION 'cursor-c1 file 3 proof (d): a verdict of the same rules version was not reused while a severe row stands';
    END IF;

    RAISE EXCEPTION 'cursor-c1-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-c1-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-c1f3-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-c1f3-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     OR to_regprocedure('pg_temp.c1_ad(text,text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 3 proof: the rollback left a scratch row';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_c1_%') THEN
    RAISE EXCEPTION 'cursor-c1 file 3 proof: the rollback left a scratch policy row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209070200') ON CONFLICT DO NOTHING;
