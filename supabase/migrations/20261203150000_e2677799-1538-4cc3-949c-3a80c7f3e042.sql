-- Cursor stage 2, pull request A, part 1, file 1 of 5 — THE SCREENING PIPELINE'S TABLES, BORN CLOSED (brief
-- docs/governance/briefs/cursor-stage2-a1.md, Part A; docs/governance/stage2-spec.md §The database).
--   1. screening_kinds (new): one row per kind of thing the pipeline judges — listing (built), message (not built).
--   2. screening_jobs (new): one OPEN job per item (a unique partial index), its stage, tries, lease and heartbeat.
--   3. screening_verdicts (exists, empty): gains its columns; listing_id, tier and verdict lose NOT NULL; APPEND-ONLY for every session —
--      a trigger refuses every UPDATE and every DELETE that does not arrive through the ad's cascade; TRUNCATE is refused.
--   4. screening_policy (new): the codes, severe | rule | fixable; seeded with the five severe codes; a change that leaves no active severe code,
--      or retires provider_block or moves it off severe, is refused (DEC-455).
--   5. screening_dials (new): each dial with its value and its hard limits as constraints and a trigger; the reader screening_dial(text, text).
--      Seeded: auto_decide.listing (a switch, 0), tries.max (3, limits 1 to 5), first.pass_mark.new and second.pass_mark (0, limits 0 and 0,
--      UNSEALED: until a super admin seals them nothing passes on a risk number). No other number is seeded.
--   6. screening_appeals, screening_readings, listing_translations (new, DEC-149): born closed, no row yet.
--   7. the resource screening (no permission row: each is born with its door, DEC-538).
-- Every new table is born closed (four deny policies, every privilege revoked from PUBLIC, anon and authenticated). Additive: no column is
-- dropped. Chained after the mark 20261202010000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261202010000') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: the mark 20261202010000 must be applied first';
  END IF;
  IF current_setting('server_version_num')::integer < 150000 THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: NULLS NOT DISTINCT needs Postgres 15 or later';
  END IF;
  IF to_regclass('public.screening_kinds') IS NOT NULL OR to_regclass('public.screening_jobs') IS NOT NULL
     OR to_regclass('public.screening_policy') IS NOT NULL OR to_regclass('public.screening_dials') IS NOT NULL
     OR to_regclass('public.screening_appeals') IS NOT NULL OR to_regclass('public.screening_readings') IS NOT NULL
     OR to_regclass('public.listing_translations') IS NOT NULL
     OR to_regprocedure('public.screening_dial(text,text)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.resources WHERE name = 'screening') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: the screening tables already exist';
  END IF;
  IF to_regprocedure('public.market_row_check()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: the market row check (cursor bundle C2b) must exist';
  END IF;
  IF to_regclass('public.screening_verdicts') IS NULL
     OR EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_verdicts'::regclass AND a.attname = 'item_kind' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: screening_verdicts is missing or already extended';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_verdicts) THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: screening_verdicts holds rows; the new NOT NULL columns have no value for them';
  END IF;
  IF to_regprocedure('public.door_refuse(text,text)') IS NULL OR to_regprocedure('public.update_updated_at_column()') IS NULL
     OR to_regclass('public.markets') IS NULL OR to_regclass('public.languages') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1: door_refuse, update_updated_at_column, markets and languages must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the trigger functions (born closed)
-- A TRUNCATE is refused on the tables whose rows are law.
CREATE FUNCTION public.screening_refuse_truncate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  RAISE EXCEPTION 'truncateRefused:%', TG_TABLE_NAME;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_refuse_truncate() FROM PUBLIC, anon, authenticated;

-- A verdict is final: no UPDATE for any session; a DELETE only when the ad it names is already gone (the key's cascade).
CREATE FUNCTION public.screening_verdicts_final()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF TG_OP = 'DELETE' AND OLD.listing_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.id = OLD.listing_id) THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'verdictIsFinal';
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_verdicts_final() FROM PUBLIC, anon, authenticated;

-- The policy list keeps an active severe code for every market, and provider_block stays a severe code of every market (DEC-455).
CREATE FUNCTION public.screening_policy_floor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF TG_LEVEL = 'ROW' THEN
    IF OLD.code = 'provider_block'
       AND (TG_OP = 'DELETE' OR NEW.code IS DISTINCT FROM OLD.code OR NEW.kind IS DISTINCT FROM 'severe'
            OR NOT NEW.active OR NEW.country_code IS NOT NULL) THEN
      RAISE EXCEPTION 'providerBlockIsSevere';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.kind = 'severe' AND p.active AND p.country_code IS NULL) THEN
    RAISE EXCEPTION 'severeCodeRequired';
  END IF;
  RETURN NULL;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_policy_floor() FROM PUBLIC, anon, authenticated;

