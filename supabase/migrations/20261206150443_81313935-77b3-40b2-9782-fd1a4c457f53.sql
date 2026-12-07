-- Cursor stage 2, pull request B, part 2, file 4 of 6 — A DAY BUDGET FOR AN AI JOB, AND THE TWO JUDGES FEATURES (brief
-- docs/governance/briefs/cursor-stage2-b2.md, Part B; DEC-445, DEC-550).
--   1. ai_features.daily_budget_cents (integer, null for no day budget; the limits of the monthly budgets column).
--   2. ai_feature_gate is redeclared WHOLE (same signature, still STABLE, read only): beside what it answers today it answers off with the reason
--      budget while the feature has a day budget and todays row of ai_spend_days (the UTC day, as ai_record_spend writes it) holds a cost at or
--      above it. A new day needs no write: the row of the new day does not exist yet. A fail-closed gate stays as it was: an unreadable gate is
--      off, in the servers meter. ai_record_spend is NOT changed. The live body may hold carriage returns (it was carried by a paste): the md5
--      checks strip chr(13) on both sides (migration law 13).
--   3. The feature check admits screening_first and screening_second, declared in the form src/server/ai/features-census.ts reads, and their two
--      rows: the unit call; switched OFF at birth with the reason staff (spend starts at the operators own switch); no monthly budget; a day
--      budget in cents of 100 and 400 (DEC-445: five dollars a day for screening); a unit cost in millionths of a dollar a call of 500 and 5000,
--      both ESTIMATES until the first measured run replaces them.
-- Chained after file 3 (the mark 20261206170200); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206170200') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 4: the mark 20261206170200 (file 3 of this part) must be applied first';
  END IF;
  IF to_regclass('public.ai_features') IS NULL OR to_regclass('public.ai_spend_days') IS NULL
     OR to_regprocedure('public.ai_feature_gate(text)') IS NULL OR to_regprocedure('public.ai_record_spend(text,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 4: the AI meter must exist';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.ai_features'::regclass AND a.attname = 'daily_budget_cents' AND NOT a.attisdropped)
     OR EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature IN ('screening_first', 'screening_second')) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 4: the day budget or a judge''s feature already exists';
  END IF;
  -- the live body of the gate is the one this file redeclares (carriage returns stripped on both sides, law 13)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.ai_feature_gate(text)'::regprocedure)
     IS DISTINCT FROM 'cf1eee7ab8de747c710dd07eb12514fa' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 4: the live ai_feature_gate body is not the one this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the day budgets column
ALTER TABLE public.ai_features
  ADD COLUMN daily_budget_cents integer NULL
    CONSTRAINT ai_features_daily_budget_check CHECK (daily_budget_cents BETWEEN 0 AND 100000000);
COMMENT ON COLUMN public.ai_features.daily_budget_cents IS
  'Cursor stage 2 B2: the feature''s day budget in cents (null = none); at or above it, today, the gate answers off with the reason budget.';

-- ------------------------------------------------------------ 2. the two judges features
ALTER TABLE public.ai_features DROP CONSTRAINT ai_features_feature_check;
ALTER TABLE public.ai_features ADD CONSTRAINT ai_features_feature_check CHECK (
  feature IN ('photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
              'background_removal', 'screening_first', 'screening_second')
  OR feature ~ '^e2e-[a-z0-9-]{1,40}$');
INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, daily_budget_cents, enabled, off_reason, off_at) VALUES
  ('screening_first', 'call', 500, 100, false, 'staff', now()),
  ('screening_second', 'call', 5000, 400, false, 'staff', now());

