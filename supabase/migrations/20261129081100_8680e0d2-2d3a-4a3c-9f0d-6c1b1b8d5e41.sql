-- e2e-areas: admin-screening

-- Cursor bundle C2a, Part B, file 2 of 5 — THE SEVEN LITERAL LISTS READ THE REGISTRY; A LATE JOB IS VISIBLE; ONE STAFF READER
-- (the ops invariant, governance §11; brief docs/governance/briefs/cursor-bundle-c2a.md STEP 3 (2); file 1 is applied first).
--   1. Six functions guarded a job's name by the literal list ('name-check-catchup'); each is redeclared WHOLE from its live
--      definition (live md5s checked, the carrier law: both sides chr(13)-stripped), byte for byte apart from the named change:
--      job_call, job_lease_take, job_pause_set, job_run_claim and admin_job_resume accept a job whose registry row is
--      kind = 'route' (a job pg_cron runs through job_run is never dispatched, leased or paused); job_health_core accepts any
--      registered job. The seventh list, the CHECK job_runs_job_check, went in file 1 (with its two siblings).
--   2. job_health_core gains one key, `overdue`: true when the job's newest run started more than every_seconds * 2 + 300
--      seconds ago, or when it has none at all. Every key it answers today stays (job, last, dispatched_unclaimed, paused).
--   3. admin_jobs_health() (new door): services:view in the global form, then one job_health_core(job, NULL) per registry row,
--      ordered by job, in an array. Its manifest and public-surface lines land with it.
-- Proofs on scratch rows under a sentinel rollback.

