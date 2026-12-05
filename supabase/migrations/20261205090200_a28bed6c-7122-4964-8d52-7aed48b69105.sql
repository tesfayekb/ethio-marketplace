-- e2e-areas: admin-translations
-- Stage 2, pull request T, part 2, file 3 of 3 — THE STANDING CHECK (ACT-037; DEC-575; brief docs/governance/briefs/cursor-stage2-t2.md,
-- Part B). security_lints is redeclared whole from its last declaration (20261201104800_bc5b236c-be5a-4c71-80de-4a477010b589.sql :209,
-- body md5 f0e94187c34303e7a846775f129a42ab) with ONE added lint and no other change: translation_ai_mark_writers (ERROR), the count of
-- functions of schema public, not an extension's, whose body names the column ai_approved_value and which are not
-- ui_translation_verdict, entity_translation_verdict or translation_ai_mark. Body md5 after: 4786ac7af0fdd20ebfc5c2f864b3f5c3.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261205100100') THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 3: the previous file''s mark (20261205100100, cursor-stage2-t2 file 2) must be applied first';
  END IF;
  IF to_regprocedure('public.security_lints()') IS NULL
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_catalog.pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure) <> 'f0e94187c34303e7a846775f129a42ab' THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 3: security_lints is not the body this file redeclares (md5 f0e94187c34303e7a846775f129a42ab)';
  END IF;
  IF to_regprocedure('public.translation_ai_mark()') IS NULL
     OR to_regprocedure('public.ui_translation_verdict(text,text,text,text[],text,jsonb,uuid)') IS NULL
     OR to_regprocedure('public.entity_translation_verdict(text,uuid,text,text,text,text[],text,jsonb,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t2 file 3: the three functions the lint allows must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. security_lints (whole from 20261201104800 :209, one lint added)
CREATE OR REPLACE FUNCTION public.security_lints()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_catalog'
AS $sl$
  SELECT jsonb_build_array(
    jsonb_build_object('name', 'rls_disabled_in_public', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity)),
    jsonb_build_object('name', 'security_definer_view', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = c.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_class'::regclass
        WHERE n.nspname = 'public' AND c.relkind = 'v' AND dep.objid IS NULL
          AND NOT (lower(COALESCE(c.reloptions::text, '{}'))::text[]
                   && ARRAY['security_invoker=1','security_invoker=true','security_invoker=yes','security_invoker=on']))),
    jsonb_build_object('name', 'function_executable_by_anon', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = p.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_proc'::regclass
        WHERE n.nspname = 'public' AND dep.objid IS NULL
          AND pg_catalog.has_function_privilege('anon', p.oid, 'EXECUTE'))),
    jsonb_build_object('name', 'function_search_path_mutable', 'level', 'WARN', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = p.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_proc'::regclass
        WHERE n.nspname = 'public' AND dep.objid IS NULL
          AND NOT EXISTS (SELECT 1 FROM unnest(COALESCE(p.proconfig, '{}')) cfg WHERE cfg LIKE 'search_path=%'))),
    jsonb_build_object('name', 'table_writable_by_client', 'level', 'WARN', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
          AND EXISTS (SELECT 1 FROM unnest(ARRAY['anon','authenticated']) r(role),
                                    unnest(ARRAY['INSERT','UPDATE','DELETE','TRUNCATE']) v(priv)
                       WHERE pg_catalog.has_table_privilege(r.role, c.oid, v.priv)
                          OR (v.priv IN ('INSERT','UPDATE')
                              AND pg_catalog.has_any_column_privilege(r.role, c.oid, v.priv))))),
    jsonb_build_object('name', 'impersonation_reach', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.roles ro
        WHERE ro.name <> 'super_admin'
          AND EXISTS (SELECT 1 FROM public.role_permissions rp
                        JOIN public.permissions p ON p.id = rp.permission_id
                        JOIN public.resources r ON r.id = p.resource_id
                       WHERE rp.role_id IN (SELECT public.get_role_hierarchy(ro.id))
                         AND r.name = 'impersonation' AND p.action = 'use'))),
    jsonb_build_object('name', 'permission_held_not_live', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.role_permissions rp
         JOIN public.permissions p ON p.id = rp.permission_id
        WHERE p.status <> 'live')),
    jsonb_build_object('name', 'custom_role_holds_reserved', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.role_permissions rp
         JOIN public.roles ro ON ro.id = rp.role_id
         JOIN public.permissions p ON p.id = rp.permission_id
        WHERE NOT ro.is_system AND NOT p.assignable)),
    jsonb_build_object('name', 'member_role_overreach', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM public.role_permissions rp
         JOIN public.roles ro ON ro.id = rp.role_id
         JOIN public.permissions p ON p.id = rp.permission_id
         JOIN public.resources r ON r.id = p.resource_id
        -- 'user' is the member role's name, the literal every landed body reads (20260809010130 :438, 20260822065530 :119);
        -- the SQL has no constant for it (rule 10 K4: recorded here).
        WHERE ro.name = 'user'
          AND NOT (r.name = 'account_panel' AND p.action = 'access'))),
    -- Stage 2 (DEC-575): a function other than the two verdicts and the table trigger that names the column which makes a
    -- text "AI approved" is a second writer of it (the pattern is split so this body does not name itself).
    jsonb_build_object('name', 'translation_ai_mark_writers', 'level', 'ERROR', 'count',
      (SELECT count(*)::int FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
         LEFT JOIN pg_catalog.pg_depend dep ON dep.objid = p.oid AND dep.deptype = 'e'
              AND dep.classid = 'pg_catalog.pg_proc'::regclass
        WHERE n.nspname = 'public' AND dep.objid IS NULL
          AND strpos(p.prosrc, 'ai_approved' || '_value') > 0
          AND p.proname NOT IN ('ui_translation_verdict', 'entity_translation_verdict', 'translation_ai_mark')))
  );
