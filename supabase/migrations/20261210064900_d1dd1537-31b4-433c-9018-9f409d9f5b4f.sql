-- Cursor stage 2, pull request B, part 2 (second half, fifth task), file 5 of 5 — THE MINUTE JOB OF THE TEST QUEUE (brief
-- docs/governance/briefs/cursor-stage2-b7.md, Part A; design 6).
--   The job screening-test-run: a scheduled_jobs row (kind route, every 60 seconds) and its cron line, SELECT public.job_call(screening-test-run)
--   on every minute (the step form */1, the one the jobs census reads), in the form of the live job screening-run (cursor-stage2-b2, file 6). The
--   handler is the job route, the app side of this lane. Where the apps address or the job secret is not configured, job_call writes a job_runs row
--   with the outcome not_configured and dispatches nothing, as it does for every route job; the two test features ship switched off, so a run that
--   is dispatched claims nothing, and no run is opened while the job claims nothing.
-- Chained after file 4 (the mark 20261210100300); its own mark is the last line. The proof reads the files own registry row and cron line; it calls
-- no job.
-- Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261210100300') THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5: the mark 20261210100300 (file 4 of this task) must be applied first';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regprocedure('public.job_call(text)') IS NULL OR to_regprocedure('public.screening_test_claim(integer,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5: the job registry, its dispatcher or the test queue is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'screening-test-run') OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'screening-test-run') THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5: the job screening-test-run already exists';
  END IF;
END $pre$;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('screening-test-run', 'route', NULL, 60);
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'screening-test-run') THEN PERFORM cron.unschedule('screening-test-run'); END IF;
  PERFORM cron.schedule('screening-test-run', '*/1 * * * *', 'SELECT public.job_call(''screening-test-run'')');
END $cron$;

-- ------------------------------------------------------------ PROOF (the files own rows)
--   The registry row (kind route, no core, every 60 seconds) and the cron line (every minute, the dispatchers call) agree, and the live job's
--   row and line are as they were.
DO $proof$
DECLARE
  v_row  record;
  v_cron record;
BEGIN
  SELECT s.kind, s.core, s.every_seconds INTO v_row FROM public.scheduled_jobs s WHERE s.job = 'screening-test-run';
  IF NOT FOUND OR v_row.kind IS DISTINCT FROM 'route' OR v_row.core IS NOT NULL OR v_row.every_seconds IS DISTINCT FROM 60 THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5 proof: the registry row is not a route job every 60 seconds';
  END IF;
  SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = 'screening-test-run';
  IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '*/1 * * * *' OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''screening-test-run'')' THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5 proof: the cron line is not the dispatcher''s call every minute';
  END IF;
  IF (SELECT count(*) FROM cron.job c WHERE c.jobname = 'screening-test-run') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5 proof: the job is scheduled more than once';
  END IF;
  SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = 'screening-run';
  IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '*/1 * * * *' OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''screening-run'')'
     OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = 'screening-run' AND s.kind = 'route' AND s.core IS NULL AND s.every_seconds = 60) THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 5 proof: the live job screening-run is not as it was';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261210100400') ON CONFLICT DO NOTHING;
