-- Cursor bundle C10, Part C (PC1b) file G of 7 — the import audit asks the attributes family's own permission (DEC-538 C4; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-3.md). The attributes import family's permission is attributes:import
-- (src/server/imports/registry.ts); import_gate_audit(uuid, text, text, uuid, jsonb), which the server calls after a commit,
-- an undo or a refusal, checked the same family against categories:import, so a role holding attributes:import alone would
-- pass the route and be refused its audit row. The body is the live one (20261028231519_fd0c7d09-e0a4-40eb-b323-2a46a323708f.sql) except the
-- attributes row of its family map. A hand-written file, not a package fragment (named under Departures in the stop report).
-- Chained after the mark 20261201160500; its own mark is 20261201160600. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201160500') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file G: the mark 20261201160500 (the previous file) must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.import_gate_audit(uuid,text,text,uuid,jsonb)'::regprocedure) IS DISTINCT FROM '6fad2fc0f19d7fdd600ebdffcdb3fafb' THEN
    RAISE EXCEPTION 'pre-check: import_gate_audit is not the body this file redeclares';
  END IF;
END $pre$;

-- import_gate_audit(uuid,text,text,uuid,jsonb): the attributes family's row names attributes:import instead of categories:import; live body md5 6fad2fc0f19d7fdd600ebdffcdb3fafb -> 626c5135e25de872d71c22388bdaa322
CREATE OR REPLACE FUNCTION public.import_gate_audit(p_actor uuid, p_family text, p_event text, p_batch uuid, p_counts jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := p_actor;
  v_resource text;
  v_verb text;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'permission denied: not signed in' USING ERRCODE = '42501';
  END IF;
  IF coalesce(p_family, '') = '' OR p_event NOT IN ('preview', 'commit', 'undo', 'refused') THEN
    RAISE EXCEPTION 'import: unknown gate event' USING ERRCODE = '22023';
  END IF;
  SELECT f.resource, f.verb INTO v_resource, v_verb
    FROM (VALUES ('attributes', 'attributes', 'import'),
                 ('categories', 'categories', 'import'),
                 ('locations', 'locations', 'import'),
                 ('translations', 'translations', 'update')) AS f(family, resource, verb)
   WHERE f.family = p_family;
  IF v_resource IS NULL OR NOT public.has_permission(v_actor, v_resource, v_verb) THEN
    RAISE EXCEPTION 'permission denied: import %', p_family USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.audit_log(actor_id, action, entity_type, entity_id, meta)
  VALUES (
    v_actor,
    'import.' || p_event,
    'import:' || p_family,
    p_batch,
    public.import_sanitize(coalesce(p_counts, '{}'::jsonb))
  );
END;
$function$;

DO $post$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.import_gate_audit(uuid,text,text,uuid,jsonb)'::regprocedure) IS DISTINCT FROM '626c5135e25de872d71c22388bdaa322' THEN
    RAISE EXCEPTION 'post-check: import_gate_audit did not land as written';
  END IF;
END $post$;

-- CLOSERS: the grants restated as they stand live (service_role only; nothing widens)
REVOKE ALL ON FUNCTION public.import_gate_audit(uuid, text, text, uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.import_gate_audit(uuid, text, text, uuid, jsonb) TO service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, rolled back by the sentinel)
--   (a) a holder of attributes:import alone is audited for the attributes family, and the row is written for that actor;
--   (b) a holder of categories:import alone is refused for the attributes family (42501) and writes nothing;
--   (c) the categories family still asks categories:import: a holder of attributes:import alone is refused for it.
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text := 'c10g-' || left(v_hex, 12);
  v_lang  text := public.language_code('base');
  v_case  record;
  v_u     uuid;
  v_role  uuid;
  v_batch uuid;
  v_msg   text;
  v_state text;
  v_rows  integer;
  v_n     integer := 0;
BEGIN
  FOR v_case IN SELECT * FROM (VALUES
    (1, 'attributes:import', 'attributes', 'pass'),
    (2, 'categories:import', 'attributes', 'refused'),
    (3, 'attributes:import', 'categories', 'refused'),
    (4, 'categories:import', 'categories', 'pass')
  ) AS t(n, slug, family, expect)
  LOOP
    BEGIN
      v_u := gen_random_uuid();
      v_batch := gen_random_uuid();
      INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
      VALUES (v_u, v_tag || '-' || v_case.n::text || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
      INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
      SELECT v_u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v
       WHERE v.status = 'published' AND v.effective_at <= now();
      INSERT INTO public.roles (name, description) VALUES (v_tag || '-' || v_case.n::text, v_tag) RETURNING id INTO v_role;
      INSERT INTO public.role_permissions (role_id, permission_id)
      SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
       WHERE r.name || ':' || p.action = v_case.slug;
      IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part C file G proof: the row % is not there to grant', v_case.slug;
      END IF;
      INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u, v_role, 'global');
      v_msg := NULL; v_state := NULL;
      BEGIN
        PERFORM public.import_gate_audit(v_u, v_case.family, 'preview', v_batch, '{}'::jsonb);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
      END;
      SELECT count(*)::int INTO v_rows FROM public.audit_log
       WHERE actor_id = v_u AND action = 'import.preview' AND entity_type = 'import:' || v_case.family;
      IF v_case.expect = 'pass' AND (v_msg IS NOT NULL OR v_rows <> 1) THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part C file G proof: the % family refused a holder of only % (% % rows %)', v_case.family, v_case.slug, v_state, v_msg, v_rows;
      END IF;
      IF v_case.expect = 'refused' AND (v_state IS DISTINCT FROM '42501' OR v_rows <> 0) THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part C file G proof: the % family did not refuse a holder of only % (% % rows %)', v_case.family, v_case.slug, v_state, v_msg, v_rows;
      END IF;
      v_n := v_n + 1;
      RAISE EXCEPTION 'c10g-case-ok';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg <> 'c10g-case-ok' THEN RAISE; END IF;
    END;
  END LOOP;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file G proof: % of 4 cases ran', v_n;
  END IF;
  RAISE NOTICE 'cursor-bundle-c10 part C file G proof: 4 import audit cases answered as the move says';
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261201160600') ON CONFLICT DO NOTHING;