$sl$;

REVOKE ALL ON FUNCTION public.security_lints() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.security_lints() TO service_role;

-- ------------------------------------------------------------ 2. PROOFS
DO $proof$
DECLARE
  v_tag     text := 'e2e-mig-s2t2c-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_fn      text := 'e2e_mig_s2t2c_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_lints   jsonb;
  v_lint    jsonb;
  v_def     boolean;
  v_vol     text;
  v_cfg     text[];
  v_src     text;
  v_msg     text;
  v_n       int;
BEGIN
  BEGIN
    -- ---------------------------------------------------------------- (a) the function's facts: header, closed to browser roles, body md5
    SELECT p.prosecdef, p.provolatile::text, p.proconfig, p.prosrc INTO v_def, v_vol, v_cfg, v_src
      FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.oid = 'public.security_lints()'::regprocedure;
    IF NOT v_def OR v_vol <> 's' OR v_cfg::text <> '{"search_path=public, pg_catalog"}' THEN
      RAISE EXCEPTION '(a) security_lints: the header changed (definer %, volatility %, config %)', v_def, v_vol, v_cfg;
    END IF;
    IF md5(replace(v_src, chr(13), '')) <> '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
      RAISE EXCEPTION '(a) security_lints: the body is not the one this file declares (md5 %)', md5(replace(v_src, chr(13), ''));
    END IF;
    IF has_function_privilege('anon', 'public.security_lints()', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.security_lints()', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.security_lints()', 'EXECUTE') THEN
      RAISE EXCEPTION '(a) security_lints: the grants are not the service role alone';
    END IF;

    -- ---------------------------------------------------------------- (h) the lint answers 0 on the real state, and 1 for a planted function
    v_lints := public.security_lints();
    IF jsonb_array_length(v_lints) <> 10 THEN
      RAISE EXCEPTION '(h) the lints answer % elements, expected 10', jsonb_array_length(v_lints);
    END IF;
    SELECT e INTO v_lint FROM jsonb_array_elements(v_lints) e WHERE e ->> 'name' = 'translation_ai_mark_writers';
    IF v_lint IS NULL OR v_lint ->> 'level' <> 'ERROR' OR (v_lint ->> 'count')::int <> 0 THEN
      RAISE EXCEPTION '(h) the lint on the real state: %', v_lint;
    END IF;
    -- the nine lints before it still answer 0 where the baseline says 0 (read only; the baseline file is judged by the test)
    SELECT count(*) INTO v_n FROM jsonb_array_elements(v_lints) e
     WHERE e ->> 'name' IN ('rls_disabled_in_public', 'security_definer_view', 'impersonation_reach',
                            'permission_held_not_live', 'custom_role_holds_reserved', 'member_role_overreach')
       AND (e ->> 'count')::int <> 0;
    IF v_n <> 0 THEN
      RAISE EXCEPTION '(h) % of the earlier error lints answer above 0', v_n;
    END IF;

    -- the planted function: its body names the column; the lint answers 1; dropped, it answers 0 again
    EXECUTE format('CREATE FUNCTION public.%I() RETURNS integer LANGUAGE sql STABLE SET search_path TO ''public'' AS %L',
                   v_fn, 'SELECT count(*)::int FROM public.ui_translations WHERE ai_approved' || '_value IS NULL');
    SELECT (e ->> 'count')::int INTO v_n FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers';
    IF v_n <> 1 THEN
      RAISE EXCEPTION '(h) the lint answers % for a planted function naming the column, expected 1', v_n;
    END IF;
    EXECUTE format('DROP FUNCTION public.%I()', v_fn);
    SELECT (e ->> 'count')::int INTO v_n FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers';
    IF v_n <> 0 THEN
      RAISE EXCEPTION '(h) the lint answers % after the planted function was dropped, expected 0', v_n;
    END IF;

    RAISE EXCEPTION 'stage2-t2-c-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t2-c-proof-ok' THEN RAISE; END IF;
  END;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261205100200') ON CONFLICT DO NOTHING;
