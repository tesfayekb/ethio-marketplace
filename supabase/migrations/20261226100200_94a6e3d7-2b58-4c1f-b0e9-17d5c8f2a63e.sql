-- e2e-areas: feed
-- Stage 5, lane C5B, file 3 of 3: A SEARCH IS ONE FILTER MORE (brief docs/governance/briefs/cursor-s5-b.md, contract 3).
--   1. search_query reads a typed text word by word: as typed, with its light stem and other names; a word the word list lacks
--      is asked of the records, so a new ad is found at once; then by its Latin reading or its spelling; then as a beginning.
--      Its answer is one query, each word quoted as a literal, with the ads its rarest word has.
--   2. find_normalise takes the words as `q` and writes them as one filter of the description, "$words". Every reader of a
--      description (the list, the count, the sorts, an alert) therefore answers for words as it does for any filter.
--   3. find_filter_set is the one reader of the ads a filter keeps: a list answer, a number range or the words. find_ids asks
--      it, and answers a narrow number range from its exact set as it does a rare list answer (INC-1918).
--   4. search_ids is a word search's best order: a level first, then the match, then the newest (DEC-903). find_page reads it
--      while the rarest word is held by few enough ads (search_settings.many_matches), and the walk otherwise.
--   5. find_page hands the engine the cursor's values, never its text (INC-1919), and keeps the last step of the first page
--      in the cursor (INC-1920).
--   6. search_page: find_page with the words; when no ad holds them all, without the words nothing holds, else without each
--      word in turn, at most three tries. It answers what it searched.
--   The four redeclared functions are written whole from their live bodies (DEC-383), each md5 checked before and after.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.find_passing(uuid[],jsonb)', '56d00d8d4a0bdb5026598eb2288da179'],
    ['public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', 'f65901ca9f6a8140aee687a4423c9f04'],
    ['public.find_normalise(uuid,jsonb)', 'a17d557e2c8f744f98980a1f5cdd3ef6'],
    ['public.find_page(uuid,uuid,jsonb,jsonb,integer)', '644a68c45ce9ddff8fb2a9f1ee6b6aef']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120100') THEN
    RAISE EXCEPTION 'cursor-s5-b file 3: the mark 20261226120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120200') THEN
    RAISE EXCEPTION 'cursor-s5-b file 3: this file is already applied (mark 20261226120200)';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_query')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'find_filter_set')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_ids')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_page') THEN
    RAISE EXCEPTION 'cursor-s5-b file 3: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-b file 3: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE FUNCTION public.search_query(p_q text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE
  s_min numeric; s_sure numeric; s_n integer;
  v_words text[]; w text; v_used text[]; v_kind text; v_best numeric; v_scores numeric[]; v_groups text[] := '{}'; v_out jsonb := '[]'; v_corr text[] := '{}';
  v_changed boolean := false; v_n bigint; v_rarest bigint; v_none boolean := false; v_new boolean; v_top text;
BEGIN
  SELECT max(value) FILTER (WHERE key = 'fuzzy_min'), max(value) FILTER (WHERE key = 'fuzzy_sure'), max(value) FILTER (WHERE key = 'fuzzy_candidates')
    INTO s_min, s_sure, s_n FROM public.search_settings;
  SELECT array_agg(x.t ORDER BY x.n) INTO v_words
    FROM (SELECT t, min(n) AS n FROM regexp_split_to_table(public.search_norm(left(p_q, 80)), ' ') WITH ORDINALITY y(t, n)
           WHERE char_length(t) > 1 OR t ~ '^\d$' GROUP BY t ORDER BY 2 LIMIT 8) x;
  FOREACH w IN ARRAY coalesce(v_words, '{}') LOOP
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
        SELECT count(*) INTO v_n FROM (SELECT 1 FROM public.listing_search s WHERE s.tsv @@ (SELECT string_agg(quote_literal(u), '|') FROM unnest(v_used) u)::tsquery
                                        LIMIT (SELECT x.value::bigint + 1 FROM public.search_settings x WHERE x.key = 'many_matches')) c;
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
END $fn$;

CREATE FUNCTION public.find_filter_set(p_filter jsonb, p_limit integer) RETURNS uuid[]
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE
  v_set uuid[];
BEGIN
  IF p_filter ->> 'k' = '$words' THEN
    SELECT array_agg(x.listing_id) INTO v_set
      FROM (SELECT s.listing_id FROM public.listing_search s WHERE s.tsv @@ (p_filter ->> 'v')::tsquery LIMIT p_limit) x;
  ELSIF p_filter ? 'v' THEN
    SELECT array_agg(x.listing_id) INTO v_set
      FROM (SELECT g.listing_id FROM public.listing_facets g
             WHERE g.facet = p_filter ->> 'k' AND g.text_value = p_filter ->> 'v' AND g.num_value IS NULL LIMIT p_limit) x;
  ELSE
    SELECT array_agg(x.listing_id) INTO v_set
      FROM (SELECT g.listing_id FROM public.listing_facets g
             WHERE g.facet = p_filter ->> 'k' AND g.num_value IS NOT NULL
               AND g.num_value >= coalesce((p_filter -> 'min')::numeric, '-infinity') AND g.num_value <= coalesce((p_filter -> 'max')::numeric, 'infinity')
             LIMIT p_limit) x;
  END IF;
  RETURN coalesce(v_set, '{}');
