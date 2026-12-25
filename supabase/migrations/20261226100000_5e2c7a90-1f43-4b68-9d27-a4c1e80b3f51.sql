-- e2e-areas: feed, categories
-- Stage 5, lane C5B, file 1 of 3: THE RULES OF A SEARCH AND ITS ONE NORMALISER (brief docs/governance/briefs/cursor-s5-b.md,
-- contract 1).
--   1. The rules are rows, each table born closed: search_folds (letters read as one), search_roman (a letter's Latin
--      reading), search_affixes (light beginnings and endings by script), search_aliases (two names of one thing),
--      search_settings (the numbers). A new script or language is rows, never code. search_fold_map is the folds as one pair
--      of strings with a version, kept by a trigger.
--   2. search_norm is the one normaliser of a typed or stored word; search_stem, search_roman_of and search_roman_key read the
--      rules. catalog_find_norm becomes a call of it, so the category finder and the search read a word alike.
--   3. catalog_find: a likeness alone needs the search's least likeness (INC-1649). catalog_find_version names the rules'
--      version. catalog_find_refresh marks what each category's ads owe to the catalogue (their words, their filters, the
--      price rules) and queues the shown ads of a category whose mark moved (INC-1911, INC-1921).
--   The four redeclared functions are written whole from their live bodies (DEC-383), each md5 checked before and after; no
--   signature, grant or refusal changes.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.catalog_find_norm(text)', 'fa72eaf330d105b782fc634a730f0b86'],
    ['public.catalog_find_version()', '1b5e2af66273a0c6354ae408b5edaf30'],
    ['public.catalog_find(text,text,integer)', '2f079ee9dae6f8124e70214964e73376'],
    ['public.catalog_find_refresh(boolean)', 'c24a5610779588d4bbe5e88f91a62aa5']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225140000') THEN
    RAISE EXCEPTION 'cursor-s5-b file 1: the mark 20261225140000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120000') THEN
    RAISE EXCEPTION 'cursor-s5-b file 1: this file is already applied (mark 20261226120000)';
  END IF;
  IF to_regclass('public.search_folds') IS NOT NULL
     OR to_regclass('public.search_fold_map') IS NOT NULL
     OR to_regclass('public.search_roman') IS NOT NULL
     OR to_regclass('public.search_affixes') IS NOT NULL
     OR to_regclass('public.search_settings') IS NOT NULL
     OR to_regclass('public.search_aliases') IS NOT NULL
     OR to_regclass('public.catalog_find_marks') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_norm')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_stem')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_roman_of')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_roman_key')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_rules_changed') THEN
    RAISE EXCEPTION 'cursor-s5-b file 1: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-b file 1: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the rules, born closed
