-- e2e-areas: admin-screening, admin-safety, admin-categories
-- Cursor judges-net, file 2 of 2 — A MARKET'S OWN NAMES FOR WHAT A RULE REFUSES, and a door with no caller goes
-- (brief docs/governance/briefs/cursor-judges-net.md, contracts J2 and J4; INC-1959 b and c, INC-1969).
--   1. screening_policy_names: the names of a code, for every market (NULL) or for one; service-only, born empty.
--   2. screening_code_names: the one text of them for a market (every market's, then the market's).
--   3. screening_rulebook: each line gains names. screening_policy_version: a code's line gains them ONLY where there
--      are some, so with no row every version stays byte for byte what it was.
--   4. admin_screening_policy: each code gains names. admin_set_screening_names (screening:policy) writes them; its
--      audit action screening.policy_names is a changed screening setting.
--   5. DROP admin_set_country_exclusions(uuid, text[]): the console writes the whole scope through
--      admin_set_category_markets.
-- Chained after file 1 (the mark 20261230140000); its own mark is the last line. Proofs on scratch rows only.

-- >>> BEGIN PRE-CHECK
DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230140000') THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: the mark 20261230140000 (file 1) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230140100') THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: already applied';
  END IF;
  IF to_regclass('public.screening_policy_names') IS NOT NULL
     OR to_regprocedure('public.screening_code_names(text,text)') IS NOT NULL
     OR to_regprocedure('public.admin_set_screening_names(text,character,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_rulebook(text)'::regprocedure)
     IS DISTINCT FROM '4e93f9e4f598929fbbc90f4903baa379' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: the live screening_rulebook body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure)
     IS DISTINCT FROM '2e0b957fd550d627473717dc03748532' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: the live screening_policy_version body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_policy()'::regprocedure)
     IS DISTINCT FROM '07edffc6e0e12f41f0580d341bbd07e6' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: the live admin_screening_policy body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_set_country_exclusions(uuid,text[])'::regprocedure)
     IS DISTINCT FROM 'd6a2b85c0f7899b4f1dc0ea3d558eaca' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2: the live admin_set_country_exclusions body is not the one this file drops';
  END IF;
END $pre$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the names
CREATE TABLE public.screening_policy_names (
  code         text        NOT NULL
                           CONSTRAINT screening_policy_names_code_fkey REFERENCES public.screening_policy (code)
                           ON UPDATE CASCADE ON DELETE CASCADE,
  country_code char(2)     NULL
                           CONSTRAINT screening_policy_names_country_fkey REFERENCES public.markets (country_code)
                           ON DELETE CASCADE,
  names        text        NOT NULL
                           CONSTRAINT screening_policy_names_names_check
                           CHECK (char_length(names) BETWEEN 1 AND 400 AND names !~ '[[:cntrl:]]'),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_policy_names_code_country_key UNIQUE NULLS NOT DISTINCT (code, country_code)
);
COMMENT ON TABLE public.screening_policy_names IS
  'Cursor judges-net (INC-1959 c): the names people use for what a policy code refuses, for every market (NULL) or for one. The first screening judge reads them; staff write them through admin_set_screening_names. Service-only.';
CREATE INDEX screening_policy_names_country_idx ON public.screening_policy_names (country_code);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.screening_policy_names
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER screening_policy_names_updated_at BEFORE UPDATE ON public.screening_policy_names
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.screening_policy_names FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_policy_names TO service_role;
ALTER TABLE public.screening_policy_names ENABLE ROW LEVEL SECURITY;
CREATE POLICY "screening_policy_names_deny_select" ON public.screening_policy_names FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "screening_policy_names_deny_insert" ON public.screening_policy_names FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "screening_policy_names_deny_update" ON public.screening_policy_names FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "screening_policy_names_deny_delete" ON public.screening_policy_names FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 2. the one text of a code's names for a market
CREATE FUNCTION public.screening_code_names(p_code text, p_country text)
RETURNS text
LANGUAGE sql
STABLE
SET search_path = public
AS $function$
  SELECT coalesce(string_agg(n.names, ', ' ORDER BY n.country_code NULLS FIRST), '')
    FROM public.screening_policy_names n
   WHERE n.code = p_code AND (n.country_code IS NULL OR n.country_code = p_country)
