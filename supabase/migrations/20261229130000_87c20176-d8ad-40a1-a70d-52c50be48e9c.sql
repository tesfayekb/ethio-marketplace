-- e2e-areas: posting, admin-categories, admin-attributes
-- cursor-wider-market-core, file 1: the scope and its resolver
-- (brief docs/governance/briefs/cursor-wider-market-core.md, contracts E1 and E2):
--   one scope shape (catalog_scope_ok) in four homes (categories.market_scope,
--   attributes.market_scope, category_attribute_links.market_scope and the cell
--   `markets` of an option), one resolver (catalog_scope_rank), one write check
--   (catalog_scope_write), a category's place in a market (category_scope,
--   category_in_market) and the category list's view (category_market_view).
-- Nothing is scoped by this file: every row's scope is null after it.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229120200') THEN
    RAISE EXCEPTION 'wider-market file 1: the mark 20261229120200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140000') THEN
    RAISE EXCEPTION 'wider-market file 1: this file is already applied (mark 20261229140000)';
  END IF;
  IF to_regprocedure('public.catalog_scope_rank(jsonb,text)') IS NOT NULL
     OR to_regprocedure('public.catalog_scope_ok(jsonb)') IS NOT NULL
     OR to_regprocedure('public.category_market_view(text)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_attribute a
                 WHERE a.attrelid IN ('public.categories'::regclass, 'public.attributes'::regclass,
                                      'public.category_attribute_links'::regclass)
                   AND a.attname = 'market_scope' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'wider-market file 1: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the four homes
ALTER TABLE public.categories ADD COLUMN market_scope jsonb;
ALTER TABLE public.attributes ADD COLUMN market_scope jsonb;
ALTER TABLE public.category_attribute_links ADD COLUMN market_scope jsonb;
COMMENT ON COLUMN public.categories.market_scope IS 'The markets that list this category (catalog_scope_ok); null = every market.';
COMMENT ON COLUMN public.attributes.market_scope IS 'The markets that ask this question wherever it is linked; null = every market.';
COMMENT ON COLUMN public.category_attribute_links.market_scope IS 'The markets that ask this question on this category; null = every market.';

-- ------------------------------------------------------------ 2. the shape and the resolver
CREATE FUNCTION public.catalog_scope_ok(p_scope jsonb)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $fn$
DECLARE
  v_list jsonb;
BEGIN
  -- SQL NULL (or no cell) is every market
  IF p_scope IS NULL THEN
    RETURN true;
  END IF;
  IF jsonb_typeof(p_scope) <> 'object' THEN
    RETURN false;
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(p_scope) x(k) WHERE x.k NOT IN ('only', 'also', 'except'))
     OR (p_scope ? 'only') = (p_scope ? 'except')
     OR ((p_scope ? 'also') AND NOT (p_scope ? 'only')) THEN
    RETURN false;
  END IF;
  FOR v_list IN SELECT e.value FROM jsonb_each(p_scope) e LOOP
    IF jsonb_typeof(v_list) <> 'array' THEN
      RETURN false;
    END IF;
    IF jsonb_array_length(v_list) = 0
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_list) x
                   WHERE jsonb_typeof(x.value) <> 'string' OR NOT public.is_country_code(x.value #>> '{}'))
       OR (SELECT count(*) <> count(DISTINCT x.value) FROM jsonb_array_elements(v_list) x) THEN
      RETURN false;
    END IF;
  END LOOP;
  IF p_scope ? 'also' THEN
    RETURN NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(p_scope -> 'also') x
                        WHERE (p_scope -> 'only') ? x.value);
  END IF;
  RETURN true;
END
$fn$;
REVOKE ALL ON FUNCTION public.catalog_scope_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_ok(jsonb) TO service_role;
COMMENT ON FUNCTION public.catalog_scope_ok(jsonb) IS 'The one definition of a good catalogue scope: {"only":[..],"also":[..]} or {"except":[..]}, or null.';

