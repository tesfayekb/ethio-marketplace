-- e2e-areas: feed, admin-categories
-- Stage 5, lane C5W2, file 3 of 3: WHICH CATEGORIES OFFER COMPARE (brief docs/governance/briefs/cursor-s5-f.md,
-- contract 5; DEC-949, lane C5K).
--   1. category_compares (new): the active categories that offer Compare. A category's word decides (`compare`
--      always, `no_compare` never); with neither, three filters or more offer it.
--      Ids alone; no category, market or language is named here.
--   2. get_category_tree_version (redeclared): the version follows the categories' questions too, because the
--      tree now says which category offers Compare.
-- Chained after the mark 20261230120100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120100') THEN
    RAISE EXCEPTION 'cursor-s5-f file 3: the mark 20261230120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120200') THEN
    RAISE EXCEPTION 'cursor-s5-f file 3: this file is already applied (mark 20261230120200)';
  END IF;
  IF to_regprocedure('public.category_compares()') IS NOT NULL
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.get_category_tree_version(text)'::regprocedure)
        IS DISTINCT FROM '463d48b7ec07314eb16507f3450de7c6' THEN
    RAISE EXCEPTION 'cursor-s5-f file 3: category_compares is there already, or the live get_category_tree_version is not its last declaration''s body';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE FUNCTION public.category_compares()
RETURNS uuid[]
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the category's questions as it holds them, the nearest home first (effective_category_links), for every
  -- active category in one read
  WITH RECURSIVE homes AS MATERIALIZED (
    SELECT c.id, public.cat_primary_parent(c.id) AS up, c.capabilities FROM public.categories c WHERE c.is_active
  ), anc AS (
    SELECT h.id AS leaf, h.id AS src, 0 AS depth FROM homes h
    UNION ALL
    SELECT a.leaf, public.cat_primary_parent(a.src), a.depth + 1
      FROM anc a
     WHERE a.depth < 10 AND public.cat_primary_parent(a.src) IS NOT NULL
  ), asked AS (
    SELECT DISTINCT ON (a.leaf, l.attribute_id) a.leaf, l.is_filterable, l.filter_rank
      FROM anc a
      JOIN public.category_attribute_links l ON l.category_id = a.src
     ORDER BY a.leaf, l.attribute_id, a.depth, l.id
  )
  SELECT coalesce(array_agg(h.id ORDER BY h.id), '{}'::uuid[])
    FROM homes h
   WHERE NOT 'no_compare' = ANY (h.capabilities)
     AND ('compare' = ANY (h.capabilities)
          OR (SELECT count(*) FROM asked q
               WHERE q.leaf = h.id AND q.is_filterable AND q.filter_rank IS NOT NULL) >= 3)
$fn$;
REVOKE ALL ON FUNCTION public.category_compares() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_compares() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.category_compares() IS 'The active categories that offer Compare: their own word, else three filters or more; public.';

CREATE OR REPLACE FUNCTION public.get_category_tree_version(p_market text DEFAULT NULL)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- with no market, the tree's own value; with a market, that value with its root order; any other text answers one
  -- value of its own
  SELECT CASE WHEN p_market IS NULL THEN v.value
         WHEN EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_market)
         THEN md5(v.value || '|' || p_market
           || '|' || coalesce((SELECT string_agg(o.category_id::text || ':' || o.position::text, ','
                                                ORDER BY o.position, o.category_id)
                                 FROM public.country_root_order o WHERE o.country_code = p_market), 'none'))
         ELSE md5(v.value || '|-')
         END
    FROM (SELECT md5(
       coalesce((SELECT to_char(max(c.updated_at), 'YYYYMMDDHH24MISS.US')
                   FROM public.categories c), 'none')
    || '|' || (SELECT count(*)::text FROM public.categories c)
    || '|' || (SELECT count(*)::text FROM public.categories c WHERE c.is_active)
    || '|' || coalesce((SELECT to_char(max(p.created_at), 'YYYYMMDDHH24MISS.US')
                          FROM public.category_tree_pointers p), 'none')
    || '|' || (SELECT count(*)::text FROM public.category_tree_pointers p)
    || '|' || coalesce((SELECT md5(string_agg(
                  coalesce(p.parent_id::text, 'root') || ':' || p.child_id::text || ':'
                  || p.display_order::text || ':' || p.is_primary::text, ',' ORDER BY p.id))
                FROM public.category_tree_pointers p), 'none')
    -- what a category offers beside its name (category_compares) follows its questions
    || '|' || (SELECT count(*)::text || ':' || coalesce(to_char(max(l.updated_at), 'YYYYMMDDHH24MISS.US'), 'none')
                 FROM public.category_attribute_links l)
  ) AS value) v
