-- e2e-areas: admin-services
-- Cursor judges-net, file 1 of 2 — THE PRICE OF A MODEL (brief docs/governance/briefs/cursor-judges-net.md,
-- contract J1; INC-1959 a).
--   1. ai_model_prices: a model's dated token prices, service-only, with the rows the brief names.
--   2. ai_call_cost: what one call cost, from the price in force today (UTC); NULL when it cannot be known.
--   3. ai_calls gains the four token counts and the cost.
--   4. ai_record_spend and ai_record_call take the model's counts (old signatures dropped): the spend is the
--      token price when there is one and the feature's unit price when there is none.
--   5. admin_ai_model_prices (services:view) and admin_set_ai_model_price (services:manage).
-- Its own mark is the last line. Proofs on scratch rows only, inside a rolled-back block.

-- >>> BEGIN PRE-CHECK
DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130300') THEN
    RAISE EXCEPTION 'cursor-judges-net file 1: the mark 20261230130300 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230140000') THEN
    RAISE EXCEPTION 'cursor-judges-net file 1: already applied';
  END IF;
  IF to_regclass('public.ai_model_prices') IS NOT NULL
     OR to_regprocedure('public.ai_call_cost(text,integer,integer,integer,integer)') IS NOT NULL
     OR to_regprocedure('public.admin_ai_model_prices()') IS NOT NULL
     OR to_regprocedure('public.admin_set_ai_model_price(text,date,integer,integer,integer)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM information_schema.columns c
                 WHERE c.table_schema = 'public' AND c.table_name = 'ai_calls'
                   AND c.column_name IN ('input_tokens', 'cached_tokens', 'output_tokens', 'thought_tokens', 'cost_microusd')) THEN
    RAISE EXCEPTION 'cursor-judges-net file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.ai_record_spend(text,integer)'::regprocedure)
     IS DISTINCT FROM '7e0a3884bbf34b9b0a923132213fcd1d' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1: the live ai_record_spend body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer,text)'::regprocedure)
     IS DISTINCT FROM 'b87066a76bf18998a4d1c121ce805317' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1: the live ai_record_call body is not the one this file redeclares';
  END IF;
END $pre$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the prices
CREATE TABLE public.ai_model_prices (
  model                    text        NOT NULL
                                       CONSTRAINT ai_model_prices_model_check CHECK (char_length(model) BETWEEN 1 AND 80),
  starts_on                date        NOT NULL,
  input_microusd_per_mtok  integer     NOT NULL
                                       CONSTRAINT ai_model_prices_input_check CHECK (input_microusd_per_mtok >= 0),
  cached_microusd_per_mtok integer     NOT NULL
                                       CONSTRAINT ai_model_prices_cached_check CHECK (cached_microusd_per_mtok >= 0),
  output_microusd_per_mtok integer     NOT NULL
                                       CONSTRAINT ai_model_prices_output_check CHECK (output_microusd_per_mtok >= 0),
  created_at               timestamptz NOT NULL DEFAULT now(),
  updated_at               timestamptz NOT NULL DEFAULT now(),
  updated_by               uuid        NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  CONSTRAINT ai_model_prices_pkey PRIMARY KEY (model, starts_on)
);
COMMENT ON TABLE public.ai_model_prices IS
  'Cursor judges-net (INC-1959 a): what a model costs per million tokens, in millionths of a US dollar, from a day on (UTC). A price change is a new dated row. Service-only; staff write it through admin_set_ai_model_price.';
CREATE INDEX ai_model_prices_updated_by_idx ON public.ai_model_prices (updated_by);
CREATE TRIGGER ai_model_prices_updated_at BEFORE UPDATE ON public.ai_model_prices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.ai_model_prices FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_model_prices TO service_role;
ALTER TABLE public.ai_model_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_model_prices_deny_select" ON public.ai_model_prices FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "ai_model_prices_deny_insert" ON public.ai_model_prices FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "ai_model_prices_deny_update" ON public.ai_model_prices FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "ai_model_prices_deny_delete" ON public.ai_model_prices FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.ai_model_prices
  (model, starts_on, input_microusd_per_mtok, cached_microusd_per_mtok, output_microusd_per_mtok)
