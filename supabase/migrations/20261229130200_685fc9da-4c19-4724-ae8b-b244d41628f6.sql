-- e2e-areas: posting, admin-categories, admin-attributes
-- cursor-wider-market-core, file 3: the readers take the market
-- (brief docs/governance/briefs/cursor-wider-market-core.md, contracts E2 and E3):
--   get_category_tree_version(p_market), my_recent_categories(p_market), get_posting_schema(p_category_id,
--   p_market) and get_attribute_options(p_attribute_id, p_market), each DROP and CREATE (an added argument is a
--   new argument list), written out whole from its live body with its grants restated. With no market each
--   answers as before.
-- Chained after file 2 (mark 20261229140100).

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_pairs text[][] := ARRAY[
    ['public.get_category_tree_version()', '50986b875c4a21713000147f166c3dc0'],
    ['public.my_recent_categories()', '3dedcf06f31b525fc02008816e694123'],
    ['public.get_posting_schema(uuid)', '3035c8fc2cc6a84dc5771cea230d7afd'],
    ['public.get_attribute_options(uuid)', 'c3c84437d7273a9b73bffbe5c0d40eba']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140100') THEN
    RAISE EXCEPTION 'wider-market file 3: the mark 20261229140100 (file 2) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140200') THEN
    RAISE EXCEPTION 'wider-market file 3: this file is already applied (mark 20261229140200)';
  END IF;
  IF to_regprocedure('public.get_category_tree_version(text)') IS NOT NULL
     OR to_regprocedure('public.my_recent_categories(text)') IS NOT NULL
     OR to_regprocedure('public.get_posting_schema(uuid,text)') IS NOT NULL
     OR to_regprocedure('public.get_attribute_options(uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-market file 3: an object of this file already exists';
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_pairs[i][1]::regprocedure)
       IS DISTINCT FROM v_pairs[i][2] THEN
      RAISE EXCEPTION 'wider-market file 3: the live % is not the body this file redeclares', v_pairs[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- the live bodies, kept for this session, so the proof answers the same scratch rows with the old and the new
DO $old$
DECLARE
  v_src text;
BEGIN
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = 'public.get_category_tree_version()'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wm3_old_tree() RETURNS text LANGUAGE sql STABLE SET search_path = public AS %L', v_src);
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = 'public.my_recent_categories()'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wm3_old_recent() RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path = public AS %L', v_src);
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = 'public.get_posting_schema(uuid)'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wm3_old_schema(p_category_id uuid) RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS %L', v_src);
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = 'public.get_attribute_options(uuid)'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wm3_old_options(p_attribute_id uuid) RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS %L', v_src);
END
$old$;
-- the session's copies are born closed like any other function; all four are dropped after the proof
REVOKE ALL ON FUNCTION pg_temp.wm3_old_tree() FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_temp.wm3_old_recent() FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_temp.wm3_old_schema(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_temp.wm3_old_options(uuid) FROM PUBLIC;

-- ------------------------------------------------------------ 1. the tree's version
DROP FUNCTION public.get_category_tree_version();
CREATE FUNCTION public.get_category_tree_version(p_market text DEFAULT NULL)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $wm$
  -- with no market, today's value byte for byte; with one, that value with the market's root order and exclusions
  SELECT CASE WHEN p_market IS NULL THEN v.value
         ELSE md5(v.value || '|' || p_market
           || '|' || coalesce((SELECT string_agg(o.category_id::text || ':' || o.position::text, ','
                                                ORDER BY o.position, o.category_id)
                                 FROM public.country_root_order o WHERE o.country_code = p_market), 'none')
           || '|' || coalesce((SELECT string_agg(x.category_id::text, ',' ORDER BY x.category_id)
                                 FROM public.category_country_exclusions x WHERE x.country_code = p_market), 'none'))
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
  ) AS value) v
$wm$;
REVOKE ALL ON FUNCTION public.get_category_tree_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_category_tree_version(text) TO anon, authenticated;
GRANT ALL ON FUNCTION public.get_category_tree_version(text) TO service_role;

