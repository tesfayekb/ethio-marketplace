-- Cursor stage 2, pull request B, part 2 (second half, first task), file 1 of 9 — THE JOB OF AN APPEAL, THE ENQUEUE THAT NAMES IT, THE TWO HELPERS (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Parts A, B and C).
--   1. screening_jobs gains appeal_id (uuid, null, references screening_appeals, on delete cascade), claim_source (text, null, 'start' or 'run'),
--      applied_verdict_id (uuid, null, references screening_verdicts, on delete set null) and applied_at (timestamptz, null). The stage check gains
--      appeal, and a table check keeps an appeal's id on a job at stage appeal or apply alone. Four partial indexes serve the readers and the
--      counts of this task: the jobs by appeal, by applied verdict and by applied time; the readings by sample and by wrong mark.
--   2. screening_enqueue is dropped and created as screening_enqueue(p_kind text, p_item uuid, p_appeal uuid DEFAULT NULL), its revoke and its grant
--      to the service role restated: with p_appeal the job it makes or reuses starts at stage appeal with the appeal named (a foreign appeal is
--      badValue appeal); without it as it stood, and a reused open job has its appeal_id and claim_source cleared. The entry trigger calls the
--      enqueue with two arguments and is not changed.
--   3. screening_appeal_for_person(p_appeal) (new, stable, service only): a person decides this appeal — screening_appeal_person_decides(level,
--      country), or a failed job is named for the appeal (law 1: an item the AI failed to judge three times).
--   4. screening_reading_reason(p_verdict) (new, volatile, service only): why a verdict joins the list read afterwards — refusal for a refusal; for
--      an approval, sample by the spec's rule (one in five of the first 500 ads, by count; from the 501st the first 50 of each week; every approval
--      of the next 100 after a person marks an approval wrong); NULL for a hold and for a verdict already on the list. Its counts read the jobs'
--      applied outcome and the readings alone, and exclude the job being applied (its row closes after the call).
-- Chained after the ledger's newest mark 20261206170500; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206170500') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1: the ledger''s newest mark 20261206170500 must be applied first';
  END IF;
  IF to_regprocedure('public.screening_enqueue(text,uuid)') IS NULL OR to_regprocedure('public.screening_enqueue(text,uuid,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1: the enqueue is missing or already takes an appeal';
  END IF;
  IF to_regprocedure('public.screening_appeal_person_decides(smallint,text)') IS NULL OR to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1: the appeal rule and the close core must exist';
  END IF;
  -- the live body of the enqueue is the one this file redeclares (carriage returns stripped on both sides, law 13)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid)'::regprocedure)
     IS DISTINCT FROM 'b31728c7df5165ba0da7eb83c81ad686' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1: the live screening_enqueue body is not the one this file redeclares';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_jobs'::regclass
              AND a.attname IN ('appeal_id', 'claim_source', 'applied_verdict_id', 'applied_at') AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1: the job table already holds one of the four columns';
  END IF;
  IF to_regprocedure('public.screening_appeal_for_person(uuid)') IS NOT NULL OR to_regprocedure('public.screening_reading_reason(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1: a function of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the job table
ALTER TABLE public.screening_jobs
  ADD COLUMN appeal_id          uuid NULL REFERENCES public.screening_appeals (id) ON DELETE CASCADE,
  ADD COLUMN claim_source       text NULL CHECK (claim_source IN ('start', 'run')),
  ADD COLUMN applied_verdict_id uuid NULL REFERENCES public.screening_verdicts (id) ON DELETE SET NULL,
  ADD COLUMN applied_at         timestamptz NULL;
ALTER TABLE public.screening_jobs DROP CONSTRAINT screening_jobs_stage_check;
ALTER TABLE public.screening_jobs ADD CONSTRAINT screening_jobs_stage_check CHECK (stage IN ('rules', 'first', 'second', 'appeal', 'apply'));
ALTER TABLE public.screening_jobs ADD CONSTRAINT screening_jobs_appeal_stage_check CHECK (appeal_id IS NULL OR stage IN ('appeal', 'apply'));
COMMENT ON COLUMN public.screening_jobs.appeal_id IS
  'Cursor stage 2 B3: the first appeal this job reads (stage appeal, then apply); null for an ad''s own job.';
COMMENT ON COLUMN public.screening_jobs.claim_source IS
  'Cursor stage 2 B3: how the job was claimed — start (aimed at its ad, the start at publish) or run (the minute job); the measure of law 12''s time to a result.';
COMMENT ON COLUMN public.screening_jobs.applied_verdict_id IS
  'Cursor stage 2 B3: the verdict the apply applied when the job closed applied (it may be a standing decision of an earlier job).';
COMMENT ON COLUMN public.screening_jobs.applied_at IS
  'Cursor stage 2 B3: when the job closed applied.';
CREATE INDEX screening_jobs_appeal_idx ON public.screening_jobs (appeal_id) WHERE appeal_id IS NOT NULL;
CREATE INDEX screening_jobs_applied_verdict_idx ON public.screening_jobs (applied_verdict_id) WHERE applied_verdict_id IS NOT NULL;
-- screening_reading_reason: the jobs applied, site-wide and since a time.
CREATE INDEX screening_jobs_applied_idx ON public.screening_jobs (applied_at, id) WHERE outcome = 'applied';
-- screening_reading_reason: the week's sample readings; the newest wrong mark.
CREATE INDEX screening_readings_sample_idx ON public.screening_readings (created_at) WHERE reason = 'sample';
CREATE INDEX screening_readings_wrong_idx ON public.screening_readings (marked_at DESC) WHERE mark = 'wrong';

-- ------------------------------------------------------------ 2. the enqueue, with its appeal
DROP FUNCTION public.screening_enqueue(text, uuid);
CREATE FUNCTION public.screening_enqueue(p_kind text, p_item uuid, p_appeal uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job   uuid;
  v_stage text := CASE WHEN p_appeal IS NULL THEN 'rules' ELSE 'appeal' END;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = p_kind AND k.built) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  -- an appeal names its own item: a job never carries another item's appeal
  IF p_appeal IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = p_appeal AND a.item_kind = p_kind AND a.item_id = p_item) THEN
    PERFORM public.door_refuse('badValue', 'appeal');
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'queued', stage = v_stage, appeal_id = p_appeal, claim_source = NULL, fingerprint = NULL, forced_second = false, tries = 0,
         outcome = NULL, last_failure = NULL, run_after = now(), claimed_at = NULL, lease_until = NULL, heartbeat_at = NULL
   WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state IN ('queued', 'claimed')
  RETURNING j.id INTO v_job;
  IF v_job IS NOT NULL THEN RETURN v_job; END IF;
  INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, stage, appeal_id)
  VALUES (p_kind, p_item, CASE WHEN p_kind = 'listing' THEN p_item END, v_stage, p_appeal)
  RETURNING id INTO v_job;
  RETURN v_job;