CREATE FUNCTION public.catalog_scope_rank(p_scope jsonb, p_market text)
RETURNS smallint
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $fn$
  -- null = not offered there; 0 = the market's own; 1 = also listed, ordered after its own. A null market is
  -- "no market given" (no scope applied); any other text is compared as it is with the codes a scope names.
  SELECT (CASE
    WHEN p_market IS NULL OR p_scope IS NULL THEN 0
    WHEN p_scope ? 'only' THEN
      CASE WHEN (p_scope -> 'only') ? p_market THEN 0
           WHEN coalesce(p_scope -> 'also', '[]'::jsonb) ? p_market THEN 1 END
    WHEN coalesce(p_scope -> 'except', '[]'::jsonb) ? p_market THEN NULL
    ELSE 0
  END)::smallint
$fn$;
REVOKE ALL ON FUNCTION public.catalog_scope_rank(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_rank(jsonb, text) TO service_role;
COMMENT ON FUNCTION public.catalog_scope_rank(jsonb, text) IS 'The one resolver of a catalogue scope for a market; reads no table.';

-- ------------------------------------------------------------ 3. the write check
CREATE FUNCTION public.catalog_scope_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
DECLARE
  v_scopes jsonb[] := '{}';
  v_scope  jsonb;
BEGIN
  IF NEW.market_scope IS NOT NULL THEN
    v_scopes := ARRAY[NEW.market_scope];
  END IF;
  IF TG_TABLE_NAME = 'attributes' THEN
    IF jsonb_typeof(NEW.options) = 'array' THEN
      v_scopes := v_scopes || ARRAY(
        SELECT o.value -> 'markets' FROM jsonb_array_elements(NEW.options) o
         WHERE jsonb_typeof(o.value) = 'object' AND o.value ? 'markets');
    END IF;
  END IF;
  IF cardinality(v_scopes) = 0 THEN
    RETURN NEW;
  END IF;
  FOREACH v_scope IN ARRAY v_scopes LOOP
    IF NOT public.catalog_scope_ok(v_scope) THEN
      PERFORM public.door_refuse('badValue', 'market_scope');
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_each(v_scope) e
                CROSS JOIN LATERAL jsonb_array_elements_text(e.value) c(code)
                WHERE NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code)) THEN
      PERFORM public.door_refuse('badValue', 'market_scope');
    END IF;
  END LOOP;
  -- the price page's questions are asked in every market: no scope on the question or on a link of it
  IF NEW.market_scope IS NOT NULL THEN
    IF TG_TABLE_NAME = 'attributes' THEN
      IF public.deal_group(NEW.attr_key, true) IS NOT NULL THEN
        PERFORM public.door_refuse('badValue', 'market_scope');
      END IF;
    ELSIF TG_TABLE_NAME = 'category_attribute_links' THEN
      IF EXISTS (SELECT 1 FROM public.attributes a
                  WHERE a.id = NEW.attribute_id AND public.deal_group(a.attr_key, true) IS NOT NULL) THEN
        PERFORM public.door_refuse('badValue', 'market_scope');
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END
$trigger$;
REVOKE ALL ON FUNCTION public.catalog_scope_write() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_write() TO service_role;

CREATE TRIGGER categories_market_scope_write
  BEFORE INSERT OR UPDATE OF market_scope ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.catalog_scope_write();
CREATE TRIGGER attributes_market_scope_write
  BEFORE INSERT OR UPDATE OF market_scope, options ON public.attributes
  FOR EACH ROW EXECUTE FUNCTION public.catalog_scope_write();
CREATE TRIGGER category_attribute_links_market_scope_write
  BEFORE INSERT OR UPDATE OF market_scope ON public.category_attribute_links
  FOR EACH ROW EXECUTE FUNCTION public.catalog_scope_write();

