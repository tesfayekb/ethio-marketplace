-- e2e-areas: posting
-- cursor-wider-market-core, file 2: the questions by market and the check
-- (brief docs/governance/briefs/cursor-wider-market-core.md, contracts E3 and E4):
--   effective_category_links_for: a category's effective questions offered in a market, with their rank;
--   validate_listing_attributes_for: the attribute check with the ad's markets and the answers it keeps
--   (the live body of validate_listing_attributes with the market rules added); validate_listing_attributes is a
--   call of it with no markets; validate_listing_draft finds the ad's markets from its places (computed
--   insertion, the body over 10 KB), refuses categoryNotInMarket, passes the markets and the kept answers down.
-- Chained after file 1 (mark 20261229140000).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140000') THEN
    RAISE EXCEPTION 'wider-market file 2: the mark 20261229140000 (file 1) is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140100') THEN
    RAISE EXCEPTION 'wider-market file 2: this file is already applied (mark 20261229140100)';
  END IF;
  IF to_regprocedure('public.effective_category_links_for(uuid,text)') IS NOT NULL
     OR to_regprocedure('public.validate_listing_attributes_for(uuid,jsonb,jsonb,text[],text[],jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'wider-market file 2: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.validate_listing_attributes(uuid,jsonb,jsonb,text[])'::regprocedure)
     IS DISTINCT FROM 'b8de9ceddf7e181034d60507363eda5e' THEN
    RAISE EXCEPTION 'wider-market file 2: the live validate_listing_attributes is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.validate_listing_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid)'::regprocedure)
     IS DISTINCT FROM '491536378cd106df1bc9c04359c93847' THEN
    RAISE EXCEPTION 'wider-market file 2: the live validate_listing_draft is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- the live bodies, kept for this session, so the proof answers the same scratch rows with the old and the new
DO $old$
DECLARE
  v_args text;
  v_src  text;
BEGIN
  SELECT pg_get_function_arguments(p.oid), p.prosrc INTO v_args, v_src
    FROM pg_proc p WHERE p.oid = 'public.validate_listing_attributes(uuid,jsonb,jsonb,text[])'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wm2_old_attrs(%s) RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path = public AS %L',
                 v_args, v_src);
  SELECT pg_get_function_arguments(p.oid), p.prosrc INTO v_args, v_src
    FROM pg_proc p WHERE p.oid = 'public.validate_listing_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid)'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wm2_old_draft(%s) RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS %L',
                 v_args, replace(v_src, 'public.validate_listing_attributes(', 'pg_temp.wm2_old_attrs('));
END
$old$;
-- the session's copies are born closed like any other function; both are dropped after the proof
REVOKE ALL ON FUNCTION pg_temp.wm2_old_attrs(uuid, jsonb, jsonb, text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_temp.wm2_old_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid) FROM PUBLIC;

-- ------------------------------------------------------------ 1. a category's effective questions in a market
CREATE FUNCTION public.effective_category_links_for(p_category_id uuid, p_market text)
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
  -- the effective link is decided first (the nearest wins); then its scope and its question's own scope
  SELECT e.attribute_id, e.is_required, e.is_filterable, e.is_searchable, e.display_order, e.card_rank,
         e.fact_rank, e.inherited, e.origin_id, e.link_id,
         GREATEST(public.catalog_scope_rank(a.market_scope, p_market),
                  public.catalog_scope_rank(l.market_scope, p_market))
    FROM public.effective_category_links(p_category_id) e
    JOIN public.attributes a ON a.id = e.attribute_id
    JOIN public.category_attribute_links l ON l.id = e.link_id
   WHERE public.catalog_scope_rank(a.market_scope, p_market) IS NOT NULL
     AND public.catalog_scope_rank(l.market_scope, p_market) IS NOT NULL
