-- e2e-areas: admin-services, my-listings, admin-screening, messages
-- cursor-stage3-x4 file 3 (docs/governance/briefs/cursor-stage3-x4.md):
--   GATE REACH: the desk assistant's claim reads its feature's switch by the request's market, and a market may hold its
--   own row for it; contract 6: the asking person's own ads and, for a refused or limited one, the reasons exactly as the
--   seller is told them (one reader, listing_decision_told, serves both).
-- Chained after the mark 20261227150200; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. my_listing_result(uuid), old md5 162ad111ef3cbd5530f991dd7308ce17: its reading of the decision moves to
-- listing_decision_told unchanged. desk_assist_claim_core(integer, uuid[]), old md5 8440b0074568bdfa85654d93cad78f55.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150200') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 3: the mark 20261227150200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150300') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 3: this file is already applied (mark 20261227150300)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_listing_result(uuid)'::regprocedure)
     IS DISTINCT FROM '162ad111ef3cbd5530f991dd7308ce17' THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 3: the live my_listing_result is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_assist_claim_core(integer, uuid[])'::regprocedure)
     IS DISTINCT FROM '8440b0074568bdfa85654d93cad78f55' THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 3: the live desk_assist_claim_core is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a market's own row for the desk assistant too
ALTER TABLE public.ai_feature_markets DROP CONSTRAINT ai_feature_markets_feature_check;
ALTER TABLE public.ai_feature_markets ADD CONSTRAINT ai_feature_markets_feature_check CHECK (feature IN ('age_check', 'desk_assistant'));
COMMENT ON TABLE public.ai_feature_markets IS
  'cursor-stage3-x3 (contract 11, INC-1735), cursor-stage3-x4: a market''s own switch of an AI feature, over the feature''s own; the under-18 check and the desk assistant are read by market. No row ships. Service role only.';

-- the same claim, its switch read by each request's market
CREATE OR REPLACE FUNCTION public.desk_assist_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (id uuid, claim uuid, kind text, subject text, body text, may_answer boolean, kinds text[])
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  UPDATE public.staff_cases c SET assist_state = 'left', assist_claim = NULL, assist_lease = NULL
   WHERE c.assist_state = 'claimed' AND c.assist_lease < now() AND c.assist_tries >= 3
     AND (p_only IS NULL OR c.id = ANY (p_only));
  RETURN QUERY
  WITH due AS (
    SELECT c.id FROM public.staff_cases c
     WHERE c.state = 'new' AND c.subject IS NOT NULL AND (c.assist_state IS NULL OR (c.assist_state = 'claimed' AND c.assist_lease < now()))
       -- a typed address that has not confirmed costs no call
       AND (c.person_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = c.id AND a.confirmed_at IS NOT NULL))
       -- cursor-stage3-x4: switched off for the request's market, it waits for a person, and none is used up
       AND public.ai_feature_on('desk_assistant', c.home_country_code)
       AND (p_only IS NULL OR c.id = ANY (p_only))
     ORDER BY c.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.staff_cases c
       SET assist_state = 'claimed', assist_tries = c.assist_tries + 1, assist_claim = gen_random_uuid(), assist_seq = c.last_seq, assist_lease = now() + interval '3 minutes'
      FROM due WHERE c.id = due.id RETURNING c.*)
  SELECT t.id, t.assist_claim, t.kind, t.subject,
         (SELECT l.body FROM public.staff_case_letters l WHERE l.case_id = t.id AND l.author = 'person' ORDER BY l.seq DESC LIMIT 1),
         t.kind = 'help' AND t.person_id IS NOT NULL,
         -- the kinds it may name: the support desk's, for a person's case there; a place request keeps its facts and its kind
         CASE WHEN t.desk = 'support' AND t.person_id IS NOT NULL AND t.facts IS NULL
              THEN ARRAY(SELECT k.kind FROM public.staff_case_kinds k WHERE k.desk = 'support' AND k.kind <> 'place' ORDER BY k.sort)
              ELSE ARRAY[t.kind] END
    FROM taken t;
