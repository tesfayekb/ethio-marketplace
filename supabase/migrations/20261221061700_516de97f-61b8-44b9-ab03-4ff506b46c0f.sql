-- Cursor stage 5, lane C-2, file 3 of 6 — THE STAFF AUDIT ROWS (brief docs/governance/briefs/cursor-s5-c2.md, contract 8; INC-1443, INC-1450).
--   Three functions are redeclared whole as CREATE OR REPLACE (same arguments, results, flags; each REVOKE and GRANT restated). Each new body is byte
--   for byte the live one (md5s read in the pre-check) but for the named changes, proved by the post-check (the new body with them put back has the old
--   body's md5):
--     transition_listing_core(uuid, text): md5 a615c3c65ad81c855dc97017f164824d -> 4085e81fa401244cb7162c11734139dd
--       1. after the status move and its follow-ups, one log_audit('listing.status', 'listing', <id>, {from, to}) row for every transition whose caller is
--          neither the ad's owner nor the service role (a person's move: a reviewer's, an enforcer's, a decider's); the owner's own moves and the
--          service role's write none here; a door's own decision row (listing.rejected, the appeal and exception decisions) is the door's and stays.
--     assign_role(uuid, text, character): md5 fdd1ee0cd940b1a68d80d1c73938be7c -> 1748338144cd986f3f1ae81129057569
--       1. the INSERT's row count is read (GET DIAGNOSTICS) and the role.assign audit row is written only when the INSERT wrote a row; 2. the
--          variable it is read into. The answer is as it was.
--     revoke_role(uuid, text): md5 ab80b44d06a5858a043cd4e3c5bd7923 -> d78e039368593bdc4d889b0f41e08038
--       1. the DELETE's row count is read and the role.revoke audit row is written only when the DELETE removed a row; 2. the variable. The answer is as it was.
-- K4: the proof's scratch codes are the proof's own (XZ, XTS), as earlier proofs'. Chained after file 2 (the mark 20261221080100); its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-listings, admin-roles, admin-users, admin-audit

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221080100') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3: the mark 20261221080100 must be applied first';
  END IF;
  IF to_regprocedure('public.transition_listing_core(uuid,text)') IS NULL OR to_regprocedure('public.assign_role(uuid,text,character)') IS NULL OR to_regprocedure('public.revoke_role(uuid,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3: a function this file redeclares is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'a615c3c65ad81c855dc97017f164824d' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3: the live body of public.transition_listing_core is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.assign_role(uuid,text,character)'::regprocedure)
     IS DISTINCT FROM 'fdd1ee0cd940b1a68d80d1c73938be7c' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3: the live body of public.assign_role is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.revoke_role(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'ab80b44d06a5858a043cd4e3c5bd7923' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3: the live body of public.revoke_role is not the one this file redeclares';
  END IF;
  PERFORM set_config('s5c2f3.acl_t', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure), false);
  PERFORM set_config('s5c2f3.acl_a', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.assign_role(uuid,text,character)'::regprocedure), false);
  PERFORM set_config('s5c2f3.acl_r', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.revoke_role(uuid,text)'::regprocedure), false);
END $pre$;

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
  v_decider  boolean := false;
  v_answer   uuid;
  v_appeal   uuid;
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
    -- Stage 2 (A4) — a DECIDER holds screening:decide: the person who rules on a held ad, an exception or an appeal.
    v_decider  := public.has_permission(v_uid, 'screening', 'decide');
    IF NOT (v_owner OR v_reviewer OR v_enforcer OR v_decider) THEN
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
    IF NOT (v_service OR v_reviewer OR v_decider) THEN
      PERFORM public.door_refuse('reviewerOnly', v_row.status || '-' || p_new_status);
    END IF;
    -- Stage 2 (A4) — a decider who is not a reviewer moves only a held ad and overturns a refusal; review's own moves stay with review.
    IF NOT (v_service OR v_reviewer) AND v_row.status NOT IN ('held','rejected') THEN
      PERFORM public.door_refuse('reviewerOnly', v_row.status || '-' || p_new_status);
    END IF;
    -- DEC-403 (F1-6a ruling 2) — a reviewer never decides their own ad; after the staff refusal, so a seller who
    -- holds no staff permission keeps reviewerOnly.
    IF v_owner AND NOT v_service THEN
      PERFORM public.door_refuse('ownListing');
    END IF;
    IF NOT v_service THEN
      -- Stage 2 (A4) — the second factor of the caller's own permission: a reviewer's, else the decider's.
      IF v_reviewer THEN
        PERFORM public.require_step_up_if_needed('listings', 'review');
      ELSE
        PERFORM public.require_step_up_if_needed('screening', 'decide');
      END IF;
    END IF;
    v_ok := CASE v_row.status
      WHEN 'screening' THEN p_new_status IN ('active','reduced','rejected','held')
      -- Stage 2 (T1) — an ad held with the severe mark moves by a decider alone; a hold placed by hand carries no mark.
      WHEN 'held'      THEN p_new_status IN ('active','reduced','rejected')
                            AND (v_decider OR coalesce(v_row.screening->>'severe','false') <> 'true')
      -- Stage 2 (A4) — THE OVERTURN: a refused ad whose appeal is open returns to active, and only then.
      -- Stage 2 (T1) — by the service role (through screening_gate below) or by a decider.
      WHEN 'rejected'  THEN (p_new_status = 'active'
                             AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open')
                             AND (v_service OR v_decider))
                            -- Stage 2 (B3) — a severe code found on an appeal's read: the service role alone, through screening_gate below
                            OR (p_new_status = 'held' AND v_service)
      ELSE false
    END;
    -- Stage 2 (the state law) — a held ad is released by a person alone (DEC-446, DEC-455); out of review the service role moves an ad
    -- only with a verdict for exactly this content, while the market's switch is on (screening_gate refuses autoOff and noVerdict).
    IF v_service AND v_row.status = 'held' THEN
      PERFORM public.door_refuse('personOnly', v_row.status || '-' || p_new_status);
    END IF;
    IF v_ok AND v_service THEN
      PERFORM public.screening_gate('listing', p_listing_id, p_new_status);
    END IF;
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
      -- Stage 2 — a held ad is kept as evidence, out of its seller's hands (DEC-455), as a refused severe ad is.
      IF v_row.status = 'held' OR (v_row.status = 'rejected' AND coalesce(v_row.screening->>'severe','false') = 'true') THEN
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
    -- INC-1551 (DEC-600 and its mark): a hold writes the severe mark itself: true for the service role's hold (a severe finding, the only hold the
    -- service role makes), false for a hold placed by hand, whatever mark the row held before
    UPDATE public.listings SET status = p_new_status, tier = CASE WHEN p_new_status = 'removed' THEN public.baseline_level_key() ELSE tier END, tier_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_until END, tier_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_source END, reach = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach END, reach_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_until END, reach_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_source END, screening = CASE WHEN p_new_status = 'held' THEN coalesce(screening, '{}'::jsonb) || jsonb_build_object('severe', v_service) ELSE screening END, updated_at = now()
     WHERE id = p_listing_id;
  END IF;

  -- Stage 2 — a reviewer's move out of review is a person's verdict on this content; it closes the ad's open job.
  -- Stage 2 (A4) — the overturn by a person is a person's verdict too; it answers the appeal.
  IF NOT v_service AND ((v_row.status IN ('screening','held') AND p_new_status IN ('active','reduced','rejected','held'))
                        OR (v_row.status = 'rejected' AND p_new_status = 'active')) THEN
    v_answer := public.screening_person_verdict('listing', p_listing_id, public.screening_status_decision(p_new_status), v_uid);
  END IF;
  -- Stage 2 (A4) — the overturn closes every open appeal of the ad, through the one writer of an appeal's state; for the service role the
  -- answer is the verdict the gate just read.
  IF v_row.status = 'rejected' AND p_new_status = 'active' THEN
    IF v_service THEN
      SELECT v.id INTO v_answer FROM public.screening_verdicts v
       WHERE v.item_kind = 'listing' AND v.item_id = p_listing_id AND v.fingerprint = public.screening_fingerprint('listing', p_listing_id)
         AND v.decision = 'pass'
       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    END IF;
    FOR v_appeal IN SELECT a.id FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open' ORDER BY a.level, a.id LOOP
      PERFORM public.screening_appeal_close_core(v_appeal, 'overturned', v_answer);
    END LOOP;
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_row.seller_id, 'state',
            jsonb_build_object('status', v_row.status),
            jsonb_build_object('status', p_new_status), v_uid);
  -- INC-1443: a move of an ad's status by a person who is neither its owner nor the service role leaves its audit row (from, to);
  -- a door's own decision row stays as it is.
  IF NOT v_service AND NOT v_owner THEN
    PERFORM public.log_audit('listing.status', 'listing', p_listing_id::text,
      jsonb_build_object('from', v_row.status, 'to', p_new_status));
  END IF;
  RETURN jsonb_build_object('ok', true, 'status', p_new_status);
END $function$;

COMMENT ON FUNCTION public.transition_listing_core(uuid, text) IS
  'Cursor lane C-1: the one writer of a listing''s status; a move to held also writes the severe mark itself (true for the service role, false for a hold by hand). Cursor stage 5 lane C-2: a move by a person who is neither the ad''s owner nor the service role writes its listing.status audit row.';
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.assign_role(p_target_user uuid, p_role_name text, p_scope_country character DEFAULT NULL::bpchar)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx     public.door_ctx;
  v_role_id uuid;
  v_rows    integer;
BEGIN
  v_ctx := public.door_context('staff', 'roles', 'assign', 'staff_config', p_scope_country, 'match');

  IF p_role_name IN ('super_admin','user') THEN
    PERFORM public.door_refuse('roleReserved', p_role_name);
  END IF;
  SELECT id INTO v_role_id FROM public.roles WHERE name = p_role_name;
  IF v_role_id IS NULL THEN PERFORM public.door_refuse('unknownRole'); END IF;
  -- INC-1156: the scope's shape and the person, by the door's codes, before the insert reaches
  -- the column's length or the key.
  IF p_scope_country IS NOT NULL AND NOT public.is_country_code(upper(p_scope_country::text)) THEN
    PERFORM public.door_refuse('badCountryCode');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p_target_user) THEN
    PERFORM public.door_refuse('unknownUser');
  END IF;

  INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country, assigned_by)
  VALUES (p_target_user, v_role_id,
          CASE WHEN p_scope_country IS NULL THEN 'global' ELSE 'country' END,
          upper(p_scope_country), auth.uid())
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_rows = ROW_COUNT;

  -- INC-1450: the audit row says a grant was written: none when the person already held the role in that scope.
  IF v_rows > 0 THEN
    PERFORM public.log_audit('role.assign', 'user_roles', p_target_user::text,
      jsonb_build_object('role', p_role_name, 'scope_country', upper(p_scope_country),
                         'scope_type', CASE WHEN p_scope_country IS NULL THEN 'global' ELSE 'country' END));
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('assign_role', 'staff_config', SQLERRM);
END; $function$;

