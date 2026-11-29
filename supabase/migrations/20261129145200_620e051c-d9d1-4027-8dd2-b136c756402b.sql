-- e2e-areas: admin-categories, admin-attributes, admin-imports, admin-countries, auth, posting

-- Cursor bundle C2b, Part D, file 3 of 5 — THE COUNTRY CODE'S SHAPE IS WRITTEN ONCE, AND NO DATABASE FUNCTION NAMES A LANGUAGE BY A LITERAL (INC-954,
-- its database half; brief docs/governance/briefs/cursor-bundle-c2b.md STEP 2 (3)). The app's twin is src/lib/locale.ts COUNTRY_CODE.
--   1. public.is_country_code(text): IMMUTABLE, the shape ^[A-Z]{2}$ (false for NULL); service role only, as language_code is.
--   2. The shape check in admin_set_country_active, admin_set_country_root_order, admin_upsert_country, assign_role, door_filter_countries,
--      residency_country_for and loc_import_plan is a call of is_country_code; a quoted language that names a language — the pair's language in
--      attr_export_payload, cat_export_rows, loc_export_row, catalog_find_path, catalog_find_refresh (the alias's script) and attr_import_plan,
--      the base and pair in handle_new_user — is a call of language_code('base') or language_code('pair').
--   3. What stays, read site by site (listed in scripts/conformance/sql-locale-allowlist.txt by the census): admin_sync_ui_keys' 'en' (a payload
--      field's name), attr_cell_check's 'en' / 'am' (the help_text_<language> field names), catalog_find_refresh's 'en' / 'am' beside name_en,
--      name_am and label_en, label_am (tags bound to the schema's _en / _am columns), price_unit_labels' 'en' / 'am' (JSON keys over label_en /
--      label_am), and validate_listing_attributes' [A-Z]{2} (the shape of a vehicle plate's last letters, not a country code).
-- Each function is redeclared WHOLE from its last declaration (the two over 10 KB, attr_import_plan and loc_import_plan, by computed insertion from
-- the live body, md5-guarded before and after), byte for byte apart from the named change. Behaviour is unchanged: the proof compares each
-- function's flags, grants, argument defaults and result before and after, and exercises the shape function and two of its callers.

DO $pre$
DECLARE
  v_fn  text;
  v_was text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129180100') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the mark 20261129180100 (cursor-bundle-c2b, file 2) must be applied first';
  END IF;
  IF to_regprocedure('public.is_country_code(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: is_country_code already exists';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.admin_set_country_active(text,boolean,boolean)', 'e04c4eb5be72bd2b5a794150a2269de0'),
    ('public.admin_set_country_root_order(text,uuid[])', '17138fe248c76d25009e109306b8d785'),
    ('public.admin_upsert_country(text,text,text,text,integer)', '7209bdfc35f85997db188d2dcb6e6475'),
    ('public.assign_role(uuid,text,character)', 'c3ebab1053ab8977c6b87754d7893110'),
    ('public.door_filter_countries(text[],text)', '082a4b33fe8ae87959cdbc26c3f07a37'),
    ('public.residency_country_for(uuid,text)', '39dd5574194a1f6e7d057f7d77eccbbd'),
    ('public.attr_export_payload(text)', 'd77732ed7c37a4363b0a969577b74d38'),
    ('public.cat_export_rows(uuid)', 'a76aef932e8ecfae32116467525efe34'),
    ('public.loc_export_row(uuid)', '8f071a6f2a844b1ccbcc4a120def77f2'),
    ('public.catalog_find_path(uuid,text)', '925de60b050cd6dd68a106ca759d53b1'),
    ('public.catalog_find_refresh(boolean)', '14df96bf09cd53f4f979fc6acaac16ec'),
    ('public.handle_new_user()', '3a7a133552b0364ac532b7617f6b41ea'),
    ('public.attr_import_plan(jsonb,jsonb,text)', 'b8a140b73f535e16bf7997af3b74c994'),
    ('public.loc_import_plan(jsonb,jsonb,text)', '9d5650e56c2e476328f9540337eeed90')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 3: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
  -- the flags, grants, defaults and result of every function this file redeclares, kept for the proof's comparison
  PERFORM set_config('c2b.f3_snap', (
    SELECT string_agg(format('%s|%s|%s|%s|%s|%s|%s|%s', p.oid::regprocedure, p.provolatile, p.prosecdef, coalesce(p.proconfig::text, ''),
                             coalesce(p.proacl::text, ''), pg_get_function_result(p.oid), coalesce(p.proargdefaults::text, ''), p.prolang),
                      E'\n' ORDER BY p.oid::regprocedure::text)
      FROM pg_proc p WHERE p.oid = ANY (ARRAY[
        'public.admin_set_country_active(text,boolean,boolean)'::regprocedure,
        'public.admin_set_country_root_order(text,uuid[])'::regprocedure,
        'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure,
        'public.assign_role(uuid,text,character)'::regprocedure,
        'public.door_filter_countries(text[],text)'::regprocedure,
        'public.residency_country_for(uuid,text)'::regprocedure,
        'public.attr_export_payload(text)'::regprocedure,
        'public.cat_export_rows(uuid)'::regprocedure,
        'public.loc_export_row(uuid)'::regprocedure,
        'public.catalog_find_path(uuid,text)'::regprocedure,
        'public.catalog_find_refresh(boolean)'::regprocedure,
        'public.handle_new_user()'::regprocedure,
        'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure,
        'public.loc_import_plan(jsonb,jsonb,text)'::regprocedure])), false);
END $pre$;

-- ------------------------------------------------------------ 1. the country code's shape, once
CREATE FUNCTION public.is_country_code(p_code text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $function$
  SELECT coalesce(p_code ~ '^[A-Z]{2}$', false)
$function$;
COMMENT ON FUNCTION public.is_country_code(text) IS
  'The shape of a country code, written once for the database (the app''s twin is COUNTRY_CODE in src/lib/locale.ts): two capital letters. NULL is not a code. A shape, not membership: whether a market holds it is the registry''s.';
REVOKE ALL ON FUNCTION public.is_country_code(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_country_code(text) TO service_role;

-- ------------------------------------------------------------ 2. admin_set_country_active (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.admin_set_country_active(p_code text, p_active boolean, p_force_hide boolean DEFAULT false)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_code   char(2);
  v_row    public.countries;
  v_anchor uuid;
  v_scope  char(2);
BEGIN
  SELECT c.code INTO v_scope FROM public.countries c WHERE c.code = upper(coalesce(p_code, ''));
  PERFORM public.door_context('staff', 'countries', 'activate', 'staff_config', v_scope, 'match');

  IF NOT public.is_country_code(upper(coalesce(p_code, ''))) THEN PERFORM public.door_refuse('badCountryCode'); END IF;
  v_code := upper(coalesce(p_code, ''));
  SELECT * INTO v_row FROM public.countries WHERE code = v_code;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownCountry'); END IF;

  IF p_active THEN
    UPDATE public.countries SET is_active = true WHERE code = v_code;

    SELECT id INTO v_anchor FROM public.locations
     WHERE level = 'country' AND country_code = v_code LIMIT 1;
    IF v_anchor IS NULL THEN
      INSERT INTO public.locations (parent_id, level, country_code, name_en, slug, is_active, source)
      VALUES (NULL, 'country', v_code, v_row.name_en,
              public.location_slug_candidate(v_row.name_en, NULL), true, 'admin')
      RETURNING id INTO v_anchor;
    ELSE
      UPDATE public.locations SET is_active = true WHERE id = v_anchor;
    END IF;

    PERFORM public.log_audit('country.open', 'country', v_code,
      jsonb_build_object('anchor', v_anchor, 'force_hide', p_force_hide));
  ELSE
    IF NOT p_force_hide AND EXISTS (
      SELECT 1 FROM public.user_roles ur WHERE ur.scope_country = v_code
    ) THEN
      PERFORM public.door_refuse('scopedRolesExist');
    END IF;

    UPDATE public.countries SET is_active = false WHERE code = v_code;
    -- the path rule hides the subtree; child rows are not written.
    UPDATE public.locations SET is_active = false
     WHERE level = 'country' AND country_code = v_code;

    PERFORM public.log_audit('country.close', 'country', v_code,
      jsonb_build_object('force_hide', p_force_hide));
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_country_active', 'staff_config', SQLERRM);
END $function$;

-- ------------------------------------------------------------ 3. admin_set_country_root_order (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.admin_set_country_root_order(p_code text, p_category_ids uuid[])
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_code char(2);
  v_ids  uuid[] := coalesce(p_category_ids, '{}'::uuid[]);
  v_old  jsonb;
  v_bad  int;
  v_scope char(2);
BEGIN
  SELECT c.code INTO v_scope FROM public.countries c WHERE c.code = upper(coalesce(p_code, ''));
  PERFORM public.door_context('staff', 'countries', 'update', 'staff_config', v_scope, 'match');

  IF NOT public.is_country_code(upper(coalesce(p_code, ''))) THEN PERFORM public.door_refuse('badCountryCode'); END IF;
  v_code := upper(coalesce(p_code, ''));
  IF NOT EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    PERFORM public.door_refuse('unknownCountry');
  END IF;

  IF (SELECT count(DISTINCT u) FROM unnest(v_ids) u) <> array_length(v_ids, 1)
     AND array_length(v_ids, 1) IS NOT NULL THEN
    PERFORM public.door_refuse('duplicateCategory');
  END IF;

  SELECT count(*) INTO v_bad
    FROM unnest(v_ids) AS u(id)
   WHERE NOT EXISTS (
     SELECT 1 FROM public.categories c
      JOIN public.category_tree_pointers p ON p.child_id = c.id AND p.parent_id IS NULL
     WHERE c.id = u.id AND c.is_active);
  IF v_bad > 0 THEN PERFORM public.door_refuse('notARoot'); END IF;

  SELECT to_jsonb(array_agg(x.category_id ORDER BY x.position)) INTO v_old
    FROM public.country_root_order x WHERE x.country_code = v_code;

  DELETE FROM public.country_root_order WHERE country_code = v_code;
  INSERT INTO public.country_root_order (country_code, category_id, position, created_by)
  SELECT v_code, t.id, t.ordinality::integer, auth.uid()
    FROM unnest(v_ids) WITH ORDINALITY AS t(id, ordinality);

  PERFORM public.log_audit('country.rootOrder', 'country', v_code,
    jsonb_build_object('old', v_old, 'new', to_jsonb(v_ids)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_country_root_order', 'staff_config', SQLERRM);
END $function$;

-- ------------------------------------------------------------ 4. admin_upsert_country (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.admin_upsert_country(p_code text, p_name_en text, p_unit_system text, p_currency_code text, p_display_order integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_code char(2);
  v_old  public.countries;
BEGIN
  PERFORM public.door_context('staff', 'countries', 'update', 'staff_config', NULL, 'global');

  IF NOT public.is_country_code(upper(coalesce(p_code, ''))) THEN PERFORM public.door_refuse('badCountryCode'); END IF;
  v_code := upper(coalesce(p_code, ''));
  IF p_unit_system IS NOT NULL AND p_unit_system NOT IN ('metric','imperial') THEN
    PERFORM public.door_refuse('badUnitSystem');
  END IF;
  IF p_currency_code IS NOT NULL AND upper(p_currency_code) !~ '^[A-Z]{3}$' THEN
    PERFORM public.door_refuse('badCurrency');
  END IF;

  SELECT * INTO v_old FROM public.countries WHERE code = v_code;
  IF NOT FOUND THEN
    IF coalesce(trim(coalesce(p_name_en, '')), '') = '' THEN PERFORM public.door_refuse('nameRequired'); END IF;
    INSERT INTO public.countries (code, name_en, is_active, unit_system, currency_code, display_order)
    VALUES (v_code, p_name_en, false, coalesce(p_unit_system, 'metric'),
            upper(p_currency_code), coalesce(p_display_order, 0));
  ELSE
    -- never touches is_active: opening a market is admin_set_country_active.
    UPDATE public.countries c
       SET name_en       = coalesce(p_name_en, c.name_en),
           unit_system   = coalesce(p_unit_system, c.unit_system),
           currency_code = coalesce(upper(p_currency_code), c.currency_code),
           display_order = coalesce(p_display_order, c.display_order)
     WHERE c.code = v_code;
  END IF;

  PERFORM public.log_audit('country.upsert', 'country', v_code,
    jsonb_build_object(
      'old', CASE WHEN v_old.code IS NULL THEN NULL ELSE jsonb_build_object(
        'name_en', v_old.name_en, 'unit_system', v_old.unit_system,
        'currency_code', v_old.currency_code, 'display_order', v_old.display_order) END,
      'new', (SELECT jsonb_build_object('name_en', n.name_en, 'unit_system', n.unit_system,
        'currency_code', n.currency_code, 'display_order', n.display_order)
        FROM public.countries n WHERE n.code = v_code)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_upsert_country', 'staff_config', SQLERRM);
END $function$;

-- ------------------------------------------------------------ 5. assign_role (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.assign_role(p_target_user uuid, p_role_name text, p_scope_country character DEFAULT NULL::bpchar)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx     public.door_ctx;
  v_role_id uuid;
BEGIN
  v_ctx := public.door_context('staff', 'roles', 'assign', 'staff_config', p_scope_country, 'match');

  IF p_role_name IN ('super_admin','user') THEN
    PERFORM public.door_refuse('roleReserved', p_role_name);
  END IF;
  SELECT id INTO v_role_id FROM public.roles WHERE name = p_role_name;
  IF v_role_id IS NULL THEN PERFORM public.door_refuse('unknownRole'); END IF;
  -- INC-1156: the scope's shape and the person, by the door's codes, before the insert reaches
  -- the column's length or the key.
  IF p_scope_country IS NOT NULL AND NOT public.is_country_code(upper(p_scope_country::text)) THEN
    PERFORM public.door_refuse('badCountryCode');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p_target_user) THEN
    PERFORM public.door_refuse('unknownUser');
  END IF;

  INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country, assigned_by)
  VALUES (p_target_user, v_role_id,
          CASE WHEN p_scope_country IS NULL THEN 'global' ELSE 'country' END,
          upper(p_scope_country), auth.uid())
  ON CONFLICT DO NOTHING;

  PERFORM public.log_audit('role.assign', 'user_roles', p_target_user::text,
    jsonb_build_object('role', p_role_name, 'scope_country', upper(p_scope_country),
                       'scope_type', CASE WHEN p_scope_country IS NULL THEN 'global' ELSE 'country' END));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('assign_role', 'staff_config', SQLERRM);
END; $function$;

-- ------------------------------------------------------------ 6. door_filter_countries (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.door_filter_countries(p_values text[], p_field text)
RETURNS character(2)[]
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_value text;
  v_code  character(2);
  v_codes character(2)[] := ARRAY[]::character(2)[];
BEGIN
  IF p_values IS NULL OR cardinality(p_values) = 0 THEN
    RETURN NULL;
  END IF;
  IF cardinality(p_values) > 20 THEN
    PERFORM public.door_refuse('badValue', p_field);
  END IF;
  FOREACH v_value IN ARRAY p_values LOOP
    v_value := upper(btrim(v_value));
    IF v_value IS NULL OR NOT public.is_country_code(v_value) THEN
      PERFORM public.door_refuse('badValue', p_field);
    END IF;
    v_code := v_value::character(2);
    IF NOT (v_code = ANY (v_codes)) THEN
      v_codes := v_codes || v_code;
    END IF;
  END LOOP;
  RETURN v_codes;
END $function$;

-- ------------------------------------------------------------ 7. residency_country_for (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.residency_country_for(p_user_id uuid, p_request_country text)
RETURNS char(2)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_stored char(2);
  v_candidate char(2);
BEGIN
  SELECT observed_country_code INTO v_stored
    FROM public.user_directory WHERE user_id = p_user_id;

  IF v_stored IS NOT NULL THEN
    RETURN v_stored;
  END IF;

  IF p_request_country IS NOT NULL AND public.is_country_code(p_request_country)
     AND EXISTS (SELECT 1 FROM public.countries c WHERE c.code = p_request_country) THEN
    v_candidate := p_request_country;
    UPDATE public.user_directory
       SET observed_country_code = v_candidate,
           observed_at = now()
     WHERE user_id = p_user_id
       AND observed_country_code IS NULL;
    RETURN v_candidate;
  END IF;

  -- Nothing is known: the caller refuses 'residencyUnknown'.
  RETURN NULL;
END $function$;

-- ------------------------------------------------------------ 8. attr_export_payload (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.attr_export_payload(p_scope_slug text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $function$
DECLARE
  v_defs  jsonb;
  v_links jsonb;
  v_scope uuid;
  v_keys  text[];
BEGIN
  IF p_scope_slug IS NOT NULL THEN
    SELECT c.id INTO v_scope FROM public.categories c WHERE c.slug = p_scope_slug;
    IF v_scope IS NULL THEN
      PERFORM public.door_refuse('unknownCategory');
    END IF;
  END IF;

  -- INH-1: both walks follow the PRIMARY lineage only.
  WITH RECURSIVE scope AS (
    SELECT v_scope AS id, 0 AS d
    UNION ALL
    SELECT c.id, s.d + 1
      FROM scope s
      JOIN public.categories c ON public.cat_primary_parent(c.id) = s.id
     WHERE s.d < 10
  ),
  anc AS (
    SELECT c.id AS cat_id, c.id AS src_id, 0 AS depth
      FROM public.categories c
    UNION ALL
    SELECT a.cat_id, public.cat_primary_parent(a.src_id), a.depth + 1
      FROM anc a
     WHERE a.depth < 10
       AND public.cat_primary_parent(a.src_id) IS NOT NULL
  ),
  pathq AS (
    SELECT c.id, c.id AS cur, c.name_en::text AS path, 0 AS d
      FROM public.categories c
    UNION ALL
    -- INC-306 / DEC-080 — the home is the one home reader's verdict; the walk
    -- stops where it answers NULL (a root).
    SELECT q.id, pp.parent_id, cp.name_en || ' / ' || q.path, q.d + 1
      FROM pathq q
      JOIN LATERAL (
             SELECT public.cat_primary_parent(q.cur) AS parent_id
           ) pp ON pp.parent_id IS NOT NULL
      JOIN public.categories cp ON cp.id = pp.parent_id
     WHERE q.d < 10
  ),
  best_path AS (
    SELECT DISTINCT ON (id) id, path FROM pathq ORDER BY id, d DESC
  ),
  eff AS (
    SELECT DISTINCT ON (anc.cat_id, l.attribute_id)
           anc.cat_id,
           l.attribute_id,
           l.is_required,
           l.is_filterable,
           l.card_rank,
           l.fact_rank,
           -- M-MAINT-2 Part B — the two per-link cells travel with the link.
           l.allowed_options,
           l.default_value,
           -- M-MAINT-3b — and the D24 condition.
           l.visible_when,
           -- M-ORDER — the link's own display_order travels with it.
           l.display_order,
           src.slug AS origin
      FROM anc
      JOIN public.category_attribute_links l ON l.category_id = anc.src_id
      JOIN public.categories src ON src.id = anc.src_id
     WHERE p_scope_slug IS NULL OR anc.cat_id IN (SELECT s.id FROM scope s)
     ORDER BY anc.cat_id, l.attribute_id, anc.depth ASC, src.slug
  )
  SELECT COALESCE(jsonb_agg(r.row ORDER BY r.path, r.attr_key), '[]'::jsonb)
    INTO v_links
    FROM (
      SELECT bp.path,
             a.attr_key,
             jsonb_build_object(
               'category_path', bp.path,
               'category_slug', c.slug,
               'attribute_key', a.attr_key,
               'is_required', CASE WHEN eff.is_required THEN 'true' ELSE 'false' END,
               'is_filterable', CASE WHEN eff.is_filterable THEN 'true' ELSE 'false' END,
               'card_rank', COALESCE(eff.card_rank::text, ''),
               'origin', COALESCE(eff.origin, ''),
               -- the two new cells, AFTER the existing ones (round-trip shape)
               'allowed_options', COALESCE(array_to_string(eff.allowed_options, '|'), ''),
               'default_value', COALESCE(
                 CASE WHEN eff.default_value IS NULL THEN NULL
                      WHEN jsonb_typeof(eff.default_value) = 'array'
                        THEN (SELECT string_agg(t.v, '|')
                                FROM jsonb_array_elements_text(eff.default_value) AS t(v))
                      ELSE eff.default_value #>> '{}' END,
                 ''),
               -- M-MAINT-3b — the condition, AFTER default_value, as
               -- '<sibling key>=<value>|<value>…'. NULL → '' (a blank cell
               -- changes nothing on re-import, so the export round-trips).
               'visible_when', COALESCE(
                 CASE WHEN eff.visible_when IS NULL
                        OR jsonb_typeof(eff.visible_when) = 'null' THEN NULL
                      ELSE (eff.visible_when->>'key') || '='
                           || (SELECT string_agg(t.v, '|')
                                 FROM jsonb_array_elements_text(eff.visible_when->'in') AS t(v))
                           -- M6 / INC-381 — the second pair as '&<key>=<value>|…'.
                           || CASE WHEN jsonb_typeof(eff.visible_when->'and') = 'object'
                                   THEN '&' || (eff.visible_when->'and'->>'key') || '='
                                        || (SELECT string_agg(t.v, '|')
                                              FROM jsonb_array_elements_text(eff.visible_when->'and'->'in') AS t(v))
                                   ELSE '' END
                 END,
                 ''),
               -- M-ORDER — display_order, AFTER visible_when, plain text.
               'display_order', COALESCE(eff.display_order::text, ''),
               -- B19 M2 (D201 §4) — the key-facts rank 1–4, LAST, plain text; NULL → ''.
               'fact_rank', COALESCE(eff.fact_rank::text, '')
             ) AS row
        FROM eff
        JOIN public.categories c ON c.id = eff.cat_id
        JOIN public.attributes a ON a.id = eff.attribute_id
        JOIN best_path bp ON bp.id = eff.cat_id
    ) r;

  SELECT array_agg(DISTINCT x->>'attribute_key')
    INTO v_keys
    FROM jsonb_array_elements(v_links) x;

  SELECT COALESCE(jsonb_agg(d.row ORDER BY d.attr_key), '[]'::jsonb)
    INTO v_defs
    FROM (
      SELECT a.attr_key,
             jsonb_build_object(
               'attribute_key', a.attr_key,
               'label_en', COALESCE(a.name_en, ''),
               'label_am', COALESCE(t.value, a.name_am, ''),
               'type', COALESCE(a.attr_type, ''),
               'options', COALESCE(
                 (SELECT string_agg(o.x, '|' ORDER BY o.ord)
                    FROM jsonb_array_elements_text(
                           CASE WHEN jsonb_typeof(a.options) = 'array'
                                THEN a.options ELSE '[]'::jsonb END
                         ) WITH ORDINALITY AS o(x, ord)),
                 ''),
               'depends_on', COALESCE(
                 (SELECT p.attr_key FROM public.attributes p WHERE p.id = a.depends_on), ''),
               -- DEC-050 L2b-mig — the nine v2 cells, plain text, NULL → ''.
               'unit', COALESCE(a.unit, ''),
               -- M8c / C5 — the Amharic unit, after unit.
               'unit_am', COALESCE(a.unit_am, ''),
               'min', COALESCE(a.min_bound, ''),
               'max', COALESCE(a.max_bound, ''),
               'decimals', COALESCE(a.decimals::text, ''),
               'format', COALESCE(a.format, ''),
               'preset', COALESCE(a.preset, ''),
               'max_length', COALESCE(a.max_length::text, ''),
               'help_text_en', COALESCE(a.help_text_en, ''),
               'help_text_am', COALESCE(a.help_text_am, ''),
               'is_per_variant', '',
               'direct_link_count',
                 (SELECT count(*)::text FROM public.category_attribute_links l
                   WHERE l.attribute_id = a.id)
             ) AS row
        FROM public.attributes a
        LEFT JOIN public.entity_translations t
               ON t.entity_type = 'attribute'
              AND t.entity_id = a.id
              AND t.field = 'label'
              AND t.lang_code = public.language_code('pair')
              AND t.status = 'approved'
       WHERE p_scope_slug IS NULL
          OR a.attr_key = ANY(COALESCE(v_keys, ARRAY[]::text[]))
    ) d;

  RETURN jsonb_build_object('definitions', v_defs, 'links', v_links);
END $function$;

-- ------------------------------------------------------------ 9. cat_export_rows (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.cat_export_rows(p_scope uuid)
RETURNS jsonb
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH scoped AS (
    SELECT c.* FROM public.categories c
     WHERE p_scope IS NULL
        OR c.id IN (SELECT d.id FROM public.cat_descendants(p_scope) d)
  ),
  edge AS (
    SELECT s.id AS cat_id, e.parent_id, e.display_order
      FROM scoped s
      LEFT JOIN LATERAL public.cat_primary_pointer(s.id) e ON TRUE
  ),
  path AS (
    WITH RECURSIVE up AS (
      SELECT c.id AS cat_id, c.id AS node, c.slug::text AS acc, 0 AS depth
        FROM scoped c
      UNION ALL
      SELECT u.cat_id, e.parent_id, pc.slug || '/' || u.acc, u.depth + 1
        FROM up u
        JOIN LATERAL public.cat_primary_pointer(u.node) e ON TRUE
        JOIN public.categories pc ON pc.id = e.parent_id
       WHERE u.depth < 20
    )
    SELECT DISTINCT ON (cat_id) cat_id, acc FROM up ORDER BY cat_id, depth DESC
  ),
  sec AS (
    SELECT p.child_id AS cat_id,
           array_agg(pc.slug ORDER BY pc.slug) AS slugs
      FROM public.category_tree_pointers p
      JOIN public.categories pc ON pc.id = p.parent_id
      JOIN edge e ON e.cat_id = p.child_id
     WHERE e.parent_id IS NULL OR p.parent_id <> e.parent_id
     GROUP BY p.child_id
  ),
  excl AS (
    SELECT x.category_id, array_agg(x.country_code::text ORDER BY x.country_code) AS codes
      FROM public.category_country_exclusions x GROUP BY x.category_id
  ),
  lst AS (
    SELECT l.category_id, count(*)::int AS n
      FROM public.listings l WHERE l.status = 'active' GROUP BY l.category_id
  )
  SELECT COALESCE(jsonb_agg(obj ORDER BY obj->>'category_path'), '[]'::jsonb)
    FROM (
      SELECT jsonb_build_object(
               'category_path', COALESCE(pa.acc, s.slug),
               'category_slug', s.slug,
               'parent_slug', COALESCE(pp.slug, ''),
               'name_en', s.name_en,
               'name_am', COALESCE(tr.value, ''),
               'display_order', COALESCE(e.display_order, s.display_order)::text,
               'is_active', CASE WHEN s.is_active THEN 'true' ELSE 'false' END,
               'allow_listings', CASE WHEN s.allow_listings THEN 'true' ELSE 'false' END,
               'is_catchall', CASE WHEN s.is_catchall THEN 'true' ELSE 'false' END,
               'price_enabled', CASE WHEN s.price_enabled THEN 'true' ELSE 'false' END,
               'expiry_days', COALESCE(s.expiry_days::text, ''),
               -- DEC-052 / DEC-067 — the three editable cells, after expiry_days.
               'capabilities', array_to_string(COALESCE(s.capabilities, '{}'), '|'),
               'default_price_period', COALESCE(s.default_price_period, ''),
               'price_period_locked', CASE WHEN s.price_period_locked THEN 'true' ELSE 'false' END,
               'icon', COALESCE(s.icon, ''),
               'visible_from', COALESCE(to_char(s.visible_from AT TIME ZONE 'UTC',
                                                'YYYY-MM-DD"T"HH24:MI:SS"Z"'), ''),
               'visible_until', COALESCE(to_char(s.visible_until AT TIME ZONE 'UTC',
                                                 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), ''),
               'excluded_country_codes', array_to_string(COALESCE(x.codes, '{}'), '|'),
               'secondary_parents', array_to_string(COALESCE(sc.slugs, '{}'), '|'),
               'listing_count', COALESCE(li.n, 0)::text,
               'origin_scope', COALESCE((SELECT c2.slug FROM public.categories c2
                                          WHERE c2.id = p_scope), '')
             ) AS obj
        FROM scoped s
        LEFT JOIN edge e ON e.cat_id = s.id
        LEFT JOIN public.categories pp ON pp.id = e.parent_id
        LEFT JOIN path pa ON pa.cat_id = s.id
        LEFT JOIN sec sc ON sc.cat_id = s.id
        LEFT JOIN excl x ON x.category_id = s.id
        LEFT JOIN lst li ON li.category_id = s.id
        LEFT JOIN public.entity_translations tr
               ON tr.entity_type = 'category' AND tr.entity_id = s.id
              AND tr.field = 'name' AND tr.lang_code = public.language_code('pair')
    ) q
$function$;

-- ------------------------------------------------------------ 10. loc_export_row (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.loc_export_row(p_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'location_path', COALESCE(public.loc_path_of(l.id), ''),
    'location_key',  COALESCE(public.loc_key_of(l.id), ''),
    'name_en',       l.name_en,
    'name_am',       COALESCE((SELECT t.value FROM public.entity_translations t
                                WHERE t.entity_type = 'location' AND t.entity_id = l.id
                                  AND t.field = 'name' AND t.lang_code = public.language_code('pair')
                                  AND t.status IN ('approved','edited')), ''),
    'iso_3166_2',    COALESCE(l.iso_3166_2, ''),
    'aliases',       array_to_string(COALESCE(l.aliases, '{}'::text[]), '|'),
    'display_order', l.display_order::text,
    'center_lat',    COALESCE(l.center_lat::text, ''),
    'center_lng',    COALESCE(l.center_lng::text, ''),
    'is_active',     CASE WHEN l.is_active THEN 'true' ELSE 'false' END,
    'level',         l.level,
    'country_code',  l.country_code,
    'source',        l.source,
    'listing_count', (SELECT count(*) FROM public.listings li WHERE li.location_id = l.id)::text,
    'action',        ''
  )
  FROM public.locations l WHERE l.id = p_id
$function$;

-- ------------------------------------------------------------ 11. catalog_find_path (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.catalog_find_path(p_id uuid,p_lang text)
RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 WITH RECURSIVE up AS (SELECT p_id id,0 depth UNION ALL SELECT public.cat_primary_parent(u.id),u.depth+1 FROM up u WHERE u.depth<10 AND public.cat_primary_parent(u.id) IS NOT NULL)
 SELECT array_agg(coalesce((SELECT et.value FROM public.entity_translations et WHERE et.entity_type='category' AND et.entity_id=c.id AND et.field='name' AND et.lang_code=p_lang AND et.status='approved' AND coalesce(et.value,'')<>'' LIMIT 1),CASE WHEN p_lang=public.language_code('pair') THEN nullif(c.name_am,'') END,c.name_en) ORDER BY up.depth DESC)
 FROM up JOIN public.categories c ON c.id=up.id;
$function$;

-- ------------------------------------------------------------ 12. catalog_find_refresh (whole from its last declaration; 1 named change)
CREATE OR REPLACE FUNCTION public.catalog_find_refresh(p_force boolean)
RETURNS integer LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_version text; v_rows integer; v_waited boolean;
BEGIN
 v_waited := NOT pg_try_advisory_xact_lock(hashtext('catalog_find_rebuild')::bigint);
 IF v_waited THEN PERFORM pg_advisory_xact_lock(hashtext('catalog_find_rebuild')::bigint); END IF;
 IF current_setting('catalog_find.fail_test', true) = '1' THEN
  RAISE EXCEPTION 'catalog_find_refresh: injected failure';
 END IF;
 v_version := public.catalog_find_version();
 IF (NOT p_force OR v_waited) AND EXISTS (SELECT 1 FROM public.catalog_find_index WHERE catalog_version = v_version) THEN
  RETURN -1;
 END IF;
 DELETE FROM public.catalog_find_index WHERE term_norm IS NOT NULL;
 WITH RECURSIVE
 pub AS (SELECT code FROM public.languages WHERE enabled_public),
 leaf AS (SELECT c.id FROM public.categories c WHERE c.is_active AND c.allow_listings AND NOT EXISTS
   (SELECT 1 FROM public.category_tree_pointers p JOIN public.categories k ON k.id=p.child_id AND k.is_active WHERE p.parent_id=c.id)),
 anc AS (SELECT l.id leaf_id,l.id cat_id,0 depth FROM leaf l UNION ALL
   SELECT a.leaf_id,public.cat_primary_parent(a.cat_id),a.depth+1 FROM anc a WHERE a.depth<10 AND public.cat_primary_parent(a.cat_id) IS NOT NULL),
 cname AS (SELECT id cat_id,'en' lang,name_en term FROM public.categories
   UNION ALL SELECT id,'am',name_am FROM public.categories WHERE coalesce(name_am,'')<>''
   UNION ALL SELECT entity_id,lang_code,value FROM public.entity_translations WHERE entity_type='category' AND field='name' AND status='approved' AND coalesce(value,'')<>''),
 links AS (SELECT l.id leaf_id,e.attribute_id,e.link_id FROM leaf l CROSS JOIN LATERAL public.effective_category_links(l.id) e),
 attr AS (SELECT a.*,(a.depends_on IS NOT NULL OR EXISTS (SELECT 1 FROM public.attributes b WHERE b.depends_on=a.id)
   OR EXISTS (SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.options)='array' THEN a.options ELSE '[]'::jsonb END) o WHERE o.value ? 'facts' OR o.value ? 'allowed')) is_fold FROM public.attributes a),
 alabel AS (SELECT id attribute_id,'en' lang,name_en term FROM public.attributes
   UNION ALL SELECT id,'am',name_am FROM public.attributes WHERE coalesce(name_am,'')<>''
   UNION ALL SELECT entity_id,lang_code,value FROM public.entity_translations WHERE entity_type='attribute' AND field='label' AND status='approved' AND coalesce(value,'')<>''),
 opt AS (SELECT lk.leaf_id,a.attr_key,a.is_fold,o.value rec FROM links lk JOIN attr a ON a.id=lk.attribute_id JOIN public.category_attribute_links cl ON cl.id=lk.link_id
   CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.options)='array' THEN a.options ELSE '[]'::jsonb END) o
   WHERE coalesce((o.value->>'active')::boolean,true) AND coalesce(o.value->>'value','')<>'' AND (cl.allowed_options IS NULL OR (o.value->>'value')=ANY(cl.allowed_options))),
 oterm AS (SELECT leaf_id,attr_key,is_fold,rec->>'value' val,'en' lang,rec->>'label_en' term FROM opt
   UNION ALL SELECT leaf_id,attr_key,is_fold,rec->>'value','am',rec->>'label_am' FROM opt
   UNION ALL SELECT leaf_id,attr_key,is_fold,rec->>'value',CASE WHEN al ~ '[ሀ-፿]' THEN public.language_code('pair') ELSE public.language_code('base') END,al FROM opt
    CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN jsonb_typeof(rec->'aliases')='array' THEN rec->'aliases' ELSE '[]'::jsonb END) al),
 allrows AS (
  SELECT n.term,n.lang,'category'::text kind,a.leaf_id category_id,NULL::text attribute_key,NULL::text option_value,CASE WHEN a.depth=0 THEN 400 ELSE greatest(200-a.depth*10,100) END weight FROM anc a JOIN cname n ON n.cat_id=a.cat_id
  UNION ALL SELECT l.term,l.lang,'attribute_label',lk.leaf_id,a.attr_key,NULL,150 FROM links lk JOIN attr a ON a.id=lk.attribute_id JOIN alabel l ON l.attribute_id=a.id
  UNION ALL SELECT a.unit,'en','attribute_label',lk.leaf_id,a.attr_key,NULL,120 FROM links lk JOIN attr a ON a.id=lk.attribute_id WHERE a.attr_type='number' AND coalesce(a.unit,'')<>''
  UNION ALL SELECT t.term,t.lang,'option',t.leaf_id,t.attr_key,t.val,CASE WHEN t.is_fold THEN 300 ELSE 200 END FROM oterm t WHERE coalesce(t.term,'')<>'')
 INSERT INTO public.catalog_find_index(term,term_norm,lang,kind,category_id,attribute_key,option_value,weight,catalog_version)
 SELECT DISTINCT ON (r.category_id,public.catalog_find_norm(r.term),r.lang,r.kind,r.attribute_key,r.option_value)
 r.term,public.catalog_find_norm(r.term),r.lang,r.kind,r.category_id,r.attribute_key,r.option_value,r.weight,v_version FROM allrows r
 WHERE r.lang IN (SELECT code FROM pub) AND public.catalog_find_norm(r.term)<>''
 ORDER BY r.category_id,public.catalog_find_norm(r.term),r.lang,r.kind,r.attribute_key,r.option_value,r.weight DESC
 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS v_rows=ROW_COUNT;
 DELETE FROM public.catalog_find_terms WHERE term_norm IS NOT NULL;
 INSERT INTO public.catalog_find_terms(term_norm) SELECT DISTINCT term_norm FROM public.catalog_find_index ON CONFLICT DO NOTHING;
 ANALYZE public.catalog_find_index; ANALYZE public.catalog_find_terms;
 RETURN v_rows;
END $function$;

-- ------------------------------------------------------------ 13. handle_new_user (whole from its last declaration; 3 named changes)
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_name text;
  v_country char(2);
  v_source text;
  v_accept jsonb;
  v_lang text;
  v_vid uuid;
BEGIN
  v_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'full_name',''),
    NULLIF(NEW.raw_user_meta_data->>'name',''),
    split_part(NEW.email, '@', 1),
    'user'
  );
  v_country := upper(NULLIF(NEW.raw_user_meta_data->>'country_guess',''));
  IF v_country IS NULL OR NOT EXISTS (SELECT 1 FROM public.countries WHERE code = v_country) THEN
    v_country := NULL;
    v_source := 'unknown';
  ELSE
    v_source := 'ip_guess';
  END IF;

  INSERT INTO public.user_directory (user_id, home_country_code, country_source)
    VALUES (NEW.id, v_country, v_source);
  INSERT INTO public.profiles (user_id, home_country_code, country_source, display_name)
    VALUES (NEW.id, v_country, v_source, v_name);

  -- D230 (bundle 22 turn 32) — the sign-up form's tick travels as metadata legal_accept {version_ids, language, adult, data_consent}
  -- and is recorded here for the versions in force of the gate's kinds; anything else is ignored: a sign-up is never refused by this block
  -- (the acceptance screen asks after sign-in — D227).
  BEGIN
    v_accept := NEW.raw_user_meta_data -> 'legal_accept';
    IF jsonb_typeof(v_accept) = 'object'
       AND jsonb_typeof(v_accept -> 'version_ids') = 'array'
       AND (v_accept ->> 'adult')::boolean IS TRUE THEN
      v_lang := v_accept ->> 'language';
      IF v_lang IS NULL OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.enabled_public) THEN
        v_lang := public.language_code('base');
      END IF;
      FOR v_vid IN
        SELECT (e #>> '{}')::uuid FROM jsonb_array_elements(v_accept -> 'version_ids') e
         WHERE (e #>> '{}') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      LOOP
        INSERT INTO public.legal_acceptances
          (user_id, version_id, language, method, adult_confirmed, home_country_code, data_consent)
        SELECT NEW.id, v.id,
               CASE WHEN v_lang IN (public.language_code('base'), public.language_code('pair'))
                      OR EXISTS (SELECT 1 FROM public.legal_version_texts t WHERE t.version_id = v.id AND t.language = v_lang)
                    THEN v_lang ELSE public.language_code('base') END,
               'signup', true, v_country,
               (d.kind = 'privacy' OR d.kind ~ '^e2e-[a-z0-9-]*-privacy$') AND (v_accept ->> 'data_consent')::boolean IS TRUE
          FROM public.legal_versions v
          JOIN public.legal_documents d ON d.id = v.document_id
         WHERE v.id = v_vid
           AND v.status = 'published'
           AND v.effective_at <= now()
           AND (d.kind IN ('terms', 'privacy') OR d.kind ~ '^e2e-[a-z0-9-]*-(terms|privacy)$')
           AND (d.country_code IS NULL OR d.country_code = v_country)
        ON CONFLICT (user_id, version_id) DO NOTHING;
      END LOOP;
    END IF;
  EXCEPTION WHEN others THEN
    RAISE WARNING 'handle_new_user: legal_accept metadata ignored (%)', SQLERRM;
  END;

  -- Phase R1: every account carries the base 'user' role.
  INSERT INTO public.user_roles (user_id, role_id)
    VALUES (NEW.id, (SELECT id FROM public.roles WHERE name = 'user'))
    ON CONFLICT DO NOTHING;

  RETURN NEW;
END; $function$;

-- ------------------------------------------------------------ 14. attr_import_plan (computed insertion; old md5 b8a140b73f535e16bf7997af3b74c994, new md5 95cbe0def3578cbd9e8a979d9f2087cd)
DO $c2b_attr_import_plan$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_defaults text;
  v_acl      text;
  v_from     text := E'AND t.field = ''label'' AND t.lang_code = ''am'' AND t.status = ''approved''';
  v_to       text := E'AND t.field = ''label'' AND t.lang_code = public.language_code(''pair'') AND t.status = ''approved''';
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proargdefaults::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_defaults, v_acl
    FROM pg_proc p WHERE p.oid = 'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM 'b8a140b73f535e16bf7997af3b74c994' OR v_config <> '{search_path=public}' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the live attr_import_plan is not the body this file was built from (%)', md5(v_new);
  END IF;
  IF (length(v_new) - length(replace(v_new, v_from, ''))) / length(v_from) <> 1 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the change of attr_import_plan does not find its one anchor';
  END IF;
  v_new := replace(v_new, v_from, v_to);
  IF md5(v_new) IS DISTINCT FROM '95cbe0def3578cbd9e8a979d9f2087cd' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the new attr_import_plan is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.attr_import_plan(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $c2b$%s$c2b$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proargdefaults::text, '') = v_defaults
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '95cbe0def3578cbd9e8a979d9f2087cd') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: attr_import_plan drifted in its header, grants or body after the redeclaration';
  END IF;
END $c2b_attr_import_plan$;

-- ------------------------------------------------------------ 15. loc_import_plan (computed insertion; old md5 9d5650e56c2e476328f9540337eeed90, new md5 a17e1ceee21b762a03defb40a77c99be)
DO $c2b_loc_import_plan$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_defaults text;
  v_acl      text;
  v_from     text := E'IF upper(COALESCE(btrim(r->>''country_code''), '''')) !~ ''^[A-Z]{2}$'' THEN';
  v_to       text := E'IF NOT public.is_country_code(upper(COALESCE(btrim(r->>''country_code''), ''''))) THEN';
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proargdefaults::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_defaults, v_acl
    FROM pg_proc p WHERE p.oid = 'public.loc_import_plan(jsonb,jsonb,text)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '9d5650e56c2e476328f9540337eeed90' OR v_config <> '{search_path=public}' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the live loc_import_plan is not the body this file was built from (%)', md5(v_new);
  END IF;
  IF (length(v_new) - length(replace(v_new, v_from, ''))) / length(v_from) <> 1 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the change of loc_import_plan does not find its one anchor';
  END IF;
  v_new := replace(v_new, v_from, v_to);
  IF md5(v_new) IS DISTINCT FROM 'a17e1ceee21b762a03defb40a77c99be' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: the new loc_import_plan is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.loc_import_plan(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $c2b$%s$c2b$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.loc_import_plan(jsonb,jsonb,text)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proargdefaults::text, '') = v_defaults
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'a17e1ceee21b762a03defb40a77c99be') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3: loc_import_plan drifted in its header, grants or body after the redeclaration';
  END IF;
END $c2b_loc_import_plan$;
-- ------------------------------------------------------------ the closers: each redeclared function restates its grants, as they were
REVOKE ALL ON FUNCTION public.admin_set_country_active(text, boolean, boolean) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_set_country_active(text, boolean, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_set_country_root_order(text, uuid[]) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_set_country_root_order(text, uuid[]) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.assign_role(uuid, text, character) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.assign_role(uuid, text, character) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.catalog_find_path(uuid, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.catalog_find_path(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.catalog_find_refresh(boolean) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.catalog_find_refresh(boolean) TO service_role;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.loc_export_row(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.loc_export_row(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.residency_country_for(uuid, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.residency_country_for(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.attr_export_payload(text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.attr_export_payload(text) TO service_role;
REVOKE ALL ON FUNCTION public.attr_import_plan(jsonb, jsonb, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.attr_import_plan(jsonb, jsonb, text) TO service_role;
REVOKE ALL ON FUNCTION public.cat_export_rows(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cat_export_rows(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.door_filter_countries(text[], text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.door_filter_countries(text[], text) TO service_role;
REVOKE ALL ON FUNCTION public.loc_import_plan(jsonb, jsonb, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.loc_import_plan(jsonb, jsonb, text) TO service_role;


-- ------------------------------------------------------------ PROOFS (catalog and two callers; no scratch rows)
--   (a) every redeclared function is the body this file names, with the flags, grants, defaults and result it had; (b) the shape function's table
--   and its flags; (c) no function that is not allowlisted still holds the shape or a quoted language; (d) two callers answer as before; (e) a
--   redeclared function that a browser role may execute would need the two functions' grant: none is.
DO $proof$
DECLARE
  v_fn     text;
  v_want   text;
  v_snap   text;
  v_got    text;
  v_n      integer;
  v_codes  character(2)[];
  v_msg    text;
BEGIN
  FOR v_fn, v_want IN VALUES
    ('public.admin_set_country_active(text,boolean,boolean)', '2050211dca952c9d5d57460e7dc87c06'),
    ('public.admin_set_country_root_order(text,uuid[])', '8d14166d016b6265e0e1c726b6bdb2b7'),
    ('public.admin_upsert_country(text,text,text,text,integer)', 'b287047693f1ff184444c29c04a56dad'),
    ('public.assign_role(uuid,text,character)', 'fdd1ee0cd940b1a68d80d1c73938be7c'),
    ('public.door_filter_countries(text[],text)', 'e4b4e9b60917646d39f191f6eee4c60a'),
    ('public.residency_country_for(uuid,text)', '7b1b3208ea2f13e0cff12a20b5752c55'),
    ('public.attr_export_payload(text)', 'a14fc95ce97eb134c649b4d78fda5b7e'),
    ('public.cat_export_rows(uuid)', '445e03b1cd2b37ec832b37d5c5258a28'),
    ('public.loc_export_row(uuid)', '206d5d7799a2c640732f677faff89ee0'),
    ('public.catalog_find_path(uuid,text)', '1cc231b9e354ab891af9fba25a133567'),
    ('public.catalog_find_refresh(boolean)', 'c24a5610779588d4bbe5e88f91a62aa5'),
    ('public.handle_new_user()', '5a60ba0893bd940c6b34e2caf869af65'),
    ('public.attr_import_plan(jsonb,jsonb,text)', '95cbe0def3578cbd9e8a979d9f2087cd'),
    ('public.loc_import_plan(jsonb,jsonb,text)', 'a17e1ceee21b762a03defb40a77c99be')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (a): % is not the body this file names', v_fn;
    END IF;
  END LOOP;
  SELECT string_agg(format('%s|%s|%s|%s|%s|%s|%s|%s', p.oid::regprocedure, p.provolatile, p.prosecdef, coalesce(p.proconfig::text, ''),
                           coalesce(p.proacl::text, ''), pg_get_function_result(p.oid), coalesce(p.proargdefaults::text, ''), p.prolang),
                    E'\n' ORDER BY p.oid::regprocedure::text)
    INTO v_got
    FROM pg_proc p WHERE p.oid = ANY (ARRAY[
      'public.admin_set_country_active(text,boolean,boolean)'::regprocedure,
      'public.admin_set_country_root_order(text,uuid[])'::regprocedure,
      'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure,
      'public.assign_role(uuid,text,character)'::regprocedure,
      'public.door_filter_countries(text[],text)'::regprocedure,
      'public.residency_country_for(uuid,text)'::regprocedure,
      'public.attr_export_payload(text)'::regprocedure,
      'public.cat_export_rows(uuid)'::regprocedure,
      'public.loc_export_row(uuid)'::regprocedure,
      'public.catalog_find_path(uuid,text)'::regprocedure,
      'public.catalog_find_refresh(boolean)'::regprocedure,
      'public.handle_new_user()'::regprocedure,
      'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure,
      'public.loc_import_plan(jsonb,jsonb,text)'::regprocedure]);
  v_snap := current_setting('c2b.f3_snap', true);
  IF v_snap IS NULL OR v_snap = '' OR v_got IS DISTINCT FROM v_snap THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (a): a flag, grant, default or result changed. before: % after: %', v_snap, v_got;
  END IF;

  -- (b)
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_language g ON g.oid = p.prolang
                  WHERE p.oid = 'public.is_country_code(text)'::regprocedure AND g.lanname = 'sql' AND p.provolatile = 'i'
                    AND NOT p.prosecdef AND p.proconfig IS NULL AND p.prorettype = 'boolean'::regtype)
     OR has_function_privilege('anon', 'public.is_country_code(text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.is_country_code(text)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.is_country_code(text)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('service_role', 'public.is_country_code(text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (b): is_country_code is not an immutable sql function with no SET clause, service role only';
  END IF;
  IF public.is_country_code('ET') IS NOT TRUE OR public.is_country_code('ZZ') IS NOT TRUE
     OR public.is_country_code('et') IS TRUE OR public.is_country_code('E') IS TRUE OR public.is_country_code('ETH') IS TRUE
     OR public.is_country_code('E1') IS TRUE OR public.is_country_code('') IS TRUE OR public.is_country_code(NULL) IS TRUE
     OR public.is_country_code(E'ET\n') IS TRUE OR public.is_country_code(' ET') IS TRUE THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (b): is_country_code answers differently from ^[A-Z]{2}$';
  END IF;

  -- (c) the census over the live bodies: the shape written out, or a quoted language, only where it is read as not naming one
  SELECT count(*) INTO v_n FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace AND n.nspname = 'public'
   WHERE p.oid = ANY (ARRAY[
      'public.admin_set_country_active(text,boolean,boolean)'::regprocedure,
      'public.admin_set_country_root_order(text,uuid[])'::regprocedure,
      'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure,
      'public.assign_role(uuid,text,character)'::regprocedure,
      'public.door_filter_countries(text[],text)'::regprocedure,
      'public.residency_country_for(uuid,text)'::regprocedure,
      'public.attr_export_payload(text)'::regprocedure,
      'public.cat_export_rows(uuid)'::regprocedure,
      'public.loc_export_row(uuid)'::regprocedure,
      'public.catalog_find_path(uuid,text)'::regprocedure,
      'public.catalog_find_refresh(boolean)'::regprocedure,
      'public.handle_new_user()'::regprocedure,
      'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure,
      'public.loc_import_plan(jsonb,jsonb,text)'::regprocedure])
     AND (replace(p.prosrc, chr(13), '') LIKE '%!~ ''^[A-Z]{2}$''%' OR replace(p.prosrc, chr(13), '') LIKE '%~ ''^[A-Z]{2}$''%'
          OR replace(p.prosrc, chr(13), '') LIKE '%lang_code = ''am''%' OR replace(p.prosrc, chr(13), '') LIKE '%v_lang := ''en''%'
          OR replace(p.prosrc, chr(13), '') LIKE '%p_lang=''am''%');
  IF v_n <> 0 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (c): % redeclared functions still hold the shape or a quoted language', v_n;
  END IF;

  -- (d) the callers: door_filter_countries and residency_country_for answer as they did
  v_codes := public.door_filter_countries(ARRAY['et', ' zz ', 'ET'], 'f');
  IF v_codes IS DISTINCT FROM ARRAY['ET', 'ZZ']::character(2)[] THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (d): door_filter_countries answered %', v_codes;
  END IF;
  FOREACH v_want IN ARRAY ARRAY['E1', 'ETH', 'E', '', '1'] LOOP
    v_msg := NULL;
    BEGIN
      PERFORM public.door_filter_countries(ARRAY[v_want], 'f');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_msg := SQLERRM;
    END;
    IF v_msg IS DISTINCT FROM 'badValue:f' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (d): door_filter_countries(%) answered %', v_want, v_msg;
    END IF;
  END LOOP;
  IF public.door_filter_countries(NULL, 'f') IS NOT NULL OR public.door_filter_countries(ARRAY[]::text[], 'f') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (d): door_filter_countries of an empty list is not NULL';
  END IF;
  -- a scratch country (K4: a recorded proof exception) inside a sentinel block: no real country is picked
  v_want := 'XW';
  BEGIN
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_want) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof: the scratch code % already exists', v_want;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_want, 'e2e-mig-c2b3-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10), false);
    IF public.residency_country_for(gen_random_uuid(), v_want) IS DISTINCT FROM v_want::character(2)
       OR public.residency_country_for(gen_random_uuid(), lower(v_want)) IS NOT NULL
       OR public.residency_country_for(gen_random_uuid(), NULL) IS NOT NULL
       OR public.residency_country_for(gen_random_uuid(), 'E1') IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (d): residency_country_for answers differently';
    END IF;
    RAISE EXCEPTION 'c2b-file-3-residency-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2b-file-3-residency-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_want) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof: the rollback left the scratch country';
  END IF;

  -- (e) a redeclared function that calls is_country_code or language_code and that a browser role may execute is a hole in the grant
  SELECT string_agg(p.oid::regprocedure::text, ', ') INTO v_msg FROM pg_proc p
   WHERE p.oid = ANY (ARRAY[
      'public.admin_set_country_active(text,boolean,boolean)'::regprocedure,
      'public.admin_set_country_root_order(text,uuid[])'::regprocedure,
      'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure,
      'public.assign_role(uuid,text,character)'::regprocedure,
      'public.door_filter_countries(text[],text)'::regprocedure,
      'public.residency_country_for(uuid,text)'::regprocedure,
      'public.attr_export_payload(text)'::regprocedure,
      'public.cat_export_rows(uuid)'::regprocedure,
      'public.loc_export_row(uuid)'::regprocedure,
      'public.catalog_find_path(uuid,text)'::regprocedure,
      'public.catalog_find_refresh(boolean)'::regprocedure,
      'public.handle_new_user()'::regprocedure,
      'public.attr_import_plan(jsonb,jsonb,text)'::regprocedure,
      'public.loc_import_plan(jsonb,jsonb,text)'::regprocedure])
     AND NOT p.prosecdef
     AND (has_function_privilege('anon', p.oid, 'EXECUTE') OR has_function_privilege('authenticated', p.oid, 'EXECUTE'));
  IF v_msg IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 3 proof (e): invoker functions a browser role may execute call a service-only function: %', v_msg;
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129180200') ON CONFLICT DO NOTHING;
