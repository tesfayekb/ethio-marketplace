-- e2e-areas: admin-screening
-- Cursor stage 2, pull request B, part 2, task B6, file 4 of 6 — THE RECORD DOOR ADMITS A PHOTOS CODE ONLY FOR A PHOTO THE UPLOAD CHECK DOUBTED, AT THE
-- PASSES THAT READ PHOTOS (brief docs/governance/briefs/cursor-stage2-b6.md, Part A, covered item 4; DEC-446, DEC-550).
--   screening_record(uuid, text, text, jsonb, uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags, comment and grants), byte for
--   byte the live body (md5 ee043849b6c77b67c578ced287dfa520, cursor lane C-1 file 4) but for the named change and nothing else, the new body's md5
--   being e0ea7f93eb7367253b7fb074a118c24d:
--   1. after the check that every code is on the rulebook the job was given (badValue:code), a code whose box is `photos` is admitted only at the
--      passes second and appeal, and only when its evidence is the label of a doubted photo of the job's material — the text `photo ` and the photo's
--      display order, as the material (screening_material, file 2) lists it. Any other `photos` code answers badValue:evidence with nothing written:
--      one at the pass rules or first (neither reads a photo), one naming a photo that is not doubted (held, decided, never reviewed), one naming a
--      label no photo holds, one whose text is not exactly the label. One refused code refuses the whole answer. A verdict's fit.photos is recorded as
--      any fit is (screening_fit_ok, file 1) and is never a refusal by itself (D154 B3: relevance is a warning); a code of another box is judged as before.
--   The proof shows the difference is exactly that change: the new body with it put back has the md5 of the body it replaces.
-- No new refusal code: badValue:evidence is already on the door's list. The door's one caller, the screening worker's record call
-- (src/server/screening/worker.ts, `deps.doors.record`, three places, through src/server/screening/doors.ts), logs any refusal other than staleJob
-- ("screening job <id> <pass> refused <code>") and leaves the job as it stood; it comes back when its lease passes. The browser helpers that call the
-- door (e2e/helpers/screening-moves.ts, e2e/helpers/screening-judge.ts) record codes of the box title only, which this change does not judge.
-- K4: the proof's scratch codes (XZ), currency (XTS) and partition word are the proof's own, recorded here. Chained after file 3 of this task (the mark
-- 20261209190200); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190200') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4: the mark 20261209190200 (cursor-stage2-b6, file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)') IS NULL OR to_regprocedure('public.screening_material(text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4: the record door and the material function must exist';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure)
     IS DISTINCT FROM '969fd7e39ceb5eb31d0a04e64195e263' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4: the live body of public.screening_material is not the one file 2 of this task declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure)
     IS DISTINCT FROM 'ee043849b6c77b67c578ced287dfa520' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4: the live body of public.screening_record is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job           public.screening_jobs%ROWTYPE;
  v_key           text;
  v_country       text;
  v_codes         jsonb := '[]'::jsonb;
  v_risk          numeric;
  v_lang          text;
  v_fit           jsonb;
  v_forced        boolean := false;
  v_model         text;
  v_model_version text;
  v_rules         text;
  v_blocked       boolean := false;
  v_route         jsonb;
  v_verdict       uuid;
  v_next          text;
