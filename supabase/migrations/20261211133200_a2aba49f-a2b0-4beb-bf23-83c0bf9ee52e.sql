-- Cursor stage 2, b9, file 2 of 3 — A TRY IS COUNTED WHENEVER A CLAIM IS TAKEN OVER (brief docs/governance/briefs/cursor-stage2-b9.md, Part B,
-- contract 3; INC-1581). The claim of a translation job whose lease is over was taken over with the tries as they were, so a job whose run always
-- ended before it recorded (a crash, a route that timed out) was claimed again at every lease end without limit, and its AI spend with it.
--   1. the closed list of a job's failures gains `lease` (ad_translation_jobs_last_failure_check: dropped and added again with every old word kept);
--      a run can never report it — the record door's list of failures a run may report is not widened, and the proof says so.
--   2. ad_translation_claim(p_limit integer) → jsonb (live body md5 5b34bcbc1ff42c74f499434c329ef604, written out whole): the takeover of a claim
--      counts one try. When that count reaches three the job is closed failed with the failure `lease`, its token, claim time and lease cleared, and
--      is not claimed; else it is claimed again with the count one higher. Only a takeover counts: a queued job's claim is not a try of its own
--      (a recorded failure already counted its try), so a recorded failure and a lost lease are the one count, and tries stays within 0 to 3. The
--      closings that come first are unchanged: a job whose ad is not live, whose language lost its approval, or whose translation stands is closed
--      stale or done and counts nothing. The lock order is the same: the ad's row, then the job's.
-- Chained after file 1 of this task (the mark 20261211150000). Its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. K4: the proof's scratch codes (XZ, XTS and the languages that begin with q) are the proof's own, recorded here. Law 11, law 12, law 13,
-- CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_md5 text;
  v_def text;
  v_w   text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211150000') THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 2: the mark 20261211150000 (file 1 of this task) must be applied first';
  END IF;
  IF to_regprocedure('public.ad_translation_claim(integer)') IS NULL OR to_regprocedure('public.ad_translation_record(uuid,uuid,text,text,text,text,jsonb,jsonb,text,jsonb)') IS NULL
     OR to_regclass('public.ad_translation_jobs') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 2: the claim, the record or the job table is missing';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = to_regprocedure('public.ad_translation_claim(integer)');
  IF v_md5 IS DISTINCT FROM '5b34bcbc1ff42c74f499434c329ef604' THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 2: the live ad_translation_claim is not the body this file redeclares (%)', v_md5;
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO v_def FROM pg_constraint c
   WHERE c.conrelid = 'public.ad_translation_jobs'::regclass AND c.conname = 'ad_translation_jobs_last_failure_check';
  IF v_def IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 2: the constraint ad_translation_jobs_last_failure_check is missing';
  END IF;
  IF position('lease' IN v_def) > 0 THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 2: the closed list of failures already holds lease';
  END IF;
  FOREACH v_w IN ARRAY ARRAY['unavailable', 'timeout', 'unusableAnswer', 'providerBlocked', 'checks'] LOOP
    IF position(v_w IN v_def) = 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2: the closed list of failures does not hold % (%)', v_w, v_def;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. the closed list of failures, every old word kept
ALTER TABLE public.ad_translation_jobs DROP CONSTRAINT ad_translation_jobs_last_failure_check;
ALTER TABLE public.ad_translation_jobs ADD CONSTRAINT ad_translation_jobs_last_failure_check
  CHECK (last_failure IS NULL OR last_failure IN ('unavailable', 'timeout', 'unusableAnswer', 'providerBlocked', 'checks', 'lease'));

