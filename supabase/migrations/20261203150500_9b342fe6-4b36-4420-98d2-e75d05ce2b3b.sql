-- Cursor stage 2, pull request A, part 1, file 6 of 6 — THE STATE LAW (brief docs/governance/briefs/cursor-stage2-a1.md, Part C, second half).
--   1. admin_edit_listing_core, redeclared whole (md5 before 91f8926e5c94cc2a56d14f06731ab8b7, after e374b8bbb201f24497fcdf01b10910a5): when the enforcer's edit leaves the ad
--      active or reduced it writes a person's verdict, the decision pass, for the new content (D136: the enforcer's edit is a person's
--      judgement). An ad in screening keeps its job: its changed content has a new fingerprint and is judged again.
--   2. set_listing_pin, redeclared whole (md5 before 3ed3aa2a32a01f557db05fa677b38050, after 735db2d566104270b501ca0ae884b408) — INC-1468: for an ad that is not a draft, a street or
--      directions line that differs from the stored one is refused notEditable:street_address or notEditable:directions before any write (the
--      code is edit_my_listing's); the pin itself still moves. A held ad leaves the statuses the door takes (pinNotEditable:held).
-- Chained after file 5 (the mark 20261203170400); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203170400') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 6: the mark 20261203170400 (cursor-stage2-a1, file 5) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_person_verdict(text,uuid,text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 6: the person verdict (file 5) must exist';
  END IF;
  -- the bodies this file redeclares are the ones live on ethio-prod and ethio-staging (read 3 Dec)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_edit_listing_core(uuid,jsonb,text,text)'))
     IS DISTINCT FROM '91f8926e5c94cc2a56d14f06731ab8b7'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
          WHERE p.oid = to_regprocedure('public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)')) IS DISTINCT FROM '3ed3aa2a32a01f557db05fa677b38050' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 6: a body this file redeclares is not the one it names';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the enforcer's edit, whole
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
REVOKE ALL ON FUNCTION public.admin_edit_listing_core(uuid, jsonb, text, text) FROM PUBLIC, anon, authenticated, service_role;