END $fn$;

CREATE OR REPLACE FUNCTION public.find_passing(p_ids uuid[], p_f jsonb)
 RETURNS SETOF uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- the ids whose every filter of the normalised list has its row among that ad's answers
  SELECT a.id
    FROM unnest(p_ids) AS a(id)
   WHERE NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(p_f, '[]'::jsonb)) e
     WHERE NOT EXISTS (
       SELECT 1 FROM public.listing_search s
        WHERE e.value ->> 'k' = '$words' AND s.listing_id = a.id AND s.tsv @@ (e.value ->> 'v')::tsquery
       UNION ALL
       SELECT 1 FROM public.listing_facets f
        WHERE e.value ->> 'k' <> '$words' AND f.listing_id = a.id AND f.facet = e.value ->> 'k'
          AND CASE WHEN e.value ? 'v' THEN f.num_value IS NULL AND f.text_value = e.value ->> 'v'
                   ELSE f.num_value IS NOT NULL
                        AND (NOT e.value ? 'min' OR f.num_value >= (e.value -> 'min')::numeric)
                        AND (NOT e.value ? 'max' OR f.num_value <= (e.value -> 'max')::numeric)
              END))
$function$;

CREATE OR REPLACE FUNCTION public.find_ids(p_category_key uuid, p_place_key uuid, p_prev_place_key uuid, p_f jsonb, p_sort text, p_after jsonb, p_limit integer)
 RETURNS TABLE(listing_id uuid, tier_rank smallint, published_at timestamp with time zone, cmp_price numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
#variable_conflict use_column
DECLARE
  -- W rows a walk, M ads a filter's set, K further walks (the bench sets them: contract 10)
  c_window constant integer := 2000;
  c_set    constant integer := 20000;
  c_more   constant integer := 5;
  -- a row this far below any tier says the bounds ran out: it is the last row examined, never an ad of the page
  c_mark   constant integer := 10000;
  c_pass   constant text := ' JOIN public.listings l ON l.id = f.listing_id'
    ' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))'
    ' WHERE ($7 IS NULL OR NOT EXISTS (SELECT 1 FROM public.feed_index g WHERE g.category_key = $1'
    ' AND g.place_key = $7 AND g.tier_rank = f.tier_rank AND g.published_at = f.published_at'
    ' AND g.listing_id = f.listing_id))'
    -- INC-1916: `w` is the rows read; their ids are tested in one call
    ' AND ($8 = ''[]''::jsonb OR f.listing_id IN (SELECT p.id'
    ' FROM public.find_passing(ARRAY(SELECT w.listing_id FROM w), $8) AS p(id)))';
  c_cols   constant text := 'SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM public.feed_index f';
  v_f      jsonb := coalesce(p_f, '[]'::jsonb);
  v_phases text[];
  v_phase  text;
  v_range  text;
  v_order  text;
  v_past   text;
  v_from   text;
  v_left   integer := p_limit;
  v_walks  integer;
  v_after  boolean;
  v_tier   smallint;
  v_pub    timestamptz;
  v_id     uuid;
  v_cmp    numeric;
  v_row    record;
  v_end    record;
  v_filter jsonb;
  v_set    uuid[];
  v_rows   bigint;
  v_n      integer;
BEGIN
  IF p_after IS NOT NULL THEN
    v_tier := p_after ->> 't';
    v_pub  := p_after ->> 'p';
    v_id   := p_after ->> 'i';
    v_cmp  := p_after ->> 'c';
  END IF;
  -- a price sort reads the priced ads, then the ads with no comparison price, newest first
  IF p_sort IN ('price_asc', 'price_desc') THEN
    v_phases := CASE WHEN p_after IS NOT NULL AND v_cmp IS NULL THEN ARRAY['unpriced'] ELSE ARRAY[p_sort, 'unpriced'] END;
  ELSE
    v_phases := ARRAY[p_sort];
  END IF;

  FOREACH v_phase IN ARRAY v_phases LOOP
    EXIT WHEN v_left <= 0;
    v_after := p_after IS NOT NULL AND v_phase = v_phases[1];
    v_range := CASE v_phase
                 WHEN 'best' THEN 'true'
                 WHEN 'new' THEN 'f.tier_rank >= 0'
                 WHEN 'unpriced' THEN 'f.tier_rank >= 0 AND f.cmp_price IS NULL'
                 ELSE 'f.tier_rank >= 0 AND f.cmp_price IS NOT NULL' END;
    v_order := CASE v_phase
                 WHEN 'best' THEN 'f.tier_rank DESC, f.published_at DESC, f.listing_id DESC'
                 WHEN 'price_asc' THEN 'f.cmp_price, f.listing_id'
                 WHEN 'price_desc' THEN 'f.cmp_price DESC, f.listing_id DESC'
                 ELSE 'f.published_at DESC, f.listing_id DESC' END;
    v_past := CASE v_phase
                WHEN 'best' THEN '(f.tier_rank, f.published_at, f.listing_id) < ($3, $4, $5)'
                WHEN 'price_asc' THEN '(f.cmp_price, f.listing_id) > ($6, $5)'
                WHEN 'price_desc' THEN '(f.cmp_price, f.listing_id) < ($6, $5)'
                ELSE '(f.published_at, f.listing_id) < ($4, $5)' END;
    -- INC-1918: a filter held by fewer ads than one window answers the phase from its exact set, with no walk. A list
    -- answer's size and the words' are known; a number range is tried up to one window
    IF v_f <> '[]'::jsonb THEN
      v_set := NULL;
      FOR v_filter, v_n IN
        SELECT e.value, CASE WHEN e.value ? 'v' THEN c_set ELSE c_window END
          FROM jsonb_array_elements(v_f) e
          LEFT JOIN public.facet_sizes s ON s.facet = e.value ->> 'k' AND s.text_value = e.value ->> 'v'
         WHERE NOT e.value ? 'v' OR coalesce((e.value ->> 'n')::integer, s.n, 0) < c_window
         ORDER BY e.value ? 'v' DESC, coalesce((e.value ->> 'n')::integer, s.n, 0)
      LOOP
        v_set := public.find_filter_set(v_filter, v_n + 1);
        EXIT WHEN cardinality(v_set) <= v_n;
        v_set := NULL;
      END LOOP;
      -- no set within its bound (the sizes were stale, or every filter is wide) is left to the walk
      IF v_set IS NOT NULL THEN
        FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || c_cols
                             || ' WHERE f.listing_id = ANY ($11) AND f.category_key = $1 AND f.place_key = $2 AND '
                             || v_range || CASE WHEN v_after THEN ' AND ' || v_past ELSE '' END || ')'
                             || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                             || ' ORDER BY ' || v_order || ' LIMIT $9'
          USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set
        LOOP
          listing_id := v_row.listing_id;
          tier_rank := v_row.tier_rank;
          published_at := v_row.published_at;
          cmp_price := v_row.cmp_price;
          v_left := v_left - 1;
          RETURN NEXT;
        END LOOP;
        CONTINUE;
      END IF;
    END IF;
    v_walks := 0;
    LOOP
      v_from := c_cols || ' WHERE f.category_key = $1 AND f.place_key = $2 AND ' || v_range
                || CASE WHEN v_after THEN ' AND ' || v_past ELSE '' END || ' ORDER BY ' || v_order;
      -- 1. the ordered walk of at most W rows from the cursor, keeping the rows that pass
      FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || v_from || ' LIMIT $10)'
                           || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                           || ' ORDER BY ' || v_order || ' LIMIT $9'
        USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set
      LOOP
        listing_id := v_row.listing_id;
        tier_rank := v_row.tier_rank;
        published_at := v_row.published_at;
        cmp_price := v_row.cmp_price;
        v_left := v_left - 1;
        RETURN NEXT;
      END LOOP;
      EXIT WHEN v_left <= 0;
      -- the walk's last row, when the range goes on past it
      EXECUTE v_from || ' OFFSET $10 - 1 LIMIT 1' INTO v_end
        USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set;
      GET DIAGNOSTICS v_rows = ROW_COUNT;
      EXIT WHEN v_rows = 0;
      v_after := true;
      v_tier := v_end.tier_rank;
      v_pub := v_end.published_at;
      v_id := v_end.listing_id;
      v_cmp := v_end.cmp_price;

      -- 2. the smallest filter first, when its ads number at most M: exact from the walk's end
      IF v_walks = 0 AND v_f <> '[]'::jsonb THEN
        v_set := NULL;
        FOR v_filter IN
          SELECT e.value
            FROM jsonb_array_elements(v_f) e
            LEFT JOIN public.facet_sizes s ON s.facet = e.value ->> 'k' AND s.text_value = coalesce(e.value ->> 'v', '')
           WHERE NOT e.value ? 'v' OR coalesce((e.value ->> 'n')::integer, s.n, 0) <= c_set
           ORDER BY coalesce((e.value ->> 'n')::integer, s.n, 0)
        LOOP
          v_set := public.find_filter_set(v_filter, c_set + 1);
          EXIT WHEN cardinality(v_set) <= c_set;
          v_set := NULL;
        END LOOP;
        IF v_set IS NOT NULL THEN
          FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || c_cols
                               || ' WHERE f.listing_id = ANY ($11) AND f.category_key = $1 AND f.place_key = $2 AND '
                               || v_range || ' AND ' || v_past || ')'
                               || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                               || ' ORDER BY ' || v_order || ' LIMIT $9'
            USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, c_window, v_set
          LOOP
            listing_id := v_row.listing_id;
            tier_rank := v_row.tier_rank;
            published_at := v_row.published_at;
            cmp_price := v_row.cmp_price;
            v_left := v_left - 1;
            RETURN NEXT;
          END LOOP;
          EXIT;
        END IF;
      END IF;

      -- 3. at most K further walks; past them the page says where it stopped
      v_walks := v_walks + 1;
      IF v_walks > c_more THEN
        listing_id := v_id;
        tier_rank := v_tier - c_mark;
        published_at := v_pub;
        cmp_price := v_cmp;
        RETURN NEXT;
        RETURN;
      END IF;
    END LOOP;
  END LOOP;
END $function$;

CREATE OR REPLACE FUNCTION public.find_normalise(p_category_id uuid, p_find_in jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_price) k WHERE k NOT IN ('min', 'max', 'cur', 'per'))
       OR coalesce(jsonb_typeof(v_price -> 'cur'), '') <> 'string'
       OR (v_price ? 'min' AND jsonb_typeof(v_price -> 'min') <> 'number')
       OR (v_price ? 'max' AND jsonb_typeof(v_price -> 'max') <> 'number')
       OR (v_price ? 'per' AND jsonb_typeof(v_price -> 'per') <> 'string') THEN
      PERFORM public.door_refuse('badFind');
    END IF;
    v_cur := v_price ->> 'cur';
    IF NOT EXISTS (SELECT 1 FROM public.currencies c WHERE c.code::text = v_cur) THEN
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
    IF v_min IS NOT NULL OR v_max IS NOT NULL THEN
      -- in the reference currency at the applied rate, as the stored comparison price is
      IF public.find_cmp_price('fixed', 1, v_cur) IS NULL THEN
        PERFORM public.door_refuse('noRate', v_cur);
      END IF;
      v_f := v_f || jsonb_strip_nulls(jsonb_build_object('k', '$price',
               'min', trim_scale(public.find_cmp_price('fixed', v_min, v_cur)),
               'max', trim_scale(public.find_cmp_price('fixed', v_max, v_cur))));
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
END $function$;