DO $pre$
DECLARE
  v_fn  text;
  v_md5 text;
  v_was text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129100000') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 2: the mark 20261129100000 (file 1) must be applied first';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regprocedure('public.job_run(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 2: the registry or the runner is missing';
  END IF;
  IF to_regprocedure('public.admin_jobs_health()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 2: admin_jobs_health already exists';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.job_call(text)', '90c0590e57f5a703084e515e2a657eae'),
    ('public.job_health_core(text,uuid)', '48dd2264b7ace8513cb1500fcd964f82'),
    ('public.job_lease_take(text,uuid,integer)', '0d63b753d7dff95917b6099d0caab58e'),
    ('public.job_pause_set(text,text)', '0b2010d1a697e8953bbff99d5fd5a297'),
    ('public.job_run_claim(text,bigint)', '533f86fbb541f48eec1783b9c9545e99'),
    ('public.admin_job_resume(text)', '8fe5e060904ceff71a67d3bd754254c3')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. job_call (whole from its last declaration)
CREATE OR REPLACE FUNCTION public.job_call(p_job text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_secret text;
  v_base   text;
  v_ts     bigint := floor(extract(epoch FROM clock_timestamp()))::bigint;
  v_run    uuid;
  v_req    bigint;
BEGIN
  IF p_job IS NULL OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = p_job AND s.kind = 'route') THEN RAISE EXCEPTION 'badValue:job'; END IF;
  -- J-1 (INC-1000): a call nobody claimed is past any claim after job_run_claim's 300 s window;
  -- it is closed as 'lost', so it never stays 'dispatched'. Why it was lost is in the route's log.
  UPDATE public.job_runs SET outcome = 'lost', reason = 'never_claimed', finished_at = now()
   WHERE job = p_job AND outcome = 'dispatched' AND claimed_at IS NULL
     AND started_at < now() - interval '10 minutes';
  SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'job_secret' LIMIT 1;
  SELECT rtrim(decrypted_secret, '/') INTO v_base FROM vault.decrypted_secrets WHERE name = 'job_base_url' LIMIT 1;
  IF coalesce(v_secret, '') = '' OR coalesce(v_base, '') = '' THEN
    INSERT INTO public.job_runs(job, outcome, reason, finished_at)
      VALUES (p_job, 'not_configured', 'vault_entry_missing', now()) RETURNING id INTO v_run;
    RETURN jsonb_build_object('run', v_run, 'outcome', 'not_configured');
  END IF;
  IF v_base !~ '^https://[a-z0-9.-]+(:[0-9]{1,5})?$' THEN
    INSERT INTO public.job_runs(job, outcome, reason, finished_at)
      VALUES (p_job, 'not_configured', 'base_url_shape', now()) RETURNING id INTO v_run;
    RETURN jsonb_build_object('run', v_run, 'outcome', 'not_configured');
  END IF;
  INSERT INTO public.job_runs(job, ts, outcome) VALUES (p_job, v_ts, 'dispatched') RETURNING id INTO v_run;
  v_req := net.http_post(
    url := v_base || '/api/public/jobs/' || p_job,
    body := '{}'::jsonb,
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-job-timestamp', v_ts::text,
      'x-job-signature', encode(extensions.hmac(p_job || '.' || v_ts::text, v_secret, 'sha256'), 'hex')),
    timeout_milliseconds := 60000);
  UPDATE public.job_runs SET net_request_id = v_req WHERE id = v_run;
  RETURN jsonb_build_object('run', v_run, 'outcome', 'dispatched');
END;
$function$;
REVOKE ALL ON FUNCTION public.job_call(text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.job_call(text) TO service_role;

-- ------------------------------------------------------------ 2. job_health_core (whole; one key joins: overdue)
CREATE OR REPLACE FUNCTION public.job_health_core(p_job text, p_run uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  v_run   record;
  v_pause_reason text;
  v_pause_since  timestamptz;
  v_found boolean;
  v_every  integer;
  v_newest timestamptz;
BEGIN
  SELECT s.every_seconds INTO v_every FROM public.scheduled_jobs s WHERE s.job = p_job;
  IF p_job IS NULL OR v_every IS NULL THEN RAISE EXCEPTION 'badValue:job'; END IF;
  SELECT r.outcome, r.reason, r.started_at, r.claimed_at, r.finished_at INTO v_run
    FROM public.job_runs r
   WHERE r.job = p_job AND (p_run IS NULL OR r.id = p_run)
   ORDER BY r.started_at DESC
   LIMIT 1;
  v_found := FOUND;
  IF p_run IS NULL THEN
    SELECT p.reason, p.since INTO v_pause_reason, v_pause_since FROM public.job_pauses p WHERE p.job = p_job;
  END IF;
  -- A late job: the job's newest run (whichever run `last` shows) began more than twice its interval and five
  -- minutes ago, or the job has never run.
  SELECT max(r.started_at) INTO v_newest FROM public.job_runs r WHERE r.job = p_job;
  RETURN jsonb_build_object(
    'job', p_job,
    'last', CASE WHEN v_found THEN jsonb_build_object(
              'outcome', v_run.outcome, 'reason', v_run.reason,
              'started_at', v_run.started_at, 'finished_at', v_run.finished_at) END,
    'dispatched_unclaimed', v_found AND v_run.outcome = 'dispatched' AND v_run.claimed_at IS NULL
                            AND v_run.started_at < now() - interval '2 minutes',
    'paused', CASE WHEN v_pause_reason IS NOT NULL
              THEN jsonb_build_object('reason', v_pause_reason, 'since', v_pause_since) END,
    'overdue', v_newest IS NULL OR v_newest < now() - make_interval(secs => v_every * 2 + 300));
END $function$;
REVOKE ALL ON FUNCTION public.job_health_core(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.job_health_core(text, uuid) TO service_role;

-- ------------------------------------------------------------ 3. job_lease_take, job_pause_set, job_run_claim (whole)
CREATE OR REPLACE FUNCTION public.job_lease_take(p_job text, p_holder uuid, p_seconds integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_n integer;
BEGIN
  IF p_job IS NULL OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = p_job AND s.kind = 'route') THEN RAISE EXCEPTION 'badValue:job'; END IF;
  IF p_holder IS NULL THEN RAISE EXCEPTION 'badValue:holder'; END IF;
  IF p_seconds IS NULL OR p_seconds < 10 OR p_seconds > 900 THEN RAISE EXCEPTION 'badValue:seconds'; END IF;
  INSERT INTO public.job_leases(job, holder, expires_at)
       VALUES (p_job, p_holder, now() + make_interval(secs => p_seconds))
  ON CONFLICT (job) DO UPDATE SET holder = EXCLUDED.holder, expires_at = EXCLUDED.expires_at
   WHERE public.job_leases.expires_at < now();
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n > 0;
END $function$;
REVOKE ALL ON FUNCTION public.job_lease_take(text, uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_lease_take(text, uuid, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.job_pause_set(p_job text, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF p_job IS NULL OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = p_job AND s.kind = 'route') THEN RAISE EXCEPTION 'badValue:job'; END IF;
  IF p_reason IS NULL OR p_reason NOT IN ('credits','policy','rate_limit') THEN RAISE EXCEPTION 'badValue:reason'; END IF;
  INSERT INTO public.job_pauses(job, reason) VALUES (p_job, p_reason)
  ON CONFLICT (job) DO UPDATE SET reason = EXCLUDED.reason;
END $function$;
REVOKE ALL ON FUNCTION public.job_pause_set(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_pause_set(text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.job_run_claim(p_job text, p_ts bigint)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_now bigint := floor(extract(epoch FROM clock_timestamp()))::bigint;
  v_run uuid;
BEGIN
  IF p_job IS NULL OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = p_job AND s.kind = 'route') THEN RAISE EXCEPTION 'badValue:job'; END IF;
  IF p_ts IS NULL OR p_ts < v_now - 300 OR p_ts > v_now + 60 THEN RAISE EXCEPTION 'refused:window'; END IF;
  UPDATE public.job_runs SET claimed_at = now()
   WHERE job = p_job AND ts = p_ts AND outcome = 'dispatched' AND claimed_at IS NULL
  RETURNING id INTO v_run;
  IF v_run IS NULL THEN RAISE EXCEPTION 'refused:replay'; END IF;
  RETURN v_run;
END $function$;
REVOKE ALL ON FUNCTION public.job_run_claim(text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_run_claim(text, bigint) TO service_role;

-- ------------------------------------------------------------ 4. admin_job_resume (whole from its last declaration)
CREATE OR REPLACE FUNCTION public.admin_job_resume(p_job text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_pause record;
BEGIN
  -- The door's authority, its second factor and its dial (staff_config; INC-1038), in one gate.
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_job IS NULL OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = p_job AND s.kind = 'route') THEN PERFORM public.door_refuse('badValue', 'job'); END IF;
  SELECT p.reason, p.since INTO v_pause FROM public.job_pauses p WHERE p.job = p_job FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'notPaused'); END IF;
  PERFORM public.job_pause_clear(p_job);
  PERFORM public.log_audit('job.resumed', 'job', p_job,
    jsonb_build_object('old', jsonb_build_object('reason', v_pause.reason, 'since', v_pause.since)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_job_resume', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_job_resume(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_job_resume(text) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. admin_jobs_health (new staff reader)
CREATE FUNCTION public.admin_jobs_health()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  RETURN coalesce(
    (SELECT jsonb_agg(public.job_health_core(s.job, NULL) ORDER BY s.job) FROM public.scheduled_jobs s),
    '[]'::jsonb);
END $door$;
COMMENT ON FUNCTION public.admin_jobs_health() IS
  'Cursor bundle C2a, Part B: every scheduled job''s health for staff, one job_health_core answer per registry row ordered by job — last run, unanswered dispatch, pause and overdue. services:view, no second-factor dial of its own, a read.';
REVOKE ALL ON FUNCTION public.admin_jobs_health() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_jobs_health() TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, rolled back by the sentinel)
--   (a) the seven functions: header (definer, volatility, search_path), grants, and no literal job list left in a body.
--   (b) the dispatch functions accept a scratch `route` job and refuse a `sql` job, an unknown name and NULL with badValue:job;
--       a lease is taken once; a pause shows in job_health_core; a claim of a dispatched scratch run is once.
--   (c) job_health_core: its five keys exactly; overdue for a job with no run, with a run past twice its interval and five
--       minutes, and not with a run inside it.
--   (d) admin_jobs_health: refused with no caller and a member (PGRST), the holder reads every registry row in job order;
--       admin_job_resume accepts a scratch route job (notPaused, then resumed) and refuses a sql job and an unknown name.
DO $proof$
DECLARE
  -- Letters only (law 15): a scratch key never reads as a number.
  v_stem    text := translate(substr(md5(gen_random_uuid()::text), 1, 10), '0123456789', 'ghijkmnopr');
  v_tag     text;
  v_route   text;
  v_s       uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_role    uuid;
  v_claims  jsonb;
  v_holder  uuid := gen_random_uuid();
  v_run     uuid;
  v_ts      bigint;
  v_got     text;
  v_st      text;
  v_want    text;
  v_job     text;
  v_fn      text;
  v_answer  jsonb;
  v_msg     text;
  v_n       integer;
BEGIN
  -- (a)
  FOREACH v_fn IN ARRAY ARRAY[
    'public.job_call(text)', 'public.job_health_core(text,uuid)', 'public.job_lease_take(text,uuid,integer)',
    'public.job_pause_set(text,text)', 'public.job_run_claim(text,bigint)', 'public.admin_job_resume(text)',
    'public.admin_jobs_health()'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR (SELECT proconfig::text <> '{search_path=public}' FROM pg_proc WHERE oid = v_fn::regprocedure)
       OR (SELECT prosrc ~ 'NOT IN \(''name-check-catchup''\)' FROM pg_proc WHERE oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (a): %''s grants, search_path or job list differ', v_fn;
    END IF;
    IF has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
         <> (v_fn IN ('public.admin_job_resume(text)', 'public.admin_jobs_health()')) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (a): %''s authenticated grant differs', v_fn;
    END IF;
  END LOOP;
  IF (SELECT provolatile <> 's' OR prosecdef FROM pg_proc WHERE oid = 'public.job_health_core(text,uuid)'::regprocedure)
     OR (SELECT provolatile <> 's' OR NOT prosecdef FROM pg_proc WHERE oid = 'public.admin_jobs_health()'::regprocedure)
     OR (SELECT provolatile <> 'v' OR NOT prosecdef FROM pg_proc WHERE oid = 'public.job_call(text)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (a): a volatility or definer flag differs';
  END IF;

  v_tag := 'e2e-mig-c2a2-' || v_stem;
  v_route := v_tag || '-rte';
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_route, 'route', NULL, 60);

    -- (b) the dispatch functions
    FOREACH v_job IN ARRAY ARRAY['job-runs-prune', v_tag || '-none', NULL] LOOP
      FOR v_fn IN SELECT unnest(ARRAY['job_call(%L)', 'job_lease_take(%L, gen_random_uuid(), 30)',
                                      'job_pause_set(%L, ''credits'')', 'job_run_claim(%L, 1)']) LOOP
        v_got := NULL;
        BEGIN
          EXECUTE 'SELECT public.' || format(v_fn, v_job);
        EXCEPTION WHEN OTHERS THEN
          GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
        END;
        IF v_got IS DISTINCT FROM 'badValue:job' THEN
          RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): % for % answered %, not badValue:job', v_fn, coalesce(v_job, 'NULL'), v_got;
        END IF;
      END LOOP;
    END LOOP;
    -- job_health_core: any REGISTERED job (a sql job too), never an unknown name or NULL
    IF public.job_health_core('job-runs-prune', NULL) ->> 'job' IS DISTINCT FROM 'job-runs-prune' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): job_health_core refused a registered sql job';
    END IF;
    FOREACH v_job IN ARRAY ARRAY[v_tag || '-none', NULL] LOOP
      v_got := NULL;
      BEGIN
        PERFORM public.job_health_core(v_job, NULL);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
      END;
      IF v_got IS DISTINCT FROM 'badValue:job' THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): job_health_core for % answered %', coalesce(v_job, 'NULL'), v_got;
      END IF;
    END LOOP;
    IF NOT public.job_lease_take(v_route, v_holder, 30) OR public.job_lease_take(v_route, gen_random_uuid(), 30) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): a lease of a route job is not taken once';
    END IF;
    PERFORM public.job_pause_set(v_route, 'credits');
    IF public.job_health_core(v_route, NULL) -> 'paused' ->> 'reason' IS DISTINCT FROM 'credits' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): the pause of a route job is not read';
    END IF;
    INSERT INTO public.job_runs (job, ts, outcome)
    VALUES (v_route, floor(extract(epoch FROM clock_timestamp()))::bigint, 'dispatched')
    RETURNING id, ts INTO v_run, v_ts;
    IF public.job_run_claim(v_route, v_ts) IS DISTINCT FROM v_run THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): the claim did not return the dispatched run';
    END IF;
    v_got := NULL;
    BEGIN
      PERFORM public.job_run_claim(v_route, v_ts);
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
    END;
    IF v_got IS DISTINCT FROM 'refused:replay' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (b): a replayed claim answered %', v_got;
    END IF;
    DELETE FROM public.job_runs WHERE job = v_route;
    DELETE FROM public.job_pauses WHERE job = v_route;

    -- (c) job_health_core: the keys, and overdue at the edges (interval 60 s: the line is 60 * 2 + 300 = 420 s)
    v_answer := public.job_health_core(v_route, NULL);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_answer) k)
         IS DISTINCT FROM ARRAY['dispatched_unclaimed', 'job', 'last', 'overdue', 'paused']
       OR v_answer -> 'overdue' <> 'true'::jsonb OR v_answer -> 'last' <> 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (c): a job with no run answered %', v_answer;
    END IF;
    INSERT INTO public.job_runs (job, outcome, started_at) VALUES (v_route, 'ok', now() - interval '400 seconds');
    IF public.job_health_core(v_route, NULL) -> 'overdue' <> 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (c): a run inside the line is overdue';
    END IF;
    DELETE FROM public.job_runs WHERE job = v_route;
    INSERT INTO public.job_runs (job, outcome, started_at) VALUES (v_route, 'ok', now() - interval '440 seconds');
    IF public.job_health_core(v_route, NULL) -> 'overdue' <> 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (c): a run past the line is not overdue';
    END IF;
    -- an older run does not outlast a newer one: the newest run decides, whichever run `last` shows
    INSERT INTO public.job_runs (job, outcome, started_at) VALUES (v_route, 'ok', now() - interval '10 seconds');
    IF public.job_health_core(v_route, NULL) -> 'overdue' <> 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (c): the newest run did not decide overdue';
    END IF;

    -- (d) the staff reader and the resume door
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_s, 'staff_config', 1000);
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('services', 'manage'), ('services', 'view'));
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 2 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof: a permission of services is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    v_claims := jsonb_build_object(
      'none', '{}',
      'plain', json_build_object('sub', v_plain::text, 'role', 'authenticated')::text,
      's', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text);

    FOREACH v_job IN ARRAY ARRAY['none', 'plain'] LOOP
      PERFORM set_config('request.jwt.claims', v_claims ->> v_job, true);
      PERFORM set_config('door.outer', '', true);
      v_answer := NULL; v_got := NULL; v_st := NULL;
      BEGIN
        SET LOCAL ROLE authenticated;
        v_answer := public.admin_jobs_health();
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT, v_st = RETURNED_SQLSTATE;
      END;
      RESET ROLE;
      IF v_st = 'PGRST' THEN v_got := v_got::jsonb ->> 'message'; END IF;
      v_want := CASE v_job WHEN 'none' THEN 'notSignedIn' ELSE 'permissionDenied' END;
      IF v_answer IS NOT NULL OR v_st IS DISTINCT FROM 'PGRST' OR v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (d): admin_jobs_health as % answered % (%)', v_job,
          coalesce(v_answer::text, v_got), v_st;
      END IF;
    END LOOP;

    PERFORM set_config('request.jwt.claims', v_claims ->> 's', true);
    PERFORM set_config('door.outer', '', true);
    SET LOCAL ROLE authenticated;
    v_answer := public.admin_jobs_health();
    RESET ROLE;
    SELECT count(*) INTO v_n FROM public.scheduled_jobs;
    IF jsonb_typeof(v_answer) <> 'array' OR jsonb_array_length(v_answer) <> v_n
       OR (SELECT array_agg(e ->> 'job' ORDER BY ord) FROM jsonb_array_elements(v_answer) WITH ORDINALITY AS t(e, ord))
            IS DISTINCT FROM (SELECT array_agg(s.job ORDER BY s.job) FROM public.scheduled_jobs s)
       OR (SELECT count(*) FROM jsonb_array_elements(v_answer) e
            WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(e) k)
                    IS DISTINCT FROM ARRAY['dispatched_unclaimed', 'job', 'last', 'overdue', 'paused']) <> 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (d): the holder read %', v_answer;
    END IF;

    -- admin_job_resume: a route job accepted, a sql job and an unknown name refused (the dial's own refusals are F1-6b's)
    v_answer := public.admin_job_resume(v_route);
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', false, 'reason', 'notPaused') THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (d): resuming a running route job answered %', v_answer;
    END IF;
    INSERT INTO public.job_pauses (job, reason, since) VALUES (v_route, 'credits', now());
    v_answer := public.admin_job_resume(v_route);
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true) OR EXISTS (SELECT 1 FROM public.job_pauses WHERE job = v_route) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (d): resuming the paused route job answered %', v_answer;
    END IF;
    FOREACH v_job IN ARRAY ARRAY['job-runs-prune', v_tag || '-none'] LOOP
      PERFORM set_config('response.status', '', true);
      v_answer := public.admin_job_resume(v_job);
      IF v_answer ->> 'message' IS DISTINCT FROM 'badValue:job' OR current_setting('response.status', true) <> '400' THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof (d): resuming % answered %', v_job, v_answer;
      END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'c2a-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2a-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('door.outer', '', true);
  PERFORM set_config('response.status', '', true);
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job LIKE 'e2e-mig-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name = v_tag || '-staff') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 2 proof: the rollback left a scratch row';
  END IF;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129100100') ON CONFLICT DO NOTHING;
