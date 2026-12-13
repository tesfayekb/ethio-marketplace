-- e2e-areas: admin-screening, posting, my-listings

-- Cursor stage 2, b14, file 1 of 1 — ONE LOCK ORDER FOR AN AD AND ITS CHILD ROWS (brief docs/governance/briefs/cursor-stage2-b14.md, item 1; INC-1599).
-- CI's browser lanes read "deadlock detected" while a test deletes its seller's ads or a staff move changes an ad: screening_record took its job's row
-- (FOR UPDATE) and then the ad's row (the verdict it writes is a row of the ad; its key-share lock on the ad), while a delete and a staff move take the ad
-- first and then its job (the delete's cascade, the move's own writes). move_listing_photo and set_cover_photo took a photo's row and then the ad's row
-- (their last UPDATE), the same circle against a delete's cascade to the photos. The order of THE LOCK ORDER (scripts/conformance/migration-guards.ts)
-- is the ad first, then its child rows; the three functions below take it first, each by one added lock and nothing else:
--   1. screening_record reads its job's ad without a lock, takes the ad's row (NO KEY UPDATE), then locks the job as before.
--   2. move_listing_photo and 3. set_cover_photo take the ad's row (NO KEY UPDATE) right after the owner check, before any photo is written.
-- Each is redeclared WHOLE from its last declaration (live md5 checked before, and after: the new body with the added lines taken out is the old body).
-- No column, door answer, refusal, grant, flag or dial changes. Proofs: the objects and bodies; the order in each live body; the record door and the
-- photo doors on scratch rows (each refusal leaving every row as it was). The order itself is judged by lockOrderOffenders and by CI's lanes, which
-- run two sessions (a DO block runs one).

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261212220000') THEN
    RAISE EXCEPTION 'cursor-stage2-b14: the previous file (mark 20261212220000) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_record(uuid,text,text,jsonb,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b14: screening_record is missing';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '3ec6f828c083c246312cc9eddd3a7cb8' THEN
    RAISE EXCEPTION 'cursor-stage2-b14: the live screening_record is not the body this file replaces';
  END IF;
  IF to_regprocedure('public.move_listing_photo(uuid,uuid,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b14: move_listing_photo is missing';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.move_listing_photo(uuid,uuid,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'c002a8db3f0f2d7385becaf3b01e7e8b' THEN
    RAISE EXCEPTION 'cursor-stage2-b14: the live move_listing_photo is not the body this file replaces';
  END IF;
  IF to_regprocedure('public.set_cover_photo(uuid,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b14: set_cover_photo is missing';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.set_cover_photo(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '1935398e6d36b878da0a9d4cceafdb90' THEN
    RAISE EXCEPTION 'cursor-stage2-b14: the live set_cover_photo is not the body this file replaces';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. screening_record (whole)
CREATE OR REPLACE FUNCTION public.screening_record(p_job uuid, p_fingerprint text, p_pass text, p_answer jsonb, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job           public.screening_jobs%ROWTYPE;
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
  v_read          jsonb;
  v_photos        jsonb;
  v_ad            uuid;
BEGIN
  IF p_answer IS NULL OR jsonb_typeof(p_answer) IS DISTINCT FROM 'object' THEN
    PERFORM public.door_refuse('badShape', 'answer');
  END IF;
  -- INC-1599: the ad's row before the job's (THE LOCK ORDER, scripts/conformance/migration-guards.ts: the ad, its appeal, its job). The job is read
  -- without a lock for the ad it belongs to, the ad is taken, then the job: the verdict this call writes is a row of the ad, and a delete or a
  -- person's move holds the ad and then asks for the job. NO KEY UPDATE keeps out every writer of the ad and its delete and lets a photo's or a
  -- view's insert (a key share) through
  SELECT j.listing_id INTO v_ad FROM public.screening_jobs j WHERE j.id = p_job;
  IF v_ad IS NOT NULL THEN
    PERFORM 1 FROM public.listings l WHERE l.id = v_ad FOR NO KEY UPDATE;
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

  -- the material's photos, read only when the answer holds a code of the box photos (the one check of the answer that needs them)
  IF jsonb_typeof(p_answer -> 'codes') = 'array'
     AND EXISTS (SELECT 1 FROM jsonb_array_elements(p_answer -> 'codes') c WHERE c ->> 'box' = 'photos') THEN
    v_photos := public.screening_material(v_job.item_kind, v_job.item_id) -> 'judge' -> 'photos';
  END IF;
  -- the answer's shape and values: the one reading both record doors (the ad's and a test run's) share
  v_read := public.screening_answer_read(p_pass, p_answer, v_country, v_photos);
  IF v_read ? 'failed' THEN
    -- the gateway's own reasons; no verdict, a try already counted by the claim
    UPDATE public.screening_jobs j
       SET state = 'queued', last_failure = v_read ->> 'failed', run_after = now() + j.tries * interval '1 minute',
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = now()
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'next', 'retry');
  END IF;
  v_codes := v_read -> 'codes';
  v_risk := (v_read ->> 'risk')::numeric;
  v_lang := v_read ->> 'language';
  v_fit := nullif(v_read -> 'fit', 'null'::jsonb);
  v_forced := (v_read ->> 'forced_second')::boolean;
  v_blocked := (v_read ->> 'blocked')::boolean;
  v_model := v_read ->> 'model';
  v_model_version := v_read ->> 'model_version';
  v_rules := v_read ->> 'rules_version';

  -- the decision: the one core both record doors share. The codes of this job's earlier passes of the same content are what a severe code of an
  -- earlier pass holds on; the second AI is forced at the pass first when the job was forced or the answer's language is not one a recorded run proves
  v_route := public.screening_route_core(
    p_pass, v_codes,
    coalesce((SELECT jsonb_agg(c) FROM public.screening_verdicts v, jsonb_array_elements(v.codes) c
               WHERE v.job_id = p_job AND v.fingerprint = v_job.fingerprint), '[]'::jsonb),
    v_risk,
    CASE WHEN p_pass = 'first' THEN v_job.forced_second OR NOT public.screening_language_proven(v_lang, v_country, v_rules) ELSE false END,
    v_country);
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
REVOKE ALL ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_record(uuid, text, text, jsonb, uuid) TO service_role;

-- ------------------------------------------------------------ 2. move_listing_photo (whole)
CREATE OR REPLACE FUNCTION public.move_listing_photo(p_listing_id uuid, p_photo_id uuid, p_position integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid   uuid := auth.uid();
  v_count integer;
  v_place integer;
  v_cover uuid;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  IF NOT EXISTS (SELECT 1 FROM public.listings WHERE id = p_listing_id AND seller_id = v_uid) THEN
    PERFORM public.door_refuse('notYourListing');
  END IF;
  -- INC-1599: the ad's row before its photos' rows (THE LOCK ORDER, scripts/conformance/migration-guards.ts). The check above read the ad without
  -- a lock, so a caller who does not own it takes nothing; the owner takes it here, before any photo is touched, so a delete or a move of the ad
  -- that meets this call waits at the ad and holds none of its photos
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing_id FOR NO KEY UPDATE;
  IF NOT EXISTS (SELECT 1 FROM public.listing_photos
                  WHERE id = p_photo_id AND listing_id = p_listing_id) THEN
    PERFORM public.door_refuse('photoGone');
  END IF;
  IF p_position IS NULL OR p_position < 0 THEN
    PERFORM public.door_refuse('badValue', 'position');
  END IF;
  SELECT count(*)::integer INTO v_count FROM public.listing_photos WHERE listing_id = p_listing_id;
  v_place := least(p_position, v_count - 1);
  -- Pass 1: every photo of this listing out of the way (-1 minus its place).
  UPDATE public.listing_photos SET display_order = -1 - display_order
   WHERE listing_id = p_listing_id;
  -- Pass 2: the others in their old order, closed up around the chosen place; the photo at that place.
  WITH others AS (
    SELECT x.id, (row_number() OVER (ORDER BY x.display_order DESC) - 1)::integer AS i
      FROM public.listing_photos x
     WHERE x.listing_id = p_listing_id AND x.id <> p_photo_id
  ), placed AS (
    SELECT o.id, CASE WHEN o.i >= v_place THEN o.i + 1 ELSE o.i END AS place FROM others o
    UNION ALL
    SELECT p_photo_id, v_place
  )
  UPDATE public.listing_photos AS p SET display_order = placed.place
    FROM placed
   WHERE p.id = placed.id AND p.listing_id = p_listing_id;
  SELECT id INTO v_cover FROM public.listing_photos
   WHERE listing_id = p_listing_id AND display_order = 0;
  UPDATE public.listings SET cover_photo_id = v_cover, updated_at = now()
   WHERE id = p_listing_id;
  RETURN jsonb_build_object('ok', true, 'position', v_place, 'cover_photo_id', v_cover);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('move_listing_photo', 'revise', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.move_listing_photo(uuid, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.move_listing_photo(uuid, uuid, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. set_cover_photo (whole)
CREATE OR REPLACE FUNCTION public.set_cover_photo(p_listing_id uuid, p_photo_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_uid uuid := auth.uid();
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  IF NOT EXISTS (SELECT 1 FROM public.listings WHERE id = p_listing_id AND seller_id = v_uid) THEN
    PERFORM public.door_refuse('notYourListing');
  END IF;
  -- INC-1599: the ad's row before its photos' rows (THE LOCK ORDER, scripts/conformance/migration-guards.ts). The check above read the ad without
  -- a lock, so a caller who does not own it takes nothing; the owner takes it here, before any photo is touched, so a delete or a move of the ad
  -- that meets this call waits at the ad and holds none of its photos
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing_id FOR NO KEY UPDATE;
  IF NOT EXISTS (SELECT 1 FROM public.listing_photos
                  WHERE id = p_photo_id AND listing_id = p_listing_id) THEN
    PERFORM public.door_refuse('photoGone');
  END IF;
  -- D154: the cover is the first photo. Pass 1 moves every photo of this listing out of the way (-1 minus its
  -- place); pass 2 puts the chosen photo at 0 and the others behind it in their old order.
  UPDATE public.listing_photos SET display_order = -1 - display_order
   WHERE listing_id = p_listing_id;
  UPDATE public.listing_photos AS p SET display_order = o.place
    FROM (SELECT x.id,
                 (row_number() OVER (ORDER BY (x.id = p_photo_id) DESC, x.display_order DESC) - 1)::integer AS place
            FROM public.listing_photos x
           WHERE x.listing_id = p_listing_id) AS o
   WHERE p.id = o.id AND p.listing_id = p_listing_id;
  UPDATE public.listings SET cover_photo_id = p_photo_id, updated_at = now()
   WHERE id = p_listing_id;
  RETURN jsonb_build_object('ok', true, 'cover_photo_id', p_photo_id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('set_cover_photo', 'revise', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.set_cover_photo(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_cover_photo(uuid, uuid) TO authenticated, service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_record(uuid,text,text,jsonb,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'ac92758a4858855486de882abe6740e1' THEN
    RAISE EXCEPTION 'cursor-stage2-b14 post: the live screening_record is not the body this file declares';
  END IF;
  v_src := replace(v_src, '  v_ad            uuid;' || chr(10), '');
  v_src := replace(v_src, '  -- INC-1599: the ad''s row before the job''s (THE LOCK ORDER, scripts/conformance/migration-guards.ts: the ad, its appeal, its job). The job is read' || chr(10) || '  -- without a lock for the ad it belongs to, the ad is taken, then the job: the verdict this call writes is a row of the ad, and a delete or a' || chr(10) || '  -- person''s move holds the ad and then asks for the job. NO KEY UPDATE keeps out every writer of the ad and its delete and lets a photo''s or a' || chr(10) || '  -- view''s insert (a key share) through' || chr(10) || '  SELECT j.listing_id INTO v_ad FROM public.screening_jobs j WHERE j.id = p_job;' || chr(10) || '  IF v_ad IS NOT NULL THEN' || chr(10) || '    PERFORM 1 FROM public.listings l WHERE l.id = v_ad FOR NO KEY UPDATE;' || chr(10) || '  END IF;' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM '3ec6f828c083c246312cc9eddd3a7cb8' THEN
    RAISE EXCEPTION 'cursor-stage2-b14 post: screening_record differs from the body that was live by more than the named lines';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.move_listing_photo(uuid,uuid,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'e7707aeb9344d05b7c2645ef0fcb7a8a' THEN
    RAISE EXCEPTION 'cursor-stage2-b14 post: the live move_listing_photo is not the body this file declares';
  END IF;
  v_src := replace(v_src, '  -- INC-1599: the ad''s row before its photos'' rows (THE LOCK ORDER, scripts/conformance/migration-guards.ts). The check above read the ad without' || chr(10) || '  -- a lock, so a caller who does not own it takes nothing; the owner takes it here, before any photo is touched, so a delete or a move of the ad' || chr(10) || '  -- that meets this call waits at the ad and holds none of its photos' || chr(10) || '  PERFORM 1 FROM public.listings l WHERE l.id = p_listing_id FOR NO KEY UPDATE;' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM 'c002a8db3f0f2d7385becaf3b01e7e8b' THEN
    RAISE EXCEPTION 'cursor-stage2-b14 post: move_listing_photo differs from the body that was live by more than the named lines';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.set_cover_photo(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'af71dee6674f5e75aec3fed3c53e2ad3' THEN
    RAISE EXCEPTION 'cursor-stage2-b14 post: the live set_cover_photo is not the body this file declares';
  END IF;
  v_src := replace(v_src, '  -- INC-1599: the ad''s row before its photos'' rows (THE LOCK ORDER, scripts/conformance/migration-guards.ts). The check above read the ad without' || chr(10) || '  -- a lock, so a caller who does not own it takes nothing; the owner takes it here, before any photo is touched, so a delete or a move of the ad' || chr(10) || '  -- that meets this call waits at the ad and holds none of its photos' || chr(10) || '  PERFORM 1 FROM public.listings l WHERE l.id = p_listing_id FOR NO KEY UPDATE;' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM '1935398e6d36b878da0a9d4cceafdb90' THEN
    RAISE EXCEPTION 'cursor-stage2-b14 post: set_cover_photo differs from the body that was live by more than the named lines';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: each function definer, its search path pinned, volatile, closed to PUBLIC and anon, the record door to the service role alone and
--       the photo doors to signed-in callers and the service role as before; each body the one declared.
--   (b) the order: in each live body the ad's lock stands before the job's lock (the record door) and before the first write of a photo (the doors).
--   (c) the record door on scratch rows: a wrong token and an unknown job answer staleJob and leave the job's row as it was; the right token records
--       its pass (the verdict, the job's stage).
--   (d) the photo doors on scratch rows: another seller's ad, an ad no row holds and a photo of another ad are refused and leave every photo as it
--       was; the owner's move and cover choice answer and reorder as before.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
  v_cb      text := json_build_object('sub', v_b::text, 'role', 'authenticated')::text;
  v_none    uuid := gen_random_uuid();
  v_r0      text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_ad      uuid := gen_random_uuid();
  v_pad     uuid := gen_random_uuid();
  v_oad     uuid := gen_random_uuid();
  v_p1      uuid := gen_random_uuid();
  v_p2      uuid := gen_random_uuid();
  v_p3      uuid := gen_random_uuid();
  v_q1      uuid := gen_random_uuid();
  v_job     uuid;
  v_claim   jsonb;
  v_tok     uuid;
  v_fp      text;
  v_snap    text;
  v_snap2   text;
  v_answer  jsonb;
  v_msg     text;
  v_src     text;
  v_fn      regprocedure;
  v_i       integer;
  v_fns     text[] := ARRAY['public.screening_record(uuid,text,text,jsonb,uuid)',
                             'public.move_listing_photo(uuid,uuid,integer)',
                             'public.set_cover_photo(uuid,uuid)'];
  v_md5s    text[] := ARRAY['ac92758a4858855486de882abe6740e1', 'e7707aeb9344d05b7c2645ef0fcb7a8a', 'af71dee6674f5e75aec3fed3c53e2ad3'];
BEGIN
  -- (a) the objects
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i]::regprocedure;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn, 'EXECUTE') <> (v_i > 1)
       OR NOT has_function_privilege('service_role', v_fn, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (a): the flags or grants of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  -- (b) the order, in each live body
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = v_fns[1]::regprocedure;
  IF position('FOR NO KEY UPDATE' IN v_src) = 0 OR position('FOR NO KEY UPDATE' IN v_src) > position('FOR UPDATE' IN v_src) THEN
    RAISE EXCEPTION 'cursor-stage2-b14 proof (b): screening_record does not take the ad before its job';
  END IF;
  FOR v_i IN 2..3 LOOP
    SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = v_fns[v_i]::regprocedure;
    IF position('FOR NO KEY UPDATE' IN v_src) = 0 OR position('FOR NO KEY UPDATE' IN v_src) > position('UPDATE public.listing_photos' IN v_src) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (b): % does not take the ad before its photos', v_fns[v_i];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b14-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b14 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_b, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_b]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- three ads of the seller a (the record door's, the photo doors', another's for a photo that is not the ad's) and an ad of the seller b
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' record', 'scratch description', v_code, 'screening', 'fixed', 100, v_cur),
           (v_pad, v_a, v_cat, v_city, v_tag || ' photos', 'scratch description', v_code, 'screening', 'fixed', 100, v_cur),
           (v_oad, v_b, v_cat, v_city, v_tag || ' other', 'scratch description', v_code, 'screening', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1), (v_pad, v_city, 1), (v_oad, v_city, 1);
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped) VALUES
      (v_p1, v_pad, 'e2e-mig-s2b14/' || v_p1::text, jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_p1::text || '/card.webp')), 0, true),
      (v_p2, v_pad, 'e2e-mig-s2b14/' || v_p2::text, jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_p2::text || '/card.webp')), 1, true),
      (v_p3, v_pad, 'e2e-mig-s2b14/' || v_p3::text, jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_p3::text || '/card.webp')), 2, true),
      (v_q1, v_oad, 'e2e-mig-s2b14/' || v_q1::text, jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_q1::text || '/card.webp')), 0, true);
    UPDATE public.listings SET cover_photo_id = v_p1 WHERE id = v_pad;
    UPDATE public.listings SET cover_photo_id = v_q1 WHERE id = v_oad;

    -- (c) the record door: the ad's job (made when the ad entered screening) is claimed, then recorded
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b14 proof (c): the scratch ad holds no job'; END IF;
    v_claim := public.screening_claim(1, 'scratch-code', v_job);
    v_tok := (v_claim -> 'jobs' -> 0 ->> 'claim')::uuid;
    v_fp := v_claim -> 'jobs' -> 0 ->> 'fingerprint';
    IF v_tok IS NULL OR v_fp IS NULL OR (v_claim -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules' THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (c): the scratch job was not claimed at stage rules: %', v_claim;
    END IF;
    SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = v_job), '')
               || ':' || (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job)::text) INTO v_snap;
    v_answer := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', 'e2e-rules'), gen_random_uuid());
    IF v_answer ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (c): a wrong token answered %', v_answer;
    END IF;
    v_answer := public.screening_record(gen_random_uuid(), v_fp, 'rules', jsonb_build_object('rules_version', 'e2e-rules'), v_tok);
    IF v_answer ->> 'message' IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (c): an unknown job answered %', v_answer;
    END IF;
    SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = v_job), '')
               || ':' || (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job)::text) INTO v_snap2;
    IF v_snap2 IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (c): a refused record changed the job or wrote a verdict';
    END IF;
    v_answer := public.screening_record(v_job, v_fp, 'rules', jsonb_build_object('rules_version', 'e2e-rules'), v_tok);
    IF v_answer ->> 'ok' IS DISTINCT FROM 'true' OR v_answer ->> 'next' IS DISTINCT FROM 'first' THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (c): the right token answered %', v_answer;
    END IF;
    IF (SELECT count(*) FROM public.screening_verdicts v WHERE v.job_id = v_job AND v.pass = 'rules' AND v.listing_id = v_ad) IS DISTINCT FROM 1
       OR (SELECT j.stage FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM 'first' THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (c): the recorded pass left no verdict, or the job is not at stage first';
    END IF;

    -- (d) the photo doors
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT coalesce((SELECT string_agg(p.id::text || '@' || p.display_order, ',' ORDER BY p.id) FROM public.listing_photos p WHERE p.listing_id IN (v_pad, v_oad)), '')
           || '#' || (SELECT string_agg(l.id::text || '@' || coalesce(l.cover_photo_id::text, ''), ',' ORDER BY l.id) FROM public.listings l WHERE l.id IN (v_pad, v_oad)) INTO v_snap;
    PERFORM set_config('request.jwt.claims', v_cb, true);
    v_answer := public.move_listing_photo(v_pad, v_p2, 1);
    IF (v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('notYourListing', 'notYourListing', 'false', public.door_refusal_status('notYourListing')) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): move_listing_photo on another seller''s ad answered %', v_answer;
    END IF;
    v_answer := public.set_cover_photo(v_pad, v_p2);
    IF (v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('notYourListing', 'notYourListing', 'false', public.door_refusal_status('notYourListing')) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): set_cover_photo on another seller''s ad answered %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', v_ca, true);
    v_answer := public.move_listing_photo(v_none, v_p2, 1);
    IF (v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('notYourListing', 'notYourListing', 'false', public.door_refusal_status('notYourListing')) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): move_listing_photo on an id no row holds answered %', v_answer;
    END IF;
    v_answer := public.move_listing_photo(v_pad, v_q1, 1);
    IF (v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('photoGone', 'photoGone', 'false', public.door_refusal_status('photoGone')) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): a move of another ad''s photo answered %', v_answer;
    END IF;
    v_answer := public.set_cover_photo(v_pad, v_q1);
    IF (v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('photoGone', 'photoGone', 'false', public.door_refusal_status('photoGone')) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): another ad''s photo as the cover answered %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT coalesce((SELECT string_agg(p.id::text || '@' || p.display_order, ',' ORDER BY p.id) FROM public.listing_photos p WHERE p.listing_id IN (v_pad, v_oad)), '')
           || '#' || (SELECT string_agg(l.id::text || '@' || coalesce(l.cover_photo_id::text, ''), ',' ORDER BY l.id) FROM public.listings l WHERE l.id IN (v_pad, v_oad)) INTO v_snap2;
    IF v_snap2 IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): a refused photo call moved a photo or a cover';
    END IF;
    PERFORM set_config('request.jwt.claims', v_ca, true);
    v_answer := public.move_listing_photo(v_pad, v_p3, 0);
    IF NOT coalesce(v_answer = jsonb_build_object('ok', true, 'position', 0, 'cover_photo_id', v_p3), false) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): the move to the front answered %', v_answer;
    END IF;
    IF NOT coalesce((SELECT string_agg(p.id::text, ',' ORDER BY p.display_order) FROM public.listing_photos p WHERE p.listing_id = v_pad) = concat_ws(',', v_p3, v_p1, v_p2), false) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): the move did not reorder the photos';
    END IF;
    v_answer := public.set_cover_photo(v_pad, v_p2);
    IF NOT coalesce(v_answer = jsonb_build_object('ok', true, 'cover_photo_id', v_p2), false) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): the cover choice answered %', v_answer;
    END IF;
    IF NOT coalesce((SELECT string_agg(p.id::text, ',' ORDER BY p.display_order) FROM public.listing_photos p WHERE p.listing_id = v_pad) = concat_ws(',', v_p2, v_p3, v_p1)
       AND (SELECT l.cover_photo_id = v_p2 FROM public.listings l WHERE l.id = v_pad), false) THEN
      RAISE EXCEPTION 'cursor-stage2-b14 proof (d): the cover choice did not put the photo first';
    END IF;

    RAISE EXCEPTION 'stage2-b14-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b14-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b14-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_a, v_b) OR email LIKE 'e2e-mig-s2b14-%')
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-s2b14/%')
     OR EXISTS (SELECT 1 FROM public.listing_packages WHERE name_en LIKE 'e2e-mig-s2b14-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (v_ad, v_pad, v_oad)) THEN
    RAISE EXCEPTION 'cursor-stage2-b14 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261213100000') ON CONFLICT DO NOTHING;