VALUES
  ('gemini-3.5-flash-lite', DATE '2026-01-01', 300000, 30000, 2500000),
  ('gemini-3.8-flash', DATE '2026-01-01', 750000, 75000, 3750000),
  ('gemini-3.8-flash', DATE '2027-01-01', 1500000, 150000, 7500000);

-- ------------------------------------------------------------ 2. what one call cost
CREATE FUNCTION public.ai_call_cost(
  p_model text, p_input integer, p_cached integer, p_output integer, p_thought integer)
RETURNS bigint
LANGUAGE sql
STABLE
SET search_path = public
AS $function$
  SELECT ceil(((p_input - least(p_cached, p_input))::numeric * r.input_microusd_per_mtok
               + least(p_cached, p_input)::numeric * r.cached_microusd_per_mtok
               + (p_output::numeric + p_thought) * r.output_microusd_per_mtok) / 1000000)::bigint
    FROM public.ai_model_prices r
   WHERE r.model = p_model
     AND r.starts_on <= (now() AT TIME ZONE 'utc')::date
     AND p_input >= 0 AND p_cached >= 0 AND p_output >= 0 AND p_thought >= 0
   ORDER BY r.starts_on DESC
   LIMIT 1
$function$;
COMMENT ON FUNCTION public.ai_call_cost(text, integer, integer, integer, integer) IS
  'Cursor judges-net (INC-1959 a): the cost of one call in millionths of a US dollar, rounded up, from the model''s price in force today (UTC); NULL with no price, a NULL count or a count below 0. A cached count above the input reads as the input.';
