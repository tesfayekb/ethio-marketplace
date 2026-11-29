-- (no e2e-areas line: the registry, the runner and the nine reschedules touch every scheduled job, so every spec area is selected)

-- Cursor bundle C2a, Part B, file 1 of 5 — EVERY SCHEDULED JOB LEAVES A RUN ROW: THE REGISTRY, THE RUNNER, THE RESCHEDULES
-- (the ops invariant, governance §11; brief docs/governance/briefs/cursor-bundle-c2a.md STEP 3 (1)).
--   1. public.scheduled_jobs (new, service-only): one row per scheduled job — its name, its kind (`sql`: pg_cron calls the
--      core through job_run; `route`: job_call dispatches the job's route), the core a `sql` job calls, and its interval in
--      seconds. Seeded with the ten jobs both databases schedule (the pg_cron table read live on 29 Nov: nine `sql`, one
--      `route`). Changing a cron schedule is a migration that updates this row in the same file.
--   2. job_runs.job, job_leases.job and job_pauses.job become foreign keys to the registry; their three CHECK lists of one
--      literal job name go (the brief names job_runs_job_check; job_leases_job_check and job_pauses_job_check carried the same
--      literal list and go with it). job_runs gains `done` (what an integer core returned) and `summary` (what a jsonb core
--      returned, at most 2048 bytes).
--   3. public.job_run(text) (new, service-only): the one runner of a `sql` job. It reads the registry row, calls the core by an
--      identifier from the closed table (%I), and writes ONE run row at the end: `ok` with `done` or `summary`, or `failed`
--      with reason sqlstate_<state>. A core's failed work is rolled back to the block; the run row stays.
--   4. The nine `sql` jobs are rescheduled to `SELECT public.job_run('<job>')`, schedules unchanged (the pre-check requires
--      each job's live line to be the one this file replaces).
-- The functions that guard a job name by a literal list (job_call, job_health_core, job_lease_take, job_pause_set,
-- job_run_claim, admin_job_resume) are file 2's. Proofs on scratch rows under a sentinel rollback.

DO $pre$
DECLARE
  v_job  text;
  v_cmd  text;
  v_sch  text;
  v_core text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261127010100') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 1: the mark 20261127010100 (the ledger''s newest) must be applied first';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 1: the registry already exists';
  END IF;
  -- Each job's live line is the line the registry's interval is read from and the line this file replaces.
  FOR v_job, v_sch, v_cmd IN VALUES
    ('ai-calls-prune',       '17 4 * * *',   'SELECT public.ai_calls_prune()'),
    ('catalog-find-sweep',   '*/5 * * * *',  'SELECT public.catalog_find_sweep()'),
    ('error-reports-prune',  '29 4 * * *',   'SELECT public.error_reports_prune()'),
    ('feed-index-check',     '53 3 * * *',   'SELECT public.feed_index_check_sweep()'),
    ('job-runs-prune',       '41 4 * * *',   'SELECT public.job_runs_prune()'),
    ('listing-expiry-sweep', '17 * * * *',   'SELECT public.expire_stale_listings()'),
    ('name-check-catchup',   '*/15 * * * *', 'SELECT public.job_call(''name-check-catchup'')'),
    ('name-folds-rebuild',   '41 * * * *',   'SELECT public.name_folds_rebuild()'),
    ('rate-limits-prune',    '43 3 * * *',   'SELECT public.rate_limits_prune()'),
    ('seller-name-sweep',    '23 2 * * *',   'SELECT public.seller_name_sweep()')
  LOOP
    IF NOT EXISTS (SELECT 1 FROM cron.job j WHERE j.jobname = v_job AND j.schedule = v_sch AND j.command = v_cmd) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1: the live cron line of % is not "%" "%"', v_job, v_sch, v_cmd;
    END IF;
  END LOOP;
  FOREACH v_core IN ARRAY ARRAY['ai_calls_prune', 'catalog_find_sweep', 'error_reports_prune', 'feed_index_check_sweep',
                                'job_runs_prune', 'expire_stale_listings', 'name_folds_rebuild', 'rate_limits_prune',
                                'seller_name_sweep'] LOOP
    IF to_regprocedure('public.' || v_core || '()') IS NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1: the core % is missing', v_core;
    END IF;
  END LOOP;
  -- Every job name the old lists admitted is the one the registry seeds: no run, lease or pause row may name another.
  IF EXISTS (SELECT 1 FROM public.job_runs r WHERE r.job <> 'name-check-catchup')
     OR EXISTS (SELECT 1 FROM public.job_leases l WHERE l.job <> 'name-check-catchup')
     OR EXISTS (SELECT 1 FROM public.job_pauses p WHERE p.job <> 'name-check-catchup') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 1: a run, lease or pause row names a job the registry does not seed';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the registry (born closed)
CREATE TABLE public.scheduled_jobs (
  job           text        NOT NULL PRIMARY KEY CHECK (job ~ '^[a-z][a-z0-9-]{2,47}$'),
  kind          text        NOT NULL CHECK (kind IN ('sql', 'route')),
  core          text        CHECK (core IS NULL OR core ~ '^[a-z_][a-z0-9_]{2,62}$'),
  every_seconds integer     NOT NULL CHECK (every_seconds > 0),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT scheduled_jobs_kind_core_check CHECK ((kind = 'sql') = (core IS NOT NULL))
);
COMMENT ON TABLE public.scheduled_jobs IS
  'Every scheduled job (cursor bundle C2a, Part B): its kind (sql: pg_cron calls job_run; route: job_call dispatches its route), the core a sql job calls and its interval in seconds. A new job is one row and one cron line; a changed schedule is a migration that updates its row in the same file. Service-only.';
CREATE TRIGGER scheduled_jobs_updated_at BEFORE UPDATE ON public.scheduled_jobs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.scheduled_jobs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.scheduled_jobs TO service_role;
ALTER TABLE public.scheduled_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY scheduled_jobs_deny_select ON public.scheduled_jobs FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY scheduled_jobs_deny_insert ON public.scheduled_jobs FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY scheduled_jobs_deny_update ON public.scheduled_jobs FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY scheduled_jobs_deny_delete ON public.scheduled_jobs FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES
  ('ai-calls-prune',       'sql',   'ai_calls_prune',         86400),
  ('catalog-find-sweep',   'sql',   'catalog_find_sweep',       300),
  ('error-reports-prune',  'sql',   'error_reports_prune',    86400),
  ('feed-index-check',     'sql',   'feed_index_check_sweep', 86400),
  ('job-runs-prune',       'sql',   'job_runs_prune',         86400),
  ('listing-expiry-sweep', 'sql',   'expire_stale_listings',   3600),
  ('name-check-catchup',   'route', NULL,                       900),
  ('name-folds-rebuild',   'sql',   'name_folds_rebuild',      3600),
  ('rate-limits-prune',    'sql',   'rate_limits_prune',      86400),
  ('seller-name-sweep',    'sql',   'seller_name_sweep',      86400);

-- ------------------------------------------------------------ 2. the run, lease and pause tables read the registry
ALTER TABLE public.job_runs DROP CONSTRAINT job_runs_job_check;
ALTER TABLE public.job_runs
  ADD CONSTRAINT job_runs_job_fkey FOREIGN KEY (job) REFERENCES public.scheduled_jobs (job);
ALTER TABLE public.job_runs ADD COLUMN done integer;
ALTER TABLE public.job_runs ADD COLUMN summary jsonb;
ALTER TABLE public.job_runs
  ADD CONSTRAINT job_runs_summary_size_check CHECK (summary IS NULL OR pg_column_size(summary) <= 2048);
ALTER TABLE public.job_leases DROP CONSTRAINT job_leases_job_check;
ALTER TABLE public.job_leases
  ADD CONSTRAINT job_leases_job_fkey FOREIGN KEY (job) REFERENCES public.scheduled_jobs (job);
ALTER TABLE public.job_pauses DROP CONSTRAINT job_pauses_job_check;
ALTER TABLE public.job_pauses
  ADD CONSTRAINT job_pauses_job_fkey FOREIGN KEY (job) REFERENCES public.scheduled_jobs (job);

-- ------------------------------------------------------------ 3. the runner
CREATE FUNCTION public.job_run(p_job text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_reg   public.scheduled_jobs%ROWTYPE;
  v_start timestamptz := clock_timestamp();
  v_out   jsonb;
  v_state text;
  v_run   uuid;
BEGIN
  SELECT * INTO v_reg FROM public.scheduled_jobs WHERE job = p_job;
  IF NOT FOUND OR v_reg.kind <> 'sql' THEN RAISE EXCEPTION 'badValue:job'; END IF;
  BEGIN
    EXECUTE format('SELECT to_jsonb(public.%I())', v_reg.core) INTO v_out;
    INSERT INTO public.job_runs (job, started_at, finished_at, outcome, done, summary)
    VALUES (p_job, v_start, clock_timestamp(), 'ok',
            CASE WHEN jsonb_typeof(v_out) = 'number' THEN (v_out #>> '{}')::integer END,
            CASE WHEN jsonb_typeof(v_out) = 'object' THEN v_out END)
    RETURNING id INTO v_run;
    RETURN jsonb_build_object('job', p_job, 'run', v_run, 'outcome', 'ok');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE;
    INSERT INTO public.job_runs (job, started_at, finished_at, outcome, reason)
    VALUES (p_job, v_start, clock_timestamp(), 'failed', 'sqlstate_' || lower(v_state))
    RETURNING id INTO v_run;
    RETURN jsonb_build_object('job', p_job, 'run', v_run, 'outcome', 'failed');
  END;
END $function$;
COMMENT ON FUNCTION public.job_run(text) IS
  'Cursor bundle C2a, Part B: runs a sql job (its registry row) and writes one job_runs row — ok with done (an integer core) or summary (a jsonb core), or failed with reason sqlstate_<state>; a failed core''s work is rolled back, the row stays. Service-only; pg_cron calls it.';
REVOKE ALL ON FUNCTION public.job_run(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_run(text) TO service_role;

-- ------------------------------------------------------------ 4. the nine sql jobs, rescheduled (schedules unchanged)
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'ai-calls-prune') THEN PERFORM cron.unschedule('ai-calls-prune'); END IF;
  PERFORM cron.schedule('ai-calls-prune', '17 4 * * *', 'SELECT public.job_run(''ai-calls-prune'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'catalog-find-sweep') THEN PERFORM cron.unschedule('catalog-find-sweep'); END IF;
  PERFORM cron.schedule('catalog-find-sweep', '*/5 * * * *', 'SELECT public.job_run(''catalog-find-sweep'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'error-reports-prune') THEN PERFORM cron.unschedule('error-reports-prune'); END IF;
  PERFORM cron.schedule('error-reports-prune', '29 4 * * *', 'SELECT public.job_run(''error-reports-prune'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'feed-index-check') THEN PERFORM cron.unschedule('feed-index-check'); END IF;
  PERFORM cron.schedule('feed-index-check', '53 3 * * *', 'SELECT public.job_run(''feed-index-check'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'job-runs-prune') THEN PERFORM cron.unschedule('job-runs-prune'); END IF;
  PERFORM cron.schedule('job-runs-prune', '41 4 * * *', 'SELECT public.job_run(''job-runs-prune'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'listing-expiry-sweep') THEN PERFORM cron.unschedule('listing-expiry-sweep'); END IF;
  PERFORM cron.schedule('listing-expiry-sweep', '17 * * * *', 'SELECT public.job_run(''listing-expiry-sweep'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'name-folds-rebuild') THEN PERFORM cron.unschedule('name-folds-rebuild'); END IF;
  PERFORM cron.schedule('name-folds-rebuild', '41 * * * *', 'SELECT public.job_run(''name-folds-rebuild'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'rate-limits-prune') THEN PERFORM cron.unschedule('rate-limits-prune'); END IF;
  PERFORM cron.schedule('rate-limits-prune', '43 3 * * *', 'SELECT public.job_run(''rate-limits-prune'')');
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'seller-name-sweep') THEN PERFORM cron.unschedule('seller-name-sweep'); END IF;
  PERFORM cron.schedule('seller-name-sweep', '23 2 * * *', 'SELECT public.job_run(''seller-name-sweep'')');
END $cron$;

-- ------------------------------------------------------------ PROOFS (scratch rows and functions only, rolled back by the sentinel)
--   (a) the registry: closed (no browser grant, RLS on, four deny policies), the ten seeded rows exactly, every CHECK refuses
--       its bad value; the three tables' foreign keys refuse an unknown job and the old CHECKs are gone; the summary's size.
--   (b) job_run: an integer core leaves done, a jsonb core leaves summary, a failing core leaves ONE failed row with its state
--       and none of its work, an oversized summary is a failed row, a route job, an unknown name and NULL are badValue:job;
--       the runner is service-only.
--   (c) the cron table: each of the nine reads job_run with its schedule's interval equal to the registry's; the route job's
--       line is unchanged.
DO $proof$
DECLARE
  -- Letters only (law 15): a scratch key never reads as a number.
  v_stem    text := translate(substr(md5(gen_random_uuid()::text), 1, 10), '0123456789', 'ghijkmnopr');
  v_job_int text;
  v_core_int text;
  v_core_obj text;
  v_core_bad text;
  v_core_big text;
  v_job_obj text;
  v_job_bad text;
  v_job_big text;
  v_job_rte text;
  v_fn      text;
  v_row     public.job_runs%ROWTYPE;
  v_n       integer;
  v_answer  jsonb;
  v_msg     text;
  v_got     text;
  v_want    text;
  v_job     text;
  v_cmd     text;
  v_sch     text;
  v_every   integer;
BEGIN
  v_job_int := 'e2e-mig-' || v_stem || '-int';
  v_job_obj := 'e2e-mig-' || v_stem || '-obj';
  v_job_bad := 'e2e-mig-' || v_stem || '-bad';
  v_job_big := 'e2e-mig-' || v_stem || '-big';
  v_core_int := 'e2e_mig_' || v_stem || '_int';
  v_core_obj := 'e2e_mig_' || v_stem || '_obj';
  v_core_bad := 'e2e_mig_' || v_stem || '_bad';
  v_core_big := 'e2e_mig_' || v_stem || '_big';
  v_job_rte := 'e2e-mig-' || v_stem || '-rte';
  BEGIN
    -- (a) closed
    IF has_table_privilege('anon', 'public.scheduled_jobs', 'SELECT')
       OR has_table_privilege('authenticated', 'public.scheduled_jobs', 'SELECT')
       OR has_table_privilege('anon', 'public.scheduled_jobs', 'INSERT')
       OR has_table_privilege('authenticated', 'public.scheduled_jobs', 'UPDATE')
       OR has_table_privilege('authenticated', 'public.scheduled_jobs', 'DELETE')
       OR NOT has_table_privilege('service_role', 'public.scheduled_jobs', 'SELECT')
       OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.scheduled_jobs'::regclass)
       OR (SELECT count(*) FROM pg_policy WHERE polrelid = 'public.scheduled_jobs'::regclass) <> 4 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): the registry is not closed';
    END IF;
    -- (a) the seed
    IF (SELECT array_agg(s.job || '|' || s.kind || '|' || coalesce(s.core, '-') || '|' || s.every_seconds::text ORDER BY s.job)
          FROM public.scheduled_jobs s) IS DISTINCT FROM ARRAY[
        'ai-calls-prune|sql|ai_calls_prune|86400', 'catalog-find-sweep|sql|catalog_find_sweep|300',
        'error-reports-prune|sql|error_reports_prune|86400', 'feed-index-check|sql|feed_index_check_sweep|86400',
        'job-runs-prune|sql|job_runs_prune|86400', 'listing-expiry-sweep|sql|expire_stale_listings|3600',
        'name-check-catchup|route|-|900', 'name-folds-rebuild|sql|name_folds_rebuild|3600',
        'rate-limits-prune|sql|rate_limits_prune|86400', 'seller-name-sweep|sql|seller_name_sweep|86400']::text[] THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): the seed differs';
    END IF;
    -- (a) every CHECK refuses its bad value
    FOR v_job, v_want IN VALUES
      ('Bad-Name', 'route'), ('ab', 'route'), (v_job_rte || 'x' || repeat('x', 50), 'route'),
      (v_job_rte, 'weird'), (v_job_rte, 'sql')
    LOOP
      BEGIN
        INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_job, v_want, NULL, 60);
        RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): % / % was admitted', v_job, v_want;
      EXCEPTION WHEN check_violation THEN NULL; END;
    END LOOP;
    BEGIN
      INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_job_rte, 'route', 'some_core', 60);
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): a route job with a core was admitted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
      INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_job_rte, 'sql', 'Bad Core', 60);
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): a core of the wrong shape was admitted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
      INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_job_rte, 'route', NULL, 0);
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): an interval of zero was admitted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    -- (a) the three tables read the registry
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname IN ('job_runs_job_check', 'job_leases_job_check', 'job_pauses_job_check'))
       OR (SELECT count(*) FROM pg_constraint
            WHERE conname IN ('job_runs_job_fkey', 'job_leases_job_fkey', 'job_pauses_job_fkey')
              AND confrelid = 'public.scheduled_jobs'::regclass) <> 3 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): the foreign keys or the dropped CHECKs differ';
    END IF;
    BEGIN
      INSERT INTO public.job_runs (job, outcome) VALUES (v_job_rte, 'ok');
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): a run of an unregistered job was admitted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
      INSERT INTO public.job_leases (job, holder, expires_at) VALUES (v_job_rte, gen_random_uuid(), now());
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): a lease of an unregistered job was admitted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
      INSERT INTO public.job_pauses (job, reason) VALUES (v_job_rte, 'credits');
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): a pause of an unregistered job was admitted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    -- (a) the summary's size: 2048 bytes at most
    INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_job_rte, 'route', NULL, 60);
    INSERT INTO public.job_runs (job, outcome, summary) VALUES (v_job_rte, 'ok', jsonb_build_object('x', repeat('x', 1000)));
    BEGIN
      INSERT INTO public.job_runs (job, outcome, summary) VALUES (v_job_rte, 'ok', jsonb_build_object('x', repeat('x', 3000)));
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (a): an oversized summary was admitted';
    EXCEPTION WHEN check_violation THEN NULL; END;

    -- (b) the scratch cores and their registry rows
    EXECUTE format('CREATE FUNCTION public.%I() RETURNS integer LANGUAGE sql AS $f$ SELECT 7 $f$', v_core_int);
    EXECUTE format('CREATE FUNCTION public.%I() RETURNS jsonb LANGUAGE sql AS $f$ SELECT jsonb_build_object(''n'', 3) $f$',
                   v_core_obj);
    EXECUTE format($f$CREATE FUNCTION public.%I() RETURNS integer LANGUAGE plpgsql AS $g$
                      BEGIN PERFORM set_config('e2e_mig.c2a_touched', 'yes', true); RETURN 1 / 0; END $g$$f$,
                   v_core_bad);
    EXECUTE format($f$CREATE FUNCTION public.%I() RETURNS jsonb LANGUAGE sql AS $g$
                      SELECT jsonb_build_object('x', repeat('x', 3000)) $g$$f$, v_core_big);
    INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES
      (v_job_int, 'sql', v_core_int, 60),
      (v_job_obj, 'sql', v_core_obj, 60),
      (v_job_bad, 'sql', v_core_bad, 60),
      (v_job_big, 'sql', v_core_big, 60);

    v_answer := public.job_run(v_job_int);
    SELECT * INTO v_row FROM public.job_runs WHERE id = (v_answer ->> 'run')::uuid;
    IF v_answer ->> 'outcome' <> 'ok' OR v_row.job <> v_job_int OR v_row.outcome <> 'ok' OR v_row.done IS DISTINCT FROM 7
       OR v_row.summary IS NOT NULL OR v_row.reason IS NOT NULL OR v_row.finished_at IS NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): an integer core left % / %', v_answer, to_jsonb(v_row);
    END IF;
    v_answer := public.job_run(v_job_obj);
    SELECT * INTO v_row FROM public.job_runs WHERE id = (v_answer ->> 'run')::uuid;
    IF v_row.outcome <> 'ok' OR v_row.done IS NOT NULL OR v_row.summary IS DISTINCT FROM jsonb_build_object('n', 3) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): a jsonb core left %', to_jsonb(v_row);
    END IF;
    PERFORM set_config('e2e_mig.c2a_touched', '', true);
    v_answer := public.job_run(v_job_bad);
    SELECT * INTO v_row FROM public.job_runs WHERE id = (v_answer ->> 'run')::uuid;
    IF v_answer ->> 'outcome' <> 'failed' OR v_row.outcome <> 'failed' OR v_row.reason <> 'sqlstate_22012'
       OR v_row.done IS NOT NULL OR v_row.summary IS NOT NULL
       OR (SELECT count(*) FROM public.job_runs WHERE job = v_job_bad) <> 1
       OR coalesce(current_setting('e2e_mig.c2a_touched', true), '') <> '' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): a failing core left % (touched: %)', to_jsonb(v_row),
        current_setting('e2e_mig.c2a_touched', true);
    END IF;
    v_answer := public.job_run(v_job_big);
    SELECT * INTO v_row FROM public.job_runs WHERE id = (v_answer ->> 'run')::uuid;
    IF v_row.outcome <> 'failed' OR v_row.reason <> 'sqlstate_23514' OR v_row.summary IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): an oversized summary left %', to_jsonb(v_row);
    END IF;
    -- (b) a route job, an unknown name and NULL are refused, and leave no row
    SELECT count(*) INTO v_n FROM public.job_runs;
    FOREACH v_job IN ARRAY ARRAY['name-check-catchup', 'e2e-mig-' || v_stem || '-none', NULL] LOOP
      v_got := NULL;
      BEGIN
        PERFORM public.job_run(v_job);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
      END;
      IF v_got IS DISTINCT FROM 'badValue:job' THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): % answered %, not badValue:job', coalesce(v_job, 'NULL'), v_got;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.job_runs) <> v_n THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): a refused call left a run row';
    END IF;
    -- (b) service-only
    v_fn := 'public.job_run(text)';
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT prosecdef AND proconfig::text = '{search_path=public}' FROM pg_proc WHERE oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (b): job_run is not service-only, definer, search_path public';
    END IF;

    -- (c) the cron table: the nine read job_run, at the registry's interval; the route job's line is unchanged
    FOR v_job, v_every IN SELECT s.job, s.every_seconds FROM public.scheduled_jobs s
                           WHERE s.kind = 'sql' AND s.job NOT LIKE 'e2e-mig-%' ORDER BY s.job
    LOOP
      SELECT j.command, j.schedule INTO v_cmd, v_sch FROM cron.job j WHERE j.jobname = v_job;
      IF v_cmd IS DISTINCT FROM format('SELECT public.job_run(%L)', v_job) THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (c): % reads % in the cron table', v_job, v_cmd;
      END IF;
      IF (CASE WHEN v_sch ~ '^\*/[0-9]+ \* \* \* \*$' THEN substr(v_sch, 3, strpos(v_sch, ' ') - 3)::integer * 60
               WHEN v_sch ~ '^[0-9]+ \* \* \* \*$' THEN 3600
               WHEN v_sch ~ '^[0-9]+ [0-9]+ \* \* \*$' THEN 86400 END) IS DISTINCT FROM v_every THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (c): % runs on "%", not every % seconds', v_job, v_sch, v_every;
      END IF;
    END LOOP;
    IF (SELECT j.command FROM cron.job j WHERE j.jobname = 'name-check-catchup')
         IS DISTINCT FROM 'SELECT public.job_call(''name-check-catchup'')' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof (c): the route job''s line changed';
    END IF;

    RAISE EXCEPTION 'c2a-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2a-file-1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job LIKE 'e2e-mig-%')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE proname LIKE 'e2e\_mig\_%' AND pronamespace = 'public'::regnamespace) THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 1 proof: the rollback left a scratch row or function';
  END IF;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129100000') ON CONFLICT DO NOTHING;
