-- Cursor bundle C10, Part C (PC1b) file F of 6 — markets, countries, operations, the finder's repair closed to browsers, and the proof over the move (DEC-538 C1 to C4, C7 to C9; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-3.md). Every staff door asks the permission of the resource it writes or
-- answers. The function bodies below are GENERATED from this repository's own migration text (package
-- docs/governance/briefs/cursor-bundle-c10-ruling-3/, fragment pc1b-F-body.sql and pc1b-F-closers.sql, copied byte for byte
-- and proven by sha256): each has a pre-check of the live md5 before, a post-check of the new md5 after (both sides
-- chr(13)-stripped), and its grants restated as they stand live. Chained after the mark 20261201160400; its own mark is 20261201160500.
-- Also: public.catalog_find_rebuild() is closed to browsers (no screen calls it; the scheduled job calls it as the service role),
-- and THE PROOF OVER THE MOVE runs last, in one DO block, over every door of the ruling's doors.tsv (67 cases).
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201160400') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file F: the mark 20261201160400 (the previous file) must be applied first';
  END IF;
  IF to_regprocedure('public.catalog_find_rebuild()') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file F: public.catalog_find_rebuild() is not there';
  END IF;
END $pre$;

-- admin_set_market(text,jsonb): door_context countries:update -> markets:update; live body md5 e37a6cc04f192f44e1ca7d7281119569 -> cb6ea98697d244470b3e756d88681e56 (from 20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_market(text,jsonb)'::regprocedure) IS DISTINCT FROM 'e37a6cc04f192f44e1ca7d7281119569' THEN
    RAISE EXCEPTION 'pre-check: admin_set_market is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_set_market(p_country text, p_changes jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_scope  char(2);
  v_code   char(2);
  v_key    text;
  v_old    public.markets%ROWTYPE;
  v_exists boolean;
  v_status text;
  v_entity text;
  v_lang   text;
  v_tz     text;
  v_opened timestamptz;
BEGIN
  -- The door's authority, its second factor and its dial (staff_config), in one gate before its first read: a scoped grant
  -- passes for its own country only.
  SELECT c.code INTO v_scope FROM public.countries c WHERE c.code = upper(coalesce(p_country, ''));
  PERFORM public.door_context('staff', 'markets', 'update', 'staff_config', v_scope, 'match');

  IF NOT public.is_country_code(upper(coalesce(p_country, ''))) THEN PERFORM public.door_refuse('badCountryCode'); END IF;
  v_code := upper(coalesce(p_country, ''));
  IF v_scope IS NULL THEN PERFORM public.door_refuse('unknownCountry'); END IF;
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object' THEN PERFORM public.door_refuse('badValue', 'changes'); END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_changes) k LOOP
    IF v_key NOT IN ('status', 'legal_entity', 'default_language', 'time_zone') THEN
      PERFORM public.door_refuse('badValue', v_key);
    END IF;
  END LOOP;

  SELECT * INTO v_old FROM public.markets m WHERE m.country_code = v_code FOR UPDATE;
  v_exists := FOUND;
  -- the row is created for an active country only
  IF NOT v_exists AND NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.is_active) THEN
    PERFORM public.door_refuse('badValue', 'country');
  END IF;

  -- what is not sent stays as it is; what is sent is judged for its shape and its meaning
  v_status := CASE WHEN v_exists THEN v_old.status ELSE 'planned' END;
  v_entity := v_old.legal_entity;
  v_lang := v_old.default_language;
  v_tz := v_old.time_zone;
  IF p_changes ? 'status' THEN
    IF jsonb_typeof(p_changes -> 'status') <> 'string' OR (p_changes ->> 'status') NOT IN ('planned', 'open', 'paused') THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    v_status := p_changes ->> 'status';
  END IF;
  IF p_changes ? 'legal_entity' THEN
    IF jsonb_typeof(p_changes -> 'legal_entity') = 'null' THEN
      v_entity := NULL;
    ELSIF jsonb_typeof(p_changes -> 'legal_entity') <> 'string'
          OR char_length(btrim(p_changes ->> 'legal_entity')) NOT BETWEEN 2 AND 120 THEN
      PERFORM public.door_refuse('badValue', 'legal_entity');
    ELSE
      v_entity := btrim(p_changes ->> 'legal_entity');
    END IF;
  END IF;
  IF p_changes ? 'default_language' THEN
    IF jsonb_typeof(p_changes -> 'default_language') = 'null' THEN
      v_lang := NULL;
    ELSIF jsonb_typeof(p_changes -> 'default_language') <> 'string'
          OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_changes ->> 'default_language' AND l.enabled_public) THEN
      PERFORM public.door_refuse('badValue', 'default_language');
    ELSE
      v_lang := p_changes ->> 'default_language';
    END IF;
  END IF;
  IF p_changes ? 'time_zone' THEN
    IF jsonb_typeof(p_changes -> 'time_zone') = 'null' THEN
      v_tz := NULL;
    ELSIF jsonb_typeof(p_changes -> 'time_zone') <> 'string'
          OR NOT EXISTS (SELECT 1 FROM pg_timezone_names z WHERE z.name = p_changes ->> 'time_zone') THEN
      PERFORM public.door_refuse('badValue', 'time_zone');
    ELSE
      v_tz := p_changes ->> 'time_zone';
    END IF;
  END IF;
  -- planned to open (or a new row that opens at once) stamps the day it opened; a pause and a reopening keep it
  v_opened := coalesce(v_old.opened_at, CASE WHEN v_status = 'open' THEN now() END);

  IF v_exists AND v_status = v_old.status AND v_entity IS NOT DISTINCT FROM v_old.legal_entity
     AND v_lang IS NOT DISTINCT FROM v_old.default_language AND v_tz IS NOT DISTINCT FROM v_old.time_zone
     AND v_opened IS NOT DISTINCT FROM v_old.opened_at THEN
    RETURN jsonb_build_object('ok', true, 'country', v_code, 'changed', false);
  END IF;

  IF v_exists THEN
    UPDATE public.markets SET status = v_status, legal_entity = v_entity, default_language = v_lang, time_zone = v_tz,
           opened_at = v_opened, changed_by = auth.uid()
     WHERE country_code = v_code;
  ELSE
    INSERT INTO public.markets (country_code, status, legal_entity, default_language, time_zone, opened_at, changed_by)
    VALUES (v_code, v_status, v_entity, v_lang, v_tz, v_opened, auth.uid());
  END IF;
  PERFORM public.log_audit('market.set', 'market', v_code,
    jsonb_build_object(
      'old', CASE WHEN v_exists THEN jsonb_build_object('status', v_old.status, 'legal_entity', v_old.legal_entity,
                                                         'default_language', v_old.default_language, 'time_zone', v_old.time_zone,
                                                         'opened_at', v_old.opened_at) END,
      'new', jsonb_build_object('status', v_status, 'legal_entity', v_entity, 'default_language', v_lang, 'time_zone', v_tz,
                                'opened_at', v_opened)));
  RETURN jsonb_build_object('ok', true, 'country', v_code, 'changed', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_market', 'staff_config', SQLERRM);
END
$door$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_market(text,jsonb)'::regprocedure) IS DISTINCT FROM 'cb6ea98697d244470b3e756d88681e56' THEN
    RAISE EXCEPTION 'post-check: admin_set_market did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_set_market(text, jsonb) IS
  'Cursor bundle C2b, Part A: staff create the market row of an active country or change its status, legal_entity, default_language or time_zone (null clears the last three). markets:update scoped to the country, second factor, staff_config dial; an unknown key, a wrong shape, a language not enabled for the public or a time zone not in pg_timezone_names refuses badValue:<key>; planned to open sets opened_at; no change writes nothing; a change audits market.set with old and new. data_region and storage_partition change only by migration.';

-- admin_upsert_country(text,text,text,text,integer): gate block; live body md5 b287047693f1ff184444c29c04a56dad -> f5484646c7dba7950f2e6b1b163da022 (from 20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql:197)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure) IS DISTINCT FROM 'b287047693f1ff184444c29c04a56dad' THEN
    RAISE EXCEPTION 'pre-check: admin_upsert_country is not the body this file redeclares';
  END IF;
