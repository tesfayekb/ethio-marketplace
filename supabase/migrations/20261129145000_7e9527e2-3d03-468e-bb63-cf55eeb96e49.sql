-- (no e2e-areas line: door_refused is every door's shell, so every spec area is selected)

-- Cursor bundle C2b, Part G, file 1 of 5 — A SELLER'S AD ENTERS REVIEW ONLY THROUGH PUBLISH AND EDIT; THE POSTING PAUSE CLOSES BOTH
-- BEFORE THEY WRITE; A PAUSE'S REFUSAL COSTS NO DIAL (INC-1395, INC-1396, INC-1397; brief docs/governance/briefs/cursor-bundle-c2b.md
-- STEP 2 (1), the operator's order: this file first).
--   1. door_refused: `paused` joins the gate codes (`rateLimited` was the last), so a refusal for a pause counts no dial at any door,
--      as a gate's refusal counts none — a pause is staff's decision, never the caller's error (INC-1396).
--   2. edit_my_listing: once v_review is known and before legal_certify (its first write), an edit that needs review is refused
--      paused:posting while posting is paused; an edit that needs none applies as before (INC-1395).
--   3. transition_listing_core: its move into screening from any status but removed is staff's and the service role's alone, in the
--      review branch's form and order (reviewerOnly for a caller who holds neither listings:review nor listings:enforce, ownListing
--      for a staff caller on their own ad); a move that is not legal keeps illegalTransition (INC-1397). Staff's send-back through
--      admin_move_listing_core and the restore from a removed ad are unchanged.
-- Each is redeclared WHOLE from its last declaration (live md5 checked on both databases at 09:3x on 29 Nov), byte for byte apart
-- from the named change, keeping its volatility, definer flag, search_path and grants. Proofs on scratch rows, posting paused only
-- inside the sentinel block that rolls back.

DO $pre$
DECLARE
  v_fn  text;
  v_was text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129100400') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 1: the mark 20261129100400 (cursor-bundle-c2a, file 5) must be applied first';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.door_refused(text,text,text)', 'dcb6ae0125ce2f9da12a33b266171b03'),
    ('public.edit_my_listing(uuid,jsonb,uuid[],text)', '4acef9fce78323a237d2edabc3fcfeb1'),
    ('public.transition_listing_core(uuid,text)', '6b5b2342f2922a2a59b4fab4a32ad829')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1: the live % is not volatile, definer, search_path public', v_fn;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. door_refused (whole from 20261120100000 :163; `paused` a gate code)
CREATE OR REPLACE FUNCTION public.door_refused(p_door text, p_dial text, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_code   text := split_part(coalesce(p_message, ''), ':', 1);
  v_detail text := nullif(substr(coalesce(p_message, ''), length(split_part(coalesce(p_message, ''), ':', 1)) + 2), '');
  v_status text;
BEGIN
  -- INC-844: the sub-transaction rolled the door's count back with its work; count once more, unless the
  -- refusal came before the dial (a gate code) — then nothing was ever counted. C2b (INC-1396): `paused` is a gate
  -- code too — a pause is staff's decision, never the caller's error, so it spends nothing of the caller's.
  IF p_dial IS NOT NULL AND auth.uid() IS NOT NULL
     AND v_code NOT IN ('notSignedIn', 'accountDeactivated', 'permissionDenied', 'stepUpRequired', 'rateLimited', 'paused') THEN
    PERFORM public.rate_gate(p_dial);
  END IF;
  INSERT INTO public.door_refusals (door, code, day, count)
  VALUES (p_door, v_code, current_date, 1)
  ON CONFLICT (door, code, day) DO UPDATE SET count = public.door_refusals.count + 1;
  v_status := public.door_refusal_status(v_code);
  PERFORM set_config('response.status', v_status, true);
  RETURN jsonb_build_object(
    'ok', false,
    'code', 'P0D01',
    'message', p_message,
    'details', NULL,
    'hint', NULL,
    'refusals', jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('reason', v_code, 'detail', v_detail))));
