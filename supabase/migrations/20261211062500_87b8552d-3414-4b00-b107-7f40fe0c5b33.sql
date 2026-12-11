-- Cursor stage 2, b8, file 5 of 5 — THE MINUTE JOB OF THE AD TRANSLATION (brief docs/governance/briefs/cursor-stage2-b8.md, Part C; design
-- docs/governance/briefs/cursor-stage2-b8-design.md, section 3.4).
--   The job ad-translation-run: a scheduled_jobs row (kind route, every 60 seconds) and its cron line, SELECT public.job_call(ad-translation-run) on
--   every minute (the step form */1, the one the jobs census reads), in the form of the live job screening-test-run (cursor-stage2-b7, file 5). The
--   handler is the job route, the app side of this lane. Where the apps address or the job secret is not configured, job_call writes a job_runs row
--   with the outcome not_configured and dispatches nothing, as it does for every route job; the feature ad_translation ships switched off, so a run
--   that is dispatched claims nothing.
-- Chained after file 4 (the mark 20261211090300); its own mark is the last line. The proof reads the files own registry row and cron line; it calls
-- no job.
-- Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211090300') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 5: the mark 20261211090300 (file 4 of this task) must be applied first';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regprocedure('public.job_call(text)') IS NULL OR to_regprocedure('public.ad_translation_claim(integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 5: the job registry, its dispatcher or the translation queue is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'ad-translation-run') OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'ad-translation-run') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 5: the job ad-translation-run already exists';
  END IF;
END $pre$;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('ad-translation-run', 'route', NULL, 60);
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'ad-translation-run') THEN PERFORM cron.unschedule('ad-translation-run'); END IF;
  PERFORM cron.schedule('ad-translation-run', '*/1 * * * *', 'SELECT public.job_call(''ad-translation-run'')');
END $cron$;

-- ------------------------------------------------------------ PROOF (the files own rows)
--   The registry row (kind route, no core, every 60 seconds) and the cron line (every minute, the dispatchers call) agree, and the live jobs'
--   rows and lines are as they were.
DO $proof$
DECLARE
  v_row  record;
  v_cron record;
  v_job  text;
BEGIN
  SELECT s.kind, s.core, s.every_seconds INTO v_row FROM public.scheduled_jobs s WHERE s.job = 'ad-translation-run';
  IF NOT FOUND OR v_row.kind IS DISTINCT FROM 'route' OR v_row.core IS NOT NULL OR v_row.every_seconds IS DISTINCT FROM 60 THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 5 proof: the registry row is not a route job every 60 seconds';
  END IF;
  SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = 'ad-translation-run';
  IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '*/1 * * * *' OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''ad-translation-run'')' THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 5 proof: the cron line is not the dispatcher''s call every minute';
  END IF;
  IF (SELECT count(*) FROM cron.job c WHERE c.jobname = 'ad-translation-run') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 5 proof: the job is scheduled more than once';
  END IF;
  FOREACH v_job IN ARRAY ARRAY['screening-run', 'screening-test-run'] LOOP
    SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = v_job;
    IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '*/1 * * * *' OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''' || v_job || ''')'
       OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = v_job AND s.kind = 'route' AND s.core IS NULL AND s.every_seconds = 60) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 5 proof: the live job % is not as it was', v_job;
    END IF;
  END LOOP;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211090400') ON CONFLICT DO NOTHING;