-- The dials stay inside their hard limits: the key and the switch never change; a sealed row's limits never move; the site's row is never
-- deleted; a market's limits stay inside the site's; an unsealed row's limits are set once, in the change that seals it.
CREATE FUNCTION public.screening_dials_limits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
DECLARE
  v_site record;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.country_code IS NULL THEN RAISE EXCEPTION 'siteDialIsFixed'; END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    IF NEW.dial IS DISTINCT FROM OLD.dial OR NEW.country_code IS DISTINCT FROM OLD.country_code
       OR NEW.is_switch IS DISTINCT FROM OLD.is_switch THEN
      RAISE EXCEPTION 'dialKeyIsFixed';
    END IF;
    IF OLD.sealed AND NOT NEW.sealed THEN RAISE EXCEPTION 'sealIsOneWay'; END IF;
    IF (NEW.floor IS DISTINCT FROM OLD.floor OR NEW.ceiling IS DISTINCT FROM OLD.ceiling)
       AND NOT (NOT OLD.sealed AND NEW.sealed) THEN
      RAISE EXCEPTION 'limitsAreSealed';
    END IF;
  END IF;
  IF NEW.country_code IS NOT NULL THEN
    SELECT * INTO v_site FROM public.screening_dials s WHERE s.dial = NEW.dial AND s.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'siteDialRequired'; END IF;
    IF NEW.is_switch IS DISTINCT FROM v_site.is_switch OR NEW.floor < v_site.floor OR NEW.ceiling > v_site.ceiling THEN
      RAISE EXCEPTION 'marketLimitsOutsideSite';
    END IF;
  ELSIF TG_OP = 'UPDATE' AND (NEW.floor IS DISTINCT FROM OLD.floor OR NEW.ceiling IS DISTINCT FROM OLD.ceiling) THEN
    IF EXISTS (SELECT 1 FROM public.screening_dials m
                WHERE m.dial = NEW.dial AND m.country_code IS NOT NULL AND (m.floor < NEW.floor OR m.ceiling > NEW.ceiling)) THEN
      RAISE EXCEPTION 'marketLimitsOutsideSite';
    END IF;
  END IF;
  RETURN NEW;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_dials_limits() FROM PUBLIC, anon, authenticated;

-- The shape of a verdict's codes: a list of at most twenty objects holding exactly a code, the box it concerns and at most 120 characters
-- of evidence. Whether a code is on the policy list is judged by the door that records it, not by a constraint.
CREATE FUNCTION public.screening_codes_ok(p_codes jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT CASE
    WHEN jsonb_typeof(p_codes) IS DISTINCT FROM 'array' THEN false
    WHEN jsonb_array_length(p_codes) > 20 THEN false
    ELSE NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_codes) e(v)
       WHERE jsonb_typeof(e.v) IS DISTINCT FROM 'object'
          OR e.v - 'code' - 'box' - 'evidence' <> '{}'::jsonb
          OR jsonb_typeof(e.v -> 'code') IS DISTINCT FROM 'string'
          OR jsonb_typeof(e.v -> 'box') IS DISTINCT FROM 'string'
          OR jsonb_typeof(e.v -> 'evidence') IS DISTINCT FROM 'string'
          OR (e.v ->> 'code') !~ '^[a-z][a-z0-9_]{1,40}$'
          OR (e.v ->> 'box') !~ '^[a-z][a-z0-9_.]{0,39}$'
          OR char_length(e.v ->> 'evidence') > 120)
  END
$function$;
REVOKE ALL ON FUNCTION public.screening_codes_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_codes_ok(jsonb) TO service_role;