$function$;
COMMENT ON FUNCTION public.screening_code_names(text, text) IS
  'Cursor judges-net (INC-1959 c): a code''s names for a market — every market''s row, then the market''s, joined by a comma and a space; the empty text with neither. The rulebook and the policy version read this one text. Service only.';
REVOKE ALL ON FUNCTION public.screening_code_names(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_code_names(text, text) TO service_role;

-- ------------------------------------------------------------ 3. the rulebook and the policy version, whole
CREATE OR REPLACE FUNCTION public.screening_rulebook(p_country text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  RETURN (
        SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'refuses', p.refuses, 'allows', p.allows, 'names', public.screening_code_names(p.code, p_country)) ORDER BY p.code COLLATE "C"), '[]'::jsonb)
          FROM public.screening_policy p
         WHERE p.active AND p.refuses <> '' AND (p.country_code IS NULL OR p.country_code = p_country));
END
$function$;
COMMENT ON FUNCTION public.screening_rulebook(text) IS
  'Cursor stage 2 B7, judges-net: the rulebook a pass reads for a market — its active policy lines that refuse something, those of every market and those of that market, by code, each with the market''s names for it. The one text the claim and a test run''s claim share. Service role only.';
REVOKE ALL ON FUNCTION public.screening_rulebook(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_rulebook(text) TO service_role;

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
    SELECT string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows || coalesce(chr(31) || nullif(public.screening_code_names(p.code, p_country), ''), ''), chr(30) ORDER BY p.code COLLATE "C")
      FROM public.screening_policy p
     WHERE p.active AND (p.country_code IS NULL OR p.country_code = p_country)), '') || coalesce(chr(29) || encode(sha256(v_secret || convert_to(v_words, 'UTF8')), 'hex'), ''), 'UTF8')), 'hex'), 1, 12);
END
$function$;
COMMENT ON FUNCTION public.screening_policy_version(text) IS
  'Cursor lane C-1 (INC-1538), judges-net: the digest of the rulebook a market is judged by: the policy part (a code''s names where there are some), then the hash of the secret joined to the words'' string; a missing secret raises.';
REVOKE ALL ON FUNCTION public.screening_policy_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_policy_version(text) TO service_role;

-- ------------------------------------------------------------ 4. the staff's reader and writer
CREATE OR REPLACE FUNCTION public.admin_screening_policy()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: every policy code with its kind, its market and whether it is active. B3, Part D: and its meaning (what it refuses, what
  -- stays allowed) and whether it is pinned.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'kind', p.kind, 'country', p.country_code, 'active', p.active,
                                                      'refuses', p.refuses, 'allows', p.allows, 'pinned', p.pinned,
                                                      'names', coalesce((
                                                        SELECT jsonb_agg(jsonb_build_object('country', n.country_code, 'names', n.names)
                                                                         ORDER BY n.country_code NULLS FIRST)
                                                          FROM public.screening_policy_names n
                                                         WHERE n.code = p.code
                                                           AND (n.country_code IS NULL OR v_ctx.countries IS NULL OR n.country_code = ANY (v_ctx.countries))), '[]'::jsonb))
                            ORDER BY p.kind, p.code), '[]'::jsonb)
    INTO v_answer
    FROM public.screening_policy p
   WHERE p.country_code IS NULL OR v_ctx.countries IS NULL OR p.country_code = ANY (v_ctx.countries);
  RETURN v_answer;
END $function$;
REVOKE ALL ON FUNCTION public.admin_screening_policy() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_policy() TO authenticated, service_role;

