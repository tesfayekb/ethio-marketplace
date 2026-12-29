-- e2e-areas: categories, posting
-- cursor-wider-market-files, file 14: the two whole-catalogue readers answer from a held answer (contract S6)
-- (brief docs/governance/briefs/cursor-wider-market-files.md, INC-1962):
--   the table catalogue_market_answers (service only); today's two bodies move unchanged into
--   category_market_view_build and category_examples_view_build; catalogue_answer_version and
--   catalogue_held_answer hold them; category_market_view and category_examples_view keep their names, argument and
--   answers and become VOLATILE; category_examples_view opens to anon and authenticated again.
-- Chained after file 13 (mark 20261229161200).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161200') THEN
    RAISE EXCEPTION 'wider-files file 14: the mark 20261229161200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161300') THEN
    RAISE EXCEPTION 'wider-files file 14: this file is already applied (mark 20261229161300)';
  END IF;
  IF to_regclass('public.catalogue_market_answers') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-files file 14: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_market_view(text)'::regprocedure)
     IS DISTINCT FROM '74021d3972d0adbe1d9ba76b18693f87' THEN
    RAISE EXCEPTION 'wider-files file 14: the live category_market_view is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_examples_view(text)'::regprocedure)
     IS DISTINCT FROM '60bca40b62b57a35b65618a7c8c1c391' THEN
    RAISE EXCEPTION 'wider-files file 14: the live category_examples_view is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the hold
CREATE TABLE public.catalogue_market_answers (
  kind       text NOT NULL CHECK (kind IN ('market_view', 'examples')),
  market     text REFERENCES public.markets (country_code) ON DELETE CASCADE,
  shared     text CHECK (shared IN ('none', 'unknown')),
  version    text NOT NULL,
  answer     jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT catalogue_market_answers_one_home CHECK ((market IS NULL) = (shared IS NOT NULL)),
  CONSTRAINT catalogue_market_answers_key UNIQUE NULLS NOT DISTINCT (market, kind, shared)
);
REVOKE ALL ON TABLE public.catalogue_market_answers FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.catalogue_market_answers TO service_role;
ALTER TABLE public.catalogue_market_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY catalogue_market_answers_deny_select ON public.catalogue_market_answers
  FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY catalogue_market_answers_deny_insert ON public.catalogue_market_answers
  FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY catalogue_market_answers_deny_update ON public.catalogue_market_answers
  FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY catalogue_market_answers_deny_delete ON public.catalogue_market_answers
  FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER catalogue_market_answers_updated_at BEFORE UPDATE ON public.catalogue_market_answers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
COMMENT ON TABLE public.catalogue_market_answers IS
  'The held answers of category_market_view and category_examples_view. Each reader names a form number that is part of the version: a migration that changes what a builder answers raises it.';

