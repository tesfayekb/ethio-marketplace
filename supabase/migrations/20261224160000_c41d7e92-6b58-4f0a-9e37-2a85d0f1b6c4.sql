-- e2e-areas: feed
-- Stage 5, lane L5G, file 1 of 1: THE FILTER PANEL FOLLOWS THE POSTING FORM (INC-1938, DEC-939, DEC-940; by Lovable under
-- DEC-698, DEC-699: the supervisor's exact text, copied by the ruling's script and proven by the records list).
--   public.find_filters(uuid) is redeclared WHOLE, written out from its last declaration (20261222205000 :386; DEC-383) by
--   script; the live md5 is checked first and the new md5 by the proof. The ONLY change is what each filter says beside its
--   words: `depends_on`, the key of the filter its options hang under (null when that question is no filter of the panel);
--   `when`, the posting form's condition for the question, as stored (null when it is always asked); and on each option of a
--   list that hangs under another, its `parent` answer. Every value is catalogue data a visitor's posting form and the public
--   ad page already draw from; no row, table, grant or refusal changes. The panel's rules live in one place, the browser's
--   src/features/feed/find-dependence.ts. The grants are restated.
--   Proof: catalog facts, then the answer for a scratch category under a sentinel rollback.

DO $pre$
DECLARE
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261223160000') THEN
    RAISE EXCEPTION 'L5G: the migration marked 20261223160000 (996b2473) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224180000') THEN
    RAISE EXCEPTION 'L5G: this file is already applied (mark 20261224180000)';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = 'public.find_filters(uuid)'::regprocedure;
  IF v_md5 IS DISTINCT FROM '0f9bd45bea01f66b34c2a06324202540' THEN
    RAISE EXCEPTION 'L5G: the live find_filters is not its last declaration''s body (%)', v_md5;
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.find_filters(p_category_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_tops    integer;
  v_filters jsonb;
  v_price   jsonb;
  v_answer  jsonb;
BEGIN
  PERFORM public.door_context('public');
  IF p_category_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category_id AND c.is_active) THEN
    PERFORM public.door_refuse('unknownCategory');
  END IF;
  -- with no category: the filters every top category shares
  SELECT count(*) INTO v_tops FROM public.categories t
   WHERE p_category_id IS NULL AND t.is_active AND public.cat_primary_parent(t.id) IS NULL;
  SELECT coalesce(jsonb_agg(x.filter ORDER BY x.rank, x.display_order, x.key), '[]'::jsonb) INTO v_filters
    FROM (
      -- the category's filter links, read once
      WITH links AS MATERIALIZED (SELECT * FROM public.find_links(p_category_id)),
           -- INC-1938: when the posting form asks each question of the category
           asked AS MATERIALIZED (SELECT e.attribute_id, k.visible_when FROM public.effective_category_links(p_category_id) e
                                    JOIN public.category_attribute_links k ON k.id = e.link_id)
      SELECT a.attr_key AS key, min(l.filter_rank) AS rank, min(l.display_order) AS display_order,
             jsonb_build_object(
               'key', a.attr_key, 'type', a.attr_type, 'name_en', a.name_en, 'name_am', a.name_am,
               'unit', a.unit, 'unit_am', a.unit_am,
               -- INC-1938: the filter this list hangs under, and the form's condition for the question
               'depends_on', (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on
                                 AND EXISTS (SELECT 1 FROM links k WHERE k.attribute_id = p.id)),
               'when', (SELECT q.visible_when FROM asked q WHERE q.attribute_id = a.id),
               'other', (SELECT jsonb_build_object('unit', u.other_unit, 'factor', u.factor)
                           FROM public.unit_conversions u WHERE u.unit = a.unit),
               'options', CASE WHEN a.attr_type IN ('single_select', 'multi_select') THEN
                 (SELECT coalesce(jsonb_agg(jsonb_build_object('value', o.value ->> 'value', 'label_en', o.value ->> 'label_en',
                                                               'label_am', o.value ->> 'label_am')
                                          || CASE WHEN a.depends_on IS NULL THEN '{}'::jsonb
                                                  ELSE jsonb_build_object('parent', o.value ->> 'parent') END ORDER BY o.n), '[]'::jsonb)
                    FROM jsonb_array_elements(coalesce(a.options, '[]'::jsonb)) WITH ORDINALITY AS o(value, n)
                   WHERE o.value -> 'active' IS DISTINCT FROM 'false'::jsonb
                     AND EXISTS (SELECT 1 FROM links k
                                  WHERE k.attribute_id = a.id
                                    AND (k.allowed_options IS NULL OR o.value ->> 'value' = ANY (k.allowed_options)))) END,
               'rank', min(l.filter_rank)) AS filter
        FROM links l
        JOIN public.attributes a ON a.id = l.attribute_id
       WHERE a.attr_type IN ('single_select', 'multi_select', 'boolean', 'number')
       GROUP BY a.id
      HAVING p_category_id IS NOT NULL OR count(DISTINCT l.category_id) = v_tops) x;
  SELECT jsonb_build_object('enabled', c.price_enabled, 'period', c.default_price_period,
                            -- DEC-929: the panel offers the period where the category or one below it takes one
                            'periodLocked', c.price_period_locked AND NOT public.find_takes_periods(c.id))
    INTO v_price FROM public.categories c WHERE c.id = p_category_id;
  v_answer := jsonb_build_object('filters', v_filters,
                'price', coalesce(v_price, '{"enabled":true,"period":"once","periodLocked":true}'::jsonb));
  RETURN v_answer || jsonb_build_object('version', md5(v_answer::text));
