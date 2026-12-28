-- e2e-areas: feed, posting
-- Stage 5, lane C5W, file 1 of 3: THE EVERYDAY WORDS OF A CATEGORY (brief docs/governance/briefs/cursor-s5-e.md, contract 1).
--   1. category_words: what people call the things and the services of a category ("dentist", "couch"), a row a word: its
--      language, how well it fits (main: the category it means; also: one of the places it may mean) and, when the word has that
--      meaning in one country only, that country. Data: a curator's file or the nightly job; no word is in the code.
--   2. The finder (catalog_find_refresh, redeclared) indexes them as kind `synonym`, for the category and all below it; its
--      version reads them, so a changed word rebuilds the index at its next sweep.
--   3. catalog_find and catalog_search take the market looked at, and a whole word outranks a word that only begins alike
--      ("nurse" and Nursery Furniture); a phrase that is a word of a category outranks its words met one by one ("baby
--      clothes"), a whole word of a category's own name outranks an answer of another category, and a word of the country
--      looked at outranks every country's ("bike" in Kenya). A row of catalog_search says whether an ad stands in its category
--      (`live`), so a buyer is not led to an empty one. Both are dropped and created anew: a new argument, with a default.
--      A word and its plural are one word to the finder, as they are to a search (ላፕቶፕ finds ላፕቶፖች). A name an approved one
--      replaced finds nothing (INC-2014: the old name_am of Jewelry & Watches still said "spare parts" to the finder).
--      The finder's counter takes a limit up to 10,000: it refused every one past 120 (INC-2016).
--   4. A changed letter rule reads the words again (search_rules_changed, redeclared).
-- Chained after the mark 20261228120100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.catalog_find_version()', 'b78ad56eaf312854cc3d720374d162a5'],
    ['public.catalog_find(text,text,integer)', '48b901be02bdc9e42eb799cb06dbd16b'],
    ['public.catalog_find_refresh(boolean)', 'd9a9a65aa660a7a8b9725d188223147c'],
    ['public.catalog_search(text,text,integer,text,integer)', '29efa5878f81693b6741ea834072ebb9'],
    ['public.search_rules_changed()', 'a4a383363e54eba3538d1c8a3930c797'],
    ['public.consume_catalog_find_rate(text,integer)', '02b0d5b9c2c3871c025d3a3c93340295']];
  i       integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261228120100') THEN
    RAISE EXCEPTION 'cursor-s5-e file 1: the mark 20261228120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229120000') THEN
    RAISE EXCEPTION 'cursor-s5-e file 1: this file is already applied (mark 20261229120000)';
  END IF;
  IF to_regclass('public.category_words') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-e file 1: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-e file 1: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the words, born closed
CREATE TABLE public.category_words (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  lang        text NOT NULL REFERENCES public.languages(code),
  word        text NOT NULL CHECK (char_length(word) BETWEEN 2 AND 40 AND word = btrim(word)),
  word_norm   text NOT NULL CHECK (word_norm <> ''),
  word_key    text NOT NULL,
  fit         text NOT NULL CHECK (fit IN ('main', 'also')),
  market      character(2) REFERENCES public.countries(code) ON DELETE CASCADE,
  source      text NOT NULL CHECK (source IN ('curator', 'ai')),
  note        text CHECK (char_length(note) <= 200),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT category_words_one_row UNIQUE NULLS NOT DISTINCT (category_id, lang, word_norm, market)
);
CREATE INDEX category_words_key_idx ON public.category_words (word_key) WHERE fit = 'main';
CREATE INDEX category_words_order_idx ON public.category_words (word_norm, id);
CREATE INDEX category_words_lang_idx ON public.category_words (lang);
CREATE INDEX category_words_market_idx ON public.category_words (market);
COMMENT ON TABLE public.category_words IS 'Stage 5 (C5W): the everyday words of a category, by language and, where a word belongs to one country, by market. Read by the finder and the search.';
REVOKE ALL ON public.category_words FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.category_words TO service_role;
ALTER TABLE public.category_words ENABLE ROW LEVEL SECURITY;
CREATE POLICY category_words_no_select ON public.category_words FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY category_words_no_insert ON public.category_words FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY category_words_no_update ON public.category_words FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY category_words_no_delete ON public.category_words FOR DELETE TO anon, authenticated USING (false);
ALTER TABLE public.catalog_find_index ADD COLUMN market character(2);
-- a term by its light stems, so a word finds its plural and the other way round
ALTER TABLE public.catalog_find_terms ADD COLUMN term_key text NOT NULL DEFAULT '';
CREATE INDEX catalog_find_terms_key_trgm ON public.catalog_find_terms USING gin (term_key public.gin_trgm_ops);

