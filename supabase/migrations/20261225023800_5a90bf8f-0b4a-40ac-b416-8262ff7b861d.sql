-- e2e-areas: admin-services
-- Cursor stage 2 scr, file 2 of 5 — STOPPED, BACK AND THE REVIEW (brief docs/governance/briefs/cursor-stage2-scr.md, contracts A3, A4,
-- A5 and A7's rows; INC-1628).
--   1. A trigger on ai_calls (real calls only): a refusal for payment stops the call's provider once and tells staff; an answer that
--      works brings it back once and tells staff; a refusal while it is stopped closes its probe.
--   2. ai_provider_figures: a provider's month spend, day average, estimated credit, days left, month refills and low reasons.
--   3. ai_credit_review_one / ai_credit_review: opens the probe of a stopped provider, records an assumed refill, tells each standing
--      low reason once a week and deletes history older than 400 days; the job ai-credit-review runs it every 15 minutes.
--   4. Three staff notice events and their e-mail channel rows.
-- Chained after file 1 (the mark 20261225050000); its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback; the live review is never called.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050000') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 2: the mark 20261225050000 (file 1) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050100') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 2: already applied';
  END IF;
  IF to_regprocedure('public.ai_provider_call_keep()') IS NOT NULL
     OR to_regprocedure('public.ai_provider_figures(text)') IS NOT NULL
     OR to_regprocedure('public.ai_credit_review_one(text)') IS NOT NULL
     OR to_regprocedure('public.ai_credit_review()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'ai-credit-review')
     OR EXISTS (SELECT 1 FROM public.notice_events
                 WHERE event IN ('staff.ai_credit_low', 'staff.ai_provider_stopped', 'staff.ai_provider_back')) THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 2: an object of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the notice events (the words travel in the code)
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('staff.ai_credit_low', 'staff', 'services', 'view', 200, 'staff', 'important', 'admin', false),
  ('staff.ai_provider_stopped', 'staff', 'services', 'view', 200, 'staff', 'urgent', 'admin', true),
  ('staff.ai_provider_back', 'staff', 'services', 'view', 200, 'staff', 'routine', 'admin', false);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled)
-- a staff event's e-mail is switched by the one staff switch, never event by event
SELECT e.event, 'email', e.audience = 'member', true FROM public.notice_events e
 WHERE e.event IN ('staff.ai_credit_low', 'staff.ai_provider_stopped', 'staff.ai_provider_back');

-- ------------------------------------------------------------ 2. stopped and back, from the calls
CREATE FUNCTION public.ai_provider_call_keep()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_provider text;
  v_stops    integer[];
  v_at       timestamptz;
BEGIN
  SELECT p.provider, p.stop_statuses INTO v_provider, v_stops
    FROM public.ai_features f JOIN public.ai_providers p ON p.provider = f.provider
   WHERE f.feature = NEW.feature;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF NEW.provider_status = ANY (v_stops) THEN
    UPDATE public.ai_providers SET state = 'stopped', stopped_at = now(), probe_open = false
     WHERE provider = v_provider AND state = 'ok'
    RETURNING stopped_at INTO v_at;
    IF FOUND THEN
      INSERT INTO public.ai_provider_events (provider, kind) VALUES (v_provider, 'stopped');
      PERFORM public.notify_emit('staff.ai_provider_stopped', NULL, NULL,
                                 v_provider || ':' || floor(extract(epoch FROM v_at))::bigint,
                                 jsonb_build_object('kind', v_provider));
    ELSE
      UPDATE public.ai_providers SET probe_open = false WHERE provider = v_provider AND probe_open;
    END IF;
  ELSIF NEW.outcome = 'ok' THEN
    UPDATE public.ai_providers SET state = 'ok', probe_open = false, last_ok_at = now()
     WHERE provider = v_provider AND state = 'stopped'
    RETURNING stopped_at INTO v_at;
    IF FOUND THEN
      INSERT INTO public.ai_provider_events (provider, kind) VALUES (v_provider, 'back');
      PERFORM public.notify_emit('staff.ai_provider_back', NULL, NULL,
                                 v_provider || ':' || floor(extract(epoch FROM v_at))::bigint,
                                 jsonb_build_object('kind', v_provider));
    ELSE
      -- at most one write in five minutes for a working provider's time of last answer
      UPDATE public.ai_providers SET last_ok_at = now()
       WHERE provider = v_provider AND state = 'ok'
         AND (last_ok_at IS NULL OR last_ok_at < now() - interval '5 minutes');
    END IF;
  END IF;
  RETURN NULL;
