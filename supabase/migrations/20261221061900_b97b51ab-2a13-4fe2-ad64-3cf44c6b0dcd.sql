-- Cursor stage 5, lane C-2, file 5 of 6 — THE AD EDIT (brief docs/governance/briefs/cursor-s5-c2.md, contracts 4 and 5; INC-1441, INC-1451).
--   Two functions are redeclared whole as CREATE OR REPLACE (same arguments, results, flags; each REVOKE and GRANT restated). Each new body is byte for
--   byte the live one (md5s read in the pre-check) but for the named changes, proved by the post-check (the new body with them put back has the old
--   body's md5):
--     edit_my_listing(uuid, jsonb, uuid[], text): md5 f19f85e3e7af60eefe21be5f1bcd889d -> 9efc097abcb1ecbdb115d2dae0ecec5a
--       1-4. the four raw casts of the seller's changes (price_amount, price_currency, price_bp, price_negotiable) are read by the helpers of file 1
--            (json_numeric, json_currency, json_integer, json_boolean): a value of the wrong shape answers badShape:<field> as the door's refusal, where a
--            raw cast raised a database error; 5. the posting pause on an edit that goes to review answers RETURN door_refused('edit_my_listing',
--            'revise', 'paused:posting') where it is checked (the revise dial spent before it stays spent); an edit that needs no review applies as before.
--     admin_edit_listing_core(uuid, jsonb, text, text): md5 cb609a86a5d68b74fd0ee6423670b1e7 -> 6b523f048aa707d290b872ae936d9ea3
--       1-4. the same four casts by the same four helpers, from the staff door's changes. (The three category_id casts and the remove_photos
--            cast stay as they are: no helper reads a uuid, and the brief names the four.) The door above it (admin_edit_listing, md5 315d2d2c8c32de07802e10e37719fe31) is not touched.
-- Chained after file 4 (the mark 20261221080300); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13.
-- e2e-areas: my-listings, admin-listings

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221080300') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5: the mark 20261221080300 must be applied first';
  END IF;
  IF to_regprocedure('public.edit_my_listing(uuid,jsonb,uuid[],text)') IS NULL OR to_regprocedure('public.admin_edit_listing_core(uuid,jsonb,text,text)') IS NULL OR to_regprocedure('public.admin_edit_listing(uuid,jsonb,text,text)') IS NULL
     OR to_regprocedure('public.json_numeric(jsonb,text)') IS NULL OR to_regprocedure('public.json_integer(jsonb,text)') IS NULL
     OR to_regprocedure('public.json_boolean(jsonb,text)') IS NULL OR to_regprocedure('public.json_currency(jsonb,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5: a function this file redeclares, or a helper it reads, is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure)
     IS DISTINCT FROM 'f19f85e3e7af60eefe21be5f1bcd889d' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5: the live body of public.edit_my_listing is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure)
     IS DISTINCT FROM 'cb609a86a5d68b74fd0ee6423670b1e7' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5: the live body of public.admin_edit_listing_core is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing(uuid,jsonb,text,text)'::regprocedure)
     IS DISTINCT FROM '315d2d2c8c32de07802e10e37719fe31' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5: the live body of public.admin_edit_listing is not the one this file redeclares';
  END IF;
  PERFORM set_config('s5c2f5.acl_m', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure), false);
  PERFORM set_config('s5c2f5.acl_c', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure), false);
END $pre$;