CREATE FUNCTION public.search_key(p text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  -- a word or a phrase as its light stems: what a typed word and a stored one are compared by
  -- (a letter alone is no word there: "t-shirt" is read as "shirt")
  SELECT coalesce(string_agg(public.search_stem(x.t), ' ' ORDER BY x.n) FILTER (WHERE char_length(x.t) > 1 OR x.t ~ '^\d$'), '')
    FROM regexp_split_to_table(public.search_norm(p), ' ') WITH ORDINALITY x(t, n)
$fn$;

CREATE FUNCTION public.category_words_read() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  NEW.word_norm := public.search_norm(NEW.word);
  NEW.word_key := public.search_key(NEW.word);
  RETURN NEW;
END $fn$;

CREATE TRIGGER category_words_read BEFORE INSERT OR UPDATE OF word ON public.category_words FOR EACH ROW EXECUTE FUNCTION public.category_words_read();
CREATE TRIGGER category_words_updated_at BEFORE UPDATE ON public.category_words FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. the finder reads them
CREATE OR REPLACE FUNCTION public.search_rules_changed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- the folds as one pair of strings, and a new version: the catalogue's finder sees another version at its next sweep, is
  -- rebuilt, and queues every ad whose category's words changed with it
  INSERT INTO public.search_fold_map AS m (id, from_chars, to_chars, version)
  SELECT true, coalesce(string_agg(f.from_char, '' ORDER BY f.from_char COLLATE "C"), ''), coalesce(string_agg(f.to_char, '' ORDER BY f.from_char COLLATE "C"), ''), 1
    FROM public.search_folds f
  ON CONFLICT (id) DO UPDATE SET from_chars = excluded.from_chars, to_chars = excluded.to_chars, version = m.version + 1;
  -- the other names are kept as the normaliser reads them, so they follow it; a pair that now reads as an older one goes
  DELETE FROM public.search_aliases a USING public.search_aliases b
   WHERE a.id <> b.id AND (a.created_at, a.id) > (b.created_at, b.id)
     AND public.search_norm(a.term) = public.search_norm(b.term) AND public.search_norm(a.alias) = public.search_norm(b.alias);
  UPDATE public.search_aliases a SET term_norm = public.search_norm(a.term), alias_norm = public.search_norm(a.alias)
   WHERE (a.term_norm, a.alias_norm) IS DISTINCT FROM (public.search_norm(a.term), public.search_norm(a.alias));
  -- Stage 5 (C5W): so do the categories' everyday words; two that now read alike in one place are one
  DELETE FROM public.category_words a USING public.category_words b
   WHERE a.id <> b.id AND a.category_id = b.category_id AND a.lang = b.lang AND a.market IS NOT DISTINCT FROM b.market
     AND (a.created_at, a.id) > (b.created_at, b.id) AND public.search_norm(a.word) = public.search_norm(b.word);
  UPDATE public.category_words w SET word_norm = public.search_norm(w.word), word_key = public.search_key(w.word)
   WHERE (w.word_norm, w.word_key) IS DISTINCT FROM (public.search_norm(w.word), public.search_key(w.word));
  RETURN NULL;
END $function$;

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
 || '|' || (SELECT m.version::text FROM public.search_fold_map m)
 -- Stage 5 (C5W): the categories' everyday words
 || '|' || coalesce((SELECT to_char(max(w.updated_at), 'YYYYMMDDHH24MISS.US') || '.' || count(*)::text FROM public.category_words w), '-'));