-- ------------------------------------------------------------ 2. the pin door, whole
CREATE OR REPLACE FUNCTION public.set_listing_pin(p_listing_id uuid, p_lat numeric DEFAULT NULL::numeric, p_lng numeric DEFAULT NULL::numeric, p_precision text DEFAULT NULL::text, p_street text DEFAULT NULL::text, p_zoom smallint DEFAULT NULL::smallint, p_directions text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_row    public.listings%ROWTYPE;
  v_lat    numeric;
  v_lng    numeric;
  v_prec   text;
  v_street text;
  v_dirs   text;
  v_zoom   smallint;
  v_before jsonb;
  v_after  jsonb;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');

  SELECT * INTO v_row FROM public.listings
   WHERE id = p_listing_id AND seller_id = v_uid;
  IF v_row.id IS NULL THEN PERFORM public.door_refuse('notYourListing'); END IF;

  -- Bundle 16 turn E2a (INC-631's rule) — a closed ad is edited like a live one. Stage 2 — a held ad is kept as evidence, out of its
  -- seller's hands (DEC-455).
  IF v_row.status NOT IN ('draft','active','reduced','closed','paused','rejected','expired') THEN
    PERFORM public.door_refuse('pinNotEditable', v_row.status);
  END IF;

  v_street := nullif(btrim(regexp_replace(
                regexp_replace(coalesce(p_street, ''), '[[:cntrl:]<>]', ' ', 'g'),
                '\s+', ' ', 'g')), '');
  IF v_street IS NOT NULL AND char_length(v_street) > 200 THEN
    PERFORM public.door_refuse('streetTooLong', char_length(v_street)::text);
  END IF;
  IF v_street IS NOT NULL AND public.attr_contact_like(v_street) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;

  -- step 5 / step 10 — the directions line is sanitised as the note is and
  -- refused with contactInNote under the same rule.
  v_dirs := nullif(btrim(regexp_replace(
              regexp_replace(coalesce(p_directions, ''), '[[:cntrl:]<>]', ' ', 'g'),
              '\s+', ' ', 'g')), '');
  IF v_dirs IS NOT NULL AND char_length(v_dirs) > 200 THEN
    PERFORM public.door_refuse('directionsTooLong', char_length(v_dirs)::text);
  END IF;
  IF v_dirs IS NOT NULL AND public.attr_contact_like(v_dirs) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;

  -- INC-1468 — the typed place lines of an ad that is not a draft change only through edit_my_listing, which sends them to review; the
  -- pin itself still moves here. Refused before any write, with the edit door's own code.
  IF v_row.status <> 'draft' THEN
    IF v_street IS DISTINCT FROM v_row.street_address THEN
      PERFORM public.door_refuse('notEditable', 'street_address');
    END IF;
    IF v_dirs IS DISTINCT FROM v_row.directions THEN
      PERFORM public.door_refuse('notEditable', 'directions');
    END IF;
  END IF;

  IF p_lat IS NULL OR p_lng IS NULL THEN
    v_lat := NULL; v_lng := NULL; v_prec := NULL; v_zoom := NULL;
  ELSE
    IF p_lat < -90 OR p_lat > 90 THEN
      PERFORM public.door_refuse('badLatitude', p_lat::text);
    END IF;
    IF p_lng < -180 OR p_lng > 180 THEN
      PERFORM public.door_refuse('badLongitude', p_lng::text);
    END IF;
    -- INC-963 — a pin's precision is known before it is stored: none sent is refused.
    IF p_precision IS NULL OR btrim(p_precision) = '' THEN
      PERFORM public.door_refuse('badPrecision', 'missing');
    END IF;
    v_prec := lower(btrim(p_precision));
    IF v_prec NOT IN ('exact','approx') THEN
      PERFORM public.door_refuse('badPrecision', v_prec);
    END IF;
    IF p_zoom IS NOT NULL AND (p_zoom < 3 OR p_zoom > 20) THEN
      PERFORM public.door_refuse('badZoom', p_zoom::text);
    END IF;
    v_lat := round(p_lat, 6);
    v_lng := round(p_lng, 6);
    -- A re-sent pin without a zoom keeps the zoom it was saved at.
    v_zoom := coalesce(p_zoom, CASE WHEN v_row.pin_lat IS NOT NULL THEN v_row.pin_zoom END);
  END IF;

  v_before := jsonb_build_object('pin_lat', v_row.pin_lat, 'pin_lng', v_row.pin_lng,
                                 'pin_precision', v_row.pin_precision, 'pin_zoom', v_row.pin_zoom,
                                 'street_address', v_row.street_address,
                                 'directions', v_row.directions);
  v_after  := jsonb_build_object('pin_lat', v_lat, 'pin_lng', v_lng,
                                 'pin_precision', v_prec, 'pin_zoom', v_zoom,
                                 'street_address', v_street,
                                 'directions', v_dirs);

  UPDATE public.listings
     SET pin_lat = v_lat, pin_lng = v_lng, pin_precision = v_prec, pin_zoom = v_zoom,
         street_address = v_street, directions = v_dirs,
         pin_show_lat = CASE WHEN v_lat IS NULL THEN NULL
                             WHEN v_prec = 'approx' THEN round(v_lat, 2)
                             ELSE v_lat END,
         pin_show_lng = CASE WHEN v_lng IS NULL THEN NULL
                             WHEN v_prec = 'approx' THEN round(v_lng, 2)
                             ELSE v_lng END,
         updated_at = now()
   WHERE id = p_listing_id;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
  VALUES (p_listing_id, v_uid, 'edit', v_before, v_after, v_uid);

  RETURN jsonb_build_object('ok', true) || v_after;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('set_listing_pin', 'revise', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.set_listing_pin(uuid, numeric, numeric, text, text, smallint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_listing_pin(uuid, numeric, numeric, text, text, smallint, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the two bodies are the ones this file names (md5); the flags and grants are as before.
--   (b) the enforcer's edit of a live or reduced ad writes the person's verdict (pass, the enforcer, the new content's fingerprint, rules_version
--       person); an ad in screening keeps its open job and gets no verdict; a rejected ad gets none; a refused edit writes none.
--   (c) the pin door on a live ad: the same lines with a moved pin move it; a changed street, a changed directions line and a cleared street are
--       each refused notEditable:<line>, counted by the door shell, leaving the ad and its revisions as they were; a held ad is refused
--       pinNotEditable:held; on a draft the lines change as they did. Each refusal is the door's answer, not an error.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_r0      text;
  v_a       uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
  v_cs      text;
  v_role    uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_live    uuid := gen_random_uuid();
  v_red     uuid := gen_random_uuid();
  v_scr     uuid := gen_random_uuid();
  v_rej     uuid := gen_random_uuid();
  v_held    uuid := gen_random_uuid();
  v_draft   uuid := gen_random_uuid();
  v_pinlive uuid := gen_random_uuid();
  v_all     uuid[];
  v_fp      text;
  v_before  text;
  v_after   text;
  v_got     text;
  v_n       bigint;
  v_case    record;
  v_answer  jsonb;
  v_pv      public.screening_verdicts%ROWTYPE;
  v_msg     text;
  v_fn      text;
  v_want    text;
BEGIN
  -- (a)
  FOR v_fn, v_want IN VALUES
    ('public.admin_edit_listing_core(uuid,jsonb,text,text)', 'e374b8bbb201f24497fcdf01b10910a5'),
    ('public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)', '735db2d566104270b501ca0ae884b408')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_want
       OR (SELECT p.proconfig::text FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM '{search_path=public}'
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (a): % is not the body this file names, or its search path or grants differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.prosecdef FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure)
     OR has_function_privilege('authenticated', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('service_role', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef FROM pg_proc p WHERE p.oid = 'public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)'::regprocedure)
     OR NOT has_function_privilege('authenticated', 'public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (a): the flags or grants of the two functions differ from before';
  END IF;

  v_tag := 'e2e-mig-s2a6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_cs := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
  v_all := ARRAY[v_live, v_red, v_scr, v_rej, v_held, v_draft, v_pinlive];
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_s]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, d, 1000 FROM unnest(ARRAY[v_a, v_s]) u, unnest(ARRAY['post', 'revise', 'staff_moderation']) d;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'listings' AND p.action = 'enforce';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof: the permission listings:enforce is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');

    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, street_address, directions)
    SELECT t.id, v_a, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of ' || t.name, v_code, t.status,
           CASE WHEN t.status IN ('active', 'reduced') THEN now() END, CASE WHEN t.status IN ('active', 'reduced') THEN now() END,
           CASE WHEN t.status IN ('active', 'reduced') THEN now() + interval '10 days' END, 'free', 'Old street', 'Old directions'
      FROM (VALUES (v_live, 'live', 'active'), (v_red, 'red', 'reduced'), (v_scr, 'scr', 'screening'), (v_rej, 'rej', 'rejected'),
                   (v_held, 'held', 'held'), (v_draft, 'draft', 'draft'), (v_pinlive, 'pinlive', 'active')) AS t(id, name, status);

    -- (b) the enforcer's edit: the person's verdict for the new content
    PERFORM set_config('request.jwt.claims', v_cs, true);
    FOR v_case IN SELECT * FROM (VALUES (v_live, 'live', true), (v_red, 'red', true), (v_scr, 'scr', false), (v_rej, 'rej', false))
      AS t(ad, name, verdict)
    LOOP
      v_answer := public.admin_edit_listing_core(v_case.ad, jsonb_build_object('title', v_tag || ' ' || v_case.name || ' edited'), 'rules', NULL);
      v_fp := public.screening_fingerprint('listing', v_case.ad);
      IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
         OR (SELECT l.title FROM public.listings l WHERE l.id = v_case.ad) IS DISTINCT FROM v_tag || ' ' || v_case.name || ' edited'
         OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_case.ad) <> (CASE WHEN v_case.verdict THEN 1 ELSE 0 END) THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (b): the edit of the % ad answered % or left the wrong verdicts', v_case.name, v_answer;
      END IF;
      IF v_case.verdict THEN
        SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_case.ad;
        IF v_pv.pass IS DISTINCT FROM 'person' OR v_pv.decision IS DISTINCT FROM 'pass' OR v_pv.reviewer IS DISTINCT FROM v_s
           OR v_pv.fingerprint IS DISTINCT FROM v_fp OR v_pv.rules_version IS DISTINCT FROM 'person' OR v_pv.item_kind <> 'listing' THEN
          RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (b): the person''s verdict of the % ad is %', v_case.name, v_pv;
        END IF;
      END IF;
    END LOOP;
    -- the ad in screening keeps its job, judged again from its new content
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_scr AND j.state IN ('queued', 'claimed')) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (b): the ad in screening lost its open job';
    END IF;
    -- a refused edit (nothing changed) writes no verdict
    SELECT count(*) INTO v_n FROM public.screening_verdicts v WHERE v.item_id = v_live;
    v_got := NULL;
    BEGIN
      PERFORM public.admin_edit_listing_core(v_live, jsonb_build_object('title', v_tag || ' live edited'), 'rules', NULL);
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'nothingChanged' OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_live) <> v_n THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (b): an edit that changed nothing answered % or wrote a verdict', v_got;
    END IF;

    -- (c) the pin door
    PERFORM set_config('request.jwt.claims', v_ca, true);
    SELECT coalesce(sum(d.count), 0) INTO v_n FROM public.door_refusals d WHERE d.door = 'set_listing_pin' AND d.day = current_date;
    FOR v_case IN SELECT * FROM (VALUES
      (v_pinlive, 'Old street', 'Old directions', 'notEditable:no'),
      (v_pinlive, 'New street', 'Old directions', 'notEditable:street_address'),
      (v_pinlive, 'Old street', 'New directions', 'notEditable:directions'),
      (v_pinlive, NULL,         'Old directions', 'notEditable:street_address'),
      (v_pinlive, 'Old street', NULL,             'notEditable:directions'),
      (v_rej,     'New street', 'Old directions', 'notEditable:street_address'),
      (v_held,    'Old street', 'Old directions', 'pinNotEditable:held'))
      AS t(ad, street, dirs, want)
    LOOP
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_case.ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_case.ad)::text) INTO v_before;
      v_answer := public.set_listing_pin(v_case.ad, 9.05, 38.75, 'exact', v_case.street, NULL, v_case.dirs);
      IF v_case.want = 'notEditable:no' THEN
        -- the same lines with a moved pin: the pin moves, the lines stay
        IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
           OR (SELECT (l.pin_lat, l.pin_lng, l.street_address, l.directions) FROM public.listings l WHERE l.id = v_case.ad)::text
              IS DISTINCT FROM '(9.050000,38.750000,"Old street","Old directions")'
           OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_case.ad AND r.kind = 'edit') <> 1 THEN
          RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (c): a moved pin with the same lines on a live ad answered %', v_answer;
        END IF;
      ELSE
        SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_case.ad), '') || '|'
                   || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_case.ad)::text) INTO v_after;
        IF (v_answer ->> 'ok') IS DISTINCT FROM 'false' OR (v_answer ->> 'message') IS DISTINCT FROM v_case.want OR v_after IS DISTINCT FROM v_before THEN
          RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (c): the pin of % with street % and directions % answered % (wanted %) or changed a row',
            v_case.ad, v_case.street, v_case.dirs, v_answer, v_case.want;
        END IF;
      END IF;
    END LOOP;
    IF (SELECT coalesce(sum(d.count), 0) FROM public.door_refusals d WHERE d.door = 'set_listing_pin' AND d.day = current_date) <> v_n + 6 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (c): the door shell did not count the six refusals';
    END IF;
    -- a draft: the lines change as they did
    v_answer := public.set_listing_pin(v_draft, 9.05, 38.75, 'approx', 'New street', 12::smallint, 'New directions');
    IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
       OR (SELECT (l.street_address, l.directions, l.pin_precision) FROM public.listings l WHERE l.id = v_draft)::text
          IS DISTINCT FROM '("New street","New directions",approx)' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof (c): the pin of a draft with new lines answered %', v_answer;
    END IF;

    RAISE EXCEPTION 'stage2-a1-file-6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name = v_tag || '-staff') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 6 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203170500') ON CONFLICT DO NOTHING;
