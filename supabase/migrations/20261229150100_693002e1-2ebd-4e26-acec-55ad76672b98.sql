-- e2e-areas: admin-attributes, admin-imports
-- cursor-wider-market-files, file 2: the scope in an answer's record
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S1):
--   an option's record admits `markets` (attr_option_shape) and the attribute diff carries it
--   (attr_option_norm_v2).
-- Chained after file 1 (mark 20261229160000).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160000') THEN
    RAISE EXCEPTION 'wider-files file 2: the mark 20261229160000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160100') THEN
    RAISE EXCEPTION 'wider-files file 2: this file is already applied (mark 20261229160100)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.attr_option_shape(text,jsonb)'::regprocedure)
     IS DISTINCT FROM '2df33bb0ea435190f95f67f83ba9e07e' THEN
    RAISE EXCEPTION 'wider-files file 2: the live attr_option_shape is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.attr_option_norm_v2(jsonb)'::regprocedure)
     IS DISTINCT FROM 'b01b465f9a1965fa1c853dc6c3644634' THEN
    RAISE EXCEPTION 'wider-files file 2: the live attr_option_norm_v2 is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. an answer's scope in its record
CREATE OR REPLACE FUNCTION public.attr_option_shape(p_key text, p_options jsonb)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $m6$
DECLARE
  v_opt     jsonb;
  v_val     text;
  v_k       text;
  v_alias   text;
  v_all     text[] := ARRAY[]::text[];
  v_n       int;
  v_b       jsonb;
  v_bmin    text;
  v_bmax    text;
  v_sw      text;
