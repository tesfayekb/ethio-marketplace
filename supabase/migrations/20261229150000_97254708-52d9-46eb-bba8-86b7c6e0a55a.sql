-- e2e-areas: posting, admin-categories, admin-attributes, admin-imports
-- cursor-wider-market-files, file 1: the text form and the judge
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S1):
--   catalog_scope_text and catalog_scope_read, the one text form of a scope; catalog_scope_fault, the one judge
--   the write check, the planners and the doors ask; catalog_scope_write asks it.
-- Chained after the ledger's mark 20261229140500.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140500') THEN
    RAISE EXCEPTION 'wider-files file 1: the mark 20261229140500 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160000') THEN
    RAISE EXCEPTION 'wider-files file 1: this file is already applied (mark 20261229160000)';
  END IF;
  IF to_regprocedure('public.catalog_scope_text(jsonb)') IS NOT NULL
     OR to_regprocedure('public.catalog_scope_read(text)') IS NOT NULL
     OR to_regprocedure('public.catalog_scope_fault(jsonb,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-files file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.catalog_scope_write()'::regprocedure)
     IS DISTINCT FROM '43d8a9655dfbf5f1faa64b4cec7e8f23' THEN
    RAISE EXCEPTION 'wider-files file 1: the live catalog_scope_write is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the one text form
