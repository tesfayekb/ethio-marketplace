-- e2e-areas: feed
-- cursor-s5-a part A-1: rates and units (brief docs/governance/briefs/cursor-s5-a.md contracts 1, 2 and 12; ruling 1
-- decision 5).
--   1. THE RATES, each born closed: fx_rates (the service's daily rates), fx_hand_rates (staff's rate, which wins),
--      fx_applied (the rate baked into stored comparison prices), find_refresh_queue (ads whose comparison price must be
--      computed again). The reference currency is one function, fx_reference().
--   2. fx_rate (hand, else the newest service rate; the reference is 1), fx_day, fx_convert, find_cmp_price (at the
--      APPLIED rate), fx_store (service: the adapter's day; a rate of 0 or less, or a move of more than 30% from the
--      newest stored rate, is refused and named), fx_apply (job fx-apply, hourly: a move of 0.5% or more is applied and
--      the currency's visible ads are queued; a currency whose rate is gone loses its applied row and is queued, so no
--      removed rate is ever compared with).
--   3. THE DOORS: admin_fx_rates (packages:view), admin_fx_hand_set and admin_fx_hand_clear (packages:update), and the
--      public reader fx_table (the currencies a visible ad or an open market uses).
--   4. unit_conversions, seeded with the eleven rows; languages.calendar, 'ethiopic' on the am row.
-- K4: 'USD' stands in fx_reference() alone; the am row's calendar is the brief's; the proof's scratch codes (XZ, XTS,
-- XXA) are the proof's own, recorded here.
-- Chained after the mark 20261222010400; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222010400') THEN
    RAISE EXCEPTION 'cursor-s5-a file 1: the mark 20261222010400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222170000') THEN
    RAISE EXCEPTION 'cursor-s5-a file 1: a mark at or past 20261222170000 is already recorded';
  END IF;
  IF to_regclass('public.fx_rates') IS NOT NULL OR to_regclass('public.fx_hand_rates') IS NOT NULL
     OR to_regclass('public.fx_applied') IS NOT NULL OR to_regclass('public.find_refresh_queue') IS NOT NULL
     OR to_regclass('public.unit_conversions') IS NOT NULL
     OR to_regprocedure('public.fx_rate(character)') IS NOT NULL OR to_regprocedure('public.fx_table()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'fx-apply')
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'fx-apply')
     OR EXISTS (SELECT 1 FROM information_schema.columns c
                 WHERE c.table_schema = 'public' AND c.table_name = 'languages' AND c.column_name = 'calendar') THEN
    RAISE EXCEPTION 'cursor-s5-a file 1: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the tables, born closed
CREATE TABLE public.fx_rates (
  day        date NOT NULL,
  currency   character(3) NOT NULL REFERENCES public.currencies(code) ON DELETE CASCADE,
  per_usd    numeric NOT NULL CONSTRAINT fx_rates_per_usd_check CHECK (per_usd > 0 AND per_usd < 1000000000000),
  read_at    timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (day, currency)
);
CREATE INDEX fx_rates_currency_idx ON public.fx_rates (currency, day DESC);