BEGIN
  IF p_options IS NULL OR jsonb_typeof(p_options) <> 'array' THEN RETURN NULL; END IF;

  FOR v_opt IN SELECT value FROM jsonb_array_elements(p_options)
  LOOP
    CONTINUE WHEN jsonb_typeof(v_opt) <> 'object';
    v_val := COALESCE(v_opt->>'value', '');

    FOR v_k IN SELECT k FROM jsonb_object_keys(v_opt) k
    LOOP
      IF v_k NOT IN ('value','label_en','label_am','parent','active','bounds','aliases','allowed','facts','swatch','markets') THEN
        RETURN p_key || '|' || v_val || '|unknownOptionKey:' || v_k;
      END IF;
    END LOOP;

    IF v_opt ? 'active' AND jsonb_typeof(v_opt->'active') <> 'boolean' THEN
      RETURN p_key || '|' || v_val || '|activeNotBoolean';
    END IF;

    -- an answer's markets: a scope of the one shape; an answer for every market holds no key, and a null is refused
    IF v_opt ? 'markets' AND NOT public.catalog_scope_ok(v_opt -> 'markets') THEN
      RETURN p_key || '|' || v_val || '|badMarkets';
    END IF;

    IF v_opt ? 'aliases' THEN
      IF jsonb_typeof(v_opt->'aliases') <> 'array' THEN
        RETURN p_key || '|' || v_val || '|aliasesNotArray';
      END IF;
      v_n := jsonb_array_length(v_opt->'aliases');
      IF v_n < 1 OR v_n > 5 THEN
        RETURN p_key || '|' || v_val || '|aliasesCount:' || v_n::text;
      END IF;
      FOR v_alias IN SELECT x.value #>> '{}' FROM jsonb_array_elements(v_opt->'aliases') x
      LOOP
        IF v_alias IS NULL THEN RETURN p_key || '|' || v_val || '|aliasNotString'; END IF;
        IF char_length(v_alias) < 1 OR char_length(v_alias) > 32 THEN
          RETURN p_key || '|' || v_val || '|aliasLength:' || v_alias;
        END IF;
        IF v_alias ~ '[[:cntrl:]]' THEN
          RETURN p_key || '|' || v_val || '|aliasControlChar';
        END IF;
        IF lower(v_alias) = ANY (v_all) THEN
          RETURN p_key || '|' || v_val || '|aliasDuplicate:' || v_alias;
        END IF;
        v_all := v_all || lower(v_alias);
      END LOOP;
      IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_opt->'aliases') x
                  WHERE jsonb_typeof(x.value) <> 'string') THEN
        RETURN p_key || '|' || v_val || '|aliasNotString';
      END IF;
    END IF;

    IF v_opt ? 'bounds' THEN
      IF jsonb_typeof(v_opt->'bounds') <> 'object' THEN
        RETURN p_key || '|' || v_val || '|boundsNotObject';
      END IF;
      FOR v_k IN SELECT k FROM jsonb_object_keys(v_opt->'bounds') k
      LOOP
        v_b := v_opt->'bounds'->v_k;
        IF jsonb_typeof(v_b) <> 'object' THEN
          RETURN p_key || '|' || v_val || '|boundsNotObject:' || v_k;
        END IF;
        IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_b) bk WHERE bk NOT IN ('min','max','settled')) THEN
          RETURN p_key || '|' || v_val || '|boundsUnknownKey:' || v_k;
        END IF;
        -- M6 / INC-374 — "settled" only as the boolean true, and only beside
        -- a numeric min and max.
        IF v_b ? 'settled'
           AND (v_b->'settled' IS DISTINCT FROM 'true'::jsonb
                OR jsonb_typeof(v_b->'min') IS DISTINCT FROM 'number'
                OR jsonb_typeof(v_b->'max') IS DISTINCT FROM 'number') THEN
          RETURN p_key || '|' || v_val || '|boundsSettledNeedsRange:' || v_k;
        END IF;
        v_bmin := v_b #>> '{min}';
        v_bmax := v_b #>> '{max}';
        IF v_bmin IS NOT NULL AND NOT public.attr_bound_ok(v_bmin) THEN
          RETURN p_key || '|' || v_val || '|boundsBadValue:' || v_bmin;
        END IF;
        IF v_bmax IS NOT NULL AND NOT public.attr_bound_ok(v_bmax) THEN
          RETURN p_key || '|' || v_val || '|boundsBadValue:' || v_bmax;
        END IF;
        IF v_bmin ~ '^-?[0-9]+(\.[0-9]+)?$' AND v_bmax ~ '^-?[0-9]+(\.[0-9]+)?$'
           AND v_bmin::numeric > v_bmax::numeric THEN
          RETURN p_key || '|' || v_val || '|boundsMinAboveMax:' || v_k;
        END IF;
      END LOOP;
    END IF;

    -- DEC-057 — `allowed` is an object of select-target keys to value lists.
    IF v_opt ? 'allowed' THEN
      IF jsonb_typeof(v_opt->'allowed') <> 'object' THEN
        RETURN p_key || '|' || v_val || '|allowedNotObject';
      END IF;
      IF (SELECT count(*) FROM jsonb_object_keys(v_opt->'allowed') ak) > 5 THEN
        RETURN p_key || '|' || v_val || '|allowedTooMany';
      END IF;
      FOR v_k IN SELECT k FROM jsonb_object_keys(v_opt->'allowed') k
      LOOP
        v_b := v_opt->'allowed'->v_k;
        IF jsonb_typeof(v_b) <> 'array' THEN
          RETURN p_key || '|' || v_val || '|allowedValuesNotArray:' || v_k;
        END IF;
        v_n := jsonb_array_length(v_b);
        IF v_n < 1 THEN
          RETURN p_key || '|' || v_val || '|allowedEmpty:' || v_k;
        END IF;
        -- Bundle 2 step 19 — the ceiling on an option's allowed list is 150.
        IF v_n > 150 THEN
          RETURN p_key || '|' || v_val || '|allowedTooMany:' || v_k;
        END IF;
        IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_b) x
                    WHERE jsonb_typeof(x.value) <> 'string') THEN
          RETURN p_key || '|' || v_val || '|allowedValuesNotArray:' || v_k;
        END IF;
        IF (SELECT count(DISTINCT x.value #>> '{}') FROM jsonb_array_elements(v_b) x) <> v_n THEN
          RETURN p_key || '|' || v_val || '|allowedDuplicate:' || v_k;
        END IF;
      END LOOP;
    END IF;

    -- D18 — `facts` is a PREFILL, never a rule: an object of attribute keys to
    -- a scalar or a list of strings, at most 20 entries. The validator never
    -- reads it; the options read projects it for the form. BOUNDS ENFORCE,
    -- FACTS PREFILL.
    -- INC-236 — the KEY charset is the DEFINITION-KEY charset
    -- (^[a-z0-9_][a-z0-9_-]{1,63}$, hyphens allowed, matching attribute_key),
    -- so a real definition key such as 'fuel_type-vehicles' is accepted. The
    -- refusal text is unchanged: badFacts:key:<k>.
    IF v_opt ? 'facts' THEN
      IF jsonb_typeof(v_opt->'facts') <> 'object' THEN
        RETURN p_key || '|' || v_val || '|badFacts:notObject';
      END IF;
      IF (SELECT count(*) FROM jsonb_object_keys(v_opt->'facts') fk) > 20 THEN
        RETURN p_key || '|' || v_val || '|badFacts:tooMany';
      END IF;
      FOR v_k IN SELECT k FROM jsonb_object_keys(v_opt->'facts') k
      LOOP
        IF v_k !~ '^[a-z0-9_][a-z0-9_-]{1,63}$' THEN
          RETURN p_key || '|' || v_val || '|badFacts:key:' || v_k;
        END IF;
        v_b := v_opt->'facts'->v_k;
        IF jsonb_typeof(v_b) = 'array' THEN
          v_n := jsonb_array_length(v_b);
          IF v_n < 1 OR v_n > 20 THEN
            RETURN p_key || '|' || v_val || '|badFacts:listLength:' || v_k;
          END IF;
          IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_b) x
                      WHERE jsonb_typeof(x.value) <> 'string') THEN
            RETURN p_key || '|' || v_val || '|badFacts:listNotStrings:' || v_k;
          END IF;
        ELSIF jsonb_typeof(v_b) NOT IN ('string','number','boolean') THEN
          RETURN p_key || '|' || v_val || '|badFacts:value:' || v_k;
        END IF;
      END LOOP;
    END IF;

    -- D28 / M-SWATCH — WHAT COLOUR THIS OPTION IS, said by the catalogue. One
    -- STRING in exactly three spellings; anything else is refused by name, so a
    -- colour WORD ('red') or a short hex ('#GGG') can never land.
    IF v_opt ? 'swatch' THEN
      IF jsonb_typeof(v_opt->'swatch') <> 'string' THEN
        RETURN p_key || '|' || v_val || '|badSwatch:notString';
      END IF;
      v_sw := btrim(v_opt->>'swatch');
      IF v_sw = '' THEN
        RETURN p_key || '|' || v_val || '|badSwatch:empty';
      END IF;
      IF v_sw ~ '^pattern:' THEN
        v_k := lower(btrim(substring(v_sw from 9)));
        IF v_k NOT IN ('tabby','brindle','calico','tricolour','multicolour','striped') THEN
          RETURN p_key || '|' || v_val || '|badSwatch:pattern:' || v_k;
        END IF;
      ELSIF v_sw !~ '^#[0-9a-fA-F]{6}$'
        AND v_sw !~ '^#[0-9a-fA-F]{6}\|#[0-9a-fA-F]{6}$' THEN
        RETURN p_key || '|' || v_val || '|badSwatch:' || v_sw;
      END IF;
    END IF;
  END LOOP;

  RETURN NULL;
