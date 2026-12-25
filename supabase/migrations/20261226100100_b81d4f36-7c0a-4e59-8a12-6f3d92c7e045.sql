-- e2e-areas: feed
-- Stage 5, lane C5B, file 2 of 3: THE WORDS OF AN AD (brief docs/governance/briefs/cursor-s5-b.md, contract 2).
--   1. listing_search: one record an ad a visitor may see, holding its words in every language at once: the title and its
--      checked translations (weight A), the names of its category, the parents and its answers in every public language with
--      their other names (B), the description (C). Each word stands beside its light stem at one place. Its one writer is
--      listing_search_refresh, the third step of listing_find_refresh, so the feed, the answers and the words can never
--      disagree about which ads exist; an edited title and a translation refresh it in their own transaction.
--   2. search_terms: every word of the records with the ads that hold it and its Latin reading; job search-terms, every 30
--      minutes. search_vector writes no word through a text-search parser: a word is what search_norm says, in any script.
--   3. The daily check repairs a missing, stale or unowed record (find_search_off), and reads what an ad owes once (INC-1915).
--   4. listings.search_tsv had no reader: its trigger, function and index go; the column goes in a later file.
--   Every shown ad gets its record here.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.listing_find_refresh(uuid)', '2de45aeec80678e6b23fbcef489b5bf1'],
    ['public.find_facets_off(uuid[])', '888d60c6c573c67cfffe71f5070aab8d'],
    ['public.feed_find_repair(uuid[])', 'f4ed126f32367ccb96657a4e23b95d61'],
    ['public.listings_search_tsv_refresh()', '13336af7f814f03d1a11faef33aa882d']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120000') THEN
    RAISE EXCEPTION 'cursor-s5-b file 2: the mark 20261226120000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120100') THEN
    RAISE EXCEPTION 'cursor-s5-b file 2: this file is already applied (mark 20261226120100)';
  END IF;
  IF to_regclass('public.listing_search') IS NOT NULL
     OR to_regclass('public.search_terms') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_vector')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'listing_search_expected')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'listing_search_refresh')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'search_terms_rebuild')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'listing_search_on_edit')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'listing_search_on_translation')
     OR EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'find_search_off') THEN
    RAISE EXCEPTION 'cursor-s5-b file 2: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-b file 2: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the tables, born closed
