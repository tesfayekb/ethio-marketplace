-- Cursor bundle C10, Part C (PC1b) file D of 6 — the attribute readers and deletes, the category delete, the place delete (DEC-538 C1 to C4, C7 to C9; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-3.md). Every staff door asks the permission of the resource it writes or
-- answers. The function bodies below are GENERATED from this repository's own migration text (package
-- docs/governance/briefs/cursor-bundle-c10-ruling-3/, fragment pc1b-D-body.sql and pc1b-D-closers.sql, copied byte for byte
-- and proven by sha256): each has a pre-check of the live md5 before, a post-check of the new md5 after (both sides
-- chr(13)-stripped), and its grants restated as they stand live. Chained after the mark 20261201160200; its own mark is 20261201160300.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201160200') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file D: the mark 20261201160200 (the previous file) must be applied first';
  END IF;
END $pre$;

-- admin_delete_attribute(uuid,text): door_context categories:restructure -> attributes:delete; live body md5 1c2841de91046b9c9607817fac7d5a2d -> 99f325842c7fbcca57b2033f54cbe3b3 (from 20261115022600_054d63cc-2d4b-4587-9673-d75e035c4238.sql:39)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_attribute(uuid,text)'::regprocedure) IS DISTINCT FROM '1c2841de91046b9c9607817fac7d5a2d' THEN
    RAISE EXCEPTION 'pre-check: admin_delete_attribute is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_delete_attribute(p_id uuid, p_confirm_key text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE v_key text; v_links integer; v_deps text[];
BEGIN
  PERFORM public.door_context('staff', 'attributes', 'delete', 'staff_config', NULL, 'global');

  SELECT a.attr_key INTO v_key FROM public.attributes a WHERE a.id = p_id;
  IF v_key IS NULL THEN
    PERFORM public.door_refuse('unknownAttribute');
  END IF;

  IF p_confirm_key IS DISTINCT FROM v_key THEN
    PERFORM public.door_refuse('confirmMismatch');
  END IF;

  -- DEC-045 — the dependents are the blast radius and the refusal NAMES them.
  SELECT array_agg(d.attr_key ORDER BY d.attr_key) INTO v_deps
    FROM public.attributes d WHERE d.depends_on = p_id;
  IF v_deps IS NOT NULL AND array_length(v_deps, 1) > 0 THEN
    PERFORM public.door_refuse('deleteHasDependents', array_to_string(v_deps, ', '));
  END IF;

  SELECT count(*)::int INTO v_links
    FROM public.category_attribute_links l WHERE l.attribute_id = p_id;
  IF v_links > 0 THEN
    PERFORM public.door_refuse('deleteHasLinks', v_links::text);
  END IF;

  DELETE FROM public.attributes WHERE id = p_id;

  PERFORM public.log_audit('attribute.delete', 'attributes', p_id::text,
    jsonb_build_object('attr_key', v_key));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_delete_attribute', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_attribute(uuid,text)'::regprocedure) IS DISTINCT FROM '99f325842c7fbcca57b2033f54cbe3b3' THEN
    RAISE EXCEPTION 'post-check: admin_delete_attribute did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_delete_attribute(uuid, text) IS
  'F1-4a on the door shell (DEC-333): deletes an unlinked definition behind door_context(staff, attributes:delete, staff_config, global); refuses unknownAttribute / confirmMismatch / deleteHasDependents / deleteHasLinks; audits attribute.delete; answers {ok:true}.';

-- admin_merge_attributes(uuid,uuid[]): door_context categories:restructure -> attributes:restructure; live body md5 0dda8bba84497c8ee8860c0f453464d6 -> 08480482a439214b5fa1c7a948284bb9 (from 20261115022700_a289cdfa-4dd2-491b-8cad-e17c33fff1a0.sql:130)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_merge_attributes(uuid,uuid[])'::regprocedure) IS DISTINCT FROM '0dda8bba84497c8ee8860c0f453464d6' THEN
    RAISE EXCEPTION 'pre-check: admin_merge_attributes is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_merge_attributes(p_target uuid, p_sources uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_counts jsonb; v_set uuid[]; v_deps text[]; v_holders int;