CREATE FUNCTION public.admin_set_screening_names(p_code text, p_country character, p_names text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_names  text := btrim(coalesce(p_names, ''));
  v_policy public.screening_policy%ROWTYPE;
  v_old    text;
BEGIN
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  SELECT * INTO v_policy FROM public.screening_policy p WHERE p.code = p_code FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownCode'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN
    PERFORM public.door_refuse('unknownMarket');
  END IF;
  IF p_country IS NOT NULL AND v_policy.country_code IS NOT NULL AND p_country <> v_policy.country_code THEN
    PERFORM public.door_refuse('badValue', 'country');
  END IF;
  -- blank names take a row away, whatever the code now refuses
  IF v_names <> '' AND (char_length(v_names) > 400 OR v_names ~ '[[:cntrl:]]' OR v_policy.refuses = '') THEN
    PERFORM public.door_refuse('badValue', 'names');
  END IF;
  SELECT n.names INTO v_old FROM public.screening_policy_names n
   WHERE n.code = p_code AND n.country_code IS NOT DISTINCT FROM p_country;
  IF v_names = '' THEN
    DELETE FROM public.screening_policy_names n WHERE n.code = p_code AND n.country_code IS NOT DISTINCT FROM p_country;
  ELSE
    INSERT INTO public.screening_policy_names (code, country_code, names) VALUES (p_code, p_country, v_names)
    ON CONFLICT ON CONSTRAINT screening_policy_names_code_country_key DO UPDATE SET names = EXCLUDED.names;
  END IF;
  PERFORM public.log_audit('screening.policy_names', 'screening_policy', p_code,
    jsonb_build_object('code', p_code, 'country', p_country, 'reason', v_reason,
                       'old', jsonb_build_object('names', coalesce(v_old, '')),
                       'new', jsonb_build_object('names', v_names)));
  RETURN jsonb_build_object('ok', true, 'code', p_code);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_names', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_screening_names(text, character, text, text) IS
  'Cursor judges-net: the names a market (or every market) uses for what a code refuses, for screening:policy (second factor); blank names take the row away.';
REVOKE ALL ON FUNCTION public.admin_set_screening_names(text, character, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_names(text, character, text, text) TO authenticated, service_role;

INSERT INTO public.notice_audit_actions (action) VALUES ('screening.policy_names') ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------ 5. the door with no caller
DROP FUNCTION public.admin_set_country_exclusions(uuid, text[]);

-- >>> BEGIN POST-CHECK
DO $post$
DECLARE
  v_src text;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_code_names(text,text)'::regprocedure)
     IS DISTINCT FROM 'c20710d84169362a9b9ecf3fd09da12e' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 post: screening_code_names is not the body this file declares';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_rulebook(text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '2bb47335cef02d78e1f0ce2f9630ce8f'
     OR md5(replace(v_src, ', ''names'', public.screening_code_names(p.code, p_country)', ''))
        IS DISTINCT FROM '4e93f9e4f598929fbbc90f4903baa379' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 post: screening_rulebook is not the old body with names added';
  END IF;
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '73d34a9bbc98e687772e7d2b29f592b9'
     OR md5(replace(v_src, ' || coalesce(chr(31) || nullif(public.screening_code_names(p.code, p_country), ''''), '''')', ''))
        IS DISTINCT FROM '2e0b957fd550d627473717dc03748532' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 post: screening_policy_version is not the old body with names added';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_policy()'::regprocedure)
     IS DISTINCT FROM '4cf7314b805ede8c2745e9c10045e339'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = 'public.admin_set_screening_names(text,character,text,text)'::regprocedure)
        IS DISTINCT FROM '01704a343c941f859072f61e59a64959' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 post: a policy door is not the body this file declares';
  END IF;
  IF to_regprocedure('public.admin_set_country_exclusions(uuid,text[])') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace
                 AND strpos(p.prosrc, 'admin_set_country_exclusions(') > 0) THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 post: the dropped door still stands or is still called';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.notice_audit_actions a WHERE a.action = 'screening.policy_names') THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 post: screening.policy_names is not a told setting';
  END IF;
END $post$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF names
--   (a) headers and grants; the table closed to the browser; its keys cascade.
--   (b) with no row: the rulebook's names are empty and a market's version is the old body's (a temporary copy of it,
--       held to the old md5).
--   (c) a member, a view-only holder and a session without its second step are refused; each refusal writes nothing.
--   (d) a row for every market moves both scratch markets; a market's row moves it alone, after every market's; a market's
--       own code; blank takes each away and the version returns; the audit rows; the reader's filter by a caller's markets.
CREATE FUNCTION pg_temp.e2e_mig_cjn_old_version(p_country text)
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
REVOKE ALL ON FUNCTION pg_temp.e2e_mig_cjn_old_version(text) FROM PUBLIC;

DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_free   text[];
  v_code   character(2);
  v_code2  character(2);
  v_none   character(2);
  v_tag    text;
  v_pol    text;
  v_polm   text;
  v_pole   text;
  v_u_m    uuid := gen_random_uuid();
  v_u_v    uuid := gen_random_uuid();
  v_u_s    uuid := gen_random_uuid();
  v_r_v    uuid;
  v_r_s    uuid;
  v_fn     text;
  v_msg    text;
  v_state  text;
  v_answer jsonb;
  v_line   jsonb;
  v_v0     text;
  v_w0     text;
  v_v1     text;
  v_w1     text;
  v_bad    text[];
  v_i      integer;
BEGIN
  v_tag := 'e2e-mig-cjn2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_pol := 'e2e_mig_cjn2_' || substr(v_hex, 11, 10);
  v_polm := 'e2e_mig_cjn2m_' || substr(v_hex, 11, 10);
  v_pole := 'e2e_mig_cjn2e_' || substr(v_hex, 11, 10);

  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.screening_code_names(text,text)', 'public.screening_rulebook(text)',
      'public.screening_policy_version(text)'] LOOP
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (a): %''s grants differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.admin_screening_policy()',
      'public.admin_set_screening_names(text,character,text,text)'] LOOP
    IF (SELECT NOT p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;
  IF has_table_privilege('anon', 'public.screening_policy_names', 'SELECT')
     OR has_table_privilege('authenticated', 'public.screening_policy_names', 'SELECT')
     OR has_table_privilege('authenticated', 'public.screening_policy_names', 'INSERT')
     OR has_table_privilege('authenticated', 'public.screening_policy_names', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.screening_policy_names', 'DELETE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.screening_policy_names'::regclass) THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 proof (a): screening_policy_names is open to a browser role';
  END IF;
  IF (SELECT count(*) FROM pg_constraint c WHERE c.conrelid = 'public.screening_policy_names'::regclass AND c.contype = 'f'
        AND ((c.conname = 'screening_policy_names_code_fkey' AND c.confupdtype = 'c' AND c.confdeltype = 'c')
             OR (c.conname = 'screening_policy_names_country_fkey' AND c.confdeltype = 'c'))) <> 2 THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 proof (a): the keys do not cascade';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'pg_temp.e2e_mig_cjn_old_version(text)'::regprocedure)
     IS DISTINCT FROM '2e0b957fd550d627473717dc03748532' THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 proof (b): the temporary copy is not the old version body';
  END IF;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_code2 := v_free[1];
    v_code := v_free[2];
    v_none := v_free[3];
    IF v_none IS NULL THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof: no free scratch codes';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || '-2', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.screening_policy (code, kind, country_code, refuses, allows) VALUES
      (v_pol, 'rule', NULL, 'scratch refusal', ''),
      (v_polm, 'rule', v_code, 'scratch market refusal', ''),
      (v_pole, 'rule', NULL, '', '');

    -- (b) no row: the key is there and empty, and the versions are the old body's
    SELECT e INTO v_line FROM jsonb_array_elements(public.screening_rulebook(v_code::text)) e WHERE e ->> 'code' = v_pol;
    IF v_line IS DISTINCT FROM jsonb_build_object('code', v_pol, 'refuses', 'scratch refusal', 'allows', '', 'names', '') THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (b): a line with no names differs (%)', v_line;
    END IF;
    v_v0 := public.screening_policy_version(v_code::text);
    v_w0 := public.screening_policy_version(v_code2::text);
    IF v_v0 IS DISTINCT FROM pg_temp.e2e_mig_cjn_old_version(v_code::text)
       OR v_w0 IS DISTINCT FROM pg_temp.e2e_mig_cjn_old_version(v_code2::text) THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (b): with no row a version moved';
    END IF;

    -- (c) scratch accounts: a member, a view-only holder of one market, a policy holder
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_u_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u_v, v_tag || '-v@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-s', v_tag) RETURNING id INTO v_r_s;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'view'), (v_r_s, 'view'), (v_r_s, 'policy')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'screening'
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id WHERE o.id IN (v_r_v, v_r_s) AND o.name LIKE 'e2e-mig-%') <> 3 THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (c): a screening permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_u_v, v_r_v, 'country', v_code);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_s, v_r_s, 'global');
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_u_m, 'staff_config', 1000),
      (v_u_v, 'staff_config', 1000), (v_u_s, 'staff_config', 1000);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_s]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_s]) u;

    FOREACH v_i IN ARRAY ARRAY[1, 2] LOOP
      IF v_i = 1 THEN
        PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_m::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
      ELSE
        PERFORM set_config('request.jwt.claims',
          json_build_object('sub', v_u_v::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_v::text)::text, true);
      END IF;
      IF public.admin_set_screening_names(v_pol, NULL, 'scratch name', 'scratch note') ->> 'message'
         IS DISTINCT FROM 'permissionDenied' THEN
        RAISE EXCEPTION 'cursor-judges-net file 2 proof (c): caller % was not refused the writer', v_i;
      END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_s::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_state := NULL;
    BEGIN
      PERFORM public.admin_set_screening_names(v_pol, NULL, 'scratch name', 'scratch note');
    EXCEPTION WHEN OTHERS THEN v_state := SQLSTATE;
    END;
    IF v_state IS DISTINCT FROM 'P0009' THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (c): the writer asked no second step (%)', v_state;
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_u_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_s::text)::text, true);
    v_bad := ARRAY[
      public.admin_set_screening_names(v_pol, NULL, 'scratch name', ' ') ->> 'message',
      public.admin_set_screening_names(v_pol, NULL, 'scratch name', repeat('n', 501)) ->> 'message',
      public.admin_set_screening_names(v_pol || 'x', NULL, 'scratch name', 'scratch note') ->> 'message',
      public.admin_set_screening_names(v_pol, v_none, 'scratch name', 'scratch note') ->> 'message',
      public.admin_set_screening_names(v_polm, v_code2, 'scratch name', 'scratch note') ->> 'message',
      public.admin_set_screening_names(v_pol, NULL, repeat('n', 401), 'scratch note') ->> 'message',
      public.admin_set_screening_names(v_pol, NULL, 'scratch' || chr(10) || 'name', 'scratch note') ->> 'message',
      public.admin_set_screening_names(v_pole, NULL, 'scratch name', 'scratch note') ->> 'message'];
    IF v_bad IS DISTINCT FROM ARRAY['noteRequired', 'noteTooLong', 'unknownCode', 'unknownMarket', 'badValue:country',
         'badValue:names', 'badValue:names', 'badValue:names'] THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (c): the refusals differ: %', v_bad;
    END IF;
    IF EXISTS (SELECT 1 FROM public.screening_policy_names n WHERE n.code IN (v_pol, v_polm, v_pole))
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.policy_names' AND a.actor_id IN (v_u_m, v_u_v, v_u_s)) THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (c): a refusal wrote';
    END IF;

    -- (d) every market's row moves both scratch markets
    v_answer := public.admin_set_screening_names(v_pol, NULL, '  every name  ', 'scratch note');
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true, 'code', v_pol) THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): the writer answered %', v_answer;
    END IF;
    v_v1 := public.screening_policy_version(v_code::text);
    v_w1 := public.screening_policy_version(v_code2::text);
    IF v_v1 IS NOT DISTINCT FROM v_v0 OR v_w1 IS NOT DISTINCT FROM v_w0
       OR public.screening_code_names(v_pol, v_code::text) IS DISTINCT FROM 'every name'
       OR public.screening_code_names(v_pol, v_code2::text) IS DISTINCT FROM 'every name' THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): every market''s row did not reach both markets';
    END IF;
    -- a market's row comes after it, and moves that market alone
    v_answer := public.admin_set_screening_names(v_pol, v_code, 'market name', 'scratch note');
    SELECT e INTO v_line FROM jsonb_array_elements(public.screening_rulebook(v_code::text)) e WHERE e ->> 'code' = v_pol;
    IF v_line ->> 'names' IS DISTINCT FROM 'every name, market name'
       OR (SELECT e ->> 'names' FROM jsonb_array_elements(public.screening_rulebook(v_code2::text)) e WHERE e ->> 'code' = v_pol)
          IS DISTINCT FROM 'every name' THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): the two rows are not in order (%)', v_line;
    END IF;
    IF public.screening_policy_version(v_code::text) IS NOT DISTINCT FROM v_v1
       OR public.screening_policy_version(v_code2::text) IS DISTINCT FROM v_w1 THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): a market''s row did not move its own version alone';
    END IF;
    -- the market's own code takes a row for its market
    v_answer := public.admin_set_screening_names(v_polm, v_code, 'own name', 'scratch note');
    IF v_answer ->> 'ok' <> 'true' OR public.screening_code_names(v_polm, v_code::text) IS DISTINCT FROM 'own name' THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): a market''s own code took no names (%)', v_answer;
    END IF;

    -- the reader: every market's row first; a holder of one market sees every market's row and its own
    v_answer := public.admin_set_screening_names(v_pol, v_code2, 'other name', 'scratch note');
    SELECT e -> 'names' INTO v_line FROM jsonb_array_elements(public.admin_screening_policy()) e WHERE e ->> 'code' = v_pol;
    IF v_line IS DISTINCT FROM jsonb_build_array(
         jsonb_build_object('country', NULL, 'names', 'every name'),
         jsonb_build_object('country', v_code2, 'names', 'other name'),
         jsonb_build_object('country', v_code, 'names', 'market name')) THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): the reader''s names differ (%)', v_line;
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_u_v::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_v::text)::text, true);
    SELECT e -> 'names' INTO v_line FROM jsonb_array_elements(public.admin_screening_policy()) e WHERE e ->> 'code' = v_pol;
    IF v_line IS DISTINCT FROM jsonb_build_array(
         jsonb_build_object('country', NULL, 'names', 'every name'),
         jsonb_build_object('country', v_code, 'names', 'market name')) THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): a scoped holder''s names differ (%)', v_line;
    END IF;
    IF (SELECT e -> 'names' FROM jsonb_array_elements(public.admin_screening_policy()) e WHERE e ->> 'code' = v_pole)
       IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): a code with no names does not answer an empty list';
    END IF;

    -- blank takes a row away, and the version returns
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_u_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u_s::text)::text, true);
    v_answer := public.admin_set_screening_names(v_pol, v_code2, '', 'scratch note');
    v_answer := public.admin_set_screening_names(v_polm, v_code, NULL, 'scratch note');
    v_answer := public.admin_set_screening_names(v_pol, v_code, '   ', 'scratch note');
    IF public.screening_policy_version(v_code::text) IS DISTINCT FROM v_v1
       OR public.screening_policy_version(v_code2::text) IS DISTINCT FROM v_w1 THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): a blank did not take a market''s row away';
    END IF;
    v_answer := public.admin_set_screening_names(v_pol, NULL, '', 'scratch note');
    IF EXISTS (SELECT 1 FROM public.screening_policy_names n WHERE n.code IN (v_pol, v_polm))
       OR public.screening_policy_version(v_code::text) IS DISTINCT FROM v_v0
       OR public.screening_policy_version(v_code2::text) IS DISTINCT FROM v_w0 THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): the version did not return with the rows gone';
    END IF;
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_names' AND a.actor_id = v_u_s) <> 8
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_names' AND a.entity_id = v_pol
             AND a.actor_id = v_u_s AND a.meta = jsonb_build_object('code', v_pol, 'country', v_code, 'reason', 'scratch note',
               'old', jsonb_build_object('names', 'market name'), 'new', jsonb_build_object('names', ''))) <> 1 THEN
      RAISE EXCEPTION 'cursor-judges-net file 2 proof (d): the audit rows differ';
    END IF;

    RAISE EXCEPTION 'cursor-judges-net-f2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-judges-net-f2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code IN (v_pol, v_polm, v_pole)) THEN
    RAISE EXCEPTION 'cursor-judges-net file 2 proof: a scratch row is left';
  END IF;
END $proof$;
DROP FUNCTION pg_temp.e2e_mig_cjn_old_version(text);
-- <<< END PROOF names

INSERT INTO public.migration_marks (version) VALUES ('20261230140100') ON CONFLICT DO NOTHING;
