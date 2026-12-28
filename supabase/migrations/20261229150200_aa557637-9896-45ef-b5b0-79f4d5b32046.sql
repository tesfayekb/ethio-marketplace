-- e2e-areas: posting
-- cursor-wider-market-files, file 3: a question follows its parent
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S2):
--   effective_category_links_for leaves out a question whose parent is linked in the same category and is not
--   asked in the market, down the chain. With no market, or no scope, its rows are unchanged.
-- Chained after file 2 (mark 20261229160100).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160100') THEN
    RAISE EXCEPTION 'wider-files file 3: the mark 20261229160100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160200') THEN
    RAISE EXCEPTION 'wider-files file 3: this file is already applied (mark 20261229160200)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.effective_category_links_for(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'd4f55dc48030661c170d6be082f0c987' THEN
    RAISE EXCEPTION 'wider-files file 3: the live effective_category_links_for is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- the live body, kept for this session, so the proof compares the old rows with the new
DO $old$
DECLARE
  v_args text;
  v_res  text;
  v_src  text;
BEGIN
  SELECT pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosrc INTO v_args, v_res, v_src
    FROM pg_proc p WHERE p.oid = 'public.effective_category_links_for(uuid,text)'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wf3_old(%s) RETURNS %s LANGUAGE sql STABLE SET search_path = public AS %L',
                 v_args, v_res, v_src);
END
$old$;
REVOKE ALL ON FUNCTION pg_temp.wf3_old(uuid, text) FROM PUBLIC;

