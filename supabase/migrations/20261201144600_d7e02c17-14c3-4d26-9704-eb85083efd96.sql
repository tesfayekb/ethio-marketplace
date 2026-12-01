-- Cursor bundle C10, Part C (PC1b) file E of 6 — the languages doors, the legal editor's language list, the seller-name checks (DEC-538 C1 to C4, C7 to C9; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-3.md). Every staff door asks the permission of the resource it writes or
-- answers. The function bodies below are GENERATED from this repository's own migration text (package
-- docs/governance/briefs/cursor-bundle-c10-ruling-3/, fragment pc1b-E-body.sql and pc1b-E-closers.sql, copied byte for byte
-- and proven by sha256): each has a pre-check of the live md5 before, a post-check of the new md5 after (both sides
-- chr(13)-stripped), and its grants restated as they stand live. Chained after the mark 20261201160300; its own mark is 20261201160400.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201160300') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file E: the mark 20261201160300 (the previous file) must be applied first';
  END IF;
END $pre$;

-- admin_upsert_language(text,text,text,boolean,text[]): gate block; live body md5 b1304a766a88f64b00822b93f7017876 -> e533427c440734287e113f3d2190881d (from 20261114114100_c2dc755f-2fd5-4da6-acd2-d9bd4ee5193d.sql:39)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure) IS DISTINCT FROM 'b1304a766a88f64b00822b93f7017876' THEN
    RAISE EXCEPTION 'pre-check: admin_upsert_language is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_upsert_language(p_code text, p_name_en text, p_name_native text, p_rtl boolean DEFAULT false, p_country_codes text[] DEFAULT '{}'::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_code text; v_sort integer; v_countries text[];