-- ------------------------------------------------------------ 3. the gate, whole
CREATE OR REPLACE FUNCTION public.ai_feature_gate(p_feature text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v       public.ai_features%ROWTYPE;
  v_month timestamptz := (date_trunc('month', now() AT TIME ZONE 'utc')) AT TIME ZONE 'utc';
  v_on    boolean;
  v_cost  bigint;
BEGIN
  SELECT * INTO v FROM public.ai_features WHERE feature = p_feature;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknownFeature'; END IF;
  v_on := v.enabled OR (v.off_reason = 'budget' AND v.off_at < v_month);
  -- the day budget (the UTC day, as ai_record_spend writes it): a day spent holds the feature; a new day has no row yet and needs no write
  IF v_on AND v.daily_budget_cents IS NOT NULL THEN
    SELECT s.cost_microusd INTO v_cost FROM public.ai_spend_days s
     WHERE s.feature = v.feature AND s.day = (now() AT TIME ZONE 'utc')::date;
    IF coalesce(v_cost, 0) >= v.daily_budget_cents::bigint * 10000 THEN
      RETURN jsonb_build_object('feature', v.feature, 'on', false, 'off_reason', 'budget');
    END IF;
  END IF;
  RETURN jsonb_build_object('feature', v.feature, 'on', v_on,
                            'off_reason', CASE WHEN v_on THEN NULL ELSE v.off_reason END);
END;
$$;
REVOKE ALL ON FUNCTION public.ai_feature_gate(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_feature_gate(text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the column and its limits; the feature check admits the two names and refuses another; the two rows as written, off for staff.
--   (b) the gate on a scratch feature with a day budget: under it on; at it off with budget; with yesterdays row at the budget and none today
--       on; with no day budget as before; switched off by staff still staff; an unknown feature as today; the real writer ai_record_spend
--       brings a feature to its day budget and the gate follows.
--   (c) the gates grants, flags and body (carriage returns stripped), and ai_record_spend as it was.
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_f     text;
  v_f2    text;
  v_msg   text;
  v_got   text;
  v_want  text;
  v_sql   text;
  v_gate  jsonb;
  v_day   date := (now() AT TIME ZONE 'utc')::date;
  v_fn    text;
BEGIN
  v_f := 'e2e-mig-s2b24-' || substr(v_hex, 1, 8);
  v_f2 := 'e2e-mig-s2b24-' || substr(v_hex, 9, 8);
  BEGIN
    -- (a)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns c
                    WHERE c.table_schema = 'public' AND c.table_name = 'ai_features' AND c.column_name = 'daily_budget_cents'
                      AND c.data_type = 'integer' AND c.is_nullable = 'YES' AND c.column_default IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (a): the day budget column is not an integer with no default';
    END IF;
    FOR v_sql, v_want IN VALUES
      (format('INSERT INTO public.ai_features (feature, unit_cost_microusd, daily_budget_cents) VALUES (%L, 1, -1)', v_f), '23514:%'),
      (format('INSERT INTO public.ai_features (feature, unit_cost_microusd, daily_budget_cents) VALUES (%L, 1, 100000001)', v_f), '23514:%'),
      ('INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES (''screening_third'', 1)', '23514:%'),
      ('INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES (''screening_first_x'', 1)', '23514:%')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (a): % answered % (wanted %)', left(v_sql, 90), v_got, v_want;
      END IF;
    END LOOP;
    INSERT INTO public.ai_features (feature, unit_cost_microusd, daily_budget_cents) VALUES (v_f2, 1, 0), (v_f, 400000, 100000000);
    UPDATE public.ai_features SET daily_budget_cents = 100 WHERE feature = v_f;
    IF NOT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = 'screening_first' AND f.unit = 'call' AND NOT f.enabled AND f.off_reason = 'staff'
                      AND f.off_at IS NOT NULL AND f.monthly_budget_cents IS NULL AND f.daily_budget_cents = 100 AND f.unit_cost_microusd = 500)
       OR NOT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = 'screening_second' AND f.unit = 'call' AND NOT f.enabled AND f.off_reason = 'staff'
                         AND f.off_at IS NOT NULL AND f.monthly_budget_cents IS NULL AND f.daily_budget_cents = 400 AND f.unit_cost_microusd = 5000) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (a): a judge''s feature is not as written';
    END IF;
    v_gate := public.ai_feature_gate('screening_first');
    IF v_gate IS DISTINCT FROM jsonb_build_object('feature', 'screening_first', 'on', false, 'off_reason', 'staff') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (a): the gate of a judge answered %', v_gate;
    END IF;

    -- (b) the scratch feature v_f: a unit costs 400000 millionths of a dollar (forty cents), a day budget of 100 cents is 1000000 millionths
    v_gate := public.ai_feature_gate(v_f);
    IF v_gate IS DISTINCT FROM jsonb_build_object('feature', v_f, 'on', true, 'off_reason', NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): no spend yet answered %', v_gate;
    END IF;
    INSERT INTO public.ai_spend_days (feature, day, calls, units, cost_microusd) VALUES (v_f, v_day, 1, 1, 999999);
    IF (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): a cost under the day budget did not leave the feature on';
    END IF;
    UPDATE public.ai_spend_days SET cost_microusd = 1000000 WHERE feature = v_f AND day = v_day;
    v_gate := public.ai_feature_gate(v_f);
    IF v_gate IS DISTINCT FROM jsonb_build_object('feature', v_f, 'on', false, 'off_reason', 'budget') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): a cost at the day budget answered %', v_gate;
    END IF;
    UPDATE public.ai_spend_days SET cost_microusd = 5000000 WHERE feature = v_f AND day = v_day;
    IF (public.ai_feature_gate(v_f) ->> 'off_reason') IS DISTINCT FROM 'budget' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): a cost over the day budget did not hold the feature';
    END IF;
    -- yesterdays row at the budget and none today: on (a new day needs no write)
    UPDATE public.ai_spend_days SET day = v_day - 1 WHERE feature = v_f AND day = v_day;
    IF (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): yesterday''s spend held the feature today';
    END IF;
    -- no day budget: as before, whatever todays cost
    UPDATE public.ai_spend_days SET day = v_day WHERE feature = v_f AND day = v_day - 1;
    UPDATE public.ai_features SET daily_budget_cents = NULL WHERE feature = v_f;
    IF (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): a feature with no day budget was held by its spend';
    END IF;
    -- a feature switched off by staff stays staff, however the day went
    UPDATE public.ai_features SET daily_budget_cents = 100, enabled = false, off_reason = 'staff', off_at = now() WHERE feature = v_f;
    v_gate := public.ai_feature_gate(v_f);
    IF v_gate IS DISTINCT FROM jsonb_build_object('feature', v_f, 'on', false, 'off_reason', 'staff') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): a switched-off feature over its day budget answered %', v_gate;
    END IF;
    -- a day budget of nothing holds a feature that has spent nothing
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = v_f2;
    IF (public.ai_feature_gate(v_f2) ->> 'off_reason') IS DISTINCT FROM 'budget' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): a day budget of zero did not hold the feature';
    END IF;
    -- an unknown feature, as today
    BEGIN
      PERFORM public.ai_feature_gate(v_f || '-none');
      v_got := 'accepted';
    EXCEPTION WHEN OTHERS THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'unknownFeature' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): an unknown feature answered %', v_got;
    END IF;
    -- the real writer: two calls of forty cents leave the feature on under its budget of a dollar, the third brings it to the budget
    DELETE FROM public.ai_spend_days WHERE feature = v_f;
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = v_f;
    PERFORM public.ai_record_spend(v_f, 1);
    PERFORM public.ai_record_spend(v_f, 1);
    IF (public.ai_feature_gate(v_f) ->> 'on') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): two calls under the day budget held the feature';
    END IF;
    PERFORM public.ai_record_spend(v_f, 1);
    v_gate := public.ai_feature_gate(v_f);
    IF v_gate IS DISTINCT FROM jsonb_build_object('feature', v_f, 'on', false, 'off_reason', 'budget')
       OR (SELECT s.cost_microusd FROM public.ai_spend_days s WHERE s.feature = v_f AND s.day = v_day) <> 1200000 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (b): the writer''s spend did not hold the feature: %', v_gate;
    END IF;

    -- (c) the gates grants, flags and body
    v_fn := 'public.ai_feature_gate(text)';
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (c): the gate''s grants or flags differ';
    END IF;
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM 'bc3dd54278ee123bca46a6f4c7f34a74' THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (c): the gate''s body is not the one this file declares';
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' FROM pg_proc p WHERE p.oid = 'public.ai_record_spend(text,integer)'::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof (c): ai_record_spend is not as it was';
    END IF;

    RAISE EXCEPTION 'stage2-b2-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b2-file-4-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.ai_features WHERE feature LIKE 'e2e-mig-s2b24-%')
     OR EXISTS (SELECT 1 FROM public.ai_spend_days WHERE feature LIKE 'e2e-mig-s2b24-%')
     OR (SELECT count(*) FROM public.ai_features WHERE feature IN ('screening_first', 'screening_second')) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206170300') ON CONFLICT DO NOTHING;
