-- Cursor stage 2, pull request A, part 4, file 2 of 8 — THE APPEAL'S CLOSE CORE AND THE STATE LAW'S OVERTURN (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part C, the cores).
--   1. screening_appeal_close_core(appeal, state, answer verdict) → void (service role only): the ONE writer of an appeal's state, to the
--      repository's law of one place for a state's transitions. It locks the row; refuses staleAppeal unless the appeal is open; for overturned
--      refuses staleAppeal unless the ad is active or reduced (and badValue:verdict without an answering verdict of this ad); sets the state and
--      the answering verdict; for overturned writes the appealed verdict's row in screening_readings with the reason disagreement if none is there.
--   2. transition_listing_core, redeclared whole (md5 before 1ab08fb019b06f490ef0b54782839926, after 9c6d40c03d184d2c3c9451354718ec37). The changes, each at its place and
--      each marked "Stage 2 (A4)" in the body: (a) a DECIDER is a caller who holds screening:decide: the first authority check and the
--      reviewer branch's reviewerOnly check pass a decider as they pass a reviewer; a decider who is not a reviewer moves only a held ad and
--      overturns a refusal, and is refused reviewerOnly on any other move; the branch's second-factor check asks listings:review for a reviewer
--      and screening:decide for a decider who is not one. (b) From held a reviewer or a decider moves as a reviewer does today. (c) THE OVERTURN,
--      a new legal move: from rejected to active, legal only while a row of screening_appeals for this ad is open, for the service role (through
--      screening_gate, as every service move of the branch), a reviewer or a decider; without an open appeal it stays illegalTransition. (d)
--      After the overturn's update the core writes the person's verdict when a person moved it and closes every open appeal of the ad as
--      overturned through the close core with the answering verdict (the person's, or for the service role the verdict the gate read).
-- Chained after file 1 (the mark 20261204070000); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070000') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 2: the mark 20261204070000 (cursor-stage2-a4, file 1) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 2: the appeal close core already exists';
  END IF;
  IF to_regprocedure('public.screening_gate(text,uuid,text)') IS NULL OR to_regprocedure('public.screening_person_verdict(text,uuid,text,uuid)') IS NULL
     OR to_regprocedure('public.screening_fingerprint(text,uuid)') IS NULL OR to_regprocedure('public.screening_status_decision(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 2: the Part 1 helpers must exist';
  END IF;
  -- the body this file redeclares is the one Part 1's file 5 left (read back on ethio-staging)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '1ab08fb019b06f490ef0b54782839926' THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 2: transition_listing_core is not the body this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the close core
CREATE FUNCTION public.screening_appeal_close_core(p_appeal uuid, p_state text, p_answer_verdict uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_a      public.screening_appeals%ROWTYPE;
  v_status text;
BEGIN
  IF p_state IS NULL OR p_state NOT IN ('upheld', 'overturned') THEN
    PERFORM public.door_refuse('badValue', 'state');
  END IF;
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal no row holds left with its ad: nothing is there to close
  IF NOT FOUND OR v_a.state <> 'open' THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  IF p_answer_verdict IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = p_answer_verdict AND v.item_kind = v_a.item_kind AND v.item_id = v_a.item_id) THEN
    PERFORM public.door_refuse('badValue', 'verdict');
  END IF;
  IF p_state = 'overturned' THEN
    IF p_answer_verdict IS NULL THEN
      PERFORM public.door_refuse('badValue', 'verdict');
    END IF;
    SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;
    IF v_status IS NULL OR v_status NOT IN ('active', 'reduced') THEN
      PERFORM public.door_refuse('staleAppeal');
    END IF;
  END IF;
  UPDATE public.screening_appeals a SET state = p_state, answer_verdict_id = p_answer_verdict WHERE a.id = p_appeal;
  IF p_state = 'overturned' THEN
    -- every overturned appeal is read afterwards (the spec): the refused verdict joins the list if it is not there
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_a.verdict_id, 'disagreement') ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
END
$function$;
COMMENT ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) IS
  'Cursor stage 2 A4: the one writer of an appeal''s state. Opens to no caller: the state law, the decision doors and the seller''s send-again door call it. Service role only.';
REVOKE ALL ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the state machine, whole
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
      WHEN 'held'      THEN p_new_status IN ('active','reduced','rejected')
      -- Stage 2 (A4) — THE OVERTURN: a refused ad whose appeal is open returns to active, and only then.
      WHEN 'rejected'  THEN p_new_status = 'active'
                            AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open')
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
    UPDATE public.listings SET status = p_new_status, tier = CASE WHEN p_new_status = 'removed' THEN public.baseline_level_key() ELSE tier END, tier_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_until END, tier_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE tier_source END, reach = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach END, reach_until = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_until END, reach_source = CASE WHEN p_new_status = 'removed' THEN NULL ELSE reach_source END, updated_at = now()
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
  RETURN jsonb_build_object('ok', true, 'status', p_new_status);