CREATE FUNCTION public.search_ids(p_category_key uuid, p_place_key uuid, p_prev_place_key uuid, p_f jsonb, p_after jsonb, p_limit integer)
RETURNS TABLE (listing_id uuid, tier_rank smallint, published_at timestamptz, score numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  WITH q AS (SELECT (e.value ->> 'v')::tsquery AS tsq, (e.value ->> 'v') AS txt FROM jsonb_array_elements(p_f) e WHERE e.value ->> 'k' = '$words'),
  w AS (SELECT ARRAY[0, max(value) FILTER (WHERE key = 'weight_description'), max(value) FILTER (WHERE key = 'weight_catalogue'),
                     max(value) FILTER (WHERE key = 'weight_title')]::real[] AS ws FROM public.search_settings),
  past AS MATERIALIZED (SELECT public.json_integer(p_after, 't')::smallint AS t, public.json_numeric(p_after, 'r') AS r,
                               (p_after ->> 'p')::timestamptz AS p, public.json_uuid(p_after, 'i') AS i),
  -- each matching ad is looked up by its own key, so the work follows the matches and never the size of the place
  hit AS MATERIALIZED (SELECT f.listing_id, f.tier_rank, f.published_at, s.score
            FROM (SELECT m.listing_id, round(ts_rank(w.ws, m.tsv, q.tsq)::numeric, 3) AS score
                    FROM q, w, public.listing_search m WHERE m.tsv @@ q.tsq) s
            CROSS JOIN LATERAL (SELECT x.listing_id, x.tier_rank, x.published_at FROM public.feed_index x
                                 WHERE x.listing_id = s.listing_id AND x.category_key = p_category_key AND x.place_key = p_place_key LIMIT 1) f
            LEFT JOIN LATERAL (SELECT true AS seen FROM public.feed_index g
                                WHERE g.listing_id = s.listing_id AND g.category_key = p_category_key AND g.place_key = p_prev_place_key LIMIT 1) prev ON true
            CROSS JOIN past
           WHERE prev.seen IS NULL
             AND (p_after IS NULL OR (f.tier_rank, s.score, f.published_at, f.listing_id)
                  < (past.t, past.r, past.p, past.i))),
  other AS (SELECT coalesce(jsonb_agg(e.value), '[]'::jsonb) AS f FROM jsonb_array_elements(p_f) e WHERE e.value ->> 'k' <> '$words'),
  r AS (SELECT h.* FROM hit h
         WHERE (SELECT o.f = '[]'::jsonb FROM other o)
            OR h.listing_id IN (SELECT p.id FROM public.find_passing(ARRAY(SELECT i.listing_id FROM hit i), (SELECT o.f FROM other o)) AS p(id)))
  SELECT r.listing_id, r.tier_rank, r.published_at, r.score
    FROM r CROSS JOIN LATERAL (SELECT 1 FROM public.listings l WHERE l.id = r.listing_id
                                  AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) LIMIT 1) v
   ORDER BY r.tier_rank DESC, r.score DESC, r.published_at DESC, r.listing_id DESC
   LIMIT p_limit
