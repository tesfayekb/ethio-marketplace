-- e2e-areas: admin-screening
-- Cursor stage 2, pull request B, part 2, task B6, file 5 of 6 — AN APPLIED DECISION SHOWS THE DOUBTED PHOTOS THE SECOND AI READ AND DID NOT NAME
-- (brief docs/governance/briefs/cursor-stage2-b6.md, Part A, covered item 5; DEC-446, DEC-550).
--   screening_apply(uuid, uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags, comment and grants), byte for byte the live body
--   (md5 78aa26d4162f36b9d7fbb238c39ded95, cursor lane C-1 file 4) but for the named change and nothing else, the new body's md5 being d005967889ef6626705882867a81b360:
--   1. after the move and the severe mark, before the `screening.apply` audit row: when the applied verdict is a read of the second judge (pass second
--      or appeal), its decision moves the ad live (pass, reduce) and its fit holds the photos word (below), every doubted photo of the ad that no code of the box photos names by its label is
--      shown — listing_photos.unscreened false, its review row decided now by the second AI (decision second_ai, decided_by null; file 3 admits the
--      word) — and one audit row, `screening.photos_shown`, names the verdict, the job and the shown photos' ids. The doubted photos are the material's
--      own list (screening_material, file 2): the job's fingerprint, which this door has already matched to the content, holds each photo's `doubted`,
--      so the list is the one the judge read, and a photo decided meanwhile closed the job stale above. A photo a code names stays hidden, its review
--      open for staff. A verdict of another pass (the first judge's, a person's, the rules'), a refusal and a hold show no photo. The shadow branch
--      returns above and changes no photo. Through the routing a flagged answer is a refusal, so a live decision that names a photo is a planted or a
--      later one; the door keeps the rule so that no route change can show a photo a code named.
--      THE VERDICT'S FIT MUST HOLD THE PHOTOS WORD (ruling 1, point 2): the door shows a doubted photo only on a verdict whose judge was given the photos,
--      and the record of that is the photos word in the verdict's fit (`fit ? 'photos'`; yes, no or unsure — the word records that the photos were read and
--      is never a verdict on a photo, so no and unsure show as yes does). Only a read that carried the images sends it. A second-judge or appeal pass
--      whose fit holds no photos word (a fit that is null, or the category alone) moves the ad exactly as before and shows no photo: the doubted photos
--      stay hidden with their reviews open and no `screening.photos_shown` row is written. So the brief's safety law (a photo the second judge did not
--      see stays hidden) holds at the door itself, whatever worker recorded the verdict.
--   The proof shows the difference is exactly that change: the new body with it put back has the md5 of the body it replaces.
-- The door's answer and refusals are unchanged. Its callers: the screening worker's apply call (src/server/screening/worker.ts, `deps.doors.apply`,
-- through src/server/screening/doors.ts) and the browser helpers (e2e/helpers/screening-moves.ts, e2e/helpers/screening-judge.ts).
-- K4: the proof's scratch codes (XZ), currency (XTS) and partition word are the proof's own, recorded here. Chained after file 4 of this task (the mark
-- 20261209190300); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190300') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5: the mark 20261209190300 (cursor-stage2-b6, file 4) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_apply(uuid,uuid)') IS NULL OR to_regprocedure('public.screening_material(text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5: the apply door and the material function must exist';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190200') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5: the mark 20261209190200 (cursor-stage2-b6, file 3: the review decision word second_ai) must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure)
     IS DISTINCT FROM '969fd7e39ceb5eb31d0a04e64195e263' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5: the live body of public.screening_material is not the one file 2 of this task declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '78aa26d4162f36b9d7fbb238c39ded95' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5: the live body of public.screening_apply is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_apply(p_job uuid, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job     public.screening_jobs%ROWTYPE;
  v_status  text;
  v_country text;
  v_fp      text;
  v_verdict public.screening_verdicts%ROWTYPE;
  v_target  text;
  v_ap      public.screening_appeals%ROWTYPE;
  v_reason  text;
BEGIN
  -- the job's item and appeal, read with no lock: the rows are then taken in the one order every holder takes, the ad's, the appeal's, the job's
  -- (DEC-566, INC-1521), and the job is read again under its own lock
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job;
  IF NOT FOUND
     -- INC-1542: a caller without the live claim takes no row's lock
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;
  IF v_job.appeal_id IS NOT NULL THEN
    PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE;
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed'
     -- INC-1542: the claim's token and a lease still running, read again under the job's own lock
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF v_job.stage <> 'apply' THEN
    PERFORM public.door_refuse('badValue', 'stage');
  END IF;
  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
  -- an ad waits in review, the ad of an appeal stands refused
  IF NOT FOUND OR v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN 'screening' ELSE 'rejected' END) THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_job.appeal_id IS NOT NULL THEN
    -- the appeal must still be open: a person may have decided it meanwhile (the job then closes with no move)
    SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
    IF NOT FOUND OR v_ap.state <> 'open' THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
  END IF;
  v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
  IF v_fp IS DISTINCT FROM v_job.fingerprint AND v_job.appeal_id IS NOT NULL THEN
    -- the content of a refused ad changed under its appeal: nothing is left to read (DEC-564)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
    -- the content changed after it was judged: judged again from the start
    UPDATE public.screening_jobs j
       SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  SELECT * INTO v_verdict FROM public.screening_verdicts v
   WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('noVerdict', 'apply');
  END IF;
  IF v_job.appeal_id IS NOT NULL AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
    -- the newest decision for this content is not this appeal's read (a person decided since): no move, the appeal stays as it is
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF public.screening_dial('auto_decide.' || v_job.item_kind, v_country) = 0 THEN
    -- the switch is off for this market: staff decide as today; the verdict stays on record
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow');
  END IF;
  v_target := public.screening_decision_status(v_verdict.decision);
  IF v_job.appeal_id IS NOT NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    -- the refusal stands, or a severe code was found: the appeal is closed upheld with this verdict, before the ad moves (a pass is closed
    -- overturned by the state law's own move)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', v_verdict.id);
  END IF;
  -- a refusal on appeal moves nothing: the ad stays refused
  IF v_job.appeal_id IS NULL OR v_verdict.decision <> 'refuse' THEN
    PERFORM public.transition_listing_core(v_job.item_id, v_target);
  END IF;
  IF v_verdict.decision = 'hold' THEN
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) || jsonb_build_object('severe', true, 'verdict_id', v_verdict.id)
     WHERE l.id = v_job.item_id;
  END IF;
  -- B6: a read of the second judge that moves the ad live shows each doubted photo it did not name: the material's own list of doubted photos (the
  -- fingerprint above holds each one's `doubted`, so the list is the one the judge read), less the labels a code of the box photos names; each shown
  -- photo's review is decided by the second AI, and one audit row names the photos. A verdict of any other pass, a refusal, a hold and a verdict
  -- whose fit holds no word about the photos (its judge was not given them) show none.
  IF v_verdict.pass IN ('second', 'appeal') AND v_verdict.decision IN ('pass', 'reduce') AND coalesce(v_verdict.fit ? 'photos', false) THEN
    DECLARE
      v_shown uuid[];
    BEGIN
      SELECT coalesce(array_agg((ph ->> 'id')::uuid ORDER BY (ph ->> 'order')::integer), ARRAY[]::uuid[]) INTO v_shown
        FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> 'judge' -> 'photos', '[]'::jsonb)) ph
       WHERE (ph ->> 'doubted')::boolean
         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> 'box' = 'photos' AND c ->> 'evidence' = 'photo ' || (ph ->> 'order'));
      IF cardinality(v_shown) > 0 THEN
        UPDATE public.listing_photos lp SET unscreened = false WHERE lp.id = ANY (v_shown) AND lp.listing_id = v_job.item_id;
        UPDATE public.listing_photo_reviews r SET decided_at = now(), decided_by = NULL, decision = 'second_ai' WHERE r.photo_id = ANY (v_shown) AND r.decided_at IS NULL;
        PERFORM public.log_audit('screening.photos_shown', 'listings', v_job.item_id::text,
                                 jsonb_build_object('verdict', v_verdict.id, 'job', p_job, 'photos', to_jsonb(v_shown)));
      END IF;
    END;
  END IF;
  PERFORM public.log_audit('screening.apply', 'listings', v_job.item_id::text,
                           jsonb_build_object('decision', v_verdict.decision, 'status', v_target, 'verdict', v_verdict.id, 'job', p_job)
                           || CASE WHEN v_job.appeal_id IS NOT NULL THEN jsonb_build_object('appeal', v_job.appeal_id) ELSE '{}'::jsonb END);
  -- the list a person reads afterwards, by the spec's rule, after the move and before this job's own row closes (its counts exclude this job)
  v_reason := public.screening_reading_reason(v_verdict.id);
  IF v_reason IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict.id, v_reason) ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
   WHERE j.id = p_job;
  RETURN jsonb_build_object('ok', true, 'applied', true, 'status', v_target);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_apply', NULL, SQLERRM);
