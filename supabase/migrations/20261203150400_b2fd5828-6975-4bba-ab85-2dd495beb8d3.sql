-- Cursor stage 2, pull request A, part 1, file 5 of 6 — THE STATE LAW (brief docs/governance/briefs/cursor-stage2-a1.md, Part C, first half).
--   1. screening_gate(kind, item, new status) → void (service role only; a helper, answered by the calling door): the service role's move
--      out of review is refused autoOff while auto_decide.<kind> is off for the item's market, and noVerdict:<to> unless the newest verdict
--      with a decision for exactly this content (the fingerprint read now) carries the decision that maps to <to>. A kind not built → badValue:kind.
--   2. screening_person_verdict(kind, item, decision, reviewer) → uuid (closed definer): writes the person's verdict (pass person,
--      rules_version person, the content's fingerprint, the reviewer) and closes the item's open job as superseded.
--   3. transition_listing_core, redeclared whole (md5 before 35fe09aa690dc26e31aff01114ecd440, after 1ab08fb019b06f490ef0b54782839926). Three changes, each at its place in the body:
--      the gateway branch — from held the service role's every move is refused personOnly:<from>-<to>, from screening it passes screening_gate
--      first; after a reviewer's move out of screening or held to a decided state the core writes the person's verdict; the owner's removal of a
--      held ad is refused severeRemove as a refused severe ad's is. A reviewer's moves keep every check they have.
-- Chained after file 4 (the mark 20261203170300); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203170300') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 5: the mark 20261203170300 (cursor-stage2-a1, file 4) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_gate(text,uuid,text)') IS NOT NULL OR to_regprocedure('public.screening_person_verdict(text,uuid,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 5: the gate or the person verdict already exists';
  END IF;
  IF to_regprocedure('public.screening_fingerprint(text,uuid)') IS NULL OR to_regprocedure('public.screening_status_decision(text)') IS NULL
     OR to_regprocedure('public.screening_item_country(text,uuid)') IS NULL OR to_regprocedure('public.screening_dial(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 5: files 1 to 4 must exist';
  END IF;
  -- the body this file redeclares is the one live on ethio-prod and ethio-staging (read 3 Dec)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.transition_listing_core(uuid,text)'))
     IS DISTINCT FROM '35fe09aa690dc26e31aff01114ecd440' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 5: transition_listing_core is not the body this file redeclares';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the gate
CREATE FUNCTION public.screening_gate(p_kind text, p_item uuid, p_new_status text)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country  text;
  v_fp       text;
  v_decision text;
BEGIN
  -- a kind not built refuses badValue:kind here, as the material does
  v_country := public.screening_item_country(p_kind, p_item);
  IF public.screening_dial('auto_decide.' || p_kind, v_country) = 0 THEN
    PERFORM public.door_refuse('autoOff');
  END IF;
  v_fp := public.screening_fingerprint(p_kind, p_item);
  SELECT v.decision INTO v_decision FROM public.screening_verdicts v
   WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF v_decision IS NULL OR v_decision IS DISTINCT FROM public.screening_status_decision(p_new_status) THEN
    PERFORM public.door_refuse('noVerdict', p_new_status);
  END IF;
END
$function$;
COMMENT ON FUNCTION public.screening_gate(text, uuid, text) IS
  'Cursor stage 2 A1: the service role moves an item out of review only with a verdict for exactly this content, while the market''s switch is on. A helper of transition_listing_core.';
REVOKE ALL ON FUNCTION public.screening_gate(text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_gate(text, uuid, text) TO service_role;

-- ------------------------------------------------------------ 2. a person's verdict
CREATE FUNCTION public.screening_person_verdict(p_kind text, p_item uuid, p_decision text, p_reviewer uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_fp  text;
  v_job uuid;
  v_id  uuid;
BEGIN
  IF p_kind IS DISTINCT FROM 'listing' THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('pass', 'reduce', 'refuse', 'hold') THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;
  v_fp := public.screening_fingerprint(p_kind, p_item);
  IF v_fp IS NULL THEN
    PERFORM public.door_refuse('badValue', 'item');
  END IF;
  SELECT j.id INTO v_job FROM public.screening_jobs j
   WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state IN ('queued', 'claimed') FOR UPDATE;
  INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, decision, rules_version, reviewer, created_at)
  VALUES (p_kind, p_item, p_item, v_job, 'person', v_fp, p_decision, 'person', p_reviewer, clock_timestamp())
  RETURNING id INTO v_id;
  IF v_job IS NOT NULL THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE j.id = v_job;
  END IF;
  RETURN v_id;
END
$function$;
COMMENT ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) IS
  'Cursor stage 2 A1: a person decided this content; the verdict is written for its fingerprint and the item''s open job closes superseded. A helper of the cores that carry a person''s decision.';
REVOKE ALL ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the state machine, whole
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
  IF NOT v_service AND v_row.status IN ('screening','held') AND p_new_status IN ('active','reduced','rejected','held') THEN
    PERFORM public.screening_person_verdict('listing', p_listing_id, public.screening_status_decision(p_new_status), v_uid);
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
--   (a) the body is the one this file names (md5), the flags and grants of the three functions are as declared.
--   (b) every refusal answers its message and leaves the ad, its verdicts, its job, its revisions and its audit rows as they were: the service
--       role from held (every target), with the switch off, with no verdict, with a verdict for other content, with a verdict that is not the
--       newest, with a verdict whose decision is another state; the owner's removal of a held ad.
--   (c) the service role's move with the verdict for this content moves; the three decisions through screening_apply each leave one audit row,
--       a hold leaves the ad held and out of the service role's reach.
--   (d) a reviewer's move out of screening or held writes the person's verdict (its decision, reviewer, fingerprint and rules_version) and closes
--       the job superseded, with the switch on and with it off; the owner's removal of a live ad is unchanged; the helpers refuse a kind not built.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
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
  v_held    uuid := gen_random_uuid();
  v_off     uuid := gen_random_uuid();
  v_nov     uuid := gen_random_uuid();
  v_oth     uuid := gen_random_uuid();
  v_dec     uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_stale   uuid := gen_random_uuid();
  v_pass    uuid := gen_random_uuid();
  v_ap      uuid := gen_random_uuid();
  v_ar      uuid := gen_random_uuid();
  v_ah      uuid := gen_random_uuid();
  v_rv1     uuid := gen_random_uuid();
  v_rv2     uuid := gen_random_uuid();
  v_rv3     uuid := gen_random_uuid();
  v_rv4     uuid := gen_random_uuid();
  v_rvoff   uuid := gen_random_uuid();
  v_live    uuid := gen_random_uuid();
  v_all     uuid[];
  v_fp      text;
  v_job     uuid;
  v_before  text;
  v_after   text;
  v_got     text;
  v_on      boolean := false;
  v_case    record;
  v_answer  jsonb;
  v_pv      public.screening_verdicts%ROWTYPE;
  v_msg     text;
  v_fn      text;
BEGIN
  -- (a)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
     IS DISTINCT FROM '1ab08fb019b06f490ef0b54782839926' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (a): transition_listing_core is not the body this file names';
  END IF;
  FOR v_fn IN SELECT unnest(ARRAY['public.transition_listing_core(uuid,text)', 'public.screening_gate(text,uuid,text)',
                                  'public.screening_person_verdict(text,uuid,text,uuid)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-s2a5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_cs := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;
  v_all := ARRAY[v_held, v_off, v_nov, v_oth, v_dec, v_old, v_stale, v_pass, v_ap, v_ar, v_ah, v_rv1, v_rv2, v_rv3, v_rv4, v_rvoff, v_live];
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the market's free slots: one seller holds many scratch ads
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'listings' AND p.action = 'review';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof: the permission listings:review is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');

    -- the ads: one status each. An ad that enters screening has its job born by the trigger.
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT t.id, v_a, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of ' || t.name, v_code, t.status, 'fixed', 100, v_cur
      FROM (VALUES (v_held, 'held', 'held'), (v_off, 'off', 'screening'), (v_nov, 'nov', 'screening'), (v_oth, 'oth', 'screening'),
                   (v_dec, 'dec', 'screening'), (v_old, 'old', 'screening'), (v_stale, 'stale', 'screening'), (v_pass, 'pass', 'screening'),
                   (v_ap, 'ap', 'screening'), (v_ar, 'ar', 'screening'), (v_ah, 'ah', 'screening'), (v_rv1, 'rv1', 'screening'),
                   (v_rv2, 'rv2', 'screening'), (v_rv3, 'rv3', 'screening'), (v_rv4, 'rv4', 'screening'), (v_rvoff, 'rvoff', 'screening'))
           AS t(id, name, status);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_live, v_a, v_cat, v_city, v_tag || ' live', 'scratch description of the live ad', v_code, 'active', now(), now(), now() + interval '10 days',
            'fixed', 100, v_cur);
    -- the verdicts the cases stand on, each for the content as it is now unless a case says otherwise
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    SELECT 'listing', t.id, t.id, 'first', coalesce(t.fp, public.screening_fingerprint('listing', t.id)), 0.1, t.decision, 'e2e-rules', t.at
      FROM (VALUES (v_off, 'pass', NULL::text, now()), (v_oth, 'pass', repeat('ab', 32), now()), (v_dec, 'refuse', NULL, now()),
                   (v_old, 'pass', NULL, now() - interval '1 hour'), (v_old, 'refuse', NULL, now()), (v_stale, 'pass', NULL, now()),
                   (v_pass, 'pass', NULL, now()), (v_ap, 'pass', NULL, now()), (v_ar, 'refuse', NULL, now()), (v_ah, 'hold', NULL, now()))
           AS t(id, decision, fp, at);
    UPDATE public.listings SET title = title || ' changed after the verdict' WHERE id = v_stale;
    -- the three ads of the apply path: the job claimed at stage apply, as the worker leaves it
    UPDATE public.screening_jobs j
       SET state = 'claimed', stage = 'apply', fingerprint = public.screening_fingerprint('listing', j.item_id), tries = 1,
           claimed_at = now(), lease_until = now() + interval '2 minutes', heartbeat_at = now()
     WHERE j.item_id IN (v_ap, v_ar, v_ah) AND j.state = 'queued';
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = ANY (v_all) AND j.state IN ('queued', 'claimed')) <> 15 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof: the scratch ads do not hold fifteen open jobs';
    END IF;

    -- (b) the refusals. Columns: the switch for the market (false until the first case that needs it), who, the ad, the target, the message
    FOR v_case IN SELECT * FROM (VALUES
      (false, 's', v_held,  'active',   'personOnly:held-active'),
      (false, 's', v_held,  'reduced',  'personOnly:held-reduced'),
      (false, 's', v_held,  'rejected', 'personOnly:held-rejected'),
      (false, 'o', v_held,  'removed',  'severeRemove'),
      (false, 's', v_off,   'active',   'autoOff'),
      (false, 's', v_off,   'rejected', 'autoOff'),
      (true,  's', v_held,  'active',   'personOnly:held-active'),
      (true,  's', v_nov,   'active',   'noVerdict:active'),
      (true,  's', v_nov,   'rejected', 'noVerdict:rejected'),
      (true,  's', v_nov,   'held',     'noVerdict:held'),
      (true,  's', v_oth,   'active',   'noVerdict:active'),
      (true,  's', v_dec,   'active',   'noVerdict:active'),
      (true,  's', v_dec,   'reduced',  'noVerdict:reduced'),
      (true,  's', v_dec,   'held',     'noVerdict:held'),
      (true,  's', v_old,   'active',   'noVerdict:active'),
      (true,  's', v_stale, 'active',   'noVerdict:active'))
      AS t(sw, who, ad, to_status, want)
    LOOP
      IF v_case.sw AND NOT v_on THEN
        INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
        VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
        v_on := true;
      END IF;
      PERFORM set_config('request.jwt.claims', CASE v_case.who WHEN 'o' THEN v_ca ELSE '{}' END, true);
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_case.ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_case.ad)::text || '|'
                 || coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j WHERE j.item_id = v_case.ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_case.ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = v_case.ad::text)::text) INTO v_before;
      v_got := NULL;
      BEGIN
        PERFORM public.transition_listing_core(v_case.ad, v_case.to_status);
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_got := SQLERRM;
      END;
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_case.ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_case.ad)::text || '|'
                 || coalesce((SELECT string_agg(j::text, ',' ORDER BY j.id) FROM public.screening_jobs j WHERE j.item_id = v_case.ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_case.ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = v_case.ad::text)::text) INTO v_after;
      IF v_got IS DISTINCT FROM v_case.want OR v_after IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (b): % to % answered % (wanted %) or changed a row', v_case.who, v_case.to_status, v_got, v_case.want;
      END IF;
    END LOOP;

    -- (c) the service role's move with the verdict for this content, and the three decisions through the worker's apply door
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_answer := public.transition_listing_core(v_pass, 'active');
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'active')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_pass) <> 'active'
       OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_pass AND r.kind = 'state') <> 1
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_pass AND v.pass = 'person') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (c): the service role''s move with a verdict answered % or wrote a person''s verdict', v_answer;
    END IF;
    -- the newest verdict decides: v_old's newest is a refusal
    v_answer := public.transition_listing_core(v_old, 'rejected');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'rejected' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (c): the newest verdict did not decide: %', v_answer;
    END IF;
    FOR v_case IN SELECT * FROM (VALUES (v_ap, 'active', 'pass'), (v_ar, 'rejected', 'refuse'), (v_ah, 'held', 'hold')) AS t(ad, want, decision)
    LOOP
      SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_case.ad AND j.state = 'claimed';
      v_answer := public.screening_apply(v_job);
      IF (v_answer -> 'applied') IS DISTINCT FROM 'true'::jsonb OR (v_answer ->> 'status') IS DISTINCT FROM v_case.want
         OR (SELECT l.status FROM public.listings l WHERE l.id = v_case.ad) <> v_case.want
         OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.apply' AND a.entity_id = v_case.ad::text) <> 1
         OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'applied')
         OR (SELECT coalesce(l.screening ->> 'severe', 'false') FROM public.listings l WHERE l.id = v_case.ad)
            IS DISTINCT FROM (CASE WHEN v_case.decision = 'hold' THEN 'true' ELSE 'false' END) THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (c): the apply of the % verdict answered %', v_case.decision, v_answer;
      END IF;
    END LOOP;
    -- the ad the gateway held is out of the service role's reach
    v_got := NULL;
    BEGIN
      PERFORM public.transition_listing_core(v_ah, 'active');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'personOnly:held-active' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ah) <> 'held' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (c): the service role''s release of a held ad answered %', v_got;
    END IF;

    -- (d) a reviewer's moves: a person's verdict for this content, the job closed superseded
    PERFORM set_config('request.jwt.claims', v_cs, true);
    FOR v_case IN SELECT * FROM (VALUES
      (v_rv1, 'active', 'pass'), (v_rv2, 'held', 'hold'), (v_rv3, 'rejected', 'refuse'), (v_rv4, 'reduced', 'reduce'))
      AS t(ad, to_status, decision)
    LOOP
      v_fp := public.screening_fingerprint('listing', v_case.ad);
      v_answer := public.transition_listing_core(v_case.ad, v_case.to_status);
      SELECT * INTO v_pv FROM public.screening_verdicts v WHERE v.item_id = v_case.ad AND v.pass = 'person';
      IF (v_answer ->> 'status') IS DISTINCT FROM v_case.to_status OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_case.ad AND v.pass = 'person') <> 1
         OR v_pv.decision IS DISTINCT FROM v_case.decision OR v_pv.reviewer IS DISTINCT FROM v_s OR v_pv.fingerprint IS DISTINCT FROM v_fp
         OR v_pv.rules_version IS DISTINCT FROM 'person' OR v_pv.item_kind <> 'listing' OR v_pv.listing_id <> v_case.ad OR v_pv.blocked
         OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_case.ad AND j.state = 'done' AND j.outcome = 'superseded' AND j.id = v_pv.job_id)
         OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_case.ad AND j.state IN ('queued', 'claimed')) THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (d): the reviewer''s move of the ad to % answered % and left a verdict % ', v_case.to_status, v_answer, v_pv;
      END IF;
    END LOOP;
    -- the release of a held ad: a second person's verdict, no job to close
    v_answer := public.transition_listing_core(v_rv2, 'active');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active'
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_rv2 AND v.pass = 'person') <> 2
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_rv2 AND v.pass = 'person' AND v.decision = 'pass' AND v.job_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (d): the reviewer''s release of a held ad answered %', v_answer;
    END IF;
    -- the switch is not the reviewer's concern: with the market's row gone the move is as before
    DELETE FROM public.screening_dials WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_answer := public.transition_listing_core(v_rvoff, 'active');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_rvoff AND v.pass = 'person' AND v.decision = 'pass') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (d): the reviewer''s move with the switch off answered %', v_answer;
    END IF;
    -- the owner's removal of a live ad is as it was
    PERFORM set_config('request.jwt.claims', v_ca, true);
    v_answer := public.transition_listing_core(v_live, 'removed');
    IF (v_answer ->> 'status') IS DISTINCT FROM 'removed' OR (SELECT l.deleted_at FROM public.listings l WHERE l.id = v_live) IS NULL
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_live) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (d): the owner''s removal of a live ad answered %', v_answer;
    END IF;
    -- the helpers refuse what they do not build
    PERFORM set_config('request.jwt.claims', '{}', true);
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'badValue:kind'), (2, 'badValue:kind'), (3, 'badValue:decision'), (4, 'badValue:item'))
      AS t(n, want)
    LOOP
      v_got := NULL;
      BEGIN
        IF v_case.n = 1 THEN PERFORM public.screening_gate('message', v_nov, 'active');
        ELSIF v_case.n = 2 THEN PERFORM public.screening_person_verdict('message', v_nov, 'pass', v_s);
        ELSIF v_case.n = 3 THEN PERFORM public.screening_person_verdict('listing', v_nov, 'maybe', v_s);
        ELSE PERFORM public.screening_person_verdict('listing', gen_random_uuid(), 'pass', v_s);
        END IF;
      EXCEPTION WHEN SQLSTATE 'P0D01' THEN
        v_got := SQLERRM;
      END;
      IF v_got IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof (d): the helper case % answered % (wanted %)', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;

    RAISE EXCEPTION 'stage2-a1-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name = v_tag || '-staff') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203170400') ON CONFLICT DO NOTHING;
