-- Cursor stage 2, pull request T, part 1, file 1 of 2 - THE STATE LAW NAMES WHO DECIDES, AND THE REVIEWER'S DOOR HANDS IT NEITHER (brief
-- docs/governance/briefs/cursor-stage2-t1.md, Part A; INC-1483).
--   1. transition_listing_core, redeclared whole (md5 before 9c6d40c03d184d2c3c9451354718ec37, after b2eee176b7930aa46c9a19365d9bee64), generated from its last
--      declaration (20261204060100, file 2 of pull request A part 4) with ONE change, in the review branch's table of legal moves: (a) from
--      held, an ad whose screening holds severe true moves only for a decider (a caller who holds screening:decide); a held ad with no such
--      mark moves for the reviewer as it does; (b) from rejected, the move to active while an appeal is open is legal only for the service
--      role or a decider. A caller for whom the move is not legal is answered by the body's own last refusal, illegalTransition with
--      <from>-<to>. The service role's personOnly answer for a held ad stays where it is.
--   2. admin_review_listing, redeclared whole (md5 before 9e69c9abd328441324310bf9a17a7dc9, after f1a28b12c89a2dd85bbc8e30b12b85f7), generated from its last declaration
--      (20261126003400) with ONE change: immediately before it calls the state law, for every target, it reads the ad's status and its
--      severe mark under the row's lock (the locked read its rejected target already made serves that target and is not doubled) and refuses
--      illegalTransition with <from>-<to> when the ad is in rejected, or is held with the mark. An ad no row holds falls through to the state
--      law's own answer. Every other answer of the door, its order of refusals, its audit row and its notice are as they were.
-- No other function changes; the two doors of a decider (admin_decide_exception, admin_decide_appeal) still make both decisions.
-- Chained after the ledger's newest mark 20261204070900; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070900') THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 1: the ledger''s newest mark 20261204070900 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '9c6d40c03d184d2c3c9451354718ec37' THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 1: transition_listing_core is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_review_listing(uuid,text,text,text)'))
     IS DISTINCT FROM '9e69c9abd328441324310bf9a17a7dc9' THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 1: admin_review_listing is not the body this file redeclares';
  END IF;
  IF to_regprocedure('public.admin_decide_exception(uuid,text,text)') IS NULL OR to_regprocedure('public.admin_decide_appeal(uuid,text,text)') IS NULL
     OR to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 1: the decider''s doors and the appeal close core must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the state law, whole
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
      WHEN 'rejected'  THEN p_new_status = 'active'
                            AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open')
                            AND (v_service OR v_decider)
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