BEGIN
  PERFORM public.door_context('staff', 'attributes', 'restructure', 'staff_config', NULL, 'global');

  -- DEC-045 — never merge across a dependency: a fold would silently repoint
  -- or orphan a dependent definition.
  v_set := ARRAY[p_target] || COALESCE(p_sources, ARRAY[]::uuid[]);
  SELECT array_agg(DISTINCT k ORDER BY k) INTO v_deps FROM (
    SELECT d.attr_key AS k FROM public.attributes d
     WHERE d.depends_on = ANY (COALESCE(p_sources, ARRAY[]::uuid[]))
    UNION
    SELECT a.attr_key FROM public.attributes a
     WHERE a.id = ANY (v_set) AND a.depends_on = ANY (v_set)
  ) x;
  IF v_deps IS NOT NULL AND array_length(v_deps, 1) > 0 THEN
    PERFORM public.door_refuse('mergeAcrossDependency', array_to_string(v_deps, ', '));
  END IF;

  -- M11 / E1.3 — never merge while a listing holds an answer to a source.
  SELECT COALESCE(sum(public.attribute_holders(s, NULL, NULL)), 0)::int INTO v_holders
    FROM unnest(COALESCE(p_sources, ARRAY[]::uuid[])) s;
  IF v_holders > 0 THEN
    PERFORM public.door_refuse('mergeHasHolders', v_holders::text);
  END IF;

  v_counts := public.merge_attributes_impl(p_target, p_sources);

  PERFORM public.log_audit('attribute.merge', 'attributes', p_target::text,
    jsonb_build_object('sources', to_jsonb(p_sources), 'counts', v_counts));

  RETURN v_counts;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_merge_attributes', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_merge_attributes(uuid,uuid[])'::regprocedure) IS DISTINCT FROM '08480482a439214b5fa1c7a948284bb9' THEN
    RAISE EXCEPTION 'post-check: admin_merge_attributes did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_merge_attributes(uuid, uuid[]) IS
  'F1-4a on the door shell (DEC-333): folds definitions into one behind door_context(staff, attributes:restructure, staff_config, global); refuses mergeAcrossDependency / mergeHasHolders and merge_attributes_impl''s unknownAttribute / mergeNoSources / mergeTargetInSources; audits attribute.merge; answers its counts.';

-- admin_attribute_option_coverage(): door_context categories:update -> attributes:update; live body md5 8f64ee71798364ff2b9f80d6139f813c -> 47af2e2b97252cf2c3057d0e885b7904 (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:171)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_attribute_option_coverage()'::regprocedure) IS DISTINCT FROM '8f64ee71798364ff2b9f80d6139f813c' THEN
    RAISE EXCEPTION 'pre-check: admin_attribute_option_coverage is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_attribute_option_coverage()
RETURNS TABLE (attribute_id uuid, attr_key text, options_total int, options_with_am int)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'attributes', 'update', NULL, NULL, 'global');

  RETURN QUERY
    SELECT a.id,
           a.attr_key,
           COALESCE(o.total, 0)::int,
           COALESCE(o.with_am, 0)::int
      FROM public.attributes a
      LEFT JOIN LATERAL (
        SELECT count(*)::int AS total,
               count(*) FILTER (
                 WHERE btrim(COALESCE(x.value->>'label_am', '')) <> '')::int AS with_am
          FROM jsonb_array_elements(
                 CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END) x
         WHERE jsonb_typeof(x.value) = 'object'
      ) o ON true
     WHERE a.attr_type IN ('single_select', 'multi_select')
     ORDER BY a.attr_key;
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_attribute_option_coverage()'::regprocedure) IS DISTINCT FROM '47af2e2b97252cf2c3057d0e885b7904' THEN
    RAISE EXCEPTION 'post-check: admin_attribute_option_coverage did not land as written';
  END IF;
END $post$;