BEGIN
  v_code := lower(btrim(COALESCE(p_code, '')));
  -- one door, two acts: adding a language asks create; changing one asks update
  IF NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_code) THEN
    PERFORM public.door_context('staff', 'languages', 'create', 'staff_config', NULL, 'global');
  ELSE
    PERFORM public.door_context('staff', 'languages', 'update', 'staff_config', NULL, 'global');
  END IF;
  IF v_code !~ '^[a-z]{2,8}(-[a-z0-9]{2,8})?$' THEN
    PERFORM public.door_refuse('badValue', 'code');
  END IF;
  IF btrim(COALESCE(p_name_en, '')) = '' OR btrim(COALESCE(p_name_native, '')) = '' THEN
    PERFORM public.door_refuse('nameRequired');
  END IF;

  SELECT COALESCE(array_agg(DISTINCT upper(btrim(c))), '{}'::text[]) INTO v_countries
    FROM unnest(COALESCE(p_country_codes, '{}'::text[])) AS c
   WHERE btrim(c) <> '';

  v_sort := public.next_language_sort();

  INSERT INTO public.languages (code, name_en, name_native, rtl, sort, country_codes)
  VALUES (v_code, btrim(p_name_en), btrim(p_name_native), COALESCE(p_rtl, false),
          v_sort, v_countries)
  ON CONFLICT (code) DO UPDATE
    SET name_en = EXCLUDED.name_en, name_native = EXCLUDED.name_native,
        rtl = EXCLUDED.rtl, country_codes = EXCLUDED.country_codes,
        updated_at = now();

  PERFORM public.log_audit('translation.language_upsert', 'languages', v_code,
    jsonb_build_object('lang', v_code, 'action', 'upsert', 'machine', false,
                       'countries', to_jsonb(v_countries)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_upsert_language', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure) IS DISTINCT FROM 'e533427c440734287e113f3d2190881d' THEN
    RAISE EXCEPTION 'post-check: admin_upsert_language did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) IS
  'F1-3 on the door shell (DEC-333): adds or renames a language behind door_context(staff, languages:create|update, staff_config, global — languages are configuration, DEC-383); refuses badValue:code / nameRequired; audits translation.language_upsert; answers {ok:true}.';

-- admin_set_language_flags(text,boolean,boolean): door_context translations:manage -> languages:update; live body md5 ab7993b06e8f156b6bd4599322bf1d9d -> ba08d361f0d347ed40c776e86c282fa9 (from 20261114114100_c2dc755f-2fd5-4da6-acd2-d9bd4ee5193d.sql:151)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_language_flags(text,boolean,boolean)'::regprocedure) IS DISTINCT FROM 'ab7993b06e8f156b6bd4599322bf1d9d' THEN
    RAISE EXCEPTION 'pre-check: admin_set_language_flags is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_set_language_flags(p_code text, p_enabled_admin boolean, p_enabled_public boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_base text; v_total bigint; v_approved bigint; v_is_base boolean;
BEGIN
  PERFORM public.door_context('staff', 'languages', 'update', 'staff_config', NULL, 'global');

  SELECT l.is_base INTO v_is_base FROM public.languages l WHERE l.code = p_code;
  IF NOT FOUND THEN PERFORM public.door_refuse('badLanguage'); END IF;
  SELECT l.code INTO v_base FROM public.languages l WHERE l.is_base LIMIT 1;

  -- U4i ⑦: 'zxa' is the reserved pseudo-localization row (layout QA only).
  IF p_enabled_public AND p_code = public.language_code('pseudo') THEN
    PERFORM public.door_refuse('pseudoLanguage');
  END IF;

  IF p_enabled_public AND NOT v_is_base THEN
    SELECT count(*) INTO v_total
      FROM public.ui_translations t
     WHERE t.lang_code = v_base AND NOT t.orphaned;
    IF v_total = 0 THEN
      PERFORM public.door_refuse('catalogEmpty');
    END IF;
    SELECT count(*) INTO v_approved
      FROM public.ui_translations t
     WHERE t.lang_code = p_code AND t.status = 'approved'
       AND t.value IS NOT NULL AND NOT t.orphaned;
    IF v_approved < v_total THEN
      PERFORM public.door_refuse('notFullyApproved', (v_total - v_approved)::text);
    END IF;
  END IF;

  UPDATE public.languages
     SET enabled_admin = COALESCE(p_enabled_admin, enabled_admin),
         enabled_public = COALESCE(p_enabled_public, enabled_public),
         updated_at = now()
   WHERE code = p_code;

  PERFORM public.log_audit('translation.language_flags', 'languages', p_code,
    jsonb_build_object('lang', p_code, 'action', 'flags', 'machine', false,
                       'enabled_admin', p_enabled_admin,
                       'enabled_public', p_enabled_public));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_language_flags', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_language_flags(text,boolean,boolean)'::regprocedure) IS DISTINCT FROM 'ba08d361f0d347ed40c776e86c282fa9' THEN
    RAISE EXCEPTION 'post-check: admin_set_language_flags did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_set_language_flags(text, boolean, boolean) IS
  'F1-3 on the door shell (DEC-333): sets a language''s admin and public flags behind door_context(staff, languages:update, staff_config, global); refuses badLanguage / pseudoLanguage / catalogEmpty / notFullyApproved:<remaining>; audits translation.language_flags; answers {ok:true}.';

-- admin_set_language_order(text[]): door_context translations:manage -> languages:update; live body md5 df9fdf14a3f1dc05e84da2275b9e73bc -> 72cafca10718e170f8ae6c853a87060b (from 20261114114100_c2dc755f-2fd5-4da6-acd2-d9bd4ee5193d.sql:208)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_language_order(text[])'::regprocedure) IS DISTINCT FROM 'df9fdf14a3f1dc05e84da2275b9e73bc' THEN
    RAISE EXCEPTION 'pre-check: admin_set_language_order is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_set_language_order(p_codes text[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.door_context('staff', 'languages', 'update', 'staff_config', NULL, 'global');
  PERFORM public.set_language_order_impl(p_codes);
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_language_order', 'staff_config', SQLERRM);
END $$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_language_order(text[])'::regprocedure) IS DISTINCT FROM '72cafca10718e170f8ae6c853a87060b' THEN
    RAISE EXCEPTION 'post-check: admin_set_language_order did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_set_language_order(text[]) IS
  'F1-3 on the door shell (DEC-333): orders the language roster behind door_context(staff, languages:update, staff_config, global); the impl refuses emptyList / badLanguage and audits translation.language_order; answers {ok:true}.';

-- admin_delete_language(text): door_context translations:manage -> languages:delete; live body md5 e0b17f0abad66980849d14f497f2bedb -> a9c869b7558a10ac1cd3dbd11c3fcf3b (from 20261114114100_c2dc755f-2fd5-4da6-acd2-d9bd4ee5193d.sql:84)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_language(text)'::regprocedure) IS DISTINCT FROM 'e0b17f0abad66980849d14f497f2bedb' THEN
    RAISE EXCEPTION 'pre-check: admin_delete_language is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_delete_language(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_is_base boolean; v_public boolean;
  c_assign bigint; c_ui bigint; c_entity bigint; c_rev bigint;
BEGIN
  PERFORM public.door_context('staff', 'languages', 'delete', 'staff_config', NULL, 'global');

  SELECT l.is_base, l.enabled_public INTO v_is_base, v_public
    FROM public.languages l WHERE l.code = p_code;
  IF NOT FOUND THEN PERFORM public.door_refuse('badLanguage'); END IF;

  IF v_is_base THEN
    PERFORM public.door_refuse('baseLanguage');
  END IF;
  IF v_public THEN
    PERFORM public.door_refuse('languagePublished');
  END IF;

  WITH d AS (
    DELETE FROM public.ui_translation_revisions WHERE lang_code = p_code RETURNING 1
  ) SELECT count(*) INTO c_rev FROM d;

  WITH d AS (
    DELETE FROM public.ui_translations WHERE lang_code = p_code RETURNING 1
  ) SELECT count(*) INTO c_ui FROM d;

  WITH d AS (
    DELETE FROM public.entity_translations WHERE lang_code = p_code RETURNING 1
  ) SELECT count(*) INTO c_entity FROM d;

  WITH d AS (
    DELETE FROM public.translator_languages WHERE lang_code = p_code RETURNING 1
  ) SELECT count(*) INTO c_assign FROM d;

  DELETE FROM public.languages WHERE code = p_code;

  PERFORM public.log_audit('translation.language_delete', 'languages', p_code,
    jsonb_build_object(
      'lang', p_code,
      'action', 'delete',
      'machine', false,
      'assignments', COALESCE(c_assign, 0),
      'ui_rows', COALESCE(c_ui, 0),
      'entity_rows', COALESCE(c_entity, 0),
      'revisions', COALESCE(c_rev, 0)
    ));

  RETURN jsonb_build_object(
    'code', p_code,
    'assignments', COALESCE(c_assign, 0),
    'ui_rows', COALESCE(c_ui, 0),
    'entity_rows', COALESCE(c_entity, 0),
    'revisions', COALESCE(c_rev, 0)
  );
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_delete_language', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_delete_language(text)'::regprocedure) IS DISTINCT FROM 'a9c869b7558a10ac1cd3dbd11c3fcf3b' THEN
    RAISE EXCEPTION 'post-check: admin_delete_language did not land as written';
  END IF;
