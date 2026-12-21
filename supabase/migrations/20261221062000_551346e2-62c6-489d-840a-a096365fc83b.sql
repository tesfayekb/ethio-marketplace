-- Cursor stage 5, lane C-2, file 6 of 6 — THE STAFF SEARCHES (brief docs/governance/briefs/cursor-s5-c2.md, contract 7; INC-1447).
--   Five staff lists are redeclared whole as CREATE OR REPLACE (same arguments, results, flags; each REVOKE and GRANT restated). Each new body is byte for
--   byte the live one (md5s read in the pre-check) but for its search lines: each `ILIKE '%' || p_search || '%'` is now `ILIKE public.like_contains(p_search)`
--   (file 1), so a typed % or _ or backslash is text and not a pattern. The post-check proves each (the new body with the lines put back has the old md5):
--     admin_list_audit(text, text, text, timestamp with time zone, timestamp with time zone, integer, integer): md5 b56f0f1475fa5e57f37b58f8462a5409 -> e4e9d6d434d9bfb672b3c36592e5551c, 3 search line(s)
--     admin_list_entity_translations(text, text, text, integer, integer, jsonb, text): md5 f12ca7fdf743f78f717156cb2dd55724 -> c4e973baf253a76e463d7619ebc3e69f, 2 search line(s)
--     admin_list_locations(text[], text, text, boolean): md5 72ba9a070eabdc79d8a34a25b257d973 -> accff589dc91194a800b659c305bd868, 3 search line(s)
--     admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text): md5 57ce2db73f5d3110f006b347dc06be30 -> 15aa30624d82d60598aba973b925f7c1, 3 search line(s)
--     admin_list_users(text, text, text, integer, integer): md5 03329d6df73a8b6eaebecf914a50b4d6 -> 3b4026084e08db4c89ba08f7d0252932, 3 search line(s)
--   admin_list_translation_revisions has no search and is not touched; catalog_find is lane C5B's.
-- Chained after file 5 (the mark 20261221080400); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13.
-- e2e-areas: admin-locations, admin-users, admin-audit, admin-translations

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221080400') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: the mark 20261221080400 must be applied first';
  END IF;
  IF to_regprocedure('public.like_contains(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: like_contains is not there';
  END IF;
  IF to_regprocedure('public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)') IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 6: public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer) is not there'; END IF;
  IF to_regprocedure('public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)') IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 6: public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text) is not there'; END IF;
  IF to_regprocedure('public.admin_list_locations(text[],text,text,boolean)') IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 6: public.admin_list_locations(text[],text,text,boolean) is not there'; END IF;
  IF to_regprocedure('public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)') IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 6: public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text) is not there'; END IF;
  IF to_regprocedure('public.admin_list_users(text,text,text,integer,integer)') IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 6: public.admin_list_users(text,text,text,integer,integer) is not there'; END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure)
     IS DISTINCT FROM 'b56f0f1475fa5e57f37b58f8462a5409' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: the live body of public.admin_list_audit is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure)
     IS DISTINCT FROM 'f12ca7fdf743f78f717156cb2dd55724' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: the live body of public.admin_list_entity_translations is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure)
     IS DISTINCT FROM '72ba9a070eabdc79d8a34a25b257d973' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: the live body of public.admin_list_locations is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure)
     IS DISTINCT FROM '57ce2db73f5d3110f006b347dc06be30' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: the live body of public.admin_list_translations is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure)
     IS DISTINCT FROM '03329d6df73a8b6eaebecf914a50b4d6' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6: the live body of public.admin_list_users is not the one this file redeclares';
  END IF;
  PERFORM set_config('s5c2f6.acl_0', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure), false);
  PERFORM set_config('s5c2f6.acl_1', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure), false);
  PERFORM set_config('s5c2f6.acl_2', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure), false);
  PERFORM set_config('s5c2f6.acl_3', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure), false);
  PERFORM set_config('s5c2f6.acl_4', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure), false);
  PERFORM set_config('s5c2f6.flags', (SELECT string_agg(format('%s|%s|%s|%s|%s', p.oid::regprocedure::text, p.prosecdef, p.provolatile, p.proconfig::text, p.pronargdefaults), ',' ORDER BY p.oid::regprocedure::text)
                                       FROM pg_proc p WHERE p.oid IN ('public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure, 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure, 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure, 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure, 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure)), false);
END $pre$;

CREATE OR REPLACE FUNCTION public.admin_list_audit(
  p_search text DEFAULT NULL::text,
  p_action text DEFAULT NULL::text,
  p_entity_type text DEFAULT NULL::text,
  p_from timestamp with time zone DEFAULT NULL::timestamp with time zone,
  p_to timestamp with time zone DEFAULT NULL::timestamp with time zone,
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid,
  actor_id uuid,
  actor_name text,
  action text,
  entity_type text,
  entity_id text,
  meta jsonb,
  created_at timestamp with time zone,
  total_count bigint
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
#variable_conflict use_column
DECLARE
  v_actor_ids uuid[] := ARRAY[]::uuid[];
  v_has_search boolean := p_search IS NOT NULL AND p_search <> '';
  v_total bigint;
BEGIN
  -- (a) gate first: door_context's staff-reader order
  PERFORM public.door_context('staff-reader', 'audit_logs', 'view', NULL, NULL, 'global');

  -- (b) pre-resolve name search against profiles, off the audit page path
  IF v_has_search THEN
    v_actor_ids := ARRAY(
      SELECT pr.user_id FROM public.profiles pr
      WHERE pr.display_name ILIKE public.like_contains(p_search)
    );
  END IF;

  -- (d) capped count: exact to 10,000; 10,001 means "10,000+"
  SELECT count(*) INTO v_total FROM (
    SELECT 1
    FROM public.audit_log a2
    WHERE (p_action IS NULL OR p_action = '' OR p_action = 'all' OR a2.action = p_action)
      AND (p_entity_type IS NULL OR p_entity_type = '' OR p_entity_type = 'all'
           OR a2.entity_type = p_entity_type)
      AND (p_from IS NULL OR a2.created_at >= p_from)
      AND (p_to IS NULL OR a2.created_at <= p_to)
      AND (NOT v_has_search
           OR a2.entity_id ILIKE public.like_contains(p_search)
           OR a2.actor_id = ANY(v_actor_ids))
    LIMIT 10001
  ) c;

  -- (c) page from audit_log alone, then join profiles over the page only
  RETURN QUERY
  WITH page AS (
    SELECT a.id, a.actor_id, a.action, a.entity_type, a.entity_id, a.meta, a.created_at
    FROM public.audit_log a
    WHERE (p_action IS NULL OR p_action = '' OR p_action = 'all' OR a.action = p_action)
      AND (p_entity_type IS NULL OR p_entity_type = '' OR p_entity_type = 'all'
           OR a.entity_type = p_entity_type)
      AND (p_from IS NULL OR a.created_at >= p_from)
      AND (p_to IS NULL OR a.created_at <= p_to)
      AND (NOT v_has_search
           OR a.entity_id ILIKE public.like_contains(p_search)
           OR a.actor_id = ANY(v_actor_ids))
    ORDER BY a.created_at DESC
    LIMIT GREATEST(COALESCE(p_limit, 50), 1)
    OFFSET GREATEST(COALESCE(p_offset, 0), 0)
  )
  SELECT p.id, p.actor_id, pr.display_name AS actor_name, p.action, p.entity_type,
         p.entity_id, p.meta, p.created_at, v_total AS total_count
  FROM page p
  LEFT JOIN public.profiles pr ON pr.user_id = p.actor_id
  ORDER BY p.created_at DESC;
END $function$;

REVOKE ALL ON FUNCTION public.admin_list_audit(text, text, text, timestamp with time zone, timestamp with time zone, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_audit(text, text, text, timestamp with time zone, timestamp with time zone, integer, integer) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_audit(text, text, text, timestamp with time zone, timestamp with time zone, integer, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_list_entity_translations(p_lang text, p_status text DEFAULT NULL::text, p_search text DEFAULT NULL::text, p_limit integer DEFAULT 50, p_offset integer DEFAULT 0, p_after jsonb DEFAULT NULL::jsonb, p_mark text DEFAULT NULL::text)
 RETURNS TABLE(entity_type text, entity_id uuid, field text, label text, identifier text, source_value text, value text, status text, machine boolean, flagged boolean, flag_note text, updated_by uuid, updated_at timestamp with time zone, approved_by uuid, approved_at timestamp with time zone, approved_kind text, ai_note jsonb, total_count bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_etype  text;
  v_elabel text;
  v_eid    uuid;
  v_efield text;
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');

  -- the mark's filter: null, empty and all filter nothing; ai and person keep the rows whose approved_kind is that word
  IF p_mark IS NOT NULL AND p_mark NOT IN ('', 'all', 'ai', 'person') THEN
    PERFORM public.door_refuse('badValue', 'mark');
  END IF;

  IF p_after IS NOT NULL THEN
    IF jsonb_typeof(p_after) IS DISTINCT FROM 'object' THEN
      PERFORM public.door_refuse('badValue', 'after');
    END IF;
    IF (SELECT count(*) FROM jsonb_object_keys(p_after)) <> 4
       OR NOT (p_after ?& ARRAY['etype', 'elabel', 'eid', 'efield'])
       OR jsonb_typeof(p_after->'etype') IS DISTINCT FROM 'string'
       OR jsonb_typeof(p_after->'eid') IS DISTINCT FROM 'string'
       OR jsonb_typeof(p_after->'efield') IS DISTINCT FROM 'string'
       OR jsonb_typeof(p_after->'elabel') NOT IN ('string', 'null') THEN
      PERFORM public.door_refuse('badValue', 'after');
    END IF;
    BEGIN
      v_eid := (p_after->>'eid')::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      PERFORM public.door_refuse('badValue', 'after');
    END;
    v_etype := p_after->>'etype';
    v_elabel := COALESCE(p_after->>'elabel', '');
    v_efield := p_after->>'efield';
  END IF;

  RETURN QUERY
  WITH universe AS (
    SELECT 'category'::text AS etype, c.id AS eid, 'name'::text AS efield,
           c.name_en AS elabel, c.slug::text AS eident
      FROM public.categories c WHERE c.is_active
    UNION ALL
    -- A location has no operator-facing machine identity in this console.
    SELECT 'location'::text, l.id, 'name'::text, l.name_en, NULL::text
      FROM public.locations l WHERE l.is_active
    UNION ALL
    SELECT 'attribute'::text, a.id, 'label'::text, a.name_en, a.attr_key::text
      FROM public.attributes a
    UNION ALL
    SELECT 'attribute'::text, a.id, 'option:' || (o->>'value'),
           o->>'label_en', a.attr_key || ' · ' || (o->>'value')
      FROM public.attributes a, jsonb_array_elements(coalesce(a.options, '[]'::jsonb)) o
     WHERE coalesce((o->>'active')::boolean, true)
       AND length(btrim(coalesce(o->>'label_en', ''))) > 0
       AND p_lang IS DISTINCT FROM public.language_code('pair')
  ),
  joined AS (
    SELECT u.etype, u.eid, u.efield, u.elabel, u.eident,
           t.value, COALESCE(t.status, 'untranslated') AS status,
           COALESCE(t.machine, false) AS machine,
           COALESCE(t.flagged, false) AS flagged,
           t.flag_note, t.updated_by, t.updated_at, t.approved_by, t.approved_at,
           t.approved_kind, t.ai_note
      FROM universe u
      LEFT JOIN public.entity_translations t
        ON t.entity_type = u.etype AND t.entity_id = u.eid
       AND t.field = u.efield AND t.lang_code = p_lang
  ),
  filtered AS (
    SELECT * FROM joined j
     WHERE (p_status IS NULL OR p_status = '' OR p_status = 'all' OR j.status = p_status)
       AND (p_search IS NULL OR p_search = ''
            OR j.elabel ILIKE public.like_contains(p_search)
            OR COALESCE(j.value, '') ILIKE public.like_contains(p_search))
       AND (p_mark IS NULL OR p_mark = '' OR p_mark = 'all' OR j.approved_kind = p_mark)
       AND (p_after IS NULL
            OR (j.etype, COALESCE(j.elabel, ''), j.eid, j.efield) > (v_etype, v_elabel, v_eid, v_efield))
  )
  SELECT f.etype, f.eid, f.efield, f.elabel, f.eident, f.elabel, f.value, f.status,
         f.machine, f.flagged, f.flag_note, f.updated_by, f.updated_at,
         f.approved_by, f.approved_at, f.approved_kind, f.ai_note, COUNT(*) OVER () AS total_count
    FROM filtered f
   ORDER BY f.etype, COALESCE(f.elabel, ''), f.eid, f.efield
   LIMIT GREATEST(COALESCE(p_limit, 50), 1)
  OFFSET GREATEST(COALESCE(p_offset, 0), 0);
END $function$;

REVOKE ALL ON FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_entity_translations(text, text, text, integer, integer, jsonb, text) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_list_locations(
  p_country_code text[] DEFAULT NULL,
  p_search text DEFAULT NULL,
  p_level text DEFAULT NULL,
  p_active boolean DEFAULT NULL)
RETURNS TABLE (
  id uuid, parent_id uuid, level text, country_code char(2),
  region_id uuid, city_id uuid, slug text, name_en text,
  iso_3166_2 text, aliases text[], display_order integer,
  center_lat double precision, center_lng double precision,
  is_active boolean, source text, path text,
  child_count integer, listing_count integer,
  coverage_count integer, profile_default_count integer)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx public.door_ctx;
  v_countries character(2)[];
BEGIN
  v_ctx := public.door_context('staff-reader', 'locations', 'view', NULL, NULL, 'filter');
  -- cursor-bundle-2 (DEC-420, DEC-423): a country list read by the list rule; NULL or empty is no filter.
  v_countries := public.door_filter_countries(p_country_code, 'country');

  RETURN QUERY
  SELECT l.id, l.parent_id, l.level, l.country_code,
         l.region_id, l.city_id, l.slug, l.name_en,
         l.iso_3166_2, l.aliases, l.display_order,
         l.center_lat, l.center_lng, l.is_active, l.source,
         array_to_string(
           ARRAY(SELECT a.name_en FROM (
                   SELECT c.name_en, 0 AS ord FROM public.locations c
                    WHERE c.level = 'country' AND c.country_code = l.country_code
                      AND c.id <> l.id
                   UNION ALL
                   SELECT r.name_en, 1 FROM public.locations r WHERE r.id = l.region_id
                   UNION ALL
                   SELECT ci.name_en, 2 FROM public.locations ci WHERE ci.id = l.city_id
                   UNION ALL
                   SELECT l.name_en, 3
                 ) a ORDER BY a.ord), ' › ') AS path,
         (SELECT count(*)::integer FROM public.locations k WHERE k.parent_id = l.id),
         (SELECT count(*)::integer FROM public.listings s WHERE s.location_id = l.id),
         (SELECT count(*)::integer FROM public.listing_locations v WHERE v.location_id = l.id),
         (SELECT count(*)::integer FROM public.profiles pr WHERE pr.default_post_location_id = l.id)
    FROM public.locations l
   WHERE (v_countries IS NULL OR l.country_code = ANY (v_countries))
     AND (v_ctx.countries IS NULL OR l.country_code = ANY (v_ctx.countries))
     AND (p_level IS NULL OR l.level = p_level)
     AND (p_active IS NULL OR l.is_active = p_active)
     AND (
       p_search IS NULL OR p_search = ''
       OR l.name_en ILIKE public.like_contains(p_search)
       OR l.slug ILIKE public.like_contains(p_search)
       OR EXISTS (SELECT 1 FROM unnest(l.aliases) al WHERE al ILIKE public.like_contains(p_search))
     )
   ORDER BY l.country_code,
            CASE l.level WHEN 'country' THEN 0 WHEN 'region' THEN 1
                         WHEN 'city' THEN 2 ELSE 3 END,
            l.display_order, l.name_en;
END $function$;

REVOKE ALL ON FUNCTION public.admin_list_locations(text[], text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_locations(text[], text, text, boolean) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_locations(text[], text, text, boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_list_translations(
  p_lang text,
  p_status text DEFAULT NULL::text,
  p_flagged boolean DEFAULT NULL::boolean,
  p_search text DEFAULT NULL::text,
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0,
  p_orphaned boolean DEFAULT NULL::boolean,
  p_after text DEFAULT NULL::text,
  p_mark text DEFAULT NULL::text)
RETURNS TABLE(key text, lang_code text, value text, source_value text, status text,
              machine boolean, flagged boolean, flag_note text, updated_by uuid,
              updated_at timestamp with time zone, approved_by uuid,
              approved_at timestamp with time zone, orphaned boolean,
              context text, approved_kind text, ai_note jsonb, total_count bigint)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
#variable_conflict use_column
BEGIN
  PERFORM public.door_context('staff-reader', 'translations', 'view', NULL, NULL, 'global');

  -- the mark's filter: null, empty and all filter nothing; ai and person keep the rows whose approved_kind is that word
  IF p_mark IS NOT NULL AND p_mark NOT IN ('', 'all', 'ai', 'person') THEN
    PERFORM public.door_refuse('badValue', 'mark');
  END IF;

  RETURN QUERY
  WITH base AS (SELECT l.code FROM public.languages l WHERE l.is_base LIMIT 1),
  filtered AS (
    SELECT t.key, t.lang_code, t.value, src.value AS source_value, t.status,
           t.machine, t.flagged, t.flag_note, t.updated_by, t.updated_at,
           t.approved_by, t.approved_at, t.orphaned, src.context AS context,
           t.approved_kind, t.ai_note
      FROM public.ui_translations t
      LEFT JOIN public.ui_translations src
        ON src.key = t.key AND src.lang_code = (SELECT code FROM base)
     WHERE t.lang_code = p_lang
       AND (p_after IS NULL OR t.key > p_after)
       AND (p_orphaned IS NULL OR t.orphaned = p_orphaned)
       AND (p_status IS NULL OR p_status = '' OR p_status = 'all' OR t.status = p_status)
       AND (p_flagged IS NULL OR t.flagged = p_flagged)
       AND (p_mark IS NULL OR p_mark = '' OR p_mark = 'all' OR t.approved_kind = p_mark)
       AND (p_search IS NULL OR p_search = ''
            OR t.key ILIKE public.like_contains(p_search)
            OR COALESCE(t.value, '') ILIKE public.like_contains(p_search)
            OR COALESCE(src.value, '') ILIKE public.like_contains(p_search))
  )
  SELECT f.key, f.lang_code, f.value, f.source_value, f.status, f.machine,
         f.flagged, f.flag_note, f.updated_by, f.updated_at, f.approved_by,
         f.approved_at, f.orphaned, f.context, f.approved_kind, f.ai_note, COUNT(*) OVER () AS total_count
    FROM filtered f
   ORDER BY f.key
   LIMIT GREATEST(COALESCE(p_limit, 50), 1)
  OFFSET GREATEST(COALESCE(p_offset, 0), 0);
END $function$;

REVOKE ALL ON FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_list_translations(text, text, boolean, text, integer, integer, boolean, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_role text DEFAULT NULL,
  p_limit integer DEFAULT 25,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  user_id uuid, display_name text, email text, home_country_code character(2),
  account_status text, created_at timestamptz, roles text[], total_count bigint
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
#variable_conflict use_column
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff-reader', 'profiles', 'view', NULL, NULL, 'filter');

  RETURN QUERY
  WITH base AS (
    SELECT p.user_id AS uid, p.display_name AS dname, u.email::text AS mail,
           p.home_country_code AS country, p.account_status AS status,
           p.created_at AS joined, p.seller_alias AS alias,
           COALESCE(ARRAY(
             SELECT r.name FROM public.user_roles ur
             JOIN public.roles r ON r.id = ur.role_id
             WHERE ur.user_id = p.user_id
             ORDER BY r.priority DESC
           ), ARRAY[]::text[]) AS role_names
    FROM public.profiles p
    JOIN auth.users u ON u.id = p.user_id
  ), filtered AS (
    SELECT * FROM base b
    WHERE (p_status IS NULL OR p_status = 'all' OR b.status = p_status)
      AND (p_role IS NULL OR p_role = 'all' OR p_role = ANY (b.role_names))
      AND (
        p_search IS NULL OR p_search = ''
        OR b.dname ILIKE public.like_contains(p_search)
        OR b.mail ILIKE public.like_contains(p_search)
        OR COALESCE(b.alias, '') ILIKE public.like_contains(p_search)
      )
      AND (v_ctx.countries IS NULL OR b.country = ANY (v_ctx.countries))
  )
  SELECT f.uid, f.dname, f.mail, f.country, f.status, f.joined, f.role_names,
         COUNT(*) OVER () AS total_count
  FROM filtered f
  ORDER BY f.joined DESC
  LIMIT GREATEST(COALESCE(p_limit, 25), 1)
  OFFSET GREATEST(COALESCE(p_offset, 0), 0);
END $function$;

REVOKE ALL ON FUNCTION public.admin_list_users(text, text, text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users(text, text, text, integer, integer) TO authenticated;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'e4e9d6d434d9bfb672b3c36592e5551c' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the live body of public.admin_list_audit is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'ILIKE public.like_contains(p_search)', ''))) <> length('ILIKE public.like_contains(p_search)') * 3 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: change 1 of public.admin_list_audit is not present 3 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'ILIKE public.like_contains(p_search)', 'ILIKE ''%'' || p_search || ''%''');
  IF md5(v_src) IS DISTINCT FROM 'b56f0f1475fa5e57f37b58f8462a5409' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the body of public.admin_list_audit differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'c4e973baf253a76e463d7619ebc3e69f' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the live body of public.admin_list_entity_translations is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'ILIKE public.like_contains(p_search)', ''))) <> length('ILIKE public.like_contains(p_search)') * 2 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: change 1 of public.admin_list_entity_translations is not present 2 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'ILIKE public.like_contains(p_search)', 'ILIKE ''%'' || p_search || ''%''');
  IF md5(v_src) IS DISTINCT FROM 'f12ca7fdf743f78f717156cb2dd55724' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the body of public.admin_list_entity_translations differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'accff589dc91194a800b659c305bd868' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the live body of public.admin_list_locations is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'ILIKE public.like_contains(p_search)', ''))) <> length('ILIKE public.like_contains(p_search)') * 3 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: change 1 of public.admin_list_locations is not present 3 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'ILIKE public.like_contains(p_search)', 'ILIKE ''%'' || p_search || ''%''');
  IF md5(v_src) IS DISTINCT FROM '72ba9a070eabdc79d8a34a25b257d973' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the body of public.admin_list_locations differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '15aa30624d82d60598aba973b925f7c1' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the live body of public.admin_list_translations is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'ILIKE public.like_contains(p_search)', ''))) <> length('ILIKE public.like_contains(p_search)') * 3 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: change 1 of public.admin_list_translations is not present 3 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'ILIKE public.like_contains(p_search)', 'ILIKE ''%'' || p_search || ''%''');
  IF md5(v_src) IS DISTINCT FROM '57ce2db73f5d3110f006b347dc06be30' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the body of public.admin_list_translations differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '3b4026084e08db4c89ba08f7d0252932' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the live body of public.admin_list_users is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'ILIKE public.like_contains(p_search)', ''))) <> length('ILIKE public.like_contains(p_search)') * 3 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: change 1 of public.admin_list_users is not present 3 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'ILIKE public.like_contains(p_search)', 'ILIKE ''%'' || p_search || ''%''');
  IF md5(v_src) IS DISTINCT FROM '03329d6df73a8b6eaebecf914a50b4d6' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 post: the body of public.admin_list_users differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: each list's grant state, security, volatility, setting and defaults are the ones it had when the file began.