-- ------------------------------------------------------------ 2. the recent categories
DROP FUNCTION public.my_recent_categories();
CREATE FUNCTION public.my_recent_categories(p_market text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $wm$
DECLARE
  v_ctx public.door_ctx;
  v_uid uuid;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  RETURN jsonb_build_object('categories', coalesce((
    SELECT jsonb_agg(jsonb_build_object('id', c.category_id, 'ads', c.ads)
      ORDER BY c.ads DESC, c.latest DESC, c.category_id)
      FROM (
        SELECT l.category_id, count(*)::integer AS ads, max(l.published_first_at) AS latest
          FROM public.listings l JOIN public.categories cat ON cat.id = l.category_id
         WHERE l.seller_id = v_uid AND l.published_first_at IS NOT NULL
           AND cat.is_active AND cat.allow_listings
           AND public.category_in_market(cat.id, p_market)
           AND NOT EXISTS (SELECT 1 FROM public.category_tree_pointers ptr WHERE ptr.parent_id = cat.id)
         GROUP BY l.category_id
         ORDER BY count(*) DESC, max(l.published_first_at) DESC, l.category_id
         LIMIT 5
      ) c
  ), '[]'::jsonb));
END $wm$;
REVOKE ALL ON FUNCTION public.my_recent_categories(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.my_recent_categories(text) TO authenticated;
GRANT ALL ON FUNCTION public.my_recent_categories(text) TO service_role;

-- ------------------------------------------------------------ 3. the posting form's questions
DROP FUNCTION public.get_posting_schema(uuid);
CREATE FUNCTION public.get_posting_schema(p_category_id uuid, p_market text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $wm$
DECLARE
  v_cat public.categories;
  v_attrs jsonb;
  v_doc jsonb;
  v_deal jsonb;
  v_has_unit boolean;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'schema_read');

  SELECT * INTO v_cat FROM public.categories WHERE id = p_category_id;
  IF v_cat.id IS NULL THEN
    PERFORM public.door_refuse('categoryNotFound');
  END IF;
  IF NOT v_cat.is_active THEN
    PERFORM public.door_refuse('categoryInactive');
  END IF;
  IF NOT v_cat.allow_listings THEN
    PERFORM public.door_refuse('categoryNotPostable');
  END IF;
  -- the wider-market plan (contract E3): a market whose list leaves the category out
  IF NOT public.category_in_market(p_category_id, p_market) THEN
    PERFORM public.door_refuse('categoryNotInMarket');
  END IF;

  -- M5 / DEC-109 — the price page's rows, grouped by deal_group, display order.
  SELECT EXISTS (SELECT 1 FROM public.effective_category_links_for(p_category_id, p_market) e
                   JOIN public.attributes a ON a.id = e.attribute_id
                  WHERE a.attr_key ~ '^unit_of_sale(-|$)')
    INTO v_has_unit;
  SELECT jsonb_build_object('basis', '[]'::jsonb, 'size', '[]'::jsonb,
                            'quantity', '[]'::jsonb, 'terms', '[]'::jsonb)
         || coalesce(jsonb_object_agg(g.grp, g.keys), '{}'::jsonb)
    INTO v_deal
    FROM (SELECT public.deal_group(a.attr_key, v_has_unit) AS grp,
                 jsonb_agg(a.attr_key ORDER BY e.display_order, a.attr_key) AS keys
            FROM public.effective_category_links_for(p_category_id, p_market) e
            JOIN public.attributes a ON a.id = e.attribute_id
           WHERE public.deal_group(a.attr_key, v_has_unit) IS NOT NULL
           GROUP BY 1) g;

  SELECT coalesce(jsonb_agg(row ORDER BY scope_rank, ord, key), '[]'::jsonb)
    INTO v_attrs
    FROM (
      SELECT e.scope_rank, e.display_order AS ord, a.attr_key AS key,
             jsonb_build_object(
               'attribute_id', a.id,
               'attr_key', a.attr_key,
               'attr_type', a.attr_type,
               'name_en', a.name_en,
               'name_am', a.name_am,
               'help_text_en', a.help_text_en,
               'help_text_am', a.help_text_am,
               'is_required', e.is_required,
               'display_order', e.display_order,
               'card_rank', e.card_rank,
               -- B19 M2 (D201 §4) — the key-facts rank and the filter flag travel to every
               -- preview, so one reader rule draws the strip on the page and in the previews.
               'fact_rank', e.fact_rank,
               'is_filterable', e.is_filterable,
               'unit', a.unit,
               'unit_am', a.unit_am,
               'min_bound', a.min_bound,
               'max_bound', a.max_bound,
               'decimals', a.decimals,
               'format', a.format,
               'preset', a.preset,
               'max_length', a.max_length,
               'allowed_options', to_jsonb(l.allowed_options),
               -- a default that is, or holds, an option the market is not offered is no default
               'default_value', CASE WHEN EXISTS (
                 SELECT 1
                   FROM jsonb_array_elements(
                          CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END) o
                  WHERE o.value->>'value' = ANY (public.attr_answer_tokens(l.default_value))
                    AND public.catalog_scope_rank(o.value->'markets', p_market) IS NULL
               ) THEN NULL ELSE l.default_value END,
               'visible_when', l.visible_when,
               'option_count', (
                 SELECT count(*)
                   FROM jsonb_array_elements(
                          CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END) o
                  WHERE coalesce((o.value->>'active')::boolean, true)
                    AND (l.allowed_options IS NULL
                         OR (o.value->>'value') = ANY (l.allowed_options))
                    AND public.catalog_scope_rank(o.value->'markets', p_market) IS NOT NULL
               ),
               'allow_other', EXISTS (
                 SELECT 1
                   FROM jsonb_array_elements(
                          CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END) o
                  WHERE o.value->>'value' = 'other'
                    AND (l.allowed_options IS NULL
                         OR 'other' = ANY (l.allowed_options))
                    AND public.catalog_scope_rank(o.value->'markets', p_market) IS NOT NULL
               )
             ) AS row
        FROM public.effective_category_links_for(p_category_id, p_market) e
        JOIN public.attributes a ON a.id = e.attribute_id
        JOIN public.category_attribute_links l ON l.id = e.link_id
    ) s;

  v_doc := jsonb_build_object(
    'category', jsonb_build_object(
      'id', v_cat.id,
      'slug', v_cat.slug,
      'name_en', v_cat.name_en,
      'price_enabled', v_cat.price_enabled,
      'default_price_period', v_cat.default_price_period,
      'price_period_locked', v_cat.price_period_locked,
      'expiry_days', v_cat.expiry_days,
      'is_restricted', v_cat.is_restricted,
      'capabilities', to_jsonb(v_cat.capabilities),
      'illustration', v_cat.image_url,
      'deal', v_deal
    ),
    'attributes', v_attrs,
    -- P-2 (c) M-3a (D311, DEC-351) — a new ad's caps: the baseline level's photos for this category and
    -- the default market's included reach (a NULL cap = no limit); an ad being edited reads its own.
    'plan', (SELECT jsonb_build_object(
               'plan', r.key,
               'max_photos', public.level_perks_for(public.baseline_level_key(), p_category_id,
                               CASE WHEN public.is_country_code(p_market) THEN p_market::char(2) END)->'max_photos',
               'max_cities', r.max_cities,
               'max_regions', r.max_regions,
               'max_countries', r.max_countries)
               FROM public.listing_packages r
              WHERE r.key = (public.market_settings_for(
                              CASE WHEN public.is_country_code(p_market) THEN p_market::char(2) END)).included_reach
                AND r.kind = 'reach')
  );
  -- M5 / DEC-109 — no schema-time priceBasisAmbiguous: ambiguity is judged
  -- with the answers (price_basis_in_force, validate_listing_draft step 4).
  RETURN v_doc;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('get_posting_schema', 'schema_read', SQLERRM);
END $wm$;
REVOKE ALL ON FUNCTION public.get_posting_schema(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_posting_schema(uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.get_posting_schema(uuid, text) TO service_role;

-- ------------------------------------------------------------ 4. an attribute's options
DROP FUNCTION public.get_attribute_options(uuid);
CREATE FUNCTION public.get_attribute_options(p_attribute_id uuid, p_market text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $wm$
DECLARE
  v_opts jsonb;
  v_found boolean;
BEGIN
  -- M5 step 20 — every read counts under options_read; the function is
  -- VOLATILE on purpose because the gate writes the meter.
  PERFORM public.door_context('owner', NULL, NULL, 'options_read');

  SELECT true,
         coalesce((
           SELECT jsonb_agg(
                    jsonb_strip_nulls(jsonb_build_object(
                      'value',    o.value->>'value',
                      'label_en', o.value->>'label_en',
                      'label_am', o.value->>'label_am',
                      'parent',   o.value->>'parent',
                      'aliases',  CASE WHEN jsonb_typeof(o.value->'aliases') = 'array' THEN o.value->'aliases' END,
                      'bounds',   CASE WHEN jsonb_typeof(o.value->'bounds')  = 'object' THEN o.value->'bounds' END,
                      'allowed',  CASE WHEN jsonb_typeof(o.value->'allowed') = 'object' THEN o.value->'allowed' END,
                      'facts',    CASE WHEN jsonb_typeof(o.value->'facts')   = 'object' THEN o.value->'facts' END,
                      -- D28 / M-SWATCH — the declared colour, projected for the
                      -- posting form. A non-string cell is silence (the shape
                      -- rule refuses one at the door).
                      'swatch',   CASE WHEN jsonb_typeof(o.value->'swatch')  = 'string' THEN o.value->'swatch' END
                    ))
                    ORDER BY public.catalog_scope_rank(o.value->'markets', p_market), o.ordinality)
             FROM jsonb_array_elements(
                    CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END)
                  WITH ORDINALITY o(value, ordinality)
            WHERE coalesce((o.value->>'active')::boolean, true)
              -- the wider-market plan (contract E3): the market's options; the cell is never served
              AND public.catalog_scope_rank(o.value->'markets', p_market) IS NOT NULL
         ), '[]'::jsonb)
    INTO v_found, v_opts
    FROM public.attributes a
   WHERE a.id = p_attribute_id;

  IF NOT coalesce(v_found, false) THEN
    PERFORM public.door_refuse('attributeNotFound');
  END IF;

  RETURN jsonb_build_object(
    'options', v_opts,
    'version', public.get_attribute_options_version(p_attribute_id),
    'retired', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'value', o.value->>'value', 'label_en', o.value->>'label_en',
        'label_am', o.value->>'label_am') ORDER BY o.ordinality)
        FROM public.attributes a
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END)
          WITH ORDINALITY o(value, ordinality)
       WHERE a.id = p_attribute_id AND (o.value->>'active')::boolean = false
    ), '[]'::jsonb)
  );
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('get_attribute_options', 'options_read', SQLERRM);
END $wm$;
REVOKE ALL ON FUNCTION public.get_attribute_options(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_attribute_options(uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.get_attribute_options(uuid, text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-core-file-3
-- (a) bodies, headers, grants, the old argument lists gone; (b) THE EQUALITY: no market as before, and each
-- scratch market as before while nothing is scoped; (c) each reader with scopes entered
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_u      uuid := gen_random_uuid();
  v_reach1 text;
  v_reach2 text;
  v_c      uuid;
  v_c2     uuid;
  v_a      uuid;
  v_b      uuid;
  v_d      uuid;
  v_city   uuid;
  v_anc    uuid;
  v_region uuid;
  v_fns    text[][];
  v_m      text;
  v_old    jsonb;
  v_new    jsonb;
  v_t_old  text;
  v_t_new  text;
  v_t1     text;
  v_t2     text;
  v_t0     text;
  v_got    text;
  v_svc    text := '{"role":"service_role"}';
  v_user   text;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_fns := ARRAY[
    ['public.get_category_tree_version(text)', '09c5085ab4394aedda79b1b64087934b', 's', 'true', 'true'],
    ['public.my_recent_categories(text)', '9337f7ab46284ebfd8aae8b8aecb8259', 's', 'false', 'true'],
    ['public.get_posting_schema(uuid,text)', '42539e614efdb0de648c33370a42f4dc', 'v', 'false', 'true'],
    ['public.get_attribute_options(uuid,text)', 'fe199c36bf7bfafa36e434c96e96cd14', 'v', 'false', 'true']];
  FOR i IN 1..array_length(v_fns, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = v_fns[i][1]::regprocedure
                      AND md5(replace(p.prosrc, chr(13), '')) = v_fns[i][2]
                      AND p.provolatile = v_fns[i][3]::"char" AND p.prosecdef
                      AND p.proconfig = ARRAY['search_path=public']
                      AND p.pronargdefaults = 1)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fns[i][1]::regprocedure)) x
                   WHERE x.grantee = 0)
       OR has_function_privilege('anon', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][4]::boolean
       OR has_function_privilege('authenticated', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][5]::boolean
       OR NOT has_function_privilege('service_role', v_fns[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-market file 3 proof (a): the body, header or grants of % differ', v_fns[i][1];
    END IF;
  END LOOP;
  IF to_regprocedure('public.get_category_tree_version()') IS NOT NULL
     OR to_regprocedure('public.my_recent_categories()') IS NOT NULL
     OR to_regprocedure('public.get_posting_schema(uuid)') IS NOT NULL
     OR to_regprocedure('public.get_attribute_options(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-market file 3 proof (a): an old argument list is still there';
  END IF;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wm3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_reach1 := 'e2e_mig_wm3a_' || substr(v_hex, 19, 8);
    v_reach2 := 'e2e_mig_wm3b_' || substr(v_hex, 19, 8);
    v_user := json_build_object('sub', v_u::text, 'role', 'authenticated')::text;
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    IF v_m2 IS NULL THEN
      RAISE EXCEPTION 'wider-market file 3 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a
     WHERE a.country_code = v_m1 AND a.level = 'country' AND a.name_en = v_tag || ' one' AND a.name_en LIKE 'e2e-mig-%';
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_m1, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_m1, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c', v_tag || '-c', true, true, 9999) RETURNING id INTO v_c;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c2', v_tag || '-c2', true, true, 9999) RETURNING id INTO v_c2;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_c, 9999), (NULL, v_c2, 9999);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm3_d_' || v_tail, v_tag || ' d', 'single_select', '[{"value":"d1","label_en":"D1"}]'::jsonb)
    RETURNING id INTO v_d;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm3_a_' || v_tail, v_tag || ' a', 'single_select',
            '[{"value":"z","label_en":"Z"},{"value":"x","label_en":"X"},{"value":"y","label_en":"Y"},{"value":"other","label_en":"Other"},{"value":"w","label_en":"W","active":false}]'::jsonb)
    RETURNING id INTO v_a;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm3_b_' || v_tail, v_tag || ' b', 'single_select', '[{"value":"b1","label_en":"B1"}]'::jsonb)
    RETURNING id INTO v_b;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, default_value)
    VALUES (v_c, v_d, 1, NULL), (v_c, v_a, 2, '"y"'::jsonb), (v_c, v_b, 3, NULL), (v_c2, v_b, 1, NULL);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode)
    SELECT gen_random_uuid(), v_u, x.cat, v_city, v_tag || ' ad', 'scratch description', v_m1, 'active',
           now(), now(), now() + interval '10 days', 'contact'
      FROM (VALUES (v_c), (v_c2)) x(cat);

    -- (b) nothing scoped: no market and each scratch market answer as before (a market's own caps come later)
    v_t_old := pg_temp.wm3_old_tree();
    v_t_new := public.get_category_tree_version();
    IF v_t_old IS DISTINCT FROM v_t_new OR public.get_category_tree_version(NULL) IS DISTINCT FROM v_t_old THEN
      RAISE EXCEPTION 'wider-market file 3 proof (b): the tree''s version moved for no market';
    END IF;
    FOREACH v_m IN ARRAY ARRAY[NULL, v_m1, v_m2] LOOP
      PERFORM set_config('request.jwt.claims', v_svc, true);
      PERFORM set_config('door.outer', '', true);
      v_old := pg_temp.wm3_old_schema(v_c);
      PERFORM set_config('door.outer', '', true);
      v_new := public.get_posting_schema(v_c, v_m);
      IF v_old IS DISTINCT FROM v_new OR (v_old -> 'ok') IS NOT NULL THEN
        RAISE EXCEPTION 'wider-market file 3 proof (b): the schema answered % before and % after', v_old, v_new;
      END IF;
      PERFORM set_config('door.outer', '', true);
      v_old := pg_temp.wm3_old_options(v_a);
      PERFORM set_config('door.outer', '', true);
      v_new := public.get_attribute_options(v_a, v_m);
      IF v_old IS DISTINCT FROM v_new OR jsonb_array_length(v_old -> 'options') <> 4 THEN
        RAISE EXCEPTION 'wider-market file 3 proof (b): the options answered % before and % after', v_old, v_new;
      END IF;
      PERFORM set_config('request.jwt.claims', v_user, true);
      PERFORM set_config('door.outer', '', true);
      v_old := pg_temp.wm3_old_recent();
      PERFORM set_config('door.outer', '', true);
      v_new := public.my_recent_categories(v_m);
      IF v_old IS DISTINCT FROM v_new OR jsonb_array_length(v_old -> 'categories') <> 2 THEN
        RAISE EXCEPTION 'wider-market file 3 proof (b): the recent categories answered % before and % after', v_old, v_new;
      END IF;
    END LOOP;

    -- (c) scopes, caps and an order for the two markets
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort, max_cities)
    VALUES (v_reach1, 'reach', v_tag || ' one', 30, true, true, false, 9001, 3),
           (v_reach2, 'reach', v_tag || ' two', 30, true, true, false, 9002, 2);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach)
    VALUES (v_m1, 50, v_reach1), (v_m2, 50, v_reach2);
    UPDATE public.categories SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1)) WHERE id = v_c2 AND name_en LIKE 'e2e-mig-%';
    UPDATE public.attributes
       SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2))
     WHERE id = v_d AND name_en LIKE 'e2e-mig-%';
    UPDATE public.category_attribute_links SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
     WHERE category_id = v_c AND attribute_id = v_b;
    UPDATE public.attributes
       SET options = jsonb_build_array(
             jsonb_build_object('value', 'z', 'label_en', 'Z', 'markets',
               jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2))),
             jsonb_build_object('value', 'x', 'label_en', 'X'),
             jsonb_build_object('value', 'y', 'label_en', 'Y', 'markets',
               jsonb_build_object('only', jsonb_build_array(v_m1))),
             jsonb_build_object('value', 'other', 'label_en', 'Other', 'markets',
               jsonb_build_object('except', jsonb_build_array(v_m2))))
     WHERE id = v_a AND name_en LIKE 'e2e-mig-%';
    PERFORM set_config('request.jwt.claims', v_svc, true);
    PERFORM set_config('door.outer', '', true);
    v_new := public.get_posting_schema(v_c2, v_m2);
    IF v_new #>> '{refusals,0,reason}' IS DISTINCT FROM 'categoryNotInMarket' THEN
      RAISE EXCEPTION 'wider-market file 3 proof (c): a category out of the market answered %', v_new;
    END IF;
    -- the plan block with no market is the old body's
    PERFORM set_config('door.outer', '', true);
    v_old := pg_temp.wm3_old_schema(v_c);
    v_got := '';
    FOREACH v_m IN ARRAY ARRAY[v_m2, v_m1, NULL] LOOP
      PERFORM set_config('door.outer', '', true);
      v_new := public.get_posting_schema(v_c, v_m);
      SELECT v_got || string_agg(replace(replace(e.value ->> 'attr_key', 'e2e_mig_wm3_', ''), '_' || v_tail, '')
                                 || ':' || (e.value ->> 'option_count') || ':' || (e.value ->> 'allow_other')
                                 || ':' || coalesce(e.value ->> 'default_value', '-'), ',' ORDER BY e.n) || ';'
        INTO v_got
        FROM jsonb_array_elements(v_new -> 'attributes') WITH ORDINALITY e(value, n);
      v_got := v_got || coalesce(v_new #>> '{plan,plan}', '-') || ':' || coalesce(v_new #>> '{plan,max_cities}', '-') || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 'a:2:false:-,d:1:false:-;' || v_reach2 || ':2;'
                              || 'd:1:false:-,a:4:true:y,b:1:false:-;' || v_reach1 || ':3;'
                              || 'd:1:false:-,a:4:true:y,b:1:false:-;'
                              || coalesce(v_old #>> '{plan,plan}', '-') || ':'
                              || coalesce(v_old #>> '{plan,max_cities}', '-') || ';' THEN
      RAISE EXCEPTION 'wider-market file 3 proof (c): the schema answered %', v_got;
    END IF;
    v_got := '';
    FOREACH v_m IN ARRAY ARRAY[v_m2, v_m1, NULL] LOOP
      PERFORM set_config('door.outer', '', true);
      v_new := public.get_attribute_options(v_a, v_m);
      IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_new -> 'options') o WHERE o.value ? 'markets') THEN
        RAISE EXCEPTION 'wider-market file 3 proof (c): a scope cell was served';
      END IF;
      SELECT v_got || string_agg(e.value ->> 'value', ',' ORDER BY e.n) || ';' INTO v_got
        FROM jsonb_array_elements(v_new -> 'options') WITH ORDINALITY e(value, n);
    END LOOP;
    IF v_got IS DISTINCT FROM 'x,z;z,x,y,other;z,x,y,other;' THEN
      RAISE EXCEPTION 'wider-market file 3 proof (c): the options answered %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', v_user, true);
    v_got := '';
    FOREACH v_m IN ARRAY ARRAY[v_m2, v_m1, NULL] LOOP
      PERFORM set_config('door.outer', '', true);
      v_new := public.my_recent_categories(v_m);
      v_got := v_got || ((v_new -> 'categories') @> jsonb_build_array(jsonb_build_object('id', v_c)))::text
                     || ((v_new -> 'categories') @> jsonb_build_array(jsonb_build_object('id', v_c2)))::text || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 'truefalse;truetrue;truetrue;' THEN
      RAISE EXCEPTION 'wider-market file 3 proof (c): the recent categories answered %', v_got;
    END IF;
    -- one market's order moves that market's version alone
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_t0 := public.get_category_tree_version();
    v_t1 := public.get_category_tree_version(v_m1);
    v_t2 := public.get_category_tree_version(v_m2);
    INSERT INTO public.country_root_order (country_code, category_id, position, created_by)
    VALUES (v_m2, v_c, 1, gen_random_uuid());
    IF public.get_category_tree_version() IS DISTINCT FROM v_t0
       OR public.get_category_tree_version(v_m1) IS DISTINCT FROM v_t1
       OR public.get_category_tree_version(v_m2) IS NOT DISTINCT FROM v_t2
       OR v_t1 = v_t0 OR v_t1 = v_t2 THEN
      RAISE EXCEPTION 'wider-market file 3 proof (c): the versions after one market''s order';
    END IF;

    RAISE EXCEPTION 'wider-market-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-market-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wm3-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wm3-%') THEN
    RAISE EXCEPTION 'wider-market file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-core-file-3

DROP FUNCTION pg_temp.wm3_old_tree();
DROP FUNCTION pg_temp.wm3_old_recent();
DROP FUNCTION pg_temp.wm3_old_schema(uuid);
DROP FUNCTION pg_temp.wm3_old_options(uuid);

INSERT INTO public.migration_marks (version) VALUES ('20261229140200') ON CONFLICT DO NOTHING;