END $post$;

-- admin_language_delete_preview(text): door_context translations:manage -> languages:delete; live body md5 24927e8ace52480ccff29ed2300264ba -> 93b11da6bc889f896e98f87e86fe9b92 (from 20261114114500_fedfce7d-18b0-409e-9ba2-d7f465ce3d2b.sql:326)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_language_delete_preview(text)'::regprocedure) IS DISTINCT FROM '24927e8ace52480ccff29ed2300264ba' THEN
    RAISE EXCEPTION 'pre-check: admin_language_delete_preview is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_language_delete_preview(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_is_base boolean; v_public boolean;
  c_assign bigint; c_ui bigint; c_entity bigint; c_rev bigint;
BEGIN
  PERFORM public.door_context('staff-reader', 'languages', 'delete', NULL, NULL, 'global');

  SELECT l.is_base, l.enabled_public INTO v_is_base, v_public
    FROM public.languages l WHERE l.code = p_code;
  IF NOT FOUND THEN PERFORM public.door_refuse('badLanguage'); END IF;

  SELECT count(*) INTO c_assign FROM public.translator_languages WHERE lang_code = p_code;
  SELECT count(*) INTO c_ui     FROM public.ui_translations       WHERE lang_code = p_code;
  SELECT count(*) INTO c_entity FROM public.entity_translations   WHERE lang_code = p_code;
  SELECT count(*) INTO c_rev    FROM public.ui_translation_revisions WHERE lang_code = p_code;

  RETURN jsonb_build_object(
    'code', p_code,
    'is_base', v_is_base,
    'enabled_public', v_public,
    'assignments', COALESCE(c_assign, 0),
    'ui_rows', COALESCE(c_ui, 0),
    'entity_rows', COALESCE(c_entity, 0),
    'revisions', COALESCE(c_rev, 0)
  );
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_language_delete_preview(text)'::regprocedure) IS DISTINCT FROM '93b11da6bc889f896e98f87e86fe9b92' THEN
    RAISE EXCEPTION 'post-check: admin_language_delete_preview did not land as written';
  END IF;