$fn$;
REVOKE ALL ON FUNCTION public.effective_category_links_for(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.effective_category_links_for(uuid, text) TO service_role;
COMMENT ON FUNCTION public.effective_category_links_for(uuid, text) IS 'The effective questions a market is offered, each with the rank of its scopes; null market = all, rank 0.';

-- ------------------------------------------------------------ 2. the attribute check with the ad's markets
CREATE FUNCTION public.validate_listing_attributes_for(
  p_category_id uuid, p_attrs jsonb, p_prior jsonb, p_defer_keys text[], p_markets text[], p_kept jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $wm_attrs$
DECLARE
  v_attrs jsonb := CASE WHEN jsonb_typeof(p_attrs) = 'object' THEN p_attrs ELSE '{}'::jsonb END;
  v_prior jsonb := CASE WHEN jsonb_typeof(p_prior) = 'object' THEN p_prior ELSE '{}'::jsonb END;
  v_ref   jsonb := '[]'::jsonb;
  v_norm  jsonb := '{}'::jsonb;
  v_keys  text[];
  v_def   record;
  v_opt   jsonb;
  v_val   jsonb;
  v_folds jsonb := '{}'::jsonb;
  v_key   text;
  v_txt   text;
  v_num   numeric;
  v_min   numeric;
  v_max   numeric;
  v_bmin  numeric;
  v_bmax  numeric;
  v_absent boolean;
  v_allow_other boolean;
  v_active boolean;
  v_found  boolean;
  v_seen   text[];
  v_list   jsonb;
  v_elem   jsonb;
  v_parent_key text;
  v_bad    boolean;
  v_set    boolean;
  v_allow  jsonb := '{}'::jsonb;
  v_contrib jsonb := '{}'::jsonb;
  -- the wider-market plan (contract E4): no markets is every question and every option, as before
  v_markets  text[] := CASE WHEN cardinality(coalesce(p_markets, '{}'::text[])) > 0 THEN p_markets END;
  v_kept     jsonb := CASE WHEN jsonb_typeof(p_kept) = 'object' THEN p_kept ELSE '{}'::jsonb END;
  v_asked    text[];
  v_vw_prior jsonb;
BEGIN
  -- B7 (bundle 8): the door reads what it stores — every answer is trimmed ONCE, here.
  v_attrs := COALESCE((
    SELECT jsonb_object_agg(e.key,
      CASE jsonb_typeof(e.value)
        WHEN 'string' THEN to_jsonb(btrim(e.value #>> '{}'))
        WHEN 'object' THEN CASE WHEN jsonb_typeof(e.value->'value') = 'string'
          THEN jsonb_set(e.value, '{value}', to_jsonb(btrim(e.value->>'value'))) ELSE e.value END
        WHEN 'array' THEN (
          SELECT COALESCE(jsonb_agg(
            CASE jsonb_typeof(x.el)
              WHEN 'string' THEN to_jsonb(btrim(x.el #>> '{}'))
              WHEN 'object' THEN CASE WHEN jsonb_typeof(x.el->'value') = 'string'
                THEN jsonb_set(x.el, '{value}', to_jsonb(btrim(x.el->>'value'))) ELSE x.el END
              ELSE x.el END ORDER BY x.n), '[]'::jsonb)
            FROM jsonb_array_elements(e.value) WITH ORDINALITY x(el, n))
        ELSE e.value END)
      FROM jsonb_each(v_attrs) e), '{}'::jsonb);
  SELECT array_agg(a.attr_key)
    INTO v_keys
    FROM public.effective_category_links(p_category_id) e
    JOIN public.attributes a ON a.id = e.attribute_id;
  v_keys := coalesce(v_keys, ARRAY[]::text[]);

  -- contract E4: a question is asked when, for at least one of the markets, its own scope and its effective
  -- link's scope both rank; with no markets every question is asked
  IF v_markets IS NULL THEN
    v_asked := v_keys;
  ELSE
    SELECT coalesce(array_agg(DISTINCT a.attr_key), ARRAY[]::text[])
      INTO v_asked
      FROM unnest(v_markets) m(market)
     CROSS JOIN LATERAL public.effective_category_links_for(p_category_id, m.market) e
      JOIN public.attributes a ON a.id = e.attribute_id;
  END IF;

  -- M10 / INC-467: release only answers already held and since removed.
  FOR v_key IN SELECT k FROM jsonb_object_keys(v_attrs) k LOOP
    IF NOT (v_key = ANY (v_keys)) AND v_prior ? v_key THEN
      v_attrs := v_attrs - v_key;
    END IF;
  END LOOP;

  -- contract E4: an answer under a question none of the markets asks is refused, unless the ad keeps one there;
  -- such an answer then neither binds a sibling nor shows a question, and its prior one shows none either
  v_vw_prior := v_prior;
  FOR v_key IN SELECT k FROM jsonb_object_keys(v_attrs || v_prior) k LOOP
    CONTINUE WHEN NOT (v_key = ANY (v_keys)) OR v_key = ANY (v_asked) OR v_kept ? v_key;
    v_vw_prior := v_vw_prior - v_key;
    IF v_attrs ? v_key THEN
      v_val := v_attrs -> v_key;
      IF NOT (jsonb_typeof(v_val) = 'null'
              OR (jsonb_typeof(v_val) = 'string' AND btrim(v_val #>> '{}') = '')
              OR v_val = '[]'::jsonb) THEN
        v_ref := v_ref || jsonb_build_array(
          jsonb_build_object('attr_key', v_key, 'reason', 'questionNotInMarket'));
      END IF;
      v_attrs := v_attrs - v_key;
    END IF;
  END LOOP;
  FOR v_def IN
    SELECT a.attr_key, a.attr_type, a.options
      FROM public.effective_category_links(p_category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
     WHERE a.attr_type IN ('single_select', 'multi_select')
  LOOP
    v_val := v_attrs -> v_def.attr_key;
    IF v_def.attr_type = 'single_select'
       AND (jsonb_typeof(v_val) = 'string'
         OR (jsonb_typeof(v_val) = 'object' AND jsonb_typeof(v_val->'value') = 'string')) THEN
      v_txt := CASE WHEN jsonb_typeof(v_val) = 'string' THEN v_val #>> '{}'
                    ELSE v_val->>'value' END;
      IF NOT (jsonb_typeof(v_val) = 'object' AND v_txt = 'other')
         AND v_txt = ANY (public.attr_answer_tokens(v_prior -> v_def.attr_key))
         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(
           CASE WHEN jsonb_typeof(v_def.options) = 'array' THEN v_def.options ELSE '[]'::jsonb END) o
           WHERE o.value->>'value' = v_txt) THEN
        v_attrs := v_attrs - v_def.attr_key;
      END IF;
    ELSIF v_def.attr_type = 'multi_select' AND jsonb_typeof(v_val) = 'array' THEN
      SELECT coalesce(jsonb_agg(x.value ORDER BY x.ordinality), '[]'::jsonb)
        INTO v_list
        FROM jsonb_array_elements(v_val) WITH ORDINALITY x(value, ordinality)
       WHERE NOT (jsonb_typeof(x.value) = 'string'
         AND (x.value #>> '{}') = ANY (public.attr_answer_tokens(v_prior -> v_def.attr_key))
         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(
           CASE WHEN jsonb_typeof(v_def.options) = 'array' THEN v_def.options ELSE '[]'::jsonb END) o
           WHERE o.value->>'value' = (x.value #>> '{}')));
      v_attrs := jsonb_set(v_attrs, ARRAY[v_def.attr_key], v_list);
    END IF;
  END LOOP;

  FOR v_key IN SELECT k FROM jsonb_object_keys(v_attrs) k LOOP
    IF NOT (v_key = ANY (v_keys)) THEN
      v_ref := v_ref || jsonb_build_array(
        jsonb_build_object('attr_key', v_key, 'reason', 'unknownAttribute'));
    END IF;
  END LOOP;

  -- DEC-050 FOLD — a selected option may tighten a sibling's bounds.
  FOR v_def IN
    SELECT a.attr_key, a.options
      FROM public.effective_category_links(p_category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
     WHERE jsonb_typeof(a.options) = 'array'
  LOOP
    v_val := v_attrs -> v_def.attr_key;
    CONTINUE WHEN v_val IS NULL;
    FOR v_opt IN
      SELECT o.value
        FROM jsonb_array_elements(v_def.options) o
       WHERE jsonb_typeof(o.value->'bounds') = 'object'
    LOOP
      IF (v_opt->>'value') = ANY (public.attr_answer_tokens(v_val)) THEN
        FOR v_key IN SELECT k FROM jsonb_object_keys(v_opt->'bounds') k LOOP
          v_bmin := NULLIF(v_opt->'bounds'->v_key->>'min', '')::numeric;
          v_bmax := NULLIF(v_opt->'bounds'->v_key->>'max', '')::numeric;
          -- M6 / INC-374 — settled when any contributing option says so.
          v_set := (v_opt->'bounds'->v_key->'settled') = 'true'::jsonb;
          IF v_folds ? v_key THEN
            v_bmin := greatest(v_bmin, NULLIF(v_folds->v_key->>'min','')::numeric);
            v_bmax := least(v_bmax, NULLIF(v_folds->v_key->>'max','')::numeric);
            v_set := v_set OR (v_folds->v_key->'settled') = 'true'::jsonb;
          END IF;
          v_folds := v_folds || jsonb_build_object(v_key,
            jsonb_strip_nulls(jsonb_build_object('min', v_bmin, 'max', v_bmax,
              'settled', CASE WHEN v_set THEN true END)));
        END LOOP;
      END IF;
    END LOOP;
  END LOOP;

  -- Bundle 8 B1 / INC-477 — a select answered with ONE value narrows the
  -- siblings its option's `allowed` names; two lists meet at their intersection.
  FOR v_def IN
    SELECT a.attr_key, a.options
      FROM public.effective_category_links(p_category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
     WHERE a.attr_type IN ('single_select', 'multi_select')
       AND jsonb_typeof(a.options) = 'array'
  LOOP
    v_val := v_attrs -> v_def.attr_key;
    v_txt := CASE WHEN jsonb_typeof(v_val) = 'string' THEN v_val #>> '{}'
                  WHEN jsonb_typeof(v_val) = 'object' AND jsonb_typeof(v_val->'value') = 'string'
                    THEN v_val->>'value' END;
    CONTINUE WHEN v_txt IS NULL;
    v_opt := NULL;
    SELECT o.value INTO v_opt
      FROM jsonb_array_elements(v_def.options) o
     WHERE o.value->>'value' = v_txt
     LIMIT 1;
    CONTINUE WHEN v_opt IS NULL OR jsonb_typeof(v_opt->'allowed') IS DISTINCT FROM 'object';
    FOR v_key IN SELECT k FROM jsonb_object_keys(v_opt->'allowed') k LOOP
      CONTINUE WHEN jsonb_typeof(v_opt->'allowed'->v_key) <> 'array';
      SELECT coalesce(jsonb_agg(x.value), '[]'::jsonb)
        INTO v_list
        FROM jsonb_array_elements(v_opt->'allowed'->v_key) x
       WHERE jsonb_typeof(x.value) = 'string'
         AND (NOT (v_allow ? v_key) OR (v_allow->v_key) @> jsonb_build_array(x.value));
      v_allow := v_allow || jsonb_build_object(v_key, v_list);
      v_contrib := v_contrib || jsonb_build_object(v_key,
        coalesce(v_contrib->v_key, '[]'::jsonb) || jsonb_build_array(v_def.attr_key));
    END LOOP;
  END LOOP;

  FOR v_def IN
    SELECT a.id, a.attr_key, a.attr_type, a.options, a.min_bound, a.max_bound,
           a.decimals, a.format, a.preset, a.max_length, a.depends_on,
           e.is_required, e.display_order,
           l.allowed_options, l.visible_when
      FROM public.effective_category_links(p_category_id) e
      JOIN public.attributes a ON a.id = e.attribute_id
      JOIN public.category_attribute_links l ON l.id = e.link_id
      ORDER BY e.display_order, a.attr_key
  LOOP
    v_val := v_attrs -> v_def.attr_key;

    IF v_def.visible_when IS NOT NULL
       AND NOT public.attr_visible_when_met(v_attrs, v_vw_prior, v_def.visible_when) THEN
      CONTINUE;
    END IF;

    v_absent := v_val IS NULL
             OR jsonb_typeof(v_val) = 'null'
             OR (jsonb_typeof(v_val) = 'string' AND btrim(v_val #>> '{}') = '')
             OR (jsonb_typeof(v_val) = 'array' AND jsonb_array_length(v_val) = 0);

    IF v_absent THEN
      -- M6 / INC-374 — a key whose folded bounds are settled is not asked.
      IF v_def.is_required AND NOT (v_def.attr_key = ANY (coalesce(p_defer_keys, ARRAY[]::text[])))
         AND v_def.attr_key = ANY (v_asked)
         AND (v_folds->v_def.attr_key->'settled') IS DISTINCT FROM 'true'::jsonb THEN
        v_ref := v_ref || jsonb_build_array(
          jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'required'));
      END IF;
      CONTINUE;
    END IF;

    IF v_def.depends_on IS NOT NULL THEN
      SELECT p.attr_key INTO v_parent_key FROM public.attributes p WHERE p.id = v_def.depends_on;
      IF v_parent_key IS NOT NULL
         AND (v_attrs -> v_parent_key) IS NULL THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object(
          'attr_key', v_def.attr_key, 'reason', 'dependentMissing', 'detail', v_parent_key));
        CONTINUE;
      END IF;
    END IF;

    v_allow_other := EXISTS (
      SELECT 1 FROM jsonb_array_elements(
        CASE WHEN jsonb_typeof(v_def.options) = 'array' THEN v_def.options ELSE '[]'::jsonb END) o
       WHERE o.value->>'value' = 'other');

    IF v_def.attr_type = 'text' THEN
      IF jsonb_typeof(v_val) <> 'string' THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'text'));
        CONTINUE;
      END IF;
      v_txt := btrim(v_val #>> '{}');
      IF v_def.max_length IS NOT NULL AND char_length(v_txt) > v_def.max_length THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'tooLong', 'detail', v_def.max_length::text));
        CONTINUE;
      END IF;
      IF v_def.preset IS NOT NULL THEN
        v_bad := CASE
          WHEN v_def.preset ~ '^digits:[0-9]{1,2}$'
            THEN v_txt !~ ('^[0-9]{' || split_part(v_def.preset, ':', 2) || '}$')
          WHEN v_def.preset = 'vin'
            THEN char_length(v_txt) <> 17 OR upper(v_txt) !~ '^[A-HJ-NPR-Z0-9]{17}$'
          WHEN v_def.preset = 'plate-et'
            THEN upper(v_txt) !~ '^[0-9]{1,2}-[0-9]{4,6}-[A-Z]{2}$'
          WHEN v_def.preset ~ '^alnum:[0-9]{1,2}-[0-9]{1,2}$'
            THEN v_txt !~ ('^[A-Za-z0-9]{'
                 || split_part(split_part(v_def.preset, ':', 2), '-', 1) || ','
                 || split_part(split_part(v_def.preset, ':', 2), '-', 2) || '}$')
          WHEN v_def.preset ~ '^free:[0-9]{1,4}$'
            THEN char_length(v_txt) > (split_part(v_def.preset, ':', 2))::int
          ELSE false
        END;
        IF v_bad THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badPreset', 'detail', v_def.preset));
          CONTINUE;
        END IF;
      END IF;
      -- Part D — free text only. An identity preset (digits:n, vin, plate-et,
      -- alnum) is identity data and is never judged as a phone number.
      IF (v_def.preset IS NULL OR v_def.preset ~ '^free:') AND public.attr_contact_like(v_txt) THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'contactInText'));
        CONTINUE;
      END IF;
      v_norm := v_norm || jsonb_build_object(v_def.attr_key, to_jsonb(v_txt));

    ELSIF v_def.attr_type = 'number' THEN
      IF jsonb_typeof(v_val) <> 'number' THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'number'));
        CONTINUE;
      END IF;
      v_num := (v_val #>> '{}')::numeric;
      IF v_def.decimals IS NOT NULL AND scale(v_num) > v_def.decimals THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badDecimals', 'detail', v_def.decimals::text));
        CONTINUE;
      END IF;
      v_min := public.attr_bound_value(v_def.min_bound);
      v_max := public.attr_bound_value(v_def.max_bound);
      IF v_folds ? v_def.attr_key THEN
        v_min := greatest(v_min, NULLIF(v_folds->v_def.attr_key->>'min','')::numeric);
        v_max := least(v_max, NULLIF(v_folds->v_def.attr_key->>'max','')::numeric);
      END IF;
      IF (v_min IS NOT NULL AND v_num < v_min) OR (v_max IS NOT NULL AND v_num > v_max) THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object(
          'attr_key', v_def.attr_key, 'reason', 'outOfBounds',
          'detail', coalesce(v_min::text,'-') || '..' || coalesce(v_max::text,'-')));
        CONTINUE;
      END IF;
      IF v_def.decimals IS NOT NULL THEN v_num := round(v_num, v_def.decimals); END IF;
      v_norm := v_norm || jsonb_build_object(v_def.attr_key, to_jsonb(v_num));

    ELSIF v_def.attr_type = 'boolean' THEN
      IF jsonb_typeof(v_val) <> 'boolean' THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'boolean'));
        CONTINUE;
      END IF;
      v_norm := v_norm || jsonb_build_object(v_def.attr_key, v_val);

    ELSIF v_def.attr_type = 'date' THEN
      IF jsonb_typeof(v_val) <> 'string' OR (v_val #>> '{}') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'date'));
        CONTINUE;
      END IF;
      v_norm := v_norm || jsonb_build_object(v_def.attr_key, to_jsonb(v_val #>> '{}'));

    ELSIF v_def.attr_type = 'range' THEN
      IF jsonb_typeof(v_val) <> 'object'
         OR jsonb_typeof(v_val->'min') <> 'number' OR jsonb_typeof(v_val->'max') <> 'number' THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'range'));
        CONTINUE;
      END IF;
      v_norm := v_norm || jsonb_build_object(v_def.attr_key,
        jsonb_build_object('min', v_val->'min', 'max', v_val->'max'));

    ELSIF v_def.attr_type IN ('single_select','multi_select') THEN
      IF v_def.attr_type = 'single_select' THEN
        IF jsonb_typeof(v_val) = 'string' THEN
          v_list := jsonb_build_array(v_val);
        ELSIF jsonb_typeof(v_val) = 'object' AND jsonb_typeof(v_val->'value') = 'string' THEN
          v_list := jsonb_build_array(v_val->'value');
        ELSE
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'single_select'));
          CONTINUE;
        END IF;
      ELSE
        -- Part O — every element is a string, except at most ONE
        -- {"value":"other","text":…} object.
        IF jsonb_typeof(v_val) <> 'array'
           OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_val) x
                       WHERE NOT (jsonb_typeof(x.value) = 'string'
                              OR (jsonb_typeof(x.value) = 'object' AND x.value->>'value' = 'other')))
           OR (SELECT count(*) FROM jsonb_array_elements(v_val) x WHERE jsonb_typeof(x.value) = 'object') > 1 THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', 'multi_select'));
          CONTINUE;
        END IF;
        v_list := to_jsonb(public.attr_answer_tokens(v_val));
        IF jsonb_array_length(v_list) > 20
           OR (SELECT count(DISTINCT x.value) FROM jsonb_array_elements(v_list) x) <> jsonb_array_length(v_list) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badMulti'));
          CONTINUE;
        END IF;
      END IF;

      v_bad := false;
      v_seen := ARRAY[]::text[];
      FOR v_elem IN SELECT x.value FROM jsonb_array_elements(v_list) x LOOP
        v_txt := btrim(v_elem #>> '{}');
        SELECT true, coalesce((o.value->>'active')::boolean, true)
          INTO v_found, v_active
          FROM jsonb_array_elements(
                 CASE WHEN jsonb_typeof(v_def.options) = 'array' THEN v_def.options ELSE '[]'::jsonb END) o
         WHERE o.value->>'value' = v_txt
         LIMIT 1;
        IF NOT coalesce(v_found, false) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'unknownOption', 'detail', v_txt));
          v_bad := true;
        ELSIF NOT v_active
              AND NOT (v_txt = ANY (public.attr_answer_tokens(v_prior -> v_def.attr_key))) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'inactiveOption', 'detail', v_txt));
          v_bad := true;
        ELSIF v_def.allowed_options IS NOT NULL
              AND NOT (v_txt = ANY (v_def.allowed_options))
              AND NOT (v_txt = ANY (public.attr_answer_tokens(v_prior -> v_def.attr_key))) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'optionNotAllowed', 'detail', v_txt));
          v_bad := true;
        -- contract E4: an option none of the markets is offered, unless the ad keeps that answer
        ELSIF v_markets IS NOT NULL
              AND NOT (v_txt = ANY (public.attr_answer_tokens(v_kept -> v_def.attr_key)))
              AND NOT EXISTS (
                SELECT 1 FROM jsonb_array_elements(
                         CASE WHEN jsonb_typeof(v_def.options) = 'array' THEN v_def.options ELSE '[]'::jsonb END) o
                 CROSS JOIN unnest(v_markets) m(market)
                 WHERE o.value->>'value' = v_txt
                   AND public.catalog_scope_rank(o.value->'markets', m.market) IS NOT NULL) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'optionNotInMarket', 'detail', v_txt));
          v_bad := true;
        -- Bundle 8 B1 / INC-477 — the chosen options' `allowed` fold; a stored
        -- combination this save leaves as it was is kept.
        ELSIF v_allow ? v_def.attr_key
              AND NOT ((v_allow->v_def.attr_key) @> jsonb_build_array(v_txt))
              AND NOT (v_txt = ANY (public.attr_answer_tokens(v_prior -> v_def.attr_key))
                AND NOT EXISTS (
                  SELECT 1 FROM jsonb_array_elements_text(v_contrib->v_def.attr_key) c(k)
                   WHERE (CASE WHEN jsonb_typeof(v_prior->c.k) = 'string' THEN v_prior->>c.k
                               WHEN jsonb_typeof(v_prior->c.k) = 'object'
                                AND jsonb_typeof(v_prior->c.k->'value') = 'string'
                                 THEN v_prior->c.k->>'value' END)
                         IS DISTINCT FROM
                         (CASE WHEN jsonb_typeof(v_attrs->c.k) = 'string' THEN v_attrs->>c.k
                               WHEN jsonb_typeof(v_attrs->c.k) = 'object'
                                AND jsonb_typeof(v_attrs->c.k->'value') = 'string'
                                 THEN v_attrs->c.k->>'value' END))) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'optionNotAllowed', 'detail', v_txt));
          v_bad := true;
        END IF;
        v_seen := v_seen || v_txt;
        v_found := NULL; v_active := NULL;
      END LOOP;
      CONTINUE WHEN v_bad;

      IF 'other' = ANY (v_seen) AND v_allow_other THEN
        v_txt := btrim(coalesce(public.attr_answer_other_text(v_val), ''));
        IF v_txt = '' OR char_length(v_txt) > 120 THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'otherNeedsText'));
          CONTINUE;
        END IF;
        -- Bundle 2 step 3 — an Other write-in is free text: the phone rule
        -- applies, reason contactInText at this attribute.
        IF public.attr_contact_like(v_txt) THEN
          v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'contactInText'));
          CONTINUE;
        END IF;
        IF v_def.attr_type = 'single_select' THEN
          v_norm := v_norm || jsonb_build_object(v_def.attr_key,
            jsonb_build_object('value', 'other', 'text', v_txt));
        ELSE
          v_norm := v_norm || jsonb_build_object(v_def.attr_key,
            (SELECT jsonb_agg(CASE WHEN u.t = 'other'
                                   THEN jsonb_build_object('value', 'other', 'text', v_txt)
                                   ELSE to_jsonb(u.t) END ORDER BY u.i)
               FROM unnest(v_seen) WITH ORDINALITY u(t, i)));
        END IF;
      ELSIF v_def.attr_type = 'single_select' THEN
        v_norm := v_norm || jsonb_build_object(v_def.attr_key, to_jsonb(v_seen[1]));
      ELSE
        v_norm := v_norm || jsonb_build_object(v_def.attr_key, to_jsonb(v_seen));
      END IF;

    ELSE
      v_ref := v_ref || jsonb_build_array(jsonb_build_object('attr_key', v_def.attr_key, 'reason', 'badType', 'detail', v_def.attr_type));
    END IF;
  END LOOP;

  IF jsonb_array_length(v_ref) > 0 THEN
    RETURN jsonb_build_object('ok', false, 'refusals', v_ref);
  END IF;
  RETURN jsonb_build_object('ok', true, 'attrs', v_norm);
