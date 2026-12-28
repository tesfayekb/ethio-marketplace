-- e2e-areas: categories, posting
-- cursor-wider-market-files, file 15: the examples builder walks the catalogue once
-- (ruling docs/governance/briefs/cursor-wider-market-files-ruling-1.md, item 4, INC-1966):
--   category_examples_view_build asked the one-category rule for every category (12,361 ms on the larger
--   catalogue); it now resolves the whole catalogue in one pass. The answer does not change, so the hold's form
--   number stays 1. category_example_question stays: it is the rule for one category.
-- Chained after file 14 (mark 20261229161300).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161300') THEN
    RAISE EXCEPTION 'wider-files file 15: the mark 20261229161300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161400') THEN
    RAISE EXCEPTION 'wider-files file 15: this file is already applied (mark 20261229161400)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_examples_view_build(text)'::regprocedure)
     IS DISTINCT FROM '60bca40b62b57a35b65618a7c8c1c391' THEN
    RAISE EXCEPTION 'wider-files file 15: the live category_examples_view_build is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- the live body, kept for this session, so the proof compares the old answer with the new
DO $old$
DECLARE
  v_args text;
  v_res  text;
  v_src  text;
BEGIN
  SELECT pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosrc INTO v_args, v_res, v_src
    FROM pg_proc p WHERE p.oid = 'public.category_examples_view_build(text)'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wf15_old(%s) RETURNS %s LANGUAGE sql STABLE SET search_path = public AS %L',
                 v_args, v_res, v_src);
END
$old$;
REVOKE ALL ON FUNCTION pg_temp.wf15_old(text) FROM PUBLIC;

