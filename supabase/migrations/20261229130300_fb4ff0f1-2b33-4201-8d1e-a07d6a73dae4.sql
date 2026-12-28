-- e2e-areas: posting
-- cursor-wider-market-core, file 4: the line of examples
-- (brief docs/governance/briefs/cursor-wider-market-core.md, contract E7):
--   the lever category_attribute_links.example_use (null, lead or never), the one
--   rule for the question whose answers are a category's examples
--   (category_example_question) and the view of every offered category's line
--   (category_examples_view). Nothing writes example_use here: every link reads
--   null after it.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140200') THEN
    RAISE EXCEPTION 'wider-market file 4: the mark 20261229140200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140300') THEN
    RAISE EXCEPTION 'wider-market file 4: this file is already applied (mark 20261229140300)';
  END IF;
  IF to_regprocedure('public.category_example_question(uuid,text)') IS NOT NULL
     OR to_regprocedure('public.category_examples_view(text)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_attribute a
                 WHERE a.attrelid = 'public.category_attribute_links'::regclass
                   AND a.attname = 'example_use' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'wider-market file 4: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the lever
ALTER TABLE public.category_attribute_links
  ADD COLUMN example_use text
  CONSTRAINT category_attribute_links_example_use_check CHECK (example_use IN ('lead', 'never'));
COMMENT ON COLUMN public.category_attribute_links.example_use IS 'The curator''s word for the category''s line of examples: lead, never, or null (the form''s order).';

-- ------------------------------------------------------------ 2. the question of a category
CREATE FUNCTION public.category_example_question(p_category_id uuid, p_market text)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- a single choice asked of every ad of the category, not one of the price page's questions and not held back;
  -- in the form's order, the first that says lead, else the first
  SELECT l.id
    FROM public.effective_category_links_for(p_category_id, p_market) e
    JOIN public.attributes a ON a.id = e.attribute_id
    JOIN public.category_attribute_links l ON l.id = e.link_id
   WHERE a.attr_type = 'single_select'
     AND (l.visible_when IS NULL OR jsonb_typeof(l.visible_when) = 'null')
     AND public.deal_group(a.attr_key, true) IS NULL
     AND l.example_use IS DISTINCT FROM 'never'
   ORDER BY (l.example_use IS NOT DISTINCT FROM 'lead') DESC, e.scope_rank, e.display_order, a.attr_key
   LIMIT 1
$fn$;
REVOKE ALL ON FUNCTION public.category_example_question(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_example_question(uuid, text) TO service_role;
COMMENT ON FUNCTION public.category_example_question(uuid, text) IS 'The effective link whose answers are the category''s examples in a market, or null.';

-- ------------------------------------------------------------ 3. the lines
CREATE FUNCTION public.category_examples_view(p_market text)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- labels only: no key, no value, no scope and no question's name; a line needs two answers, shows four at most
  WITH cat AS (
    SELECT c.id, public.category_example_question(c.id, p_market) AS link_id
      FROM public.categories c
     WHERE c.is_active AND c.allow_listings AND NOT c.is_catchall
       AND public.category_in_market(c.id, p_market)
  ), line AS (
    SELECT q.id,
           (SELECT jsonb_agg(jsonb_build_object('label_en', t.label_en, 'label_am', t.label_am) ORDER BY t.rnk, t.n)
              FROM (SELECT o.value ->> 'label_en' AS label_en, o.value ->> 'label_am' AS label_am,
                           public.catalog_scope_rank(o.value -> 'markets', p_market) AS rnk, o.n
                      FROM public.category_attribute_links l
                      JOIN public.attributes a ON a.id = l.attribute_id
                     CROSS JOIN LATERAL jsonb_array_elements(
                             CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END)
                           WITH ORDINALITY o(value, n)
                     WHERE l.id = q.link_id
                       AND coalesce((o.value ->> 'active')::boolean, true)
                       AND o.value ->> 'value' <> 'other'
                       AND (l.allowed_options IS NULL OR (o.value ->> 'value') = ANY (l.allowed_options))
                       AND public.catalog_scope_rank(o.value -> 'markets', p_market) IS NOT NULL
                     ORDER BY 3, o.n
                     LIMIT 4) t) AS answers
      FROM cat q
     WHERE q.link_id IS NOT NULL
  ), doc AS (
    SELECT coalesce(jsonb_object_agg(line.id::text, line.answers), '{}'::jsonb) AS lines
      FROM line
     WHERE jsonb_array_length(line.answers) >= 2
  )
  SELECT jsonb_build_object('version', md5(doc.lines::text), 'lines', doc.lines)
    FROM doc
$fn$;
REVOKE ALL ON FUNCTION public.category_examples_view(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_examples_view(text) TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.category_examples_view(text) IS 'Each offered category''s line of example labels for a market, with its version; public.';

-- >>> BEGIN PROOF cursor-wider-market-core-file-4
-- (a) catalog and grants; (b) the question by the form's order, the passed-over kinds, never and lead; (c) the
-- answers of the line; (d) no line; (e) the version
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_c      uuid;
  v_one    uuid;
  v_two    uuid;
  v_catch  uuid;
  v_out    uuid;
  v_bare   uuid;
  v_vw     uuid;
  v_multi  uuid;
  v_price  uuid;
  v_never  uuid;
  v_first  uuid;
  v_late   uuid;
  v_single uuid;
  v_pair   uuid;
  v_lfirst uuid;
  v_llate  uuid;
  v_ask    uuid;
  v_view   jsonb;
  v_again  jsonb;
  v_got    text;
  v_case   jsonb;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a)
  IF NOT EXISTS (SELECT 1 FROM pg_attribute a
                  WHERE a.attrelid = 'public.category_attribute_links'::regclass AND a.attname = 'example_use'
                    AND a.atttypid = 'text'::regtype AND NOT a.attnotnull AND NOT a.attisdropped)
     OR NOT EXISTS (SELECT 1 FROM pg_constraint k
                     WHERE k.conrelid = 'public.category_attribute_links'::regclass
                       AND k.conname = 'category_attribute_links_example_use_check' AND k.contype = 'c') THEN
    RAISE EXCEPTION 'wider-market file 4 proof (a): the column or its check differs';
  END IF;
  IF NOT (SELECT p.provolatile = 's' AND p.prosecdef FROM pg_proc p
           WHERE p.oid = 'public.category_example_question(uuid,text)'::regprocedure)
     OR NOT (SELECT p.provolatile = 's' AND p.prosecdef FROM pg_proc p
              WHERE p.oid = 'public.category_examples_view(text)'::regprocedure)
     OR EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) x
                 WHERE p.oid IN ('public.category_example_question(uuid,text)'::regprocedure,
                                 'public.category_examples_view(text)'::regprocedure) AND x.grantee = 0)
     OR has_function_privilege('anon', 'public.category_example_question(uuid,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.category_example_question(uuid,text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.category_example_question(uuid,text)', 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.category_examples_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.category_examples_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.category_examples_view(text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-market file 4 proof (a): a header or a grant differs';
  END IF;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wm4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    IF v_m2 IS NULL THEN
      RAISE EXCEPTION 'wider-market file 4 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c', v_tag || '-c', true, true, 9999) RETURNING id INTO v_c;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' one', v_tag || '-one', true, true, 9999) RETURNING id INTO v_one;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' two', v_tag || '-two', true, true, 9999) RETURNING id INTO v_two;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, is_catchall)
    VALUES (v_tag || ' all', v_tag || '-all', true, true, 9999, true) RETURNING id INTO v_catch;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' out', v_tag || '-out', true, true, 9999, jsonb_build_object('only', jsonb_build_array(v_m1)))
    RETURNING id INTO v_out;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' bare', v_tag || '-bare', true, true, 9999) RETURNING id INTO v_bare;

    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_v_' || v_tail, v_tag || ' v', 'single_select',
            '[{"value":"a","label_en":"VA"},{"value":"b","label_en":"VB"}]'::jsonb) RETURNING id INTO v_vw;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_m_' || v_tail, v_tag || ' m', 'multi_select',
            '[{"value":"a","label_en":"MA"},{"value":"b","label_en":"MB"}]'::jsonb) RETURNING id INTO v_multi;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('unit_of_sale-' || v_tail, v_tag || ' unit', 'single_select',
            '[{"value":"a","label_en":"UA"},{"value":"b","label_en":"UB"}]'::jsonb) RETURNING id INTO v_price;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_n_' || v_tail, v_tag || ' n', 'single_select',
            '[{"value":"a","label_en":"NA"},{"value":"b","label_en":"NB"}]'::jsonb) RETURNING id INTO v_never;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_f_' || v_tail, v_tag || ' f', 'single_select',
            jsonb_build_array(
              jsonb_build_object('value', 'a', 'label_en', 'A', 'markets',
                jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2))),
              jsonb_build_object('value', 'b', 'label_en', 'B', 'active', false),
              jsonb_build_object('value', 'c', 'label_en', 'C', 'label_am', 'am c'),
              jsonb_build_object('value', 'other', 'label_en', 'Other'),
              jsonb_build_object('value', 'e', 'label_en', 'E'),
              jsonb_build_object('value', 'f', 'label_en', 'F', 'markets',
                jsonb_build_object('only', jsonb_build_array(v_m2))),
              jsonb_build_object('value', 'd', 'label_en', 'D'),
              jsonb_build_object('value', 'g', 'label_en', 'G'))) RETURNING id INTO v_first;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_l_' || v_tail, v_tag || ' l', 'single_select',
            '[{"value":"p","label_en":"P"},{"value":"q","label_en":"Q"}]'::jsonb) RETURNING id INTO v_late;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_s_' || v_tail, v_tag || ' s', 'single_select', '[{"value":"x","label_en":"X"}]'::jsonb)
    RETURNING id INTO v_single;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm4_t_' || v_tail, v_tag || ' t', 'single_select',
            jsonb_build_array(jsonb_build_object('value', 'y', 'label_en', 'Y'),
              jsonb_build_object('value', 'z', 'label_en', 'Z', 'markets',
                jsonb_build_object('only', jsonb_build_array(v_m1))))) RETURNING id INTO v_pair;

    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_c, v_vw, 1), (v_c, v_multi, 2), (v_c, v_price, 3),
           (v_one, v_single, 1), (v_two, v_pair, 1), (v_catch, v_late, 1), (v_out, v_late, 1);
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, example_use)
    VALUES (v_c, v_never, 4, 'never');
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, allowed_options)
    VALUES (v_c, v_first, 5, ARRAY['a', 'b', 'c', 'other', 'f', 'd', 'g']) RETURNING id INTO v_lfirst;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_c, v_late, 6) RETURNING id INTO v_llate;
    UPDATE public.category_attribute_links
       SET visible_when = jsonb_build_object('key', 'e2e_mig_wm4_f_' || v_tail, 'in', jsonb_build_array('c'))
     WHERE category_id = v_c AND attribute_id = v_vw;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_c, 9999), (NULL, v_one, 9999), (NULL, v_two, 9999), (NULL, v_catch, 9999), (NULL, v_out, 9999),
           (NULL, v_bare, 9999);

    BEGIN
      UPDATE public.category_attribute_links SET example_use = 'maybe' WHERE id = v_llate;
      RAISE EXCEPTION 'wider-market file 4 proof (a): the check took an unknown word';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;

    -- (b) the form's order: the question shown only under an answer, the several-choice one, the price page's
    -- one and the never one are passed over
    v_ask := public.category_example_question(v_c, v_m1);
    IF v_ask IS DISTINCT FROM v_lfirst THEN
      RAISE EXCEPTION 'wider-market file 4 proof (b): the question by order is %', v_ask;
    END IF;

    -- (c) the answers: scoped away, retired, other and outside the list left out; also after own; four at most
    FOR v_case IN SELECT x.value FROM jsonb_array_elements(jsonb_build_array(
        jsonb_build_object('m', v_m1, 'want', 'A,C,D,G'), jsonb_build_object('m', v_m2, 'want', 'C,F,D,G'),
        jsonb_build_object('want', 'A,C,F,D'))) x LOOP
      v_view := public.category_examples_view(v_case ->> 'm');
      SELECT string_agg(t.v ->> 'label_en', ',' ORDER BY t.n) INTO v_got
        FROM jsonb_array_elements(v_view -> 'lines' -> v_c::text) WITH ORDINALITY t(v, n);
      IF v_got IS DISTINCT FROM v_case ->> 'want' THEN
        RAISE EXCEPTION 'wider-market file 4 proof (c): % answered % and not %', v_case ->> 'm', v_got, v_case ->> 'want';
      END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_view) k(k) WHERE k.k NOT IN ('version', 'lines'))
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_view -> 'lines' -> v_c::text) x
                   CROSS JOIN LATERAL jsonb_object_keys(x.value) k(k) WHERE k.k NOT IN ('label_en', 'label_am'))
       OR (v_view -> 'lines' -> v_c::text -> 1) IS DISTINCT FROM '{"label_en":"C","label_am":"am c"}'::jsonb
       OR (v_view -> 'lines' -> v_c::text -> 0) IS DISTINCT FROM '{"label_en":"A","label_am":null}'::jsonb THEN
      RAISE EXCEPTION 'wider-market file 4 proof (c): the line holds %', v_view -> 'lines' -> v_c::text;
    END IF;

    -- (d) no line: one answer, two of which one is for the other market, a catch-all, a category out of the
    -- market and one with no question
    v_view := public.category_examples_view(v_m2);
    IF (v_view -> 'lines') ?| ARRAY[v_one::text, v_two::text, v_catch::text, v_out::text, v_bare::text] THEN
      RAISE EXCEPTION 'wider-market file 4 proof (d): a category with no line has one';
    END IF;
    v_view := public.category_examples_view(v_m1);
    IF NOT ((v_view -> 'lines') ?& ARRAY[v_two::text, v_out::text])
       OR (v_view -> 'lines') ?| ARRAY[v_one::text, v_catch::text, v_bare::text] THEN
      RAISE EXCEPTION 'wider-market file 4 proof (d): the first market''s lines differ';
    END IF;
    v_view := public.category_examples_view(NULL);
    IF NOT ((v_view -> 'lines') ?& ARRAY[v_c::text, v_two::text, v_out::text]) THEN
      RAISE EXCEPTION 'wider-market file 4 proof (d): no market does not answer every market''s lines';
    END IF;

    -- (b) again: lead is taken before an earlier question
    UPDATE public.category_attribute_links SET example_use = 'lead' WHERE id = v_llate;
    v_ask := public.category_example_question(v_c, v_m1);
    v_view := public.category_examples_view(v_m1);
    SELECT string_agg(t.v ->> 'label_en', ',' ORDER BY t.n) INTO v_got
      FROM jsonb_array_elements(v_view -> 'lines' -> v_c::text) WITH ORDINALITY t(v, n);
    IF v_ask IS DISTINCT FROM v_llate OR v_got IS DISTINCT FROM 'P,Q' THEN
      RAISE EXCEPTION 'wider-market file 4 proof (b): lead gave % %', v_ask, v_got;
    END IF;

    -- (e) the version holds for an unchanged catalogue and moves with a label
    v_again := public.category_examples_view(v_m1);
    IF v_again ->> 'version' IS DISTINCT FROM v_view ->> 'version'
       OR v_view ->> 'version' IS DISTINCT FROM md5((v_view -> 'lines')::text) THEN
      RAISE EXCEPTION 'wider-market file 4 proof (e): the version of an unchanged catalogue moved';
    END IF;
    UPDATE public.attributes
       SET options = '[{"value":"p","label_en":"PP"},{"value":"q","label_en":"Q"}]'::jsonb
     WHERE id = v_late AND name_en LIKE 'e2e-mig-%';
    v_again := public.category_examples_view(v_m1);
    IF v_again ->> 'version' IS NOT DISTINCT FROM v_view ->> 'version' THEN
      RAISE EXCEPTION 'wider-market file 4 proof (e): a changed label did not move the version';
    END IF;

    RAISE EXCEPTION 'wider-market-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-market-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wm4-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE name_en LIKE 'e2e-mig-wm4-%') THEN
    RAISE EXCEPTION 'wider-market file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-core-file-4

INSERT INTO public.migration_marks (version) VALUES ('20261229140300') ON CONFLICT DO NOTHING;