END $fn$;
REVOKE ALL ON FUNCTION public.find_filters(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_filters(uuid) TO anon, authenticated, service_role;

DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_keys  text[];
  v_cat   uuid;
  v_ids   uuid[];
  v_ans   jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.find_filters(uuid)'::regprocedure)
       <> '6a3e50fea5884ab4b2f1c9c7a8115013'
     OR NOT has_function_privilege('anon', 'public.find_filters(uuid)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.find_filters(uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}'
               FROM pg_proc p WHERE p.oid = 'public.find_filters(uuid)'::regprocedure) THEN
    RAISE EXCEPTION 'L5G proof (a): the body, the grants or the flags of find_filters differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-l5g-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY['e2e_mig_make_', 'e2e_mig_model_', 'e2e_mig_size_', 'e2e_mig_plan_', 'e2e_mig_off_'];
    SELECT array_agg(k || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr') ORDER BY n) INTO v_keys
      FROM unnest(v_keys) WITH ORDINALITY u(k, n);
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.categories (name_en, slug, price_enabled, default_price_period, price_period_locked, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, 'once', true, true, true, 9999) RETURNING id INTO v_cat;
    v_ids := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
    INSERT INTO public.attributes (id, attr_key, name_en, attr_type, options)
    VALUES (v_ids[1], v_keys[1], v_tag || ' make', 'single_select', '[{"value":"m1","label_en":"M1"},{"value":"m2","label_en":"M2"}]'::jsonb),
           (v_ids[5], v_keys[5], v_tag || ' off', 'single_select', '[{"value":"p","label_en":"P"}]'::jsonb);
    INSERT INTO public.attributes (id, attr_key, name_en, attr_type, options, depends_on)
    VALUES (v_ids[2], v_keys[2], v_tag || ' model', 'single_select',
            '[{"value":"x1","label_en":"X1","parent":"m1"},{"value":"other","label_en":"Other"}]'::jsonb, v_ids[1]),
           (v_ids[4], v_keys[4], v_tag || ' plan', 'multi_select', '[{"value":"q","label_en":"Q","parent":"p"}]'::jsonb, v_ids[5]);
    INSERT INTO public.attributes (id, attr_key, name_en, attr_type, unit) VALUES (v_ids[3], v_keys[3], v_tag || ' size', 'number', 'km');
    -- make, model and plan are filters; size is one the form asks for one make only; off is asked and is no filter
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank, display_order, visible_when)
    VALUES (v_cat, v_ids[1], true, 1, 1, NULL), (v_cat, v_ids[2], true, 2, 2, NULL),
           (v_cat, v_ids[3], true, 3, 3, jsonb_build_object('key', v_keys[1], 'in', jsonb_build_array('m1'))),
           (v_cat, v_ids[4], true, 4, 4, NULL), (v_cat, v_ids[5], true, NULL, 5, NULL);
    PERFORM set_config('door.outer', '', true);
    v_ans := public.find_filters(v_cat);
    SELECT string_agg((array_position(v_keys, f.value ->> 'key'))::text || ':'
             || coalesce((array_position(v_keys, f.value ->> 'depends_on'))::text, '-') || ':'
             || coalesce(replace(f.value -> 'when' ->> 'key', v_keys[1], 'make') || '=' || (f.value -> 'when' -> 'in' ->> 0), '-') || ':'
             || coalesce((SELECT string_agg((o.value ->> 'value') || CASE WHEN o.value ? 'parent' THEN '<' || coalesce(o.value ->> 'parent', '') ELSE '' END, '+' ORDER BY o.n)
                            FROM jsonb_array_elements(CASE WHEN jsonb_typeof(f.value -> 'options') = 'array' THEN f.value -> 'options' ELSE '[]'::jsonb END)
                                 WITH ORDINALITY o(value, n)), '-'), ',' ORDER BY f.n)
      INTO v_got FROM jsonb_array_elements(v_ans -> 'filters') WITH ORDINALITY f(value, n);
    IF v_got IS DISTINCT FROM '1:-:-:m1+m2,2:1:-:x1<m1+other<,3:-:make=m1:-,4:-:-:q<p'
       OR v_ans ->> 'version' IS DISTINCT FROM md5((v_ans - 'version')::text) THEN
      RAISE EXCEPTION 'L5G proof (b): the panel is % (%)', v_got, v_ans;
    END IF;
    IF jsonb_typeof(public.find_filters(NULL) -> 'filters') IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'L5G proof (c): the panel of every category did not answer';
    END IF;
    RAISE EXCEPTION 'l5g-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'l5g-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-l5g-%') THEN
    RAISE EXCEPTION 'L5G proof: a scratch row survived the rollback';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261224180000') ON CONFLICT DO NOTHING;
