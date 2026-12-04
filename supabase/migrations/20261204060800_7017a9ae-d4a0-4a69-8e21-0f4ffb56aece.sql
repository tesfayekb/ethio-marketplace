-- Cursor stage 2, pull request A, part 4, file 9 of 9 — AN APPEAL CLOSES WHEN ITS REFUSAL IS LEFT, A STALE APPEAL CAN BE CLOSED, THE SEAL'S BOUND, THE
-- APPEAL DOOR LOCKS THE AD (the supervisor's ruling 1 on stop 1, docs/governance/briefs/cursor-stage2-a4-ruling-1.md answer 4; brief
-- docs/governance/briefs/cursor-stage2-a4.md, Parts B and C).
--   1. screening_appeal_left_close() (new, trigger function, definer, no caller's grant) and the trigger screening_appeal_left on listings: AFTER UPDATE OF
--      status, per row, when an ad leaves `rejected` for any status but `active` (the overturn, which transition_listing_core closes itself): every open
--      appeal of the ad closes upheld with no answering verdict, through the one writer of an appeal's state (screening_appeal_close_core). Every writer
--      the census of the writers of listings.status finds is covered by this one trigger: publish, edit, the state machine (a move to review, a removal),
--      the owner's delete.
--   2. publish_listing (whole from file 3): without its own loop over the ad's open appeals and the loop's variable; the posting gate and the
--      refused-tries limit are byte for byte.
--   3. admin_decide_appeal (whole from file 7): a stale appeal (the ad no longer rejected, or its content no longer the one the appealed verdict
--      judged) is refused staleAppeal for overturned and closed by upheld with no answer and no person's verdict; its audit row carries stale: true.
--   4. admin_seal_screening_dial (whole from file 6): a private dial's limits must lie inside 0 to 1 (badValue limits); a risk is a number from 0 to 1.
--   5. appeal_listing (whole from file 8): the ad's row is locked after the ownership check and before the check that reads the appeals.
-- Chained after the mark 20261204070700; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
DECLARE
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070700') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the mark 20261204070700 (file 8 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL OR to_regprocedure('public.screening_dial_private(text)') IS NULL
     OR to_regprocedure('public.screening_appeal_check(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the close core, the private-dial test and the appeal check must exist';
  END IF;
  IF to_regprocedure('public.screening_appeal_left_close()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'screening_appeal_left') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the trigger or its function already exists';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = 'public.publish_listing(uuid,uuid[],text)'::regprocedure;
  IF v_md5 IS DISTINCT FROM 'c497c13a4d4057b1cf0b40fb9a4819be' THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the live publish_listing is not the body file 3 wrote (%)', v_md5;
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = 'public.admin_decide_appeal(uuid,text,text)'::regprocedure;
  IF v_md5 IS DISTINCT FROM 'b097de1c15555688eaf9d9fcbafd1750' THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the live admin_decide_appeal is not the body file 7 wrote (%)', v_md5;
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = 'public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)'::regprocedure;
  IF v_md5 IS DISTINCT FROM '117908385f1341054a6d2fa4b11a9d75' THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the live admin_seal_screening_dial is not the body file 6 wrote (%)', v_md5;
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = 'public.appeal_listing(uuid,text)'::regprocedure;
  IF v_md5 IS DISTINCT FROM 'aaa71786db772e8bf6472c18db430bfa' THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9: the live appeal_listing is not the body file 8 wrote (%)', v_md5;
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the trigger: an appeal closes when its refusal is left
CREATE FUNCTION public.screening_appeal_left_close()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_appeal uuid;
BEGIN
  -- Stage 2 (A4): the ad left `rejected` for a status other than `active`, so its refusal is over; the appeals still open on it close upheld with no
  -- answering verdict. The rows are locked first, so an appeal closed meanwhile is skipped and never raises staleAppeal inside the seller's own write.
  FOR v_appeal IN SELECT a.id FROM public.screening_appeals a WHERE a.listing_id = NEW.id AND a.state = 'open' ORDER BY a.level, a.id FOR UPDATE LOOP
    PERFORM public.screening_appeal_close_core(v_appeal, 'upheld', NULL);
  END LOOP;
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_appeal_left_close() IS
  'Cursor stage 2 A4: the trigger function of screening_appeal_left — closes every open appeal of an ad that left rejected for any status but active, upheld, with no answering verdict. Opens to no caller.';
REVOKE ALL ON FUNCTION public.screening_appeal_left_close() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER screening_appeal_left
  AFTER UPDATE OF status ON public.listings
  FOR EACH ROW
  WHEN (OLD.status = 'rejected' AND NEW.status <> 'rejected' AND NEW.status <> 'active')
  EXECUTE FUNCTION public.screening_appeal_left_close();

-- ------------------------------------------------------------ 2. publish_listing (whole from file 3; no loop of its own)
CREATE OR REPLACE FUNCTION public.publish_listing(p_listing_id uuid, p_certified uuid[] DEFAULT NULL,
                                       p_language text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.listings%ROWTYPE;
  v_cov uuid[];
  v_val jsonb;
  v_country char(2);
  v_market  public.market_settings%ROWTYPE;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'post');
  -- C2a (Part C): a staff pause on posting closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);

  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
  IF NOT FOUND OR v_row.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_row.status NOT IN ('draft','rejected') THEN
    PERFORM public.door_refuse('illegalTransition', v_row.status || '-screening');
  END IF;
  -- Stage 2 (A4) — a refused ad is not sent again without limit: in a market that decides automatically, the day's refusals by the
  -- machine's passes stop it at the dial. A person's refusal is not counted: a person is not probed.
  IF v_row.status = 'rejected' AND public.screening_dial('auto_decide.listing', v_row.home_country_code) <> 0 THEN
    IF (SELECT count(*) FROM public.screening_verdicts sv
         WHERE sv.item_kind = 'listing' AND sv.item_id = p_listing_id AND sv.decision = 'refuse' AND sv.pass <> 'person'
           AND sv.created_at > now() - interval '24 hours')
       >= public.screening_dial('refused_tries.per_day', v_row.home_country_code) THEN
      PERFORM public.door_refuse('tooManyTries');
    END IF;
  END IF;

  -- M5 step 20 — the home-country check (bundle 3 step 12) and the naming
  -- check (step 22) live in the judge at step 8, so their refusals arrive
  -- with any others.
  SELECT array_agg(ll.location_id) INTO v_cov
    FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id;

  v_val := public.validate_listing_draft(v_uid, 8::smallint, v_row.category_id, v_row.title,
             v_row.description, v_row.video_url, v_row.attributes, v_row.price_mode,
             v_row.price_amount, v_row.price_currency, v_row.price_period,
             v_row.poster_expires_at, v_cov, v_row.contact_pref, v_row.attributes,
             v_row.price_bp, v_row.price_negotiable, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;

  -- P-2 (a) M-1b (D305) — the free baseline: an ad at the baseline level publishes only while the seller's
  -- committed baseline ads in the ad's country (its primary place) are under the market's free_regular_ads.
  IF v_row.tier = public.baseline_level_key() THEN
    SELECT loc.country_code INTO v_country FROM public.locations loc WHERE loc.id = coalesce(v_row.location_id, v_cov[1]);
    IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotPlaced'); END IF;
    v_market := public.market_settings_for(v_country);
    IF public.seller_regular_live(v_uid, v_country) >= v_market.free_regular_ads THEN
      RETURN jsonb_build_object('ok', false, 'refusals', jsonb_build_array(
        jsonb_build_object('field', 'slots', 'reason', 'noFreeSlot', 'detail', v_market.free_regular_ads)));
    END IF;
  END IF;

  -- Bundle 22 turn 4 (L1 v2 item 4) — the acceptance and the publishing certification, before anything is written.
  PERFORM public.legal_certify(v_uid, p_listing_id, 'publish', p_certified, p_language);

  UPDATE public.listings SET
    status = 'screening',
    published_first_at = coalesce(published_first_at, now()),
    draft_step = 8,
    attested_at = now(),  -- M5 step 19 — the seller's statement, stamped on every publish
    updated_at = now()
  WHERE id = p_listing_id;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_uid, 'state',
            jsonb_build_object('status', v_row.status),
            jsonb_build_object('status', 'screening'), v_uid);

  -- Stage 2 (A4) — a refused ad its seller sends again leaves its appeal behind: the trigger screening_appeal_left closes each open appeal of
  -- the ad, in this same transaction; this door holds no loop of its own.

  RETURN jsonb_build_object('ok', true, 'status', 'screening');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('publish_listing', 'post', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.publish_listing(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_listing(uuid, uuid[], text) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. admin_decide_appeal (whole from file 7; a stale appeal can be closed)
CREATE OR REPLACE FUNCTION public.admin_decide_appeal(p_appeal uuid, p_outcome text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_scope   character(2);
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_appeal  public.screening_appeals%ROWTYPE;
  v_judged  text;
  v_status  text;
  v_seller  uuid;
  v_verdict uuid;
  v_stale   boolean;
BEGIN
  -- Stage 2 (A4), Part C: a person decides an open appeal that a person decides. screening:decide with its second factor, the dial
  -- staff_moderation, the authority over the appeal's market (matched).
  SELECT a.home_country_code INTO v_scope FROM public.screening_appeals a WHERE a.id = p_appeal;
  PERFORM public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_scope, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_outcome IS NULL OR p_outcome NOT IN ('upheld', 'overturned') THEN PERFORM public.door_refuse('badValue', 'outcome'); END IF;
  SELECT * INTO v_appeal FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal that is not there, or no longer open, was settled while the person read it
  IF NOT FOUND OR v_appeal.state <> 'open' THEN PERFORM public.door_refuse('staleAppeal'); END IF;
  IF NOT public.screening_appeal_person_decides(v_appeal.level, v_appeal.home_country_code) THEN
    PERFORM public.door_refuse('appealNotForPerson');
  END IF;
  SELECT l.status, l.seller_id INTO v_status, v_seller FROM public.listings l WHERE l.id = v_appeal.listing_id FOR UPDATE;
  SELECT v.fingerprint INTO v_judged FROM public.screening_verdicts v WHERE v.id = v_appeal.verdict_id;
  -- a stale appeal: the ad is no longer refused, or no longer has the content the appealed verdict judged. It may be closed (upheld, with no
  -- answer and no person's verdict), never overturned.
  v_stale := NOT FOUND OR v_status IS DISTINCT FROM 'rejected'
             OR v_judged IS DISTINCT FROM public.screening_fingerprint('listing', v_appeal.listing_id);
  IF v_stale AND p_outcome = 'overturned' THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  -- DEC-403: a person never decides the appeal of their own ad
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF p_outcome = 'overturned' THEN
    -- the state machine moves the ad, writes the person's verdict and closes the appeal through the close core
    PERFORM public.transition_listing_core(v_appeal.listing_id, 'active');
  ELSIF v_stale THEN
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', NULL);
  ELSE
    v_verdict := public.screening_person_verdict('listing', v_appeal.listing_id, 'refuse', v_uid);
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', v_verdict);
  END IF;
  PERFORM public.log_audit('screening.appeal_decide', 'listings', v_appeal.listing_id::text,
    jsonb_build_object('appeal', p_appeal, 'level', v_appeal.level, 'outcome', p_outcome, 'reason', v_reason)
    || CASE WHEN v_stale THEN jsonb_build_object('stale', true) ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'outcome', p_outcome);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_decide_appeal', 'staff_moderation', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_decide_appeal(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_appeal(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. admin_seal_screening_dial (whole from file 6; a private dial's bound)
CREATE OR REPLACE FUNCTION public.admin_seal_screening_dial(p_dial text, p_value numeric, p_floor numeric, p_ceiling numeric, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_site   public.screening_dials%ROWTYPE;
BEGIN
  -- Stage 2 (A4), Part B: a site row's value and limits, set once, in the change that seals it. Nothing of it is audited but the fact.
  PERFORM public.door_context('staff', 'screening', 'dials', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  SELECT * INTO v_site FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownDial'); END IF;
  IF v_site.sealed THEN PERFORM public.door_refuse('alreadySealed'); END IF;
  IF p_value IS NULL OR p_floor IS NULL OR p_ceiling IS NULL OR NOT (p_floor <= p_value AND p_value <= p_ceiling)
     OR (v_site.is_switch AND (p_floor < 0 OR p_ceiling > 1 OR p_value NOT IN (0, 1)))
     OR (public.screening_dial_private(p_dial) AND (p_floor < 0 OR p_ceiling > 1))
     OR EXISTS (SELECT 1 FROM public.screening_dials m
                 WHERE m.dial = p_dial AND m.country_code IS NOT NULL AND (m.floor < p_floor OR m.ceiling > p_ceiling)) THEN
    PERFORM public.door_refuse('badValue', 'limits');
  END IF;
  UPDATE public.screening_dials d SET value = p_value, floor = p_floor, ceiling = p_ceiling, sealed = true WHERE d.id = v_site.id;
  PERFORM public.log_audit('screening.dial_seal', 'screening_dials', v_site.id::text, jsonb_build_object('dial', p_dial, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'dial', p_dial);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_seal_screening_dial', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. appeal_listing (whole from file 8; the ad's lock)
CREATE OR REPLACE FUNCTION public.appeal_listing(p_listing uuid, p_sentence text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx      public.door_ctx;
  v_uid      uuid;
  v_seller   uuid;
  v_country  character(2);
  v_chk      jsonb;
  v_sentence text;
BEGIN
  -- Stage 2 (A4), Part C: the seller's first appeal of the ad's present refusal. It writes that one row and nothing else; the row is the second
  -- AI's work item (the judge's part, DEC-563), so no job is written (screening_claim closes a job whose ad is not in review).
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  v_uid := v_ctx.uid;
  SELECT l.seller_id, l.home_country_code INTO v_seller, v_country FROM public.listings l WHERE l.id = p_listing;
  IF v_seller IS NULL OR v_seller <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- the ad's row is locked, after the ownership check (a stranger never locks it) and before the check that reads the appeals: two sends at once
  -- answer one success and one alreadyAppealed
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing FOR UPDATE;
  v_chk := public.screening_appeal_check(p_listing);
  IF (v_chk ->> 'refusal') IS NOT NULL THEN PERFORM public.door_refuse(v_chk ->> 'refusal'); END IF;
  -- the sentence is a person's words, stored as data: tabs and line breaks become one space, other control characters go, spaces collapse
  v_sentence := btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p_sentence, ''), '[\t\r\n\v\f]+', ' ', 'g'), '[[:cntrl:]]', '', 'g'), ' {2,}', ' ', 'g'));
  IF v_sentence = '' OR char_length(v_sentence) > 500 THEN PERFORM public.door_refuse('badValue', 'sentence'); END IF;
  INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
  VALUES ('listing', p_listing, p_listing, (v_chk ->> 'verdict_id')::uuid, v_uid, v_country, v_sentence, 1);
  RETURN jsonb_build_object('ok', true, 'level', 1);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('appeal_listing', 'appeal', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.appeal_listing(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_listing(uuid, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects are as declared: the trigger function is definer with a pinned search path and no caller's grant; the trigger is AFTER UPDATE OF
--       status, per row, enabled, with a condition; the four redeclared bodies' md5 are the ones this file wrote.
--   (b) every writer that takes a refused ad out of `rejected` closes its open appeals upheld with no answering verdict, and no verdict is written:
--       publish (both levels), edit, a move to review (the state machine as the service role), the owner's delete, a staff removal (the state
--       machine as the service role), and a bare update of the status (no door at all). The move to `active` is left to the state machine.
--   (c) the overturn by a person (admin_decide_appeal) and by the service role (the state machine with a passing verdict and the switch on) still
--       closes every open appeal overturned with the answering verdict.
--   (d) a stale appeal (the ad stays rejected, its judged text changed): `overturned` is refused staleAppeal with nothing written; `upheld` closes it
--       with no answering verdict, writes no person's verdict and its audit row says stale; a live appeal's `upheld` still writes the person's
--       verdict and its audit row carries no stale key.
--   (e) the seal of a planted private dial: a floor below 0 or a ceiling above 1 is refused badValue:limits and writes nothing; 0 to 1 passes; a plain
--       dial keeps its own limits.
--   (f) appeal_listing: the second send of the same refusal answers alreadyAppealed and writes nothing; the ad is locked after the ownership check
--       (the text order).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ', 'XY': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_a       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_v       uuid := gen_random_uuid();
  v_dl      uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_sw      uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_r       uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_users   uuid[];
  v_role_v  uuid;
  v_role_dl uuid;
  v_role_w  uuid;
  v_role_sw uuid;
  v_role_r  uuid;
  v_role_sa uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_n       integer;
  v_r0      text;
  v_lang    text := public.language_code('base');
  v_fn      text;
  v_md5     text;
  v_json    jsonb;
  v_case    record;
  v_got     text;
  v_before  text;
  v_mark    numeric;
  v_pub     uuid;
  v_edit    uuid;
  v_scr     uuid;
  v_del     uuid;
  v_enf     uuid;
  v_bare    uuid;
  v_back    uuid;
  v_ovp     uuid;
  v_ovs     uuid;
  v_stl     uuid;
  v_nst     uuid;
  v_two     uuid;
  v_vd      uuid;
  v_vp      uuid;
  v_ap      uuid;
  v_ap2     uuid;
BEGIN
  -- (a)
  FOR v_case IN SELECT * FROM (VALUES
    ('public.publish_listing(uuid,uuid[],text)', '7bc9e5cfa9581f63e841d3444da57247'),
    ('public.admin_decide_appeal(uuid,text,text)', '7cbafacb9d7fdb67782b5d4463635c06'),
    ('public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)', '3ee68bf37a98a899f724a923c3cee479'),
    ('public.appeal_listing(uuid,text)', 'fb4696b3b5b24bbd4354a85a96c7b824')) AS t(fn, want)
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_case.fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_case.want THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (a): the body of % is not the one this file wrote (%)', v_case.fn, v_md5;
    END IF;
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_case.fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_case.fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_case.fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_case.fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (a): the grants of % differ from before', v_case.fn;
    END IF;
  END LOOP;
  IF NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.screening_appeal_left_close()'::regprocedure)
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_appeal_left_close()'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_appeal_left_close()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_appeal_left_close()'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (a): the trigger function is not a definer closed to the browser roles';
  END IF;
  IF (SELECT count(*) FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'screening_appeal_left' AND NOT t.tgisinternal
         AND t.tgenabled = 'O' AND t.tgfoid = 'public.screening_appeal_left_close()'::regprocedure AND t.tgqual IS NOT NULL
         -- per row (1), after (not before 2, not instead 64), on update alone (16), of the one column status
         AND (t.tgtype & 1) = 1 AND (t.tgtype & 66) = 0 AND (t.tgtype & 28) = 16
         AND t.tgattr::text = (SELECT a.attnum::text FROM pg_attribute a WHERE a.attrelid = 'public.listings'::regclass AND a.attname = 'status')) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (a): the trigger is not AFTER UPDATE OF status, per row, enabled, with a condition';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2a4' || '9' || '-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_users := ARRAY[v_a, v_m, v_v, v_dl, v_w, v_sw, v_s, v_r];
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- the staff: a viewer; a viewer who also holds the dials; a holder of all six; a viewer who holds the switch; a holder of listings:review
    -- (not screening); the super admin; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-dl', v_tag) RETURNING id INTO v_role_dl;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_role_w;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sw', v_tag) RETURNING id INTO v_role_sw;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_role_r;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_v, 'screening', 'view'), (v_role_dl, 'screening', 'view'), (v_role_dl, 'screening', 'dials'),
                   (v_role_w, 'screening', 'view'), (v_role_w, 'screening', 'decide'), (v_role_w, 'screening', 'dials'),
                   (v_role_w, 'screening', 'policy'), (v_role_w, 'screening', 'stop'), (v_role_w, 'screening', 'switch'),
                   (v_role_sw, 'screening', 'view'), (v_role_sw, 'screening', 'switch'), (v_role_r, 'listings', 'review'))
           AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_v, v_role_dl, v_role_w, v_role_sw, v_role_r)) <> 12 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof: a permission of the scratch roles is not declared';
    END IF;
    SELECT r.id INTO v_role_sa FROM public.roles r WHERE r.name = 'super_admin';
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_v, v_role_v, 'global'), (v_dl, v_role_dl, 'global'), (v_w, v_role_w, 'global'), (v_sw, v_role_sw, 'global'),
           (v_r, v_role_r, 'global'), (v_s, v_role_sa, 'global');
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id); the holder of all six
    -- has a second session whose factor is thirty minutes old
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_old, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(v_users) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_old, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s2a4_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.s2a4_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.s2a4_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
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
    CREATE FUNCTION pg_temp.s2a4_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_service() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_code(jsonb) FROM PUBLIC;
    -- the seller's own prerequisites for the owner doors (as the doors of file 3 are proved): acceptances, the country, the names, the dials
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_a, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_a, d, 1000 FROM unnest(ARRAY['post', 'revise', 'draft', 'appeal']) d;
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller', seller_alias = 'Scratch Alpha ' || substr(v_hex, 1, 6)
     WHERE p.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    -- the proof's helpers: an ad (with its place), a verdict for its present content, an appeal, the certification, one ad's whole state
    CREATE FUNCTION pg_temp.s2a4_ad(p_name text, p_status text, p_cat uuid, p_city uuid, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, p_cat, p_city, 'e2e-mig-s2a49 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'), 'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, p_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_ad(text, text, uuid, uuid, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval) RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', 'scratch-rules', now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_verdict(uuid, text, text, interval) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_appeal(uuid, uuid, smallint) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_cert(p_ad uuid) RETURNS uuid[] LANGUAGE sql AS $cert$
      SELECT coalesce(array_agg((e ->> 'version_id')::uuid ORDER BY (e ->> 'version_id')::uuid), ARRAY[]::uuid[])
        FROM jsonb_array_elements(public.legal_publishing_set(p_ad)) e
    $cert$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_cert(uuid) FROM PUBLIC;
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
    -- the ad's appeals closed upheld with no answer, n of them, none open
    CREATE FUNCTION pg_temp.s2a4_upheld(p_ad uuid, p_n integer) RETURNS boolean LANGUAGE sql AS $up$
      SELECT (SELECT count(*) FROM public.screening_appeals a WHERE a.listing_id = p_ad AND a.state = 'upheld' AND a.answer_verdict_id IS NULL) = p_n
         AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = p_ad AND a.state = 'open')
    $up$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_upheld(uuid, integer) FROM PUBLIC;
    -- a refused ad with its first refusal and two open appeals (the second asks for a person); the count of its verdicts is kept
    CREATE FUNCTION pg_temp.s2a4_refused(p_name text, p_levels integer, p_cat uuid, p_city uuid, p_seller uuid) RETURNS uuid
    LANGUAGE plpgsql AS $rf$
    DECLARE
      v_id uuid := pg_temp.s2a4_ad(p_name, 'rejected', p_cat, p_city, p_seller);
      v_vd uuid := pg_temp.s2a4_verdict(v_id, 'first', 'refuse', interval '2 hours');
    BEGIN
      PERFORM pg_temp.s2a4_appeal(v_id, v_vd, 1::smallint);
      IF p_levels > 1 THEN PERFORM pg_temp.s2a4_appeal(v_id, v_vd, 2::smallint); END IF;
      RETURN v_id;
    END
    $rf$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_refused(text, integer, uuid, uuid, uuid) FROM PUBLIC;

    -- (b) each writer that takes a refused ad out of `rejected`
    v_pub := pg_temp.s2a4_refused('pub', 2, v_cat, v_city, v_a);
    v_edit := pg_temp.s2a4_refused('edit', 2, v_cat, v_city, v_a);
    v_scr := pg_temp.s2a4_refused('scr', 2, v_cat, v_city, v_a);
    v_del := pg_temp.s2a4_refused('del', 2, v_cat, v_city, v_a);
    v_enf := pg_temp.s2a4_refused('enf', 2, v_cat, v_city, v_a);
    v_bare := pg_temp.s2a4_refused('bare', 2, v_cat, v_city, v_a);
    v_back := pg_temp.s2a4_refused('back', 1, v_cat, v_city, v_a);
    IF (SELECT count(*) FROM public.screening_appeals a WHERE a.listing_id IN (v_pub, v_edit, v_scr, v_del, v_enf, v_bare) AND a.state = 'open') <> 12 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): the planted appeals are not open';
    END IF;
    SELECT count(*) INTO v_n FROM public.screening_verdicts v WHERE v.item_id IN (v_pub, v_edit, v_scr, v_del, v_enf, v_bare);
    -- publish, as the seller
    PERFORM pg_temp.s2a4_as(v_a);
    v_json := public.publish_listing(v_pub, pg_temp.s2a4_cert(v_pub), v_lang);
    IF (v_json ->> 'ok', v_json ->> 'status') IS DISTINCT FROM ('true', 'screening')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_pub) <> 'screening' OR NOT pg_temp.s2a4_upheld(v_pub, 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): publish answered % and left a wrong state', v_json;
    END IF;
    -- edit, as the seller (a refused ad edited goes back to review)
    v_json := public.edit_my_listing(v_edit, '{"title": "scratch edited title"}'::jsonb, pg_temp.s2a4_cert(v_edit), v_lang);
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_edit) <> 'screening'
       OR NOT pg_temp.s2a4_upheld(v_edit, 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): edit answered % and left a wrong state', v_json;
    END IF;
    -- the owner's delete (a refused ad that is not severe may be deleted by its owner)
    v_json := public.transition_listing(v_del, 'removed');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_del) <> 'removed'
       OR NOT pg_temp.s2a4_upheld(v_del, 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): the owner''s delete answered % and left a wrong state', v_json;
    END IF;
    -- the state machine as the service role: a move to review, a removal
    PERFORM pg_temp.s2a4_service();
    v_json := public.transition_listing_core(v_scr, 'screening');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_scr) <> 'screening'
       OR NOT pg_temp.s2a4_upheld(v_scr, 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): the move to review answered % and left a wrong state', v_json;
    END IF;
    v_json := public.transition_listing_core(v_enf, 'removed');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_enf) <> 'removed'
       OR NOT pg_temp.s2a4_upheld(v_enf, 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): the removal answered % and left a wrong state', v_json;
    END IF;
    -- a bare update of the status: no door at all, the trigger alone
    UPDATE public.listings SET status = 'held' WHERE id = v_bare;
    IF NOT pg_temp.s2a4_upheld(v_bare, 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): a bare status update left an appeal open';
    END IF;
    IF (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id IN (v_pub, v_edit, v_scr, v_del, v_enf, v_bare)) <> v_n THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): a closing wrote a verdict';
    END IF;
    -- the move to active is the overturn: the trigger leaves it to the state machine
    UPDATE public.listings SET status = 'active' WHERE id = v_back;
    IF (SELECT count(*) FROM public.screening_appeals a WHERE a.listing_id = v_back AND a.state = 'open') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (b): the trigger closed an appeal on the move to active';
    END IF;

    -- (c) the overturn by a person, then by the service role
    v_ovp := pg_temp.s2a4_refused('ovp', 2, v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_as(v_w);
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.listing_id = v_ovp AND a.level = 1;
    v_json := public.admin_decide_appeal(v_ap, 'overturned', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ovp) <> 'active'
       OR (SELECT count(*) FROM public.screening_appeals a JOIN public.screening_verdicts v ON v.id = a.answer_verdict_id
            WHERE a.listing_id = v_ovp AND a.state = 'overturned' AND v.pass = 'person' AND v.decision = 'pass' AND v.item_id = v_ovp) <> 2
       OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = v_ovp AND a.state <> 'overturned') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (c): the overturn by a person answered % and left a wrong state', v_json;
    END IF;
    -- by the service role: the switch on, a passing verdict for the present content
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_ovs := pg_temp.s2a4_refused('ovs', 2, v_cat, v_city, v_a);
    v_vp := pg_temp.s2a4_verdict(v_ovs, 'appeal', 'pass', interval '1 hour');
    v_json := public.transition_listing_core(v_ovs, 'active');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ovs) <> 'active'
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.listing_id = v_ovs AND a.state = 'overturned' AND a.answer_verdict_id = v_vp) <> 2
       OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.listing_id = v_ovs AND a.state <> 'overturned') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (c): the overturn by the service role answered % and left a wrong state', v_json;
    END IF;
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;

    -- (d) a stale appeal: the ad stays rejected, its judged text changed after the refusal
    v_stl := pg_temp.s2a4_refused('stl', 1, v_cat, v_city, v_a);
    UPDATE public.listings SET title = title || ' changed' WHERE id = v_stl;
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.listing_id = v_stl;
    PERFORM pg_temp.s2a4_as(v_w);
    v_before := pg_temp.s2a4_snap(v_stl);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.admin_decide_appeal(%L, ''overturned'', ''scratch reason'')', v_ap))) IS DISTINCT FROM 'staleAppeal'
       OR pg_temp.s2a4_snap(v_stl) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (d): a stale appeal was not refused staleAppeal for overturned, or the refusal wrote a row';
    END IF;
    SELECT count(*) INTO v_n FROM public.screening_verdicts v WHERE v.item_id = v_stl;
    v_json := public.admin_decide_appeal(v_ap, 'upheld', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR NOT pg_temp.s2a4_upheld(v_stl, 1)
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_stl) <> v_n
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_stl) <> 'rejected'
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.appeal_decide' AND a.entity_id = v_stl::text AND a.actor_id = v_w
                         AND a.meta ->> 'stale' = 'true' AND a.meta ->> 'outcome' = 'upheld') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (d): a stale appeal was not closed upheld with no verdict and the audit''s stale: %', v_json;
    END IF;
    -- a live appeal's upheld: the person's verdict, the answer, and no stale key in the audit
    v_nst := pg_temp.s2a4_refused('nst', 1, v_cat, v_city, v_a);
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.listing_id = v_nst;
    v_json := public.admin_decide_appeal(v_ap, 'upheld', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR (SELECT count(*) FROM public.screening_appeals a JOIN public.screening_verdicts v ON v.id = a.answer_verdict_id
            WHERE a.id = v_ap AND a.state = 'upheld' AND v.pass = 'person' AND v.decision = 'refuse' AND v.item_id = v_nst) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.appeal_decide' AND a.entity_id = v_nst::text AND a.actor_id = v_w
                         AND a.meta ->> 'outcome' = 'upheld' AND NOT (a.meta ? 'stale')) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (d): a live appeal''s upheld did not write the person''s verdict as before: %', v_json;
    END IF;

    -- (e) the seal's bound, on planted dials (a number drawn at run time inside this block)
    v_mark := round((0.2 + random() * 0.6)::numeric, 3);
    PERFORM pg_temp.s2a4_service();
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('e2e_mig_s2a49.pass_mark', NULL, v_mark, 0, 1, false, false), ('e2e_mig_s2a49.plain', NULL, 3, 1, 5, false, false);
    IF NOT public.screening_dial_private('e2e_mig_s2a49.pass_mark') OR public.screening_dial_private('e2e_mig_s2a49.plain') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (e): the planted dials are not the private and the plain one';
    END IF;
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'public.admin_seal_screening_dial(''e2e_mig_s2a49.pass_mark'', %s, -0.5, 1, ''why'')'),
      (2, 'public.admin_seal_screening_dial(''e2e_mig_s2a49.pass_mark'', %s, 0, 1.5, ''why'')'),
      (3, 'public.admin_seal_screening_dial(''e2e_mig_s2a49.pass_mark'', %s, -3, 9, ''why'')')) AS t(n, call)
    LOOP
      PERFORM pg_temp.s2a4_as(v_w);
      v_before := (SELECT md5(string_agg(to_jsonb(d)::text, '|' ORDER BY d.id)) FROM public.screening_dials d WHERE d.dial LIKE 'e2e_mig_s2a49.%')
                  || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.dial_seal')::text;
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(format(v_case.call, v_mark)));
      IF v_got IS DISTINCT FROM 'badValue:limits'
         OR v_before IS DISTINCT FROM (SELECT md5(string_agg(to_jsonb(d)::text, '|' ORDER BY d.id)) FROM public.screening_dials d WHERE d.dial LIKE 'e2e_mig_s2a49.%')
                                       || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.dial_seal')::text THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (e): case % answered % or wrote a row', v_case.n, v_got;
      END IF;
    END LOOP;
    v_json := public.admin_seal_screening_dial('e2e_mig_s2a49.pass_mark', v_mark, 0, 1, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR (SELECT count(*) FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a49.pass_mark' AND d.sealed AND d.value = v_mark AND d.floor = 0 AND d.ceiling = 1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (e): the seal inside 0 to 1 did not pass: %', v_json;
    END IF;
    v_json := public.admin_seal_screening_dial('e2e_mig_s2a49.plain', 3, 1, 5, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (e): a plain dial was not sealed: %', v_json;
    END IF;

    -- (f) the second send of one refusal: alreadyAppealed, nothing written; the lock follows the ownership check in the text
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_two := pg_temp.s2a4_ad('two', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_two, 'first', 'refuse', interval '2 hours');
    PERFORM pg_temp.s2a4_as(v_a);
    v_json := public.appeal_listing(v_two, 'scratch sentence');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT count(*) FROM public.screening_appeals a WHERE a.listing_id = v_two AND a.state = 'open') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (f): the first send answered %', v_json;
    END IF;
    v_before := pg_temp.s2a4_snap(v_two);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_two))) IS DISTINCT FROM 'alreadyAppealed'
       OR pg_temp.s2a4_snap(v_two) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (f): the second send did not answer alreadyAppealed, or wrote a row';
    END IF;
    SELECT p.prosrc INTO v_fn FROM pg_proc p WHERE p.oid = 'public.appeal_listing(uuid,text)'::regprocedure;
    IF position('FROM public.listings l WHERE l.id = p_listing FOR UPDATE' IN v_fn) = 0
       OR position('FOR UPDATE' IN v_fn) < position('notYourListing' IN v_fn)
       OR position('FOR UPDATE' IN v_fn) > position('screening_appeal_check' IN v_fn) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof (f): the ad is not locked after the ownership check and before the appeal check';
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-9-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-9-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2a49-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2) OR dial LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR to_regprocedure('pg_temp.s2a4_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 9 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070800') ON CONFLICT DO NOTHING;
