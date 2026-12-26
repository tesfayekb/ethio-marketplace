-- e2e-areas: feed
-- Stage 5, lane C5T, one file: THE FIND ENGINE READS WHAT THE ANSWER NEEDS (INC-1949; ruling
-- docs/governance/briefs/cursor-s5-t-ruling-1.md: the supervisor's exact text).
--   The second Feed bench (run 51887195832, 100,500 ads): the count 194 ms and a word of thousands 161 ms, of 150. Five
--   functions change by a few lines each and are redeclared WHOLE from their live bodies (DEC-383), each md5 checked before and after. The same answers in
--   the same order; no table, index, grant, dial or refusal changes.
--   1. find_ids: a page's first walk reads 20 rows for each ad it still needs (200 at least), and only a page it did not fill
--      goes on to the walks of 2,000. It read 2,000 rows to show 20 ads. The bounds W, M and K stay.
--   2. find_last_step: the last step is the answer whatever it holds, so it is no longer read.
--   3. find_passing: the filter list is read once for the set of ads; it was taken apart again for every ad.
--   4. search_ids: the matches are put in order first, and the test that an ad is still shown stops when the page is full; it
--      was made for every match.
--   5. find_links with no category: a top category's own links are all it has, and one read leaves out what stands under an
--      active home; it asked each category for its home, one by one, and each top one for the links it inherits.
--   Proof: catalog facts, then scratch ads under a sentinel rollback; inside it find_ids is redeclared with narrow bounds.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.find_links(uuid)', 'cdf8e503b67bf31a5bbe11a9a40d9a62'],
    ['public.find_last_step(uuid,uuid[],jsonb)', '31d47ecaf51ec82d6327b57c95e33641'],
    ['public.find_passing(uuid[],jsonb)', 'f60df8b1b5a58140a8f7396259cb8405'],
    ['public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', '3e673072730ecdc3be941991de333670'],
    ['public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer)', 'a33c79f889dfb30be223bc53c558ff49']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120300') THEN
    RAISE EXCEPTION 'cursor-s5-t file 1: the mark 20261226120300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226130000') THEN
    RAISE EXCEPTION 'cursor-s5-t file 1: this file is already applied (mark 20261226130000)';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-t file 1: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE OR REPLACE FUNCTION public.find_links(p_category_id uuid)
 RETURNS TABLE(category_id uuid, attribute_id uuid, display_order integer, allowed_options text[], filter_rank smallint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- the filterable links with a filter order: of the category, or of every top category when none is named
  SELECT c.id, e.attribute_id, e.display_order, k.allowed_options, k.filter_rank
    FROM (SELECT p_category_id AS id WHERE p_category_id IS NOT NULL) c
   CROSS JOIN LATERAL public.effective_category_links(c.id) e
    JOIN public.category_attribute_links k ON k.id = e.link_id
   WHERE e.is_filterable AND k.filter_rank IS NOT NULL
  UNION ALL
  -- a top category inherits from none: its own links are all it has. One read leaves out what stands under an active home
  SELECT k.category_id, k.attribute_id, k.display_order, k.allowed_options, k.filter_rank
    FROM public.category_attribute_links k
   WHERE k.is_filterable AND k.filter_rank IS NOT NULL AND k.category_id = ANY (ARRAY(
         SELECT t.id FROM public.categories t WHERE p_category_id IS NULL AND t.is_active AND CASE WHEN EXISTS (
           SELECT 1 FROM public.category_tree_pointers p JOIN public.categories h ON h.id = p.parent_id AND h.is_active WHERE p.child_id = t.id AND p.is_primary)
           THEN false ELSE public.cat_primary_parent(t.id) IS NULL END))
$function$;

CREATE OR REPLACE FUNCTION public.find_last_step(p_category_key uuid, p_steps uuid[], p_f jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  c_widen constant integer := 8;
BEGIN
  -- the first step whose own live matches reach 8, else the last, which is the answer whatever it holds: it is not read
  FOR i IN 1 .. cardinality(p_steps) - 1 LOOP
    IF (SELECT count(*) FROM public.find_ids(p_category_key, p_steps[i], NULL, p_f, 'new', NULL, c_widen) r
         WHERE r.tier_rank >= 0) >= c_widen THEN
      RETURN i;
    END IF;
  END LOOP;
  RETURN cardinality(p_steps);
END $function$;

CREATE OR REPLACE FUNCTION public.find_passing(p_ids uuid[], p_f jsonb)
 RETURNS SETOF uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- the ids whose every filter of the normalised list has its row among that ad's answers
  WITH e AS MATERIALIZED (
    SELECT x.value ->> 'k' AS k, x.value ->> 'v' AS v, CASE WHEN x.value ->> 'k' = '$words' THEN (x.value ->> 'v')::tsquery END AS q,
           coalesce((x.value -> 'min')::numeric, '-infinity') AS lo, coalesce((x.value -> 'max')::numeric, 'infinity') AS hi
      FROM jsonb_array_elements(coalesce(p_f, '[]'::jsonb)) x)
  SELECT a.id
    FROM unnest(p_ids) AS a(id)
   WHERE NOT EXISTS (
    SELECT 1 FROM e
     WHERE NOT EXISTS (
       SELECT 1 FROM public.listing_search s
        WHERE e.q IS NOT NULL AND s.listing_id = a.id AND s.tsv @@ e.q
       UNION ALL
       SELECT 1 FROM public.listing_facets f
        WHERE e.q IS NULL AND f.listing_id = a.id AND f.facet = e.k
          AND CASE WHEN e.v IS NOT NULL THEN f.num_value IS NULL AND f.text_value = e.v
                   ELSE f.num_value >= e.lo AND f.num_value <= e.hi END))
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
  -- a page's first walk is short: 20 rows for each ad it still needs, 200 at least
  v_window integer;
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
    v_window := least(c_window, greatest(200, 20 * v_left));
    LOOP
      v_from := c_cols || ' WHERE f.category_key = $1 AND f.place_key = $2 AND ' || v_range
                || CASE WHEN v_after THEN ' AND ' || v_past ELSE '' END || ' ORDER BY ' || v_order;
      -- 1. the ordered walk of at most W rows from the cursor, keeping the rows that pass
      FOR v_row IN EXECUTE 'WITH w AS MATERIALIZED (' || v_from || ' LIMIT $10)'
                           || ' SELECT f.listing_id, f.tier_rank, f.published_at, f.cmp_price FROM w f' || c_pass
                           || ' ORDER BY ' || v_order || ' LIMIT $9'
        USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, v_window, v_set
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
        USING p_category_key, p_place_key, v_tier, v_pub, v_id, v_cmp, p_prev_place_key, v_f, v_left, v_window, v_set;
      GET DIAGNOSTICS v_rows = ROW_COUNT;
      EXIT WHEN v_rows = 0;
      v_after := true;
      v_tier := v_end.tier_rank;
      v_pub := v_end.published_at;
      v_id := v_end.listing_id;
      v_cmp := v_end.cmp_price;
      -- the short walk is none of the K: the first full one follows it
      IF v_window < c_window THEN
        v_window := c_window;
        CONTINUE;
      END IF;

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

CREATE OR REPLACE FUNCTION public.search_ids(p_category_key uuid, p_place_key uuid, p_prev_place_key uuid, p_f jsonb, p_after jsonb, p_limit integer)
 RETURNS TABLE(listing_id uuid, tier_rank smallint, published_at timestamp with time zone, score numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  -- the order first, then the test that an ad is still shown, row by row until the page is full
  SELECT o.listing_id, o.tier_rank, o.published_at, o.score
    FROM (SELECT r.* FROM r ORDER BY r.tier_rank DESC, r.score DESC, r.published_at DESC, r.listing_id DESC OFFSET 0) o
    CROSS JOIN LATERAL (SELECT 1 FROM public.listings l WHERE l.id = o.listing_id
                                  AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) LIMIT 1) v
   ORDER BY o.tier_rank DESC, o.score DESC, o.published_at DESC, o.listing_id DESC
   LIMIT p_limit
$function$;

REVOKE ALL ON FUNCTION public.find_links(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_links(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.find_last_step(uuid,uuid[],jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_last_step(uuid,uuid[],jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.find_passing(uuid[],jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_passing(uuid[],jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) TO service_role;
REVOKE ALL ON FUNCTION public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer) TO service_role;

-- >>> BEGIN PROOF cursor-s5-t-file-1
-- (a) the catalog; (b) every sort, paged one ad at a time, answers the expected ads at the file's bounds, with a first walk
-- of one row before walks of two, with and without the exact set; (c) the filter test; (d) the ladder's last step is not
-- read; (e) the links of a top category, of one under it, and of one whose home is closed; (f) a word's order, page by page
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.find_links(uuid)', '3cb3549fa50842cdd3d34f4efec7214f'],
    ['public.find_last_step(uuid,uuid[],jsonb)', '041ba4bf92c2537a9321c46c759edf46'],
    ['public.find_passing(uuid[],jsonb)', '68410d8433673d3105d3ef237bea8571'],
    ['public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)', '5442c1afed0b5fa29714bfb95584dcd1'],
    ['public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer)', '89e4fa5ce111742f63844215c8f1b2ea']];
  i        integer;
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_town   uuid;
  v_cat    uuid;
  v_kid    uuid;
  v_shut   uuid;
  v_lone   uuid;
  v_attr   uuid;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_keys   text[];
  v_ids    uuid[];
  v_a      jsonb;
  v_b      jsonb;
  v_ar     jsonb;
  v_none   jsonb;
  v_words  jsonb;
  v_after  jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_body   text;
  v_narrow text;
  v_sort   text;
  v_row    record;
  -- the pick 'a', the pick 'b' (one of them with no price), and 'a' with a number range
  v_want   jsonb := '{"best":"1,3,5,6 2,4 3","new":"1,3,5 2,4 3","price_asc":"3,5,1 2,4 3","price_desc":"1,5,3 2,4 3"}'::jsonb;
BEGIN
  -- (a)
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure AND p.prosecdef AND p.provolatile = 's'
                      AND p.proconfig::text = '{search_path=public}' AND md5(replace(p.prosrc, chr(13), '')) = v_cases[i][2])
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-t file 1 proof (a): the body, header or grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5t1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_pick_' || v_tail, 'e2e_mig_size_' || v_tail];
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-t file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 160);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-t file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' town', v_tag || '-t', true, v_region, 9.53, 39.24) RETURNING id INTO v_town;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, 'month', false, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_keys[1], v_tag || ' pick', 'single_select', '[{"value":"a","label_en":"A"},{"value":"b","label_en":"B"}]'::jsonb)
    RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_cat, v_attr, true, 1, 1);
    -- (e) one category under it, one under a closed home, one with no pointer at all, each with a link of its own
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' kid', v_tag || '-k', true, true, 9999) RETURNING id INTO v_kid;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' shut', v_tag || '-s', false, false, 9999) RETURNING id INTO v_shut;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' lone', v_tag || '-l', true, true, 9999) RETURNING id INTO v_lone;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (v_cat, v_kid, 1), (v_shut, v_lone, 1);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, unit) VALUES (v_keys[2], v_tag || ' size', 'number', 'km') RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_cat, v_attr, true, 2, 2), (v_kid, v_attr, true, 3, 5), (v_lone, v_attr, true, 4, 6);
    v_got := (SELECT string_agg(CASE l.category_id WHEN v_cat THEN 'top' WHEN v_kid THEN 'kid' ELSE 'lone' END || l.filter_rank::text, ',' ORDER BY l.filter_rank)
                FROM public.find_links(NULL) l WHERE l.category_id IN (v_cat, v_kid, v_lone))
             || ' ' || (SELECT string_agg(l.filter_rank::text, ',' ORDER BY l.filter_rank) FROM public.find_links(v_kid) l);
    IF v_got IS DISTINCT FROM 'top1,top2,lone4 1,3' THEN
      RAISE EXCEPTION 'cursor-s5-t file 1 proof (e): the links are %', v_got;
    END IF;

    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_r0);
    -- ads 1 to 5 live and 6 sold in the city, 7 live in the town; newest first in number order. Prices: 1 → 10,
    -- 2 → 20, 3 free, 4 none (contact), 5 → 5, 6 → 30, 7 → 40. 'zeltronik' is in the title of 2, 5 and 6 and the words of 1
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
                   gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, sold_at, price_mode, price_amount,
                                 price_currency, price_period, attributes)
    SELECT v_ids[x.n], v_u, v_cat, CASE WHEN x.n = 7 THEN v_town ELSE v_city END, v_tag || ' ad ' || x.n::text || CASE WHEN x.n IN (2, 5, 6) THEN ' zeltronik' ELSE '' END,
           'scratch description' || CASE WHEN x.n = 1 THEN ' zeltronik' ELSE '' END, v_code, CASE WHEN x.n = 6 THEN 'sold' ELSE 'active' END,
           now() - make_interval(mins => x.n), now() - make_interval(mins => x.n), now() + interval '10 days',
           CASE WHEN x.n = 6 THEN now() END, x.mode, x.amount, CASE WHEN x.amount IS NULL THEN NULL ELSE v_cur END,
           'month', jsonb_build_object(v_keys[1], x.pick, v_keys[2], x.n * 10)
      FROM (VALUES (1, 'fixed', 1600, 'a'), (2, 'fixed', 3200, 'b'), (3, 'free', NULL::numeric, 'a'),
                   (4, 'contact', NULL, 'b'), (5, 'fixed', 800, 'a'), (6, 'fixed', 4800, 'a'),
                   (7, 'fixed', 6400, 'b')) AS x(n, mode, amount, pick);
    PERFORM public.facet_sizes_rebuild(v_keys);
    v_a := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'a'));
    v_b := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'b'));
    v_ar := v_a || jsonb_build_array(jsonb_build_object('k', v_keys[2], 'min', 20, 'max', 40));
    v_none := jsonb_build_array(jsonb_build_object('k', v_keys[1], 'v', 'zz'));
    v_words := jsonb_build_array(jsonb_build_object('k', '$words', 'v', '''zeltronik''', 'n', 4));

    -- (c) the filter test: a list answer, a number, one bound alone, the words, none, no filter, no ads, a repeated ad
    v_got := concat_ws(' ',
      (SELECT string_agg(array_position(v_ids, p.id)::text, '' ORDER BY array_position(v_ids, p.id)) FROM public.find_passing(v_ids, v_a) p(id)),
      (SELECT string_agg(array_position(v_ids, p.id)::text, '' ORDER BY array_position(v_ids, p.id)) FROM public.find_passing(v_ids, v_ar) p(id)),
      (SELECT string_agg(array_position(v_ids, p.id)::text, '' ORDER BY array_position(v_ids, p.id)) FROM public.find_passing(v_ids, jsonb_build_array(jsonb_build_object('k', v_keys[2], 'min', 60))) p(id)),
      (SELECT string_agg(array_position(v_ids, p.id)::text, '' ORDER BY array_position(v_ids, p.id)) FROM public.find_passing(v_ids, v_words || v_a) p(id)),
      (SELECT count(*) FROM public.find_passing(v_ids, v_none || v_a)), (SELECT count(*) FROM public.find_passing(v_ids, '[]')),
      (SELECT count(*) FROM public.find_passing(NULL, v_a)), (SELECT count(*) FROM public.find_passing(v_ids[1:1] || v_ids[1:1], v_a)));
    IF v_got IS DISTINCT FROM '1356 3 67 156 0 7 0 2' THEN
      RAISE EXCEPTION 'cursor-s5-t file 1 proof (c): the filter test answers %', v_got;
    END IF;

    -- a replacement that takes no effect fails the proof
    CREATE FUNCTION pg_temp.s5t_sub(p_text text, p_from text, p_to text)
    RETURNS text LANGUAGE plpgsql AS $sub$
    BEGIN
      IF replace(p_text, p_from, p_to) = p_text THEN
        RAISE EXCEPTION 'cursor-s5-t file 1 proof: the replacement of % took no effect', p_from;
      END IF;
      RETURN replace(p_text, p_from, p_to);
    END $sub$;
    REVOKE ALL ON FUNCTION pg_temp.s5t_sub(text, text, text) FROM PUBLIC;
    -- the filtered answer one ad a page: the first page, then the page after each cursor
    CREATE FUNCTION pg_temp.s5t_pages(p_cat uuid, p_place uuid, p_f jsonb, p_sort text, p_ads uuid[])
    RETURNS text LANGUAGE plpgsql AS $pages$
    DECLARE
      v_after jsonb;
      v_out   text := '';
      v_row   record;
      i       integer;
    BEGIN
      FOR i IN 1..12 LOOP
        SELECT r.listing_id, r.tier_rank, r.published_at, r.cmp_price INTO v_row
          FROM public.find_ids(p_cat, p_place, NULL, p_f, p_sort, v_after, 1) AS r
         WHERE r.tier_rank >= -100;
        EXIT WHEN NOT FOUND;
        v_out := concat_ws(',', nullif(v_out, ''), array_position(p_ads, v_row.listing_id)::text);
        v_after := jsonb_build_object('t', v_row.tier_rank, 'p', v_row.published_at, 'i', v_row.listing_id, 'c', v_row.cmp_price);
      END LOOP;
      RETURN coalesce(nullif(v_out, ''), '-');
    END $pages$;
    REVOKE ALL ON FUNCTION pg_temp.s5t_pages(uuid, uuid, jsonb, text, uuid[]) FROM PUBLIC;

    -- (b) i = 1 the file's bounds; 2 walks of two rows after a first one of one row, then the exact set; 3 the same with no
    -- set, so walks alone; 4 the same with a first walk of a full window
    SELECT pg_get_functiondef('public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure) INTO v_body;
    v_narrow := pg_temp.s5t_sub(v_body, 'c_window constant integer := 2000', 'c_window constant integer := 2');
    FOR i IN 1..4 LOOP
      EXECUTE CASE i
        WHEN 1 THEN v_body
        WHEN 4 THEN pg_temp.s5t_sub(v_narrow, 'c_set    constant integer := 20000', 'c_set    constant integer := 0')
        ELSE pg_temp.s5t_sub(CASE i WHEN 2 THEN v_narrow ELSE pg_temp.s5t_sub(v_narrow, 'c_set    constant integer := 20000', 'c_set    constant integer := 0') END,
                             'greatest(200, 20 * v_left)', 'v_left') END;
      FOREACH v_sort IN ARRAY ARRAY['best', 'new', 'price_asc', 'price_desc'] LOOP
        v_got := pg_temp.s5t_pages(v_cat, v_city, v_a, v_sort, v_ids) || ' ' || pg_temp.s5t_pages(v_cat, v_city, v_b, v_sort, v_ids)
                 || ' ' || pg_temp.s5t_pages(v_cat, v_city, v_ar, v_sort, v_ids);
        IF v_got IS DISTINCT FROM v_want ->> v_sort OR pg_temp.s5t_pages(v_cat, v_city, v_none, v_sort, v_ids) IS DISTINCT FROM '-' THEN
          RAISE EXCEPTION 'cursor-s5-t file 1 proof (b): run %, % answers %', i, v_sort, v_got;
        END IF;
      END LOOP;
    END LOOP;

    -- (d) one step, or the last of two, is the answer unread: a find_ids that raises is met by the first of two steps alone
    EXECUTE v_body;
    v_got := public.find_last_step(v_cat, ARRAY[v_town, v_city], v_a)::text;
    EXECUTE pg_temp.s5t_sub(v_body, 'LIMIT $10)''', 'LIMIT 1/0)''');
    v_got := v_got || public.find_last_step(v_cat, ARRAY[v_city], '[]'::jsonb)::text;
    BEGIN
      v_got := v_got || public.find_last_step(v_cat, ARRAY[v_town, v_city], '[]'::jsonb)::text;
    EXCEPTION WHEN division_by_zero THEN
      v_got := v_got || 'read';
    END;
    EXECUTE v_body;
    IF v_got IS DISTINCT FROM '21read' THEN
      RAISE EXCEPTION 'cursor-s5-t file 1 proof (d): the ladder answers %', v_got;
    END IF;

    -- (f) the level first, then the match (a title over the words), then the newest; one ad a page gives the same order,
    -- and a list answer keeps its ads of them
    v_got := '';
    FOR i IN 1..6 LOOP
      SELECT r.* INTO v_row FROM public.search_ids(v_cat, v_city, NULL, v_words, v_after, 1) r;
      EXIT WHEN NOT FOUND;
      v_got := v_got || array_position(v_ids, v_row.listing_id)::text;
      v_after := jsonb_build_object('t', v_row.tier_rank, 'r', v_row.score::text, 'p', v_row.published_at, 'i', v_row.listing_id);
    END LOOP;
    v_got := v_got || ' ' || (SELECT string_agg(array_position(v_ids, r.listing_id)::text, '' ORDER BY r.o)
                                FROM public.search_ids(v_cat, v_city, NULL, v_words, NULL, 20) WITH ORDINALITY AS r(listing_id, tier_rank, published_at, score, o))
                   || ' ' || (SELECT string_agg(array_position(v_ids, r.listing_id)::text, '' ORDER BY r.o)
                                FROM public.search_ids(v_cat, v_city, NULL, v_words || v_a, NULL, 2) WITH ORDINALITY AS r(listing_id, tier_rank, published_at, score, o));
    IF v_got IS DISTINCT FROM '2516 2516 51' THEN
      RAISE EXCEPTION 'cursor-s5-t file 1 proof (f): the word answers %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-t-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-t-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5t1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5t1-%')
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer)'::regprocedure) IS DISTINCT FROM '5442c1afed0b5fa29714bfb95584dcd1' THEN
    RAISE EXCEPTION 'cursor-s5-t file 1 proof: a scratch row or a redeclaration survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-t-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261226130000') ON CONFLICT DO NOTHING;