-- ------------------------------------------------------------ 2. screening_kinds
CREATE TABLE public.screening_kinds (
  kind       text PRIMARY KEY CHECK (kind ~ '^[a-z][a-z_]{1,30}$'),
  built      boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.screening_kinds IS
  'Cursor stage 2 A1: the kinds of thing the screening pipeline judges; a new surface is one row. built says a kind has its material and its door.';
INSERT INTO public.screening_kinds (kind, built) VALUES ('listing', true), ('message', false);
CREATE TRIGGER screening_kinds_updated_at BEFORE UPDATE ON public.screening_kinds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_kinds FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_kinds TO service_role;
ALTER TABLE public.screening_kinds ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_kinds_deny_select ON public.screening_kinds FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_kinds_deny_insert ON public.screening_kinds FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_kinds_deny_update ON public.screening_kinds FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_kinds_deny_delete ON public.screening_kinds FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 3. screening_verdicts, extended (append-only)
ALTER TABLE public.screening_verdicts
  ALTER COLUMN listing_id DROP NOT NULL,
  ALTER COLUMN tier DROP NOT NULL,
  ALTER COLUMN verdict DROP NOT NULL;
ALTER TABLE public.screening_verdicts
  ADD COLUMN item_kind     text NOT NULL DEFAULT 'listing' REFERENCES public.screening_kinds (kind),
  ADD COLUMN item_id       uuid NOT NULL,
  ADD COLUMN job_id        uuid NULL,
  ADD COLUMN pass          text NOT NULL CHECK (pass IN ('rules', 'first', 'second', 'appeal', 'person')),
  ADD COLUMN fingerprint   text NOT NULL CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  ADD COLUMN risk          numeric(4, 3) NULL CHECK (risk IS NULL OR (risk >= 0 AND risk <= 1)),
  ADD COLUMN codes         jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (public.screening_codes_ok(codes)),
  ADD COLUMN language      text NULL CHECK (language IS NULL OR language ~ '^[a-z]{2,8}$'),
  ADD COLUMN fit           jsonb NULL CHECK (fit IS NULL OR jsonb_typeof(fit) = 'object'),
  ADD COLUMN blocked       boolean NOT NULL DEFAULT false,
  ADD COLUMN decision      text NULL CHECK (decision IS NULL OR decision IN ('pass', 'reduce', 'refuse', 'hold')),
  ADD COLUMN rules_version text NOT NULL CHECK (char_length(rules_version) BETWEEN 1 AND 60),
  ADD CONSTRAINT screening_verdicts_item_check
    CHECK ((item_kind = 'listing') = (listing_id IS NOT NULL) AND (listing_id IS NULL OR listing_id = item_id));
CREATE INDEX screening_verdicts_item_idx ON public.screening_verdicts (item_kind, item_id, fingerprint, created_at);
CREATE INDEX screening_verdicts_job_idx ON public.screening_verdicts (job_id, fingerprint);
CREATE TRIGGER screening_verdicts_final BEFORE UPDATE OR DELETE ON public.screening_verdicts
  FOR EACH ROW EXECUTE FUNCTION public.screening_verdicts_final();
CREATE TRIGGER screening_verdicts_no_truncate BEFORE TRUNCATE ON public.screening_verdicts
  FOR EACH STATEMENT EXECUTE FUNCTION public.screening_refuse_truncate();

-- ------------------------------------------------------------ 4. screening_policy
CREATE TABLE public.screening_policy (
  code         text PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]{1,40}$'),
  kind         text NOT NULL CHECK (kind IN ('severe', 'rule', 'fixable')),
  country_code char(2) NULL REFERENCES public.markets (country_code) ON DELETE RESTRICT,
  active       boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.screening_policy IS
  'Cursor stage 2 A1: the policy codes. The wording a seller reads lives in Translations. A code with a country applies only there; NULL is every market.';
INSERT INTO public.screening_policy (code, kind) VALUES
  ('child_safety', 'severe'), ('trafficking', 'severe'), ('violence_terror', 'severe'),
  ('intimate_no_consent', 'severe'), ('provider_block', 'severe');
CREATE INDEX screening_policy_country_idx ON public.screening_policy (country_code);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.screening_policy
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER screening_policy_floor_row BEFORE UPDATE OR DELETE ON public.screening_policy
  FOR EACH ROW EXECUTE FUNCTION public.screening_policy_floor();
CREATE TRIGGER screening_policy_floor_stmt AFTER UPDATE OR DELETE ON public.screening_policy
  FOR EACH STATEMENT EXECUTE FUNCTION public.screening_policy_floor();
CREATE TRIGGER screening_policy_no_truncate BEFORE TRUNCATE ON public.screening_policy
  FOR EACH STATEMENT EXECUTE FUNCTION public.screening_refuse_truncate();
CREATE TRIGGER screening_policy_updated_at BEFORE UPDATE ON public.screening_policy
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_policy FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_policy TO service_role;
ALTER TABLE public.screening_policy ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_policy_deny_select ON public.screening_policy FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_policy_deny_insert ON public.screening_policy FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_policy_deny_update ON public.screening_policy FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_policy_deny_delete ON public.screening_policy FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 5. screening_dials and its reader
CREATE TABLE public.screening_dials (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dial         text NOT NULL CHECK (dial ~ '^[a-z][a-z0-9_.]{1,60}$'),
  country_code char(2) NULL REFERENCES public.markets (country_code) ON DELETE RESTRICT,
  value        numeric NOT NULL,
  floor        numeric NOT NULL,
  ceiling      numeric NOT NULL,
  is_switch    boolean NOT NULL DEFAULT false,
  sealed       boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_dials_key UNIQUE NULLS NOT DISTINCT (dial, country_code),
  CONSTRAINT screening_dials_limits_check CHECK (floor <= ceiling),
  CONSTRAINT screening_dials_value_check CHECK (value >= floor AND value <= ceiling),
  CONSTRAINT screening_dials_switch_check CHECK (NOT is_switch OR (value IN (0, 1) AND floor >= 0 AND ceiling <= 1))
);
COMMENT ON TABLE public.screening_dials IS
  'Cursor stage 2 A1: every screening dial, the site''s row (country NULL) and a market''s own; the limits are constraints and a trigger. Read only through screening_dial().';
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('auto_decide.listing', NULL, 0, 0, 1, true, true),
  ('tries.max', NULL, 3, 1, 5, false, true),
  ('first.pass_mark.new', NULL, 0, 0, 0, false, false),
  ('second.pass_mark', NULL, 0, 0, 0, false, false);
CREATE INDEX screening_dials_country_idx ON public.screening_dials (country_code);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.screening_dials
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER screening_dials_limits BEFORE INSERT OR UPDATE OR DELETE ON public.screening_dials
  FOR EACH ROW EXECUTE FUNCTION public.screening_dials_limits();
CREATE TRIGGER screening_dials_no_truncate BEFORE TRUNCATE ON public.screening_dials
  FOR EACH STATEMENT EXECUTE FUNCTION public.screening_refuse_truncate();
CREATE TRIGGER screening_dials_updated_at BEFORE UPDATE ON public.screening_dials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_dials FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_dials TO service_role;
ALTER TABLE public.screening_dials ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_dials_deny_select ON public.screening_dials FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_dials_deny_insert ON public.screening_dials FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_dials_deny_update ON public.screening_dials FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_dials_deny_delete ON public.screening_dials FOR DELETE TO anon, authenticated USING (false);

CREATE FUNCTION public.screening_dial(p_dial text, p_country text DEFAULT NULL)
RETURNS numeric
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_value numeric;
BEGIN
  SELECT d.value INTO v_value FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code = p_country;
  IF FOUND THEN RETURN v_value; END IF;
  SELECT d.value INTO v_value FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code IS NULL;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownDial', p_dial);
  END IF;
  RETURN v_value;
END
$function$;
COMMENT ON FUNCTION public.screening_dial(text, text) IS
  'Cursor stage 2 A1: the market''s row of a dial when one exists, else the site''s; a dial with no row refuses unknownDial, never a default. Service role only.';
REVOKE ALL ON FUNCTION public.screening_dial(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_dial(text, text) TO service_role;

-- ------------------------------------------------------------ 6. screening_jobs
CREATE TABLE public.screening_jobs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_kind    text NOT NULL DEFAULT 'listing' REFERENCES public.screening_kinds (kind),
  item_id      uuid NOT NULL,
  listing_id   uuid NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  state        text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'claimed', 'done', 'failed')),
  stage        text NOT NULL DEFAULT 'rules' CHECK (stage IN ('rules', 'first', 'second', 'apply')),
  fingerprint  text NULL CHECK (fingerprint IS NULL OR fingerprint ~ '^[0-9a-f]{64}$'),
  forced_second boolean NOT NULL DEFAULT false,
  tries        smallint NOT NULL DEFAULT 0 CHECK (tries >= 0),
  outcome      text NULL CHECK (outcome IN ('applied', 'shadow', 'stale', 'superseded', 'failed')),
  last_failure text NULL CHECK (last_failure IN ('reserved', 'featureOff', 'budget', 'unavailable', 'timeout', 'providerError', 'unusableAnswer')),
  run_after    timestamptz NOT NULL DEFAULT now(),
  claimed_at   timestamptz NULL,
  lease_until  timestamptz NULL,
  heartbeat_at timestamptz NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_jobs_item_check
    CHECK ((item_kind = 'listing') = (listing_id IS NOT NULL) AND (listing_id IS NULL OR listing_id = item_id)),
  CONSTRAINT screening_jobs_lease_check CHECK ((state = 'claimed') = (lease_until IS NOT NULL)),
  CONSTRAINT screening_jobs_outcome_law CHECK ((state IN ('done', 'failed')) = (outcome IS NOT NULL))
);
COMMENT ON TABLE public.screening_jobs IS
  'Cursor stage 2 A1: one OPEN job per item (queued or claimed); the fingerprint is stamped when the judge reads the item. Written only by the screening doors.';
