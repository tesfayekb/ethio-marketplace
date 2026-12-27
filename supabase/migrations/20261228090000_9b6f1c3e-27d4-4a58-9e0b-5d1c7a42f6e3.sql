-- e2e-areas: feed
-- cursor-s5-r (Stage 5, lane C5R; DEC-857, DEC-858, INC-2006): THE EXCHANGE RATES COME BY THEMSELVES, EVERY DAY.
--   (a) fx_held_rates, born closed: the one reading of a currency that was too far from the rate in force to be taken.
--   (b) fx_store: a reading more than 30% from the rate in force is held; a LATER day's reading within 30% of the held
--       one is the new level and is stored, so a real devaluation is taken a day later and no person sets a rate. The
--       same day read twice confirms nothing. Everything else of the body is as it was.
--   (c) fx-fetch, a route job once a day at 03:10 UTC: the app reads the service and hands the day to fx_store;
--       fx-apply, already there, applies what is stored. Where the app's address or the job secret is not configured,
--       job_call writes its not_configured run and dispatches nothing, as for every route job.
-- Chained after the mark 20261227150000; its own mark is the last line. The proof writes its own scratch currency only, under
-- a sentinel rollback, and calls no job.
-- Law 11, law 12, law 13, CF-SQL-1.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150000') THEN
    RAISE EXCEPTION 'cursor-s5-r: the mark 20261227150000 must be applied first';
  END IF;
  IF to_regclass('public.fx_held_rates') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-r: fx_held_rates is already there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.fx_store(date,jsonb)'::regprocedure)
     IS DISTINCT FROM 'cd713e421ad0f1b1505716a9a621efee' THEN
    RAISE EXCEPTION 'cursor-s5-r: the live fx_store is not the body this file redeclares';
  END IF;
  IF EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'fx-fetch') OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'fx-fetch') THEN
    RAISE EXCEPTION 'cursor-s5-r: the job fx-fetch already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the held reading, one a currency
