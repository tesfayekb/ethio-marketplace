-- e2e-areas: admin-services
-- Cursor stage 2 scr, file 1 of 5 — THE AI PROVIDERS AND THE GATE (brief docs/governance/briefs/cursor-stage2-scr.md, contracts A1
-- and A2; INC-1628).
--   1. ai_providers: one row per provider of outside AI (google, photoroom; a scratch one is e2e-…): whether it is stopped, whether a
--      probe is open, its stop statuses, the credit staff typed and the settings the review reads. Service-only.
--   2. ai_features gains provider (which provider it calls) and probe (whether its call may try a stopped provider).
--   3. ai_provider_events: the provider's history. Service-only.
--   4. ai_feature_gate is redeclared WHOLE from 20261206150443 (same signature, STABLE, read only) with ONE added rule after the day
--      budget: a feature that would be on answers off with the reason provider while its provider is stopped, unless the provider's
--      probe is open and this feature may probe (or no feature of the provider may).
-- Chained after 20261224180000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224180000') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 1: the mark 20261224180000 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050000') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 1: already applied';
  END IF;
  IF to_regclass('public.ai_providers') IS NOT NULL OR to_regclass('public.ai_provider_events') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.ai_features'::regclass
                   AND a.attname IN ('provider', 'probe') AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.ai_feature_gate(text)'::regprocedure)
     IS DISTINCT FROM 'bc3dd54278ee123bca46a6f4c7f34a74' THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 1: the live ai_feature_gate body is not the one this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the providers
CREATE TABLE public.ai_providers (
  provider                   text        PRIMARY KEY
                                         CONSTRAINT ai_providers_provider_check CHECK (
                                           provider IN ('google', 'photoroom') OR provider ~ '^e2e-[a-z0-9-]{1,40}$'),
  state                      text        NOT NULL DEFAULT 'ok' CONSTRAINT ai_providers_state_check CHECK (state IN ('ok', 'stopped')),
  stopped_at                 timestamptz NULL,
  probe_open                 boolean     NOT NULL DEFAULT false,
  last_ok_at                 timestamptz NULL,
  stop_statuses              integer[]   NOT NULL DEFAULT '{402}',
  balance_cents              integer     NULL CONSTRAINT ai_providers_balance_check CHECK (balance_cents BETWEEN 0 AND 100000000),
  balance_at                 timestamptz NULL,
  balance_day_spent_microusd bigint      NULL CONSTRAINT ai_providers_balance_day_check CHECK (balance_day_spent_microusd >= 0),
  reload_on                  boolean     NOT NULL DEFAULT false,
  reload_below_cents         integer     NULL CONSTRAINT ai_providers_reload_below_check CHECK (reload_below_cents BETWEEN 0 AND 100000000),
  reload_amount_cents        integer     NULL CONSTRAINT ai_providers_reload_amount_check CHECK (reload_amount_cents BETWEEN 0 AND 100000000),
  monthly_limit_cents        integer     NULL CONSTRAINT ai_providers_monthly_limit_check CHECK (monthly_limit_cents BETWEEN 0 AND 100000000),
  monthly_cap_cents          integer     NULL CONSTRAINT ai_providers_monthly_cap_check CHECK (monthly_cap_cents BETWEEN 0 AND 100000000),
  low_days                   smallint    NOT NULL DEFAULT 7 CONSTRAINT ai_providers_low_days_check CHECK (low_days BETWEEN 1 AND 60),
  limit_percent              smallint    NOT NULL DEFAULT 80 CONSTRAINT ai_providers_limit_percent_check CHECK (limit_percent BETWEEN 50 AND 100),
  stale_days                 smallint    NOT NULL DEFAULT 14 CONSTRAINT ai_providers_stale_days_check CHECK (stale_days BETWEEN 1 AND 90),
  created_at                 timestamptz NOT NULL DEFAULT now(),
  updated_at                 timestamptz NOT NULL DEFAULT now(),
  updated_by                 uuid        NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  CONSTRAINT ai_providers_stopped_has_time CHECK (state = 'ok' OR stopped_at IS NOT NULL),
  CONSTRAINT ai_providers_balance_whole CHECK (
    (balance_cents IS NULL) = (balance_at IS NULL) AND (balance_cents IS NULL) = (balance_day_spent_microusd IS NULL))
);
COMMENT ON TABLE public.ai_providers IS
  'Cursor stage 2 scr (INC-1628): a provider of outside AI. state stopped while it refuses for payment (its features pause); probe_open lets one feature try it again; the typed credit balance and the settings the credit review reads. Service-only; written by the ai_calls trigger, the review and the staff doors.';