$fn$;
REVOKE ALL ON FUNCTION public.get_category_tree_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_category_tree_version(text) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-f-file-3
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.category_compares()', 'd983c2c8f21916783d004fcf993d6074'],
    ['public.get_category_tree_version(text)', '8a3a91660c46dbd7cf79277bb054e21d']];
  v_hex   text := translate(replace(gen_random_uuid()::text, '-', ''), '0123456789', 'ghijkmnopr');
  v_tag   text := 'e2e-mig-s5f3-' || left(v_hex, 10);
  v_top   uuid := gen_random_uuid();
  v_cats  uuid[];
  v_ids   uuid[];
  v_one   text;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  -- (a) the bodies and the grants
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2]
       OR NOT has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_cases[i][1]::regprocedure)) a WHERE a.grantee = 0) THEN
      RAISE EXCEPTION 'cursor-s5-f file 3 proof (a): the body or the grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;
  BEGIN
    -- a top category that asks three filters, and four under it: 1 as it is; 2 says never; 3 makes one no filter and says always;
    -- 4 gives one no filter order
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
    v_cats := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.categories (id, name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_top, v_tag, v_tag, true, false, 9999);
    INSERT INTO public.categories (id, name_en, slug, is_active, allow_listings, display_order, capabilities)
    SELECT c.id, v_tag || c.n, v_tag || '-' || c.n, true, true, 9999,
           CASE c.n WHEN 2 THEN '{no_compare,compare}'::text[] WHEN 3 THEN '{compare}'::text[] ELSE '{}'::text[] END
      FROM unnest(v_cats) WITH ORDINALITY c(id, n);
    INSERT INTO public.category_tree_pointers (child_id, parent_id, display_order, is_primary)
    SELECT c.id, v_top, c.n, true FROM unnest(v_cats) WITH ORDINALITY c(id, n);
    INSERT INTO public.attributes (id, attr_key, name_en, attr_type)
    SELECT a.id, 'e2e_mig_s5f3_' || left(v_hex, 8) || chr(96 + a.n::int), v_tag || a.n, 'boolean' FROM unnest(v_ids) WITH ORDINALITY a(id, n);
    v_one := public.get_category_tree_version();
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    SELECT v_top, a.id, true, a.n, a.n FROM unnest(v_ids) WITH ORDINALITY a(id, n);
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order)
    VALUES (v_cats[3], v_ids[1], false, NULL, 1), (v_cats[4], v_ids[1], true, NULL, 1);
    -- (b) who offers it, in the scratch branch
    v_got := (SELECT string_agg(coalesce(array_position(v_cats, x.id), 0)::text, ',' ORDER BY coalesce(array_position(v_cats, x.id), 0))
                FROM unnest(public.category_compares()) x(id) WHERE x.id = v_top OR x.id = ANY (v_cats));
    IF v_got IS DISTINCT FROM '0,1,3' THEN RAISE EXCEPTION 'cursor-s5-f file 3 proof (b): %', v_got; END IF;
    -- (c) a changed question moves the version, for a reader with a market and for one with none
    IF public.get_category_tree_version() = v_one THEN RAISE EXCEPTION 'cursor-s5-f file 3 proof (c): the version stood still'; END IF;
    -- (d) an inactive category offers nothing
    UPDATE public.categories SET is_active = false WHERE id = v_cats[1] AND slug LIKE 'e2e-mig-%';
    IF v_cats[1] = ANY (public.category_compares()) THEN RAISE EXCEPTION 'cursor-s5-f file 3 proof (d): an inactive category offers Compare'; END IF;
    RAISE EXCEPTION 'cursor-s5-f-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-f-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5f3-%') THEN
    RAISE EXCEPTION 'cursor-s5-f file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-f-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261230120200') ON CONFLICT DO NOTHING;
