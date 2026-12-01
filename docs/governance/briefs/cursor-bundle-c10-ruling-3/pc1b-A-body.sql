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