$fn$;

CREATE OR REPLACE FUNCTION public.find_page(p_category_id uuid, p_location_id uuid, p_find jsonb, p_after jsonb, p_size integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_cat     uuid;
  v_steps   uuid[];
  v_find    jsonb;
  v_sort    text;
  v_f       jsonb;
  v_last    integer;
  v_first   integer := 1;
  v_last_in integer;
  v_tier    smallint;
  v_pub     timestamptz;
  v_id      uuid;
  v_cmp     numeric;
  v_ids     uuid[] := '{}';
  v_at      integer[] := '{}';
  v_steps_j jsonb := '[]'::jsonb;
  v_next    jsonb;
  v_bounded boolean := false;
  v_n       integer := 0;
  v_got     integer;
  v_rec     record;
  v_scored  boolean;
  v_score   numeric;
  v_past    jsonb;
BEGIN
  PERFORM public.door_context('public');
  IF p_size IS NULL OR p_size < 1 OR p_size > 50 THEN
    PERFORM public.door_refuse('badSize');
  END IF;
  SELECT s.category_key, s.steps INTO v_cat, v_steps FROM public.find_scope(p_category_id, p_location_id) s;
  v_find := public.find_normalise(p_category_id, p_find);
  v_sort := v_find ->> 'sort';
  v_f := v_find -> 'f';
  -- "here" reads the chosen place alone
  IF v_find -> 'here' = 'true'::jsonb THEN
    v_steps := v_steps[1:1];
  END IF;
  v_last := public.find_last_step(v_cat, v_steps, v_f);
  -- a word search in the best order is ordered by its match while its rarest word is held by few enough ads
  -- (a later page keeps the order its first page had: its cursor carries the score or does not)
  v_scored := v_sort = 'best' AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(v_f) e JOIN public.search_settings x ON x.key = 'many_matches'
     WHERE e.value ->> 'k' = '$words' AND CASE WHEN p_after IS NULL THEN (e.value ->> 'n')::integer <= x.value ELSE p_after ? 'r' END);

  -- the cursor: the step, and the last card's place in the order
  IF p_after IS NOT NULL THEN
    BEGIN
      v_first := public.json_integer(p_after, 's');
      v_tier := public.json_integer(p_after, 't');
      v_pub := p_after ->> 'p';
      v_id := public.json_uuid(p_after, 'i');
      v_last_in := public.json_integer(p_after, 'l');
      v_cmp := public.json_numeric(p_after, 'c');
      v_score := public.json_numeric(p_after, 'r');
    EXCEPTION WHEN others THEN
      PERFORM public.door_refuse('badCursor');
    END;
    IF v_first IS NULL OR v_first < 1 OR v_first > cardinality(v_steps) OR v_id IS NULL
       OR (v_pub IS NOT NULL AND NOT isfinite(v_pub))
       OR (v_sort = 'best' AND (v_tier IS NULL OR v_pub IS NULL))
       OR (v_scored AND v_score IS NULL)
       OR (v_sort = 'new' AND v_pub IS NULL)
       OR (v_sort IN ('price_asc', 'price_desc') AND (NOT p_after ? 'c' OR (v_cmp IS NULL AND v_pub IS NULL))) THEN
      PERFORM public.door_refuse('badCursor');
    END IF;
    -- INC-1920: a later page keeps the last step its first page read, whatever was posted or removed since
    IF p_after ? 'l' THEN
      IF v_last_in IS NULL OR v_last_in < v_first OR v_last_in > cardinality(v_steps) THEN
        PERFORM public.door_refuse('badCursor');
      END IF;
      v_last := v_last_in;
    END IF;
    -- INC-1919: the engine is handed the values read here, never the text of the cursor
    v_past := jsonb_build_object('t', v_tier, 'p', v_pub, 'i', v_id, 'c', v_cmp, 'r', v_score);
  END IF;

  FOR v_s IN v_first .. v_last LOOP
    EXIT WHEN v_n >= p_size;
    v_got := 0;
    FOR v_rec IN
      SELECT r.listing_id, r.tier_rank, r.published_at, r.cmp_price, NULL::numeric AS score
        FROM public.find_ids(v_cat, v_steps[v_s], CASE WHEN v_s > 1 THEN v_steps[v_s - 1] END, v_f, v_sort,
                             CASE WHEN v_s = v_first THEN v_past END, p_size - v_n) r
       WHERE NOT v_scored
      UNION ALL
      SELECT r.listing_id, r.tier_rank, r.published_at, NULL, r.score
        FROM public.search_ids(v_cat, v_steps[v_s], CASE WHEN v_s > 1 THEN v_steps[v_s - 1] END, v_f,
                               CASE WHEN v_s = v_first THEN v_past END, p_size - v_n) r
       WHERE v_scored
    LOOP
      -- a row marked below every tier says the bounds ran out there: it places the cursor and is no card
      v_bounded := v_rec.tier_rank < -100;
      v_next := jsonb_build_object('s', v_s, 'l', v_last, 'i', v_rec.listing_id)
        || CASE v_sort
             WHEN 'best' THEN jsonb_build_object('t', v_rec.tier_rank + CASE WHEN v_bounded THEN 10000 ELSE 0 END,
                                                 'p', v_rec.published_at)
                              || CASE WHEN v_scored THEN jsonb_build_object('r', v_rec.score::text) ELSE '{}'::jsonb END
             WHEN 'new' THEN jsonb_build_object('p', v_rec.published_at)
             ELSE jsonb_build_object('c', v_rec.cmp_price::text)
                  || CASE WHEN v_rec.cmp_price IS NULL THEN jsonb_build_object('p', v_rec.published_at) ELSE '{}'::jsonb END
           END;
      CONTINUE WHEN v_bounded;
      v_ids := v_ids || v_rec.listing_id;
      v_at := v_at || v_s;
      v_n := v_n + 1;
      v_got := v_got + 1;
    END LOOP;
    IF v_got > 0 THEN
      v_steps_j := v_steps_j || jsonb_build_array(jsonb_build_object('step', v_s, 'placeId', v_steps[v_s], 'shown', v_got));
    END IF;
    EXIT WHEN v_bounded;
  END LOOP;

  RETURN jsonb_build_object(
    'cards', public.listing_cards(v_ids, v_at),
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en,
                                                            'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k
                WHERE k.kind = 'level' AND k.enabled),
    'ladder', to_jsonb(v_steps[1:v_last]),
    'steps', v_steps_j,
    'next', CASE WHEN v_bounded OR v_n >= p_size THEN v_next END,
    'find', v_find);