CREATE TABLE public.fx_held_rates (
  currency   character(3) PRIMARY KEY REFERENCES public.currencies(code) ON DELETE CASCADE,
  day        date NOT NULL,
  per_usd    numeric NOT NULL CONSTRAINT fx_held_rates_per_usd_check CHECK (per_usd > 0 AND per_usd < 1000000000000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.fx_held_rates IS 'cursor-s5-r: a service rate too far from the rate in force, held until a later day confirms or replaces it. Written by fx_store alone.';
REVOKE ALL ON public.fx_held_rates FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.fx_held_rates TO service_role;
ALTER TABLE public.fx_held_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY fx_held_rates_no_select ON public.fx_held_rates FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY fx_held_rates_no_insert ON public.fx_held_rates FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY fx_held_rates_no_update ON public.fx_held_rates FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY fx_held_rates_no_delete ON public.fx_held_rates FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER fx_held_rates_updated_at BEFORE UPDATE ON public.fx_held_rates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. fx_store
CREATE OR REPLACE FUNCTION public.fx_store(p_day date, p_rates jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_jump    constant numeric := 0.30;
  v_item    record;
  v_rate    numeric;
  v_old     numeric;
  v_held    record;
  v_stored  integer := 0;
  v_suspect text[] := '{}';
BEGIN
  IF p_day IS NULL OR p_rates IS NULL OR jsonb_typeof(p_rates) <> 'object' THEN
    RAISE EXCEPTION 'fx_store: a day and an object of code to rate are required';
  END IF;
  -- only the codes that are rows of currencies, in code order
  FOR v_item IN
    SELECT c.code, e.value
      FROM jsonb_each(p_rates) e
      JOIN public.currencies c ON c.code::text = e.key
     ORDER BY c.code
  LOOP
    v_rate := NULL;
    IF jsonb_typeof(v_item.value) = 'number' THEN
      v_rate := (v_item.value)::numeric;
    END IF;
    IF v_rate IS NULL OR v_rate <= 0 OR v_rate >= 1000000000000 THEN
      v_suspect := v_suspect || v_item.code::text;
      CONTINUE;
    END IF;
    -- INC-1914: against the rate in force, so a hand rate at a new level lets the service rate in
    v_old := public.fx_rate(v_item.code);
    IF v_old IS NOT NULL AND abs(v_rate - v_old) / v_old > c_jump THEN
      -- DEC-857: one far reading is held, and a later day's reading beside it is the new level, taken by itself
      SELECT h.day, h.per_usd INTO v_held FROM public.fx_held_rates h WHERE h.currency = v_item.code;
      IF NOT FOUND OR v_held.day >= p_day OR abs(v_rate - v_held.per_usd) / v_held.per_usd > c_jump THEN
        INSERT INTO public.fx_held_rates (currency, day, per_usd) VALUES (v_item.code, p_day, v_rate)
        ON CONFLICT (currency) DO UPDATE SET day = EXCLUDED.day, per_usd = EXCLUDED.per_usd;
        v_suspect := v_suspect || v_item.code::text;
        CONTINUE;
      END IF;
    END IF;
    DELETE FROM public.fx_held_rates h WHERE h.currency = v_item.code;
    INSERT INTO public.fx_rates (day, currency, per_usd, read_at)
    VALUES (p_day, v_item.code, v_rate, now())
    ON CONFLICT (day, currency) DO UPDATE SET per_usd = EXCLUDED.per_usd, read_at = EXCLUDED.read_at;
    v_stored := v_stored + 1;
  END LOOP;
  RETURN jsonb_build_object('stored', v_stored, 'suspect', to_jsonb(v_suspect));
END
$fn$;
REVOKE ALL ON FUNCTION public.fx_store(date, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fx_store(date, jsonb) TO service_role;
COMMENT ON FUNCTION public.fx_store(date, jsonb) IS 'cursor-s5-r (contract 1): stores a day''s service rates of known currencies; answers {stored, suspect}: a rate of 0 or less is left out, and one more than 30% from the rate in force is held until a later day''s reading confirms it.';

-- ------------------------------------------------------------ 3. the job, once a day
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('fx-fetch', 'route', NULL, 86400);
DO $cron$
BEGIN
  PERFORM cron.schedule('fx-fetch', '10 3 * * *', 'SELECT public.job_call(''fx-fetch'')');
END $cron$;

-- ------------------------------------------------------------ PROOF (its own scratch currency, rolled back)
DO $proof$
DECLARE
  v_cur  text := 'XTS';
  v_ans  jsonb;
  v_row  record;
  v_cron record;
  v_role text;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.fx_store(date,jsonb)'::regprocedure)
     IS DISTINCT FROM '54f22dc9f170c30abc2a649c4df06b5d' THEN
    RAISE EXCEPTION 'cursor-s5-r proof: fx_store is not the body this file declares';
  END IF;
  FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF has_table_privilege(v_role, 'public.fx_held_rates', 'SELECT') OR has_table_privilege(v_role, 'public.fx_held_rates', 'INSERT')
       OR has_table_privilege(v_role, 'public.fx_held_rates', 'UPDATE') OR has_table_privilege(v_role, 'public.fx_held_rates', 'DELETE')
       OR has_function_privilege(v_role, 'public.fx_store(date,jsonb)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-r proof: % reaches the held rates or the store', v_role;
    END IF;
  END LOOP;
  SELECT s.kind, s.core, s.every_seconds INTO v_row FROM public.scheduled_jobs s WHERE s.job = 'fx-fetch';
  IF NOT FOUND OR v_row.kind IS DISTINCT FROM 'route' OR v_row.core IS NOT NULL OR v_row.every_seconds IS DISTINCT FROM 86400 THEN
    RAISE EXCEPTION 'cursor-s5-r proof: the registry row is not a route job once a day';
  END IF;
  SELECT c.schedule, c.command INTO v_cron FROM cron.job c WHERE c.jobname = 'fx-fetch';
  IF NOT FOUND OR v_cron.schedule IS DISTINCT FROM '10 3 * * *' OR v_cron.command IS DISTINCT FROM 'SELECT public.job_call(''fx-fetch'')' THEN
    RAISE EXCEPTION 'cursor-s5-r proof: the cron line is not the dispatcher''s call once a day';
  END IF;

  BEGIN
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, 'cursor-s5-r scratch', 2);
    v_ans := public.fx_store(current_date - 5, jsonb_build_object(v_cur, 10));
    IF v_ans IS DISTINCT FROM '{"stored": 1, "suspect": []}'::jsonb THEN RAISE EXCEPTION 'cursor-s5-r proof: the first rate: %', v_ans; END IF;
    -- a far reading is held, and the same day read again confirms nothing
    v_ans := public.fx_store(current_date - 4, jsonb_build_object(v_cur, 25));
    IF v_ans IS DISTINCT FROM jsonb_build_object('stored', 0, 'suspect', jsonb_build_array(v_cur)) THEN RAISE EXCEPTION 'cursor-s5-r proof: a far rate was not held: %', v_ans; END IF;
    v_ans := public.fx_store(current_date - 4, jsonb_build_object(v_cur, 25));
    IF (v_ans ->> 'stored')::integer IS DISTINCT FROM 0 THEN RAISE EXCEPTION 'cursor-s5-r proof: the same day confirmed itself: %', v_ans; END IF;
    -- a far reading elsewhere replaces the held one and is not taken
    v_ans := public.fx_store(current_date - 3, jsonb_build_object(v_cur, 100));
    IF (v_ans ->> 'stored')::integer IS DISTINCT FROM 0 OR (SELECT h.per_usd FROM public.fx_held_rates h WHERE h.currency = v_cur) IS DISTINCT FROM 100::numeric THEN
      RAISE EXCEPTION 'cursor-s5-r proof: a second far rate elsewhere: %', v_ans; END IF;
    -- a normal reading is stored and forgets the held one
    v_ans := public.fx_store(current_date - 2, jsonb_build_object(v_cur, 11));
    IF (v_ans ->> 'stored')::integer IS DISTINCT FROM 1 OR EXISTS (SELECT 1 FROM public.fx_held_rates h WHERE h.currency = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-r proof: a normal rate kept the held one: %', v_ans; END IF;
    -- a new level is held one day and taken the next, and is the rate in force
    PERFORM public.fx_store(current_date - 1, jsonb_build_object(v_cur, 25));
    v_ans := public.fx_store(current_date, jsonb_build_object(v_cur, 26));
    IF (v_ans ->> 'stored')::integer IS DISTINCT FROM 1 OR public.fx_rate(v_cur::character(3)) IS DISTINCT FROM 26::numeric
       OR EXISTS (SELECT 1 FROM public.fx_held_rates h WHERE h.currency = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-r proof: a confirmed level was not taken: %', v_ans; END IF;
    v_ans := public.fx_store(current_date, jsonb_build_object(v_cur, 0));
    IF (v_ans ->> 'stored')::integer IS DISTINCT FROM 0 OR EXISTS (SELECT 1 FROM public.fx_held_rates h WHERE h.currency = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-r proof: a rate of 0 was stored or held: %', v_ans; END IF;
    RAISE EXCEPTION 'cursor-s5-r proof done' USING ERRCODE = 'P0S5R';
  EXCEPTION WHEN SQLSTATE 'P0S5R' THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur AND name_en = 'cursor-s5-r scratch') OR EXISTS (SELECT 1 FROM public.fx_held_rates h WHERE h.currency = v_cur) THEN
    RAISE EXCEPTION 'cursor-s5-r proof: a scratch row stayed';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261228110000') ON CONFLICT DO NOTHING;