REVOKE ALL ON FUNCTION public.assign_role(uuid, text, character) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assign_role(uuid, text, character) TO authenticated;
GRANT ALL ON FUNCTION public.assign_role(uuid, text, character) TO service_role;

CREATE OR REPLACE FUNCTION public.revoke_role(p_target_user uuid, p_role_name text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx     public.door_ctx;
  v_role_id uuid;
  v_rows    integer;
BEGIN
  v_ctx := public.door_context('staff', 'roles', 'assign', 'staff_config', NULL, 'global');

  IF p_role_name IN ('super_admin','user') THEN
    PERFORM public.door_refuse('roleReserved', p_role_name);
  END IF;
  SELECT id INTO v_role_id FROM public.roles WHERE name = p_role_name;
  IF v_role_id IS NULL THEN PERFORM public.door_refuse('unknownRole'); END IF;

  DELETE FROM public.user_roles WHERE user_id = p_target_user AND role_id = v_role_id;
  GET DIAGNOSTICS v_rows = ROW_COUNT;

  -- INC-1450: the audit row says a grant was removed: none when the person did not hold the role.
  IF v_rows > 0 THEN
    PERFORM public.log_audit('role.revoke', 'user_roles', p_target_user::text,
      jsonb_build_object('role', p_role_name));
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('revoke_role', 'staff_config', SQLERRM);
END; $function$;

REVOKE ALL ON FUNCTION public.revoke_role(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_role(uuid, text) TO authenticated;
GRANT ALL ON FUNCTION public.revoke_role(uuid, text) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '4085e81fa401244cb7162c11734139dd' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: the live body of public.transition_listing_core is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  -- INC-1443: a move of an ad''s status by a person who is neither its owner nor the service role leaves its audit row (from, to)' || chr(59) || '' || chr(10) || '  -- a door''s own decision row stays as it is.' || chr(10) || '  IF NOT v_service AND NOT v_owner THEN' || chr(10) || '    PERFORM public.log_audit(''listing.status'', ''listing'', p_listing_id::text,' || chr(10) || '      jsonb_build_object(''from'', v_row.status, ''to'', p_new_status))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''status'', p_new_status)' || chr(59) || '' || chr(10) || '', ''))) <> length('  -- INC-1443: a move of an ad''s status by a person who is neither its owner nor the service role leaves its audit row (from, to)' || chr(59) || '' || chr(10) || '  -- a door''s own decision row stays as it is.' || chr(10) || '  IF NOT v_service AND NOT v_owner THEN' || chr(10) || '    PERFORM public.log_audit(''listing.status'', ''listing'', p_listing_id::text,' || chr(10) || '      jsonb_build_object(''from'', v_row.status, ''to'', p_new_status))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''status'', p_new_status)' || chr(59) || '' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: change 1 of public.transition_listing_core is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  -- INC-1443: a move of an ad''s status by a person who is neither its owner nor the service role leaves its audit row (from, to)' || chr(59) || '' || chr(10) || '  -- a door''s own decision row stays as it is.' || chr(10) || '  IF NOT v_service AND NOT v_owner THEN' || chr(10) || '    PERFORM public.log_audit(''listing.status'', ''listing'', p_listing_id::text,' || chr(10) || '      jsonb_build_object(''from'', v_row.status, ''to'', p_new_status))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''status'', p_new_status)' || chr(59) || '' || chr(10) || '', '  RETURN jsonb_build_object(''ok'', true, ''status'', p_new_status)' || chr(59) || '' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'a615c3c65ad81c855dc97017f164824d' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: the body of public.transition_listing_core differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.assign_role(uuid,text,character)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '1748338144cd986f3f1ae81129057569' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: the live body of public.assign_role is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  v_role_id uuid' || chr(59) || '' || chr(10) || '  v_rows    integer' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '', ''))) <> length('  v_role_id uuid' || chr(59) || '' || chr(10) || '  v_rows    integer' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: change 1 of public.assign_role is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  ON CONFLICT DO NOTHING' || chr(59) || '' || chr(10) || '  GET DIAGNOSTICS v_rows = ROW_COUNT' || chr(59) || '' || chr(10) || '' || chr(10) || '  -- INC-1450: the audit row says a grant was written: none when the person already held the role in that scope.' || chr(10) || '  IF v_rows > 0 THEN' || chr(10) || '    PERFORM public.log_audit(''role.assign'', ''user_roles'', p_target_user::text,' || chr(10) || '      jsonb_build_object(''role'', p_role_name, ''scope_country'', upper(p_scope_country),' || chr(10) || '                         ''scope_type'', CASE WHEN p_scope_country IS NULL THEN ''global'' ELSE ''country'' END))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '', ''))) <> length('  ON CONFLICT DO NOTHING' || chr(59) || '' || chr(10) || '  GET DIAGNOSTICS v_rows = ROW_COUNT' || chr(59) || '' || chr(10) || '' || chr(10) || '  -- INC-1450: the audit row says a grant was written: none when the person already held the role in that scope.' || chr(10) || '  IF v_rows > 0 THEN' || chr(10) || '    PERFORM public.log_audit(''role.assign'', ''user_roles'', p_target_user::text,' || chr(10) || '      jsonb_build_object(''role'', p_role_name, ''scope_country'', upper(p_scope_country),' || chr(10) || '                         ''scope_type'', CASE WHEN p_scope_country IS NULL THEN ''global'' ELSE ''country'' END))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: change 2 of public.assign_role is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  ON CONFLICT DO NOTHING' || chr(59) || '' || chr(10) || '  GET DIAGNOSTICS v_rows = ROW_COUNT' || chr(59) || '' || chr(10) || '' || chr(10) || '  -- INC-1450: the audit row says a grant was written: none when the person already held the role in that scope.' || chr(10) || '  IF v_rows > 0 THEN' || chr(10) || '    PERFORM public.log_audit(''role.assign'', ''user_roles'', p_target_user::text,' || chr(10) || '      jsonb_build_object(''role'', p_role_name, ''scope_country'', upper(p_scope_country),' || chr(10) || '                         ''scope_type'', CASE WHEN p_scope_country IS NULL THEN ''global'' ELSE ''country'' END))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '', '  ON CONFLICT DO NOTHING' || chr(59) || '' || chr(10) || '' || chr(10) || '  PERFORM public.log_audit(''role.assign'', ''user_roles'', p_target_user::text,' || chr(10) || '    jsonb_build_object(''role'', p_role_name, ''scope_country'', upper(p_scope_country),' || chr(10) || '                       ''scope_type'', CASE WHEN p_scope_country IS NULL THEN ''global'' ELSE ''country'' END))' || chr(59) || '' || chr(10) || '');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  v_role_id uuid' || chr(59) || '' || chr(10) || '  v_rows    integer' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '', '  v_role_id uuid' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'fdd1ee0cd940b1a68d80d1c73938be7c' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: the body of public.assign_role differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.revoke_role(uuid,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'd78e039368593bdc4d889b0f41e08038' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: the live body of public.revoke_role is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  v_role_id uuid' || chr(59) || '' || chr(10) || '  v_rows    integer' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '', ''))) <> length('  v_role_id uuid' || chr(59) || '' || chr(10) || '  v_rows    integer' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: change 1 of public.revoke_role is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  DELETE FROM public.user_roles WHERE user_id = p_target_user AND role_id = v_role_id' || chr(59) || '' || chr(10) || '  GET DIAGNOSTICS v_rows = ROW_COUNT' || chr(59) || '' || chr(10) || '' || chr(10) || '  -- INC-1450: the audit row says a grant was removed: none when the person did not hold the role.' || chr(10) || '  IF v_rows > 0 THEN' || chr(10) || '    PERFORM public.log_audit(''role.revoke'', ''user_roles'', p_target_user::text,' || chr(10) || '      jsonb_build_object(''role'', p_role_name))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '', ''))) <> length('  DELETE FROM public.user_roles WHERE user_id = p_target_user AND role_id = v_role_id' || chr(59) || '' || chr(10) || '  GET DIAGNOSTICS v_rows = ROW_COUNT' || chr(59) || '' || chr(10) || '' || chr(10) || '  -- INC-1450: the audit row says a grant was removed: none when the person did not hold the role.' || chr(10) || '  IF v_rows > 0 THEN' || chr(10) || '    PERFORM public.log_audit(''role.revoke'', ''user_roles'', p_target_user::text,' || chr(10) || '      jsonb_build_object(''role'', p_role_name))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: change 2 of public.revoke_role is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  DELETE FROM public.user_roles WHERE user_id = p_target_user AND role_id = v_role_id' || chr(59) || '' || chr(10) || '  GET DIAGNOSTICS v_rows = ROW_COUNT' || chr(59) || '' || chr(10) || '' || chr(10) || '  -- INC-1450: the audit row says a grant was removed: none when the person did not hold the role.' || chr(10) || '  IF v_rows > 0 THEN' || chr(10) || '    PERFORM public.log_audit(''role.revoke'', ''user_roles'', p_target_user::text,' || chr(10) || '      jsonb_build_object(''role'', p_role_name))' || chr(59) || '' || chr(10) || '  END IF' || chr(59) || '' || chr(10) || '', '  DELETE FROM public.user_roles WHERE user_id = p_target_user AND role_id = v_role_id' || chr(59) || '' || chr(10) || '' || chr(10) || '  PERFORM public.log_audit(''role.revoke'', ''user_roles'', p_target_user::text,' || chr(10) || '    jsonb_build_object(''role'', p_role_name))' || chr(59) || '' || chr(10) || '');
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  v_role_id uuid' || chr(59) || '' || chr(10) || '  v_rows    integer' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '', '  v_role_id uuid' || chr(59) || '' || chr(10) || 'BEGIN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'ab80b44d06a5858a043cd4e3c5bd7923' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 post: the body of public.revoke_role differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: each function's grant state is the one it had when the file began; the core stays service-only, the two doors stay
--       authenticated-callable and closed to anon and PUBLIC.
--   (b) SAU-1: a scratch reviewer's approve of a scratch ad writes one listing.status row (actor the reviewer, from screening, to active, entity type
--       listing). SAU-2: the owner's own close of it writes none, and the service role's move of another scratch ad writes none.
--   (c) SAU-3: a repeated assignment of a scratch role to a scratch person in one scratch market writes one user_roles row and one role.assign row,
--       and the repeat answers as the first did. SAU-4: a revoke of a role the person does not hold writes no role.revoke row; the revoke of the
--       held role writes one, and a second revoke none.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_rv      uuid := gen_random_uuid();
  v_adm     uuid := gen_random_uuid();
  v_tgt     uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_rr      uuid;
  v_ra      uuid;
  v_rg      uuid;
  v_rg2     uuid;
  v_ad      uuid;
  v_ad2     uuid;
  v_n       integer;
  v_msg     text;
  v_ans     jsonb;
  v_ans2    jsonb;
  v_row     record;