-- admin_list_attributes(): door_context categories:view -> attributes:view; live body md5 ff9253054cbb54fca99a39b8bb9ec699 -> 286fbc3ab0fa4c5fc3a4f6cae9ab89a6 (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:102)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_attributes()'::regprocedure) IS DISTINCT FROM 'ff9253054cbb54fca99a39b8bb9ec699' THEN
    RAISE EXCEPTION 'pre-check: admin_list_attributes is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_list_attributes()
RETURNS TABLE(id uuid, attr_key text, name_en text, name_am text, attr_type text,
              options jsonb, help_text_en text, usage_count integer,
              depends_on_key text, created_at timestamp with time zone,
              unit text, min_bound text, max_bound text, decimals smallint,
              format text, preset text, max_length integer, help_text_am text,
              unit_am text)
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
         a.format, a.preset, a.max_length, a.help_text_am, a.unit_am
    FROM public.attributes a
   ORDER BY a.attr_key;
END $m8c$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_attributes()'::regprocedure) IS DISTINCT FROM '286fbc3ab0fa4c5fc3a4f6cae9ab89a6' THEN
    RAISE EXCEPTION 'post-check: admin_list_attributes did not land as written';
  END IF;
END $post$;

-- admin_preview_attribute_import(jsonb,jsonb,text): door_context categories:import -> attributes:import; live body md5 ad024a2688b404f5956be35a6f95a691 -> 33398bfc47941fbbac9c3a5323bdcdba (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:201)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_preview_attribute_import(jsonb,jsonb,text)'::regprocedure) IS DISTINCT FROM 'ad024a2688b404f5956be35a6f95a691' THEN
    RAISE EXCEPTION 'pre-check: admin_preview_attribute_import is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_preview_attribute_import(p_definitions jsonb, p_links jsonb, p_scope text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_plan    jsonb;
  v_ignored jsonb;
BEGIN
  PERFORM public.door_context('staff-reader', 'attributes', 'import', NULL, NULL, 'global');
  v_plan := public.attr_import_plan(p_definitions, p_links, p_scope);
  v_ignored := public.import_readonly_ignored('definitions', p_definitions)
             || public.import_readonly_ignored('links', p_links);
  RETURN v_plan || jsonb_build_object(
    'ignored', v_ignored,
    'refusals', public.import_guide_refusals('attributes', NULL, v_plan->'refusals'),
    'holders', public.attr_import_holders(v_plan));
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_preview_attribute_import(jsonb,jsonb,text)'::regprocedure) IS DISTINCT FROM '33398bfc47941fbbac9c3a5323bdcdba' THEN
    RAISE EXCEPTION 'post-check: admin_preview_attribute_import did not land as written';
  END IF;
END $post$;

-- admin_list_attribute_categories(): door_context categories:view -> attributes:view; live body md5 34aed60cf2b61eba7d5d9c9e6528fdfc -> 3e6bad69e333356702fde0712eb656e4 (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:131)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_attribute_categories()'::regprocedure) IS DISTINCT FROM '34aed60cf2b61eba7d5d9c9e6528fdfc' THEN
    RAISE EXCEPTION 'pre-check: admin_list_attribute_categories is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_list_attribute_categories()