END $wm_attrs$;
REVOKE ALL ON FUNCTION public.validate_listing_attributes_for(uuid, jsonb, jsonb, text[], text[], jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_listing_attributes_for(uuid, jsonb, jsonb, text[], text[], jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.validate_listing_attributes(
  p_category_id uuid, p_attrs jsonb, p_prior jsonb DEFAULT NULL, p_defer_keys text[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  RETURN public.validate_listing_attributes_for(p_category_id, p_attrs, p_prior, p_defer_keys, NULL::text[], NULL::jsonb);
END
$fn$;
REVOKE ALL ON FUNCTION public.validate_listing_attributes(uuid, jsonb, jsonb, text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_listing_attributes(uuid, jsonb, jsonb, text[]) TO service_role;

-- ------------------------------------------------------------ 3. validate_listing_draft (computed insertion)
DO $wm_draft$
DECLARE
  v_oid      regprocedure := 'public.validate_listing_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid)'::regprocedure;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_acl      text;
  v_pairs    text[][] := ARRAY[
      [E'  v_prof    public.profiles%ROWTYPE;\nBEGIN\n',
       E'  v_prof    public.profiles%ROWTYPE;\n  -- the wider-market plan (contract E4)\n  v_markets text[];\n  v_kept    jsonb;\nBEGIN\n  -- the ad''s markets are its places'' countries, never a market a browser names: the places sent; with none\n  -- sent, the stored places of the ad; with no place at all, none, and no scope is applied\n  IF cardinality(coalesce(p_coverage, ''{}''::uuid[])) > 0 THEN\n    SELECT array_agg(DISTINCT l.country_code::text ORDER BY l.country_code::text)\n      INTO v_markets\n      FROM unnest(p_coverage) c(id)\n      JOIN public.locations l ON l.id = c.id;\n  ELSIF p_listing_id IS NOT NULL THEN\n    SELECT array_agg(DISTINCT l.country_code::text ORDER BY l.country_code::text)\n      INTO v_markets\n      FROM public.listing_locations x JOIN public.locations l ON l.id = x.location_id\n     WHERE x.listing_id = p_listing_id;\n  END IF;\n  -- a posted ad keeps the category it holds and the answers it holds, whatever any market''s list says\n  IF p_listing_id IS NOT NULL THEN\n    SELECT coalesce(x.attributes, ''{}''::jsonb)\n      INTO v_kept\n      FROM public.listings x\n     WHERE x.id = p_listing_id AND x.published_first_at IS NOT NULL AND x.category_id = p_category_id;\n  END IF;\n',
       '1'],
      [E'      v_ref := v_ref || jsonb_build_array(jsonb_build_object(''field'',''category_id'',''reason'',''categoryNotPostable''));\n    END IF;\n',
       E'      v_ref := v_ref || jsonb_build_array(jsonb_build_object(''field'',''category_id'',''reason'',''categoryNotPostable''));\n    -- contract E4: a category none of the ad''s markets offers is refused, unless the posted ad keeps it\n    ELSIF v_markets IS NOT NULL AND v_kept IS NULL\n          AND NOT EXISTS (SELECT 1 FROM unnest(v_markets) m(market)\n                           WHERE public.category_in_market(p_category_id, m.market)) THEN\n      v_ref := v_ref || jsonb_build_array(jsonb_build_object(''field'',''category_id'',''reason'',''categoryNotInMarket'',\n                                                             ''detail'', array_to_string(v_markets, '','')));\n    END IF;\n',
       '1'],
      [E'    v_res := public.validate_listing_attributes(p_category_id, coalesce(p_attributes, ''{}''::jsonb), p_prior,\n             CASE WHEN p_step < 4 THEN v_deal ELSE NULL END);\n',
       E'    v_res := public.validate_listing_attributes_for(p_category_id, coalesce(p_attributes, ''{}''::jsonb), p_prior,\n             CASE WHEN p_step < 4 THEN v_deal ELSE NULL END, v_markets, v_kept);\n',
       '1'],
      [E'      IF v_kid.attr_key = ANY (v_deal) THEN\n        CONTINUE;\n      END IF;\n',
       E'      IF v_kid.attr_key = ANY (v_deal) THEN\n        CONTINUE;\n      END IF;\n      -- contract E4: a question none of the ad''s markets asks is not required, unless the ad keeps its answer\n      IF v_markets IS NOT NULL AND NOT coalesce(v_kept ? v_kid.attr_key, false)\n         AND NOT EXISTS (SELECT 1 FROM unnest(v_markets) m(market)\n                          CROSS JOIN LATERAL public.effective_category_links_for(p_category_id, m.market) f\n                           JOIN public.attributes a ON a.id = f.attribute_id\n                          WHERE a.attr_key = v_kid.attr_key) THEN\n        CONTINUE;\n      END IF;\n',
       '1'],
      [E'             AND (v_kid.allowed_options IS NULL OR (o.value->>''value'') = ANY (v_kid.allowed_options))\n',
       E'             AND (v_kid.allowed_options IS NULL OR (o.value->>''value'') = ANY (v_kid.allowed_options))\n             AND (v_markets IS NULL OR EXISTS (SELECT 1 FROM unnest(v_markets) m(market)\n                    WHERE public.catalog_scope_rank(o.value->''markets'', m.market) IS NOT NULL))\n',
       '1']];
  i          integer;
BEGIN
  SELECT replace(p.prosrc, chr(13), ''), pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef,
         p.provolatile, coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_new, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = v_oid;
  IF md5(v_new) IS DISTINCT FROM '491536378cd106df1bc9c04359c93847' THEN
    RAISE EXCEPTION 'wider-market file 2: the live validate_listing_draft is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> v_pairs[i][3]::integer THEN
      RAISE EXCEPTION 'wider-market file 2: change % of validate_listing_draft does not find its anchors', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM '0581a331e124ab7869e123e7a86f6e81' THEN
    RAISE EXCEPTION 'wider-market file 2: the new validate_listing_draft is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.validate_listing_draft(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $wm$%s$wm$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = v_oid
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '0581a331e124ab7869e123e7a86f6e81') THEN
    RAISE EXCEPTION 'wider-market file 2: validate_listing_draft drifted in its header, grants or body after the redeclaration';
  END IF;
END $wm_draft$;
REVOKE ALL ON FUNCTION public.validate_listing_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_listing_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-core-file-2
-- (a) grants; (b) THE EQUALITY: with no scope entered the old and the new check answer the same scratch rows the
-- same, for no market and for each scratch market; (c) the sibling's rows and ranks; (d) the check with scopes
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
  v_c      uuid;
  v_c2     uuid;
  v_c3     uuid;
  v_pc     uuid;
  v_cc     uuid;
  v_a      uuid;
  v_p      uuid;
  v_q      uuid;
  v_r      uuid;
  v_e      uuid;
  v_s      uuid;
  v_t      uuid;
  v_uu     uuid;
  v_k      jsonb;
  v_ad     uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_stored jsonb;
  v_cases  jsonb;
  v_case   jsonb;
  v_cov    uuid[];
  v_old    jsonb;
  v_new    jsonb;
  v_got    text;
  v_want   text;
  v_fns    text[];
  v_fn     text;
  v_state  text;
  v_msg    text;
  v_code   text;
  v_n      integer;
BEGIN
  -- (a)
  v_fns := ARRAY['public.effective_category_links_for(uuid,text)',
                 'public.validate_listing_attributes_for(uuid,jsonb,jsonb,text[],text[],jsonb)',
                 'public.validate_listing_attributes(uuid,jsonb,jsonb,text[])',
                 'public.validate_listing_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid)'];
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) x WHERE x.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'wider-market file 2 proof (a): the header or grants of % differ', v_fn;
    END IF;
  END LOOP;

  -- the refusals of an answer as one sorted text, or ok
  CREATE FUNCTION pg_temp.wm2_refs(p_answer jsonb) RETURNS text LANGUAGE sql AS $refs$
    SELECT CASE WHEN (p_answer ->> 'ok')::boolean THEN 'ok' ELSE (
      SELECT string_agg(y.s, ',' ORDER BY y.s)
        FROM (SELECT coalesce(x.value ->> 'attr_key', x.value ->> 'field') || ':' || (x.value ->> 'reason')
                     || coalesce(':' || (x.value ->> 'detail'), '') AS s
                FROM jsonb_array_elements(p_answer -> 'refusals') x) y) END
  $refs$;
  REVOKE ALL ON FUNCTION pg_temp.wm2_refs(jsonb) FROM PUBLIC;

  BEGIN
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_tag := 'e2e-mig-wm2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_word := 'scratch ' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_reach := 'e2e_mig_wm2_' || substr(v_hex, 19, 8);
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    IF v_m2 IS NULL THEN
      RAISE EXCEPTION 'wider-market file 2 proof: no free scratch codes';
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
       WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en LIKE 'e2e-mig-wm2-%';
      IF v_anc IS NULL THEN
        RAISE EXCEPTION 'wider-market file 2 proof: the scratch market has no anchor';
      END IF;
      UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-wm2-%';
      INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
      VALUES ('region', v_code, v_tag || ' region', v_tag || '-r' || lower(v_code), true, v_anc) RETURNING id INTO v_region;
      INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
      VALUES ('city', v_code, v_tag || ' city', v_tag || '-c' || lower(v_code), true, v_region, 9.03, 38.74)
      RETURNING id INTO v_place;
      v_city := v_city || v_place;
      INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach)
      VALUES (v_code, 50, v_reach);
    END LOOP;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c', v_tag || '-c', true, true, 9999) RETURNING id INTO v_c;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c2', v_tag || '-c2', true, true, 9999) RETURNING id INTO v_c2;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' c3', v_tag || '-c3', true, true, 9999) RETURNING id INTO v_c3;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' pc', v_tag || '-pc', true, true, 9999) RETURNING id INTO v_pc;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cc', v_tag || '-cc', true, true, 1) RETURNING id INTO v_cc;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_c, 9999), (NULL, v_c2, 9999), (NULL, v_c3, 9999), (NULL, v_pc, 9999), (v_pc, v_cc, 1);

    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_a_' || v_tail, v_tag || ' a', 'single_select',
            '[{"value":"x","label_en":"X"},{"value":"y","label_en":"Y"}]'::jsonb) RETURNING id INTO v_a;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_p_' || v_tail, v_tag || ' p', 'single_select',
            '[{"value":"x","label_en":"X"},{"value":"z","label_en":"Z"}]'::jsonb) RETURNING id INTO v_p;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_q_' || v_tail, v_tag || ' q', 'single_select',
            '[{"value":"q1","label_en":"Q1"},{"value":"q2","label_en":"Q2"}]'::jsonb) RETURNING id INTO v_q;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_r_' || v_tail, v_tag || ' r', 'single_select',
            '[{"value":"r1","label_en":"R1"},{"value":"r2","label_en":"R2"}]'::jsonb) RETURNING id INTO v_r;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, depends_on)
    VALUES ('e2e_mig_wm2_e_' || v_tail, v_tag || ' e', 'single_select',
            '[{"value":"e1","label_en":"E1","parent":"x","facts":{}},{"value":"e2","label_en":"E2","parent":"x"}]'::jsonb,
            v_a) RETURNING id INTO v_e;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_s_' || v_tail, v_tag || ' s', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb)
    RETURNING id INTO v_s;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_t_' || v_tail, v_tag || ' t', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb)
    RETURNING id INTO v_t;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES ('e2e_mig_wm2_u_' || v_tail, v_tag || ' u', 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb)
    RETURNING id INTO v_uu;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_required, display_order)
    VALUES (v_c, v_a, true, 1), (v_c, v_p, true, 2), (v_c, v_q, true, 3), (v_c, v_r, true, 4),
           (v_c, v_e, false, 5), (v_c, v_t, false, 6),
           (v_pc, v_s, false, 1), (v_pc, v_t, false, 2), (v_pc, v_uu, false, 3), (v_cc, v_s, false, 1);
    UPDATE public.category_attribute_links
       SET visible_when = jsonb_build_object('key', 'e2e_mig_wm2_p_' || v_tail, 'in', jsonb_build_array('x'))
     WHERE category_id = v_c AND attribute_id = v_q;

    v_k := jsonb_build_object(
      'a', 'e2e_mig_wm2_a_' || v_tail, 'p', 'e2e_mig_wm2_p_' || v_tail, 'q', 'e2e_mig_wm2_q_' || v_tail,
      'r', 'e2e_mig_wm2_r_' || v_tail, 'e', 'e2e_mig_wm2_e_' || v_tail);
    v_stored := jsonb_build_object(v_k ->> 'a', 'x', v_k ->> 'p', 'x', v_k ->> 'q', 'q1');
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, attributes)
    VALUES (v_ad, v_u, v_c, v_city[2], v_word, v_word, v_m2, 'active', now(), now(), now() + interval '10 days',
            'contact', v_stored);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 price_mode, attributes)
    VALUES (v_draft, v_u, v_c, v_city[2], v_word, v_word, v_m2, 'draft', 'contact', '{}'::jsonb);
    INSERT INTO public.listing_locations (listing_id, location_id)
    VALUES (v_ad, v_city[2]), (v_draft, v_city[2]) ON CONFLICT DO NOTHING;

    -- (b) no scope entered: the old check and the new one answer alike
    v_cases := jsonb_build_array(
      jsonb_build_object('step', 6, 'attrs', '{}'::jsonb, 'cov', jsonb_build_array(v_city[1])),
      jsonb_build_object('step', 6, 'attrs', v_stored || jsonb_build_object(v_k ->> 'r', 'r1', v_k ->> 'e', 'e1'),
                         'cov', jsonb_build_array(v_city[2])),
      jsonb_build_object('step', 5, 'attrs', jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'p', 'z', v_k ->> 'r', 'r2')),
      jsonb_build_object('step', 5, 'attrs', v_stored || jsonb_build_object(v_k ->> 'r', 'r1'), 'prior', v_stored, 'ad', v_ad),
      jsonb_build_object('step', 6, 'attrs', jsonb_build_object(v_k ->> 'a', 'bad', v_k ->> 'q', 'q1'),
                         'cov', jsonb_build_array(v_city[1], v_city[2])),
      jsonb_build_object('step', 3, 'attrs', jsonb_build_object(v_k ->> 'a', 'x', v_k ->> 'p', 'x', v_k ->> 'r', 'r1'),
                         'cov', jsonb_build_array(v_city[2])));
    v_n := 0;
    FOR v_case IN SELECT x.value FROM jsonb_array_elements(v_cases) x LOOP
      v_n := v_n + 1;
      v_cov := CASE WHEN v_case ? 'cov'
                    THEN ARRAY(SELECT y.value::uuid FROM jsonb_array_elements_text(v_case -> 'cov') y) END;
      v_old := pg_temp.wm2_old_draft(v_u, (v_case ->> 'step')::smallint, v_c, v_word, v_word, NULL, v_case -> 'attrs',
                 'contact', NULL, NULL, NULL, NULL, v_cov, '{}'::jsonb, v_case -> 'prior', NULL, false,
                 (v_case ->> 'ad')::uuid);
      v_new := public.validate_listing_draft(v_u, (v_case ->> 'step')::smallint, v_c, v_word, v_word, NULL,
                 v_case -> 'attrs', 'contact', NULL, NULL, NULL, NULL, v_cov, '{}'::jsonb, v_case -> 'prior', NULL,
                 false, (v_case ->> 'ad')::uuid);
      IF v_old IS DISTINCT FROM v_new THEN
        RAISE EXCEPTION 'wider-market file 2 proof (b): draft case % answered % before and % after', v_n, v_old, v_new;
      END IF;
      v_old := pg_temp.wm2_old_attrs(v_c, v_case -> 'attrs', v_case -> 'prior', NULL);
      IF v_old IS DISTINCT FROM public.validate_listing_attributes(v_c, v_case -> 'attrs', v_case -> 'prior', NULL)
         OR v_old IS DISTINCT FROM public.validate_listing_attributes_for(v_c, v_case -> 'attrs', v_case -> 'prior',
                                     NULL, ARRAY[v_m1], NULL)
         OR v_old IS DISTINCT FROM public.validate_listing_attributes_for(v_c, v_case -> 'attrs', v_case -> 'prior',
                                     NULL, ARRAY[v_m2], NULL)
         OR v_old IS DISTINCT FROM public.validate_listing_attributes_for(v_c, v_case -> 'attrs', v_case -> 'prior',
                                     NULL, ARRAY[v_m1, v_m2], NULL) THEN
        RAISE EXCEPTION 'wider-market file 2 proof (b): attribute case % differs', v_n;
      END IF;
    END LOOP;

    -- (c) the scopes: a question scoped on itself, a child's own link over its parent's, the ranks
    UPDATE public.attributes SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
     WHERE id IN (v_p, v_t, v_e) AND name_en LIKE 'e2e-mig-%';
    UPDATE public.attributes
       SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2))
     WHERE id = v_uu AND name_en LIKE 'e2e-mig-%';
    UPDATE public.attributes
       SET options = jsonb_build_array(jsonb_build_object('value', 'x', 'label_en', 'X'),
                       jsonb_build_object('value', 'y', 'label_en', 'Y',
                                          'markets', jsonb_build_object('only', jsonb_build_array(v_m1))))
     WHERE id = v_a AND name_en LIKE 'e2e-mig-%';
    UPDATE public.category_attribute_links SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1))
     WHERE (category_id = v_c AND attribute_id = v_r) OR (category_id = v_pc AND attribute_id = v_s);
    UPDATE public.category_attribute_links
       SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1), 'also', jsonb_build_array(v_m2))
     WHERE category_id = v_cc AND attribute_id = v_s;
    v_got := '';
    FOR v_case IN SELECT x.value FROM jsonb_array_elements(jsonb_build_array(
        jsonb_build_object('c', v_cc, 'm', v_m2), jsonb_build_object('c', v_cc, 'm', v_m1),
        jsonb_build_object('c', v_pc, 'm', v_m2), jsonb_build_object('c', v_cc))) x LOOP
      SELECT coalesce(string_agg(replace(replace(a.attr_key, 'e2e_mig_wm2_', ''), '_' || v_tail, '')
                                 || ':' || f.scope_rank || CASE WHEN f.inherited THEN 'i' ELSE '' END,
                                 ',' ORDER BY a.attr_key), '-')
        INTO v_want
        FROM public.effective_category_links_for((v_case ->> 'c')::uuid, v_case ->> 'm') f
        JOIN public.attributes a ON a.id = f.attribute_id;
      v_got := v_got || v_want || ';';
    END LOOP;
    IF v_got IS DISTINCT FROM 's:1,u:1i;s:0,t:0i,u:0i;u:1;s:0,t:0i,u:0i;' THEN
      RAISE EXCEPTION 'wider-market file 2 proof (c): the sibling answered %', v_got;
    END IF;
    IF EXISTS (SELECT 1 FROM public.effective_category_links_for(v_c, v_m2) f WHERE f.attribute_id IN (v_p, v_t, v_e, v_r)) THEN
      RAISE EXCEPTION 'wider-market file 2 proof (c): a question scoped away is still linked for the market';
    END IF;

    -- (d) the check with scopes: the places decide; a posted ad keeps its category and its answers
    UPDATE public.categories SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1)) WHERE id = v_c2 AND name_en LIKE 'e2e-mig-%';
    UPDATE public.categories SET market_scope = jsonb_build_object('except', jsonb_build_array(v_m1, v_m2)) WHERE id = v_c3 AND name_en LIKE 'e2e-mig-%';
    v_cases := jsonb_build_array(
      jsonb_build_object('step', 6, 'cov', jsonb_build_array(v_city[2]),
        'attrs', jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'p', 'x', v_k ->> 'r', 'r1'),
        'want', 'a:optionNotInMarket:y,p:questionNotInMarket,r:questionNotInMarket'),
      jsonb_build_object('step', 6, 'cov', jsonb_build_array(v_city[2]),
        'attrs', jsonb_build_object(v_k ->> 'a', 'x'), 'want', 'ok'),
      jsonb_build_object('step', 6, 'cov', jsonb_build_array(v_city[2]), 'attrs', v_stored,
        'want', 'p:questionNotInMarket'),
      jsonb_build_object('step', 6, 'cov', jsonb_build_array(v_city[1], v_city[2]),
        'attrs', v_stored || jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'r', 'r1'), 'want', 'ok'),
      jsonb_build_object('step', 6, 'cov', jsonb_build_array(v_city[1]),
        'attrs', v_stored || jsonb_build_object(v_k ->> 'r', 'r1'), 'want', 'e:required'),
      jsonb_build_object('step', 5,
        'attrs', v_stored || jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'r', 'r1'), 'want', 'ok'),
      jsonb_build_object('step', 5, 'ad', v_ad, 'prior', v_stored, 'attrs', v_stored, 'want', 'ok'),
      jsonb_build_object('step', 5, 'ad', v_ad, 'prior', v_stored,
        'attrs', v_stored || jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'r', 'r1'),
        'want', 'a:optionNotInMarket:y,r:questionNotInMarket'),
      jsonb_build_object('step', 6, 'cat', v_c2, 'cov', jsonb_build_array(v_city[2]), 'attrs', '{}'::jsonb,
        'want', 'category_id:categoryNotInMarket:' || v_m2),
      jsonb_build_object('step', 6, 'cat', v_c2, 'cov', jsonb_build_array(v_city[1], v_city[2]), 'attrs', '{}'::jsonb,
        'want', 'ok'),
      jsonb_build_object('step', 6, 'cat', v_c3, 'cov', jsonb_build_array(v_city[2], v_city[1]), 'attrs', '{}'::jsonb,
        'want', 'category_id:categoryNotInMarket:' || v_m1 || ',' || v_m2),
      jsonb_build_object('step', 5, 'cat', v_c2, 'attrs', '{}'::jsonb, 'want', 'ok'),
      -- from here the ad's own category is out of its market
      jsonb_build_object('out', true, 'step', 5, 'ad', v_ad, 'prior', v_stored, 'attrs', v_stored, 'want', 'ok'),
      jsonb_build_object('out', true, 'step', 5, 'ad', v_draft, 'attrs', '{}'::jsonb,
        'want', 'category_id:categoryNotInMarket:' || v_m2),
      jsonb_build_object('out', true, 'step', 5, 'ad', v_ad, 'cat', v_c2, 'attrs', '{}'::jsonb,
        'want', 'category_id:categoryNotInMarket:' || v_m2));
    v_n := 0;
    FOR v_case IN SELECT x.value FROM jsonb_array_elements(v_cases) x LOOP
      v_n := v_n + 1;
      IF v_case ? 'out' THEN
        UPDATE public.categories SET market_scope = jsonb_build_object('only', jsonb_build_array(v_m1)) WHERE id = v_c AND name_en LIKE 'e2e-mig-%';
      END IF;
      v_cov := CASE WHEN v_case ? 'cov'
                    THEN ARRAY(SELECT y.value::uuid FROM jsonb_array_elements_text(v_case -> 'cov') y) END;
      v_new := public.validate_listing_draft(v_u, (v_case ->> 'step')::smallint,
                 coalesce((v_case ->> 'cat')::uuid, v_c), v_word, v_word, NULL, v_case -> 'attrs', 'contact', NULL,
                 NULL, NULL, NULL, v_cov, '{}'::jsonb, v_case -> 'prior', NULL, false, (v_case ->> 'ad')::uuid);
      v_got := replace(replace(pg_temp.wm2_refs(v_new), 'e2e_mig_wm2_', ''), '_' || v_tail, '');
      IF v_got IS DISTINCT FROM v_case ->> 'want' THEN
        RAISE EXCEPTION 'wider-market file 2 proof (d): case % answered % and not %', v_n, v_got, v_case ->> 'want';
      END IF;
    END LOOP;
    v_new := public.validate_listing_attributes_for(v_c, jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'p', 'x', v_k ->> 'q', 'q1'),
               jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'p', 'x'), NULL, ARRAY[v_m2],
               jsonb_build_object(v_k ->> 'a', 'y', v_k ->> 'p', 'x'));
    IF pg_temp.wm2_refs(v_new) IS DISTINCT FROM 'ok' THEN
      RAISE EXCEPTION 'wider-market file 2 proof (d): kept answers were refused: %', v_new;
    END IF;

    RAISE EXCEPTION 'wider-market-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-market-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wm2-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wm2-%') THEN
    RAISE EXCEPTION 'wider-market file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-core-file-2

DROP FUNCTION pg_temp.wm2_old_draft(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, jsonb, integer, boolean, uuid);
DROP FUNCTION pg_temp.wm2_old_attrs(uuid, jsonb, jsonb, text[]);

INSERT INTO public.migration_marks (version) VALUES ('20261229140100') ON CONFLICT DO NOTHING;