END $pre$;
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
  -- one door, two acts: adding a country asks create; changing one asks update
  IF NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = upper(coalesce(p_code, ''))) THEN
    PERFORM public.door_context('staff', 'countries', 'create', 'staff_config', NULL, 'global');
  ELSE
    PERFORM public.door_context('staff', 'countries', 'update', 'staff_config', NULL, 'global');
  END IF;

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
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure) IS DISTINCT FROM 'f5484646c7dba7950f2e6b1b163da022' THEN
    RAISE EXCEPTION 'post-check: admin_upsert_country did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) IS
  'F1-4b on the door shell (DEC-333): creates or edits a country behind door_context(staff, countries:create|update, staff_config, global); refuses badCountryCode / badUnitSystem / badCurrency / nameRequired; audits country.upsert; answers {ok:true}.';

-- admin_set_pause(text,boolean): door_context services:manage -> operations:pause; live body md5 7f2231846b518c04c8a00b2bed0f5fd3 -> aaab524bd4be1a9cc63e8a7c71389d91 (from 20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql:95)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_pause(text,boolean)'::regprocedure) IS DISTINCT FROM '7f2231846b518c04c8a00b2bed0f5fd3' THEN
    RAISE EXCEPTION 'pre-check: admin_set_pause is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_set_pause(p_switch text, p_paused boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_old public.pause_switches%ROWTYPE;
