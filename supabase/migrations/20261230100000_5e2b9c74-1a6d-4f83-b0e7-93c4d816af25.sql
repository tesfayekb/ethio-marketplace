-- e2e-areas: feed, admin
-- Stage 5, lane C5W2, file 1 of 3: AN AMOUNT ASKED OF EVERY CURRENCY, AND THREE REPAIRS OF THE SEARCH'S STAFF DOORS (brief
-- docs/governance/briefs/cursor-s5-f.md, contracts 1 to 3).
--   1. find_normalise (redeclared): a price may name the currency its amounts are READ in and ask them of every ad (`any`,
--      INC-2030): the comparison price every ad holds is met at the rates it was reckoned at. A currency with no rate says so
--      (noRate). A price without `any` reads as before.
--   2. admin_search_fold_set and admin_search_fold_clear (redeclared, INC-2004): the audit names each name and each everyday word
--      a changed letter took with it; a letter is removed as it was kept, however it is typed.
--   3. admin_search_prepare (redeclared, INC-2004): an ad whose translation failed for good is queued again.
--   4. Compare per category (DEC-949): `compare` (always) and `no_compare` (never) join the words categories.capabilities may
--      hold, and the import's. File 3 answers which categories offer it.
-- Chained after the mark 20261229170200; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.find_normalise(uuid,jsonb)', '2647613f50b998e308b9b4dbcf6fbd3b'],
    ['public.admin_search_fold_set(text,text,text,text)', 'f0a90bd0015b7fe2d9ed8e88c9644f04'],
    ['public.admin_search_fold_clear(text)', 'd073a8e6996b0d24335b3cf00c722c4d'],
    ['public.admin_search_prepare(text)', 'aa75c41208eca6511c26a64afc2d8b51'],
    ['public.cat_import_plan(jsonb,text)', '67fc5da2f1f2b1ef9d2ba33032f4c453']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229170200') THEN
    RAISE EXCEPTION 'cursor-s5-f file 1: the mark 20261229170200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120000') THEN
    RAISE EXCEPTION 'cursor-s5-f file 1: this file is already applied (mark 20261230120000)';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-f file 1: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- INC-2004: what the names and the everyday words are before a letter's change, and which of them went with it
CREATE FUNCTION public.search_names_held() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $fn$
  SELECT coalesce((SELECT jsonb_object_agg(a.id, a.term || ' = ' || a.alias) FROM public.search_aliases a), '{}'::jsonb)
      || coalesce((SELECT jsonb_object_agg(w.id, w.lang || ': ' || w.word) FROM public.category_words w), '{}'::jsonb)