-- ------------------------------------------------------------ 2. the builders: today's two bodies, unchanged
CREATE OR REPLACE FUNCTION public.category_market_view_build(p_market text)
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
REVOKE ALL ON FUNCTION public.category_market_view_build(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_market_view_build(text) TO service_role;

CREATE OR REPLACE FUNCTION public.category_examples_view_build(p_market text)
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
REVOKE ALL ON FUNCTION public.category_examples_view_build(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_examples_view_build(text) TO service_role;

-- ------------------------------------------------------------ 3. the version and the held answer
CREATE OR REPLACE FUNCTION public.catalogue_answer_version(p_form integer, p_market text)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $version$
  -- every row of the three tables with the version the database keeps of it, so any writer's change moves it
  SELECT md5(p_form::text
    || '|' || coalesce(public.get_category_tree_version(p_market), '')
    || '|' || coalesce((SELECT string_agg(c.id::text || ':' || c.xmin::text || ':' || c.ctid::text, ',' ORDER BY c.id)
                          FROM public.categories c), '')
    || '|' || coalesce((SELECT string_agg(a.id::text || ':' || a.xmin::text || ':' || a.ctid::text, ',' ORDER BY a.id)
                          FROM public.attributes a), '')
    || '|' || coalesce((SELECT string_agg(l.id::text || ':' || l.xmin::text || ':' || l.ctid::text, ',' ORDER BY l.id)
                          FROM public.category_attribute_links l), ''))
$version$;
REVOKE ALL ON FUNCTION public.catalogue_answer_version(integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalogue_answer_version(integer, text) TO service_role;

CREATE OR REPLACE FUNCTION public.catalogue_held_answer(p_kind text, p_market text, p_form integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $held$
DECLARE
  v_market  text;
  v_shared  text;
  v_version text;
  v_held    text;
  v_answer  jsonb;
  v_new     jsonb;
  v_key     bigint;
BEGIN
  -- a market's row, or one of the two shared rows: no market given, or a text that is no market
  SELECT m.country_code INTO v_market FROM public.markets m WHERE m.country_code = p_market;
  IF v_market IS NULL THEN
    v_shared := CASE WHEN p_market IS NULL THEN 'none' ELSE 'unknown' END;
  END IF;
  -- read before the walk: a change during a rebuild leaves an old version beside a newer answer, never the reverse
  v_version := public.catalogue_answer_version(p_form, p_market);
  SELECT h.version, h.answer INTO v_held, v_answer FROM public.catalogue_market_answers h
   WHERE h.kind = p_kind AND h.market IS NOT DISTINCT FROM v_market AND h.shared IS NOT DISTINCT FROM v_shared;
  IF v_held = v_version THEN
    RETURN v_answer;
  END IF;

  -- one caller rebuilds; another answers the last held answer, or waits when there is none
  v_key := hashtextextended('catalogue_market_answers' || chr(31) || p_kind || chr(31) || coalesce(v_market, v_shared), 0);
  IF NOT pg_try_advisory_xact_lock(v_key) THEN
    IF v_answer IS NOT NULL THEN
      RETURN v_answer;
    END IF;
    PERFORM pg_advisory_xact_lock(v_key);
  END IF;
  SELECT h.version, h.answer INTO v_held, v_answer FROM public.catalogue_market_answers h
   WHERE h.kind = p_kind AND h.market IS NOT DISTINCT FROM v_market AND h.shared IS NOT DISTINCT FROM v_shared;
  IF v_held = v_version THEN
    RETURN v_answer;
  END IF;

  BEGIN
    v_new := CASE p_kind WHEN 'market_view' THEN public.category_market_view_build(p_market)
                         WHEN 'examples' THEN public.category_examples_view_build(p_market) END;
    INSERT INTO public.catalogue_market_answers (kind, market, shared, version, answer)
    VALUES (p_kind, v_market, v_shared, v_version, v_new)
    ON CONFLICT (kind, market, shared) DO UPDATE SET version = EXCLUDED.version, answer = EXCLUDED.answer;
  EXCEPTION WHEN others THEN
    IF v_answer IS NULL THEN
      RAISE;
    END IF;
    RAISE WARNING 'catalogue held answer %: the rebuild failed (%), the last held answer stands', p_kind, SQLERRM;
    RETURN v_answer;
  END;
  RETURN v_new;
END
$held$;
REVOKE ALL ON FUNCTION public.catalogue_held_answer(text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalogue_held_answer(text, text, integer) TO service_role;

-- ------------------------------------------------------------ 4. the readers
CREATE OR REPLACE FUNCTION public.category_market_view(p_market text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $view$
BEGIN
  -- no market: the three empty lists, nothing held
  IF p_market IS NULL THEN
    RETURN public.category_market_view_build(NULL);
  END IF;
  RETURN public.catalogue_held_answer('market_view', p_market, 1);
END
$view$;
REVOKE ALL ON FUNCTION public.category_market_view(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_market_view(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.category_examples_view(p_market text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $view$
BEGIN
  RETURN public.catalogue_held_answer('examples', p_market, 1);
END
$view$;
REVOKE ALL ON FUNCTION public.category_examples_view(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_examples_view(text) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-14
-- (a) grants; (b) a second call leaves the held row; each kind of change moves the answer; two made-up codes
-- share one row; (c) a failed rebuild answers the last held; a market's rows leave with it
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_state  text;
  v_msg    text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_m3     text;
  v_cat    uuid;
  v_attr   uuid;
  v_link   uuid;
  v_q      text;
  v_one    jsonb;
  v_two    jsonb;
  v_row    tid;
  v_step   text;
  v_sig    text;
BEGIN
  FOREACH v_sig IN ARRAY ARRAY['category_market_view_build(text)', 'category_examples_view_build(text)',
      'catalogue_answer_version(integer,text)', 'catalogue_held_answer(text,text,integer)'] LOOP
    IF has_function_privilege('anon', 'public.' || v_sig, 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.' || v_sig, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-files file 14 proof (a): % is browser-callable', v_sig;
    END IF;
  END LOOP;
  IF NOT has_function_privilege('anon', 'public.category_examples_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.category_examples_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.category_market_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.category_market_view(text)', 'EXECUTE')
     OR has_table_privilege('anon', 'public.catalogue_market_answers', 'SELECT, INSERT, UPDATE, DELETE')
     OR has_table_privilege('authenticated', 'public.catalogue_market_answers', 'SELECT, INSERT, UPDATE, DELETE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.catalogue_market_answers'::regclass) THEN
    RAISE EXCEPTION 'wider-files file 14 proof (a): a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf14-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_q := replace(v_tag, '-', '_') || '_one';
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
      RAISE EXCEPTION 'wider-files file 14 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cat', v_tag || '-cat', true, true, 9998) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9998);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_q, 'One', 'single_select', jsonb_build_array(jsonb_build_object('value', 'a', 'label_en', 'A'),
                                                         jsonb_build_object('value', 'b', 'label_en', 'B')))
    RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links
      (category_id, attribute_id, is_required, is_filterable, display_order, example_use)
    VALUES (v_cat, v_attr, false, false, 1, 'lead') RETURNING id INTO v_link;

    -- (b)
    v_one := public.category_examples_view(v_m1);
    SELECT h.ctid INTO v_row FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.market = v_m1;
    v_two := public.category_examples_view(v_m1);
    IF v_one IS DISTINCT FROM public.category_examples_view_build(v_m1) OR v_two IS DISTINCT FROM v_one
       OR v_one -> 'lines' -> v_cat::text IS NULL
       OR (SELECT h.ctid FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.market = v_m1)
          IS DISTINCT FROM v_row THEN
      RAISE EXCEPTION 'wider-files file 14 proof (b): a second call rebuilt or answered %', v_two;
    END IF;
    -- from here, inside this rolled-back block only, the builder walks the scratch category alone: the hold is what
    -- these steps prove, and the whole tree at every step outlasts a statement's two minutes on ethio-prod
    EXECUTE replace(pg_get_functiondef('public.category_examples_view_build(text)'::regprocedure),
                    'WHERE c.is_active AND c.allow_listings AND',
                    'WHERE c.slug LIKE ''e2e-mig-wf14-%'' AND c.is_active AND c.allow_listings AND');
    IF (SELECT position('e2e-mig-wf14-' IN p.prosrc) FROM pg_proc p
         WHERE p.oid = 'public.category_examples_view_build(text)'::regprocedure) = 0 THEN
      RAISE EXCEPTION 'wider-files file 14 proof (b): the builder was not narrowed';
    END IF;
    FOR v_step IN SELECT unnest(ARRAY['category', 'question', 'scope', 'example_use', 'option']) LOOP
      v_one := public.category_examples_view(v_m1);
      v_row := (SELECT h.ctid FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.market = v_m1);
      CASE v_step
        WHEN 'category' THEN UPDATE public.categories SET name_en = v_tag || ' moved' WHERE id = v_cat AND slug LIKE 'e2e-mig-%';
        WHEN 'question' THEN UPDATE public.attributes SET name_en = 'Moved' WHERE id = v_attr AND replace(attr_key, '_', '-') LIKE 'e2e-mig-%';
        WHEN 'scope' THEN
          UPDATE public.category_attribute_links SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m2))
           WHERE id = v_link;
        WHEN 'example_use' THEN
          UPDATE public.category_attribute_links SET market_scope = NULL WHERE id = v_link;
          v_one := public.category_examples_view(v_m1);
          v_row := (SELECT h.ctid FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.market = v_m1);
          UPDATE public.category_attribute_links SET example_use = 'never' WHERE id = v_link;
        WHEN 'option' THEN
          UPDATE public.category_attribute_links SET example_use = 'lead' WHERE id = v_link;
          v_one := public.category_examples_view(v_m1);
          v_row := (SELECT h.ctid FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.market = v_m1);
          UPDATE public.attributes SET options = jsonb_set(options, '{0,label_en}', '"A2"') WHERE id = v_attr AND replace(attr_key, '_', '-') LIKE 'e2e-mig-%';
      END CASE;
      v_two := public.category_examples_view(v_m1);
      IF v_two IS DISTINCT FROM public.category_examples_view_build(v_m1)
         OR (SELECT h.ctid FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.market = v_m1)
            IS NOT DISTINCT FROM v_row
         OR (v_step IN ('scope', 'example_use', 'option') AND v_two IS NOT DISTINCT FROM v_one) THEN
        RAISE EXCEPTION 'wider-files file 14 proof (b): a change of % left %', v_step, v_two;
      END IF;
    END LOOP;
    v_one := public.category_market_view(v_m1);
    INSERT INTO public.country_root_order (country_code, category_id, position) VALUES (v_m1, v_cat, 1);
    v_two := public.category_market_view(v_m1);
    IF v_two -> 'root_order' IS DISTINCT FROM jsonb_build_array(v_cat::text)
       OR v_one -> 'root_order' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'wider-files file 14 proof (b): a market''s order answered %', v_two;
    END IF;
    PERFORM public.category_examples_view(v_m3);
    PERFORM public.category_examples_view('zz' || v_m3);
    PERFORM public.category_examples_view(NULL);
    PERFORM public.category_market_view(NULL);
    IF (SELECT count(*) FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.shared = 'unknown') <> 1
       OR (SELECT count(*) FROM public.catalogue_market_answers h WHERE h.kind = 'examples' AND h.shared = 'none') <> 1
       OR EXISTS (SELECT 1 FROM public.catalogue_market_answers h WHERE h.kind = 'market_view' AND h.market IS NULL)
       OR public.category_market_view(NULL)
          IS DISTINCT FROM jsonb_build_object('hidden', '[]'::jsonb, 'also', '[]'::jsonb, 'root_order', '[]'::jsonb) THEN
      RAISE EXCEPTION 'wider-files file 14 proof (b): the shared rows differ';
    END IF;

    -- (c) the builder fails inside this rolled-back block only
    v_one := public.category_examples_view(v_m2);
    UPDATE public.categories SET name_en = v_tag || ' again' WHERE id = v_cat AND slug LIKE 'e2e-mig-%';
    CREATE OR REPLACE FUNCTION public.category_examples_view_build(p_market text) RETURNS jsonb LANGUAGE plpgsql
      AS $broken$ BEGIN RAISE EXCEPTION 'wider-files proof: a broken builder'; END $broken$;
    v_two := public.category_examples_view(v_m2);
    IF v_two IS DISTINCT FROM v_one THEN
      RAISE EXCEPTION 'wider-files file 14 proof (c): a failed rebuild answered %', v_two;
    END IF;
    DELETE FROM public.catalogue_market_answers WHERE market = v_m2;
    BEGIN
      PERFORM public.category_examples_view(v_m2);
      RAISE EXCEPTION 'wider-files file 14 proof (c): a failed first build answered';
    EXCEPTION WHEN raise_exception THEN
      IF SQLERRM <> 'wider-files proof: a broken builder' THEN
        RAISE;
      END IF;
    END;
    PERFORM public.category_market_view(v_m2);
    DELETE FROM public.markets WHERE country_code = v_m2 AND country_code IN (v_m1, v_m2);
    IF EXISTS (SELECT 1 FROM public.catalogue_market_answers h WHERE h.market = v_m2) THEN
      RAISE EXCEPTION 'wider-files file 14 proof (c): a removed market kept its rows';
    END IF;

    RAISE EXCEPTION 'wider-files-file-14-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-14-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf14-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf14_%') THEN
    RAISE EXCEPTION 'wider-files file 14 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-14

INSERT INTO public.migration_marks (version) VALUES ('20261229161300') ON CONFLICT DO NOTHING;
