-- e2e-areas: admin-countries, admin-services, admin-packages, admin-roles, admin-legal, admin-categories, admin-imports, posting

-- Cursor bundle C2b, Parts A and B, file 4 of 5 — ONE MARKET REGISTRY EVERY PER-MARKET ROW NAMES (DEC-252; brief docs/governance/briefs/cursor-bundle-c2b.md
-- STEP 2 (4)).
--   1. public.markets (new, service-only, born closed, four deny policies): a row per market — status (planned | open | paused), data_region and
--      storage_partition (a lower-case word of 2 to 32 characters; the column defaults name the one partition the storage adapter names today, so no function body
--      writes it), legal_entity, default_language (a language), time_zone, opened_at, changed_by, created_at, updated_at with its trigger. Seeded
--      from the data: one row for each country whose is_active is true, status open, the other fields NULL.
--   2. market_partition(text) (new, service role only): the market's storage_partition, or badValue:country for a country that is not a market.
--   3. admin_markets() (new staff reader, countries:view, global): one element per market row and per active country without one — the row's fields
--      and checks, an array of {key, ok} for market, open, currency, language, timeZone, legalEntity, marketSettings, places and legal. No count of
--      people, no personal data.
--   4. admin_set_market(text, jsonb) (new staff door, countries:update, second factor, staff_config dial, scope match on the country): creates the
--      row for an active country or changes status, legal_entity, default_language and time_zone (null clears the last three); an unknown key, a
--      value of the wrong shape, a language that is not enabled for the public or a time zone not in pg_timezone_names refuses badValue:<key>;
--      planned to open sets opened_at; no change writes nothing; a change audits market.set with old and new. Its refusal codes are
--      badCountryCode, unknownCountry and badValue, which the countries family already answers.
--   5. market_row_check() (new trigger function) on market_settings, package_prices, level_overrides, category_country_exclusions,
--      country_root_order, legal_documents (NULL is the global document) and user_roles.scope_country (NULL is global): BEFORE INSERT OR UPDATE OF
--      the column, a non-NULL country that is not a market refuses badValue:country before the row is written. No writer is redeclared: each
--      writer's shell answers the refusal, and door_refused counts the caller's dial once for it, as for every code outside its gate list.
--   6. The six existing foreign keys to countries(code) on those columns are replaced by one to markets(country_code) ON DELETE RESTRICT, under
--      the same names; user_roles.scope_country gains the same key; each new key column has its index.
-- The seven tables' rows today name a country only where it is a seeded market or NULL: this file refuses to run, naming the table, if one does
-- not. protected_names.country_code (a name's country of origin) stays a reference to countries.

DO $pre$
DECLARE
  v_t   text;
  v_c   text;
  v_n   bigint;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129180200') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4: the mark 20261129180200 (cursor-bundle-c2b, file 3) must be applied first';
  END IF;
  IF to_regclass('public.markets') IS NOT NULL OR to_regprocedure('public.market_partition(text)') IS NOT NULL
     OR to_regprocedure('public.admin_markets()') IS NOT NULL OR to_regprocedure('public.admin_set_market(text,jsonb)') IS NOT NULL
     OR to_regprocedure('public.market_row_check()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4: the market registry already exists';
  END IF;
  IF to_regprocedure('public.is_country_code(text)') IS NULL OR to_regprocedure('public.language_code(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4: is_country_code and language_code must exist (file 3)';
  END IF;
  -- every country the seven columns name today must be one this file seeds as a market (an active country)
  FOR v_t, v_c IN VALUES
    ('market_settings', 'country_code'),
    ('package_prices', 'country_code'),
    ('level_overrides', 'country_code'),
    ('category_country_exclusions', 'country_code'),
    ('country_root_order', 'country_code'),
    ('legal_documents', 'country_code'),
    ('user_roles', 'scope_country')
  LOOP
    EXECUTE format('SELECT count(*) FROM public.%I x WHERE x.%I IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = x.%I AND c.is_active)',
                   v_t, v_c, v_c) INTO v_n;
    IF v_n <> 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4: % rows of %.% name a country that is not active, so not a market; resolve them first', v_n, v_t, v_c;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. markets
CREATE TABLE public.markets (
  country_code      char(2) PRIMARY KEY REFERENCES public.countries (code) ON DELETE CASCADE,
  status            text NOT NULL CHECK (status IN ('planned', 'open', 'paused')),
  data_region       text NOT NULL DEFAULT 'default' CHECK (data_region ~ '^[a-z][a-z0-9-]{1,31}$'),
  storage_partition text NOT NULL DEFAULT 'default' CHECK (storage_partition ~ '^[a-z][a-z0-9-]{1,31}$'),
  legal_entity      text NULL CHECK (legal_entity IS NULL OR (legal_entity = btrim(legal_entity) AND char_length(legal_entity) BETWEEN 2 AND 120)),
  default_language  text NULL REFERENCES public.languages (code),
  time_zone         text NULL,
  opened_at         timestamptz NULL,
  changed_by        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.markets IS
  'Cursor bundle C2b, Part A: one row per market — everything that differs by market, read from one place (DEC-252). Service-only: staff read it through admin_markets() and change it through admin_set_market(); data_region and storage_partition change only by migration (they move data). A per-market row names a market through market_row_check().';
CREATE TRIGGER markets_updated_at BEFORE UPDATE ON public.markets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX IF NOT EXISTS markets_default_language_idx ON public.markets (default_language);
CREATE INDEX IF NOT EXISTS markets_changed_by_idx ON public.markets (changed_by);
REVOKE ALL ON public.markets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.markets TO service_role;
ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
CREATE POLICY markets_deny_select ON public.markets FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY markets_deny_insert ON public.markets FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY markets_deny_update ON public.markets FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY markets_deny_delete ON public.markets FOR DELETE TO anon, authenticated USING (false);

-- the seed: every active country is a market that is open, on the partition the storage adapter names today (the column defaults)
INSERT INTO public.markets (country_code, status)
SELECT c.code, 'open' FROM public.countries c WHERE c.is_active;
DO $seed$
BEGIN
  IF (SELECT count(*) FROM public.markets) <> (SELECT count(*) FROM public.countries WHERE is_active)
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.is_active AND NOT EXISTS (
          SELECT 1 FROM public.markets m WHERE m.country_code = c.code AND m.status = 'open' AND m.opened_at IS NULL
             AND m.legal_entity IS NULL AND m.default_language IS NULL AND m.time_zone IS NULL AND m.changed_by IS NULL)) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4: the seed is not one open market for each active country';
  END IF;
END $seed$;

-- ------------------------------------------------------------ 2. market_partition (service role only)
CREATE FUNCTION public.market_partition(p_country text)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $reader$
DECLARE
  v_partition text;
BEGIN
  SELECT m.storage_partition INTO v_partition FROM public.markets m WHERE m.country_code = p_country;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'country'); END IF;
  RETURN v_partition;
END
$reader$;
COMMENT ON FUNCTION public.market_partition(text) IS
  'Cursor bundle C2b, Part A: the market''s storage_partition, or the typed refusal badValue:country for a country that is not a market. Service role only; spends no dial. The storage adapter reads it through a server reader (version-cached).';
REVOKE ALL ON FUNCTION public.market_partition(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_partition(text) TO service_role;

-- ------------------------------------------------------------ 3. admin_markets (staff reader)
CREATE FUNCTION public.admin_markets()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'countries', 'view', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
             'country_code', c.code,
             'name_en', c.name_en,
             'is_active', c.is_active,
             'status', m.status,
             'data_region', m.data_region,
             'storage_partition', m.storage_partition,
             'legal_entity', m.legal_entity,
             'default_language', m.default_language,
             'time_zone', m.time_zone,
             'opened_at', m.opened_at,
             'updated_at', m.updated_at,
             'checks', jsonb_build_array(
               jsonb_build_object('key', 'market', 'ok', m.country_code IS NOT NULL),
               jsonb_build_object('key', 'open', 'ok', coalesce(m.status = 'open', false)),
               jsonb_build_object('key', 'currency', 'ok', c.currency_code IS NOT NULL),
               jsonb_build_object('key', 'language', 'ok', m.default_language IS NOT NULL),
               jsonb_build_object('key', 'timeZone', 'ok', m.time_zone IS NOT NULL),
               jsonb_build_object('key', 'legalEntity', 'ok', m.legal_entity IS NOT NULL),
               jsonb_build_object('key', 'marketSettings', 'ok', EXISTS (
                 SELECT 1 FROM public.market_settings s WHERE s.country_code = c.code OR s.country_code IS NULL)),
               jsonb_build_object('key', 'places', 'ok', EXISTS (
                 SELECT 1 FROM public.locations l WHERE l.country_code = c.code AND l.parent_id IS NOT NULL)),
               jsonb_build_object('key', 'legal', 'ok', (
                 SELECT count(DISTINCT d.kind) = 3
                   FROM public.legal_documents d
                   JOIN public.legal_versions v ON v.document_id = d.id AND v.status = 'published'
                  WHERE d.kind IN ('terms', 'privacy', 'publishing') AND (d.country_code = c.code OR d.country_code IS NULL)))))
             ORDER BY c.code)
      FROM public.countries c
      LEFT JOIN public.markets m ON m.country_code = c.code
     WHERE m.country_code IS NOT NULL OR c.is_active),
    '[]'::jsonb);
