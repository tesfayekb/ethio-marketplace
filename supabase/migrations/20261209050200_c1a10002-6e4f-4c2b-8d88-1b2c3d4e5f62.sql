-- Cursor lane C-1, file 2 of 7 — THE POLICY FLOOR KEEPS A PINNED MEANING, AND THE RULES VERSION SALTS ITS WORDS (brief
-- docs/governance/briefs/cursor-c1.md, Part B; INC-1541, INC-1538).
--   1. screening_policy_floor() is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the live body (md5
--      5b29dc4b82d2507889c1c5f1f7bd5540) but for one added refusal: a pinned row whose refuses holds text cannot have it made empty (the raw word is the
--      floor's own, pinnedCode); a pinned row whose refuses is empty today is unchanged. Its new body's md5 is 9a748dda189a50d4b539016c72fcdac2.
--   2. screening_policy_version(text) is redeclared whole as plpgsql (the same signature, volatility and grants), the live body's md5 being
--      a8fdbb926b232d7cf191965a7d57e946: the policy's part is unchanged, the words' part enters as the hash of the secret joined to the words' string instead of the
--      words themselves, and a market with no active word keeps its digest byte for byte; a missing secret raises screeningSecretMissing, so the
--      digest fails closed. Its new body's md5 is 2e0b957fd550d627473717dc03748532.
--   The proof shows each difference is exactly the named insertion and substitution: the new bodies with them put back have the md5 of the bodies
--   they replace.
-- K4: the proof's scratch codes are the proof's own, recorded here. Chained after file 1 (the mark 20261209070000); its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209070000') THEN
    RAISE EXCEPTION 'cursor-c1 file 2: the mark 20261209070000 must be applied first';
  END IF;
  IF to_regclass('public.screening_secret') IS NULL OR to_regprocedure('public.screening_fit_ok(jsonb)') IS NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 2: file 1 of this task (the secret table) must exist';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_floor()'::regprocedure)
     IS DISTINCT FROM '5b29dc4b82d2507889c1c5f1f7bd5540' THEN
    RAISE EXCEPTION 'cursor-c1 file 2: the live body of public.screening_policy_floor is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure)
     IS DISTINCT FROM 'a8fdbb926b232d7cf191965a7d57e946' THEN
    RAISE EXCEPTION 'cursor-c1 file 2: the live body of public.screening_policy_version is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_policy_floor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF TG_LEVEL = 'ROW' THEN
    IF OLD.pinned
       AND (TG_OP = 'DELETE' OR NEW.code IS DISTINCT FROM OLD.code OR NOT NEW.pinned OR NEW.kind IS DISTINCT FROM 'severe'
            OR NOT NEW.active OR NEW.country_code IS NOT NULL) THEN
      RAISE EXCEPTION 'pinnedCode';
    END IF;
    -- INC-1541: a pinned row whose refuses holds text keeps text; one whose refuses is empty today is unchanged
    IF OLD.pinned AND TG_OP = 'UPDATE' AND OLD.refuses <> '' AND NEW.refuses = '' THEN
      RAISE EXCEPTION 'pinnedCode';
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

CREATE OR REPLACE FUNCTION public.screening_policy_version(p_country text)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_secret bytea;
  v_words  text;
BEGIN
  -- INC-1538: the active words of the market and of every market, each once, by byte order; they enter the digest only through the secret's hash
  SELECT string_agg(x.word, chr(30) ORDER BY x.word COLLATE "C") INTO v_words
    FROM (SELECT DISTINCT w.word FROM public.screening_words w
           WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x;
  IF v_words IS NOT NULL THEN
    SELECT s.secret INTO v_secret FROM public.screening_secret s;
    IF v_secret IS NULL THEN
      -- a missing secret fails the digest closed
      RAISE EXCEPTION 'screeningSecretMissing';
    END IF;
  END IF;
  RETURN substr(encode(sha256(convert_to(coalesce((
    SELECT string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows, chr(30) ORDER BY p.code COLLATE "C")
      FROM public.screening_policy p
     WHERE p.active AND (p.country_code IS NULL OR p.country_code = p_country)), '') || coalesce(chr(29) || encode(sha256(v_secret || convert_to(v_words, 'UTF8')), 'hex'), ''), 'UTF8')), 'hex'), 1, 12);
