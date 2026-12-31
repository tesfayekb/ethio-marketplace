-- e2e-areas: feed
-- Stage 5, lane R5D, file 2 (docs/governance/briefs/cursor-s5-g.md; DEC-880; INC-1787): STAFF CAN READ WHO REACHED A LIMIT, AND THE
-- CATEGORY FINDER'S REBUILD NO LONGER FAILS WHEN A CATEGORY IS REMOVED UNDER IT.
--   1. limits_reached_read (new, service role only): for each limit counted in rate_limits, how many keys were counted in the
--      last hours, how many reached the limit, how many went over it, and the highest count. A limit is given by the server
--      (the registry's dials, with the deploy's numbers) or read from rate_dials (the doors' dials); only limits whose window
--      is a day or shorter are read. No key leaves the function.
--   2. rate_limits_window_start_idx: the reader and the daily prune read rate_limits by the start of the window.
--   3. catalog_find_refresh (redeclared, one clause added): the statement that writes a mark for each category takes the
--      key-share lock the mark's own foreign key would take, as it reads the category. A category removed by another session
--      while the rebuild runs is then left out, where before the whole rebuild failed on the mark's foreign key (INC-1787,
--      reproduced with two sessions on a local copy; a proof in one session cannot show it, so the body is pinned by its md5).
-- Chained after the mark 20261230200000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230200000') THEN
    RAISE EXCEPTION 'cursor-s5-g file 2: the mark 20261230200000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230200100') THEN
    RAISE EXCEPTION 'cursor-s5-g file 2: this file is already applied (mark 20261230200100)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.catalog_find_refresh(boolean)'))
     IS DISTINCT FROM '89f6dacd379ecb6ed60231abcee9d8f8' THEN
    RAISE EXCEPTION 'cursor-s5-g file 2: the live catalog_find_refresh is not the body this file redeclares';
  END IF;
  IF to_regprocedure('public.limits_reached_read(jsonb,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-g file 2: limits_reached_read already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the reader of limits reached
CREATE INDEX IF NOT EXISTS rate_limits_window_start_idx ON public.rate_limits (window_start);

CREATE FUNCTION public.limits_reached_read(p_limits jsonb, p_hours integer DEFAULT 24)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_longest constant integer := 86400;
  v_since   timestamptz;
  v_out     jsonb;
BEGIN
  IF p_limits IS NULL OR jsonb_typeof(p_limits) <> 'object' OR p_hours IS NULL OR p_hours < 1 OR p_hours > 744 THEN
    RAISE EXCEPTION 'badValue';
  END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_each(p_limits) e
     WHERE jsonb_typeof(e.value) <> 'object'
        OR jsonb_typeof(e.value -> 'limit') IS DISTINCT FROM 'number' OR jsonb_typeof(e.value -> 'window') IS DISTINCT FROM 'number'
        OR (e.value ->> 'limit') !~ '^[1-9][0-9]{0,8}$' OR (e.value ->> 'window') !~ '^[1-9][0-9]{0,8}$') THEN
    RAISE EXCEPTION 'badValue';
  END IF;
  v_since := now() - make_interval(hours => p_hours);
  WITH lim AS (
    SELECT e.key AS action, (e.value ->> 'limit')::integer AS max_count, (e.value ->> 'window')::integer AS window_seconds
      FROM jsonb_each(p_limits) e
    UNION ALL
    SELECT d.action, d.max_count, d.window_seconds FROM public.rate_dials d WHERE NOT p_limits ? d.action
  ),
  seen AS (
    -- a key's highest count in a window that was open inside the hours asked for
    SELECT l.action, l.max_count, l.window_seconds, r.key, max(r.count) AS top
      FROM public.rate_limits r
      JOIN lim l ON l.action = r.action AND l.window_seconds <= c_longest
     WHERE r.window_start > v_since - make_interval(secs => c_longest)
       AND r.window_start + make_interval(secs => l.window_seconds) > v_since
     GROUP BY l.action, l.max_count, l.window_seconds, r.key
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'action', t.action, 'limit', t.max_count, 'window', t.window_seconds,
           'keys', t.keys, 'reached', t.reached, 'over', t.over, 'busiest', t.busiest)
           ORDER BY t.reached DESC, t.action), '[]'::jsonb)
    INTO v_out
    FROM (SELECT s.action, s.max_count, s.window_seconds, count(*)::integer AS keys,
                 (count(*) FILTER (WHERE s.top >= s.max_count))::integer AS reached,
                 (count(*) FILTER (WHERE s.top > s.max_count))::integer AS over,
                 max(s.top) AS busiest
            FROM seen s
           GROUP BY s.action, s.max_count, s.window_seconds) t;
  RETURN v_out;