END $post$;

-- base_languages(): door_context legal:edit -> legal:view; live body md5 4b8a0ab32c1d68f85622d0dfe52a140d -> 1c822b9d30e243f8984b470d3578776f (from 20261114114600_c82190dd-d206-4a98-91c8-0d4d71d5a953.sql:225)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.base_languages()'::regprocedure) IS DISTINCT FROM '4b8a0ab32c1d68f85622d0dfe52a140d' THEN
    RAISE EXCEPTION 'pre-check: base_languages is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.base_languages()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path = public
AS $$
BEGIN
  PERFORM public.door_context('staff-reader', 'legal', 'view', NULL, NULL, 'global');
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('code', l.code, 'name_en', l.name_en, 'name_native', l.name_native)
                                    ORDER BY l.sort, l.code), '[]'::jsonb)
            FROM public.languages l
           WHERE l.enabled_admin AND NOT l.is_base AND l.code NOT IN (public.language_code('pair'), public.language_code('pseudo')));
END $$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.base_languages()'::regprocedure) IS DISTINCT FROM '1c822b9d30e243f8984b470d3578776f' THEN
    RAISE EXCEPTION 'post-check: base_languages did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.base_languages() IS
  'INC-850 / DEC-333: the enabled admin languages a legal draft may take beyond the base pair and the hidden pseudo tag — [{code, name_en, name_native}] — behind door_context(staff-reader, legal, view).';

-- admin_name_check_clear(uuid,text,text,text): door_context profiles:update -> name_checks:review; live body md5 f11f36b3c22e3221f9a11cc1157da9ff -> 0062dfac379031dffab773f64bd0c5ac (from 20261118012700_dcd3867e-e839-4780-8308-6bb9a66bf0b8.sql:104)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_name_check_clear(uuid,text,text,text)'::regprocedure) IS DISTINCT FROM 'f11f36b3c22e3221f9a11cc1157da9ff' THEN
    RAISE EXCEPTION 'pre-check: admin_name_check_clear is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_name_check_clear(p_profile uuid, p_subject text, p_text text, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_text   text := lower(btrim(coalesce(p_text, '')));
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_row    record;
BEGIN
  PERFORM public.door_context('staff', 'name_checks', 'review', 'staff_moderation', NULL, 'global');
  IF p_profile IS NULL OR p_subject IS NULL OR v_text = '' THEN PERFORM public.door_refuse('badValue', 'name'); END IF;
  IF v_reason IS NOT NULL AND char_length(v_reason) > 500 THEN PERFORM public.door_refuse('badValue', 'reason'); END IF;
  SELECT c.state, c.checked_text, c.imitates_of INTO v_row
    FROM public.name_checks c
   WHERE c.profile_id = p_profile AND c.subject = p_subject
   FOR UPDATE;
  IF NOT FOUND OR v_row.state NOT IN ('imitates', 'needs_review') OR v_row.checked_text IS DISTINCT FROM v_text THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'stale');
  END IF;
  UPDATE public.name_checks SET state = 'clean', since = now(), unusable_streak = 0
   WHERE profile_id = p_profile AND subject = p_subject;
  PERFORM public.log_audit('name_check.cleared', 'profiles', p_profile::text,
    jsonb_build_object('subject', p_subject, 'text', v_text,
                       'old', jsonb_build_object('state', v_row.state, 'of', v_row.imitates_of),
                       'new', jsonb_build_object('state', 'clean'),
                       'reason', v_reason));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_name_check_clear', 'staff_moderation', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_name_check_clear(uuid,text,text,text)'::regprocedure) IS DISTINCT FROM '0062dfac379031dffab773f64bd0c5ac' THEN
    RAISE EXCEPTION 'post-check: admin_name_check_clear did not land as written';
  END IF;