-- ------------------------------------------------------------ 1. the builder, in one pass
CREATE OR REPLACE FUNCTION public.category_examples_view_build(p_market text)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the whole catalogue in one pass, by the rule category_example_question and effective_category_links_for hold for one
  -- category (the file's proof and CMS-6 hold the two equal); labels only: no key, no value, no scope and no
  -- question's name; a line needs two answers, shows four at most
  WITH RECURSIVE par AS MATERIALIZED (
    SELECT c.id, public.cat_primary_parent(c.id) AS parent FROM public.categories c
  ), cat AS MATERIALIZED (
    SELECT c.id
      FROM public.categories c
     WHERE c.is_active AND c.allow_listings AND NOT c.is_catchall
       AND public.category_in_market(c.id, p_market)
  ), anc(cat, src, depth) AS (
    SELECT q.id, q.id, 0 FROM cat q
    UNION ALL
    SELECT n.cat, p.parent, n.depth + 1
      FROM anc n JOIN par p ON p.id = n.src
     WHERE n.depth < 10 AND p.parent IS NOT NULL
  ), ask AS MATERIALIZED (
    SELECT a.id, a.attr_key, a.depends_on, a.options, public.catalog_scope_rank(a.market_scope, p_market) AS rnk,
           a.attr_type = 'single_select' AND public.deal_group(a.attr_key, true) IS NULL AS fits
      FROM public.attributes a
  ), lnk AS MATERIALIZED (
    SELECT l.id, l.category_id, l.attribute_id, l.display_order, l.visible_when, l.example_use, l.allowed_options,
           public.catalog_scope_rank(l.market_scope, p_market) AS rnk
      FROM public.category_attribute_links l
  ), eff AS MATERIALIZED (
    -- the effective link is the nearest; its scope and its question's own are judged after it is chosen
    SELECT DISTINCT ON (n.cat, l.attribute_id) n.cat, l.attribute_id AS aid, l.id AS lid, k.depends_on,
           k.rnk AS own_rank, l.rnk AS link_rank
      FROM anc n
      JOIN lnk l ON l.category_id = n.src
      JOIN ask k ON k.id = l.attribute_id
     ORDER BY n.cat, l.attribute_id, n.depth, l.id
  ), gone(cat, aid) AS (
    SELECT f.cat, f.aid FROM eff f WHERE f.own_rank IS NULL OR f.link_rank IS NULL
    UNION
    SELECT f.cat, f.aid FROM gone g JOIN eff f ON f.cat = g.cat AND f.depends_on = g.aid
  ), pick AS MATERIALIZED (
    SELECT DISTINCT ON (f.cat) f.cat, k.options, l.allowed_options
      FROM eff f
      JOIN ask k ON k.id = f.aid
      JOIN lnk l ON l.id = f.lid
     WHERE k.fits
       AND (l.visible_when IS NULL OR jsonb_typeof(l.visible_when) = 'null')
       AND l.example_use IS DISTINCT FROM 'never'
       AND NOT EXISTS (SELECT 1 FROM gone g WHERE g.cat = f.cat AND g.aid = f.aid)
     ORDER BY f.cat, (l.example_use IS NOT DISTINCT FROM 'lead') DESC, GREATEST(f.own_rank, f.link_rank),
              l.display_order, k.attr_key
  ), line AS MATERIALIZED (
    SELECT q.cat AS id,
           (SELECT jsonb_agg(jsonb_build_object('label_en', t.label_en, 'label_am', t.label_am) ORDER BY t.rnk, t.n)
              FROM (SELECT o.value ->> 'label_en' AS label_en, o.value ->> 'label_am' AS label_am,
                           public.catalog_scope_rank(o.value -> 'markets', p_market) AS rnk, o.n
                      FROM jsonb_array_elements(
                             CASE WHEN jsonb_typeof(q.options) = 'array' THEN q.options ELSE '[]'::jsonb END)
                           WITH ORDINALITY o(value, n)
                     WHERE coalesce((o.value ->> 'active')::boolean, true)
                       AND o.value ->> 'value' <> 'other'
                       AND (q.allowed_options IS NULL OR (o.value ->> 'value') = ANY (q.allowed_options))
                       AND public.catalog_scope_rank(o.value -> 'markets', p_market) IS NOT NULL
                     ORDER BY 3, o.n
                     LIMIT 4) t) AS answers
      FROM pick q
  ), doc AS (
    SELECT coalesce(jsonb_object_agg(line.id::text, line.answers), '{}'::jsonb) AS lines
      FROM line
     WHERE jsonb_array_length(line.answers) >= 2
  )
  SELECT jsonb_build_object('version', md5(doc.lines::text), 'lines', doc.lines)
    FROM doc
$fn$;
REVOKE ALL ON FUNCTION public.category_examples_view_build(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_examples_view_build(text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-15
-- (a) body, header and grants; (b) the new answer equal to the old body's for each scratch market, for no market
-- and for a made-up code; (c) each case of the scratch tree answers its own line
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_r      uuid;
  v_c      uuid;
  v_n      uuid;
  v_al     uuid;
  v_cd     uuid;
  v_sl     uuid;
  v_sq     uuid;
  v_ch     uuid;
  v_o1     uuid;
  v_no     uuid;
  v_all    uuid;
  v_a      uuid;
  v_b      uuid;
  v_k      uuid;
  v_d      uuid;
  v_p      uuid;
  v_q      uuid;
  v_s      uuid;
  v_o      uuid;
  v_ask    text[];
  v_cats   uuid[];
  v_want   text[];
  v_got    text;
  v_old    jsonb;
  v_new    jsonb;
  v_i      integer;
  v_j      integer;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_examples_view_build(text)'::regprocedure)
     IS DISTINCT FROM '245d3c8e98f20779c97c05a6eed6b9ed' THEN
    RAISE EXCEPTION 'wider-files file 15 proof (a): the body differs';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc
                                        WHERE oid = 'public.category_examples_view_build(text)'::regprocedure)) x
              WHERE x.grantee = 0)
     OR has_function_privilege('anon', 'public.category_examples_view_build(text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.category_examples_view_build(text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.category_examples_view_build(text)', 'EXECUTE')
     OR NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = 'public.category_examples_view_build(text)'::regprocedure
                      AND p.prosecdef AND p.provolatile = 's' AND 'search_path=public' = ANY (p.proconfig)) THEN
    RAISE EXCEPTION 'wider-files file 15 proof (a): the header or grants differ';
  END IF;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wf15-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    IF v_m2 IS NULL THEN
      RAISE EXCEPTION 'wider-files file 15 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    -- a root and its children (inheriting, replacing a link, held back, scoped, a catch-all), a root with a chain
    -- of parents, and a category in no market under a parent of the first market
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' r', v_tag || '-r', true, true, 9999) RETURNING id INTO v_r;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c', v_tag || '-c', true, true, 1) RETURNING id INTO v_c;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' n', v_tag || '-n', true, true, 2) RETURNING id INTO v_n;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' al', v_tag || '-al', true, true, 3) RETURNING id INTO v_al;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cd', v_tag || '-cd', true, true, 4) RETURNING id INTO v_cd;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' sl', v_tag || '-sl', true, true, 5) RETURNING id INTO v_sl;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' sq', v_tag || '-sq', true, true, 6) RETURNING id INTO v_sq;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, is_catchall)
    VALUES (v_tag || ' all', v_tag || '-all', true, true, 7, true) RETURNING id INTO v_all;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' ch', v_tag || '-ch', true, true, 9999) RETURNING id INTO v_ch;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' o1', v_tag || '-o1', true, true, 9999, jsonb_build_object('only', jsonb_build_array(v_m1)))
    RETURNING id INTO v_o1;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' no', v_tag || '-no', true, true, 1, jsonb_build_object('except', jsonb_build_array(v_m1)))
    RETURNING id INTO v_no;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_r, 9999), (v_r, v_c, 1), (v_r, v_n, 2), (v_r, v_al, 3), (v_r, v_cd, 4), (v_r, v_sl, 5),
           (v_r, v_sq, 6), (v_r, v_all, 7), (NULL, v_ch, 9999), (NULL, v_o1, 9999), (v_o1, v_no, 1);

    -- a: one answer of one market, one listed as also, one inactive, one named other and two of every market
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf15_a_' || v_tail, v_tag || ' a', 'single_select', jsonb_build_array(
              jsonb_build_object('value', 'a1', 'label_en', 'A1', 'label_am', 'am a1', 'markets',
                jsonb_build_object('only', jsonb_build_array(v_m1))),
              jsonb_build_object('value', 'a2', 'label_en', 'A2', 'markets',
                jsonb_build_object('only', jsonb_build_array(v_m2), 'also', jsonb_build_array(v_m1))),
              jsonb_build_object('value', 'a3', 'label_en', 'A3', 'active', false),
              jsonb_build_object('value', 'other', 'label_en', 'Other'),
              jsonb_build_object('value', 'a4', 'label_en', 'A4'),
              jsonb_build_object('value', 'a5', 'label_en', 'A5')))
    RETURNING id INTO v_a;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf15_b_' || v_tail, v_tag || ' b', 'single_select', jsonb_build_array(
              jsonb_build_object('value', 'p', 'label_en', 'P'),
              jsonb_build_object('value', 'q', 'label_en', 'Q'),
              jsonb_build_object('value', 's', 'label_en', 'S', 'markets',
                jsonb_build_object('only', jsonb_build_array(v_m2)))))
    RETURNING id INTO v_b;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf15_k_' || v_tail, v_tag || ' k', 'single_select',
            '[{"value":"x","label_en":"C1"},{"value":"y","label_en":"C2"}]'::jsonb) RETURNING id INTO v_k;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, market_scope)
    VALUES ('e2e_mig_wf15_d_' || v_tail, v_tag || ' d', 'single_select',
            '[{"value":"x","label_en":"D1"},{"value":"y","label_en":"D2"}]'::jsonb,
            jsonb_build_object('except', jsonb_build_array(v_m1))) RETURNING id INTO v_d;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf15_p_' || v_tail, v_tag || ' p', 'single_select',
            '[{"value":"x","label_en":"P1"},{"value":"y","label_en":"P2"}]'::jsonb) RETURNING id INTO v_p;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, depends_on)
    VALUES ('e2e_mig_wf15_q_' || v_tail, v_tag || ' q', 'single_select',
            '[{"value":"x","label_en":"Q1"},{"value":"y","label_en":"Q2"}]'::jsonb, v_p) RETURNING id INTO v_q;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, depends_on)
    VALUES ('e2e_mig_wf15_s_' || v_tail, v_tag || ' s', 'single_select',
            '[{"value":"x","label_en":"S1"},{"value":"y","label_en":"S2"}]'::jsonb, v_q) RETURNING id INTO v_s;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf15_o_' || v_tail, v_tag || ' o', 'single_select',
            '[{"value":"x","label_en":"O1"},{"value":"y","label_en":"O2"}]'::jsonb) RETURNING id INTO v_o;

    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_r, v_a, 1), (v_ch, v_q, 2), (v_ch, v_s, 3), (v_ch, v_o, 4), (v_no, v_b, 1), (v_cd, v_b, 2);
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, example_use)
    VALUES (v_r, v_b, 2, 'lead'), (v_n, v_b, 2, 'never');
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, example_use, allowed_options)
    VALUES (v_al, v_a, 1, 'lead', ARRAY['a2', 'a4', 'other']);
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, example_use, market_scope)
    VALUES (v_sl, v_k, 0, 'lead', jsonb_build_object('only', jsonb_build_array(v_m2)));
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, example_use)
    VALUES (v_sq, v_d, 0, 'lead');
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, market_scope)
    VALUES (v_ch, v_p, 1, jsonb_build_object('only', jsonb_build_array(v_m2)));
    UPDATE public.category_attribute_links
       SET visible_when = jsonb_build_object('key', 'e2e_mig_wf15_a_' || v_tail, 'in', jsonb_build_array('a4'))
     WHERE category_id = v_cd AND attribute_id = v_b;

    -- (b) and (c): '-' is no line; the columns are the first market, the second, no market and a made-up code
    v_ask := ARRAY[v_m1, v_m2, NULL, 'zz' || v_m1];
    v_cats := ARRAY[v_r, v_c, v_n, v_al, v_cd, v_sl, v_sq, v_ch, v_o1, v_no, v_all];
    v_want := ARRAY[
      'P,Q;P,Q,S;P,Q,S;P,Q',
      'P,Q;P,Q,S;P,Q,S;P,Q',
      'A1,A4,A5,A2;A2,A4,A5;A1,A2,A4,A5;A4,A5',
      'A4,A2;A2,A4;A2,A4;-',
      'A1,A4,A5,A2;A2,A4,A5;A1,A2,A4,A5;A4,A5',
      'P,Q;C1,C2;C1,C2;P,Q',
      'P,Q;D1,D2;D1,D2;D1,D2',
      'O1,O2;P1,P2;P1,P2;O1,O2',
      '-;-;-;-',
      '-;-;P,Q,S;-',
      '-;-;-;-'];
    FOR v_i IN 1 .. 4 LOOP
      v_old := pg_temp.wf15_old(v_ask[v_i]);
      v_new := public.category_examples_view_build(v_ask[v_i]);
      IF v_new IS DISTINCT FROM v_old THEN
        RAISE EXCEPTION 'wider-files file 15 proof (b): % differs from the old answer', v_ask[v_i];
      END IF;
      IF v_old -> 'lines' -> v_c::text IS NULL OR v_new -> 'lines' -> v_c::text IS NULL THEN
        RAISE EXCEPTION 'wider-files file 15 proof (b): % holds no line for the scratch child', v_ask[v_i];
      END IF;
      FOR v_j IN 1 .. cardinality(v_cats) LOOP
        SELECT coalesce(string_agg(t.v ->> 'label_en', ',' ORDER BY t.n), '-') INTO v_got
          FROM jsonb_array_elements(coalesce(v_new -> 'lines' -> v_cats[v_j]::text, '[]'::jsonb))
               WITH ORDINALITY t(v, n);
        IF v_got IS DISTINCT FROM split_part(v_want[v_j], ';', v_i) THEN
          RAISE EXCEPTION 'wider-files file 15 proof (c): category % in % answered %', v_j, v_ask[v_i], v_got;
        END IF;
      END LOOP;
    END LOOP;

    RAISE EXCEPTION 'wider-files-file-15-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-15-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf15-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf15_%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE name_en LIKE 'e2e-mig-wf15-%') THEN
    RAISE EXCEPTION 'wider-files file 15 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-15

DROP FUNCTION pg_temp.wf15_old(text);

INSERT INTO public.migration_marks (version) VALUES ('20261229161400') ON CONFLICT DO NOTHING;