RETURNS TABLE (
  link_id          uuid,
  attribute_id     uuid,
  category_id      uuid,
  category_slug    text,
  category_name_en text,
  is_active        boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- GATE (F3/E7): the same permission the library roster itself requires.
  PERFORM public.door_context('staff-reader', 'attributes', 'view', NULL, NULL, 'global');

  RETURN QUERY
  SELECT l.id, l.attribute_id, c.id, c.slug, c.name_en, c.is_active
    FROM public.category_attribute_links l
    JOIN public.categories c ON c.id = l.category_id
   ORDER BY c.name_en, c.slug;
END $$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_attribute_categories()'::regprocedure) IS DISTINCT FROM '3e6bad69e333356702fde0712eb656e4' THEN
    RAISE EXCEPTION 'post-check: admin_list_attribute_categories did not land as written';
  END IF;
END $post$;

-- admin_attribute_holders(uuid,uuid,text): door_context categories:view -> attributes:view; live body md5 deba30d6c740f51f36be13efa0034849 -> 277bae964da8b805b86e50f42847f747 (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:158)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_attribute_holders(uuid,uuid,text)'::regprocedure) IS DISTINCT FROM 'deba30d6c740f51f36be13efa0034849' THEN
    RAISE EXCEPTION 'pre-check: admin_attribute_holders is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_attribute_holders(p_attribute_id uuid, p_link_id uuid DEFAULT NULL, p_value text DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $ah$
BEGIN
  PERFORM public.door_context('staff-reader', 'attributes', 'view', NULL, NULL, 'global');
  RETURN public.attribute_holders(p_attribute_id, p_link_id, p_value);
END $ah$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_attribute_holders(uuid,uuid,text)'::regprocedure) IS DISTINCT FROM '277bae964da8b805b86e50f42847f747' THEN
    RAISE EXCEPTION 'post-check: admin_attribute_holders did not land as written';
  END IF;
END $post$;

-- admin_export_attributes(): door_context categories:view -> attributes:view; live body md5 17f4d50955796b2988d246f44e17dce1 -> ab690c824924b7f34a6d94ca3ca42711 (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:237)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_export_attributes()'::regprocedure) IS DISTINCT FROM '17f4d50955796b2988d246f44e17dce1' THEN
    RAISE EXCEPTION 'pre-check: admin_export_attributes is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_export_attributes()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'attributes', 'view', NULL, NULL, 'global');
  RETURN public.admin_export_attributes(NULL::text);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_export_attributes()'::regprocedure) IS DISTINCT FROM 'ab690c824924b7f34a6d94ca3ca42711' THEN
    RAISE EXCEPTION 'post-check: admin_export_attributes did not land as written';
  END IF;
END $post$;

-- admin_export_attributes(text): door_context categories:view -> attributes:view; live body md5 be9352e1cd8d22e016f18a1f6c0f799b -> 5cb4d753e8dea2d887a591fa1f759ceb (from 20261115023200_b65cc53c-ad24-4f38-9b01-b64ec7738b2d.sql:223)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_export_attributes(text)'::regprocedure) IS DISTINCT FROM 'be9352e1cd8d22e016f18a1f6c0f799b' THEN
    RAISE EXCEPTION 'pre-check: admin_export_attributes is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_export_attributes(p_scope_slug text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'attributes', 'view', NULL, NULL, 'global');
  RETURN public.attr_export_payload(p_scope_slug);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_export_attributes(text)'::regprocedure) IS DISTINCT FROM '5cb4d753e8dea2d887a591fa1f759ceb' THEN
    RAISE EXCEPTION 'post-check: admin_export_attributes did not land as written';
  END IF;
END $post$;

-- admin_delete_category(uuid,text): door_context categories:restructure -> categories:delete; live body md5 f07860e4b4856694af09af5f747d3fc2 -> 707a760d7e7f730ebb6d22dd776d569e (from 20261115021500_8c759b29-30be-4ed4-abf8-826004a75da2.sql:94)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_category(uuid,text)'::regprocedure) IS DISTINCT FROM 'f07860e4b4856694af09af5f747d3fc2' THEN
    RAISE EXCEPTION 'pre-check: admin_delete_category is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_delete_category(p_id uuid, p_confirm_slug text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff', 'categories', 'delete', 'staff_config', NULL, 'global');
  PERFORM public.admin_delete_category_core(p_id, p_confirm_slug);
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_delete_category', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_category(uuid,text)'::regprocedure) IS DISTINCT FROM '707a760d7e7f730ebb6d22dd776d569e' THEN
    RAISE EXCEPTION 'post-check: admin_delete_category did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_delete_category(uuid, text) IS
  'F1-4a on the door shell (DEC-333): deletes a retired category behind door_context(staff, categories:delete, staff_config, global); its core refuses permissionDenied / unknownCategory / deleteActive / deleteSlugMismatch / deleteHasListings:n / deleteHasChildren:n and audits category.delete; answers {ok:true}.';