END
$door$;
COMMENT ON FUNCTION public.admin_markets() IS
  'Cursor bundle C2b, Part A: staff read of the market registry — one element per market row and per active country without one, in country order: the row''s fields and checks [{key, ok}] for market, open, currency, language, timeZone, legalEntity, marketSettings, places, legal. Configuration only: no count of people, no personal data, no actor.';
REVOKE ALL ON FUNCTION public.admin_markets() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_markets() TO authenticated, service_role;

-- ------------------------------------------------------------ 4. admin_set_market (staff door)
CREATE FUNCTION public.admin_set_market(p_country text, p_changes jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_scope  char(2);
  v_code   char(2);
  v_key    text;
  v_old    public.markets%ROWTYPE;
  v_exists boolean;
  v_status text;
  v_entity text;
  v_lang   text;
  v_tz     text;
  v_opened timestamptz;
BEGIN
  -- The door's authority, its second factor and its dial (staff_config), in one gate before its first read: a scoped grant
  -- passes for its own country only.
  SELECT c.code INTO v_scope FROM public.countries c WHERE c.code = upper(coalesce(p_country, ''));
  PERFORM public.door_context('staff', 'countries', 'update', 'staff_config', v_scope, 'match');

  IF NOT public.is_country_code(upper(coalesce(p_country, ''))) THEN PERFORM public.door_refuse('badCountryCode'); END IF;
  v_code := upper(coalesce(p_country, ''));
  IF v_scope IS NULL THEN PERFORM public.door_refuse('unknownCountry'); END IF;
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object' THEN PERFORM public.door_refuse('badValue', 'changes'); END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_changes) k LOOP
    IF v_key NOT IN ('status', 'legal_entity', 'default_language', 'time_zone') THEN
      PERFORM public.door_refuse('badValue', v_key);
    END IF;
  END LOOP;

  SELECT * INTO v_old FROM public.markets m WHERE m.country_code = v_code FOR UPDATE;
  v_exists := FOUND;
  -- the row is created for an active country only
  IF NOT v_exists AND NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.is_active) THEN
    PERFORM public.door_refuse('badValue', 'country');
  END IF;

  -- what is not sent stays as it is; what is sent is judged for its shape and its meaning
  v_status := CASE WHEN v_exists THEN v_old.status ELSE 'planned' END;
  v_entity := v_old.legal_entity;
  v_lang := v_old.default_language;
  v_tz := v_old.time_zone;
  IF p_changes ? 'status' THEN
    IF jsonb_typeof(p_changes -> 'status') <> 'string' OR (p_changes ->> 'status') NOT IN ('planned', 'open', 'paused') THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    v_status := p_changes ->> 'status';
  END IF;
  IF p_changes ? 'legal_entity' THEN
    IF jsonb_typeof(p_changes -> 'legal_entity') = 'null' THEN
      v_entity := NULL;
    ELSIF jsonb_typeof(p_changes -> 'legal_entity') <> 'string'
          OR char_length(btrim(p_changes ->> 'legal_entity')) NOT BETWEEN 2 AND 120 THEN
      PERFORM public.door_refuse('badValue', 'legal_entity');
    ELSE
      v_entity := btrim(p_changes ->> 'legal_entity');
    END IF;
  END IF;
  IF p_changes ? 'default_language' THEN
    IF jsonb_typeof(p_changes -> 'default_language') = 'null' THEN
      v_lang := NULL;
    ELSIF jsonb_typeof(p_changes -> 'default_language') <> 'string'
          OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_changes ->> 'default_language' AND l.enabled_public) THEN
      PERFORM public.door_refuse('badValue', 'default_language');
    ELSE
      v_lang := p_changes ->> 'default_language';
    END IF;
  END IF;
  IF p_changes ? 'time_zone' THEN
    IF jsonb_typeof(p_changes -> 'time_zone') = 'null' THEN
      v_tz := NULL;
    ELSIF jsonb_typeof(p_changes -> 'time_zone') <> 'string'
          OR NOT EXISTS (SELECT 1 FROM pg_timezone_names z WHERE z.name = p_changes ->> 'time_zone') THEN
      PERFORM public.door_refuse('badValue', 'time_zone');
    ELSE
      v_tz := p_changes ->> 'time_zone';
    END IF;
  END IF;
  -- planned to open (or a new row that opens at once) stamps the day it opened; a pause and a reopening keep it
  v_opened := coalesce(v_old.opened_at, CASE WHEN v_status = 'open' THEN now() END);

  IF v_exists AND v_status = v_old.status AND v_entity IS NOT DISTINCT FROM v_old.legal_entity
     AND v_lang IS NOT DISTINCT FROM v_old.default_language AND v_tz IS NOT DISTINCT FROM v_old.time_zone
     AND v_opened IS NOT DISTINCT FROM v_old.opened_at THEN
    RETURN jsonb_build_object('ok', true, 'country', v_code, 'changed', false);
  END IF;

  IF v_exists THEN
    UPDATE public.markets SET status = v_status, legal_entity = v_entity, default_language = v_lang, time_zone = v_tz,
           opened_at = v_opened, changed_by = auth.uid()
     WHERE country_code = v_code;
  ELSE
    INSERT INTO public.markets (country_code, status, legal_entity, default_language, time_zone, opened_at, changed_by)
    VALUES (v_code, v_status, v_entity, v_lang, v_tz, v_opened, auth.uid());
  END IF;
  PERFORM public.log_audit('market.set', 'market', v_code,
    jsonb_build_object(
      'old', CASE WHEN v_exists THEN jsonb_build_object('status', v_old.status, 'legal_entity', v_old.legal_entity,
                                                         'default_language', v_old.default_language, 'time_zone', v_old.time_zone,
                                                         'opened_at', v_old.opened_at) END,
      'new', jsonb_build_object('status', v_status, 'legal_entity', v_entity, 'default_language', v_lang, 'time_zone', v_tz,
                                'opened_at', v_opened)));
  RETURN jsonb_build_object('ok', true, 'country', v_code, 'changed', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_market', 'staff_config', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_set_market(text, jsonb) IS
  'Cursor bundle C2b, Part A: staff create the market row of an active country or change its status, legal_entity, default_language or time_zone (null clears the last three). countries:update scoped to the country, second factor, staff_config dial; an unknown key, a wrong shape, a language not enabled for the public or a time zone not in pg_timezone_names refuses badValue:<key>; planned to open sets opened_at; no change writes nothing; a change audits market.set with old and new. data_region and storage_partition change only by migration.';
REVOKE ALL ON FUNCTION public.admin_set_market(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_market(text, jsonb) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. the row check, and 6. the keys
CREATE FUNCTION public.market_row_check()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
DECLARE
  v_code text := to_jsonb(NEW) ->> TG_ARGV[0];
BEGIN
  IF v_code IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v_code) THEN
    PERFORM public.door_refuse('badValue', 'country');
  END IF;
  RETURN NEW;
END
$trigger$;
COMMENT ON FUNCTION public.market_row_check() IS
  'Cursor bundle C2b, Part B: a per-market row names a market. A trigger function (BEFORE INSERT OR UPDATE OF the table''s country column, its name in TG_ARGV[0]); a non-NULL country with no markets row refuses badValue:country before the row is written. NULL is the global row.';
REVOKE ALL ON FUNCTION public.market_row_check() FROM PUBLIC, anon, authenticated;

-- the six keys to countries become one to markets (same names, RESTRICT); user_roles.scope_country gains it
DO $keys$
DECLARE
  v_t    text;
  v_c    text;
  v_con  text;
  v_n    integer;
BEGIN
  FOR v_t, v_c IN VALUES
    ('market_settings', 'country_code'),
    ('package_prices', 'country_code'),
    ('level_overrides', 'country_code'),
    ('category_country_exclusions', 'country_code'),
    ('country_root_order', 'country_code'),
    ('legal_documents', 'country_code')
  LOOP
    SELECT count(*), min(c.conname) INTO v_n, v_con
      FROM pg_constraint c
     WHERE c.contype = 'f' AND c.conrelid = format('public.%I', v_t)::regclass AND c.confrelid = 'public.countries'::regclass
       AND c.conkey = ARRAY[(SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = format('public.%I', v_t)::regclass AND a.attname = v_c)];
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4: %.% has % keys to countries, not one', v_t, v_c, v_n;
    END IF;
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', v_t, v_con);
    EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES public.markets (country_code) ON DELETE RESTRICT',
                   v_t, v_t || '_' || v_c || '_fkey', v_c);
  END LOOP;