END $function$;
REVOKE ALL ON FUNCTION public.door_refused(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.door_refused(text, text, text) TO service_role;

-- ------------------------------------------------------------ 2. edit_my_listing (whole from 20261115204100 :41; the posting pause before the first write)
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
    CASE WHEN p_changes ? 'price_amount' THEN (p_changes->>'price_amount')::numeric ELSE v_prev.price_amount END,
    CASE WHEN p_changes ? 'price_currency' THEN (p_changes->>'price_currency')::char(3) ELSE v_prev.price_currency END,
    CASE WHEN p_changes ? 'price_period' THEN p_changes->>'price_period' ELSE v_prev.price_period END,
    NULL, CASE WHEN cardinality(v_cov) = 0 THEN NULL ELSE v_cov END, v_contact, v_prev.attributes,
    CASE WHEN p_changes ? 'price_bp' THEN (p_changes->>'price_bp')::integer ELSE v_prev.price_bp END,
    CASE WHEN p_changes ? 'price_negotiable' THEN coalesce((p_changes->>'price_negotiable')::boolean, false)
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
  IF v_review AND (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;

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

-- ------------------------------------------------------------ 3. transition_listing_core (whole from 20261118013000 :33; a move into screening is staff's)
CREATE OR REPLACE FUNCTION public.transition_listing_core(p_listing_id uuid, p_new_status text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid      uuid := auth.uid();
  v_row      public.listings%ROWTYPE;
  v_service  boolean := (v_uid IS NULL AND current_setting('role', true) IS DISTINCT FROM 'anon');
  v_reviewer boolean := false;
  v_enforcer boolean := false;
  v_owner    boolean := false;
  v_ok       boolean := false;
BEGIN
  IF p_new_status NOT IN ('draft','screening','active','reduced','rejected','held','expired','sold','removed','closed','paused') THEN
    PERFORM public.door_refuse('badValue', 'status');
  END IF;

  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — a signed-in caller learns nothing of an id no row holds: it is not his.
  IF NOT FOUND THEN
    IF v_service THEN PERFORM public.door_refuse('listingNotFound'); END IF;
    PERFORM public.door_refuse('notYourListing');
  END IF;

  IF v_uid IS NOT NULL THEN
    -- F1-5a — the caller's account and dial are gated before this core: the door's door_context, the staff
    -- move's own checks; the core spends no dial.
    v_owner    := (v_row.seller_id = v_uid);
    v_reviewer := public.has_permission(v_uid, 'listings', 'review');
    v_enforcer := public.has_permission(v_uid, 'listings', 'enforce');
    IF NOT (v_owner OR v_reviewer OR v_enforcer) THEN
      PERFORM public.door_refuse('notYourListing');
    END IF;
  END IF;

  -- D174 2 (bundle 16 turn 1) — the owner reopens his own closed ad, to the live status it was closed from and
  -- with the time it had left. Nothing about it changed while it was closed (edit_listing sends a closed ad to
  -- screening), so it needs no new review. Staff never reopen a seller's closed ad.
  -- P-2 (a), DEC-328 — a paused ad (its level ended with no free slot at the baseline) resumes the same way.
  IF v_row.status IN ('closed','paused') AND p_new_status IN ('active','reduced') THEN
    IF NOT v_owner THEN
      PERFORM public.door_refuse('ownerOnly', v_row.status || '-' || p_new_status);
    END IF;
    v_ok := (p_new_status = v_row.resume_status);
  -- The gateway/reviewer branch: only these roles may put a listing in front of
  -- a visitor. No owner door reaches 'active' (the reopen above returns an ad to the place it already held).
  ELSIF p_new_status IN ('active','reduced','rejected','held') THEN
    IF NOT (v_service OR v_reviewer) THEN
      PERFORM public.door_refuse('reviewerOnly', v_row.status || '-' || p_new_status);
    END IF;
    -- DEC-403 (F1-6a ruling 2) — a reviewer never decides their own ad; after the staff refusal, so a seller who
    -- holds no staff permission keeps reviewerOnly.
    IF v_owner AND NOT v_service THEN
      PERFORM public.door_refuse('ownListing');
    END IF;
    IF NOT v_service THEN
      PERFORM public.require_step_up_if_needed('listings', 'review');
    END IF;
    v_ok := CASE v_row.status
      WHEN 'screening' THEN p_new_status IN ('active','reduced','rejected','held')
      WHEN 'held'      THEN p_new_status IN ('active','reduced','rejected')
      ELSE false
    END;
  ELSIF p_new_status = 'screening' THEN
    IF v_row.status = 'removed' THEN
      -- Bundle 16 turn 3b (call F) — an ad its owner deleted is not brought back.
      IF v_row.deleted_at IS NOT NULL THEN
        PERFORM public.door_refuse('ownerDeleted');
      END IF;
      -- D137 (REQ-022 amended, the operator, 2026-10-11): a removed listing comes
      -- back only to screening, never straight to live; by enforcement with a
      -- fresh second factor; one removed for a severe screening reason by a
      -- super admin only.
      IF NOT (v_service OR v_enforcer) THEN
        PERFORM public.door_refuse('enforcementOnly', 'removed-screening');
      END IF;
      -- DEC-403 — an enforcer never restores their own removed ad; after the staff refusal.
      IF v_owner AND NOT v_service THEN
        PERFORM public.door_refuse('ownListing');
      END IF;
      IF coalesce(v_row.screening->>'severe','false') = 'true'
         AND NOT (v_service OR public.is_super_admin(v_uid)) THEN
        PERFORM public.door_refuse('severeRestore');
      END IF;
      IF NOT v_service THEN
        PERFORM public.require_step_up_if_needed('listings', 'enforce');
      END IF;
      v_ok := true;
    ELSE
      v_ok := v_row.status IN ('draft','active','reduced','rejected','expired','sold');
      -- C2b (INC-1397): a seller's ad enters review only through publish_listing and edit_my_listing, which judge its
      -- content; this move is staff's and the service role's, in the review branch's form and order.
      IF v_ok AND NOT v_service THEN
        IF NOT (v_reviewer OR v_enforcer) THEN
          PERFORM public.door_refuse('reviewerOnly', v_row.status || '-screening');
        END IF;
        IF v_owner THEN
          PERFORM public.door_refuse('ownListing');
        END IF;
      END IF;
    END IF;
  ELSIF p_new_status IN ('sold','expired') THEN
    v_ok := v_row.status IN ('active','reduced') OR (p_new_status = 'sold' AND v_row.status IN ('closed','paused'));
  ELSIF p_new_status = 'closed' THEN
    -- D174 2 — "No longer available": only the owner closes his live ad; the time it had left is kept.
    IF NOT v_owner THEN
      PERFORM public.door_refuse('ownerOnly', v_row.status || '-closed');
    END IF;
    v_ok := v_row.status IN ('active','reduced');
  ELSIF p_new_status = 'paused' THEN
    -- P-2 (a), D306 / DEC-328 — the sweep pauses a live ad whose level ended with no free slot at the baseline;
    -- the time it had left is kept, as a close keeps it. Service only: no owner's or staff hand pauses an ad.
    IF NOT v_service THEN
      PERFORM public.door_refuse('serviceOnly', v_row.status || '-paused');
    END IF;
    v_ok := v_row.status IN ('active','reduced');
  ELSIF p_new_status = 'removed' THEN
    -- Bundle 16 turn 3b (call F) — the owner deletes his own ad as its owner, whatever staff role he also holds.
    IF v_owner AND NOT v_service THEN
      IF v_row.status = 'rejected' AND coalesce(v_row.screening->>'severe','false') = 'true' THEN
        PERFORM public.door_refuse('severeRemove');
      END IF;
      v_ok := true;
    ELSE
      v_ok := (v_service OR v_enforcer);
      IF NOT v_ok THEN
        PERFORM public.door_refuse('enforcementOnly', v_row.status || '-removed');
      END IF;
      IF NOT v_service THEN
        PERFORM public.require_step_up_if_needed('listings', 'enforce');
      END IF;
    END IF;
  ELSE
    v_ok := false;
  END IF;

  IF NOT v_ok THEN
    PERFORM public.door_refuse('illegalTransition', v_row.status || '-' || p_new_status);
  END IF;

  IF p_new_status IN ('active','reduced') AND v_row.status IN ('closed','paused') THEN
    -- D174 2 — reopened: the time it had left when it was closed.
    UPDATE public.listings SET
      status = p_new_status,
      expires_at = CASE WHEN v_row.kept_remaining IS NULL THEN NULL ELSE now() + v_row.kept_remaining END,
      clock_kept = false, kept_remaining = NULL, resume_status = NULL,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status IN ('active','reduced') AND v_row.clock_kept THEN
    -- Bundle 16 call A — after the review of an edit, the ad gets back the time it had when it was edited; an edit
    -- never renews an ad.
    UPDATE public.listings SET
      status = p_new_status,
      published_at = coalesce(published_at, now()),
      published_first_at = coalesce(published_first_at, now()),
      expires_at = CASE WHEN v_row.kept_remaining IS NULL THEN NULL ELSE now() + v_row.kept_remaining END,
      clock_kept = false, kept_remaining = NULL, resume_status = NULL,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status IN ('active','reduced') THEN
    UPDATE public.listings SET
      status = p_new_status,
      published_at = coalesce(published_at, now()),
      published_first_at = coalesce(published_first_at, now()),
      -- M5 / DEC-117 — LEAST(the seller's date, now() + the category's days);
      -- each side is left out when absent (LEAST skips NULL); NULL when both are.
      expires_at = LEAST(v_row.poster_expires_at,
        now() + make_interval(days => (SELECT c.expiry_days FROM public.categories c WHERE c.id = v_row.category_id))),
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status = 'closed' THEN
    UPDATE public.listings SET
      status = 'closed',
      clock_kept = true,
      kept_remaining = CASE WHEN v_row.expires_at IS NULL THEN NULL
                            ELSE greatest(v_row.expires_at - now(), interval '0') END,
      resume_status = v_row.status,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status = 'paused' THEN
    -- P-2 (a), DEC-328 — paused by the sweep: the time it had left and the live status it resumes to are kept.
    UPDATE public.listings SET
      status = 'paused',
      clock_kept = true,
      kept_remaining = CASE WHEN v_row.expires_at IS NULL THEN NULL
                            ELSE greatest(v_row.expires_at - now(), interval '0') END,
      resume_status = v_row.status,
      updated_at = now()
    WHERE id = p_listing_id;
  ELSIF p_new_status = 'expired' THEN
    -- Bundle 16 — the live status a renewal returns it to.
    UPDATE public.listings SET status = 'expired', resume_status = v_row.status, updated_at = now()
     WHERE id = p_listing_id;
  ELSIF p_new_status = 'removed' AND v_owner THEN
    -- Bundle 16 turn 3b (call F) — deleted by its owner: it leaves My listings (deleted_at); the record stays.
    UPDATE public.listings SET status = 'removed', tier = public.baseline_level_key(), tier_until = NULL, tier_source = NULL, reach = NULL, reach_until = NULL, reach_source = NULL, deleted_at = now(), updated_at = now()
     WHERE id = p_listing_id;
  ELSE
    UPDATE public.listings SET status = p_new_status, tier = CASE WHEN p_new_status = 'removed' THEN public.baseline_level_key() ELSE tier END, tier_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_until END, tier_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_source END, reach = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach END, reach_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_until END, reach_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_source END, updated_at = now()
     WHERE id = p_listing_id;
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_row.seller_id, 'state',
            jsonb_build_object('status', v_row.status),
            jsonb_build_object('status', p_new_status), v_uid);
  RETURN jsonb_build_object('ok', true, 'status', p_new_status);
END $function$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only; posting and reveals paused only inside the sentinel)
--   (a) the three bodies are the ones this file names (md5), each volatile, definer, search_path public, grants as before.
--   (b) posting paused, a seller's publish, an edit that needs review and a reveal (reveals paused) are each refused
--       paused:<switch> (400) and leave the row and the caller's count for the door's dial (post, revise, contact_reveal) as
--       they were; with the posting pause on, an edit that needs no review applies and counts its dial as any edit does.
--   (c) a seller's own draft or live ad into screening through transition_listing is refused reviewerOnly:<from>-screening
--       and stays as it was; a staff caller (listings:review) on their own ad is refused ownListing; the same staff caller
--       sends another seller's live ad back to review; the service role's moves into screening, from a draft and from a
--       removed ad, are not refused; an illegal move keeps illegalTransition.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_lang    text := public.language_code('base');
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
  v_cb      text := json_build_object('sub', v_b::text, 'role', 'authenticated')::text;
  v_sess    uuid := gen_random_uuid();
  v_cs      text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_cur     character(3) := 'XTS';
  v_role    uuid;
  v_draft   uuid := gen_random_uuid();
  v_live    uuid := gen_random_uuid();
  v_removed uuid := gen_random_uuid();
  v_slive   uuid := gen_random_uuid();
  v_sdraft  uuid := gen_random_uuid();
  v_wdraft  uuid := gen_random_uuid();
  v_blive   uuid := gen_random_uuid();
  v_answer  jsonb;
  v_certified uuid[];
  v_pauses  jsonb;
  v_before  text;
  v_after   text;
  v_n_before bigint;
  v_n_after  bigint;
  v_msg     text;
  v_got     text;
  v_fn      text;
  v_want    text;
BEGIN
  -- every pause switch as it stands before the proof: the proof leaves each exactly so (since and changed_by included)
  SELECT coalesce(jsonb_agg(jsonb_build_object('switch', s.switch, 'paused', s.paused, 'since', s.since, 'changed_by', s.changed_by)
                            ORDER BY s.switch), '[]'::jsonb)
    INTO v_pauses FROM public.pause_switches s;
  -- (a)
  FOR v_fn, v_want IN VALUES
    ('public.door_refused(text,text,text)', '8ba961a8e00b72df5d5ee3217a7c0fd0'),
    ('public.edit_my_listing(uuid,jsonb,uuid[],text)', '069de0fa64bf22b6236f5a4c7e8b59c9'),
    ('public.transition_listing_core(uuid,text)', '35fe09aa690dc26e31aff01114ecd440')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_want
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
                 FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (a): % is not the body this file names, or its flags differ', v_fn;
    END IF;
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
            <> (v_fn = 'public.edit_my_listing(uuid,jsonb,uuid[],text)')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (a): the grants of % differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-c2b1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_cs := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof: the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_b, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_b, v_s]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, d, 1000 FROM unnest(ARRAY[v_a, v_b, v_s]) u, unnest(ARRAY['post', 'revise', 'contact_reveal']) d;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    -- a scratch currency (K4: a recorded proof exception, as earlier proofs' 'XTS'): no real currency is picked
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof: the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('listings', 'review'));
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof: the permission listings:review is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');

    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_draft, v_a, v_cat, v_city, v_tag || ' draft', 'scratch description of the draft', v_code, 'draft', NULL, NULL, NULL, 'fixed', 100, v_cur),
           (v_live, v_a, v_cat, v_city, v_tag || ' live', 'scratch description of the live ad', v_code, 'active',
            now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_removed, v_a, v_cat, v_city, v_tag || ' removed', 'scratch description of the removed ad', v_code, 'removed',
            NULL, NULL, NULL, 'fixed', 100, v_cur),
           (v_slive, v_s, v_cat, v_city, v_tag || ' slive', 'scratch description of the staff ad', v_code, 'active',
            now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_sdraft, v_s, v_cat, v_city, v_tag || ' sdraft', 'scratch description of the staff draft', v_code, 'draft',
            NULL, NULL, NULL, 'fixed', 100, v_cur),
           (v_wdraft, v_a, v_cat, v_city, v_tag || ' wdraft', 'scratch description of the second draft', v_code, 'draft',
            NULL, NULL, NULL, 'fixed', 100, v_cur),
           (v_blive, v_b, v_cat, v_city, v_tag || ' blive', 'scratch description of the other ad', v_code, 'active',
            now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position)
    SELECT l, v_city, 1 FROM unnest(ARRAY[v_draft, v_live, v_slive, v_sdraft, v_wdraft, v_blive]) l;

    -- (b) posting paused: publish, an edit that needs review, a reveal (its own switch)
    UPDATE public.pause_switches SET paused = true WHERE switch = 'posting';
    PERFORM set_config('request.jwt.claims', v_ca, true);
    SELECT coalesce(sum(r.count), 0) INTO v_n_before FROM public.rate_limits r WHERE r.key = v_a::text AND r.action IN ('post', 'revise');
    SELECT to_jsonb(l)::text INTO v_before FROM public.listings l WHERE l.id = v_draft;
    v_answer := public.publish_listing(v_draft, NULL, NULL);
    IF (v_answer ->> 'message', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('paused:posting', 'false', '400') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): publish while posting is paused answered %', v_answer;
    END IF;
    SELECT to_jsonb(l)::text INTO v_after FROM public.listings l WHERE l.id = v_draft;
    IF v_after IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): a refused publish changed the ad';
    END IF;
    SELECT to_jsonb(l)::text INTO v_before FROM public.listings l WHERE l.id = v_live;
    v_answer := public.edit_my_listing(v_live, jsonb_build_object('title', v_tag || ' live, edited'), NULL, NULL);
    IF (v_answer ->> 'message', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('paused:posting', 'false', '400') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): an edit that needs review while posting is paused answered %', v_answer;
    END IF;
    SELECT to_jsonb(l)::text INTO v_after FROM public.listings l WHERE l.id = v_live;
    IF v_after IS DISTINCT FROM v_before OR EXISTS (SELECT 1 FROM public.listing_revisions r WHERE r.listing_id = v_live) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): a refused edit changed the ad or left a revision';
    END IF;
    SELECT coalesce(sum(r.count), 0) INTO v_n_after FROM public.rate_limits r WHERE r.key = v_a::text AND r.action IN ('post', 'revise');
    IF v_n_after IS DISTINCT FROM v_n_before THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): the pause''s refusals cost the caller % dial counts', v_n_after - v_n_before;
    END IF;
    -- an edit that needs no review applies as it did, and counts its dial; it sends the publishing certification a
    -- client sends (the statements that apply to the ad, and a language), so a database that holds a published
    -- publishing statement answers as one that holds none
    SELECT coalesce(array_agg((e ->> 'version_id')::uuid ORDER BY (e ->> 'version_id')::uuid), ARRAY[]::uuid[])
      INTO v_certified FROM jsonb_array_elements(public.legal_publishing_set(v_live)) e;
    v_answer := public.edit_my_listing(v_live, jsonb_build_object('price_amount', 150), v_certified, v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'status', v_answer ->> 'review') IS DISTINCT FROM ('true', 'active', 'false')
       OR (SELECT l.price_amount FROM public.listings l WHERE l.id = v_live) <> 150 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): an edit that needs no review while posting is paused answered %', v_answer;
    END IF;
    SELECT coalesce(sum(r.count), 0) INTO v_n_after FROM public.rate_limits r WHERE r.key = v_a::text AND r.action IN ('post', 'revise');
    IF v_n_after IS DISTINCT FROM v_n_before + 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): the edit that needs no review counted % dial counts, not 1', v_n_after - v_n_before;
    END IF;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'posting';

    UPDATE public.pause_switches SET paused = true WHERE switch = 'reveals';
    SELECT coalesce(sum(r.count), 0) INTO v_n_before FROM public.rate_limits r WHERE r.key = v_b::text AND r.action = 'contact_reveal';
    PERFORM set_config('request.jwt.claims', v_cb, true);
    v_answer := public.reveal_listing_contact('abcdefghjk');
    IF (v_answer ->> 'message', v_answer ->> 'ok', current_setting('response.status', true))
       IS DISTINCT FROM ('paused:reveals', 'false', '400') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): a reveal while reveals are paused answered %', v_answer;
    END IF;
    SELECT coalesce(sum(r.count), 0) INTO v_n_after FROM public.rate_limits r WHERE r.key = v_b::text AND r.action = 'contact_reveal';
    IF v_n_after IS DISTINCT FROM v_n_before THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (b): the paused reveal cost the caller % dial counts', v_n_after - v_n_before;
    END IF;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'reveals';

    -- (c) a move into screening: the seller's own, the staff caller's own, the staff caller's on another seller's, the service role's
    PERFORM set_config('request.jwt.claims', v_ca, true);
    SELECT to_jsonb(l)::text INTO v_before FROM public.listings l WHERE l.id = v_draft;
    v_answer := public.transition_listing(v_draft, 'screening');
    IF (v_answer ->> 'message', v_answer ->> 'ok') IS DISTINCT FROM ('reviewerOnly:draft-screening', 'false') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): a seller''s draft into screening answered %', v_answer;
    END IF;
    SELECT to_jsonb(l)::text INTO v_after FROM public.listings l WHERE l.id = v_draft;
    IF v_after IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): the refused move changed the draft';
    END IF;
    SELECT to_jsonb(l)::text INTO v_before FROM public.listings l WHERE l.id = v_live;
    v_answer := public.transition_listing(v_live, 'screening');
    IF (v_answer ->> 'message', v_answer ->> 'ok') IS DISTINCT FROM ('reviewerOnly:active-screening', 'false')
       OR (SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_live) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): a seller''s live ad into screening answered %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', v_cs, true);
    v_answer := public.transition_listing(v_sdraft, 'screening');
    IF (v_answer ->> 'message', v_answer ->> 'ok') IS DISTINCT FROM ('ownListing', 'false')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_sdraft) <> 'draft' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): a staff caller''s own ad into screening answered %', v_answer;
    END IF;
    v_answer := public.transition_listing_core(v_blive, 'screening');
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'screening')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_blive) <> 'screening' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): the reviewer''s send-back of another seller''s ad answered %', v_answer;
    END IF;
    v_got := NULL;
    BEGIN
      PERFORM public.transition_listing_core(v_blive, 'screening');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'illegalTransition:screening-screening' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): a move that is not legal answered %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_answer := public.transition_listing_core(v_wdraft, 'screening');
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'screening')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_wdraft) <> 'screening' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): the service role''s move of a draft into screening answered %', v_answer;
    END IF;
    v_answer := public.transition_listing_core(v_removed, 'screening');
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'screening')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_removed) <> 'screening' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof (c): the service role''s restore of a removed ad answered %', v_answer;
    END IF;

    RAISE EXCEPTION 'c2b-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2b-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('response.status', '', true);
  IF (SELECT coalesce(jsonb_agg(jsonb_build_object('switch', s.switch, 'paused', s.paused, 'since', s.since, 'changed_by', s.changed_by)
                                ORDER BY s.switch), '[]'::jsonb) FROM public.pause_switches s) IS DISTINCT FROM v_pauses
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name = v_tag || '-staff') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 1 proof: the rollback left a scratch row or changed a switch';
  END IF;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129180000') ON CONFLICT DO NOTHING;
