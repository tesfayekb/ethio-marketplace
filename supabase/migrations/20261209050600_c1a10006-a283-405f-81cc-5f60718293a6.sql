-- Cursor lane C-1, file 6 of 7 — THE MEANING DOOR KEEPS A PINNED CODE'S TEXT, THE EDIT CORE REFUSES A HELD AD, THE TWO UPSERTS TAKE THEIR CODE'S LOCK, AND THE
-- LINT NAMES THE NOTE COLUMN (brief docs/governance/briefs/cursor-c1.md, Parts B and C; INC-1541, INC-1545 (DEC-455), INC-1549, INC-1550).
--   Each function is redeclared whole as CREATE OR REPLACE (same arguments, result, flags; the grants and revokes restated, the proof reading each
--   function's grant state against the one it had when this file began). Each new body is byte for byte the live one (md5s read in the pre-check) but
--   for the named changes, each proved by the post-check: the new body with the changes put back has the old body's md5.
--   admin_set_screening_meaning, old md5 1d9314f83187c87be04568dce28d8d19, new md5 34c42a76923de6509f0262121141e76f:
--     1. a pinned code whose refuses holds text answers badValue:refuses when the write would make it empty, before the update (the floor, file 2,
--        refuses the same write with pinnedCode: the door says it first, in the words a person can mend; no new door code).
--   admin_edit_listing_core, old md5 e374b8bbb201f24497fcdf01b10910a5, new md5 cb609a86a5d68b74fd0ee6423670b1e7:
--     2. a held ad answers postingHeld, after the not-found and removed refusals and before the ownership refusal and any read of the change.
--   admin_upsert_country, old md5 f5484646c7dba7950f2e6b1b163da022, new md5 a036d5866f09a6b8564468d4b21d2f82; admin_upsert_language, old md5 e533427c440734287e113f3d2190881d, new md5 f3e0546c4f92bd80afba961593137973:
--     3. pg_advisory_xact_lock on the hash of the table's name and the code, as the first act on the code, before the existence read that chooses
--        create or update and so before door_context (a lock waits, never fails open; it is released with the transaction).
--   security_lints, old md5 4786ac7af0fdd20ebfc5c2f864b3f5c3, new md5 c27f2d3efcd2c9ac7d907e75c0fc72e3:
--     4. the lint translation_ai_mark_writers also counts a function that names the note column (split in its text as the other column is), beyond the
--        two verdicts and the table trigger already named and beyond the two readers that list the column (admin_list_translations,
--        admin_list_entity_translations, named in the exclusion).
-- K4: the proof's scratch country, language, policy codes and ads are the proof's own, recorded here. Chained after file 5 (the mark 20261209070400); its own
-- mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209070400') THEN
    RAISE EXCEPTION 'cursor-c1 file 6: the mark 20261209070400 must be applied first';
  END IF;
  IF to_regprocedure('public.admin_set_screening_meaning(text,text,text,text)') IS NULL OR to_regprocedure('public.admin_edit_listing_core(uuid,jsonb,text,text)') IS NULL OR to_regprocedure('public.admin_upsert_country(text,text,text,text,integer)') IS NULL OR to_regprocedure('public.admin_upsert_language(text,text,text,boolean,text[])') IS NULL OR to_regprocedure('public.security_lints()') IS NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 6: a function this file redeclares is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_screening_meaning(text,text,text,text)'::regprocedure)
     IS DISTINCT FROM '1d9314f83187c87be04568dce28d8d19' THEN
    RAISE EXCEPTION 'cursor-c1 file 6: the live body of public.admin_set_screening_meaning is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure)
     IS DISTINCT FROM 'e374b8bbb201f24497fcdf01b10910a5' THEN
    RAISE EXCEPTION 'cursor-c1 file 6: the live body of public.admin_edit_listing_core is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure)
     IS DISTINCT FROM 'f5484646c7dba7950f2e6b1b163da022' THEN
    RAISE EXCEPTION 'cursor-c1 file 6: the live body of public.admin_upsert_country is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure)
     IS DISTINCT FROM 'e533427c440734287e113f3d2190881d' THEN
    RAISE EXCEPTION 'cursor-c1 file 6: the live body of public.admin_upsert_language is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure)
     IS DISTINCT FROM '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
    RAISE EXCEPTION 'cursor-c1 file 6: the live body of public.security_lints is not the one this file redeclares';
  END IF;
  PERFORM set_config('c1f6.acl_me', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_set_screening_meaning(text,text,text,text)'::regprocedure), false);
  PERFORM set_config('c1f6.acl_co', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure), false);
  PERFORM set_config('c1f6.acl_cy', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure), false);
  PERFORM set_config('c1f6.acl_lg', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure), false);
  PERFORM set_config('c1f6.acl_sl', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure), false);
END $pre$;

