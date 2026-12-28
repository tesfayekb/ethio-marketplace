-- e2e-areas: feed
-- Stage 5, lane C5W, file 2 of 3: A SEARCH READS PLACES AND EVERYDAY WORDS (brief docs/governance/briefs/cursor-s5-e.md, contract 2).
--   1. listing_search_expected (redeclared): an ad's record holds the names of its place and of the places above it, in every
--      language and by their other names, at the lowest weight, so "apartment bole" finds an apartment in Bole that does not
--      write the word (INC-2013); and marks no typed word can equal: the categories it is shown in and its country.
--   2. search_terms_rebuild (redeclared) leaves the marks out of the word list; the daily check (find_search_off, redeclared)
--      finds a record older than a place's name.
--   3. search_query (redeclared): an everyday word of a category no ad of that category writes ("dentist") is answered by that
--      category's ads, beside the ads that write it; a phrase ("phone repair") the same. Its word says kind `category`.
--   Every shown ad's record is written again here.
-- Chained after the mark 20261229120000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.listing_search_expected(uuid)', '411dea6176bdf54d5764318a8c133542'],
    ['public.search_terms_rebuild(text[])', 'fcf9ce940f969c3cce3498a577b8dd2a'],
    ['public.find_search_off(uuid[])', '7a29ad38205df0d55cd7ae65087305ce'],
    ['public.search_query(text)', '92527cf8ba3cca4a99ce4bb57b75e61b']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229120000') THEN
    RAISE EXCEPTION 'cursor-s5-e file 2: the mark 20261229120000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229120100') THEN
    RAISE EXCEPTION 'cursor-s5-e file 2: this file is already applied (mark 20261229120100)';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname IN ('search_category_of', 'search_count')) THEN
    RAISE EXCEPTION 'cursor-s5-e file 2: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-e file 2: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. an ad's record
CREATE OR REPLACE FUNCTION public.listing_search_expected(p_listing_id uuid)
 RETURNS TABLE(tsv tsvector, langs text[])
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- only an ad the feed shows owes a record (feed_index_refresh's one visibility rule)
  WITH ad AS (SELECT l.id, l.title, l.description, l.category_id, l.attributes, l.location_id FROM public.listings l
               WHERE l.id = p_listing_id AND EXISTS (SELECT 1 FROM public.feed_index f WHERE f.listing_id = l.id)),
  tr AS (SELECT t.language, t.title, t.description FROM ad JOIN public.listing_translations t ON t.listing_id = ad.id AND t.checked),
  answer AS (SELECT a.key, v.value AS val, a.value -> 'text' AS own FROM ad CROSS JOIN LATERAL jsonb_each(coalesce(ad.attributes, '{}')) a
               CROSS JOIN LATERAL jsonb_array_elements(CASE jsonb_typeof(a.value) WHEN 'array' THEN a.value ELSE jsonb_build_array(a.value) END) v),
  named AS (SELECT x.term, x.lang FROM ad JOIN public.catalog_find_index x ON x.category_id = ad.category_id
             WHERE x.kind = 'category'
                OR (x.kind = 'option' AND EXISTS (SELECT 1 FROM answer s WHERE s.key = x.attribute_key AND s.val #>> '{}' = x.option_value))),
  -- Stage 5 (C5W, INC-2013): the ad's place and the places above it, by every name they hold
  place AS (SELECT p.id, p.name_en, p.name_am, p.aliases, p.country_code
              FROM ad JOIN public.locations o ON o.id = ad.location_id
              JOIN public.locations p ON p.id IN (o.id, o.city_id, o.region_id) OR (p.level = 'country' AND p.country_code = o.country_code)),
  words AS (SELECT 'A' AS w, ad.title AS t FROM ad UNION ALL SELECT 'A', tr.title FROM tr
            UNION ALL SELECT 'B', named.term FROM named
            UNION ALL SELECT 'B', s.val ->> 'text' FROM answer s WHERE jsonb_typeof(s.val) = 'object' AND s.val ->> 'text' IS NOT NULL
            UNION ALL SELECT 'C', left(ad.description, 2000) FROM ad UNION ALL SELECT 'C', left(tr.description, 2000) FROM tr
            UNION ALL SELECT 'D', concat_ws(' ', place.name_en, place.name_am, array_to_string(place.aliases, ' ')) FROM place
            UNION ALL SELECT 'D', n.value FROM place JOIN public.entity_translations n ON n.entity_type = 'location' AND n.entity_id = place.id
                                    AND n.field = 'name' AND n.status = 'approved'),
  -- what no typed word can equal (the normaliser leaves no hyphen in a word): the categories the ad is shown in, its country
  marks AS (SELECT 'c-' || f.category_key AS m FROM (SELECT DISTINCT x.category_key FROM public.feed_index x JOIN ad ON ad.id = x.listing_id) f
            UNION SELECT 'm-' || lower(place.country_code) FROM place)
  SELECT (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'A'), 'A') FROM words)
         || (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'B'), 'B') FROM words)
         || (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'C'), 'C') FROM words)
         || (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'D'), 'D') FROM words)
         || (SELECT coalesce(array_to_tsvector(array_agg(m)), ''::tsvector) FROM marks),
         ARRAY(SELECT DISTINCT u.l FROM (SELECT language AS l FROM tr UNION SELECT lang FROM named) u ORDER BY 1)
    FROM ad
