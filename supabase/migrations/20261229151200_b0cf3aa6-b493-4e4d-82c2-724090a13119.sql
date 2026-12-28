-- e2e-areas: admin-attributes, admin-translations
-- cursor-wider-market-files, file 13: the staff readers answer the scopes; a language keeps its countries
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S5 and F5):
--   admin_list_attributes gains markets; the two link lists gain markets, example_use and question_markets;
--   admin_list_languages gains country_codes; admin_upsert_language's p_country_codes defaults to NULL, which
--   keeps the stored countries. A changed row type is a DROP and CREATE with the grants restated.
-- Chained after file 12 (mark 20261229161100).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161100') THEN
    RAISE EXCEPTION 'wider-files file 13: the mark 20261229161100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161200') THEN
    RAISE EXCEPTION 'wider-files file 13: this file is already applied (mark 20261229161200)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_list_attributes()'::regprocedure)
     IS DISTINCT FROM '286fbc3ab0fa4c5fc3a4f6cae9ab89a6' THEN
    RAISE EXCEPTION 'wider-files file 13: the live admin_list_attributes is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_list_category_attribute_links(uuid)'::regprocedure)
     IS DISTINCT FROM 'ff58ac7af9268b7d31f898ff9c1637b9' THEN
    RAISE EXCEPTION 'wider-files file 13: the live admin_list_category_attribute_links is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_list_effective_category_links(uuid)'::regprocedure)
     IS DISTINCT FROM '82fbe2f83230bb9037999572f2b27a52' THEN
    RAISE EXCEPTION 'wider-files file 13: the live admin_list_effective_category_links is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_list_languages()'::regprocedure)
     IS DISTINCT FROM '83b1b5b02edf04151d96a4323cb69bcd' THEN
    RAISE EXCEPTION 'wider-files file 13: the live admin_list_languages is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure)
     IS DISTINCT FROM 'f3e0546c4f92bd80afba961593137973' THEN
    RAISE EXCEPTION 'wider-files file 13: the live admin_upsert_language is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the readers