BEGIN
  -- The door's authority, its second factor and its dial (staff_config), in one gate before its first read.
  PERFORM public.door_context('staff', 'operations', 'pause', 'staff_config', NULL, 'global');
  IF p_paused IS NULL THEN PERFORM public.door_refuse('badValue', 'paused'); END IF;
  SELECT * INTO v_old FROM public.pause_switches WHERE switch = p_switch FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'switch'); END IF;
  IF v_old.paused = p_paused THEN
    RETURN jsonb_build_object('ok', true, 'switch', p_switch, 'paused', p_paused, 'changed', false);
  END IF;
  UPDATE public.pause_switches SET paused = p_paused, since = now(), changed_by = auth.uid() WHERE switch = p_switch;
  PERFORM public.log_audit('pause.set', 'pause', p_switch,
    jsonb_build_object('old', jsonb_build_object('paused', v_old.paused, 'since', v_old.since),
                       'new', jsonb_build_object('paused', p_paused)));
  RETURN jsonb_build_object('ok', true, 'switch', p_switch, 'paused', p_paused, 'changed', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_pause', 'staff_config', SQLERRM);
END $door$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_pause(text,boolean)'::regprocedure) IS DISTINCT FROM 'aaab524bd4be1a9cc63e8a7c71389d91' THEN
    RAISE EXCEPTION 'post-check: admin_set_pause did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_set_pause(text, boolean) IS
  'Cursor bundle C2a, Part C: staff pause or resume one switch (signups, posting, reveals). operations:pause, second factor, staff_config dial; an unknown switch refuses badValue:switch; no change writes nothing; a change audits pause.set with old and new.';

-- admin_job_resume(text): door_context services:manage -> operations:resume; live body md5 9b390d3a34d68fc09c0168ea8d293567 -> 36f6d7c1ce62bb0b3c3e4f9e36b21766 (from 20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql:196)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_job_resume(text)'::regprocedure) IS DISTINCT FROM '9b390d3a34d68fc09c0168ea8d293567' THEN
    RAISE EXCEPTION 'pre-check: admin_job_resume is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_job_resume(p_job text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_pause record;
BEGIN
  -- The door's authority, its second factor and its dial (staff_config; INC-1038), in one gate.
  PERFORM public.door_context('staff', 'operations', 'resume', 'staff_config', NULL, 'global');
  IF p_job IS NULL OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = p_job AND s.kind = 'route') THEN PERFORM public.door_refuse('badValue', 'job'); END IF;
  SELECT p.reason, p.since INTO v_pause FROM public.job_pauses p WHERE p.job = p_job FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'notPaused'); END IF;
  PERFORM public.job_pause_clear(p_job);
  PERFORM public.log_audit('job.resumed', 'job', p_job,
    jsonb_build_object('old', jsonb_build_object('reason', v_pause.reason, 'since', v_pause.since)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_job_resume', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_job_resume(text)'::regprocedure) IS DISTINCT FROM '36f6d7c1ce62bb0b3c3e4f9e36b21766' THEN
    RAISE EXCEPTION 'post-check: admin_job_resume did not land as written';
  END IF;
END $post$;

-- admin_jobs_health(): door_context services:view -> operations:view; live body md5 4f848af343948fdf7eb0c3a0846ec8e7 -> 69a7fa84e11ced1687b9858615f5ca07 (from 20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql:220)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_jobs_health()'::regprocedure) IS DISTINCT FROM '4f848af343948fdf7eb0c3a0846ec8e7' THEN
    RAISE EXCEPTION 'pre-check: admin_jobs_health is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_jobs_health()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'operations', 'view', NULL, NULL, 'global');
  RETURN coalesce(
    (SELECT jsonb_agg(public.job_health_core(s.job, NULL) ORDER BY s.job) FROM public.scheduled_jobs s),
    '[]'::jsonb);
END $door$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_jobs_health()'::regprocedure) IS DISTINCT FROM '69a7fa84e11ced1687b9858615f5ca07' THEN
    RAISE EXCEPTION 'post-check: admin_jobs_health did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_jobs_health() IS
  'Cursor bundle C2a, Part B: every scheduled job''s health for staff, one job_health_core answer per registry row ordered by job — last run, unanswered dispatch, pause and overdue. operations:view, no second-factor dial of its own, a read.';

-- admin_job_health(text): door_context services:view -> operations:view; live body md5 3f7e49670afef5f2ef9b93cceecf58aa -> e1114dc261305e8ce8736b278be6827d (from 20261119031000_857229c6-49d4-404b-8d84-df0671d55333.sql:178)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_job_health(text)'::regprocedure) IS DISTINCT FROM '3f7e49670afef5f2ef9b93cceecf58aa' THEN
    RAISE EXCEPTION 'pre-check: admin_job_health is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_job_health(p_job text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'operations', 'view', NULL, NULL, 'global');
  RETURN public.job_health_core(p_job, NULL);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_job_health(text)'::regprocedure) IS DISTINCT FROM 'e1114dc261305e8ce8736b278be6827d' THEN
    RAISE EXCEPTION 'post-check: admin_job_health did not land as written';
  END IF;
END $post$;

-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_set_market(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_market(text, jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_market(text, jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) TO authenticated;
GRANT ALL ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) TO service_role;
REVOKE ALL ON FUNCTION public.admin_set_pause(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_pause(text, boolean) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_pause(text, boolean) TO service_role;
REVOKE ALL ON FUNCTION public.admin_job_resume(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_job_resume(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_job_resume(text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_jobs_health() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_jobs_health() TO authenticated;
GRANT ALL ON FUNCTION public.admin_jobs_health() TO service_role;
REVOKE ALL ON FUNCTION public.admin_job_health(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_job_health(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_job_health(text) TO service_role;

-- ------------------------------------------------------------ catalog_find_rebuild() closed to browsers
-- No screen calls it; the scheduled job calls it as the service role (docs/features/catalog-finder.md).
REVOKE ALL ON FUNCTION public.catalog_find_rebuild() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.catalog_find_rebuild() TO service_role;

-- ------------------------------------------------------------ THE PROOF OVER THE MOVE
-- For every door the ruling moves: a caller whose role holds only the old permission is refused with permissionDenied, and a
-- caller whose role holds only the new one is not (any other answer passes the gate; stepUpRequired is a failure). For the
-- add-or-edit doors: on a scratch row of its own (a scratch attribute, language and country, each inserted inside the block), a
-- holder of update alone passes for the existing row and is refused for a new one, and a holder of create alone the reverse.
-- Every call runs in a sub-block that rolls back what it wrote; the block's own rows are scratch (CF-PROOF-KEY-1).
DO $proof$
DECLARE
  v_hex      text := replace(gen_random_uuid()::text, '-', '');
  v_tag      text;
  v_key      text;
  v_lang     text := public.language_code('base');
  v_lang_ex  text;
  v_lang_new text;
  v_cty_ex   text := 'XQ';
  v_cty_new  text := 'XP';
  v_attr     uuid := gen_random_uuid();
  v_case     record;
  v_n        integer := 0;
  v_u        uuid;
  v_sess     uuid;
  v_role     uuid;
  v_claims   text;
  v_got      text;
  v_msg      text;
  v_state    text;
  v_refused  boolean;
  v_stepup   boolean;
  v_pair     record;
BEGIN
  -- (a) every new row of a staff DOOR asks at least the second factor its old row asked (a staff-reader asks none: its
  --     manifest step-up cell is "-"; the readers that moved are admin_attribute_holders, admin_attribute_option_coverage, admin_export_attributes, admin_export_attributes, admin_job_health, admin_jobs_health, admin_language_delete_preview, admin_list_attribute_categories, admin_list_attributes, admin_name_check_list, admin_name_check_summary, admin_preview_attribute_import, base_languages)
  FOR v_pair IN SELECT * FROM (VALUES
    ('admin_commit_attribute_import', 'categories:import', 'attributes:import'),
    ('admin_delete_attribute', 'categories:restructure', 'attributes:delete'),
    ('admin_delete_category', 'categories:restructure', 'categories:delete'),
    ('admin_delete_language', 'translations:manage', 'languages:delete'),
    ('admin_delete_location', 'locations:restructure', 'locations:delete'),
    ('admin_job_resume', 'services:manage', 'operations:resume'),
    ('admin_merge_attributes', 'categories:restructure', 'attributes:restructure'),
    ('admin_name_check_clear', 'profiles:update', 'name_checks:review'),
    ('admin_set_language_flags', 'translations:manage', 'languages:update'),
    ('admin_set_language_order', 'translations:manage', 'languages:update'),
    ('admin_set_market', 'countries:update', 'markets:update'),
    ('admin_set_pause', 'services:manage', 'operations:pause'),
    ('admin_undo_attribute_import', 'categories:import', 'attributes:import'),
    ('admin_upsert_attribute', 'categories:update', 'attributes:create'),
    ('admin_upsert_attribute', 'categories:update', 'attributes:update'),
    ('admin_upsert_country', 'countries:update', 'countries:create'),
    ('admin_upsert_country', 'countries:update', 'countries:update'),
    ('admin_upsert_language', 'translations:manage', 'languages:create'),
    ('admin_upsert_language', 'translations:manage', 'languages:update')
  ) AS t(door, old_slug, new_slug)
  LOOP
    IF (SELECT p.requires_step_up FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
         WHERE r.name || ':' || p.action = v_pair.old_slug)
       AND NOT (SELECT p.requires_step_up FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
                 WHERE r.name || ':' || p.action = v_pair.new_slug) THEN
      RAISE EXCEPTION 'cursor-bundle-c10 part C proof (a): % asks % without the second factor its old % asked', v_pair.door, v_pair.new_slug, v_pair.old_slug;
    END IF;
  END LOOP;
  -- (b) the finder's repair is closed to the browser roles and open to the service role
  IF has_function_privilege('anon', 'public.catalog_find_rebuild()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.catalog_find_rebuild()', 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.catalog_find_rebuild()'::regprocedure)) a
                 WHERE a.grantee = 0)
     OR NOT has_function_privilege('service_role', 'public.catalog_find_rebuild()', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C proof (b): catalog_find_rebuild() is not closed to the browser roles';
  END IF;
  -- (c) each door, as each caller
  v_tag := 'e2e-mig-c10f-' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_key := 'e2e_mig_c10f_' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_lang_ex := 'x' || translate(substr(v_hex, 9, 6), '0123456789', 'ghijklmnop');
  v_lang_new := 'y' || translate(substr(v_hex, 15, 6), '0123456789', 'ghijklmnop');
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_cty_ex, v_cty_new)) THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C proof: a scratch country code (% or %) already exists', v_cty_ex, v_cty_new;
  END IF;
  FOR v_case IN SELECT row_number() OVER () AS n, * FROM (VALUES
    ('admin_attribute_holders(uuid,uuid,text)', 'categories:view', 'refused', 'admin_attribute_holders(gen_random_uuid())'),
    ('admin_attribute_holders(uuid,uuid,text)', 'attributes:view', 'pass', 'admin_attribute_holders(gen_random_uuid())'),
    ('admin_attribute_option_coverage()', 'categories:update', 'refused', 'admin_attribute_option_coverage()'),
    ('admin_attribute_option_coverage()', 'attributes:update', 'pass', 'admin_attribute_option_coverage()'),
    ('admin_commit_attribute_import(jsonb,jsonb,text,text)', 'categories:import', 'refused', 'admin_commit_attribute_import(%7$L::jsonb, %7$L::jsonb, NULL, NULL)'),
    ('admin_commit_attribute_import(jsonb,jsonb,text,text)', 'attributes:import', 'pass', 'admin_commit_attribute_import(%7$L::jsonb, %7$L::jsonb, NULL, NULL)'),
    ('admin_delete_attribute(uuid,text)', 'categories:restructure', 'refused', 'admin_delete_attribute(gen_random_uuid(), %6$L)'),
    ('admin_delete_attribute(uuid,text)', 'attributes:delete', 'pass', 'admin_delete_attribute(gen_random_uuid(), %6$L)'),
    ('admin_delete_category(uuid,text)', 'categories:restructure', 'refused', 'admin_delete_category(gen_random_uuid(), %6$L)'),
    ('admin_delete_category(uuid,text)', 'categories:delete', 'pass', 'admin_delete_category(gen_random_uuid(), %6$L)'),
    ('admin_delete_language(text)', 'translations:manage', 'refused', 'admin_delete_language(%3$L)'),
    ('admin_delete_language(text)', 'languages:delete', 'pass', 'admin_delete_language(%3$L)'),
    ('admin_delete_location(uuid,text)', 'locations:restructure', 'refused', 'admin_delete_location(gen_random_uuid(), %6$L)'),
    ('admin_delete_location(uuid,text)', 'locations:delete', 'pass', 'admin_delete_location(gen_random_uuid(), %6$L)'),
    ('admin_export_attributes()', 'categories:view', 'refused', 'admin_export_attributes()'),
    ('admin_export_attributes()', 'attributes:view', 'pass', 'admin_export_attributes()'),
    ('admin_export_attributes(text)', 'categories:view', 'refused', 'admin_export_attributes(%6$L)'),
    ('admin_export_attributes(text)', 'attributes:view', 'pass', 'admin_export_attributes(%6$L)'),
    ('admin_job_health(text)', 'services:view', 'refused', 'admin_job_health(%6$L)'),
    ('admin_job_health(text)', 'operations:view', 'pass', 'admin_job_health(%6$L)'),
    ('admin_job_resume(text)', 'services:manage', 'refused', 'admin_job_resume(%6$L)'),
    ('admin_job_resume(text)', 'operations:resume', 'pass', 'admin_job_resume(%6$L)'),
    ('admin_jobs_health()', 'services:view', 'refused', 'admin_jobs_health()'),
    ('admin_jobs_health()', 'operations:view', 'pass', 'admin_jobs_health()'),
    ('admin_language_delete_preview(text)', 'translations:manage', 'refused', 'admin_language_delete_preview(%3$L)'),
    ('admin_language_delete_preview(text)', 'languages:delete', 'pass', 'admin_language_delete_preview(%3$L)'),
    ('admin_list_attribute_categories()', 'categories:view', 'refused', 'admin_list_attribute_categories()'),
    ('admin_list_attribute_categories()', 'attributes:view', 'pass', 'admin_list_attribute_categories()'),
    ('admin_list_attributes()', 'categories:view', 'refused', 'admin_list_attributes()'),
    ('admin_list_attributes()', 'attributes:view', 'pass', 'admin_list_attributes()'),
    ('admin_merge_attributes(uuid,uuid[])', 'categories:restructure', 'refused', 'admin_merge_attributes(gen_random_uuid(), ARRAY[gen_random_uuid()])'),
    ('admin_merge_attributes(uuid,uuid[])', 'attributes:restructure', 'pass', 'admin_merge_attributes(gen_random_uuid(), ARRAY[gen_random_uuid()])'),
    ('admin_name_check_clear(uuid,text,text,text)', 'profiles:update', 'refused', 'admin_name_check_clear(gen_random_uuid(), %6$L, %6$L, NULL)'),
    ('admin_name_check_clear(uuid,text,text,text)', 'name_checks:review', 'pass', 'admin_name_check_clear(gen_random_uuid(), %6$L, %6$L, NULL)'),
    ('admin_name_check_list(timestamp with time zone,uuid,integer)', 'listings:view', 'refused', 'admin_name_check_list(NULL, NULL, 1)'),
    ('admin_name_check_list(timestamp with time zone,uuid,integer)', 'name_checks:view', 'pass', 'admin_name_check_list(NULL, NULL, 1)'),
    ('admin_name_check_summary()', 'listings:view', 'refused', 'admin_name_check_summary()'),
    ('admin_name_check_summary()', 'name_checks:view', 'pass', 'admin_name_check_summary()'),
    ('admin_preview_attribute_import(jsonb,jsonb,text)', 'categories:import', 'refused', 'admin_preview_attribute_import(%7$L::jsonb, %7$L::jsonb, NULL)'),
    ('admin_preview_attribute_import(jsonb,jsonb,text)', 'attributes:import', 'pass', 'admin_preview_attribute_import(%7$L::jsonb, %7$L::jsonb, NULL)'),
    ('admin_set_language_flags(text,boolean,boolean)', 'translations:manage', 'refused', 'admin_set_language_flags(%3$L, false, false)'),
    ('admin_set_language_flags(text,boolean,boolean)', 'languages:update', 'pass', 'admin_set_language_flags(%3$L, false, false)'),
    ('admin_set_language_order(text[])', 'translations:manage', 'refused', 'admin_set_language_order(ARRAY[%3$L])'),
    ('admin_set_language_order(text[])', 'languages:update', 'pass', 'admin_set_language_order(ARRAY[%3$L])'),
    ('admin_set_market(text,jsonb)', 'countries:update', 'refused', 'admin_set_market(%5$L, %8$L::jsonb)'),
    ('admin_set_market(text,jsonb)', 'markets:update', 'pass', 'admin_set_market(%5$L, %8$L::jsonb)'),
    ('admin_set_pause(text,boolean)', 'services:manage', 'refused', 'admin_set_pause(%6$L, false)'),
    ('admin_set_pause(text,boolean)', 'operations:pause', 'pass', 'admin_set_pause(%6$L, false)'),
    ('admin_undo_attribute_import(uuid)', 'categories:import', 'refused', 'admin_undo_attribute_import(gen_random_uuid())'),
    ('admin_undo_attribute_import(uuid)', 'attributes:import', 'pass', 'admin_undo_attribute_import(gen_random_uuid())'),
    ('admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)', 'categories:update', 'refused', 'admin_upsert_attribute(%1$L::uuid, %10$L, %6$L, %9$L, NULL::jsonb, NULL)'),
    ('admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)', 'attributes:update', 'pass', 'admin_upsert_attribute(%1$L::uuid, %10$L, %6$L, %9$L, NULL::jsonb, NULL)'),
    ('admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)', 'attributes:update', 'refused', 'admin_upsert_attribute(NULL::uuid, %10$L, %6$L, %9$L, NULL::jsonb, NULL)'),
    ('admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)', 'attributes:create', 'pass', 'admin_upsert_attribute(NULL::uuid, %10$L, %6$L, %9$L, NULL::jsonb, NULL)'),
    ('admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)', 'attributes:create', 'refused', 'admin_upsert_attribute(%1$L::uuid, %10$L, %6$L, %9$L, NULL::jsonb, NULL)'),
    ('admin_upsert_country(text,text,text,text,integer)', 'countries:update', 'refused', 'admin_upsert_country(%4$L, %6$L, NULL, NULL, 1)'),
    ('admin_upsert_country(text,text,text,text,integer)', 'countries:update', 'pass', 'admin_upsert_country(%4$L, %6$L, NULL, NULL, 1)'),
    ('admin_upsert_country(text,text,text,text,integer)', 'countries:update', 'refused', 'admin_upsert_country(%5$L, %6$L, NULL, NULL, 1)'),
    ('admin_upsert_country(text,text,text,text,integer)', 'countries:create', 'pass', 'admin_upsert_country(%5$L, %6$L, NULL, NULL, 1)'),
    ('admin_upsert_country(text,text,text,text,integer)', 'countries:create', 'refused', 'admin_upsert_country(%4$L, %6$L, NULL, NULL, 1)'),
    ('admin_upsert_language(text,text,text,boolean,text[])', 'translations:manage', 'refused', 'admin_upsert_language(%2$L, %6$L, %6$L)'),
    ('admin_upsert_language(text,text,text,boolean,text[])', 'languages:update', 'pass', 'admin_upsert_language(%2$L, %6$L, %6$L)'),
    ('admin_upsert_language(text,text,text,boolean,text[])', 'languages:update', 'refused', 'admin_upsert_language(%3$L, %6$L, %6$L)'),
    ('admin_upsert_language(text,text,text,boolean,text[])', 'languages:create', 'pass', 'admin_upsert_language(%3$L, %6$L, %6$L)'),
    ('admin_upsert_language(text,text,text,boolean,text[])', 'languages:create', 'refused', 'admin_upsert_language(%2$L, %6$L, %6$L)'),
    ('base_languages()', 'legal:edit', 'refused', 'base_languages()'),
    ('base_languages()', 'legal:view', 'pass', 'base_languages()')
  ) AS t(sig, slug, expect, call)
  LOOP
    BEGIN
      PERFORM set_config('request.jwt.claims', '{}', true);
      v_u := gen_random_uuid(); v_sess := gen_random_uuid();
      INSERT INTO public.countries (code, name_en, is_active) VALUES (v_cty_ex, v_tag, true);
      INSERT INTO public.languages (code, name_en, name_native) VALUES (v_lang_ex, v_tag, v_tag);
      INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_key, v_tag, 'text') RETURNING id INTO v_attr;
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
        RAISE EXCEPTION 'cursor-bundle-c10 part C proof (c): the row % is not there to grant', v_case.slug;
      END IF;
      INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u, v_role, 'global');
      -- a staff caller carries a second-factor session: a verified totp factor, an aal2 session, a totp amr claim
      INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
      VALUES (gen_random_uuid(), v_u, v_tag || '-f' || v_case.n::text, 'totp', 'verified', now(), now());
      INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_u, now(), now(), 'aal2');
      INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
      VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
      v_claims := json_build_object('sub', v_u::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
      PERFORM set_config('request.jwt.claims', v_claims, true);
      PERFORM set_config('door.outer', '', true);
      v_msg := NULL; v_state := NULL; v_got := NULL;
      BEGIN
        EXECUTE format('SELECT coalesce(jsonb_agg(to_jsonb(t))::text, ''[]'') FROM public.%s t',
                       format(v_case.call, v_attr::text, v_lang_ex, v_lang_new, v_cty_ex, v_cty_new, v_tag, '[]', '{}', 'text', v_key))
           INTO v_got;
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
      END;
      v_refused := (v_msg ~ 'permissionDenied' AND v_state IN ('P0D01', 'PGRST'))
                   OR (v_msg IS NULL AND v_got ~ 'permissionDenied');
      v_stepup := coalesce(v_msg, '') ~ 'stepUpRequired' OR coalesce(v_got, '') ~ 'stepUpRequired';
      -- a call the planner or the parser refuses is a broken proof, never a door that passed the gate
      IF v_state IN ('42883', '42725', '42601', '42804', '42703', '42P01', '42P02', '42809') THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part C proof (c): the call of % was not understood (% %)', v_case.sig, v_state, v_msg;
      END IF;
      IF v_case.expect = 'refused' AND NOT v_refused THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part C proof (c): % opened for a caller holding only % (answered % % %)',
          v_case.sig, v_case.slug, v_state, v_msg, left(v_got, 120);
      END IF;
      IF v_case.expect = 'pass' AND (v_refused OR v_stepup) THEN
        RAISE EXCEPTION 'cursor-bundle-c10 part C proof (c): % refused a caller holding only % (answered % % %)',
          v_case.sig, v_case.slug, v_state, v_msg, left(v_got, 120);
      END IF;
      RAISE EXCEPTION 'c10f-case-ok';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg <> 'c10f-case-ok' THEN RAISE; END IF;
    END;
    v_n := v_n + 1;
  END LOOP;
  IF v_n <> 67 THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C proof (c): % of 67 cases ran', v_n;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  RAISE NOTICE 'cursor-bundle-c10 part C proof: % door cases answered as the move says', v_n;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261201160500') ON CONFLICT DO NOTHING;