END $function$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the body is the one this file names (md5), the flags and grants of the changed and the new function are as declared.
--   (b) the close core: every refusal answers its message and leaves the appeal, its readings and the ad as they were; an upheld close with no
--       answer; a close of a closed appeal; an overturned close of an ad that is not live; an overturned close with no answer or an answer of
--       another ad; an overturned close writes the disagreement reading and keeps a reading that was there.
--   (c) the state law's refusals leave every row as it was: a decider who is not a reviewer is refused reviewerOnly from screening and from a
--       live ad; no open appeal means illegalTransition for the service role, a reviewer and a decider; the owner who is a decider is refused
--       ownListing; a decider with no fresh second factor is refused (P0009); a caller with no second factor holds no permission; the
--       service role is refused autoOff with the switch off and noVerdict with no passing verdict.
--   (d) the overturn: by a decider, by a reviewer, by the service role with a passing verdict for this content; each writes one state revision,
--       closes every open appeal of the ad with its answering verdict (a person's verdict for a person, the gate's read for the service role),
--       writes the disagreement reading; a decider releases a held ad and a reviewer's move out of screening is as it was.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_r0      text;
  v_a       uuid := gen_random_uuid();
  v_d       uuid := gen_random_uuid();
  v_r       uuid := gen_random_uuid();
  v_sess_d  uuid := gen_random_uuid();
  v_sess_r  uuid := gen_random_uuid();
  v_sess_o  uuid := gen_random_uuid();
  v_sess_a  uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_a::text)::text;
  v_cd      text;
  v_cr      text;
  v_cx      text;
  v_cn      text;
  v_role_d  uuid;
  v_role_r  uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_scr     uuid := gen_random_uuid();
  v_scr2    uuid := gen_random_uuid();
  v_act     uuid := gen_random_uuid();
  v_held    uuid := gen_random_uuid();
  v_rej1    uuid := gen_random_uuid();
  v_rej2    uuid := gen_random_uuid();
  v_rej3    uuid := gen_random_uuid();
  v_rej4    uuid := gen_random_uuid();
  v_rej5    uuid := gen_random_uuid();
  v_rej6    uuid := gen_random_uuid();
  v_rej7    uuid := gen_random_uuid();
  v_rej8    uuid := gen_random_uuid();
  v_live1   uuid := gen_random_uuid();
  v_live2   uuid := gen_random_uuid();
  v_all     uuid[];
  v_vref    uuid;
  v_vpass   uuid;
  v_ap      uuid;
  v_ap2     uuid;
  v_apx     uuid;
  v_apc     uuid;
  v_apl1    uuid;
  v_apl2    uuid;
  v_vother  uuid;
  v_before  text;
  v_after   text;
  v_got     text;
  v_case    record;
  v_answer  jsonb;
  v_pv      public.screening_verdicts%ROWTYPE;
  v_msg     text;
  v_fn      text;