CREATE INDEX ai_providers_updated_by_idx ON public.ai_providers (updated_by);
CREATE TRIGGER ai_providers_updated_at BEFORE UPDATE ON public.ai_providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.ai_providers FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_providers TO service_role;
ALTER TABLE public.ai_providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_providers_deny_select" ON public.ai_providers FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "ai_providers_deny_insert" ON public.ai_providers FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "ai_providers_deny_update" ON public.ai_providers FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "ai_providers_deny_delete" ON public.ai_providers FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.ai_providers (provider) VALUES ('google'), ('photoroom');

-- ------------------------------------------------------------ 2. which provider a feature calls, and whether it may probe
ALTER TABLE public.ai_features
  ADD COLUMN provider text NOT NULL DEFAULT 'google'
    CONSTRAINT ai_features_provider_fkey REFERENCES public.ai_providers (provider),
  ADD COLUMN probe boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.ai_features.provider IS 'Cursor stage 2 scr: the provider this feature calls; the gate pauses it while that provider is stopped.';
COMMENT ON COLUMN public.ai_features.probe IS
  'Cursor stage 2 scr: while a stopped provider''s probe is open, only a probe feature answers on (all of them where the provider has none).';
CREATE INDEX ai_features_provider_idx ON public.ai_features (provider);
UPDATE public.ai_features SET provider = 'photoroom' WHERE feature = 'background_removal';
UPDATE public.ai_features SET probe = true
 WHERE feature IN ('screening_first', 'screening_second', 'ad_translation', 'name_check', 'desk_assistant', 'age_check');

-- ------------------------------------------------------------ 3. the providers' history
CREATE TABLE public.ai_provider_events (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  provider     text        NOT NULL REFERENCES public.ai_providers (provider) ON DELETE CASCADE,
  kind         text        NOT NULL CONSTRAINT ai_provider_events_kind_check CHECK (
                             kind IN ('stopped', 'back', 'resumed', 'balance', 'topup', 'refill', 'refill_assumed', 'settings')),
  amount_cents integer     NULL CONSTRAINT ai_provider_events_amount_check CHECK (amount_cents BETWEEN 0 AND 100000000),
  at           timestamptz NOT NULL DEFAULT now(),
  actor_id     uuid        NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_provider_events_amount_kind CHECK (
    (kind IN ('balance', 'topup', 'refill', 'refill_assumed')) = (amount_cents IS NOT NULL))
);
COMMENT ON TABLE public.ai_provider_events IS
  'Cursor stage 2 scr: a provider''s history: stopped, back, resumed, a typed balance, a top-up, a refill seen or assumed, a settings change. actor_id is null for the site''s own rows. Service-only; the review deletes rows older than 400 days.';
CREATE INDEX ai_provider_events_provider_at_idx ON public.ai_provider_events (provider, at DESC);
CREATE INDEX ai_provider_events_actor_idx ON public.ai_provider_events (actor_id);
CREATE TRIGGER ai_provider_events_updated_at BEFORE UPDATE ON public.ai_provider_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.ai_provider_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_provider_events TO service_role;
ALTER TABLE public.ai_provider_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_provider_events_deny_select" ON public.ai_provider_events FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "ai_provider_events_deny_insert" ON public.ai_provider_events FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "ai_provider_events_deny_update" ON public.ai_provider_events FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "ai_provider_events_deny_delete" ON public.ai_provider_events FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 4. the gate, whole (one added rule)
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
  -- a stopped provider pauses its features; an open probe lets one that may probe through (all of them where none may)
  IF v_on AND EXISTS (
       SELECT 1 FROM public.ai_providers p
        WHERE p.provider = v.provider AND p.state = 'stopped'
          AND NOT (p.probe_open AND (v.probe OR NOT EXISTS (
                     SELECT 1 FROM public.ai_features f WHERE f.provider = v.provider AND f.probe)))) THEN
    RETURN jsonb_build_object('feature', v.feature, 'on', false, 'off_reason', 'provider');
  END IF;
  RETURN jsonb_build_object('feature', v.feature, 'on', v_on,
                            'off_reason', CASE WHEN v_on THEN NULL ELSE v.off_reason END);