-- ------------------------------------------------------------ 2. the reviewer's door, whole
CREATE OR REPLACE FUNCTION public.admin_review_listing(p_listing_id uuid, p_new_status text, p_reason text DEFAULT NULL::text, p_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_scope  character(2);
  v_uid    uuid := auth.uid();
  v_note   text := nullif(btrim(coalesce(p_note, '')), '');
  v_from   text;
  v_seller uuid;
  v_answer jsonb;
  v_mark   text;
BEGIN
  -- DEC-402 — the reviewer's door: listings:review with its second factor, the dial staff_moderation, then the state
  -- machine's review transitions only (screening or held → active, reduced, rejected, held).
  -- DEC-404 — its authority is over the ad's home country, matched as the edit's is.
  SELECT l.home_country_code INTO v_scope FROM public.listings l WHERE l.id = p_listing_id;
  PERFORM public.door_context('staff', 'listings', 'review', 'staff_moderation', v_scope, 'match');
  IF p_new_status IS NULL OR p_new_status NOT IN ('active','reduced','rejected','held') THEN
    PERFORM public.door_refuse('badValue', 'status');
  END IF;
  -- DEC-469 — a rejection is a removal's decision: a reason from the remove list, a note only for 'other' (at most 500
  -- characters); approve and hold ask nothing.
  IF p_new_status = 'rejected' THEN
    IF p_reason IS NULL OR p_reason NOT IN ('prohibited','misleading','duplicate','contact_in_text','photo','rules','other') THEN
      PERFORM public.door_refuse('badValue', 'reason');
    END IF;
    IF p_reason = 'other' AND v_note IS NULL THEN
      PERFORM public.door_refuse('noteRequired');
    END IF;
    IF v_note IS NOT NULL AND char_length(v_note) > 500 THEN
      PERFORM public.door_refuse('noteTooLong');
    END IF;
    SELECT l.status, l.seller_id, coalesce(l.screening->>'severe','false') INTO v_from, v_seller, v_mark
      FROM public.listings l WHERE l.id = p_listing_id FOR UPDATE;
  ELSIF p_reason IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'reason');
  ELSIF v_note IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'note');
  END IF;
  -- Stage 2 (T1) — an ad in rejected, or held with the severe mark, is decided at the decider's doors: refused before the state law is
  -- asked, whatever the target. The rejected target's locked read above serves it; every other target reads the same two facts here.
  IF p_new_status <> 'rejected' THEN
    SELECT l.status, coalesce(l.screening->>'severe','false') INTO v_from, v_mark
      FROM public.listings l WHERE l.id = p_listing_id FOR UPDATE;
  END IF;
  IF v_from = 'rejected' OR (v_from = 'held' AND v_mark = 'true') THEN
    PERFORM public.door_refuse('illegalTransition', v_from || '-' || p_new_status);
  END IF;
  v_answer := public.transition_listing_core(p_listing_id, p_new_status);
  IF p_new_status = 'rejected' THEN
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
      VALUES (v_uid, 'listing.rejected', 'listing', p_listing_id::text,
              jsonb_strip_nulls(jsonb_build_object('from', v_from, 'to', p_new_status, 'reason', p_reason, 'note', v_note)));
    INSERT INTO public.seller_notices (seller_id, listing_id, kind, fields, reason, note)
      VALUES (v_seller, p_listing_id, 'admin_reject', ARRAY['status'], p_reason, v_note);
  END IF;
  RETURN v_answer;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_review_listing', 'staff_moderation', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_review_listing(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_listing(uuid, text, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) catalog facts of both functions (definer, VOLATILE, search_path public, return type jsonb, the grants as they stand) and each body's md5.
