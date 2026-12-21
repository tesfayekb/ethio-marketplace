-- Cursor stage 5, lane C-2, file 1 of 6 — THE HELPERS (brief docs/governance/briefs/cursor-s5-c2.md, contracts 1, 4 and 7).
--   One typed reader per type for a value a caller sends in a JSON argument, and one pattern builder for a staff search, both new, both
--   born closed (only the doors that call them, running as their owner, execute them):
--     json_numeric(p_json jsonb, p_key text) numeric, json_integer(jsonb, text) integer, json_boolean(jsonb, text) boolean,
--     json_currency(jsonb, text) character: IMMUTABLE; an absent key and a JSON null answer NULL; a value of another shape refuses through
--     door_refuse('badShape', p_key), so a door's own refusal (badShape:<field>) is the only answer a malformed field gets. A number is a JSON
--     number or a string of plain decimal digits (an optional sign, fraction and exponent; NaN and the infinities are not numbers here); an
--     integer is a number with no fraction inside the integer range; a boolean is a JSON boolean or the string true or false; a currency is
--     a string of exactly three ASCII letters (no case is folded: the caller's own validator judges the code).
--     like_contains(p text) text: IMMUTABLE; answers '%' || p with the backslash, the percent sign and the underscore each escaped by a
--     backslash || '%', for ILIKE with its default escape; NULL for NULL.
--   And the intake's site-wide ceiling as data: the rate_dials row error_report_site, 2000 per 3600 seconds (file 4 reads it).
-- K4: no literal language, country or currency code is in the helpers; the proof's strings are the helpers' own inputs.
-- Chained after the ledger's newest mark (20261221060000); its own mark is the last line. Proofs call the helpers and read the dial row:
-- no scratch row is written. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: my-listings, admin-listings, error-reports

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221060000') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 1: the mark 20261221060000 must be applied first';
  END IF;
  IF to_regprocedure('public.json_numeric(jsonb,text)') IS NOT NULL
     OR to_regprocedure('public.json_integer(jsonb,text)') IS NOT NULL
     OR to_regprocedure('public.json_boolean(jsonb,text)') IS NOT NULL
     OR to_regprocedure('public.json_currency(jsonb,text)') IS NOT NULL
     OR to_regprocedure('public.like_contains(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 1: a helper this file creates is already there';
  END IF;
  IF EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'error_report_site') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 1: the dial row this file creates is already there';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. THE FOUR READERS
CREATE FUNCTION public.json_numeric(p_json jsonb, p_key text)
RETURNS numeric
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_val  jsonb := p_json -> p_key;
  v_text text;
BEGIN
  -- An absent key and a JSON null are no value: the caller decides what that means.
  IF v_val IS NULL OR jsonb_typeof(v_val) = 'null' THEN RETURN NULL; END IF;
  IF jsonb_typeof(v_val) = 'number' THEN RETURN (v_val #>> '{}')::numeric; END IF;
  IF jsonb_typeof(v_val) = 'string' THEN
    v_text := btrim(v_val #>> '{}');
    IF v_text ~ '^[+-]?([0-9]+[.]?[0-9]*|[.][0-9]+)([eE][+-]?[0-9]{1,4})?$' THEN
      BEGIN
        RETURN v_text::numeric;
      EXCEPTION WHEN numeric_value_out_of_range OR invalid_text_representation THEN
        NULL;
      END;
    END IF;
  END IF;
  PERFORM public.door_refuse('badShape', p_key);
  RETURN NULL;
END $function$;
COMMENT ON FUNCTION public.json_numeric(jsonb, text) IS
  'A caller''s JSON value as a number: NULL when absent or null, the number when it is one, badShape:<key> (door_refuse) when it is anything else (INC-447).';
REVOKE ALL ON FUNCTION public.json_numeric(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.json_numeric(jsonb, text) TO service_role;

CREATE FUNCTION public.json_integer(p_json jsonb, p_key text)
RETURNS integer
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_num numeric := public.json_numeric(p_json, p_key);
BEGIN
  IF v_num IS NULL THEN RETURN NULL; END IF;
  IF v_num <> trunc(v_num) OR v_num < -2147483648 OR v_num > 2147483647 THEN
    PERFORM public.door_refuse('badShape', p_key);
  END IF;
  RETURN v_num::integer;
END $function$;
COMMENT ON FUNCTION public.json_integer(jsonb, text) IS
  'A caller''s JSON value as an integer: NULL when absent or null, the integer when it is a whole number in range, badShape:<key> (door_refuse) otherwise.';
REVOKE ALL ON FUNCTION public.json_integer(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.json_integer(jsonb, text) TO service_role;

CREATE FUNCTION public.json_boolean(p_json jsonb, p_key text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_val jsonb := p_json -> p_key;
BEGIN
  IF v_val IS NULL OR jsonb_typeof(v_val) = 'null' THEN RETURN NULL; END IF;
  IF jsonb_typeof(v_val) = 'boolean' THEN RETURN (v_val #>> '{}')::boolean; END IF;
  IF jsonb_typeof(v_val) = 'string' AND (v_val #>> '{}') IN ('true', 'false') THEN
    RETURN (v_val #>> '{}')::boolean;
  END IF;
  PERFORM public.door_refuse('badShape', p_key);
  RETURN NULL;
END $function$;
COMMENT ON FUNCTION public.json_boolean(jsonb, text) IS
  'A caller''s JSON value as a boolean: NULL when absent or null, the value when it is a JSON boolean or the string true or false, badShape:<key> (door_refuse) otherwise.';
REVOKE ALL ON FUNCTION public.json_boolean(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.json_boolean(jsonb, text) TO service_role;

CREATE FUNCTION public.json_currency(p_json jsonb, p_key text)
RETURNS character
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_val  jsonb := p_json -> p_key;
  v_text text;
BEGIN
  IF v_val IS NULL OR jsonb_typeof(v_val) = 'null' THEN RETURN NULL; END IF;
  IF jsonb_typeof(v_val) = 'string' THEN
    v_text := v_val #>> '{}';
    IF v_text ~ '^[A-Za-z]{3}$' THEN RETURN v_text::character(3); END IF;
  END IF;
  PERFORM public.door_refuse('badShape', p_key);
  RETURN NULL;
END $function$;
COMMENT ON FUNCTION public.json_currency(jsonb, text) IS
  'A caller''s JSON value as a currency code: NULL when absent or null, the three ASCII letters as sent (no case folded; the caller''s validator judges the code), badShape:<key> (door_refuse) otherwise.';
REVOKE ALL ON FUNCTION public.json_currency(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.json_currency(jsonb, text) TO service_role;

-- ------------------------------------------------------------ 2. THE STAFF SEARCH PATTERN
CREATE FUNCTION public.like_contains(p text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  SELECT '%' || replace(replace(replace(p, chr(92), chr(92) || chr(92)), '%', chr(92) || '%'), '_', chr(92) || '_') || '%';
$function$;
COMMENT ON FUNCTION public.like_contains(text) IS
  'The ILIKE pattern for ''contains this text'': the text with the backslash, the percent sign and the underscore escaped by a backslash, between two percent signs; NULL for NULL.';
REVOKE ALL ON FUNCTION public.like_contains(text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.like_contains(text) TO service_role;

-- ------------------------------------------------------------ 3. THE INTAKE'S CEILING, AS DATA
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('error_report_site', 2000, 3600);

-- ------------------------------------------------------------ PROOFS
--   (a) the objects: IMMUTABLE, search_path public, closed to the browser roles and PUBLIC, open to the service role; the dial row is 2000 in 3600 seconds.
--   (b) the four readers, case by case: the value as sent, NULL for an absent key, a JSON null and a document that is not an object, and the
--       one refusal badShape:<key> for every value of another shape (the key named is the key asked).
--   (c) like_contains: the exact patterns, and what they match (a percent sign and an underscore are themselves, a backslash is itself, NULL is NULL).
DO $proof$
DECLARE
  v_sig   text;
  v_case  record;
  v_got   text;
BEGIN
  -- (a)
  FOREACH v_sig IN ARRAY ARRAY['public.json_numeric(jsonb,text)', 'public.json_integer(jsonb,text)', 'public.json_boolean(jsonb,text)',
                               'public.json_currency(jsonb,text)', 'public.like_contains(text)'] LOOP
    IF (SELECT p.provolatile <> 'i' OR p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_sig::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_sig::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_sig::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_sig::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_sig::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (a): the flags or the grants of % differ', v_sig;
    END IF;
  END LOOP;
  IF (SELECT d.max_count || ':' || d.window_seconds FROM public.rate_dials d WHERE d.action = 'error_report_site') IS DISTINCT FROM '2000:3600' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (a): the dial row error_report_site is not 2000 in 3600 seconds';
  END IF;

  -- (b)
  FOR v_case IN SELECT * FROM (VALUES
      ('numeric', '{"a":12}',          '12'),
      ('numeric', '{"a":"12.50"}',     '12.50'),
      ('numeric', '{"a":" 7 "}',       '7'),
      ('numeric', '{"a":-3.25}',       '-3.25'),
      ('numeric', '{"a":null}',        'null'),
      ('numeric', '{"b":1}',           'null'),
      ('numeric', '[1]',               'null'),
      ('numeric', '{"a":"abc"}',       'badShape:a'),
      ('numeric', '{"a":""}',          'badShape:a'),
      ('numeric', '{"a":"NaN"}',       'badShape:a'),
      ('numeric', '{"a":"Infinity"}',  'badShape:a'),
      ('numeric', '{"a":"1e999999"}',  'badShape:a'),
      ('numeric', '{"a":true}',        'badShape:a'),
      ('numeric', '{"a":[1]}',         'badShape:a'),
      ('numeric', '{"a":{}}',          'badShape:a'),
      ('integer', '{"a":5}',           '5'),
      ('integer', '{"a":"5"}',         '5'),
      ('integer', '{"a":1e3}',         '1000'),
      ('integer', '{"a":2147483647}',  '2147483647'),
      ('integer', '{"a":null}',        'null'),
      ('integer', '{}',                'null'),
      ('integer', '{"a":5.5}',         'badShape:a'),
      ('integer', '{"a":"x"}',         'badShape:a'),
      ('integer', '{"a":3000000000}',  'badShape:a'),
      ('integer', '{"a":-3000000000}', 'badShape:a'),
      ('integer', '{"a":false}',       'badShape:a'),
      ('boolean', '{"a":true}',        'true'),
      ('boolean', '{"a":false}',       'false'),
      ('boolean', '{"a":"true"}',      'true'),
      ('boolean', '{"a":"false"}',     'false'),
      ('boolean', '{"a":null}',        'null'),
      ('boolean', '{}',                'null'),
      ('boolean', '{"a":"maybe"}',     'badShape:a'),
      ('boolean', '{"a":"yes"}',       'badShape:a'),
      ('boolean', '{"a":"TRUE"}',      'badShape:a'),
      ('boolean', '{"a":1}',           'badShape:a'),
      ('boolean', '{"a":[true]}',      'badShape:a'),
      ('currency', '{"a":"ABC"}',      'ABC'),
      ('currency', '{"a":"abc"}',      'abc'),
      ('currency', '{"a":null}',       'null'),
      ('currency', '{}',               'null'),
      ('currency', '{"a":"toolong"}',  'badShape:a'),
      ('currency', '{"a":"AB"}',       'badShape:a'),
      ('currency', '{"a":"A1C"}',      'badShape:a'),
      ('currency', '{"a":"A C"}',      'badShape:a'),
      ('currency', '{"a":5}',          'badShape:a'),
      ('currency', '{"a":true}',       'badShape:a'),
      ('currency', '{"a":["ABC"]}',    'badShape:a')
    ) AS t(kind, doc, expect)
  LOOP
    v_got := NULL;
    BEGIN
      v_got := CASE v_case.kind
        WHEN 'numeric'  THEN coalesce(public.json_numeric(v_case.doc::jsonb, 'a')::text, 'null')
        WHEN 'integer'  THEN coalesce(public.json_integer(v_case.doc::jsonb, 'a')::text, 'null')
        WHEN 'boolean'  THEN coalesce(public.json_boolean(v_case.doc::jsonb, 'a')::text, 'null')
        WHEN 'currency' THEN coalesce(public.json_currency(v_case.doc::jsonb, 'a')::text, 'null')
      END;
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
    END;
    IF v_got IS DISTINCT FROM v_case.expect THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (b): % of % answered %, expected %', v_case.kind, v_case.doc, v_got, v_case.expect;
    END IF;
  END LOOP;
  -- the key named in the refusal is the key asked
  BEGIN
    PERFORM public.json_numeric('{"price_amount":"abc"}'::jsonb, 'price_amount');
    RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (b): a malformed number was not refused';
  EXCEPTION WHEN SQLSTATE 'P0D01' THEN
    GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
    IF v_got IS DISTINCT FROM 'badShape:price_amount' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (b): the refusal named % and not the key asked', v_got;
    END IF;
  END;

  -- (c)
  IF public.like_contains('abc') IS DISTINCT FROM '%abc%'
     OR public.like_contains('') IS DISTINCT FROM '%%'
     OR public.like_contains('50%') IS DISTINCT FROM '%50' || chr(92) || '%%'
     OR public.like_contains('a_b') IS DISTINCT FROM '%a' || chr(92) || '_b%'
     OR public.like_contains('a' || chr(92) || 'b') IS DISTINCT FROM '%a' || chr(92) || chr(92) || 'b%'
     OR public.like_contains(NULL) IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (c): a pattern differs';
  END IF;
  IF ('x500y' ILIKE public.like_contains('50%')) OR NOT ('x50%y' ILIKE public.like_contains('50%'))
     OR ('axb' ILIKE public.like_contains('a_b')) OR NOT ('a_b' ILIKE public.like_contains('a_b'))
     OR NOT ('A_B' ILIKE public.like_contains('a_b'))
     OR NOT ('xa' || chr(92) || 'by' ILIKE public.like_contains('a' || chr(92) || 'b'))
     OR ('xaby' ILIKE public.like_contains('a' || chr(92) || 'b'))
     OR NOT ('plain text' ILIKE public.like_contains('IN TE')) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 1 proof (c): a pattern matches what it should not, or misses what it should';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221080000') ON CONFLICT DO NOTHING;