END $post$;

-- admin_name_check_list(timestamp with time zone,uuid,integer): door_context listings:view -> name_checks:view; live body md5 ab24f20bf4a8e06801abb86fe6aa2d29 -> 91fce20a409d91d866d42eb2f0b21ce8 (from 20261118012900_14117b17-8154-4c64-8cb3-0c1750236627.sql:218)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_name_check_list(timestamp with time zone,uuid,integer)'::regprocedure) IS DISTINCT FROM 'ab24f20bf4a8e06801abb86fe6aa2d29' THEN
    RAISE EXCEPTION 'pre-check: admin_name_check_list is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_name_check_list(p_after_since timestamp with time zone DEFAULT NULL::timestamp with time zone, p_after_profile uuid DEFAULT NULL::uuid, p_limit integer DEFAULT 50)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'name_checks', 'view', NULL, NULL, 'global');
  RETURN public.name_check_queue_page(p_after_since, p_after_profile, p_limit,
                                      public.has_permission(auth.uid(), 'profiles', 'view'), NULL);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_name_check_list(timestamp with time zone,uuid,integer)'::regprocedure) IS DISTINCT FROM '91fce20a409d91d866d42eb2f0b21ce8' THEN
    RAISE EXCEPTION 'post-check: admin_name_check_list did not land as written';
  END IF;
END $post$;

-- admin_name_check_summary(): door_context listings:view -> name_checks:view; live body md5 adae2b5cf2860813cef052e8d9ac76a0 -> 1b26b236ce5b5aabf3313d626a313db2 (from 20261118012900_14117b17-8154-4c64-8cb3-0c1750236627.sql:233)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_name_check_summary()'::regprocedure) IS DISTINCT FROM 'adae2b5cf2860813cef052e8d9ac76a0' THEN
    RAISE EXCEPTION 'pre-check: admin_name_check_summary is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_name_check_summary()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.door_context('staff-reader', 'name_checks', 'view', NULL, NULL, 'global');
  RETURN (SELECT jsonb_build_object('unchecked', count(*), 'oldest_since', min(since))
            FROM public.name_checks WHERE state = 'unchecked');
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_name_check_summary()'::regprocedure) IS DISTINCT FROM '1b26b236ce5b5aabf3313d626a313db2' THEN
    RAISE EXCEPTION 'post-check: admin_name_check_summary did not land as written';
  END IF;
END $post$;

-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) TO authenticated;
GRANT ALL ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) TO service_role;
REVOKE ALL ON FUNCTION public.admin_set_language_flags(text, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_language_flags(text, boolean, boolean) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_set_language_order(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_language_order(text[]) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_delete_language(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_language(text) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_language_delete_preview(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_language_delete_preview(text) TO authenticated;
REVOKE ALL ON FUNCTION public.base_languages() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.base_languages() TO authenticated;
GRANT ALL ON FUNCTION public.base_languages() TO service_role;
REVOKE ALL ON FUNCTION public.admin_name_check_clear(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_name_check_clear(uuid, text, text, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_name_check_clear(uuid, text, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_name_check_list(timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_name_check_list(timestamp with time zone, uuid, integer) TO authenticated;
GRANT ALL ON FUNCTION public.admin_name_check_list(timestamp with time zone, uuid, integer) TO service_role;
REVOKE ALL ON FUNCTION public.admin_name_check_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_name_check_summary() TO authenticated;
GRANT ALL ON FUNCTION public.admin_name_check_summary() TO service_role;

INSERT INTO public.migration_marks (version) VALUES ('20261201160400') ON CONFLICT DO NOTHING;