CREATE UNIQUE INDEX screening_jobs_one_open ON public.screening_jobs (item_kind, item_id) WHERE state IN ('queued', 'claimed');
CREATE INDEX screening_jobs_item_idx ON public.screening_jobs (item_kind, item_id);
CREATE INDEX screening_jobs_listing_idx ON public.screening_jobs (listing_id);
CREATE INDEX screening_jobs_due_idx ON public.screening_jobs (run_after) WHERE state = 'queued';
CREATE INDEX screening_jobs_lease_idx ON public.screening_jobs (lease_until) WHERE state = 'claimed';
CREATE TRIGGER screening_jobs_updated_at BEFORE UPDATE ON public.screening_jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_jobs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_jobs TO service_role;
ALTER TABLE public.screening_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_jobs_deny_select ON public.screening_jobs FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_jobs_deny_insert ON public.screening_jobs FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_jobs_deny_update ON public.screening_jobs FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_jobs_deny_delete ON public.screening_jobs FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 7. screening_appeals
CREATE TABLE public.screening_appeals (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_kind         text NOT NULL DEFAULT 'listing' REFERENCES public.screening_kinds (kind),
  item_id           uuid NOT NULL,
  listing_id        uuid NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  verdict_id        uuid NOT NULL REFERENCES public.screening_verdicts (id) ON DELETE CASCADE,
  appellant_id      uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  home_country_code char(2) NOT NULL REFERENCES public.markets (country_code) ON DELETE RESTRICT,
  sentence          text NOT NULL CHECK (char_length(sentence) BETWEEN 1 AND 500),
  level             smallint NOT NULL CHECK (level IN (1, 2)),
  state             text NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'upheld', 'overturned')),
  answer_verdict_id uuid NULL REFERENCES public.screening_verdicts (id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_appeals_item_check
    CHECK ((item_kind = 'listing') = (listing_id IS NOT NULL) AND (listing_id IS NULL OR listing_id = item_id)),
  CONSTRAINT screening_appeals_once UNIQUE (verdict_id, level)
);
COMMENT ON TABLE public.screening_appeals IS
  'Cursor stage 2 A1: one appeal per refusal and level (1 read by the second AI, 2 by a person). Born closed; its seller door is Part 4.';
CREATE INDEX screening_appeals_item_idx ON public.screening_appeals (item_kind, item_id);
CREATE INDEX screening_appeals_listing_idx ON public.screening_appeals (listing_id);
CREATE INDEX screening_appeals_verdict_idx ON public.screening_appeals (verdict_id);
CREATE INDEX screening_appeals_appellant_idx ON public.screening_appeals (appellant_id);
CREATE INDEX screening_appeals_country_idx ON public.screening_appeals (home_country_code);
CREATE INDEX screening_appeals_answer_idx ON public.screening_appeals (answer_verdict_id);
CREATE TRIGGER screening_appeals_updated_at BEFORE UPDATE ON public.screening_appeals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_appeals FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_appeals TO service_role;
ALTER TABLE public.screening_appeals ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_appeals_deny_select ON public.screening_appeals FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_appeals_deny_insert ON public.screening_appeals FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_appeals_deny_update ON public.screening_appeals FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_appeals_deny_delete ON public.screening_appeals FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 8. screening_readings (the list read afterwards, DEC-450)
CREATE TABLE public.screening_readings (
  verdict_id uuid PRIMARY KEY REFERENCES public.screening_verdicts (id) ON DELETE CASCADE,
  reason     text NOT NULL CHECK (reason IN ('refusal', 'disagreement', 'sample')),
  mark       text NULL CHECK (mark IN ('right', 'wrong')),
  marked_by  uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  marked_at  timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_readings_mark_law CHECK ((mark IS NULL) = (marked_at IS NULL) AND (marked_by IS NULL OR mark IS NOT NULL))
);
COMMENT ON TABLE public.screening_readings IS
  'Cursor stage 2 A1: the list a person reads afterwards (DEC-450): a verdict, why it is on the list, and the person''s mark. Born closed; its staff doors are Part 4.';
CREATE INDEX screening_readings_marked_by_idx ON public.screening_readings (marked_by);
CREATE TRIGGER screening_readings_updated_at BEFORE UPDATE ON public.screening_readings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_readings FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_readings TO service_role;
ALTER TABLE public.screening_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_readings_deny_select ON public.screening_readings FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_readings_deny_insert ON public.screening_readings FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_readings_deny_update ON public.screening_readings FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_readings_deny_delete ON public.screening_readings FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 9. listing_translations (DEC-149)
CREATE TABLE public.listing_translations (
  listing_id  uuid NOT NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  language    text NOT NULL REFERENCES public.languages (code),
  fingerprint text NOT NULL CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  title       text NOT NULL,
  description text NOT NULL,
  answers     jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(answers) = 'object'),
  checked     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (listing_id, language)
);
COMMENT ON TABLE public.listing_translations IS
  'Cursor stage 2 A1 (DEC-149): an ad''s text in another site language, with the fingerprint it was made from. Born closed; written by the judge, read by a public reader of the judge''s part.';
