-- Cursor bundle C10, Part C (PC1b) file A of 6 — the model: five resources, the permission rows, the grant copies, and the category delete core (DEC-538 C1 to C4, C7 to C9; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-3.md). Every staff door asks the permission of the resource it writes or
-- answers. The function bodies below are GENERATED from this repository's own migration text (package
-- docs/governance/briefs/cursor-bundle-c10-ruling-3/, fragment pc1b-A-body.sql and pc1b-A-closers.sql, copied byte for byte
-- and proven by sha256): each has a pre-check of the live md5 before, a post-check of the new md5 after (both sides
-- chr(13)-stripped), and its grants restated as they stand live. Chained after the mark 20261201120000; its own mark is 20261201160000.
-- Part C's model: five resources (operations, markets, languages, attributes, name_checks), fifteen new permission rows, the
-- three rows Part B left planned made live, every role's copy of each row's source (with the role editor's own audit row),
-- and admin_delete_category_core asking categories:delete (INC-1431). Proofs read the rows; scratch rows only elsewhere.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201120000') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: the mark 20261201120000 (the previous file) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.resources WHERE name IN ('operations', 'markets', 'languages', 'attributes', 'name_checks')) THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: one of the five resources is already there';
  END IF;
  IF EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
              WHERE r.name || ':' || p.action = ANY (ARRAY['operations:view', 'operations:pause', 'operations:resume', 'markets:update', 'languages:create', 'languages:update', 'languages:delete', 'attributes:view', 'attributes:create', 'attributes:update', 'attributes:delete', 'attributes:restructure', 'attributes:import', 'name_checks:view', 'name_checks:review'])) THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: one of the fifteen new rows is already there';
  END IF;
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
       WHERE r.name || ':' || p.action = ANY (ARRAY['categories:delete', 'locations:delete', 'countries:create']) AND p.status = 'planned' AND NOT p.assignable) <> 3 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: the three rows Part B left planned are not all planned and locked';
  END IF;
  IF (SELECT count(DISTINCT s) FROM unnest(ARRAY['services:view', 'services:manage', 'services:manage', 'countries:update', 'translations:manage', 'translations:manage', 'translations:manage', 'categories:view', 'categories:update', 'categories:update', 'categories:restructure', 'categories:restructure', 'categories:import', 'listings:view', 'profiles:update', 'categories:restructure', 'locations:restructure', 'countries:update']) s
       JOIN (SELECT r.name || ':' || p.action AS slug FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
              WHERE p.status = 'live') l ON l.slug = s) <> (SELECT count(DISTINCT s) FROM unnest(ARRAY['services:view', 'services:manage', 'services:manage', 'countries:update', 'translations:manage', 'translations:manage', 'translations:manage', 'categories:view', 'categories:update', 'categories:update', 'categories:restructure', 'categories:restructure', 'categories:import', 'listings:view', 'profiles:update', 'categories:restructure', 'locations:restructure', 'countries:update']) s) THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: a source permission is not live';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the five resources
INSERT INTO public.resources (name, display_name, description) VALUES
  ('operations', 'Operations', 'The site''s scheduled jobs and its pause switches'),
  ('markets', 'Markets', 'A market''s status, opening and settings'),
  ('languages', 'Languages', 'The roster of languages and their flags'),
  ('attributes', 'Attributes', 'Attribute definitions, their links and their imports'),
  ('name_checks', 'Seller-name checks', 'The seller-name queue and its review')
ON CONFLICT (name) DO NOTHING;