CREATE OR REPLACE FUNCTION public.edit_my_listing(p_listing_id uuid, p_changes jsonb, p_certified uuid[] DEFAULT NULL,
                                       p_language text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_prev   public.listings%ROWTYPE;
  v_row    public.listings%ROWTYPE;
  v_val    jsonb;
  v_key    text;
  v_attrs  jsonb;
  v_video  text;
  v_review boolean;
  v_before jsonb;
  v_after  jsonb;
  v_diff_a jsonb := '{}'::jsonb;
  v_diff_b jsonb := '{}'::jsonb;
  -- Bundle 16 turn E2a (D187) — the places, the contact and the place text a box may change.
  v_step     smallint := 5;
  v_cov_prev uuid[];
  v_cov      uuid[];
  v_contact  jsonb;
  v_street   text;
  v_dirs     text;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);
  -- What a seller's box may change (D172, D187): never the category or the end date.
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object' OR p_changes = '{}'::jsonb THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_changes) k LOOP
    IF v_key NOT IN ('title','description','video_url','attributes','price_mode','price_amount',
                     'price_currency','price_period','price_bp','price_negotiable',
                     'coverage','contact_pref','street_address','directions') THEN
      PERFORM public.door_refuse('notEditable', v_key);
    END IF;
  END LOOP;

  SELECT * INTO v_prev FROM public.listings WHERE id = p_listing_id FOR UPDATE;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer; the caller's own deleted
  -- ad is gone.
  IF NOT FOUND OR v_prev.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_prev.deleted_at IS NOT NULL THEN PERFORM public.door_refuse('listingNotFound'); END IF;
  IF v_prev.status = 'draft' THEN PERFORM public.door_refuse('draftNotEdited'); END IF;
  -- Call G — an ad in review waits for its answer.
  IF v_prev.status IN ('screening','held') THEN
    PERFORM public.door_refuse('inReview');
  END IF;
  -- D174 3 — an expired ad is renewed before it is edited; an edit never renews it.
  IF v_prev.status = 'expired' THEN
    PERFORM public.door_refuse('renewFirst');
  END IF;
  IF v_prev.status NOT IN ('active','reduced','closed','paused','rejected') THEN
    PERFORM public.door_refuse('listingNotEditable', v_prev.status);
  END IF;

  -- The seller's content rules for what a box changes (staff's edit is judged the same way, INC-552):
  -- validate_listing_draft through step 5, every field the seller does not change read from the ad as it stands;
  -- the end date is not sent — a box does not change it. Bundle 16 turn E2a (D187): the places are judged at step 6
  -- when sent (the plan's caps, a city or sub-city each), the contact at step 7 when sent; what is not sent is
  -- read from the ad as it stands.
  v_video := CASE WHEN p_changes ? 'video_url' THEN nullif(btrim(coalesce(p_changes->>'video_url', '')), '')
                  ELSE v_prev.video_url END;
  SELECT coalesce(array_agg(ll.location_id ORDER BY ll.position, ll.location_id), ARRAY[]::uuid[])
    INTO v_cov_prev FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id;
  IF p_changes ? 'coverage' THEN
    IF jsonb_typeof(p_changes->'coverage') <> 'array' THEN PERFORM public.door_refuse('badShape', 'coverage'); END IF;
    BEGIN
      SELECT coalesce(array_agg(x.value::uuid ORDER BY x.ordinality), ARRAY[]::uuid[]) INTO v_cov
        FROM jsonb_array_elements_text(p_changes->'coverage') WITH ORDINALITY x(value, ordinality);
    EXCEPTION WHEN invalid_text_representation THEN
      PERFORM public.door_refuse('badShape', 'coverage');
    END;
    v_step := 6;
  ELSE
    v_cov := v_cov_prev;
  END IF;
  IF p_changes ? 'contact_pref' THEN
    IF jsonb_typeof(p_changes->'contact_pref') <> 'object' THEN PERFORM public.door_refuse('badShape', 'contact_pref'); END IF;
    v_contact := p_changes->'contact_pref';
    v_step := 7;
  ELSE
    v_contact := v_prev.contact_pref;
  END IF;
  -- The place text, sanitised as set_listing_pin sanitises it (bundle 2 step 10): a line the seller does not send is
  -- kept as it stands; a sent empty line clears it.
  v_street := CASE WHEN p_changes ? 'street_address'
                   THEN nullif(btrim(regexp_replace(regexp_replace(coalesce(p_changes->>'street_address', ''),
                                                                     '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g')), '')
                   ELSE v_prev.street_address END;
  IF v_street IS NOT NULL AND char_length(v_street) > 200 THEN PERFORM public.door_refuse('streetTooLong', char_length(v_street)::text); END IF;
  IF v_street IS NOT NULL AND v_street IS DISTINCT FROM v_prev.street_address AND public.attr_contact_like(v_street) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;
  v_dirs := CASE WHEN p_changes ? 'directions'
                 THEN nullif(btrim(regexp_replace(regexp_replace(coalesce(p_changes->>'directions', ''),
                                                                  '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g')), '')
                 ELSE v_prev.directions END;
  IF v_dirs IS NOT NULL AND char_length(v_dirs) > 200 THEN PERFORM public.door_refuse('directionsTooLong', char_length(v_dirs)::text); END IF;
  IF v_dirs IS NOT NULL AND v_dirs IS DISTINCT FROM v_prev.directions AND public.attr_contact_like(v_dirs) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;
  v_val := public.validate_listing_draft(v_uid, v_step, v_prev.category_id,
    CASE WHEN p_changes ? 'title' THEN p_changes->>'title' ELSE v_prev.title END,
    CASE WHEN p_changes ? 'description' THEN p_changes->>'description' ELSE v_prev.description END,
    v_video,
    CASE WHEN p_changes ? 'attributes' THEN p_changes->'attributes' ELSE v_prev.attributes END,
    CASE WHEN p_changes ? 'price_mode' THEN p_changes->>'price_mode' ELSE v_prev.price_mode END,
    CASE WHEN p_changes ? 'price_amount' THEN public.json_numeric(p_changes, 'price_amount') ELSE v_prev.price_amount END,
    CASE WHEN p_changes ? 'price_currency' THEN public.json_currency(p_changes, 'price_currency') ELSE v_prev.price_currency END,
    CASE WHEN p_changes ? 'price_period' THEN p_changes->>'price_period' ELSE v_prev.price_period END,
    NULL, CASE WHEN cardinality(v_cov) = 0 THEN NULL ELSE v_cov END, v_contact, v_prev.attributes,
    CASE WHEN p_changes ? 'price_bp' THEN public.json_integer(p_changes, 'price_bp') ELSE v_prev.price_bp END,
    CASE WHEN p_changes ? 'price_negotiable' THEN coalesce(public.json_boolean(p_changes, 'price_negotiable'), false)
         ELSE v_prev.price_negotiable END, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;
  v_attrs := coalesce(v_val->'attrs', '{}'::jsonb);

  -- D177 (the operator, 2026-10-14) — what goes to review: free text — the title, the description, the video link,
  -- a typed price note, a typed answer (a text question, or the words of an "Other"); a refused ad's edit is its
  -- resubmission. Amounts and answers picked from a list apply at once and the ad stays as it is.
  -- Bundle 16 turn E2a (D187): a place or a contact change applies at once; a changed street or directions line is
  -- typed text and goes to review like the title.
  v_review := v_prev.status = 'rejected'
    OR v_street IS DISTINCT FROM v_prev.street_address
    OR v_dirs IS DISTINCT FROM v_prev.directions
    OR (v_val->>'title') IS DISTINCT FROM v_prev.title
    OR (v_val->>'description') IS DISTINCT FROM v_prev.description
    OR v_video IS DISTINCT FROM v_prev.video_url
    OR (v_val->>'price_unit_text') IS DISTINCT FROM v_prev.price_unit_text
    OR EXISTS (
      SELECT 1
        FROM (SELECT k FROM jsonb_object_keys(v_attrs) k
              UNION
              SELECT k FROM jsonb_object_keys(coalesce(v_prev.attributes, '{}'::jsonb)) k) ak(k)
       WHERE (v_attrs -> ak.k) IS DISTINCT FROM (v_prev.attributes -> ak.k)
         AND (public.attr_answer_other_text(v_attrs -> ak.k)
                IS DISTINCT FROM public.attr_answer_other_text(v_prev.attributes -> ak.k)
              OR NOT EXISTS (SELECT 1
                               FROM public.effective_category_links(v_prev.category_id) e
                               JOIN public.attributes a ON a.id = e.attribute_id
                              WHERE a.attr_key = ak.k AND a.attr_type <> 'text')));

  -- C2b (INC-1395): an edit that goes to review is closed by the staff pause on posting, after the gate and before the
  -- first write (the certification); an edit that needs no review applies as it did while posting is paused.
  IF v_review AND (public.pause_state() ->> 'posting')::boolean THEN
    -- INC-1451: the pause is answered where it is found, as the door's own refusal; the revise dial the door spent stays spent.
    RETURN public.door_refused('edit_my_listing', 'revise', 'paused:posting');
  END IF;

  -- Bundle 22 turn 4 (L1 v2 item 4) — the acceptance and the publishing certification, before anything is written.
  PERFORM public.legal_certify(v_uid, p_listing_id, 'edit', p_certified, p_language);

  UPDATE public.listings SET
    title            = v_val->>'title',
    description      = v_val->>'description',
    video_url        = v_video,
    attributes       = v_attrs,
    price_amount     = (v_val->>'price_amount')::numeric,
    price_currency   = (v_val->>'price_currency')::char(3),
    price_mode       = v_val->>'price_mode',
    price_period     = v_val->>'price_period',
    price_bp         = (v_val->>'price_bp')::integer,
    price_negotiable = coalesce((v_val->>'price_negotiable')::boolean, false),
    price_unit       = v_val->>'price_unit',
    price_unit_text  = v_val->>'price_unit_text',
    -- D187 — the first place is the ad's own; the contact and the place text as sent.
    location_id      = CASE WHEN p_changes ? 'coverage' AND cardinality(v_cov) > 0 THEN v_cov[1] ELSE location_id END,
    contact_pref     = v_contact,
    street_address   = v_street,
    directions       = v_dirs,
    status           = CASE WHEN v_review THEN 'screening' ELSE v_prev.status END,
    -- Bundle 16 call A, as edit_listing — an ad that goes to review keeps the time it had left until its answer.
    clock_kept       = CASE WHEN v_review AND v_prev.status IN ('active','reduced','closed','paused') THEN true
                            ELSE v_prev.clock_kept END,
    kept_remaining   = CASE WHEN v_review AND v_prev.status IN ('active','reduced') THEN
                              CASE WHEN v_prev.expires_at IS NULL THEN NULL
                                   ELSE greatest(v_prev.expires_at - now(), interval '0') END
                            ELSE v_prev.kept_remaining END,
    resume_status    = CASE WHEN v_review THEN NULL ELSE v_prev.resume_status END,
    updated_at       = now()
  WHERE id = p_listing_id
  RETURNING * INTO v_row;

  -- D187 — the places, rewritten in the sent order; the feed index follows (its listing_locations triggers).
  IF p_changes ? 'coverage' AND v_cov IS DISTINCT FROM v_cov_prev THEN
    DELETE FROM public.listing_locations WHERE listing_id = p_listing_id;
    INSERT INTO public.listing_locations (listing_id, location_id, position)
      SELECT p_listing_id, u.id, u.ordinality
        FROM unnest(v_cov) WITH ORDINALITY u(id, ordinality);
  END IF;

  v_after  := to_jsonb(v_row) - 'search_tsv' - 'updated_at';
  v_before := to_jsonb(v_prev) - 'search_tsv' - 'updated_at';
  IF v_cov IS DISTINCT FROM v_cov_prev THEN
    v_after  := v_after  || jsonb_build_object('coverage', to_jsonb(v_cov));
    v_before := v_before || jsonb_build_object('coverage', to_jsonb(v_cov_prev));
  END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(v_after) k LOOP
    IF (v_after->v_key) IS DISTINCT FROM (v_before->v_key) THEN
      v_diff_a := v_diff_a || jsonb_build_object(v_key, v_after->v_key);
      v_diff_b := v_diff_b || jsonb_build_object(v_key, v_before->v_key);
    END IF;
  END LOOP;
  IF v_diff_a = '{}'::jsonb THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_uid, 'edit', v_diff_b, v_diff_a, v_uid);

  RETURN jsonb_build_object('ok', true, 'status', v_row.status, 'review', v_review);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('edit_my_listing', 'revise', SQLERRM);
END $function$;

REVOKE ALL ON FUNCTION public.edit_my_listing(uuid, jsonb, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.edit_my_listing(uuid, jsonb, uuid[], text) TO authenticated, service_role;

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

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '9efc097abcb1ecbdb115d2dae0ecec5a' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: the live body of public.edit_my_listing is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_numeric(p_changes, ''price_amount'')', ''))) <> length('public.json_numeric(p_changes, ''price_amount'')') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 1 of public.edit_my_listing is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_currency(p_changes, ''price_currency'')', ''))) <> length('public.json_currency(p_changes, ''price_currency'')') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 2 of public.edit_my_listing is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_integer(p_changes, ''price_bp'')', ''))) <> length('public.json_integer(p_changes, ''price_bp'')') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 3 of public.edit_my_listing is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'coalesce(public.json_boolean(p_changes, ''price_negotiable''), false)', ''))) <> length('coalesce(public.json_boolean(p_changes, ''price_negotiable''), false)') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 4 of public.edit_my_listing is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'THEN' || chr(10) || '    -- INC-1451: the pause is answered where it is found, as the door''s own refusal' || chr(59) || ' the revise dial the door spent stays spent.' || chr(10) || '    RETURN public.door_refused(''edit_my_listing'', ''revise'', ''paused:posting'')' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '', ''))) <> length('THEN' || chr(10) || '    -- INC-1451: the pause is answered where it is found, as the door''s own refusal' || chr(59) || ' the revise dial the door spent stays spent.' || chr(10) || '    RETURN public.door_refused(''edit_my_listing'', ''revise'', ''paused:posting'')' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 5 of public.edit_my_listing is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'THEN' || chr(10) || '    -- INC-1451: the pause is answered where it is found, as the door''s own refusal' || chr(59) || ' the revise dial the door spent stays spent.' || chr(10) || '    RETURN public.door_refused(''edit_my_listing'', ''revise'', ''paused:posting'')' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '', 'THEN PERFORM public.door_refuse(''paused'', ''posting'')' || chr(59) || ' END IF' || chr(59) || '' || chr(10) || '');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'coalesce(public.json_boolean(p_changes, ''price_negotiable''), false)', 'coalesce((p_changes->>''price_negotiable'')::boolean, false)');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_integer(p_changes, ''price_bp'')', '(p_changes->>''price_bp'')::integer');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_currency(p_changes, ''price_currency'')', '(p_changes->>''price_currency'')::char(3)');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_numeric(p_changes, ''price_amount'')', '(p_changes->>''price_amount'')::numeric');
  IF md5(v_src) IS DISTINCT FROM 'f19f85e3e7af60eefe21be5f1bcd889d' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: the body of public.edit_my_listing differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '6b523f048aa707d290b872ae936d9ea3' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: the live body of public.admin_edit_listing_core is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_numeric(p_changes, ''price_amount'')', ''))) <> length('public.json_numeric(p_changes, ''price_amount'')') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 1 of public.admin_edit_listing_core is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_currency(p_changes, ''price_currency'')', ''))) <> length('public.json_currency(p_changes, ''price_currency'')') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 2 of public.admin_edit_listing_core is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'public.json_integer(p_changes, ''price_bp'')', ''))) <> length('public.json_integer(p_changes, ''price_bp'')') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 3 of public.admin_edit_listing_core is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, 'coalesce(public.json_boolean(p_changes, ''price_negotiable''), false)', ''))) <> length('coalesce(public.json_boolean(p_changes, ''price_negotiable''), false)') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: change 4 of public.admin_edit_listing_core is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'coalesce(public.json_boolean(p_changes, ''price_negotiable''), false)', 'coalesce((p_changes->>''price_negotiable'')::boolean, false)');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_integer(p_changes, ''price_bp'')', '(p_changes->>''price_bp'')::integer');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_currency(p_changes, ''price_currency'')', '(p_changes->>''price_currency'')::char(3)');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, 'public.json_numeric(p_changes, ''price_amount'')', '(p_changes->>''price_amount'')::numeric');
  IF md5(v_src) IS DISTINCT FROM 'cb609a86a5d68b74fd0ee6423670b1e7' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 post: the body of public.admin_edit_listing_core differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: each function's grant state is the one it had when the file began; the staff door's body is untouched.