END $function$;

CREATE FUNCTION public.search_page(p_q text, p_category_id uuid, p_location_id uuid, p_find jsonb, p_after jsonb, p_size integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE
  v_q    text := btrim(coalesce(p_q, ''));
  v_read jsonb;
  v_used text;
  v_page jsonb;
  v_rel  boolean := false;
  v_try  record;
BEGIN
  PERFORM public.door_context('public');
  IF char_length(v_q) NOT BETWEEN 1 AND 80 THEN
    PERFORM public.door_refuse('badQuery');
  END IF;
  v_read := public.search_query(v_q);
  v_used := v_q;
  -- a later page of a shortened search says which words it used
  IF p_after ? 'q' THEN
    IF jsonb_typeof(p_after -> 'q') <> 'string' OR char_length(p_after ->> 'q') NOT BETWEEN 1 AND 80 THEN
      PERFORM public.door_refuse('badCursor');
    END IF;
    v_used := p_after ->> 'q';
    v_rel := true;
  END IF;
  v_page := public.find_page(p_category_id, p_location_id, coalesce(p_find, '{}') || jsonb_build_object('q', v_used), p_after - 'q', p_size);
  -- nothing holds every word: without the words nothing holds, else without each word in turn, the rarest first
  IF p_after IS NULL AND v_page -> 'cards' = '[]'::jsonb AND jsonb_array_length(v_read -> 'words') > 1 THEN
    FOR v_try IN
      SELECT t.words FROM (
        SELECT 0 AS o, string_agg(e.value ->> 'typed', ' ' ORDER BY e.n) FILTER (WHERE e.value ->> 'kind' <> 'none') AS words,
               count(*) FILTER (WHERE e.value ->> 'kind' = 'none') AS gone, count(*) AS all_n
          FROM jsonb_array_elements(v_read -> 'words') WITH ORDINALITY e(value, n)
        UNION ALL
        SELECT 1 + rank() OVER (ORDER BY (x.value ->> 'n')::integer), (SELECT string_agg(e.value ->> 'typed', ' ' ORDER BY e.n)
                 FROM jsonb_array_elements(v_read -> 'words') WITH ORDINALITY e(value, n) WHERE e.n <> x.n), 1, 3
          FROM jsonb_array_elements(v_read -> 'words') WITH ORDINALITY x(value, n) WHERE jsonb_array_length(v_read -> 'words') >= 3) t
       WHERE t.words IS NOT NULL AND t.gone BETWEEN 1 AND t.all_n - 1 ORDER BY t.o LIMIT 3
    LOOP
      v_page := public.find_page(p_category_id, p_location_id, coalesce(p_find, '{}') || jsonb_build_object('q', v_try.words), NULL, p_size);
      IF v_page -> 'cards' <> '[]'::jsonb THEN
        v_used := v_try.words;
        v_rel := true;
        EXIT;
      END IF;
    END LOOP;
  END IF;
  -- the words are answered below; the description a screen reads its filters from is without them
  RETURN jsonb_set(v_page, '{find,f}', (SELECT coalesce(jsonb_agg(e.value ORDER BY e.n), '[]'::jsonb)
                                          FROM jsonb_array_elements(v_page #> '{find,f}') WITH ORDINALITY e(value, n) WHERE e.value ->> 'k' <> '$words'))
    || jsonb_build_object(
    'next', CASE WHEN v_rel AND v_page -> 'next' <> 'null'::jsonb THEN (v_page -> 'next') || jsonb_build_object('q', v_used) ELSE v_page -> 'next' END,
    'words', (SELECT coalesce(jsonb_agg(jsonb_build_object('typed', e.value -> 'typed', 'kind', e.value -> 'kind') ORDER BY e.n), '[]'::jsonb)
                FROM jsonb_array_elements(v_read -> 'words') WITH ORDINALITY e(value, n)), 'corrected', v_read -> 'corrected', 'usedQuery', v_used, 'relaxed', v_rel);
END $fn$;

REVOKE ALL ON FUNCTION public.search_query(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_query(text) TO service_role;
REVOKE ALL ON FUNCTION public.find_filter_set(jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_filter_set(jsonb,integer) TO service_role;
REVOKE ALL ON FUNCTION public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer) TO service_role;
REVOKE ALL ON FUNCTION public.search_page(text,uuid,uuid,jsonb,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_page(text,uuid,uuid,jsonb,jsonb,integer) TO service_role;

REVOKE ALL ON FUNCTION public.find_passing(uuid[],jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_passing(uuid[],jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) TO service_role;
REVOKE ALL ON FUNCTION public.find_normalise(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_normalise(uuid,jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.find_page(uuid,uuid,jsonb,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_page(uuid,uuid,jsonb,jsonb,integer) TO service_role;
-- >>> BEGIN PROOF cursor-s5-b-file-3
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.search_query(text)', '92527cf8ba3cca4a99ce4bb57b75e61b'],
    ['public.find_filter_set(jsonb,integer)', '6745d116e74f82af64e1db8cbb3e1e77'],
    ['public.find_passing(uuid[],jsonb)', 'f60df8b1b5a58140a8f7396259cb8405'],
    ['public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', '3e673072730ecdc3be941991de333670'],
    ['public.find_normalise(uuid,jsonb)', 'f4aac940ab4c4215fcfae483adce2426'],
    ['public.find_page(uuid,uuid,jsonb,jsonb,integer)', 'ff6d7eeb8e986e7f04010d5526c077fa'],
    ['public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer)', 'a33c79f889dfb30be223bc53c558ff49'],
    ['public.search_page(text,uuid,uuid,jsonb,jsonb,integer)', 'c233ef46547876e616829705c59de8f6']];
  i       integer;
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_u      uuid := gen_random_uuid();
  v_code   text := 'XZ';
  v_cur    text := 'XTS';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_reach  text;
  v_cat    uuid;
  v_attr   uuid;
  v_key    text;
  v_ad     uuid := gen_random_uuid();
  v_two    uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_screen uuid := gen_random_uuid();
  v_n      bigint;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_ans    jsonb;
  v_one    jsonb;
BEGIN
  -- the bodies this file declares, and no browser role may run one that is the service's
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof: % is not the body this file declares', v_cases[i][1];
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_proc p, unnest(ARRAY['anon', 'authenticated']) AS r(role)
              WHERE p.pronamespace = 'public'::regnamespace AND p.proname = ANY (ARRAY['search_query', 'find_filter_set', 'search_ids', 'search_page', 'find_page', 'find_ids', 'find_normalise', 'find_passing'])
                AND has_function_privilege(r.role, p.oid, 'EXECUTE')) THEN
    RAISE EXCEPTION 'cursor-s5-b file 3 proof: a browser role may run a function of the search';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s5b3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES (v_cur, v_tag, 2, 901);
    -- the scratch currency's own rate, applied: a price asked in it is compared at that rate
    INSERT INTO public.fx_hand_rates (currency, per_usd) VALUES (v_cur, 2);
    PERFORM public.fx_apply(ARRAY[v_cur]);
    INSERT INTO public.countries (code, name_en, is_active, currency_code) VALUES (v_code, v_tag, true, v_cur);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-b file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_reach := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_reach, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_reach);
    INSERT INTO public.categories (name_en, name_am, slug, is_active, allow_listings, display_order)
    VALUES ('Lanterns ' || v_tag, 'ፋኖሶች', v_tag, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_key, v_tag || ' brand', 'single_select', '[{"value":"bv","label_en":"Brandovia","label_am":"","aliases":["brndv"]}]'::jsonb) RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, display_order) VALUES (v_cat, v_attr, true, 1);
    v_n := public.catalog_find_refresh(true);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, attributes,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT x.id, v_u, v_cat, v_city, x.title, x.words, v_code, x.status, jsonb_build_object(v_key, 'bv'),
           now() - x.age, now() - x.age, now() + interval '10 days', 'fixed', x.amount, v_cur
      FROM (VALUES (v_ad, 'Zeltronik lamp', 'very dependable', 'active', 50, interval '1 hour'), (v_two, 'Plain lamp', 'zeltronik in the words', 'active', 70, interval '0'),
                   (v_draft, 'Zeltronik draft', 'hidden', 'draft', 1, interval '0'), (v_screen, 'Zeltronik screening', 'hidden', 'screening', 1, interval '0')) AS x(id, title, words, status, amount, age);
    v_n := public.search_terms_rebuild();

    -- (a) by a title's word, by the category's Amharic name typed whole, in the singular, and in Latin letters, by an answer's
    --     other name, by a misspelling (named as a correction), by a beginning; never the draft or the screening ad
    v_got := '';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('ፋኖሶች', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('ፋኖስ', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('fanos', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('brndv', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronic', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltr', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik draft', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('qqxvwz', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    IF v_got IS DISTINCT FROM 'AB,BA,BA,BA*,BA,AB*,AB,AB~,-,' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (a): the searches answered %', v_got;
    END IF;
    -- (b) the words with the other filters and sorts: a price, a sort by price, the newest, and one place alone
    v_got := '';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik', v_cat, v_city, jsonb_build_object('price', jsonb_build_object('cur', v_cur, 'max', 60))::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik', v_cat, v_city, '{"sort":"price_desc"}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik', v_cat, v_city, '{"sort":"new"}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik', v_cat, v_city, '{"here":true}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    IF v_got IS DISTINCT FROM 'A,BA,BA,AB,' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (b): the filtered searches answered %', v_got;
    END IF;
    -- (c) the count reads the same description, and no answer names the query
    PERFORM set_config('door.outer', '', true);
    v_one := public.find_count(v_cat, v_city, jsonb_build_object('q', 'zeltronik'));
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('zeltronik', v_cat, v_city, '{}'::jsonb, NULL, 10);
    IF v_one ->> 'count' IS DISTINCT FROM '2' OR position('$words' IN v_ans::text) > 0 OR v_ans #>> '{words,0,kind}' IS DISTINCT FROM 'exact' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (c): the count % and the answer %', v_one, v_ans - 'cards';
    END IF;
    -- (d) one ad a page: the second page is the other ad, the third is empty
    v_got := '';
    v_one := NULL;
    FOR i IN 1..3 LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := public.search_page('zeltronik', v_cat, v_city, '{}'::jsonb, v_one, 1);
      v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n));
      v_one := v_ans -> 'next';
      EXIT WHEN v_one = 'null'::jsonb;
    END LOOP;
    IF v_got IS DISTINCT FROM 'AB-' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (d): the pages were %', v_got;
    END IF;
    -- (e) a cursor made by hand is refused by name, never a database error (INC-1919, INC-1920)
    v_got := '';
    FOREACH v_one IN ARRAY ARRAY[
      jsonb_build_object('s', 1, 't', '1.0', 'p', now(), 'i', v_ad, 'r', 'x'), jsonb_build_object('s', 1, 'l', 99, 't', 0, 'p', now(), 'i', v_ad, 'r', 1),
      jsonb_build_object('s', 1, 't', 0, 'p', 'infinity', 'i', v_ad, 'r', 1), jsonb_build_object('s', 1, 't', 0, 'p', now(), 'i', v_ad, 'r', 1, 'q', '')] LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        v_ans := public.search_page('zeltronik', v_cat, v_city, '{}'::jsonb, v_one, 10);
        v_got := v_got || 'taken,';
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
        v_got := v_got || CASE WHEN position('badCursor' IN v_msg) > 0 THEN 'badCursor,' ELSE v_state || ',' END;
      END;
    END LOOP;
    IF v_got IS DISTINCT FROM 'badCursor,badCursor,badCursor,badCursor,' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (e): the cursors answered %', v_got;
    END IF;
    -- (f) an empty text and one of 81 characters are refused; a text of signs alone answers no ad
    v_got := '';
    FOREACH v_msg IN ARRAY ARRAY['   ', repeat('a', 81), '!!! ???'] LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        v_ans := public.search_page(v_msg, v_cat, v_city, '{}'::jsonb, NULL, 10);
        v_got := v_got || jsonb_array_length(v_ans -> 'cards')::text || ',';
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        v_got := v_got || CASE WHEN position('badQuery' IN v_msg) > 0 THEN 'badQuery,' ELSE v_msg || ',' END;
      END;
    END LOOP;
    IF v_got IS DISTINCT FROM 'badQuery,badQuery,0,' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (f): the texts answered %', v_got;
    END IF;
    -- (g) a word posted after the last word list is found
    UPDATE public.listings SET title = 'Quarbolite lamp' WHERE id = v_ad;
    v_got := '';
    PERFORM set_config('door.outer', '', true);
    v_ans := public.search_page('quarbolite', v_cat, v_city, '{}'::jsonb, NULL, 10);
    v_got := v_got || (SELECT coalesce(string_agg(CASE (c.value ->> 'id')::uuid WHEN v_ad THEN 'A' WHEN v_two THEN 'B' WHEN v_draft THEN 'D' WHEN v_screen THEN 'S' ELSE '?' END, '' ORDER BY c.n), '-') FROM jsonb_array_elements(v_ans -> 'cards') WITH ORDINALITY c(value, n)) || CASE WHEN v_ans ->> 'relaxed' = 'true' THEN '~' ELSE '' END || CASE WHEN v_ans ->> 'corrected' IS NOT NULL THEN '*' ELSE '' END || ',';
    IF v_got IS DISTINCT FROM 'A,' THEN
      RAISE EXCEPTION 'cursor-s5-b file 3 proof (g): the new word answered %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-b-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-b-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5b3-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.listing_search s WHERE s.listing_id IN (v_ad, v_two)) THEN
    RAISE EXCEPTION 'cursor-s5-b file 3 proof: a scratch row survived the rollback';
  END IF;

END
$proof$;
-- <<< END PROOF cursor-s5-b-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261226120200') ON CONFLICT DO NOTHING;
