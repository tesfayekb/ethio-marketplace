-- Cursor lane C-1, file 1 of 7 — THE COLUMNS, THE SECRET TABLE AND THE SHAPE OF A FIT (brief docs/governance/briefs/cursor-c1.md, Part A and Part B;
-- INC-1542, INC-1543, INC-1547, INC-1538).
--   1. screening_jobs gains claim_token (uuid, null), and a BEFORE UPDATE trigger that clears it whenever the row's lease is clear, so a token never
--      outlives its lease whichever writer clears the lease (the claim writes it in file 3; the record and apply doors read it in file 4).
--   2. screening_policy gains severe_since (timestamptz, null), set by a BEFORE INSERT OR UPDATE trigger to now() when a row becomes active and severe
--      (inserted so, or its active or kind changed so) and held while it stays so; the rows that are active and severe today are backfilled to
--      created_at first, and the trigger is made after the backfill.
--   3. the closed singleton table screening_secret holds 32 random bytes made here by extensions.gen_random_bytes; the bytes are never written in a
--      file, a log or a report (file 2 reads them inside its digest and nowhere else).
--   4. screening_fit_ok(jsonb): the one rule of a fit (an object whose only key is category, its value yes, no or unsure, at most 256 octets as
--      text); screening_verdicts gains the CHECK screening_verdicts_fit_shape from it (file 4 makes the record door read the same function).
-- K4: the proof's scratch codes (XZ, XY, XTS) are the proof's own, recorded here. Chained after the mark 20261208160300; its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208160300') THEN
    RAISE EXCEPTION 'cursor-c1 file 1: the mark 20261208160300 must be applied first';
  END IF;
  IF to_regclass('public.screening_jobs') IS NULL OR to_regclass('public.screening_policy') IS NULL OR to_regclass('public.screening_verdicts') IS NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 1: the screening tables must exist';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_jobs'::regclass AND a.attname = 'claim_token' AND NOT a.attisdropped)
     OR EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_policy'::regclass AND a.attname = 'severe_since' AND NOT a.attisdropped)
     OR to_regclass('public.screening_secret') IS NOT NULL
     OR to_regprocedure('public.screening_fit_ok(jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 1: one of this file''s objects already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the claim token and its backstop
ALTER TABLE public.screening_jobs ADD COLUMN claim_token uuid NULL;
COMMENT ON COLUMN public.screening_jobs.claim_token IS
  'Cursor lane C-1: the claim''s own token, written by screening_claim at every claim and read by screening_record and screening_apply; clear whenever the lease is clear.';

CREATE FUNCTION public.screening_jobs_claim_token_clear()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  -- a row with no lease holds no token, whichever door cleared the lease
  NEW.claim_token := NULL;
  RETURN NEW;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_jobs_claim_token_clear() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER screening_jobs_claim_token_clear BEFORE UPDATE ON public.screening_jobs
  FOR EACH ROW WHEN (NEW.lease_until IS NULL AND NEW.claim_token IS NOT NULL)
  EXECUTE FUNCTION public.screening_jobs_claim_token_clear();

-- ------------------------------------------------------------ 2. severe_since, its backfill and its trigger
ALTER TABLE public.screening_policy ADD COLUMN severe_since timestamptz NULL;
COMMENT ON COLUMN public.screening_policy.severe_since IS
  'Cursor lane C-1 (DEC-601): when the row last became active and severe; set by the trigger, held while the row stays so, never moved by a caller.';
-- the rows that are active and severe today, before the trigger exists (it would hold the old, empty value)
UPDATE public.screening_policy SET severe_since = created_at WHERE active AND kind = 'severe' AND severe_since IS NULL;

CREATE FUNCTION public.screening_policy_severe_since()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF NEW.active AND NEW.kind = 'severe' THEN
    IF TG_OP = 'INSERT' OR NOT (OLD.active AND OLD.kind = 'severe') THEN
      NEW.severe_since := now();
    ELSE
      -- it stays active and severe: its moment is the one it already has
      NEW.severe_since := OLD.severe_since;
    END IF;
  END IF;
  RETURN NEW;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_policy_severe_since() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER screening_policy_severe_since BEFORE INSERT OR UPDATE ON public.screening_policy
  FOR EACH ROW EXECUTE FUNCTION public.screening_policy_severe_since();

-- ------------------------------------------------------------ 3. screening_secret
CREATE TABLE public.screening_secret (
  singleton  boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  secret     bytea NOT NULL CHECK (octet_length(secret) = 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.screening_secret IS
  'Cursor lane C-1: the one secret the rules version salts its words digest with. Closed to every browser role; read by screening_policy_version alone.';
CREATE TRIGGER screening_secret_updated_at BEFORE UPDATE ON public.screening_secret
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_secret FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_secret TO service_role;
ALTER TABLE public.screening_secret ENABLE ROW LEVEL SECURITY;
-- the born-closed form (rule 30): four deny policies for the browser roles; check-migrations refuses a table with none
CREATE POLICY screening_secret_deny_select ON public.screening_secret FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_secret_deny_insert ON public.screening_secret FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_secret_deny_update ON public.screening_secret FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_secret_deny_delete ON public.screening_secret FOR DELETE TO anon, authenticated USING (false);
DO $seed$
BEGIN
  INSERT INTO public.screening_secret (secret) VALUES (extensions.gen_random_bytes(32)) ON CONFLICT DO NOTHING;
  IF (SELECT count(*) FROM public.screening_secret) <> 1 THEN
    RAISE EXCEPTION 'cursor-c1 file 1: the secret table does not hold exactly one row';
  END IF;
END
$seed$;

-- ------------------------------------------------------------ 4. the rule of a fit and its CHECK
CREATE FUNCTION public.screening_fit_ok(p_fit jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT coalesce(CASE WHEN jsonb_typeof(p_fit) = 'object' THEN
    NOT EXISTS (SELECT 1 FROM jsonb_object_keys(p_fit) k WHERE k <> 'category')
    AND (p_fit ->> 'category') IN ('yes', 'no', 'unsure')
    AND octet_length(p_fit::text) <= 256 END, false)
$function$;
COMMENT ON FUNCTION public.screening_fit_ok(jsonb) IS
  'Cursor lane C-1 (INC-1543): the one rule of a fit, read by the record door and by the CHECK on screening_verdicts.';
REVOKE ALL ON FUNCTION public.screening_fit_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_fit_ok(jsonb) TO service_role;
ALTER TABLE public.screening_verdicts
  ADD CONSTRAINT screening_verdicts_fit_shape CHECK (fit IS NULL OR public.screening_fit_ok(fit));

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the two columns and their types; the two triggers; the secret table closed (row-level security on, no grant to a browser role,
--       the service role holds its table grant, a CHECK of 32 octets and one of the singleton); the fit function closed to the browser roles; the
--       CHECK on screening_verdicts exists and is validated; every row that is active and severe holds a severe_since.
--   (b) severe_since on scratch policy rows: an inactive severe row holds none, and a value written while inactive stays; made active it is now();
--       while it stays active and severe a write of another value (earlier, later or none) leaves it as it was; retired it keeps its value; a rule
--       made severe takes now() and a severe made a rule keeps its value; a row inserted active and severe takes now() whatever it was given.
--   (c) the token's backstop on a scratch ad's job: a claimed job with a lease holds its token; once its lease is clear the token is clear, and a
--       token written onto a job with no lease is cleared by the same write.
--   (d) the fit: the three values are accepted; another value, another key, an extra key, an empty object, an array, a string, a number and a null
--       value are each refused by the CHECK (23514) and by screening_fit_ok, and no refused row is written.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_ad      uuid;
  v_job     uuid;
  v_tok     uuid;
  v_got     text;
  v_want    text;
  v_sql     text;
  v_since   timestamptz;
  v_fp      text;
BEGIN
  -- (a) the objects
  IF (SELECT format_type(a.atttypid, a.atttypmod) || ':' || a.attnotnull FROM pg_attribute a
       WHERE a.attrelid = 'public.screening_jobs'::regclass AND a.attname = 'claim_token' AND NOT a.attisdropped) IS DISTINCT FROM 'uuid:false'
     OR (SELECT format_type(a.atttypid, a.atttypmod) || ':' || a.attnotnull FROM pg_attribute a
          WHERE a.attrelid = 'public.screening_policy'::regclass AND a.attname = 'severe_since' AND NOT a.attisdropped) IS DISTINCT FROM 'timestamp with time zone:false' THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): a new column is missing or is not as declared';
  END IF;
  IF (SELECT count(*) FROM pg_trigger t WHERE NOT t.tgisinternal AND t.tgname IN ('screening_jobs_claim_token_clear', 'screening_policy_severe_since')) <> 2 THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): a trigger is missing';
  END IF;
  IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.screening_secret'::regclass)
     OR has_table_privilege('anon', 'public.screening_secret', 'SELECT') OR has_table_privilege('anon', 'public.screening_secret', 'INSERT')
     OR has_table_privilege('anon', 'public.screening_secret', 'UPDATE') OR has_table_privilege('anon', 'public.screening_secret', 'DELETE')
     OR has_table_privilege('authenticated', 'public.screening_secret', 'SELECT') OR has_table_privilege('authenticated', 'public.screening_secret', 'INSERT')
     OR has_table_privilege('authenticated', 'public.screening_secret', 'UPDATE') OR has_table_privilege('authenticated', 'public.screening_secret', 'DELETE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT relacl FROM pg_class WHERE oid = 'public.screening_secret'::regclass)) a WHERE a.grantee = 0)
     OR NOT has_table_privilege('service_role', 'public.screening_secret', 'SELECT')
     OR (SELECT count(*) FROM pg_policies pl WHERE pl.schemaname = 'public' AND pl.tablename = 'screening_secret' AND 'false' IN (coalesce(pl.qual, ''), coalesce(pl.with_check, ''))) <> 4 THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): the secret table is not closed to the browser roles';
  END IF;
  IF (SELECT count(*) FROM pg_constraint k WHERE k.conrelid = 'public.screening_secret'::regclass AND k.contype = 'c') <> 2 THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): the secret table does not hold exactly its two CHECKs';
  END IF;
  -- the two CHECKs by what they refuse (a refused insert writes nothing): a row that is not the singleton, a secret of 31 octets
  BEGIN
    INSERT INTO public.screening_secret (singleton, secret) VALUES (false, extensions.gen_random_bytes(32));
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): a secret row that is not the singleton was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
  BEGIN
    INSERT INTO public.screening_secret (singleton, secret) VALUES (true, extensions.gen_random_bytes(31));
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): a secret of 31 octets was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
  IF has_function_privilege('anon', 'public.screening_fit_ok(jsonb)'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.screening_fit_ok(jsonb)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_fit_ok(jsonb)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('service_role', 'public.screening_fit_ok(jsonb)'::regprocedure, 'EXECUTE')
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_fit_ok(jsonb)'::regprocedure) IS DISTINCT FROM 'i' THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): the fit function is not closed to the browser roles, or is not immutable';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.screening_verdicts'::regclass AND k.conname = 'screening_verdicts_fit_shape' AND k.convalidated) THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): the fit CHECK is missing or not validated';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.active AND p.kind = 'severe' AND p.severe_since IS NULL) THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof (a): a row that is active and severe holds no severe_since';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-c1f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 1 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch markets' free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false), (v_code2, 50, v_r0, false);
    -- each scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.c1_ad(p_name text, p_code text, p_seller uuid, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = p_code AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-c1f1-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-c1f1 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, p_code, p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status = 'active' THEN now() END, CASE WHEN p_status = 'active' THEN now() END,
              CASE WHEN p_status = 'active' THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.c1_ad(text, text, uuid, text) FROM PUBLIC;
    -- a job's row as one text (a refusal leaves it as it was)
    CREATE FUNCTION pg_temp.c1_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.c1_snap(uuid) FROM PUBLIC;

    -- (b) severe_since: scratch rows of the scratch market
    INSERT INTO public.screening_policy (code, kind, country_code, active, severe_since)
    VALUES ('e2e_mig_c1_a', 'severe', v_code, false, '2001-01-01T00:00:00Z');
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_a') IS DISTINCT FROM '2001-01-01T00:00:00Z'::timestamptz THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a value written on an inactive severe row did not stay';
    END IF;
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES ('e2e_mig_c1_b', 'severe', v_code, false);
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_b') IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): an inactive severe row holds a severe_since';
    END IF;
    UPDATE public.screening_policy SET refuses = 'scratch refusal' WHERE code = 'e2e_mig_c1_a';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_a') IS DISTINCT FROM '2001-01-01T00:00:00Z'::timestamptz THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): an unrelated write moved an inactive row''s value';
    END IF;
    UPDATE public.screening_policy SET active = true WHERE code = 'e2e_mig_c1_a';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_a') IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a severe row made active did not take now()';
    END IF;
    UPDATE public.screening_policy SET severe_since = '2002-02-02T00:00:00Z' WHERE code = 'e2e_mig_c1_a';
    UPDATE public.screening_policy SET severe_since = NULL, refuses = 'another scratch refusal' WHERE code = 'e2e_mig_c1_a';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_a') IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a write moved the value of a row that stays active and severe';
    END IF;
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_c1_a';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_a') IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a retired row lost its value';
    END IF;
    -- the row is made inactive with an old value written, then active again: the old value gives way to now()
    UPDATE public.screening_policy SET severe_since = '2003-03-03T00:00:00Z' WHERE code = 'e2e_mig_c1_a';
    UPDATE public.screening_policy SET active = true WHERE code = 'e2e_mig_c1_a';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_a') IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a row made active again did not take now()';
    END IF;
    INSERT INTO public.screening_policy (code, kind, country_code, active, severe_since)
    VALUES ('e2e_mig_c1_c', 'rule', v_code, true, '2004-04-04T00:00:00Z');
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_c') IS DISTINCT FROM '2004-04-04T00:00:00Z'::timestamptz THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): the trigger moved a rule row''s value';
    END IF;
    UPDATE public.screening_policy SET kind = 'severe' WHERE code = 'e2e_mig_c1_c';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_c') IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a rule made severe did not take now()';
    END IF;
    UPDATE public.screening_policy SET severe_since = '2005-05-05T00:00:00Z', kind = 'rule' WHERE code = 'e2e_mig_c1_c';
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_c') IS DISTINCT FROM '2005-05-05T00:00:00Z'::timestamptz THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a severe made a rule did not keep the value written with it';
    END IF;
    INSERT INTO public.screening_policy (code, kind, country_code, active, severe_since)
    VALUES ('e2e_mig_c1_d', 'severe', v_code, true, '2006-06-06T00:00:00Z');
    IF (SELECT p.severe_since FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_d') IS DISTINCT FROM now() THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (b): a row inserted active and severe did not take now()';
    END IF;

    -- (c) the token's backstop on a scratch ad's job
    v_ad := pg_temp.c1_ad('one', v_code, v_seller);
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad AND j.state = 'queued';
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 1 proof (c): the scratch ad holds no queued job'; END IF;
    v_tok := gen_random_uuid();
    UPDATE public.screening_jobs SET state = 'claimed', claim_token = v_tok, claimed_at = now(), lease_until = now() + interval '120 seconds' WHERE id = v_job;
    IF (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM v_tok THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (c): a claimed job with a lease lost its token';
    END IF;
    UPDATE public.screening_jobs SET heartbeat_at = now() WHERE id = v_job;
    IF (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job) IS DISTINCT FROM v_tok THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (c): a write that leaves the lease alone cleared the token';
    END IF;
    UPDATE public.screening_jobs SET state = 'queued', claimed_at = NULL, lease_until = NULL WHERE id = v_job;
    IF (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (c): a job whose lease was cleared kept its token';
    END IF;
    UPDATE public.screening_jobs SET claim_token = gen_random_uuid() WHERE id = v_job;
    IF (SELECT j.claim_token FROM public.screening_jobs j WHERE j.id = v_job) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (c): a token written onto a job with no lease stayed';
    END IF;

    -- (d) the fit
    v_fp := public.screening_fingerprint('listing', v_ad);
    FOR v_sql, v_want IN VALUES
      ('{"category":"yes"}', 'accepted'), ('{"category":"no"}', 'accepted'), ('{"category":"unsure"}', 'accepted'),
      ('{"category":"maybe"}', '23514'), ('{"category":"YES"}', '23514'), ('{"category":"yes","extra":1}', '23514'),
      ('{"extra":"yes"}', '23514'), ('{}', '23514'), ('[]', '23514'), ('"yes"', '23514'), ('{"category":1}', '23514'), ('{"category":null}', '23514'),
      ('{"category":["yes"]}', '23514')
    LOOP
      BEGIN
        INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, rules_version, fit)
        VALUES ('listing', v_ad, v_ad, 'first', v_fp, 'e2e-rules', v_sql::jsonb);
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE;
      END;
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-c1 file 1 proof (d): the fit % answered % (wanted %)', v_sql, v_got, v_want;
      END IF;
      IF public.screening_fit_ok(v_sql::jsonb) IS DISTINCT FROM (v_want = 'accepted') THEN
        RAISE EXCEPTION 'cursor-c1 file 1 proof (d): screening_fit_ok(%) disagrees with the CHECK', v_sql;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_ad) <> 3 THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (d): a refused fit was written, or an accepted one was not';
    END IF;
    IF public.screening_fit_ok(NULL) IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (d): a missing fit is not refused by the rule';
    END IF;
    IF public.screening_fit_ok(jsonb_build_object('category', 'yes')) IS NOT TRUE THEN
      RAISE EXCEPTION 'cursor-c1 file 1 proof (d): the rule refuses a good fit';
    END IF;

    RAISE EXCEPTION 'cursor-c1-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-c1-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-c1f1-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-c1f1-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     OR to_regprocedure('pg_temp.c1_ad(text,text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof: the rollback left a scratch row';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_c1_%') THEN
    RAISE EXCEPTION 'cursor-c1 file 1 proof: the rollback left a scratch policy row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209070000') ON CONFLICT DO NOTHING;