CREATE TABLE public.search_folds (
  from_char  text PRIMARY KEY CONSTRAINT search_folds_from_check CHECK (char_length(from_char) = 1),
  to_char    text NOT NULL CONSTRAINT search_folds_to_check CHECK (char_length(to_char) = 1 AND to_char <> from_char),
  script     text NOT NULL CONSTRAINT search_folds_script_check CHECK (script ~ '^[a-z]{3,20}$'),
  note       text CONSTRAINT search_folds_note_check CHECK (note IS NULL OR char_length(note) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.search_fold_map (
  id         boolean PRIMARY KEY DEFAULT true CONSTRAINT search_fold_map_one_check CHECK (id),
  from_chars text NOT NULL,
  to_chars   text NOT NULL,
  version    integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.search_roman (
  ch         text PRIMARY KEY CONSTRAINT search_roman_ch_check CHECK (char_length(ch) = 1),
  roman      text NOT NULL CONSTRAINT search_roman_roman_check CHECK (roman ~ '^[a-z]{0,4}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.search_affixes (
  id         smallint PRIMARY KEY,
  script     text NOT NULL CONSTRAINT search_affixes_script_check CHECK (script ~ '^[a-z]{3,20}$'),
  kind       text NOT NULL CONSTRAINT search_affixes_kind_check CHECK (kind IN ('prefix', 'suffix', 'plural_o')),
  affix      text NOT NULL CONSTRAINT search_affixes_affix_check CHECK (char_length(affix) BETWEEN 1 AND 8),
  becomes    text NOT NULL DEFAULT '' CONSTRAINT search_affixes_becomes_check CHECK (char_length(becomes) <= 8),
  min_left   smallint NOT NULL DEFAULT 2 CONSTRAINT search_affixes_min_left_check CHECK (min_left BETWEEN 1 AND 9),
  ends       boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.search_settings (
  key        text PRIMARY KEY,
  value      numeric NOT NULL CONSTRAINT search_settings_value_check CHECK (value >= 0 AND value <= 1000000),
  note       text NOT NULL CONSTRAINT search_settings_note_check CHECK (char_length(note) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.search_aliases (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term       text NOT NULL CONSTRAINT search_aliases_term_check CHECK (char_length(term) BETWEEN 1 AND 60),
  alias      text NOT NULL CONSTRAINT search_aliases_alias_check CHECK (char_length(alias) BETWEEN 1 AND 60),
  term_norm  text NOT NULL,
  alias_norm text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT search_aliases_pair_key UNIQUE (term_norm, alias_norm)
);
CREATE INDEX search_aliases_alias_idx ON public.search_aliases (alias_norm);
CREATE TABLE public.catalog_find_marks (
  category_id uuid PRIMARY KEY REFERENCES public.categories(id) ON DELETE CASCADE,
  mark        text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.search_folds IS 'Stage 5 (C5B): letters a search reads as one, a row each. A changed row rebuilds the catalogue finder and queues the ads.';
COMMENT ON TABLE public.search_fold_map IS 'Stage 5 (C5B): search_folds as one pair of strings with its version. Written by search_rules_changed alone.';
COMMENT ON TABLE public.search_roman IS 'Stage 5 (C5B): a letter''s Latin reading, a row each; a word typed in Latin letters is matched by it.';
COMMENT ON TABLE public.search_affixes IS 'Stage 5 (C5B): the beginnings and endings a word may lose in a search, by script; kind roman holds the endings of a word typed in Latin letters.';
COMMENT ON TABLE public.search_settings IS 'Stage 5 (C5B): the numbers of a search, a row each.';
COMMENT ON TABLE public.search_aliases IS 'Stage 5 (C5B): two names of one thing; a search for either finds both.';
COMMENT ON TABLE public.catalog_find_marks IS 'Stage 5 (C5B, INC-1911): what a category''s ads owe to the catalogue, as one mark. Written by catalog_find_refresh alone.';

REVOKE ALL ON public.search_folds FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_folds TO service_role;
ALTER TABLE public.search_folds ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_folds_no_select ON public.search_folds FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_folds_no_insert ON public.search_folds FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_folds_no_update ON public.search_folds FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_folds_no_delete ON public.search_folds FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_fold_map FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_fold_map TO service_role;
ALTER TABLE public.search_fold_map ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_fold_map_no_select ON public.search_fold_map FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_fold_map_no_insert ON public.search_fold_map FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_fold_map_no_update ON public.search_fold_map FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_fold_map_no_delete ON public.search_fold_map FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_roman FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_roman TO service_role;
ALTER TABLE public.search_roman ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_roman_no_select ON public.search_roman FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_roman_no_insert ON public.search_roman FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_roman_no_update ON public.search_roman FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_roman_no_delete ON public.search_roman FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_affixes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_affixes TO service_role;
ALTER TABLE public.search_affixes ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_affixes_no_select ON public.search_affixes FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_affixes_no_insert ON public.search_affixes FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_affixes_no_update ON public.search_affixes FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_affixes_no_delete ON public.search_affixes FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_settings FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_settings TO service_role;
ALTER TABLE public.search_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_settings_no_select ON public.search_settings FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_settings_no_insert ON public.search_settings FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_settings_no_update ON public.search_settings FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_settings_no_delete ON public.search_settings FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_aliases FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_aliases TO service_role;
ALTER TABLE public.search_aliases ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_aliases_no_select ON public.search_aliases FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_aliases_no_insert ON public.search_aliases FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_aliases_no_update ON public.search_aliases FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_aliases_no_delete ON public.search_aliases FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.catalog_find_marks FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.catalog_find_marks TO service_role;
ALTER TABLE public.catalog_find_marks ENABLE ROW LEVEL SECURITY;
CREATE POLICY catalog_find_marks_no_select ON public.catalog_find_marks FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY catalog_find_marks_no_insert ON public.catalog_find_marks FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY catalog_find_marks_no_update ON public.catalog_find_marks FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY catalog_find_marks_no_delete ON public.catalog_find_marks FOR DELETE TO anon, authenticated USING (false);

CREATE TRIGGER search_folds_updated_at BEFORE UPDATE ON public.search_folds FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER search_fold_map_updated_at BEFORE UPDATE ON public.search_fold_map FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER search_roman_updated_at BEFORE UPDATE ON public.search_roman FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER search_affixes_updated_at BEFORE UPDATE ON public.search_affixes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER search_settings_updated_at BEFORE UPDATE ON public.search_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER search_aliases_updated_at BEFORE UPDATE ON public.search_aliases FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER catalog_find_marks_updated_at BEFORE UPDATE ON public.catalog_find_marks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. the rows
INSERT INTO public.search_settings (key, value, note) VALUES
  ('fuzzy_min', 0.45, 'the least likeness a spelling candidate has'),
  ('fuzzy_sure', 0.60, 'the likeness from which a search is corrected'),
  ('fuzzy_candidates', 3, 'the candidates kept for one word'),
  ('many_matches', 5000, 'above this many ads for the rarest word the results are ordered without a match score'),
  ('weight_title', 1.0, 'a word of the title'),
  ('weight_catalogue', 0.6, 'a word of the category or of an answer'),
  ('weight_description', 0.2, 'a word of the description');

-- Latin accents, by decomposition: every Latin letter with a mark whose base letter is one plain letter
INSERT INTO public.search_folds (from_char, to_char, script, note)
SELECT DISTINCT lower(chr(c)), lower(left(normalize(chr(c), NFD), 1)), 'latin', NULL
  FROM generate_series(192, 591) c
 WHERE normalize(chr(c), NFD) <> chr(c) AND lower(left(normalize(chr(c), NFD), 1)) ~ '^[a-z]$'
   AND char_length(lower(chr(c))) = 1 AND lower(chr(c)) !~ '^[a-z]$';
-- Ethiopic letters of one sound, order by order, and the readings that fall together
INSERT INTO public.search_folds (from_char, to_char, script, note)
SELECT chr(f.src + o), chr(f.dst + o), 'ethiopic', 'same sound'
  FROM (VALUES (x'1210'::int, x'1200'::int), (x'1280'::int, x'1200'::int), (x'12B8'::int, x'1200'::int), (x'1220'::int, x'1230'::int),
               (x'12D0'::int, x'12A0'::int), (x'1340'::int, x'1338'::int)) f(src, dst), generate_series(0, 6) o;
INSERT INTO public.search_folds (from_char, to_char, script, note) VALUES ('ሃ', 'ሀ', 'ethiopic', 'same reading'), ('ኣ', 'አ', 'ethiopic', 'same reading'),
  ('ጐ', 'ጎ', 'ethiopic', 'same reading'), ('ኰ', 'ኮ', 'ethiopic', 'same reading'), ('ቈ', 'ቆ', 'ethiopic', 'same reading');
UPDATE public.search_folds SET to_char = 'ሀ' WHERE to_char = 'ሃ';
UPDATE public.search_folds SET to_char = 'አ' WHERE to_char = 'ኣ';

-- a syllable's reading: the row's consonant and its order's vowel
INSERT INTO public.search_roman (ch, roman)
SELECT chr(r.base + o.ord), r.cons || CASE WHEN r.cons = 'h' AND o.ord = 0 THEN 'a' ELSE o.vowel END
  FROM (VALUES (x'1200'::int, 'h'), (x'1208'::int, 'l'), (x'1218'::int, 'm'), (x'1228'::int, 'r'), (x'1230'::int, 's'), (x'1238'::int, 'sh'),
               (x'1240'::int, 'k'), (x'1260'::int, 'b'), (x'1268'::int, 'v'), (x'1270'::int, 't'), (x'1278'::int, 'ch'), (x'1290'::int, 'n'),
               (x'1298'::int, 'ny'), (x'12A8'::int, 'k'), (x'12C8'::int, 'w'), (x'12D8'::int, 'z'), (x'12E0'::int, 'zh'), (x'12E8'::int, 'y'),
               (x'12F0'::int, 'd'), (x'1300'::int, 'j'), (x'1308'::int, 'g'), (x'1320'::int, 't'), (x'1328'::int, 'ch'), (x'1330'::int, 'p'),
               (x'1338'::int, 'ts'), (x'1348'::int, 'f'), (x'1350'::int, 'p')) r(base, cons),
       (VALUES (0, 'e'), (1, 'u'), (2, 'i'), (3, 'a'), (4, 'e'), (5, ''), (6, 'o')) o(ord, vowel);
INSERT INTO public.search_roman (ch, roman) VALUES ('አ', 'a'), ('ኡ', 'u'), ('ኢ', 'i'), ('ኤ', 'e'), ('እ', 'e'), ('ኦ', 'o');
INSERT INTO public.search_roman (ch, roman)
SELECT chr(x.c), x.cons || 'wa' FROM (VALUES (x'120F'::int, 'l'), (x'121F'::int, 'm'), (x'122F'::int, 'r'), (x'1237'::int, 's'), (x'123F'::int, 'sh'),
  (x'124B'::int, 'k'), (x'1267'::int, 'b'), (x'1277'::int, 't'), (x'127F'::int, 'ch'), (x'1297'::int, 'n'), (x'129F'::int, 'ny'), (x'12B3'::int, 'k'),
  (x'12DF'::int, 'z'), (x'12F7'::int, 'd'), (x'1307'::int, 'j'), (x'1313'::int, 'g'), (x'1327'::int, 't'), (x'132F'::int, 'ch'), (x'133F'::int, 'ts'), (x'134F'::int, 'f')) x(c, cons);

INSERT INTO public.search_affixes (id, script, kind, affix, becomes, min_left, ends) VALUES
  (1, 'ethiopic', 'prefix', 'የ', '', 2, false), (2, 'ethiopic', 'suffix', 'ና', '', 3, false),
  (3, 'ethiopic', 'suffix', 'ዎች', '', 2, true), (4, 'ethiopic', 'plural_o', 'ች', '', 2, true),
  (5, 'latin', 'suffix', 'ss', 'ss', 2, true), (6, 'latin', 'suffix', 'ies', 'y', 3, true), (7, 'latin', 'suffix', 's', '', 3, true),
  -- an Ethiopic plural typed in Latin letters
  (8, 'roman', 'suffix', 'woch', '', 2, true), (9, 'roman', 'suffix', 'och', '', 2, true);

-- ------------------------------------------------------------ 3. the one normaliser and its readings
CREATE FUNCTION public.search_rules_changed() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  -- the folds as one pair of strings, and a new version: the catalogue's finder sees another version at its next sweep, is
  -- rebuilt, and queues every ad whose category's words changed with it
  INSERT INTO public.search_fold_map AS m (id, from_chars, to_chars, version)
  SELECT true, coalesce(string_agg(f.from_char, '' ORDER BY f.from_char COLLATE "C"), ''), coalesce(string_agg(f.to_char, '' ORDER BY f.from_char COLLATE "C"), ''), 1
    FROM public.search_folds f
  ON CONFLICT (id) DO UPDATE SET from_chars = excluded.from_chars, to_chars = excluded.to_chars, version = m.version + 1;
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.search_rules_changed() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_rules_changed() TO service_role;
CREATE TRIGGER search_folds_changed AFTER INSERT OR UPDATE OR DELETE ON public.search_folds FOR EACH STATEMENT EXECUTE FUNCTION public.search_rules_changed();
CREATE TRIGGER search_affixes_changed AFTER INSERT OR UPDATE OR DELETE ON public.search_affixes FOR EACH STATEMENT EXECUTE FUNCTION public.search_rules_changed();
CREATE TRIGGER search_roman_changed AFTER INSERT OR UPDATE OR DELETE ON public.search_roman FOR EACH STATEMENT EXECUTE FUNCTION public.search_rules_changed();
-- the seeds above came before the trigger: the first map is written here, version 1
UPDATE public.search_folds SET note = note WHERE script = 'ethiopic';

CREATE FUNCTION public.search_norm(p text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- the marks written over a letter go first (Latin accents apart, Arabic vowel signs, the Ethiopic gemination marks)
  SELECT btrim(regexp_replace(
           translate(regexp_replace(lower(normalize(left(coalesce(p, ''), 20000), NFKC)), '[\u0300-\u036F\u064B-\u0652\u0670\u135D-\u135F]+', '', 'g'),
                     m.from_chars, m.to_chars),
           '[^[:alnum:]]+', ' ', 'g'))
    FROM public.search_fold_map m
$fn$;

CREATE FUNCTION public.search_stem(p_word text) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE
  v text := p_word;
  a record;
  v_script text := CASE WHEN p_word ~ '[\u1200-\u135A]' THEN 'ethiopic' WHEN p_word ~ '^[a-z]+$' THEN 'latin' END;
  v_o integer;
  v_done boolean := false;
BEGIN
  IF v_script IS NULL THEN RETURN p_word; END IF;
  FOR a IN SELECT * FROM public.search_affixes x WHERE x.script = v_script ORDER BY x.id LOOP
    CONTINUE WHEN char_length(v) - char_length(a.affix) + char_length(a.becomes) < a.min_left;
    IF a.kind = 'prefix' AND starts_with(v, a.affix) THEN
      v := a.becomes || substr(v, char_length(a.affix) + 1);
    ELSIF v_done OR right(v, char_length(a.affix)) <> a.affix THEN
      CONTINUE;
    ELSIF a.kind = 'suffix' THEN
      v := left(v, -char_length(a.affix)) || a.becomes;
      v_done := a.ends;
    ELSIF a.kind = 'plural_o' THEN
      -- the ending after a seventh-order syllable: that syllable returns to its sixth order
      v_o := ascii(right(left(v, -char_length(a.affix)), 1));
      IF v_o BETWEEN x'1200'::int AND x'1357'::int AND v_o % 8 = 6 THEN
        v := left(v, -char_length(a.affix) - 1) || chr(v_o - 1);
        v_done := a.ends;
      END IF;
    END IF;
  END LOOP;
  RETURN v;
END $fn$;

CREATE FUNCTION public.search_roman_of(p text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT CASE WHEN bool_or(r.ch IS NOT NULL) THEN string_agg(coalesce(r.roman, c.ch), '' ORDER BY c.n) END
    FROM regexp_split_to_table(p, '') WITH ORDINALITY c(ch, n) LEFT JOIN public.search_roman r ON r.ch = c.ch
$fn$;

CREATE FUNCTION public.search_roman_key(p text) RETURNS text
LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT nullif(regexp_replace(regexp_replace(translate(regexp_replace(replace(replace(lower(p), 'ph', 'f'), 'gn', 'ny'), 'c(?!h)', 'k', 'g'),
           'q', 'k'), '[aeiou]', '', 'g'), '([a-z])\1+', '\1', 'g'), '')
$fn$;

REVOKE ALL ON FUNCTION public.search_norm(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_norm(text) TO service_role;
REVOKE ALL ON FUNCTION public.search_stem(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_stem(text) TO service_role;
REVOKE ALL ON FUNCTION public.search_roman_of(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_roman_of(text) TO service_role;
REVOKE ALL ON FUNCTION public.search_roman_key(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_roman_key(text) TO service_role;

-- plurals a word does not make by its ending
INSERT INTO public.search_aliases (term, alias, term_norm, alias_norm)
SELECT a, b, public.search_norm(a), public.search_norm(b) FROM (VALUES
  ('መጽሐፍ', 'መጻሕፍት'), ('እንስሳ', 'እንስሳት'), ('ሕፃን', 'ሕፃናት'), ('ልጅ', 'ልጆች'), ('ሰው', 'ሰዎች'), ('መምህር', 'መምህራን'), ('ገዳም', 'ገዳማት'),
  ('ቃል', 'ቃላት'), ('ዓመት', 'ዓመታት'), ('man', 'men'), ('woman', 'women'), ('child', 'children')) x(a, b);

-- ------------------------------------------------------------ 4. the catalogue's finder on the same rules
CREATE INDEX catalog_find_index_category_idx ON public.catalog_find_index (category_id, kind);
CREATE OR REPLACE FUNCTION public.catalog_find_norm(p text)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$ SELECT public.search_norm(p) $fn$;

CREATE OR REPLACE FUNCTION public.catalog_find_version()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
 SELECT md5(public.get_category_tree_version()
 || '|' || coalesce((SELECT to_char(max(updated_at), 'YYYYMMDDHH24MISS.US') FROM public.attributes), '-')
 || '|' || (SELECT count(*)::text FROM public.attributes)
 || '|' || coalesce((SELECT to_char(max(updated_at), 'YYYYMMDDHH24MISS.US') FROM public.category_attribute_links), '-')
 || '|' || (SELECT count(*)::text FROM public.category_attribute_links)
 || '|' || coalesce((SELECT to_char(max(updated_at), 'YYYYMMDDHH24MISS.US') FROM public.entity_translations WHERE entity_type IN ('category','attribute')), '-')
 || '|' || (SELECT count(*)::text FROM public.entity_translations WHERE entity_type IN ('category','attribute') AND status='approved')
 || '|' || coalesce((SELECT string_agg(code, ',' ORDER BY code) FROM public.languages WHERE enabled_public), '-')
 || '|' || (SELECT m.version::text FROM public.search_fold_map m));
$function$;

CREATE OR REPLACE FUNCTION public.catalog_find(q text, lang text, lim integer DEFAULT 8)
 RETURNS TABLE(leaf_id uuid, slug text, path text[], icon text, matches jsonb, score numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
#variable_conflict use_column
DECLARE v_q text:=catalog_find.q; v_lang text:=catalog_find.lang; v_lim integer:=catalog_find.lim;
BEGIN
 IF v_q IS NULL OR char_length(btrim(v_q))<2 OR char_length(v_q)>64 THEN RETURN; END IF;
 IF v_lim IS NULL OR v_lim<1 OR v_lim>8 THEN RAISE EXCEPTION 'badLimit' USING ERRCODE='22023'; END IF;
 IF v_lang IS NULL OR v_lang !~ '^[a-z]{2,3}$' THEN RAISE EXCEPTION 'badLang' USING ERRCODE='22023'; END IF;
 -- S2: answers from the current index; rebuilds happen after commits and in the sweep.
 RETURN QUERY WITH sure AS (SELECT s.value AS v FROM public.search_settings s WHERE s.key='fuzzy_min'),
 terms AS (SELECT DISTINCT t FROM unnest(regexp_split_to_array(public.catalog_find_norm(v_q),' ')) t WHERE char_length(t)>=2 LIMIT 6),
 lex AS (SELECT tr.t,x.term_norm,CASE WHEN x.term_norm=tr.t THEN 3.0 WHEN x.term_norm LIKE tr.t||'%' OR x.term_norm LIKE '% '||tr.t||'%' THEN 2.0 ELSE similarity(x.term_norm,tr.t)::numeric END m
  FROM terms tr JOIN public.catalog_find_terms x ON char_length(tr.t)>=3 AND (x.term_norm % tr.t OR x.term_norm LIKE '%'||tr.t||'%')
  UNION ALL SELECT tr.t,x.term_norm,CASE WHEN x.term_norm=tr.t THEN 3.0 ELSE 2.0 END::numeric FROM terms tr JOIN public.catalog_find_terms x ON char_length(tr.t)=2 AND x.term_norm LIKE tr.t||'%'),
 hits AS (SELECT l.t,i.category_id,i.attribute_key,i.option_value,(l.m*1000+CASE WHEN i.lang=v_lang THEN 150 ELSE 0 END+i.weight/4.0)::numeric pts FROM lex l JOIN public.catalog_find_index i ON i.term_norm=l.term_norm
  -- INC-1649: a likeness alone needs the search's own least likeness; a word inside a longer one keeps the old bar
  WHERE l.m>=(SELECT sure.v FROM sure) OR (l.m>=0.3 AND l.term_norm LIKE '%'||l.t||'%')),
 best AS (SELECT DISTINCT ON (h.category_id,h.t) h.category_id,h.t,h.pts,h.attribute_key,h.option_value FROM hits h ORDER BY h.category_id,h.t,h.pts DESC,h.attribute_key NULLS FIRST),
 leafs AS (SELECT b.category_id,count(*) n,sum(b.pts) s,coalesce(jsonb_agg(DISTINCT jsonb_build_object('key',b.attribute_key,'value',b.option_value)) FILTER (WHERE b.option_value IS NOT NULL),'[]'::jsonb) pairs FROM best b GROUP BY b.category_id),
 top AS (SELECT l.* FROM leafs l ORDER BY l.n DESC,l.s DESC LIMIT 16),
 ranked AS (SELECT l.*,coalesce(x.lc,0) lc FROM top l LEFT JOIN LATERAL (SELECT count(*) lc FROM public.listings x WHERE x.category_id=l.category_id AND x.status='active') x ON true)
 SELECT r.category_id,c.slug,public.catalog_find_path(r.category_id,v_lang),c.icon,r.pairs,round(r.s,1) FROM ranked r JOIN public.categories c ON c.id=r.category_id ORDER BY r.n DESC,r.s DESC,r.lc DESC,c.slug LIMIT v_lim;
END $function$;

CREATE OR REPLACE FUNCTION public.catalog_find_refresh(p_force boolean)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_version text; v_rows integer; v_waited boolean;
BEGIN
 v_waited := NOT pg_try_advisory_xact_lock(hashtext('catalog_find_rebuild')::bigint);
 IF v_waited THEN PERFORM pg_advisory_xact_lock(hashtext('catalog_find_rebuild')::bigint); END IF;
 IF current_setting('catalog_find.fail_test', true) = '1' THEN
  RAISE EXCEPTION 'catalog_find_refresh: injected failure';
 END IF;
 v_version := public.catalog_find_version();
 IF (NOT p_force OR v_waited) AND EXISTS (SELECT 1 FROM public.catalog_find_index WHERE catalog_version = v_version) THEN
  RETURN -1;
 END IF;
 DELETE FROM public.catalog_find_index WHERE term_norm IS NOT NULL;
 WITH RECURSIVE
 pub AS (SELECT code FROM public.languages WHERE enabled_public),
 leaf AS (SELECT c.id FROM public.categories c WHERE c.is_active AND c.allow_listings AND NOT EXISTS
   (SELECT 1 FROM public.category_tree_pointers p JOIN public.categories k ON k.id=p.child_id AND k.is_active WHERE p.parent_id=c.id)),
 anc AS (SELECT l.id leaf_id,l.id cat_id,0 depth FROM leaf l UNION ALL
   SELECT a.leaf_id,public.cat_primary_parent(a.cat_id),a.depth+1 FROM anc a WHERE a.depth<10 AND public.cat_primary_parent(a.cat_id) IS NOT NULL),
 cname AS (SELECT id cat_id,'en' lang,name_en term FROM public.categories
   UNION ALL SELECT id,'am',name_am FROM public.categories WHERE coalesce(name_am,'')<>''
   UNION ALL SELECT entity_id,lang_code,value FROM public.entity_translations WHERE entity_type='category' AND field='name' AND status='approved' AND coalesce(value,'')<>''),
 links AS (SELECT l.id leaf_id,e.attribute_id,e.link_id FROM leaf l CROSS JOIN LATERAL public.effective_category_links(l.id) e),
 attr AS (SELECT a.*,(a.depends_on IS NOT NULL OR EXISTS (SELECT 1 FROM public.attributes b WHERE b.depends_on=a.id)
   OR EXISTS (SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.options)='array' THEN a.options ELSE '[]'::jsonb END) o WHERE o.value ? 'facts' OR o.value ? 'allowed')) is_fold FROM public.attributes a),
 alabel AS (SELECT id attribute_id,'en' lang,name_en term FROM public.attributes
   UNION ALL SELECT id,'am',name_am FROM public.attributes WHERE coalesce(name_am,'')<>''
   UNION ALL SELECT entity_id,lang_code,value FROM public.entity_translations WHERE entity_type='attribute' AND field='label' AND status='approved' AND coalesce(value,'')<>''),
 opt AS (SELECT lk.leaf_id,a.attr_key,a.is_fold,o.value rec FROM links lk JOIN attr a ON a.id=lk.attribute_id JOIN public.category_attribute_links cl ON cl.id=lk.link_id
   CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.options)='array' THEN a.options ELSE '[]'::jsonb END) o
   WHERE coalesce((o.value->>'active')::boolean,true) AND coalesce(o.value->>'value','')<>'' AND (cl.allowed_options IS NULL OR (o.value->>'value')=ANY(cl.allowed_options))),
 oterm AS (SELECT leaf_id,attr_key,is_fold,rec->>'value' val,'en' lang,rec->>'label_en' term FROM opt
   UNION ALL SELECT leaf_id,attr_key,is_fold,rec->>'value','am',rec->>'label_am' FROM opt
   UNION ALL SELECT leaf_id,attr_key,is_fold,rec->>'value',CASE WHEN al ~ '[ሀ-፿]' THEN public.language_code('pair') ELSE public.language_code('base') END,al FROM opt
    CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN jsonb_typeof(rec->'aliases')='array' THEN rec->'aliases' ELSE '[]'::jsonb END) al),
 allrows AS (
  SELECT n.term,n.lang,'category'::text kind,a.leaf_id category_id,NULL::text attribute_key,NULL::text option_value,CASE WHEN a.depth=0 THEN 400 ELSE greatest(200-a.depth*10,100) END weight FROM anc a JOIN cname n ON n.cat_id=a.cat_id
  UNION ALL SELECT l.term,l.lang,'attribute_label',lk.leaf_id,a.attr_key,NULL,150 FROM links lk JOIN attr a ON a.id=lk.attribute_id JOIN alabel l ON l.attribute_id=a.id
  UNION ALL SELECT a.unit,'en','attribute_label',lk.leaf_id,a.attr_key,NULL,120 FROM links lk JOIN attr a ON a.id=lk.attribute_id WHERE a.attr_type='number' AND coalesce(a.unit,'')<>''
  UNION ALL SELECT t.term,t.lang,'option',t.leaf_id,t.attr_key,t.val,CASE WHEN t.is_fold THEN 300 ELSE 200 END FROM oterm t WHERE coalesce(t.term,'')<>'')
 INSERT INTO public.catalog_find_index(term,term_norm,lang,kind,category_id,attribute_key,option_value,weight,catalog_version)
 SELECT DISTINCT ON (r.category_id,public.catalog_find_norm(r.term),r.lang,r.kind,r.attribute_key,r.option_value)
 r.term,public.catalog_find_norm(r.term),r.lang,r.kind,r.category_id,r.attribute_key,r.option_value,r.weight,v_version FROM allrows r
 WHERE r.lang IN (SELECT code FROM pub) AND public.catalog_find_norm(r.term)<>''
 ORDER BY r.category_id,public.catalog_find_norm(r.term),r.lang,r.kind,r.attribute_key,r.option_value,r.weight DESC
 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS v_rows=ROW_COUNT;
 DELETE FROM public.catalog_find_terms WHERE term_norm IS NOT NULL;
 INSERT INTO public.catalog_find_terms(term_norm) SELECT DISTINCT term_norm FROM public.catalog_find_index ON CONFLICT DO NOTHING;
 -- INC-1911, INC-1921: a category whose words, filters or price rules changed has its shown ads refreshed by the queue
 WITH now_marks AS (
  SELECT c.id AS category_id, md5(coalesce(i.t,'')||'|'||coalesce(l.t,'')||'|'||concat_ws(',',c.price_enabled,c.default_price_period,(SELECT m.version FROM public.search_fold_map m))) AS mark
    FROM public.categories c
    LEFT JOIN (SELECT x.category_id, string_agg(concat_ws(chr(31),x.term_norm,x.lang,x.kind,x.attribute_key,x.option_value),chr(30) ORDER BY x.term_norm,x.lang,x.kind,x.attribute_key,x.option_value) AS t
                 FROM public.catalog_find_index x WHERE x.kind IN ('category','option') GROUP BY 1) i ON i.category_id=c.id
    LEFT JOIN LATERAL (SELECT string_agg(e.attribute_id::text||e.is_filterable::text,',' ORDER BY e.attribute_id) AS t FROM public.effective_category_links(c.id) e) l ON true
   WHERE c.allow_listings),
 moved AS (
  INSERT INTO public.catalog_find_marks AS k (category_id, mark) SELECT n.category_id, n.mark FROM now_marks n
  ON CONFLICT (category_id) DO UPDATE SET mark=excluded.mark, updated_at=now() WHERE k.mark IS DISTINCT FROM excluded.mark
  RETURNING k.category_id)
 INSERT INTO public.find_refresh_queue AS r (listing_id)
 SELECT DISTINCT f.listing_id FROM moved v JOIN public.listings l ON l.category_id=v.category_id JOIN public.feed_index f ON f.listing_id=l.id
 ON CONFLICT (listing_id) DO UPDATE SET queued_at=now();
 ANALYZE public.catalog_find_index; ANALYZE public.catalog_find_terms;
 RETURN v_rows;
END $function$;

REVOKE ALL ON FUNCTION public.catalog_find_norm(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find_norm(text) TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find_version() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find_version() TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find(text,text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find(text,text,integer) TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find_refresh(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find_refresh(boolean) TO service_role;
SELECT public.catalog_find_refresh(true);

-- >>> BEGIN PROOF cursor-s5-b-file-1
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.search_norm(text)', '2ccf04b623557c02ae3af968a41404f4'],
    ['public.search_stem(text)', 'ad57d8ce1230868c1c6c70e571170045'],
    ['public.search_roman_of(text)', 'a0530e12914d3c20d0cf60053677d3a2'],
    ['public.search_roman_key(text)', '7f00a3ce852c8d2ab3488b8faa34e357'],
    ['public.search_rules_changed()', '87c0dea8661a53abb0f94b6fd382c180'],
    ['public.catalog_find_norm(text)', '0ab3b482f4f6b64cda72bc965fe115d7'],
    ['public.catalog_find_version()', 'b78ad56eaf312854cc3d720374d162a5'],
    ['public.catalog_find(text,text,integer)', '48b901be02bdc9e42eb799cb06dbd16b'],
    ['public.catalog_find_refresh(boolean)', 'd9a9a65aa660a7a8b9725d188223147c']];
  i       integer;
  v_got   text;
  v_n     integer;
  v_state text;
  v_msg   text;
BEGIN
  -- the bodies this file declares, and no browser role may run one that is the service's
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-b file 1 proof: % is not the body this file declares', v_cases[i][1];
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_proc p, unnest(ARRAY['anon', 'authenticated']) AS r(role)
              WHERE p.pronamespace = 'public'::regnamespace AND p.proname IN ('search_norm', 'search_stem', 'search_roman_of', 'search_roman_key', 'search_rules_changed')
                AND has_function_privilege(r.role, p.oid, 'EXECUTE')) THEN
    RAISE EXCEPTION 'cursor-s5-b file 1 proof: a browser role may run a function of the rules';
  END IF;
  -- (a) one word however it is typed: case, accents, the marks and the families of one sound, separators
  v_got := concat_ws('|', public.search_norm('  CAFÉ—Zürich  '), public.search_norm('ሐምሌ') = public.search_norm('ሀምሌ'), public.search_norm('ፀሐይ') = public.search_norm('ጸሀይ'),
                     public.search_norm('ዓለም') = public.search_norm('አለም'), public.search_norm('ቤት፡መኪና።'), public.search_norm(NULL));
  IF v_got IS DISTINCT FROM 'cafe zurich|t|t|t|ቤት መኪና|' THEN
    RAISE EXCEPTION 'cursor-s5-b file 1 proof (a): the normaliser answered %', v_got;
  END IF;
  -- (b) the light stems, in both scripts, and a word no rule reaches
  v_got := concat_ws('|', public.search_stem(public.search_norm('መኪናዎች')) = public.search_norm('መኪና'), public.search_stem(public.search_norm('ሆቴሎች')) = public.search_norm('ሆቴል'),
                     public.search_stem('batteries'), public.search_stem('cars'), public.search_stem('glass'), public.search_stem('c200'));
  IF v_got IS DISTINCT FROM 't|t|battery|car|glass|c200' THEN
    RAISE EXCEPTION 'cursor-s5-b file 1 proof (b): the stems answered %', v_got;
  END IF;
  -- (c) a word's Latin reading and its key: two spellings of one word meet
  v_got := concat_ws('|', public.search_roman_of(public.search_norm('መኪና')), public.search_roman_key('mekina') = public.search_roman_key(public.search_roman_of(public.search_norm('መኪና'))),
                     public.search_roman_key('makina') = public.search_roman_key('meqinna'), public.search_roman_of('car') IS NULL);
  IF v_got IS DISTINCT FROM 'mekina|t|t|t' THEN
    RAISE EXCEPTION 'cursor-s5-b file 1 proof (c): the readings answered %', v_got;
  END IF;
  -- (d) the finder holds no word the one normaliser would write another way
  SELECT count(*) INTO v_n FROM public.catalog_find_index x WHERE x.term_norm IS DISTINCT FROM public.search_norm(x.term);
  IF v_n <> 0 THEN
    RAISE EXCEPTION 'cursor-s5-b file 1 proof (d): % finder rows are not the normaliser''s', v_n;
  END IF;
  BEGIN
    -- (e) a changed rule moves the version, and with it the finder's
    v_got := public.catalog_find_version() || ':' || (SELECT m.version FROM public.search_fold_map m);
    INSERT INTO public.search_folds (from_char, to_char, script) VALUES (chr(57344), 'a', 'proof');
    IF public.catalog_find_version() || ':' || (SELECT m.version FROM public.search_fold_map m) = v_got OR public.search_norm(chr(57344)) <> 'a' THEN
      RAISE EXCEPTION 'cursor-s5-b file 1 proof (e): a new fold changed nothing';
    END IF;
    RAISE EXCEPTION 'cursor-s5-b-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-b-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.search_folds WHERE script = 'proof') THEN
    RAISE EXCEPTION 'cursor-s5-b file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-b-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261226120000') ON CONFLICT DO NOTHING;