END $m6$;
REVOKE EXECUTE ON FUNCTION public.attr_option_shape(text, jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.attr_option_norm_v2(p_options jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(jsonb_agg(o.norm ORDER BY o.ord), '[]'::jsonb)
    FROM (
      SELECT x.ord,
             jsonb_build_object(
               'value',
                 btrim(COALESCE(CASE WHEN jsonb_typeof(x.value) = 'object'
                                     THEN x.value->>'value'
                                     ELSE x.value #>> '{}' END, '')),
               'label_en',
                 btrim(COALESCE(CASE WHEN jsonb_typeof(x.value) = 'object'
                                     THEN x.value->>'label_en' END, '')),
               'label_am',
                 btrim(COALESCE(CASE WHEN jsonb_typeof(x.value) = 'object'
                                     THEN x.value->>'label_am' END, '')),
               'parent',
                 btrim(COALESCE(CASE WHEN jsonb_typeof(x.value) = 'object'
                                     THEN x.value->>'parent' END, ''))
             )
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND x.value ? 'active'
                   AND (x.value->'active') = 'false'::jsonb
                  THEN jsonb_build_object('active', 'false'::jsonb)
                  ELSE '{}'::jsonb
                END
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND jsonb_typeof(x.value->'bounds') = 'object'
                   AND (x.value->'bounds') <> '{}'::jsonb
                  THEN jsonb_build_object('bounds', x.value->'bounds')
                  ELSE '{}'::jsonb
                END
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND jsonb_typeof(x.value->'aliases') = 'array'
                   AND jsonb_array_length(x.value->'aliases') > 0
                  THEN jsonb_build_object('aliases', x.value->'aliases')
                  ELSE '{}'::jsonb
                END
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND jsonb_typeof(x.value->'allowed') = 'object'
                   AND (x.value->'allowed') <> '{}'::jsonb
                  THEN jsonb_build_object('allowed', x.value->'allowed')
                  ELSE '{}'::jsonb
                END
             -- INC-239 — `facts` JOINS THE DIFF. An empty or absent object is
             -- invisible (so a file that never mentions facts stays silent),
             -- and any difference in the object is a `changed` verdict whose
             -- plan entry names `options`.
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND jsonb_typeof(x.value->'facts') = 'object'
                   AND (x.value->'facts') <> '{}'::jsonb
                  THEN jsonb_build_object('facts', x.value->'facts')
                  ELSE '{}'::jsonb
                END
             -- D28 / M-SWATCH — `swatch` JOINS THE DIFF on the same law: an
             -- absent or empty cell is invisible; a changed swatch is a
             -- `changed` verdict, never a file that reads as applied and lands
             -- nothing (F4).
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND jsonb_typeof(x.value->'swatch') = 'string'
                   AND btrim(x.value->>'swatch') <> ''
                  THEN jsonb_build_object('swatch', btrim(x.value->>'swatch'))
                  ELSE '{}'::jsonb
                END
             -- an answer's markets join the diff on the facts law: absent, invisible; a different one is a change
             || CASE
                  WHEN jsonb_typeof(x.value) = 'object'
                   AND jsonb_typeof(x.value->'markets') = 'object'
                   AND (x.value->'markets') <> '{}'::jsonb
                  THEN jsonb_build_object('markets', x.value->'markets')
                  ELSE '{}'::jsonb
                END AS norm
        FROM jsonb_array_elements(
               CASE WHEN jsonb_typeof(p_options) = 'array'
                    THEN p_options ELSE '[]'::jsonb END
             ) WITH ORDINALITY AS x(value, ord)
       WHERE NOT (jsonb_typeof(x.value) = 'object' AND NOT (x.value ? 'value'))
    ) o;
$function$;
REVOKE EXECUTE ON FUNCTION public.attr_option_norm_v2(jsonb) FROM PUBLIC, anon, authenticated;

-- >>> BEGIN PROOF cursor-wider-market-files-file-2
-- (a) headers and grants; (b) an answer's record; (c) its diff
DO $proof$
DECLARE
  v_fns   text[];
  v_scope jsonb := '{"only":["QA"],"also":["QB"]}';
  v_got   text;
  v_bare  jsonb;
  v_with  jsonb;
  i       integer;
BEGIN
  v_fns := ARRAY['public.attr_option_shape(text,jsonb)', 'public.attr_option_norm_v2(jsonb)'];
  FOR i IN 1..array_length(v_fns, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p
                    WHERE p.oid = v_fns[i]::regprocedure AND p.provolatile = 'i' AND NOT p.prosecdef
                      AND 'search_path=public' = ANY (p.proconfig))
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fns[i]::regprocedure)) a
                   WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fns[i]::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fns[i]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-files file 2 proof (a): the header or grants of % differ', v_fns[i];
    END IF;
  END LOOP;

  -- the shape only: a code with no market is the judge's to refuse
  v_got := concat_ws(' ',
    coalesce(public.attr_option_shape('k', jsonb_build_array(jsonb_build_object('value', 'a', 'markets', v_scope))), '-'),
    coalesce(public.attr_option_shape('k', '[{"value":"a"}]'::jsonb), '-'),
    public.attr_option_shape('k', '[{"value":"a","markets":null}]'::jsonb),
    public.attr_option_shape('k', '[{"value":"a","markets":{}}]'::jsonb),
    public.attr_option_shape('k', '[{"value":"a","markets":"only=QA"}]'::jsonb),
    public.attr_option_shape('k', '[{"value":"a","markets":{"only":["qa"]}}]'::jsonb),
    public.attr_option_shape('k', '[{"value":"a","market":{"only":["QA"]}}]'::jsonb));
  IF v_got IS DISTINCT FROM '- - k|a|badMarkets k|a|badMarkets k|a|badMarkets k|a|badMarkets k|a|unknownOptionKey:market' THEN
    RAISE EXCEPTION 'wider-files file 2 proof (b): the shape answered %', v_got;
  END IF;

  v_bare := public.attr_option_norm_v2('[{"value":"a","label_en":"A"}]'::jsonb);
  v_with := public.attr_option_norm_v2(jsonb_build_array(
    jsonb_build_object('value', 'a', 'label_en', 'A', 'markets', v_scope)));
  IF v_bare::text LIKE '%markets%' OR v_with -> 0 -> 'markets' IS DISTINCT FROM v_scope
     OR v_with - 0 IS DISTINCT FROM v_bare - 0
     OR (v_with -> 0) - 'markets' IS DISTINCT FROM v_bare -> 0
     OR v_with IS NOT DISTINCT FROM public.attr_option_norm_v2(
          '[{"value":"a","label_en":"A","markets":{"except":["QA"]}}]'::jsonb) THEN
    RAISE EXCEPTION 'wider-files file 2 proof (c): the diff is % and %', v_bare, v_with;
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261229160100') ON CONFLICT DO NOTHING;