END
$function$;

COMMENT ON FUNCTION public.screening_policy_version(text) IS
  'Cursor lane C-1 (INC-1538): the digest of the rulebook a market is judged by: the policy part, then the hash of the secret joined to the words'' string; a missing secret raises.';
REVOKE ALL ON FUNCTION public.screening_policy_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_policy_version(text) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_policy_floor()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '9a748dda189a50d4b539016c72fcdac2' THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    -- INC-1541: a pinned row whose refuses holds text keeps text; one whose refuses is empty today is unchanged' || chr(10) || '    IF OLD.pinned AND TG_OP = ''UPDATE'' AND OLD.refuses <> '''' AND NEW.refuses = '''' THEN' || chr(10) || '      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    IF TG_OP = ''DELETE'' THEN RETURN OLD; END IF;' || chr(10) || '', ''))) <> 1 * length('      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    -- INC-1541: a pinned row whose refuses holds text keeps text; one whose refuses is empty today is unchanged' || chr(10) || '    IF OLD.pinned AND TG_OP = ''UPDATE'' AND OLD.refuses <> '''' AND NEW.refuses = '''' THEN' || chr(10) || '      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    IF TG_OP = ''DELETE'' THEN RETURN OLD; END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    -- INC-1541: a pinned row whose refuses holds text keeps text; one whose refuses is empty today is unchanged' || chr(10) || '    IF OLD.pinned AND TG_OP = ''UPDATE'' AND OLD.refuses <> '''' AND NEW.refuses = '''' THEN' || chr(10) || '      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    IF TG_OP = ''DELETE'' THEN RETURN OLD; END IF;' || chr(10) || '', '      RAISE EXCEPTION ''pinnedCode'';' || chr(10) || '    END IF;' || chr(10) || '    IF TG_OP = ''DELETE'' THEN RETURN OLD; END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '5b29dc4b82d2507889c1c5f1f7bd5540' THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '2e0b957fd550d627473717dc03748532' THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '' || chr(10) || 'DECLARE' || chr(10) || '  v_secret bytea;' || chr(10) || '  v_words  text;' || chr(10) || 'BEGIN' || chr(10) || '  -- INC-1538: the active words of the market and of every market, each once, by byte order; they enter the digest only through the secret''s hash' || chr(10) || '  SELECT string_agg(x.word, chr(30) ORDER BY x.word COLLATE "C") INTO v_words' || chr(10) || '    FROM (SELECT DISTINCT w.word FROM public.' || 'screening_words w' || chr(10) || '           WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x;' || chr(10) || '  IF v_words IS NOT NULL THEN' || chr(10) || '    SELECT s.secret INTO v_secret FROM public.screening_secret s;' || chr(10) || '    IF v_secret IS NULL THEN' || chr(10) || '      -- a missing secret fails the digest closed' || chr(10) || '      RAISE EXCEPTION ''screeningSecretMissing'';' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '  RETURN substr(encode(sha256(convert_to(coalesce((' || chr(10) || '', ''))) <> 1 * length('' || chr(10) || 'DECLARE' || chr(10) || '  v_secret bytea;' || chr(10) || '  v_words  text;' || chr(10) || 'BEGIN' || chr(10) || '  -- INC-1538: the active words of the market and of every market, each once, by byte order; they enter the digest only through the secret''s hash' || chr(10) || '  SELECT string_agg(x.word, chr(30) ORDER BY x.word COLLATE "C") INTO v_words' || chr(10) || '    FROM (SELECT DISTINCT w.word FROM public.' || 'screening_words w' || chr(10) || '           WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x;' || chr(10) || '  IF v_words IS NOT NULL THEN' || chr(10) || '    SELECT s.secret INTO v_secret FROM public.screening_secret s;' || chr(10) || '    IF v_secret IS NULL THEN' || chr(10) || '      -- a missing secret fails the digest closed' || chr(10) || '      RAISE EXCEPTION ''screeningSecretMissing'';' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '  RETURN substr(encode(sha256(convert_to(coalesce((' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, ', '''') || coalesce(chr(29) || encode(sha256(v_secret || convert_to(v_words, ''UTF8'')), ''hex''), ''''), ''UTF8'')), ''hex''), 1, 12);' || chr(10) || 'END' || chr(10) || '', ''))) <> 1 * length(', '''') || coalesce(chr(29) || encode(sha256(v_secret || convert_to(v_words, ''UTF8'')), ''hex''), ''''), ''UTF8'')), ''hex''), 1, 12);' || chr(10) || 'END' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: change 2 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, ', '''') || coalesce(chr(29) || encode(sha256(v_secret || convert_to(v_words, ''UTF8'')), ''hex''), ''''), ''UTF8'')), ''hex''), 1, 12);' || chr(10) || 'END' || chr(10) || '', ', '''') || coalesce((' || chr(10) || '    SELECT chr(29) || string_agg(x.word, chr(30) ORDER BY x.word COLLATE "C")' || chr(10) || '      FROM (SELECT DISTINCT w.word FROM public.' || 'screening_words w' || chr(10) || '             WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x), ''''), ''UTF8'')), ''hex''), 1, 12)' || chr(10) || '');
  v_src := replace(v_src, '' || chr(10) || 'DECLARE' || chr(10) || '  v_secret bytea;' || chr(10) || '  v_words  text;' || chr(10) || 'BEGIN' || chr(10) || '  -- INC-1538: the active words of the market and of every market, each once, by byte order; they enter the digest only through the secret''s hash' || chr(10) || '  SELECT string_agg(x.word, chr(30) ORDER BY x.word COLLATE "C") INTO v_words' || chr(10) || '    FROM (SELECT DISTINCT w.word FROM public.' || 'screening_words w' || chr(10) || '           WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x;' || chr(10) || '  IF v_words IS NOT NULL THEN' || chr(10) || '    SELECT s.secret INTO v_secret FROM public.screening_secret s;' || chr(10) || '    IF v_secret IS NULL THEN' || chr(10) || '      -- a missing secret fails the digest closed' || chr(10) || '      RAISE EXCEPTION ''screeningSecretMissing'';' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '  RETURN substr(encode(sha256(convert_to(coalesce((' || chr(10) || '', '' || chr(10) || '  SELECT substr(encode(sha256(convert_to(coalesce((' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'a8fdbb926b232d7cf191965a7d57e946' THEN
    RAISE EXCEPTION 'cursor-c1 file 2 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the floor is the trigger function it was (definer, volatile, the search path pinned, closed to the browser roles); the digest
--       function is plpgsql, stable, definer, the search path pinned, the service role's alone; both bodies are the ones declared.
--   (b) the floor: a scratch pinned row with text refuses to have its refuses made empty (pinnedCode, row unchanged) and accepts another text; a
--       scratch pinned row whose refuses is empty accepts a write that leaves it empty, accepts text, and refuses it made empty again; the older
--       refusals stand (a delete, a code change, a cleared pin, a kind, activity or market change, each pinnedCode); a row that is not pinned
--       has its text emptied.
--   (c) the digest: a scratch market with no active word keeps the digest the old body gave (the policy part alone, computed here as the old body
--       computed it); a scratch word moves it, and the words' string alone no longer gives it; with a scratch secret of the proof's own (the real
--       table parked under a scratch name, a scratch table in its place) the digest is exactly the hash of the secret joined to the words' string
--       over the policy part, another secret gives another digest, two words are joined by byte order, a retired word leaves, and with the secret
--       gone a market with words raises screeningSecretMissing while a market with none still answers.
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
  v_fn      text;
  v_got     text;
  v_want    text;
  v_sql     text;
  v_pp      text;
  v_pp2     text;
  v_d0      text;
  v_d1      text;
  v_d2      text;
  v_wa      text;
  v_wb      text;
  v_secret  bytea;
  v_secret2 bytea;
BEGIN
  -- (a) the objects
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_policy_floor()'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_policy_floor()'::regprocedure, 'EXECUTE') IS DISTINCT FROM false
     OR has_function_privilege('authenticated', 'public.screening_policy_floor()'::regprocedure, 'EXECUTE') IS DISTINCT FROM false
     OR has_function_privilege('service_role', 'public.screening_policy_floor()'::regprocedure, 'EXECUTE') IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'cursor-c1 file 2 proof (a): the grants of public.screening_policy_floor differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.screening_policy_floor()'::regprocedure)
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
               FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-c1 file 2 proof (a): the flags of the floor or of the digest function differ';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_policy_version(text)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_policy_version(text)'::regprocedure, 'EXECUTE') IS DISTINCT FROM false
     OR has_function_privilege('authenticated', 'public.screening_policy_version(text)'::regprocedure, 'EXECUTE') IS DISTINCT FROM false
     OR has_function_privilege('service_role', 'public.screening_policy_version(text)'::regprocedure, 'EXECUTE') IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'cursor-c1 file 2 proof (a): the grants of public.screening_policy_version differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_policy_floor()'::regprocedure), chr(13), '')) IS DISTINCT FROM '9a748dda189a50d4b539016c72fcdac2'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '2e0b957fd550d627473717dc03748532' THEN
    RAISE EXCEPTION 'cursor-c1 file 2 proof (a): a body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-c1f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 2 proof: a scratch market has no anchor'; END IF;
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
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-c1f2-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-c1f2 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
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

    -- (b) the floor: scratch rows, every refusal read as the floor raises it
    INSERT INTO public.screening_policy (code, kind, refuses, allows, pinned) VALUES ('e2e_mig_c1_pin', 'severe', 'scratch refusal', 'scratch allowance', true);
    INSERT INTO public.screening_policy (code, kind, refuses, allows, pinned) VALUES ('e2e_mig_c1_pin0', 'severe', '', '', true);
    INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES ('e2e_mig_c1_free', 'rule', 'scratch text', 'scratch allowance');
    FOR v_sql, v_want IN VALUES
      ('UPDATE public.screening_policy SET refuses = '''', allows = '''' WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      ('DELETE FROM public.screening_policy WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET code = ''e2e_mig_c1_pin2'' WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET pinned = false WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET kind = ''rule'' WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET active = false WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      (format('UPDATE public.screening_policy SET country_code = %L WHERE code = ''e2e_mig_c1_pin''', v_code), 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET refuses = ''x'', allows = '''' WHERE code = ''e2e_mig_c1_pin''', 'accepted'),
      ('UPDATE public.screening_policy SET refuses = '''', allows = '''' WHERE code = ''e2e_mig_c1_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET refuses = '''' WHERE code = ''e2e_mig_c1_pin0''', 'accepted'),
      ('UPDATE public.screening_policy SET refuses = ''text'' WHERE code = ''e2e_mig_c1_pin0''', 'accepted'),
      ('UPDATE public.screening_policy SET refuses = '''', allows = '''' WHERE code = ''e2e_mig_c1_pin0''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET refuses = '''', allows = '''' WHERE code = ''e2e_mig_c1_free''', 'accepted')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-c1 file 2 proof (b): % answered % (wanted %)', left(v_sql, 100), v_got, v_want;
      END IF;
    END LOOP;
    IF (SELECT p.refuses FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_pin') IS DISTINCT FROM 'x'
       OR (SELECT p.refuses FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_pin0') IS DISTINCT FROM 'text'
       OR (SELECT p.refuses FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_free') IS DISTINCT FROM '' THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (b): a refused write changed a pinned row, or an accepted one did not land';
    END IF;

    -- (c) the digest
    -- the policy part as the old body computed it: the active rows of the market and of every market
    SELECT coalesce(string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows, chr(30) ORDER BY p.code COLLATE "C"), '')
      INTO v_pp FROM public.screening_policy p WHERE p.active AND (p.country_code IS NULL OR p.country_code = v_code);
    -- the premise of the equality below: no real word is active (the proof reads no real word's text; this reads that one is there, by the key's
    -- negation, e2e-mig-)
    IF EXISTS (SELECT 1 FROM public.screening_words w WHERE w.active AND w.word NOT LIKE 'e2e-mig-%') THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a real word is active; the digest equality is proven on a list with none';
    END IF;
    v_d0 := public.screening_policy_version(v_code);
    IF v_d0 IS DISTINCT FROM substr(encode(sha256(convert_to(v_pp, 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a market with no active word does not keep the digest the old body gave';
    END IF;
    v_wa := 'e2e-mig-c1wa' || substr(v_hex, 1, 10);
    v_wb := 'e2e-mig-c1wb' || substr(v_hex, 11, 10);
    -- e2e-mig- scratch rows only
    INSERT INTO public.screening_words (word, country_code) VALUES (v_wa, v_code);
    v_d1 := public.screening_policy_version(v_code);
    IF v_d1 = v_d0 THEN RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a word typed did not move the digest'; END IF;
    IF v_d1 = substr(encode(sha256(convert_to(v_pp || chr(29) || v_wa, 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): the words'' string alone still gives the digest';
    END IF;
    SELECT coalesce(string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows, chr(30) ORDER BY p.code COLLATE "C"), '')
      INTO v_pp2 FROM public.screening_policy p WHERE p.active AND (p.country_code IS NULL OR p.country_code = v_code2);
    IF public.screening_policy_version(v_code2) IS DISTINCT FROM substr(encode(sha256(convert_to(v_pp2, 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a word of another market moved this market''s digest';
    END IF;

    -- the real secret parked under a scratch name, a scratch table of the proof's own in its place
    ALTER TABLE public.screening_secret RENAME TO e2e_mig_c1_secret_parked;
    CREATE TABLE public.screening_secret (singleton boolean PRIMARY KEY DEFAULT true, secret bytea NOT NULL);
    v_secret := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
    v_secret2 := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
    INSERT INTO public.screening_secret (secret) VALUES (v_secret);
    v_d1 := public.screening_policy_version(v_code);
    IF v_d1 IS DISTINCT FROM substr(encode(sha256(convert_to(v_pp || chr(29) || encode(sha256(v_secret || convert_to(v_wa, 'UTF8')), 'hex'), 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): the digest is not the hash of the secret joined to the words'' string over the policy part';
    END IF;
    UPDATE public.screening_secret SET secret = v_secret2 WHERE singleton;
    v_d2 := public.screening_policy_version(v_code);
    IF v_d2 = v_d1 OR v_d2 IS DISTINCT FROM substr(encode(sha256(convert_to(v_pp || chr(29) || encode(sha256(v_secret2 || convert_to(v_wa, 'UTF8')), 'hex'), 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): another secret did not give another digest';
    END IF;
    -- two words are joined by byte order
    -- e2e-mig- scratch rows only
    INSERT INTO public.screening_words (word, country_code) VALUES (v_wb, NULL);
    IF public.screening_policy_version(v_code) IS DISTINCT FROM
       substr(encode(sha256(convert_to(v_pp || chr(29) || encode(sha256(v_secret2 || convert_to(v_wa || chr(30) || v_wb, 'UTF8')), 'hex'), 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): two words are not joined by byte order';
    END IF;
    -- a retired word leaves the string
    -- e2e-mig- scratch rows only
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_wa;
    IF public.screening_policy_version(v_code) IS DISTINCT FROM
       substr(encode(sha256(convert_to(v_pp || chr(29) || encode(sha256(v_secret2 || convert_to(v_wb, 'UTF8')), 'hex'), 'UTF8')), 'hex'), 1, 12) THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a retired word is still in the string';
    END IF;
    -- the secret gone: a market with a word fails closed, a market with none answers
    TRUNCATE public.screening_secret;
    BEGIN
      v_got := public.screening_policy_version(v_code);
      v_got := 'answered';
    EXCEPTION WHEN OTHERS THEN
      v_got := SQLSTATE || ':' || SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'P0001:screeningSecretMissing' THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a market with a word and no secret answered %', v_got;
    END IF;
    -- e2e-mig- scratch rows only
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_wb;
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_d0 THEN
      RAISE EXCEPTION 'cursor-c1 file 2 proof (c): a market with no active word and no secret did not answer its digest';
    END IF;
    DROP TABLE public.screening_secret;

    RAISE EXCEPTION 'cursor-c1-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-c1-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-c1f2-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other) OR email LIKE 'e2e-mig-c1f2-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     OR to_regprocedure('pg_temp.c1_ad(text,text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 2 proof: the rollback left a scratch row';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_c1_%')
     OR EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-c1w%')
     OR to_regclass('public.e2e_mig_c1_secret_parked') IS NOT NULL
     OR to_regclass('public.screening_secret') IS NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 2 proof: the rollback left a scratch row, or the secret table is not back';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209070100') ON CONFLICT DO NOTHING;