$function$;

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
   UNION ALL SELECT c.id,'am',c.name_am FROM public.categories c WHERE coalesce(c.name_am,'')<>'' AND NOT EXISTS (SELECT 1 FROM public.entity_translations t
    WHERE t.entity_type='category' AND t.entity_id=c.id AND t.field='name' AND t.lang_code='am' AND t.status='approved' AND coalesce(t.value,'')<>'')
   UNION ALL SELECT entity_id,lang_code,value FROM public.entity_translations WHERE entity_type='category' AND field='name' AND status='approved' AND coalesce(value,'')<>''),
 links AS (SELECT l.id leaf_id,e.attribute_id,e.link_id FROM leaf l CROSS JOIN LATERAL public.effective_category_links(l.id) e),
 attr AS (SELECT a.*,(a.depends_on IS NOT NULL OR EXISTS (SELECT 1 FROM public.attributes b WHERE b.depends_on=a.id)
   OR EXISTS (SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.options)='array' THEN a.options ELSE '[]'::jsonb END) o WHERE o.value ? 'facts' OR o.value ? 'allowed')) is_fold FROM public.attributes a),
 alabel AS (SELECT id attribute_id,'en' lang,name_en term FROM public.attributes
   UNION ALL SELECT b.id,'am',b.name_am FROM public.attributes b WHERE coalesce(b.name_am,'')<>'' AND NOT EXISTS (SELECT 1 FROM public.entity_translations t
    WHERE t.entity_type='attribute' AND t.entity_id=b.id AND t.field='label' AND t.lang_code='am' AND t.status='approved' AND coalesce(t.value,'')<>'')
   UNION ALL SELECT entity_id,lang_code,value FROM public.entity_translations WHERE entity_type='attribute' AND field='label' AND status='approved' AND coalesce(value,'')<>''),
 opt AS (SELECT lk.leaf_id,a.attr_key,a.is_fold,o.value rec FROM links lk JOIN attr a ON a.id=lk.attribute_id JOIN public.category_attribute_links cl ON cl.id=lk.link_id
   CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.options)='array' THEN a.options ELSE '[]'::jsonb END) o
   WHERE coalesce((o.value->>'active')::boolean,true) AND coalesce(o.value->>'value','')<>'' AND (cl.allowed_options IS NULL OR (o.value->>'value')=ANY(cl.allowed_options))),
 oterm AS (SELECT leaf_id,attr_key,is_fold,rec->>'value' val,'en' lang,rec->>'label_en' term FROM opt
   UNION ALL SELECT leaf_id,attr_key,is_fold,rec->>'value','am',rec->>'label_am' FROM opt
   UNION ALL SELECT leaf_id,attr_key,is_fold,rec->>'value',CASE WHEN al ~ '[ሀ-፿]' THEN public.language_code('pair') ELSE public.language_code('base') END,al FROM opt
    CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN jsonb_typeof(rec->'aliases')='array' THEN rec->'aliases' ELSE '[]'::jsonb END) al),
 allrows AS (
  SELECT n.term,n.lang,'category'::text kind,a.leaf_id category_id,NULL::text attribute_key,NULL::text option_value,CASE WHEN a.depth=0 THEN 400 ELSE greatest(200-a.depth*10,100) END weight,NULL::character(2) market FROM anc a JOIN cname n ON n.cat_id=a.cat_id
  UNION ALL SELECT l.term,l.lang,'attribute_label',lk.leaf_id,a.attr_key,NULL,150,NULL FROM links lk JOIN attr a ON a.id=lk.attribute_id JOIN alabel l ON l.attribute_id=a.id
  UNION ALL SELECT a.unit,'en','attribute_label',lk.leaf_id,a.attr_key,NULL,120,NULL FROM links lk JOIN attr a ON a.id=lk.attribute_id WHERE a.attr_type='number' AND coalesce(a.unit,'')<>''
  UNION ALL SELECT t.term,t.lang,'option',t.leaf_id,t.attr_key,t.val,CASE WHEN t.is_fold THEN 300 ELSE 200 END,NULL FROM oterm t WHERE coalesce(t.term,'')<>''
  -- Stage 5 (C5W): the everyday words of a category and of the categories above it
  UNION ALL SELECT w.word,w.lang,'synonym',a.leaf_id,NULL,NULL,CASE WHEN w.fit<>'main' THEN 120 WHEN a.depth=0 THEN 410 ELSE greatest(190-a.depth*10,100) END,w.market
   FROM anc a JOIN public.category_words w ON w.category_id=a.cat_id)
 INSERT INTO public.catalog_find_index(term,term_norm,lang,kind,category_id,attribute_key,option_value,weight,catalog_version,market)
 SELECT DISTINCT ON (r.category_id,public.catalog_find_norm(r.term),r.lang,r.kind,r.attribute_key,r.option_value,r.market)
 r.term,public.catalog_find_norm(r.term),r.lang,r.kind,r.category_id,r.attribute_key,r.option_value,r.weight,v_version,r.market FROM allrows r
 WHERE r.lang IN (SELECT code FROM pub) AND public.catalog_find_norm(r.term)<>''
 ORDER BY r.category_id,public.catalog_find_norm(r.term),r.lang,r.kind,r.attribute_key,r.option_value,r.market,r.weight DESC
 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS v_rows=ROW_COUNT;
 DELETE FROM public.catalog_find_terms WHERE term_norm IS NOT NULL;
 INSERT INTO public.catalog_find_terms(term_norm,term_key) SELECT t.term_norm,public.search_key(t.term_norm) FROM (SELECT DISTINCT term_norm FROM public.catalog_find_index) t ON CONFLICT DO NOTHING;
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