END
$function$;

COMMENT ON FUNCTION public.screening_apply(uuid, uuid) IS
  'Cursor stage 2 A1, B3, B6, cursor lane C-1: applies the decision for a claimed job at stage apply for the holder of its live claim alone (its token), through the state law (an appeal job by its own branches), records the applied verdict and joins it to the list read afterwards; when a read of the second judge moves the ad live and its fit holds the photos word (its judge was given the photos), it shows the doubted photos no code of the verdict names; a verdict whose fit holds no photos word shows none. Service role only.';
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'd005967889ef6626705882867a81b360' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- B6: a read of the second judge that moves the ad live shows each doubted photo it did not name: the material''s own list of doubted photos (the' || chr(10) || '  -- fingerprint above holds each one''s `doubted`, so the list is the one the judge read), less the labels a code of the box photos names; each shown' || chr(10) || '  -- photo''s review is decided by the second AI, and one audit row names the photos. A verdict of any other pass, a refusal, a hold and a verdict' || chr(10) || '  -- whose fit holds no word about the photos (its judge was not given them) show none.' || chr(10) || '  IF v_verdict.pass IN (''second'', ''appeal'') AND v_verdict.decision IN (''pass'', ''reduce'') AND coalesce(v_verdict.fit ? ''photos'', false) THEN' || chr(10) || '    DECLARE' || chr(10) || '      v_shown uuid[];' || chr(10) || '    BEGIN' || chr(10) || '      SELECT coalesce(array_agg((ph ->> ''id'')::uuid ORDER BY (ph ->> ''order'')::integer), ARRAY[]::uuid[]) INTO v_shown' || chr(10) || '        FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> ''judge'' -> ''photos'', ''[]''::jsonb)) ph' || chr(10) || '       WHERE (ph ->> ''doubted'')::boolean' || chr(10) || '         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> ''box'' = ''photos'' AND c ->> ''evidence'' = ''photo '' || (ph ->> ''order''));' || chr(10) || '      IF cardinality(v_shown) > 0 THEN' || chr(10) || '        UPDATE public.listing_photos lp SET unscreened = false WHERE lp.id = ANY (v_shown) AND lp.listing_id = v_job.item_id;' || chr(10) || '        UPDATE public.listing_photo_reviews r SET decided_at = now(), decided_by = NULL, decision = ''second_ai'' WHERE r.photo_id = ANY (v_shown) AND r.decided_at IS NULL;' || chr(10) || '        PERFORM public.log_audit(''screening.photos_shown'', ''listings'', v_job.item_id::text,' || chr(10) || '                                 jsonb_build_object(''verdict'', v_verdict.id, ''job'', p_job, ''photos'', to_jsonb(v_shown)));' || chr(10) || '      END IF;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10), ''))) <> 1 * length('  -- B6: a read of the second judge that moves the ad live shows each doubted photo it did not name: the material''s own list of doubted photos (the' || chr(10) || '  -- fingerprint above holds each one''s `doubted`, so the list is the one the judge read), less the labels a code of the box photos names; each shown' || chr(10) || '  -- photo''s review is decided by the second AI, and one audit row names the photos. A verdict of any other pass, a refusal, a hold and a verdict' || chr(10) || '  -- whose fit holds no word about the photos (its judge was not given them) show none.' || chr(10) || '  IF v_verdict.pass IN (''second'', ''appeal'') AND v_verdict.decision IN (''pass'', ''reduce'') AND coalesce(v_verdict.fit ? ''photos'', false) THEN' || chr(10) || '    DECLARE' || chr(10) || '      v_shown uuid[];' || chr(10) || '    BEGIN' || chr(10) || '      SELECT coalesce(array_agg((ph ->> ''id'')::uuid ORDER BY (ph ->> ''order'')::integer), ARRAY[]::uuid[]) INTO v_shown' || chr(10) || '        FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> ''judge'' -> ''photos'', ''[]''::jsonb)) ph' || chr(10) || '       WHERE (ph ->> ''doubted'')::boolean' || chr(10) || '         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> ''box'' = ''photos'' AND c ->> ''evidence'' = ''photo '' || (ph ->> ''order''));' || chr(10) || '      IF cardinality(v_shown) > 0 THEN' || chr(10) || '        UPDATE public.listing_photos lp SET unscreened = false WHERE lp.id = ANY (v_shown) AND lp.listing_id = v_job.item_id;' || chr(10) || '        UPDATE public.listing_photo_reviews r SET decided_at = now(), decided_by = NULL, decision = ''second_ai'' WHERE r.photo_id = ANY (v_shown) AND r.decided_at IS NULL;' || chr(10) || '        PERFORM public.log_audit(''screening.photos_shown'', ''listings'', v_job.item_id::text,' || chr(10) || '                                 jsonb_build_object(''verdict'', v_verdict.id, ''job'', p_job, ''photos'', to_jsonb(v_shown)));' || chr(10) || '      END IF;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- B6: a read of the second judge that moves the ad live shows each doubted photo it did not name: the material''s own list of doubted photos (the' || chr(10) || '  -- fingerprint above holds each one''s `doubted`, so the list is the one the judge read), less the labels a code of the box photos names; each shown' || chr(10) || '  -- photo''s review is decided by the second AI, and one audit row names the photos. A verdict of any other pass, a refusal, a hold and a verdict' || chr(10) || '  -- whose fit holds no word about the photos (its judge was not given them) show none.' || chr(10) || '  IF v_verdict.pass IN (''second'', ''appeal'') AND v_verdict.decision IN (''pass'', ''reduce'') AND coalesce(v_verdict.fit ? ''photos'', false) THEN' || chr(10) || '    DECLARE' || chr(10) || '      v_shown uuid[];' || chr(10) || '    BEGIN' || chr(10) || '      SELECT coalesce(array_agg((ph ->> ''id'')::uuid ORDER BY (ph ->> ''order'')::integer), ARRAY[]::uuid[]) INTO v_shown' || chr(10) || '        FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> ''judge'' -> ''photos'', ''[]''::jsonb)) ph' || chr(10) || '       WHERE (ph ->> ''doubted'')::boolean' || chr(10) || '         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> ''box'' = ''photos'' AND c ->> ''evidence'' = ''photo '' || (ph ->> ''order''));' || chr(10) || '      IF cardinality(v_shown) > 0 THEN' || chr(10) || '        UPDATE public.listing_photos lp SET unscreened = false WHERE lp.id = ANY (v_shown) AND lp.listing_id = v_job.item_id;' || chr(10) || '        UPDATE public.listing_photo_reviews r SET decided_at = now(), decided_by = NULL, decision = ''second_ai'' WHERE r.photo_id = ANY (v_shown) AND r.decided_at IS NULL;' || chr(10) || '        PERFORM public.log_audit(''screening.photos_shown'', ''listings'', v_job.item_id::text,' || chr(10) || '                                 jsonb_build_object(''verdict'', v_verdict.id, ''job'', p_job, ''photos'', to_jsonb(v_shown)));' || chr(10) || '      END IF;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM '78aa26d4162f36b9d7fbb238c39ded95' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5 post: the body differs from the old one by more than the named change';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the signature stands, closed to the browser roles, definer, volatile, the search path pinned, its body the one declared.
--   (b) a scratch market with its switch ON and one ad per case, each with five photos by display order — 1 doubted (unsure), 2 held, 3 never reviewed,
--       4 doubted (fail, a stored code), 5 reviewed and decided — a claimed job at stage apply and a planted verdict of the pass, decision and fit named.
--       The state of the five photos is read as `order:unscreened:review` (the review being its decision, open, or none). EVERY verdict of every case
--       below is planted with a fit that holds a photos word, except the four cases marked "no word" (so that a refusal, a hold, a pass of another
--       pass, the shadow and a stale job show none for their own reason, not for a missing word); the three words (yes, no, unsure) are spread across
--       the cases, because the word records that the photos were read and is never a verdict on a photo. The cases:
--       a second-judge pass naming no photo shows photos 1 and 4 (each decided second_ai, decided_by null, one audit row naming them by the verdict
--       and the job, the apply's own audit row once); a pass naming photo 1 shows photo 4 alone; one naming both shows none and still moves the ad;
--       a code of another box with the same evidence names no photo, so both are shown; a reduce shows both; a refusal, a hold, a pass of the first
--       judge and a pass of a person show none; an ad with no photo applies with no photo audit row; an appeal job (an ad refused, its appeal open) that
--       the second judge passes shows both photos and closes the appeal overturned. THE RULING'S NEW CASES (no word): a second-judge pass whose fit is
--       null, and one whose fit is the category alone, each move the ad live, show no photo, write no `screening.photos_shown` row and leave both doubted
--       photos hidden with their reviews open; so does a second-judge reduce whose fit is the category alone (the ad is reduced); an appeal pass with no
--       photos word closes the appeal overturned and shows none.
--   (c) the other branches change no photo: the shadow (the market's switch off) and a job whose content changed after the claim (queued again).
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_start   text := '1:t:open|2:t:open|3:t:none|4:t:open|5:t:allowed';
  v_both    text := '1:f:second_ai|2:t:open|3:t:none|4:f:second_ai|5:t:allowed';
  v_l       jsonb;
  v_ad      uuid;
  v_job     uuid;
  v_tok     uuid;
  v_fp      text;
  v_ans     jsonb;
  v_ver     uuid;
  v_ver0    uuid;
  v_apl     uuid;
  v_i       integer;
  v_fit     jsonb;
  v_wstate  text;
  v_wn      integer;
BEGIN
  -- (a) the object
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_apply(uuid,uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'd005967889ef6626705882867a81b360' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (a): the apply door is not closed to the browser roles, or its flags or body differ';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b6f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the scratch market's own switch row, off at first (the site's row is never read here), and the one rulebook line the proof's codes name
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES ('e2e_mig_s2b6_ph', 'fixable', v_code, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b6_ad(p_name text, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b6f5-%'),
              (SELECT c.id FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b6f5-%' AND c.name_en LIKE '% leaf'),
              (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'),
              'e2e-mig-s2b6f5 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS');
      INSERT INTO public.listing_locations (listing_id, location_id, position)
      VALUES (v_id, (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'), 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b6_ad(text, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b6_photo(p_ad uuid, p_order integer, p_label text DEFAULT NULL, p_decided boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql AS $ph$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
      VALUES (v_id, p_ad, 'e2e-mig-s2b6/' || v_id::text,
              jsonb_build_object('card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/' || v_id::text || '/card.webp')), p_order, true, true);
      IF p_label IS NOT NULL THEN
        INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label, code, evidence, decided_at, decision)
        VALUES (v_id, p_ad, p_label, CASE WHEN p_label = 'fail' THEN 'violence' END, NULL,
                CASE WHEN p_decided THEN now() END, CASE WHEN p_decided THEN 'allowed' END);
      END IF;
      RETURN v_id;
    END
    $ph$;
    REVOKE ALL ON FUNCTION pg_temp.b6_photo(uuid, integer, text, boolean) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b6_five(p_ad uuid) RETURNS void LANGUAGE plpgsql AS $fv$
    BEGIN
      PERFORM pg_temp.b6_photo(p_ad, 1, 'unsure');
      PERFORM pg_temp.b6_photo(p_ad, 2, 'held');
      PERFORM pg_temp.b6_photo(p_ad, 3);
      PERFORM pg_temp.b6_photo(p_ad, 4, 'fail');
      PERFORM pg_temp.b6_photo(p_ad, 5, 'unsure', true);
    END
    $fv$;
    REVOKE ALL ON FUNCTION pg_temp.b6_five(uuid) FROM PUBLIC;
    -- the state of an ad's photos as one text: order:unscreened(t/f):review (its decision, open, or none)
    CREATE FUNCTION pg_temp.b6_state(p_ad uuid) RETURNS text LANGUAGE sql AS $st$
      SELECT coalesce(string_agg(lp.display_order::text || ':' || CASE WHEN lp.unscreened THEN 't' ELSE 'f' END || ':'
                                 || CASE WHEN r.photo_id IS NULL THEN 'none' ELSE coalesce(r.decision, 'open') END, '|' ORDER BY lp.display_order), '')
        FROM public.listing_photos lp LEFT JOIN public.listing_photo_reviews r ON r.photo_id = lp.id
       WHERE lp.listing_id = p_ad
    $st$;
    REVOKE ALL ON FUNCTION pg_temp.b6_state(uuid) FROM PUBLIC;
    -- a fit as a judge answers it: the category word always, the photos word (yes, no or unsure) when given; a null word is the category alone
    CREATE FUNCTION pg_temp.b6_fit(p_word text) RETURNS jsonb LANGUAGE sql AS $fit$
      SELECT jsonb_build_object('category', 'yes') || CASE WHEN p_word IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('photos', p_word) END
    $fit$;
    REVOKE ALL ON FUNCTION pg_temp.b6_fit(text) FROM PUBLIC;
    -- one ad (with the five photos unless asked otherwise), its job claimed and at stage apply, a verdict of the pass, decision, codes and fit planted
    -- for the job's fingerprint (the fit null unless given): {ad, job, token, verdict}
    CREATE FUNCTION pg_temp.b6_live(p_name text, p_pass text, p_decision text, p_codes jsonb, p_photos boolean DEFAULT true, p_fit jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql AS $lv$
    DECLARE v_ad uuid; v_job uuid; v_ans jsonb; v_tok text; v_fp text; v_ver uuid;
    BEGIN
      v_ad := pg_temp.b6_ad(p_name);
      IF p_photos THEN PERFORM pg_temp.b6_five(v_ad); END IF;
      SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
      v_ans := public.screening_claim(1, 'scratch-code', v_job);
      v_tok := v_ans -> 'jobs' -> 0 ->> 'claim';
      v_fp := v_ans -> 'jobs' -> 0 ->> 'fingerprint';
      IF v_tok IS NULL OR v_fp IS NULL THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof: the scratch job was not claimed: %', v_ans;
      END IF;
      UPDATE public.screening_jobs SET stage = 'apply' WHERE id = v_job;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, fit, decision, model, rules_version, created_at)
      VALUES ('listing', v_ad, v_ad, v_job, p_pass, v_fp, 0.123, p_codes, p_fit, p_decision, 'scratch-model', 'scratch-rules', clock_timestamp())
      RETURNING id INTO v_ver;
      RETURN jsonb_build_object('ad', v_ad, 'job', v_job, 'token', v_tok, 'verdict', v_ver);
    END
    $lv$;
    REVOKE ALL ON FUNCTION pg_temp.b6_live(text, text, text, jsonb, boolean, jsonb) FROM PUBLIC;
    -- one case: apply it and read the ad's status, the photos' state and the audit rows
    CREATE FUNCTION pg_temp.b6_expect(p_name text, p_pass text, p_decision text, p_codes jsonb, p_status text, p_state text, p_shown integer[], p_photos boolean DEFAULT true,
                                      p_fit jsonb DEFAULT NULL)
    RETURNS void LANGUAGE plpgsql AS $ex$
    DECLARE v_l jsonb; v_ad uuid; v_ans jsonb; v_want jsonb; v_n integer;
    BEGIN
      v_l := pg_temp.b6_live(p_name, p_pass, p_decision, p_codes, p_photos, p_fit);
      v_ad := (v_l ->> 'ad')::uuid;
      v_ans := public.screening_apply((v_l ->> 'job')::uuid, (v_l ->> 'token')::uuid);
      IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'applied' IS DISTINCT FROM 'true' OR v_ans ->> 'status' IS DISTINCT FROM p_status THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: the decision was not applied as %: %', p_name, p_status, v_ans;
      END IF;
      IF (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM p_status THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: the ad is not %', p_name, p_status;
      END IF;
      IF pg_temp.b6_state(v_ad) IS DISTINCT FROM p_state THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: the photos are % (wanted %)', p_name, pg_temp.b6_state(v_ad), p_state;
      END IF;
      IF EXISTS (SELECT 1 FROM public.listing_photo_reviews r WHERE r.listing_id = v_ad AND r.decision = 'second_ai' AND (r.decided_by IS NOT NULL OR r.decided_at IS NULL)) THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: a review decided by the second AI names a person or no time', p_name;
      END IF;
      SELECT count(*) INTO v_n FROM public.audit_log a WHERE a.action = 'screening.photos_shown' AND a.entity_id = v_ad::text;
      IF coalesce(cardinality(p_shown), 0) = 0 THEN
        IF v_n <> 0 THEN RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: a photo audit row was written for no shown photo', p_name; END IF;
      ELSE
        v_want := (SELECT jsonb_agg(lp.id ORDER BY lp.display_order) FROM public.listing_photos lp WHERE lp.listing_id = v_ad AND lp.display_order = ANY (p_shown));
        IF v_n <> 1 OR (SELECT a.meta FROM public.audit_log a WHERE a.action = 'screening.photos_shown' AND a.entity_id = v_ad::text)
                       IS DISTINCT FROM jsonb_build_object('verdict', v_l -> 'verdict', 'job', v_l -> 'job', 'photos', v_want) THEN
          RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: the photo audit row is missing, repeated, or does not name the verdict, the job and the shown photos (% row(s))', p_name, v_n;
        END IF;
      END IF;
      IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.apply' AND a.entity_id = v_ad::text) <> 1 THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b) %: the apply''s own audit row is not written once', p_name;
      END IF;
    END
    $ex$;
    REVOKE ALL ON FUNCTION pg_temp.b6_expect(text, text, text, jsonb, text, text, integer[], boolean, jsonb) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b6_code(p_box text, p_evidence text) RETURNS jsonb LANGUAGE sql AS $code$
      SELECT jsonb_build_array(jsonb_build_object('code', 'e2e_mig_s2b6_ph', 'box', p_box, 'evidence', p_evidence))
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b6_code(text, text) FROM PUBLIC;

    -- the switch ON for the scratch market, and the caller the state law's service branch reads
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);

    -- (b) the cases
    -- the photos word is spread over its three words: it records that the photos were read, so no and unsure show as yes does
    PERFORM pg_temp.b6_expect('second pass, no code (yes)', 'second', 'pass', '[]'::jsonb, 'active', v_both, ARRAY[1, 4], p_fit => pg_temp.b6_fit('yes'));
    PERFORM pg_temp.b6_expect('second pass naming photo 1 (no)', 'second', 'pass', pg_temp.b6_code('photos', 'photo 1'), 'active',
                              '1:t:open|2:t:open|3:t:none|4:f:second_ai|5:t:allowed', ARRAY[4], p_fit => pg_temp.b6_fit('no'));
    PERFORM pg_temp.b6_expect('second pass naming photo 4 (unsure)', 'second', 'pass', pg_temp.b6_code('photos', 'photo 4'), 'active',
                              '1:f:second_ai|2:t:open|3:t:none|4:t:open|5:t:allowed', ARRAY[1], p_fit => pg_temp.b6_fit('unsure'));
    PERFORM pg_temp.b6_expect('second pass naming both (yes)', 'second', 'pass',
                              pg_temp.b6_code('photos', 'photo 1') || pg_temp.b6_code('photos', 'photo 4'), 'active', v_start, ARRAY[]::integer[],
                              p_fit => pg_temp.b6_fit('yes'));
    PERFORM pg_temp.b6_expect('second pass, a code of another box (no)', 'second', 'pass', pg_temp.b6_code('title', 'photo 1'), 'active', v_both, ARRAY[1, 4],
                              p_fit => pg_temp.b6_fit('no'));
    PERFORM pg_temp.b6_expect('second reduce (unsure)', 'second', 'reduce', '[]'::jsonb, 'reduced', v_both, ARRAY[1, 4], p_fit => pg_temp.b6_fit('unsure'));
    PERFORM pg_temp.b6_expect('second refuse (yes)', 'second', 'refuse', '[]'::jsonb, 'rejected', v_start, ARRAY[]::integer[], p_fit => pg_temp.b6_fit('yes'));
    PERFORM pg_temp.b6_expect('second hold (yes)', 'second', 'hold', '[]'::jsonb, 'held', v_start, ARRAY[]::integer[], p_fit => pg_temp.b6_fit('yes'));
    PERFORM pg_temp.b6_expect('first pass (yes)', 'first', 'pass', '[]'::jsonb, 'active', v_start, ARRAY[]::integer[], p_fit => pg_temp.b6_fit('yes'));
    PERFORM pg_temp.b6_expect('a person''s pass (yes)', 'person', 'pass', '[]'::jsonb, 'active', v_start, ARRAY[]::integer[], p_fit => pg_temp.b6_fit('yes'));
    PERFORM pg_temp.b6_expect('second pass, no photo (yes)', 'second', 'pass', '[]'::jsonb, 'active', '', ARRAY[]::integer[], false, pg_temp.b6_fit('yes'));
    -- no word (ruling 1, point 2): a second-judge pass whose fit is null, and one whose fit is the category alone, move the ad live and show no photo:
    -- both doubted photos stay hidden with their reviews open and no photo audit row is written (b6_expect reads the state, the rows and the audit)
    PERFORM pg_temp.b6_expect('second pass, fit null (no word)', 'second', 'pass', '[]'::jsonb, 'active', v_start, ARRAY[]::integer[]);
    PERFORM pg_temp.b6_expect('second pass, fit the category alone (no word)', 'second', 'pass', '[]'::jsonb, 'active', v_start, ARRAY[]::integer[],
                              p_fit => pg_temp.b6_fit(NULL));
    PERFORM pg_temp.b6_expect('second reduce, fit the category alone (no word)', 'second', 'reduce', '[]'::jsonb, 'reduced', v_start, ARRAY[]::integer[],
                              p_fit => pg_temp.b6_fit(NULL));

    -- an appeal job: the ad stands refused, its appeal open; the second judge's pass of this job's own read lifts the refusal. Two rounds, each on its own
    -- ad: the pass's fit holds a photos word (yes) and the doubted photos are shown; its fit holds none (the category alone) and none is shown, the
    -- photos stay hidden with their reviews open and no photo audit row is written, the appeal still closed overturned and the ad still live
    FOR v_i IN 1..2 LOOP
      v_fit := CASE v_i WHEN 1 THEN pg_temp.b6_fit('yes') ELSE pg_temp.b6_fit(NULL) END;
      v_wstate := CASE v_i WHEN 1 THEN v_both ELSE v_start END;
      v_wn := CASE v_i WHEN 1 THEN 1 ELSE 0 END;
      v_ad := pg_temp.b6_ad('appeal ' || v_i::text, 'rejected');
      PERFORM pg_temp.b6_five(v_ad);
      v_fp := public.screening_fingerprint('listing', v_ad);
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', v_ad, v_ad, 'second', v_fp, 0.123, 'refuse', 'scratch-model', 'scratch-rules', now() - interval '1 hour') RETURNING id INTO v_ver0;
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', v_ad, v_ad, v_ver0, v_seller, v_code, 'scratch sentence of the ad', 1::smallint, 'open') RETURNING id INTO v_apl;
      v_tok := gen_random_uuid();
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, fingerprint, tries, claimed_at, lease_until, heartbeat_at, claim_token)
      VALUES ('listing', v_ad, v_ad, 'claimed', 'apply', v_apl, v_fp, 1, now(), now() + interval '2 minutes', now(), v_tok) RETURNING id INTO v_job;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, fit, decision, model, rules_version, created_at)
      VALUES ('listing', v_ad, v_ad, v_job, 'appeal', v_fp, 0.123, v_fit, 'pass', 'scratch-model', 'scratch-rules', clock_timestamp()) RETURNING id INTO v_ver;
      v_ans := public.screening_apply(v_job, v_tok);
      IF v_ans ->> 'applied' IS DISTINCT FROM 'true' OR v_ans ->> 'status' IS DISTINCT FROM 'active'
         OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'active'
         OR pg_temp.b6_state(v_ad) IS DISTINCT FROM v_wstate
         OR (SELECT a.state FROM public.screening_appeals a WHERE a.id = v_apl) IS DISTINCT FROM 'overturned'
         OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.photos_shown' AND a.entity_id = v_ad::text) <> v_wn THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (b): an appeal passed by the second judge (round %, fit %) did not lift the refusal, close the appeal and show exactly the photos its fit allows: % (photos %, wanted %)',
          v_i, v_fit, v_ans, pg_temp.b6_state(v_ad), v_wstate;
      END IF;
    END LOOP;

    -- (c) the shadow branch: the switch off, nothing moves and no photo changes
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_l := pg_temp.b6_live('shadow', 'second', 'pass', '[]'::jsonb, p_fit => pg_temp.b6_fit('yes'));
    v_ad := (v_l ->> 'ad')::uuid;
    v_ans := public.screening_apply((v_l ->> 'job')::uuid, (v_l ->> 'token')::uuid);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'shadow' OR v_ans ->> 'applied' IS DISTINCT FROM 'false'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'screening'
       OR pg_temp.b6_state(v_ad) IS DISTINCT FROM v_start
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.photos_shown' AND a.entity_id = v_ad::text)
       OR (SELECT j.state || ':' || j.outcome FROM public.screening_jobs j WHERE j.id = (v_l ->> 'job')::uuid) IS DISTINCT FROM 'done:shadow' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (c): the shadow branch moved the ad or changed a photo: % (photos %)', v_ans, pg_temp.b6_state(v_ad);
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    -- the content changed after the claim: the job is queued again, no photo changes
    v_l := pg_temp.b6_live('changed', 'second', 'pass', '[]'::jsonb, p_fit => pg_temp.b6_fit('yes'));
    v_ad := (v_l ->> 'ad')::uuid;
    UPDATE public.listings SET title = title || ' changed' WHERE id = v_ad;
    v_ans := public.screening_apply((v_l ->> 'job')::uuid, (v_l ->> 'token')::uuid);
    IF v_ans ->> 'reason' IS DISTINCT FROM 'stale' OR v_ans ->> 'applied' IS DISTINCT FROM 'false'
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'screening'
       OR pg_temp.b6_state(v_ad) IS DISTINCT FROM v_start
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.photos_shown' AND a.entity_id = v_ad::text)
       OR (SELECT j.state FROM public.screening_jobs j WHERE j.id = (v_l ->> 'job')::uuid) IS DISTINCT FROM 'queued' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof (c): a job whose content changed moved the ad or changed a photo: % (photos %)', v_ans, pg_temp.b6_state(v_ad);
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b6-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b6-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b6f5-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b6f5-%')
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-s2b6/%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code = 'e2e_mig_s2b6_ph')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b6_ad(text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209190400') ON CONFLICT DO NOTHING;