CREATE OR REPLACE FUNCTION public.admin_set_screening_meaning(p_code text, p_refuses text, p_allows text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_refuses text := btrim(coalesce(p_refuses, ''));
  v_allows  text := btrim(coalesce(p_allows, ''));
  v_old     public.screening_policy%ROWTYPE;
BEGIN
  -- Stage 2 (B3), Part D: what a code refuses and what stays allowed beside it, edited as data (law 20). The policy door's gate: screening:policy
  -- with its second factor, the dial staff_config, global scope. It changes the two meaning columns and no other: no pin, kind or market moves here.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  SELECT * INTO v_old FROM public.screening_policy p WHERE p.code = p_code FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownCode'); END IF;
  IF char_length(v_refuses) > 600 OR v_refuses ~ '[[:cntrl:]]' THEN PERFORM public.door_refuse('badValue', 'refuses'); END IF;
  IF char_length(v_allows) > 600 OR v_allows ~ '[[:cntrl:]]' OR (v_allows <> '' AND v_refuses = '') THEN PERFORM public.door_refuse('badValue', 'allows'); END IF;
  -- INC-1541: a pinned code whose refuses holds text keeps text (the floor refuses it too); the door answers it first, in the words a person can mend
  IF v_old.pinned AND v_old.refuses <> '' AND v_refuses = '' THEN PERFORM public.door_refuse('badValue', 'refuses'); END IF;
  UPDATE public.screening_policy p SET refuses = v_refuses, allows = v_allows WHERE p.code = p_code;
  PERFORM public.log_audit('screening.policy_meaning', 'screening_policy', p_code,
    jsonb_build_object('code', p_code, 'reason', v_reason,
                       'old', jsonb_build_object('refuses', v_old.refuses, 'allows', v_old.allows),
                       'new', jsonb_build_object('refuses', v_refuses, 'allows', v_allows)));
  RETURN jsonb_build_object('ok', true, 'code', p_code);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_meaning', 'staff_config', SQLERRM);
END $function$;

COMMENT ON FUNCTION public.admin_set_screening_meaning(text, text, text, text) IS
  'Cursor stage 2 B3, cursor lane C-1: a code''s refuses and allows words, edited as data for screening:policy (second factor); a pinned code whose refuses holds text cannot have it made empty (badValue:refuses).';
REVOKE ALL ON FUNCTION public.admin_set_screening_meaning(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_meaning(text, text, text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_edit_listing_core(p_listing_id uuid, p_changes jsonb, p_reason text, p_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid      uuid := auth.uid();
  v_prev     public.listings%ROWTYPE;
  v_row      public.listings%ROWTYPE;
  v_key      text;
  v_note     text := nullif(btrim(coalesce(p_note, '')), '');
  v_val      jsonb;
  v_photos   uuid[] := ARRAY[]::uuid[];
  v_removed  jsonb := '[]'::jsonb;
  v_next     uuid;
  v_before   jsonb;
  v_after    jsonb;
  v_diff_a   jsonb := '{}'::jsonb;
  v_diff_b   jsonb := '{}'::jsonb;
  v_fields   text[];
BEGIN
  IF v_uid IS NULL THEN
    PERFORM public.door_refuse('notSignedIn');
  END IF;
  IF NOT public.has_permission(v_uid, 'listings', 'enforce') THEN
    PERFORM public.door_refuse('permissionDenied');
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE user_id = v_uid AND account_status = 'deactivated') THEN
    PERFORM public.door_refuse('accountDeactivated');
  END IF;
  PERFORM public.require_step_up_if_needed('listings', 'enforce');
  -- D141 — 'undo' is accepted only from admin_undo_listing_edit, which turns app.listing_undo on for its own call.
  IF p_reason IS NULL OR (p_reason NOT IN ('wrong_category','misleading','contact_in_text','photo','rules','other')
                          AND NOT (p_reason = 'undo' AND coalesce(current_setting('app.listing_undo', true), '') = 'on')) THEN
    PERFORM public.door_refuse('badValue', 'reason');
  END IF;
  IF p_reason = 'other' AND v_note IS NULL THEN
    PERFORM public.door_refuse('noteRequired');
  END IF;
  IF v_note IS NOT NULL AND char_length(v_note) > 500 THEN
    PERFORM public.door_refuse('noteTooLong');
  END IF;
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object' OR p_changes = '{}'::jsonb THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_changes) k LOOP
    IF v_key NOT IN ('title','description','category_id','attributes','price_mode','price_amount',
                     'price_currency','price_period','price_bp','price_negotiable','remove_photos') THEN
      PERFORM public.door_refuse('badValue', v_key);
    END IF;
  END LOOP;

  SELECT * INTO v_prev FROM public.listings WHERE id = p_listing_id FOR UPDATE;
  -- A draft is the seller's private work: it is not found here (D136).
  IF NOT FOUND OR v_prev.status = 'draft' THEN
    PERFORM public.door_refuse('listingNotFound');
  END IF;
  IF v_prev.status = 'removed' THEN
    PERFORM public.door_refuse('listingRemoved');
  END IF;
  -- INC-1545 (DEC-455): a held ad is the evidence the screening keeps; no edit of an enforcer reaches it
  IF v_prev.status = 'held' THEN
    PERFORM public.door_refuse('postingHeld');
  END IF;
  IF v_prev.seller_id = v_uid THEN
    PERFORM public.door_refuse('ownListing');
  END IF;
  -- D172 (the operator, 2026-10-14) — a posted ad's category is never changed. The undo door alone may put back a
  -- category that an edit made before D172 had moved: app.listing_undo is on only for its own call.
  IF p_changes ? 'category_id'
     AND (p_changes->>'category_id')::uuid IS DISTINCT FROM v_prev.category_id
     AND coalesce(current_setting('app.listing_undo', true), '') <> 'on' THEN
    PERFORM public.door_refuse('categoryFixed');
  END IF;

  IF p_changes ? 'remove_photos' THEN
    IF jsonb_typeof(p_changes->'remove_photos') <> 'array' THEN
      PERFORM public.door_refuse('badValue', 'remove_photos');
    END IF;
    SELECT coalesce(array_agg(DISTINCT x::uuid), ARRAY[]::uuid[]) INTO v_photos
      FROM jsonb_array_elements_text(p_changes->'remove_photos') x;
    IF EXISTS (SELECT 1 FROM unnest(v_photos) r(id)
                WHERE NOT EXISTS (SELECT 1 FROM public.listing_photos ph
                                   WHERE ph.id = r.id AND ph.listing_id = p_listing_id)) THEN
      PERFORM public.door_refuse('photoNotFound');
    END IF;
  END IF;

  -- The seller's content rules for what an admin can change (D140, DEC-173; INC-552): the category, the
  -- specifications, the price, the title and the description — validate_listing_draft through step 5, with every
  -- field the admin does not change read from the listing as it stands. The seller's own end date and places are not
  -- sent, and the contact step (7) is not reached: they are the seller's choices, judged when the seller saves.
  v_val := public.validate_listing_draft(v_prev.seller_id, 5::smallint,
    CASE WHEN p_changes ? 'category_id' THEN (p_changes->>'category_id')::uuid ELSE v_prev.category_id END,
    CASE WHEN p_changes ? 'title' THEN p_changes->>'title' ELSE v_prev.title END,
    CASE WHEN p_changes ? 'description' THEN p_changes->>'description' ELSE v_prev.description END,
    v_prev.video_url,
    CASE WHEN p_changes ? 'attributes' THEN p_changes->'attributes' ELSE v_prev.attributes END,
    CASE WHEN p_changes ? 'price_mode' THEN p_changes->>'price_mode' ELSE v_prev.price_mode END,
    CASE WHEN p_changes ? 'price_amount' THEN (p_changes->>'price_amount')::numeric ELSE v_prev.price_amount END,
    CASE WHEN p_changes ? 'price_currency' THEN (p_changes->>'price_currency')::char(3) ELSE v_prev.price_currency END,
    CASE WHEN p_changes ? 'price_period' THEN p_changes->>'price_period' ELSE v_prev.price_period END,
    NULL, NULL, v_prev.contact_pref, v_prev.attributes,
    CASE WHEN p_changes ? 'price_bp' THEN (p_changes->>'price_bp')::integer ELSE v_prev.price_bp END,
    CASE WHEN p_changes ? 'price_negotiable' THEN coalesce((p_changes->>'price_negotiable')::boolean, false)
         ELSE v_prev.price_negotiable END, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;

  -- ==== REQ-021 SCREENING GATEWAY (stage 2, DEC-145) ====
  -- The automatic screening call judges an admin's edit at this point, as it judges the seller's. Until stage 2
  -- nothing is called: the enforcer's edit is itself a human judgment, and a live listing stays live (D136).

  IF cardinality(v_photos) > 0 THEN
    SELECT coalesce(jsonb_agg(to_jsonb(ph) ORDER BY ph.display_order), '[]'::jsonb) INTO v_removed
      FROM public.listing_photos ph WHERE ph.listing_id = p_listing_id AND ph.id = ANY (v_photos);
    UPDATE public.listings SET cover_photo_id = NULL
     WHERE id = p_listing_id AND cover_photo_id = ANY (v_photos);
    -- The row goes; the file stays in storage until the listing's retention ends (the revision keeps its paths).
    DELETE FROM public.listing_photos WHERE listing_id = p_listing_id AND id = ANY (v_photos);
    SELECT ph.id INTO v_next FROM public.listing_photos ph
     WHERE ph.listing_id = p_listing_id ORDER BY ph.display_order LIMIT 1;
  END IF;

  UPDATE public.listings SET
    category_id      = CASE WHEN p_changes ? 'category_id' THEN (p_changes->>'category_id')::uuid ELSE category_id END,
    title            = v_val->>'title',
    description      = v_val->>'description',
    attributes       = v_val->'attrs',
    price_amount     = (v_val->>'price_amount')::numeric,
    price_currency   = (v_val->>'price_currency')::char(3),
    price_mode       = v_val->>'price_mode',
    price_period     = v_val->>'price_period',
    price_bp         = (v_val->>'price_bp')::integer,
    price_negotiable = coalesce((v_val->>'price_negotiable')::boolean, false),
    price_unit       = v_val->>'price_unit',
    price_unit_text  = v_val->>'price_unit_text',
    cover_photo_id   = CASE WHEN cardinality(v_photos) > 0 THEN coalesce(cover_photo_id, v_next) ELSE cover_photo_id END,
    updated_at       = now()
  WHERE id = p_listing_id
  RETURNING * INTO v_row;

  v_after  := to_jsonb(v_row) - 'search_tsv' - 'updated_at';
  v_before := to_jsonb(v_prev) - 'search_tsv' - 'updated_at';
  FOR v_key IN SELECT k FROM jsonb_object_keys(v_after) k LOOP
    IF (v_after->v_key) IS DISTINCT FROM (v_before->v_key) THEN
      v_diff_a := v_diff_a || jsonb_build_object(v_key, v_after->v_key);
      v_diff_b := v_diff_b || jsonb_build_object(v_key, v_before->v_key);
    END IF;
  END LOOP;
  IF jsonb_array_length(v_removed) > 0 THEN
    v_diff_b := v_diff_b || jsonb_build_object('photos_removed', v_removed);
    v_diff_a := v_diff_a || jsonb_build_object('photos_removed', to_jsonb(v_photos));
  END IF;

  -- The fields as the seller will read them.
  SELECT coalesce(array_agg(DISTINCT f ORDER BY f), ARRAY[]::text[]) INTO v_fields
    FROM (SELECT CASE
                   WHEN k = 'title' THEN 'title'
                   WHEN k = 'description' THEN 'description'
                   WHEN k = 'category_id' THEN 'category'
                   WHEN k = 'attributes' THEN 'specs'
                   WHEN k LIKE 'price%' THEN 'price'
                   WHEN k IN ('photos_removed','cover_photo_id') THEN 'photos'
                 END AS f
            FROM jsonb_object_keys(v_diff_a) k) g
   WHERE f IS NOT NULL;
  IF cardinality(v_fields) = 0 THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_prev.seller_id, 'edit', v_diff_b, v_diff_a, v_uid);
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (v_uid, 'listing.admin_edit', 'listing', p_listing_id::text,
            jsonb_strip_nulls(jsonb_build_object('fields', to_jsonb(v_fields), 'reason', p_reason, 'note', v_note)));
  INSERT INTO public.seller_notices (seller_id, listing_id, kind, fields, reason, note)
    VALUES (v_prev.seller_id, p_listing_id, 'admin_edit', v_fields, p_reason, v_note);

  -- Stage 2 — the enforcer's edit is a person's judgement (D136): an ad it leaves in front of visitors carries a person's pass for the new
  -- content. An ad in screening keeps its job; its changed content has a new fingerprint and is judged again.
  IF v_row.status IN ('active','reduced') THEN
    PERFORM public.screening_person_verdict('listing', p_listing_id, 'pass', v_uid);
  END IF;

  RETURN jsonb_build_object('ok', true, 'status', v_row.status, 'fields', to_jsonb(v_fields));
END $function$;

COMMENT ON FUNCTION public.admin_edit_listing_core(uuid, jsonb, text, text) IS
  'Cursor lane C-1: the staff edit core of admin_edit_listing and admin_undo_listing_edit; a held ad answers postingHeld (DEC-455: the ad stays as the screening''s evidence).';
REVOKE ALL ON FUNCTION public.admin_edit_listing_core(uuid, jsonb, text, text) FROM PUBLIC, anon, authenticated, service_role;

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
  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)
  PERFORM pg_advisory_xact_lock(hashtextextended('countries' || chr(31) || upper(coalesce(p_code, '')), 0));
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

COMMENT ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) IS
  'Cursor lane C-1: adds or changes a country; takes the code''s advisory lock before it reads whether the code exists, so the permission asked is the act done.';
REVOKE ALL ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_upsert_language(p_code text, p_name_en text, p_name_native text, p_rtl boolean DEFAULT false, p_country_codes text[] DEFAULT '{}'::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_code text; v_sort integer; v_countries text[];
BEGIN
  v_code := lower(btrim(COALESCE(p_code, '')));
  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)
  PERFORM pg_advisory_xact_lock(hashtextextended('languages' || chr(31) || v_code, 0));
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

COMMENT ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) IS
  'Cursor lane C-1: adds or changes a language; takes the code''s advisory lock before it reads whether the code exists, so the permission asked is the act done.';