--   (b) the state law, called with a scratch caller's claims. A caller who holds listings:review alone: a refused ad with an open appeal to
--       active answers illegalTransition rejected-active; an ad held with the mark to active, reduced and rejected answers illegalTransition each
--       time; the service role is still refused personOnly for a held ad. Each refusal leaves the ad and everything about it as it was. Controls:
--       an ad held with no mark, one held with the mark false, and one in screening are moved by that reviewer; a decider alone makes the
--       overturn (its appeal closes with its person's verdict) and moves an ad held with the mark; a holder of both permissions does the same;
--       the service role makes the overturn through screening_gate.
--   (c) the reviewer's door, for a caller who holds listings:review alone and for one who holds both: a refused ad with an open appeal and an ad
--       held with the mark each answer illegalTransition for every target with nothing written, each refusal metered once; an ad held with no
--       mark and an ad in screening are moved as they were (controls); an ad no row holds is answered by the state law.
--   (d) the two doors of a decider still make both decisions: a release and a refusal of an ad held with the mark, an overturn and an upheld
--       appeal, one call each, on planted rows.
DO $proof$
DECLARE
  v_hex      text := replace(gen_random_uuid()::text, '-', '');
  v_tag      text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code     character(2) := 'XZ';
  v_cur      character(3) := 'XTS';
  v_r0       text;
  -- the people: the seller; a decider alone; a reviewer alone; a holder of both permissions
  v_a        uuid := gen_random_uuid();
  v_d        uuid := gen_random_uuid();
  v_r        uuid := gen_random_uuid();
  v_b        uuid := gen_random_uuid();
  v_users    uuid[];
  v_role_d   uuid;
  v_role_r   uuid;
  v_role_b   uuid;
  v_anc      uuid;
  v_region   uuid;
  v_city     uuid;
  v_cat      uuid;
  v_ads      jsonb;
  v_all      uuid[];
  v_ad       uuid;
  v_ap       uuid;
  v_vpass    uuid;
  v_case     record;
  v_ans      jsonb;
  v_before   text;
  v_n0       bigint;
  v_n        integer := 0;
  v_msg      text;
  v_fn       text;
  v_md5      text;
BEGIN
  -- (a)
  FOR v_fn, v_md5 IN VALUES
    ('public.transition_listing_core(uuid,text)', 'b2eee176b7930aa46c9a19365d9bee64'),
    ('public.admin_review_listing(uuid,text,text,text)', 'f1a28b12c89a2dd85bbc8e30b12b85f7')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_md5
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND p.prorettype = 'jsonb'::regtype
                 FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       -- the core is closed to the browser's role, the door is open to it
       OR (v_fn LIKE '%core%') = has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (a): % is not the body this file names, or its flags or grants differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-s2t1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_users := ARRAY[v_a, v_d, v_r, v_b];
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- the three staff roles: a decider who holds no listings permission, a reviewer who holds no screening permission, a holder of both
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-d', v_tag) RETURNING id INTO v_role_d;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_role_r;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-b', v_tag) RETURNING id INTO v_role_b;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_d, 'screening', 'decide'), (v_role_r, 'listings', 'review'), (v_role_b, 'listings', 'review'), (v_role_b, 'screening', 'decide'))
           AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_d, v_role_r, v_role_b)) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof: the permissions screening:decide and listings:review are not both declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_d, v_role_d, 'global'), (v_r, v_role_r, 'global'), (v_b, v_role_b, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'staff_moderation', 1000 FROM unnest(ARRAY[v_d, v_r, v_b]) u;
    -- every staff person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_d, v_r, v_b]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_d, v_r, v_b]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_d, v_r, v_b]) u;

    -- the proof's own helpers (rolled back with the rest)
    -- the ads: name, status, the screening mark it carries, the level of the open appeal it stands under
    CREATE FUNCTION pg_temp.s2t1_rows() RETURNS TABLE (name text, status text, mark text, lvl smallint) LANGUAGE sql AS $rows$
      VALUES ('rj1', 'rejected', NULL::text, 1::smallint), ('rj2', 'rejected', NULL, 1::smallint), ('rj3', 'rejected', NULL, 1::smallint),
             ('rj4', 'rejected', NULL, 1::smallint), ('rj5', 'rejected', NULL, 1::smallint),
             ('rj7', 'rejected', NULL, 2::smallint), ('rj8', 'rejected', NULL, 2::smallint),
             ('hs1', 'held', '{"severe": true}', NULL), ('hs2', 'held', '{"severe": true}', NULL), ('hs3', 'held', '{"severe": true}', NULL),
             ('hs4', 'held', '{"severe": true}', NULL), ('hs5', 'held', '{"severe": true}', NULL), ('hs6', 'held', '{"severe": true}', NULL),
             ('hp1', 'held', NULL, NULL), ('hp2', 'held', '{"severe": false}', NULL), ('hp3', 'held', NULL, NULL), ('hp4', 'held', NULL, NULL),
             ('sc1', 'screening', NULL, NULL), ('sc2', 'screening', NULL, NULL), ('sc3', 'screening', NULL, NULL)
    $rows$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1_rows() FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2t1_ad(p_name text) RETURNS uuid LANGUAGE sql STABLE AS $ad$
      SELECT (current_setting('s2t1.ads')::jsonb ->> p_name)::uuid
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1_ad(text) FROM PUBLIC;
    -- the caller's claims: 's' is the service role (no sub), the others are the scratch people (second factor used just now)
    CREATE FUNCTION pg_temp.s2t1_as(p_who text) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims',
        CASE WHEN p_who = 's' THEN '{"role":"service_role"}'
             ELSE json_build_object('sub', current_setting('s2t1.users')::jsonb ->> p_who, 'role', 'authenticated', 'aal', 'aal2',
                                    'session_id', current_setting('s2t1.users')::jsonb ->> p_who)::text END, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1_as(text) FROM PUBLIC;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.s2t1_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', a raised refusal's text, or a door envelope's message
    CREATE FUNCTION pg_temp.s2t1_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN p_json ->> 'refused'
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1_code(jsonb) FROM PUBLIC;
    -- one ad's whole state, for the refusals: the ad, its verdicts, jobs, revisions, notices, audit rows, appeals and readings
    CREATE FUNCTION pg_temp.s2t1_snap(p_ad uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = p_ad)::text || '|'
                 || coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j WHERE j.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text)::text || '|'
                 || coalesce((SELECT string_agg(to_jsonb(x)::text, ',' ORDER BY x.id) FROM public.screening_appeals x WHERE x.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_readings rd JOIN public.screening_verdicts v ON v.id = rd.verdict_id WHERE v.item_id = p_ad)::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1_snap(uuid) FROM PUBLIC;

    -- the ads, one uuid each (named once, read through the helper), the marks they carry and the appeals they stand under
    SELECT jsonb_object_agg(r.name, gen_random_uuid()) INTO v_ads FROM pg_temp.s2t1_rows() r;
    PERFORM set_config('s2t1.ads', v_ads::text, true);
    PERFORM set_config('s2t1.users', jsonb_build_object('a', v_a, 'd', v_d, 'r', v_r, 'b', v_b)::text, true);
    v_all := ARRAY(SELECT e.value::uuid FROM jsonb_each_text(v_ads) e);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT (v_ads ->> r.name)::uuid, v_a, v_cat, v_city, v_tag || ' ' || r.name, 'scratch description of ' || r.name, v_code, r.status, 'fixed', 100, v_cur
      FROM pg_temp.s2t1_rows() r;
    UPDATE public.listings l SET screening = r.mark::jsonb FROM pg_temp.s2t1_rows() r WHERE l.id = (v_ads ->> r.name)::uuid AND r.mark IS NOT NULL;
    -- the refusal each appeal stands on (for the content as it is now), then the appeals: first-level for rj1 to rj5, second-level for rj7 and rj8
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    SELECT 'listing', (v_ads ->> r.name)::uuid, (v_ads ->> r.name)::uuid, 'first', public.screening_fingerprint('listing', (v_ads ->> r.name)::uuid),
           0.1, 'refuse', 'e2e-rules', now() - interval '1 hour'
      FROM pg_temp.s2t1_rows() r WHERE r.lvl IS NOT NULL;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'listing', v.item_id, v.item_id, v.id, v_a, v_code, 'scratch sentence', r.lvl
      FROM public.screening_verdicts v JOIN pg_temp.s2t1_rows() r ON (v_ads ->> r.name)::uuid = v.item_id WHERE r.lvl IS NOT NULL;

    -- (b) the state law
    -- the refusals first: the body's own answer, the ad and everything about it as it was
    FOR v_case IN SELECT * FROM (VALUES
      ('r', 'rj1', 'active',   'illegalTransition:rejected-active'),
      ('r', 'hs1', 'active',   'illegalTransition:held-active'),
      ('r', 'hs1', 'reduced',  'illegalTransition:held-reduced'),
      ('r', 'hs1', 'rejected', 'illegalTransition:held-rejected'),
      ('s', 'hs1', 'active',   'personOnly:held-active'))
      AS t(who, ad, to_status, want)
    LOOP
      PERFORM pg_temp.s2t1_as(v_case.who);
      v_ad := pg_temp.s2t1_ad(v_case.ad);
      v_before := pg_temp.s2t1_snap(v_ad);
      v_ans := pg_temp.s2t1_call(format('public.transition_listing_core(%L, %L)', v_ad, v_case.to_status));
      IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM v_case.want OR pg_temp.s2t1_snap(v_ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (b): % on % to % answered % (wanted %) or changed a row', v_case.who, v_case.ad, v_case.to_status, v_ans, v_case.want;
      END IF;
    END LOOP;
    -- the controls: the reviewer moves an ad held with no mark, one held with the mark false and one in screening; a decider alone and a holder
    -- of both move an ad held with the mark and make the overturn
    FOR v_case IN SELECT * FROM (VALUES
      ('r', 'hp1', 'active'), ('r', 'hp2', 'reduced'), ('r', 'sc1', 'active'),
      ('d', 'hs2', 'active'), ('d', 'rj2', 'active'), ('b', 'hs3', 'rejected'), ('b', 'rj3', 'active'))
      AS t(who, ad, to_status)
    LOOP
      PERFORM pg_temp.s2t1_as(v_case.who);
      v_ad := pg_temp.s2t1_ad(v_case.ad);
      v_ans := pg_temp.s2t1_call(format('public.transition_listing_core(%L, %L)', v_ad, v_case.to_status));
      IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'status') IS DISTINCT FROM v_case.to_status
         OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_case.to_status
         OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_ad AND r.kind = 'state') <> 1
         OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad AND v.pass = 'person'
                           AND v.reviewer = (current_setting('s2t1.users')::jsonb ->> v_case.who)::uuid) THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (b): the control % on % to % answered % or left a wrong state', v_case.who, v_case.ad, v_case.to_status, v_ans;
      END IF;
    END LOOP;
    -- the two overturns by a person closed their appeals with that person's verdict
    IF (SELECT count(*) FROM public.screening_appeals a JOIN public.screening_verdicts v ON v.id = a.answer_verdict_id
         WHERE a.item_id IN (pg_temp.s2t1_ad('rj2'), pg_temp.s2t1_ad('rj3')) AND a.state = 'overturned' AND v.pass = 'person') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (b): an overturn by a person did not close its appeal with the person''s verdict';
    END IF;
    -- the service role: the overturn through screening_gate (the switch on, a passing verdict for this content), as it stands
    PERFORM pg_temp.s2t1_as('s');
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_ad := pg_temp.s2t1_ad('rj4');
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    VALUES ('listing', v_ad, v_ad, 'appeal', public.screening_fingerprint('listing', v_ad), 0.1, 'pass', 'e2e-rules', now())
    RETURNING id INTO v_vpass;
    v_ans := pg_temp.s2t1_call(format('public.transition_listing_core(%L, %L)', v_ad, 'active'));
    IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'status') IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = v_ad AND a.state = 'overturned' AND a.answer_verdict_id = v_vpass)
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad AND v.pass = 'person') THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (b): the service role''s overturn answered % or left a wrong state', v_ans;
    END IF;
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;

    -- (c) the reviewer's door: every refusal answered at its status with nothing written, each metered once
    v_n0 := (SELECT coalesce(sum(d.count), 0) FROM public.door_refusals d WHERE d.day = current_date AND d.door = 'admin_review_listing');
    FOR v_case IN SELECT * FROM (VALUES
      ('r', 'rj5', 'active',   NULL::text, 'illegalTransition:rejected-active'),
      ('r', 'rj5', 'rejected', 'rules',    'illegalTransition:rejected-rejected'),
      ('r', 'rj5', 'held',     NULL,       'illegalTransition:rejected-held'),
      ('b', 'rj5', 'active',   NULL,       'illegalTransition:rejected-active'),
      ('b', 'rj5', 'rejected', 'rules',    'illegalTransition:rejected-rejected'),
      ('r', 'hs4', 'active',   NULL,       'illegalTransition:held-active'),
      ('r', 'hs4', 'reduced',  NULL,       'illegalTransition:held-reduced'),
      ('r', 'hs4', 'rejected', 'rules',    'illegalTransition:held-rejected'),
      ('r', 'hs4', 'held',     NULL,       'illegalTransition:held-held'),
      ('b', 'hs4', 'active',   NULL,       'illegalTransition:held-active'),
      ('b', 'hs4', 'reduced',  NULL,       'illegalTransition:held-reduced'),
      ('b', 'hs4', 'rejected', 'rules',    'illegalTransition:held-rejected'))
      AS t(who, ad, to_status, reason, want)
    LOOP
      PERFORM pg_temp.s2t1_as(v_case.who);
      v_ad := pg_temp.s2t1_ad(v_case.ad);
      v_before := pg_temp.s2t1_snap(v_ad);
      v_ans := pg_temp.s2t1_call(format('public.admin_review_listing(%L, %L, %L)', v_ad, v_case.to_status, v_case.reason));
      IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM v_case.want
         OR current_setting('response.status', true) IS DISTINCT FROM public.door_refusal_status('illegalTransition')
         OR pg_temp.s2t1_snap(v_ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (c): % on % to % answered % (wanted %) or changed a row', v_case.who, v_case.ad, v_case.to_status, v_ans, v_case.want;
      END IF;
      v_n := v_n + 1;
    END LOOP;
    -- an ad no row holds is answered by the state law, as before
    FOR v_case IN SELECT * FROM (VALUES ('r'), ('b')) AS t(who)
    LOOP
      PERFORM pg_temp.s2t1_as(v_case.who);
      v_ans := pg_temp.s2t1_call(format('public.admin_review_listing(%L, %L)', gen_random_uuid(), 'active'));
      IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'notYourListing' THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (c): % on an ad no row holds answered %', v_case.who, v_ans;
      END IF;
      v_n := v_n + 1;
    END LOOP;
    IF (SELECT coalesce(sum(d.count), 0) FROM public.door_refusals d WHERE d.day = current_date AND d.door = 'admin_review_listing') IS DISTINCT FROM v_n0 + v_n THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (c): door_refusals did not meter the % refusals', v_n;
    END IF;
    -- the controls: an ad held with no mark and an ad in screening are moved
    FOR v_case IN SELECT * FROM (VALUES
      ('r', 'hp3', 'active', NULL::text), ('b', 'hp4', 'reduced', NULL), ('r', 'sc2', 'active', NULL), ('b', 'sc3', 'rejected', 'rules'))
      AS t(who, ad, to_status, reason)
    LOOP
      PERFORM pg_temp.s2t1_as(v_case.who);
      v_ad := pg_temp.s2t1_ad(v_case.ad);
      v_ans := pg_temp.s2t1_call(format('public.admin_review_listing(%L, %L, %L)', v_ad, v_case.to_status, v_case.reason));
      IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'status') IS DISTINCT FROM v_case.to_status
         OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_case.to_status
         OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_ad AND r.kind = 'state') <> 1 THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (c): the control % on % to % answered % or left a wrong state', v_case.who, v_case.ad, v_case.to_status, v_ans;
      END IF;
    END LOOP;

    -- (d) the two doors of a decider, one call each: a release and a refusal of an ad held with the mark, an overturn and an upheld appeal
    PERFORM pg_temp.s2t1_as('d');
    v_ad := pg_temp.s2t1_ad('hs5');
    v_ans := pg_temp.s2t1_call(format('public.admin_decide_exception(%L, %L, %L)', v_ad, 'release', 'scratch reason'));
    IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'status') IS DISTINCT FROM 'active'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'active'
       OR (SELECT l.screening ->> 'severe' FROM public.listings l WHERE l.id = v_ad) IS NOT NULL
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad AND v.pass = 'person' AND v.decision = 'pass' AND v.reviewer = v_d) THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (d): the decider''s release answered % or left a wrong state', v_ans;
    END IF;
    v_ad := pg_temp.s2t1_ad('hs6');
    v_ans := pg_temp.s2t1_call(format('public.admin_decide_exception(%L, %L, %L)', v_ad, 'refuse', 'scratch reason'));
    IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'status') IS DISTINCT FROM 'rejected'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'rejected'
       OR (SELECT l.screening ->> 'severe' FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad AND v.pass = 'person' AND v.decision = 'refuse' AND v.reviewer = v_d) THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (d): the decider''s refusal answered % or left a wrong state', v_ans;
    END IF;
    v_ad := pg_temp.s2t1_ad('rj7');
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_ad;
    v_ans := pg_temp.s2t1_call(format('public.admin_decide_appeal(%L, %L, %L)', v_ap, 'overturned', 'scratch reason'));
    IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'outcome') IS DISTINCT FROM 'overturned'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'overturned') THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (d): the decider''s overturn answered % or left a wrong state', v_ans;
    END IF;
    v_ad := pg_temp.s2t1_ad('rj8');
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_ad;
    v_ans := pg_temp.s2t1_call(format('public.admin_decide_appeal(%L, %L, %L)', v_ap, 'upheld', 'scratch reason'));
    IF pg_temp.s2t1_code(v_ans) IS DISTINCT FROM 'ok' OR (v_ans ->> 'outcome') IS DISTINCT FROM 'upheld'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld') THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof (d): the decider''s upheld appeal answered % or left a wrong state', v_ans;
    END IF;

    RAISE EXCEPTION 'stage2-t1-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t1-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name IN (v_tag || '-d', v_tag || '-r', v_tag || '-b'))
     OR to_regprocedure('pg_temp.s2t1_snap(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261205060000') ON CONFLICT DO NOTHING;