END
$function$;
COMMENT ON FUNCTION public.screening_enqueue(text, uuid, uuid) IS
  'Cursor stage 2 A1 and B3: the screening hook — resets the item''s open job to queued at stage rules (or, with an appeal, at stage appeal with the appeal named), or inserts one. Service role only.';
REVOKE ALL ON FUNCTION public.screening_enqueue(text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_enqueue(text, uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 3. who decides an appeal, with the failed job
CREATE FUNCTION public.screening_appeal_for_person(p_appeal uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  -- a person decides a second appeal, a first appeal while its market's switch is off, and a first appeal the AI failed to judge (a failed job)
  SELECT EXISTS (
    SELECT 1 FROM public.screening_appeals a
     WHERE a.id = p_appeal
       AND (public.screening_appeal_person_decides(a.level, a.home_country_code)
            OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.appeal_id = a.id AND j.state = 'failed')))
$function$;
COMMENT ON FUNCTION public.screening_appeal_for_person(uuid) IS
  'Cursor stage 2 B3: true when a person decides this appeal — screening_appeal_person_decides, or a failed job is named for the appeal. Service role only.';
REVOKE ALL ON FUNCTION public.screening_appeal_for_person(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_for_person(uuid) TO service_role;

-- ------------------------------------------------------------ 4. the list read afterwards: why a verdict joins it
CREATE FUNCTION public.screening_reading_reason(p_verdict uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  -- the rule's constants (the spec, DEC-450): the first ads are read one in five, each week's first approvals are read, and the next approvals
  -- after a wrong mark are all read
  c_first_ads constant integer := 500;
  c_every     constant integer := 5;
  c_week      constant integer := 50;
  c_widen     constant integer := 100;
  v_decision  text;
  v_applied   integer;
  v_approvals integer;
  v_week      timestamptz := date_trunc('week', now() AT TIME ZONE 'utc') AT TIME ZONE 'utc';
  v_wrong     timestamptz;
  v_n         integer;
BEGIN
  SELECT v.decision INTO v_decision FROM public.screening_verdicts v WHERE v.id = p_verdict;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('badValue', 'verdict');
  END IF;
  -- a hold has a person already; a verdict that is on the list stays as it is; a verdict with no decision is nothing to read
  IF v_decision IS NULL OR v_decision = 'hold' OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = p_verdict) THEN
    RETURN NULL;
  END IF;
  IF v_decision = 'refuse' THEN
    RETURN 'refusal';
  END IF;
  -- an approval (pass or reduce). Two applies at once count in turn, so the list is by count and never by chance.
  PERFORM pg_advisory_xact_lock(hashtext('screening_reading_reason'));
  -- (a) the first ads, site-wide: one approval in five, by the approval's ordinal among those applied
  SELECT count(*) INTO v_applied FROM (SELECT 1 FROM public.screening_jobs j WHERE j.outcome = 'applied' LIMIT c_first_ads) x;
  IF v_applied < c_first_ads THEN
    SELECT count(*) INTO v_approvals FROM public.screening_jobs j JOIN public.screening_verdicts a ON a.id = j.applied_verdict_id
     WHERE j.outcome = 'applied' AND a.decision IN ('pass', 'reduce');
    IF (v_approvals + 1) % c_every = 0 THEN RETURN 'sample'; END IF;
  ELSE
    -- (b) from the next ad on: the first approvals of each week (Monday 00:00 UTC)
    SELECT count(*) INTO v_n FROM (SELECT 1 FROM public.screening_readings r WHERE r.reason = 'sample' AND r.created_at >= v_week LIMIT c_week) x;
    IF v_n < c_week THEN RETURN 'sample'; END IF;
  END IF;
  -- (c) the widening: every approval until a hundred have been applied since a person last marked an approval wrong
  SELECT r.marked_at INTO v_wrong FROM public.screening_readings r JOIN public.screening_verdicts a ON a.id = r.verdict_id
   WHERE r.mark = 'wrong' AND a.decision IN ('pass', 'reduce')
   ORDER BY r.marked_at DESC LIMIT 1;
  IF v_wrong IS NOT NULL THEN
    SELECT count(*) INTO v_n FROM (SELECT 1 FROM public.screening_jobs j JOIN public.screening_verdicts a ON a.id = j.applied_verdict_id
                                    WHERE j.outcome = 'applied' AND j.applied_at > v_wrong AND a.decision IN ('pass', 'reduce') LIMIT c_widen) x;
    IF v_n < c_widen THEN RETURN 'sample'; END IF;
  END IF;
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_reading_reason(uuid) IS
  'Cursor stage 2 B3: why a verdict joins the list a person reads afterwards — refusal, or sample by the spec''s rule, or NULL (a hold, a verdict already on the list). Called by the apply before its job closes. Service role only.';
REVOKE ALL ON FUNCTION public.screening_reading_reason(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_reading_reason(uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the four columns' types, the three functions closed to the browser roles, definer, their volatility, the old enqueue gone,
--       the enqueue's body; the checks on planted rows (stage appeal, the table check, claim_source); an appeal's deletion takes its job.
--   (b) the enqueue: an unbuilt kind and a foreign appeal are refused and write nothing; the entry trigger still makes a job at stage rules; with
--       an appeal a job is made at stage appeal; a reused claimed job is reset (appeal and claim_source cleared) and an appeal can name it again.
--   (c) screening_appeal_for_person: a second appeal, a first appeal while the switch is off, and one with a failed job named for it are a
--       person's; a first appeal with the switch on, with a done job, or with another appeal's failed job is not.
--   (d) screening_reading_reason, each branch on planted jobs and readings (the baseline parked inside the rollback): a refusal, a hold, a verdict
--       already on the list; the ordinal one in five of the first 500 (the fourth no, the fifth yes), a reduce counts, a refusal applied does not
--       count as an approval, the 500th yes and the 499th no; from the 501st the weekly fifty (49 yes, 50 no, a reading before Monday not
--       counted); the widening after a wrong mark (99 yes, 100 no, a wrong mark on a refusal ignored); the function writes nothing.
--   (e) the counts' plans read the indexes this file made.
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
  v_fns     text[] := ARRAY['public.screening_enqueue(text,uuid,uuid)', 'public.screening_appeal_for_person(uuid)', 'public.screening_reading_reason(uuid)'];
  v_fn      text;
  v_ad      uuid;
  v_ad2     uuid;
  v_vr      uuid;
  v_vp      uuid;
  v_vr2     uuid;
  v_ap      uuid;
  v_ap2     uuid;
  v_ap3     uuid;
  v_job     uuid;
  v_job2    uuid;
  v_got     text;
  v_want    text;
  v_n       integer;
  v_week    timestamptz := date_trunc('week', now() AT TIME ZONE 'utc') AT TIME ZONE 'utc';
  v_line    text;
  v_plan    text;
  v_case    record;
  v_before  text;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_appeal_for_person(uuid)'::regprocedure) <> 's'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_reading_reason(uuid)'::regprocedure) <> 'v'
     OR to_regprocedure('public.screening_enqueue(text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): a volatility differs, or the two-argument enqueue stands';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'b9ae6db94b7ab6836f299ada1a479f03' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): the enqueue''s body is not the one this file declares';
  END IF;
  IF (SELECT string_agg(c.column_name || ':' || c.data_type || ':' || c.is_nullable, ' | ' ORDER BY c.column_name) FROM information_schema.columns c
       WHERE c.table_schema = 'public' AND c.table_name = 'screening_jobs' AND c.column_name IN ('appeal_id', 'claim_source', 'applied_verdict_id', 'applied_at'))
     IS DISTINCT FROM 'appeal_id:uuid:YES | applied_at:timestamp with time zone:YES | applied_verdict_id:uuid:YES | claim_source:text:YES' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): the four columns are not as declared';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b31-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof: the scratch market has no anchor'; END IF;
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
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b3%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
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

    CREATE FUNCTION pg_temp.b3_plant(p_ad uuid, p_n integer, p_verdict uuid, p_age interval) RETURNS void LANGUAGE sql AS $plant$
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, outcome, applied_verdict_id, applied_at)
      SELECT 'listing', p_ad, p_ad, 'done', 'apply', 'applied', p_verdict, now() - p_age FROM generate_series(1, p_n)
    $plant$;
    CREATE FUNCTION pg_temp.b3_samples(p_ad uuid, p_n integer, p_age interval) RETURNS void LANGUAGE plpgsql AS $smp$
    DECLARE v_v uuid;
    BEGIN
      FOR i IN 1..p_n LOOP
        v_v := pg_temp.b3_verdict(p_ad, 'first', 'pass', interval '1 minute');
        INSERT INTO public.screening_readings (verdict_id, reason, created_at) VALUES (v_v, 'sample', now() - p_age);
      END LOOP;
    END
    $smp$;
    CREATE FUNCTION pg_temp.b3_clear() RETURNS void LANGUAGE plpgsql AS $clr$
    BEGIN
      DELETE FROM public.screening_readings r USING public.screening_verdicts v WHERE v.id = r.verdict_id AND v.model = 'scratch-model';
      DELETE FROM public.screening_jobs j WHERE j.state = 'done' AND j.outcome = 'applied' AND j.item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = 'XZ');
    END
    $clr$;
    CREATE FUNCTION pg_temp.b3_reason(p_ad uuid, p_decision text) RETURNS text LANGUAGE plpgsql AS $rs$
    DECLARE v_v uuid;
    BEGIN
      v_v := pg_temp.b3_verdict(p_ad, 'first', p_decision, interval '0 seconds');
      RETURN public.screening_reading_reason(v_v);
    END
    $rs$;
    CREATE FUNCTION pg_temp.b3_plan(p_sql text) RETURNS text LANGUAGE plpgsql AS $pl$
    DECLARE
      v_line text;
      v_out  text := '';
    BEGIN
      FOR v_line IN EXECUTE 'EXPLAIN ' || p_sql LOOP v_out := v_out || v_line || chr(10); END LOOP;
      RETURN v_out;
    END
    $pl$;
    REVOKE ALL ON FUNCTION pg_temp.b3_plan(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_plant(uuid, integer, uuid, interval) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_samples(uuid, integer, interval) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_clear() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_reason(uuid, text) FROM PUBLIC;
    -- the baseline of the reading rule's counts is parked inside the rollback: no real job counts as applied, no real reading as new
    UPDATE public.screening_jobs SET outcome = 'superseded' WHERE outcome = 'applied';
    UPDATE public.screening_readings SET created_at = timestamptz '2000-01-01', marked_at = CASE WHEN mark IS NOT NULL THEN timestamptz '2000-01-01' END
     WHERE created_at > timestamptz '2000-01-01';

    v_ad := pg_temp.b3_ad('one', 'rejected', v_seller);
    v_ad2 := pg_temp.b3_ad('two', 'rejected', v_other);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '1 hour');
    v_vp := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '2 hours');
    v_vr2 := pg_temp.b3_verdict(v_ad2, 'second', 'refuse', interval '1 hour');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_ap2 := pg_temp.b3_appeal(v_ad2, v_vr2, 1::smallint);

    -- (a) the checks on planted rows: each answers its state, and the table is as it was
    FOR v_case IN SELECT * FROM (VALUES
      (1, format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome) VALUES (%L, %L, %L, %L, %L, %L, %L)',
                 'listing', v_ad, v_ad, 'done', 'rules', v_ap, 'stale'), '23514:%', 'an appeal on a job at stage rules'),
      (2, format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome) VALUES (%L, %L, %L, %L, %L, %L, %L)',
                 'listing', v_ad, v_ad, 'done', 'second', v_ap, 'stale'), '23514:%', 'an appeal on a job at stage second'),
      (3, format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, claim_source, outcome) VALUES (%L, %L, %L, %L, %L, %L, %L)',
                 'listing', v_ad, v_ad, 'done', 'rules', 'x', 'stale'), '23514:%', 'a claim source that is neither start nor run'),
      (4, format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, outcome) VALUES (%L, %L, %L, %L, %L, %L)',
                 'listing', v_ad, v_ad, 'done', 'forth', 'stale'), '23514:%', 'a stage that is not one of the five'),
      (5, format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome, claim_source) VALUES (%L, %L, %L, %L, %L, %L, %L, %L)',
                 'listing', v_ad, v_ad, 'done', 'appeal', v_ap, 'stale', 'start'), 'ok', 'an appeal at stage appeal, claimed by a start'),
      (6, format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome, claim_source) VALUES (%L, %L, %L, %L, %L, %L, %L, %L)',
                 'listing', v_ad, v_ad, 'done', 'apply', v_ap, 'stale', 'run'), 'ok', 'an appeal at stage apply, claimed by a run')
    ) AS t(n, sql, want, what)
    LOOP
      v_got := pg_temp.b3_try(v_case.sql);
      IF v_got NOT LIKE v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): % answered % (wanted %)', v_case.what, v_got, v_case.want;
      END IF;
    END LOOP;
    -- the two accepted rows stand (a try keeps its effects when it succeeds); an appeal's deletion takes the jobs that name it
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.appeal_id = v_ap) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): the two accepted rows are not there';
    END IF;
    DELETE FROM public.screening_appeals a WHERE a.id = v_ap AND a.item_id = v_ad;
    IF EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.appeal_id = v_ap) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (a): an appeal''s deletion left a job that names it';
    END IF;
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);

    -- (b) the enqueue
    v_before := md5(coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j), ''));
    v_got := pg_temp.b3_try(format('SELECT public.screening_enqueue(%L, %L)', 'zz', v_ad));
    IF v_got IS DISTINCT FROM 'P0D01:badValue:kind' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): an unbuilt kind answered %', v_got; END IF;
    v_got := pg_temp.b3_try(format('SELECT public.screening_enqueue(%L, %L, %L)', 'listing', v_ad, v_ap2));
    IF v_got IS DISTINCT FROM 'P0D01:badValue:appeal' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): another item''s appeal answered %', v_got; END IF;
    IF md5(coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j), '')) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): a refused enqueue wrote a job';
    END IF;
    -- the entry trigger (two arguments) makes the ad's own job at stage rules, no appeal
    v_n := 0;
    v_ad2 := pg_temp.b3_ad('three', 'screening', v_other);
    SELECT count(*) INTO v_n FROM public.screening_jobs j WHERE j.item_id = v_ad2 AND j.state = 'queued' AND j.stage = 'rules' AND j.appeal_id IS NULL;
    IF v_n <> 1 THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): the entry trigger did not make one job at stage rules'; END IF;
    -- with an appeal: a new job at stage appeal
    v_job := public.screening_enqueue('listing', v_ad, v_ap);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'appeal' AND j.appeal_id = v_ap
                    AND j.claim_source IS NULL AND j.tries = 0 AND j.item_id = v_ad AND j.listing_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): the enqueue with an appeal did not make the job at stage appeal';
    END IF;
    -- a claimed job is reset to the ad's own work: stage rules, no appeal, no claim source, no lease
    UPDATE public.screening_jobs SET state = 'claimed', stage = 'apply', claim_source = 'run', tries = 2, lease_until = now() + interval '1 minute',
           fingerprint = repeat('a', 64), claimed_at = now() WHERE id = v_job;
    v_job2 := public.screening_enqueue('listing', v_ad);
    IF v_job2 IS DISTINCT FROM v_job OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'rules' AND j.appeal_id IS NULL
                    AND j.claim_source IS NULL AND j.tries = 0 AND j.lease_until IS NULL AND j.fingerprint IS NULL)
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_ad AND j.state IN ('queued', 'claimed')) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): a reused job was not reset to the ad''s own work, or a second open job exists';
    END IF;
    -- and an appeal can name the reused job again
    v_job2 := public.screening_enqueue('listing', v_ad, v_ap);
    IF v_job2 IS DISTINCT FROM v_job OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.stage = 'appeal' AND j.appeal_id = v_ap) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (b): an appeal did not name the reused job';
    END IF;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'stale', lease_until = NULL WHERE id = v_job;

    -- (c) who decides an appeal
    v_ap3 := pg_temp.b3_appeal(v_ad, v_vr, 2::smallint);
    -- the market's switch is off: a first appeal is a person's
    IF NOT public.screening_appeal_for_person(v_ap) OR NOT public.screening_appeal_for_person(v_ap3) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (c): with the switch off a first appeal, or a second appeal, is not a person''s';
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    IF public.screening_appeal_for_person(v_ap) OR NOT public.screening_appeal_for_person(v_ap3) OR public.screening_appeal_for_person(gen_random_uuid()) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (c): with the switch on a first appeal is a person''s, or a second appeal is not, or an unknown appeal is';
    END IF;
    -- a done job named for the appeal, and a failed job of another appeal, change nothing; a failed job named for it does
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome) VALUES ('listing', v_ad, v_ad, 'done', 'appeal', v_ap, 'stale');
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome) VALUES ('listing', v_ad2, v_ad2, 'failed', 'appeal', v_ap2, 'failed');
    IF public.screening_appeal_for_person(v_ap) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (c): a done job, or another appeal''s failed job, made the appeal a person''s';
    END IF;
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, outcome, last_failure) VALUES ('listing', v_ad, v_ad, 'failed', 'appeal', v_ap, 'failed', 'timeout');
    IF NOT public.screening_appeal_for_person(v_ap) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (c): a failed job named for the appeal did not make it a person''s';
    END IF;

    -- (d) the reading's reason: the baseline is empty, so the counts are the planted rows alone
    SELECT count(*) INTO v_n FROM public.screening_jobs j WHERE j.outcome = 'applied';
    IF v_n <> 0 THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): % applied jobs stand before the planting', v_n; END IF;
    IF pg_temp.b3_reason(v_ad, 'refuse') IS DISTINCT FROM 'refusal' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): a refusal is not read'; END IF;
    IF pg_temp.b3_reason(v_ad, 'hold') IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): a hold is read'; END IF;
    v_vr2 := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '0 seconds');
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_vr2, 'disagreement');
    IF public.screening_reading_reason(v_vr2) IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): a verdict already on the list is read again'; END IF;
    IF (SELECT count(*) FROM public.screening_readings r JOIN public.screening_verdicts v ON v.id = r.verdict_id WHERE v.model = 'scratch-model') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): a call wrote a reading';
    END IF;
    -- the first 500 ads: the approval's ordinal is the applied approvals so far plus one; one in five
    FOR v_case IN SELECT * FROM (VALUES
      (0, 'pass', NULL::text), (3, 'pass', NULL), (4, 'pass', 'sample'), (5, 'pass', NULL), (6, 'pass', NULL), (9, 'pass', 'sample'),
      (4, 'reduce', 'sample'), (498, 'pass', NULL), (499, 'pass', 'sample')
    ) AS t(planted, decision, want)
    LOOP
      PERFORM pg_temp.b3_clear();
      PERFORM pg_temp.b3_plant(v_ad, v_case.planted, v_vp, interval '2 days');
      v_got := pg_temp.b3_reason(v_ad, v_case.decision);
      IF v_got IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): % applied approvals and a % answered % (wanted %)', v_case.planted, v_case.decision, coalesce(v_got, 'NULL'), coalesce(v_case.want, 'NULL');
      END IF;
    END LOOP;
    -- an applied refusal is no approval: four refusals and no approval make the next approval the first; four and four make it the fifth
    PERFORM pg_temp.b3_clear();
    PERFORM pg_temp.b3_plant(v_ad, 4, v_vr, interval '2 days');
    IF pg_temp.b3_reason(v_ad, 'pass') IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): applied refusals counted as approvals'; END IF;
    PERFORM pg_temp.b3_plant(v_ad, 4, v_vp, interval '2 days');
    IF pg_temp.b3_reason(v_ad, 'pass') IS DISTINCT FROM 'sample' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): four refusals and four approvals did not make the fifth approval a sample'; END IF;
    -- the 501st ad on: the first fifty approvals of the week (samples made this week count; an older week's do not)
    FOR v_case IN SELECT * FROM (VALUES
      (0, 0, 'sample'::text), (49, 0, 'sample'), (50, 0, NULL), (49, 60, 'sample'), (50, 60, NULL)
    ) AS t(this_week, older, want)
    LOOP
      PERFORM pg_temp.b3_clear();
      PERFORM pg_temp.b3_plant(v_ad, 500, v_vp, interval '2 days');
      PERFORM pg_temp.b3_samples(v_ad, v_case.this_week, interval '0 seconds');
      PERFORM pg_temp.b3_samples(v_ad, v_case.older, interval '8 days');
      v_got := pg_temp.b3_reason(v_ad, 'pass');
      IF v_got IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): % samples this week and % older answered % (wanted %)', v_case.this_week, v_case.older, coalesce(v_got, 'NULL'), coalesce(v_case.want, 'NULL');
      END IF;
    END LOOP;
    -- the widening: a person marked an approval wrong an hour ago; every approval of the next hundred applied is read
    FOR v_case IN SELECT * FROM (VALUES
      (99, false, 'sample'::text), (100, false, NULL), (100, true, NULL)
    ) AS t(since, refusal_mark, want)
    LOOP
      PERFORM pg_temp.b3_clear();
      PERFORM pg_temp.b3_plant(v_ad, 500, v_vp, interval '2 days');
      PERFORM pg_temp.b3_samples(v_ad, 50, interval '0 seconds');
      INSERT INTO public.screening_readings (verdict_id, reason, mark, marked_at)
      VALUES (pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '3 hours'), 'disagreement', 'wrong', now() - interval '1 hour');
      PERFORM pg_temp.b3_plant(v_ad, v_case.since, v_vp, interval '30 minutes');
      IF v_case.refusal_mark THEN
        INSERT INTO public.screening_readings (verdict_id, reason, mark, marked_at)
        VALUES (pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours'), 'refusal', 'wrong', now() - interval '1 minute');
      END IF;
      v_got := pg_temp.b3_reason(v_ad, 'pass');
      IF v_got IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): % applied since a wrong mark (refusal mark %) answered % (wanted %)', v_case.since, v_case.refusal_mark, coalesce(v_got, 'NULL'), coalesce(v_case.want, 'NULL');
      END IF;
    END LOOP;
    -- the widening inside the first phase: seven approvals applied (the eighth would not be read) and a wrong mark an hour ago
    PERFORM pg_temp.b3_clear();
    PERFORM pg_temp.b3_plant(v_ad, 6, v_vp, interval '2 days');
    INSERT INTO public.screening_readings (verdict_id, reason, mark, marked_at)
    VALUES (pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '3 hours'), 'disagreement', 'wrong', now() - interval '1 hour');
    IF pg_temp.b3_reason(v_ad, 'pass') IS DISTINCT FROM 'sample' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): a wrong mark did not widen the first phase'; END IF;
    -- the function writes nothing: the counts of jobs and readings are the same after a call
    v_before := (SELECT count(*) FROM public.screening_jobs)::text || ':' || (SELECT count(*) FROM public.screening_readings)::text;
    v_vp := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '0 seconds');
    v_want := public.screening_reading_reason(v_vp);
    IF v_before IS DISTINCT FROM (SELECT count(*) FROM public.screening_jobs)::text || ':' || (SELECT count(*) FROM public.screening_readings)::text THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (d): the reading rule wrote a row';
    END IF;

    -- (e) the counts read the indexes this file made (a scan of the tiny scratch tables otherwise: seqscan off, inside the rollback)
    PERFORM set_config('enable_seqscan', 'off', true);
    v_plan := pg_temp.b3_plan('SELECT count(*) FROM (SELECT 1 FROM public.screening_jobs j WHERE j.outcome = ''applied'' LIMIT 500) x');
    RAISE NOTICE 'explain applied jobs: %', replace(v_plan, chr(10), ' | ');
    IF v_plan NOT LIKE '%screening_jobs_applied_idx%' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (e): the applied count does not read its index'; END IF;
    v_plan := pg_temp.b3_plan('SELECT count(*) FROM (SELECT 1 FROM public.screening_readings r WHERE r.reason = ''sample'' AND r.created_at >= now() LIMIT 50) x');
    RAISE NOTICE 'explain week samples: %', replace(v_plan, chr(10), ' | ');
    IF v_plan NOT LIKE '%screening_readings_sample_idx%' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (e): the week''s samples do not read their index'; END IF;
    v_plan := pg_temp.b3_plan('SELECT r.marked_at FROM public.screening_readings r WHERE r.mark = ''wrong'' ORDER BY r.marked_at DESC LIMIT 1');
    RAISE NOTICE 'explain newest wrong mark: %', replace(v_plan, chr(10), ' | ');
    IF v_plan NOT LIKE '%screening_readings_wrong_idx%' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (e): the newest wrong mark does not read its index'; END IF;
    v_plan := pg_temp.b3_plan('SELECT count(*) FROM (SELECT 1 FROM public.screening_jobs j WHERE j.outcome = ''applied'' AND j.applied_at > now() LIMIT 100) x');
    RAISE NOTICE 'explain applied since: %', replace(v_plan, chr(10), ' | ');
    IF v_plan NOT LIKE '%screening_jobs_applied_idx%' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof (e): the applied-since count does not read its index'; END IF;
    PERFORM set_config('enable_seqscan', 'on', true);

    RAISE EXCEPTION 'stage2-b3-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b31-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-s2b31-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100000') ON CONFLICT DO NOTHING;