END
$fn$;
COMMENT ON FUNCTION public.limits_reached_read(jsonb, integer) IS 'Stage 5 (lane R5D, DEC-880): for each limit counted in rate_limits whose window is a day or shorter, the keys counted in the last p_hours, how many reached the limit, how many went over it, and the highest count. p_limits is the server''s registry ({action: {limit, window}}); a door''s dial not named there is read from rate_dials. Service role only; no key is answered.';
REVOKE ALL ON FUNCTION public.limits_reached_read(jsonb, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.limits_reached_read(jsonb, integer) TO service_role;

-- ------------------------------------------------------------ 2. the rebuild locks the categories it writes marks for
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
   WHERE c.allow_listings FOR KEY SHARE OF c),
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
REVOKE ALL ON FUNCTION public.catalog_find_refresh(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_find_refresh(boolean) TO service_role;

-- >>> BEGIN PROOF cursor-s5-g-file-2
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_act   text;
  v_dial  text;
  v_week  text;
  v_now   timestamptz := date_trunc('hour', now());
  v_cat   uuid;
  v_ans   jsonb;
  v_got   text;
  v_n     integer;
  v_state text;
  v_msg   text;
BEGIN
  -- (a) the catalogue's facts
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.catalog_find_refresh(boolean)')) IS DISTINCT FROM '9508d43fe5fba612e54e6ad262a3123c' THEN
    RAISE EXCEPTION 'cursor-s5-g file 2 proof (a): the rebuild is not the body this file declares';
  END IF;
  IF (SELECT concat_ws(',', p.provolatile::text, p.prosecdef::text, p.prorettype::regtype::text) FROM pg_proc p WHERE p.oid = to_regprocedure('public.limits_reached_read(jsonb,integer)')) IS DISTINCT FROM 's,true,jsonb'
     OR has_function_privilege('anon', 'public.limits_reached_read(jsonb,integer)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.limits_reached_read(jsonb,integer)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.limits_reached_read(jsonb,integer)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.catalog_find_refresh(boolean)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.catalog_find_refresh(boolean)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.catalog_find_refresh(boolean)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s5-g file 2 proof (a): the reader''s shape or a grant differs';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_index x JOIN pg_class c ON c.oid = x.indexrelid
                  WHERE x.indrelid = 'public.rate_limits'::regclass AND c.relname = 'rate_limits_window_start_idx' AND x.indisvalid) THEN
    RAISE EXCEPTION 'cursor-s5-g file 2 proof (a): the index is missing';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5h1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_act := v_tag || ':a';
    v_dial := replace(v_tag, '-', '_') || '_d';
    v_week := v_tag || ':w';
    -- (b) the reader: three keys this hour (5, 3 and 2 of a limit of 3), one of them also two hours ago, and two older keys
    --     (30 hours and three days ago) whose hour closed before the day asked for
    INSERT INTO public.rate_limits (key, action, window_start, count) VALUES
      (v_tag || '-k1', v_act, v_now, 5), (v_tag || '-k2', v_act, v_now, 3), (v_tag || '-k3', v_act, v_now, 2),
      (v_tag || '-k1', v_act, v_now - interval '2 hours', 1), (v_tag || '-k4', v_act, v_now - interval '3 days', 9),
      (v_tag || '-k6', v_act, v_now - interval '30 hours', 7),
      (v_tag || '-k1', v_week, v_now, 50);
    INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES (v_dial, 2, 3600);
    INSERT INTO public.rate_limits (key, action, window_start, count) VALUES (v_tag || '-k5', v_dial, v_now, 2);
    v_ans := public.limits_reached_read(jsonb_build_object(v_act, jsonb_build_object('limit', 3, 'window', 3600), v_week, jsonb_build_object('limit', 1, 'window', 604800)), 24);
    v_got := concat_ws(';',
      (SELECT e.value::text FROM jsonb_array_elements(v_ans) e WHERE e.value ->> 'action' = v_act),
      (SELECT e.value::text FROM jsonb_array_elements(v_ans) e WHERE e.value ->> 'action' = v_dial),
      (SELECT count(*)::text FROM jsonb_array_elements(v_ans) e WHERE e.value ->> 'action' = v_week));
    IF v_got IS DISTINCT FROM concat_ws(';',
         jsonb_build_object('action', v_act, 'limit', 3, 'window', 3600, 'keys', 3, 'reached', 2, 'over', 1, 'busiest', 5)::text,
         jsonb_build_object('action', v_dial, 'limit', 2, 'window', 3600, 'keys', 1, 'reached', 1, 'over', 0, 'busiest', 2)::text,
         '0') THEN
      RAISE EXCEPTION 'cursor-s5-g file 2 proof (b): a day answered %', v_got;
    END IF;
    -- four days: the two older keys are counted too
    v_ans := public.limits_reached_read(jsonb_build_object(v_act, jsonb_build_object('limit', 3, 'window', 3600)), 96);
    v_got := (SELECT concat_ws(',', e.value ->> 'keys', e.value ->> 'reached', e.value ->> 'over', e.value ->> 'busiest') FROM jsonb_array_elements(v_ans) e WHERE e.value ->> 'action' = v_act);
    IF v_got IS DISTINCT FROM '5,4,3,9' THEN
      RAISE EXCEPTION 'cursor-s5-g file 2 proof (b): four days answered %', v_got;
    END IF;
    -- no key is answered
    IF position(v_tag || '-k' in v_ans::text) > 0 THEN
      RAISE EXCEPTION 'cursor-s5-g file 2 proof (b): a key left the reader';
    END IF;
    -- what is refused
    v_n := 0;
    BEGIN PERFORM public.limits_reached_read('[]'::jsonb, 24); EXCEPTION WHEN raise_exception THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT; IF v_msg = 'badValue' THEN v_n := v_n + 1; END IF; END;
    BEGIN PERFORM public.limits_reached_read('{}'::jsonb, 0); EXCEPTION WHEN raise_exception THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT; IF v_msg = 'badValue' THEN v_n := v_n + 1; END IF; END;
    BEGIN PERFORM public.limits_reached_read('{}'::jsonb, 745); EXCEPTION WHEN raise_exception THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT; IF v_msg = 'badValue' THEN v_n := v_n + 1; END IF; END;
    BEGIN PERFORM public.limits_reached_read(jsonb_build_object(v_act, jsonb_build_object('limit', 0, 'window', 3600)), 24); EXCEPTION WHEN raise_exception THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT; IF v_msg = 'badValue' THEN v_n := v_n + 1; END IF; END;
    BEGIN PERFORM public.limits_reached_read(jsonb_build_object(v_act, 3), 24); EXCEPTION WHEN raise_exception THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT; IF v_msg = 'badValue' THEN v_n := v_n + 1; END IF; END;
    IF v_n <> 5 THEN
      RAISE EXCEPTION 'cursor-s5-g file 2 proof (b): % of 5 bad askings were refused as badValue', v_n;
    END IF;

    -- (c) the rebuild as redeclared: a scratch category gets its mark; removed, its mark goes with it, and the rebuild runs again
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' wares', v_tag || '-a', true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    v_n := public.catalog_find_refresh(true);
    IF v_n < 1 OR NOT EXISTS (SELECT 1 FROM public.catalog_find_marks k WHERE k.category_id = v_cat) THEN
      RAISE EXCEPTION 'cursor-s5-g file 2 proof (c): the rebuild answered % and left no mark for the scratch category', v_n;
    END IF;
    DELETE FROM public.category_tree_pointers WHERE child_id = v_cat;
    DELETE FROM public.categories WHERE id = v_cat AND slug LIKE 'e2e-mig-s5h1-%';
    v_n := public.catalog_find_refresh(true);
    IF v_n < 0 OR EXISTS (SELECT 1 FROM public.catalog_find_marks k WHERE k.category_id = v_cat) THEN
      RAISE EXCEPTION 'cursor-s5-g file 2 proof (c): after the category went the rebuild answered %, or its mark stayed', v_n;
    END IF;
    RAISE EXCEPTION 'cursor-s5-g-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-g-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.rate_limits r WHERE r.key LIKE 'e2e-mig-s5h1-%') OR EXISTS (SELECT 1 FROM public.rate_dials d WHERE d.action LIKE 'e2e_mig_s5h1_%')
     OR EXISTS (SELECT 1 FROM public.categories c WHERE c.slug LIKE 'e2e-mig-s5h1-%') THEN
    RAISE EXCEPTION 'cursor-s5-g file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-g-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261230200100') ON CONFLICT DO NOTHING;