BEGIN
  -- (a)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
     IS DISTINCT FROM '9c6d40c03d184d2c3c9451354718ec37' THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (a): transition_listing_core is not the body this file names';
  END IF;
  FOR v_fn IN SELECT unnest(ARRAY['public.transition_listing_core(uuid,text)', 'public.screening_appeal_close_core(uuid,text,uuid)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-s2a4b-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_cd := json_build_object('sub', v_d::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_d::text)::text;
  v_cr := json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_r::text)::text;
  -- a decider whose second factor is older than ten minutes, and one whose session never used it
  v_cx := json_build_object('sub', v_d::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_o::text)::text;
  v_cn := json_build_object('sub', v_d::text, 'role', 'authenticated')::text;
  v_all := ARRAY[v_scr, v_scr2, v_act, v_held, v_rej1, v_rej2, v_rej3, v_rej4, v_rej5, v_rej6, v_rej7, v_rej8, v_live1, v_live2];
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_d, v_tag || '-d@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_r, v_tag || '-r@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- two staff roles: a decider who holds no listings permission, a reviewer who holds no screening permission; the seller is a decider too
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-decider', v_tag) RETURNING id INTO v_role_d;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-reviewer', v_tag) RETURNING id INTO v_role_r;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_d, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'decide';
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_r, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'listings' AND p.action = 'review';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_d, v_role_r)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof: the permissions screening:decide and listings:review are not both declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_d, v_role_d, 'global'), (v_a, v_role_d, 'global'), (v_r, v_role_r, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at) VALUES
      (gen_random_uuid(), v_d, v_tag || '-fd', 'totp', 'verified', now(), now()),
      (gen_random_uuid(), v_r, v_tag || '-fr', 'totp', 'verified', now(), now()),
      (gen_random_uuid(), v_a, v_tag || '-fa', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES
      (v_sess_d, v_d, now(), now(), 'aal2'), (v_sess_r, v_r, now(), now(), 'aal2'), (v_sess_o, v_d, now(), now(), 'aal2'),
      (v_sess_a, v_a, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method) VALUES
      (gen_random_uuid(), v_sess_d, now(), now(), 'totp'), (gen_random_uuid(), v_sess_r, now(), now(), 'totp'), (gen_random_uuid(), v_sess_a, now(), now(), 'totp'),
      (gen_random_uuid(), v_sess_o, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    -- the ads, one status each; an ad that enters screening has its job born by the trigger
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT t.id, v_a, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of ' || t.name, v_code, t.status, 'fixed', 100, v_cur
      FROM (VALUES (v_scr, 'scr', 'screening'), (v_scr2, 'scr2', 'screening'), (v_held, 'held', 'held'),
                   (v_rej1, 'rej1', 'rejected'), (v_rej2, 'rej2', 'rejected'), (v_rej3, 'rej3', 'rejected'), (v_rej4, 'rej4', 'rejected'),
                   (v_rej5, 'rej5', 'rejected'), (v_rej6, 'rej6', 'rejected'), (v_rej7, 'rej7', 'rejected'), (v_rej8, 'rej8', 'rejected'))
           AS t(id, name, status);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT t.id, v_a, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of ' || t.name, v_code, 'active', now(), now(), now() + interval '10 days',
           'fixed', 100, v_cur
      FROM (VALUES (v_act, 'act'), (v_live1, 'live1'), (v_live2, 'live2')) AS t(id, name);
    -- the refusals each appeal stands on (for the content as it is now), the one passing verdict of rej4 (newest), a reading on live2's
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    SELECT 'listing', t.id, t.id, 'first', public.screening_fingerprint('listing', t.id), 0.1, 'refuse', 'e2e-rules', now() - interval '1 hour'
      FROM (VALUES (v_rej1), (v_rej2), (v_rej4), (v_rej5), (v_rej6), (v_rej7), (v_rej8), (v_live1), (v_live2)) AS t(id);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    VALUES ('listing', v_act, v_act, 'first', public.screening_fingerprint('listing', v_act), 0.1, 'pass', 'e2e-rules', now())
    RETURNING id INTO v_vother;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'listing', v.item_id, v.item_id, v.id, v_a, v_code, 'scratch sentence', 1
      FROM public.screening_verdicts v WHERE v.item_id IN (v_rej1, v_rej2, v_rej4, v_rej5, v_rej6, v_rej7, v_rej8, v_live1, v_live2);
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'listing', v.item_id, v.item_id, v.id, v_a, v_code, 'scratch sentence', 2 FROM public.screening_verdicts v WHERE v.item_id = v_rej8;
    INSERT INTO public.screening_readings (verdict_id, reason)
    SELECT v.id, 'refusal' FROM public.screening_verdicts v WHERE v.item_id = v_live2;
    -- a closed appeal, for the stale case
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    VALUES ('listing', v_rej3, v_rej3, 'first', public.screening_fingerprint('listing', v_rej3), 0.1, 'refuse', 'e2e-rules', now())
    RETURNING id INTO v_vref;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('listing', v_rej3, v_rej3, v_vref, v_a, v_code, 'scratch sentence', 1, 'upheld') RETURNING id INTO v_apc;

    -- one row's whole state, for the refusals: the ad, its verdicts, its job, its revisions, its audit rows, its appeals and readings
    CREATE FUNCTION pg_temp.s2a4_snap(p_ad uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = p_ad)::text || '|'
                 || coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j WHERE j.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text)::text || '|'
                 || coalesce((SELECT string_agg(to_jsonb(x)::text, ',' ORDER BY x.id) FROM public.screening_appeals x WHERE x.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = p_ad)::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_snap(uuid) FROM PUBLIC;

    -- (b) the close core (service role)
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_live1 AND a.level = 1;
    SELECT a.id INTO v_ap2 FROM public.screening_appeals a WHERE a.item_id = v_live2 AND a.level = 1;
    SELECT a.id INTO v_apx FROM public.screening_appeals a WHERE a.item_id = v_rej7 AND a.level = 1;
    FOR v_case IN SELECT * FROM (VALUES
      (1, v_ap, NULL::text, v_vother, 'badValue:state', v_live1), (2, v_ap, 'maybe', v_vother, 'badValue:state', v_live1),
      (3, gen_random_uuid(), 'upheld', NULL::uuid, 'staleAppeal', v_live1), (4, v_apc, 'upheld', NULL, 'staleAppeal', v_rej3),
      (5, v_apx, 'overturned', (SELECT v.id FROM public.screening_verdicts v WHERE v.item_id = v_rej7), 'staleAppeal', v_rej7),
      (6, v_apx, 'overturned', NULL, 'badValue:verdict', v_rej7), (7, v_apx, 'upheld', v_vother, 'badValue:verdict', v_rej7),
      (8, v_ap, 'overturned', NULL, 'badValue:verdict', v_live1))
      AS t(n, appeal, state, answer, want, ad)
    LOOP
      v_before := pg_temp.s2a4_snap(v_case.ad);
      v_got := NULL;
      BEGIN
        PERFORM public.screening_appeal_close_core(v_case.appeal, v_case.state, v_case.answer);
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_got := SQLERRM;
      END;
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap(v_case.ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (b): close case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;
    -- an upheld close with no answer; the same appeal closed twice
    PERFORM public.screening_appeal_close_core(v_apx, 'upheld', NULL);
    IF NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_apx AND a.state = 'upheld' AND a.answer_verdict_id IS NULL)
       OR EXISTS (SELECT 1 FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = v_rej7) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (b): an upheld close left the appeal in a wrong state or wrote a reading';
    END IF;
    v_got := NULL;
    BEGIN
      PERFORM public.screening_appeal_close_core(v_apx, 'overturned', v_vother);
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'staleAppeal' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (b): a second close answered %', v_got;
    END IF;
    v_got := NULL;
    BEGIN
      PERFORM public.screening_appeal_close_core(v_apx, 'upheld', NULL);
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'staleAppeal' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (b): a second close of a closed appeal answered %', v_got;
    END IF;
    -- an overturned close of a live ad: the state, the answer, the reading; a reading that was there keeps its reason
    PERFORM public.screening_appeal_close_core(v_ap, 'overturned', (SELECT v.id FROM public.screening_verdicts v WHERE v.item_id = v_live1));
    PERFORM public.screening_appeal_close_core(v_ap2, 'overturned', (SELECT v.id FROM public.screening_verdicts v WHERE v.item_id = v_live2));
    IF (SELECT count(*) FROM public.screening_appeals a WHERE a.id IN (v_ap, v_ap2) AND a.state = 'overturned' AND a.answer_verdict_id IS NOT NULL) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id
                       WHERE v.item_id = v_live1 AND rd.reason = 'disagreement' AND rd.mark IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id
                       WHERE v.item_id = v_live2 AND rd.reason = 'refusal')
       OR (SELECT count(*) FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id IN (v_live1, v_live2)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (b): an overturned close wrote a wrong state, answer or reading';
    END IF;

    -- (c) the refusals of the state law, with the switch off first
    FOR v_case IN SELECT * FROM (VALUES
      ('d', v_scr, 'active', 'reviewerOnly:screening-active'), ('d', v_act, 'rejected', 'reviewerOnly:active-rejected'),
      ('d', v_rej3, 'active', 'illegalTransition:rejected-active'), ('r', v_rej3, 'active', 'illegalTransition:rejected-active'),
      ('s', v_rej3, 'active', 'illegalTransition:rejected-active'), ('d', v_rej1, 'held', 'illegalTransition:rejected-held'),
      ('o', v_rej6, 'active', 'ownListing'), ('n', v_rej6, 'active', 'notYourListing'), ('s', v_rej5, 'active', 'autoOff'))
      AS t(who, ad, to_status, want)
    LOOP
      PERFORM set_config('request.jwt.claims',
        CASE v_case.who WHEN 'd' THEN v_cd WHEN 'r' THEN v_cr WHEN 'o' THEN v_ca WHEN 'n' THEN v_cn ELSE '{}' END, true);
      v_before := pg_temp.s2a4_snap(v_case.ad);
      v_got := NULL;
      BEGIN
        PERFORM public.transition_listing_core(v_case.ad, v_case.to_status);
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_got := SQLERRM;
      END;
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap(v_case.ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (c): % to % answered % (wanted %) or changed a row', v_case.who, v_case.to_status, v_got, v_case.want;
      END IF;
    END LOOP;
    -- a decider whose second factor is older than ten minutes: the step-up refusal, nothing changed
    PERFORM set_config('request.jwt.claims', v_cx, true);
    v_before := pg_temp.s2a4_snap(v_rej6);
    v_got := NULL;
    BEGIN
      PERFORM public.transition_listing_core(v_rej6, 'active');
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_got := 'P0009';
    END;
    IF v_got IS DISTINCT FROM 'P0009' OR pg_temp.s2a4_snap(v_rej6) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (c): a decider with a stale second factor answered % or changed a row', v_got;
    END IF;
    -- the switch on: the service role with no passing verdict (the only verdict is a refusal)
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_before := pg_temp.s2a4_snap(v_rej5);
    v_got := NULL;
    BEGIN
      PERFORM public.transition_listing_core(v_rej5, 'active');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'noVerdict:active' OR pg_temp.s2a4_snap(v_rej5) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (c): the service role with no passing verdict answered % or changed a row', v_got;
    END IF;

    -- (d) the overturn
    -- by a decider who holds no listings permission
    PERFORM set_config('request.jwt.claims', v_cd, true);
    v_answer := public.transition_listing_core(v_rej1, 'active');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_rej1 AND v.pass = 'person';
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active' OR (SELECT l.status FROM public.listings l WHERE l.id = v_rej1) <> 'active'
       OR (SELECT l.published_at FROM public.listings l WHERE l.id = v_rej1) IS NULL
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_rej1 AND v.pass = 'person') <> 1
       OR v_pv.decision IS DISTINCT FROM 'pass' OR v_pv.reviewer IS DISTINCT FROM v_d OR v_pv.rules_version IS DISTINCT FROM 'person'
       OR v_pv.fingerprint IS DISTINCT FROM public.screening_fingerprint('listing', v_rej1)
       OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_rej1 AND r.kind = 'state') <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = v_rej1 AND a.state = 'overturned' AND a.answer_verdict_id = v_pv.id)
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id
                       WHERE v.item_id = v_rej1 AND v.pass = 'first' AND rd.reason = 'disagreement') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (d): the decider''s overturn answered % and left a wrong state', v_answer;
    END IF;
    -- by a reviewer
    PERFORM set_config('request.jwt.claims', v_cr, true);
    v_answer := public.transition_listing_core(v_rej2, 'active');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_rej2 AND v.pass = 'person';
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active' OR v_pv.reviewer IS DISTINCT FROM v_r OR v_pv.decision IS DISTINCT FROM 'pass'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = v_rej2 AND a.state = 'overturned' AND a.answer_verdict_id = v_pv.id)
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = v_rej2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (d): the reviewer''s overturn answered % and left a wrong state', v_answer;
    END IF;
    -- a reviewer's move out of screening is as it was: a person's verdict, the job closed superseded
    v_answer := public.transition_listing_core(v_scr2, 'active');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_scr2 AND v.pass = 'person' AND v.decision = 'pass' AND v.reviewer = v_r)
       OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_scr2 AND j.state IN ('queued', 'claimed')) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (d): the reviewer''s move out of screening answered %', v_answer;
    END IF;
    -- a decider releases a held ad (the reviewer's own rule), refuses from held
    PERFORM set_config('request.jwt.claims', v_cd, true);
    v_answer := public.transition_listing_core(v_held, 'active');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_held AND v.pass = 'person' AND v.decision = 'pass' AND v.reviewer = v_d) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (d): the decider''s release of a held ad answered %', v_answer;
    END IF;
    -- two open appeals of one ad close together, both with the one answer
    v_answer := public.transition_listing_core(v_rej8, 'active');
    SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_rej8 AND v.pass = 'person';
    IF (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_rej8 AND a.state = 'overturned' AND a.answer_verdict_id = v_pv.id) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (d): the overturn did not close both appeals of the ad';
    END IF;
    -- the service role, switch on, a passing verdict for this content, the newest: the gate's read answers the appeal
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    VALUES ('listing', v_rej4, v_rej4, 'appeal', public.screening_fingerprint('listing', v_rej4), 0.1, 'pass', 'e2e-rules', now())
    RETURNING id INTO v_vpass;
    v_answer := public.transition_listing_core(v_rej4, 'active');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = v_rej4 AND a.state = 'overturned' AND a.answer_verdict_id = v_vpass)
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_rej4 AND v.pass = 'person') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof (d): the service role''s overturn answered % or wrote a person''s verdict', v_answer;
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name IN (v_tag || '-decider', v_tag || '-reviewer'))
     OR to_regprocedure('pg_temp.s2a4_snap(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070100') ON CONFLICT DO NOTHING;