$function$;

CREATE OR REPLACE FUNCTION public.search_terms_rebuild(p_only text[] DEFAULT NULL::text[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_n integer;
BEGIN
  IF p_only IS NOT NULL THEN
    -- the named words alone, normalised, each counted by the records' own index
    INSERT INTO public.search_terms AS t (term, n, roman, roman_key)
    SELECT w.term, c.n, r.roman, public.search_roman_key(r.roman)
      FROM (SELECT DISTINCT public.search_norm(u) AS term FROM unnest(p_only) u) w
     CROSS JOIN LATERAL (SELECT count(*)::integer AS n FROM public.listing_search s WHERE s.tsv @@ quote_literal(w.term)::tsquery) c
     CROSS JOIN LATERAL (SELECT public.search_roman_of(w.term) AS roman) r
     WHERE c.n > 0
    ON CONFLICT (term) DO UPDATE SET n = excluded.n;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    RETURN v_n;
  END IF;
  -- every word the records hold, with the ads that hold it: a word gone leaves, a word whose count moved is written, a new
  -- word brings its Latin reading. A word kept unchanged is not touched
  WITH now_terms AS MATERIALIZED (
    SELECT s.word AS term, s.ndoc AS n FROM ts_stat('SELECT tsv FROM public.listing_search') s
     WHERE strpos(s.word, '-') = 0
  ), gone AS (
    DELETE FROM public.search_terms t WHERE NOT EXISTS (SELECT 1 FROM now_terms w WHERE w.term = t.term)
  ), fresh AS (
    SELECT w.term, w.n, public.search_roman_of(w.term) AS roman
      FROM now_terms w LEFT JOIN public.search_terms t ON t.term = w.term
     WHERE t.term IS NULL
  )
  INSERT INTO public.search_terms AS t (term, n, roman, roman_key)
  SELECT x.term, x.n, x.roman, public.search_roman_key(x.roman) FROM fresh x
  UNION ALL
  SELECT w.term, w.n, k.roman, k.roman_key FROM now_terms w JOIN public.search_terms k ON k.term = w.term AND k.n <> w.n
  ON CONFLICT (term) DO UPDATE SET n = excluded.n;
  SELECT count(*) INTO v_n FROM public.search_terms;
  RETURN v_n;
END $function$;

CREATE OR REPLACE FUNCTION public.find_search_off(p_only uuid[])
 RETURNS SETOF uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- the ads, of p_only or all, with no record, a record they do not owe, one under older rules, or one older than their words
  SELECT DISTINCT coalesce(f.listing_id, s.listing_id)
    FROM (SELECT DISTINCT i.listing_id FROM public.feed_index i WHERE p_only IS NULL OR i.listing_id = ANY (p_only)) f
    FULL JOIN (SELECT r.* FROM public.listing_search r WHERE p_only IS NULL OR r.listing_id = ANY (p_only)) s ON s.listing_id = f.listing_id
    LEFT JOIN LATERAL (SELECT max(t.updated_at) AS at FROM public.listing_translations t WHERE t.listing_id = f.listing_id AND t.checked) w ON true
    -- Stage 5 (C5W): a place renamed since the record was written
    LEFT JOIN LATERAL (SELECT greatest(max(p.updated_at), max(n.updated_at)) AS at
                         FROM public.listings l JOIN public.locations o ON o.id = l.location_id
                         JOIN public.locations p ON p.id IN (o.id, o.city_id, o.region_id) OR (p.level = 'country' AND p.country_code = o.country_code)
                         LEFT JOIN public.entity_translations n ON n.entity_type = 'location' AND n.entity_id = p.id AND n.field = 'name'
                        WHERE l.id = f.listing_id) g ON true
   WHERE f.listing_id IS NULL OR s.listing_id IS NULL OR w.at > s.updated_at OR g.at > s.updated_at
      OR s.fold_version <> (SELECT m.version FROM public.search_fold_map m)
$function$;

-- ------------------------------------------------------------ 2. the words of a search
CREATE FUNCTION public.search_category_of(p_words text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- the categories the words name, as the marks their ads carry; a word of one market asks for that market's ads
  SELECT string_agg(DISTINCT CASE WHEN w.market IS NULL THEN quote_literal('c-' || w.category_id)
                                  ELSE '(' || quote_literal('c-' || w.category_id) || ' & ' || quote_literal('m-' || lower(w.market)) || ')' END, ' | ')
    FROM public.category_words w JOIN public.categories c ON c.id = w.category_id AND c.is_active
   WHERE w.word_key = public.search_key(p_words) AND w.word_key <> '' AND w.fit = 'main'
$fn$;

CREATE FUNCTION public.search_count(p_tsq text) RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- the ads a query holds, up to the number the order is chosen by
  SELECT count(*) FROM (SELECT 1 FROM public.listing_search s WHERE s.tsv @@ p_tsq::tsquery
                         LIMIT (SELECT x.value::bigint + 1 FROM public.search_settings x WHERE x.key = 'many_matches')) c
$fn$;

CREATE OR REPLACE FUNCTION public.search_query(p_q text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  s_min numeric; s_sure numeric; s_n integer;
  v_words text[]; w text; v_used text[]; v_kind text; v_best numeric; v_scores numeric[]; v_groups text[] := '{}'; v_out jsonb := '[]'; v_corr text[] := '{}';
  v_changed boolean := false; v_n bigint; v_rarest bigint; v_none boolean := false; v_new boolean; v_top text;
  v_cat text; v_all text; v_held text[] := '{}'; v_sizes bigint[] := '{}';
BEGIN
  SELECT max(value) FILTER (WHERE key = 'fuzzy_min'), max(value) FILTER (WHERE key = 'fuzzy_sure'), max(value) FILTER (WHERE key = 'fuzzy_candidates')
    INTO s_min, s_sure, s_n FROM public.search_settings;
  SELECT array_agg(x.t ORDER BY x.n) INTO v_words
    FROM (SELECT t, min(n) AS n FROM regexp_split_to_table(public.search_norm(left(p_q, 80)), ' ') WITH ORDINALITY y(t, n)
           WHERE char_length(t) > 1 OR t ~ '^\d$' GROUP BY t ORDER BY 2 LIMIT 8) x;
  -- Stage 5 (C5W): a phrase that is an everyday word of a category ("phone repair"), the longest first. When an ad of that
  -- category holds its words they are read as typed; when none does, the category's ads answer beside the ads that hold them.
  -- When neither has an ad, the words are read one by one, as if no category named them
  FOR n IN REVERSE least(coalesce(cardinality(v_words), 0), 4) .. 2 LOOP
    FOR i IN 1 .. cardinality(v_words) - n + 1 LOOP
      CONTINUE WHEN v_words[i : i + n - 1] && v_held;
      v_cat := public.search_category_of(array_to_string(v_words[i : i + n - 1], ' '));
      CONTINUE WHEN v_cat IS NULL;
      SELECT '(' || string_agg('(' || quote_literal(u) || '|' || quote_literal(public.search_stem(u)) || ')', ' & ') || ')' INTO v_all FROM unnest(v_words[i : i + n - 1]) u;
      CONTINUE WHEN public.search_count(v_all || ' & (' || v_cat || ')') > 0;
      v_n := public.search_count(v_all || ' | ' || v_cat);
      CONTINUE WHEN v_n = 0;
      v_held := v_held || v_words[i : i + n - 1];
      v_sizes := v_sizes || array_fill(v_n, ARRAY[n]);
      v_groups := v_groups || ('(' || v_all || ' | ' || v_cat || ')');
      v_rarest := least(v_rarest, v_n);
    END LOOP;
  END LOOP;
  FOREACH w IN ARRAY coalesce(v_words, '{}') LOOP
    IF w = ANY (v_held) THEN
      v_corr := v_corr || w;
      v_out := v_out || jsonb_build_object('typed', w, 'kind', 'category', 'used', to_jsonb(ARRAY[w]), 'n', v_sizes[array_position(v_held, w)]);
      CONTINUE;
    END IF;
    v_kind := 'exact'; v_best := NULL; v_top := NULL; v_new := false;
    -- as typed: the word, its stem and their other names
    SELECT array_agg(DISTINCT t.term) INTO v_used
      FROM (SELECT f.x FROM (VALUES (w), (public.search_stem(w))) f(x)
            UNION SELECT unnest(ARRAY[a.alias_norm, a.term_norm]) FROM public.search_aliases a
                   WHERE a.term_norm IN (w, public.search_stem(w)) OR a.alias_norm IN (w, public.search_stem(w))) g(x)
      JOIN public.search_terms t ON t.term = g.x;
    -- the word list is minutes old: a word it lacks is asked of the records themselves, so an ad is found the moment it is posted
    IF v_used IS NULL THEN
      SELECT array_agg(DISTINCT f.x) INTO v_used FROM (VALUES (w), (public.search_stem(w))) f(x)
       WHERE EXISTS (SELECT 1 FROM public.listing_search s WHERE s.tsv @@ quote_literal(f.x)::tsquery);
      v_new := v_used IS NOT NULL;
    END IF;
    -- Stage 5 (C5W): one everyday word of a category ("dentist"), by the same rule; a category with no ad leaves the word as it is
    v_cat := public.search_category_of(w);
    IF v_cat IS NOT NULL THEN
      v_all := (SELECT string_agg(quote_literal(u), '|') FROM unnest(v_used) u);
      IF v_all IS NULL OR public.search_count('(' || v_all || ') & (' || v_cat || ')') = 0 THEN
        v_cat := concat_ws(' | ', v_all, v_cat);
        v_n := public.search_count(v_cat);
        IF v_n > 0 THEN
          v_groups := v_groups || ('(' || v_cat || ')');
          v_rarest := least(v_rarest, v_n);
          v_corr := v_corr || w;
          v_out := v_out || jsonb_build_object('typed', w, 'kind', 'category', 'used', to_jsonb(ARRAY[w]), 'n', v_n);
          CONTINUE;
        END IF;
      END IF;
    END IF;
    IF v_used IS NULL AND char_length(w) >= 2 AND w !~ '\d' THEN
      v_kind := 'fuzzy';
      SELECT array_agg(c.term ORDER BY c.score DESC, c.n DESC, c.term), array_agg(c.score ORDER BY c.score DESC, c.n DESC, c.term) INTO v_used, v_scores
        FROM (SELECT u.term, max(u.score) AS score, max(u.n) AS n
                FROM (SELECT t.term, t.n, r.base + 0.4 * similarity(t.roman, r.w)::numeric AS score
                        FROM (SELECT w, 0.6 WHERE w ~ '^[a-z]+$'
                              UNION ALL
                              SELECT left(w, -char_length(a.affix)) || a.becomes, 0.55 FROM public.search_affixes a
                               WHERE a.script = 'roman' AND w ~ '^[a-z]+$' AND right(w, char_length(a.affix)) = a.affix
                                 AND char_length(w) - char_length(a.affix) >= a.min_left) r(w, base)
                        JOIN public.search_terms t ON t.roman_key = public.search_roman_key(r.w)
                      UNION ALL
                      SELECT t.term, t.n, similarity(t.term, w)::numeric FROM public.search_terms t WHERE char_length(w) >= 4 AND t.term % w
                      UNION ALL
                      SELECT t.term, t.n, similarity(t.roman, w)::numeric FROM public.search_terms t
                       WHERE char_length(w) >= 4 AND w ~ '^[a-z]+$' AND t.roman % w) u
               WHERE u.score >= s_min GROUP BY u.term ORDER BY 2 DESC, 3 DESC, 1 LIMIT s_n) c;
      IF v_used IS NOT NULL THEN
        v_best := v_scores[1];
        IF v_best >= s_sure THEN
          v_top := v_used[1];
          -- a sure reading keeps only the candidates nearly as good as the best
          SELECT array_agg(u.t) INTO v_used FROM unnest(v_used, v_scores) u(t, s) WHERE u.s >= v_best - 0.1;
        END IF;
        SELECT array_agg(DISTINCT t.term) INTO v_used FROM unnest(v_used) u CROSS JOIN LATERAL (VALUES (u), (public.search_stem(u))) f(x)
          JOIN public.search_terms t ON t.term = f.x;
      END IF;
    END IF;
    IF v_used IS NULL AND char_length(w) >= 3 AND EXISTS (SELECT 1 FROM public.search_terms t WHERE t.term LIKE w || '%') THEN
      v_kind := 'prefix';
      v_groups := v_groups || (quote_literal(w) || ':*');
      SELECT sum(t.n) INTO v_n FROM public.search_terms t WHERE t.term LIKE w || '%';
      v_used := ARRAY[w];
    ELSIF v_used IS NULL THEN
      v_kind := 'none'; v_none := true; v_n := 0;
    ELSE
      v_groups := v_groups || ('(' || (SELECT string_agg(quote_literal(u), '|') FROM unnest(v_used) u) || ')');
      IF v_new THEN
        -- its size, up to the number the order is chosen by
        v_n := public.search_count((SELECT string_agg(quote_literal(u), '|') FROM unnest(v_used) u));
      ELSE
        SELECT sum(t.n) INTO v_n FROM public.search_terms t WHERE t.term = ANY (v_used);
      END IF;
    END IF;
    v_rarest := least(v_rarest, v_n);
    v_corr := v_corr || coalesce(v_top, w);
    v_changed := v_changed OR v_top IS NOT NULL;
    v_out := v_out || jsonb_build_object('typed', w, 'kind', v_kind, 'used', to_jsonb(coalesce(v_used, '{}')), 'n', v_n);
  END LOOP;
  RETURN jsonb_build_object('tsq', -- the normaliser never leaves a hyphen in a word, so this query is one no record can answer
                            CASE WHEN NOT v_none AND cardinality(v_groups) > 0 THEN array_to_string(v_groups, ' & ') ELSE quote_literal('-') END, 'words', v_out,
                            'corrected', CASE WHEN v_changed THEN array_to_string(v_corr, ' ') END, 'rarest', coalesce(v_rarest, 0));
END $function$;

REVOKE ALL ON FUNCTION public.listing_search_expected(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_search_expected(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.search_terms_rebuild(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_terms_rebuild(text[]) TO service_role;
REVOKE ALL ON FUNCTION public.find_search_off(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_search_off(uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.search_category_of(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_category_of(text) TO service_role;
REVOKE ALL ON FUNCTION public.search_count(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_count(text) TO service_role;
REVOKE ALL ON FUNCTION public.search_query(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_query(text) TO service_role;

SELECT count(public.listing_search_refresh(s.listing_id)) FROM (SELECT DISTINCT f.listing_id FROM public.feed_index f) s;
SELECT public.search_terms_rebuild();

-- >>> BEGIN PROOF cursor-s5-e-file-2
-- (a) the bodies and the grants; (b) an ad is found by its place's names and by the place above it, alone and with its own
-- word; (c) an everyday word and a phrase no ad of the category writes are answered by the category's ads, a word of another
-- market asks for that market's ads, and one of the places a word may mean is no answer;
-- a word or a phrase whose category has no ad is read as an unknown word, and a search with no word to ask is answered; (d) once an ad of the category writes the word, that ad alone answers; (e) the word list holds no mark;
-- (f) a renamed place makes the record one to repair
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.listing_search_expected(uuid)', '04e5293ecb4f54a7ceda9b8218b77955'],
    ['public.search_terms_rebuild(text[])', 'c65f206872efccacee9d5402beca0c7c'],
    ['public.find_search_off(uuid[])', 'b8d1d4ead7fa7db758046933182b33a7'],
    ['public.search_category_of(text)', 'df901b9652242f16cdc7a358066fbef0'],
    ['public.search_count(text)', 'a0d1e32e5bec07a05e1f18eb80ce4aa4'],
    ['public.search_query(text)', 'f19c7a478f692b99ff1bb8631100b7ba']];
  i        integer;
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_w      text;
  v_z      text;
  -- 'XZ', 'XY' and 'XTS': scratch codes (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_other  character(2) := 'XY';
  v_cur    character(3) := 'XTS';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_far    uuid;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_one    uuid := gen_random_uuid();
  v_two    uuid := gen_random_uuid();
  v_else   uuid := gen_random_uuid();
  v_q      jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  c        record;
BEGIN
  -- (a)
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-e file 2 proof (a): the body or the grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5w2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    -- a stem no word of a real ad begins with
    v_w := 'qx' || translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr');
    -- and one no scratch ad's word is like, for the word whose category has no ad
    v_z := 'zj' || translate(substr(v_hex, 21, 10), '0123456789', 'ghijkmnopr');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_other)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-e file 2 proof: a scratch code already exists';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_other, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-e file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' ' || v_w || 'reg', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng, aliases)
    VALUES ('city', v_code, v_tag || ' ' || v_w || 'cit', v_tag || '-c', true, v_region, 9.03, 38.74, ARRAY[v_w || 'old']) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' care', v_tag || '-a', true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' far', v_tag || '-b', true, true, true, 9999) RETURNING id INTO v_far;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999), (NULL, v_far, 9999);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 21, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_r0);
    -- the ad of the other category writes the everyday word: it never stands for the category
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_one, v_u, v_cat, v_city, v_w || 'one', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 1000, v_cur),
           (v_else, v_u, v_far, v_city, v_w || 'else', 'near the ' || v_w || 'work', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 1000, v_cur);
    INSERT INTO public.category_words (category_id, lang, word, fit, market, source) VALUES
      (v_cat, 'en', v_w || 'work', 'main', NULL, 'curator'), (v_cat, 'en', v_w || 'fix ' || v_w || 'pipe', 'main', v_code, 'curator'),
      (v_cat, 'en', v_z, 'main', v_other, 'curator'), (v_cat, 'en', v_z || 'a ' || v_z || 'b', 'main', v_other, 'curator'), (v_cat, 'en', v_w || 'may', 'also', NULL, 'curator');
    -- the scratch words alone (S1610); (e) reads the whole list as the rebuild above left it
    PERFORM public.search_terms_rebuild(ARRAY[v_w || 'cit', v_w || 'reg', v_w || 'old', v_w || 'one', v_w || 'work', v_w || 'else']);
    v_got := '';
    FOR c IN SELECT * FROM (VALUES (1, v_w || 'cit'), (2, v_w || 'REG'), (3, v_w || 'old ' || v_w || 'one'), (4, v_w || 'work'), (5, v_w || 'works ' || v_w || 'cit'),
                                   (6, v_w || 'fix ' || v_w || 'pipe'), (7, v_z), (8, v_z || 'a ' || v_z || 'b'), (9, v_w || 'one ' || v_z)) x(n, q) ORDER BY n LOOP
      v_q := public.search_query(c.q);
      v_got := v_got || (SELECT string_agg(left(e.value ->> 'kind', 1), '' ORDER BY e.n) FROM jsonb_array_elements(v_q -> 'words') WITH ORDINALITY e(value, n)) || ':'
               || coalesce((SELECT string_agg(CASE s.listing_id WHEN v_one THEN '1' WHEN v_two THEN '2' ELSE 'x' END, '' ORDER BY s.listing_id = v_else, s.listing_id = v_two)
                              FROM public.listing_search s WHERE s.tsv @@ (v_q ->> 'tsq')::tsquery AND s.listing_id IN (v_one, v_two, v_else)), '-') || ',';
    END LOOP;
    v_got := v_got || (public.search_query(v_w || 'may') #>> '{words,0,kind}' <> 'category')::text || ',';
    -- a word whose category has no ad is dropped as an unknown word is, and the other word answers
    v_q := public.search_page(v_w || 'one ' || v_z, v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || jsonb_array_length(v_q -> 'cards') || (v_q ->> 'relaxed') || ',';
    -- a search with no word that can be asked is answered, never an error
    v_got := v_got || (SELECT string_agg(jsonb_array_length(public.search_query(x.q) -> 'words')::text, '') FROM unnest(ARRAY['a', '!!!', 'a a', '-', '', 'ሀ']) x(q)) || ',';
    -- (d) an ad of the category that writes the word
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_two, v_u, v_cat, v_city, v_w || 'work', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 1000, v_cur);
    v_q := public.search_query(v_w || 'work');
    v_got := v_got || (v_q #>> '{words,0,kind}') || ':' || (SELECT count(*) FILTER (WHERE s.listing_id = v_one) || '/' || count(*) FILTER (WHERE s.listing_id = v_two)
                                                              FROM public.listing_search s WHERE s.tsv @@ (v_q ->> 'tsq')::tsquery);
    IF v_got IS DISTINCT FROM 'e:1x,e:1x,ee:1,c:1x,ce:1x,cc:1,n:-,nn:-,en:-,true,1true,000000,exact:0/1' THEN
      RAISE EXCEPTION 'cursor-s5-e file 2 proof (b), (c), (d): %', v_got;
    END IF;
    -- (e), (f)
    v_got := (SELECT count(*) FROM public.search_terms t WHERE strpos(t.term, '-') > 0)::text || ',' || (SELECT count(*) FROM public.find_search_off(ARRAY[v_one]))::text || ',';
    ALTER TABLE public.listing_search DISABLE TRIGGER listing_search_updated_at;
    UPDATE public.listing_search SET updated_at = now() - interval '1 hour' WHERE listing_id = v_one;
    ALTER TABLE public.listing_search ENABLE TRIGGER listing_search_updated_at;
    v_got := v_got || (SELECT count(*) FROM public.find_search_off(ARRAY[v_one]))::text;
    IF v_got IS DISTINCT FROM '0,0,1' THEN
      RAISE EXCEPTION 'cursor-s5-e file 2 proof (e), (f): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-e-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-e-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5w2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_other))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5w2-%') THEN
    RAISE EXCEPTION 'cursor-s5-e file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-e-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261229120100') ON CONFLICT DO NOTHING;