-- ------------------------------------------------------------ 4. a category's scope and place
CREATE FUNCTION public.category_scope(p_category_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the column; while it is null, the category's exclusion rows read as {"except": [...]}
  SELECT coalesce(c.market_scope,
                  (SELECT jsonb_build_object('except', jsonb_agg(x.country_code ORDER BY x.country_code))
                     FROM public.category_country_exclusions x
                    WHERE x.category_id = c.id
                   HAVING count(*) > 0))
    FROM public.categories c
   WHERE c.id = p_category_id
$fn$;
REVOKE ALL ON FUNCTION public.category_scope(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_scope(uuid) TO service_role;

CREATE FUNCTION public.category_in_market(p_category_id uuid, p_market text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- its own scope ranks, and it is a root or a chain of parents, by any pointer, each in the market, reaches a
  -- root (bounded as effective_category_links bounds its walk)
  WITH RECURSIVE up(id, depth) AS (
    SELECT p_category_id, 0
     WHERE p_market IS NOT NULL
    UNION
    SELECT t.parent_id, u.depth + 1
      FROM up u
      JOIN public.category_tree_pointers t ON t.child_id = u.id
     WHERE t.parent_id IS NOT NULL
       AND u.depth < 10
       AND public.cat_primary_parent(u.id) IS NOT NULL
       AND public.catalog_scope_rank(public.category_scope(t.parent_id), p_market) IS NOT NULL
  )
  SELECT p_market IS NULL
      OR (public.catalog_scope_rank(public.category_scope(p_category_id), p_market) IS NOT NULL
          AND EXISTS (SELECT 1 FROM up u WHERE public.cat_primary_parent(u.id) IS NULL))
$fn$;
REVOKE ALL ON FUNCTION public.category_in_market(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_in_market(uuid, text) TO service_role;
COMMENT ON FUNCTION public.category_in_market(uuid, text) IS 'The one rule for whether a category is offered in a market; true for no market.';

CREATE FUNCTION public.category_market_view(p_market text)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH act AS (
    SELECT c.id, public.category_in_market(c.id, p_market) AS offered
      FROM public.categories c
     WHERE c.is_active AND p_market IS NOT NULL
  )
  SELECT jsonb_build_object(
    'hidden', coalesce((SELECT jsonb_agg(a.id::text ORDER BY a.id::text) FROM act a WHERE NOT a.offered), '[]'::jsonb),
    'also', coalesce((SELECT jsonb_agg(a.id::text ORDER BY a.id::text) FROM act a
                       WHERE a.offered
                         AND public.catalog_scope_rank(public.category_scope(a.id), p_market) = 1), '[]'::jsonb),
    'root_order', coalesce((SELECT jsonb_agg(o.category_id::text ORDER BY o.position, o.category_id)
                              FROM public.country_root_order o
                             WHERE o.country_code = p_market), '[]'::jsonb))
$fn$;
REVOKE ALL ON FUNCTION public.category_market_view(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_market_view(text) TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.category_market_view(text) IS 'The category list of a market: hidden ids, also-listed ids and the market''s root order; public.';

-- >>> BEGIN PROOF cursor-wider-market-core-file-1
-- (a) catalog and grants; (b) the shape; (c) the resolver; (d) the write check on the four homes and the price
-- page's questions; (e) a category's place, the exclusion rows and the view
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_m3     text;
  v_fns    text[][];
  v_cases  jsonb;
  v_case   jsonb;
  v_home   text;
  v_root   uuid;
  v_child  uuid;
  v_root2  uuid;
  v_dual   uuid;
  v_exc    uuid;
  v_also   uuid;
  v_exrow  uuid;
  v_attr   uuid;
  v_price  uuid;
  v_link   uuid;
  v_plink  uuid;
  v_id     uuid;
  v_view   jsonb;
  v_got    text;
  v_in     boolean;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_fns := ARRAY[
    ['public.catalog_scope_ok(jsonb)', 'i', 'false', 'false'],
    ['public.catalog_scope_rank(jsonb,text)', 'i', 'false', 'false'],
    ['public.catalog_scope_write()', 'v', 'true', 'false'],
    ['public.category_scope(uuid)', 's', 'true', 'false'],
    ['public.category_in_market(uuid,text)', 's', 'true', 'false'],
    ['public.category_market_view(text)', 's', 'true', 'true']];
  FOR i IN 1..array_length(v_fns, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p
                    WHERE p.oid = v_fns[i][1]::regprocedure AND p.provolatile = v_fns[i][2]::"char"
                      AND p.prosecdef = v_fns[i][3]::boolean)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fns[i][1]::regprocedure)) a
                   WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][4]::boolean
       OR has_function_privilege('authenticated', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][4]::boolean
       OR NOT has_function_privilege('service_role', v_fns[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-market file 1 proof (a): the header or grants of % differ', v_fns[i][1];
    END IF;
  END LOOP;
  SELECT string_agg(c.relname || ':' || t.tgtype || ':' || (
           SELECT string_agg(a.attname, '+' ORDER BY a.attname)
             FROM pg_attribute a WHERE a.attrelid = t.tgrelid AND a.attnum = ANY (t.tgattr::int2[])), ',' ORDER BY c.relname)
    INTO v_got
    FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid
   WHERE t.tgfoid = 'public.catalog_scope_write()'::regprocedure AND t.tgenabled = 'O';
  IF v_got IS DISTINCT FROM 'attributes:23:market_scope+options,categories:23:market_scope,category_attribute_links:23:market_scope' THEN
    RAISE EXCEPTION 'wider-market file 1 proof (a): the write check''s triggers are %', v_got;
  END IF;
  IF (SELECT count(*) FROM pg_attribute a
       WHERE a.attrelid IN ('public.categories'::regclass, 'public.attributes'::regclass,
                            'public.category_attribute_links'::regclass)
         AND a.attname = 'market_scope' AND a.atttypid = 'jsonb'::regtype AND NOT a.attnotnull) <> 3 THEN
    RAISE EXCEPTION 'wider-market file 1 proof (a): a market_scope column is missing or not a nullable jsonb';
  END IF;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wm1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    v_m3 := v_free[3];
    IF v_m3 IS NULL THEN
      RAISE EXCEPTION 'wider-market file 1 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    -- (b) the shape: each bad form, and the good ones
    v_cases := jsonb_build_array(
      jsonb_build_object('v', '{}'::jsonb, 'ok', false),
      jsonb_build_object('v', '[]'::jsonb, 'ok', false),
      jsonb_build_object('v', 'null'::jsonb, 'ok', false),
      jsonb_build_object('v', to_jsonb(v_m1), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', '[]'::jsonb), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', v_m1), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(lower(v_m1))), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1, v_m1)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(1)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('also', jsonb_build_array(v_m1)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('except', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1), 'except', jsonb_build_array(v_m2)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m1)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1), 'more', jsonb_build_array(v_m2)), 'ok', false),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1)), 'ok', true),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)), 'ok', true),
      jsonb_build_object('v', jsonb_build_object('except', jsonb_build_array(v_m1, v_m2)), 'ok', true));
    FOR v_case IN SELECT e.value FROM jsonb_array_elements(v_cases) e LOOP
      v_in := public.catalog_scope_ok(v_case -> 'v');
      IF v_in IS DISTINCT FROM (v_case ->> 'ok')::boolean THEN
        RAISE EXCEPTION 'wider-market file 1 proof (b): catalog_scope_ok(%) answered %', v_case -> 'v', v_in;
      END IF;
    END LOOP;
    IF public.catalog_scope_ok(NULL) IS NOT TRUE THEN
      RAISE EXCEPTION 'wider-market file 1 proof (b): no scope is not good';
    END IF;

    -- (c) the resolver: no market, no scope, only, also, except, the empty text and a text that is no code
    v_got := concat_ws(',',
      coalesce(public.catalog_scope_rank(NULL, v_m1)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1)), NULL)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1)), v_m1)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1)), v_m2)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)), v_m2)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)), v_m3)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('except', jsonb_build_array(v_m2)), v_m2)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('except', jsonb_build_array(v_m2)), v_m1)::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1)), '')::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('except', jsonb_build_array(v_m1)), '')::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('only', jsonb_build_array(v_m1)), lower(v_m1) || ' x')::text, '-'),
      coalesce(public.catalog_scope_rank(jsonb_build_object('except', jsonb_build_array(v_m1)), lower(v_m1) || ' x')::text, '-'));
    IF v_got IS DISTINCT FROM '0,0,0,-,1,-,-,0,-,0,-,0' THEN
      RAISE EXCEPTION 'wider-market file 1 proof (c): the resolver answered %', v_got;
    END IF;

    -- (d) the write check on the four homes
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_root;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm1_' || v_tail, v_tag, 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_root, v_attr, 1) RETURNING id INTO v_link;
    v_cases := jsonb_build_array(
      jsonb_build_object('v', jsonb_build_object('only', '[]'::jsonb), 'want', 'badValue:market_scope'),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m3)), 'want', 'badValue:market_scope'),
      jsonb_build_object('v', jsonb_build_object('except', jsonb_build_array(v_m1, v_m3)), 'want', 'badValue:market_scope'),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)), 'want', 'stored'),
      jsonb_build_object('want', 'stored'));
    FOREACH v_home IN ARRAY ARRAY['category', 'attribute', 'link', 'option'] LOOP
      FOR v_case IN SELECT e.value FROM jsonb_array_elements(v_cases) e LOOP
        v_got := 'stored';
        BEGIN
          PERFORM set_config('door.outer', '', true);
          IF v_home = 'category' THEN
            UPDATE public.categories SET market_scope = v_case -> 'v' WHERE id = v_root AND name_en LIKE 'e2e-mig-%';
          ELSIF v_home = 'attribute' THEN
            UPDATE public.attributes SET market_scope = v_case -> 'v' WHERE id = v_attr AND name_en LIKE 'e2e-mig-%';
          ELSIF v_home = 'link' THEN
            UPDATE public.category_attribute_links SET market_scope = v_case -> 'v' WHERE id = v_link;
          ELSE
            UPDATE public.attributes
               SET options = jsonb_build_array(jsonb_strip_nulls(
                     jsonb_build_object('value', 'a', 'label_en', 'A', 'markets', v_case -> 'v')))
             WHERE id = v_attr AND name_en LIKE 'e2e-mig-%';
          END IF;
        EXCEPTION WHEN SQLSTATE 'P0D01' THEN
          v_got := SQLERRM;
        END;
        IF v_got IS DISTINCT FROM v_case ->> 'want' THEN
          RAISE EXCEPTION 'wider-market file 1 proof (d): % took % and answered %', v_home, v_case -> 'v', v_got;
        END IF;
      END LOOP;
    END LOOP;
    -- the price page's question and its link take no scope; one of its options may hold the cell
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('unit_of_sale-' || v_tail, v_tag || ' unit', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb)
    RETURNING id INTO v_price;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_root, v_price, 2) RETURNING id INTO v_plink;
    v_got := '';
    FOREACH v_home IN ARRAY ARRAY['attribute', 'link'] LOOP
      BEGIN
        PERFORM set_config('door.outer', '', true);
        IF v_home = 'attribute' THEN
          UPDATE public.attributes SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
           WHERE id = v_price AND name_en LIKE 'e2e-mig-%';
        ELSE
          UPDATE public.category_attribute_links SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
           WHERE id = v_plink;
        END IF;
        v_got := v_got || v_home || ':stored ';
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_got := v_got || v_home || ':' || SQLERRM || ' ';
      END;
    END LOOP;
    UPDATE public.attributes
       SET options = jsonb_build_array(jsonb_build_object('value', 'a', 'label_en', 'A',
                       'markets', jsonb_build_object('only', jsonb_build_array(v_m1))))
     WHERE id = v_price AND name_en LIKE 'e2e-mig-%';
    IF v_got IS DISTINCT FROM 'attribute:badValue:market_scope link:badValue:market_scope ' THEN
      RAISE EXCEPTION 'wider-market file 1 proof (d): the price page''s question answered %', v_got;
    END IF;

    -- (e) a category's place: a root for one market, its child, a child with a second parent that is in, a root
    -- with no scope, an except, an also and an exclusion row
    UPDATE public.categories SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1)) WHERE id = v_root AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c', v_tag || '-c', true, true, 1) RETURNING id INTO v_child;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' r', v_tag || '-r', true, true, 9999) RETURNING id INTO v_root2;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' d', v_tag || '-d', true, true, 2) RETURNING id INTO v_dual;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' e', v_tag || '-e', true, true, 9999, jsonb_build_object('except', jsonb_build_array(v_m2)))
    RETURNING id INTO v_exc;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' g', v_tag || '-g', true, true, 9999,
            jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)))
    RETURNING id INTO v_also;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' x', v_tag || '-x', true, true, 9999) RETURNING id INTO v_exrow;
    INSERT INTO public.category_country_exclusions (category_id, country_code, created_by)
    VALUES (v_exrow, v_m2, gen_random_uuid());
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_root, 9999), (v_root, v_child, 1), (NULL, v_root2, 9999), (v_root, v_dual, 2),
           (NULL, v_exc, 9999), (NULL, v_also, 9999), (NULL, v_exrow, 9999);
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (v_root2, v_dual, 1);
    v_got := '';
    FOREACH v_id IN ARRAY ARRAY[v_root, v_child, v_dual, v_root2, v_exc, v_also, v_exrow] LOOP
      v_got := v_got || CASE WHEN public.category_in_market(v_id, v_m2) THEN 't' ELSE 'f' END
                     || CASE WHEN public.category_in_market(v_id, v_m1) THEN 't' ELSE 'f' END
                     || CASE WHEN public.category_in_market(v_id, NULL) THEN 't' ELSE 'f' END || ',';
    END LOOP;
    IF v_got IS DISTINCT FROM 'ftt,ftt,ttt,ttt,ftt,ttt,ftt,' THEN
      RAISE EXCEPTION 'wider-market file 1 proof (e): the places are %', v_got;
    END IF;
    v_got := concat_ws(',', public.category_in_market(v_child, ''), public.category_in_market(v_exc, ''),
                            public.category_in_market(v_dual, ''));
    IF v_got IS DISTINCT FROM 'f,t,t' THEN
      RAISE EXCEPTION 'wider-market file 1 proof (e): the empty market sees %', v_got;
    END IF;
    IF public.category_scope(v_exrow) IS DISTINCT FROM jsonb_build_object('except', jsonb_build_array(v_m2))
       OR public.category_scope(v_child) IS NOT NULL THEN
      RAISE EXCEPTION 'wider-market file 1 proof (e): an exclusion row reads %', public.category_scope(v_exrow);
    END IF;
    INSERT INTO public.country_root_order (country_code, category_id, position, created_by)
    VALUES (v_m2, v_root2, 1, gen_random_uuid()), (v_m2, v_also, 2, gen_random_uuid());
    v_view := public.category_market_view(v_m2);
    FOREACH v_id IN ARRAY ARRAY[v_root, v_child, v_dual, v_root2, v_exc, v_also, v_exrow] LOOP
      v_in := public.category_in_market(v_id, v_m2);
      IF ((v_view -> 'hidden') ? v_id::text) IS DISTINCT FROM NOT v_in THEN
        RAISE EXCEPTION 'wider-market file 1 proof (e): the view and the rule differ on %', v_id;
      END IF;
      IF ((v_view -> 'also') ? v_id::text) IS DISTINCT FROM (v_id = v_also) THEN
        RAISE EXCEPTION 'wider-market file 1 proof (e): the also list is %', v_view -> 'also';
      END IF;
    END LOOP;
    IF v_view -> 'root_order' IS DISTINCT FROM jsonb_build_array(v_root2::text, v_also::text) THEN
      RAISE EXCEPTION 'wider-market file 1 proof (e): the root order is %', v_view -> 'root_order';
    END IF;
    v_view := public.category_market_view(v_m1);
    IF (v_view -> 'also') ? v_also::text OR v_view -> 'root_order' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'wider-market file 1 proof (e): the first market''s view is %', v_view;
    END IF;
    IF public.category_market_view(NULL)
       IS DISTINCT FROM '{"hidden":[],"also":[],"root_order":[]}'::jsonb THEN
      RAISE EXCEPTION 'wider-market file 1 proof (e): no market answered %', public.category_market_view(NULL);
    END IF;

    RAISE EXCEPTION 'wider-market-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-market-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wm1-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE name_en LIKE 'e2e-mig-wm1-%') THEN
    RAISE EXCEPTION 'wider-market file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-core-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261229140000') ON CONFLICT DO NOTHING;
