-- Cursor stage 2 b10, file 5 of 5 — HOW LONG A NOTICE STAYS (brief docs/governance/briefs/cursor-stage2-b10.md, contract 10; DEC-490).
--   1. notices_prune_runs (born closed): one row for each run of the prune, how many notices it deleted (the heartbeat, as ai_calls_prune_runs).
--   2. notices_prune(): deletes every notice older than 180 days (its outbox rows go with it, by the cascade of notice_outbox.notice_id), writes one
--      runs row, drops the runs rows older than 14 days, and answers the number of notices it deleted. The service role's alone.
--   3. the registry row of the job `notices-prune` (kind sql, core notices_prune, every 86400 seconds) and its cron line, daily at 04:53 UTC, which is
--      the runner's call: SELECT public.job_run('notices-prune'). A run leaves its job_runs row through job_run.
-- Chained after file 4 (the mark 20261212030300). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261212030300') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 5: the mark 20261212030300 (file 4) must be applied first';
  END IF;
  IF to_regclass('public.notices') IS NULL OR to_regclass('public.notice_outbox') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 5: the tables of file 1 are missing';
  END IF;
  IF to_regclass('public.notices_prune_runs') IS NOT NULL OR to_regprocedure('public.notices_prune()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'notices-prune')
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'notices-prune') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 5: the prune, its runs table, its registry row or its cron line already exists';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regprocedure('public.job_run(text)') IS NULL OR to_regclass('public.job_runs') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 5: the job registry or its runner is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the runs table (born closed)
CREATE TABLE public.notices_prune_runs (
  id         bigserial PRIMARY KEY,
  ran_at     timestamptz NOT NULL DEFAULT now(),
  deleted    integer NOT NULL CHECK (deleted >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.notices_prune_runs IS
  'Cursor stage 2 b10: one row for each run of notices_prune, how many notices it deleted; the rows of the last 14 days are kept. Written only by notices_prune. Born closed.';
CREATE TRIGGER notices_prune_runs_updated_at BEFORE UPDATE ON public.notices_prune_runs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.notices_prune_runs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.notices_prune_runs TO service_role;
REVOKE ALL ON SEQUENCE public.notices_prune_runs_id_seq FROM PUBLIC, anon, authenticated;
GRANT ALL ON SEQUENCE public.notices_prune_runs_id_seq TO service_role;
ALTER TABLE public.notices_prune_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY notices_prune_runs_deny_select ON public.notices_prune_runs FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY notices_prune_runs_deny_insert ON public.notices_prune_runs FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY notices_prune_runs_deny_update ON public.notices_prune_runs FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY notices_prune_runs_deny_delete ON public.notices_prune_runs FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 2. the core
CREATE FUNCTION public.notices_prune()
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.notices WHERE created_at < now() - interval '180 days';
  GET DIAGNOSTICS v_count = ROW_COUNT;
  INSERT INTO public.notices_prune_runs (deleted) VALUES (v_count);
  DELETE FROM public.notices_prune_runs WHERE ran_at < now() - interval '14 days';
  RETURN v_count;
END
$function$;
COMMENT ON FUNCTION public.notices_prune() IS
  'Cursor stage 2 b10 (contract 10): deletes the notices older than 180 days, their outbox rows with them, writes one runs row and answers how many notices it deleted. The job notices-prune runs it through job_run. The service role''s alone.';
REVOKE ALL ON FUNCTION public.notices_prune() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notices_prune() TO service_role;

-- ------------------------------------------------------------ 3. the registry row and the cron line
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('notices-prune', 'sql', 'notices_prune', 86400);
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'notices-prune') THEN PERFORM cron.unschedule('notices-prune'); END IF;
  PERFORM cron.schedule('notices-prune', '53 4 * * *', 'SELECT public.job_run(''notices-prune'')');
END $cron$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_user    uuid := gen_random_uuid();
  v_old     uuid;
  v_old2    uuid;
  v_edge    uuid;
  v_young   uuid;
  v_ob_old  uuid;
  v_ob_new  uuid;
  v_ret     integer;
  v_ret2    integer;
  v_runs    bigint;
  v_jobruns bigint;
  v_json    jsonb;
  v_msg     text;
  v_got     text;
BEGIN
  BEGIN
    -- (a) the catalog: the table born closed, the function the service role's alone and the body this file declares
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.notices_prune_runs'::regclass)
       OR (SELECT count(*) FROM pg_policy p WHERE p.polrelid = 'public.notices_prune_runs'::regclass AND p.polcmd IN ('r', 'a', 'w', 'd')) <> 4
       OR EXISTS (SELECT 1 FROM unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER']) pr
                   WHERE has_table_privilege('anon', 'public.notices_prune_runs'::regclass, pr) OR has_table_privilege('authenticated', 'public.notices_prune_runs'::regclass, pr))
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT relacl FROM pg_class WHERE oid = 'public.notices_prune_runs'::regclass)) a WHERE a.grantee = 0)
       OR NOT has_table_privilege('service_role', 'public.notices_prune_runs'::regclass, 'SELECT')
       OR NOT has_table_privilege('service_role', 'public.notices_prune_runs'::regclass, 'INSERT')
       OR NOT has_table_privilege('service_role', 'public.notices_prune_runs'::regclass, 'DELETE')
       OR has_sequence_privilege('anon', 'public.notices_prune_runs_id_seq'::regclass, 'USAGE')
       OR has_sequence_privilege('authenticated', 'public.notices_prune_runs_id_seq'::regclass, 'USAGE')
       OR NOT has_sequence_privilege('service_role', 'public.notices_prune_runs_id_seq'::regclass, 'USAGE') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (a): the runs table is not born closed';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.notices_prune_runs'::regclass AND t.tgname = 'notices_prune_runs_updated_at' AND NOT t.tgisinternal) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (a): the runs table has no updated_at trigger';
    END IF;
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.notices_prune()'::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', 'public.notices_prune()'::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.notices_prune()'::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.notices_prune()'::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (a): the grants of notices_prune differ';
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND p.prorettype = 'integer'::regtype
              FROM pg_proc p WHERE p.oid = 'public.notices_prune()'::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (a): the flags of notices_prune differ';
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.notices_prune()'::regprocedure), chr(13), '')) IS DISTINCT FROM '7b26069f0f7786d3f8eb55dfbbb1d271' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (a): the body of notices_prune is not the one this file declares';
    END IF;

    -- (b) the registry row and the cron line: daily, one line, the runner's call
    IF NOT EXISTS (SELECT 1 FROM public.scheduled_jobs j WHERE j.job = 'notices-prune' AND j.kind = 'sql' AND j.core = 'notices_prune' AND j.every_seconds = 86400) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (b): the registry row of notices-prune is not sql, notices_prune, 86400';
    END IF;
    SELECT count(*)::text || ':' || coalesce(min(j.schedule), '-') || ':' || coalesce(min(j.command), '-') INTO v_got FROM cron.job j WHERE j.jobname = 'notices-prune';
    IF v_got IS DISTINCT FROM '1:53 4 * * *:SELECT public.job_run(''notices-prune'')' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (b): the cron line of notices-prune is not daily at 04:53 through job_run: %', v_got;
    END IF;

    -- (c) the core: a notice older than 180 days goes with its outbox row, a younger one stays, the run is written, an old run row is dropped
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_user, 'e2e-mig-s2b10f5-' || v_hex || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES ('listing.held', v_user, 'e2e-mig-s2b10f5-old-' || v_hex, '{}'::jsonb, now() - interval '181 days') RETURNING id INTO v_old;
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES ('listing.held', v_user, 'e2e-mig-s2b10f5-edge-' || v_hex, '{}'::jsonb, now() - interval '179 days') RETURNING id INTO v_edge;
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES ('listing.held', v_user, 'e2e-mig-s2b10f5-new-' || v_hex, '{}'::jsonb) RETURNING id INTO v_young;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id) VALUES (v_old, 'email', v_user) RETURNING id INTO v_ob_old;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id) VALUES (v_young, 'email', v_user) RETURNING id INTO v_ob_new;
    INSERT INTO public.notices_prune_runs (ran_at, deleted) VALUES (now() - interval '15 days', 7);
    SELECT count(*) INTO v_runs FROM public.notices_prune_runs;

    v_ret := public.notices_prune();
    IF v_ret < 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (c): the prune answered % for a notice older than 180 days', v_ret;
    END IF;
    IF EXISTS (SELECT 1 FROM public.notices WHERE id = v_old) OR EXISTS (SELECT 1 FROM public.notice_outbox WHERE id = v_ob_old) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (c): a notice older than 180 days, or its outbox row, is still there';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.notices WHERE id = v_edge) OR NOT EXISTS (SELECT 1 FROM public.notices WHERE id = v_young)
       OR NOT EXISTS (SELECT 1 FROM public.notice_outbox WHERE id = v_ob_new) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (c): a notice younger than 180 days, or its outbox row, was deleted';
    END IF;
    IF (SELECT count(*) FROM public.notices_prune_runs) <> v_runs OR EXISTS (SELECT 1 FROM public.notices_prune_runs WHERE ran_at < now() - interval '14 days') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (c): the runs table did not gain one row and drop the row older than 14 days';
    END IF;
    IF (SELECT r.deleted FROM public.notices_prune_runs r ORDER BY r.id DESC LIMIT 1) <> v_ret THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (c): the newest runs row does not hold the count the prune answered';
    END IF;
    v_ret2 := public.notices_prune();
    IF v_ret2 <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (c): a second prune deleted % notices', v_ret2;
    END IF;

    -- (d) the runner: the job leaves its run row with the count, and the old notice is gone
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES ('listing.held', v_user, 'e2e-mig-s2b10f5-old2-' || v_hex, '{}'::jsonb, now() - interval '200 days') RETURNING id INTO v_old2;
    SELECT count(*) INTO v_jobruns FROM public.job_runs WHERE job = 'notices-prune';
    v_json := public.job_run('notices-prune');
    IF v_json ->> 'outcome' IS DISTINCT FROM 'ok' OR v_json ->> 'job' IS DISTINCT FROM 'notices-prune' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (d): the runner did not answer ok for notices-prune: %', v_json;
    END IF;
    IF (SELECT count(*) FROM public.job_runs WHERE job = 'notices-prune') <> v_jobruns + 1
       OR NOT EXISTS (SELECT 1 FROM public.job_runs r WHERE r.job = 'notices-prune' AND r.outcome = 'ok' AND r.done = 1 AND r.id = (v_json ->> 'run')::uuid) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (d): the run did not leave one ok row holding the count 1: %', v_json;
    END IF;
    IF EXISTS (SELECT 1 FROM public.notices WHERE id = v_old2) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof (d): the runner left a notice older than 180 days';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b10-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b10-file-5-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = v_user)
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-mig-s2b10f5-%')
     OR EXISTS (SELECT 1 FROM public.notices_prune_runs WHERE deleted = 7 AND ran_at < now() - interval '14 days') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261212030400') ON CONFLICT DO NOTHING;
