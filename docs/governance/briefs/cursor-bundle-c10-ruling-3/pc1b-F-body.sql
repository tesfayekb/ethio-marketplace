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
