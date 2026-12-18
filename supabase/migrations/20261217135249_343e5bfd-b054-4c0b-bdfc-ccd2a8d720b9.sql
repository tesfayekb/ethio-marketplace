-- cursor-stage3-a2 file 5: the notice-send job, once a minute. The handler is the job route, written after this stop.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261217160300') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5: the mark 20261217160300 (file 4) must be applied first';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regprocedure('public.job_call(text)') IS NULL
     OR to_regprocedure('public.notice_outbox_claim(text,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5: the job registry, its dispatcher or the claim is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'notice-send')
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'notice-send') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5: the job notice-send already exists';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261217160400') THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5: a mark at or past 20261217160400 is already recorded';
  END IF;
END
$pre$;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('notice-send', 'route', NULL, 60);

DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'notice-send') THEN
    PERFORM cron.unschedule('notice-send');
  END IF;
  PERFORM cron.schedule('notice-send', '*/1 * * * *', 'SELECT public.job_call(''notice-send'')');
END
$cron$;

-- ------------------------------------------------------------ PROOF (the file's own row)
DO $proof$
DECLARE
  v_row  record;
  v_cron record;
BEGIN
  SELECT s.kind, s.core, s.every_seconds INTO v_row FROM public.scheduled_jobs s WHERE s.job = 'notice-send';
  IF NOT FOUND OR v_row.kind IS DISTINCT FROM 'route' OR v_row.core IS NOT NULL OR v_row.every_seconds IS DISTINCT FROM 60 THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5 proof: the registry row is not a route job every 60 seconds';
  END IF;
  SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = 'notice-send';
  IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '*/1 * * * *'
     OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''notice-send'')' THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5 proof: the cron line is not the dispatcher''s call every minute';
  END IF;
  IF (SELECT count(*) FROM cron.job c WHERE c.jobname = 'notice-send') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage3-a2 file 5 proof: the job is scheduled more than once';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261217160400') ON CONFLICT DO NOTHING;