BEGIN
  -- (a)
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f3.acl_t') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: the grant state of transition_listing_core is not the one it had when the file began';
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.assign_role(uuid,text,character)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f3.acl_a') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: the grant state of assign_role is not the one it had when the file began';
  END IF;
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.revoke_role(uuid,text)'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f3.acl_r') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: the grant state of revoke_role is not the one it had when the file began';
  END IF;
  IF has_function_privilege('anon', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.assign_role(uuid,text,character)'::regprocedure, 'EXECUTE') OR NOT has_function_privilege('authenticated', 'public.assign_role(uuid,text,character)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.revoke_role(uuid,text)'::regprocedure, 'EXECUTE') OR NOT has_function_privilege('authenticated', 'public.revoke_role(uuid,text)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) a WHERE p.oid IN ('public.transition_listing_core(uuid,text)'::regprocedure, 'public.assign_role(uuid,text,character)'::regprocedure, 'public.revoke_role(uuid,text)'::regprocedure) AND a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (a): a grant is not the one the file restates';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5c2f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-seller@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_rv, v_tag || '-rv@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_adm, v_tag || '-adm@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_tgt, v_tag || '-tgt@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    -- the staff callers: a reviewer (listings:review) and a roles administrator (roles:assign), each with a verified factor and a session that used it just now
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-rv', v_tag) RETURNING id INTO v_rr;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-adm', v_tag) RETURNING id INTO v_ra;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-g1', v_tag) RETURNING id INTO v_rg;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-g2', v_tag) RETURNING id INTO v_rg2;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_rr, 'listings', 'review'), (v_ra, 'roles', 'assign')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_rv, v_rr, 'global'), (v_adm, v_ra, 'global');
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_adm, 'staff_config', 1000);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_rv, v_adm]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_rv, v_adm]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_rv, v_adm]) u;
    CREATE FUNCTION pg_temp.s5_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.s5_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.s5_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s5_service() FROM PUBLIC;
    -- an ad of the scratch seller, in the scratch city
    CREATE FUNCTION pg_temp.s5_ad(p_name text, p_seller uuid, p_status text) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s5c2f3-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s5c2f3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status = 'active' THEN now() END, CASE WHEN p_status = 'active' THEN now() END,
              CASE WHEN p_status = 'active' THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.s5_ad(text, uuid, text) FROM PUBLIC;

    -- (b) SAU-1: the reviewer's approve writes one listing.status row
    PERFORM pg_temp.s5_service();
    v_ad := pg_temp.s5_ad('approve', v_seller, 'screening');
    v_ad2 := pg_temp.s5_ad('service', v_seller, 'active');
    PERFORM pg_temp.s5_as(v_rv);
    PERFORM public.transition_listing_core(v_ad, 'active');
    PERFORM pg_temp.s5_service();
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'listing.status' AND a.entity_id = v_ad::text;
    SELECT a.actor_id, a.entity_type, a.meta INTO v_row FROM public.audit_log a WHERE a.action = 'listing.status' AND a.entity_id = v_ad::text;
    IF v_n <> 1 OR v_row.actor_id IS DISTINCT FROM v_rv OR v_row.entity_type IS DISTINCT FROM 'listing'
       OR v_row.meta ->> 'from' IS DISTINCT FROM 'screening' OR v_row.meta ->> 'to' IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (b) SAU-1: the reviewer''s approve wrote % listing.status row(s), meta %', v_n, v_row.meta;
    END IF;
    IF (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (b) SAU-1: the approve did not move the ad';
    END IF;
    -- SAU-2: the owner's own close and the service role's own move write none
    PERFORM pg_temp.s5_as(v_seller);
    PERFORM public.transition_listing_core(v_ad, 'closed');
    PERFORM pg_temp.s5_service();
    PERFORM public.transition_listing_core(v_ad2, 'expired');
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'listing.status' AND a.entity_id IN (v_ad::text, v_ad2::text);
    IF v_n <> 1 OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'closed'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad2) IS DISTINCT FROM 'expired' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (b) SAU-2: the owner''s close or the service role''s move wrote a listing.status row (% rows), or did not move the ad', v_n;
    END IF;

    -- (c) SAU-3: a repeated assignment, in the scratch market (a scope's column holds NULL for a global grant, which the table's key does not hold to one row)
    PERFORM pg_temp.s5_as(v_adm);
    v_ans := public.assign_role(v_tgt, v_tag || '-g1', v_code);
    v_ans2 := public.assign_role(v_tgt, v_tag || '-g1', v_code);
    PERFORM pg_temp.s5_service();
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true) OR v_ans2 IS DISTINCT FROM v_ans THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (c) SAU-3: the assignment answered % and its repeat %', v_ans, v_ans2;
    END IF;
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'role.assign' AND a.entity_id = v_tgt::text;
    IF v_n <> 1 OR (SELECT count(*) FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
                     WHERE ur.user_id = v_tgt AND r.name LIKE 'e2e-mig-s5c2f3-%') <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (c) SAU-3: the repeated assignment left % role.assign row(s) or a second grant', v_n;
    END IF;
    -- SAU-4: a revoke of a role the person does not hold, then of the one they hold, then again
    PERFORM pg_temp.s5_as(v_adm);
    v_ans := public.revoke_role(v_tgt, v_tag || '-g2');
    PERFORM pg_temp.s5_service();
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'role.revoke' AND a.entity_id = v_tgt::text;
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true) OR v_n <> 0 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (c) SAU-4: the revoke of a role the person does not hold answered % and wrote % role.revoke row(s)', v_ans, v_n;
    END IF;
    PERFORM pg_temp.s5_as(v_adm);
    v_ans := public.revoke_role(v_tgt, v_tag || '-g1');
    PERFORM pg_temp.s5_service();
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'role.revoke' AND a.entity_id = v_tgt::text;
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true) OR v_n <> 1
       OR EXISTS (SELECT 1 FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id WHERE ur.user_id = v_tgt AND r.name LIKE 'e2e-mig-s5c2f3-%') THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (c) SAU-4: the revoke of the held role answered % and wrote % role.revoke row(s), or the grant stands', v_ans, v_n;
    END IF;
    PERFORM pg_temp.s5_as(v_adm);
    v_ans := public.revoke_role(v_tgt, v_tag || '-g1');
    PERFORM pg_temp.s5_service();
    SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'role.revoke' AND a.entity_id = v_tgt::text;
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true) OR v_n <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 3 proof (c) SAU-4: the second revoke answered % and wrote a role.revoke row (% in all)', v_ans, v_n;
    END IF;

    RAISE EXCEPTION 'cursor-s5-c2-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-s5-c2-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s5c2f3-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_rv, v_adm, v_tgt) OR email LIKE 'e2e-mig-s5c2f3-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s5c2f3-%')
     OR to_regprocedure('pg_temp.s5_ad(text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221080200') ON CONFLICT DO NOTHING;