END $keys$;
ALTER TABLE public.user_roles
  ADD CONSTRAINT user_roles_scope_country_fkey FOREIGN KEY (scope_country) REFERENCES public.markets (country_code) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS user_roles_scope_country_idx ON public.user_roles (scope_country);

CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.market_settings
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.package_prices
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.level_overrides
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.category_country_exclusions
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.country_root_order
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.legal_documents
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF scope_country ON public.user_roles
  FOR EACH ROW WHEN (NEW.scope_country IS NOT NULL) EXECUTE FUNCTION public.market_row_check('scope_country');

-- ------------------------------------------------------------ PROOFS (scratch markets and callers; rolled back)
--   (a) the table: columns, checks, closed to browser roles, four deny policies, its trigger; the seed (above) is one open market per active country.
--   (b) the keys and triggers: the six keys reference markets RESTRICT, user_roles gains one, the seven triggers exist; the row check on a scratch
--       table and on five of the seven real ones (a market passes, a non-market is refused badValue:country with no row written, NULL passes, an
--       UPDATE of the column is checked); a market with a per-market row cannot be deleted.
--   (c) market_partition and its grants; admin_markets as staff and refused to others; admin_set_market's refusals, creation, opening, no-change,
--       scope and audit.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_code3   character(2) := 'XX';
  v_lang    text := public.language_code('base');
  v_tzname  text;
  v_s       uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_sess2   uuid := gen_random_uuid();
  v_role    uuid;
  v_role_c  uuid;
  v_cat     uuid;
  v_r0      text;
  v_doc     uuid;
  v_anc     uuid;
  v_claims  jsonb;
  v_answer  jsonb;
  v_who     text;
  v_call    text;
  v_want    text;
  v_status  text;
  v_got     text;
  v_st      text;
  v_msg     text;
  v_n       bigint;
  v_n2      bigint;
  v_el      jsonb;
  v_old_upd timestamptz;
  v_t       text;
  v_c_col   text;