CREATE TABLE public.listing_search (
  listing_id   uuid PRIMARY KEY REFERENCES public.listings(id) ON DELETE CASCADE,
  tsv          tsvector NOT NULL,
  langs        text[] NOT NULL DEFAULT '{}',
  fold_version integer NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_search_tsv_idx ON public.listing_search USING gin (tsv);
CREATE TABLE public.search_terms (
  term      text PRIMARY KEY,
  n         integer NOT NULL,
  roman     text,
  roman_key text
);
CREATE INDEX search_terms_trgm_idx ON public.search_terms USING gin (term public.gin_trgm_ops);
CREATE INDEX search_terms_prefix_idx ON public.search_terms (term text_pattern_ops);
CREATE INDEX search_terms_roman_trgm_idx ON public.search_terms USING gin (roman public.gin_trgm_ops) WHERE roman IS NOT NULL;
CREATE INDEX search_terms_key_idx ON public.search_terms (roman_key) WHERE roman_key IS NOT NULL;
COMMENT ON TABLE public.listing_search IS 'Stage 5 (C5B): an ad''s words in every language, for a search. Written by listing_search_refresh alone.';
COMMENT ON TABLE public.search_terms IS 'Stage 5 (C5B): every word the records hold, with the ads that hold it. Written by search_terms_rebuild alone.';

REVOKE ALL ON public.listing_search FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.listing_search TO service_role;
ALTER TABLE public.listing_search ENABLE ROW LEVEL SECURITY;
CREATE POLICY listing_search_no_select ON public.listing_search FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY listing_search_no_insert ON public.listing_search FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY listing_search_no_update ON public.listing_search FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY listing_search_no_delete ON public.listing_search FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_terms FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_terms TO service_role;
ALTER TABLE public.search_terms ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_terms_no_select ON public.search_terms FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_terms_no_insert ON public.search_terms FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_terms_no_update ON public.search_terms FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_terms_no_delete ON public.search_terms FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER listing_search_updated_at BEFORE UPDATE ON public.listing_search FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. the record's writer and the word list
CREATE FUNCTION public.search_vector(p_text text, p_weight text) RETURNS tsvector
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT coalesce(string_agg(quote_literal(x.w) || ':' || x.ps, ' ')::tsvector, ''::tsvector)
    FROM (SELECT v.w, string_agg(least(v.n, 16383)::text || p_weight, ',' ORDER BY v.n) AS ps
            FROM (SELECT DISTINCT f.w, t.n
                    FROM regexp_split_to_table(public.search_norm(p_text), ' ') WITH ORDINALITY t(w, n)
                    CROSS JOIN LATERAL (VALUES (t.w), (public.search_stem(t.w))) f(w)
                   WHERE t.w <> '' AND char_length(t.w) <= 60 AND t.n <= 2000) v
           GROUP BY v.w) x
$fn$;

CREATE FUNCTION public.listing_search_expected(p_listing_id uuid) RETURNS TABLE (tsv tsvector, langs text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- only an ad the feed shows owes a record (feed_index_refresh's one visibility rule)
  WITH ad AS (SELECT l.id, l.title, l.description, l.category_id, l.attributes FROM public.listings l
               WHERE l.id = p_listing_id AND EXISTS (SELECT 1 FROM public.feed_index f WHERE f.listing_id = l.id)),
  tr AS (SELECT t.language, t.title, t.description FROM ad JOIN public.listing_translations t ON t.listing_id = ad.id AND t.checked),
  answer AS (SELECT a.key, v.value AS val, a.value -> 'text' AS own FROM ad CROSS JOIN LATERAL jsonb_each(coalesce(ad.attributes, '{}')) a
               CROSS JOIN LATERAL jsonb_array_elements(CASE jsonb_typeof(a.value) WHEN 'array' THEN a.value ELSE jsonb_build_array(a.value) END) v),
  named AS (SELECT x.term, x.lang FROM ad JOIN public.catalog_find_index x ON x.category_id = ad.category_id
             WHERE x.kind = 'category'
                OR (x.kind = 'option' AND EXISTS (SELECT 1 FROM answer s WHERE s.key = x.attribute_key AND s.val #>> '{}' = x.option_value))),
  words AS (SELECT 'A' AS w, ad.title AS t FROM ad UNION ALL SELECT 'A', tr.title FROM tr
            UNION ALL SELECT 'B', named.term FROM named
            UNION ALL SELECT 'B', s.val ->> 'text' FROM answer s WHERE jsonb_typeof(s.val) = 'object' AND s.val ->> 'text' IS NOT NULL
            UNION ALL SELECT 'C', left(ad.description, 2000) FROM ad UNION ALL SELECT 'C', left(tr.description, 2000) FROM tr)
  SELECT (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'A'), 'A') FROM words)
         || (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'B'), 'B') FROM words)
         || (SELECT public.search_vector(string_agg(t, ' ') FILTER (WHERE w = 'C'), 'C') FROM words),
         ARRAY(SELECT DISTINCT u.l FROM (SELECT language AS l FROM tr UNION SELECT lang FROM named) u ORDER BY 1)
    FROM ad
$fn$;

CREATE FUNCTION public.listing_search_refresh(p_listing_id uuid) RETURNS integer
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
DECLARE v_n integer;
BEGIN
  DELETE FROM public.listing_search s WHERE s.listing_id = p_listing_id;
  INSERT INTO public.listing_search (listing_id, tsv, langs, fold_version)
  SELECT p_listing_id, e.tsv, e.langs, m.version FROM public.listing_search_expected(p_listing_id) e, public.search_fold_map m;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;

CREATE FUNCTION public.search_terms_rebuild(p_only text[] DEFAULT NULL) RETURNS integer
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $fn$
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
END $fn$;

CREATE OR REPLACE FUNCTION public.listing_find_refresh(p_listing_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_n integer;
BEGIN
  -- the feed rows first: the answers are written only for an ad that holds one
  v_n := public.feed_index_refresh(p_listing_id);
  PERFORM public.listing_facets_refresh(p_listing_id);
  -- Stage 5 (C5B): then the words of a search
  PERFORM public.listing_search_refresh(p_listing_id);
  RETURN v_n;
END $function$;

CREATE FUNCTION public.listing_search_on_edit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  PERFORM public.listing_search_refresh(NEW.id);
  RETURN NULL;
END $fn$;

CREATE FUNCTION public.listing_search_on_translation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  PERFORM public.listing_search_refresh(CASE TG_OP WHEN 'DELETE' THEN OLD.listing_id ELSE NEW.listing_id END);
  RETURN NULL;
END $fn$;

CREATE FUNCTION public.find_search_off(p_only uuid[]) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- the ads, of p_only or all, with no record, a record they do not owe, one under older rules, or one older than their words
  SELECT DISTINCT coalesce(f.listing_id, s.listing_id)
    FROM (SELECT DISTINCT i.listing_id FROM public.feed_index i WHERE p_only IS NULL OR i.listing_id = ANY (p_only)) f
    FULL JOIN (SELECT r.* FROM public.listing_search r WHERE p_only IS NULL OR r.listing_id = ANY (p_only)) s ON s.listing_id = f.listing_id
    LEFT JOIN LATERAL (SELECT max(t.updated_at) AS at FROM public.listing_translations t WHERE t.listing_id = f.listing_id AND t.checked) w ON true
   WHERE f.listing_id IS NULL OR s.listing_id IS NULL OR w.at > s.updated_at
      OR s.fold_version <> (SELECT m.version FROM public.search_fold_map m)
$fn$;

CREATE OR REPLACE FUNCTION public.find_facets_off(p_only uuid[])
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the ads, of p_only or all, whose answer rows differ from the rows they owe; what an ad owes is read once (INC-1915)
  SELECT x.id
    FROM (SELECT f.listing_id AS id FROM public.feed_index f WHERE p_only IS NULL OR f.listing_id = ANY (p_only)
          UNION
          SELECT g.listing_id FROM public.listing_facets g WHERE p_only IS NULL OR g.listing_id = ANY (p_only)) x
   WHERE (SELECT array_agg(jsonb_build_array(e.facet, e.text_value, e.num_value) ORDER BY e.facet, e.text_value, e.num_value)
            FROM public.listing_facets_expected(x.id) e)
         IS DISTINCT FROM
         (SELECT array_agg(jsonb_build_array(g.facet, g.text_value, g.num_value) ORDER BY g.facet, g.text_value, g.num_value)
            FROM public.listing_facets g WHERE g.listing_id = x.id)
$fn$;

CREATE OR REPLACE FUNCTION public.feed_find_repair(p_only uuid[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid;
  v_n  integer := 0;
BEGIN
  FOR v_id IN
    SELECT o.id FROM public.find_facets_off(p_only) AS o(id)
    UNION
    SELECT s.id FROM public.find_search_off(p_only) AS s(id)
    UNION
    SELECT f.listing_id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE (p_only IS NULL OR f.listing_id = ANY (p_only))
       AND f.cmp_price IS DISTINCT FROM public.find_cmp_price(l.price_mode, l.price_amount, l.price_currency)
  LOOP
    PERFORM public.listing_find_refresh(v_id);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END $function$;

REVOKE ALL ON FUNCTION public.search_vector(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_vector(text,text) TO service_role;
REVOKE ALL ON FUNCTION public.listing_search_expected(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_search_expected(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.listing_search_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_search_refresh(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.search_terms_rebuild(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_terms_rebuild(text[]) TO service_role;
REVOKE ALL ON FUNCTION public.listing_search_on_edit() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_search_on_edit() TO service_role;
REVOKE ALL ON FUNCTION public.listing_search_on_translation() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_search_on_translation() TO service_role;
REVOKE ALL ON FUNCTION public.find_search_off(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_search_off(uuid[]) TO service_role;

REVOKE ALL ON FUNCTION public.listing_find_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_find_refresh(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.find_facets_off(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_facets_off(uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.feed_find_repair(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_find_repair(uuid[]) TO service_role;
CREATE TRIGGER listing_search_on_edit AFTER UPDATE OF title, description, attributes ON public.listings FOR EACH ROW
  WHEN (OLD.title IS DISTINCT FROM NEW.title OR OLD.description IS DISTINCT FROM NEW.description OR OLD.attributes IS DISTINCT FROM NEW.attributes)
  EXECUTE FUNCTION public.listing_search_on_edit();
CREATE TRIGGER listing_search_on_translation AFTER INSERT OR UPDATE OR DELETE ON public.listing_translations FOR EACH ROW
  EXECUTE FUNCTION public.listing_search_on_translation();

-- ------------------------------------------------------------ 3. the old column's writer goes
DROP TRIGGER listings_search_tsv_refresh ON public.listings;
DROP FUNCTION public.listings_search_tsv_refresh();
DROP INDEX public.listings_search_tsv_idx;

-- ------------------------------------------------------------ 4. the job, then every shown ad's record
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('search-terms', 'sql', 'search_terms_rebuild', 1800);
DO $cron$ BEGIN PERFORM cron.schedule('search-terms', '*/30 * * * *', 'SELECT public.job_run(''search-terms'')'); END $cron$;
SELECT count(public.listing_search_refresh(s.listing_id)) FROM (SELECT DISTINCT f.listing_id FROM public.feed_index f) s;
SELECT public.search_terms_rebuild();

-- >>> BEGIN PROOF cursor-s5-b-file-2
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.search_vector(text,text)', '495afec1103218f7b1bdbcf2537b8959'],
    ['public.listing_search_expected(uuid)', '411dea6176bdf54d5764318a8c133542'],
    ['public.listing_search_refresh(uuid)', '4da7582379429d62f2bdf8d042bf39fc'],
    ['public.search_terms_rebuild(text[])', 'fcf9ce940f969c3cce3498a577b8dd2a'],
    ['public.listing_search_on_edit()', '80bc0a9d22d4d140fff5258a7876b5b1'],
    ['public.listing_search_on_translation()', 'c96280bfa5843bd1a36a168438d8e5d9'],
    ['public.find_search_off(uuid[])', '7a29ad38205df0d55cd7ae65087305ce'],
    ['public.listing_find_refresh(uuid)', 'c50bd5c99357291be259fcfec9a89095'],
    ['public.find_facets_off(uuid[])', '02956f9fc3dad6bfe9c08d5919869db7'],
    ['public.feed_find_repair(uuid[])', '8c3346467da8a3469b613372e0d751e9']];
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
BEGIN
  -- the bodies this file declares, and no browser role may run one that is the service's
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof: % is not the body this file declares', v_cases[i][1];
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_proc p, unnest(ARRAY['anon', 'authenticated']) AS r(role)
              WHERE p.pronamespace = 'public'::regnamespace AND p.proname = ANY (ARRAY['search_vector', 'listing_search_expected', 'listing_search_refresh', 'search_terms_rebuild', 'listing_search_on_edit', 'listing_search_on_translation', 'find_search_off'])
                AND has_function_privilege(r.role, p.oid, 'EXECUTE')) THEN
    RAISE EXCEPTION 'cursor-s5-b file 2 proof: a browser role may run a function of the record';
  END IF;
  SELECT count(*) INTO v_n FROM public.find_search_off(NULL);
  IF v_n <> 0 THEN
    RAISE EXCEPTION 'cursor-s5-b file 2 proof: % shown ads have no record', v_n;
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s5b2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES (v_cur, v_tag, 2, 901);
    INSERT INTO public.countries (code, name_en, is_active, currency_code) VALUES (v_code, v_tag, true, v_cur);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-b file 2 proof: the scratch market has no anchor'; END IF;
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

    -- (a) one record holds the title, its stem, the category's two names, the answer's name and other name, the description
    v_got := concat_ws(',', (SELECT s.tsv @@ quote_literal('zeltronik')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal('lantern')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal('lanterns')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal(public.search_norm('ፋኖሶች'))::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad),
                       (SELECT s.tsv @@ quote_literal('brandovia')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal('brndv')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal('dependable')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal('absentia')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad));
    IF v_got IS DISTINCT FROM 't,t,t,t,t,t,t,f' THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof (a): the record holds %', v_got;
    END IF;
    -- (b) a draft and a screening ad have none; an edit is in the record at once, and the old word is out of it
    UPDATE public.listings SET title = 'Quarbolite lanterns' WHERE id = v_ad;
    v_got := concat_ws(',', (SELECT count(*) FROM public.listing_search s WHERE s.listing_id IN (v_draft, v_screen)), (SELECT s.tsv @@ quote_literal('quarbolite')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad), (SELECT s.tsv @@ quote_literal('zeltronik')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad));
    IF v_got IS DISTINCT FROM '0,t,f' THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof (b): %', v_got;
    END IF;
    -- (c) a checked translation is in the record, an unchecked one is not, a removed one leaves it
    INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description, checked)
    VALUES (v_ad, 'am', repeat('a', 64), 'ኳርቦላይት ፋኖስ', 'ጥሩ', false);
    v_got := (SELECT s.tsv @@ quote_literal(public.search_norm('ኳርቦላይት'))::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad)::text;
    UPDATE public.listing_translations SET checked = true WHERE listing_id = v_ad;
    v_got := v_got || ',' || (SELECT s.tsv @@ quote_literal(public.search_norm('ኳርቦላይት'))::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad)::text;
    DELETE FROM public.listing_translations WHERE listing_id = v_ad;
    v_got := v_got || ',' || (SELECT s.tsv @@ quote_literal(public.search_norm('ኳርቦላይት'))::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad)::text;
    IF v_got IS DISTINCT FROM 'false,true,false' THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof (c): the translation''s word is held %', v_got;
    END IF;
    -- (d) the ad leaves the feed and its record goes; a record lost is named by the check and repaired
    DELETE FROM public.listing_search WHERE listing_id = v_ad;
    v_got := (SELECT count(*) FROM public.find_search_off(ARRAY[v_ad, v_two]))::text;
    v_n := public.feed_find_repair(ARRAY[v_ad, v_two]);
    v_got := v_got || ',' || v_n::text || ',' || (SELECT s.tsv @@ quote_literal('quarbolite')::tsquery FROM public.listing_search s WHERE s.listing_id = v_ad)::text;
    UPDATE public.listings SET status = 'removed' WHERE id = v_ad;
    v_got := v_got || ',' || (SELECT count(*) FROM public.listing_search s WHERE s.listing_id = v_ad);
    IF v_got IS DISTINCT FROM '1,1,true,0' THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof (d): %', v_got;
    END IF;
    -- (e) the word list counts ads, keeps a Latin reading for a syllable word, and drops a word no record holds
    v_n := public.search_terms_rebuild();
    v_got := concat_ws(',', (SELECT t.n FROM public.search_terms t WHERE t.term = 'brndv'), (SELECT t.roman_key = public.search_roman_key('fanos') FROM public.search_terms t WHERE t.term = public.search_norm('ፋኖስ')),
                       (SELECT count(*) FROM public.search_terms t WHERE t.term = 'quarbolite'));
    v_n := public.search_terms_rebuild(ARRAY['Zeltronik', 'quarbolite']);
    v_got := v_got || ',' || v_n::text;
    IF v_got IS DISTINCT FROM '1,t,0,1' THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof (e): the word list answered %', v_got;
    END IF;
    -- (f) a renamed answer queues the category's shown ads through the finder's mark (INC-1911)
    DELETE FROM public.find_refresh_queue WHERE listing_id IN (v_ad, v_two);
    UPDATE public.attributes SET options = jsonb_set(options, '{0,label_en}', '"Renamovia"') WHERE id = v_attr AND name_en LIKE 'e2e-mig-%';
    v_n := public.catalog_find_refresh(true);
    v_got := (SELECT count(*) FROM public.find_refresh_queue q WHERE q.listing_id = v_two)::text;
    v_n := public.find_refresh_run(ARRAY[v_two]);
    v_got := v_got || ',' || v_n::text || ',' || (SELECT s.tsv @@ quote_literal('renamovia')::tsquery FROM public.listing_search s WHERE s.listing_id = v_two)::text;
    IF v_got IS DISTINCT FROM '1,1,true' THEN
      RAISE EXCEPTION 'cursor-s5-b file 2 proof (f): a renamed answer gave %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-s5-b-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-b-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5b2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.listing_search s WHERE s.listing_id IN (v_ad, v_two)) THEN
    RAISE EXCEPTION 'cursor-s5-b file 2 proof: a scratch row survived the rollback';
  END IF;

END
$proof$;
-- <<< END PROOF cursor-s5-b-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261226120100') ON CONFLICT DO NOTHING;
