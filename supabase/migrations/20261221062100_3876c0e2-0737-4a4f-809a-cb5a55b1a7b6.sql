-- Cursor stage 5, lane C-2, file 7 of 7 — THE UUID READER (ruling 1 of stop 1, decision 4; brief contract 4; INC-447).
--   Two readers join the four of file 1, in their form (IMMUTABLE, search_path public, closed to PUBLIC, anon and authenticated, open to the service role):
--     json_uuid(p_json jsonb, p_key text) uuid: an absent key and a JSON null answer NULL; a string of exactly the one hyphenated shape (8-4-4-4-12 hex digits,
--     either case; the repository's UUID_RE) answers the uuid; a value of any other shape (a number, a boolean, an array, an object, braces, no hyphens, a
--     space) refuses through door_refuse('badShape', p_key).
--     json_uuid_array(p_json jsonb, p_key text) uuid[]: an absent key and a JSON null answer NULL; a JSON array whose every element is such a string answers
--     the uuids in order (an empty array answers an empty array); anything else, an element that is no uuid string (a JSON null among them) included,
--     refuses through door_refuse('badShape', p_key).
--   One function is redeclared whole as CREATE OR REPLACE (same arguments, result, flags; REVOKE restated). The new body is byte for byte the live one
--   (md5 read in the pre-check) but for the named changes, proved by the post-check (the new body with them put back has the old body's md5):
--     admin_edit_listing_core(uuid, jsonb, text, text): md5 6b523f048aa707d290b872ae936d9ea3 -> ecc1399ec229a84708fabc81672b29bd
--       1. the three casts of the staff door's category_id ((p_changes->>'category_id')::uuid) are read by json_uuid: a value of the wrong shape answers
--          badShape:category_id as the door's refusal, where a raw cast raised a database error;
--       2. the remove_photos ids (array_agg(DISTINCT x::uuid) over jsonb_array_elements_text) are read by json_uuid_array: a photo id of the wrong shape
--          answers badShape:remove_photos. (A JSON null element, which the old cast read as NULL and answered photoNotFound for, is now badShape too.)
--     The door above it (admin_edit_listing, md5 315d2d2c8c32de07802e10e37719fe31) is not touched.
-- Chained after file 6 (the mark 20261221080500); its own mark is the last line. Proofs: the readers case by case, then the staff door on scratch rows under a
-- sentinel rollback. CF-SQLC-1 judges the uuid forms from this file's stamp (scripts/conformance/migration-reader.ts, UUID_CAST_FLOOR). Law 11, law 12, law 13.
-- e2e-areas: admin-listings

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221080500') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7: the mark 20261221080500 must be applied first';
  END IF;
  IF to_regprocedure('public.json_uuid(jsonb,text)') IS NOT NULL OR to_regprocedure('public.json_uuid_array(jsonb,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7: a reader this file creates is already there';
  END IF;
  IF to_regprocedure('public.admin_edit_listing_core(uuid,jsonb,text,text)') IS NULL OR to_regprocedure('public.admin_edit_listing(uuid,jsonb,text,text)') IS NULL OR to_regprocedure('public.door_refuse(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7: a function this file redeclares or reads is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure) IS DISTINCT FROM '6b523f048aa707d290b872ae936d9ea3' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7: the live body of public.admin_edit_listing_core is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing(uuid,jsonb,text,text)'::regprocedure) IS DISTINCT FROM '315d2d2c8c32de07802e10e37719fe31' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7: the live body of public.admin_edit_listing is not the one this file leaves as it is';
  END IF;
  PERFORM set_config('s5c2f7.acl_c', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure), false);
END $pre$;

-- ------------------------------------------------------------ 1. THE TWO READERS
CREATE FUNCTION public.json_uuid(p_json jsonb, p_key text)
RETURNS uuid
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_val jsonb := p_json -> p_key;
  v_text text;
BEGIN
  -- An absent key and a JSON null are no value: the caller decides what that means.
  IF v_val IS NULL OR jsonb_typeof(v_val) = 'null' THEN RETURN NULL; END IF;
  IF jsonb_typeof(v_val) = 'string' THEN
    v_text := v_val #>> '{}';
    IF v_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN RETURN v_text::uuid; END IF;
  END IF;
  PERFORM public.door_refuse('badShape', p_key);
  RETURN NULL;
END $function$;
COMMENT ON FUNCTION public.json_uuid(jsonb, text) IS
  'A caller''s JSON value as a uuid: NULL when absent or null, the uuid when it is a string of the one hyphenated shape, badShape:<key> (door_refuse) when it is anything else (INC-447).';
REVOKE ALL ON FUNCTION public.json_uuid(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.json_uuid(jsonb, text) TO service_role;

CREATE FUNCTION public.json_uuid_array(p_json jsonb, p_key text)
RETURNS uuid[]
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_val  jsonb := p_json -> p_key;
  v_item jsonb;
  v_out  uuid[] := ARRAY[]::uuid[];
BEGIN
  IF v_val IS NULL OR jsonb_typeof(v_val) = 'null' THEN RETURN NULL; END IF;
  IF jsonb_typeof(v_val) = 'array' THEN
    FOR v_item IN SELECT e.value FROM jsonb_array_elements(v_val) AS e(value) LOOP
      IF jsonb_typeof(v_item) <> 'string'
         OR (v_item #>> '{}') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
        PERFORM public.door_refuse('badShape', p_key);
      END IF;
      v_out := v_out || (v_item #>> '{}')::uuid;
    END LOOP;
    RETURN v_out;
  END IF;
  PERFORM public.door_refuse('badShape', p_key);
  RETURN NULL;
END $function$;
COMMENT ON FUNCTION public.json_uuid_array(jsonb, text) IS
  'A caller''s JSON array of uuids: NULL when absent or null, the uuids in order when every element is a string of the one hyphenated shape, badShape:<key> (door_refuse) when it is anything else (INC-447).';
REVOKE ALL ON FUNCTION public.json_uuid_array(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.json_uuid_array(jsonb, text) TO service_role;

-- ------------------------------------------------------------ 2. THE STAFF EDIT, READING BY THEM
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
     AND public.json_uuid(p_changes, 'category_id') IS DISTINCT FROM v_prev.category_id
     AND coalesce(current_setting('app.listing_undo', true), '') <> 'on' THEN
    PERFORM public.door_refuse('categoryFixed');
  END IF;

  IF p_changes ? 'remove_photos' THEN
    IF jsonb_typeof(p_changes->'remove_photos') <> 'array' THEN
      PERFORM public.door_refuse('badValue', 'remove_photos');
    END IF;
    SELECT coalesce(array_agg(DISTINCT x), ARRAY[]::uuid[]) INTO v_photos
      FROM unnest(public.json_uuid_array(p_changes, 'remove_photos')) x;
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
    CASE WHEN p_changes ? 'category_id' THEN public.json_uuid(p_changes, 'category_id') ELSE v_prev.category_id END,
    CASE WHEN p_changes ? 'title' THEN p_changes->>'title' ELSE v_prev.title END,
    CASE WHEN p_changes ? 'description' THEN p_changes->>'description' ELSE v_prev.description END,
    v_prev.video_url,
    CASE WHEN p_changes ? 'attributes' THEN p_changes->'attributes' ELSE v_prev.attributes END,
    CASE WHEN p_changes ? 'price_mode' THEN p_changes->>'price_mode' ELSE v_prev.price_mode END,
    CASE WHEN p_changes ? 'price_amount' THEN public.json_numeric(p_changes, 'price_amount') ELSE v_prev.price_amount END,
    CASE WHEN p_changes ? 'price_currency' THEN public.json_currency(p_changes, 'price_currency') ELSE v_prev.price_currency END,
    CASE WHEN p_changes ? 'price_period' THEN p_changes->>'price_period' ELSE v_prev.price_period END,
    NULL, NULL, v_prev.contact_pref, v_prev.attributes,
    CASE WHEN p_changes ? 'price_bp' THEN public.json_integer(p_changes, 'price_bp') ELSE v_prev.price_bp END,
    CASE WHEN p_changes ? 'price_negotiable' THEN coalesce(public.json_boolean(p_changes, 'price_negotiable'), false)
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
    category_id      = CASE WHEN p_changes ? 'category_id' THEN public.json_uuid(p_changes, 'category_id') ELSE category_id END,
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

REVOKE ALL ON FUNCTION public.admin_edit_listing_core(uuid, jsonb, text, text) FROM PUBLIC, anon, authenticated, service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'ecc1399ec229a84708fabc81672b29bd' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 post: the live body of public.admin_edit_listing_core is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_uuid(p_changes, ''category_id'')', ''))) <> length('public.json_uuid(p_changes, ''category_id'')') * 3 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 post: change 1 of public.admin_edit_listing_core is not present 3 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '    SELECT coalesce(array_agg(DISTINCT x), ARRAY[]::uuid[]) INTO v_photos' || chr(10) || '      FROM unnest(public.json_uuid_array(p_changes, ''remove_photos'')) x' || chr(59) || '' || chr(10) || '', ''))) <> length('    SELECT coalesce(array_agg(DISTINCT x), ARRAY[]::uuid[]) INTO v_photos' || chr(10) || '      FROM unnest(public.json_uuid_array(p_changes, ''remove_photos'')) x' || chr(59) || '' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 post: change 2 of public.admin_edit_listing_core is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '    SELECT coalesce(array_agg(DISTINCT x), ARRAY[]::uuid[]) INTO v_photos' || chr(10) || '      FROM unnest(public.json_uuid_array(p_changes, ''remove_photos'')) x' || chr(59) || '' || chr(10) || '', '    SELECT coalesce(array_agg(DISTINCT x::uuid), ARRAY[]::uuid[]) INTO v_photos' || chr(10) || '      FROM jsonb_array_elements_text(p_changes->''remove_photos'') x' || chr(59) || '' || chr(10) || '');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_uuid(p_changes, ''category_id'')', '(p_changes->>''category_id'')::uuid');
  IF md5(v_src) IS DISTINCT FROM '6b523f048aa707d290b872ae936d9ea3' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 post: the body of public.admin_edit_listing_core differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS
--   (a) the objects: the two readers are IMMUTABLE, search_path public, closed to PUBLIC, anon and authenticated, open to the service role; the staff core's
--       grant state is the one it had when the file began; the door above it is untouched.
--   (b) the two readers, case by case: the value as sent (either case, written lower-case), NULL for an absent key, a JSON null and a document that is not
--       an object, and the one refusal badShape:<key> for every value of another shape (the key named is the key asked).
--   (c) the staff door (scratch rows, a sentinel rollback): {"category_id":"x"}, {"category_id":12}, {"remove_photos":["x"]} and
--       {"remove_photos":[<a uuid>, 7]} each answer badShape:<field>, write nothing (the ad, its revisions, the audit rows, the notices) and spend the
--       staff_moderation dial once; a well-formed photo id with no photo behind it still answers photoNotFound, a well-formed other category still
--       answers categoryFixed, and an edit that names the ad's own category (in capitals) with a new title applies.
DO $proof$
DECLARE
  v_u1      text := 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  v_u2      text := '11111111-2222-4333-8444-555555555555';
  v_sig     text;
  v_case    record;
  v_got     text;
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_r0      text;
  v_seller  uuid := gen_random_uuid();
  v_staff   uuid := gen_random_uuid();
  v_ct      text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_role    uuid;
  v_ad      uuid := gen_random_uuid();
  v_answer  jsonb;
  v_before  text;
  v_spent   numeric;
  v_n       integer;
  v_msg     text;
BEGIN
  -- (a)
  FOREACH v_sig IN ARRAY ARRAY['public.json_uuid(jsonb,text)', 'public.json_uuid_array(jsonb,text)'] LOOP
    IF (SELECT p.provolatile <> 'i' OR p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_sig::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_sig::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_sig::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_sig::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_sig::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (a): the flags or the grants of % differ', v_sig;
    END IF;
  END LOOP;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f7.acl_c') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 proof: the grant state of admin_edit_listing_core is not the one it had when the file began (it was %)', current_setting('s5c2f7.acl_c');
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing(uuid,jsonb,text,text)'::regprocedure) IS DISTINCT FROM '315d2d2c8c32de07802e10e37719fe31' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (a): the staff door''s body changed';
  END IF;

  -- (b) the placeholders @1 and @2 stand for the two uuids above
  FOR v_case IN SELECT * FROM (VALUES
      ('uuid', '{"a":"@1"}',                  '@1'),
      ('uuid', '{"a":"AAAAAAAA-BBBB-4CCC-8DDD-EEEEEEEEEEEE"}', '@1'),
      ('uuid', '{"a":null}',                  'null'),
      ('uuid', '{}',                          'null'),
      ('uuid', '[1]',                         'null'),
      ('uuid', '{"b":"@1"}',                  'null'),
      ('uuid', '{"a":"abc"}',                 'badShape:a'),
      ('uuid', '{"a":""}',                    'badShape:a'),
      ('uuid', '{"a":5}',                     'badShape:a'),
      ('uuid', '{"a":true}',                  'badShape:a'),
      ('uuid', '{"a":["@1"]}',                'badShape:a'),
      ('uuid', '{"a":{}}',                    'badShape:a'),
      ('uuid', '{"a":"{@1}"}',                'badShape:a'),
      ('uuid', '{"a":"aaaaaaaabbbb4ccc8dddeeeeeeeeeeee"}', 'badShape:a'),
      ('uuid', '{"a":"aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeeg"}', 'badShape:a'),
      ('uuid', '{"a":" @1"}',                 'badShape:a'),
      ('uuid', '{"a":"@1 "}',                 'badShape:a'),
      ('uuid_array', '{"a":[]}',              '{}'),
      ('uuid_array', '{"a":["@1"]}',          '{@1}'),
      ('uuid_array', '{"a":["@1","@2"]}',     '{@1,@2}'),
      ('uuid_array', '{"a":["@2","@1","@2"]}', '{@2,@1,@2}'),
      ('uuid_array', '{"a":["AAAAAAAA-BBBB-4CCC-8DDD-EEEEEEEEEEEE"]}', '{@1}'),
      ('uuid_array', '{"a":null}',            'null'),
      ('uuid_array', '{}',                    'null'),
      ('uuid_array', '[1]',                   'null'),
      ('uuid_array', '{"a":"@1"}',            'badShape:a'),
      ('uuid_array', '{"a":{}}',              'badShape:a'),
      ('uuid_array', '{"a":5}',               'badShape:a'),
      ('uuid_array', '{"a":true}',            'badShape:a'),
      ('uuid_array', '{"a":["@1","abc"]}',    'badShape:a'),
      ('uuid_array', '{"a":["abc","@1"]}',    'badShape:a'),
      ('uuid_array', '{"a":["@1",5]}',        'badShape:a'),
      ('uuid_array', '{"a":[null]}',          'badShape:a'),
      ('uuid_array', '{"a":[["@1"]]}',        'badShape:a'),
      ('uuid_array', '{"a":[""]}',            'badShape:a'),
      ('uuid_array', '{"a":[true]}',          'badShape:a')
    ) AS t(kind, doc, expect)
  LOOP
    v_got := NULL;
    BEGIN
      v_got := CASE v_case.kind
        WHEN 'uuid'       THEN coalesce(public.json_uuid(replace(replace(v_case.doc, '@1', v_u1), '@2', v_u2)::jsonb, 'a')::text, 'null')
        WHEN 'uuid_array' THEN coalesce(public.json_uuid_array(replace(replace(v_case.doc, '@1', v_u1), '@2', v_u2)::jsonb, 'a')::text, 'null')
      END;
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
    END;
    IF v_got IS DISTINCT FROM replace(replace(v_case.expect, '@1', v_u1), '@2', v_u2) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (b): % of % answered %, expected %', v_case.kind, v_case.doc, v_got, v_case.expect;
    END IF;
  END LOOP;
  -- the key named in the refusal is the key asked
  BEGIN
    PERFORM public.json_uuid('{"category_id":"x"}'::jsonb, 'category_id');
    RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (b): a malformed uuid was not refused';
  EXCEPTION WHEN SQLSTATE 'P0D01' THEN
    GET STACKED DIAGNOSTICS v_got = MESSAGE_TEXT;
    IF v_got IS DISTINCT FROM 'badShape:category_id' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (b): the refusal named % and not the key asked', v_got;
    END IF;
  END;

  -- (c)
  v_ct := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text;
  BEGIN
    v_tag := 'e2e-mig-s5c2f7-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 7 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_seller, v_tag || '-seller@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_staff, v_tag || '-staff@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    VALUES (v_staff, 'staff_moderation', 1000), (v_staff, 'staff_config', 1000);
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id = v_seller AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller', seller_alias = 'Scratch Alpha ' || substr(v_hex, 1, 6)
     WHERE p.user_id = v_seller AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 50, included_reach = v_r0;
    -- the staff caller: listings:enforce, a verified factor and a session that used it just now
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-st', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id
      FROM (VALUES ('listings', 'enforce')) AS t(res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof: the permission of the scratch staff role is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-st', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    -- the seller's live ad
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' ad', 'scratch description of the ad', v_code, 'active', now(), now(),
            now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);

    -- what a refusal must leave as it was: the ad's row, its revisions, the audit rows of the ad and of the staff caller, its notices
    CREATE FUNCTION pg_temp.s5_snap(p_ad uuid, p_actors uuid[]) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '#'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '#'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text OR a.actor_id = ANY (p_actors))::text || '#'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.listing_id = p_ad)::text)
    $snap$;
    CREATE FUNCTION pg_temp.s5_spent(p_user uuid, p_action text) RETURNS numeric LANGUAGE sql AS $spent$
      SELECT coalesce(sum(rl.count), 0) FROM public.rate_limits rl WHERE rl.key = p_user::text AND rl.action = p_action
    $spent$;
    REVOKE ALL ON FUNCTION pg_temp.s5_snap(uuid, uuid[]) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s5_spent(uuid, text) FROM PUBLIC;

    PERFORM set_config('request.jwt.claims', v_ct, true);
    -- a malformed field answers badShape:<field>, writes nothing and spends the dial once
    FOR v_case IN SELECT * FROM (VALUES
        (1, '{"category_id":"x"}'::jsonb, 'category_id'),
        (2, '{"category_id":12}'::jsonb, 'category_id'),
        (3, '{"remove_photos":["x"]}'::jsonb, 'remove_photos'),
        (4, jsonb_build_object('remove_photos', jsonb_build_array(gen_random_uuid()::text, 7)), 'remove_photos')) AS t(n, changes, field)
    LOOP
      v_before := pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]);
      v_spent := pg_temp.s5_spent(v_staff, 'staff_moderation');
      v_answer := public.admin_edit_listing(v_ad, v_case.changes, 'rules', NULL);
      IF (v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer -> 'refusals' -> 0 ->> 'detail')
           IS DISTINCT FROM ('false', 'badShape:' || v_case.field, 'badShape', v_case.field)
         OR pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]) IS DISTINCT FROM v_before
         OR pg_temp.s5_spent(v_staff, 'staff_moderation') IS DISTINCT FROM v_spent + 1 THEN
        RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (c): the staff door with % answered %, or wrote, or did not spend the staff_moderation dial once', v_case.changes, v_answer;
      END IF;
    END LOOP;
    -- a well-formed value still reaches the refusals it reached before
    v_answer := public.admin_edit_listing(v_ad, jsonb_build_object('remove_photos', jsonb_build_array(gen_random_uuid()::text)), 'rules', NULL);
    IF (v_answer ->> 'ok', v_answer ->> 'message') IS DISTINCT FROM ('false', 'photoNotFound') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (c): a well-formed photo id with no photo answered %', v_answer;
    END IF;
    v_answer := public.admin_edit_listing(v_ad, jsonb_build_object('category_id', upper(gen_random_uuid()::text)), 'rules', NULL);
    IF (v_answer ->> 'ok', v_answer ->> 'message') IS DISTINCT FROM ('false', 'categoryFixed') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (c): a well-formed other category answered %', v_answer;
    END IF;
    -- the ad's own category, in capitals, with a new title applies
    v_answer := public.admin_edit_listing(v_ad, jsonb_build_object('category_id', upper(v_cat::text), 'title', v_tag || ' renamed'), 'rules', NULL);
    IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
       OR (SELECT l.title || '#' || l.category_id::text FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_tag || ' renamed#' || v_cat::text THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 7 proof (c): the ad''s own category with a new title did not apply: %', v_answer;
    END IF;

    RAISE EXCEPTION 'cursor-s5-c2-file-7-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-s5-c2-file-7-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s5c2f7-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_staff) OR email LIKE 'e2e-mig-s5c2f7-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s5c2f7-%') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 7 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221140000') ON CONFLICT DO NOTHING;