BEGIN
  IF p_answer IS NULL OR jsonb_typeof(p_answer) IS DISTINCT FROM 'object' THEN
    PERFORM public.door_refuse('badShape', 'answer');
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed' OR v_job.fingerprint IS DISTINCT FROM p_fingerprint
     -- INC-1542: the holder of the live claim alone records: its token, and a lease still running
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim
     OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF p_pass IS DISTINCT FROM v_job.stage OR p_pass NOT IN ('rules', 'first', 'second', 'appeal') THEN
    PERFORM public.door_refuse('badValue', 'pass');
  END IF;
  v_country := public.screening_item_country(v_job.item_kind, v_job.item_id);

  IF p_answer ? 'failed' THEN
    -- the gateway's own reasons; no verdict, a try already counted by the claim
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> 'failed' THEN PERFORM public.door_refuse('badShape', left(v_key, 40)); END IF;
    END LOOP;
    IF jsonb_typeof(p_answer -> 'failed') IS DISTINCT FROM 'string'
       OR (p_answer ->> 'failed') NOT IN ('reserved', 'featureOff', 'budget', 'unavailable', 'timeout', 'providerError', 'unusableAnswer') THEN
      PERFORM public.door_refuse('badValue', 'reason');
    END IF;
    UPDATE public.screening_jobs j
       SET state = 'queued', last_failure = p_answer ->> 'failed', run_after = now() + j.tries * interval '1 minute',
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = now()
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'next', 'retry');
  END IF;

  IF p_answer ? 'blocked' THEN
    -- the provider blocked the content: held as severe (INC-1270)
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> ALL (ARRAY['blocked', 'model', 'model_version', 'rules_version']) THEN PERFORM public.door_refuse('badShape', left(v_key, 40)); END IF;
    END LOOP;
    IF p_answer -> 'blocked' IS DISTINCT FROM 'true'::jsonb THEN PERFORM public.door_refuse('badValue', 'blocked'); END IF;
    IF p_pass = 'rules' THEN PERFORM public.door_refuse('badValue', 'pass'); END IF;
    v_blocked := true;
    v_codes := '[{"code":"provider_block","box":"all","evidence":""}]'::jsonb;
  ELSE
    FOR v_key IN SELECT jsonb_object_keys(p_answer) LOOP
      IF v_key <> ALL (ARRAY['codes', 'risk', 'language', 'fit', 'forced_second', 'model', 'model_version', 'rules_version']) THEN
        PERFORM public.door_refuse('badShape', left(v_key, 40));
      END IF;
    END LOOP;
    IF p_answer ? 'codes' THEN v_codes := p_answer -> 'codes'; END IF;
    IF NOT public.screening_codes_ok(v_codes) THEN PERFORM public.door_refuse('badShape', 'codes'); END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c
                WHERE NOT EXISTS (SELECT 1 FROM public.screening_policy p
                                   WHERE p.code = c ->> 'code' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country))) THEN
      PERFORM public.door_refuse('badValue', 'code');
    END IF;
    -- B6: a code of the box photos names, by its label (the text photo and the display order), a photo the upload check doubted, and only the passes
    -- that read photos (second, appeal) take one; any other photos code is refused with nothing written
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c WHERE c ->> 'box' = 'photos')
       AND (p_pass NOT IN ('second', 'appeal')
            OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c
                        WHERE c ->> 'box' = 'photos'
                          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> 'judge' -> 'photos', '[]'::jsonb)) ph
                                           WHERE (ph ->> 'doubted')::boolean AND c ->> 'evidence' = 'photo ' || (ph ->> 'order')))) THEN
      PERFORM public.door_refuse('badValue', 'evidence');
    END IF;
    IF p_pass = 'rules' THEN
      IF p_answer ? 'risk' THEN PERFORM public.door_refuse('badShape', 'risk'); END IF;
    ELSE
      IF jsonb_typeof(p_answer -> 'risk') IS DISTINCT FROM 'number' THEN PERFORM public.door_refuse('badValue', 'risk'); END IF;
      v_risk := round((p_answer ->> 'risk')::numeric, 3);
      IF v_risk < 0 OR v_risk > 1 THEN PERFORM public.door_refuse('badValue', 'risk'); END IF;
    END IF;
    IF p_answer ? 'language' THEN
      IF jsonb_typeof(p_answer -> 'language') IS DISTINCT FROM 'string' OR (p_answer ->> 'language') !~ '^[a-z]{2,8}$' THEN
        PERFORM public.door_refuse('badValue', 'language');
      END IF;
      v_lang := p_answer ->> 'language';
    END IF;
    IF p_answer ? 'fit' THEN
      -- INC-1543: a fit is the closed shape screening_fit_ok judges, the rule the table's CHECK holds too
      IF NOT public.screening_fit_ok(p_answer -> 'fit') THEN PERFORM public.door_refuse('badValue', 'fit'); END IF;
      v_fit := p_answer -> 'fit';
    END IF;
    IF p_answer ? 'forced_second' THEN
      IF p_pass <> 'rules' THEN PERFORM public.door_refuse('badShape', 'forced_second'); END IF;
      IF jsonb_typeof(p_answer -> 'forced_second') IS DISTINCT FROM 'boolean' THEN PERFORM public.door_refuse('badValue', 'forced'); END IF;
      v_forced := (p_answer ->> 'forced_second')::boolean;
    END IF;
  END IF;

  IF p_answer ? 'model' THEN
    IF jsonb_typeof(p_answer -> 'model') IS DISTINCT FROM 'string' OR char_length(p_answer ->> 'model') NOT BETWEEN 1 AND 80 THEN
      PERFORM public.door_refuse('badValue', 'model');
    END IF;
    v_model := p_answer ->> 'model';
  END IF;
  IF p_answer ? 'model_version' THEN
    IF jsonb_typeof(p_answer -> 'model_version') IS DISTINCT FROM 'string' OR char_length(p_answer ->> 'model_version') NOT BETWEEN 1 AND 80 THEN
      PERFORM public.door_refuse('badValue', 'modelVersion');
    END IF;
    v_model_version := p_answer ->> 'model_version';
  END IF;
  IF jsonb_typeof(p_answer -> 'rules_version') IS DISTINCT FROM 'string' OR char_length(p_answer ->> 'rules_version') NOT BETWEEN 1 AND 60 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  v_rules := p_answer ->> 'rules_version';

  v_route := public.screening_route(p_job, p_pass, v_codes, v_risk, v_lang);
  INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, language, fit, blocked, decision,
                                         rules_version, model, model_version, created_at)
  VALUES (v_job.item_kind, v_job.item_id, v_job.listing_id, p_job, p_pass, v_job.fingerprint, v_risk, v_codes, v_lang, v_fit, v_blocked,
          v_route ->> 'decision', v_rules, v_model, v_model_version, clock_timestamp())
  RETURNING id INTO v_verdict;
  IF v_route ->> 'reading' IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict, v_route ->> 'reading');
  END IF;
  v_next := CASE WHEN v_route ? 'decision' THEN 'apply' ELSE v_route ->> 'next' END;
  UPDATE public.screening_jobs j
     SET stage = v_next, forced_second = CASE WHEN p_pass = 'rules' THEN v_forced ELSE j.forced_second END,
         lease_until = now() + interval '120 seconds', heartbeat_at = now()
   WHERE j.id = p_job;
  RETURN jsonb_strip_nulls(jsonb_build_object('ok', true, 'next', v_next, 'decision', v_route ->> 'decision', 'verdict', v_verdict));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_record', NULL, SQLERRM);