END $$;
COMMENT ON FUNCTION public.ai_provider_call_keep() IS
  'Cursor stage 2 scr (INC-1628): a real AI call keeps its provider''s state: a stop status stops it (event, one staff notice), an ok answer brings it back (event, one staff notice), a refusal while stopped closes its probe.';
REVOKE ALL ON FUNCTION public.ai_provider_call_keep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_provider_call_keep() TO service_role;
CREATE TRIGGER ai_calls_provider_keep AFTER INSERT ON public.ai_calls
  FOR EACH ROW WHEN (NOT NEW.fake) EXECUTE FUNCTION public.ai_provider_call_keep();

-- ------------------------------------------------------------ 3. a provider's figures
CREATE FUNCTION public.ai_provider_figures(p_provider text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p         public.ai_providers%ROWTYPE;
  v_today   date := (now() AT TIME ZONE 'utc')::date;
  v_month   date := (date_trunc('month', now() AT TIME ZONE 'utc'))::date;
  v_from    timestamptz := (date_trunc('month', now() AT TIME ZONE 'utc')) AT TIME ZONE 'utc';
  v_day     date;
  v_spent   bigint;
  v_week    bigint;
  v_on_day  bigint;
  v_after   bigint;
  v_credit  bigint;
  v_est     bigint;
  v_left    bigint;
  v_refill  bigint;
  v_assumed integer;
  v_low     text[] := '{}';
BEGIN
  SELECT * INTO p FROM public.ai_providers WHERE provider = p_provider;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT coalesce(sum(s.cost_microusd) FILTER (WHERE s.day >= v_month), 0),
         coalesce(sum(s.cost_microusd) FILTER (WHERE s.day >= v_today - 7 AND s.day < v_today), 0)
    INTO v_spent, v_week
    FROM public.ai_spend_days s JOIN public.ai_features f ON f.feature = s.feature
   WHERE f.provider = p.provider AND s.day >= least(v_month, v_today - 7);
  IF p.balance_cents IS NOT NULL THEN
    -- the typed balance, plus what was added after it, less the spend since it (its own day less what that day had spent already)
    v_day := (p.balance_at AT TIME ZONE 'utc')::date;
    SELECT coalesce(sum(s.cost_microusd) FILTER (WHERE s.day = v_day), 0),
           coalesce(sum(s.cost_microusd) FILTER (WHERE s.day > v_day), 0)
      INTO v_on_day, v_after
      FROM public.ai_spend_days s JOIN public.ai_features f ON f.feature = s.feature
     WHERE f.provider = p.provider AND s.day >= v_day;
    SELECT coalesce(sum(e.amount_cents), 0) INTO v_credit FROM public.ai_provider_events e
     WHERE e.provider = p.provider AND e.kind IN ('topup', 'refill', 'refill_assumed') AND e.at > p.balance_at;
    v_est := (p.balance_cents::bigint + v_credit) * 10000
             - greatest(v_on_day - p.balance_day_spent_microusd, 0) - v_after;
  END IF;
  IF v_est IS NOT NULL AND v_week > 0 THEN
    v_left := greatest(floor(v_est::numeric * 7 / v_week), 0);
  END IF;
  SELECT coalesce(sum(e.amount_cents), 0), count(*) FILTER (WHERE e.kind = 'refill_assumed')
    INTO v_refill, v_assumed
    FROM public.ai_provider_events e
   WHERE e.provider = p.provider AND e.kind IN ('refill', 'refill_assumed') AND e.at >= v_from;
  IF NOT p.reload_on AND v_left < p.low_days THEN v_low := v_low || 'days'::text; END IF;
  IF p.monthly_limit_cents IS NOT NULL AND v_refill * 100 >= p.monthly_limit_cents::bigint * p.limit_percent THEN
    v_low := v_low || 'refills'::text;
  END IF;
  IF p.monthly_cap_cents IS NOT NULL AND v_spent * 100 >= p.monthly_cap_cents::bigint * 10000 * p.limit_percent THEN
    v_low := v_low || 'cap'::text;
  END IF;
  IF p.balance_at < now() - make_interval(days => p.stale_days) THEN v_low := v_low || 'unchecked'::text; END IF;
  RETURN jsonb_build_object(
    'month_spent_microusd', v_spent,
    'day_avg_microusd', v_week / 7,
    'estimate_microusd', v_est,
    'days_left', v_left,
    'month_refills_cents', v_refill,
    'month_refills_assumed', v_assumed,
    'low', to_jsonb(v_low));
END $$;
COMMENT ON FUNCTION public.ai_provider_figures(text) IS
  'Cursor stage 2 scr: a provider''s figures (UTC days and month): month spend, the average of the last seven whole days, the estimated credit (null without a typed balance), days left, month refills and the standing low reasons days, refills, cap, unchecked. Null for an unknown provider. Service role only.';
REVOKE ALL ON FUNCTION public.ai_provider_figures(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_provider_figures(text) TO service_role;

-- ------------------------------------------------------------ 4. the review
CREATE FUNCTION public.ai_credit_review_one(p_provider text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p         public.ai_providers%ROWTYPE;
  v_fig     jsonb;
  v_reason  text;
  v_cause   text;
  v_probes  integer := 0;
  v_refills integer := 0;
  v_notices integer := 0;
BEGIN
  SELECT * INTO p FROM public.ai_providers WHERE provider = p_provider FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('probes', 0, 'refills', 0, 'notices', 0);
  END IF;
  -- a stopped provider: its probe opens, and nothing else is judged until it answers
  IF p.state = 'stopped' THEN
    UPDATE public.ai_providers SET probe_open = true WHERE provider = p.provider AND NOT probe_open;
    RETURN jsonb_build_object('probes', 1, 'refills', 0, 'notices', 0);
  END IF;
  -- an automatic reload the provider makes is assumed once the estimate falls under its line while calls still answer
  v_fig := public.ai_provider_figures(p.provider);
  IF p.reload_on AND p.reload_amount_cents > 0
     AND (v_fig ->> 'estimate_microusd')::bigint < p.reload_below_cents::bigint * 10000
     AND p.last_ok_at > now() - interval '30 minutes'
     AND (p.monthly_limit_cents IS NULL
          OR (v_fig ->> 'month_refills_cents')::bigint + p.reload_amount_cents <= p.monthly_limit_cents) THEN
    INSERT INTO public.ai_provider_events (provider, kind, amount_cents)
    VALUES (p.provider, 'refill_assumed', p.reload_amount_cents);
    v_refills := 1;
    v_fig := public.ai_provider_figures(p.provider);
  END IF;
  -- each standing low reason, told once an ISO week
  FOR v_reason IN SELECT jsonb_array_elements_text(v_fig -> 'low') LOOP
    v_cause := p.provider || ':' || v_reason || ':' || to_char(now() AT TIME ZONE 'utc', 'IYYY:IW');
    IF NOT EXISTS (SELECT 1 FROM public.notices n
                    WHERE n.event = 'staff.ai_credit_low' AND n.cause = v_cause AND n.user_id IS NULL)
       AND public.notify_emit('staff.ai_credit_low', NULL, NULL, v_cause,
                              jsonb_build_object('kind', p.provider, 'level', v_reason)) IS NOT NULL THEN
      v_notices := v_notices + 1;
    END IF;
  END LOOP;
  DELETE FROM public.ai_provider_events WHERE provider = p.provider AND at < now() - interval '400 days';
  RETURN jsonb_build_object('probes', v_probes, 'refills', v_refills, 'notices', v_notices);
END $$;
COMMENT ON FUNCTION public.ai_credit_review_one(text) IS
  'Cursor stage 2 scr: one provider''s review: a stopped one gets its probe opened; a working one an assumed refill when its automatic reload should have run, one staff notice per standing low reason per ISO week, and its history older than 400 days deleted. Service role only.';
REVOKE ALL ON FUNCTION public.ai_credit_review_one(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_review_one(text) TO service_role;

CREATE FUNCTION public.ai_credit_review()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row     record;
  v_one     jsonb;
  v_probes  integer := 0;
  v_refills integer := 0;
  v_notices integer := 0;
BEGIN
  FOR v_row IN SELECT provider FROM public.ai_providers WHERE provider !~ '^e2e-' ORDER BY provider LOOP
    v_one := public.ai_credit_review_one(v_row.provider);
    v_probes := v_probes + (v_one ->> 'probes')::integer;
    v_refills := v_refills + (v_one ->> 'refills')::integer;
    v_notices := v_notices + (v_one ->> 'notices')::integer;
  END LOOP;
  RETURN jsonb_build_object('probes', v_probes, 'refills', v_refills, 'notices', v_notices);
END $$;
COMMENT ON FUNCTION public.ai_credit_review() IS
  'Cursor stage 2 scr: ai_credit_review_one over every provider that is not a scratch one; the job ai-credit-review runs it through job_run. Service role only.';
REVOKE ALL ON FUNCTION public.ai_credit_review() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_review() TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('ai-credit-review', 'sql', 'ai_credit_review', 900);
DO $cron$
BEGIN
  PERFORM cron.schedule('ai-credit-review', '*/15 * * * *', 'SELECT public.job_run(''ai-credit-review'')');
END $cron$;

-- ------------------------------------------------------------ 5. PROOFS
-- (a) catalog facts, the trigger, the job and the three events with their channel rows.
-- (b) a fake 402 row does nothing; a real one stops the provider once (two rows, one event, one notice); a status outside the list
--     does not; the review opens the probe; a refused row closes it; an ok row brings it back with one notice and does not
--     rewrite a fresh last_ok_at.
-- (c) the estimate with a balance, a top-up and spend on the balance day and after; each low reason told once a week; one assumed
--     refill and none past the monthly limit, none without a recent answer; history older than 400 days deleted.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_today  date := (now() AT TIME ZONE 'utc')::date;
  v_month  date := (date_trunc('month', now() AT TIME ZONE 'utc'))::date;
  v_p1     text;
  v_p2     text;
  v_p3     text;
  v_p4     text;
  v_fa     text;
  v_fb     text;
  v_fc     text;
  v_fd     text;
  v_fe     text;
  v_row    public.ai_providers%ROWTYPE;
  v_fig    jsonb;
  v_one    jsonb;
  v_at     timestamptz;
  v_cause  text;
  v_want   bigint;
  v_fn     text;
BEGIN
  v_p1 := 'e2e-mig-aic1-' || substr(v_hex, 1, 10);
  v_p2 := 'e2e-mig-aic2-' || substr(v_hex, 1, 10);
  v_p3 := 'e2e-mig-aic3-' || substr(v_hex, 1, 10);
  v_p4 := 'e2e-mig-aic4-' || substr(v_hex, 1, 10);
  v_fa := 'e2e-mig-aifa-' || substr(v_hex, 1, 10);
  v_fb := 'e2e-mig-aifb-' || substr(v_hex, 1, 10);
  v_fc := 'e2e-mig-aifc-' || substr(v_hex, 1, 10);
  v_fd := 'e2e-mig-aifd-' || substr(v_hex, 1, 10);
  v_fe := 'e2e-mig-aife-' || substr(v_hex, 1, 10);

  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.ai_provider_call_keep()', 'public.ai_provider_figures(text)',
                              'public.ai_credit_review_one(text)', 'public.ai_credit_review()'] LOOP
    IF (SELECT NOT p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.ai_calls'::regclass AND t.tgname = 'ai_calls_provider_keep')
     OR (SELECT count(*) FROM public.scheduled_jobs
          WHERE job = 'ai-credit-review' AND kind = 'sql' AND core = 'ai_credit_review' AND every_seconds = 900) <> 1
     OR (SELECT j.command FROM cron.job j WHERE j.jobname = 'ai-credit-review')
          IS DISTINCT FROM 'SELECT public.job_run(''ai-credit-review'')' THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (a): the trigger or the job differs';
  END IF;
  IF (SELECT count(*) FROM public.notice_events e JOIN public.notice_event_channels c ON c.event = e.event
       WHERE e.event IN ('staff.ai_credit_low', 'staff.ai_provider_stopped', 'staff.ai_provider_back')
         AND e.audience = 'staff' AND e.grp = 'staff' AND e.panel = 'admin' AND e.resource = 'services' AND e.action = 'view'
         AND e.enabled AND c.channel = 'email' AND NOT c.may_mute AND c.enabled) <> 3 THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (a): the three events or their channel rows differ';
  END IF;

  BEGIN
    INSERT INTO public.ai_providers (provider) VALUES (v_p1), (v_p2), (v_p3), (v_p4);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider, probe) VALUES
      (v_fa, 100, v_p1, true), (v_fb, 100, v_p1, false), (v_fc, 100, v_p2, false), (v_fd, 100, v_p3, false), (v_fe, 100, v_p4, false);

    -- (b) a fake row does nothing
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, provider_status, latency_ms, fake)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'providerError', 402, 1, true);
    IF (SELECT state FROM public.ai_providers WHERE provider = v_p1) <> 'ok' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): a fake row stopped the provider';
    END IF;
    -- a status outside the list does not stop
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, provider_status, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'providerError', 500, 1);
    IF (SELECT state FROM public.ai_providers WHERE provider = v_p1) <> 'ok' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): a status outside the list stopped the provider';
    END IF;
    -- two real 402 rows: stopped once, one event, one notice
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, provider_status, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'providerError', 402, 1);
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, provider_status, latency_ms)
    VALUES (v_fb, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'providerError', 402, 1);
    SELECT * INTO v_row FROM public.ai_providers WHERE provider = v_p1;
    v_cause := v_p1 || ':' || floor(extract(epoch FROM v_row.stopped_at))::bigint;
    IF v_row.state <> 'stopped' OR v_row.probe_open
       OR (SELECT count(*) FROM public.ai_provider_events WHERE provider = v_p1 AND kind = 'stopped') <> 1
       OR (SELECT count(*) FROM public.notices WHERE event = 'staff.ai_provider_stopped' AND cause = v_cause
              AND facts = jsonb_build_object('kind', v_p1)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): two refusals did not stop the provider once';
    END IF;
    IF public.ai_feature_gate(v_fa) ->> 'off_reason' IS DISTINCT FROM 'provider'
       OR public.ai_feature_gate(v_fc) ->> 'on' <> 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): the gate does not follow the stop';
    END IF;
    v_one := public.ai_credit_review_one(v_p1);
    IF v_one ->> 'probes' <> '1' OR public.ai_feature_gate(v_fa) ->> 'on' <> 'true'
       OR public.ai_feature_gate(v_fb) ->> 'on' <> 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): the review did not open the probe for the probe feature only (%)', v_one;
    END IF;
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, provider_status, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'providerError', 402, 1);
    IF (SELECT probe_open OR state <> 'stopped' FROM public.ai_providers WHERE provider = v_p1) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): a refused row did not close the probe';
    END IF;
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 1);
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 1);
    IF (SELECT state <> 'ok' OR probe_open OR last_ok_at IS DISTINCT FROM now() FROM public.ai_providers WHERE provider = v_p1)
       OR (SELECT count(*) FROM public.ai_provider_events WHERE provider = v_p1 AND kind = 'back') <> 1
       OR (SELECT count(*) FROM public.notices WHERE event = 'staff.ai_provider_back' AND cause = v_cause) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): an ok answer did not bring the provider back once';
    END IF;
    v_at := now() - interval '1 minute';
    UPDATE public.ai_providers SET last_ok_at = v_at WHERE provider = v_p1;
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 1);
    IF (SELECT last_ok_at FROM public.ai_providers WHERE provider = v_p1) IS DISTINCT FROM v_at THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): a fresh last_ok_at was rewritten';
    END IF;
    UPDATE public.ai_providers SET last_ok_at = now() - interval '10 minutes' WHERE provider = v_p1;
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_fa, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 1);
    IF (SELECT last_ok_at FROM public.ai_providers WHERE provider = v_p1) IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (b): an old last_ok_at was not rewritten';
    END IF;

    -- (c) the estimate: 1000 cents two days ago (that day had spent 20000), 500 cents added, spend on that day and after
    UPDATE public.ai_providers
       SET balance_cents = 1000, balance_at = now() - interval '2 days', balance_day_spent_microusd = 20000
     WHERE provider = v_p1;
    INSERT INTO public.ai_provider_events (provider, kind, amount_cents) VALUES (v_p1, 'topup', 500);
    INSERT INTO public.ai_spend_days (feature, day, calls, units, cost_microusd) VALUES
      (v_fa, v_today - 2, 1, 1, 50000), (v_fb, v_today - 1, 1, 1, 70000), (v_fa, v_today, 1, 1, 10000);
    v_fig := public.ai_provider_figures(v_p1);
    v_want := 10000 + CASE WHEN v_today - 1 >= v_month THEN 70000 ELSE 0 END
                    + CASE WHEN v_today - 2 >= v_month THEN 50000 ELSE 0 END;
    IF (v_fig ->> 'estimate_microusd')::bigint <> 14890000
       OR (v_fig ->> 'day_avg_microusd')::bigint <> 17142
       OR (v_fig ->> 'days_left')::bigint <> 868
       OR (v_fig ->> 'month_spent_microusd')::bigint <> v_want
       OR v_fig -> 'low' <> '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): the estimate differs: %', v_fig;
    END IF;

    -- (c) days and unchecked, told once
    UPDATE public.ai_providers
       SET balance_cents = 1, balance_at = now() - interval '20 days', balance_day_spent_microusd = 0
     WHERE provider = v_p2;
    INSERT INTO public.ai_spend_days (feature, day, calls, units, cost_microusd) VALUES (v_fc, v_today - 1, 1, 1, 70000);
    v_fig := public.ai_provider_figures(v_p2);
    IF v_fig -> 'low' <> '["days", "unchecked"]'::jsonb OR v_fig ->> 'days_left' <> '0' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): days and unchecked differ: %', v_fig;
    END IF;
    v_one := public.ai_credit_review_one(v_p2);
    IF v_one ->> 'notices' <> '2' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): the low reasons were not told (%)', v_one;
    END IF;
    v_one := public.ai_credit_review_one(v_p2);
    IF v_one ->> 'notices' <> '0'
       OR (SELECT count(*) FROM public.notices
            WHERE event = 'staff.ai_credit_low' AND starts_with(cause, v_p2 || ':')) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): a low reason was told again in its week (%)', v_one;
    END IF;

    -- (c) refills and cap
    UPDATE public.ai_providers SET monthly_limit_cents = 1000, monthly_cap_cents = 1 WHERE provider = v_p3;
    INSERT INTO public.ai_provider_events (provider, kind, amount_cents) VALUES (v_p3, 'refill', 800);
    INSERT INTO public.ai_spend_days (feature, day, calls, units, cost_microusd) VALUES (v_fd, v_today, 1, 1, 8000);
    v_fig := public.ai_provider_figures(v_p3);
    IF v_fig -> 'low' <> '["refills", "cap"]'::jsonb OR v_fig ->> 'month_refills_cents' <> '800'
       OR v_fig -> 'estimate_microusd' <> 'null'::jsonb OR v_fig -> 'days_left' <> 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): refills and cap differ: %', v_fig;
    END IF;
    v_one := public.ai_credit_review_one(v_p3);
    IF v_one ->> 'notices' <> '2' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): refills and cap were not told (%)', v_one;
    END IF;
    v_one := public.ai_credit_review_one(v_p3);
    IF v_one ->> 'notices' <> '0' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): refills and cap were told again (%)', v_one;
    END IF;

    -- (c) the assumed reload: none without a recent answer, one with it, none past the monthly limit
    UPDATE public.ai_providers
       SET balance_cents = 100, balance_at = now() - interval '1 day', balance_day_spent_microusd = 0,
           reload_on = true, reload_below_cents = 500, reload_amount_cents = 300, monthly_limit_cents = 500
     WHERE provider = v_p4;
    INSERT INTO public.ai_provider_events (provider, kind, at) VALUES (v_p4, 'settings', now() - interval '401 days');
    v_one := public.ai_credit_review_one(v_p4);
    IF v_one ->> 'refills' <> '0' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): a reload was assumed without a recent answer';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ai_provider_events WHERE provider = v_p4 AND at < now() - interval '400 days') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): history older than 400 days stayed';
    END IF;
    UPDATE public.ai_providers SET last_ok_at = now() WHERE provider = v_p4;
    v_one := public.ai_credit_review_one(v_p4);
    IF v_one ->> 'refills' <> '1' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): the reload was not assumed (%)', v_one;
    END IF;
    v_one := public.ai_credit_review_one(v_p4);
    v_fig := public.ai_provider_figures(v_p4);
    IF v_one ->> 'refills' <> '0'
       OR (SELECT count(*) FROM public.ai_provider_events WHERE provider = v_p4 AND kind = 'refill_assumed' AND amount_cents = 300) <> 1
       OR v_fig ->> 'month_refills_assumed' <> '1'
       OR v_fig ->> 'estimate_microusd' <> '4000000' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 2 proof (c): the assumed reload differs (%, %)', v_one, v_fig;
    END IF;

    RAISE EXCEPTION 'cursor-stage2-scr-f2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage2-scr-f2-proof-ok' THEN RAISE; END IF;
  END;
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261225050100') ON CONFLICT DO NOTHING;