BEGIN
  -- (a) the table
  IF (SELECT string_agg(a.attname || ':' || format_type(a.atttypid, a.atttypmod) || ':' || a.attnotnull, ',' ORDER BY a.attnum)
        FROM pg_attribute a WHERE a.attrelid = 'public.markets'::regclass AND a.attnum > 0 AND NOT a.attisdropped)
     IS DISTINCT FROM 'country_code:character(2):true,status:text:true,data_region:text:true,storage_partition:text:true,legal_entity:text:false,default_language:text:false,time_zone:text:false,opened_at:timestamp with time zone:false,changed_by:uuid:false,created_at:timestamp with time zone:true,updated_at:timestamp with time zone:true' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (a): markets has other columns than this file declares';
  END IF;
  IF has_table_privilege('anon', 'public.markets', 'SELECT') OR has_table_privilege('authenticated', 'public.markets', 'SELECT')
     OR has_table_privilege('anon', 'public.markets', 'INSERT') OR has_table_privilege('authenticated', 'public.markets', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.markets', 'DELETE')
     OR NOT has_table_privilege('service_role', 'public.markets', 'INSERT')
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.markets'::regclass)
     OR (SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = 'markets') <> 4
     OR EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'markets' AND permissive <> 'PERMISSIVE')
     OR NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.markets'::regclass AND t.tgname = 'markets_updated_at' AND NOT t.tgisinternal) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (a): markets is not born closed with its four deny policies and its updated_at trigger';
  END IF;
  IF (SELECT count(*) FROM pg_constraint c WHERE c.conrelid = 'public.markets'::regclass AND c.contype = 'c') <> 4 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (a): markets does not hold its four checks';
  END IF;
  BEGIN
    INSERT INTO public.markets (country_code, status, data_region) VALUES ('XQ', 'planned', 'Bad Region');
    RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (a): a data region outside the shape was accepted';
  EXCEPTION WHEN check_violation OR foreign_key_violation THEN NULL;
  END;

  -- (b) the keys and the triggers
  FOR v_t, v_c_col IN VALUES
    ('market_settings', 'country_code'),
    ('package_prices', 'country_code'),
    ('level_overrides', 'country_code'),
    ('category_country_exclusions', 'country_code'),
    ('country_root_order', 'country_code'),
    ('legal_documents', 'country_code'),
    ('user_roles', 'scope_country')
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_constraint c
                    WHERE c.contype = 'f' AND c.conrelid = format('public.%I', v_t)::regclass AND c.confrelid = 'public.markets'::regclass
                      AND c.confdeltype = 'r' AND c.conname = v_t || '_' || v_c_col || '_fkey'
                      AND c.conkey = ARRAY[(SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = format('public.%I', v_t)::regclass AND a.attname = v_c_col)])
       OR EXISTS (SELECT 1 FROM pg_constraint c WHERE c.contype = 'f' AND c.conrelid = format('public.%I', v_t)::regclass
                    AND c.confrelid = 'public.countries'::regclass
                    AND c.conkey = ARRAY[(SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = format('public.%I', v_t)::regclass AND a.attname = v_c_col)])
       OR NOT EXISTS (SELECT 1 FROM pg_trigger t JOIN pg_proc p ON p.oid = t.tgfoid
                       WHERE t.tgrelid = format('public.%I', v_t)::regclass AND t.tgname = 'market_row_check' AND t.tgenabled = 'O'
                         AND p.proname = 'market_row_check' AND (t.tgtype & 2) = 2 AND (t.tgtype & 4) = 4 AND (t.tgtype & 16) = 16) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): %.% does not hold one key to markets and its row check', v_t, v_c_col;
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_constraint c WHERE c.contype = 'f' AND c.conrelid = 'public.protected_names'::regclass AND c.confrelid = 'public.markets'::regclass)
     OR NOT EXISTS (SELECT 1 FROM pg_constraint c WHERE c.contype = 'f' AND c.conrelid = 'public.protected_names'::regclass AND c.confrelid = 'public.countries'::regclass) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): protected_names.country_code must stay a reference to countries';
  END IF;

  v_tag := 'e2e-mig-c2b4-' || substr(v_hex, 1, 10);
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  SELECT z.name INTO v_tzname FROM pg_timezone_names z ORDER BY z.name LIMIT 1;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2, v_code3)) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof: a scratch code already exists';
    END IF;
    -- XZ: a market (planned); XY: an active country with no market row; XX: an inactive country with none
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag || ' z', true), (v_code2, v_tag || ' y', true), (v_code3, v_tag || ' x', false);
    DELETE FROM public.markets WHERE country_code IN (v_code, v_code2, v_code3);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'planned');
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_c, v_tag || '-c@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'staff_config', 1000 FROM unnest(ARRAY[v_s, v_c, v_plain]) u;

    -- the row check, on a scratch table first
    CREATE TEMP TABLE e2e_mig_mr (id integer, country_code char(2)) ON COMMIT DROP;
    CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON e2e_mig_mr
      FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
    INSERT INTO e2e_mig_mr VALUES (1, v_code), (2, NULL);
    FOREACH v_who IN ARRAY ARRAY[v_code2, v_code3, 'QQ'] LOOP
      v_msg := NULL;
      BEGIN
        INSERT INTO e2e_mig_mr VALUES (3, v_who);
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_msg := SQLERRM;
      END;
      IF v_msg IS DISTINCT FROM 'badValue:country' THEN
        RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): a row for % answered % on the scratch table', v_who, v_msg;
      END IF;
    END LOOP;
    v_msg := NULL;
    BEGIN
      UPDATE e2e_mig_mr SET country_code = v_code2 WHERE id = 1;
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_msg := SQLERRM;
    END;
    IF v_msg IS DISTINCT FROM 'badValue:country' OR (SELECT country_code FROM e2e_mig_mr WHERE id = 1) <> v_code
       OR (SELECT count(*) FROM e2e_mig_mr) <> 2 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): an update to a non-market was not refused cleanly (%)', v_msg;
    END IF;
    UPDATE e2e_mig_mr SET country_code = NULL WHERE id = 1;
    UPDATE e2e_mig_mr SET id = 9 WHERE id = 2;

    -- five real tables: a market passes, a non-market is refused with nothing written
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, false, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-scoped', v_tag) RETURNING id INTO v_role_c;

    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 5, v_r0, false);
    INSERT INTO public.category_country_exclusions (category_id, country_code, created_by) VALUES (v_cat, v_code, v_plain);
    INSERT INTO public.country_root_order (country_code, category_id, position) VALUES (v_code, v_cat, 1);
    INSERT INTO public.legal_documents (kind, country_code) VALUES ('e2e-mig-c2b4-' || substr(v_hex, 1, 6), v_code) RETURNING id INTO v_doc;
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_plain, v_role_c, 'country', v_code);
    FOREACH v_who IN ARRAY ARRAY[v_code2, v_code3] LOOP
      FOREACH v_call IN ARRAY ARRAY['market_settings', 'category_country_exclusions', 'country_root_order', 'legal_documents', 'user_roles'] LOOP
        v_msg := NULL;
        BEGIN
          IF v_call = 'market_settings' THEN
            INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_who, 5, v_r0, false);
          ELSIF v_call = 'category_country_exclusions' THEN
            INSERT INTO public.category_country_exclusions (category_id, country_code, created_by) VALUES (v_cat, v_who, v_plain);
          ELSIF v_call = 'country_root_order' THEN
            INSERT INTO public.country_root_order (country_code, category_id, position) VALUES (v_who, v_cat, 1);
          ELSIF v_call = 'legal_documents' THEN
            INSERT INTO public.legal_documents (kind, country_code) VALUES ('e2e-mig-c2b4-' || substr(v_hex, 7, 6), v_who);
          ELSE
            INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_c, v_role_c, 'country', v_who);
          END IF;
        EXCEPTION WHEN SQLSTATE 'P0D01' THEN
          v_msg := SQLERRM;
        END;
        IF v_msg IS DISTINCT FROM 'badValue:country' THEN
          RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): a % row for % answered %', v_call, v_who, v_msg;
        END IF;
      END LOOP;
    END LOOP;
    IF v_tag LIKE 'e2e-mig-%' AND (EXISTS (SELECT 1 FROM public.market_settings WHERE country_code IN (v_code2, v_code3))
       OR EXISTS (SELECT 1 FROM public.category_country_exclusions WHERE country_code IN (v_code2, v_code3))
       OR EXISTS (SELECT 1 FROM public.country_root_order WHERE country_code IN (v_code2, v_code3))
       OR EXISTS (SELECT 1 FROM public.legal_documents WHERE country_code IN (v_code2, v_code3))
       OR EXISTS (SELECT 1 FROM public.user_roles WHERE scope_country IN (v_code2, v_code3))) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): a refused row was written';
    END IF;
    -- an update of the column to a non-market is refused too, and a global row (NULL) is let through
    v_msg := NULL;
    BEGIN
      UPDATE public.legal_documents SET country_code = v_code2 WHERE id = v_doc;
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_msg := SQLERRM;
    END;
    IF v_msg IS DISTINCT FROM 'badValue:country' OR (SELECT country_code FROM public.legal_documents WHERE id = v_doc) <> v_code THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): an update of a document to a non-market answered %', v_msg;
    END IF;
    UPDATE public.legal_documents SET country_code = NULL WHERE id = v_doc;
    -- a market with a per-market row cannot be deleted (RESTRICT), and nothing is lost
    UPDATE public.legal_documents SET country_code = v_code WHERE id = v_doc;
    BEGIN
      DELETE FROM public.countries WHERE code = v_code;
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): a market with settings was deleted';
    EXCEPTION WHEN foreign_key_violation OR restrict_violation THEN NULL;
    END;
    IF NOT EXISTS (SELECT 1 FROM public.markets WHERE country_code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (b): the refused delete left the market gone';
    END IF;

    -- (c) market_partition
    IF has_function_privilege('anon', 'public.market_partition(text)'::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.market_partition(text)'::regprocedure, 'EXECUTE')
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.market_partition(text)'::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('service_role', 'public.market_partition(text)'::regprocedure, 'EXECUTE')
       OR NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = 'public.market_partition(text)'::regprocedure AND p.provolatile = 's' AND p.prosecdef
                         AND p.proconfig::text = '{search_path=public}') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): market_partition is not a stable definer function for the service role only';
    END IF;
    IF public.market_partition(v_code) IS DISTINCT FROM (SELECT m.storage_partition FROM public.markets m WHERE m.country_code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): market_partition answered otherwise than the row';
    END IF;
    FOREACH v_who IN ARRAY ARRAY[v_code2, v_code3, 'QQ', 'xz', ''] LOOP
      v_msg := NULL;
      BEGIN
        PERFORM public.market_partition(v_who);
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_msg := SQLERRM;
      END;
      IF v_msg IS DISTINCT FROM 'badValue:country' THEN
        RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): market_partition(%) answered %', v_who, v_msg;
      END IF;
    END LOOP;
    v_msg := NULL;
    BEGIN
      PERFORM public.market_partition(NULL);
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_msg := SQLERRM;
    END;
    IF v_msg IS DISTINCT FROM 'badValue:country' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): market_partition(NULL) answered %', v_msg;
    END IF;

    -- the staff callers: s holds countries:view and countries:update globally, c the same for XZ only, plain none
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('countries', 'view'), ('countries', 'update'));
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_c, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('countries', 'view'), ('countries', 'update'));
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role, v_role_c)) <> 4 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof: the permissions countries:view and countries:update are not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    DELETE FROM public.user_roles WHERE user_id = v_c AND role_id IN (SELECT r.id FROM public.roles r WHERE r.id = v_role_c AND r.name LIKE 'e2e-mig-%');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_c, v_role_c, 'country', v_code);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now()),
           (gen_random_uuid(), v_c, v_tag || '-f2', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    VALUES (v_sess, v_s, now(), now(), 'aal2'), (v_sess2, v_c, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp'), (gen_random_uuid(), v_sess2, now(), now(), 'totp');
    v_claims := jsonb_build_object(
      'none', '{}',
      'plain', json_build_object('sub', v_plain::text, 'role', 'authenticated')::text,
      'c', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess2::text)::text,
      's', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text);

    -- the plain caller holds nothing from here on (the scoped row it carried for the key tests goes)
    DELETE FROM public.user_roles WHERE user_id = v_plain AND role_id IN (SELECT r.id FROM public.roles r WHERE r.id = v_role_c AND r.name LIKE 'e2e-mig-%');
    -- admin_markets: the gate, then the elements
    FOR v_who, v_want, v_status IN
      SELECT * FROM (VALUES ('none', 'notSignedIn', '401'), ('plain', 'permissionDenied', '403'), ('c', 'permissionDenied:scope', '403')) AS t(who, want, status)
    LOOP
      PERFORM set_config('request.jwt.claims', v_claims ->> v_who, true);
      PERFORM set_config('response.status', '', true);
      v_msg := NULL;
      BEGIN
        PERFORM public.admin_markets();
      EXCEPTION WHEN SQLSTATE 'PGRST' THEN
        GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
        v_msg := (v_got::jsonb) ->> 'message';
      END;
      IF v_msg IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): admin_markets as % answered %, not %', v_who, v_msg, v_want;
      END IF;
    END LOOP;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    SELECT 'region', v_code, v_tag || ' region', v_tag || '-r', true, a.id FROM public.locations a
     WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag || ' z' AND a.name_en LIKE 'e2e-mig-%';
    PERFORM set_config('request.jwt.claims', v_claims ->> 's', true);
    v_answer := public.admin_markets();
    IF jsonb_typeof(v_answer) <> 'array' OR (SELECT count(*) FROM jsonb_array_elements(v_answer) e WHERE e ->> 'country_code' IN (v_code, v_code2, v_code3)) <> 2
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer) e
                   WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(e) k)
                         IS DISTINCT FROM ARRAY['checks', 'country_code', 'data_region', 'default_language', 'is_active', 'legal_entity', 'name_en',
                                                'opened_at', 'status', 'storage_partition', 'time_zone', 'updated_at']
                      OR (SELECT array_agg(c ->> 'key') FROM jsonb_array_elements(e -> 'checks') c)
                         IS DISTINCT FROM ARRAY['market', 'open', 'currency', 'language', 'timeZone', 'legalEntity', 'marketSettings', 'places', 'legal']
                      OR EXISTS (SELECT 1 FROM jsonb_array_elements(e -> 'checks') c WHERE jsonb_typeof(c -> 'ok') <> 'boolean')) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): admin_markets answered another shape: %', left(v_answer::text, 300);
    END IF;
    SELECT e INTO v_el FROM jsonb_array_elements(v_answer) e WHERE e ->> 'country_code' = v_code;
    IF (SELECT array_agg((c ->> 'key') || '=' || (c ->> 'ok') ORDER BY ord) FROM jsonb_array_elements(v_el -> 'checks') WITH ORDINALITY c(c, ord)) IS NULL
       OR (SELECT string_agg((c ->> 'key') || '=' || (c ->> 'ok'), ',' ORDER BY ord) FROM jsonb_array_elements(v_el -> 'checks') WITH ORDINALITY c(c, ord))
          NOT LIKE 'market=true,open=false,currency=false,language=false,timeZone=false,legalEntity=false,marketSettings=true,places=true,legal=%' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): the scratch market''s checks are %', v_el -> 'checks';
    END IF;
    SELECT e INTO v_el FROM jsonb_array_elements(v_answer) e WHERE e ->> 'country_code' = v_code2;
    IF v_el ->> 'status' IS NOT NULL OR (v_el -> 'checks' -> 0 ->> 'ok') <> 'false' OR (v_el ->> 'is_active') <> 'true' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): an active country with no row is not listed as one with no market: %', v_el;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- admin_set_market: refusals
    FOR v_who, v_call, v_want, v_status IN
      SELECT * FROM (VALUES
        ('none', format('admin_set_market(%L, %L)', v_code, '{"status":"open"}'), 'notSignedIn', '401'),
        ('plain', format('admin_set_market(%L, %L)', v_code, '{"status":"open"}'), 'permissionDenied', '403'),
        ('c', format('admin_set_market(%L, %L)', v_code2, '{"status":"open"}'), 'permissionDenied:scope', '403'),
        ('s', format('admin_set_market(%L, %L)', 'abc', '{"status":"open"}'), 'badCountryCode', '400'),
        ('s', format('admin_set_market(%L, %L)', 'QQ', '{"status":"open"}'), 'unknownCountry', '404'),
        ('s', format('admin_set_market(%L, %L)', v_code3, '{"status":"open"}'), 'badValue:country', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '[]'), 'badValue:changes', '400'),
        ('s', format('admin_set_market(%L, NULL)', v_code), 'badValue:changes', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"data_region":"x"}'), 'badValue:data_region', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"storage_partition":"x"}'), 'badValue:storage_partition', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"status":"closed"}'), 'badValue:status', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"status":null}'), 'badValue:status', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"status":3}'), 'badValue:status', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"legal_entity":"a"}'), 'badValue:legal_entity', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"legal_entity":" a "}'), 'badValue:legal_entity', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"legal_entity":7}'), 'badValue:legal_entity', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, json_build_object('legal_entity', repeat('x', 121))::text), 'badValue:legal_entity', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, json_build_object('default_language', v_tag)::text), 'badValue:default_language', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"default_language":5}'), 'badValue:default_language', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, json_build_object('time_zone', v_tag)::text), 'badValue:time_zone', '400'),
        ('s', format('admin_set_market(%L, %L)', v_code, '{"time_zone":false}'), 'badValue:time_zone', '400')) AS t(who, call, want, status)
    LOOP
      PERFORM set_config('request.jwt.claims', v_claims ->> v_who, true);
      PERFORM set_config('response.status', '', true);
      v_answer := NULL;
      EXECUTE 'SELECT public.' || v_call INTO v_answer;
      v_got := v_answer ->> 'message';
      v_st := current_setting('response.status', true);
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF (v_got, v_st) IS DISTINCT FROM (v_want, v_status) THEN
        RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): % as % answered % (%), not % (%)', v_call, v_who, v_got, v_st, v_want, v_status;
      END IF;
    END LOOP;
    IF (SELECT row(status, legal_entity, default_language, time_zone, opened_at) FROM public.markets WHERE country_code = v_code)
         IS DISTINCT FROM row('planned'::text, NULL::text, NULL::text, NULL::text, NULL::timestamptz)
       OR EXISTS (SELECT 1 FROM public.markets WHERE country_code IN (v_code2, v_code3))
       OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'market.set' AND actor_id IN (v_s, v_c, v_plain)) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): a refused call wrote a row or an audit entry';
    END IF;

    -- admin_set_market: creation for an active country, changes, opening, no change, the scoped grant for its own country
    IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.enabled_public) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof: the base language is not enabled for the public';
    END IF;
    PERFORM set_config('request.jwt.claims', v_claims ->> 's', true);
    PERFORM set_config('response.status', '', true);
    -- creation: an active country with no row gets a planned one on the default partition
    v_answer := public.admin_set_market(v_code2, '{}'::jsonb);
    IF (v_answer ->> 'ok', v_answer ->> 'changed', v_answer ->> 'country') IS DISTINCT FROM ('true', 'true', v_code2::text)
       OR NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v_code2 AND m.status = 'planned' AND m.opened_at IS NULL
                         AND m.changed_by = v_s AND m.data_region = 'default' AND m.storage_partition = 'default'
                         AND m.legal_entity IS NULL AND m.default_language IS NULL AND m.time_zone IS NULL)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.actor_id = v_s AND a.action = 'market.set' AND a.entity_type = 'market'
              AND a.entity_id = v_code2::text AND a.meta -> 'old' = 'null'::jsonb AND a.meta -> 'new' ->> 'status' = 'planned') <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): creating a market answered % or left another row or audit entry', v_answer;
    END IF;
    -- a change: open it, with an entity (trimmed), a language and a time zone
    v_answer := public.admin_set_market(v_code2, jsonb_build_object('status', 'open', 'legal_entity', '  ' || v_tag || ' Ltd  ',
                                                                    'default_language', v_lang, 'time_zone', v_tzname));
    IF (v_answer ->> 'ok', v_answer ->> 'changed') IS DISTINCT FROM ('true', 'true')
       OR NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v_code2 AND m.status = 'open' AND m.legal_entity = v_tag || ' Ltd'
                         AND m.default_language = v_lang AND m.time_zone = v_tzname AND m.opened_at IS NOT NULL
                         AND m.opened_at > now() - interval '1 minute' AND m.data_region = 'default' AND m.storage_partition = 'default')
       OR (SELECT count(*) FROM public.audit_log a WHERE a.actor_id = v_s AND a.action = 'market.set' AND a.entity_id = v_code2::text) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.actor_id = v_s AND a.action = 'market.set' AND a.entity_id = v_code2::text
                         AND a.meta -> 'old' ->> 'status' = 'planned' AND a.meta -> 'old' -> 'opened_at' = 'null'::jsonb
                         AND a.meta -> 'new' ->> 'status' = 'open' AND a.meta -> 'new' ->> 'time_zone' = v_tzname) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): opening a market answered % or recorded another row', v_answer;
    END IF;
    -- no change writes nothing: the same call again leaves the row, its updated_at and the audit as they were
    SELECT m.updated_at INTO v_old_upd FROM public.markets m WHERE m.country_code = v_code2;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.actor_id = v_s AND a.action = 'market.set';
    v_answer := public.admin_set_market(v_code2, jsonb_build_object('status', 'open', 'default_language', v_lang));
    IF (v_answer ->> 'ok', v_answer ->> 'changed') IS DISTINCT FROM ('true', 'false')
       OR (SELECT m.updated_at FROM public.markets m WHERE m.country_code = v_code2) IS DISTINCT FROM v_old_upd
       OR (SELECT count(*) FROM public.audit_log a WHERE a.actor_id = v_s AND a.action = 'market.set') <> v_n THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): a call that changes nothing answered % or wrote', v_answer;
    END IF;
    -- a pause and a reopening keep the day it opened; null clears the entity
    SELECT m.opened_at INTO v_old_upd FROM public.markets m WHERE m.country_code = v_code2;
    PERFORM public.admin_set_market(v_code2, '{"status":"paused"}'::jsonb);
    PERFORM public.admin_set_market(v_code2, '{"status":"open","legal_entity":null}'::jsonb);
    IF NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v_code2 AND m.status = 'open' AND m.opened_at = v_old_upd AND m.legal_entity IS NULL) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): a pause and a reopening moved the day it opened, or null did not clear the entity';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scoped grant changes its own country's market and no other
    PERFORM set_config('request.jwt.claims', v_claims ->> 'c', true);
    PERFORM set_config('response.status', '', true);
    v_answer := public.admin_set_market(v_code, '{"status":"open"}'::jsonb);
    IF (v_answer ->> 'ok', v_answer ->> 'changed') IS DISTINCT FROM ('true', 'true')
       OR NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v_code AND m.status = 'open' AND m.opened_at IS NOT NULL AND m.changed_by = v_c) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): the scoped grant answered % for its own country', v_answer;
    END IF;
    v_answer := public.admin_set_market(v_code2, '{"status":"paused"}'::jsonb);
    IF (v_answer ->> 'message') IS DISTINCT FROM 'permissionDenied:scope'
       OR (SELECT m.status FROM public.markets m WHERE m.country_code = v_code2) <> 'open' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): the scoped grant answered % for another country', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the reader sees the change: the new market's checks
    PERFORM set_config('request.jwt.claims', v_claims ->> 's', true);
    SELECT e INTO v_el FROM jsonb_array_elements(public.admin_markets()) e WHERE e ->> 'country_code' = v_code2;
    IF (SELECT string_agg((c ->> 'key') || '=' || (c ->> 'ok'), ',' ORDER BY ord) FROM jsonb_array_elements(v_el -> 'checks') WITH ORDINALITY c(c, ord))
         NOT LIKE 'market=true,open=true,currency=false,language=true,timeZone=true,legalEntity=false,%' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof (c): the opened market''s checks are %', v_el -> 'checks';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'c2b-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2b-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('response.status', '', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2, v_code3))
     OR EXISTS (SELECT 1 FROM public.markets WHERE country_code IN (v_code, v_code2, v_code3))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE v_tag || '%') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129180300') ON CONFLICT DO NOTHING;