CREATE FUNCTION public.catalog_scope_text(p_scope jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $fn$
  -- '' (every market), only=AA|BB, only=AA|BB&also=CC or except=AA|BB, the codes of a list sorted
  SELECT CASE
    WHEN p_scope IS NULL OR jsonb_typeof(p_scope) <> 'object' THEN ''
    WHEN p_scope ? 'only' THEN
      'only=' || (SELECT string_agg(x.v, '|' ORDER BY x.v COLLATE "C") FROM jsonb_array_elements_text(p_scope -> 'only') x(v))
      || coalesce('&also=' || (SELECT string_agg(x.v, '|' ORDER BY x.v COLLATE "C")
                                 FROM jsonb_array_elements_text(p_scope -> 'also') x(v)), '')
    WHEN p_scope ? 'except' THEN
      'except=' || (SELECT string_agg(x.v, '|' ORDER BY x.v COLLATE "C") FROM jsonb_array_elements_text(p_scope -> 'except') x(v))
    ELSE ''
  END
$fn$;
REVOKE ALL ON FUNCTION public.catalog_scope_text(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_text(jsonb) TO service_role;
COMMENT ON FUNCTION public.catalog_scope_text(jsonb) IS 'The one text form of a catalogue scope, for files, doors and staff readers.';

CREATE FUNCTION public.catalog_scope_read(p_text text)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $fn$
DECLARE
  v_text text := btrim(regexp_replace(coalesce(p_text, ''), '\s*([=|&])\s*', '\1', 'g'), E' \t\r\n');
  v_part text[];
BEGIN
  IF v_text = '' THEN
    RETURN NULL;
  END IF;
  v_part := regexp_match(v_text,
    '^(only|except)=([A-Za-z]{2}(?:\|[A-Za-z]{2})*)(?:&also=([A-Za-z]{2}(?:\|[A-Za-z]{2})*))?$');
  IF v_part IS NULL OR (v_part[3] IS NOT NULL AND v_part[1] <> 'only') THEN
    RETURN 'false'::jsonb;
  END IF;
  RETURN jsonb_build_object(v_part[1], to_jsonb(string_to_array(upper(v_part[2]), '|')))
      || CASE WHEN v_part[3] IS NULL THEN '{}'::jsonb
              ELSE jsonb_build_object('also', to_jsonb(string_to_array(upper(v_part[3]), '|'))) END;
END
$fn$;
REVOKE ALL ON FUNCTION public.catalog_scope_read(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_read(text) TO service_role;
COMMENT ON FUNCTION public.catalog_scope_read(text) IS 'A scope''s text read back: null for a blank text, false for any text that is not the one form.';

-- ------------------------------------------------------------ 2. the one judge
CREATE FUNCTION public.catalog_scope_fault(p_scope jsonb, p_attr_key text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  IF p_scope IS NULL THEN
    RETURN false;
  END IF;
  IF NOT public.catalog_scope_ok(p_scope) THEN
    RETURN true;
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_each(p_scope) e
              CROSS JOIN LATERAL jsonb_array_elements_text(e.value) c(code)
              WHERE NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code)) THEN
    RETURN true;
  END IF;
  -- the price page's questions are asked in every market
  RETURN p_attr_key IS NOT NULL AND public.deal_group(p_attr_key, true) IS NOT NULL;
END
$fn$;
REVOKE ALL ON FUNCTION public.catalog_scope_fault(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_fault(jsonb, text) TO service_role;
COMMENT ON FUNCTION public.catalog_scope_fault(jsonb, text) IS 'The one judge of a scope: a bad shape, a code with no market, or any scope on a price-page question.';

-- ------------------------------------------------------------ 3. the write check asks the judge
CREATE OR REPLACE FUNCTION public.catalog_scope_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
DECLARE
  v_cell jsonb;
  v_key  text;
BEGIN
  -- an answer's markets, on the question's row: shape and codes (the price page's rule is for rows, not answers)
  IF TG_TABLE_NAME = 'attributes' THEN
    IF jsonb_typeof(NEW.options) = 'array' THEN
      FOR v_cell IN
        SELECT o.value -> 'markets' FROM jsonb_array_elements(NEW.options) o
         WHERE jsonb_typeof(o.value) = 'object' AND o.value ? 'markets'
      LOOP
        IF public.catalog_scope_fault(v_cell, NULL) THEN
          PERFORM public.door_refuse('badValue', 'market_scope');
        END IF;
      END LOOP;
    END IF;
  END IF;
  -- the row's own scope; a question and a link of it are judged with the question's key
  IF NEW.market_scope IS NOT NULL THEN
    IF TG_TABLE_NAME = 'attributes' THEN
      v_key := NEW.attr_key;
    ELSIF TG_TABLE_NAME = 'category_attribute_links' THEN
      SELECT a.attr_key INTO v_key FROM public.attributes a WHERE a.id = NEW.attribute_id;
    END IF;
    IF public.catalog_scope_fault(NEW.market_scope, v_key) THEN
      PERFORM public.door_refuse('badValue', 'market_scope');
    END IF;
  END IF;
  RETURN NEW;
END
$trigger$;
REVOKE ALL ON FUNCTION public.catalog_scope_write() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.catalog_scope_write() TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-1
-- (a) headers and grants; (b) the text form and its reading; (c) the judge; (d) the write check on the four
-- homes and the price page's questions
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
  v_attr   uuid;
  v_price  uuid;
  v_link   uuid;
  v_plink  uuid;
  v_got    text;
  v_read   jsonb;
  v_scope  jsonb;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_fns := ARRAY[
    ['public.catalog_scope_text(jsonb)', 'i', 'false'],
    ['public.catalog_scope_read(text)', 'i', 'false'],
    ['public.catalog_scope_fault(jsonb,text)', 's', 'true'],
    ['public.catalog_scope_write()', 'v', 'true']];
  FOR i IN 1..array_length(v_fns, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p
                    WHERE p.oid = v_fns[i][1]::regprocedure AND p.provolatile = v_fns[i][2]::"char"
                      AND p.prosecdef = v_fns[i][3]::boolean AND 'search_path=public' = ANY (p.proconfig))
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fns[i][1]::regprocedure)) a
                   WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fns[i][1]::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fns[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fns[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-files file 1 proof (a): the header or grants of % differ', v_fns[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wf1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 1 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    -- (b) the text form of each shape, and reading it back gives the same text
    v_cases := jsonb_build_array(
      jsonb_build_object('t', ''),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m2, v_m1)), 't', 'only=' || v_m1 || '|' || v_m2),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2)),
                         't', 'only=' || v_m1 || '&also=' || v_m2),
      jsonb_build_object('v', jsonb_build_object('except', jsonb_build_array(v_m2, v_m1)), 't', 'except=' || v_m1 || '|' || v_m2));
    FOR v_case IN SELECT e.value FROM jsonb_array_elements(v_cases) e LOOP
      v_got := public.catalog_scope_text(v_case -> 'v');
      v_read := public.catalog_scope_read(v_got);
      IF v_got IS DISTINCT FROM v_case ->> 't' OR public.catalog_scope_text(v_read) IS DISTINCT FROM v_got
         OR (v_got = '') IS DISTINCT FROM (v_read IS NULL) THEN
        RAISE EXCEPTION 'wider-files file 1 proof (b): % read as % then %', v_case -> 'v', v_got, v_read;
      END IF;
    END LOOP;
    IF public.catalog_scope_read(NULL) IS NOT NULL OR public.catalog_scope_read(E'  \t ') IS NOT NULL THEN
      RAISE EXCEPTION 'wider-files file 1 proof (b): a blank text is not no scope';
    END IF;
    v_read := public.catalog_scope_read('  only = ' || lower(v_m1) || ' | ' || lower(v_m2) || ' ');
    IF v_read IS DISTINCT FROM jsonb_build_object('only', jsonb_build_array(v_m1, v_m2)) THEN
      RAISE EXCEPTION 'wider-files file 1 proof (b): spaces and small letters read as %', v_read;
    END IF;
    FOREACH v_got IN ARRAY ARRAY['only=', 'only=A', 'only=AAA', 'only=A1', 'only=AA|', 'ONLY=AA', 'AA', 'also=AA',
                                 'except=AA&also=BB', 'only=AA&except=BB', 'only=AA&also=', 'every'] LOOP
      IF public.catalog_scope_read(v_got) IS DISTINCT FROM 'false'::jsonb THEN
        RAISE EXCEPTION 'wider-files file 1 proof (b): % read as %', v_got, public.catalog_scope_read(v_got);
      END IF;
    END LOOP;

    -- (c) the judge: bad texts, a code with no market, a price-page question; good scopes pass
    FOREACH v_got IN ARRAY ARRAY['every', 'only=' || v_m1 || '|' || v_m1, 'only=' || v_m1 || '&also=' || v_m1,
                                 'only=' || v_m3, 'except=' || v_m1 || '|' || v_m3] LOOP
      IF public.catalog_scope_fault(public.catalog_scope_read(v_got), NULL) IS NOT TRUE THEN
        RAISE EXCEPTION 'wider-files file 1 proof (c): % was not judged a fault', v_got;
      END IF;
    END LOOP;
    v_scope := jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2));
    v_got := concat_ws(',', public.catalog_scope_fault(NULL, NULL),
      public.catalog_scope_fault(NULL, 'unit_of_sale-' || v_tail),
      public.catalog_scope_fault(v_scope, NULL),
      public.catalog_scope_fault(v_scope, 'e2e_mig_wf1_' || v_tail),
      public.catalog_scope_fault(v_scope, 'unit_of_sale-' || v_tail));
    IF v_got IS DISTINCT FROM 'f,f,f,f,t' THEN
      RAISE EXCEPTION 'wider-files file 1 proof (c): the judge answered %', v_got;
    END IF;

    -- (d) the write check on the four homes, its refusals as before
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_root;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wf1_' || v_tail, v_tag, 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb) RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_root, v_attr, 1) RETURNING id INTO v_link;
    v_cases := jsonb_build_array(
      jsonb_build_object('v', jsonb_build_object('only', '[]'::jsonb), 'want', 'badValue:market_scope'),
      jsonb_build_object('v', jsonb_build_object('only', jsonb_build_array(v_m3)), 'want', 'badValue:market_scope'),
      jsonb_build_object('v', jsonb_build_object('except', jsonb_build_array(v_m1, v_m3)), 'want', 'badValue:market_scope'),
      jsonb_build_object('v', v_scope, 'want', 'stored'),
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
          RAISE EXCEPTION 'wider-files file 1 proof (d): % took % and answered %', v_home, v_case -> 'v', v_got;
        END IF;
      END LOOP;
    END LOOP;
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
          UPDATE public.attributes SET market_scope = v_scope WHERE id = v_price AND name_en LIKE 'e2e-mig-%';
        ELSE
          UPDATE public.category_attribute_links SET market_scope = v_scope WHERE id = v_plink;
        END IF;
        v_got := v_got || v_home || ':stored ';
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_got := v_got || v_home || ':' || SQLERRM || ' ';
      END;
    END LOOP;
    UPDATE public.attributes
       SET options = jsonb_build_array(jsonb_build_object('value', 'a', 'label_en', 'A', 'markets', v_scope))
     WHERE id = v_price AND name_en LIKE 'e2e-mig-%';
    IF v_got IS DISTINCT FROM 'attribute:badValue:market_scope link:badValue:market_scope ' THEN
      RAISE EXCEPTION 'wider-files file 1 proof (d): the price page''s question answered %', v_got;
    END IF;

    RAISE EXCEPTION 'wider-files-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf1-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE name_en LIKE 'e2e-mig-wf1-%') THEN
    RAISE EXCEPTION 'wider-files file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261229160000') ON CONFLICT DO NOTHING;
