-- e2e-areas: posting, admin-categories
-- cursor-wider-market-files, file 5: a category's scope is its column
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S3):
--   category_scope, get_category_tree_version, admin_list_categories (new last column `markets`) and the delete
--   core read the column alone; the exclusion table is empty and is dropped once the category import has moved off it.
-- Chained after file 4 (mark 20261229160300).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160300') THEN
    RAISE EXCEPTION 'wider-files file 5: the mark 20261229160300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160400') THEN
    RAISE EXCEPTION 'wider-files file 5: this file is already applied (mark 20261229160400)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_scope(uuid)'::regprocedure)
     IS DISTINCT FROM 'd9529e58808f7e953299682afc6b3bb6' THEN
    RAISE EXCEPTION 'wider-files file 5: the live category_scope is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.get_category_tree_version(text)'::regprocedure)
     IS DISTINCT FROM '09c5085ab4394aedda79b1b64087934b' THEN
    RAISE EXCEPTION 'wider-files file 5: the live get_category_tree_version is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_delete_category_core(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'ee80a8e3d2f530c3f0cce349647cb9de' THEN
    RAISE EXCEPTION 'wider-files file 5: the live admin_delete_category_core is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_list_categories()'::regprocedure)
     IS DISTINCT FROM '2c3dd247885335c5cacf4cde61acade8' THEN
    RAISE EXCEPTION 'wider-files file 5: the live admin_list_categories is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- >>> BEGIN PRE-CHECK
DO $rows$
BEGIN
  -- the readers stop reading the exclusion rows here; a row would be silently lost
  IF EXISTS (SELECT 1 FROM public.category_country_exclusions) THEN
    RAISE EXCEPTION 'wider-files file 5: category_country_exclusions holds rows';
  END IF;
END
$rows$;
-- <<< END PRE-CHECK

-- the live tree version, kept for this session, so the proof compares the no-market value
DO $old$
DECLARE
  v_src text;
BEGIN
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = 'public.get_category_tree_version(text)'::regprocedure;
  EXECUTE format('CREATE FUNCTION pg_temp.wf5_old_version(p_market text) RETURNS text LANGUAGE sql STABLE SET search_path = public AS %L', v_src);
END
$old$;
REVOKE ALL ON FUNCTION pg_temp.wf5_old_version(text) FROM PUBLIC;

