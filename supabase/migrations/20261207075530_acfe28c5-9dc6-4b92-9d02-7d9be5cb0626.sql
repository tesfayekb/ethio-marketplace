-- Cursor stage 2, pull request B, part 2 (second half, first task), file 4 of 9 — THE STATE LAW: A REFUSED AD MAY BE HELD BY THE SERVICE ROLE (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Part B, THE STATE LAW).
--   transition_listing_core is redeclared whole with one move added in its review branch: from rejected the service role may also move to held (a
--   severe code found on an appeal's read), under the gate as every service move is (screening_gate reads a hold verdict for exactly this content
--   while the market's switch is on). Every other move from rejected stays as it is: the overturn to active needs an open appeal and a decider or
--   the service role. Nothing else of the body changes; a staff caller is refused the new move illegalTransition as today, and a held ad stays a
--   person's alone (personOnly). The screening_appeal_left_close trigger still closes any appeal left open by the move.
-- Body byte for byte the live one but for the lines marked B3; same signature, flags and grants. Chained after 20261207100200; its own mark is the
-- last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100200') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 4: the previous mark 20261207100200 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'b2eee176b7930aa46c9a19365d9bee64' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 4: the live transition_listing_core body is not the one this file redeclares';
  END IF;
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
COMMENT ON FUNCTION public.transition_listing_core(uuid, text) IS
  'The state law: every move of a listing''s status, its gates in order; from rejected the service role may move to held (an appeal''s severe finding), under the gate. Service role and the doors that call it.';
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to the browser roles, definer, volatile, the body as declared.
--   (b) the new move as the service role: the market's switch off is autoOff; with it on, no hold verdict for the content (none, a pass, a refusal
--       newest) is noVerdict; a hold verdict for exactly this content moves the ad to held and the trigger closes an open appeal upheld; an ad with
--       no appeal moves too (the apply closes the appeal first); a revision row is written.
--   (c) the moves that stood: the service role's overturn with an open appeal and a pass verdict; the overturn with no open appeal and a move to reduced
--       are illegalTransition; a held ad stays a person's alone (personOnly).
--   (d) a person on staff — a decider, a reviewer, both — is refused rejected to held (illegalTransition), with nothing written.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_u_d     uuid := gen_random_uuid();
  v_r_d     uuid;
  v_u_r     uuid := gen_random_uuid();
  v_r_r     uuid;
  v_u_b     uuid := gen_random_uuid();
  v_r_b     uuid;
  v_fns     text[] := ARRAY['public.transition_listing_core(uuid,text)'];
  v_fn      text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_vr      uuid;
  v_vh      uuid;
  v_ap      uuid;
  v_got     text;
  v_snap    text;
  v_who     text;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure) <> 'v'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
        IS DISTINCT FROM 'e3f2f82425c5cea5adea1f4bd09ec3cb' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (a): the core is not volatile, or its body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b34-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u_d, v_tag || '-sd@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_r, v_tag || '-sr@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_b, v_tag || '-sb@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-d', v_tag) RETURNING id INTO v_r_d;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_r_r;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-b', v_tag) RETURNING id INTO v_r_b;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_d, 'screening', 'decide'), (v_r_r, 'listings', 'review'), (v_r_b, 'listings', 'review'), (v_r_b, 'screening', 'decide')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_r_d, v_r_r, v_r_b)) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_d, v_r_d, 'global'), (v_u_r, v_r_r, 'global'), (v_u_b, v_r_b, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, a, 1000 FROM unnest(ARRAY[v_u_d, v_u_r, v_u_b]) u, unnest(ARRAY['staff_moderation', 'staff_config']) a;
    -- every staff person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_d, v_u_r, v_u_b]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_d, v_u_r, v_u_b]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_d, v_u_r, v_u_b]) u;

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b3_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b3%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b3_ad(text, text, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_rules text DEFAULT 'scratch-rules') RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', p_rules, now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.b3_verdict(uuid, text, text, interval, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.b3_appeal(uuid, uuid, smallint) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.b3_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN v_state || ':' || v_text;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b3_try(text) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.b3_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    CREATE FUNCTION pg_temp.b3_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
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
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.b3_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b3_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_service() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_code(jsonb) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_move(p_ad uuid, p_to text) RETURNS text LANGUAGE sql AS $mv$
      SELECT pg_temp.b3_code(pg_temp.b3_call(format('public.transition_listing_core(%L, %L)', p_ad, p_to)))
    $mv$;
    CREATE FUNCTION pg_temp.b3_snap(p_ad uuid) RETURNS text LANGUAGE sql AS $sn$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '|'
                 || coalesce((SELECT string_agg(to_jsonb(a)::text, ',' ORDER BY a.id) FROM public.screening_appeals a WHERE a.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = p_ad)::text)
    $sn$;
    REVOKE ALL ON FUNCTION pg_temp.b3_move(uuid, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_snap(uuid) FROM PUBLIC;

    v_ad := pg_temp.b3_ad('one', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    PERFORM pg_temp.b3_service();

    -- (b) the new move as the service role
    v_snap := pg_temp.b3_snap(v_ad);
    v_got := pg_temp.b3_move(v_ad, 'held');
    IF v_got IS DISTINCT FROM 'autoOff' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): with the switch off the move answered %', v_got; END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_got := pg_temp.b3_move(v_ad, 'held');
    IF v_got IS DISTINCT FROM 'noVerdict:held' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): with no hold verdict the move answered %', v_got; END IF;
    PERFORM pg_temp.b3_verdict(v_ad, 'appeal', 'pass', interval '2 hours');
    v_got := pg_temp.b3_move(v_ad, 'held');
    IF v_got IS DISTINCT FROM 'noVerdict:held' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): with a pass verdict newest the move answered %', v_got; END IF;
    PERFORM pg_temp.b3_verdict(v_ad, 'appeal', 'refuse', interval '1 hour');
    v_got := pg_temp.b3_move(v_ad, 'held');
    IF v_got IS DISTINCT FROM 'noVerdict:held' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): with a refusal newest the move answered %', v_got; END IF;
    IF v_snap IS DISTINCT FROM pg_temp.b3_snap(v_ad) THEN
      -- the three verdicts planted above are in the snapshot's count: only the ad and its appeal are compared
      IF (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected' OR (SELECT a.state FROM public.screening_appeals a WHERE a.id = v_ap) <> 'open' THEN
        RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): a refused move changed the ad or its appeal';
      END IF;
    END IF;
    v_vh := pg_temp.b3_verdict(v_ad, 'appeal', 'hold', interval '0 seconds');
    v_got := pg_temp.b3_move(v_ad, 'held');
    IF v_got IS DISTINCT FROM 'ok' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): a hold verdict for the content did not move the ad: %', v_got; END IF;
    IF (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'held'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld')
       OR NOT EXISTS (SELECT 1 FROM public.listing_revisions r WHERE r.listing_id = v_ad AND r.kind = 'state' AND r.after ->> 'status' = 'held' AND r.before ->> 'status' = 'rejected') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): the ad is not held, its appeal not upheld by the trigger, or its revision not written';
    END IF;
    -- an ad with no appeal moves too (the apply closes the appeal before it moves the ad)
    v_ad2 := pg_temp.b3_ad('two', 'rejected', v_other);
    PERFORM pg_temp.b3_verdict(v_ad2, 'appeal', 'hold', interval '0 seconds');
    v_got := pg_temp.b3_move(v_ad2, 'held');
    IF v_got IS DISTINCT FROM 'ok' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad2) <> 'held' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (b): a refused ad with no appeal was not moved to held: %', v_got;
    END IF;

    -- (c) the moves that stood
    v_ad := pg_temp.b3_ad('three', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad, v_vr, 1::smallint);
    v_got := pg_temp.b3_move(v_ad, 'reduced');
    IF v_got IS DISTINCT FROM 'illegalTransition:rejected-reduced' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (c): the move to reduced answered %', v_got; END IF;
    IF (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'rejected' OR (SELECT a.state FROM public.screening_appeals a WHERE a.id = v_ap) <> 'open' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (c): a refused move changed the ad or its appeal';
    END IF;
    PERFORM pg_temp.b3_verdict(v_ad, 'appeal', 'pass', interval '0 seconds');
    v_got := pg_temp.b3_move(v_ad, 'active');
    IF v_got IS DISTINCT FROM 'ok' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) <> 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'overturned' AND a.answer_verdict_id IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (c): the overturn with an open appeal and a pass verdict did not stand: %', v_got;
    END IF;
    v_ad3 := pg_temp.b3_ad('four', 'rejected', v_other);
    PERFORM pg_temp.b3_verdict(v_ad3, 'appeal', 'pass', interval '0 seconds');
    v_got := pg_temp.b3_move(v_ad3, 'active');
    IF v_got IS DISTINCT FROM 'illegalTransition:rejected-active' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (c): an overturn with no open appeal answered %', v_got; END IF;
    v_got := pg_temp.b3_move(v_ad2, 'active');
    IF v_got IS DISTINCT FROM 'personOnly:held-active' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (c): a held ad moved by the service role answered %', v_got; END IF;

    -- (d) a person on staff is refused the new move, with nothing written
    v_ad3 := pg_temp.b3_ad('five', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad3, 'second', 'refuse', interval '3 hours');
    v_ap := pg_temp.b3_appeal(v_ad3, v_vr, 1::smallint);
    PERFORM pg_temp.b3_verdict(v_ad3, 'appeal', 'hold', interval '0 seconds');
    v_snap := pg_temp.b3_snap(v_ad3);
    FOREACH v_who IN ARRAY ARRAY['d', 'r', 'b'] LOOP
      PERFORM pg_temp.b3_as(CASE v_who WHEN 'd' THEN v_u_d WHEN 'r' THEN v_u_r ELSE v_u_b END);
      v_got := pg_temp.b3_move(v_ad3, 'held');
      IF v_got IS DISTINCT FROM 'illegalTransition:rejected-held' THEN
        RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (d): staff person % was answered % for rejected to held', v_who, v_got;
      END IF;
    END LOOP;
    PERFORM pg_temp.b3_service();
    IF v_snap IS DISTINCT FROM pg_temp.b3_snap(v_ad3) THEN RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof (d): a refused move wrote something'; END IF;

    RAISE EXCEPTION 'stage2-b3-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b34-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_u_d, v_u_r, v_u_b) OR email LIKE 'e2e-mig-s2b34-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b34-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100300') ON CONFLICT DO NOTHING;