REVOKE ALL ON FUNCTION public.ai_call_cost(text, integer, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_call_cost(text, integer, integer, integer, integer) TO service_role;

-- ------------------------------------------------------------ 3. what a call used, on its row
ALTER TABLE public.ai_calls
  ADD COLUMN input_tokens integer NULL CONSTRAINT ai_calls_input_tokens_check CHECK (input_tokens >= 0),
  ADD COLUMN cached_tokens integer NULL CONSTRAINT ai_calls_cached_tokens_check CHECK (cached_tokens >= 0),
  ADD COLUMN output_tokens integer NULL CONSTRAINT ai_calls_output_tokens_check CHECK (output_tokens >= 0),
  ADD COLUMN thought_tokens integer NULL CONSTRAINT ai_calls_thought_tokens_check CHECK (thought_tokens >= 0),
  ADD COLUMN cost_microusd bigint NULL CONSTRAINT ai_calls_cost_check CHECK (cost_microusd >= 0);
COMMENT ON COLUMN public.ai_calls.input_tokens IS
  'Cursor judges-net (INC-1959 a): the prompt''s tokens the provider counted; NULL where it gave no count.';
COMMENT ON COLUMN public.ai_calls.cached_tokens IS
  'Cursor judges-net (INC-1959 a): of the input, the tokens the provider read from its cache.';
COMMENT ON COLUMN public.ai_calls.output_tokens IS
  'Cursor judges-net (INC-1959 a): the answer''s tokens the provider counted.';
COMMENT ON COLUMN public.ai_calls.thought_tokens IS
  'Cursor judges-net (INC-1959 a): the tokens the model spent thinking, billed at the output''s price.';
COMMENT ON COLUMN public.ai_calls.cost_microusd IS
  'Cursor judges-net (INC-1959 a): ai_call_cost of the row when it was written; NULL with no counts or no price then.';

-- ------------------------------------------------------------ 4. the two service doors, whole
DROP FUNCTION public.ai_record_spend(text, integer);
CREATE FUNCTION public.ai_record_spend(
  p_feature text, p_units integer, p_model text DEFAULT NULL, p_input_tokens integer DEFAULT NULL,
  p_cached_tokens integer DEFAULT NULL, p_output_tokens integer DEFAULT NULL, p_thought_tokens integer DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v         public.ai_features%ROWTYPE;
  v_day     date := (now() AT TIME ZONE 'utc')::date;
  v_first   date := date_trunc('month', now() AT TIME ZONE 'utc')::date;
  v_month   timestamptz := (date_trunc('month', now() AT TIME ZONE 'utc')) AT TIME ZONE 'utc';
  v_cost    bigint;
  v_spent   bigint;
  v_budget  bigint;
  v_level   smallint := 0;
BEGIN
  IF p_units IS NULL OR p_units < 0 THEN RAISE EXCEPTION 'badValue:units'; END IF;
  SELECT * INTO v FROM public.ai_features WHERE feature = p_feature FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknownFeature'; END IF;
  -- A new month: the alert level starts again, and a feature its budget switched off in an earlier month comes back on.
  IF v.alert_month IS DISTINCT FROM v_first THEN
    v.alert_month := v_first;
    v.alert_level := 0;
  END IF;
  IF NOT v.enabled AND v.off_reason = 'budget' AND v.off_at < v_month THEN
    v.enabled := true;
    v.off_reason := NULL;
    v.off_at := NULL;
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (NULL, 'ai.budget_on', 'ai_feature', v.feature, jsonb_build_object('month', v_first));
  END IF;
  v_cost := coalesce(public.ai_call_cost(p_model, p_input_tokens, p_cached_tokens, p_output_tokens, p_thought_tokens), p_units::bigint * v.unit_cost_microusd);
  INSERT INTO public.ai_spend_days AS d (feature, day, calls, units, cost_microusd)
  VALUES (v.feature, v_day, 1, p_units, v_cost)
  ON CONFLICT (feature, day) DO UPDATE
    SET calls = d.calls + 1,
        units = d.units + EXCLUDED.units,
        cost_microusd = d.cost_microusd + EXCLUDED.cost_microusd;
  SELECT coalesce(sum(s.cost_microusd), 0)::bigint INTO v_spent
    FROM public.ai_spend_days s
   WHERE s.feature = v.feature AND s.day >= v_first;
  IF v.monthly_budget_cents IS NOT NULL THEN
    v_budget := v.monthly_budget_cents::bigint * 10000;
    v_level := CASE WHEN v_spent >= v_budget THEN 100
                    WHEN v_spent * 10 >= v_budget * 8 THEN 80
                    ELSE 0 END;
    IF v_level > v.alert_level THEN
      INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
      VALUES (NULL, 'ai.budget_alert', 'ai_feature', v.feature,
              jsonb_build_object('level', v_level, 'spent_microusd', v_spent,
                                 'budget_cents', v.monthly_budget_cents));
      v.alert_level := v_level;
    END IF;
    -- D158, D184 (bundle 16 turn S1): at the budget every feature switches itself off, photo screening
    -- included — its new photos are then held for staff, at no further spend, until next month.
    IF v_level = 100 AND v.enabled THEN
      v.enabled := false;
      v.off_reason := 'budget';
      v.off_at := now();
      INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
      VALUES (NULL, 'ai.budget_off', 'ai_feature', v.feature,
              jsonb_build_object('spent_microusd', v_spent, 'budget_cents', v.monthly_budget_cents));
    END IF;
  END IF;
  UPDATE public.ai_features
     SET enabled = v.enabled, off_reason = v.off_reason, off_at = v.off_at,
         alert_month = v.alert_month, alert_level = v.alert_level
   WHERE feature = v.feature;
  RETURN jsonb_build_object('feature', v.feature, 'on', v.enabled, 'spent_microusd', v_spent,
                            'alert_level', v.alert_level);
END;
$$;
COMMENT ON FUNCTION public.ai_record_spend(text, integer, text, integer, integer, integer, integer) IS
  'Cursor judges-net: adds one call to a feature''s day, at the model''s token price when ai_call_cost knows it and at the feature''s unit price when it does not; alerts at 80 and 100 % of a monthly budget. Service only.';
REVOKE ALL ON FUNCTION public.ai_record_spend(text, integer, text, integer, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_record_spend(text, integer, text, integer, integer, integer, integer) TO service_role;

DROP FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer, text);
CREATE FUNCTION public.ai_record_call(
  p_feature text, p_task text, p_task_version integer, p_model text,
  p_input_hash text, p_outcome text, p_latency_ms integer, p_fake boolean,
  p_actor uuid DEFAULT NULL, p_provider_status integer DEFAULT NULL, p_unusable_cause text DEFAULT NULL,
  p_input_tokens integer DEFAULT NULL, p_cached_tokens integer DEFAULT NULL,
  p_output_tokens integer DEFAULT NULL, p_thought_tokens integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.ai_calls (
    feature, task, task_version, model, actor_id, input_hash, outcome, provider_status, unusable_cause, latency_ms, fake,
    input_tokens, cached_tokens, output_tokens, thought_tokens, cost_microusd
  ) VALUES (
    p_feature, p_task, p_task_version, p_model, p_actor, p_input_hash, p_outcome, p_provider_status, p_unusable_cause, p_latency_ms, p_fake,
    p_input_tokens, p_cached_tokens, p_output_tokens, p_thought_tokens,
    public.ai_call_cost(p_model, p_input_tokens, p_cached_tokens, p_output_tokens, p_thought_tokens)
  ) RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;
COMMENT ON FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer, text, integer, integer, integer, integer) IS
  'Cursor judges-net: writes one AI call''s row with its token counts and ai_call_cost of them. Service only.';
REVOKE ALL ON FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer, text, integer, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_record_call(text, text, integer, text, text, text, integer, boolean, uuid, integer, text, integer, integer, integer, integer) TO service_role;

-- ------------------------------------------------------------ 5. the staff's doors
CREATE FUNCTION public.admin_ai_model_prices()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object(
    'rows', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'model', p.model,
               'starts_on', p.starts_on,
               'input_microusd_per_mtok', p.input_microusd_per_mtok,
               'cached_microusd_per_mtok', p.cached_microusd_per_mtok,
               'output_microusd_per_mtok', p.output_microusd_per_mtok,
               'created_at', p.created_at,
               'updated_at', p.updated_at,
               'updated_by', p.updated_by)
             ORDER BY p.starts_on DESC, p.model COLLATE "C")
        FROM public.ai_model_prices p), '[]'::jsonb),
    'unpriced', coalesce((
      SELECT jsonb_agg(m.model ORDER BY m.model COLLATE "C")
        FROM (SELECT DISTINCT c.model FROM public.ai_calls c
               WHERE c.created_at > now() - interval '7 days' AND NOT c.fake
                 AND NOT EXISTS (SELECT 1 FROM public.ai_model_prices p
                                  WHERE p.model = c.model AND p.starts_on <= (now() AT TIME ZONE 'utc')::date)) m),
      '[]'::jsonb));