DROP FUNCTION public.admin_list_attributes();
CREATE OR REPLACE FUNCTION public.admin_list_attributes()
RETURNS TABLE(id uuid, attr_key text, name_en text, name_am text, attr_type text,
              options jsonb, help_text_en text, usage_count integer,
              depends_on_key text, created_at timestamp with time zone,
              unit text, min_bound text, max_bound text, decimals smallint,
              format text, preset text, max_length integer, help_text_am text,
              unit_am text, markets text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $m8c$
BEGIN
  PERFORM public.door_context('staff-reader', 'attributes', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT a.id, a.attr_key, a.name_en, a.name_am, a.attr_type,
         a.options, a.help_text_en,
         (SELECT count(*)::int FROM public.category_attribute_links l
           WHERE l.attribute_id = a.id),
         (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on),
         a.created_at,
         a.unit, a.min_bound, a.max_bound, a.decimals,
         a.format, a.preset, a.max_length, a.help_text_am, a.unit_am, public.catalog_scope_text(a.market_scope)
    FROM public.attributes a
   ORDER BY a.attr_key;
END $m8c$;
REVOKE ALL ON FUNCTION public.admin_list_attributes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_attributes() TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_attributes() TO service_role;

DROP FUNCTION public.admin_list_category_attribute_links(uuid);
CREATE OR REPLACE FUNCTION public.admin_list_category_attribute_links(p_category_id uuid)
RETURNS TABLE(link_id uuid, attribute_id uuid, attr_key text, name_en text, attr_type text,
              options jsonb, is_required boolean, is_filterable boolean,
              display_order integer, card_rank integer, fact_rank integer, depends_on_key text,
              allowed_options text[], default_value jsonb, visible_when jsonb, markets text, example_use text, question_markets text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'categories', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT l.id, a.id, a.attr_key, a.name_en, a.attr_type, a.options,
         l.is_required, l.is_filterable, l.display_order, l.card_rank, l.fact_rank::integer,
         (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on),
         l.allowed_options, l.default_value, l.visible_when,
         public.catalog_scope_text(l.market_scope), l.example_use, public.catalog_scope_text(a.market_scope)
    FROM public.category_attribute_links l
    JOIN public.attributes a ON a.id = l.attribute_id
   WHERE l.category_id = p_category_id
   ORDER BY l.display_order, a.name_en;
END $function$;
REVOKE ALL ON FUNCTION public.admin_list_category_attribute_links(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_category_attribute_links(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_category_attribute_links(uuid) TO service_role;

DROP FUNCTION public.admin_list_effective_category_links(uuid);
CREATE OR REPLACE FUNCTION public.admin_list_effective_category_links(p_category_id uuid)
RETURNS TABLE(link_id uuid, attribute_id uuid, attr_key text, name_en text, attr_type text,
              options jsonb, is_required boolean, is_filterable boolean,
              display_order integer, card_rank integer, fact_rank integer, inherited boolean,
              origin_id uuid, origin_slug text, origin_name_en text, depends_on_key text,
              allowed_options text[], default_value jsonb, visible_when jsonb, markets text, example_use text, question_markets text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'categories', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT e.link_id, a.id, a.attr_key, a.name_en, a.attr_type, a.options,
         e.is_required, e.is_filterable, e.display_order, e.card_rank, e.fact_rank,
         e.inherited, src.id, src.slug, src.name_en,
         (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on),
         l.allowed_options, l.default_value, l.visible_when,
         public.catalog_scope_text(l.market_scope), l.example_use, public.catalog_scope_text(a.market_scope)
    FROM public.effective_category_links(p_category_id) e
    JOIN public.attributes a ON a.id = e.attribute_id
    JOIN public.categories src ON src.id = e.origin_id
    JOIN public.category_attribute_links l ON l.id = e.link_id
   ORDER BY e.inherited, e.display_order, a.name_en;
END $function$;
REVOKE ALL ON FUNCTION public.admin_list_effective_category_links(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_effective_category_links(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_effective_category_links(uuid) TO service_role;

DROP FUNCTION public.admin_list_languages();
CREATE OR REPLACE FUNCTION public.admin_list_languages()
RETURNS TABLE(code text, name_en text, name_native text, rtl boolean, is_base boolean,
              enabled_admin boolean, enabled_public boolean, sort integer,
              created_at timestamptz, updated_at timestamptz, ai_approval boolean,
              ai_approval_shut_at timestamptz, ai_test jsonb, country_codes text[])
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
#variable_conflict use_column
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT l.code, l.name_en, l.name_native, l.rtl, l.is_base,
         l.enabled_admin, l.enabled_public, l.sort, l.created_at, l.updated_at,
         l.ai_approval, l.ai_approval_shut_at,
         -- the newest test of the language by its start time (one indexed lookup): null for a language with no run
         (SELECT jsonb_build_object(
                   'run', r.id, 'state', r.state, 'started_at', r.started_at, 'finished_at', r.finished_at,
                   'done', (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = r.id AND i.recorded_at IS NOT NULL),
                   'total', (SELECT count(*) FROM public.translation_test_items i WHERE i.run_id = r.id),
                   'counts', r.counts, 'translator', r.translator, 'reviewer', r.reviewer)
            FROM public.translation_test_runs r
           WHERE r.lang_code = l.code
           ORDER BY r.started_at DESC, r.id DESC LIMIT 1) AS ai_test,
         l.country_codes
    FROM public.languages l
   ORDER BY l.sort, l.code;
END $$;
REVOKE ALL ON FUNCTION public.admin_list_languages() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_languages() TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_languages() TO service_role;

-- ------------------------------------------------------------ 2. the language's save
CREATE OR REPLACE FUNCTION public.admin_upsert_language(p_code text, p_name_en text, p_name_native text, p_rtl boolean DEFAULT false, p_country_codes text[] DEFAULT NULL::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_code text; v_sort integer; v_countries text[];
BEGIN
  v_code := lower(btrim(COALESCE(p_code, '')));
  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)
  PERFORM pg_advisory_xact_lock(hashtextextended('languages' || chr(31) || v_code, 0));
  -- one door, two acts: adding a language asks create; changing one asks update
  IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_code) THEN
    PERFORM public.door_context('staff', 'languages', 'create', 'staff_config', NULL, 'global');
  ELSE
    PERFORM public.door_context('staff', 'languages', 'update', 'staff_config', NULL, 'global');
  END IF;
  IF v_code !~ '^[a-z]{2,8}(-[a-z0-9]{2,8})?$' THEN
    PERFORM public.door_refuse('badValue', 'code');
  END IF;
  IF btrim(COALESCE(p_name_en, '')) = '' OR btrim(COALESCE(p_name_native, '')) = '' THEN
    PERFORM public.door_refuse('nameRequired');
  END IF;

  -- NULL keeps the stored countries (a new language has none); an empty list clears them
  IF p_country_codes IS NOT NULL THEN
    SELECT COALESCE(array_agg(DISTINCT upper(btrim(c))), '{}'::text[]) INTO v_countries
      FROM unnest(p_country_codes) AS c
     WHERE btrim(c) <> '';
  END IF;

  v_sort := public.next_language_sort();

  INSERT INTO public.languages (code, name_en, name_native, rtl, sort, country_codes)
  VALUES (v_code, btrim(p_name_en), btrim(p_name_native), COALESCE(p_rtl, false),
          v_sort, COALESCE(v_countries, '{}'::text[]))
  ON CONFLICT (code) DO UPDATE
    SET name_en = EXCLUDED.name_en, name_native = EXCLUDED.name_native,
        rtl = EXCLUDED.rtl,
        country_codes = CASE WHEN v_countries IS NULL THEN languages.country_codes ELSE EXCLUDED.country_codes END,
        updated_at = now();

  PERFORM public.log_audit('translation.language_upsert', 'languages', v_code,
    jsonb_build_object('lang', v_code, 'action', 'upsert', 'machine', false,
                       'countries', (SELECT to_jsonb(l.country_codes) FROM public.languages l WHERE l.code = v_code)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_upsert_language', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_upsert_language(text,text,text,boolean,text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_language(text,text,text,boolean,text[]) TO authenticated;
GRANT ALL ON FUNCTION public.admin_upsert_language(text,text,text,boolean,text[]) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-files-file-13
-- (a) grants; (b) each reader answers the scopes in the text form; (c) a language keeps and clears countries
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
  v_q      uuid;
  v_lang   text;
  v_sig    text;
  v_ans    jsonb;
  v_got    text;
BEGIN
  FOREACH v_sig IN ARRAY ARRAY['admin_list_attributes()', 'admin_list_category_attribute_links(uuid)',
      'admin_list_effective_category_links(uuid)', 'admin_list_languages()',
      'admin_upsert_language(text,text,text,boolean,text[])'] LOOP
    IF has_function_privilege('anon', 'public.' || v_sig, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.' || v_sig, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-files file 13 proof (a): a grant of % differs', v_sig;
    END IF;
  END LOOP;
  BEGIN
    v_tag := 'e2e-mig-wf13-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 13 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' cat', v_tag || '-cat', true, true, 9998) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9998);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, market_scope)
    VALUES (replace(v_tag, '-', '_') || '_one', 'One', 'text', jsonb_build_object('except', jsonb_build_array(v_m2)))
    RETURNING id INTO v_q;
    INSERT INTO public.category_attribute_links
      (category_id, attribute_id, is_required, is_filterable, display_order, market_scope, example_use)
    VALUES (v_cat, v_q, false, false, 1, jsonb_build_object('only', jsonb_build_array(v_m1)), 'lead');
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'attributes' AND p.action IN ('view'))
        OR (r.name = 'categories' AND p.action IN ('view'))
        OR (r.name = 'translations' AND p.action IN ('view'))
        OR (r.name = 'languages' AND p.action IN ('create', 'update'));
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 5 THEN
      RAISE EXCEPTION 'wider-files file 13 proof: a permission is not declared';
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
    PERFORM set_config('door.outer', '', true);
    SELECT a.markets INTO v_got FROM public.admin_list_attributes() a WHERE a.id = v_q;
    IF v_got IS DISTINCT FROM 'except=' || v_m2 THEN
      RAISE EXCEPTION 'wider-files file 13 proof (b): the questions answered %', v_got;
    END IF;
    FOR v_got IN
      SELECT concat_ws(':', l.markets, l.example_use, l.question_markets)
        FROM public.admin_list_category_attribute_links(v_cat) l
      UNION ALL
      SELECT concat_ws(':', l.markets, l.example_use, l.question_markets)
        FROM public.admin_list_effective_category_links(v_cat) l LOOP
      IF v_got IS DISTINCT FROM 'only=' || v_m1 || ':lead:except=' || v_m2 THEN
        RAISE EXCEPTION 'wider-files file 13 proof (b): a link answered %', v_got;
      END IF;
    END LOOP;

    -- (c)
    SELECT 'q' || chr(g) || chr(h) INTO v_lang
      FROM generate_series(ascii('a'), ascii('t')) g, generate_series(ascii('a'), ascii('z')) h
     WHERE NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = 'q' || chr(g) || chr(h))
     LIMIT 1;
    FOR v_got IN SELECT unnest(ARRAY['-~', v_m1 || '~' || v_m1, '-~' || v_m1, '~']) LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := CASE WHEN split_part(v_got, '~', 1) = '-'
        THEN public.admin_upsert_language(v_lang, v_tag, v_tag)
        ELSE public.admin_upsert_language(v_lang, v_tag, v_tag, false,
               array_remove(ARRAY[lower(split_part(v_got, '~', 1))], '')) END;
      SELECT array_to_string(x.country_codes, ',') INTO v_sig FROM public.admin_list_languages() x WHERE x.code = v_lang;
      IF v_sig IS DISTINCT FROM split_part(v_got, '~', 2) THEN
        RAISE EXCEPTION 'wider-files file 13 proof (c): % left % (%)', v_got, v_sig, v_ans;
      END IF;
    END LOOP;

    RAISE EXCEPTION 'wider-files-file-13-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-13-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf13-%')
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key LIKE 'e2e_mig_wf13_%') THEN
    RAISE EXCEPTION 'wider-files file 13 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-13

INSERT INTO public.migration_marks (version) VALUES ('20261229161200') ON CONFLICT DO NOTHING;
