-- Cursor stage 2, pull request B, part 2, file 6 of 6 — THE MINUTE JOB OF THE SCREENING WORKER (brief docs/governance/briefs/cursor-stage2-b2.md,
-- Part F).
--   The job screening-run: a scheduled_jobs row (kind route, every 60 seconds) and its cron line, SELECT public.job_call(screening-run) on
--   every minute (the step form */1, the one the jobs census reads), in the storage purges form (cursor bundle C2b, file 5; the registry of C2a). The handler is the job routes, the app side of
--   this lane. Where the apps address or the job secret is not configured, job_call writes a job_runs row with the outcome not_configured and
--   dispatches nothing, as it does for every route job; the two judges features ship switched off, so a run that is dispatched claims nothing.
-- Chained after file 5 (the mark 20261206170400); its own mark is the last line. The proof reads the files own registry row and cron line; it calls
-- no job.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206170400') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 6: the mark 20261206170400 (file 5 of this part) must be applied first';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regprocedure('public.job_call(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 6: the job registry or its dispatcher is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'screening-run') OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'screening-run') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 6: the job screening-run already exists';
  END IF;
END $pre$;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('screening-run', 'route', NULL, 60);
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'screening-run') THEN PERFORM cron.unschedule('screening-run'); END IF;
  PERFORM cron.schedule('screening-run', '*/1 * * * *', 'SELECT public.job_call(''screening-run'')');
END $cron$;

-- ------------------------------------------------------------ PROOF (the files own rows)
--   The registry row (kind route, no core, every 60 seconds) and the cron line (every minute, the dispatchers call) agree, and the registry
--   holds no other new row.
DO $proof$
DECLARE
  v_row  record;
  v_cron record;
BEGIN
  SELECT s.kind, s.core, s.every_seconds INTO v_row FROM public.scheduled_jobs s WHERE s.job = 'screening-run';
  IF NOT FOUND OR v_row.kind IS DISTINCT FROM 'route' OR v_row.core IS NOT NULL OR v_row.every_seconds IS DISTINCT FROM 60 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 6 proof: the registry row is not a route job every 60 seconds';
  END IF;
  SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = 'screening-run';
  IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '*/1 * * * *' OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''screening-run'')' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 6 proof: the cron line is not the dispatcher''s call every minute';
  END IF;
  IF (SELECT count(*) FROM cron.job c WHERE c.jobname = 'screening-run') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 6 proof: the job is scheduled more than once';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206170500') ON CONFLICT DO NOTHING;