END
$function$;
COMMENT ON FUNCTION public.admin_ai_model_prices() IS
  'Cursor judges-net: every dated model price, newest first, and unpriced: the models of real calls of the last seven days that have no price in force. services:view.';
REVOKE ALL ON FUNCTION public.admin_ai_model_prices() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_model_prices() TO authenticated, service_role;

CREATE FUNCTION public.admin_set_ai_model_price(
  p_model text, p_starts_on date, p_input integer, p_cached integer, p_output integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_old   public.ai_model_prices%ROWTYPE;
  v_found boolean;
BEGIN
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_model IS NULL OR char_length(p_model) NOT BETWEEN 1 AND 80 THEN
    PERFORM public.door_refuse('badValue', 'model');
  END IF;
  IF p_starts_on IS NULL THEN PERFORM public.door_refuse('badValue', 'startsOn'); END IF;
  IF p_input IS NULL OR p_cached IS NULL OR p_output IS NULL OR p_input < 0 OR p_cached < 0 OR p_output < 0 THEN
    PERFORM public.door_refuse('badValue', 'price');
  END IF;
  SELECT * INTO v_old FROM public.ai_model_prices p WHERE p.model = p_model AND p.starts_on = p_starts_on FOR UPDATE;
  v_found := FOUND;
  INSERT INTO public.ai_model_prices AS p
    (model, starts_on, input_microusd_per_mtok, cached_microusd_per_mtok, output_microusd_per_mtok, updated_by)
  VALUES (p_model, p_starts_on, p_input, p_cached, p_output, auth.uid())
  ON CONFLICT (model, starts_on) DO UPDATE
    SET input_microusd_per_mtok = EXCLUDED.input_microusd_per_mtok,
        cached_microusd_per_mtok = EXCLUDED.cached_microusd_per_mtok,
        output_microusd_per_mtok = EXCLUDED.output_microusd_per_mtok,
        updated_by = EXCLUDED.updated_by;
  PERFORM public.log_audit('ai.model_price', 'ai_model_price', p_model,
    jsonb_build_object('model', p_model, 'starts_on', p_starts_on,
      'new', jsonb_build_object('input', p_input, 'cached', p_cached, 'output', p_output))
      || CASE WHEN v_found THEN jsonb_build_object('old', jsonb_build_object('input', v_old.input_microusd_per_mtok,
                'cached', v_old.cached_microusd_per_mtok, 'output', v_old.output_microusd_per_mtok))
              ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'model', p_model, 'starts_on', p_starts_on);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_ai_model_price', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_set_ai_model_price(text, date, integer, integer, integer) IS
  'Cursor judges-net: enters or changes one dated price of one model, with an audit row (ai.model_price). services:manage.';
REVOKE ALL ON FUNCTION public.admin_set_ai_model_price(text, date, integer, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_ai_model_price(text, date, integer, integer, integer) TO authenticated, service_role;

-- >>> BEGIN POST-CHECK
DO $post$
DECLARE
  v_src text;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.ai_call_cost(text,integer,integer,integer,integer)'::regprocedure)
     IS DISTINCT FROM '5827966e333f40ee3ae8c8544fc9a7c0' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 post: ai_call_cost is not the body this file declares';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p
   WHERE p.oid = 'public.ai_record_spend(text,integer,text,integer,integer,integer,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '813703be591aa54458b6288ac518add4' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 post: ai_record_spend is not the body this file declares';
  END IF;
  -- the spend door differs from the old one by its one cost line and by nothing else
  IF md5(replace(v_src,
       'v_cost := coalesce(public.ai_call_cost(p_model, p_input_tokens, p_cached_tokens, p_output_tokens, p_thought_tokens), p_units::bigint * v.unit_cost_microusd);',
       'v_cost := p_units::bigint * v.unit_cost_microusd;'))
     IS DISTINCT FROM '7e0a3884bbf34b9b0a923132213fcd1d' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 post: ai_record_spend differs from the old body by more than the cost line';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer,text,integer,integer,integer,integer)'::regprocedure)
     IS DISTINCT FROM 'd0e97d674f4156e62fdde785c7293fc1' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 post: ai_record_call is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_ai_model_prices()'::regprocedure) IS DISTINCT FROM '53d08fbbbb3f3247f01d916b9a6bd42a'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = 'public.admin_set_ai_model_price(text,date,integer,integer,integer)'::regprocedure)
        IS DISTINCT FROM 'd26602d25743fdec11b70db3a2bd3a55' THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 post: a price door is not the body this file declares';
  END IF;
  IF (SELECT count(*) FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace
       AND p.proname IN ('ai_record_spend', 'ai_record_call')) <> 2 THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 post: an old signature still stands';
  END IF;
END $post$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF prices
--   (a) headers, volatility and grants; the table closed to the browser.
--   (b) a scratch model: the price in force is read, not the older nor tomorrow's; cached tokens at their own price; rounding
--       up; NULL with no row, a NULL input or a count below 0.
--   (c) the spend door adds the token price when it has one and the unit price when it has none, by two names and by seven;
--       the call door writes the counts and the cost, and NULL for a call without them.
--   (d) a member and a viewer are refused the writer, a session without its second step is refused, each badValue writes
--       nothing; the writer enters and changes a row with its audit rows; the reader answers it and names the unpriced model.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_m      text;
  v_m2     text;
  v_m3     text;
  v_f      text;
  v_p      text;
  v_today  date := (now() AT TIME ZONE 'utc')::date;
  v_u_m    uuid := gen_random_uuid();
  v_u_v    uuid := gen_random_uuid();
  v_u_s    uuid := gen_random_uuid();
  v_r_v    uuid;
  v_r_s    uuid;
  v_fn     text;
  v_msg    text;
  v_state  text;
  v_answer jsonb;
  v_id     uuid;
  v_bad    text[];
  v_row    public.ai_calls%ROWTYPE;
  v_price  public.ai_model_prices%ROWTYPE;
  v_i      integer;
BEGIN
  v_tag := 'e2e-mig-cjn1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_m := 'e2e-mig-cjn-model-' || substr(v_hex, 11, 10);
  v_m2 := v_m || '-unpriced';
  v_m3 := v_m || '-standin';
  v_f := 'e2e-mig-cjnf-' || substr(v_hex, 11, 10);
  v_p := 'e2e-mig-cjnp-' || substr(v_hex, 11, 10);

  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.ai_call_cost(text,integer,integer,integer,integer)',
      'public.ai_record_spend(text,integer,text,integer,integer,integer,integer)',
      'public.ai_record_call(text,text,integer,text,text,text,integer,boolean,uuid,integer,text,integer,integer,integer,integer)'] LOOP
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (a): %''s grants differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.admin_ai_model_prices()',
      'public.admin_set_ai_model_price(text,date,integer,integer,integer)'] LOOP
    IF (SELECT NOT p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile <> 's' FROM pg_proc p WHERE p.oid = 'public.ai_call_cost(text,integer,integer,integer,integer)'::regprocedure)
     OR (SELECT p.provolatile <> 's' FROM pg_proc p WHERE p.oid = 'public.admin_ai_model_prices()'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 proof (a): a volatility differs';
  END IF;
  IF has_table_privilege('anon', 'public.ai_model_prices', 'SELECT')
     OR has_table_privilege('authenticated', 'public.ai_model_prices', 'SELECT')
     OR has_table_privilege('authenticated', 'public.ai_model_prices', 'INSERT')
     OR has_table_privilege('authenticated', 'public.ai_model_prices', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.ai_model_prices', 'DELETE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.ai_model_prices'::regclass) THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 proof (a): ai_model_prices is open to a browser role';
  END IF;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (b)
    INSERT INTO public.ai_model_prices (model, starts_on, input_microusd_per_mtok, cached_microusd_per_mtok, output_microusd_per_mtok)
    VALUES (v_m, v_today - 10, 1000000, 1000000, 1000000),
           (v_m, v_today, 300000, 30000, 2500000),
           (v_m, v_today + 1, 9000000, 9000000, 9000000);
    IF public.ai_call_cost(v_m, 1000, 400, 200, 100) IS DISTINCT FROM 942::bigint THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (b): the price in force gave %', public.ai_call_cost(v_m, 1000, 400, 200, 100);
    END IF;
    IF public.ai_call_cost(v_m, 1, 0, 0, 0) IS DISTINCT FROM 1::bigint
       OR public.ai_call_cost(v_m, 0, 0, 0, 0) IS DISTINCT FROM 0::bigint
       OR public.ai_call_cost(v_m, 100, 500, 0, 0) IS DISTINCT FROM 3::bigint THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (b): rounding up or the cached bound differs';
    END IF;
    IF public.ai_call_cost(v_m2, 1, 0, 0, 0) IS NOT NULL OR public.ai_call_cost(NULL, 1, 0, 0, 0) IS NOT NULL
       OR public.ai_call_cost(v_m, NULL, 0, 0, 0) IS NOT NULL OR public.ai_call_cost(v_m, 1, NULL, 0, 0) IS NOT NULL
       OR public.ai_call_cost(v_m, 1, 0, NULL, 0) IS NOT NULL OR public.ai_call_cost(v_m, 1, 0, 0, NULL) IS NOT NULL
       OR public.ai_call_cost(v_m, -1, 0, 0, 0) IS NOT NULL OR public.ai_call_cost(v_m, 1, -1, 0, 0) IS NOT NULL
       OR public.ai_call_cost(v_m, 1, 0, -1, 0) IS NOT NULL OR public.ai_call_cost(v_m, 1, 0, 0, -1) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (b): a cost stood where it cannot be known';
    END IF;

    -- (c) a scratch feature on a scratch provider (no real feature or provider row is read or written)
    INSERT INTO public.ai_providers (provider) VALUES (v_p);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider) VALUES (v_f, 100, v_p);
    v_answer := public.ai_record_spend(p_feature => v_f, p_units => 7);
    v_answer := public.ai_record_spend(p_feature => v_f, p_units => 1, p_model => v_m, p_input_tokens => 1000,
      p_cached_tokens => 400, p_output_tokens => 200, p_thought_tokens => 100);
    v_answer := public.ai_record_spend(p_feature => v_f, p_units => 2, p_model => v_m2, p_input_tokens => 1000,
      p_cached_tokens => 400, p_output_tokens => 200, p_thought_tokens => 100);
    v_answer := public.ai_record_spend(p_feature => v_f, p_units => 3, p_model => v_m, p_input_tokens => NULL,
      p_cached_tokens => 0, p_output_tokens => 0, p_thought_tokens => 0);
    -- 7 units at 100 (no tokens), 942 by token price, 2 units at 100 (no price), 3 units at 100 (a NULL count)
    IF (SELECT (s.calls, s.units, s.cost_microusd) IS DISTINCT FROM (4, 13::bigint, 2142::bigint)
          FROM public.ai_spend_days s WHERE s.feature = v_f AND s.day = v_today)
       OR (v_answer ->> 'spent_microusd')::bigint <> 2142 THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (c): the day''s spend differs (%)', v_answer;
    END IF;
    v_id := public.ai_record_call(v_f, 'e2e_mig_cjn', 1, v_m, repeat('0', 64), 'ok', 3, false, NULL, 200, NULL, 1000, 400, 200, 100);
    SELECT * INTO v_row FROM public.ai_calls c WHERE c.id = v_id;
    IF (v_row.input_tokens, v_row.cached_tokens, v_row.output_tokens, v_row.thought_tokens, v_row.cost_microusd)
       IS DISTINCT FROM (1000, 400, 200, 100, 942::bigint) THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (c): a call''s counts or cost differ';
    END IF;
    v_id := public.ai_record_call(v_f, 'e2e_mig_cjn', 1, v_m2, repeat('0', 64), 'ok', 3, false);
    SELECT * INTO v_row FROM public.ai_calls c WHERE c.id = v_id;
    IF v_row.input_tokens IS NOT NULL OR v_row.cached_tokens IS NOT NULL OR v_row.output_tokens IS NOT NULL
       OR v_row.thought_tokens IS NOT NULL OR v_row.cost_microusd IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (c): a call without counts holds some';
    END IF;
    v_id := public.ai_record_call(v_f, 'e2e_mig_cjn', 1, v_m3, repeat('0', 64), 'ok', 3, true);

    -- (d) scratch accounts: a member, a viewer, a manager
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_u_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u_v, v_tag || '-v@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-s', v_tag) RETURNING id INTO v_r_s;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'view'), (v_r_s, 'view'), (v_r_s, 'manage')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'services'
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id WHERE o.id IN (v_r_v, v_r_s) AND o.name LIKE 'e2e-mig-%') <> 3 THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): a services permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_v, v_r_v, 'global'), (v_u_s, v_r_s, 'global');
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_u_m, 'staff_config', 1000),
      (v_u_v, 'staff_config', 1000), (v_u_s, 'staff_config', 1000);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_s]) u;

    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_m::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_msg := NULL;
    BEGIN
      PERFORM public.admin_ai_model_prices();
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF strpos(coalesce(v_msg, ''), 'permissionDenied') = 0 THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): a member read the prices (%)', v_msg;
    END IF;
    FOREACH v_i IN ARRAY ARRAY[1, 2] LOOP
      IF v_i = 2 THEN
        PERFORM set_config('request.jwt.claims',
          json_build_object('sub', v_u_v::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_v::text)::text, true);
      END IF;
      IF public.admin_set_ai_model_price(v_m2, v_today, 1, 1, 1) ->> 'message' IS DISTINCT FROM 'permissionDenied' THEN
        RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): caller % was not refused the writer', v_i;
      END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_s::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_state := NULL;
    BEGIN
      PERFORM public.admin_set_ai_model_price(v_m2, v_today, 1, 1, 1);
    EXCEPTION WHEN OTHERS THEN v_state := SQLSTATE;
    END;
    IF v_state IS DISTINCT FROM 'P0009' THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the writer asked no second step (%)', v_state;
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_u_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_s::text)::text, true);
    v_bad := ARRAY[
      public.admin_set_ai_model_price(NULL, v_today, 1, 1, 1) ->> 'message',
      public.admin_set_ai_model_price('', v_today, 1, 1, 1) ->> 'message',
      public.admin_set_ai_model_price(repeat('m', 81), v_today, 1, 1, 1) ->> 'message',
      public.admin_set_ai_model_price(v_m2, NULL, 1, 1, 1) ->> 'message',
      public.admin_set_ai_model_price(v_m2, v_today, -1, 1, 1) ->> 'message',
      public.admin_set_ai_model_price(v_m2, v_today, 1, -1, 1) ->> 'message',
      public.admin_set_ai_model_price(v_m2, v_today, 1, 1, NULL) ->> 'message'];
    IF v_bad IS DISTINCT FROM ARRAY['badValue:model', 'badValue:model', 'badValue:model', 'badValue:startsOn',
         'badValue:price', 'badValue:price', 'badValue:price'] THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the refusals differ: %', v_bad;
    END IF;
    IF EXISTS (SELECT 1 FROM public.ai_model_prices WHERE model IN (v_m2, repeat('m', 81), ''))
       OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'ai.model_price' AND actor_id IN (v_u_m, v_u_v, v_u_s)) THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): a refusal wrote';
    END IF;

    v_answer := public.admin_ai_model_prices();
    IF NOT (v_answer -> 'unpriced') ? v_m2 OR (v_answer -> 'unpriced') ? v_m OR (v_answer -> 'unpriced') ? v_m3 THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the unpriced models differ';
    END IF;
    v_answer := public.admin_set_ai_model_price(v_m2, v_today, 1, 2, 3);
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true, 'model', v_m2, 'starts_on', v_today) THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the writer answered %', v_answer;
    END IF;
    v_answer := public.admin_set_ai_model_price(v_m2, v_today, 4, 5, 6);
    SELECT * INTO v_price FROM public.ai_model_prices p WHERE p.model = v_m2;
    IF (v_price.input_microusd_per_mtok, v_price.cached_microusd_per_mtok, v_price.output_microusd_per_mtok, v_price.updated_by)
       IS DISTINCT FROM (4, 5, 6, v_u_s)
       OR (SELECT count(*) FROM public.ai_model_prices p WHERE p.model = v_m2) <> 1 THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the row was not entered and changed';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'ai.model_price' AND a.entity_id = v_m2 AND a.actor_id = v_u_s) <> 2
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'ai.model_price' AND a.entity_id = v_m2
             AND a.meta -> 'old' = jsonb_build_object('input', 1, 'cached', 2, 'output', 3)
             AND a.meta -> 'new' = jsonb_build_object('input', 4, 'cached', 5, 'output', 6)) <> 1 THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the audit rows differ';
    END IF;
    v_answer := public.admin_ai_model_prices();
    IF (v_answer -> 'unpriced') ? v_m2
       OR (SELECT count(*) FROM jsonb_array_elements(v_answer -> 'rows') e WHERE e ->> 'model' IN (v_m, v_m2)) <> 4
       OR (SELECT e ->> 'starts_on' FROM jsonb_array_elements(v_answer -> 'rows') WITH ORDINALITY t(e, n)
            WHERE e ->> 'model' = v_m ORDER BY n LIMIT 1) IS DISTINCT FROM (v_today + 1)::text
       OR (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_answer -> 'rows' -> 0) k) IS DISTINCT FROM ARRAY[
            'cached_microusd_per_mtok', 'created_at', 'input_microusd_per_mtok', 'model', 'output_microusd_per_mtok',
            'starts_on', 'updated_at', 'updated_by'] THEN
      RAISE EXCEPTION 'cursor-judges-net file 1 proof (d): the reader differs';
    END IF;

    RAISE EXCEPTION 'cursor-judges-net-f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-judges-net-f1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.ai_model_prices WHERE model LIKE 'e2e-mig-cjn-%')
     OR EXISTS (SELECT 1 FROM public.ai_features WHERE feature = v_f) THEN
    RAISE EXCEPTION 'cursor-judges-net file 1 proof: a scratch row is left';
  END IF;
END $proof$;
-- <<< END PROOF prices

INSERT INTO public.migration_marks (version) VALUES ('20261230140000') ON CONFLICT DO NOTHING;