CREATE INDEX listing_translations_language_idx ON public.listing_translations (language);
CREATE TRIGGER listing_translations_updated_at BEFORE UPDATE ON public.listing_translations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.listing_translations FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.listing_translations TO service_role;
ALTER TABLE public.listing_translations ENABLE ROW LEVEL SECURITY;
CREATE POLICY listing_translations_deny_select ON public.listing_translations FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY listing_translations_deny_insert ON public.listing_translations FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY listing_translations_deny_update ON public.listing_translations FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY listing_translations_deny_delete ON public.listing_translations FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 10. the resource (no permission row: each is born with its door, DEC-538)
INSERT INTO public.resources (name, display_name, description)
VALUES ('screening', 'Screening', 'What a person enters is judged before it is seen: the dials, the policy list, the list read afterwards')
ON CONFLICT (name) DO NOTHING;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the new tables: columns exist, no browser role holds a privilege, row-level security is on, four deny policies, the service role holds
--       its grant; the functions are the service role's alone.
--   (b) the seeds: the five severe codes, the four dial rows exactly as declared, the two kinds.
--   (c) the verdict table: a verdict is written, a bad shape / risk / pass / item is refused; an UPDATE and a DELETE are refused and the row
--       stays; a TRUNCATE is refused; deleting the ad takes its verdicts with it (the cascade).
--   (d) the policy list: provider_block cannot be retired, moved off severe, deleted or given a country; no severe code can be switched off.
--   (e) the dials: every constraint and trigger refusal on scratch dials, each leaving the row as it was; the reader's order and its refusal.
--   (f) the jobs: one open job per item, the lease law, the outcome law.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_a       uuid := gen_random_uuid();
  v_listing uuid := gen_random_uuid();
  v_msg_id  uuid := gen_random_uuid();
  v_job     uuid := gen_random_uuid();
  v_v1      uuid;
  v_region  uuid;
  v_city    uuid;
  v_anc     uuid;
  v_cat     uuid;
  v_cur     character(3) := 'XTS';
  v_dial    text;
  v_dial2   text;
  v_fp      text := encode(sha256(convert_to(v_hex, 'UTF8')), 'hex');
  v_t       text;
  v_n       bigint;
  v_got     text;
  v_want    text;
  v_sql     text;
  v_msg     text;
