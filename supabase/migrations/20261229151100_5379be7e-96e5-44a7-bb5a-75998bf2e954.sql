-- e2e-areas: admin-attributes
-- cursor-wider-market-files, file 12: the link's door takes the scope and the examples (contract S5)
-- (brief docs/governance/briefs/cursor-wider-market-files.md):
--   admin_update_attribute_link gains p_markets and p_example_use: NULL keeps, a blank clears, a value sets; a
--   fault refuses badValue with the detail markets or example_use; the audit names both.
-- Chained after file 11 (mark 20261229161000).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161000') THEN
    RAISE EXCEPTION 'wider-files file 12: the mark 20261229161000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161100') THEN
    RAISE EXCEPTION 'wider-files file 12: this file is already applied (mark 20261229161100)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[])'::regprocedure)
     IS DISTINCT FROM '4fe573538124229cd3e1e6685e94fe24' THEN
    RAISE EXCEPTION 'wider-files file 12: the live admin_update_attribute_link is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the link's door
DROP FUNCTION public.admin_update_attribute_link(uuid, boolean, boolean, text[], jsonb, jsonb, text[]);
CREATE OR REPLACE FUNCTION public.admin_update_attribute_link(
  p_link_id uuid,
  p_is_required boolean DEFAULT NULL,
  p_is_filterable boolean DEFAULT NULL,
  p_allowed_options text[] DEFAULT NULL,
  p_default_value jsonb DEFAULT NULL,
  p_visible_when jsonb DEFAULT NULL,
  p_clear_cells text[] DEFAULT NULL,
  p_markets text DEFAULT NULL,
  p_example_use text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old public.category_attribute_links%ROWTYPE;
  v_new public.category_attribute_links%ROWTYPE;
  v_clear text[] := COALESCE(p_clear_cells, ARRAY[]::text[]);
  v_alw text[];
  v_dflt jsonb;
  v_vw jsonb;
  v_refusal text;
  v_seg text;
  v_key text;
  v_scope jsonb;
  v_use text := NULLIF(btrim(p_example_use), '');
BEGIN
  PERFORM public.door_context('staff', 'categories', 'update', 'staff_config', NULL, 'global');

  FOREACH v_seg IN ARRAY v_clear
  LOOP
    IF v_seg NOT IN ('allowed_options','default_value','visible_when') THEN
      PERFORM public.door_refuse('badClearCell', v_seg);
    END IF;
  END LOOP;

  SELECT * INTO v_old FROM public.category_attribute_links l WHERE l.id = p_link_id;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownLink');
  END IF;

  -- the link's scope and examples: NULL keeps the stored value, a blank text clears it, a value sets it
  IF p_markets IS NOT NULL THEN
    SELECT a.attr_key INTO v_key FROM public.attributes a WHERE a.id = v_old.attribute_id;
    v_scope := public.catalog_scope_read(p_markets);
    IF public.catalog_scope_fault(v_scope, v_key) THEN
      PERFORM public.door_refuse('badValue', 'markets');
    END IF;
  END IF;
  IF v_use NOT IN ('lead', 'never') THEN
    PERFORM public.door_refuse('badValue', 'example_use');
  END IF;

  -- The TARGET state of each cell: cleared, supplied, or unchanged.
  v_alw := CASE WHEN 'allowed_options' = ANY (v_clear) THEN NULL
                WHEN p_allowed_options IS NOT NULL THEN p_allowed_options
                ELSE v_old.allowed_options END;
  v_dflt := CASE WHEN 'default_value' = ANY (v_clear) THEN NULL
                 WHEN p_default_value IS NOT NULL AND jsonb_typeof(p_default_value) <> 'null'
                   THEN p_default_value
                 ELSE v_old.default_value END;
  v_vw := CASE WHEN 'visible_when' = ANY (v_clear) THEN NULL
               WHEN p_visible_when IS NOT NULL AND jsonb_typeof(p_visible_when) <> 'null'
                 THEN p_visible_when
               ELSE v_old.visible_when END;

  v_refusal := public.attr_link_cells_refusal(
    v_old.category_id, v_old.attribute_id, v_alw, v_dflt, v_vw);
  IF v_refusal IS NOT NULL THEN
    CASE split_part(v_refusal, ':', 1)
      WHEN 'badAllowedOption' THEN PERFORM public.door_refuse('badAllowedOption', substr(v_refusal, strpos(v_refusal, ':') + 1));
      WHEN 'badDefault' THEN PERFORM public.door_refuse('badDefault', substr(v_refusal, strpos(v_refusal, ':') + 1));
      WHEN 'badVisibleWhen' THEN PERFORM public.door_refuse('badVisibleWhen', substr(v_refusal, strpos(v_refusal, ':') + 1));
      WHEN 'admin.attributes.error.notFound' THEN PERFORM public.door_refuse('unknownAttribute');
      ELSE RAISE EXCEPTION 'attr_link_cells_refusal: unmapped answer %', v_refusal;
    END CASE;
  END IF;

  UPDATE public.category_attribute_links l
     SET is_required     = COALESCE(p_is_required, l.is_required),
         is_filterable   = COALESCE(p_is_filterable, l.is_filterable),
         allowed_options = v_alw,
         default_value   = v_dflt,
         visible_when    = v_vw,
         market_scope = CASE WHEN p_markets IS NOT NULL THEN v_scope ELSE l.market_scope END,
         example_use     = CASE WHEN p_example_use IS NOT NULL THEN v_use ELSE l.example_use END,
         updated_at      = now()
   WHERE l.id = p_link_id;

  SELECT * INTO v_new FROM public.category_attribute_links l WHERE l.id = p_link_id;

  PERFORM public.log_audit('attribute.link_update', 'category_attribute_links', p_link_id::text,
    jsonb_build_object(
      'category_id', v_old.category_id,
      'attribute_id', v_old.attribute_id,
      'old', jsonb_build_object('is_required', v_old.is_required,
                                'is_filterable', v_old.is_filterable,
                                'allowed_options', v_old.allowed_options,
                                'default_value', v_old.default_value,
                                'visible_when', v_old.visible_when,
                                'markets', public.catalog_scope_text(v_old.market_scope),
                                'example_use', v_old.example_use),
      'new', jsonb_build_object('is_required', v_new.is_required,
                                'is_filterable', v_new.is_filterable,
                                'allowed_options', v_new.allowed_options,
                                'default_value', v_new.default_value,
                                'visible_when', v_new.visible_when,
                                'markets', public.catalog_scope_text(v_new.market_scope),
                                'example_use', v_new.example_use)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_update_attribute_link', 'staff_config', SQLERRM);
END $$;
REVOKE ALL ON FUNCTION public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[],text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[],text,text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[],text,text) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-12
-- (a) signature and grants; (b) the door keeps, clears and sets; a fault refuses and writes nothing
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
  IF to_regprocedure('public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[])') IS NOT NULL
     OR has_function_privilege('anon', 'public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[],text,text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_update_attribute_link(uuid,boolean,boolean,text[],jsonb,jsonb,text[],text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 12 proof (a): a signature or a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf12-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 12 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cat', v_tag || '-cat', true, true, 9998) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9998);
    INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_q, 'One', 'text') RETURNING id INTO v_q1;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'categories' AND p.action IN ('view', 'update'));
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'wider-files file 12 proof: a permission is not declared';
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

    -- (b)
    INSERT INTO public.category_attribute_links (category_id, attribute_id, is_required, is_filterable, display_order)
    VALUES (v_cat, v_q1, false, false, 1) RETURNING id INTO v_link;
    FOR v_got IN SELECT unnest(ARRAY['markets|only=' || v_m3, 'example_use|maybe']) LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := public.admin_update_attribute_link(v_link,
        p_markets => CASE WHEN split_part(v_got, '|', 1) = 'markets' THEN substr(v_got, 9) END,
        p_example_use => CASE WHEN split_part(v_got, '|', 1) = 'example_use' THEN split_part(v_got, '|', 2) END);
      IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:' || split_part(v_got, '|', 1) THEN
        RAISE EXCEPTION 'wider-files file 12 proof (b): % answered %', v_got, v_ans;
      END IF;
    END LOOP;
    FOR v_got IN SELECT unnest(ARRAY[
        'except=' || v_m2 || '~lead~except=' || v_m2 || ':lead',
        '-~-~except=' || v_m2 || ':lead',
        '~never~:never',
        'only=' || v_m1 || '~~only=' || v_m1 || ':']) LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := public.admin_update_attribute_link(v_link,
        p_markets => NULLIF(split_part(v_got, '~', 1), '-'),
        p_example_use => NULLIF(split_part(v_got, '~', 2), '-'));
      IF (SELECT public.catalog_scope_text(l.market_scope) || ':' || coalesce(l.example_use, '')
            FROM public.category_attribute_links l WHERE l.id = v_link)
         IS DISTINCT FROM split_part(v_got, '~', 3) THEN
        RAISE EXCEPTION 'wider-files file 12 proof (b): % answered %', v_got, v_ans;
      END IF;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM public.audit_log g
                    WHERE g.action = 'attribute.link_update' AND g.entity_id = v_link::text
                      AND g.meta -> 'new' ->> 'markets' = 'only=' || v_m1) THEN
      RAISE EXCEPTION 'wider-files file 12 proof (b): the audit names no scope';
    END IF;

    RAISE EXCEPTION 'wider-files-file-12-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-12-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf12-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf12_%') THEN
    RAISE EXCEPTION 'wider-files file 12 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-12

INSERT INTO public.migration_marks (version) VALUES ('20261229161100') ON CONFLICT DO NOTHING;