$fn$;
CREATE FUNCTION public.search_names_gone(p_held jsonb) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $fn$
  SELECT coalesce(jsonb_agg(h.value ORDER BY h.value #>> '{}'), '[]'::jsonb) FROM jsonb_each(p_held) h WHERE NOT public.search_names_held() ? h.key
$fn$;
REVOKE ALL ON FUNCTION public.search_names_held() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_names_held() TO service_role;
REVOKE ALL ON FUNCTION public.search_names_gone(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_names_gone(jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.find_normalise(p_category_id uuid, p_find_in jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_max     constant integer := 8;
  v_in      jsonb := coalesce(p_find_in, '{}'::jsonb);
  v_sort    text := 'best';
  v_here    boolean := false;
  v_f       jsonb := '[]'::jsonb;
  v_price   jsonb;
  v_cur     text;
  v_min     numeric;
  v_max     numeric;
  v_per     text;
  v_default text;
  v_periods boolean := false;
  v_item    jsonb;
  v_key     text;
  v_type    text;
  v_options jsonb;
  v_attr    uuid;
  v_seen    text[] := '{}';
BEGIN
  IF jsonb_typeof(v_in) <> 'object' THEN
    PERFORM public.door_refuse('badFind');
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_in) k WHERE k NOT IN ('sort', 'here', 'photos', 'price', 'f', 'q'))
     OR (v_in ? 'here' AND jsonb_typeof(v_in -> 'here') <> 'boolean')
     OR (v_in ? 'photos' AND jsonb_typeof(v_in -> 'photos') <> 'boolean')
     OR (v_in ? 'q' AND (jsonb_typeof(v_in -> 'q') <> 'string' OR char_length(btrim(v_in ->> 'q')) NOT BETWEEN 1 AND 80)) THEN
    PERFORM public.door_refuse('badFind');
  END IF;
  IF v_in ? 'sort' THEN
    v_sort := v_in ->> 'sort';
    IF v_sort IS NULL OR v_sort NOT IN ('best', 'new', 'price_asc', 'price_desc') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
  END IF;
  v_here := coalesce(v_in -> 'here' = 'true'::jsonb, false);
  -- the words are one filter more; a search with a word nothing holds asks for a query nothing answers
  IF v_in ? 'q' THEN
    v_item := public.search_query(v_in ->> 'q');
    v_f := v_f || jsonb_build_object('k', '$words', 'v', v_item ->> 'tsq', 'n', coalesce((v_item -> 'rarest')::integer, 0));
  END IF;
  IF v_in -> 'photos' = 'true'::jsonb THEN
    v_f := v_f || '{"k":"$photo","v":"yes"}'::jsonb;
  END IF;

  IF v_in ? 'price' THEN
    v_price := v_in -> 'price';
    IF jsonb_typeof(v_price) <> 'object' THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_price) k WHERE k NOT IN ('min', 'max', 'cur', 'per', 'any'))
       OR NOT v_price ?| ARRAY['min', 'max', 'cur']
       OR (v_price ? 'cur' AND jsonb_typeof(v_price -> 'cur') <> 'string')
       OR (v_price ? 'min' AND jsonb_typeof(v_price -> 'min') <> 'number')
       OR (v_price ? 'max' AND jsonb_typeof(v_price -> 'max') <> 'number')
       OR (v_price ? 'any' AND (v_price -> 'any' <> 'true'::jsonb OR NOT v_price ? 'cur' OR NOT v_price ?| ARRAY['min', 'max']))
       OR (v_price ? 'per' AND jsonb_typeof(v_price -> 'per') <> 'string') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    v_cur := v_price ->> 'cur';
    IF v_cur IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.currencies c WHERE c.code::text = v_cur) THEN
      PERFORM public.door_refuse('unknownCurrency');
    END IF;
    v_min := (v_price -> 'min')::numeric;
    v_max := (v_price -> 'max')::numeric;
    IF v_min < 0 OR v_max < 0 OR v_min > v_max THEN
      PERFORM public.door_refuse('badFilterValue', '$price');
    END IF;
    v_per := v_price ->> 'per';
    IF v_per NOT IN ('once', 'hour', 'day', 'week', 'month', 'year') THEN
      PERFORM public.door_refuse('badFilterValue', '$period');
    END IF;
    IF v_price ? 'any' THEN
      -- INC-2030: the amounts are read in this currency and asked of every ad, whatever it is priced in, by the comparison
      -- price every ad is stored with (find_cmp_price); a currency with no rate says so
      IF public.find_cmp_price('fixed', 1, v_cur) IS NULL THEN
        PERFORM public.door_refuse('noRate', v_cur);
      END IF;
      v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$price', 'min', trim_scale(public.find_cmp_price('fixed', v_min, v_cur)),
        'max', trim_scale(public.find_cmp_price('fixed', v_max, v_cur))));
    ELSIF v_cur IS NOT NULL THEN
      -- DEC-944: a currency asks for the ads priced in it; an amount beside it is read in it, as the seller typed it
      v_f := v_f || jsonb_build_object('k', '$currency', 'v', v_cur);
      IF v_min IS NOT NULL OR v_max IS NOT NULL THEN
        v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$amount', 'min', trim_scale(v_min), 'max', trim_scale(v_max)));
      END IF;
    ELSE
      -- no currency is every currency: the amounts are the reference currency's, as the stored comparison price is
      v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$price', 'min', trim_scale(v_min), 'max', trim_scale(v_max)));
    END IF;
    -- DEC-929 (INC-1913): periods are read over the browsed category and every category below it; the period
    -- asked by default is the browsed category's
    SELECT c.default_price_period INTO v_default FROM public.categories c WHERE c.id = p_category_id;
    v_periods := public.find_takes_periods(p_category_id);
    IF v_periods AND (v_min IS NOT NULL OR v_max IS NOT NULL OR v_per IS NOT NULL) THEN
      v_f := v_f || jsonb_build_object('k', '$period', 'v', coalesce(v_per, v_default));
    END IF;
  END IF;

  IF v_in ? 'f' THEN
    IF jsonb_typeof(v_in -> 'f') <> 'array' THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    IF jsonb_array_length(v_in -> 'f') > c_max THEN
      PERFORM public.door_refuse('tooManyFilters');
    END IF;
    FOR v_item IN SELECT e.value FROM jsonb_array_elements(v_in -> 'f') e LOOP
      IF jsonb_typeof(v_item) <> 'object' THEN
        PERFORM public.door_refuse('badFind');
      END IF;
      v_key := v_item ->> 'k';
      IF coalesce(jsonb_typeof(v_item -> 'k'), '') <> 'string' OR char_length(v_key) > 80 OR v_key !~ '^[A-Za-z0-9_$-]+$'
         OR EXISTS (SELECT 1 FROM jsonb_object_keys(v_item) k WHERE k NOT IN ('k', 'v', 'min', 'max')) THEN
        PERFORM public.door_refuse('badFind');
      END IF;
      IF v_key = ANY (v_seen) THEN
        PERFORM public.door_refuse('tooManyFilters');
      END IF;
      v_seen := v_seen || v_key;
      SELECT a.id, a.attr_type, a.options INTO v_attr, v_type, v_options
        FROM public.attributes a
       WHERE a.attr_key = v_key AND a.attr_type IN ('single_select', 'multi_select', 'boolean', 'number')
         AND EXISTS (SELECT 1 FROM public.find_links(p_category_id) l WHERE l.attribute_id = a.id);
      IF NOT FOUND THEN
        PERFORM public.door_refuse('unknownFilter', v_key);
      END IF;
      IF v_type = 'number' THEN
        IF v_item ? 'v' OR NOT (v_item ? 'min' OR v_item ? 'max')
           OR (v_item ? 'min' AND jsonb_typeof(v_item -> 'min') <> 'number')
           OR (v_item ? 'max' AND jsonb_typeof(v_item -> 'max') <> 'number') THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        v_min := (v_item -> 'min')::numeric;
        v_max := (v_item -> 'max')::numeric;
        IF v_min > v_max THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', v_key, 'min', trim_scale(v_min), 'max', trim_scale(v_max)));
      ELSE
        IF v_item ? 'min' OR v_item ? 'max' OR coalesce(jsonb_typeof(v_item -> 'v'), '') <> 'string' THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        IF v_type = 'boolean' THEN
          IF v_item ->> 'v' NOT IN ('yes', 'no') THEN
            PERFORM public.door_refuse('badFilterValue', v_key);
          END IF;
        ELSIF NOT EXISTS (
          SELECT 1 FROM jsonb_array_elements(coalesce(v_options, '[]'::jsonb)) o
           WHERE o.value ->> 'value' = v_item ->> 'v' AND o.value -> 'active' IS DISTINCT FROM 'false'::jsonb
             AND EXISTS (SELECT 1 FROM public.find_links(p_category_id) l
                          WHERE l.attribute_id = v_attr
                            AND (l.allowed_options IS NULL OR o.value ->> 'value' = ANY (l.allowed_options)))) THEN
          PERFORM public.door_refuse('badFilterValue', v_key);
        END IF;
        v_f := v_f || jsonb_build_object('k', v_key, 'v', v_item ->> 'v');
      END IF;
    END LOOP;
  END IF;

  -- equal requests give equal text
  RETURN jsonb_build_object('sort', v_sort, 'here', v_here, 'f',
    (SELECT coalesce(jsonb_agg(e.value ORDER BY (e.value ->> 'k') COLLATE "C", (e.value ->> 'v') COLLATE "C"), '[]'::jsonb)
       FROM jsonb_array_elements(v_f) e));
