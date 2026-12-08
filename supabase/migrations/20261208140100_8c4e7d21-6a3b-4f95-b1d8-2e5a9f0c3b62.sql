-- Cursor stage 2, pull request B, part 2 (second half, third task), file 2 of 4 — THE MARKET'S RULEBOOK VERSION DIGESTS THE FORCING WORDS (brief
-- docs/governance/briefs/cursor-stage2-b5.md, Part A; work pack laws 9 and 20).
--   screening_policy_version(text) is redeclared whole (CREATE OR REPLACE, the same signature, flags and grants), byte for byte the landed body
--   (cursor-stage2-b2 file 2; md5 7025d6b5901cea8b8f2dd79885725c16, carriage returns stripped) but for one addition: after the active policy rows
--   of the market and of every market, the digest takes the active words of the market and of every market (each word once, sorted by byte
--   order), joined by chr(30) and set apart from the rows by chr(29). A market with no active word has the digest it had before this file, so
--   nothing moves until a word is typed; a word that is typed, changed, retired or brought back is a new rules version for the markets it applies
--   in (screening_rules_version adds the code's half and is not touched). The redeclared body's md5 is a8fdbb926b232d7cf191965a7d57e946,
--   checked in the proof.
-- Chained after file 1 (the mark 20261208160000); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- K4: the proof's scratch market codes are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208160000') THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 2: the mark 20261208160000 (file 1 of this task) must be applied first';
  END IF;
  IF to_regclass('public.screening_words') IS NULL OR to_regprocedure('public.screening_policy_version(text)') IS NULL
     OR to_regprocedure('public.screening_rules_version(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 2: the word list, the version function or the rules version function is missing';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure)
     IS DISTINCT FROM '7025d6b5901cea8b8f2dd79885725c16' THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 2: the live screening_policy_version body is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_policy_version(p_country text)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT substr(encode(sha256(convert_to(coalesce((
    SELECT string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows, chr(30) ORDER BY p.code COLLATE "C")
      FROM public.screening_policy p
     WHERE p.active AND (p.country_code IS NULL OR p.country_code = p_country)), '') || coalesce((
    SELECT chr(29) || string_agg(x.word, chr(30) ORDER BY x.word COLLATE "C")
      FROM (SELECT DISTINCT w.word FROM public.screening_words w
             WHERE w.active AND (w.country_code IS NULL OR w.country_code = p_country)) x), ''), 'UTF8')), 'hex'), 1, 12)
$function$;
COMMENT ON FUNCTION public.screening_policy_version(text) IS
  'Cursor stage 2 B2 and B5: the first 12 hex characters of the sha256 of a market''s active policy rows (code, kind, refuses, allows by code) and, when it has any, its active forcing words (each once, by byte order). Service role only.';
REVOKE ALL ON FUNCTION public.screening_policy_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_policy_version(text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the function is definer, STABLE, search path public, executable by the service role alone; its body is the one declared; the
--       rules version is still the code's half, a plus sign and the policy version.
--   (b) no word: a market with no active word has the digest of its policy rows alone (the formula of file 2 of cursor-stage2-b2, computed here).
--   (c) the words: a word typed for a market moves that market's version and no other's; a word for every market moves both; the same word for
--       the market and for every market is one word; a retired word and a word of another market move nothing; a changed word moves it; the
--       version is a function of the active words alone (it returns with a word retired and brought back, and two markets with the same
--       active words have the same version).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_w1      text;
  v_w2      text;
  v_msg     text;
  v_want    text;
  v_v0      text;
  v_v1      text;
  v_v2      text;
  v_other0  text;
  v_fn      text := 'public.screening_policy_version(text)';
BEGIN
  -- (a) the object
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (a): the grants or flags of % differ', v_fn;
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM 'a8fdbb926b232d7cf191965a7d57e946' THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (a): the body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b52-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    -- two scratch words: random text of the proof's own, never a word of any category
    v_w1 := 'e2e-mig-w' || substr(v_hex, 1, 12);
    v_w2 := 'e2e-mig-w' || substr(v_hex, 13, 12);

    -- (a) the rules version is the code's half, a plus sign and the policy version
    v_v0 := public.screening_policy_version(v_code);
    IF v_v0 !~ '^[0-9a-f]{12}$' OR public.screening_rules_version('code-half', v_code) IS DISTINCT FROM 'code-half+' || v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (a): the policy version is % or the rules version is not built on it', v_v0;
    END IF;

    -- (b) no word: the digest of the policy rows alone, by the formula the landed body had
    v_want := (SELECT substr(encode(sha256(convert_to(coalesce((
                SELECT string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows, chr(30) ORDER BY p.code COLLATE "C")
                  FROM public.screening_policy p
                 WHERE p.active AND (p.country_code IS NULL OR p.country_code = v_code)), ''), 'UTF8')), 'hex'), 1, 12));
    IF v_v0 IS DISTINCT FROM v_want OR public.screening_policy_version(v_code2) IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (b): a market with no word has % and not the digest of its policy rows alone', v_v0;
    END IF;
    v_other0 := public.screening_policy_version(v_code2);

    -- (c) the words
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w1, v_code);
    v_v1 := public.screening_policy_version(v_code);
    IF v_v1 = v_v0 OR v_v1 !~ '^[0-9a-f]{12}$' OR public.screening_policy_version(v_code2) IS DISTINCT FROM v_other0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): a word of one market did not move that market''s version alone';
    END IF;
    -- the same word for every market is a second row and the same word once for this market, and a first one for the other
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w1, NULL);
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v1 OR public.screening_policy_version(v_code2) = v_other0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): the same word for the market and for every market was not one word, or did not move the other market';
    END IF;
    IF public.screening_policy_version(v_code2) IS DISTINCT FROM v_v1 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): two markets with the same active words have different versions';
    END IF;
    -- e2e-mig- scratch rows only: the market's own row of the word is retired, the word for every market stands
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_w1 AND country_code = v_code;
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v1 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): a retired row moved the version while the same word stands for every market';
    END IF;
    -- e2e-mig- scratch rows only: the word for every market is retired too, so no word stands
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_w1 AND country_code IS NULL;
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v0 OR public.screening_policy_version(v_code2) IS DISTINCT FROM v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): the version did not return to the policy rows alone with every word retired';
    END IF;
    -- e2e-mig- scratch rows only: a word brought back moves the version again, to the value it had
    UPDATE public.screening_words SET active = true, retired_at = NULL WHERE word = v_w1 AND country_code IS NULL;
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v1 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): the version did not return with the word brought back';
    END IF;
    -- a word of the other market moves nothing here; a second word moves it, and two markets with the same two words have the same version
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w2, v_code2);
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v1 OR public.screening_policy_version(v_code2) = v_v1 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): a word of another market moved this market''s version, or did not move its own';
    END IF;
    v_v2 := public.screening_policy_version(v_code2);
    INSERT INTO public.screening_words (word, country_code) VALUES (v_w2, v_code);
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v2 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): two markets with the same active words have different versions after a second word';
    END IF;
    -- e2e-mig- scratch row only: a changed word is a new version
    UPDATE public.screening_words SET word = v_w2 || '-b' WHERE word = v_w2 AND country_code = v_code;
    IF public.screening_policy_version(v_code) = v_v2 OR public.screening_policy_version(v_code) = v_v1 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof (c): a changed word did not move the version';
    END IF;

    RAISE EXCEPTION 'stage2-b5-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b5-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b52-%')
     -- e2e-mig- scratch rows only
     OR EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-w%') THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208160100') ON CONFLICT DO NOTHING;