END
$function$;

COMMENT ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) IS
  'Cursor stage 2 A1, B3, B6, cursor lane C-1: records one pass (rules, first, second or appeal) of a claimed job for the holder of its live claim alone (its token) — the answer''s shape, the route''s decision, the verdict and its reading; a code of the box photos is admitted only at the passes second and appeal and only for a photo the upload check doubted, named by its label; a failed call queues the job again. Service role only.';
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'e0ea7f93eb7367253b7fb074a118c24d' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    -- B6: a code of the box photos names, by its label (the text photo and the display order), a photo the upload check doubted, and only the passes' || chr(10) || '    -- that read photos (second, appeal) take one; any other photos code is refused with nothing written' || chr(10) || '    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c WHERE c ->> ''box'' = ''photos'')' || chr(10) || '       AND (p_pass NOT IN (''second'', ''appeal'')' || chr(10) || '            OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c' || chr(10) || '                        WHERE c ->> ''box'' = ''photos''' || chr(10) || '                          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> ''judge'' -> ''photos'', ''[]''::jsonb)) ph' || chr(10) || '                                           WHERE (ph ->> ''doubted'')::boolean AND c ->> ''evidence'' = ''photo '' || (ph ->> ''order'')))) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''evidence'');' || chr(10) || '    END IF;' || chr(10), ''))) <> 1 * length('    -- B6: a code of the box photos names, by its label (the text photo and the display order), a photo the upload check doubted, and only the passes' || chr(10) || '    -- that read photos (second, appeal) take one; any other photos code is refused with nothing written' || chr(10) || '    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c WHERE c ->> ''box'' = ''photos'')' || chr(10) || '       AND (p_pass NOT IN (''second'', ''appeal'')' || chr(10) || '            OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c' || chr(10) || '                        WHERE c ->> ''box'' = ''photos''' || chr(10) || '                          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> ''judge'' -> ''photos'', ''[]''::jsonb)) ph' || chr(10) || '                                           WHERE (ph ->> ''doubted'')::boolean AND c ->> ''evidence'' = ''photo '' || (ph ->> ''order'')))) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''evidence'');' || chr(10) || '    END IF;' || chr(10)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- B6: a code of the box photos names, by its label (the text photo and the display order), a photo the upload check doubted, and only the passes' || chr(10) || '    -- that read photos (second, appeal) take one; any other photos code is refused with nothing written' || chr(10) || '    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c WHERE c ->> ''box'' = ''photos'')' || chr(10) || '       AND (p_pass NOT IN (''second'', ''appeal'')' || chr(10) || '            OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_codes) c' || chr(10) || '                        WHERE c ->> ''box'' = ''photos''' || chr(10) || '                          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> ''judge'' -> ''photos'', ''[]''::jsonb)) ph' || chr(10) || '                                           WHERE (ph ->> ''doubted'')::boolean AND c ->> ''evidence'' = ''photo '' || (ph ->> ''order'')))) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''evidence'');' || chr(10) || '    END IF;' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM 'ee043849b6c77b67c578ced287dfa520' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4 post: the body differs from the old one by more than the named change';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the signature stands, closed to the browser roles, definer, volatile, the search path pinned, its body the one declared.
--   (b) admitted: on a scratch ad with five photos, by display order — 1 doubted (unsure), 2 held, 3 never reviewed, 4 doubted (fail, a stored code),
--       5 reviewed and decided — a photos code naming photo 1 and one naming photo 4 are recorded at the pass second (the verdict holds the codes and
--       fit.photos as sent, the job moves to apply) and the pass appeal; a code of another box naming photo 2 as evidence is recorded as before; a fit
--       with photos yes, no and unsure is recorded, and a fit with a photos word that is none of the three, or with photos and no category, is
--       badValue:fit.
--   (c) refused, each answering badValue:evidence with the job's row and the verdicts exactly as they were: a photo that is held, never reviewed or
--       decided; a label no photo holds; the label with another case, spacing, zero padding or a line break; a bare number; an empty text; one good
--       code beside one bad code; the doubted label itself at the passes rules and first. A photos code that is not on the rulebook is badValue:code
--       (the earlier check answers first).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_pol     text := 'e2e_mig_s2b6_ph';
  v_c       jsonb;
  v_job     uuid;
  v_tok     uuid;
  v_fp      text;
  v_ans     jsonb;
  v_before  text;
  v_ev      text;
  v_pair    text[];
BEGIN
  -- (a) the object
  IF to_regprocedure('public.screening_record(uuid,text,text,jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (a): an old signature stands';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure)
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'e0ea7f93eb7367253b7fb074a118c24d' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (a): the record door is not closed to the browser roles, or its flags or body differ';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b6f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the one rulebook line the proof's codes name, the scratch market's own
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (v_pol, 'fixable', v_code, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b6_ad(p_name text) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b6f4-%'),
              (SELECT c.id FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b6f4-%' AND c.name_en LIKE '% leaf'),
              (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'),
              'e2e-mig-s2b6f4 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', 'screening', 'fixed', 100, 'XTS');
      INSERT INTO public.listing_locations (listing_id, location_id, position)
      VALUES (v_id, (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'), 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b6_ad(text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b6_photo(p_ad uuid, p_order integer, p_label text DEFAULT NULL, p_decided boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql AS $ph$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
      VALUES (v_id, p_ad, 'e2e-mig-s2b6/' || v_id::text,
              jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_id::text || '/card.webp')), p_order, true, true);
      IF p_label IS NOT NULL THEN
        INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label, code, evidence, decided_at, decision)
        VALUES (v_id, p_ad, p_label, CASE WHEN p_label = 'fail' THEN 'violence' END, NULL,
                CASE WHEN p_decided THEN now() END, CASE WHEN p_decided THEN 'allowed' END);
      END IF;
      RETURN v_id;
    END
    $ph$;
    REVOKE ALL ON FUNCTION pg_temp.b6_photo(uuid, integer, text, boolean) FROM PUBLIC;
    -- one scratch ad with the five photos, its job claimed and set at the stage asked: {ad, job, token, fp}
    CREATE FUNCTION pg_temp.b6_claimed(p_name text, p_stage text) RETURNS jsonb LANGUAGE plpgsql AS $cl$
    DECLARE v_ad uuid; v_job uuid; v_ans jsonb;
    BEGIN
      v_ad := pg_temp.b6_ad(p_name);
      PERFORM pg_temp.b6_photo(v_ad, 1, 'unsure');
      PERFORM pg_temp.b6_photo(v_ad, 2, 'held');
      PERFORM pg_temp.b6_photo(v_ad, 3);
      PERFORM pg_temp.b6_photo(v_ad, 4, 'fail');
      PERFORM pg_temp.b6_photo(v_ad, 5, 'unsure', true);
      SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
      v_ans := public.screening_claim(1, 'scratch-code', v_job);
      IF (v_ans -> 'jobs' -> 0 ->> 'job') IS DISTINCT FROM v_job::text OR (v_ans -> 'jobs' -> 0 ->> 'claim') IS NULL THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof: the scratch job was not claimed: %', v_ans;
      END IF;
      UPDATE public.screening_jobs SET stage = p_stage WHERE id = v_job;
      RETURN jsonb_build_object('ad', v_ad, 'job', v_job, 'token', v_ans -> 'jobs' -> 0 ->> 'claim', 'fp', v_ans -> 'jobs' -> 0 ->> 'fingerprint');
    END
    $cl$;
    REVOKE ALL ON FUNCTION pg_temp.b6_claimed(text, text) FROM PUBLIC;
    -- a job's row and its verdicts as one text (a refusal leaves both as they were)
    CREATE FUNCTION pg_temp.b6_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), '')
                 || ':' || (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = p_job)::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.b6_snap(uuid) FROM PUBLIC;
    -- one code of the scratch rulebook line
    CREATE FUNCTION pg_temp.b6_code(p_box text, p_evidence text) RETURNS jsonb LANGUAGE sql AS $code$
      SELECT jsonb_build_object('code', 'e2e_mig_s2b6_ph', 'box', p_box, 'evidence', p_evidence)
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b6_code(text, text) FROM PUBLIC;
    -- the answer a pass records: the codes, the fit asked (null: none), and a risk but at the pass rules
    CREATE FUNCTION pg_temp.b6_answer(p_pass text, p_codes jsonb, p_fit jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE sql AS $an$
      SELECT jsonb_build_object('rules_version', 'e2e-rules', 'codes', p_codes)
             || CASE WHEN p_pass = 'rules' THEN '{}'::jsonb ELSE jsonb_build_object('risk', 0.5) END
             || CASE WHEN p_fit IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('fit', p_fit) END
    $an$;
    REVOKE ALL ON FUNCTION pg_temp.b6_answer(text, jsonb, jsonb) FROM PUBLIC;

    -- (b) admitted: the pass second, two doubted labels named, fit.photos recorded as sent
    v_c := pg_temp.b6_claimed('second', 'second');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'second',
               pg_temp.b6_answer('second', jsonb_build_array(pg_temp.b6_code('photos', 'photo 1'), pg_temp.b6_code('photos', 'photo 4')),
                                 '{"category": "yes", "photos": "no"}'::jsonb), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'next' IS DISTINCT FROM 'apply'
       OR (SELECT v.codes FROM public.screening_verdicts v WHERE v.job_id = v_job)
          IS DISTINCT FROM jsonb_build_array(pg_temp.b6_code('photos', 'photo 1'), pg_temp.b6_code('photos', 'photo 4'))
       OR (SELECT v.fit FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM '{"category": "yes", "photos": "no"}'::jsonb
       OR (SELECT v.pass FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM 'second' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (b): the doubted labels were not recorded at the pass second: %', v_ans;
    END IF;
    -- the pass appeal takes the same
    v_c := pg_temp.b6_claimed('appeal', 'appeal');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'appeal',
               pg_temp.b6_answer('appeal', jsonb_build_array(pg_temp.b6_code('photos', 'photo 1'))), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT v.codes FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM jsonb_build_array(pg_temp.b6_code('photos', 'photo 1'))
       OR (SELECT v.pass FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM 'appeal' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (b): a doubted label was not recorded at the pass appeal: %', v_ans;
    END IF;
    -- a code of another box is judged as before: its evidence may be any text, a photo's label too
    v_c := pg_temp.b6_claimed('other box', 'second');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_ans := public.screening_record(v_job, v_fp, 'second',
               pg_temp.b6_answer('second', jsonb_build_array(pg_temp.b6_code('title', 'photo 2'), pg_temp.b6_code('description', 'anything'))), v_tok);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT jsonb_array_length(v.codes) FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (b): a code of another box was judged by the photos rule: %', v_ans;
    END IF;
    -- fit.photos: each of the three words recorded with no code; a word outside them, and photos with no category, are the fit's own refusal
    FOREACH v_ev IN ARRAY ARRAY['yes', 'no', 'unsure'] LOOP
      v_c := pg_temp.b6_claimed('fit ' || v_ev, 'second');
      v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
      v_ans := public.screening_record(v_job, v_fp, 'second',
                 pg_temp.b6_answer('second', '[]'::jsonb, jsonb_build_object('category', 'yes', 'photos', v_ev)), v_tok);
      IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
         OR (SELECT v.fit FROM public.screening_verdicts v WHERE v.job_id = v_job) IS DISTINCT FROM jsonb_build_object('category', 'yes', 'photos', v_ev) THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (b): fit.photos % was not recorded as sent: %', v_ev, v_ans;
      END IF;
    END LOOP;
    v_c := pg_temp.b6_claimed('fit refused', 'second');
    v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
    v_before := pg_temp.b6_snap(v_job);
    FOR v_ans IN SELECT x FROM (VALUES
        (public.screening_record(v_job, v_fp, 'second', pg_temp.b6_answer('second', '[]'::jsonb, '{"category": "yes", "photos": "maybe"}'::jsonb), v_tok)),
        (public.screening_record(v_job, v_fp, 'second', pg_temp.b6_answer('second', '[]'::jsonb, '{"photos": "yes"}'::jsonb), v_tok)),
        (public.screening_record(v_job, v_fp, 'second', pg_temp.b6_answer('second', '[]'::jsonb, '{"category": "yes", "photos": null}'::jsonb), v_tok)),
        (public.screening_record(v_job, v_fp, 'second', pg_temp.b6_answer('second', '[]'::jsonb, '{"category": "yes", "photos": "yes", "more": "yes"}'::jsonb), v_tok))) AS t(x)
    LOOP
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:fit' OR pg_temp.b6_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (b): a fit out of shape answered % or changed the job', v_ans;
      END IF;
    END LOOP;

    -- (c) refused, at the passes second and appeal, one claimed job each: nothing else changes with a refusal
    FOREACH v_ev IN ARRAY ARRAY['second', 'appeal'] LOOP
      v_c := pg_temp.b6_claimed('refuse ' || v_ev, v_ev);
      v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
      v_before := pg_temp.b6_snap(v_job);
      FOR v_pair IN
        SELECT ARRAY[t.w] FROM (VALUES ('photo 2'), ('photo 3'), ('photo 5'), ('photo 9'), ('Photo 1'), ('photo  1'), ('photo 1 '), (' photo 1'),
                                       ('photo 01'), ('photo 1' || chr(10)), ('photo1'), ('1'), (''), ('photo 1, photo 4')) AS t(w)
      LOOP
        v_ans := public.screening_record(v_job, v_fp, v_ev, pg_temp.b6_answer(v_ev, jsonb_build_array(pg_temp.b6_code('photos', v_pair[1]))), v_tok);
        IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' OR pg_temp.b6_snap(v_job) IS DISTINCT FROM v_before THEN
          RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (c): the photos code "%" at % answered % or changed the job', v_pair[1], v_ev, v_ans;
        END IF;
      END LOOP;
      -- one good code beside one bad code refuses the whole answer
      v_ans := public.screening_record(v_job, v_fp, v_ev,
                 pg_temp.b6_answer(v_ev, jsonb_build_array(pg_temp.b6_code('photos', 'photo 1'), pg_temp.b6_code('photos', 'photo 2'))), v_tok);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' OR pg_temp.b6_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (c): a good photos code beside a bad one answered % or changed the job (pass %)', v_ans, v_ev;
      END IF;
      -- a code of the rulebook the job was not given answers the earlier check, whatever its evidence
      v_ans := public.screening_record(v_job, v_fp, v_ev,
                 pg_temp.b6_answer(v_ev, jsonb_build_array(jsonb_build_object('code', 'e2e_mig_s2b6_none', 'box', 'photos', 'evidence', 'photo 1'))), v_tok);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:code' OR pg_temp.b6_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (c): a code off the rulebook answered % or changed the job (pass %)', v_ans, v_ev;
      END IF;
    END LOOP;
    -- the passes rules and first read no photo: the doubted label itself is refused there
    FOREACH v_ev IN ARRAY ARRAY['rules', 'first'] LOOP
      v_c := pg_temp.b6_claimed('refuse ' || v_ev, v_ev);
      v_job := (v_c ->> 'job')::uuid; v_tok := (v_c ->> 'token')::uuid; v_fp := v_c ->> 'fp';
      v_before := pg_temp.b6_snap(v_job);
      v_ans := public.screening_record(v_job, v_fp, v_ev, pg_temp.b6_answer(v_ev, jsonb_build_array(pg_temp.b6_code('photos', 'photo 1'))), v_tok);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:evidence' OR pg_temp.b6_snap(v_job) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (c): a photos code at the pass % answered % or changed the job', v_ev, v_ans;
      END IF;
      -- the same pass takes a code of another box
      v_ans := public.screening_record(v_job, v_fp, v_ev, pg_temp.b6_answer(v_ev, jsonb_build_array(pg_temp.b6_code('title', 'photo 1'))), v_tok);
      IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof (c): a code of another box was refused at the pass %: %', v_ev, v_ans;
      END IF;
    END LOOP;

    RAISE EXCEPTION 'cursor-stage2-b6-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b6-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b6f4-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b6f4-%')
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-s2b6/%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code = v_pol)
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b6_ad(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209190300') ON CONFLICT DO NOTHING;