END;
$$;
REVOKE ALL ON FUNCTION public.ai_feature_gate(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_feature_gate(text) TO service_role;

-- ------------------------------------------------------------ 5. PROOFS
-- (a) catalog facts: both tables closed to browser roles, row security on; the gate STABLE SECURITY DEFINER, service only; the seeds.
-- (b) scratch providers and features: a stopped provider pauses its features and no other provider's; an open probe lets only a probe
--     feature through, or all of them where the provider has none; a day budget still answers budget and a staff switch staff.
DO $proof$
DECLARE
  v_hex text := replace(gen_random_uuid()::text, '-', '');
  v_p1  text;
  v_p2  text;
  v_p3  text;
  v_fa  text;
  v_fb  text;
  v_fc  text;
  v_fd  text;
  v_fe  text;
  v_fg  text;
  v_fn  regprocedure := 'public.ai_feature_gate(text)'::regprocedure;
  v_tab text;
BEGIN
  v_p1 := 'e2e-mig-aip1-' || substr(v_hex, 1, 10);
  v_p2 := 'e2e-mig-aip2-' || substr(v_hex, 1, 10);
  v_p3 := 'e2e-mig-aip3-' || substr(v_hex, 1, 10);
  v_fa := 'e2e-mig-aia-' || substr(v_hex, 1, 10);
  v_fb := 'e2e-mig-aib-' || substr(v_hex, 1, 10);
  v_fc := 'e2e-mig-aic-' || substr(v_hex, 1, 10);
  v_fd := 'e2e-mig-aid-' || substr(v_hex, 1, 10);
  v_fe := 'e2e-mig-aie-' || substr(v_hex, 1, 10);
  v_fg := 'e2e-mig-aig-' || substr(v_hex, 1, 10);

  FOREACH v_tab IN ARRAY ARRAY['public.ai_providers', 'public.ai_provider_events'] LOOP
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = v_tab::regclass)
       OR has_table_privilege('anon', v_tab, 'SELECT') OR has_table_privilege('authenticated', v_tab, 'SELECT')
       OR has_table_privilege('anon', v_tab, 'INSERT') OR has_table_privilege('authenticated', v_tab, 'INSERT')
       OR has_table_privilege('authenticated', v_tab, 'UPDATE') OR has_table_privilege('authenticated', v_tab, 'DELETE')
       OR NOT has_table_privilege('service_role', v_tab, 'SELECT') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (a): %''s row security or grants differ', v_tab;
    END IF;
  END LOOP;
  IF (SELECT NOT p.prosecdef OR p.provolatile <> 's' OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn)
     OR has_function_privilege('anon', v_fn, 'EXECUTE') OR has_function_privilege('authenticated', v_fn, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (a): the gate''s header or grants differ';
  END IF;
  IF (SELECT count(*) FROM public.ai_providers WHERE provider IN ('google', 'photoroom') AND stop_statuses = ARRAY[402]) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (a): the providers'' seeds differ';
  END IF;

  BEGIN
    INSERT INTO public.ai_providers (provider) VALUES (v_p1), (v_p2), (v_p3);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider, probe) VALUES
      (v_fa, 100, v_p1, true), (v_fb, 100, v_p1, false), (v_fc, 100, v_p2, false), (v_fd, 100, v_p3, true);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider, probe, daily_budget_cents) VALUES (v_fe, 100, v_p1, true, 0);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider, probe, enabled, off_reason, off_at)
    VALUES (v_fg, 100, v_p1, true, false, 'staff', now());

    IF public.ai_feature_gate(v_fa) ->> 'on' <> 'true' OR public.ai_feature_gate(v_fb) ->> 'on' <> 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (b): a working provider''s features are off';
    END IF;

    UPDATE public.ai_providers SET state = 'stopped', stopped_at = now() WHERE provider IN (v_p1, v_p2);
    IF public.ai_feature_gate(v_fa) IS DISTINCT FROM jsonb_build_object('feature', v_fa, 'on', false, 'off_reason', 'provider')
       OR public.ai_feature_gate(v_fb) ->> 'off_reason' IS DISTINCT FROM 'provider'
       OR public.ai_feature_gate(v_fc) ->> 'off_reason' IS DISTINCT FROM 'provider' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (b): a stopped provider''s feature does not answer off provider';
    END IF;
    IF public.ai_feature_gate(v_fd) ->> 'on' <> 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (b): another provider''s feature changed';
    END IF;
    IF public.ai_feature_gate(v_fe) ->> 'off_reason' IS DISTINCT FROM 'budget'
       OR public.ai_feature_gate(v_fg) ->> 'off_reason' IS DISTINCT FROM 'staff' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (b): the day budget or the staff switch is not answered first';
    END IF;

    UPDATE public.ai_providers SET probe_open = true WHERE provider IN (v_p1, v_p2);
    IF public.ai_feature_gate(v_fa) ->> 'on' <> 'true' OR public.ai_feature_gate(v_fb) ->> 'off_reason' IS DISTINCT FROM 'provider' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (b): an open probe does not let only the probe feature through';
    END IF;
    IF public.ai_feature_gate(v_fc) ->> 'on' <> 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 1 proof (b): a provider with no probe feature keeps it off under an open probe';
    END IF;
    RAISE EXCEPTION 'cursor-stage2-scr-f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage2-scr-f1-proof-ok' THEN RAISE; END IF;
  END;
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261225050000') ON CONFLICT DO NOTHING;