-- admin_delete_location(uuid,text): door_context locations:restructure -> locations:delete; live body md5 02c0eae5ee26a25d279ad3a4c55ac8b8 -> 89cd39e45496223a5fb6cc99add05ca7 (from 20261115122800_89eaa5c9-b607-4e75-b716-63446701b640.sql:79)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_location(uuid,text)'::regprocedure) IS DISTINCT FROM '02c0eae5ee26a25d279ad3a4c55ac8b8' THEN
    RAISE EXCEPTION 'pre-check: admin_delete_location is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_delete_location(p_id uuid, p_slug text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_old   public.locations;
  v_scope char(2);
BEGIN
  SELECT l.country_code INTO v_scope FROM public.locations l WHERE l.id = p_id;
  PERFORM public.door_context('staff', 'locations', 'delete', 'staff_config', v_scope, 'match');

  SELECT * INTO v_old FROM public.locations WHERE id = p_id;
  IF NOT FOUND THEN PERFORM public.door_refuse('locationMissing'); END IF;
  IF v_old.slug IS DISTINCT FROM p_slug THEN PERFORM public.door_refuse('slugMismatch'); END IF;

  IF EXISTS (SELECT 1 FROM public.locations k WHERE k.parent_id = p_id) THEN
    PERFORM public.door_refuse('retireInstead', 'hasChildren');
  END IF;
  IF EXISTS (SELECT 1 FROM public.listings s WHERE s.location_id = p_id) THEN
    PERFORM public.door_refuse('retireInstead', 'hasListings');
  END IF;
  IF EXISTS (SELECT 1 FROM public.listing_locations v WHERE v.location_id = p_id) THEN
    PERFORM public.door_refuse('retireInstead', 'hasCoverage');
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.default_post_location_id = p_id) THEN
    PERFORM public.door_refuse('retireInstead', 'hasProfileDefaults');
  END IF;

  DELETE FROM public.entity_translations
   WHERE entity_type = 'location' AND entity_id = p_id;
  DELETE FROM public.locations WHERE id = p_id;

  PERFORM public.log_audit('location.delete', 'location', p_id::text,
    jsonb_build_object('old', to_jsonb(v_old)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_delete_location', 'staff_config', SQLERRM);
END $$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_location(uuid,text)'::regprocedure) IS DISTINCT FROM '89cd39e45496223a5fb6cc99add05ca7' THEN
    RAISE EXCEPTION 'post-check: admin_delete_location did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_delete_location(uuid, text) IS
  'F1-4b on the door shell (DEC-333): deletes an unused place behind door_context(staff, locations:delete, staff_config, the place''s country, match); refuses locationMissing / slugMismatch / retireInstead:<what holds it>; audits location.delete; answers {ok:true}.';

-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_delete_attribute(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_attribute(uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_delete_attribute(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_merge_attributes(uuid, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_merge_attributes(uuid, uuid[]) TO authenticated;
GRANT ALL ON FUNCTION public.admin_merge_attributes(uuid, uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.admin_attribute_option_coverage() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_attribute_option_coverage() TO authenticated;
GRANT ALL ON FUNCTION public.admin_attribute_option_coverage() TO service_role;
REVOKE ALL ON FUNCTION public.admin_list_attributes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_attributes() TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_attributes() TO service_role;
REVOKE ALL ON FUNCTION public.admin_preview_attribute_import(jsonb, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_preview_attribute_import(jsonb, jsonb, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_preview_attribute_import(jsonb, jsonb, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_list_attribute_categories() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_attribute_categories() TO authenticated;
REVOKE ALL ON FUNCTION public.admin_attribute_holders(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_attribute_holders(uuid, uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_attribute_holders(uuid, uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_export_attributes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_export_attributes() TO authenticated;
GRANT ALL ON FUNCTION public.admin_export_attributes() TO service_role;
REVOKE ALL ON FUNCTION public.admin_export_attributes(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_export_attributes(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_export_attributes(text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_delete_category(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_category(uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_delete_category(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_delete_location(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_location(uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_delete_location(uuid, text) TO service_role;

INSERT INTO public.migration_marks (version) VALUES ('20261201160300') ON CONFLICT DO NOTHING;
