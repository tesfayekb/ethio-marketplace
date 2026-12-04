-- Cursor stage 2, pull request A, part 4, file 3 of 8 — THE POSTING GATE AND THE FIRST THREE DOORS OF PART D (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part D; DEC-454, DEC-550).
--   1. screening_posting_gate(seller) → void (service role only): refuses postingHeld when the seller has an ad in held whose market's switch is
--      on. It reads (the seller's ads by listings_seller_idx); it writes nothing. The seller's other live ads stay up; the hold ends when a person
--      decides the held ad.
--   2. publish_listing, redeclared whole (md5 before 7f52c587ebddde77ce4948e9adac3eac, after c497c13a4d4057b1cf0b40fb9a4819be). Three marked changes: (a) the gate, after the
--      door's gate and the posting pause and before any read or write; (b) the refused-tries limit: for an ad in rejected whose market's
--      switch is on, tooManyTries when the ad's verdicts with the decision refuse and a pass other than person in the last 24 hours number
--      refused_tries.per_day or more; (c) a refused ad its seller sends again closes each open appeal of the ad upheld, with no answering verdict,
--      through screening_appeal_close_core, in the same transaction.
--   3. copy_my_listing, redeclared whole (md5 before ce59eea9750497cf900ed2fbec14edc8, after 2746e03d91e13298f73678ec9c84b6c6) and set_listing_pin (md5 before 26c05421b6dab6a982099e304ff667e4, after
--      a0bb59f88ae0c636f95d72056aef0652): the gate, after the door's gate and before any read or write; no other line of either body changes. Grants as they stand.
-- File 4 (edit_my_listing, submit_listing, renew_listing) completes the set the hook list names. Chained after file 2 (the mark 20261204070100);
-- its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
DECLARE
  v_fn  text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070100') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 3: the mark 20261204070100 (cursor-stage2-a4, file 2) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_posting_gate(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 3: screening_posting_gate already exists';
  END IF;
  IF to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL OR to_regprocedure('public.screening_dial(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 3: the close core (file 2) and the dial reader (Part 1) must exist';
  END IF;
  -- the bodies this file redeclares are the ones the repository's last declarations left
  FOR v_fn, v_md5 IN VALUES
    ('public.publish_listing(uuid,uuid[],text)', '7f52c587ebddde77ce4948e9adac3eac'),
    ('public.copy_my_listing(uuid)', 'ce59eea9750497cf900ed2fbec14edc8'),
    ('public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)', '26c05421b6dab6a982099e304ff667e4')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure(v_fn)) IS DISTINCT FROM v_md5 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3: % is not the body this file redeclares', v_fn;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. the gate
CREATE FUNCTION public.screening_posting_gate(p_seller uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF p_seller IS NULL THEN
    PERFORM public.door_refuse('badValue', 'seller');
  END IF;
  -- held is the gateway's severe hold: a person decides it; while one is open in a market that decides automatically the seller posts nothing
  IF EXISTS (SELECT 1 FROM public.listings l
              WHERE l.seller_id = p_seller AND l.status = 'held'
                AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0) THEN
    PERFORM public.door_refuse('postingHeld');
  END IF;
END
$function$;
COMMENT ON FUNCTION public.screening_posting_gate(uuid) IS
  'Cursor stage 2 A4: refuses postingHeld while the seller has an ad held for a person in a market whose switch is on. Reads only. Asked at every posting door after its own gate. Service role only.';
REVOKE ALL ON FUNCTION public.screening_posting_gate(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_posting_gate(uuid) TO service_role;

-- ------------------------------------------------------------ 2. publish, whole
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
  v_appeal  uuid;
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

  -- Stage 2 (A4) — a refused ad its seller sends again leaves its appeal behind: each open appeal of the ad closes upheld with no answering
  -- verdict, through the one writer of an appeal's state, in this same transaction.
  IF v_row.status = 'rejected' THEN
    FOR v_appeal IN SELECT a.id FROM public.screening_appeals a WHERE a.listing_id = p_listing_id AND a.state = 'open' ORDER BY a.level, a.id LOOP
      PERFORM public.screening_appeal_close_core(v_appeal, 'upheld', NULL);
    END LOOP;
  END IF;

  RETURN jsonb_build_object('ok', true, 'status', 'screening');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('publish_listing', 'post', SQLERRM);
END $function$;

-- ------------------------------------------------------------ 3. copy and pin, whole
CREATE OR REPLACE FUNCTION public.copy_my_listing(p_listing_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid  uuid := auth.uid();
  v_src  public.listings%ROWTYPE;
  v_row  public.listings%ROWTYPE;
  v_obs  char(2);
BEGIN
  -- A copy is a new draft: it counts against the posting form's own dial.
  PERFORM public.door_context('owner', NULL, NULL, 'draft');
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);

  SELECT * INTO v_src FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer; the caller's own deleted
  -- ad is gone.
  IF NOT FOUND OR v_src.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_src.deleted_at IS NOT NULL THEN PERFORM public.door_refuse('listingNotFound'); END IF;
  IF v_src.status = 'draft' THEN PERFORM public.door_refuse('notCopied', 'draft'); END IF;
  -- A removed ad (staff's) or a refused one (screening's) is not posted again by copying it; a refused ad is edited.
  IF v_src.status IN ('removed', 'rejected') THEN PERFORM public.door_refuse('notCopied', v_src.status); END IF;
  -- DEC-068 — the home country of a new ad is the server's residency fact, as submit_listing writes it.
  SELECT d.observed_country_code INTO v_obs FROM public.user_directory d WHERE d.user_id = v_uid;
  IF v_obs IS NULL THEN PERFORM public.door_refuse('residencyUnknown'); END IF;

  -- D182 4 — Post a similar ad: a new draft with the ad's details — its category, words, answers, price, video
  -- link, places, pin and contact choice — and none of its photos, dates or marks. The posting form opens it on
  -- the photos step and judges every step again as the seller saves it.
  INSERT INTO public.listings (
    seller_id, category_id, location_id, title, description, attributes,
    price_amount, price_currency, price_bp, price_negotiable, price_mode, price_period,
    video_url, contact_pref, status, home_country_code, draft_step, draft_updated_at,
    price_unit, price_unit_text,
    pin_lat, pin_lng, pin_precision, pin_show_lat, pin_show_lng, pin_zoom, street_address, directions
  ) VALUES (
    v_uid, v_src.category_id, v_src.location_id, v_src.title, v_src.description, v_src.attributes,
    v_src.price_amount, v_src.price_currency, v_src.price_bp, v_src.price_negotiable, v_src.price_mode,
    v_src.price_period,
    v_src.video_url, v_src.contact_pref, 'draft', v_obs, 1, now(),
    v_src.price_unit, v_src.price_unit_text,
    v_src.pin_lat, v_src.pin_lng, v_src.pin_precision, v_src.pin_show_lat, v_src.pin_show_lng, v_src.pin_zoom,
    v_src.street_address, v_src.directions
  ) RETURNING * INTO v_row;

  INSERT INTO public.listing_locations (listing_id, location_id, position)
    SELECT v_row.id, ll.location_id, ll.position
      FROM public.listing_locations ll
     WHERE ll.listing_id = p_listing_id;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (v_row.id, v_uid, 'create', NULL,
            (to_jsonb(v_row) - 'search_tsv') || jsonb_build_object('copied_from', p_listing_id), v_uid);

  RETURN jsonb_build_object('ok', true, 'listing_id', v_row.id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('copy_my_listing', 'draft', SQLERRM);
END $function$;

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
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);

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
  -- pin itself still moves here. Refused before any write, with the edit door's own code. DEC-554 — a cleared line is not typed text: a line
  -- sent empty clears it here (the Edit's Remove pin), and only a typed line that differs from the stored one is refused.
  IF v_row.status <> 'draft' THEN
    IF v_street IS NOT NULL AND v_street IS DISTINCT FROM v_row.street_address THEN
      PERFORM public.door_refuse('notEditable', 'street_address');
    END IF;
    IF v_dirs IS NOT NULL AND v_dirs IS DISTINCT FROM v_row.directions THEN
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

-- the redeclared doors keep their closed grants: stated again, nothing changes (the proofs below read the ACLs)
REVOKE ALL ON FUNCTION public.publish_listing(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_listing(uuid, uuid[], text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.copy_my_listing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.copy_my_listing(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.set_listing_pin(uuid, numeric, numeric, text, text, smallint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_listing_pin(uuid, numeric, numeric, text, text, smallint, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the bodies are the ones this file names (md5), the flags and grants of the three doors and of the gate are as declared.
--   (b) a seller with an ad held in a market whose switch is on: publish, copy and pin each answer postingHeld and write nothing (the seller's
--       ads, revisions, appeals, jobs, notices and audit rows are as they were).
--   (c) with the switch off, and after the held ad is released, each door answers as it answers a seller who holds no held ad.
--   (d) the refused-tries limit: one under the dial passes, at the dial refuses tooManyTries and writes nothing; a person's refusal, a refusal
--       older than a day and a market whose switch is off do not count.
--   (e) a refused ad sent again moves to screening and closes each open appeal of the ad upheld with no answering verdict; an appeal of another
--       ad stays open; a refusal by the tries limit leaves the appeals open.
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
  v_b       uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
  v_cb      text := json_build_object('sub', v_b::text, 'role', 'authenticated')::text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_held    uuid := gen_random_uuid();
  v_draft_a uuid := gen_random_uuid();
  v_live_a  uuid := gen_random_uuid();
  v_draft_b uuid := gen_random_uuid();
  v_live_b  uuid := gen_random_uuid();
  v_rej1    uuid := gen_random_uuid();
  v_rej2    uuid := gen_random_uuid();
  v_rej3    uuid := gen_random_uuid();
  v_rej4    uuid := gen_random_uuid();
  v_rej5    uuid := gen_random_uuid();
  v_rej6    uuid := gen_random_uuid();
  v_rej7    uuid := gen_random_uuid();
  v_all     uuid[];
  v_n       integer;
  v_fn      text;
  v_md5     text;
  v_answer  jsonb;
  v_got     record;
  v_want    record;
  v_before  text;
  v_after   text;
  v_case    record;
  v_msg     text;
BEGIN
  -- (a)
  FOR v_fn, v_md5 IN VALUES
    ('public.publish_listing(uuid,uuid[],text)', 'c497c13a4d4057b1cf0b40fb9a4819be'),
    ('public.copy_my_listing(uuid)', '2746e03d91e13298f73678ec9c84b6c6'),
    ('public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)', 'a0bb59f88ae0c636f95d72056aef0652')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_md5
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (a): % is not the body this file names, or its flags or grants differ', v_fn;
    END IF;
  END LOOP;
  v_fn := 'public.screening_posting_gate(uuid)';
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (a): the grants or flags of the gate differ';
  END IF;

  v_tag := 'e2e-mig-s2a4c-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_all := ARRAY[v_held, v_draft_a, v_live_a, v_draft_b, v_live_b, v_rej1, v_rej2, v_rej3, v_rej4, v_rej5, v_rej6, v_rej7];
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_b, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_b]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, d, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['post', 'revise', 'draft']) d;
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the sellers' names, as the judge asks them of a person
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller',
           seller_alias = 'Scratch ' || CASE p.user_id WHEN v_a THEN 'Alpha ' ELSE 'Bravo ' END || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;

    -- the ads: the held seller's (a held ad, a draft, a live ad), the control seller's (a draft shaped as a's, a live ad) and five refused ads
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT t.id, t.seller, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of the ad ' || t.name, v_code, t.status, 'fixed', 100, v_cur
      FROM (VALUES (v_held, v_a, 'held', 'held'), (v_draft_a, v_a, 'draft', 'draft'), (v_draft_b, v_b, 'draft', 'draft'),
                   (v_rej1, v_b, 'rej1', 'rejected'), (v_rej2, v_b, 'rej2', 'rejected'), (v_rej3, v_b, 'rej3', 'rejected'),
                   (v_rej4, v_b, 'rej4', 'rejected'), (v_rej5, v_b, 'rej5', 'rejected'), (v_rej6, v_b, 'rej6', 'rejected'),
                   (v_rej7, v_b, 'rej7', 'rejected')) AS t(id, seller, name, status);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT t.id, t.seller, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of the ad ' || t.name, v_code, 'active', now(), now(),
           now() + interval '10 days', 'fixed', 100, v_cur
      FROM (VALUES (v_live_a, v_a, 'live a'), (v_live_b, v_b, 'live b')) AS t(id, seller, name);
    INSERT INTO public.listing_locations (listing_id, location_id, position)
    -- the drafts keep no place on purpose: Publish refuses them at the judge, the same for both sellers
    SELECT l, v_city, 1 FROM unnest(ARRAY[v_live_a, v_live_b, v_rej1, v_rej2, v_rej3, v_rej4]) l;
    -- the refusals each appeal stands on, one first-pass refusal per refused ad (the tries cases add more)
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    SELECT 'listing', t.id, t.id, 'first', public.screening_fingerprint('listing', t.id), 0.1, 'refuse', 'e2e-rules', now() - interval '2 hours'
      FROM (VALUES (v_rej1), (v_rej2), (v_rej3), (v_rej4), (v_rej5), (v_rej6), (v_rej7)) AS t(id);
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'listing', v.item_id, v.item_id, v.id, v_b, v_code, 'scratch sentence', 1
      FROM public.screening_verdicts v WHERE v.item_id IN (v_rej2, v_rej5, v_rej7);
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    SELECT 'listing', v.item_id, v.item_id, v.id, v_b, v_code, 'scratch sentence', 2 FROM public.screening_verdicts v WHERE v.item_id = v_rej2;

    -- the whole state of both sellers' ads, for the refusals
    CREATE FUNCTION pg_temp.s2a4_snap3() RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(l)::text, '|' ORDER BY l.id) FROM public.listings l
                            WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%')), '') || '#'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%'))::text || '#'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.actor_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%'))::text || '#'
                 || coalesce((SELECT string_agg(to_jsonb(x)::text, '|' ORDER BY x.id) FROM public.screening_appeals x WHERE x.appellant_id IN
                              (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%')), '') || '#'
                 || (SELECT count(*) FROM public.screening_jobs j WHERE j.listing_id IN
                      (SELECT l.id FROM public.listings l WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%')))::text || '#'
                 || (SELECT count(*) FROM public.listings l WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%'))::text || '#'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4c-%'))::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_snap3() FROM PUBLIC;

    -- the certification a client sends with Publish: the statements that apply to the ad (none where the database holds none)
    CREATE FUNCTION pg_temp.s2a4_cert(p_ad uuid) RETURNS uuid[] LANGUAGE sql AS $cert$
      SELECT coalesce(array_agg((e ->> 'version_id')::uuid ORDER BY (e ->> 'version_id')::uuid), ARRAY[]::uuid[])
        FROM jsonb_array_elements(public.legal_publishing_set(p_ad)) e
    $cert$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_cert(uuid) FROM PUBLIC;

    -- (b) the switch on, the seller's ad held: each door of this file refuses postingHeld and writes nothing
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM set_config('request.jwt.claims', v_ca, true);
    v_before := pg_temp.s2a4_snap3();
    FOR v_case IN SELECT * FROM (VALUES (1), (2), (3)) AS t(n)
    LOOP
      v_answer := CASE v_case.n
        WHEN 1 THEN public.publish_listing(v_draft_a, NULL, NULL)
        WHEN 2 THEN public.copy_my_listing(v_live_a)
        ELSE public.set_listing_pin(v_draft_a, 9.03, 38.74, 'exact') END;
      IF (v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason') IS DISTINCT FROM ('false', 'postingHeld', 'postingHeld') THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (b): door % with a held ad answered %', v_case.n, v_answer;
      END IF;
    END LOOP;
    v_after := pg_temp.s2a4_snap3();
    IF v_after IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (b): a refused posting door wrote a row';
    END IF;

    -- (c) the control seller's answers, then the held seller's with the switch off and after the release
    FOR v_case IN SELECT * FROM (VALUES (1), (2), (3)) AS t(n)
    LOOP
      PERFORM set_config('request.jwt.claims', v_cb, true);
      v_answer := CASE v_case.n
        WHEN 1 THEN public.publish_listing(v_draft_b, NULL, NULL)
        WHEN 2 THEN public.copy_my_listing(v_live_b)
        ELSE public.set_listing_pin(v_draft_b, 9.03, 38.74, 'exact') END;
      v_want := ROW(v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
      IF (v_answer ->> 'message') = 'postingHeld' OR (v_case.n >= 2 AND (v_answer ->> 'ok') IS DISTINCT FROM 'true') THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (c): the control seller''s door % answered %', v_case.n, v_answer;
      END IF;
      -- the switch off (no row for the market falls to the site's, which is 0)
      UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
      PERFORM set_config('request.jwt.claims', v_ca, true);
      v_answer := CASE v_case.n
        WHEN 1 THEN public.publish_listing(v_draft_a, NULL, NULL)
        WHEN 2 THEN public.copy_my_listing(v_live_a)
        ELSE public.set_listing_pin(v_draft_a, 9.03, 38.74, 'exact') END;
      v_got := ROW(v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (c): door % with the switch off answered % (the control answered %)', v_case.n, v_answer, v_want;
      END IF;
      -- the switch on again, the held ad released by a person's decision (set as the state machine leaves it)
      UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
      UPDATE public.listings SET status = 'active', published_at = now(), published_first_at = now(), expires_at = now() + interval '10 days' WHERE id = v_held;
      v_answer := CASE v_case.n
        WHEN 1 THEN public.publish_listing(v_draft_a, NULL, NULL)
        WHEN 2 THEN public.copy_my_listing(v_live_a)
        ELSE public.set_listing_pin(v_draft_a, 9.03, 38.74, 'exact') END;
      v_got := ROW(v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (c): door % after the release answered % (the control answered %)', v_case.n, v_answer, v_want;
      END IF;
      -- the ad held again for the next door
      UPDATE public.listings SET status = 'held' WHERE id = v_held;
    END LOOP;
    UPDATE public.listings SET status = 'active' WHERE id = v_held;

    -- (d) the refused-tries limit (the switch is on; the scratch market's own row holds the limit, 5)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('refused_tries.per_day', v_code, 5, 3, 20, false, true);
    IF public.screening_dial('refused_tries.per_day', v_code) <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (d): the scratch market''s own limit is not the one read';
    END IF;
    PERFORM set_config('request.jwt.claims', v_cb, true);
    FOR v_case IN SELECT * FROM (VALUES
      -- ad, refusals of the machine in the last day, a person's refusal, an old refusal, want tooManyTries
      (v_rej1, 3, false, false, false), (v_rej3, 3, true, false, false), (v_rej4, 3, false, true, false), (v_rej5, 4, false, false, true))
      AS t(ad, more, person, old, want)
    LOOP
      -- each refused ad already holds its one first-pass refusal from the two hours before
      IF v_case.person THEN
        PERFORM set_config('request.jwt.claims', '{}', true);
        PERFORM public.screening_person_verdict('listing', v_case.ad, 'refuse', v_a);
        PERFORM set_config('request.jwt.claims', v_cb, true);
      END IF;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
      SELECT 'listing', v_case.ad, v_case.ad, (ARRAY['first', 'appeal'])[1 + (g % 2)], public.screening_fingerprint('listing', v_case.ad), 0.1,
             'refuse', 'e2e-rules', now() - interval '10 minutes' - g * interval '1 minute'
        FROM generate_series(1, v_case.more) g;
      IF v_case.old THEN
        INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
        VALUES ('listing', v_case.ad, v_case.ad, 'first', public.screening_fingerprint('listing', v_case.ad), 0.1, 'refuse', 'e2e-rules', now() - interval '25 hours');
      END IF;
      v_before := pg_temp.s2a4_snap3();
      v_answer := public.publish_listing(v_case.ad, pg_temp.s2a4_cert(v_case.ad), v_lang);
      IF coalesce((v_answer ->> 'message') = 'tooManyTries', false) IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (d): the ad with % more refusals (person %, old %) answered % (tooManyTries wanted: %)',
          v_case.more, v_case.person, v_case.old, v_answer, v_case.want;
      END IF;
      IF v_case.want AND pg_temp.s2a4_snap3() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (d): a refused publish at the limit wrote a row';
      END IF;
    END LOOP;
    -- the switch off: the same ad, at the limit, is not refused for it
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    SELECT 'listing', v_rej6, v_rej6, 'first', public.screening_fingerprint('listing', v_rej6), 0.1, 'refuse', 'e2e-rules', now() - interval '10 minutes' - g * interval '1 minute'
      FROM generate_series(1, 4) g;
    v_answer := public.publish_listing(v_rej6, pg_temp.s2a4_cert(v_rej6), v_lang);
    IF coalesce((v_answer ->> 'message') = 'tooManyTries', false) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (d): the limit refused with the switch off: %', v_answer;
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;

    -- (e) a refused ad sent again: the ad moves to screening and its open appeals close upheld with no answer
    v_answer := public.publish_listing(v_rej2, pg_temp.s2a4_cert(v_rej2), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'screening')
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_rej2) <> 'screening'
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_rej2 AND a.state = 'upheld' AND a.answer_verdict_id IS NULL) <> 2
       OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = v_rej2 AND a.state = 'open')
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_rej5 AND a.state = 'open') <> 1
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_rej7 AND a.state = 'open') <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_rej2 AND j.state = 'queued') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof (e): the refused ad sent again answered % and left a wrong state', v_answer;
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR to_regprocedure('pg_temp.s2a4_snap3()') IS NOT NULL OR to_regprocedure('pg_temp.s2a4_cert(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070200') ON CONFLICT DO NOTHING;
