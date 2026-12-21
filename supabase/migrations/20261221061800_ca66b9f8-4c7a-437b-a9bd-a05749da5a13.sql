-- Cursor stage 5, lane C-2, file 4 of 6 — THE PUBLIC READERS AND THE INTAKE (brief docs/governance/briefs/cursor-s5-c2.md, contracts 1 and 2; INC-1438, INC-1439).
--   1. record_error_report(text, text, text, text, text, text, text, text, text, text, text, boolean) is redeclared whole as CREATE OR REPLACE (same
--      arguments, result, flags; service role only, restated). The new body is byte for byte the live one (md5 f687a28c95522fef029bf36794fe3204, read in the pre-check)
--      but for the named changes (new md5 22a54097489e22432b133cd28595d7d6), proved by the post-check: the ceiling before the write, and the variable it reads the row into.
--      The intake writes only while consume_rate_limit('error_report_site', 'site', <rate_dials max_count>, <window>) allows; over it, it writes
--      nothing and answers NULL. The dial row (2000 in 3600 seconds) was made by file 1; the route's per-address dial stays as it is.
--   2. sitemap_listing_page(uuid, integer) and sitemap_listing_count() are closed to the browser roles: REVOKE from anon and authenticated, the service
--      role keeps its EXECUTE (the three sitemap routes read them with the admin client). Their bodies are not touched (md5 8a3f75733a2e2245a9938a253e006d00 and 1c8c4f0782ac72552f11840ae9a4fab1).
-- Chained after file 3 (the mark 20261221080200); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13.
-- e2e-areas: error-reports, routes

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221080200') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: the mark 20261221080200 must be applied first';
  END IF;
  IF to_regprocedure('public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)') IS NULL OR to_regprocedure('public.sitemap_listing_page(uuid,integer)') IS NULL OR to_regprocedure('public.sitemap_listing_count()') IS NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: a function this file changes is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure)
     IS DISTINCT FROM 'f687a28c95522fef029bf36794fe3204' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: the live body of public.record_error_report is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_page(uuid,integer)'::regprocedure)
     IS DISTINCT FROM '8a3f75733a2e2245a9938a253e006d00' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: the live body of public.sitemap_listing_page is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_count()'::regprocedure)
     IS DISTINCT FROM '1c8c4f0782ac72552f11840ae9a4fab1' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: the live body of public.sitemap_listing_count is not the one this file redeclares';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'error_report_site' AND max_count = 2000 AND window_seconds = 3600) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: the dial row error_report_site is not the one file 1 made';
  END IF;
  -- the sitemap readers are open to the browser roles today, and nothing else changes in their grants
  IF NOT (has_function_privilege('anon', 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'EXECUTE') AND has_function_privilege('authenticated', 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'EXECUTE')
          AND has_function_privilege('anon', 'public.sitemap_listing_count()'::regprocedure, 'EXECUTE') AND has_function_privilege('authenticated', 'public.sitemap_listing_count()'::regprocedure, 'EXECUTE')
          AND has_function_privilege('service_role', 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'EXECUTE') AND has_function_privilege('service_role', 'public.sitemap_listing_count()'::regprocedure, 'EXECUTE')) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4: the sitemap readers are not open to the browser roles as the newest declaration left them';
  END IF;
  PERFORM set_config('s5c2f4.acl_e', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure), false);
END $pre$;

CREATE OR REPLACE FUNCTION public.record_error_report(
  p_kind text, p_code text, p_message text, p_place text, p_path text, p_browser text, p_engine text,
  p_browser_version text, p_device text, p_language text, p_app_version text, p_signed_in boolean)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_shape text;
  v_id    uuid;
  v_dial  public.rate_dials%ROWTYPE;
