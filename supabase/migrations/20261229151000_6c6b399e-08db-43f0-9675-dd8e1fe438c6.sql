-- e2e-areas: admin-attributes, admin-imports
-- cursor-wider-market-files, file 11: the question's door takes the scope (contract S5)
-- (brief docs/governance/briefs/cursor-wider-market-files.md):
--   admin_upsert_attribute gains p_markets: NULL keeps, a blank clears, a value sets; a fault refuses badValue
--   markets. A save keeps the stored facts, swatch and markets its records do not name (INC-1965).
-- Chained after file 10 (mark 20261229160900).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160900') THEN
    RAISE EXCEPTION 'wider-files file 11: the mark 20261229160900 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161000') THEN
    RAISE EXCEPTION 'wider-files file 11: this file is already applied (mark 20261229161000)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)'::regprocedure)
     IS DISTINCT FROM 'abf1e417ea61bc03294a094e43c94421' THEN
    RAISE EXCEPTION 'wider-files file 11: the live admin_upsert_attribute is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the question's door
DROP FUNCTION public.admin_upsert_attribute(uuid, text, text, text, jsonb, text, text, text, text, text, text, smallint, text, text, integer, text);
CREATE OR REPLACE FUNCTION public.admin_upsert_attribute(p_id uuid, p_attr_key text, p_name_en text, p_attr_type text, p_options jsonb, p_help_text_en text, p_depends_on text DEFAULT NULL::text, p_unit text DEFAULT NULL::text, p_unit_am text DEFAULT NULL::text, p_min_bound text DEFAULT NULL::text, p_max_bound text DEFAULT NULL::text, p_decimals smallint DEFAULT NULL::smallint, p_format text DEFAULT NULL::text, p_preset text DEFAULT NULL::text, p_max_length integer DEFAULT NULL::integer, p_help_text_am text DEFAULT NULL::text, p_markets text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid; v_old jsonb; v_dep uuid; v_dep_key text; v_dep_type text;
  v_vals text[]; v_parent text; v_entry jsonb;
  v_cellmsg text; v_optmsg text; v_tkey text; v_ttype text;
  v_ocats uuid[]; v_tcats uuid[]; v_allowed jsonb;
  -- INC-200 — the EFFECTIVE cells: what the row will actually carry once a
  -- type change has cleared what no longer applies.
  v_stored_type text; v_newtype text;
  v_e_unit text; v_e_min text; v_e_max text; v_e_dec smallint; v_e_fmt text;
  v_e_pset text; v_e_maxlen integer; v_e_opts jsonb;
  -- M8c / C5 — unit_am: NULL keeps the stored value (a caller that does not
  -- send it never drops it, INC-188); '' clears; a type change off number clears.
  v_e_unit_am text;
  -- the question's scope as it will be stored, and the stored options a save keeps from
  v_e_scope jsonb; v_stored jsonb;
BEGIN
  -- one door, two acts: adding an attribute asks create; changing one asks update
  IF p_id IS NULL THEN
    PERFORM public.door_context('staff', 'attributes', 'create', 'staff_config', NULL, 'global');
  ELSE
    PERFORM public.door_context('staff', 'attributes', 'update', 'staff_config', NULL, 'global');
  END IF;

  IF p_attr_key IS NULL OR btrim(p_attr_key) = '' THEN
    PERFORM public.door_refuse('required', 'attr_key');
  END IF;

  IF EXISTS (SELECT 1 FROM public.attributes a
              WHERE a.attr_key = p_attr_key AND (p_id IS NULL OR a.id <> p_id)) THEN
    PERFORM public.door_refuse('duplicateKey');
  END IF;

  -- INC-200 — A TYPE CHANGE CLEARS THE CELLS THAT NO LONGER APPLY, whatever
  -- the caller passed: text cells (preset, max_length) off anything but text,
  -- number cells (unit, min, max, decimals, format) off anything but number,
  -- options off text/number/boolean. When the type is UNCHANGED, a NULL
  -- parameter keeps its old meaning exactly as before.
  v_e_unit   := p_unit;
  v_e_unit_am := NULLIF(btrim(p_unit_am), '');
  IF p_unit_am IS NULL AND p_id IS NOT NULL THEN
    SELECT a.unit_am INTO v_e_unit_am FROM public.attributes a WHERE a.id = p_id;
  END IF;
  v_e_min    := p_min_bound;
  v_e_max    := p_max_bound;
  v_e_dec    := p_decimals;
  v_e_fmt    := p_format;
  v_e_pset   := p_preset;
  v_e_maxlen := p_max_length;
  v_e_opts   := p_options;
  IF p_id IS NOT NULL THEN
    SELECT a.attr_type INTO v_stored_type FROM public.attributes a WHERE a.id = p_id;
    v_newtype := COALESCE(p_attr_type, v_stored_type);
    IF v_stored_type IS NOT NULL AND v_newtype IS DISTINCT FROM v_stored_type THEN
      IF v_newtype <> 'text' THEN
        v_e_pset := NULL;
        v_e_maxlen := NULL;
      END IF;
      IF v_newtype <> 'number' THEN
        v_e_unit := NULL;
        v_e_unit_am := NULL;
        v_e_min := NULL;
        v_e_max := NULL;
        v_e_dec := NULL;
        v_e_fmt := NULL;
      END IF;
      IF v_newtype IN ('text','number','boolean') THEN
        v_e_opts := NULL;
      END IF;
    END IF;
  END IF;

  -- the question's scope: NULL keeps the stored one, a blank text clears it, a value sets it
  IF p_markets IS NOT NULL THEN
    v_e_scope := public.catalog_scope_read(p_markets);
    IF public.catalog_scope_fault(v_e_scope, p_attr_key) THEN
      PERFORM public.door_refuse('badValue', 'markets');
    END IF;
  END IF;

  -- a save keeps what its screen does not know (INC-1965): under the same type, a record without facts, swatch or
  -- markets keeps the one the stored option of the same value holds; a null clears it, and no null is stored
  IF jsonb_typeof(v_e_opts) = 'array' THEN
    IF p_id IS NOT NULL AND v_newtype IS NOT DISTINCT FROM v_stored_type THEN
      SELECT a.options INTO v_stored FROM public.attributes a WHERE a.id = p_id;
    END IF;
    SELECT COALESCE(jsonb_agg(
             CASE WHEN jsonb_typeof(n.value) <> 'object' THEN n.value
             ELSE (SELECT COALESCE(jsonb_object_agg(k.key, k.value), '{}'::jsonb)
                     FROM jsonb_each(COALESCE(
                            (SELECT jsonb_object_agg(s.key, s.value)
                               FROM jsonb_array_elements(
                                      CASE WHEN jsonb_typeof(v_stored) = 'array' THEN v_stored ELSE '[]'::jsonb END) o
                              CROSS JOIN LATERAL jsonb_each(
                                      CASE WHEN jsonb_typeof(o.value) = 'object' THEN o.value ELSE '{}'::jsonb END) s
                              WHERE o.value ->> 'value' = n.value ->> 'value'
                                AND s.key IN ('facts', 'swatch', 'markets')), '{}'::jsonb) || n.value) k
                    WHERE NOT (k.key IN ('facts', 'swatch', 'markets') AND k.value = 'null'::jsonb))
             END ORDER BY n.ord), '[]'::jsonb)
      INTO v_e_opts
      FROM jsonb_array_elements(v_e_opts) WITH ORDINALITY n(value, ord);
  END IF;

  -- DEC-045 — exactly one parent, single_select, no self, no cycle.
  v_dep_key := NULLIF(btrim(COALESCE(p_depends_on, '')), '');
  IF v_dep_key IS NOT NULL THEN
    SELECT a.id, a.attr_type INTO v_dep, v_dep_type
      FROM public.attributes a WHERE a.attr_key = v_dep_key;
    IF v_dep IS NULL THEN
      PERFORM public.door_refuse('dependsUnknown', v_dep_key);
    END IF;
    IF v_dep_type IS DISTINCT FROM 'single_select' THEN
      PERFORM public.door_refuse('dependsNotSelect', v_dep_key);
    END IF;
    IF p_id IS NOT NULL AND v_dep = p_id THEN
      PERFORM public.door_refuse('dependsSelf');
    END IF;
    IF public.attr_dep_cycle(p_id, v_dep) THEN
      PERFORM public.door_refuse('dependsCycle', v_dep_key);
    END IF;
    v_vals := public.attr_option_values(v_dep);
  END IF;

  -- Every `parent` names a value of the depended-on definition; a `parent`
  -- without a dependency is refused outright (never silently dropped).
  FOR v_entry IN
    SELECT value FROM jsonb_array_elements(public.attr_option_norm(v_e_opts))
  LOOP
    v_parent := NULLIF(btrim(COALESCE(v_entry->>'parent','')), '');
    CONTINUE WHEN v_parent IS NULL;
    IF v_dep IS NULL THEN
      PERFORM public.door_refuse('parentWithoutDepends', v_parent);
    END IF;
    IF NOT (v_parent = ANY (COALESCE(v_vals, ARRAY[]::text[]))) THEN
      PERFORM public.door_refuse('parentNotInParent', v_parent);
    END IF;
  END LOOP;

  -- DEC-050 — the definition v2 cells, judged by the shared judge.
  v_cellmsg := public.attr_cell_check(p_attr_type, v_e_unit, v_e_min, v_e_max,
                                      v_e_dec::int, v_e_fmt, v_e_pset, v_e_maxlen,
                                      p_help_text_en, p_help_text_am, v_e_unit_am);
  IF v_cellmsg IS NOT NULL THEN
    PERFORM public.door_refuse('badCell', v_cellmsg);
  END IF;

  -- DEC-050 — the strict option shape. An unknown key is a refusal, never a
  -- silent drop; the refusal names the definition, the option and the reason.
  v_optmsg := public.attr_option_shape(p_attr_key, v_e_opts);
  IF v_optmsg IS NOT NULL THEN
    PERFORM public.door_refuse('badOption', v_optmsg);
  END IF;

  -- DEC-050 — a bounds target is a NUMBER definition linked, directly or by
  -- inheritance, in AT LEAST ONE category where this definition is linked (LIVE links) — DEC-057b.
  v_ocats := public.attr_postplan_cats(p_attr_key, '[]'::jsonb);
  FOREACH v_tkey IN ARRAY public.attr_bounds_targets(v_e_opts)
  LOOP
    SELECT a.attr_type INTO v_ttype FROM public.attributes a WHERE a.attr_key = v_tkey;
    IF v_ttype IS DISTINCT FROM 'number' THEN
      PERFORM public.door_refuse('boundsTargetNotNumber', p_attr_key || '|' || v_tkey);
    END IF;
    v_tcats := public.attr_cats_expand(public.attr_postplan_cats(v_tkey, '[]'::jsonb));
    IF COALESCE(array_length(v_ocats, 1), 0) > 0 AND NOT EXISTS (SELECT 1 FROM unnest(v_ocats) c WHERE c = ANY (v_tcats)) THEN
      PERFORM public.door_refuse('boundsTargetNotColinked', p_attr_key || '|' || v_tkey);
    END IF;
  END LOOP;

  -- DEC-057 — option-conditioned allowed values, judged against LIVE links by
  -- the single rule. Refusals are named exactly as the bounds path names its own.
  v_allowed := public.attr_allowed_check(p_attr_key, v_e_opts, '[]'::jsonb);
  IF v_allowed IS NOT NULL THEN
    CASE v_allowed->>'reason'
      WHEN 'allowedTargetCircular' THEN PERFORM public.door_refuse('allowedTargetCircular', v_allowed->>'detail');
      WHEN 'allowedTargetNotSelect' THEN PERFORM public.door_refuse('allowedTargetNotSelect', v_allowed->>'detail');
      WHEN 'allowedTargetNotColinked' THEN PERFORM public.door_refuse('allowedTargetNotColinked', v_allowed->>'detail');
      WHEN 'allowedUnknownValue' THEN PERFORM public.door_refuse('allowedUnknownValue', v_allowed->>'detail');
      ELSE RAISE EXCEPTION 'attr_allowed_check: unmapped reason %', v_allowed->>'reason';
    END CASE;
  END IF;

  IF p_id IS NULL THEN
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, help_text_en, depends_on,
                                   unit, min_bound, max_bound, decimals, format, preset,
                                   max_length, help_text_am, unit_am, market_scope)
    VALUES (p_attr_key, p_name_en, p_attr_type, v_e_opts, p_help_text_en, v_dep,
            v_e_unit, v_e_min, v_e_max, v_e_dec, v_e_fmt, v_e_pset,
            v_e_maxlen, p_help_text_am, v_e_unit_am, v_e_scope)
    RETURNING id INTO v_id;

    PERFORM public.log_audit('attribute.create', 'attributes', v_id::text,
      jsonb_build_object('attr_key', p_attr_key, 'attr_type', p_attr_type,
                         'depends_on', COALESCE(v_dep_key, ''),
                         'unit', v_e_unit, 'unit_am', v_e_unit_am, 'min_bound', v_e_min, 'max_bound', v_e_max,
                         'decimals', v_e_dec, 'format', v_e_fmt, 'preset', v_e_pset,
                         'max_length', v_e_maxlen, 'help_text_am', p_help_text_am,
                         'markets', public.catalog_scope_text(v_e_scope)));
  ELSE
    SELECT to_jsonb(a) || jsonb_build_object('scope_text', public.catalog_scope_text(a.market_scope))
      INTO v_old FROM public.attributes a WHERE a.id = p_id;
    IF v_old IS NULL THEN
      PERFORM public.door_refuse('unknownAttribute');
    END IF;

    -- INC-200 — the type and every cell travel in ONE statement, so no
    -- inapplicable cell is ever briefly held against the new type.
    UPDATE public.attributes a
       SET attr_key     = p_attr_key,
           name_en      = COALESCE(p_name_en, a.name_en),
           attr_type    = COALESCE(p_attr_type, a.attr_type),
           options      = v_e_opts,
           help_text_en = p_help_text_en,
           depends_on   = v_dep,
           unit         = v_e_unit,
           unit_am      = v_e_unit_am,
           min_bound    = v_e_min,
           max_bound    = v_e_max,
           decimals     = v_e_dec,
           format       = v_e_fmt,
           preset       = v_e_pset,
           max_length   = v_e_maxlen,
           help_text_am = p_help_text_am,
           market_scope = CASE WHEN p_markets IS NOT NULL THEN v_e_scope ELSE a.market_scope END,
           updated_at   = now()
     WHERE a.id = p_id;
    v_id := p_id;

    PERFORM public.log_audit('attribute.update', 'attributes', p_id::text,
      jsonb_build_object(
        'old', jsonb_build_object('attr_key', v_old->>'attr_key', 'name_en', v_old->>'name_en',
                                  'attr_type', v_old->>'attr_type', 'options', v_old->'options',
                                  'depends_on', v_old->>'depends_on',
                                  'unit', v_old->>'unit', 'unit_am', v_old->>'unit_am', 'min_bound', v_old->>'min_bound',
                                  'max_bound', v_old->>'max_bound', 'decimals', v_old->>'decimals',
                                  'format', v_old->>'format', 'preset', v_old->>'preset',
                                  'max_length', v_old->>'max_length',
                                  'help_text_en', v_old->>'help_text_en',
                                  'help_text_am', v_old->>'help_text_am',
                                  'markets', v_old->>'scope_text'),
        'new', (SELECT jsonb_build_object('attr_key', a.attr_key, 'name_en', a.name_en,
                                          'attr_type', a.attr_type, 'options', a.options,
                                          'depends_on', a.depends_on,
                                          'unit', a.unit, 'unit_am', a.unit_am, 'min_bound', a.min_bound,
                                          'max_bound', a.max_bound, 'decimals', a.decimals,
                                          'format', a.format, 'preset', a.preset,
                                          'max_length', a.max_length,
                                          'help_text_en', a.help_text_en,
                                          'help_text_am', a.help_text_am,
                                          'markets', public.catalog_scope_text(a.market_scope))
                  FROM public.attributes a WHERE a.id = p_id)));
  END IF;

  RETURN jsonb_build_object('ok', true, 'id', v_id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_upsert_attribute', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text,text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text,text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-11
-- (a) signature and grants; (b) the door keeps, clears and sets; a fault refuses and writes nothing;
-- (c) a save keeps the stored facts, swatch and markets; a null clears one; a changed type keeps none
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
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_n      int;
  v_cat    uuid;
  v_q      text;
  v_q1     uuid;
  v_link   uuid;
  v_opts   jsonb;
  v_ans    jsonb;
  v_got    text;
BEGIN
  IF to_regprocedure('public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)') IS NOT NULL
     OR has_function_privilege('anon', 'public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text,text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 11 proof (a): a signature or a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf11-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 11 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cat', v_tag || '-cat', true, true, 9998) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9998);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'attributes' AND p.action IN ('view', 'create', 'update'))
        OR (r.name = 'categories' AND p.action IN ('view', 'update'));
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 5 THEN
      RAISE EXCEPTION 'wider-files file 11 proof: a permission is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_staff, d.action, 1000 FROM public.rate_dials d
     WHERE d.action IN ('staff_config', 'staff_translation', 'import_preview', 'import_commit', 'import_undo');
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    v_opts := jsonb_build_array(
      jsonb_build_object('value', 'a', 'label_en', 'A', 'facts', jsonb_build_object('other_fact', 'x'),
                         'swatch', '#112233', 'markets', jsonb_build_object('only', jsonb_build_array(v_m1))),
      jsonb_build_object('value', 'b', 'label_en', 'B'));
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_upsert_attribute(NULL, v_q, 'One', 'single_select', v_opts, NULL,
                                           p_markets => 'only=' || lower(v_m1));
    v_q1 := (v_ans ->> 'id')::uuid;
    IF v_q1 IS NULL OR (SELECT public.catalog_scope_text(a.market_scope) FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%')
       IS DISTINCT FROM 'only=' || v_m1 THEN
      RAISE EXCEPTION 'wider-files file 11 proof (b): the create answered %', v_ans;
    END IF;

    -- (b) the question
    FOR v_got IN SELECT unnest(ARRAY['only=' || v_m3, 'every']) LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := public.admin_upsert_attribute(v_q1, v_q, 'One', 'single_select', v_opts, NULL, p_markets => v_got);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:markets' THEN
        RAISE EXCEPTION 'wider-files file 11 proof (b): % answered %', v_got, v_ans;
      END IF;
    END LOOP;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_upsert_attribute(v_q1, v_q, 'One', 'single_select', v_opts, NULL);
    SELECT public.catalog_scope_text(a.market_scope) INTO v_got FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%';
    IF v_got IS DISTINCT FROM 'only=' || v_m1 THEN
      RAISE EXCEPTION 'wider-files file 11 proof (b): no markets changed % (%)', v_got, v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_upsert_attribute(v_q1, v_q, 'One', 'single_select', v_opts, NULL, p_markets => '');
    IF (SELECT a.market_scope FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%') IS NOT NULL THEN
      RAISE EXCEPTION 'wider-files file 11 proof (b): a blank kept the scope (%)', v_ans;
    END IF;

    -- (c)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_upsert_attribute(v_q1, v_q, 'One', 'single_select', jsonb_build_array(
      jsonb_build_object('value', 'a', 'label_en', 'A2'), jsonb_build_object('value', 'b', 'label_en', 'B')), NULL);
    SELECT a.options -> 0 INTO v_ans FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%';
    IF v_ans IS DISTINCT FROM (v_opts -> 0) || jsonb_build_object('label_en', 'A2') THEN
      RAISE EXCEPTION 'wider-files file 11 proof (c): the save kept %', v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_upsert_attribute(v_q1, v_q, 'One', 'single_select', jsonb_build_array(
      jsonb_build_object('value', 'a', 'label_en', 'A', 'swatch', NULL),
      jsonb_build_object('value', 'b', 'label_en', 'B', 'facts', NULL, 'markets', NULL)), NULL);
    SELECT a.options INTO v_ans FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%';
    IF v_ans -> 0 IS DISTINCT FROM (v_opts -> 0) - 'swatch' OR v_ans -> 1 IS DISTINCT FROM v_opts -> 1 THEN
      RAISE EXCEPTION 'wider-files file 11 proof (c): a null left %', v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_upsert_attribute(v_q1, v_q, 'One', 'multi_select', jsonb_build_array(
      jsonb_build_object('value', 'a', 'label_en', 'A')), NULL);
    IF (SELECT a.options FROM public.attributes a WHERE a.id = v_q1 AND replace(a.attr_key, '_', '-') LIKE 'e2e-mig-%')
       IS DISTINCT FROM jsonb_build_array(jsonb_build_object('value', 'a', 'label_en', 'A')) THEN
      RAISE EXCEPTION 'wider-files file 11 proof (c): a changed type kept the stored keys (%)', v_ans;
    END IF;


    RAISE EXCEPTION 'wider-files-file-11-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-11-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf11-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf11_%') THEN
    RAISE EXCEPTION 'wider-files file 11 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-11

INSERT INTO public.migration_marks (version) VALUES ('20261229161000') ON CONFLICT DO NOTHING;