-- ------------------------------------------------------------ 1. the rule
CREATE OR REPLACE FUNCTION public.effective_category_links_for(p_category_id uuid, p_market text)
RETURNS TABLE (
  attribute_id  uuid,
  is_required   boolean,
  is_filterable boolean,
  is_searchable boolean,
  display_order integer,
  card_rank     integer,
  fact_rank     integer,
  inherited     boolean,
  origin_id     uuid,
  link_id       uuid,
  scope_rank    smallint
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the effective link is decided first (the nearest wins); then its scope and its question's own scope; then a
  -- question whose parent is linked in this category but left out is left out too, down the chain
  WITH RECURSIVE eff AS (
    SELECT e.attribute_id, e.is_required, e.is_filterable, e.is_searchable, e.display_order, e.card_rank,
           e.fact_rank, e.inherited, e.origin_id, e.link_id, a.depends_on,
           public.catalog_scope_rank(a.market_scope, p_market) AS own_rank,
           public.catalog_scope_rank(l.market_scope, p_market) AS link_rank
      FROM public.effective_category_links(p_category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
      JOIN public.category_attribute_links l ON l.id = e.link_id
  ), gone AS (
    SELECT f.attribute_id FROM eff f WHERE f.own_rank IS NULL OR f.link_rank IS NULL
    UNION
    SELECT f.attribute_id FROM eff f JOIN gone g ON f.depends_on = g.attribute_id
  )
  SELECT f.attribute_id, f.is_required, f.is_filterable, f.is_searchable, f.display_order, f.card_rank,
         f.fact_rank, f.inherited, f.origin_id, f.link_id, GREATEST(f.own_rank, f.link_rank)
    FROM eff f
   WHERE NOT EXISTS (SELECT 1 FROM gone g WHERE g.attribute_id = f.attribute_id)
$fn$;
REVOKE ALL ON FUNCTION public.effective_category_links_for(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.effective_category_links_for(uuid, text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-3
-- (a) header and grants; (b) the same rows as the old body with no market, and with no scope in each market;
-- (c) a parent scoped away takes its chain with it; (d) a draft in that market passes, the other still asks
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_word   text;
  v_tail   text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_u      uuid := gen_random_uuid();
  v_reach  text;
  v_city   uuid[] := '{}';
  v_anc    uuid;
  v_region uuid;
  v_place  uuid;
  v_r      uuid;
  v_c      uuid;
  v_b      uuid;
  v_p      uuid;
  v_q      uuid;
  v_s      uuid;
  v_o      uuid;
  v_cat    uuid;
  v_market text;
  v_case   jsonb;
  v_new    jsonb;
  v_got    text;
  v_want   text;
  v_code   text;
  v_state  text;
  v_msg    text;
  v_n      integer;
BEGIN
  -- (a)
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc
                                        WHERE oid = 'public.effective_category_links_for(uuid,text)'::regprocedure)) x
              WHERE x.grantee = 0)
     OR has_function_privilege('anon', 'public.effective_category_links_for(uuid,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.effective_category_links_for(uuid,text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.effective_category_links_for(uuid,text)', 'EXECUTE')
     OR NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = 'public.effective_category_links_for(uuid,text)'::regprocedure
                      AND p.prosecdef AND p.provolatile = 's' AND 'search_path=public' = ANY (p.proconfig)) THEN
    RAISE EXCEPTION 'wider-files file 3 proof (a): the header or grants differ';
  END IF;

  CREATE FUNCTION pg_temp.wf3_refs(p_answer jsonb) RETURNS text LANGUAGE sql AS $refs$
    SELECT CASE WHEN (p_answer ->> 'ok')::boolean THEN 'ok' ELSE (
      SELECT string_agg(y.s, ',' ORDER BY y.s)
        FROM (SELECT coalesce(x.value ->> 'attr_key', x.value ->> 'field') || ':' || (x.value ->> 'reason') AS s
                FROM jsonb_array_elements(p_answer -> 'refusals') x) y) END
  $refs$;
  REVOKE ALL ON FUNCTION pg_temp.wf3_refs(jsonb) FROM PUBLIC;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wf3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_word := 'scratch ' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_reach := 'e2e_mig_wf3_' || substr(v_hex, 19, 8);
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    IF v_m2 IS NULL THEN
      RAISE EXCEPTION 'wider-files file 3 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_reach, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    FOREACH v_code IN ARRAY ARRAY[v_m1, v_m2] LOOP
      INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag || ' ' || lower(v_code), true);
      INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
      SELECT a.id INTO v_anc FROM public.locations a
       WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en LIKE 'e2e-mig-wf3-%';
      IF v_anc IS NULL THEN
        RAISE EXCEPTION 'wider-files file 3 proof: the scratch market has no anchor';
      END IF;
      UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-wf3-%';
      INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
      VALUES ('region', v_code, v_tag || ' region', v_tag || '-r' || lower(v_code), true, v_anc) RETURNING id INTO v_region;
      INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
      VALUES ('city', v_code, v_tag || ' city', v_tag || '-c' || lower(v_code), true, v_region, 9.03, 38.74)
      RETURNING id INTO v_place;
      v_city := v_city || v_place;
      INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach)
      VALUES (v_code, 50, v_reach);
    END LOOP;

    -- a root asking p (required), q under p (required) and o; its child asking s under q (required); and a
    -- category asking q and s where p is linked nowhere
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' r', v_tag || '-r', true, true, 9999) RETURNING id INTO v_r;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c', v_tag || '-c', true, true, 1) RETURNING id INTO v_c;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' b', v_tag || '-b', true, true, 9999) RETURNING id INTO v_b;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_r, 9999), (v_r, v_c, 1), (NULL, v_b, 9999);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf3_p_' || v_tail, v_tag || ' p', 'single_select', '[{"value":"x","label_en":"X"}]'::jsonb)
    RETURNING id INTO v_p;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, depends_on)
    VALUES ('e2e_mig_wf3_q_' || v_tail, v_tag || ' q', 'single_select', '[{"value":"y","label_en":"Y"}]'::jsonb, v_p)
    RETURNING id INTO v_q;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, depends_on)
    VALUES ('e2e_mig_wf3_s_' || v_tail, v_tag || ' s', 'single_select', '[{"value":"z","label_en":"Z"}]'::jsonb, v_q)
    RETURNING id INTO v_s;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf3_o_' || v_tail, v_tag || ' o', 'single_select', '[{"value":"w","label_en":"W"}]'::jsonb)
    RETURNING id INTO v_o;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_required, display_order)
    VALUES (v_r, v_p, true, 1), (v_r, v_q, true, 2), (v_r, v_o, false, 3), (v_c, v_s, true, 4),
           (v_b, v_q, true, 1), (v_b, v_s, false, 2);

    -- (b) no scope yet: the old rows exactly, with no market and in each market
    v_n := 0;
    FOREACH v_cat IN ARRAY ARRAY[v_r, v_c, v_b] LOOP
      FOREACH v_market IN ARRAY ARRAY[NULL, v_m1, v_m2] LOOP
        IF (SELECT jsonb_agg(to_jsonb(f) ORDER BY f.attribute_id) FROM pg_temp.wf3_old(v_cat, v_market) f)
           IS DISTINCT FROM
           (SELECT jsonb_agg(to_jsonb(f) ORDER BY f.attribute_id) FROM public.effective_category_links_for(v_cat, v_market) f) THEN
          RAISE EXCEPTION 'wider-files file 3 proof (b): % in % differs from the old rows', v_cat, v_market;
        END IF;
        v_n := v_n + 1;
      END LOOP;
    END LOOP;
    IF v_n <> 9 OR (SELECT count(*) FROM public.effective_category_links_for(v_c, v_m2)) <> 4 THEN
      RAISE EXCEPTION 'wider-files file 3 proof (b): % comparisons', v_n;
    END IF;

    -- (c) the parent's link scoped to the first market, then the middle question itself
    UPDATE public.category_attribute_links SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
     WHERE category_id = v_r AND attribute_id = v_p;
    v_got := '';
    FOREACH v_cat IN ARRAY ARRAY[v_c, v_b] LOOP
      FOREACH v_market IN ARRAY ARRAY[v_m1, v_m2, NULL] LOOP
        SELECT coalesce(string_agg(replace(replace(a.attr_key, 'e2e_mig_wf3_', ''), '_' || v_tail, ''),
                                   '' ORDER BY a.attr_key), '-')
          INTO v_want
          FROM public.effective_category_links_for(v_cat, v_market) f
          JOIN public.attributes a ON a.id = f.attribute_id;
        v_got := v_got || v_want || ';';
      END LOOP;
    END LOOP;
    IF v_got IS DISTINCT FROM 'opqs;o;opqs;qs;qs;qs;' THEN
      RAISE EXCEPTION 'wider-files file 3 proof (c): the scoped link answered %', v_got;
    END IF;
    IF (SELECT jsonb_agg(to_jsonb(f) ORDER BY f.attribute_id) FROM pg_temp.wf3_old(v_c, NULL) f)
       IS DISTINCT FROM
       (SELECT jsonb_agg(to_jsonb(f) ORDER BY f.attribute_id) FROM public.effective_category_links_for(v_c, NULL) f) THEN
      RAISE EXCEPTION 'wider-files file 3 proof (c): no market differs from the old rows';
    END IF;

    -- (d) a draft in the market that does not ask the chain passes; the other market still requires each step
    v_case := jsonb_build_array(
      jsonb_build_object('m', 2, 'attrs', '{}'::jsonb, 'want', 'ok'),
      jsonb_build_object('m', 1, 'attrs', '{}'::jsonb, 'want', 'p:required,q:required,s:required'),
      jsonb_build_object('m', 1, 'attrs', jsonb_build_object('e2e_mig_wf3_p_' || v_tail, 'x'), 'want', 'q:required,s:required'),
      jsonb_build_object('m', 1, 'attrs', jsonb_build_object('e2e_mig_wf3_p_' || v_tail, 'x',
                                                             'e2e_mig_wf3_q_' || v_tail, 'y'), 'want', 's:required'));
    FOR v_new IN SELECT e.value FROM jsonb_array_elements(v_case) e LOOP
      v_got := replace(replace(pg_temp.wf3_refs(public.validate_listing_draft(v_u, 6::smallint, v_c, v_word, v_word,
                 NULL, v_new -> 'attrs', 'contact', NULL, NULL, NULL, NULL, ARRAY[v_city[(v_new ->> 'm')::int]],
                 '{}'::jsonb, NULL, NULL, false, NULL)), 'e2e_mig_wf3_', ''), '_' || v_tail, '');
      IF v_got IS DISTINCT FROM v_new ->> 'want' THEN
        RAISE EXCEPTION 'wider-files file 3 proof (d): % answered %', v_new, v_got;
      END IF;
    END LOOP;
    UPDATE public.category_attribute_links SET market_scope = NULL
     WHERE category_id = v_r AND attribute_id = v_p;
    UPDATE public.attributes SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
     WHERE id = v_q AND name_en LIKE 'e2e-mig-%';
    SELECT string_agg(replace(replace(a.attr_key, 'e2e_mig_wf3_', ''), '_' || v_tail, ''), '' ORDER BY a.attr_key)
      INTO v_got
      FROM public.effective_category_links_for(v_c, v_m2) f JOIN public.attributes a ON a.id = f.attribute_id;
    IF v_got IS DISTINCT FROM 'op' THEN
      RAISE EXCEPTION 'wider-files file 3 proof (d): the scoped question answered %', v_got;
    END IF;

    RAISE EXCEPTION 'wider-files-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wf3-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf3-%') THEN
    RAISE EXCEPTION 'wider-files file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-3

DROP FUNCTION pg_temp.wf3_old(uuid, text);

INSERT INTO public.migration_marks (version) VALUES ('20261229160200') ON CONFLICT DO NOTHING;