END $fn$;
REVOKE ALL ON FUNCTION public.find_normalise(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_normalise(uuid,jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_search_fold_set(p_from text, p_to text, p_script text, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_from text := lower(normalize(btrim(coalesce(p_from, '')), NFKC));
  v_to   text := lower(normalize(btrim(coalesce(p_to, '')), NFKC));
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_old  jsonb;
  v_new  jsonb;
  v_held jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  IF v_from !~ '^[[:alpha:]]$' OR v_to !~ '^[[:alpha:]]$' OR v_from = v_to
     OR coalesce(p_script, '') !~ '^[a-z]{3,20}$' OR char_length(v_note) > 200 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- one pass turns a letter once: a letter that others are read as is read as nothing else, and the other way round
  PERFORM pg_advisory_xact_lock(hashtext('search_folds'));
  IF EXISTS (SELECT 1 FROM public.search_folds f WHERE f.to_char = v_from)
     OR EXISTS (SELECT 1 FROM public.search_folds f WHERE f.from_char = v_to) THEN
    PERFORM public.door_refuse('foldChain');
  END IF;
  SELECT to_jsonb(f) INTO v_old FROM public.search_folds f WHERE f.from_char = v_from FOR UPDATE;
  IF v_old ->> 'to_char' = v_to AND v_old ->> 'script' = p_script AND (v_old ->> 'note') IS NOT DISTINCT FROM v_note THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  -- INC-2004: a letter's change may make two names, or two everyday words of one place, one: the audit names what went with it
  v_held := public.search_names_held();
  -- two statements, never an upsert: an upsert fires the rules' trigger twice
  IF v_old IS NULL THEN
    INSERT INTO public.search_folds AS f (from_char, to_char, script, note) VALUES (v_from, v_to, p_script, v_note) RETURNING to_jsonb(f) INTO v_new;
  ELSE
    UPDATE public.search_folds f SET to_char = v_to, script = p_script, note = v_note WHERE f.from_char = v_from RETURNING to_jsonb(f) INTO v_new;
  END IF;
  PERFORM public.log_audit('search.fold.set', 'search_rule', v_from, jsonb_build_object('old', v_old, 'new', v_new, 'gone', public.search_names_gone(v_held)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_fold_set', 'staff_config', SQLERRM);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_search_fold_set(text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_fold_set(text,text,text,text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_search_fold_clear(p_from text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  -- INC-2004: the letter as it was kept, however it is typed
  v_from text := lower(normalize(btrim(coalesce(p_from, '')), NFKC));
  v_old  jsonb;
  v_held jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  PERFORM pg_advisory_xact_lock(hashtext('search_folds'));
  -- INC-2004: a letter's change may make two names, or two everyday words of one place, one: the audit names what went with it
  v_held := public.search_names_held();
  DELETE FROM public.search_folds f WHERE f.from_char = v_from RETURNING to_jsonb(f) INTO v_old;
  IF v_old IS NULL THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('search.fold.clear', 'search_rule', v_from, jsonb_build_object('old', v_old, 'new', NULL, 'gone', public.search_names_gone(v_held)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_fold_clear', 'staff_config', SQLERRM);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_search_fold_clear(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_fold_clear(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_search_prepare(p_language text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_step   constant integer := 2000;
  v_n      integer;
  v_queued integer;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  IF NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = p_language AND g.enabled_public AND g.ai_approval) THEN
    PERFORM public.door_refuse('languageNotReady');
  END IF;
  -- the shown ads with no work for this language yet, or whose work failed for good (INC-2004), newest first, a bounded step at a time; an ad written in the language is
  -- noted as such, so no later step reads it again. The queue's own worker asks the feature's switch and budget before it spends
  WITH step AS MATERIALIZED (
    SELECT s.listing_id FROM public.listing_search s JOIN public.listings l ON l.id = s.listing_id
     WHERE NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.listing_id = s.listing_id AND j.language = p_language AND j.state <> 'failed')
     ORDER BY l.published_at DESC, s.listing_id LIMIT c_step),
  put AS (
    INSERT INTO public.ad_translation_jobs AS j (listing_id, language, state)
    SELECT t.listing_id, p_language, CASE WHEN public.ad_translation_language(t.listing_id) = p_language THEN 'same' ELSE 'queued' END FROM step t
    ON CONFLICT (listing_id, language) DO UPDATE SET state = excluded.state, tries = 0, last_failure = NULL, last_codes = NULL, run_after = now()
      WHERE j.state = 'failed'
    RETURNING j.state)
  SELECT count(*), count(*) FILTER (WHERE p.state = 'queued') INTO v_n, v_queued FROM put p;
  IF v_n = 0 THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('search.prepare', 'language', p_language, jsonb_build_object('queued', v_queued));
  RETURN jsonb_build_object('ok', true, 'queued', v_queued, 'more', v_n = c_step);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_prepare', 'staff_config', SQLERRM);
END
$fn$;
REVOKE ALL ON FUNCTION public.admin_search_prepare(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_prepare(text) TO authenticated, service_role;

-- 4. the words a category's capabilities may hold; the import's plan reads the same list (no door: the change is computed from
-- the live body, one line of it, and both sums are checked)
ALTER TABLE public.categories DROP CONSTRAINT categories_capabilities_check;
ALTER TABLE public.categories ADD CONSTRAINT categories_capabilities_check
  CHECK (capabilities <@ ARRAY['bookable','map_pin','own_place','rented','filled','compare','no_compare']::text[]);
DO $plan$
DECLARE
  c_old constant text := 'WHERE x NOT IN (''bookable'',''map_pin'',''own_place'',''rented'',''filled'') LIMIT 1;';
  c_new constant text := 'WHERE x NOT IN (''bookable'',''map_pin'',''own_place'',''rented'',''filled'',''compare'',''no_compare'') LIMIT 1;';
  v_def text := pg_get_functiondef('public.cat_import_plan(jsonb,text)'::regprocedure);
BEGIN
  IF (length(v_def) - length(replace(v_def, c_old, ''))) <> length(c_old) THEN
    RAISE EXCEPTION 'cursor-s5-f file 1: the import''s list of capabilities is not where it was';
  END IF;
  EXECUTE replace(v_def, c_old, c_new);
END
$plan$;

-- >>> BEGIN PROOF cursor-s5-f-file-1
-- (a) the bodies and the grants; (b) an amount asked of every currency, with a rate, with none, and asked wrongly; (c) a letter
-- that makes two names and two words one names both in the audit, and goes when typed large; (d) a failed translation is queued
-- again, a finished one is not; (e) a category may offer Compare, by hand and by the import's plan
DO $proof$
DECLARE
  v_cases  text[][] := ARRAY[
    ['public.find_normalise(uuid,jsonb)', '3c3af5ebedd8488f5997c6b79227e10f'],
    ['public.admin_search_fold_set(text,text,text,text)', 'e0957ecb4e685bd08eec42964ce48267'],
    ['public.admin_search_fold_clear(text)', 'cefc023a1f927285d31b3decf153a498'],
    ['public.admin_search_prepare(text)', 'bb938f8a732feb74b47d024f83796575']];
  i        integer;
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_w      text;
  -- 'XZ', 'XTS', 'XXX', 'qz' and two letters of a script no language here is written in: scratch codes (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_none   character(3) := 'XXX';
  v_lg     text := 'qz';
  v_l1     text := chr(11568);
  v_l2     text := chr(11569);
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_u      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_ad2    uuid := gen_random_uuid();
  v_r0     text;
  v_got    text;
  v_state  text;
  v_msg    text;
  c        record;
BEGIN
  -- (a)
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE') <> (i > 1) THEN
      RAISE EXCEPTION 'cursor-s5-f file 1 proof (a): the body or the grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;
  IF has_function_privilege('authenticated', 'public.search_names_held()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.search_names_gone(jsonb)'::regprocedure, 'EXECUTE')
     OR (SELECT count(*) FROM pg_proc p WHERE p.oid = 'public.cat_import_plan(jsonb,text)'::regprocedure AND p.prosrc LIKE '%''filled'',''compare'',''no_compare'')%') <> 1 THEN
    RAISE EXCEPTION 'cursor-s5-f file 1 proof (a): a helper is open, or the import''s list lacks compare';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_w := translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_none))
       OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_lg) OR EXISTS (SELECT 1 FROM public.search_folds WHERE from_char IN (v_l1, v_l2)) THEN
      RAISE EXCEPTION 'cursor-s5-f file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2), (v_none, v_tag || ' x', 2);
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order, capabilities)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999, '{compare}') RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);

    -- (b) the scratch currency stands at 4 for one of the reference
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 4);
    v_got := '';
    FOR c IN SELECT * FROM (VALUES
        (1, '{"min":10,"max":100,"cur":"XTS","any":true}'::jsonb), (2, '{"max":100,"cur":"XTS"}'), (3, '{"max":100}'),
        (4, '{"max":100,"cur":"XXX","any":true}'), (5, '{"cur":"XTS","any":true}'), (6, '{"max":100,"any":true}'), (7, '{"max":100,"cur":"XTS","any":"yes"}'),
        (8, '{"max":100,"cur":"XTS","any":false}')) x(n, p) ORDER BY n LOOP
      BEGIN
        v_got := v_got || (public.find_normalise(v_cat, jsonb_build_object('price', c.p)) ->> 'f') || ';';
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := v_got || SQLERRM || ';';
      END;
    END LOOP;
    IF v_got IS DISTINCT FROM '[{"k": "$price", "max": 25, "min": 2.5}];[{"k": "$amount", "max": 100}, {"k": "$currency", "v": "XTS"}];[{"k": "$price", "max": 100}];noRate:XXX;badFind;badFind;badFind;badFind;' THEN
      RAISE EXCEPTION 'cursor-s5-f file 1 proof (b): %', v_got;
    END IF;

    -- (c)
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    INSERT INTO public.search_aliases (term, alias, term_norm, alias_norm, created_at)
    SELECT v_w || 'a', v_w || x.l, public.search_norm(v_w || 'a'), public.search_norm(v_w || x.l), now() - x.b FROM (VALUES (v_l1, interval '1 minute'), (v_l2, interval '0')) x(l, b);
    INSERT INTO public.category_words (category_id, lang, word, fit, source, created_at)
    VALUES (v_cat, 'en', v_w || v_l1, 'main', 'curator', now() - interval '1 minute'), (v_cat, 'en', v_w || v_l2, 'main', 'curator', now());
    v_got := (public.admin_search_fold_set(v_l1, v_l2, 'scratch', NULL) ->> 'ok') || ',' || (public.admin_search_fold_clear(' ' || upper(v_l1)) ->> 'ok') || ',';
    v_got := v_got || (SELECT string_agg(jsonb_array_length(a.meta -> 'gone') || CASE WHEN a.meta -> 'gone' @> jsonb_build_array('en: ' || v_w || v_l2, v_w || 'a = ' || v_w || v_l2) THEN 'both' ELSE '' END, '+' ORDER BY a.action DESC)
                         FROM public.audit_log a WHERE a.entity_type = 'search_rule' AND a.entity_id = v_l1 AND a.created_at >= now());
    IF v_got IS DISTINCT FROM 'true,true,2both+0' THEN
      RAISE EXCEPTION 'cursor-s5-f file 1 proof (c): %', v_got;
    END IF;

    -- (d) two shown ads in a scratch market, one whose translation failed for good and one whose translation is done
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-f file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 21, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_r0);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT x.id, v_u, v_cat, v_city, v_tag || ' ' || x.n, 'scratch description', v_code, 'active', now() + x.n * interval '1 minute', now(), now() + interval '10 days', 'fixed', 1000, v_cur
      FROM (VALUES (v_ad, 1), (v_ad2, 2)) x(id, n);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public, ai_approval, ai_approval_tasks)
    VALUES (v_lg, v_tag, v_tag, true, true, true, '["ad_translation"]'::jsonb);
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    PERFORM public.admin_search_prepare(v_lg);
    UPDATE public.ad_translation_jobs j SET state = CASE j.listing_id WHEN v_ad THEN 'failed' ELSE 'done' END, tries = 3, last_failure = 'checks'
     WHERE j.language = v_lg AND j.listing_id IN (v_ad, v_ad2);
    PERFORM public.admin_search_prepare(v_lg);
    v_got := (SELECT string_agg(j.state || j.tries || coalesce(j.last_failure, '-'), ',' ORDER BY j.state) FROM public.ad_translation_jobs j
               WHERE j.language = v_lg AND j.listing_id IN (v_ad, v_ad2));
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'done3checks,queued0-' THEN
      RAISE EXCEPTION 'cursor-s5-f file 1 proof (d): %', v_got;
    END IF;

    -- (e)
    BEGIN
      UPDATE public.categories SET capabilities = '{compared}' WHERE id = v_cat AND slug LIKE 'e2e-mig-%';
      v_got := 'taken';
    EXCEPTION WHEN check_violation THEN v_got := 'refused';
    END;
    IF v_got <> 'refused' THEN RAISE EXCEPTION 'cursor-s5-f file 1 proof (e): a word outside the list was taken'; END IF;
    RAISE EXCEPTION 'cursor-s5-f-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-f-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5f1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_none)) OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5f1-%')
     OR EXISTS (SELECT 1 FROM public.search_folds WHERE from_char IN (v_l1, v_l2)) THEN
    RAISE EXCEPTION 'cursor-s5-f file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-f-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261230120000') ON CONFLICT DO NOTHING;