--   (b) EDC (both doors): {"price_amount":"abc"}, {"price_bp":"x"}, {"price_negotiable":"maybe"} and {"price_currency":"toolong"} each answer
--       badShape:<field> from the seller's door and from the staff door, write nothing (the ad, its revisions, the audit rows, the notices), and spend
--       the door's own dial once (revise for the seller's edit, staff_moderation for the staff door). A number and a number as text apply as before.
--   (c) contract 5: with the posting switch paused through its own door (a scratch staff with operations:pause; the rollback puts it back), a seller's
--       edit that goes to review answers paused:posting, writes nothing, and the revise dial rose by one; an edit of a list-picked amount applies.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_r0      text;
  v_seller  uuid := gen_random_uuid();
  v_staff   uuid := gen_random_uuid();
  v_cs      text;
  v_ct      text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_role    uuid;
  v_ad      uuid := gen_random_uuid();
  v_case    record;
  v_answer  jsonb;
  v_before  text;
  v_spent   numeric;
  v_n       integer;
  v_msg     text;
  -- the posting switch as the proof found it (the rollback must put it back)
  v_paused0 boolean := (public.pause_state() ->> 'posting')::boolean;
BEGIN
  -- (a)
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f5.acl_m') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 proof: the grant state of edit_my_listing is not the one it had when the file began';
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f5.acl_c') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 proof: the grant state of admin_edit_listing_core is not the one it had when the file began';
  END IF;
  IF has_function_privilege('anon', 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure, 'EXECUTE') OR NOT has_function_privilege('authenticated', 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('service_role', 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) a WHERE p.oid IN ('public.edit_my_listing(uuid,jsonb,uuid[],text)'::regprocedure, 'public.admin_edit_listing_core(uuid,jsonb,text,text)'::regprocedure) AND a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (a): a grant is not the one the file restates';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_edit_listing(uuid,jsonb,text,text)'::regprocedure) IS DISTINCT FROM '315d2d2c8c32de07802e10e37719fe31' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (a): the staff door''s body changed';
  END IF;

  v_cs := json_build_object('sub', v_seller::text, 'role', 'authenticated')::text;
  v_ct := json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text;
  BEGIN
    v_tag := 'e2e-mig-s5c2f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_seller, v_tag || '-seller@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_staff, v_tag || '-staff@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_seller, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    VALUES (v_seller, 'revise', 1000), (v_seller, 'post', 1000), (v_seller, 'draft', 1000), (v_staff, 'staff_moderation', 1000), (v_staff, 'staff_config', 1000);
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
    -- the staff caller: listings:enforce and operations:pause, a verified factor and a session that used it just now
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-st', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id
      FROM (VALUES ('listings', 'enforce'), ('operations', 'pause')) AS t(res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof: a permission of the scratch staff role is not declared';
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

    -- what a refusal must leave as it was: the ad's row, its revisions, the audit rows of the ad and of the two callers, its notices
    CREATE FUNCTION pg_temp.s5_snap(p_ad uuid, p_actors uuid[]) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '#'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '#'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text OR a.actor_id = ANY (p_actors))::text || '#'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.listing_id = p_ad)::text)
    $snap$;
    CREATE FUNCTION pg_temp.s5_spent(p_user uuid, p_action text) RETURNS numeric LANGUAGE sql AS $spent$
      SELECT coalesce(sum(rl.count), 0) FROM public.rate_limits rl WHERE rl.key = p_user::text AND rl.action = p_action
    $spent$;
    CREATE FUNCTION pg_temp.s5_cert(p_ad uuid) RETURNS uuid[] LANGUAGE sql AS $cert$
      SELECT coalesce(array_agg((e ->> 'version_id')::uuid ORDER BY (e ->> 'version_id')::uuid), ARRAY[]::uuid[])
        FROM jsonb_array_elements(public.legal_publishing_set(p_ad)) e
    $cert$;
    REVOKE ALL ON FUNCTION pg_temp.s5_snap(uuid, uuid[]) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s5_spent(uuid, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s5_cert(uuid) FROM PUBLIC;

    -- (b) EDC-1 and EDC-2: the seller's door, then the staff door, for each of the four shapes
    FOR v_case IN SELECT * FROM (VALUES
        (1, '{"price_amount":"abc"}'::jsonb, 'price_amount'),
        (2, '{"price_bp":"x"}'::jsonb, 'price_bp'),
        (3, '{"price_negotiable":"maybe"}'::jsonb, 'price_negotiable'),
        (4, '{"price_currency":"toolong"}'::jsonb, 'price_currency')) AS t(n, changes, field)
    LOOP
      PERFORM set_config('request.jwt.claims', v_cs, true);
      v_before := pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]);
      v_spent := pg_temp.s5_spent(v_seller, 'revise');
      v_answer := public.edit_my_listing(v_ad, v_case.changes, pg_temp.s5_cert(v_ad), v_lang);
      IF (v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer -> 'refusals' -> 0 ->> 'detail')
           IS DISTINCT FROM ('false', 'badShape:' || v_case.field, 'badShape', v_case.field)
         OR pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]) IS DISTINCT FROM v_before
         OR pg_temp.s5_spent(v_seller, 'revise') IS DISTINCT FROM v_spent + 1 THEN
        RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (b) EDC-1: the seller''s door with % answered %, or wrote, or did not spend the revise dial once', v_case.changes, v_answer;
      END IF;
      PERFORM set_config('request.jwt.claims', v_ct, true);
      v_before := pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]);
      v_spent := pg_temp.s5_spent(v_staff, 'staff_moderation');
      v_answer := public.admin_edit_listing(v_ad, v_case.changes, 'rules', NULL);
      IF (v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer -> 'refusals' -> 0 ->> 'detail')
           IS DISTINCT FROM ('false', 'badShape:' || v_case.field, 'badShape', v_case.field)
         OR pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]) IS DISTINCT FROM v_before
         OR pg_temp.s5_spent(v_staff, 'staff_moderation') IS DISTINCT FROM v_spent + 1 THEN
        RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (b) EDC-2: the staff door with % answered %, or wrote, or did not spend the staff_moderation dial once', v_case.changes, v_answer;
      END IF;
    END LOOP;
    -- a number, and a number as text, still apply from the seller's door
    PERFORM set_config('request.jwt.claims', v_cs, true);
    v_answer := public.edit_my_listing(v_ad, '{"price_amount":150}'::jsonb, pg_temp.s5_cert(v_ad), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'review') IS DISTINCT FROM ('true', 'false')
       OR (SELECT l.price_amount FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 150::numeric THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (b): a price given as a number did not apply: %', v_answer;
    END IF;
    v_answer := public.edit_my_listing(v_ad, '{"price_amount":"175"}'::jsonb, pg_temp.s5_cert(v_ad), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'review') IS DISTINCT FROM ('true', 'false')
       OR (SELECT l.price_amount FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 175::numeric THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (b): a price given as text did not apply: %', v_answer;
    END IF;

    -- (c) contract 5: the posting switch paused through its own door, by the scratch staff
    PERFORM set_config('request.jwt.claims', v_ct, true);
    v_answer := public.admin_set_pause('posting', true);
    IF (v_answer ->> 'ok') IS DISTINCT FROM 'true' OR (public.pause_state() ->> 'posting')::boolean IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (c): the scratch pause did not take: %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', v_cs, true);
    v_before := pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]);
    v_spent := pg_temp.s5_spent(v_seller, 'revise');
    v_answer := public.edit_my_listing(v_ad, jsonb_build_object('title', v_tag || ' new title'), pg_temp.s5_cert(v_ad), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason', v_answer -> 'refusals' -> 0 ->> 'detail')
         IS DISTINCT FROM ('false', 'paused:posting', 'paused', 'posting')
       OR pg_temp.s5_snap(v_ad, ARRAY[v_seller, v_staff]) IS DISTINCT FROM v_before
       OR pg_temp.s5_spent(v_seller, 'revise') IS DISTINCT FROM v_spent + 1 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (c): the review edit while posting is paused answered %, or wrote, or did not leave the revise dial spent once', v_answer;
    END IF;
    v_answer := public.edit_my_listing(v_ad, '{"price_amount":160}'::jsonb, pg_temp.s5_cert(v_ad), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'review', v_answer ->> 'status') IS DISTINCT FROM ('true', 'false', 'active')
       OR (SELECT l.price_amount FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 160::numeric THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 5 proof (c): an edit of a list-picked amount did not apply while posting is paused: %', v_answer;
    END IF;

    RAISE EXCEPTION 'cursor-s5-c2-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-s5-c2-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s5c2f5-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_staff) OR email LIKE 'e2e-mig-s5c2f5-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s5c2f5-%')
     OR (public.pause_state() ->> 'posting')::boolean IS DISTINCT FROM v_paused0 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221080400') ON CONFLICT DO NOTHING;
