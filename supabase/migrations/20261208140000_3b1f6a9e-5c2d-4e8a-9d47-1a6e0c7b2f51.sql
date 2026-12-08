-- Cursor stage 2, pull request B, part 2 (second half, third task), file 1 of 4 — THE FORCING WORD LIST: ITS TABLE, BORN CLOSED (brief
-- docs/governance/briefs/cursor-stage2-b5.md, Part A; docs/governance/stage2-spec.md :122 and :139).
--   A short list of words for the severe categories forces the second AI; it never refuses by itself. The list lives in one closed table:
--   1. screening_word_ok(text) — the one predicate of "a word in its cleaned, lower-case form": 2 to 64 characters, in Unicode NFKC form, lower
--      case, no white space at either end, no control or invisible character. The table's check and the writer door (file 4) both call it.
--   2. screening_words — one row per word and market (a market, or NULL for every market), active or retired with who and when. Row-level
--      security on with four deny policies, no grant to PUBLIC, anon or authenticated, ALL to the service role; its key to the market
--      cascades (a market that goes takes its words); who retired it is a profile, set null with the person.
--   No word is seeded: the rows are typed by the super admin on the screen of a later part. Nothing reads the table yet.
-- Chained after the ledger's newest mark 20261208050300; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- K4: the proof's scratch market code is the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208050300') THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1: the ledger''s newest mark 20261208050300 must be applied first';
  END IF;
  IF to_regclass('public.screening_words') IS NOT NULL OR to_regprocedure('public.screening_word_ok(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1: the word list already exists';
  END IF;
  IF to_regclass('public.markets') IS NULL OR to_regclass('public.profiles') IS NULL
     OR to_regprocedure('public.market_row_check()') IS NULL OR to_regprocedure('public.update_updated_at_column()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1: markets, profiles, the market row check and the updated_at trigger must exist';
  END IF;
  IF current_setting('server_version_num')::integer < 150000 THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1: NULLS NOT DISTINCT needs Postgres 15 or later';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the one predicate of a word's form
CREATE FUNCTION public.screening_word_ok(p_word text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT coalesce(
    char_length(p_word) BETWEEN 2 AND 64
    AND p_word IS NFKC NORMALIZED
    AND p_word = lower(p_word)
    AND p_word !~ '^\s|\s$'
    AND p_word !~ '[\u0001-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u2069\ufeff]', false)
$function$;
COMMENT ON FUNCTION public.screening_word_ok(text) IS
  'Cursor stage 2 B5: whether a text is a word of the forcing list in its cleaned, lower-case form (2 to 64 characters, NFKC, lower case, no white space at either end, no control or invisible character). Service role only.';
REVOKE ALL ON FUNCTION public.screening_word_ok(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_word_ok(text) TO service_role;

-- ------------------------------------------------------------ 2. the table
CREATE TABLE public.screening_words (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word         text NOT NULL,
  country_code char(2) NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  active       boolean NOT NULL DEFAULT true,
  retired_by   uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  retired_at   timestamptz NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_words_word_check CHECK (public.screening_word_ok(word)),
  CONSTRAINT screening_words_key UNIQUE NULLS NOT DISTINCT (word, country_code),
  CONSTRAINT screening_words_retired_check CHECK (active = (retired_at IS NULL) AND (retired_by IS NULL OR retired_at IS NOT NULL))
);
COMMENT ON TABLE public.screening_words IS
  'Cursor stage 2 B5: the forcing word list. A word of an ad''s text forces the second AI to read it; a word never refuses by itself. A word with a country applies only there; NULL is every market. Never readable by a browser role: staff read it through admin_screening_words (screening:dials) and the claim hands it to the rules check alone.';
CREATE INDEX screening_words_country_idx ON public.screening_words (country_code);
CREATE INDEX screening_words_retired_by_idx ON public.screening_words (retired_by);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.screening_words
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER screening_words_updated_at BEFORE UPDATE ON public.screening_words
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_words FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_words TO service_role;
ALTER TABLE public.screening_words ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_words_deny_select ON public.screening_words FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_words_deny_insert ON public.screening_words FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_words_deny_update ON public.screening_words FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_words_deny_delete ON public.screening_words FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the table and the predicate are closed to PUBLIC, anon and authenticated, the service role holds both; row-level security is
--       on with the four deny policies; the predicate is immutable with the search path pinned; the two triggers stand.
--   (b) the form: a word of the right form is taken; each form the check refuses (no text, empty, one character, 65 characters, a space at either
--       end, an upper-case letter, a control character, an invisible character, a text that is not in NFKC) is refused by the predicate and by
--       the table, and a taken scratch row is removed at once.
--   (c) the key: one row per word and market (a second row of the same word for the same market, and for every market, is refused; the same
--       word for another market is its own row); a market that is not one is refused; a market that goes takes its words.
--   (d) the retirement: a retired row names its time; who retired it only with a time; an active row names neither; the person's account going
--       sets who null and keeps the row.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_person  uuid := gen_random_uuid();
  v_word    text;
  v_msg     text;
  v_state   text;
  v_case    record;
  v_id      uuid;
BEGIN
  -- (a) the object
  IF has_table_privilege('anon', 'public.screening_words', 'SELECT') OR has_table_privilege('authenticated', 'public.screening_words', 'SELECT')
     OR has_table_privilege('anon', 'public.screening_words', 'INSERT') OR has_table_privilege('authenticated', 'public.screening_words', 'INSERT')
     OR has_table_privilege('anon', 'public.screening_words', 'UPDATE') OR has_table_privilege('authenticated', 'public.screening_words', 'UPDATE')
     OR has_table_privilege('anon', 'public.screening_words', 'DELETE') OR has_table_privilege('authenticated', 'public.screening_words', 'DELETE')
     OR NOT has_table_privilege('service_role', 'public.screening_words', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.screening_words', 'INSERT')
     OR NOT has_table_privilege('service_role', 'public.screening_words', 'UPDATE')
     OR NOT has_table_privilege('service_role', 'public.screening_words', 'DELETE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT c.relacl FROM pg_class c WHERE c.oid = 'public.screening_words'::regclass)) a WHERE a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (a): the table is not closed to the browser roles and open to the service role';
  END IF;
  IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.screening_words'::regclass)
     OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'screening_words') <> 4
     OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'screening_words'
            AND p.roles::text = '{anon,authenticated}' AND (p.qual = 'false' OR p.with_check = 'false')) <> 4 THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (a): row-level security is not on with the four deny policies';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_word_ok(text)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_word_ok(text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_word_ok(text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_word_ok(text)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.provolatile = 'i' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.screening_word_ok(text)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (a): the predicate is open to a browser role, or is not immutable with its search path pinned';
  END IF;
  IF (SELECT count(*) FROM pg_trigger t WHERE t.tgrelid = 'public.screening_words'::regclass AND NOT t.tgisinternal
         AND t.tgname IN ('market_row_check', 'screening_words_updated_at')) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (a): the market row check and the updated_at trigger do not both stand';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b51-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_person, v_tag || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    -- a scratch word is random text of the proof's own, never a word of any category
    v_word := 'e2e-mig-w' || substr(v_hex, 1, 12);

    -- (b) the form: the predicate and the table agree on each text
    FOR v_case IN SELECT * FROM (VALUES
      (1, v_word, true),
      (2, 'ab', true),
      (3, repeat('x', 64), true),
      (4, v_word || ' two words', true),
      (5, NULL::text, false),
      (6, '', false),
      (7, 'x', false),
      (8, repeat('x', 65), false),
      (9, ' ' || v_word, false),
      (10, v_word || ' ', false),
      (11, upper(v_word), false),
      (12, v_word || chr(1), false),
      (13, v_word || chr(127), false),
      (14, v_word || chr(8203), false),
      (15, v_word || chr(65279), false),
      (16, v_word || chr(65345), false),
      (17, v_word || chr(8232), false))
      AS t(n, word, ok)
    LOOP
      IF public.screening_word_ok(v_case.word) IS DISTINCT FROM v_case.ok THEN
        RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (b): the predicate answered the wrong way for case %', v_case.n;
      END IF;
      v_state := 'taken';
      v_id := NULL;
      BEGIN
        INSERT INTO public.screening_words (word, country_code) VALUES (v_case.word, NULL) RETURNING id INTO v_id;
      EXCEPTION WHEN check_violation OR not_null_violation THEN
        v_state := 'refused';
      END;
      IF (v_state = 'taken') IS DISTINCT FROM v_case.ok THEN
        RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (b): the table answered the wrong way for case % (%)', v_case.n, v_state;
      END IF;
      IF v_id IS NOT NULL THEN
        -- e2e-mig- scratch row only, taken by its own id
        DELETE FROM public.screening_words WHERE id = v_id;
      END IF;
    END LOOP;
    -- e2e-mig- scratch rows only: no case left a row behind
    IF EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-w%' OR w.word IN ('ab', repeat('x', 64))) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (b): a case left a row behind';
    END IF;

    -- (c) the key: one row per word and market, and one per word for every market
    INSERT INTO public.screening_words (word, country_code) VALUES (v_word, v_code);
    v_state := 'taken';
    BEGIN
      INSERT INTO public.screening_words (word, country_code) VALUES (v_word, v_code);
    EXCEPTION WHEN unique_violation THEN
      v_state := 'refused';
    END;
    IF v_state <> 'refused' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (c): a second row of one word and one market was taken';
    END IF;
    INSERT INTO public.screening_words (word, country_code) VALUES (v_word, NULL);
    v_state := 'taken';
    BEGIN
      INSERT INTO public.screening_words (word, country_code) VALUES (v_word, NULL);
    EXCEPTION WHEN unique_violation THEN
      v_state := 'refused';
    END;
    IF v_state <> 'refused' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (c): a second row of one word for every market was taken';
    END IF;
    -- the same word for another market is its own row
    INSERT INTO public.screening_words (word, country_code) VALUES (v_word, v_code2);
    -- e2e-mig- scratch rows only
    IF (SELECT count(*) FROM public.screening_words w WHERE w.word = v_word) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (c): the same word for two markets and for every market is not three rows';
    END IF;
    -- a market that is not one is refused
    v_state := 'taken';
    BEGIN
      INSERT INTO public.screening_words (word, country_code) VALUES (v_word || '-nomarket', 'XW');
    EXCEPTION WHEN OTHERS THEN
      v_state := 'refused';
    END;
    IF v_state <> 'refused' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (c): a word of a market that is not one was taken';
    END IF;
    -- a market that goes takes its words (the key cascades), and no other market's
    DELETE FROM public.markets WHERE country_code = v_code2;
    -- e2e-mig- scratch rows only
    IF EXISTS (SELECT 1 FROM public.screening_words w WHERE w.country_code = v_code2) OR (SELECT count(*) FROM public.screening_words w WHERE w.word = v_word) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (c): the market''s words did not go with it, or another market''s words did';
    END IF;

    -- (d) the retirement: a statement tried answers its SQLSTATE ('ok' when it ran), and its effect is rolled back with the sub-block
    CREATE FUNCTION pg_temp.b5_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE;
      RETURN v_state;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b5_try(text) FROM PUBLIC;
    -- e2e-mig- scratch row only: a retirement with no time, a time with the row active, and who with no time are each refused
    IF pg_temp.b5_try(format('UPDATE public.screening_words SET active = false WHERE word = %L AND country_code = %L', v_word, v_code)) <> '23514'
       OR pg_temp.b5_try(format('UPDATE public.screening_words SET retired_at = now() WHERE word = %L AND country_code = %L', v_word, v_code)) <> '23514'
       OR pg_temp.b5_try(format('UPDATE public.screening_words SET retired_by = %L WHERE word = %L AND country_code = %L', v_person, v_word, v_code)) <> '23514'
       OR pg_temp.b5_try(format('UPDATE public.screening_words SET active = true, retired_by = %L WHERE word = %L AND country_code = %L', v_person, v_word, v_code)) <> '23514' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (d): a retirement the check refuses was taken, or was refused with another state';
    END IF;
    -- e2e-mig- scratch row only: retired with its time and who, then the person's account goes: the row stays, who is null
    UPDATE public.screening_words SET active = false, retired_at = now(), retired_by = v_person WHERE word = v_word AND country_code = v_code;
    IF NOT EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word = v_word AND w.country_code = v_code AND NOT w.active AND w.retired_by = v_person AND w.retired_at IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (d): a retired word does not name its time and who retired it';
    END IF;
    -- e2e-mig- scratch person only
    DELETE FROM auth.users WHERE id = v_person AND email LIKE 'e2e-mig-s2b51-%';
    IF NOT EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word = v_word AND w.country_code = v_code AND NOT w.active AND w.retired_by IS NULL AND w.retired_at IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (d): the person''s account going did not set who null and keep the row';
    END IF;
    -- a word is brought back: active again, with no time and nobody
    -- e2e-mig- scratch row only
    UPDATE public.screening_words SET active = true, retired_at = NULL WHERE word = v_word AND country_code = v_code;
    IF NOT EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word = v_word AND w.country_code = v_code AND w.active AND w.retired_at IS NULL AND w.retired_by IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof (d): a word brought back still names a retirement';
    END IF;
    RAISE EXCEPTION 'stage2-b5-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b5-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b51-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_person OR email LIKE 'e2e-mig-s2b51-%')
     -- e2e-mig- scratch rows only
     OR EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-w%') THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208160000') ON CONFLICT DO NOTHING;