BEGIN
  -- (a) closed tables
  FOR v_t IN SELECT unnest(ARRAY['screening_kinds', 'screening_jobs', 'screening_policy', 'screening_dials', 'screening_appeals',
                                 'screening_readings', 'listing_translations'])
  LOOP
    IF has_table_privilege('anon', format('public.%I', v_t), 'SELECT') OR has_table_privilege('authenticated', format('public.%I', v_t), 'SELECT')
       OR has_table_privilege('anon', format('public.%I', v_t), 'INSERT') OR has_table_privilege('authenticated', format('public.%I', v_t), 'INSERT')
       OR has_table_privilege('anon', format('public.%I', v_t), 'UPDATE') OR has_table_privilege('authenticated', format('public.%I', v_t), 'UPDATE')
       OR has_table_privilege('anon', format('public.%I', v_t), 'DELETE') OR has_table_privilege('authenticated', format('public.%I', v_t), 'DELETE')
       OR NOT has_table_privilege('service_role', format('public.%I', v_t), 'INSERT')
       OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = format('public.%I', v_t)::regclass)
       OR (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = v_t) <> 4
       OR EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = v_t AND permissive <> 'PERMISSIVE') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (a): % is not born closed with its four deny policies', v_t;
    END IF;
  END LOOP;
  IF has_table_privilege('anon', 'public.screening_verdicts', 'SELECT') OR has_table_privilege('authenticated', 'public.screening_verdicts', 'INSERT') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (a): screening_verdicts is open to a browser role';
  END IF;
  FOR v_t IN SELECT unnest(ARRAY['public.screening_dial(text,text)', 'public.screening_codes_ok(jsonb)'])
  LOOP
    IF has_function_privilege('anon', v_t::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_t::regprocedure, 'EXECUTE')
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_t::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('service_role', v_t::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (a): % is not the service role''s alone', v_t;
    END IF;
  END LOOP;

  -- (b) the seeds
  IF (SELECT string_agg(code || ':' || kind || ':' || active || ':' || coalesce(country_code, '-'), ',' ORDER BY code) FROM public.screening_policy)
       IS DISTINCT FROM 'child_safety:severe:true:-,intimate_no_consent:severe:true:-,provider_block:severe:true:-,trafficking:severe:true:-,violence_terror:severe:true:-'
     OR (SELECT string_agg(dial || ':' || value || ':' || floor || ':' || ceiling || ':' || is_switch || ':' || sealed, ',' ORDER BY dial)
           FROM public.screening_dials WHERE country_code IS NULL)
       IS DISTINCT FROM 'auto_decide.listing:0:0:1:true:true,first.pass_mark.new:0:0:0:false:false,second.pass_mark:0:0:0:false:false,tries.max:3:1:5:false:true'
     OR (SELECT count(*) FROM public.screening_dials) <> 4
     OR (SELECT string_agg(kind || ':' || built, ',' ORDER BY kind) FROM public.screening_kinds) IS DISTINCT FROM 'listing:true,message:false' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (b): a seed is not as this file declares it';
  END IF;

  v_tag := 'e2e-mig-s2a1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_dial := 'e2e.mig.' || substr(v_hex, 1, 12);
  v_dial2 := 'e2e.mig.' || substr(v_hex, 13, 12);
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_listing, v_a, v_cat, v_city, v_tag || ' draft', 'scratch description of the draft', v_code, 'draft', 'fixed', 100, v_cur);

    -- (c) the verdict table
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, codes, language, blocked, decision, rules_version)
    VALUES ('listing', v_listing, v_listing, 'first', v_fp, 0.250,
            '[{"code":"child_safety","box":"title","evidence":"scratch"}]'::jsonb, 'en', false, NULL, 'e2e-rules')
    RETURNING id INTO v_v1;
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, rules_version)
    VALUES ('message', v_msg_id, 'rules', v_fp, 'e2e-rules');
    FOR v_sql, v_want IN VALUES
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version) VALUES (%L, %L, %L, %L, %L)', v_listing, v_listing, 'other', v_fp, 'v'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version) VALUES (%L, %L, %L, %L, %L)', v_listing, v_listing, 'first', 'not-hex', 'v'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, risk) VALUES (%L, %L, %L, %L, %L, 1.5)', v_listing, v_listing, 'first', v_fp, 'v'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, risk) VALUES (%L, %L, %L, %L, %L, -0.5)', v_listing, v_listing, 'first', v_fp, 'v'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, decision) VALUES (%L, %L, %L, %L, %L, %L)', v_listing, v_listing, 'first', v_fp, 'v', 'maybe'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, codes) VALUES (%L, %L, %L, %L, %L, %L)', v_listing, v_listing, 'first', v_fp, 'v', '[{"code":"child_safety","box":"title","evidence":"x","more":1}]'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, codes) VALUES (%L, %L, %L, %L, %L, %L)', v_listing, v_listing, 'first', v_fp, 'v', '[{"code":"Bad Code","box":"title","evidence":"x"}]'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, codes) VALUES (%L, %L, %L, %L, %L, %L)', v_listing, v_listing, 'first', v_fp, 'v', jsonb_build_array(jsonb_build_object('code', 'child_safety', 'box', 'title', 'evidence', repeat('x', 121)))::text), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, listing_id, pass, fingerprint, rules_version, codes) VALUES (%L, %L, %L, %L, %L, %L)', v_listing, v_listing, 'first', v_fp, 'v', '{"code":"child_safety"}'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_id, pass, fingerprint, rules_version) VALUES (%L, %L, %L, %L)', v_listing, 'first', v_fp, 'v'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, rules_version) VALUES (%L, %L, %L, %L, %L, %L)', 'message', v_msg_id, v_listing, 'first', v_fp, 'v'), '23514:%'),
      (format('INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, rules_version) VALUES (%L, %L, %L, %L, %L)', 'nothing', v_msg_id, 'first', v_fp, 'v'), '23503:%'),
      (format('UPDATE public.screening_verdicts SET decision = %L WHERE id = %L', 'pass', v_v1), 'P0001:verdictIsFinal'),
      (format('UPDATE public.screening_verdicts SET risk = 0.1 WHERE item_id = %L', v_listing), 'P0001:verdictIsFinal'),
      (format('DELETE FROM public.screening_verdicts WHERE id = %L', v_v1), 'P0001:verdictIsFinal'),
      (format('DELETE FROM public.screening_verdicts WHERE item_id = %L', v_msg_id), 'P0001:verdictIsFinal'),
      ('TRUNCATE public.screening_verdicts', '0A000:%'),
      ('TRUNCATE public.screening_verdicts CASCADE', 'P0001:truncateRefused:screening_verdicts')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (c): % answered % (wanted %)', left(v_sql, 80), v_got, v_want;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.screening_verdicts WHERE item_id IN (v_listing, v_msg_id)) <> 2
       OR (SELECT decision FROM public.screening_verdicts WHERE id = v_v1) IS NOT NULL
       OR (SELECT risk FROM public.screening_verdicts WHERE id = v_v1) <> 0.250 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (c): a refused change reached a verdict';
    END IF;
    -- a reading and an appeal ride the verdict and leave with the ad
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_v1, 'disagreement');
    INSERT INTO public.screening_appeals (item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    VALUES (v_listing, v_listing, v_v1, v_a, v_code, 'scratch sentence', 1);
    INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description)
    SELECT v_listing, public.language_code('base'), v_fp, 't', 'd';
    FOR v_sql, v_want IN VALUES
      (format('INSERT INTO public.screening_appeals (item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level) VALUES (%L, %L, %L, %L, %L, %L, 1)', v_listing, v_listing, v_v1, v_a, v_code, 'again'), '23505:%'),
      (format('INSERT INTO public.screening_appeals (item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level) VALUES (%L, %L, %L, %L, %L, %L, 3)', v_listing, v_listing, v_v1, v_a, v_code, 'x'), '23514:%'),
      (format('INSERT INTO public.screening_appeals (item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level) VALUES (%L, %L, %L, %L, %L, %L, 2)', v_listing, v_listing, v_v1, v_a, v_code, repeat('x', 501)), '23514:%'),
      (format('INSERT INTO public.screening_readings (verdict_id, reason) VALUES (%L, %L)', v_v1, 'sample'), '23505:%'),
      (format('UPDATE public.screening_readings SET mark = %L WHERE verdict_id = %L', 'right', v_v1), '23514:%')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (c): % answered % (wanted %)', left(v_sql, 80), v_got, v_want;
      END IF;
    END LOOP;
    DELETE FROM public.listings WHERE id = v_listing;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts WHERE id = v_v1)
       OR EXISTS (SELECT 1 FROM public.screening_readings WHERE verdict_id = v_v1)
       OR EXISTS (SELECT 1 FROM public.screening_appeals WHERE verdict_id = v_v1)
       OR EXISTS (SELECT 1 FROM public.listing_translations WHERE listing_id = v_listing)
       OR (SELECT count(*) FROM public.screening_verdicts WHERE item_id = v_msg_id) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (c): deleting the ad did not take exactly its own verdicts, reading, appeal and translation';
    END IF;

    -- (d) the policy list
    FOR v_sql, v_want IN VALUES
      ('UPDATE public.screening_policy SET kind = ''rule'' WHERE code = ''provider_block''', 'P0001:providerBlockIsSevere'),
      ('UPDATE public.screening_policy SET active = false WHERE code = ''provider_block''', 'P0001:providerBlockIsSevere'),
      ('UPDATE public.screening_policy SET code = ''provider_x'' WHERE code = ''provider_block''', 'P0001:providerBlockIsSevere'),
      (format('UPDATE public.screening_policy SET country_code = %L WHERE code = ''provider_block''', v_code), 'P0001:providerBlockIsSevere'),
      ('DELETE FROM public.screening_policy WHERE code = ''provider_block''', 'P0001:providerBlockIsSevere'),
      ('UPDATE public.screening_policy SET active = false WHERE kind = ''severe''', 'P0001:providerBlockIsSevere'),
      ('DELETE FROM public.screening_policy WHERE code IS NOT NULL', 'P0001:providerBlockIsSevere'),
      ('TRUNCATE public.screening_policy', 'P0001:truncateRefused:screening_policy'),
      ('INSERT INTO public.screening_policy (code, kind) VALUES (''Bad Code'', ''rule'')', '23514:%'),
      ('INSERT INTO public.screening_policy (code, kind) VALUES (''e2e_mig_x'', ''other'')', '23514:%'),
      ('INSERT INTO public.screening_policy (code, kind, country_code) VALUES (''e2e_mig_y'', ''rule'', ''QQ'')', 'P0D01:badValue:country'),
      ('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES (''second.pass_mark'', ''QQ'', 0, 0, 0)', 'P0D01:badValue:country')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (d): % answered % (wanted %)', left(v_sql, 80), v_got, v_want;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.screening_policy WHERE kind = 'severe' AND active AND country_code IS NULL) <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (d): a refused change reached the policy list';
    END IF;
    -- a rule code of a market comes and goes; a severe code besides provider_block may be switched off while another stays
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES ('e2e_mig_rule', 'rule', v_code);
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_rule';
    DELETE FROM public.screening_policy WHERE code = 'e2e_mig_rule';
    UPDATE public.screening_policy SET active = false WHERE code = 'trafficking';
    IF (SELECT count(*) FROM public.screening_policy WHERE kind = 'severe' AND active) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (d): a severe code other than provider_block did not switch off';
    END IF;

    -- (e) the dials, on scratch rows
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES (v_dial, NULL, 5, 1, 9, false, true), (v_dial2, NULL, 1, 0, 1, true, true);
    FOR v_sql, v_want IN VALUES
      (format('INSERT INTO public.screening_dials (dial, value, floor, ceiling) VALUES (%L, 2, 3, 1)', v_dial || 'a'), '23514:%'),
      (format('INSERT INTO public.screening_dials (dial, value, floor, ceiling) VALUES (%L, 10, 1, 9)', v_dial || 'b'), '23514:%'),
      (format('INSERT INTO public.screening_dials (dial, value, floor, ceiling, is_switch) VALUES (%L, 2, 0, 2, true)', v_dial || 'c'), '23514:%'),
      (format('INSERT INTO public.screening_dials (dial, value, floor, ceiling, is_switch) VALUES (%L, 1, -1, 1, true)', v_dial || 'd'), '23514:%'),
      (format('INSERT INTO public.screening_dials (dial, value, floor, ceiling) VALUES (%L, 5, 1, 9)', v_dial), '23505:%'),
      (format('INSERT INTO public.screening_dials (dial, value, floor, ceiling) VALUES (%L, 5, 1, 9)', 'Bad Dial'), '23514:%'),
      (format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES (%L, %L, 5, 1, 9)', v_dial || 'e', v_code), 'P0001:siteDialRequired'),
      (format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES (%L, %L, 5, 0, 9)', v_dial, v_code), 'P0001:marketLimitsOutsideSite'),
      (format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES (%L, %L, 5, 1, 10)', v_dial, v_code), 'P0001:marketLimitsOutsideSite'),
      (format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch) VALUES (%L, %L, 1, 0, 1, false)', v_dial2, v_code), 'P0001:marketLimitsOutsideSite'),
      (format('UPDATE public.screening_dials SET dial = %L WHERE dial = %L', v_dial || 'f', v_dial), 'P0001:dialKeyIsFixed'),
      (format('UPDATE public.screening_dials SET country_code = %L WHERE dial = %L', v_code, v_dial), 'P0001:dialKeyIsFixed'),
      (format('UPDATE public.screening_dials SET is_switch = true WHERE dial = %L', v_dial), 'P0001:dialKeyIsFixed'),
      (format('UPDATE public.screening_dials SET ceiling = 20 WHERE dial = %L', v_dial), 'P0001:limitsAreSealed'),
      (format('UPDATE public.screening_dials SET floor = 0 WHERE dial = %L', v_dial), 'P0001:limitsAreSealed'),
      (format('UPDATE public.screening_dials SET value = 10 WHERE dial = %L', v_dial), '23514:%'),
      (format('UPDATE public.screening_dials SET sealed = false WHERE dial = %L', v_dial), 'P0001:sealIsOneWay'),
      (format('DELETE FROM public.screening_dials WHERE dial = %L', v_dial), 'P0001:siteDialIsFixed'),
      ('DELETE FROM public.screening_dials WHERE country_code IS NULL AND dial IS NOT NULL', 'P0001:siteDialIsFixed'),
      ('TRUNCATE public.screening_dials', 'P0001:truncateRefused:screening_dials')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): % answered % (wanted %)', left(v_sql, 100), v_got, v_want;
      END IF;
    END LOOP;
    IF (SELECT string_agg(value || ':' || floor || ':' || ceiling || ':' || sealed, ',') FROM public.screening_dials WHERE dial = v_dial) IS DISTINCT FROM '5:1:9:true'
       OR (SELECT string_agg(value || ':' || floor || ':' || ceiling || ':' || sealed, ',') FROM public.screening_dials WHERE dial = v_dial2) IS DISTINCT FROM '1:0:1:true'
       OR (SELECT count(*) FROM public.screening_dials WHERE dial LIKE 'e2e.mig.%') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): a refused change reached a dial';
    END IF;
    -- the reader: the market's row beats the site's; the site's answers when a market has none; a dial with no row refuses
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES (v_dial, v_code, 7, 2, 8);
    IF public.screening_dial(v_dial, v_code) <> 7 OR public.screening_dial(v_dial) <> 5 OR public.screening_dial(v_dial, NULL) <> 5
       OR public.screening_dial(v_dial2, v_code) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): the reader did not answer the market''s row, then the site''s';
    END IF;
    BEGIN
      PERFORM public.screening_dial(v_dial || 'zz');
      v_got := 'accepted';
    EXCEPTION WHEN OTHERS THEN
      v_got := SQLSTATE || ':' || SQLERRM;
    END;
    IF v_got NOT LIKE 'P0D01:unknownDial:e2e.mig.%' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): a dial with no row answered %', v_got;
    END IF;
    -- the site's limits may not leave a market's; a market's value moves inside its limits
    BEGIN
      UPDATE public.screening_dials SET floor = 1, ceiling = 8 WHERE dial = v_dial AND country_code IS NULL;
      v_got := 'accepted';
    EXCEPTION WHEN OTHERS THEN
      v_got := SQLSTATE || ':' || SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'P0001:limitsAreSealed' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): a sealed site row moved its limits (%)', v_got;
    END IF;
    UPDATE public.screening_dials SET value = 8 WHERE dial = v_dial AND country_code = v_code;
    IF public.screening_dial(v_dial, v_code) <> 8 THEN RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): a market value did not move'; END IF;
    DELETE FROM public.screening_dials WHERE dial = v_dial AND country_code = v_code;
    -- an unsealed row: limits are set once, in the change that seals it
    INSERT INTO public.screening_dials (dial, value, floor, ceiling, sealed) VALUES (v_dial || 'u', 0, 0, 0, false);
    UPDATE public.screening_dials SET value = 0.5, floor = 0, ceiling = 0.9, sealed = true WHERE dial = v_dial || 'u';
    IF (SELECT string_agg(value || ':' || floor || ':' || ceiling || ':' || sealed, ',') FROM public.screening_dials WHERE dial = v_dial || 'u')
         IS DISTINCT FROM '0.5:0:0.9:true' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): the sealing change did not set the limits';
    END IF;
    BEGIN
      UPDATE public.screening_dials SET ceiling = 1 WHERE dial = v_dial || 'u';
      v_got := 'accepted';
    EXCEPTION WHEN OTHERS THEN
      v_got := SQLSTATE || ':' || SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'P0001:limitsAreSealed' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): a sealed row moved its limits again (%)', v_got;
    END IF;
    -- a market row inside the site's, then the site's limits narrowed past it, are refused where the site row is unsealed
    INSERT INTO public.screening_dials (dial, value, floor, ceiling, sealed) VALUES (v_dial || 'v', 0.2, 0, 1, false);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES (v_dial || 'v', v_code, 0.9, 0, 1);
    BEGIN
      UPDATE public.screening_dials SET floor = 0, ceiling = 0.5, sealed = true WHERE dial = v_dial || 'v' AND country_code IS NULL;
      v_got := 'accepted';
    EXCEPTION WHEN OTHERS THEN
      v_got := SQLSTATE || ':' || SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'P0001:marketLimitsOutsideSite' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (e): the site''s limits narrowed past a market row (%)', v_got;
    END IF;

    -- (f) the jobs
    INSERT INTO public.screening_jobs (id, item_kind, item_id) VALUES (v_job, 'message', v_msg_id);
    FOR v_sql, v_want IN VALUES
      (format('INSERT INTO public.screening_jobs (item_kind, item_id) VALUES (%L, %L)', 'message', v_msg_id), '23505:%'),
      (format('INSERT INTO public.screening_jobs (item_kind, item_id, listing_id) VALUES (%L, %L, %L)', 'message', gen_random_uuid(), v_msg_id), '23514:%'),
      (format('INSERT INTO public.screening_jobs (item_kind, item_id) VALUES (%L, %L)', 'listing', gen_random_uuid()), '23514:%'),
      (format('UPDATE public.screening_jobs SET state = %L WHERE id = %L', 'claimed', v_job), '23514:%'),
      (format('UPDATE public.screening_jobs SET state = %L WHERE id = %L', 'done', v_job), '23514:%'),
      (format('UPDATE public.screening_jobs SET stage = %L WHERE id = %L', 'third', v_job), '23514:%'),
      (format('UPDATE public.screening_jobs SET last_failure = %L WHERE id = %L', 'because', v_job), '23514:%')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (f): % answered % (wanted %)', left(v_sql, 90), v_got, v_want;
      END IF;
    END LOOP;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'shadow' WHERE id = v_job;
    INSERT INTO public.screening_jobs (item_kind, item_id) VALUES ('message', v_msg_id);
    IF (SELECT count(*) FROM public.screening_jobs WHERE item_id = v_msg_id) <> 2
       OR (SELECT count(*) FROM public.screening_jobs WHERE item_id = v_msg_id AND state IN ('queued', 'claimed')) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof (f): a closed job did not make room for the next open one';
    END IF;

    RAISE EXCEPTION 'stage2-a1-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE dial LIKE 'e2e.mig.%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_verdicts WHERE rules_version = 'e2e-rules')
     OR (SELECT count(*) FROM public.screening_policy WHERE kind = 'severe' AND active) <> 5 THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 1 proof: the rollback left a scratch row or a changed seed';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203170000') ON CONFLICT DO NOTHING;