DROP FUNCTION public.catalog_search(text, text, integer, text, integer);
DROP FUNCTION public.catalog_find(text, text, integer);
CREATE OR REPLACE FUNCTION public.consume_catalog_find_rate(p_key text, p_limit integer DEFAULT 120)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF p_key IS NULL OR p_key !~ '^[a-f0-9]{64}$' OR p_limit < 1 OR p_limit > 10000 THEN
    RAISE EXCEPTION 'badRateInput' USING ERRCODE = '22023';
  END IF;
  RETURN public.consume_rate_limit('catalog_find', p_key, p_limit, interval '1 hour');
END
$function$;

CREATE OR REPLACE FUNCTION public.catalog_find(q text, lang text, lim integer DEFAULT 8, p_market text DEFAULT NULL::text)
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
 lex AS (SELECT tr.t,x.term_norm,CASE WHEN x.term_norm=tr.t THEN 3.0 WHEN ' '||x.term_norm||' ' LIKE '% '||tr.t||' %' THEN 2.5 WHEN x.term_norm LIKE tr.t||'%' OR x.term_norm LIKE '% '||tr.t||'%' THEN 2.0 ELSE similarity(x.term_norm,tr.t)::numeric END m
  FROM terms tr JOIN public.catalog_find_terms x ON char_length(tr.t)>=3 AND (x.term_norm % tr.t OR x.term_norm LIKE '%'||tr.t||'%')
  UNION ALL SELECT tr.t,x.term_norm,3.2 FROM terms tr JOIN public.catalog_find_terms x ON x.term_norm=public.catalog_find_norm(v_q) AND strpos(x.term_norm,' ')>0 AND char_length(tr.t)>=2 AND ' '||x.term_norm||' ' LIKE '% '||tr.t||' %'
  UNION ALL SELECT tr.t,x.term_norm,CASE WHEN x.term_norm=tr.t THEN 3.0 ELSE 2.0 END::numeric FROM terms tr JOIN public.catalog_find_terms x ON char_length(tr.t)=2 AND x.term_norm LIKE tr.t||'%'),
 lexs AS (SELECT l.t,l.term_norm,max(l.m) m FROM (SELECT * FROM lex UNION ALL
  SELECT tr.t,x.term_norm,CASE WHEN x.term_key=public.search_stem(tr.t) THEN 2.98 ELSE 2.4 END FROM terms tr JOIN public.catalog_find_terms x
    ON char_length(tr.t)>=3 AND x.term_key LIKE '%'||public.search_stem(tr.t)||'%' AND ' '||x.term_key||' ' LIKE '% '||public.search_stem(tr.t)||' %') l GROUP BY 1,2),
 hits AS (SELECT l.t,i.category_id,i.attribute_key,i.option_value,((CASE WHEN i.kind='category' AND l.m>=2.4 THEN greatest(l.m,2.98) ELSE l.m END)*1000+CASE WHEN i.lang=v_lang THEN 150 ELSE 0 END+i.weight/4.0+CASE WHEN i.market IS NULL THEN 0 ELSE 100 END)::numeric pts FROM lexs l JOIN public.catalog_find_index i ON i.term_norm=l.term_norm
  -- INC-1649: a likeness alone needs the search's own least likeness; a word inside a longer one keeps the old bar
  WHERE (l.m>=(SELECT sure.v FROM sure) OR (l.m>=0.3 AND l.term_norm LIKE '%'||l.t||'%'))
   -- Stage 5 (C5W): a word of one market is met by a visitor who looks there
   AND (i.market IS NULL OR i.market=catalog_find.p_market)),
 best AS (SELECT DISTINCT ON (h.category_id,h.t) h.category_id,h.t,h.pts,h.attribute_key,h.option_value FROM hits h ORDER BY h.category_id,h.t,h.pts DESC,h.attribute_key NULLS FIRST),
 leafs AS (SELECT b.category_id,count(*) n,sum(b.pts) s,coalesce(jsonb_agg(DISTINCT jsonb_build_object('key',b.attribute_key,'value',b.option_value)) FILTER (WHERE b.option_value IS NOT NULL),'[]'::jsonb) pairs FROM best b GROUP BY b.category_id),
 top AS (SELECT l.* FROM leafs l ORDER BY l.n DESC,l.s DESC LIMIT 16),
 ranked AS (SELECT l.*,coalesce(x.lc,0) lc FROM top l LEFT JOIN LATERAL (SELECT count(*) lc FROM public.listings x WHERE x.category_id=l.category_id AND x.status='active') x ON true)
 SELECT r.category_id,c.slug,public.catalog_find_path(r.category_id,v_lang),c.icon,r.pairs,round(r.s,1) FROM ranked r JOIN public.categories c ON c.id=r.category_id ORDER BY r.n DESC,r.s DESC,r.lc DESC,c.slug LIMIT v_lim;