-- ------------------------------------------------------------ 1. the readers: the column alone
CREATE OR REPLACE FUNCTION public.category_scope(p_category_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT c.market_scope FROM public.categories c WHERE c.id = p_category_id
$fn$;
REVOKE ALL ON FUNCTION public.category_scope(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_scope(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.get_category_tree_version(p_market text DEFAULT NULL)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $wm$
  -- with no market, today's value byte for byte; with a market, that value with its root order; any other text
  -- answers one value of its own
  SELECT CASE WHEN p_market IS NULL THEN v.value
         WHEN EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_market)
         THEN md5(v.value || '|' || p_market
           || '|' || coalesce((SELECT string_agg(o.category_id::text || ':' || o.position::text, ','
                                                ORDER BY o.position, o.category_id)
                                 FROM public.country_root_order o WHERE o.country_code = p_market), 'none'))
         ELSE md5(v.value || '|-')
         END
    FROM (SELECT md5(
       coalesce((SELECT to_char(max(c.updated_at), 'YYYYMMDDHH24MISS.US')
                   FROM public.categories c), 'none')
    || '|' || (SELECT count(*)::text FROM public.categories c)
    || '|' || (SELECT count(*)::text FROM public.categories c WHERE c.is_active)
    || '|' || coalesce((SELECT to_char(max(p.created_at), 'YYYYMMDDHH24MISS.US')
                          FROM public.category_tree_pointers p), 'none')
    || '|' || (SELECT count(*)::text FROM public.category_tree_pointers p)
    || '|' || coalesce((SELECT md5(string_agg(
                  coalesce(p.parent_id::text, 'root') || ':' || p.child_id::text || ':'
                  || p.display_order::text || ':' || p.is_primary::text, ',' ORDER BY p.id))
                FROM public.category_tree_pointers p), 'none')
  ) AS value) v
$wm$;
REVOKE ALL ON FUNCTION public.get_category_tree_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_category_tree_version(text) TO anon, authenticated;
GRANT ALL ON FUNCTION public.get_category_tree_version(text) TO service_role;

DROP FUNCTION public.admin_list_categories();
CREATE FUNCTION public.admin_list_categories()
 RETURNS TABLE(id uuid, slug text, name_en text, icon text, is_active boolean, is_catchall boolean, allow_listings boolean, display_order integer, price_enabled boolean, expiry_days integer, visible_from timestamp with time zone, visible_until timestamp with time zone, parent_id uuid, exclusion_count integer, listing_count integer, excluded_country_codes text[], has_image boolean, attribute_count integer, card_attribute_count integer, secondary_parent_names text[], markets text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'categories', 'view', NULL, NULL, 'global');

  RETURN QUERY
  WITH RECURSIVE edge AS (
    SELECT c.id AS cat_id, e.parent_id, e.display_order AS edge_order
      FROM public.categories c
      LEFT JOIN LATERAL (
        SELECT p.parent_id, p.display_order
          FROM public.category_tree_pointers p
          LEFT JOIN public.categories pc ON pc.id = p.parent_id
         WHERE p.child_id = c.id
           AND (p.parent_id IS NULL OR pc.is_active)
         ORDER BY (NOT p.is_primary), (p.parent_id IS NOT NULL), p.display_order, p.created_at
         LIMIT 1
      ) e ON TRUE
     WHERE EXISTS (SELECT 1 FROM public.category_tree_pointers p2
                    WHERE p2.child_id = c.id)
  ),
  node AS (
    SELECT c.id, c.slug, c.is_catchall, e.parent_id,
           COALESCE(e.edge_order, c.display_order) AS edge_order
      FROM public.categories c
      JOIN edge e ON e.cat_id = c.id
  ),
  walk AS (
    SELECT n.id, n.slug, n.parent_id, n.edge_order,
           ARRAY[n.edge_order] AS path, 1 AS depth
      FROM node n
     WHERE n.parent_id IS NULL
    UNION ALL
    SELECT n.id, n.slug, n.parent_id, n.edge_order,
           w.path || n.edge_order, w.depth + 1
      FROM node n
      JOIN walk w ON w.id = n.parent_id
     WHERE w.depth < 20
  ),
  orphan AS (
    SELECT c.id, c.slug, NULL::uuid AS parent_id,
           row_number() OVER (ORDER BY c.slug)::int AS edge_order,
           ARRAY[row_number() OVER (ORDER BY c.slug)::int] AS path
      FROM public.categories c
     WHERE NOT EXISTS (SELECT 1 FROM public.category_tree_pointers p
                        WHERE p.child_id = c.id)
  ),
  listed AS (
    SELECT w.id, w.slug, w.parent_id, w.edge_order, w.path, 0 AS seg FROM walk w
    UNION ALL
    SELECT o.id, o.slug, o.parent_id, o.edge_order, o.path, 1 AS seg FROM orphan o
  ),
  -- DIRECT links: the "attributes: N" figure stays the category's own count.
  lnk AS (
    SELECT k.category_id,
           count(*)::int AS attribute_count
      FROM public.category_attribute_links k
     GROUP BY k.category_id
  ),
  -- C3-INH (DEC-044), amended by INH-1: the CARD count is EFFECTIVE over the
  -- PRIMARY lineage only — own ∪ primary ancestors, nearest link wins. A
  -- secondary (browse) parent confers nothing, so its child keeps the amber
  -- flag until it carries (or primarily inherits) its own card attributes.
  anc AS (
    SELECT c.id AS cat_id, c.id AS src_id, 0 AS depth
      FROM public.categories c
    UNION ALL
    SELECT a.cat_id, public.cat_primary_parent(a.src_id), a.depth + 1
      FROM anc a
     WHERE a.depth < 10
       AND public.cat_primary_parent(a.src_id) IS NOT NULL
  ),
  effl AS (
    SELECT DISTINCT ON (anc.cat_id, k.attribute_id)
           anc.cat_id, k.attribute_id, k.card_rank
      FROM anc
      JOIN public.category_attribute_links k ON k.category_id = anc.src_id
     ORDER BY anc.cat_id, k.attribute_id, anc.depth ASC, k.id
  ),
  effcard AS (
    SELECT effl.cat_id AS category_id,
           count(*) FILTER (WHERE effl.card_rank IS NOT NULL)::int AS card_attribute_count
      FROM effl
     GROUP BY effl.cat_id
  ),
  sec AS (
    SELECT l.id AS category_id,
           array_agg(pc.name_en ORDER BY pc.name_en) AS names
      FROM listed l
      JOIN public.category_tree_pointers p ON p.child_id = l.id
      JOIN public.categories pc ON pc.id = p.parent_id AND pc.is_active
     WHERE l.parent_id IS NULL OR p.parent_id <> l.parent_id
     GROUP BY l.id
  ),
  -- the codes of an except list, for the columns that read them; the whole scope is the last column
  excl AS (
    SELECT c.id AS category_id,
           string_to_array(substr(public.catalog_scope_text(c.market_scope), 8), '|') AS codes
      FROM public.categories c
     WHERE public.catalog_scope_text(c.market_scope) LIKE 'except=%'
  ),
  lst AS (
    SELECT li.category_id, count(*)::int AS listing_count
      FROM public.listings li
     WHERE li.status = 'active'
     GROUP BY li.category_id
  )
  SELECT c.id, c.slug, c.name_en, c.icon, c.is_active,
         c.is_catchall, c.allow_listings,
         l.edge_order,
         c.price_enabled, c.expiry_days,
         c.visible_from, c.visible_until,
         l.parent_id,
         COALESCE(cardinality(e.codes), 0),
         COALESCE(s.listing_count, 0),
         COALESCE(e.codes, ARRAY[]::text[]),
         (c.image_url IS NOT NULL),
         COALESCE(k.attribute_count, 0),
         COALESCE(ec.card_attribute_count, 0),
         COALESCE(sp.names, ARRAY[]::text[]),
         public.catalog_scope_text(c.market_scope)
    FROM listed l
    JOIN public.categories c ON c.id = l.id
    LEFT JOIN lnk  k  ON k.category_id  = l.id
    LEFT JOIN effcard ec ON ec.category_id = l.id
    LEFT JOIN sec  sp ON sp.category_id = l.id
    LEFT JOIN excl e  ON e.category_id  = l.id
    LEFT JOIN lst  s  ON s.category_id  = l.id
   ORDER BY l.seg, l.path, l.slug;
END $function$;
REVOKE ALL ON FUNCTION public.admin_list_categories() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_categories() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_delete_category_core(p_id uuid, p_confirm_slug text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE v_row public.categories%ROWTYPE; v_listings int; v_children int;
BEGIN
  IF NOT public.has_permission(auth.uid(), 'categories', 'delete') THEN
    PERFORM public.door_refuse('permissionDenied');
  END IF;
  PERFORM public.require_step_up_if_needed('categories', 'delete');

  SELECT * INTO v_row FROM public.categories WHERE id = p_id;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownCategory');
  END IF;

  IF v_row.is_active THEN
    PERFORM public.door_refuse('deleteActive');
  END IF;

  IF p_confirm_slug IS DISTINCT FROM v_row.slug THEN
    PERFORM public.door_refuse('deleteSlugMismatch');
  END IF;

  SELECT count(*)::int INTO v_listings FROM public.listings l WHERE l.category_id = p_id;
  IF v_listings > 0 THEN
    PERFORM public.door_refuse('deleteHasListings', v_listings::text);
  END IF;

  SELECT count(*)::int INTO v_children FROM public.category_tree_pointers t WHERE t.parent_id = p_id;
  IF v_children > 0 THEN
    PERFORM public.door_refuse('deleteHasChildren', v_children::text);
  END IF;

  DELETE FROM public.category_tree_pointers WHERE child_id = p_id OR parent_id = p_id;
  DELETE FROM public.category_attributes WHERE category_id = p_id;
  DELETE FROM public.entity_translations
   WHERE entity_type = 'category' AND entity_id = p_id;
  DELETE FROM public.categories WHERE id = p_id;

  PERFORM public.log_audit('category.delete', 'categories', p_id::text,
    jsonb_build_object('old', to_jsonb(v_row)));
END $function$;
REVOKE ALL ON FUNCTION public.admin_delete_category_core(uuid, text) FROM PUBLIC, anon, authenticated;

-- >>> BEGIN PROOF cursor-wider-market-files-file-5
-- (a) headers and grants; (b) a category's scope is its column; (c) the staff list answers each scope; (d) the tree
-- version; (e) a scoped category is deleted through its door
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_m3     text;
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_n      integer;
  v_fns    text[][];
  v_c      uuid;
  v_text   text;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_fns := ARRAY[
    ['public.category_scope(uuid)', 'true', 'false', 'false', 'true'],
    ['public.get_category_tree_version(text)', 'true', 'true', 'true', 'true'],
    ['public.admin_list_categories()', 'true', 'false', 'true', 'true'],
    ['public.admin_delete_category_core(uuid,text)', 'false', 'false', 'false', 'skip']];
  FOR i IN 1..array_length(v_fns, 1) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid = v_fns[i][1]::regprocedure
                      AND p.prosecdef = v_fns[i][2]::boolean)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fns[i][1]::regprocedure)) a
                   WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][3]::boolean
       OR has_function_privilege('authenticated', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][4]::boolean
       OR (v_fns[i][5] <> 'skip'
           AND has_function_privilege('service_role', v_fns[i][1]::regprocedure, 'EXECUTE') IS DISTINCT FROM v_fns[i][5]::boolean) THEN
      RAISE EXCEPTION 'wider-files file 5 proof (a): the header or grants of % differ', v_fns[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-wf5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'wider-files file 5 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'categories' AND p.action IN ('view', 'delete'));
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'wider-files file 5 proof: a permission is not declared';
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

    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, false, true, 9999) RETURNING id INTO v_c;

    -- (b) and (c) each scope: the reader answers the column, the list its text and its except codes
    FOREACH v_text IN ARRAY ARRAY['', 'except=' || v_m1 || '|' || v_m2, 'only=' || v_m2,
                                  'only=' || v_m1 || '&also=' || v_m2] LOOP
      UPDATE public.categories SET market_scope = public.catalog_scope_read(v_text) WHERE id = v_c AND name_en LIKE 'e2e-mig-%';
      IF public.category_scope(v_c) IS DISTINCT FROM public.catalog_scope_read(v_text) THEN
        RAISE EXCEPTION 'wider-files file 5 proof (b): % read as %', v_text, public.category_scope(v_c);
      END IF;
      PERFORM set_config('door.outer', '', true);
      SELECT l.markets || ';' || l.exclusion_count || ';' || array_to_string(l.excluded_country_codes, '|') INTO v_got
        FROM public.admin_list_categories() l WHERE l.id = v_c;
      IF v_got IS DISTINCT FROM (v_text || ';'
           || CASE WHEN v_text LIKE 'except=%'
                   THEN cardinality(string_to_array(substr(v_text, 8), '|'))::text || ';' || substr(v_text, 8)
                   ELSE '0;' END) THEN
        RAISE EXCEPTION 'wider-files file 5 proof (c): the list answered % for %', v_got, v_text;
      END IF;
    END LOOP;

    -- (d) no market: the old value; a text that is no market answers one value, never that one
    IF public.get_category_tree_version(NULL) IS DISTINCT FROM pg_temp.wf5_old_version(NULL)
       OR public.get_category_tree_version() IS DISTINCT FROM public.get_category_tree_version(NULL)
       OR public.get_category_tree_version(v_m3) IS DISTINCT FROM public.get_category_tree_version('no market at all')
       OR public.get_category_tree_version(v_m3) IS NOT DISTINCT FROM public.get_category_tree_version(NULL)
       OR public.get_category_tree_version(v_m1) IS NOT DISTINCT FROM public.get_category_tree_version(v_m3)
       OR public.get_category_tree_version(v_m1) IS NOT DISTINCT FROM public.get_category_tree_version(v_m2) THEN
      RAISE EXCEPTION 'wider-files file 5 proof (d): the tree versions differ from the rule';
    END IF;

    -- (e)
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_delete_category(v_c, v_tag);
    IF NOT (v_ans ->> 'ok')::boolean OR EXISTS (SELECT 1 FROM public.categories c WHERE c.id = v_c AND c.slug LIKE 'e2e-mig-%') THEN
      RAISE EXCEPTION 'wider-files file 5 proof (e): the delete answered %', v_ans;
    END IF;

    RAISE EXCEPTION 'wider-files-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-5-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wf5-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf5-%') THEN
    RAISE EXCEPTION 'wider-files file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-5

DROP FUNCTION pg_temp.wf5_old_version(text);

INSERT INTO public.migration_marks (version) VALUES ('20261229160400') ON CONFLICT DO NOTHING;