REVOKE ALL ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_language(text, text, text, boolean, text[]) TO authenticated;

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
          -- INC-1550: the note column that carries the verdict's reading is named by the same writers, and by the two readers that list it
          AND (strpos(p.prosrc, 'ai_approved' || '_value') > 0 OR strpos(p.prosrc, 'ai' || '_note') > 0)
          AND p.proname NOT IN ('ui_translation_verdict', 'entity_translation_verdict', 'translation_ai_mark',
                                'admin_list_translations', 'admin_list_entity_translations')))
  );
$sl$;

COMMENT ON FUNCTION public.security_lints() IS
  'Cursor lane C-1: the security lints; translation_ai_mark_writers also counts a function that names the verdict note column.';
REVOKE ALL ON FUNCTION public.security_lints() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.security_lints() TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_set_screening_meaning(text,text,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '34c42a76923de6509f0262121141e76f' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- INC-1541: a pinned code whose refuses holds text keeps text (the floor refuses it too); the door answers it first, in the words a person can mend' || chr(10) || '  IF v_old.pinned AND v_old.refuses <> '''' AND v_refuses = '''' THEN PERFORM public.door_refuse(''badValue'', ''refuses''); END IF;' || chr(10) || '  UPDATE public.screening_policy p SET refuses = v_refuses, allows = v_allows WHERE p.code = p_code;' || chr(10) || '', ''))) <> 1 * length('  -- INC-1541: a pinned code whose refuses holds text keeps text (the floor refuses it too); the door answers it first, in the words a person can mend' || chr(10) || '  IF v_old.pinned AND v_old.refuses <> '''' AND v_refuses = '''' THEN PERFORM public.door_refuse(''badValue'', ''refuses''); END IF;' || chr(10) || '  UPDATE public.screening_policy p SET refuses = v_refuses, allows = v_allows WHERE p.code = p_code;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- INC-1541: a pinned code whose refuses holds text keeps text (the floor refuses it too); the door answers it first, in the words a person can mend' || chr(10) || '  IF v_old.pinned AND v_old.refuses <> '''' AND v_refuses = '''' THEN PERFORM public.door_refuse(''badValue'', ''refuses''); END IF;' || chr(10) || '  UPDATE public.screening_policy p SET refuses = v_refuses, allows = v_allows WHERE p.code = p_code;' || chr(10) || '', '  UPDATE public.screening_policy p SET refuses = v_refuses, allows = v_allows WHERE p.code = p_code;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '1d9314f83187c87be04568dce28d8d19' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'cb609a86a5d68b74fd0ee6423670b1e7' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF v_prev.status = ''removed'' THEN' || chr(10) || '    PERFORM public.door_refuse(''listingRemoved'');' || chr(10) || '  END IF;' || chr(10) || '  -- INC-1545 (DEC-455): a held ad is the evidence the screening keeps; no edit of an enforcer reaches it' || chr(10) || '  IF v_prev.status = ''held'' THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> 1 * length('  IF v_prev.status = ''removed'' THEN' || chr(10) || '    PERFORM public.door_refuse(''listingRemoved'');' || chr(10) || '  END IF;' || chr(10) || '  -- INC-1545 (DEC-455): a held ad is the evidence the screening keeps; no edit of an enforcer reaches it' || chr(10) || '  IF v_prev.status = ''held'' THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF v_prev.status = ''removed'' THEN' || chr(10) || '    PERFORM public.door_refuse(''listingRemoved'');' || chr(10) || '  END IF;' || chr(10) || '  -- INC-1545 (DEC-455): a held ad is the evidence the screening keeps; no edit of an enforcer reaches it' || chr(10) || '  IF v_prev.status = ''held'' THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '', '  IF v_prev.status = ''removed'' THEN' || chr(10) || '    PERFORM public.door_refuse(''listingRemoved'');' || chr(10) || '  END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'e374b8bbb201f24497fcdf01b10910a5' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'a036d5866f09a6b8564468d4b21d2f82' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)' || chr(10) || '  PERFORM pg_advisory_xact_lock(hashtextextended(''countries'' || chr(31) || upper(coalesce(p_code, '''')), 0));' || chr(10) || '  -- one door, two acts: adding a country asks create; changing one asks update' || chr(10) || '', ''))) <> 1 * length('  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)' || chr(10) || '  PERFORM pg_advisory_xact_lock(hashtextextended(''countries'' || chr(31) || upper(coalesce(p_code, '''')), 0));' || chr(10) || '  -- one door, two acts: adding a country asks create; changing one asks update' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)' || chr(10) || '  PERFORM pg_advisory_xact_lock(hashtextextended(''countries'' || chr(31) || upper(coalesce(p_code, '''')), 0));' || chr(10) || '  -- one door, two acts: adding a country asks create; changing one asks update' || chr(10) || '', '  -- one door, two acts: adding a country asks create; changing one asks update' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'f5484646c7dba7950f2e6b1b163da022' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'f3e0546c4f92bd80afba961593137973' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  v_code := lower(btrim(COALESCE(p_code, '''')));' || chr(10) || '  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)' || chr(10) || '  PERFORM pg_advisory_xact_lock(hashtextextended(''languages'' || chr(31) || v_code, 0));' || chr(10) || '', ''))) <> 1 * length('  v_code := lower(btrim(COALESCE(p_code, '''')));' || chr(10) || '  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)' || chr(10) || '  PERFORM pg_advisory_xact_lock(hashtextextended(''languages'' || chr(31) || v_code, 0));' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_code := lower(btrim(COALESCE(p_code, '''')));' || chr(10) || '  -- INC-1549: one writer of a code at a time, taken before the existence read that chooses create or update (released with the transaction)' || chr(10) || '  PERFORM pg_advisory_xact_lock(hashtextextended(''languages'' || chr(31) || v_code, 0));' || chr(10) || '', '  v_code := lower(btrim(COALESCE(p_code, '''')));' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'e533427c440734287e113f3d2190881d' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'c27f2d3efcd2c9ac7d907e75c0fc72e3' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '          -- INC-1550: the note column that carries the verdict''s reading is named by the same writers, and by the two readers that list it' || chr(10) || '          AND (strpos(p.prosrc, ''ai_approved'' || ''_value'') > 0 OR strpos(p.prosrc, ''ai'' || ''_note'') > 0)' || chr(10) || '          AND p.proname NOT IN (''ui_translation_verdict'', ''entity_translation_verdict'', ''translation_ai_mark'',' || chr(10) || '                                ''admin_list_translations'', ''admin_list_entity_translations'')))' || chr(10) || '', ''))) <> 1 * length('          -- INC-1550: the note column that carries the verdict''s reading is named by the same writers, and by the two readers that list it' || chr(10) || '          AND (strpos(p.prosrc, ''ai_approved'' || ''_value'') > 0 OR strpos(p.prosrc, ''ai'' || ''_note'') > 0)' || chr(10) || '          AND p.proname NOT IN (''ui_translation_verdict'', ''entity_translation_verdict'', ''translation_ai_mark'',' || chr(10) || '                                ''admin_list_translations'', ''admin_list_entity_translations'')))' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '          -- INC-1550: the note column that carries the verdict''s reading is named by the same writers, and by the two readers that list it' || chr(10) || '          AND (strpos(p.prosrc, ''ai_approved'' || ''_value'') > 0 OR strpos(p.prosrc, ''ai'' || ''_note'') > 0)' || chr(10) || '          AND p.proname NOT IN (''ui_translation_verdict'', ''entity_translation_verdict'', ''translation_ai_mark'',' || chr(10) || '                                ''admin_list_translations'', ''admin_list_entity_translations'')))' || chr(10) || '', '          AND strpos(p.prosrc, ''ai_approved'' || ''_value'') > 0' || chr(10) || '          AND p.proname NOT IN (''ui_translation_verdict'', ''entity_translation_verdict'', ''translation_ai_mark'')))' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
    RAISE EXCEPTION 'cursor-c1 file 6 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: each function's grant state is the one it had when the file began; each body is the one declared; the lock sits before the
--       existence read and before door_context in both upserts (a text position check).
--   (b) the meaning door: a pinned scratch code with text refuses an emptying write (badValue:refuses; the row and the audit rows as they were),
--       takes another text; a pinned code whose refuses is empty takes an empty write and text and then refuses an emptying write again; a code
--       that is not pinned is emptied.
--   (c) the edit core: a held scratch ad is refused with postingHeld, its row, its two photo rows, its revisions, notices and audit rows as they were;
--       an ad that is not held takes the same edit.
--   (d) the locks: a successful scratch call of each upsert holds its code's advisory lock in pg_locks (the key's two halves), the update path of
--       the same code works; the limit of the proof is that a refused call's lock goes with its subtransaction.
--   (e) the lint: the count of translation_ai_mark_writers is zero, a scratch function naming the note column makes it one, and dropping it returns
--       it to zero.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_su      uuid := gen_random_uuid();
  v_sr      uuid;
  v_ad_h    uuid;
  v_ad_r    uuid;
  v_ph1     uuid := gen_random_uuid();
  v_ph2     uuid := gen_random_uuid();
  v_ans     jsonb;
  v_msg2    text;
  v_before  text;
  v_lang    text;
  v_ccode   text := 'XW';
  v_key     bigint;
  v_n0      integer;
  v_src     text;
  v_pos_lock integer;
  v_pos_read integer;
  v_pos_door integer;
  v_audits  integer;
  v_row     public.screening_policy%ROWTYPE;
  v_tag6    text;
  v_sig     record;
BEGIN
  -- (a) the grant state of each function is the one it had when the file began; the lock sits first
  FOR v_sig IN SELECT * FROM (VALUES ('me', 'public.admin_set_screening_meaning(text,text,text,text)'), ('co', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'),
                                      ('cy', 'public.admin_upsert_country(text,text,text,text,integer)'), ('lg', 'public.admin_upsert_language(text,text,text,boolean,text[])'),
                                      ('sl', 'public.security_lints()')) AS t(tag, sig)
  LOOP
    IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
               has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
               has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = v_sig.sig::regprocedure)
       IS DISTINCT FROM current_setting('c1f6.acl_' || v_sig.tag) THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (a): the grant state of % differs from the one it had when the file began', v_sig.sig;
    END IF;
  END LOOP;
  IF has_function_privilege('anon', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('service_role', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_set_screening_meaning(text,text,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_upsert_country(text,text,text,text,integer)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.security_lints()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.security_lints()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.security_lints()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_upsert_language(text,text,text,boolean,text[])'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 proof (a): a grant is not the one the file restates';
  END IF;
  FOR v_sig IN SELECT * FROM (VALUES ('public.admin_upsert_language(text,text,text,boolean,text[])', 'languages', 'SELECT 1 FROM public.languages'),
                                      ('public.admin_upsert_country(text,text,text,text,integer)', 'countries', 'SELECT 1 FROM public.countries c')) AS t(sig, tbl, read)
  LOOP
    SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = v_sig.sig::regprocedure;
    v_pos_lock := strpos(v_src, 'pg_advisory_xact_lock(hashtextextended(''' || v_sig.tbl || ''' || chr(31)');
    v_pos_read := strpos(v_src, v_sig.read);
    v_pos_door := strpos(v_src, 'public.door_context(');
    IF v_pos_lock = 0 OR v_pos_read = 0 OR v_pos_door = 0 OR v_pos_lock > v_pos_read OR v_pos_lock > v_pos_door
       OR (length(v_src) - length(replace(v_src, 'pg_advisory_xact_lock', ''))) <> length('pg_advisory_xact_lock') THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (a): the lock of % is not once, before the existence read and before door_context (% / % / %)', v_sig.sig, v_pos_lock, v_pos_read, v_pos_door;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-c1f6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 6 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch markets' free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false), (v_code2, 50, v_r0, false);
    -- each scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.c1_ad(p_name text, p_code text, p_seller uuid, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = p_code AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-c1f6-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-c1f6 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, p_code, p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status = 'active' THEN now() END, CASE WHEN p_status = 'active' THEN now() END,
              CASE WHEN p_status = 'active' THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.c1_ad(text, text, uuid, text) FROM PUBLIC;
    -- a job's row as one text (a refusal leaves it as it was)
    CREATE FUNCTION pg_temp.c1_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.c1_snap(uuid) FROM PUBLIC;
    v_tag6 := v_tag;
    -- the staff caller: every permission the five doors ask, a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_su, v_tag || '-su@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_sr;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_sr, 'languages', 'create'), (v_sr, 'languages', 'update'), (v_sr, 'countries', 'create'), (v_sr, 'countries', 'update'),
                   (v_sr, 'screening', 'policy'), (v_sr, 'listings', 'enforce')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_sr) <> 6 THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof: a permission of the scratch role is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_su, v_sr, 'global');
    -- the staff caller's own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_su, 'staff_moderation', 1000), (v_su, 'staff_config', 1000);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_su, v_tag || '-su', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_su, v_su, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES (gen_random_uuid(), v_su, now(), now(), 'totp');
    CREATE FUNCTION pg_temp.c1_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.c1_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.c1_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.c1_service() FROM PUBLIC;
    -- an ad's state as one text: its row, its photos, its revisions, its notices and its audit rows
    CREATE FUNCTION pg_temp.c1_ls(p_ad uuid) RETURNS text LANGUAGE sql AS $ls$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '|'
                 || coalesce((SELECT string_agg(to_jsonb(ph)::text, ',' ORDER BY ph.id) FROM public.listing_photos ph WHERE ph.listing_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text)::text)
    $ls$;
    REVOKE ALL ON FUNCTION pg_temp.c1_ls(uuid) FROM PUBLIC;
    -- the advisory lock the key names, held by this session
    CREATE FUNCTION pg_temp.c1_locked(p_key bigint) RETURNS boolean LANGUAGE sql AS $lk$
      SELECT EXISTS (SELECT 1 FROM pg_locks k WHERE k.locktype = 'advisory' AND k.pid = pg_backend_pid() AND k.granted AND k.objsubid = 1
                        AND k.classid::bigint = ((p_key >> 32) & 4294967295) AND k.objid::bigint = (p_key & 4294967295))
    $lk$;
    REVOKE ALL ON FUNCTION pg_temp.c1_locked(bigint) FROM PUBLIC;

    -- (b) the meaning door
    PERFORM pg_temp.c1_service();
    INSERT INTO public.screening_policy (code, kind, refuses, allows, pinned) VALUES ('e2e_mig_c1_pin', 'severe', 'scratch refusal', 'scratch allowance', true);
    INSERT INTO public.screening_policy (code, kind, refuses, allows, pinned) VALUES ('e2e_mig_c1_pin0', 'severe', '', '', true);
    INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES ('e2e_mig_c1_free', 'rule', 'scratch refusal', 'scratch allowance');
    PERFORM pg_temp.c1_as(v_su);
    SELECT count(*) INTO v_audits FROM public.audit_log a WHERE a.action = 'screening.policy_meaning' AND a.entity_id LIKE 'e2e_mig_c1_%';
    SELECT * INTO v_row FROM public.screening_policy WHERE code = 'e2e_mig_c1_pin';
    v_ans := public.admin_set_screening_meaning('e2e_mig_c1_pin', '', '', 'scratch reason');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'false' OR v_ans ->> 'message' IS DISTINCT FROM 'badValue:refuses'
       OR (SELECT to_jsonb(p)::text FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_pin') IS DISTINCT FROM to_jsonb(v_row)::text
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_meaning' AND a.entity_id LIKE 'e2e_mig_c1_%') <> v_audits THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (b): the emptying of a pinned code answered % or changed the row or the audit rows', v_ans;
    END IF;
    v_ans := public.admin_set_screening_meaning('e2e_mig_c1_pin', 'another refusal', 'another allowance', 'scratch reason');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT p.refuses || '|' || p.allows FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_pin') IS DISTINCT FROM 'another refusal|another allowance'
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_meaning' AND a.entity_id LIKE 'e2e_mig_c1_%') <> v_audits + 1 THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (b): another text on a pinned code answered % or did not write its row and audit row', v_ans;
    END IF;
    v_ans := public.admin_set_screening_meaning('e2e_mig_c1_pin0', '', '', 'scratch reason');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (b): an empty write on a pinned code whose refuses is empty answered %', v_ans;
    END IF;
    v_ans := public.admin_set_screening_meaning('e2e_mig_c1_pin0', 'first text', '', 'scratch reason');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR (SELECT p.refuses FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_pin0') IS DISTINCT FROM 'first text' THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (b): text on a pinned code whose refuses was empty answered %', v_ans;
    END IF;
    v_ans := public.admin_set_screening_meaning('e2e_mig_c1_pin0', '', '', 'scratch reason');
    IF v_ans ->> 'message' IS DISTINCT FROM 'badValue:refuses' OR (SELECT p.refuses FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_pin0') IS DISTINCT FROM 'first text' THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (b): the emptying of a pinned code that took text answered %', v_ans;
    END IF;
    v_ans := public.admin_set_screening_meaning('e2e_mig_c1_free', '', '', 'scratch reason');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR (SELECT p.refuses || p.allows FROM public.screening_policy p WHERE p.code = 'e2e_mig_c1_free') IS DISTINCT FROM '' THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (b): a code that is not pinned was not emptied: %', v_ans;
    END IF;

    -- (c) the edit core: a held scratch ad with two photos, and one that is not held
    PERFORM pg_temp.c1_service();
    v_ad_h := pg_temp.c1_ad('held', v_code, v_seller, 'rejected');
    v_ad_r := pg_temp.c1_ad('free', v_code, v_seller, 'rejected');
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order)
    VALUES (v_ph1, v_ad_h, v_tag || '/1', '{}'::jsonb, 1), (v_ph2, v_ad_h, v_tag || '/2', '{}'::jsonb, 2);
    UPDATE public.listings SET status = 'held' WHERE id = v_ad_h;
    IF (SELECT l.status FROM public.listings l WHERE l.id = v_ad_h) IS DISTINCT FROM 'held' THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (c): the scratch ad could not be held';
    END IF;
    PERFORM pg_temp.c1_as(v_su);
    v_before := pg_temp.c1_ls(v_ad_h);
    BEGIN
      PERFORM public.admin_edit_listing_core(v_ad_h, jsonb_build_object('title', v_tag || ' changed', 'remove_photos', jsonb_build_array(v_ph1)), 'other', 'scratch');
      v_msg2 := 'answered';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      GET STACKED DIAGNOSTICS v_msg2 = MESSAGE_TEXT;
    END;
    IF v_msg2 IS DISTINCT FROM 'postingHeld' OR pg_temp.c1_ls(v_ad_h) IS DISTINCT FROM v_before
       OR (SELECT count(*) FROM public.listing_photos ph WHERE ph.listing_id = v_ad_h) <> 2 THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (c): the core answered % for a held ad, or changed the ad, its photos or its records', v_msg2;
    END IF;
    BEGIN
      PERFORM public.admin_edit_listing_core(v_ad_r, jsonb_build_object('title', v_tag || ' changed'), 'other', 'scratch');
      v_msg2 := 'answered';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      GET STACKED DIAGNOSTICS v_msg2 = MESSAGE_TEXT;
    END;
    IF v_msg2 IS DISTINCT FROM 'answered' OR (SELECT l.title FROM public.listings l WHERE l.id = v_ad_r) IS DISTINCT FROM v_tag || ' changed' THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (c): an ad that is not held was not edited: %', v_msg2;
    END IF;

    -- (d) the locks: a language and a country, created and then changed
    v_lang := 'zq' || translate(substr(v_hex, 1, 5), '0123456789', 'ghijkmnopr');
    v_key := hashtextextended('languages' || chr(31) || v_lang, 0);
    IF pg_temp.c1_locked(v_key) OR EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang) THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (d): the scratch language''s lock is held before the call, or the language exists';
    END IF;
    PERFORM pg_temp.c1_as(v_su);
    v_ans := public.admin_upsert_language(v_lang, v_tag, v_tag || ' native');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR NOT pg_temp.c1_locked(v_key)
       OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.name_en = v_tag) THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (d): the language was not created with its lock held: %', v_ans;
    END IF;
    v_ans := public.admin_upsert_language(v_lang, v_tag || ' two', v_tag || ' native');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = v_lang AND l.name_en = v_tag || ' two') THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (d): the language was not changed: %', v_ans;
    END IF;
    v_key := hashtextextended('countries' || chr(31) || v_ccode, 0);
    IF pg_temp.c1_locked(v_key) OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_ccode) THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (d): the scratch country''s lock is held before the call, or the country exists';
    END IF;
    v_ans := public.admin_upsert_country(lower(v_ccode), v_tag || ' land', NULL, NULL, NULL);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR NOT pg_temp.c1_locked(v_key)
       OR NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_ccode AND c.name_en = v_tag || ' land') THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (d): the country was not created with its lock held: %', v_ans;
    END IF;
    v_ans := public.admin_upsert_country(v_ccode, v_tag || ' land two', NULL, NULL, NULL);
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_ccode AND c.name_en = v_tag || ' land two') THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (d): the country was not changed: %', v_ans;
    END IF;

    -- (e) the lint, with a scratch function that names the note column (a body naming it; this block is a DO block, never a stored function, so the lint does not count it)
    PERFORM pg_temp.c1_service();
    SELECT (e ->> 'count')::integer INTO v_n0 FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers';
    IF v_n0 IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (e): the lint counts % before the scratch function (the premise is zero)', v_n0;
    END IF;
    CREATE FUNCTION public.e2e_mig_c1_note() RETURNS text LANGUAGE sql AS $note$ SELECT 'ai_note'::text $note$;
    REVOKE ALL ON FUNCTION public.e2e_mig_c1_note() FROM PUBLIC;
    IF (SELECT (e ->> 'count')::integer FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers') IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (e): the lint does not count a function that names the note column';
    END IF;
    DROP FUNCTION public.e2e_mig_c1_note();
    IF (SELECT (e ->> 'count')::integer FROM jsonb_array_elements(public.security_lints()) e WHERE e ->> 'name' = 'translation_ai_mark_writers') IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-c1 file 6 proof (e): the lint does not return to zero when the scratch function is gone';
    END IF;

    RAISE EXCEPTION 'cursor-c1-file-6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-c1-file-6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-c1f6-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_su) OR email LIKE 'e2e-mig-c1f6-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     OR to_regprocedure('pg_temp.c1_ad(text,text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 6 proof: the rollback left a scratch row';
  END IF;
  IF EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-c1f6-%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_c1_%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = 'XW')
     OR EXISTS (SELECT 1 FROM public.languages WHERE name_en LIKE 'e2e-mig-c1f6-%')
     OR to_regprocedure('public.e2e_mig_c1_note()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-c1f6-%') THEN
    RAISE EXCEPTION 'cursor-c1 file 6 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209070500') ON CONFLICT DO NOTHING;