END $function$;

CREATE OR REPLACE FUNCTION public.catalog_search(q text, lang text, lim integer, p_rate_key text, p_rate_limit integer DEFAULT 120, p_market text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_rate jsonb; v_rows jsonb;
BEGIN
  v_rate := public.consume_catalog_find_rate(p_rate_key, p_rate_limit);
  IF coalesce((v_rate->>'allowed')::boolean, false) IS NOT TRUE THEN
    RETURN jsonb_build_object('allowed', false, 'rate', v_rate);
  END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(f) || jsonb_build_object('live', EXISTS (SELECT 1 FROM public.listings x WHERE x.category_id = f.leaf_id AND x.status = 'active'))), '[]'::jsonb) INTO v_rows
    FROM public.catalog_find(q, lang, lim, p_market) f;
  RETURN jsonb_build_object('allowed', true, 'rate', v_rate,
                            'version', public.catalog_find_version(), 'rows', v_rows);
END $function$;

REVOKE ALL ON FUNCTION public.search_key(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_key(text) TO service_role;
REVOKE ALL ON FUNCTION public.category_words_read() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_words_read() TO service_role;
REVOKE ALL ON FUNCTION public.search_rules_changed() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_rules_changed() TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find_version() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find_version() TO service_role;
REVOKE ALL ON FUNCTION public.consume_catalog_find_rate(text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_catalog_find_rate(text,integer) TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find_refresh(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find_refresh(boolean) TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find(text,text,integer,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find(text,text,integer,text) TO service_role;
REVOKE ALL ON FUNCTION public.catalog_search(text,text,integer,text,integer,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_search(text,text,integer,text,integer,text) TO service_role;
SELECT public.catalog_find_refresh(true);

-- >>> BEGIN PROOF cursor-s5-e-file-1
-- (a) the bodies and the grants; (b) three scratch leaves and their words: a word finds its category in one step, a word that
-- begins alike comes after it, a phrase is met whole, a word of one market answers there alone, `also` comes after `main`;
-- (c) a changed word changes the finder's version; (d) an approved name replaces the old column's; (e) the order of a country's own word and of a category's name;
-- (f) the counted door answers at the typing dial and says no ad stands in a scratch category
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.search_key(text)', '5f9209d96a377d9edd913400c49261e7'],
    ['public.category_words_read()', 'c2e38369a0bea00266b79ec215b704dd'],
    ['public.search_rules_changed()', 'b0671072359a951645222bcdcef1ee07'],
    ['public.catalog_find_version()', '683799806970c97df30b1b03cc4f9938'],
    ['public.catalog_find_refresh(boolean)', '89f6dacd379ecb6ed60231abcee9d8f8'],
    ['public.consume_catalog_find_rate(text,integer)', '4ae39be1ce83ab3ae750edb56b8168b8'],
    ['public.catalog_find(text,text,integer,text)', '47f7f5441d5e972181e4d904937147ba'],
    ['public.catalog_search(text,text,integer,text,integer,text)', 'f8d19d7dcb572bd9a5bb05b2d13f0386']];
  i       integer;
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_w     text;
  v_code  character(2) := 'XZ';
  v_a     uuid;
  v_b     uuid;
  v_c     uuid;
  v_ver   text;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  -- (a)
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-e file 1 proof (a): the body or the grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;
  IF has_table_privilege('anon', 'public.category_words', 'SELECT') OR has_table_privilege('authenticated', 'public.category_words', 'SELECT')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.category_words'::regclass) THEN
    RAISE EXCEPTION 'cursor-s5-e file 1 proof (a): the words are open to a browser';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5w1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_w := 'q' || translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-s5-e file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_w || 'ry chairs', v_tag || '-a', true, true, 9999) RETURNING id INTO v_a;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' care', v_tag || '-b', true, true, 9999) RETURNING id INTO v_b;
    INSERT INTO public.categories (name_en, name_am, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' other', v_tag || ' gone', v_tag || '-c', true, true, 9999) RETURNING id INTO v_c;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_a, 9999), (NULL, v_b, 9999), (NULL, v_c, 9999);
    PERFORM public.catalog_find_refresh(true);
    v_ver := public.catalog_find_version();
    v_got := (SELECT string_agg(right(f.slug, 1), '') FROM public.catalog_find(v_w, 'en', 8) f WHERE f.slug LIKE v_tag || '-%') || ';';
    INSERT INTO public.category_words (category_id, lang, word, fit, market, source) VALUES
      (v_b, 'en', upper(v_w), 'main', NULL, 'curator'), (v_c, 'en', v_w, 'also', NULL, 'curator'),
      (v_c, 'en', v_w || 'x mendings', 'main', NULL, 'curator'), (v_b, 'en', v_w || 'z', 'main', v_code, 'ai'),
      (v_a, 'en', v_w || 'z', 'main', NULL, 'curator'), (v_c, 'en', v_w || 'ry', 'also', NULL, 'curator');
    INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status) VALUES ('category', v_c, 'name', 'am', v_tag || ' shown', 'approved')
    ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE SET value = excluded.value, status = excluded.status;
    -- (c)
    v_got := v_got || (public.catalog_find_version() <> v_ver)::text || ';';
    PERFORM public.catalog_find_refresh(true);
    -- (b)
    v_got := v_got || (SELECT string_agg(right(f.slug, 1), '' ORDER BY f.n) FROM (SELECT x.slug, row_number() OVER () AS n FROM public.catalog_find(v_w, 'en', 8) x) f WHERE f.slug LIKE v_tag || '-%') || ';';
    v_got := v_got || (SELECT x.slug = v_tag || '-c' FROM public.catalog_find(v_w || 'x mending', 'en', 1) x)::text || ';';
    v_got := v_got || (SELECT count(*) FROM public.catalog_find_index x WHERE x.kind = 'synonym' AND x.market = v_code AND x.category_id = v_b)::text || ',';
    v_got := v_got || (SELECT coalesce(bool_or(x.score >= 3000), false) FROM public.catalog_find(v_w || 'z', 'en', 8) x WHERE x.slug = v_tag || '-b')::text || ',';
    v_got := v_got || (SELECT bool_or(x.score >= 3000) FROM public.catalog_find(v_w || 'z', 'en', 8, v_code) x WHERE x.slug = v_tag || '-b')::text || ';';
    -- (e) the country's own word first there, and a category's own name before another's word
    v_got := v_got || (SELECT string_agg(right(x.slug, 1), '') FROM (SELECT f.slug FROM public.catalog_find(v_w || 'z', 'en', 1) f UNION ALL SELECT f.slug FROM public.catalog_find(v_w || 'z', 'en', 1, v_code) f
      UNION ALL SELECT f.slug FROM public.catalog_find(v_w || 'ry', 'en', 1) f) x) || ';';
    -- (f) through the counted door, at the dial of what is read while a person types: no ad stands in these three
    v_got := v_got || (SELECT (d.a ->> 'allowed') || count(*) FILTER (WHERE r.value ->> 'slug' LIKE v_tag || '-%') || bool_or((r.value ->> 'live')::boolean) FILTER (WHERE r.value ->> 'slug' LIKE v_tag || '-%')
      FROM (SELECT public.catalog_search(v_w, 'en', 8, v_hex || v_hex, 1200) AS a) d, jsonb_array_elements(d.a -> 'rows') r GROUP BY d.a ->> 'allowed') || ';';
    -- (d)
    v_got := v_got || (SELECT string_agg(right(x.term, 5), ',') FROM public.catalog_find_index x WHERE x.category_id = v_c AND x.lang = 'am' AND x.kind = 'category');
    IF v_got IS DISTINCT FROM 'a;true;bca;true;1,false,true;aba;true3false;shown' THEN
      RAISE EXCEPTION 'cursor-s5-e file 1 proof (b): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-e-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-e-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5w1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.category_words) THEN
    RAISE EXCEPTION 'cursor-s5-e file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-e-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261229120000') ON CONFLICT DO NOTHING;