-- ------------------------------------------------------------ 2. the claim, whole, a takeover counted
CREATE OR REPLACE FUNCTION public.ad_translation_claim(p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_cand     record;
  v_ad       public.listings%ROWTYPE;
  v_job      public.ad_translation_jobs%ROWTYPE;
  v_prev     public.listing_translations%ROWTYPE;
  v_has_prev boolean;
  v_fp       text;
  v_token    uuid;
  v_language text;
  v_kit      jsonb;
  v_out      jsonb := '[]'::jsonb;
  v_claimed  integer := 0;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  FOR v_cand IN
    SELECT j.listing_id, j.language
      FROM public.ad_translation_jobs j
     WHERE (j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now())
     ORDER BY j.run_after, j.listing_id, j.language
     LIMIT 200
  LOOP
    EXIT WHEN v_claimed >= p_limit;
    -- the lock order: the ad's row, then the job's row; a row that is locked is another door's, and the job waits a round
    SELECT * INTO v_ad FROM public.listings l WHERE l.id = v_cand.listing_id FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    SELECT * INTO v_job FROM public.ad_translation_jobs j
     WHERE j.listing_id = v_cand.listing_id AND j.language = v_cand.language
       AND ((j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now()))
       FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    -- an ad that is not live, or a language that is no longer public with approval: nothing to translate
    IF v_ad.status NOT IN ('active', 'reduced') OR v_ad.deleted_at IS NOT NULL
       OR NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = v_job.language AND g.enabled_public AND g.ai_approval) THEN
      UPDATE public.ad_translation_jobs j SET state = 'stale', claim_token = NULL, claimed_at = NULL, lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    v_fp := public.ad_translation_fingerprint(v_ad.id);
    SELECT * INTO v_prev FROM public.listing_translations t WHERE t.listing_id = v_ad.id AND t.language = v_job.language;
    v_has_prev := FOUND;
    -- a translation made from these very words stands: the job is done
    IF v_has_prev AND v_prev.fingerprint = v_fp THEN
      UPDATE public.ad_translation_jobs j SET state = 'done', claim_token = NULL, claimed_at = NULL, lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    -- the takeover of a claim whose lease is over counts one try (INC-1581); the third closes the job failed, and it is not claimed again
    IF v_job.state = 'claimed' AND v_job.tries + 1 >= 3 THEN
      UPDATE public.ad_translation_jobs j
         SET tries = 3, state = 'failed', last_failure = 'lease', last_codes = NULL, claim_token = NULL, claimed_at = NULL, lease_until = NULL
       WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    v_token := gen_random_uuid();
    UPDATE public.ad_translation_jobs j
       SET state = 'claimed', claim_token = v_token, claimed_at = now(), lease_until = now() + interval '5 minutes',
           tries = CASE WHEN v_job.state = 'claimed' THEN j.tries + 1 ELSE j.tries END
     WHERE j.id = v_job.id;
    v_language := public.ad_translation_language(v_ad.id);
    v_kit := public.translation_kit_core(v_job.language, NULL);
    IF v_language IS DISTINCT FROM public.language_code('base') THEN
      v_kit := jsonb_set(v_kit, ARRAY['terms'], '[]'::jsonb);
    END IF;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'claim', v_token, 'listing', v_ad.id, 'target', v_job.language, 'source_language', v_language,
      'fingerprint', v_fp, 'texts', public.ad_translation_source(v_ad.id),
      'previous', CASE WHEN v_has_prev THEN jsonb_build_object('sources', v_prev.sources, 'title', v_prev.title,
                                                                'description', v_prev.description, 'answers', v_prev.answers) END,
      'kit', v_kit));
    v_claimed := v_claimed + 1;
  END LOOP;
  RETURN v_out;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('ad_translation_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.ad_translation_claim(integer) IS
  'Cursor stage 2 b9 (INC-1581): the ad translation worker''s claim — closes the jobs whose ad is not live or whose language is no longer public with approval, or whose translation stands, and claims up to p_limit others with a five minute lease, answering each with the ad''s words, the earlier translation and the language''s kit. The takeover of a claim whose lease is over counts one try; the third closes the job failed with the failure lease. Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_claim(integer) TO service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the claim is the service role's alone, volatile, definer, search path pinned, the body this file declares; the record door is
--       the body b8 declared (unchanged); the closed list holds lease and every old word; a word outside it, and lease on a record, are refused.
--   (b) a first claim of a queued job counts nothing; a lease that runs out is a try each time it is taken over (tries 1, then 2) under a new token
--       each time, the old holder refused staleJob; the third takeover claims nothing and closes the job failed, tries 3, the failure lease, the
--       token, claim time, lease and codes cleared; the closed job is not claimed again and is left as it was.
--   (c) a recorded failure and a lost lease are the one count: a failure recorded once (tries 1, queued again), the claim of the queued job counts
--       nothing, two takeovers close it failed with lease at tries 3; the record door still refuses lease as a failure a run may report.
--   (d) the closings that come first count nothing: a takeover of a job whose ad is not live closes it stale, one whose translation stands closes it
--       done, one whose language lost its approval closes it stale; tries stay as they were.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: scratch codes no market or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_t1      text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_t2      text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_t3      text := 'q' || translate(substr(v_hex, 17, 7), '0123456789', 'ghijklmnop');
  v_t4      text := 'q' || translate(substr(v_hex, 25, 7), '0123456789', 'ghijklmnop');
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_ad      uuid := gen_random_uuid();
  v_job1    uuid;
  v_job2    uuid;
  v_job3    uuid;
  v_job4    uuid;
  v_fns     text[] := ARRAY['public.ad_translation_claim(integer)', 'public.ad_translation_record(uuid,uuid,text,text,text,text,jsonb,jsonb,text,jsonb)'];
  v_md5s    text[] := ARRAY['57ef4bb8143e3eb5f3984cf61d37fd99', '29dce9766a6808740bbbad2ac4b4e04b'];
  v_fn      text;
  v_i       integer;
  v_w       text;
  v_out     jsonb;
  v_c1      uuid;
  v_c2      uuid;
  v_fp      text;
  v_snap    text;
  v_job     public.ad_translation_jobs%ROWTYPE;
  v_def     text;
  v_msg     text;
BEGIN
  -- (a) the catalog
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
              FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (a): the body of % is not the one declared', v_fn;
    END IF;
  END LOOP;
  SELECT pg_get_constraintdef(c.oid) INTO v_def FROM pg_constraint c
   WHERE c.conrelid = 'public.ad_translation_jobs'::regclass AND c.conname = 'ad_translation_jobs_last_failure_check';
  IF v_def IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (a): the closed list of failures is gone'; END IF;
  FOREACH v_w IN ARRAY ARRAY['unavailable', 'timeout', 'unusableAnswer', 'providerBlocked', 'checks', 'lease'] LOOP
    IF position(v_w IN v_def) = 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (a): the closed list of failures does not hold % (%)', v_w, v_def;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b9f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2, v_t3, v_t4)) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof: a scratch code already exists';
    END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- what a door answered: 'ok' for a success, else the refusal's message
    CREATE FUNCTION pg_temp.s9c_said(p_answer jsonb) RETURNS text LANGUAGE sql AS $said$
      SELECT CASE WHEN p_answer ->> 'ok' = 'true' THEN 'ok' ELSE coalesce(p_answer ->> 'message', 'no message') END
    $said$;
    REVOKE ALL ON FUNCTION pg_temp.s9c_said(jsonb) FROM PUBLIC;
    -- no job of the table but the scratch ones may be claimed: whatever is queued is parked a month ahead, whatever lease is over is renewed
    CREATE FUNCTION pg_temp.s9c_park() RETURNS void LANGUAGE plpgsql AS $park$
    BEGIN
      UPDATE public.ad_translation_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
      UPDATE public.ad_translation_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    END
    $park$;
    REVOKE ALL ON FUNCTION pg_temp.s9c_park() FROM PUBLIC;
    -- a scratch job put into a state: queued (due now, or parked) or claimed (its lease over, or running), with the tries it has
    CREATE FUNCTION pg_temp.s9c_set(p_job uuid, p_state text, p_tries integer, p_due boolean) RETURNS void LANGUAGE plpgsql AS $setj$
    BEGIN
      IF p_state = 'queued' THEN
        UPDATE public.ad_translation_jobs
           SET state = 'queued', tries = p_tries, last_failure = NULL, last_codes = NULL, claim_token = NULL, claimed_at = NULL, lease_until = NULL,
               run_after = CASE WHEN p_due THEN now() - interval '1 minute' ELSE now() + interval '30 days' END
         WHERE id = p_job;
      ELSE
        UPDATE public.ad_translation_jobs
           SET state = 'claimed', tries = p_tries, last_failure = NULL, last_codes = NULL, claim_token = gen_random_uuid(), claimed_at = now(),
               lease_until = CASE WHEN p_due THEN now() - interval '1 second' ELSE now() + interval '5 minutes' END,
               run_after = now() - interval '1 minute'
         WHERE id = p_job;
      END IF;
    END
    $setj$;
    REVOKE ALL ON FUNCTION pg_temp.s9c_set(uuid, text, integer, boolean) FROM PUBLIC;
    -- the scratch job as it stands, as text (a claim that touches nothing must leave it as it was)
    CREATE FUNCTION pg_temp.s9c_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT j::text FROM public.ad_translation_jobs j WHERE j.id = p_job
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s9c_snap(uuid) FROM PUBLIC;

    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_t1, v_tag || ' one', v_tag || ' one', false, true), (v_t2, v_tag || ' two', v_tag || ' two', false, true),
           (v_t3, v_tag || ' three', v_tag || ' three', false, true), (v_t4, v_tag || ' four', v_tag || ' four', false, true);
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["scratch"]'::jsonb WHERE code IN (v_t1, v_t2, v_t3, v_t4);

    -- the scratch ad, moved into the live states (its four jobs are born by the trigger)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' title', 'scratch description of the ad', v_code, 'draft', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    SELECT j.id INTO v_job1 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_t1;
    SELECT j.id INTO v_job2 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_t2;
    SELECT j.id INTO v_job3 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_t3;
    SELECT j.id INTO v_job4 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_t4;
    IF v_job1 IS NULL OR v_job2 IS NULL OR v_job3 IS NULL OR v_job4 IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof: the move into active made no job for a scratch language';
    END IF;
    v_fp := public.ad_translation_fingerprint(v_ad);
    PERFORM pg_temp.s9c_park();

    -- the closed list in use: lease is accepted, a word outside it is refused (check violation) and leaves the row
    UPDATE public.ad_translation_jobs SET last_failure = 'lease' WHERE id = v_job4;
    UPDATE public.ad_translation_jobs SET last_failure = NULL WHERE id = v_job4;
    BEGIN
      UPDATE public.ad_translation_jobs SET last_failure = 'nonsense' WHERE id = v_job4;
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (a): a failure outside the closed list was accepted';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;

    -- (b) a first claim counts nothing; a lease that runs out is a try each time it is taken over; the third closes the job
    PERFORM pg_temp.s9c_set(v_job1, 'queued', 0, true);
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job1::text THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the first claim did not answer the one due job: %', v_out;
    END IF;
    v_c1 := (v_out -> 0 ->> 'claim')::uuid;
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job1;
    IF v_job.state <> 'claimed' OR v_job.tries <> 0 OR v_job.claim_token IS DISTINCT FROM v_c1 OR v_job.lease_until IS DISTINCT FROM now() + interval '5 minutes' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the first claim of a queued job counted a try or did not hold the lease';
    END IF;
    -- takeover 1
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job1;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job1::text OR (v_out -> 0 ->> 'claim') IS NOT DISTINCT FROM v_c1::text THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the first takeover did not claim the job under a new token: %', v_out;
    END IF;
    v_c2 := (v_out -> 0 ->> 'claim')::uuid;
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job1;
    IF v_job.state <> 'claimed' OR v_job.tries <> 1 OR v_job.claim_token IS DISTINCT FROM v_c2 OR v_job.lease_until IS DISTINCT FROM now() + interval '5 minutes'
       OR v_job.last_failure IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the first takeover did not count one try and hold the lease';
    END IF;
    IF pg_temp.s9c_said(public.ad_translation_record(v_job1, v_c1, v_fp, 'same')) IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the holder of the claim that was taken over was not refused staleJob';
    END IF;
    -- a second claim inside the lease answers nothing and counts nothing
    v_snap := pg_temp.s9c_snap(v_job1);
    IF public.ad_translation_claim(20) IS DISTINCT FROM '[]'::jsonb OR pg_temp.s9c_snap(v_job1) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): a claim inside the lease answered a job or touched it';
    END IF;
    -- takeover 2
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job1;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job1::text OR (v_out -> 0 ->> 'claim') IS NOT DISTINCT FROM v_c2::text THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the second takeover did not claim the job under a new token: %', v_out;
    END IF;
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job1;
    IF v_job.state <> 'claimed' OR v_job.tries <> 2 OR v_job.last_failure IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the second takeover did not count the second try';
    END IF;
    -- takeover 3: nothing is claimed, the job is closed failed with the failure lease
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second', last_codes = '["c1"]'::jsonb WHERE id = v_job1;
    v_out := public.ad_translation_claim(20);
    IF v_out IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the third takeover claimed the job: %', v_out;
    END IF;
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job1;
    IF v_job.state <> 'failed' OR v_job.tries <> 3 OR v_job.last_failure IS DISTINCT FROM 'lease' OR v_job.last_codes IS NOT NULL
       OR v_job.claim_token IS NOT NULL OR v_job.claimed_at IS NOT NULL OR v_job.lease_until IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the third takeover did not close the job failed, tries 3, the failure lease, nothing held: %', v_job;
    END IF;
    -- the closed job is not claimed again, and a claim leaves it as it was
    v_snap := pg_temp.s9c_snap(v_job1);
    IF public.ad_translation_claim(20) IS DISTINCT FROM '[]'::jsonb OR pg_temp.s9c_snap(v_job1) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): a job closed failed was claimed again or changed';
    END IF;
    IF pg_temp.s9c_said(public.ad_translation_record(v_job1, v_c2, v_fp, 'same')) IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (b): the holder of a job closed failed was not refused staleJob';
    END IF;

    -- (c) a recorded failure and a lost lease are the one count
    PERFORM pg_temp.s9c_set(v_job2, 'queued', 0, true);
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job2::text THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the claim did not answer the one due job: %', v_out;
    END IF;
    v_c1 := (v_out -> 0 ->> 'claim')::uuid;
    -- the record door's list of failures a run may report is not widened: lease is refused, the job as it was
    v_snap := pg_temp.s9c_snap(v_job2);
    IF pg_temp.s9c_said(public.ad_translation_record(v_job2, v_c1, v_fp, 'failed', p_failure => 'lease')) IS DISTINCT FROM 'badValue:failure'
       OR pg_temp.s9c_snap(v_job2) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the record door did not refuse lease as a failure a run may report, or changed the job';
    END IF;
    IF public.ad_translation_record(v_job2, v_c1, v_fp, 'failed', p_failure => 'timeout') IS DISTINCT FROM '{"ok": true}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): a failed try was not recorded';
    END IF;
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job2;
    IF v_job.state <> 'queued' OR v_job.tries <> 1 OR v_job.last_failure IS DISTINCT FROM 'timeout' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the recorded failure did not leave the job queued at one try';
    END IF;
    -- the claim of the queued job counts nothing more: the recorded failure was its try
    UPDATE public.ad_translation_jobs SET run_after = now() - interval '1 minute' WHERE id = v_job2;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job2::text THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the queued job was not claimed again: %', v_out;
    END IF;
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job2;
    IF v_job.state <> 'claimed' OR v_job.tries <> 1 OR v_job.last_failure IS DISTINCT FROM 'timeout' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the claim of a queued job changed its tries';
    END IF;
    -- two takeovers: the second closes the job at three
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job2;
    v_out := public.ad_translation_claim(20);
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job2;
    IF jsonb_array_length(v_out) <> 1 OR v_job.state <> 'claimed' OR v_job.tries <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the takeover after a recorded failure did not count the second try: %', v_out;
    END IF;
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job2;
    v_out := public.ad_translation_claim(20);
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job2;
    IF v_out IS DISTINCT FROM '[]'::jsonb OR v_job.state <> 'failed' OR v_job.tries <> 3 OR v_job.last_failure IS DISTINCT FROM 'lease'
       OR v_job.claim_token IS NOT NULL OR v_job.lease_until IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (c): the takeover that made three did not close the job failed with the failure lease: %', v_job;
    END IF;

    -- (d) the closings that come first count nothing: a takeover at two tries of an ad that is not live, of a translation that stands, of a language
    -- that lost its approval
    PERFORM pg_temp.s9c_park();
    PERFORM pg_temp.s9c_set(v_job3, 'claimed', 2, true);
    UPDATE public.listings SET status = 'removed' WHERE id = v_ad;
    v_out := public.ad_translation_claim(20);
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job3;
    IF v_out IS DISTINCT FROM '[]'::jsonb OR v_job.state <> 'stale' OR v_job.tries <> 2 OR v_job.last_failure IS NOT NULL
       OR v_job.claim_token IS NOT NULL OR v_job.lease_until IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (d): the takeover of a job whose ad is not live did not close it stale at two tries: %', v_job;
    END IF;
    -- the move back into the live states re-queues every job of the ad (the enqueue's upsert); the scratch jobs are parked again
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    PERFORM pg_temp.s9c_park();
    INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description, answers, checked)
    VALUES (v_ad, v_t4, v_fp, 'tr title', 'tr description', '{}'::jsonb, true);
    PERFORM pg_temp.s9c_set(v_job4, 'claimed', 2, true);
    v_out := public.ad_translation_claim(20);
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job4;
    IF v_out IS DISTINCT FROM '[]'::jsonb OR v_job.state <> 'done' OR v_job.tries <> 2 OR v_job.last_failure IS NOT NULL
       OR v_job.claim_token IS NOT NULL OR v_job.lease_until IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (d): the takeover of a job whose translation stands did not close it done at two tries: %', v_job;
    END IF;
    PERFORM pg_temp.s9c_set(v_job3, 'claimed', 2, true);
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL WHERE code = v_t3;
    v_out := public.ad_translation_claim(20);
    SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = v_job3;
    IF v_out IS DISTINCT FROM '[]'::jsonb OR v_job.state <> 'stale' OR v_job.tries <> 2 OR v_job.last_failure IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof (d): the takeover of a job whose language lost its approval did not close it stale at two tries: %', v_job;
    END IF;

    RAISE EXCEPTION 'stage2-b9-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b9-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b9f2-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2, v_t3, v_t4))
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id = v_ad)
     OR EXISTS (SELECT 1 FROM public.listing_translations WHERE listing_id = v_ad) THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211150100') ON CONFLICT DO NOTHING;