END
$claim$;
COMMENT ON FUNCTION public.desk_assist_claim_core(integer, uuid[]) IS
  'cursor-stage3-x3 (contract 9), cursor-stage3-x4: desk_assist_claim''s work, the switch read by each request''s market; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.desk_assist_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_assist_claim_core(integer, uuid[]) TO service_role;

-- ------------------------------------------------------------ 2. what a seller is told of a decision: one reader
CREATE FUNCTION public.listing_decision_told(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $told$
DECLARE
  v_l   public.listings%ROWTYPE;
  v_v   public.screening_verdicts%ROWTYPE;
  v_out jsonb;
BEGIN
  SELECT * INTO v_l FROM public.listings l WHERE l.id = p_listing;
  SELECT * INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = 'listing' AND v.item_id = p_listing AND v.fingerprint = public.screening_fingerprint('listing', p_listing) AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  -- a decision is told only once it was applied: the ad is in the state it maps to (a shadow verdict's ad still waits in review)
  IF NOT FOUND OR v_l.status IS DISTINCT FROM public.screening_decision_status(v_v.decision) THEN
    RETURN jsonb_build_object('decision', NULL);
  END IF;
  v_out := jsonb_build_object('decision', v_v.decision, 'by', CASE WHEN v_v.pass = 'person' THEN 'person' ELSE 'automatic' END);
  IF v_v.decision IN ('refuse', 'reduce') THEN
    -- DEC-600 (INC-1539): every severe reason is told as ONE general entry, before the others; a severe code's own name never reaches the seller
    v_out := v_out || jsonb_build_object('codes',
      CASE WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(v_v.codes) e JOIN public.screening_policy p ON p.code = e ->> 'code' WHERE p.kind = 'severe')
           THEN jsonb_build_array(jsonb_build_object('code', 'severe', 'kind', 'severe', 'box', NULL)) ELSE '[]'::jsonb END
      || coalesce((
      SELECT jsonb_agg(jsonb_build_object('code', e ->> 'code', 'kind', p.kind, 'box', e ->> 'box') ORDER BY o)
        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> 'code'
       WHERE p.kind IS DISTINCT FROM 'severe'), '[]'::jsonb));
  END IF;
  RETURN v_out;
END
$told$;
COMMENT ON FUNCTION public.listing_decision_told(uuid) IS
  'cursor-stage3-x4 (contract 6): the standing decision on an ad as its seller is told it (DEC-600: every severe reason as one general entry). Read by my_listing_result and desk_writer_facts; the caller owns the ownership check.';
REVOKE ALL ON FUNCTION public.listing_decision_told(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_decision_told(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.my_listing_result(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_uid    uuid;
  v_l      public.listings%ROWTYPE;
  v_fp     text;
  v_chk    jsonb;
  v_out    jsonb;
  v_appeal record;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT * INTO v_l FROM public.listings l WHERE l.id = p_listing;
  -- One answer for "not yours" and "not there", so the door tells nobody which ads exist.
  IF NOT FOUND OR v_l.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- cursor-stage3-x4: the decision as the seller is told it, from the one reader
  v_out := public.listing_decision_told(p_listing);
  IF v_out ->> 'decision' = 'refuse' THEN
    v_fp := public.screening_fingerprint('listing', p_listing);
    SELECT a.id, a.level, a.state INTO v_appeal
      FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
     WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND av.fingerprint = v_fp
     ORDER BY a.level DESC LIMIT 1;
    v_chk := public.screening_appeal_check(p_listing);
    v_out := v_out || jsonb_build_object(
      'appeal', CASE WHEN v_appeal.level IS NULL THEN NULL ELSE jsonb_build_object('appeal_id', v_appeal.id, 'level', v_appeal.level, 'state', v_appeal.state) END,
      'may_appeal', (v_chk ->> 'refusal') IS NULL,
      'appeal_last_day', CASE WHEN (v_chk ->> 'refusal') IS NULL THEN v_chk -> 'last_day' END,
      'may_ask_person', EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
                                 WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND a.level = 1 AND av.fingerprint = v_fp
                                   AND public.screening_ask_check(a.id, v_uid) IS NULL));
  END IF;
  RETURN v_out;
END $function$;
COMMENT ON FUNCTION public.my_listing_result(uuid) IS
  'Cursor stage 2 A1/B3, cursor lane C-1, cursor-stage3-x4: the seller''s screening result of their own ad; the decision and its codes come from listing_decision_told (every severe reason as one general entry, DEC-600).';
REVOKE ALL ON FUNCTION public.my_listing_result(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_result(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the person's own facts (contract 6)
CREATE FUNCTION public.desk_writer_closed(p_person uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $closed$
  -- suspended (the account is not active), paused (the under-18 pause), or closed for good on a track
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = p_person AND p.account_status = 'active')
         OR public.minor_paused(p_person)
         OR EXISTS (SELECT 1 FROM public.standing_limits l WHERE l.person_id = p_person AND l.for_good AND l.ended_at IS NULL)
$closed$;
COMMENT ON FUNCTION public.desk_writer_closed(uuid) IS
  'cursor-stage3-x4 (contract 6): a person whose account is paused, suspended or closed gets no facts and no drafted answer.';
REVOKE ALL ON FUNCTION public.desk_writer_closed(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_closed(uuid) TO service_role;

CREATE FUNCTION public.desk_writer_facts(p_person uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $facts$
  -- the person's own ads alone: never a score, a moderator, a report, another person's row, a phone or an address
  SELECT jsonb_build_object('ads', coalesce((
    SELECT jsonb_agg(jsonb_build_object('title', a.title, 'state', a.status, 'ends', a.expires_at,
             'codes', coalesce((SELECT jsonb_agg(e -> 'code' ORDER BY o) FROM jsonb_array_elements(t.told -> 'codes') WITH ORDINALITY x(e, o)), '[]'::jsonb))
             ORDER BY a.updated_at DESC, a.id)
      FROM (SELECT l.id, l.title, l.status, l.expires_at, l.updated_at FROM public.listings l
             WHERE l.seller_id = p_person AND l.updated_at >= now() - interval '60 days' AND NOT public.desk_writer_closed(p_person)
             ORDER BY l.updated_at DESC, l.id LIMIT 10) a
     CROSS JOIN LATERAL (SELECT public.listing_decision_told(a.id) AS told) t), '[]'::jsonb))
$facts$;
COMMENT ON FUNCTION public.desk_writer_facts(uuid) IS
  'cursor-stage3-x4 (contract 6): at most ten of a person''s own ads changed within 60 days, with a refused or limited one''s codes as the seller is told them. Service role only.';
REVOKE ALL ON FUNCTION public.desk_writer_facts(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_facts(uuid) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x4-file-3
-- (a) the cores closed to browsers; (b) the assistant claims by the request's market: nothing while the market is off,
-- the request once its row is on; (c) the facts: a severe reason as the general entry, the seller's own door unchanged,
-- another person's ad and an old one absent; a suspended person's answer empty
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market or currency holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_p      uuid := gen_random_uuid();
  v_x      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_live   uuid := gen_random_uuid();
  v_bad    uuid := gen_random_uuid();
  v_old    uuid := gen_random_uuid();
  v_other  uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_case   uuid;
  v_ans    jsonb;
  v_told   jsonb;
  v_got    text := '';
  v_state  text;
  v_msg    text;
  v_row    record;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x4f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_writer_facts(uuid)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.listing_decision_told(uuid)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_writer_closed(uuid)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof (a): a core is open to a browser';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_p, v_x, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_p, v_x, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    FOR v_row IN SELECT * FROM (VALUES (v_live, v_p, 'live', 'active', 1), (v_bad, v_p, 'bad', 'rejected', 0), (v_old, v_p, 'old', 'active', 61),
                                       (v_other, v_x, 'other', 'active', 0)) t(id, seller, name, status, age) LOOP
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, expires_at, price_mode, price_amount, price_currency, updated_at)
      VALUES (v_row.id, v_row.seller, v_cat, v_city, v_tag || ' ' || v_row.name, 'scratch description', v_code, v_row.status, now(), now(),
              now() + interval '10 days', 'fixed', 100, v_cur, now() - make_interval(days => v_row.age));
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_row.id, v_city, 1);
    END LOOP;
    INSERT INTO public.screening_policy (code, kind, active, country_code)
    VALUES ('e2e_mig_x4_s1', 'severe', true, v_code), ('e2e_mig_x4_f1', 'fixable', true, v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, codes)
    VALUES ('listing', v_bad, v_bad, 'first', public.screening_fingerprint('listing', v_bad), 0.9, 'refuse', 'scratch-model', 'scratch-rules',
            jsonb_build_array(jsonb_build_object('code', 'e2e_mig_x4_f1', 'box', 'title', 'evidence', 'x'),
                              jsonb_build_object('code', 'e2e_mig_x4_s1', 'box', 'description', 'evidence', 'x')));
    -- (b)
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e scratch', v_p, 'new', v_code) RETURNING id INTO v_case;
    PERFORM public.case_letter_write(v_case, 'person', v_p, false, 'e2e scratch letter', gen_random_uuid());
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('desk_assistant', v_code, false);
    v_got := (SELECT count(*) FROM public.desk_assist_claim_core(5, ARRAY[v_case]))::text;
    UPDATE public.ai_feature_markets SET enabled = true WHERE feature = 'desk_assistant' AND country_code = v_code;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_assist_claim_core(5, ARRAY[v_case]));
    IF v_got IS DISTINCT FROM '0 1' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof (b): the claim by market took %', v_got;
    END IF;
    -- (c)
    v_ans := public.desk_writer_facts(v_p);
    v_got := (SELECT string_agg(replace(e ->> 'title', v_tag || ' ', '') || ':' || (e ->> 'state') || ':' || (e -> 'codes')::text, ' ' ORDER BY o)
                FROM jsonb_array_elements(v_ans -> 'ads') WITH ORDINALITY t(e, o));
    IF v_got IS DISTINCT FROM 'bad:rejected:["severe", "e2e_mig_x4_f1"] live:active:[]' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof (c): the facts answered %', v_got;
    END IF;
    IF v_ans::text LIKE '%e2e_mig_x4_s1%' OR v_ans::text LIKE '%evidence%' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof (c): the facts hold a severe code or evidence';
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_p::text)::text, true);
    v_told := public.my_listing_result(v_bad);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (v_told ->> 'decision') || ' ' || (SELECT string_agg(e ->> 'code', ',' ORDER BY o) FROM jsonb_array_elements(v_told -> 'codes') WITH ORDINALITY t(e, o))
             || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_told) k);
    IF v_got IS DISTINCT FROM 'refuse severe,e2e_mig_x4_f1 appeal,appeal_last_day,by,codes,decision,may_appeal,may_ask_person' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof (c): the seller''s door answered %', v_got;
    END IF;
    PERFORM public.account_status_set(v_x, 'deactivated', 'e2e mig suspended');
    v_got := (public.desk_writer_facts(v_x) -> 'ads')::text || ' ' || public.desk_writer_closed(v_x)::text || ' ' || public.desk_writer_closed(v_p)::text;
    IF v_got IS DISTINCT FROM '[] true false' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof (c): a suspended person''s facts answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x4-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x4-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x4f3-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x4-file-3
INSERT INTO public.migration_marks (version) VALUES ('20261227150300') ON CONFLICT DO NOTHING;