--   (b) LKE-1: a search for "<scratch> 50%" finds the scratch place holding that text and not the one holding "<scratch> 500", in the locations list and
--       in the entity-translations list. LKE-2: a search for "<scratch> a_b" finds "a_b" and not "axb" in the locations, users (by e-mail), audit,
--       translations and entity-translations lists. LKE-3: a plain word still finds every row that holds it.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_base    text := public.language_code('base');
  v_staff   uuid := gen_random_uuid();
  v_u1      uuid := gen_random_uuid();
  v_u2      uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_role    uuid;
  v_n       integer;
  v_msg     text;
BEGIN
  -- (a)
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f6.acl_0') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the grant state of admin_list_audit is not the one it had when the file began (it was %)', current_setting('s5c2f6.acl_0');
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f6.acl_1') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the grant state of admin_list_entity_translations is not the one it had when the file began (it was %)', current_setting('s5c2f6.acl_1');
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f6.acl_2') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the grant state of admin_list_locations is not the one it had when the file began (it was %)', current_setting('s5c2f6.acl_2');
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f6.acl_3') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the grant state of admin_list_translations is not the one it had when the file began (it was %)', current_setting('s5c2f6.acl_3');
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f6.acl_4') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the grant state of admin_list_users is not the one it had when the file began (it was %)', current_setting('s5c2f6.acl_4');
  END IF;
  IF (SELECT string_agg(format('%s|%s|%s|%s|%s', p.oid::regprocedure::text, p.prosecdef, p.provolatile, p.proconfig::text, p.pronargdefaults), ',' ORDER BY p.oid::regprocedure::text)
        FROM pg_proc p WHERE p.oid IN ('public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure, 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure, 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure, 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure, 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure)) IS DISTINCT FROM current_setting('s5c2f6.flags') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (a): a list''s security, volatility, setting or defaults differ from the ones it had when the file began';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) a WHERE p.oid IN ('public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure, 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure, 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure, 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure, 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure) AND a.grantee = 0)
     OR (SELECT count(*) FROM pg_proc p WHERE p.oid IN ('public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure, 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure, 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure, 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure, 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure) AND has_function_privilege('anon', p.oid, 'EXECUTE')) <> 0
     OR (SELECT count(*) FROM pg_proc p WHERE p.oid IN ('public.admin_list_audit(text,text,text,timestamp with time zone,timestamp with time zone,integer,integer)'::regprocedure, 'public.admin_list_entity_translations(text,text,text,integer,integer,jsonb,text)'::regprocedure, 'public.admin_list_locations(text[],text,text,boolean)'::regprocedure, 'public.admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text)'::regprocedure, 'public.admin_list_users(text,text,text,integer,integer)'::regprocedure) AND has_function_privilege('authenticated', p.oid, 'EXECUTE')) <> 5 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (a): a list is open to PUBLIC or anon, or closed to authenticated';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5c2f6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    -- four scratch places: the text of each pair differs only where a pattern's % and _ would match
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' 50%', v_tag || '-c1', true, v_region, 9.03, 38.74),
           ('city', v_code, v_tag || ' 500', v_tag || '-c2', true, v_region, 9.04, 38.75),
           ('city', v_code, v_tag || ' a_b', v_tag || '-c3', true, v_region, 9.05, 38.76),
           ('city', v_code, v_tag || ' axb', v_tag || '-c4', true, v_region, 9.06, 38.77);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_staff, v_tag || '-staff@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u1, v_tag || '-a_b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_u2, v_tag || '-axb@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.audit_log (action, entity_type, entity_id, meta)
    VALUES ('e2e-mig.s5c2f6', 'e2e', v_tag || '-a_b', '{}'::jsonb), ('e2e-mig.s5c2f6', 'e2e', v_tag || '-axb', '{}'::jsonb);
    INSERT INTO public.ui_translations (key, lang_code, value, status, machine)
    VALUES (v_tag || '.a_b', v_base, 'scratch a', 'approved', false), (v_tag || '.axb', v_base, 'scratch b', 'approved', false);
    -- the staff reader: the four view permissions the five lists ask for, a verified factor and a session that used it just now
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-rd', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id
      FROM (VALUES ('audit_logs', 'view'), ('translations', 'view'), ('locations', 'view'), ('profiles', 'view')) AS t(res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 4 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: a permission of the scratch reader role is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-rd', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    -- (b) LKE-1: 50% is text: it finds the place holding it and not the place holding 500
    SELECT count(*) INTO v_n FROM public.admin_list_locations(NULL::text[], v_tag || ' 50%', NULL::text, NULL::boolean) r WHERE r.name_en LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_locations(NULL::text[], v_tag || ' 50%', NULL::text, NULL::boolean) r WHERE r.name_en = v_tag || ' 50%') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-1: the locations list for a search "50%%" answered % scratch place(s), or not the one holding it', v_n;
    END IF;
    SELECT count(*) INTO v_n FROM public.admin_list_entity_translations(v_base, NULL, v_tag || ' 50%') r WHERE r.label LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_entity_translations(v_base, NULL, v_tag || ' 50%') r WHERE r.label = v_tag || ' 50%') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-1: the entity-translations list for a search "50%%" answered % scratch row(s), or not the one holding it', v_n;
    END IF;
    -- LKE-2: a_b is text: it finds a_b and not axb, in each of the five lists
    SELECT count(*) INTO v_n FROM public.admin_list_locations(NULL::text[], v_tag || ' a_b', NULL::text, NULL::boolean) r WHERE r.name_en LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_locations(NULL::text[], v_tag || ' a_b', NULL::text, NULL::boolean) r WHERE r.name_en = v_tag || ' a_b') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-2: the locations list for a search "a_b" answered % scratch place(s), or not the one holding it', v_n;
    END IF;
    SELECT count(*) INTO v_n FROM public.admin_list_users(v_tag || '-a_b') r WHERE r.email LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_users(v_tag || '-a_b') r WHERE r.user_id = v_u1) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-2: the users list for a search "a_b" answered % scratch person(s), or not the one holding it', v_n;
    END IF;
    SELECT count(*) INTO v_n FROM public.admin_list_audit(v_tag || '-a_b') r WHERE r.entity_id LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_audit(v_tag || '-a_b') r WHERE r.entity_id = v_tag || '-a_b') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-2: the audit list for a search "a_b" answered % scratch row(s), or not the one holding it', v_n;
    END IF;
    SELECT count(*) INTO v_n FROM public.admin_list_translations(v_base, NULL, NULL, v_tag || '.a_b') r WHERE r.key LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_translations(v_base, NULL, NULL, v_tag || '.a_b') r WHERE r.key = v_tag || '.a_b') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-2: the translations list for a search "a_b" answered % scratch row(s), or not the one holding it', v_n;
    END IF;
    SELECT count(*) INTO v_n FROM public.admin_list_entity_translations(v_base, NULL, v_tag || ' a_b') r WHERE r.label LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.admin_list_entity_translations(v_base, NULL, v_tag || ' a_b') r WHERE r.label = v_tag || ' a_b') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-2: the entity-translations list for a search "a_b" answered % scratch row(s), or not the one holding it', v_n;
    END IF;
    -- LKE-3: a plain word still finds every row that holds it
    SELECT count(*) INTO v_n FROM public.admin_list_locations(NULL::text[], v_tag, NULL::text, NULL::boolean) r WHERE r.name_en LIKE 'e2e-mig-s5c2f6-% %';
    IF v_n <> 5 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-3: the locations list for the plain word answered % of the five scratch places (four cities and their region)', v_n;
    END IF;
    SELECT count(*) INTO v_n FROM public.admin_list_users(v_tag) r WHERE r.email LIKE 'e2e-mig-s5c2f6-%';
    IF v_n <> 3 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 6 proof (b) LKE-3: the users list for the plain word answered % of the three scratch people', v_n;
    END IF;

    RAISE EXCEPTION 'cursor-s5-c2-file-6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-s5-c2-file-6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s5c2f6-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_staff, v_u1, v_u2) OR email LIKE 'e2e-mig-s5c2f6-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s5c2f6-%')
     OR EXISTS (SELECT 1 FROM public.ui_translations WHERE key LIKE 'e2e-mig-s5c2f6-%')
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'e2e-mig.s5c2f6') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 6 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221080500') ON CONFLICT DO NOTHING;