-- ------------------------------------------------------------ 2. their rows, born planned and locked (Part B's defaults)
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM public.resources r
  CROSS JOIN (VALUES ('view'), ('pause'), ('resume')) AS v(action)
 WHERE r.name = 'operations'
ON CONFLICT (resource_id, action) DO NOTHING;
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM public.resources r
  CROSS JOIN (VALUES ('update')) AS v(action)
 WHERE r.name = 'markets'
ON CONFLICT (resource_id, action) DO NOTHING;
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM public.resources r
  CROSS JOIN (VALUES ('create'), ('update'), ('delete')) AS v(action)
 WHERE r.name = 'languages'
ON CONFLICT (resource_id, action) DO NOTHING;
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM public.resources r
  CROSS JOIN (VALUES ('view'), ('create'), ('update'), ('delete'), ('restructure'), ('import')) AS v(action)
 WHERE r.name = 'attributes'
ON CONFLICT (resource_id, action) DO NOTHING;
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM public.resources r
  CROSS JOIN (VALUES ('view'), ('review')) AS v(action)
 WHERE r.name = 'name_checks'
ON CONFLICT (resource_id, action) DO NOTHING;

-- ------------------------------------------------------------ 3. the eighteen rows live, with their steps
DO $live$
DECLARE
  v_n integer;
BEGIN
  UPDATE public.permissions p
     SET status = 'live', assignable = true, requires_step_up = v.step
    FROM public.resources r, (VALUES
    ('operations', 'view', false),
    ('operations', 'pause', true),
    ('operations', 'resume', true),
    ('markets', 'update', true),
    ('languages', 'create', true),
    ('languages', 'update', true),
    ('languages', 'delete', true),
    ('attributes', 'view', false),
    ('attributes', 'create', false),
    ('attributes', 'update', false),
    ('attributes', 'delete', true),
    ('attributes', 'restructure', true),
    ('attributes', 'import', true),
    ('name_checks', 'view', false),
    ('name_checks', 'review', true),
    ('categories', 'delete', true),
    ('locations', 'delete', true),
    ('countries', 'create', false)
  ) AS v(resource, action, step)
   WHERE r.id = p.resource_id AND r.name = v.resource AND p.action = v.action;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 18 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: % of the eighteen rows were set live', v_n;
  END IF;
END $live$;

-- ------------------------------------------------------------ 4. every role holding a source receives the row, audited
DO $copy$
DECLARE
  v_grant  record;
  v_gone   integer;
  v_added  integer := 0;
  v_audit  integer;
  v_named  text := '';
BEGIN
  FOR v_grant IN
    SELECT rp.role_id, ro.name AS role_name, t.slug, t.source, tp.id AS permission_id
      FROM (VALUES
    ('operations:view', 'services:view'),
    ('operations:pause', 'services:manage'),
    ('operations:resume', 'services:manage'),
    ('markets:update', 'countries:update'),
    ('languages:create', 'translations:manage'),
    ('languages:update', 'translations:manage'),
    ('languages:delete', 'translations:manage'),
    ('attributes:view', 'categories:view'),
    ('attributes:create', 'categories:update'),
    ('attributes:update', 'categories:update'),
    ('attributes:delete', 'categories:restructure'),
    ('attributes:restructure', 'categories:restructure'),
    ('attributes:import', 'categories:import'),
    ('name_checks:view', 'listings:view'),
    ('name_checks:review', 'profiles:update'),
    ('categories:delete', 'categories:restructure'),
    ('locations:delete', 'locations:restructure'),
    ('countries:create', 'countries:update')
      ) AS t(slug, source)
      JOIN public.resources sr ON sr.name = split_part(t.source, ':', 1)
      JOIN public.permissions sp ON sp.resource_id = sr.id AND sp.action = split_part(t.source, ':', 2)
      JOIN public.role_permissions rp ON rp.permission_id = sp.id
      JOIN public.roles ro ON ro.id = rp.role_id
      JOIN public.resources tr ON tr.name = split_part(t.slug, ':', 1)
      JOIN public.permissions tp ON tp.resource_id = tr.id AND tp.action = split_part(t.slug, ':', 2)
     ORDER BY ro.name, t.slug
  LOOP
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_grant.role_id, v_grant.permission_id
     WHERE NOT EXISTS (SELECT 1 FROM public.role_permissions x
                        WHERE x.role_id = v_grant.role_id AND x.permission_id = v_grant.permission_id);
    GET DIAGNOSTICS v_gone = ROW_COUNT;
    IF v_gone = 1 THEN
      PERFORM public.log_audit('role.permission_change', 'roles', v_grant.role_id::text,
        jsonb_build_object('role', v_grant.role_name, 'permission', v_grant.slug, 'granted', true,
                           'copied_from', v_grant.source));
      v_added := v_added + 1;
      v_named := v_named || CASE WHEN v_named = '' THEN '' ELSE ', ' END || v_grant.role_name || ' ' || v_grant.slug;
    END IF;
  END LOOP;
  -- read back, in its own statement: one audit row per copy made here
  SELECT count(*) INTO v_audit FROM public.audit_log a
   WHERE a.action = 'role.permission_change' AND a.entity_type = 'roles' AND a.created_at >= now()
     AND (a.meta ->> 'granted')::boolean IS TRUE AND a.meta ? 'copied_from';
  IF v_audit <> v_added THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A: % copy(ies) made but % audit row(s) written', v_added, v_audit;
  END IF;
  RAISE NOTICE 'cursor-bundle-c10 part C file A: % copy(ies) with their audit rows read back: %', v_added, v_named;
END $copy$;

-- ------------------------------------------------------------ 5. the delete core (generated; INC-1431)
-- admin_delete_category_core(uuid,text): has_permission and require_step_up_if_needed: categories:restructure -> categories:delete; live body md5 62a1cec7085437b7d262815dbbfbbd08 -> ee80a8e3d2f530c3f0cce349647cb9de (from 20261115021500_8c759b29-30be-4ed4-abf8-826004a75da2.sql:44)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_category_core(uuid,text)'::regprocedure) IS DISTINCT FROM '62a1cec7085437b7d262815dbbfbbd08' THEN
    RAISE EXCEPTION 'pre-check: admin_delete_category_core is not the body this file redeclares';
  END IF;
END $pre$;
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
  DELETE FROM public.category_country_exclusions WHERE category_id = p_id;
  DELETE FROM public.category_attributes WHERE category_id = p_id;
  DELETE FROM public.entity_translations
   WHERE entity_type = 'category' AND entity_id = p_id;
  DELETE FROM public.categories WHERE id = p_id;

  PERFORM public.log_audit('category.delete', 'categories', p_id::text,
    jsonb_build_object('old', to_jsonb(v_row)));
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_category_core(uuid,text)'::regprocedure) IS DISTINCT FROM 'ee80a8e3d2f530c3f0cce349647cb9de' THEN
    RAISE EXCEPTION 'post-check: admin_delete_category_core did not land as written';
  END IF;
END $post$;
-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_delete_category_core(uuid, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------ PROOF (reads the real rows; writes nothing)
DO $proof$
DECLARE
  v_r      record;
  v_n      integer;
BEGIN
  -- (a) the five resources, each with a description
  SELECT count(*) INTO v_n FROM public.resources WHERE name IN ('operations', 'markets', 'languages', 'attributes', 'name_checks') AND coalesce(description, '') <> '';
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (a): % of the five resources are there with a description', v_n;
  END IF;
  -- (b) every row of the eighteen: live, assignable, and its step as the ruling's table says
  FOR v_r IN SELECT * FROM (VALUES
    ('operations:view', false),
    ('operations:pause', true),
    ('operations:resume', true),
    ('markets:update', true),
    ('languages:create', true),
    ('languages:update', true),
    ('languages:delete', true),
    ('attributes:view', false),
    ('attributes:create', false),
    ('attributes:update', false),
    ('attributes:delete', true),
    ('attributes:restructure', true),
    ('attributes:import', true),
    ('name_checks:view', false),
    ('name_checks:review', true),
    ('categories:delete', true),
    ('locations:delete', true),
    ('countries:create', false)
  ) AS t(slug, step)
  LOOP
    SELECT count(*) INTO v_n FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name || ':' || p.action = v_r.slug AND p.status = 'live' AND p.assignable AND p.requires_step_up = v_r.step;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (b): % is not live, assignable and step % exactly once', v_r.slug, v_r.step;
    END IF;
  END LOOP;
  -- (c) every role holding a row's source holds the row; no row asks a weaker step than its source
  FOR v_r IN SELECT * FROM (VALUES
    ('operations:view', 'services:view'),
    ('operations:pause', 'services:manage'),
    ('operations:resume', 'services:manage'),
    ('markets:update', 'countries:update'),
    ('languages:create', 'translations:manage'),
    ('languages:update', 'translations:manage'),
    ('languages:delete', 'translations:manage'),
    ('attributes:view', 'categories:view'),
    ('attributes:create', 'categories:update'),
    ('attributes:update', 'categories:update'),
    ('attributes:delete', 'categories:restructure'),
    ('attributes:restructure', 'categories:restructure'),
    ('attributes:import', 'categories:import'),
    ('name_checks:view', 'listings:view'),
    ('name_checks:review', 'profiles:update'),
    ('categories:delete', 'categories:restructure'),
    ('locations:delete', 'locations:restructure'),
    ('countries:create', 'countries:update')
  ) AS t(slug, source)
  LOOP
    IF EXISTS (SELECT 1
                 FROM public.role_permissions rp
                 JOIN public.permissions sp ON sp.id = rp.permission_id
                 JOIN public.resources sr ON sr.id = sp.resource_id AND sr.name || ':' || sp.action = v_r.source
                WHERE NOT EXISTS (SELECT 1 FROM public.role_permissions x
                                    JOIN public.permissions tp ON tp.id = x.permission_id
                                    JOIN public.resources tr ON tr.id = tp.resource_id
                                   WHERE x.role_id = rp.role_id AND tr.name || ':' || tp.action = v_r.slug)) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (c): a role holds % but not %', v_r.source, v_r.slug;
    END IF;
    IF (SELECT p.requires_step_up FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
         WHERE r.name || ':' || p.action = v_r.source)
       AND NOT (SELECT p.requires_step_up FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
                 WHERE r.name || ':' || p.action = v_r.slug) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (c): % asks a weaker step than its source %', v_r.slug, v_r.source;
    END IF;
  END LOOP;
  -- (d) every copy has its audit row (the role editor's grant form with copied_from), each checked in its own statement
  FOR v_r IN
    SELECT rp.role_id, t.slug, t.source
      FROM (VALUES
    ('operations:view', 'services:view'),
    ('operations:pause', 'services:manage'),
    ('operations:resume', 'services:manage'),
    ('markets:update', 'countries:update'),
    ('languages:create', 'translations:manage'),
    ('languages:update', 'translations:manage'),
    ('languages:delete', 'translations:manage'),
    ('attributes:view', 'categories:view'),
    ('attributes:create', 'categories:update'),
    ('attributes:update', 'categories:update'),
    ('attributes:delete', 'categories:restructure'),
    ('attributes:restructure', 'categories:restructure'),
    ('attributes:import', 'categories:import'),
    ('name_checks:view', 'listings:view'),
    ('name_checks:review', 'profiles:update'),
    ('categories:delete', 'categories:restructure'),
    ('locations:delete', 'locations:restructure'),
    ('countries:create', 'countries:update')
      ) AS t(slug, source)
      JOIN public.permissions tp ON true
      JOIN public.resources tr ON tr.id = tp.resource_id AND tr.name || ':' || tp.action = t.slug
      JOIN public.role_permissions rp ON rp.permission_id = tp.id
      JOIN public.permissions sp ON true
      JOIN public.resources sr ON sr.id = sp.resource_id AND sr.name || ':' || sp.action = t.source
     WHERE EXISTS (SELECT 1 FROM public.role_permissions s WHERE s.role_id = rp.role_id AND s.permission_id = sp.id)
  LOOP
    SELECT count(*) INTO v_n FROM public.audit_log a
     WHERE a.action = 'role.permission_change' AND a.entity_type = 'roles' AND a.entity_id = v_r.role_id::text
       AND a.meta ->> 'permission' = v_r.slug AND (a.meta ->> 'granted')::boolean IS TRUE AND a.meta ->> 'copied_from' = v_r.source;
    IF v_n < 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (d): the copy of % to role % has no audit row', v_r.slug, v_r.role_id;
    END IF;
  END LOOP;
  -- (e) no role holds a row that is not live (the three lints Part B added answer none)
  SELECT sum((e ->> 'count')::integer) INTO v_n FROM jsonb_array_elements(public.security_lints()) e
   WHERE e ->> 'name' IN ('permission_held_not_live', 'custom_role_holds_reserved', 'member_role_overreach');
  IF v_n IS DISTINCT FROM 0 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (e): the three permission lints count % after the copies', v_n;
  END IF;
  -- (f) the delete core asks the category delete permission and no longer the restructure one
  SELECT count(*) INTO v_n FROM pg_proc p WHERE p.oid = 'public.admin_delete_category_core(uuid,text)'::regprocedure
     AND position('categories'', ''delete''' IN replace(p.prosrc, chr(13), '')) > 0
     AND position('categories'', ''restructure''' IN replace(p.prosrc, chr(13), '')) = 0;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file A proof (f): the delete core still asks the restructure permission';
  END IF;
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261201160000') ON CONFLICT DO NOTHING;