CREATE TABLE public.fx_hand_rates (
  currency   character(3) PRIMARY KEY REFERENCES public.currencies(code) ON DELETE CASCADE,
  per_usd    numeric NOT NULL CONSTRAINT fx_hand_rates_per_usd_check CHECK (per_usd > 0 AND per_usd < 1000000000000),
  note       text CONSTRAINT fx_hand_rates_note_check CHECK (note IS NULL OR char_length(note) <= 200),
  set_by     uuid REFERENCES public.profiles(user_id) ON DELETE SET NULL,
  set_at     timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX fx_hand_rates_set_by_idx ON public.fx_hand_rates (set_by);

CREATE TABLE public.fx_applied (
  currency   character(3) PRIMARY KEY REFERENCES public.currencies(code) ON DELETE CASCADE,
  per_usd    numeric NOT NULL CONSTRAINT fx_applied_per_usd_check CHECK (per_usd > 0 AND per_usd < 1000000000000),
  applied_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.find_refresh_queue (
  listing_id uuid PRIMARY KEY REFERENCES public.listings(id) ON DELETE CASCADE,
  queued_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX find_refresh_queue_queued_idx ON public.find_refresh_queue (queued_at, listing_id);

CREATE TABLE public.unit_conversions (
  unit         text PRIMARY KEY,
  other_unit   text NOT NULL,
  factor       numeric NOT NULL CONSTRAINT unit_conversions_factor_check CHECK (factor > 0),
  other_system text NOT NULL CONSTRAINT unit_conversions_system_check CHECK (other_system IN ('imperial', 'metric')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.fx_rates IS 'Cursor stage 5 (contract 1): the service''s rate per day and currency, units per one US dollar. Written by fx_store alone.';
COMMENT ON TABLE public.fx_hand_rates IS 'Cursor stage 5 (contract 1): staff''s rate for a currency, which wins over the service''s. Written by admin_fx_hand_set and admin_fx_hand_clear alone.';
COMMENT ON TABLE public.fx_applied IS 'Cursor stage 5 (contract 1): the rate baked into the stored comparison prices. Written by fx_apply alone.';
COMMENT ON TABLE public.find_refresh_queue IS 'Cursor stage 5 (contract 1): ads whose comparison price is computed again by find_refresh_run.';
COMMENT ON TABLE public.unit_conversions IS 'Cursor stage 5 (contract 2): a property''s unit and the other system''s unit with its factor; find_filters carries the row.';

REVOKE ALL ON public.fx_rates FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.fx_hand_rates FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.fx_applied FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.find_refresh_queue FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.unit_conversions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.fx_rates TO service_role;
GRANT ALL ON public.fx_hand_rates TO service_role;
GRANT ALL ON public.fx_applied TO service_role;
GRANT ALL ON public.find_refresh_queue TO service_role;
GRANT ALL ON public.unit_conversions TO service_role;

ALTER TABLE public.fx_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fx_hand_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fx_applied ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.find_refresh_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unit_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY fx_rates_no_select ON public.fx_rates FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY fx_rates_no_insert ON public.fx_rates FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY fx_rates_no_update ON public.fx_rates FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY fx_rates_no_delete ON public.fx_rates FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY fx_hand_rates_no_select ON public.fx_hand_rates FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY fx_hand_rates_no_insert ON public.fx_hand_rates FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY fx_hand_rates_no_update ON public.fx_hand_rates FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY fx_hand_rates_no_delete ON public.fx_hand_rates FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY fx_applied_no_select ON public.fx_applied FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY fx_applied_no_insert ON public.fx_applied FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY fx_applied_no_update ON public.fx_applied FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY fx_applied_no_delete ON public.fx_applied FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY find_refresh_queue_no_select ON public.find_refresh_queue FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY find_refresh_queue_no_insert ON public.find_refresh_queue FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY find_refresh_queue_no_update ON public.find_refresh_queue FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY find_refresh_queue_no_delete ON public.find_refresh_queue FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY unit_conversions_no_select ON public.unit_conversions FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY unit_conversions_no_insert ON public.unit_conversions FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY unit_conversions_no_update ON public.unit_conversions FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY unit_conversions_no_delete ON public.unit_conversions FOR DELETE TO anon, authenticated USING (false);

CREATE TRIGGER fx_rates_updated_at BEFORE UPDATE ON public.fx_rates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER fx_hand_rates_updated_at BEFORE UPDATE ON public.fx_hand_rates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER fx_applied_updated_at BEFORE UPDATE ON public.fx_applied FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER unit_conversions_updated_at BEFORE UPDATE ON public.unit_conversions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. units and the second calendar
INSERT INTO public.unit_conversions (unit, other_unit, factor, other_system) VALUES
  ('km', 'mi', 0.621371, 'imperial'),
  ('m', 'ft', 3.28084, 'imperial'),
  ('cm', 'in', 0.393701, 'imperial'),
  ('mm', 'in', 0.0393701, 'imperial'),
  ('m²', 'ft²', 10.7639, 'imperial'),
  ('m³', 'ft³', 35.3147, 'imperial'),
  ('kg', 'lb', 2.20462, 'imperial'),
  ('g', 'oz', 0.035274, 'imperial'),
  ('L', 'gal', 0.264172, 'imperial'),
  ('mL', 'fl oz', 0.033814, 'imperial'),
  ('km/h', 'mph', 0.621371, 'imperial');

ALTER TABLE public.languages
  ADD COLUMN calendar text CONSTRAINT languages_calendar_check CHECK (calendar IS NULL OR calendar ~ '^[a-z]{3,12}$');
COMMENT ON COLUMN public.languages.calendar IS 'Cursor stage 5 (contract 2): the language''s second calendar, a CLDR calendar name; NULL for none.';
UPDATE public.languages SET calendar = 'ethiopic' WHERE code = 'am';

-- ------------------------------------------------------------ 3. the rates
CREATE FUNCTION public.fx_reference()
RETURNS character(3)
LANGUAGE sql
IMMUTABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the one reference currency the rate tables' per_usd is named for (K4)
  SELECT 'USD'::character(3)
$fn$;

CREATE FUNCTION public.fx_rate(p_currency character)
RETURNS numeric
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the rate in force: the reference is 1; else staff's hand rate; else the newest service rate; NULL when none
  SELECT CASE WHEN p_currency = public.fx_reference() THEN 1::numeric
              ELSE coalesce(
                (SELECT h.per_usd FROM public.fx_hand_rates h WHERE h.currency = p_currency),
                (SELECT r.per_usd FROM public.fx_rates r WHERE r.currency = p_currency ORDER BY r.day DESC LIMIT 1))
         END
$fn$;

CREATE FUNCTION public.fx_day()
RETURNS date
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT max(r.day) FROM public.fx_rates r
$fn$;

CREATE FUNCTION public.fx_convert(p_amount numeric, p_from character, p_to character)
RETURNS numeric
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- NULL when either rate is missing
  SELECT p_amount / public.fx_rate(p_from) * public.fx_rate(p_to)
$fn$;

CREATE FUNCTION public.find_cmp_price(p_mode text, p_amount numeric, p_currency character)
RETURNS numeric
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the price a list sorts and filters by, in the reference currency at the APPLIED rate: free 0, fixed converted,
  -- every other mode none
  SELECT CASE p_mode
           WHEN 'free' THEN 0::numeric
           WHEN 'fixed' THEN
             CASE WHEN p_currency = public.fx_reference() THEN round(p_amount, 4)
                  ELSE (SELECT round(p_amount / a.per_usd, 4) FROM public.fx_applied a WHERE a.currency = p_currency)
             END
         END
$fn$;

CREATE FUNCTION public.fx_store(p_day date, p_rates jsonb)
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
    SELECT r.per_usd INTO v_old FROM public.fx_rates r WHERE r.currency = v_item.code ORDER BY r.day DESC LIMIT 1;
    IF FOUND AND abs(v_rate - v_old) / v_old > c_jump THEN
      v_suspect := v_suspect || v_item.code::text;
      CONTINUE;
    END IF;
    INSERT INTO public.fx_rates (day, currency, per_usd, read_at)
    VALUES (p_day, v_item.code, v_rate, now())
    ON CONFLICT (day, currency) DO UPDATE SET per_usd = EXCLUDED.per_usd, read_at = EXCLUDED.read_at;
    v_stored := v_stored + 1;
  END LOOP;
  RETURN jsonb_build_object('stored', v_stored, 'suspect', to_jsonb(v_suspect));
END
$fn$;

CREATE FUNCTION public.fx_used_currencies()
RETURNS TABLE (code character(3))
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the currencies a visible ad (its one all-categories, everywhere row) or an open market uses
  SELECT c.code
    FROM public.currencies c
   WHERE c.code IN (
           SELECT l.price_currency
             FROM public.feed_index f
             JOIN public.listings l ON l.id = f.listing_id
            WHERE f.category_key = '00000000-0000-0000-0000-000000000000'::uuid
              AND f.place_key = '00000000-0000-0000-0000-000000000000'::uuid)
      OR c.code IN (
           SELECT k.currency_code
             FROM public.markets m
             JOIN public.countries k ON k.code = m.country_code
            WHERE m.status = 'open')
$fn$;

CREATE FUNCTION public.fx_apply(p_only text[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_move     constant numeric := 0.005;
  v_item     record;
  v_moved    text[] := '{}';
  v_queued   integer := 0;
BEGIN
  FOR v_item IN
    SELECT c.code, public.fx_rate(c.code) AS rate, a.per_usd AS applied
      FROM public.currencies c
      LEFT JOIN public.fx_applied a ON a.currency = c.code
     WHERE c.code <> public.fx_reference()
       AND (p_only IS NULL OR c.code::text = ANY (p_only))
     ORDER BY c.code
  LOOP
    IF v_item.rate IS NULL THEN
      -- the rate is gone: nothing may compare with it any more
      CONTINUE WHEN v_item.applied IS NULL;
      DELETE FROM public.fx_applied WHERE currency = v_item.code;
    ELSE
      CONTINUE WHEN v_item.applied IS NOT NULL AND abs(v_item.rate - v_item.applied) / v_item.applied < c_move;
      INSERT INTO public.fx_applied (currency, per_usd, applied_at)
      VALUES (v_item.code, v_item.rate, now())
      ON CONFLICT (currency) DO UPDATE SET per_usd = EXCLUDED.per_usd, applied_at = EXCLUDED.applied_at;
    END IF;
    v_moved := v_moved || v_item.code::text;
  END LOOP;
  IF cardinality(v_moved) > 0 THEN
    -- every ad a visitor may see that is priced in a moved currency; a queued one is queued anew, so the drain that
    -- reads the older entry does not drop this move
    INSERT INTO public.find_refresh_queue (listing_id)
    SELECT l.id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE f.category_key = '00000000-0000-0000-0000-000000000000'::uuid
       AND f.place_key = '00000000-0000-0000-0000-000000000000'::uuid
       AND l.price_currency::text = ANY (v_moved)
    ON CONFLICT (listing_id) DO UPDATE SET queued_at = clock_timestamp();
    GET DIAGNOSTICS v_queued = ROW_COUNT;
  END IF;
  RETURN jsonb_build_object('currencies', to_jsonb(v_moved), 'queued', v_queued);
END
$fn$;

COMMENT ON FUNCTION public.fx_rate(character) IS 'Cursor stage 5 (contract 1): the rate in force, units per one reference unit: the hand rate, else the newest service rate; NULL when none.';
COMMENT ON FUNCTION public.find_cmp_price(text, numeric, character) IS 'Cursor stage 5 (contract 1): a price in the reference currency at the applied rate, 4 places; 0 free; NULL for other modes or without an applied rate.';
COMMENT ON FUNCTION public.fx_store(date, jsonb) IS 'Cursor stage 5 (contract 1): stores a day''s service rates of known currencies; answers {stored, suspect}: a rate of 0 or less, or more than 30% from the newest stored one, is refused and named.';
COMMENT ON FUNCTION public.fx_apply(text[]) IS 'Cursor stage 5 (contract 1), core of job fx-apply: applies every rate that moved 0.5% or more (or is new, or gone) and queues the currency''s visible ads; answers {currencies, queued}. p_only limits the currencies.';

-- ------------------------------------------------------------ 4. the doors and the public reader
CREATE FUNCTION public.admin_fx_rates()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'packages', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object(
    'day', public.fx_day(),
    'currencies', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
               'currency', u.code,
               'service', CASE WHEN s.per_usd IS NOT NULL THEN jsonb_build_object('perUsd', s.per_usd, 'day', s.day) END,
               'hand', CASE WHEN h.per_usd IS NOT NULL
                            THEN jsonb_build_object('perUsd', h.per_usd, 'note', h.note, 'setAt', h.set_at) END,
               'applied', CASE WHEN a.per_usd IS NOT NULL
                               THEN jsonb_build_object('perUsd', a.per_usd, 'appliedAt', a.applied_at) END)
             ORDER BY u.code), '[]'::jsonb)
        FROM public.fx_used_currencies() u
        LEFT JOIN LATERAL (SELECT r.per_usd, r.day FROM public.fx_rates r
                            WHERE r.currency = u.code ORDER BY r.day DESC LIMIT 1) s ON true
        LEFT JOIN public.fx_hand_rates h ON h.currency = u.code
        LEFT JOIN public.fx_applied a ON a.currency = u.code));
END
$door$;

CREATE FUNCTION public.admin_fx_hand_set(p_currency character, p_per_usd numeric, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_old  jsonb;
  v_new  jsonb;
BEGIN
  PERFORM public.door_context('staff', 'packages', 'update', 'staff_config', NULL, 'global');
  IF p_currency IS NULL OR NOT EXISTS (SELECT 1 FROM public.currencies c WHERE c.code = p_currency) THEN
    PERFORM public.door_refuse('unknownCurrency');
  END IF;
  -- the reference is 1 by definition; NaN and Infinity compare above every bound
  IF p_currency = public.fx_reference() OR p_per_usd IS NULL OR p_per_usd <= 0 OR p_per_usd >= 1000000000000
     OR char_length(v_note) > 200 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  SELECT to_jsonb(h) INTO v_old FROM public.fx_hand_rates h WHERE h.currency = p_currency FOR UPDATE;
  INSERT INTO public.fx_hand_rates AS h (currency, per_usd, note, set_by, set_at)
  VALUES (p_currency, p_per_usd, v_note, auth.uid(), now())
  ON CONFLICT (currency) DO UPDATE
     SET per_usd = EXCLUDED.per_usd, note = EXCLUDED.note, set_by = EXCLUDED.set_by, set_at = EXCLUDED.set_at
  RETURNING to_jsonb(h) INTO v_new;
  PERFORM public.log_audit('fx_rate.hand.set', 'fx_rate', p_currency::text, jsonb_build_object('old', v_old, 'new', v_new));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_fx_hand_set', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_fx_hand_clear(p_currency character)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_old jsonb;
BEGIN
  PERFORM public.door_context('staff', 'packages', 'update', 'staff_config', NULL, 'global');
  DELETE FROM public.fx_hand_rates h WHERE h.currency = p_currency RETURNING to_jsonb(h) INTO v_old;
  IF v_old IS NULL THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('fx_rate.hand.clear', 'fx_rate', p_currency::text, jsonb_build_object('old', v_old, 'new', NULL));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_fx_hand_clear', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.fx_table()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  PERFORM public.door_context('public');
  RETURN jsonb_build_object(
    'day', public.fx_day(),
    'rates', (SELECT coalesce(jsonb_object_agg(x.code, x.rate), '{}'::jsonb)
                FROM (SELECT u.code, public.fx_rate(u.code) AS rate FROM public.fx_used_currencies() u) x
               WHERE x.rate IS NOT NULL));
END
$fn$;

COMMENT ON FUNCTION public.admin_fx_rates() IS 'Cursor stage 5 (contract 1): every currency a visible ad or an open market uses, with its service, hand and applied rates. packages:view.';
COMMENT ON FUNCTION public.admin_fx_hand_set(character, numeric, text) IS 'Cursor stage 5 (contract 1): sets a currency''s hand rate (units per reference unit), audited. packages:update, dial staff_config.';
COMMENT ON FUNCTION public.admin_fx_hand_clear(character) IS 'Cursor stage 5 (contract 1): removes a currency''s hand rate, audited. packages:update, dial staff_config.';
COMMENT ON FUNCTION public.fx_table() IS 'Cursor stage 5 (contract 1): {day, rates} for the currencies a visible ad or an open market uses; public.';

-- ------------------------------------------------------------ 5. the job
REVOKE ALL ON FUNCTION public.fx_apply(text[]) FROM PUBLIC, anon, authenticated;
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('fx-apply', 'sql', 'fx_apply', 3600);
DO $cron$ BEGIN PERFORM cron.schedule('fx-apply', '7 * * * *', 'SELECT public.job_run(''fx-apply'')'); END $cron$;

-- ------------------------------------------------------------ 6. the closers (before the proof, which calls the doors)
REVOKE ALL ON FUNCTION public.fx_reference() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fx_rate(character) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fx_day() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fx_convert(numeric, character, character) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.find_cmp_price(text, numeric, character) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fx_store(date, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fx_used_currencies() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_fx_rates() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_fx_hand_set(character, numeric, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_fx_hand_clear(character) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fx_table() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fx_reference() TO service_role;
GRANT EXECUTE ON FUNCTION public.fx_rate(character) TO service_role;
GRANT EXECUTE ON FUNCTION public.fx_day() TO service_role;
GRANT EXECUTE ON FUNCTION public.fx_convert(numeric, character, character) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_cmp_price(text, numeric, character) TO service_role;
GRANT EXECUTE ON FUNCTION public.fx_store(date, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.fx_used_currencies() TO service_role;
GRANT EXECUTE ON FUNCTION public.fx_apply(text[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_fx_rates() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_fx_hand_set(character, numeric, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_fx_hand_clear(character) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fx_table() TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-a-file-1
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS', 'XXA': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_cur2   character(3) := 'XXA';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_perm   uuid;
  v_ad     uuid := gen_random_uuid();
  v_other  uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_ans    jsonb;
  v_two    jsonb;
  v_three  jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_fn     text;
  v_tab    text;
BEGIN
  -- (a) the catalog
  FOREACH v_tab IN ARRAY ARRAY['fx_rates', 'fx_hand_rates', 'fx_applied', 'find_refresh_queue', 'unit_conversions'] LOOP
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = ('public.' || v_tab)::regclass)
       OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = v_tab) <> 4
       OR has_table_privilege('anon', 'public.' || v_tab, 'SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('authenticated', 'public.' || v_tab, 'SELECT,INSERT,UPDATE,DELETE')
       OR NOT has_table_privilege('service_role', 'public.' || v_tab, 'SELECT') THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (a): % is not born closed', v_tab;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.fx_reference()', 'public.fx_rate(character)', 'public.fx_day()',
                              'public.fx_convert(numeric,character,character)', 'public.find_cmp_price(text,numeric,character)',
                              'public.fx_store(date,jsonb)', 'public.fx_used_currencies()', 'public.fx_apply(text[])',
                              'public.admin_fx_rates()', 'public.admin_fx_hand_set(character,numeric,text)',
                              'public.admin_fx_hand_clear(character)', 'public.fx_table()'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn = 'public.fx_table()')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
          IS DISTINCT FROM (v_fn IN ('public.fx_table()', 'public.admin_fx_rates()',
                                     'public.admin_fx_hand_set(character,numeric,text)', 'public.admin_fx_hand_clear(character)'))
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  SELECT s.kind || ':' || s.core || ':' || s.every_seconds::text INTO v_got FROM public.scheduled_jobs s WHERE s.job = 'fx-apply';
  SELECT coalesce(v_got, '-') || ':' || count(*)::text || ':' || coalesce(min(j.schedule), '-') || ':' || coalesce(min(j.command), '-')
    INTO v_got FROM cron.job j WHERE j.jobname = 'fx-apply';
  IF v_got IS DISTINCT FROM 'sql:fx_apply:3600:1:7 * * * *:SELECT public.job_run(''fx-apply'')' THEN
    RAISE EXCEPTION 'cursor-s5-a file 1 proof (a): the job''s registry row and cron line are %', v_got;
  END IF;
  IF (SELECT count(*) FROM public.unit_conversions u WHERE u.other_system = 'imperial'
        AND u.unit IN ('km', 'm', 'cm', 'mm', 'm²', 'm³', 'kg', 'g', 'L', 'mL', 'km/h')) <> 11 THEN
    RAISE EXCEPTION 'cursor-s5-a file 1 proof (a): the eleven unit rows are not there';
  END IF;

  BEGIN
    -- the scratch scene: the owner v_u; three ads in a scratch market, two live (one in XTS, one in the reference
    -- currency) and one draft in XTS
    v_tag := 'e2e-mig-s5a1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_cur2)) THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2), (v_cur2, v_tag || ' two', 2);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-a file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_u, v_staff]) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_u, v_cat, v_city, v_tag || ' xts', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 1000, v_cur),
           (v_other, v_u, v_cat, v_city, v_tag || ' ref', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 10, public.fx_reference()),
           (v_draft, v_u, v_cat, v_city, v_tag || ' draft', 'scratch description', v_code, 'draft', NULL, NULL, NULL, 'fixed', 5, v_cur);
    -- a scratch staff role that holds packages:view and not packages:update
    SELECT p.id INTO STRICT v_perm FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'packages' AND p.action = 'view';
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-viewer', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role, v_perm);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');

    -- (b) the service's day, then a hand rate over it, then removed
    v_ans := public.fx_store(current_date - 1, jsonb_build_object(v_cur, 100, 'zz-not-a-code', 5));
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_two := public.admin_fx_hand_set(v_cur, 160, v_tag);
    v_got := public.fx_rate(v_cur)::text;
    v_three := public.admin_fx_hand_clear(v_cur);
    v_got := v_got || ',' || public.fx_rate(v_cur)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_ans IS DISTINCT FROM '{"stored": 1, "suspect": []}'::jsonb OR (v_two ->> 'ok')::boolean IS NOT TRUE
       OR (v_three ->> 'ok')::boolean IS NOT TRUE OR v_got IS DISTINCT FROM '160,100' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (b): the day %, the hand set % and clear %, the rates %', v_ans, v_two, v_three, v_got;
    END IF;
    -- (c) a move of 31% is refused and named, the newest stored rate stands; 30% is stored; a non-positive one is named
    v_ans := public.fx_store(current_date, jsonb_build_object(v_cur, 131, v_cur2, 0));
    v_got := public.fx_rate(v_cur)::text || ',' || coalesce(public.fx_rate(v_cur2)::text, 'none');
    v_two := public.fx_store(current_date, jsonb_build_object(v_cur, 130));
    v_got := v_got || ',' || public.fx_rate(v_cur)::text || ',' || (public.fx_day() >= current_date)::text;
    IF v_ans IS DISTINCT FROM jsonb_build_object('stored', 0, 'suspect', jsonb_build_array(v_cur, v_cur2))
       OR v_two IS DISTINCT FROM '{"stored": 1, "suspect": []}'::jsonb OR v_got IS DISTINCT FROM '100,none,130,true' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (c): the refused day %, the next %, then %', v_ans, v_two, v_got;
    END IF;
    -- (d) no comparison price without an applied rate; the reference needs none
    v_got := coalesce(public.find_cmp_price('fixed', 1000, v_cur)::text, 'none')
             || ',' || public.find_cmp_price('free', NULL, v_cur)::text
             || ',' || coalesce(public.find_cmp_price('contact', 5, v_cur)::text, 'none')
             || ',' || coalesce(public.find_cmp_price('commission', 5, v_cur)::text, 'none')
             || ',' || public.find_cmp_price('fixed', 10, public.fx_reference())::text;
    IF v_got IS DISTINCT FROM 'none,0,none,none,10.0000' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (d): the comparison prices without an applied rate are %', v_got;
    END IF;
    -- (e) applied at a scratch rate of 160: 1000 compares as 6.2500, and only that currency's visible ad is queued
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_ans := public.admin_fx_hand_set(v_cur, 160, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_two := public.fx_apply(ARRAY[v_cur::text]);
    v_got := public.find_cmp_price('fixed', 1000, v_cur)::text || ',' || (
      SELECT coalesce(string_agg(CASE q.listing_id WHEN v_ad THEN 'xts' WHEN v_other THEN 'ref' WHEN v_draft THEN 'draft' END, '+'), '-')
        FROM public.find_refresh_queue q WHERE q.listing_id IN (v_ad, v_other, v_draft));
    IF v_two IS DISTINCT FROM jsonb_build_object('currencies', jsonb_build_array(v_cur), 'queued', 1) OR v_got IS DISTINCT FROM '6.2500,xts' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (e): the apply %, then %', v_two, v_got;
    END IF;
    -- (f) a move under 0.5% is not applied; 0.625% is
    DELETE FROM public.find_refresh_queue WHERE listing_id IN (v_ad, v_other, v_draft);
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_ans := public.admin_fx_hand_set(v_cur, 160.6, NULL);
    v_two := public.fx_apply(ARRAY[v_cur::text]);
    v_ans := public.admin_fx_hand_set(v_cur, 161, NULL);
    v_three := public.fx_apply(ARRAY[v_cur::text]);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (v_two ->> 'queued') || ',' || (v_three ->> 'queued') || ','
             || (SELECT a.per_usd::text FROM public.fx_applied a WHERE a.currency = v_cur);
    IF v_got IS DISTINCT FROM '0,1,161' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (f): the moves queued and applied %', v_got;
    END IF;
    -- (g) the rate gone: the applied row goes and the ad is queued again
    DELETE FROM public.find_refresh_queue WHERE listing_id IN (v_ad, v_other, v_draft);
    DELETE FROM public.fx_rates WHERE currency = v_cur;
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_ans := public.admin_fx_hand_clear(v_cur);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_two := public.fx_apply(ARRAY[v_cur::text]);
    v_got := coalesce(public.find_cmp_price('fixed', 1000, v_cur)::text, 'none') || ',' || (v_two ->> 'queued');
    IF v_got IS DISTINCT FROM 'none,1' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (g): a removed rate answers %', v_got;
    END IF;
    -- (h) staff with packages:view alone: the hand set is refused and writes nothing; the rates are read
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2',
                       'session_id', v_staff::text)::text, true);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_fx_hand_set(v_cur, 150, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (v_ans ->> 'ok')::boolean IS NOT FALSE OR v_ans #>> '{refusals,0,reason}' IS DISTINCT FROM 'permissionDenied'
       OR EXISTS (SELECT 1 FROM public.fx_hand_rates h WHERE h.currency = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (h): a viewer''s hand set answered %', v_ans;
    END IF;
    -- (i) the reader's refusal form for a caller without packages:view
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u::text, 'role', 'authenticated', 'aal', 'aal2',
                       'session_id', v_u::text)::text, true);
    PERFORM set_config('door.outer', '', true);
    v_state := NULL; v_msg := NULL;
    BEGIN
      v_ans := public.admin_fx_rates();
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF v_state IS DISTINCT FROM 'PGRST' OR position('permissionDenied' IN coalesce(v_msg, '')) = 0 THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (i): a member''s rates read answered % %', v_state, v_msg;
    END IF;
    -- (j) the public table holds the used currencies with a rate; the audit holds the hand writes
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_ans := public.admin_fx_hand_set(v_cur, 120, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_two := public.fx_table();
    v_got := coalesce(v_two #>> ARRAY['rates', v_cur::text], '-') || ',' || coalesce(v_two #>> ARRAY['rates', v_cur2::text], '-')
             || ',' || (SELECT count(*)::text FROM public.audit_log a WHERE a.entity_type = 'fx_rate' AND a.entity_id = v_cur::text
                          AND a.action IN ('fx_rate.hand.set', 'fx_rate.hand.clear'));
    IF v_got IS DISTINCT FROM '120,-,7' THEN
      RAISE EXCEPTION 'cursor-s5-a file 1 proof (j): the table and the audit answered %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-a-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-a-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5a1-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_cur2))
     OR EXISTS (SELECT 1 FROM public.fx_rates WHERE currency IN (v_cur, v_cur2))
     OR EXISTS (SELECT 1 FROM public.feed_index f WHERE f.listing_id IN (v_ad, v_other, v_draft)) THEN
    RAISE EXCEPTION 'cursor-s5-a file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-a-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261222170000') ON CONFLICT DO NOTHING;