BEGIN
  -- INC-1438: the intake's site-wide ceiling. A report is written only while the count of reports asked for in the current window is
  -- under the rate_dials row error_report_site (fixed key 'site'); over it the function writes nothing and answers NULL, which the
  -- route takes as written (the intake never tells a reporter). A missing row is an error, never a default.
  SELECT * INTO v_dial FROM public.rate_dials WHERE action = 'error_report_site';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown rate dial: %', 'error_report_site';
  END IF;
  IF ((public.consume_rate_limit('error_report_site', 'site', v_dial.max_count, make_interval(secs => v_dial.window_seconds)) ->> 'allowed')::boolean)
     IS DISTINCT FROM true THEN
    RETURN NULL;
  END IF;
  -- The message's shape: a uuid, a quoted value, a long hex id, then every run of digits, each by one placeholder.
  v_shape := regexp_replace(regexp_replace(regexp_replace(regexp_replace(p_message,
               '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '<id>', 'gi'),
               '"[^"]*"|''[^'']*''|`[^`]*`', '<q>', 'g'),
               '\m[0-9a-f]{12,}\M', '<id>', 'gi'),
               '[0-9]+', '<n>', 'g');
  INSERT INTO public.error_reports (kind, code, message, shape, place, path, browser, engine, browser_version, device,
                                    language, app_version, signed_in, group_key)
  VALUES (p_kind, p_code, p_message, v_shape, p_place, p_path, p_browser, p_engine, p_browser_version, p_device,
          p_language, p_app_version, p_signed_in,
          md5(concat_ws(chr(31), p_kind, coalesce(p_code, ''), v_shape, coalesce(p_place, ''))))
  RETURNING id INTO v_id;
  RETURN v_id;
END $function$;

REVOKE ALL ON FUNCTION public.record_error_report(text, text, text, text, text, text, text, text, text, text, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_error_report(text, text, text, text, text, text, text, text, text, text, text, boolean) TO service_role;

REVOKE ALL ON FUNCTION public.sitemap_listing_page(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_page(uuid, integer) TO service_role;
REVOKE ALL ON FUNCTION public.sitemap_listing_count() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_count() TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '22a54097489e22432b133cd28595d7d6' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 post: the live body of public.record_error_report is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  v_id    uuid' || chr(59) || '' || chr(10) || '  v_dial  public.rate_dials%ROWTYPE' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '', ''))) <> length('  v_id    uuid' || chr(59) || '' || chr(10) || '  v_dial  public.rate_dials%ROWTYPE' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 post: change 1 of public.record_error_report is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  -- INC-1438: the intake''s site-wide ceiling. A report is written only while the count of reports asked for in the current window is' || chr(10) || '  -- under the rate_dials row error_report_site (fixed key ''site'')' || chr(59) || ' over it the function writes nothing and answers NULL, which the' || chr(10) || '  -- route takes as written (the intake never tells a reporter). A missing row is an error, never a default.' || chr(10) || '  SELECT * INTO v_dial FROM public.rate_dials WHERE action = ''error_report_site''' || chr(59) || '' || chr(10) || '  IF NOT FOUND THEN' || chr(10) || '    RAISE EXCEPTION ''unknown rate dial: %'', ''error_report_site''' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  IF ((public.consume_rate_limit(''error_report_site'', ''site'', v_dial.max_count, make_interval(secs => v_dial.window_seconds)) ->> ''allowed'')::boolean)' || chr(10) || '     IS DISTINCT FROM true THEN' || chr(10) || '    RETURN NULL' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  -- The message''s shape: a uuid, a quoted value, a long hex id, then every run of digits, each by one placeholder.' || chr(10) || '', ''))) <> length('  -- INC-1438: the intake''s site-wide ceiling. A report is written only while the count of reports asked for in the current window is' || chr(10) || '  -- under the rate_dials row error_report_site (fixed key ''site'')' || chr(59) || ' over it the function writes nothing and answers NULL, which the' || chr(10) || '  -- route takes as written (the intake never tells a reporter). A missing row is an error, never a default.' || chr(10) || '  SELECT * INTO v_dial FROM public.rate_dials WHERE action = ''error_report_site''' || chr(59) || '' || chr(10) || '  IF NOT FOUND THEN' || chr(10) || '    RAISE EXCEPTION ''unknown rate dial: %'', ''error_report_site''' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  IF ((public.consume_rate_limit(''error_report_site'', ''site'', v_dial.max_count, make_interval(secs => v_dial.window_seconds)) ->> ''allowed'')::boolean)' || chr(10) || '     IS DISTINCT FROM true THEN' || chr(10) || '    RETURN NULL' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  -- The message''s shape: a uuid, a quoted value, a long hex id, then every run of digits, each by one placeholder.' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 post: change 2 of public.record_error_report is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  -- INC-1438: the intake''s site-wide ceiling. A report is written only while the count of reports asked for in the current window is' || chr(10) || '  -- under the rate_dials row error_report_site (fixed key ''site'')' || chr(59) || ' over it the function writes nothing and answers NULL, which the' || chr(10) || '  -- route takes as written (the intake never tells a reporter). A missing row is an error, never a default.' || chr(10) || '  SELECT * INTO v_dial FROM public.rate_dials WHERE action = ''error_report_site''' || chr(59) || '' || chr(10) || '  IF NOT FOUND THEN' || chr(10) || '    RAISE EXCEPTION ''unknown rate dial: %'', ''error_report_site''' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  IF ((public.consume_rate_limit(''error_report_site'', ''site'', v_dial.max_count, make_interval(secs => v_dial.window_seconds)) ->> ''allowed'')::boolean)' || chr(10) || '     IS DISTINCT FROM true THEN' || chr(10) || '    RETURN NULL' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  -- The message''s shape: a uuid, a quoted value, a long hex id, then every run of digits, each by one placeholder.' || chr(10) || '', '  -- The message''s shape: a uuid, a quoted value, a long hex id, then every run of digits, each by one placeholder.' || chr(10) || '');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  v_id    uuid' || chr(59) || '' || chr(10) || '  v_dial  public.rate_dials%ROWTYPE' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '', '  v_id    uuid' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'f687a28c95522fef029bf36794fe3204' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 post: the body of public.record_error_report differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the intake keeps its grants (service role only); the sitemap readers answer service_role alone (by their grants and by a call
--       under each role: anon and authenticated refused 42501, the service role answers), their bodies unchanged.
--   (b) the ceiling (ERRO-9 as a proof line: the dial's override is keyed by person, so a site key cannot be reached from a browser test): with the
--       dial row at 2 for the proof, two reports land, a third answers NULL and writes nothing, and the attempt is counted; a missing row is an
--       error, not a default. The rollback puts the real row (2000 in 3600) back.
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_id1   uuid;
  v_id2   uuid;
  v_id3   uuid;
  v_n     integer;
  v_msg   text;
BEGIN
  -- (a)
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f4.acl_e') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 proof: the grant state of record_error_report is not the one it had when the file began';
  END IF;
  IF has_function_privilege('anon', 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.sitemap_listing_count()'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.sitemap_listing_count()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.sitemap_listing_count()'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) a
                 WHERE p.oid IN ('public.record_error_report(text,text,text,text,text,text,text,text,text,text,text,boolean)'::regprocedure, 'public.sitemap_listing_page(uuid,integer)'::regprocedure, 'public.sitemap_listing_count()'::regprocedure) AND a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (a): a grant is not the one the file restates';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_page(uuid,integer)'::regprocedure) IS DISTINCT FROM '8a3f75733a2e2245a9938a253e006d00'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_count()'::regprocedure) IS DISTINCT FROM '1c8c4f0782ac72552f11840ae9a4fab1' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (a): a sitemap reader''s body changed';
  END IF;
  BEGIN
    SET LOCAL ROLE anon;
    PERFORM public.sitemap_listing_count();
    RESET ROLE;
    RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (a): anon read the sitemap count';
  EXCEPTION WHEN insufficient_privilege THEN
    RESET ROLE;
  END;
  BEGIN
    SET LOCAL ROLE authenticated;
    PERFORM public.sitemap_listing_page(NULL, 5);
    RESET ROLE;
    RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (a): a signed-in role read a sitemap page';
  EXCEPTION WHEN insufficient_privilege THEN
    RESET ROLE;
  END;
  SET LOCAL ROLE service_role;
  PERFORM public.sitemap_listing_count();
  PERFORM public.sitemap_listing_page(NULL, 5);
  RESET ROLE;

  BEGIN
    v_tag := 'e2e-mig-s5c2f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    -- (b) the ceiling, at two for this proof (the real row is put back by the rollback)
    UPDATE public.rate_dials SET max_count = 2 WHERE action = 'error_report_site';
    DELETE FROM public.rate_limits WHERE action = 'error_report_site' AND key = 'site';
    v_id1 := public.record_error_report('route', NULL, v_tag || ' one', NULL, '/e2e-mig-s5c2f4', NULL, NULL, NULL, NULL, NULL, NULL, false);
    v_id2 := public.record_error_report('route', NULL, v_tag || ' two', NULL, '/e2e-mig-s5c2f4', NULL, NULL, NULL, NULL, NULL, NULL, false);
    IF v_id1 IS NULL OR v_id2 IS NULL OR (SELECT count(*) FROM public.error_reports WHERE message LIKE v_tag || '%') <> 2 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (b): the first two reports under a ceiling of two were not both written';
    END IF;
    v_id3 := public.record_error_report('route', NULL, v_tag || ' three', NULL, '/e2e-mig-s5c2f4', NULL, NULL, NULL, NULL, NULL, NULL, false);
    IF v_id3 IS NOT NULL OR (SELECT count(*) FROM public.error_reports WHERE message LIKE v_tag || '%') <> 2
       OR EXISTS (SELECT 1 FROM public.error_reports WHERE message = v_tag || ' three') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (b): the third report was written, or did not answer NULL';
    END IF;
    SELECT rl.count INTO v_n FROM public.rate_limits rl WHERE rl.action = 'error_report_site' AND rl.key = 'site';
    IF v_n IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (b): the site count after three attempts is %, not 3', v_n;
    END IF;
    -- a missing row is an error, never a default; nothing is written
    DELETE FROM public.rate_dials WHERE action = 'error_report_site';
    BEGIN
      PERFORM public.record_error_report('route', NULL, v_tag || ' four', NULL, '/e2e-mig-s5c2f4', NULL, NULL, NULL, NULL, NULL, NULL, false);
      RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (b): a report was taken with no dial row';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg IS DISTINCT FROM 'unknown rate dial: error_report_site' THEN RAISE; END IF;
    END;
    IF (SELECT count(*) FROM public.error_reports WHERE message LIKE v_tag || '%') <> 2 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 4 proof (b): a report was written with no dial row';
    END IF;

    RAISE EXCEPTION 'cursor-s5-c2-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-s5-c2-file-4-proof-ok' THEN RAISE; END IF;
  END;
  IF NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'error_report_site' AND max_count = 2000 AND window_seconds = 3600)
     OR EXISTS (SELECT 1 FROM public.error_reports WHERE message LIKE 'e2e-mig-s5c2f4-%') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 4 proof: the rollback did not put the dial row or the scratch rows back';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221080300') ON CONFLICT DO NOTHING;
